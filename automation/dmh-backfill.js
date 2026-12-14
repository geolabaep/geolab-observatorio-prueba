
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const {
  normalize,
  STATION_ALIASES
} = require('./dmh-parser');

const ROOT = path.resolve(__dirname, '..');
const BASE = 'https://www.meteorologia.gov.py/nivel-rio/';
const FULL_START = '2026-06-06';
const FULL = process.argv.includes('--full');

const file = p => path.join(ROOT, p);
const read = p => fs.readFileSync(file(p), 'utf8');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function strip(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&minus;|&#8722;/gi, '-')
    .replace(/&([aeiou])acute;/gi, '$1')
    .replace(/&ntilde;/gi, 'n')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function date(value) {
  const m = String(value).trim()
    .match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);

  if (!m) return null;

  const d = `${m[3]}-${m[2]}-${m[1]}`;

  if (isNaN(Date.parse(d))) return null;

  return new Date(d).toISOString().slice(0, 10) === d
    ? d
    : null;
}

function parseLevel(value) {
  let text = strip(value)
    .replace(/\u2212/g, '-')
    .trim();

  // Solo se aceptan niveles expresados en metros.
  const match = text.match(
    /^([+-]?\d+(?:[.,]\d+)?)\s*(?:m)?$/i
  );

  if (!match) return null;

  const level = Number(match[1].replace(',', '.'));

  if (!Number.isFinite(level)) return null;
  if (level < -5 || level > 50) return null;

  return level;
}

function parse(html) {
  const results = [];

  for (const table of html.matchAll(
    /<table\b[^>]*>([\s\S]*?)<\/table>/gi
  )) {
    const rows = [...table[1].matchAll(
      /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
    )].map(row =>
      [...row[1].matchAll(
        /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi
      )].map(cell => strip(cell[1]))
    );

    const header = rows.findIndex(row =>
      row.some(cell => /fecha/i.test(cell)) &&
      row.some(cell => /nivel|altura/i.test(cell))
    );

    if (header < 0) continue;

    const di = rows[header].findIndex(
      cell => /fecha/i.test(cell)
    );

    const ni = rows[header].findIndex(
      cell => /nivel|altura/i.test(cell)
    );

    if (/\bcm\b/i.test(rows[header][ni])) {
      throw new Error('Unidad de nivel no reconocida');
    }

    for (const row of rows.slice(header + 1)) {
      const fecha = date(row[di] || '');
      const nivel = parseLevel(row[ni] || '');

      if (fecha && nivel !== null) {
        results.push({ fecha, nivel });
      }
    }
  }

  return [
    ...new Map(
      results.map(row => [row.fecha, row])
    ).values()
  ].sort((a, b) =>
    b.fecha.localeCompare(a.fecha)
  );
}

async function get(url) {
  let lastError;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const request = new URL(url);

      request.searchParams.set(
        '_geolab',
        `${Date.now()}-${attempt}`
      );

      const response = await fetch(request, {
        signal: AbortSignal.timeout(25000),
        cache: 'no-store',
        headers: {
          'user-agent': 'GEOlab Observatorio AEP',
          'accept': 'text/html',
          'cache-control': 'no-cache'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.text();

    } catch (error) {
      lastError = error;

      if (attempt < 3) {
        await sleep(attempt * 1500);
      }
    }
  }

  throw lastError;
}

function writeAtomic(filename, content) {
  const target = file(filename);
  const temporary = target + '.tmp';

  fs.writeFileSync(temporary, content, 'utf8');
  fs.renameSync(temporary, target);
}

function paraguayToday() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Asuncion',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function loadExisting() {
  const context = { window: {}, console };
  context.window = context;

  vm.createContext(context);

  vm.runInContext(
    read('data/datos.js') +
    '\nwindow.seed = [...SEEDS, ...EXTRA_SEEDS, ...DMH_AUTO_SEEDS];',
    context
  );

  const existing = new Set();

  for (const bulletin of context.seed) {
    for (const [id, row] of Object.entries(
      bulletin.estaciones || {}
    )) {
      if (
        row.nivel !== null &&
        row.nivel !== undefined &&
        Number.isFinite(Number(row.nivel)) &&
        row.fecha
      ) {
        existing.add(`${id}|${row.fecha}`);
      }
    }
  }

  return existing;
}

