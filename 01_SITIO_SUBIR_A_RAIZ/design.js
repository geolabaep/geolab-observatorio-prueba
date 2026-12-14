(()=>{
const q=s=>document.querySelector(s), flood=!!q('.mapstage'), body=document.body;
body.classList.add(flood?'mineral-flood':'mineral-hydro','mineral-v2');
const paths={map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',list:'M4 6h16M4 12h16M4 18h16',chart:'M3 3v18h18M6 16l5-6 4 3 6-8',table:'M3 4h18v16H3zM3 10h18M10 4v16',info:'M12 11v6M12 7v1 M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18',sun:'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',settings:'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',layers:'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5'};
const icon=k=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
function btn(label,k,fn){let b=document.createElement('button');b.type='button';b.className='mineral-railbtn';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(k);b.addEventListener('click',fn);return b}
function resize(){requestAnimationFrame(()=>requestAnimationFrame(()=>{try{if(typeof state!=='undefined')state.map?.invalidateSize();else if(typeof map!=='undefined')map.invalidateSize()}catch{}window.dispatchEvent(new Event('resize'))}))}
let rail=document.createElement('nav');rail.className='mineral-rail';rail.setAttribute('aria-label','Herramientas del observatorio');
let tools=document.createElement('div');tools.className='mineral-tools';
function togglePanel(){let open=!body.classList.toggle('mineral-collapsed');panelButton.setAttribute('aria-pressed',String(open));resize()}
const panelButton=btn(flood?'Herramientas':'Filtros y estaciones','list',togglePanel);panelButton.setAttribute('aria-pressed','true');
const theme=btn('Cambiar tema claro / oscuro','sun',()=>{body.classList.toggle('mineral-light');resize()});tools.append(theme);

function menu(label,k,items){const d=document.createElement('details');d.className='mineral-menu';const s=document.createElement('summary');s.title=label;s.setAttribute('aria-label',label);s.innerHTML=icon(k);d.append(s);const p=document.createElement('div');p.className='mineral-menu-items';items.forEach(a=>p.append(a));d.append(p);d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.mineral-menu[open]').forEach(x=>{if(x!==d)x.open=false})});return d}
function link(label,href){const a=document.createElement('a');a.textContent=label;a.href=href;return a}
if(!flood){
 const app=q('#app'), tabs=q('.tabs'), top=q('header .top'), meta=q('.header-meta');
 const original=[...tabs.querySelectorAll('a')], admin=original.filter(a=>a.href.includes('admin-dmh')), other=original.find(a=>!admin.includes(a));
 if(other){other.textContent='Inundaciones';other.className='mineral-switch';tools.prepend(other)}
 admin.forEach(a=>{a.removeAttribute('style');a.target='_blank';a.rel='noopener'});
 const info=btn('Información y visitas','info',()=>{meta.hidden=!meta.hidden;info.setAttribute('aria-expanded',String(!meta.hidden))});meta.hidden=true;meta.classList.add('mineral-info-flyout');info.setAttribute('aria-expanded','false');
 const kinds={monitor:'map',ops:'table',history:'chart',method:'info'};
 tabs.querySelectorAll('.tab').forEach(b=>{const label=b.textContent.replace(/^[^\p{L}]+/u,'').trim();b.title=label;b.setAttribute('aria-label',label);b.innerHTML=icon(kinds[b.dataset.tab])+`<span>${label}</span>`});
 rail.append(tabs,panelButton);const spacer=document.createElement('div');spacer.className='rail-spacer';rail.append(spacer,info);tools.append(menu('Administración','settings',admin));
 app.insertBefore(rail,q('#app>main'));top.append(tools);
 const monitor=q('#screen-monitor'),side=q('#sidebar-monitor');monitor.prepend(side);
}else{
 const workspace=q('.workspace'), header=q('.mapstage header');header.classList.add('mineral-flood-head');workspace.before(header);
 const title=document.createElement('div');title.className='mineral-flood-title';title.append(header.querySelector('h2'),...header.querySelectorAll(':scope > small'));header.append(title);
 tools.prepend(link('Hidrológico','../index.html'));header.append(tools);
 rail.append(btn('Mapa','map',()=>{q('#map').scrollIntoView({block:'nearest'});resize()}),panelButton,btn('Evolución temporal','chart',()=>{body.classList.toggle('mineral-time-hidden');resize()}),btn('Modelo de elevación','layers',()=>{body.classList.remove('mineral-collapsed');const d=q('#demDialog');if(d.hidden){const b=q('[aria-controls="demDialog"]');b?.click()}d.scrollIntoView({block:'nearest'});resize()}));
 workspace.prepend(rail);
 const lg=q('.mapstage .legend');if(lg){const h=lg.querySelector('b');if(h){const b=document.createElement('button');b.type='button';b.className='mineral-legend-toggle';b.textContent=h.textContent+' −';h.replaceWith(b);b.onclick=()=>{const v=lg.classList.toggle('mineral-legend-closed');b.textContent='Capas del mapa '+(v?'+':'−')}}}
}
if(matchMedia('(max-width:850px)').matches){body.classList.add('mineral-collapsed');panelButton.setAttribute('aria-pressed','false')}
resize();
})();

/* Mineral: paneles de análisis redimensionables, sin duplicar el mapa. */
(()=>{
 const main=document.querySelector('#app>main'), monitor=document.querySelector('#screen-monitor');if(!main||!monitor)return;
 const body=document.body, rail=document.querySelector('.mineral-rail'), filter=rail.querySelector('[title="Filtros y estaciones"]');
 const original=setTab; let current='monitor', fraction=.5, full=false;
 const handle=document.createElement('div');handle.className='mineral-splitter';handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-label','Ajustar tamaño del panel');handle.setAttribute('aria-orientation','vertical');handle.setAttribute('aria-valuemin','25');handle.setAttribute('aria-valuemax','75');handle.hidden=true;main.insertBefore(handle,monitor.nextSibling);
 const alertScreen=document.createElement('section');alertScreen.id='screen-alerts';alertScreen.className='screen';alertScreen.innerHTML='<div class="workspace" id="alerts-content"></div>';main.append(alertScreen);
 const panels=['ops','history','method','alerts'].map(t=>document.querySelector('#screen-'+t));
 function resize(){requestAnimationFrame(()=>state.map?.invalidateSize({pan:false}));}
 function size(v){fraction=Math.max(.25,Math.min(.75,v));main.style.setProperty('--analysis-width',(fraction*100)+'%');handle.setAttribute('aria-valuenow',String(Math.round(fraction*100)));resize()}
 function layout(){main.classList.toggle('mineral-split',current!=='monitor');main.classList.toggle('mineral-full',full&&current!=='monitor');monitor.classList.add('active');handle.hidden=current==='monitor'||full;panels.forEach(p=>p.classList.toggle('active',p.id==='screen-'+current));resize()}
 for(const p of panels){let bar=document.createElement('div');bar.className='mineral-analysis-bar';bar.innerHTML='<strong>'+({ops:'Centro operativo',history:'Análisis / historial',method:'Metodología',alerts:'Alertas hidrológicas'}[p.id.slice(7)])+'</strong><button type="button" data-expand>Ampliar</button><button type="button" data-close aria-label="Cerrar panel">×</button>';p.prepend(bar);bar.querySelector('[data-expand]').onclick=()=>{full=!full;panels.forEach(x=>x.querySelector('[data-expand]').textContent=full?'Ver mapa':'Ampliar');layout()};bar.querySelector('[data-close]').onclick=()=>setTab('monitor')}
 setTab=function(t){if(!['monitor','ops','history','method','alerts'].includes(t))return;current=t;full=false;panels.forEach(x=>x.querySelector('[data-expand]').textContent='Ampliar');if(t==='alerts'){document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'))}else original(t);layout();document.querySelector('.mineral-alert-button')?.setAttribute('aria-pressed',String(t==='alerts'))};
 // Vuelve al monitoreo si el filtro se pide desde otra sección y abre el panel.
 filter.addEventListener('click',()=>{if(current!=='monitor'){setTab('monitor');body.classList.remove('mineral-collapsed');filter.setAttribute('aria-pressed','true')}resize()});
 handle.addEventListener('pointerdown',e=>{e.preventDefault();handle.setPointerCapture(e.pointerId);handle.classList.add('dragging')});
 handle.addEventListener('pointermove',e=>{if(handle.hasPointerCapture(e.pointerId)){const r=main.getBoundingClientRect();size((r.right-e.clientX)/r.width)}});
 handle.addEventListener('lostpointercapture',()=>{handle.classList.remove('dragging');resize()});
 handle.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();size(e.key==='Home'?.25:e.key==='End'?.75:fraction+(e.key==='ArrowLeft'?.05:-.05))}});
 // Reutiliza el diálogo y el informe de Analytics existentes.
 const visits=document.createElement('button');visits.type='button';visits.className='mineral-railbtn mineral-visits';visits.title='Visualizaciones de la página';visits.setAttribute('aria-label',visits.title);visits.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 20h18M6 17v-5M12 17V4M18 17V8"/></svg>';visits.onclick=()=>document.getElementById('open-views-details')?.click();rail.append(visits);
 new ResizeObserver(resize).observe(monitor);size(.5);layout();
})();


(()=>{
const refs={bahia_negra:[4.71,4.95,5.44,6.37],fuerte_olimpo:[6.20,6.68,7.21,8.70],isla_margarita:[5.60,6.09,6.38,7.35],vallemi:[4.82,5.20,5.86,7.24],concepcion:[4.82,5.22,5.88,7.13],rosario:[4.70,5.11,5.78,6.93],asuncion:[4.87,5.36,6.01,7.32],villeta:[4.87,5.44,6.09,7.31],alberdi:[6.51,7.04,7.83,9.23],pilar:[5.82,6.25,6.89,8.23]};
const names=['Normal','Vigilancia','Advertencia','Crítico','Desastre'],colors=['#35ac68','#d5b52e','#e58b3b','#e5574b','#993e32'];
const source='https://www.meteorologia.gov.py/wp-content/uploads/2026/12/Informe_Hidrologico_Crecidas_Rio_Paraguay_01Dic2026_Actualizado.pdf';
const classify=(v,t)=>v>t[3]?4:v>=t[2]?3:v>=t[1]?2:v>=t[0]?1:0;
const fmt=v=>Number(v).toFixed(2).replace('.',',');const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ops=document.querySelector('#screen-ops'),rail=document.querySelector('.mineral-rail');if(!ops||!rail)return;
const panel=document.createElement('article');panel.id='hydro-alerts';panel.setAttribute('aria-label','Situación hidrológica');document.querySelector('#alerts-content').append(panel);
const btn=document.createElement('button');btn.type='button';btn.className='mineral-railbtn mineral-alert-button';btn.title='Situación y alertas hidrológicas';btn.setAttribute('aria-label',btn.title);btn.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3L2 20h20L12 3zM12 9v5M12 17v1"/></svg>';rail.insertBefore(btn,rail.querySelector('.rail-spacer'));btn.onclick=()=>setTab('alerts');
let filter='all',order='river',river='all',lastKey='';
const eby='https://eby.gov.py/alerta-hidrologica-n-2-17-de-enero-de-2018/';
const valid=d=>d&&d.nivel!==null&&d.nivel!==''&&Number.isFinite(Number(d.nivel));
function draw(force=false){const date=state.fechaVista,key=date+':'+DATA_INDEX.revision;if(!force&&lastKey===key)return;lastKey=key;
const rows=ESTACIONES_BASE.map(s=>{const d=stationAnalysis(s.id,date).last,v=valid(d)?Number(d.nivel):null,current=v!==null&&d.fecha===date,t=refs[s.id]||null,k=current&&t?classify(v,t):null,ebyStation=s.id==='ayolas',over=current&&ebyStation&&v>=4.5;
const previous=observedRows(s.id,date).filter(x=>x.fecha<date).at(-1);const prevK=previous&&t?classify(Number(previous.nivel),t):null;const change=k!==null&&prevK!==null&&k!==prevK?`${names[prevK]} → ${names[k]} (desde ${previous.fecha})`:'';
const rec=current&&typeof recordExcess==='function'?recordExcess(s.id,d):null;return {s,d,v,current,t,k,ebyStation,over,change,rec};});
const counts=names.map((_,i)=>rows.filter(r=>r.k===i).length),missing=rows.filter(r=>!r.current).length,uncovered=rows.filter(r=>!r.t&&!r.ebyStation).length;
const shown=rows.filter(r=>(river==='all'||r.s.rio===river)&&(filter==='all'||(filter==='missing'?!r.current:filter==='uncovered'?!r.t&&!r.ebyStation:filter==='eby'?r.ebyStation:r.k===Number(filter))));
if(order==='severity')shown.sort((a,b)=>(b.k??-1)-(a.k??-1));else shown.sort((a,b)=>a.s.rio.localeCompare(b.s.rio)||b.s.lat-a.s.lat);
const active=rows.filter(r=>r.k!==null&&r.k>=1);const changes=rows.filter(r=>r.change);const rivers=[...new Set(ESTACIONES_BASE.map(s=>s.rio))];
function row(r){let status=!r.current?'Sin lectura de la fecha':r.t?names[r.k]:r.ebyStation?(r.over?'Umbral de inundación alcanzado':'Por debajo del umbral EBY'):'Sin umbral de crecida verificado';let color=!r.current?'#929098':r.t?colors[r.k]:r.over?'#e5574b':'#929098';let graphic='';if(r.t||r.ebyStation){const edges=r.t?r.t:[4.5],lo=Math.floor(Math.min(0,r.v??0)),hi=Math.ceil(Math.max(1,r.v??0,...edges)+1),pct=x=>100*(x-lo)/(hi-lo),bounds=[lo,...edges,hi];graphic=`<div class="ha-axis"><span>${lo} m</span><span>${hi} m</span></div><div class="ha-track" role="img" aria-label="Nivel y umbrales de ${esc(r.s.nombre)}">${bounds.slice(0,-1).map((x,i)=>`<span class="ha-band" style="left:${pct(x)}%;width:${pct(bounds[i+1])-pct(x)}%;background:${r.t?colors[i]:i?'#e5574b':'#929098'}"></span>`).join('')}${edges.map(x=>`<span class="ha-threshold" style="left:${pct(x)}%" title="${fmt(x)} m"></span>`).join('')}${r.v===null?'':`<span class="ha-fill" style="left:${pct(Math.min(0,r.v))}%;width:${Math.abs(pct(r.v)-pct(0))}%;background:${color}"></span>`}</div><small>${r.t?r.t.map((x,i)=>'P'+[85,90,95,99][i]+' '+fmt(x)+' m').join(' · '):'EBY: 4,50 m · referencia publicada 17/01/2018'}</small>`;}
return `<div class="ha-row"><div class="ha-label"><b>${esc(r.s.nombre)}</b><strong>${r.v===null?'Sin dato':fmt(r.v)+' m'}</strong></div><small>${esc(r.s.rio)} · ${r.d?.fecha?esc(r.d.fecha):'Sin lectura'}</small><p class="ha-state" style="--c:${color}">${status}</p>${graphic}${r.change?`<p class="ha-note">Cambio observado: ${esc(r.change)}</p>`:''}${r.rec?`<p class="ha-note">Máximo histórico anterior superado: +${r.rec.cm} cm (indicador GEOlab)</p>`:''}${r.ebyStation?`<small><a href="${eby}" target="_blank" rel="noopener">Fuente EBY</a> · criterio distinto de DMH</small>`:''}</div>`;}
const scroll=panel.parentElement.scrollTop;panel.innerHTML=`<h2>Alertas hidrológicas</h2><p>${esc(date)} · ${rows.length} estaciones · ${missing} sin lectura de la fecha</p><div class="ha-note">Indicadores calculados automáticamente con cada boletín cargado. Referencias DMH 01/12/2026: 10 estaciones; EBY: Ayolas; ${uncovered} sin umbral de crecida verificado. No son avisos oficiales ni pronósticos.</div><div class="ha-control"><label>Fecha <select id="ha-date">${[...DATA_INDEX.dates].reverse().map(d=>`<option value="${esc(d)}" ${d===date?'selected':''}>${esc(d)}</option>`).join('')}</select></label><button id="ha-reload">Recargar datos publicados</button></div><div class="ha-counts">${names.map((n,i)=>`<button data-ha="${i}" aria-pressed="${filter===String(i)}" style="border-left:5px solid ${colors[i]}"><span>${n}</span><b>${counts[i]}</b></button>`).join('')}<button data-ha="eby" aria-pressed="${filter==='eby'}">Referencia EBY</button><button data-ha="uncovered" aria-pressed="${filter==='uncovered'}">Sin umbral ${uncovered}</button><button data-ha="missing" aria-pressed="${filter==='missing'}">Sin lectura ${missing}</button></div><div class="ha-control"><button data-ha="all" aria-pressed="${filter==='all'}">Todas</button><label>Río <select id="ha-river"><option value="all">Todos</option>${rivers.map(r=>`<option ${river===r?'selected':''}>${esc(r)}</option>`).join('')}</select></label><label>Orden <select id="ha-order"><option value="river" ${order==='river'?'selected':''}>Por río</option><option value="severity" ${order==='severity'?'selected':''}>Prioridad DMH</option></select></label></div><p><b>${active.length} estaciones sobre P85 o igual · ${changes.length} cambios de categoría observados</b></p><p>${shown.length} de ${rows.length} estaciones</p>${shown.map(row).join('')||'<p>No hay estaciones con estos filtros.</p>'}<p><a href="${source}" target="_blank" rel="noopener">Informe DMH</a> · <a href="https://www.meteorologia.gov.py/nivel-rio/indexconvencional.php" target="_blank" rel="noopener">Lecturas oficiales</a></p><small>Los cambios se comparan con la lectura anterior disponible, no necesariamente de 24 horas. P99 incluido en Crítico; Desastre por encima de P99. No se extrapolan categorías a estaciones sin referencias. La referencia EBY requiere confirmación de vigencia y escala antes de producción.</small>`;
panel.querySelectorAll('[data-ha]').forEach(b=>b.onclick=()=>{filter=b.dataset.ha;draw(true)});panel.querySelector('#ha-order').onchange=e=>{order=e.target.value;draw(true)};panel.querySelector('#ha-river').onchange=e=>{river=e.target.value;draw(true)};panel.querySelector('#ha-date').onchange=e=>{cambiarFechaMapa(e.target.value);draw(true)};panel.querySelector('#ha-reload').onclick=()=>location.reload();panel.parentElement.scrollTop=scroll;
btn.title='Situación y alertas hidrológicas ('+active.length+' referencias DMH superadas o alcanzadas)';btn.setAttribute('aria-label',btn.title);}
const old=flushUIUpdate;flushUIUpdate=function(){old();draw()};const prior=setTab;setTab=function(t){prior(t);draw()};draw(true);
})();
