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