function loadKnownCodes() {
  const codes = {};

  const files = [
    'docs/lecturas_verificadas_2026-10-22.json',
    'docs/recuperacion_fechas_2026-10-27.json'
  ];

  for (const p of files) {
    if (!fs.existsSync(file(p))) continue;

    const json = JSON.parse(read(p));

    const rows = Array.isArray(json)
      ? json
      : json.lecturas || [];

    for (const row of rows) {
      const code = row.source?.match(/code=(\d+)/);

      if (code && row.id) {
        codes[row.id] = code[1];
      }
    }
  }

  // Código oficial verificado de Asunción.
  codes.asuncion = '2000086218';

  return codes;
}

async function discoverCodes(codes, errors) {
  try {
    const html = await get(
      BASE + 'indexconvencional.php'
    );

    for (const row of html.matchAll(
      /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
    )) {
      const code = row[1].match(
        /vermas_convencional\.php\?code=(\d+)/i
      );

      const cell = row[1].match(
        /<td\b[^>]*>([\s\S]*?)<\/td>/i
      );

      if (!code || !cell) continue;

      const id = STATION_ALIASES[
        normalize(strip(cell[1]))
      ];

      if (id) {
        codes[id] = code[1];
      }
    }

  } catch (error) {
    errors.push({
      catalogo: error.message
    });
  }

  return codes;
}

