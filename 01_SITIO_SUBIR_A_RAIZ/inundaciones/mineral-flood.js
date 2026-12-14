(()=>{
 const q=s=>document.querySelector(s), side=q('#mobile-flood-tools'), rail=q('.workspace>.mineral-rail'), time=q('#mobile-flood-timeline');
 if(!side||!rail||!time)return;
 document.body.classList.add('flood-refined');
 const resize=()=>requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 const reveal=()=>{document.body.classList.remove('mineral-collapsed');rail.querySelector('[title="Herramientas"]')?.setAttribute('aria-pressed','true');resize()};
 const title=document.createElement('div');title.className='flood-panel-title';title.innerHTML='<span>Área de estudio</span><button type="button" title="Ocultar panel" aria-label="Ocultar panel">×</button>';side.prepend(title);title.querySelector('button').onclick=()=>rail.querySelector('[title="Herramientas"]')?.click();
 const actions=q('.actions'), status=q('#status'), point=q('#point');
 const head=document.createElement('h3');head.className='flood-group-title';head.textContent='Herramientas de análisis';actions.before(head);
 const results=document.createElement('details');results.className='flood-results';results.open=true;const sum=document.createElement('summary');sum.textContent='Superficies estimadas';results.append(sum);
 const section=[...side.querySelectorAll(':scope > .sectionTitle')].find(x=>x.textContent.includes('Superficie'));
 if(section){section.before(results);let n=section.nextElementSibling;while(n&&n!==head&&n!==actions){let next=n.nextElementSibling;results.append(n);n=next}section.remove()}
 const technical=document.createElement('details');technical.className='flood-technical';const ts=document.createElement('summary');ts.textContent='Fuentes y actualización';technical.append(ts);actions.append(technical);['settingsBtn','settingsDialog','refresh'].forEach(id=>{const e=document.getElementById(id);if(e)technical.append(e)});
 const make=(label,path,fn)=>{const b=document.createElement('button');b.type='button';b.className='mineral-railbtn';b.title=label;b.setAttribute('aria-label',label);b.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;b.onclick=fn;return b};
 const open=(id,sectionId)=>{reveal();let s=document.getElementById(sectionId);if(s.hidden||getComputedStyle(s).display==='none')document.getElementById(id).click();document.getElementById(id).scrollIntoView({block:'nearest'});};
 rail.append(make('Escenarios de crecida','M3 18h18M3 14q3-3 6 0t6 0 6 0M12 10V3m-4 4 4-4 4 4',()=>open('scenarioBtn','scenarioPanel')),make('Contraste satelital','M9 9l6 6-3 3-6-6zM3 6l3-3 5 5-3 3zM13 16l3-3 5 5-3 3zM15 9l4-4M17 3l4 4',()=>open('verify','satDialog')),make('Fuentes y actualización','M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',()=>{reveal();technical.open=true;technical.scrollIntoView({block:'nearest'})}));
 const h=q('.mineral-flood-title');if(h){const small=h.querySelectorAll('small');if(small.length>1)small[0].classList.add('flood-version')}
 const t=time.querySelector('h2');if(t){t.textContent='Evolución del río Paraguay';const b=document.createElement('button');b.type='button';b.className='flood-time-close';b.title='Ocultar evolución temporal';b.textContent='−';b.onclick=()=>rail.querySelector('[title="Evolución temporal"]')?.click();t.append(b)}
 if(status)status.classList.add('flood-status');if(point)point.classList.add('flood-status');
 // The legend toggle must preserve the original dynamic visibility of each layer.
 resize();
})();
