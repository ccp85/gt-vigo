// ---------- Los menús del mundo abierto en los minijuegos (menusmini.js) ----------
// Surf, basket, golf y motos de agua: la misma barra de arriba (sonido, pantalla completa, fps, calidad, clima, cámara donde la hay y salir)
// y los mismos ajustes en las fichas de salida y de llegada. Con el menú de calidad o de clima abierto el juego espera.
// Pausa (mmPausa) con Esc, ⏸, Menú del mando, al cambiar de pestaña o al salir de pantalla completa con Esc: seguir, reiniciar o salir; la
// ficha de la pausa se pinta en la del propio juego, con sus colores.
// La senda do Lagares lleva lo suyo en lagares.js; de ahí salen lgrAj, lgrAjOn y lgrAjPinta. Va antes de surf.js para mirar las teclas
// antes que los minijuegos (Esc cierra el menú, no la partida). window.__MENUSMINI_OFF=true lo quita.
// arr: lo que va en lo alto de la pantalla; si choca con la barra baja junto (la primera pieza es la que se mide, y las de «mide»)
const MMN={L:[],p:null,pausa(){if(MMN.p&&!MMN.p.S.on)MMN.p=null;return MMN.p},menu:()=>document.getElementById('calMenu')||document.getElementById('climaMenu'),
 act(){for(const m of MMN.L)if(m.S.on)return m;return null},ficha(){for(const m of MMN.L)if(m.S.ficha)return m;return null}};window.__MMN=MMN;
addEventListener('keydown',e=>{const c=e.code,a=MMN.act();
 if(a){const m=MMN.menu();if(m){if(c==='Escape'){m.remove();e.preventDefault()}e.stopImmediatePropagation();return}
  if(MMN.pausa()){const q=x=>{const b=a.F.querySelector(x);b&&b.click()},f=document.activeElement;if(c==='Escape'||c==='Enter'&&(f===document.body||f.classList.contains('go'))){if(!e.repeat)q('.go');e.preventDefault()}
   else if(c==='Backspace'){if(!e.repeat)q('.re');e.preventDefault()}else if(!/^(Tab|Enter|Space|F\d+)$/.test(c))e.preventDefault();e.stopImmediatePropagation();return}
  if(c==='Escape'){if(!e.repeat)mmPausa();e.preventDefault();e.stopImmediatePropagation();return}
  if(c==='KeyP'){if(!e.repeat)document.getElementById('bFps').click();e.preventDefault();e.stopImmediatePropagation()}return}
 // en las fichas, Intro y Espacio sobre un ajuste lo cambian (si no, empezarían la partida)
 if((c==='Enter'||c==='Space')&&MMN.ficha()&&document.activeElement&&document.activeElement.closest('.aj'))e.stopImmediatePropagation()},true);
// el toque que cierra un menú no cuenta como golpe ni como tiro
addEventListener('pointerdown',e=>{const m=MMN.act()&&MMN.menu();if(m&&!m.contains(e.target)&&!(e.target.closest&&e.target.closest('.bar')))e.stopImmediatePropagation()},true);
addEventListener('click',e=>{const a=MMN.act();if(!a)return;const b=e.target.closest&&e.target.closest('.bar button');if(!b)return;b.blur();if(b.id==='bFull')MMN.fsB=true;
 if(b.id==='bCam'){e.stopImmediatePropagation();a.cam&&a.cam()}else if(b.id==='bCoche'){e.stopImmediatePropagation();const m=MMN.menu();m&&m.remove();a.fin()}},true);
// la partida ya acabada no se pausa: está a punto de salir el resultado
function mmPausa(){const a=MMN.act();if(!a||MMN.pausa()||a.S.ficha||a.acaba&&a.acaba())return;const m=MMN.menu();m&&m.remove();MMN.p=a;a.S.ficha=true;for(const k in a.S.k)if(a.S!==BK||!/^[abc]$/.test(k))a.S.k[k]=0;
 const tc=matchMedia('(pointer:coarse)').matches;let t='';try{t=a.txt()}catch(e){}
 a.F.innerHTML=`<div class="c" role="dialog" aria-label="Pausa" style="max-width:380px"><div class="in"><h2>⏸️ Pausa</h2><p class="sub">${t}</p><div class="acc" style="flex-direction:column;align-items:stretch"><button class="go menu">▶ Seguir</button><button class="no re">🔁 Reiniciar${tc?'':' (Retroceso)'}</button><button class="no fuera">${a.sal}</button></div></div></div>`;a.F.hidden=false;
 const c=f=>()=>{a.F.hidden=true;a.S.ficha=false;MMN.p=null;if(document.activeElement)document.activeElement.blur();f&&f()};a.F.querySelector('.go').onclick=c();a.F.querySelector('.re').onclick=c(a.re);a.F.querySelector('.fuera').onclick=c(a.fin);
 setTimeout(()=>{const b=a.F.querySelector('.go');b&&MMN.pausa()&&b.focus({preventScroll:true})},50)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)mmPausa()});
function mmBarra(){const a=MMN.act();if(!a)return;const b=document.querySelector('.bar').getBoundingClientRect();if(!b.width)return;const s=a.mm||0;let choca=false,y=1e9;
 for(const q of a.mide){const e=a.H.querySelector(q);if(!e)continue;const r=e.getBoundingClientRect();if(!r.width)continue;y=Math.min(y,r.top-s);if(r.right+8>b.left)choca=true}
 const n=choca?Math.max(0,Math.round(b.bottom+6-y)):0;if(n!==s){a.mm=n;a.H.style.setProperty('--mm',n+'px')}
 // el minimapa solo baja si el marcador, ya en su fila, le cae encima
 const k=a.H.querySelector('.mapa');if(k&&k.offsetWidth){const c=n&&a.H.querySelector('.mar').getBoundingClientRect().right+6>k.getBoundingClientRect().left;k.style.marginTop=c?n+'px':''}}
