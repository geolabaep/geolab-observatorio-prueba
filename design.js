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
 const panels=['ops','history','method'].map(t=>document.querySelector('#screen-'+t));
 function resize(){requestAnimationFrame(()=>state.map?.invalidateSize({pan:false}));}
 function size(v){fraction=Math.max(.25,Math.min(.75,v));main.style.setProperty('--analysis-width',(fraction*100)+'%');handle.setAttribute('aria-valuenow',String(Math.round(fraction*100)));resize()}
 function layout(){main.classList.toggle('mineral-split',current!=='monitor');main.classList.toggle('mineral-full',full&&current!=='monitor');monitor.classList.add('active');handle.hidden=current==='monitor'||full;panels.forEach(p=>p.classList.toggle('active',p.id==='screen-'+current));resize()}
 for(const p of panels){let bar=document.createElement('div');bar.className='mineral-analysis-bar';bar.innerHTML='<strong>'+({ops:'Centro operativo',history:'Análisis / historial',method:'Metodología'}[p.id.slice(7)])+'</strong><button type="button" data-expand>Ampliar</button><button type="button" data-close aria-label="Cerrar panel">×</button>';p.prepend(bar);bar.querySelector('[data-expand]').onclick=()=>{full=!full;panels.forEach(x=>x.querySelector('[data-expand]').textContent=full?'Ver mapa':'Ampliar');layout()};bar.querySelector('[data-close]').onclick=()=>setTab('monitor')}
 setTab=function(t){if(!['monitor','ops','history','method'].includes(t))return;current=t;full=false;panels.forEach(x=>x.querySelector('[data-expand]').textContent='Ampliar');original(t);layout()};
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
const panel=document.createElement('article');panel.id='hydro-alerts';panel.setAttribute('aria-label','Situación hidrológica');ops.querySelector('.mineral-analysis-bar').after(panel);
const btn=document.createElement('button');btn.type='button';btn.className='mineral-railbtn';btn.title='Situación y alertas hidrológicas';btn.setAttribute('aria-label',btn.title);btn.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3L2 20h20L12 3zM12 9v5M12 17v1"/></svg>';rail.insertBefore(btn,rail.querySelector('.rail-spacer'));btn.onclick=()=>{setTab('ops');panel.scrollIntoView({block:'nearest'});};
let filter='all',order='river',lastKey='';
function draw(force=false){const date=state.fechaVista;const key=date+':'+DATA_INDEX.revision;if(!force&&lastKey===key)return;lastKey=key;
const rows=Object.entries(refs).map(([id,t])=>{const s=ESTACIONES_BASE.find(x=>x.id===id);const d=stationData(id,date);const valid=d&&d.nivel!==null&&d.nivel!==''&&Number.isFinite(Number(d.nivel));const current=valid&&d.fecha===date;const v=valid?Number(d.nivel):null;return {id,t,name:s?.nombre||id,d,v,current,k:current?classify(v,t):null}});
const counts=names.map((_,i)=>rows.filter(r=>r.k===i).length);const missing=rows.filter(r=>r.k===null).length;const uncovered=ESTACIONES_BASE.filter(s=>!refs[s.id]);const max=Math.ceil(Math.max(10,...rows.map(r=>r.v??0),...rows.map(r=>r.t[3])));const min=Math.floor(Math.min(0,...rows.map(r=>r.v??0)));const pct=v=>100*(v-min)/(max-min);const active=rows.filter(r=>r.k!==null&&r.k>=1);const shown=rows.filter(r=>filter==='all'||(filter==='missing'?r.k===null:r.k===Number(filter)));if(order==='severity')shown.sort((a,b)=>(b.k??-1)-(a.k??-1));
panel.innerHTML=`<h2>Situación hidrológica · Río Paraguay</h2><p>Fecha consultada: <b>${esc(date)}</b> · ${10-missing}/10 estaciones con lectura de la fecha · ${uncovered.length} sin umbrales documentados.</p><div class="ha-note"><b>Indicador experimental GEOlab</b><br>Clasificación calculada con referencias DMH del informe 30/11–01/12/2026. No es un aviso oficial ni un pronóstico. Los umbrales pueden haber sido revisados por la DMH.</div><div class="ha-counts">${names.map((n,i)=>`<button data-ha="${i}" aria-pressed="${filter===String(i)}" style="border-left:5px solid ${colors[i]}"><span>${n}</span><b>${counts[i]}</b></button>`).join('')}<button data-ha="missing" aria-pressed="${filter==='missing'}">Sin lectura del día ${missing}</button></div><div class="ha-control"><button data-ha="all" aria-pressed="${filter==='all'}">Todas</button><label>Orden <select id="ha-order"><option value="river" ${order==='river'?'selected':''}>Norte a sur</option><option value="severity" ${order==='severity'?'selected':''}>Prioridad</option></select></label></div><p><b>Alertas indicativas:</b> ${active.length?active.sort((a,b)=>b.k-a.k).map(r=>esc(r.name)+' ('+names[r.k]+')').join(', '):'Sin superaciones en las lecturas disponibles.'}</p><div class="ha-axis"><span>${min} m</span><span>${max} m</span></div>${shown.map(r=>{const edges=[min,...r.t,max];const bands=colors.map((c,i)=>`<span class="ha-band" style="left:${pct(edges[i])}%;width:${pct(edges[i+1])-pct(edges[i])}%;background:${c}"></span>`).join('');const marks=r.t.map(v=>`<span class="ha-threshold" style="left:${pct(v)}%" title="${fmt(v)} m"></span>`).join('');let fill=r.v===null?'':`<span class="ha-fill" style="left:${pct(Math.min(0,r.v))}%;width:${Math.abs(pct(r.v)-pct(0))}%;background:${r.k===null?'#929098':colors[r.k]}"></span>`;return `<div class="ha-row"><div class="ha-label"><b>${esc(r.name)}</b><span>${r.v===null?'Sin lectura':fmt(r.v)+' m'} · <span class="ha-state" style="--c:${r.k===null?'#999':colors[r.k]}">${r.k===null?'Sin lectura de la fecha':names[r.k]}</span></span></div><div class="ha-track" role="img" aria-label="${esc(r.name)}: ${r.v===null?'sin lectura':fmt(r.v)+' metros'}">${bands}${marks}${fill}</div><small>P85 ${fmt(r.t[0])} · P90 ${fmt(r.t[1])} · P95 ${fmt(r.t[2])} · P99 ${fmt(r.t[3])}${r.d?.fecha&&r.d.fecha!==date?' · Última lectura '+esc(r.d.fecha):''}</small></div>`}).join('')}<details class="ha-uncovered"><summary>${uncovered.length} estaciones sin umbrales documentados</summary><ul>${uncovered.map(s=>`<li>${esc(s.nombre)}</li>`).join('')}</ul></details><p><a href="${source}" target="_blank" rel="noopener">Informe de referencia DMH / DINAC</a> · <a href="https://www.meteorologia.gov.py/nivel-rio/indexconvencional.php" target="_blank" rel="noopener">Lecturas oficiales</a></p><small>Convención: P85, P90 y P95 incluidos en la categoría superior; P99 incluido en Crítico. No se interpolan lecturas ni se aplican umbrales a otras estaciones.</small>`;
panel.querySelectorAll('[data-ha]').forEach(b=>b.onclick=()=>{filter=b.dataset.ha;draw(true)});panel.querySelector('#ha-order').onchange=e=>{order=e.target.value;draw(true)};
btn.title='Situación y alertas hidrológicas ('+active.length+' superaciones)';btn.setAttribute('aria-label',btn.title);}
const old=flushUIUpdate;flushUIUpdate=function(){old();draw()};const prior=setTab;setTab=function(t){prior(t);draw()};draw(true);
})();