function countMissing(id, start, end, existing, recovered) {
  const missing = [];

  let cursor = new Date(start + 'T00:00:00Z');

  const finish = new Date(end + 'T00:00:00Z');

  while (cursor <= finish) {
    const fecha = cursor.toISOString().slice(0, 10);
    const key = `${id}|${fecha}`;

    if (!existing.has(key) && !recovered.has(key)) {
      missing.push(fecha);
    }

    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return missing;
}

async function main() {
  const existing = loadExisting();

  const old = fs.existsSync(file('data/recuperados-dmh.json'))
    ? JSON.parse(read('data/recuperados-dmh.json'))
    : [];

  if (!Array.isArray(old)) {
    throw new Error(
      'El historial recuperado tiene un formato inválido.'
    );
  }

  const recovered = new Map(
    old.map(row => [`${row.id}|${row.fecha}`, row])
  );

  const previousTotal = recovered.size;
  const errors = [];

  const codes = await discoverCodes(
    loadKnownCodes(),
    errors
  );

  const end = paraguayToday();

  const start = FULL
    ? FULL_START
    : new Date(
        Date.parse(end) - 29 * 86400000
      ).toISOString().slice(0, 10);

  const ids = [
    ...new Set(Object.values(STATION_ALIASES))
  ];

  const stations = {};
  let added = 0;
  let successfulStations = 0;

  console.log('===================================');
  console.log('GEOlab - Recuperacion historica DMH');
  console.log('Desde:', start);
  console.log('Hasta:', end);
  console.log('Estaciones:', ids.length);
  console.log('===================================');

  for (const id of ids) {
    const code = codes[id];

    const before = countMissing(
      id, start, end, existing, recovered
    );

    const stats = {
      codigo: code || null,
      paginas: 0,
      completo: false,
      registrosConsultados: 0,
      recuperados: 0,
      faltantesAntes: before.length,
      faltantesDespues: before.length,
      fechasPendientes: before
    };

    stations[id] = stats;

    if (!code) {
      errors.push({
        id,
        error: 'Sin codigo oficial identificado'
      });
      continue;
    }

    if (!before.length) {
      stats.completo = true;
      successfulStations++;
      continue;
    }

    const seen = new Set();

    try {
      const maxPages = FULL ? 100 : 20;

      for (let page = 1; page <= maxPages; page++) {
        const url =
          BASE +
          `vermas_convencional.php?code=${code}&page=${page}`;

        const html = await get(url);
        const rows = parse(html);

        if (!rows.length) {
          throw new Error(
            'Tabla vacia o formato no reconocido'
          );
        }

        const signature = JSON.stringify(rows);

        if (seen.has(signature)) {
          throw new Error('Paginacion repetida');
        }

        seen.add(signature);

        stats.paginas++;
        stats.registrosConsultados += rows.length;

        for (const row of rows) {
          if (row.fecha < start || row.fecha > end) {
            continue;
          }

          const key = `${id}|${row.fecha}`;

          if (
            !existing.has(key) &&
            !recovered.has(key)
          ) {
            recovered.set(key, {
              id,
              fecha: row.fecha,
              nivel: row.nivel,
              source: url
            });

            added++;
            stats.recuperados++;

            console.log(
              `[RECUPERADO] ${id} ${row.fecha} ${row.nivel} m`
            );
          }
        }

        if (rows.some(row => row.fecha <= start)) {
          stats.completo = true;
          break;
        }

        const remaining = countMissing(
          id, start, end, existing, recovered
        );

        if (!remaining.length) {
          stats.completo = true;
          break;
        }

        await sleep(300);
      }

      if (!stats.completo) {
        throw new Error(
          'No se alcanzo el inicio del periodo'
        );
      }

    } catch (error) {
      errors.push({
        id,
        error: error.message
      });

      console.warn(
        `[INCIDENCIA] ${id}: ${error.message}`
      );
    }

    if (stats.paginas > 0) {
      successfulStations++;
    }

    const after = countMissing(
      id, start, end, existing, recovered
    );

    stats.faltantesDespues = after.length;
    stats.fechasPendientes = after;

    console.log(
      `[ESTACION] ${id}: ` +
      `${stats.recuperados} recuperados, ` +
      `${after.length} pendientes`
    );
  }

  const records = [...recovered.values()]
    .sort((a, b) =>
      a.fecha.localeCompare(b.fecha) ||
      a.id.localeCompare(b.id)
    );

  if (records.length < previousTotal) {
    throw new Error(
      'Proteccion del historial: perdida de registros.'
    );
  }

  const totalPending = Object.values(stations)
    .reduce(
      (sum, station) =>
        sum + station.faltantesDespues,
      0
    );

  const report = {
    actualizadoEn: new Date().toISOString(),
    fuente: BASE,
    desde: start,
    hasta: end,
    modo: FULL ? 'ampliado' : 'ultimos_30_dias',
    estacionesTotales: ids.length,
    estacionesProcesadas: successfulStations,
    agregados: added,
    total: records.length,
    pendientes: totalPending,
    estaciones: stations,
    errores: errors
  };

  writeAtomic(
    'data/recuperados-dmh.json',
    JSON.stringify(records, null, 2) + '\n'
  );

  writeAtomic(
    'data/recuperados-dmh.js',
    'window.DMH_RECUPERADOS = ' +
    JSON.stringify(records) +
    ';\n'
  );

  writeAtomic(
    'data/auditoria-recuperacion.json',
    JSON.stringify(report, null, 2) + '\n'
  );

  console.log('===================================');
  console.log('RESULTADO FINAL');
  console.log('Registros nuevos:', added);
  console.log('Registros conservados:', records.length);
  console.log('Pendientes:', totalPending);
  console.log('Incidencias:', errors.length);
  console.log('===================================');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      '\n## Recuperacion historica DMH\n\n' +
      `- Periodo: ${start} a ${end}\n` +
      `- Estaciones totales: ${ids.length}\n` +
      `- Estaciones procesadas: ${successfulStations}\n` +
      `- Registros nuevos: ${added}\n` +
      `- Total recuperado: ${records.length}\n` +
      `- Fechas pendientes: ${totalPending}\n` +
      `- Incidencias: ${errors.length}\n`
    );
  }

  // Evita indicar exito si todas las consultas fallaron.
  if (successfulStations === 0 || errors.length > 0) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error('[DMH BACKFILL]', error);
    process.exitCode = 1;
  });
}

module.exports = {
  parse,
  parseLevel,
  countMissing
};