function mmFicha(F){const i=F.querySelector('.in');if(!i||i.querySelector('.aj'))return;const p=i.querySelector(':scope>.acc');if(!p)return;p.insertAdjacentHTML('beforebegin',lgrAj());lgrAjOn(F)}
function mmIni(){if(window.__MENUSMINI_OFF)return;
 MMN.L.push({S:SG,H:SGH,F:SGF,fin:()=>sgTerminar('menu'),re:()=>{sgTerminar('salir');sgEmpezar()},sal:'Salir del surf',txt:()=>`${Math.round(SG.pts).toLocaleString('es')} puntos · ${SG.olas} ola${SG.olas===1?'':'s'}`,mide:['.top'],arr:['.top','.bal','.retos']},
  {S:BK,H:BKH,F:BKF,fin:()=>bkTerminar('menu'),re:()=>{bkTerminar('salir');bkEmpezar()},sal:'Salir del basket',acaba:()=>BK.fase==='fin',txt:()=>BKH.querySelector('.modo').textContent+' · '+(BK.modo==='ent'?BK.st.pts+' puntos':BK.pts.join(' – ')),mide:['.mar','.modo'],arr:['.mar','.modo']},
  {S:GJ,H:GJH,F:GJF,fin:()=>gjTerminar('menu'),re:()=>{gjTerminar('salir');gjEmpezar()},sal:'Salir del golf',txt:()=>GJ_MODOS[GJ.modo].n+(GJ.prac||GJ.cer?'':' · hoyo '+GJ.h.n),mide:['.mar','.tab:not(.gr)'],arr:['.mar','.tab:not(.gr)','.inf']},
  {S:MR,H:MRH,F:MRF,fin:()=>mrTerminar('menu'),re:()=>{mrTerminar('salir');mrEmpezar()},sal:'Salir de las motos',acaba:()=>MR.fin,txt:()=>({carrera:'Carrera',crono:'Contrarreloj',trucos:'Acrobacias'})[MR.modo]+' · '+mrT(MR.t),cam:()=>{MR.cam.lejos=!MR.cam.lejos},mide:['.mar'],arr:['.mar','.inf']});
 const J='body:is(.surfg,.bkg:not(.lgrg))',M=J+'.lite',st=document.createElement('style');
 st.textContent=`${J} .bar{display:flex!important;z-index:21;top:calc(12px + env(safe-area-inset-top,0px));left:auto!important;right:calc(max(10px,env(safe-area-inset-right,0px)) + 46px)!important;max-width:calc(100% - 70px)!important}
.mmP{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));border:0;background:rgba(14,18,32,.75);color:#fff;border-radius:999px;width:38px;height:38px;font:800 14px var(--body);cursor:pointer;pointer-events:auto;padding:0}
${[...['bGPS','bRadio','bChoque','bTut','bJoy'].map(q=>J+' .bar>#'+q),J+':not(.mrg) .bar>#bCam',J+' #calMenu [data-r]',...MMN.L.map(m=>'#'+m.H.id+' .x')].join(',')}{display:none!important}
${M} .bar{flex-wrap:nowrap!important;gap:4px!important}${M} .bar button[data-ico]{font-size:0!important;min-width:40px;width:40px;height:38px;padding:0!important;place-items:center}${M} .bar button[data-ico]::before{content:attr(data-ico);font-size:18px;line-height:36px}
${MMN.L.map(m=>m.arr.map(q=>'#'+m.H.id+' '+q).join(',')+'{margin-top:var(--mm,0px)}'+`#${m.F.id} .aj .sel button{min-width:0;padding:8px 2px}#${m.F.id} .aj .sel+.sel{margin-top:6px}#${m.F.id} .aj button[hidden]{display:none}#${m.F.id} .aj{margin-bottom:10px}#${m.F.id} .acc[style] button{flex:none}`).join('\n')}`;
 document.head.appendChild(st);
 for(const m of MMN.L){const b=document.createElement('button');b.className='mmP';b.textContent='⏸';b.title='Pausa';b.setAttribute('aria-label','Pausa');b.onclick=()=>{b.blur();mmPausa()};m.H.appendChild(b);new MutationObserver(()=>mmFicha(m.F)).observe(m.F,{childList:true});new MutationObserver(mmBarra).observe(m.H,{attributes:true,attributeFilter:['hidden']})}
 setInterval(mmBarra,400);addEventListener('resize',mmBarra);
 // a pantalla completa el navegador se queda el Esc: sale de ella y aquí se cierra también el menú o se pone la pausa
 for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{const b=MMN.fsB;MMN.fsB=false;for(const m of MMN.L)lgrAjPinta(m.F);if(!b&&!lgrFs()&&MMN.act()){const q=MMN.menu();if(q)q.remove();else mmPausa()}});
 // mando: el botón Menú pausa en vez de terminar
 const pad=f=>(b,ax,dn)=>f(b,ax,k=>{if(k!==9)return dn(k);if(dn(9))mmPausa();return false});sgPad=pad(sgPad);bkPad=pad(bkPad);gjPad=pad(gjPad);mrPad=pad(mrPad);
 const u0=updateCar;updateCar=function(dt){if(MMN.act()&&(MMN.menu()||MMN.pausa())){if(MR.on&&MR.eng)try{MR.eng.g.gain.setTargetAtTime(0,AC.currentTime,.04)}catch(e){}return}return u0(dt)}}
setTimeout(()=>{try{mmIni()}catch(e){console.warn('menusmini',e)}},0);
// ---------- fin de menusmini.js
