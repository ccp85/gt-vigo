// ---------- Los menús del mundo abierto en los minijuegos (menusmini.js) ----------
// Surf, basket, golf y motos de agua: la misma barra de arriba (sonido, pantalla completa, fps, calidad, clima, cámara donde la hay y salir)
// y los mismos ajustes en las fichas de salida y de llegada. Con el menú de calidad o de clima abierto el juego espera.
// La senda do Lagares lleva lo suyo en lagares.js; de ahí salen lgrAj, lgrAjOn y lgrAjPinta. Va antes de surf.js para mirar las teclas
// antes que los minijuegos (Esc cierra el menú, no la partida). window.__MENUSMINI_OFF=true lo quita.
// arr: lo que va en lo alto de la pantalla; si choca con la barra baja junto (la primera pieza es la que se mide, y las de «mide»)
const MMN={L:[],menu:()=>document.getElementById('calMenu')||document.getElementById('climaMenu'),
 act(){for(const m of MMN.L)if(m.S.on)return m;return null},ficha(){for(const m of MMN.L)if(m.S.ficha)return m;return null}};window.__MMN=MMN;
addEventListener('keydown',e=>{const c=e.code,a=MMN.act();
 if(a){const m=MMN.menu();if(m){if(c==='Escape'){m.remove();e.preventDefault()}e.stopImmediatePropagation();return}
  if(c==='KeyP'){if(!e.repeat)document.getElementById('bFps').click();e.preventDefault();e.stopImmediatePropagation()}return}
 // en las fichas, Intro y Espacio sobre un ajuste lo cambian (si no, empezarían la partida)
 if((c==='Enter'||c==='Space')&&MMN.ficha()&&document.activeElement&&document.activeElement.closest('.aj'))e.stopImmediatePropagation()},true);
// el toque que cierra un menú no cuenta como golpe ni como tiro
addEventListener('pointerdown',e=>{const m=MMN.act()&&MMN.menu();if(m&&!m.contains(e.target)&&!(e.target.closest&&e.target.closest('.bar')))e.stopImmediatePropagation()},true);
addEventListener('click',e=>{const a=MMN.act();if(!a)return;const b=e.target.closest&&e.target.closest('.bar button');if(!b)return;b.blur();
 if(b.id==='bCam'){e.stopImmediatePropagation();a.cam&&a.cam()}else if(b.id==='bCoche'){e.stopImmediatePropagation();const m=MMN.menu();m&&m.remove();a.fin()}},true);
function mmBarra(){const a=MMN.act();if(!a)return;const b=document.querySelector('.bar').getBoundingClientRect();if(!b.width)return;const s=a.mm||0;let choca=false,y=1e9;
 for(const q of a.mide){const e=a.H.querySelector(q);if(!e)continue;const r=e.getBoundingClientRect();if(!r.width)continue;y=Math.min(y,r.top-s);if(r.right+8>b.left)choca=true}
 const n=choca?Math.max(0,Math.round(b.bottom+6-y)):0;if(n!==s){a.mm=n;a.H.style.setProperty('--mm',n+'px')}
 // el minimapa solo baja si el marcador, ya en su fila, le cae encima
 const k=a.H.querySelector('.mapa');if(k&&k.offsetWidth){const c=n&&a.H.querySelector('.mar').getBoundingClientRect().right+6>k.getBoundingClientRect().left;k.style.marginTop=c?n+'px':''}}
function mmFicha(F){const i=F.querySelector('.in');if(!i||i.querySelector('.aj'))return;const p=i.querySelector(':scope>.acc');if(!p)return;p.insertAdjacentHTML('beforebegin',lgrAj());lgrAjOn(F)}
function mmIni(){if(window.__MENUSMINI_OFF)return;
 MMN.L.push({S:SG,H:SGH,F:SGF,fin:()=>sgTerminar('menu'),mide:['.top'],arr:['.top','.bal','.retos']},
  {S:BK,H:BKH,F:BKF,fin:()=>bkTerminar('menu'),mide:['.mar','.modo'],arr:['.mar','.modo']},
  {S:GJ,H:GJH,F:GJF,fin:()=>gjTerminar('menu'),mide:['.mar','.tab:not(.gr)'],arr:['.mar','.tab:not(.gr)','.inf']},
  {S:MR,H:MRH,F:MRF,fin:()=>mrTerminar('menu'),cam:()=>{MR.cam.lejos=!MR.cam.lejos},mide:['.mar'],arr:['.mar','.inf']});
 const J='body:is(.surfg,.bkg:not(.lgrg))',M=J+'.lite',st=document.createElement('style');
 st.textContent=`${J} .bar{display:flex!important;z-index:21;top:calc(12px + env(safe-area-inset-top,0px));left:auto!important;right:max(10px,env(safe-area-inset-right,0px))!important;max-width:calc(100% - 20px)!important}
${[...['bGPS','bRadio','bChoque','bTut','bJoy'].map(q=>J+' .bar>#'+q),J+':not(.mrg) .bar>#bCam',J+' #calMenu [data-r]',...MMN.L.map(m=>'#'+m.H.id+' .x')].join(',')}{display:none!important}
${M} .bar{flex-wrap:nowrap!important;gap:4px!important}${M} .bar button[data-ico]{font-size:0!important;min-width:40px;width:40px;height:38px;padding:0!important;place-items:center}${M} .bar button[data-ico]::before{content:attr(data-ico);font-size:18px;line-height:36px}
${MMN.L.map(m=>m.arr.map(q=>'#'+m.H.id+' '+q).join(',')+'{margin-top:var(--mm,0px)}'+`#${m.F.id} .aj .sel button{min-width:0;padding:8px 2px}#${m.F.id} .aj .sel+.sel{margin-top:6px}#${m.F.id} .aj button[hidden]{display:none}#${m.F.id} .aj{margin-bottom:10px}`).join('\n')}`;
 document.head.appendChild(st);
 for(const m of MMN.L){new MutationObserver(()=>mmFicha(m.F)).observe(m.F,{childList:true});new MutationObserver(mmBarra).observe(m.H,{attributes:true,attributeFilter:['hidden']})}
 setInterval(mmBarra,400);addEventListener('resize',mmBarra);
 // a pantalla completa el navegador se queda el Esc: sale de ella y aquí se cierra también el menú
 for(const t of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{for(const m of MMN.L)lgrAjPinta(m.F);if(!lgrFs()&&MMN.act()){const q=MMN.menu();q&&q.remove()}});
 const u0=updateCar;updateCar=function(dt){if(MMN.act()&&MMN.menu()){if(MR.on&&MR.eng)try{MR.eng.g.gain.setTargetAtTime(0,AC.currentTime,.04)}catch(e){}return}return u0(dt)}}
setTimeout(()=>{try{mmIni()}catch(e){console.warn('menusmini',e)}},0);
// ---------- fin de menusmini.js
