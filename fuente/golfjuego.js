// ================= Minijuego: Golf en el Real Aero Club de Vigo (Peinador) · golfjuego.js (lo mete edit_golfjuego.py) =================
// Se juega en el campo que monta peinador.js (peiGolf, datos en GOLF). En el GPS, «🎯 Misiones» → «⛳ Golf en Peinador»: la línea azul
// lleva al aparcamiento del club; al llegar (o a pie junto a la salida del 1) sale la ficha y eliges 9 hoyos, 3 hoyos o la cancha de prácticas.
//  - ◀ ▶ apuntar (Mayús: fino) · ▲ ▼ cambiar de palo · Espacio / ⛳ mantener para cargar la fuerza y soltar para golpear · V vista desde arriba.
//  - La bola vuela con resistencia del aire y viento, bota y rueda según dónde cae (salida, calle, antegreen, green, rough, búnker, camino),
//    y sigue la pendiente del terreno. Agua: +1 y dejas caer donde entró. Fuera de límites: +1 y repites desde donde estabas.
//  - Palos: driver, madera 3, híbrido, hierros 5, 7 y 9, wedge, sand wedge y putter (el juego elige uno según la distancia y el lie).
//  - Cancha de prácticas: 15 bolas desde la marquesina contra las dianas de 100, 150, 200 y 250 m.
// Récords y monedas 🪙 en el navegador (gtvigo_golf). En la consola, golfT.
const GJK=.0139,GJG=9.81,GJKD=.0042;
const GJ={on:false,ficha:false,ruta:false,cerca:false,modo:'9',fase:'',hi:0,lista:[],golpes:[],gol:0,b:null,ang:0,palo:0,pw:0,carga:false,dirC:1,viento:{x:0,z:0,v:0,a:0},
 cam:{p:new THREE.Vector3(),l:new THREE.Vector3(),ini:false},k:{l:0,r:0,fino:0},padX:0,joyX:0,msgT:0,t:0,vista:false,swing:null,H:null,G:null,golfer:null,club:null,prac:null,res:null,espera:0,ultimo:null};
let GJD=null;try{GJD=JSON.parse(localStorage.getItem('gtvigo_golf')||'null')}catch(e){}
GJD=Object.assign({modo:'9',mejor:{},partidas:0},GJD||{});
function gjGuardar(){try{localStorage.setItem('gtvigo_golf',JSON.stringify(GJD))}catch(e){}}
const GJ_MODOS={'9':{n:'9 hoyos',ico:'⛳',sub:'par 35 · todo el campo',hoyos:[0,1,2,3,4,5,6,7,8]},'3':{n:'3 hoyos',ico:'🏌️',sub:'del 1 al 3 · par 12',hoyos:[0,1,2]},'prac':{n:'Prácticas',ico:'🎯',sub:'15 bolas a las dianas',bolas:15}};
// d: vuelo (m) con fuerza 100 % sin viento desde la calle; la: ángulo de salida; sp: dispersión
const GJ_PALOS=[{n:'Driver',c:'D',d:215,la:12,sp:.03},{n:'Madera 3',c:'M3',d:190,la:13.5,sp:.026},{n:'Híbrido',c:'H',d:168,la:18,sp:.022},{n:'Hierro 5',c:'5',d:150,la:22,sp:.02},
 {n:'Hierro 7',c:'7',d:132,la:29,sp:.018},{n:'Hierro 9',c:'9',d:112,la:37,sp:.016},{n:'Wedge',c:'PW',d:90,la:42,sp:.015},{n:'Sand wedge',c:'SW',d:62,la:51,sp:.015},{n:'Putter',c:'P',d:0,la:0,sp:.008}];
const GJ_PUTT=8;
// e: rebote vertical · h: lo que conserva de velocidad en el primer bote (con el efecto; menos cuanto más vertical cae; en los siguientes, el 75 %) · r: frenado rodando (m/s²) · m: cuánto sale la bola desde ahí
const GJ_LIE={salida:{n:'Salida',e:.25,h:.35,r:1.5,m:1,ic:'🟩'},calle:{n:'Calle',e:.25,h:.35,r:1.6,m:1,ic:'🟩'},antegreen:{n:'Antegreen',e:.22,h:.32,r:1.15,m:.97,ic:'🟢'},
 green:{n:'Green',e:.2,h:.3,r:.62,m:.95,ic:'⛳'},rough:{n:'Rough',e:.12,h:.2,r:4,m:.8,ic:'🌿'},bunker:{n:'Búnker',e:.03,h:.05,r:10,m:.55,ic:'🏖️'},camino:{n:'Camino',e:.4,h:.5,r:.9,m:.95,ic:'🟫'},
 agua:{n:'Agua',ic:'💧'},fuera:{n:'Fuera de límites',ic:'⛔'}};
MISIONES.push({id:'golf',ico:'⛳',n:'Golf en Peinador',d:'Minijuego en el campo del Real Aero Club · 9 hoyos, 3 hoyos o prácticas',da:'Vas camino del golf · toca para cancelar',ir:()=>golfIr(),on:()=>GJ.ruta,fin:()=>golfCancelar()});
// ---- geometría: marco del aeropuerto (t a lo largo de la pista, s de través) y mundo
const gjTS=(x,z)=>{const D=PED,dx=x-D.RC[0],dz=z-D.RC[1];return[dx*D.D[0]+dz*D.D[1],dx*D.E[0]+dz*D.E[1]]};
const gjW=(t,s)=>{const D=PED;return[D.RC[0]+t*D.D[0]+s*D.E[0],D.RC[1]+t*D.D[1]+s*D.E[1]]};
function gjPoli(pts,t,s){let best=1e9,al=0,acc=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ax=b[0]-a[0],ay=b[1]-a[1],L2=ax*ax+ay*ay,L=Math.sqrt(L2);
  const f=L2?Math.max(0,Math.min(1,((t-a[0])*ax+(s-a[1])*ay)/L2)):0,d=Math.hypot(t-a[0]-f*ax,s-a[1]-f*ay);if(d<best){best=d;al=acc+f*L}acc+=L}return{d:best,a:al}}
function gjHoyos(){return GOLF.hoyos.map(h=>{const pts=h.p,gT=pts[pts.length-1],ag=h.n*2.3,hp=[gT[0]+Math.cos(ag)*h.g*.4,gT[1]+Math.sin(ag)*h.g*.4];let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const ini=h.par===3?Math.max(.2,L-.7):Math.min(1.55,L*.35);return{n:h.n,par:h.par,m:h.m,pts,g:h.g,gT,ini,L,b:h.b,tee:gjW(...pts[0]),cup:gjW(...hp),dobla:pts.length>2?gjW(...pts[1]):null}})}
function gjLie(x,z){const[t,s]=gjTS(x,z),G=GOLF,H=GJ.H||(GJ.H=gjHoyos());
 for(const l of G.lago)if(((t-l[0])/l[2])**2+((s-l[1])/l[3])**2<1)return'agua';
 for(const h of H)for(const b of h.b)if(Math.hypot(t-b[0],s-b[1])<b[2])return'bunker';
 for(const b of G.bunker_calle||[])if(Math.hypot(t-b[0],s-b[1])<b[2])return'bunker';
 for(const h of H){const d=Math.hypot(t-h.gT[0],s-h.gT[1]);if(d<h.g)return'green';if(d<h.g+.045)return'antegreen'}
 for(const h of H){if(Math.hypot(t-h.pts[0][0],s-h.pts[0][1])<.08)return'salida';const q=gjPoli(h.pts,t,s);if(q.d<.22&&q.a>h.ini-.12)return'calle'}
 if(G.carretera&&gjPoli(G.carretera,t,s).d<.055)return'camino';
 const R=G.campo_practicas;if(GJ.modo==='prac'&&t<R.t[0]&&t>R.t[1]&&s<R.s[0]+.05&&s>R.s[1])return'calle';
 const Q=PEI.golf;if(Q&&Q.alfa){const i=Math.round((s-Q.S0)*Q.PPU),j=Math.round((Q.T1-t)*Q.PPU);if(i>=0&&j>=0&&i<Q.W&&j<Q.H&&Q.alfa[(j*Q.W+i)*4+3]>8)return'rough'}
 return'fuera'}
const gjY=(x,z)=>groundY(x,z);
const gjDir=a=>[Math.cos(a),-Math.sin(a)];
const gjAng=(dx,dz)=>Math.atan2(-dz,dx);
const gjGauss=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return(u-2)/.577};
// ---- vuelo: velocidad de salida de cada palo para que vuele lo que dice (con aire, sin viento)
function gjSimula(v,la){const c=Math.cos(la*Math.PI/180),s=Math.sin(la*Math.PI/180);let x=0,y=0,vx=v*c,vy=v*s;const dt=.01;for(let i=0;i<3000;i++){const sp=Math.hypot(vx,vy);vx-=GJKD*sp*vx*dt;vy-=(GJG+GJKD*sp*vy)*dt;x+=vx*dt;y+=vy*dt;if(y<0&&vy<0)return x}return x}
for(const p of GJ_PALOS){if(!p.d)continue;let a=5,b=140;for(let i=0;i<40;i++){const m=(a+b)/2;if(gjSimula(m,p.la)<p.d)a=m;else b=m}p.v0=(a+b)/2}
// ---- estilos y HTML
{const st=document.createElement('style');st.textContent=`
#gjFicha{position:fixed;inset:0;z-index:40;background:rgba(10,30,18,.55);display:flex;align-items:center;justify-content:center;padding:14px}
#gjFicha[hidden],#gjHud[hidden]{display:none!important}
#gjFicha .c{background:#fbfcf6;color:#123020;border-radius:20px;max-width:480px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.45);font:500 13px var(--body)}
#gjFicha .cab{position:relative;height:112px;border-radius:20px 20px 0 0;overflow:hidden;background:linear-gradient(180deg,#8fc7ee 0%,#cfe8f5 46%,#5f9a45 47%,#7db559 100%)}
#gjFicha .cab .ban{position:absolute;right:58px;top:24px;width:3px;height:64px;background:#fff}#gjFicha .cab .ban i{position:absolute;left:3px;top:0;width:30px;height:20px;background:#f3d21a;clip-path:polygon(0 0,100% 50%,0 100%)}
#gjFicha .cab .av{position:absolute;left:24px;top:14px;font:400 30px/1 system-ui;transform:rotate(-12deg)}
#gjFicha .cab .sello{position:absolute;left:12px;bottom:10px;background:#fff;color:#123020;font:800 11px var(--body);letter-spacing:.06em;border-radius:6px;padding:3px 7px}
#gjFicha .in{padding:14px 16px 16px}#gjFicha h2{margin:0;font:800 22px var(--display,var(--body))}#gjFicha .sub{margin:2px 0 10px;opacity:.7}
#gjFicha ul{list-style:none;margin:0 0 10px;padding:0}#gjFicha li{display:flex;gap:8px;padding:5px 0;border-top:1px solid #e3eedc;line-height:1.35}#gjFicha li i{font-style:normal;flex:none;width:22px;text-align:center}
#gjFicha .prog{background:#eef6e8;border-radius:12px;padding:8px 10px;margin:8px 0}
#gjFicha .opt{margin:8px 0 2px;font:700 11px var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.65}
#gjFicha .sel{display:flex;gap:6px;flex-wrap:wrap}#gjFicha .sel button{flex:1;min-width:96px;border:2px solid #d7e6cf;background:#fff;border-radius:10px;padding:7px 6px;font:700 12px var(--body);cursor:pointer;color:#123020}
#gjFicha .sel button small{display:block;font:600 10px var(--body);opacity:.65}#gjFicha .sel button.on{border-color:#2f8a4a;background:#e3f4da}
#gjFicha .acc{display:flex;gap:8px;margin:12px -16px -16px;padding:10px 16px 14px;position:sticky;bottom:0;background:linear-gradient(180deg,rgba(251,252,246,.85),#fbfcf6 30%)}
#gjFicha .acc button{flex:1;border:0;border-radius:12px;padding:11px;font:800 14px var(--body);cursor:pointer}#gjFicha .acc .go{background:linear-gradient(135deg,#2f8a4a,#1f5a8c);color:#fff}#gjFicha .acc .no{flex:.6;background:#ebefe6;color:#123020}
#gjFicha table{width:100%;border-collapse:collapse;margin:6px 0;font:700 12px var(--body);text-align:center}#gjFicha td,#gjFicha th{padding:4px 2px;border-bottom:1px solid #e3eedc}#gjFicha th{font-size:10px;opacity:.6}
#gjFicha td.bi{color:#c0392b}#gjFicha td.bo{color:#1f5a8c}#gjFicha .res{text-align:center;padding:4px 0}#gjFicha .res .p{font:900 38px/1 var(--body)}#gjFicha .res small{display:block;opacity:.7;margin-top:4px}
#gjFicha .gana{background:#fff4cf;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:700}
#gjHud{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 13px var(--body);color:#fff;user-select:none;-webkit-user-select:none}
#gjHud .mar{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;gap:0;background:rgba(10,30,18,.82);border-radius:12px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,.3)}
#gjHud .mar div{padding:4px 11px;text-align:center}#gjHud .mar b{display:block;font:900 18px/1.1 var(--body)}#gjHud .mar small{font:700 10px var(--body);opacity:.75;letter-spacing:.04em}
#gjHud .mar .h{background:#2f8a4a}
#gjHud .inf{position:absolute;left:max(10px,env(safe-area-inset-left,0px));top:calc(64px + env(safe-area-inset-top,0px));background:rgba(10,30,18,.66);border-radius:12px;padding:7px 10px;line-height:1.5;min-width:150px}
#gjHud .inf b{font-weight:900}#gjHud .inf .vi{display:inline-block;transition:transform .2s}
#gjHud .x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));border:0;background:rgba(10,30,18,.72);color:#fff;border-radius:999px;width:36px;height:36px;font:800 14px var(--body);cursor:pointer;pointer-events:auto}
#gjHud .msg{position:absolute;top:28%;left:50%;transform:translate(-50%,-50%);text-align:center;font:900 32px/1.1 var(--body);text-shadow:0 3px 12px rgba(0,0,0,.6);white-space:nowrap;opacity:0;transition:opacity .2s}
#gjHud .msg small{display:block;font:700 15px var(--body)}#gjHud .msg.on{opacity:1;animation:gjPop .35s}
@keyframes gjPop{0%{transform:translate(-50%,-50%) scale(.6)}70%{transform:translate(-50%,-50%) scale(1.1)}100%{transform:translate(-50%,-50%) scale(1)}}
#gjHud .med{position:absolute;bottom:calc(118px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(260px,58vw);height:16px;border-radius:9px;background:rgba(10,30,18,.7);border:2px solid #fff;overflow:hidden}
#gjHud .med i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3fe07a,#f3d21a 80%,#e5533d)}#gjHud .med u{position:absolute;left:90.9%;top:0;bottom:0;width:2px;background:#fff}
#gjHud .tip{position:absolute;bottom:calc(92px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);font:600 12px var(--body);background:rgba(10,30,18,.55);padding:4px 10px;border-radius:10px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
#gjHud button.b{position:absolute;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:rgba(10,30,18,.55);color:#fff;font:800 11px var(--body);touch-action:none;pointer-events:auto;cursor:pointer;padding:0}
#gjHud button.b span{display:block;font:400 24px/1 system-ui}#gjHud button.b.on{background:rgba(47,138,74,.9)}
#gjHud .bG{width:96px;height:96px;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px))}#gjHud .bG span{font-size:34px}
#gjHud .bU{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right,0px)) + 104px);bottom:calc(52px + env(safe-area-inset-bottom,0px))}
#gjHud .bD{width:58px;height:58px;right:calc(max(12px,env(safe-area-inset-right,0px)) + 104px);bottom:calc(-4px + env(safe-area-inset-bottom,0px) + 0px)}
#gjHud .bV{width:54px;height:54px;right:calc(max(12px,env(safe-area-inset-right,0px)) + 20px);bottom:calc(118px + env(safe-area-inset-bottom,0px))}
#gjHud .bL{width:72px;height:72px;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px))}
#gjHud .bR{width:72px;height:72px;left:calc(max(12px,env(safe-area-inset-left,0px)) + 82px);bottom:calc(16px + env(safe-area-inset-bottom,0px))}
@media (pointer:fine){#gjHud button.b{opacity:.75}}
@media (max-width:700px){#gjHud .msg{font-size:25px}#gjHud .inf{font-size:11px;min-width:0}#gjHud .mar div{padding:3px 7px}#gjHud .mar b{font-size:15px}}
body.gjg #bkHud{display:none!important}`;document.head.appendChild(st)}
const GJF=document.createElement('div');GJF.id='gjFicha';GJF.hidden=true;document.body.appendChild(GJF);
const GJH=document.createElement('div');GJH.id='gjHud';GJH.hidden=true;GJH.innerHTML=`<div class="mar"><div class="h"><small>HOYO</small><b class="hn">1</b></div><div><small>PAR</small><b class="pa">4</b></div><div><small>METROS</small><b class="me">0</b></div><div><small>GOLPES</small><b class="go">0</b></div><div><small>TOTAL</small><b class="to">E</b></div></div>
<div class="inf"></div><button class="x" title="Salir del golf" aria-label="Salir del golf">✕</button><div class="msg"></div><div class="med" hidden><u></u><i></i></div><div class="tip"></div>
<button class="b bL" data-k="l"><span>◀</span>Apuntar</button><button class="b bR" data-k="r"><span>▶</span>Apuntar</button>
<button class="b bU" data-k="u"><span>▲</span>Palo</button><button class="b bD" data-k="d"><span>▼</span>Palo</button><button class="b bV" data-k="v"><span>👁</span>Vista</button>
<button class="b bG" data-k="g"><span>⛳</span>Golpear</button>`;document.body.appendChild(GJH);
GJH.querySelector('.x').onclick=()=>gjTerminar('menu');
GJH.querySelectorAll('button.b').forEach(b=>{const k=b.dataset.k;
 const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');gjBoton(k,true)},off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');gjBoton(k,false)};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
function gjBoton(k,on){if(!GJ.on)return;if(k==='l'||k==='r'){GJ.k[k]=on?1:0;return}
 if(!on){if(k==='g')gjSuelta();return}
 if(k==='g')gjCarga();else if(k==='u')gjCambiaPalo(-1);else if(k==='d')gjCambiaPalo(1);else if(k==='v'){GJ.vista=!GJ.vista;GJ.cam.ini=false}}
// teclado (antes que el resto del juego)
addEventListener('keydown',e=>{if(!GJ.on&&!GJ.ficha)return;const c=e.code;
 if(GJ.ficha){if(c==='Escape'){const b=GJF.querySelector('.no');b&&b.click()}else if(c==='Enter'&&!e.repeat){const b=GJF.querySelector('.go');b&&b.click()}if(!/^Tab$/.test(c)){e.stopImmediatePropagation();if(c!=='Enter'||document.activeElement===document.body)e.preventDefault()}return}
 if(c==='Escape')gjTerminar('menu');else if(c==='ArrowLeft'||c==='KeyA')GJ.k.l=1;else if(c==='ArrowRight'||c==='KeyD')GJ.k.r=1;else if(c==='ShiftLeft'||c==='ShiftRight')GJ.k.fino=1;
 else if(!e.repeat&&(c==='ArrowUp'||c==='KeyW'))gjCambiaPalo(-1);else if(!e.repeat&&(c==='ArrowDown'||c==='KeyS'))gjCambiaPalo(1);else if(!e.repeat&&(c==='Space'||c==='Enter'))gjCarga();
 else if(!e.repeat&&c==='KeyV'){GJ.vista=!GJ.vista;GJ.cam.ini=false}else if(c==='KeyM'||c==='KeyN'||c==='KeyR')return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(!GJ.on)return;const c=e.code;if(c==='ArrowLeft'||c==='KeyA')GJ.k.l=0;else if(c==='ArrowRight'||c==='KeyD')GJ.k.r=0;else if(c==='ShiftLeft'||c==='ShiftRight')GJ.k.fino=0;else if(c==='Space'||c==='Enter')gjSuelta();e.stopImmediatePropagation()},true);
// mando: stick o cruceta ◀ ▶ apuntar · cruceta ▲ ▼ o LB/RB palo · Ⓐ mantener y soltar para golpear · Ⓨ vista · Menú salir (lo llama padTick)
function gjPad(b,ax,dn){const P_=k=>!!(b[k]&&b[k].pressed);let x=Math.abs(ax[0]||0)<.2?0:ax[0];if(P_(14))x=-1;if(P_(15))x=1;GJ.padX=x;
 if(dn(12)||dn(4))gjCambiaPalo(-1);if(dn(13)||dn(5))gjCambiaPalo(1);if(dn(3)){GJ.vista=!GJ.vista;GJ.cam.ini=false}
 const a=P_(0);if(a&&!GJ.pdA){GJ.pdA=1;gjCarga()}else if(!a&&GJ.pdA){GJ.pdA=0;gjSuelta()}if(dn(9))gjTerminar('menu')}
// ---- sonidos
function gjSnd(tipo,v=1){try{if(typeof AC==='undefined'||!AC||!master||!soundOn)return;const t=AC.currentTime;
 const tono=(f,d,g,ty='sine',f2)=>{const o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);q.gain.setValueAtTime(g*v,t);q.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(q);q.connect(master);o.start(t);o.stop(t+d+.02)};
 if(tipo==='golpe'){tono(1900,.06,.2,'triangle',900);tono(420,.09,.12,'sine',160);return}
 if(tipo==='putt'){tono(1200,.05,.08,'triangle',700);return}
 if(tipo==='hoyo'){tono(1500,.12,.08,'triangle');setTimeout(()=>tono(900,.16,.07,'triangle'),90);return}
 if(!GJ.nb){const n=AC.sampleRate*1.5,bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;GJ.nb=bf}
 const P_={agua:[700,.6,.25,.6,.01],aplauso:[2200,.5,.13,2.2,.15],swing:[1500,1.2,.08,.25,.08],bunker:[3000,.8,.12,.3,.01]}[tipo];if(!P_)return;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=GJ.nb;f.type='bandpass';f.frequency.value=P_[0];f.Q.value=P_[1];
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(P_[2]*v,t+P_[4]);g.gain.exponentialRampToValueAtTime(.0005,t+P_[3]);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+P_[3]+.1)}catch(e){}}
// ---- ficha (al llegar) y resultado
const GJ_DATOS=[['📍','<b>Dónde:</b> Real Aero Club de Vigo, en la Avenida do Aeroporto (Peinador), pegado a la pista del aeropuerto.'],
 ['⛳','<b>El campo:</b> 9 hoyos de par 35 (70 a dos vueltas), estrecho y con muchos fuera de límites. Uno de los campos más antiguos de Galicia.'],
 ['🎯','<b>Para practicar:</b> cancha de prácticas con 12 puestos cubiertos, putting green y zona de approach.'],
 ['🦆','<b>Laguna de Mol:</b> junto a la casa club, con su piscina, el restaurante y las pistas de tenis y pádel.'],
 ['✈️','<b>Lo curioso:</b> juegas viendo despegar y aterrizar los aviones de Peinador.'],
 ['🚗','<b>Cómo llegar:</b> por la Avenida do Aeroporto (N-556), en coche o en bus de Vitrasa hasta el aeropuerto. Para jugar de visitante hay que reservar.']];
function gjSel(){return `<div class="opt">Modo</div><div class="sel sm">${Object.entries(GJ_MODOS).map(([k,v])=>`<button data-m="${k}" class="${GJD.modo===k?'on':''}">${v.ico} ${v.n}<small>${v.sub}</small></button>`).join('')}</div>`}
function gjProg(){const m=GJD.mejor;const f=k=>m[k]==null?'—':(k==='prac'?m[k]+' ptos':m[k]+' golpes ('+gjPar(m[k]-(k==='9'?35:12))+')');return `<div class="prog">🏆 Récords: 9 hoyos <b>${f('9')}</b> · 3 hoyos <b>${f('3')}</b> · prácticas <b>${f('prac')}</b></div>`}
const gjPar=d=>d===0?'par':d>0?'+'+d:String(d);
function gjCab(){return `<div class="cab"><span class="av">✈️</span><div class="ban"><i></i></div><span class="sello">REAL AERO CLUB DE VIGO · GOLF</span></div>`}
function gjFicha(modo){const fin=modo==='fin';GJ.ficha=true;let cuerpo;
 if(!fin)cuerpo=`<h2>⛳ Golf en Peinador</h2><p class="sub">Vigo · Real Aero Club, junto al aeropuerto</p><ul>${GJ_DATOS.map(d=>`<li><i>${d[0]}</i><span>${d[1]}</span></li>`).join('')}</ul>${gjProg()}${gjSel()}
  <div class="acc"><button class="no">Ahora no</button><button class="go">⛳ ¡A jugar!</button></div><p class="sub" style="margin:8px 0 0;font-size:11px">◀ ▶ apuntar (Mayús: fino) · ▲ ▼ palo · Espacio: mantén para la fuerza y suelta · V vista</p>`;
 else{const R=GJ.res;cuerpo=`<h2>${R.titulo}</h2><p class="sub">Real Aero Club de Vigo · ${R.modoN}</p><div class="res">${R.marc}<small>${R.sub}</small></div>${R.tabla||''}
  <ul>${R.lineas.map(l=>`<li><i>${l[0]}</i><span>${l[1]}</span></li>`).join('')}</ul>${R.gana?`<div class="gana">${R.gana}</div>`:''}${gjProg()}${gjSel()}
  <div class="acc"><button class="no">Salir</button><button class="go">🔁 Otra vuelta</button></div>`}
 GJF.innerHTML=`<div class="c">${gjCab()}<div class="in">${cuerpo}</div></div>`;GJF.hidden=false;
 GJF.querySelectorAll('.sm button').forEach(b=>b.onclick=()=>{GJD.modo=b.dataset.m;gjGuardar();GJF.querySelectorAll('.sm button').forEach(x=>x.classList.toggle('on',x===b))});
 GJF.querySelector('.go').onclick=()=>{GJF.hidden=true;GJ.ficha=false;gjEmpezar()};GJF.querySelector('.no').onclick=()=>{GJF.hidden=true;GJ.ficha=false};
 setTimeout(()=>{const b=GJF.querySelector('.go');b&&b.focus({preventScroll:true})},50);if(!fin)try{gtvEv('minijuego/golf-ficha','Golf Peinador · ficha')}catch(e){}}
// ---- GPS: ir al golf
function gjDestino(){const d=GOLF.destino;return gjW(d[0],d[1])}
function golfIr(){if(REP.on||RACE.on)return;const d=gjDestino();
 if(driving&&Math.hypot(d[0]-P.x,d[1]-P.y)<1.2&&PEI.golf){GJ.cerca=true;gjFicha('intro');return}
 if(typeof TAXI!=='undefined'&&TAXI.on)taxiFin('otro');
 if(!driving)setDrive(true,'coche');
 if(MODO!=='coche'&&MODO!=='pie'){const G=gpsGrafo(),i=G?gpsNodo(P.x,P.y):-1;if(i>=0){const A=G.ADJ[i];let a=P.a;if(A&&A.length){const j=A[0];a=Math.atan2(-(G.Y[j]-G.Y[i]),G.X[j]-G.X[i])}Object.assign(P,{x:G.X[i],y:G.Y[i],a,v:0});P.z=groundY(P.x,P.y)}
  cambiarModo('coche');camInit=false;mostrar('🚗 Te subes a un coche para ir al golf')}
 gpsIniciar(['⛳ Golf do Real Aero Club',d[0],d[1]]);
 if(GPS.on){GJ.ruta=true;GJ.fin=GPS.pts[GPS.pts.length-1].slice();setTimeout(()=>{if(GJ.ruta)mostrar('⛳ Sigue la línea azul hasta el golf de Peinador ('+fmtD(GPS.acc[GPS.acc.length-1])+')')},400)}}
function golfCancelar(){if(GJ.ruta&&GPS.on&&GPS.dest&&/Golf/.test(GPS.dest[0]))gpsParar();GJ.ruta=false;mostrar('⛳ Golf cancelado')}
// marcador de la misión: aro amarillo y bola girando en la salida del 1
function gjMarca(){const g=new THREE.Group();const r=new THREE.Mesh(new THREE.RingGeometry(.075,.095,32),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,fog:false}));r.rotation.x=-Math.PI/2;r.position.y=.006;g.add(r);g.userData.r=r;
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.6,16,1,true),new THREE.MeshBasicMaterial({color:0x6fe08a,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));c.position.y=.3;g.add(c);
 const b=new THREE.Mesh(new THREE.SphereGeometry(.02,18,12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4}));b.position.y=.12;g.add(b);g.userData.b=b;g.visible=false;scene.add(g);return g}
// ---- cada fotograma en el mundo: marcador y llegada
function golfTick(dt){if(GJ.on)return;if(typeof PEI==='undefined'||!PEI.golf||!PEI.root||!PEI.root.parent){if(GJ.mk)GJ.mk.visible=false;if(GJ.ruta&&GJ.fin&&!GJ.ficha&&Math.hypot(GJ.fin[0]-P.x,GJ.fin[1]-P.y)<.32){GJ.ruta=false;if(GPS.on)gpsParar();mostrar('⛳ Espera un momento: se está montando el campo')}return}
 if(!GJ.H)GJ.H=gjHoyos();if(!GJ.mk)GJ.mk=gjMarca();const te=GJ.H[0].tee,d=Math.hypot(te[0]-P.x,te[1]-P.y),de=gjDestino(),dd=Math.hypot(de[0]-P.x,de[1]-P.y),mk=GJ.mk;
 mk.visible=d<30&&!RACE.on&&!REP.on&&!GJ.ficha;if(mk.visible){const now=performance.now()/1000;mk.position.set(te[0],gjY(te[0],te[1]),te[1]);mk.userData.b.position.y=.12+Math.sin(now*3)*.02;mk.userData.b.rotation.y=now*2;mk.userData.r.material.opacity=.55+.3*Math.sin(now*4)}
 if(GJ.ruta&&GJ.fin&&!GJ.ficha&&Math.hypot(GJ.fin[0]-P.x,GJ.fin[1]-P.y)<.32){GJ.ruta=false;if(GPS.on)gpsParar();P.v=0;GJ.cerca=true;gjFicha('intro');return}
 if(GJ.ruta&&(!GPS.on||!GPS.dest||!/Golf/.test(GPS.dest[0])))GJ.ruta=false;
 if(d>1.2&&dd>1.2)GJ.cerca=false;
 if(!GJ.cerca&&!GJ.ficha&&(d<.25||dd<.25)&&Math.abs(P.v)<.15&&!RACE.on&&!REP.on&&MODO!=='heli'&&!(typeof SG!=='undefined'&&SG.on)&&!(typeof BK!=='undefined'&&BK.on)){GJ.cerca=true;if(GJ.ruta){if(GPS.on)gpsParar();GJ.ruta=false}P.v=0;gjFicha('intro')}}
// ---- piezas del minijuego: bola, sombra, estela, golfista con palo, aro de destino y línea de tiro
function gjMontar(){const G=new THREE.Group();G.name='golfJuego';scene.add(G);const m=v=>v*GJK;
 const bola=new THREE.Mesh(new THREE.SphereGeometry(m(.07),16,12),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,emissive:0xffffff,emissiveIntensity:.15}));bola.castShadow=true;G.add(bola);
 const som=new THREE.Mesh(new THREE.CircleGeometry(m(.16),16),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));som.rotation.x=-Math.PI/2;G.add(som);
 const NE=60,ep=new Float32Array(NE*3),eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));eg.setDrawRange(0,0);
 const est=new THREE.Line(eg,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));est.frustumCulled=false;G.add(est);
 const aro=new THREE.Mesh(new THREE.RingGeometry(m(3.2),m(4.2),32),new THREE.MeshBasicMaterial({color:0xf3d21a,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false,fog:false}));aro.rotation.x=-Math.PI/2;G.add(aro);
 const lin=new THREE.Mesh(new THREE.PlaneGeometry(1,m(.12)),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}));lin.rotation.x=-Math.PI/2;const linG=new THREE.Group();linG.add(lin);G.add(linG);
 const gf=mkPersona();gf.scale.copy(persona.scale);gf.traverse(o=>{if(o.isMesh)o.castShadow=true});G.add(gf);
 const bx=new THREE.Box3().setFromObject(gf);const alto=Math.max(m(1.5),bx.max.y-bx.min.y)||m(1.75);
 const pal=new THREE.Group(),PM=new THREE.MeshStandardMaterial({color:0xb8bec4,metalness:.8,roughness:.3});const sh=new THREE.Mesh(new THREE.CylinderGeometry(m(.012),m(.012),1,5),PM);sh.position.y=-.5;pal.add(sh);
 const cab=new THREE.Mesh(new THREE.BoxGeometry(m(.11),m(.05),m(.06)),new THREE.MeshStandardMaterial({color:0x2a2e33,metalness:.6,roughness:.35}));pal.add(cab);G.add(pal);
 Object.assign(GJ,{G,bola,som,est,ep,eg,NE,aro,lin,linG,golfer:gf,club:pal,clubSh:sh,clubCab:cab,alto})}
function gjLimpiar(){if(!GJ.G)return;scene.remove(GJ.G);GJ.G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose()});GJ.G=null}
// ---- empezar, hoyo, terminar
function gjEmpezar(){if(!PEI.golf||!driving)return;GJ.H=gjHoyos();GJ.modo=GJD.modo;const M=GJ_MODOS[GJ.modo]||GJ_MODOS['9'];GJ.M=M;gjLimpiar();gjMontar();
 Object.assign(GJ,{on:true,golpes:[],hi:0,lista:M.hoyos||[],t:0,msgT:0,vista:false,swing:null,carga:false,pw:0,espera:0,prac:null,stat:{agua:0,fuera:0,bunker:0,calles:0,salidas:0,greens:0,putts:0,largo:0}});
 GJ.k={l:0,r:0,fino:0};for(const k in keys)keys[k]=false;P.v=0;GJ.prevPie=MODO==='pie'&&persona.visible;if(GJ.prevPie)persona.visible=false;if(GJ.mk)GJ.mk.visible=false;
 document.body.classList.add('bkg','gjg');GJH.hidden=false;GJD.partidas++;gjGuardar();
 if(GJ.modo==='prac'){const R=GOLF.campo_practicas;const tm=(R.t[0]+R.t[1])/2+(Math.random()-.5)*.4,p=gjW(tm,R.marquesina_s[1]-.035);GJ.prac={bolas:M.bolas,hechas:0,pts:0,mejor:0,tiros:[],tee:p};
  GJH.querySelector('.mar').innerHTML=`<div class="h"><small>PRÁCTICAS</small><b class="hn">🎯</b></div><div><small>BOLAS</small><b class="go">${M.bolas}</b></div><div><small>PUNTOS</small><b class="to">0</b></div><div><small>MEJOR</small><b class="me">0 m</b></div>`;
  gjViento(true);gjColoca(p[0],p[1],true);const a=gjAng(-PED.E[0],-PED.E[1]);GJ.ang=a;GJ.palo=0;gjInfo();gjMsg('🎯 ¡Prácticas!','15 bolas · apunta a las banderas',1.6)}
 else{GJH.querySelector('.mar').innerHTML=`<div class="h"><small>HOYO</small><b class="hn">1</b></div><div><small>PAR</small><b class="pa">4</b></div><div><small>METROS</small><b class="me">0</b></div><div><small>GOLPES</small><b class="go">0</b></div><div><small>TOTAL</small><b class="to">E</b></div>`;gjHoyo(0)}
 try{gtvEv('minijuego/golf-'+GJ.modo,'Golf Peinador '+GJ.modo)}catch(e){}}
function gjViento(prac){const v=Math.random()<.25?0:(prac?.5:1)*(1+Math.random()*5),a=Math.random()*Math.PI*2;GJ.viento={v,a,x:Math.cos(a)*v,z:-Math.sin(a)*v}}
function gjHoyo(i){GJ.hi=i;const h=GJ.H[GJ.lista[i]];GJ.h=h;GJ.gol=0;gjViento(false);
 const te=h.tee,tg=h.dobla||h.cup;gjColoca(te[0],te[1],true);GJ.ang=gjAng(tg[0]-te[0],tg[1]-te[1]);gjAutoPalo();
 const q=GJH;q.querySelector('.hn').textContent=h.n;q.querySelector('.pa').textContent=h.par;q.querySelector('.me').textContent=h.m;q.querySelector('.go').textContent=0;gjTotal();
 gjMsg('Hoyo '+h.n,`Par ${h.par} · ${h.m} m`,1.6);GJ.cam.ini=false;GJ.fase='apunta';gjInfo()}
function gjColoca(x,z,limpia){const y=gjY(x,z);GJ.b={x,z,y,vx:0,vy:0,vz:0,st:'quieta',lie:gjLie(x,z),t:0,ox:x,oz:z};if(limpia)GJ.b.lie=GJ.modo==='prac'?'salida':'salida';GJ.fase='apunta';GJ.carga=false;GJ.pw=0;GJ.swing=null;GJH.querySelector('.med').hidden=true;GJ.eN=0;GJ.eg&&GJ.eg.setDrawRange(0,0)}
function gjTotal(){let d=0;for(const g of GJ.golpes)d+=g.g-g.par;GJH.querySelector('.to').textContent=d===0?'E':d>0?'+'+d:String(d)}
function gjAlHoyo(){const b=GJ.b,c=GJ.h.cup;return Math.hypot(c[0]-b.x,c[1]-b.z)/GJK}
function gjAutoPalo(){const b=GJ.b;if(!b)return;if(GJ.modo==='prac'){GJ.palo=0;return}const d=gjAlHoyo(),lie=b.lie;
 if(lie==='green'||(lie==='antegreen'&&d<14)||d<9){GJ.palo=8;return}
 if(lie==='bunker'&&d<70){GJ.palo=7;return}const m=GJ_LIE[lie]?GJ_LIE[lie].m:1;let k=7;
 for(let i=7;i>=0;i--){if(GJ_PALOS[i].d*m>=d*.97){k=i;break}k=i}
 if(k===0&&lie!=='salida')k=1;GJ.palo=k}
function gjCambiaPalo(d){if(!GJ.on||GJ.fase!=='apunta'||GJ.carga)return;let k=GJ.palo+d;k=Math.max(0,Math.min(GJ_PALOS.length-1,k));if(k===0&&GJ.b.lie!=='salida'&&GJ.modo!=='prac')k=d<0?1:k+1;GJ.palo=k;gjInfo()}
function gjMsg(t,s='',d=1.2){const m=GJH.querySelector('.msg');m.innerHTML=t+(s?`<small>${s}</small>`:'');m.classList.remove('on');void m.offsetWidth;m.classList.add('on');GJ.msgT=d}
function gjInfo(){const b=GJ.b,p=GJ_PALOS[GJ.palo],L=GJ_LIE[b.lie]||GJ_LIE.rough,W=GJ.viento;
 const rel=W.v?((W.a-GJ.ang)*180/Math.PI):0;const fl=W.v?`<span class="vi" style="transform:rotate(${-rel}deg)">⬆</span>`:'';
 const dist=GJ.modo==='prac'?'':`🎯 Al hoyo <b>${Math.round(gjAlHoyo())} m</b><br>`;
 const al=p.d?`${Math.round(p.d*(L.m||1))} m`:`hasta ${Math.round(gjMaxPutt())} m`;
 GJH.querySelector('.inf').innerHTML=`🏌️ <b>${p.n}</b> · ${al}<br>${dist}${L.ic} ${L.n}<br>💨 Viento ${W.v?`<b>${W.v.toFixed(1)} m/s</b> ${fl}`:'<b>en calma</b>'}`;
 const tactil=matchMedia('(pointer:coarse)').matches;GJH.querySelector('.tip').textContent=GJ.fase!=='apunta'?'':tactil?'◀ ▶ apunta · ▲ ▼ palo · mantén ⛳ y suelta para golpear':'◀ ▶ apuntar (Mayús fino) · ▲ ▼ palo · mantén Espacio y suelta · V vista'}
function gjMaxPutt(){return Math.max(GJ_PUTT,Math.min(32,gjAlHoyo()*1.45+2))}
function gjTerminar(motivo){if(!GJ.on)return;GJ.on=false;document.body.classList.remove('gjg');if(!(typeof BK!=='undefined'&&BK.on))document.body.classList.remove('bkg');GJH.hidden=true;gjLimpiar();
 if(GJ.prevPie)persona.visible=true;GJ.prevPie=false;camInit=false;GJ.cerca=true;let gana='';
 if(GJ.modo==='prac'){const Q=GJ.prac,rec=Q.pts>(GJD.mejor.prac||0);if(motivo==='fin'&&rec)GJD.mejor.prac=Q.pts;const mon=motivo==='fin'?Math.floor(Q.pts/2):0;if(mon){try{taxiMon(mon)}catch(e){}gana=`🪙 +${mon} monedas`}
  GJ.res={titulo:motivo==='fin'?'🎯 ¡Cubo terminado!':'🎯 Prácticas abandonadas',modoN:'Cancha de prácticas',marc:`<div class="p" style="color:#2f8a4a">${Q.pts}</div>`,sub:'puntos'+(rec&&motivo==='fin'&&Q.pts?' · 🏆 ¡nuevo récord!':''),
   lineas:[['🏌️',`${Q.hechas} bolas · la más larga ${Math.round(Q.mejor)} m`],['🎯','Cerca de una bandera: 100 m = 1, 150 m = 2, 200 m = 3, 250 m = 4 puntos (a menos de 5 m, el doble)']],gana}}
 else{const G_=GJ.golpes,tot=G_.reduce((a,g)=>a+g.g,0),par=G_.reduce((a,g)=>a+g.par,0),d=tot-par,comp=motivo==='fin'&&G_.length===GJ.lista.length;
  if(comp){const k=GJ.modo,rec=GJD.mejor[k]==null||tot<GJD.mejor[k];if(rec)GJD.mejor[k]=tot;const mon=Math.max(3,Math.round((GJ.modo==='9'?40:14)-d*(GJ.modo==='9'?3:2)));try{taxiMon(mon)}catch(e){}gana=`🪙 +${mon} monedas`+(rec?' · 🏆 ¡nuevo récord!':'')}
  const cls=g=>g.g<g.par?'bi':g.g>g.par?'bo':'';
  const tabla=G_.length?`<table><tr><th>HOYO</th>${G_.map(g=>`<th>${g.n}</th>`).join('')}<th>TOT</th></tr><tr><th>PAR</th>${G_.map(g=>`<td>${g.par}</td>`).join('')}<td>${par}</td></tr><tr><th>TÚ</th>${G_.map(g=>`<td class="${cls(g)}">${g.g}</td>`).join('')}<td>${tot}</td></tr></table>`:'';
  const S=GJ.stat;GJ.res={titulo:!comp?'⛳ Vuelta abandonada':d<0?'🏆 ¡Bajo par!':d===0?'👏 ¡Al par!':'⛳ Vuelta terminada',modoN:GJ_MODOS[GJ.modo].n,
   marc:`<div class="p">${tot} <span style="opacity:.45;font-size:22px">golpes</span></div>`,sub:G_.length?`${gjPar(d)} · par ${par}`:'',tabla,
   lineas:[['🟩',`Calles cogidas desde la salida: ${S.calles}/${S.salidas}`],['⛳',`Greens: ${S.greens} · putts: ${S.putts}`],['🏌️',`Golpe más largo: ${Math.round(S.largo)} m`],['💧',`Agua: ${S.agua} · fuera de límites: ${S.fuera} · búnkeres: ${S.bunker}`]],gana}}
 gjGuardar();if(motivo!=='salir')gjFicha('fin')}
window.golfSalir=()=>{gjTerminar('salir');GJF.hidden=true;GJ.ficha=false};
window.golfT={st:()=>GJ,datos:()=>GJD,ir:()=>golfIr(),empezar:m=>{if(m)GJD.modo=m;gjEmpezar()},fin:()=>gjTerminar('menu'),ficha:()=>gjFicha('intro'),lie:(x,z)=>gjLie(x,z),palos:GJ_PALOS};
// ---- golpe: cargar (mantener) y soltar
function gjCarga(){if(!GJ.on||GJ.fase!=='apunta'||GJ.carga)return;GJ.carga=true;GJ.pw=0;GJ.dirC=1;GJH.querySelector('.med').hidden=false;GJH.querySelector('.tip').textContent='Suelta para golpear'}
function gjSuelta(){if(!GJ.on||!GJ.carga)return;GJ.carga=false;GJ.fase='swing';GJ.swing={t:0,pw:Math.max(.04,GJ.pw),dado:false};gjSnd('swing',.6)}
function gjGolpe(pw){const b=GJ.b,p=GJ_PALOS[GJ.palo],lie=b.lie,L=GJ_LIE[lie]||GJ_LIE.rough;b.ox=b.x;b.oz=b.z;b.olie=lie;GJ.gol++;b.t=0;b.maxH=0;GJ.eN=0;
 const qG=GJH.querySelector('.go');if(GJ.modo==='prac'){GJ.prac.hechas++;qG.textContent=GJ.prac.bolas-GJ.prac.hechas}else qG.textContent=GJ.gol;
 if(GJ.modo!=='prac'&&lie==='salida'&&GJ.h.par>3)GJ.stat.salidas++;
 if(p.c==='P'){const d=pw*gjMaxPutt(),v=Math.sqrt(2*(L.r||.62)*d),a=GJ.ang+gjGauss()*p.sp*(lie==='green'?1:2);const[dx,dz]=gjDir(a);Object.assign(b,{vx:dx*v,vz:dz*v,vy:0,st:'rueda'});gjSnd('putt');if(GJ.modo!=='prac')GJ.stat.putts++;GJ.fase='bola';return}
 let m=L.m||1;if(lie==='bunker'&&p.c==='SW')m=.85;if(p.c==='D'&&lie!=='salida')m*=.9;
 let err=p.sp+(lie==='rough'?.02:lie==='bunker'?.03:0)+(pw>1?(pw-1)*.7:0);const a=GJ.ang+gjGauss()*err*.55,v=p.v0*Math.min(1.1,pw)*Math.pow(m,.62)*(.97+Math.random()*.03),la=(p.la+(lie==='rough'?3:0))*Math.PI/180;
 const[dx,dz]=gjDir(a);Object.assign(b,{vx:dx*v*Math.cos(la),vz:dz*v*Math.cos(la),vy:v*Math.sin(la),st:'vuelo'});gjSnd(lie==='bunker'?'bunker':'golpe');GJ.fase='bola'}
// ---- la bola: vuelo, botes y rodar
function gjBola(dt){const b=GJ.b,W=GJ.viento;b.t+=dt;
 if(b.st==='vuelo'){const n=4,h=dt/n;for(let i=0;i<n;i++){const rx=b.vx-W.x,ry=b.vy,rz=b.vz-W.z,sp=Math.hypot(rx,ry,rz);b.vx-=GJKD*sp*rx*h;b.vy-=(GJG+GJKD*sp*ry)*h;b.vz-=GJKD*sp*rz*h;
   b.x+=b.vx*h*GJK;b.y+=b.vy*h*GJK;b.z+=b.vz*h*GJK;const gy=gjY(b.x,b.z);b.maxH=Math.max(b.maxH,(b.y-gy)/GJK);
   if(b.y<=gy&&b.vy<0){b.y=gy;gjBota();if(b.st!=='rueda'&&b.st!=='vuelo')return;break}}
  if(GJ.eN<GJ.NE){const k=GJ.eN*3;GJ.ep[k]=b.x;GJ.ep[k+1]=b.y;GJ.ep[k+2]=b.z;GJ.eN++;GJ.eg.setDrawRange(0,GJ.eN);GJ.eg.attributes.position.needsUpdate=true}
  if(b.t>14)gjPara();return}
 if(b.st==='rueda'){const n=3,h=dt/n;for(let i=0;i<n;i++){const lie=gjLie(b.x,b.z);b.lie=lie;if(lie==='agua'){gjAgua();return}if(lie==='fuera'){gjFuera();return}
   const L=GJ_LIE[lie],e=GJK*.5,gx=(gjY(b.x+e,b.z)-gjY(b.x-e,b.z))/(2*e),gz=(gjY(b.x,b.z+e)-gjY(b.x,b.z-e))/(2*e),pend=lie==='green'?.8:.45;
   b.vx-=GJG*gx*pend*h;b.vz-=GJG*gz*pend*h;let sp=Math.hypot(b.vx,b.vz);const dec=L.r*h;if(sp>dec){const f=(sp-dec)/sp;b.vx*=f;b.vz*=f}else{b.vx=b.vz=0}sp=Math.hypot(b.vx,b.vz);
   b.x+=b.vx*h*GJK;b.z+=b.vz*h*GJK;b.y=gjY(b.x,b.z);
   if(GJ.modo!=='prac'&&(lie==='green'||lie==='antegreen')){const c=GJ.h.cup,dc=Math.hypot(c[0]-b.x,c[1]-b.z)/GJK;if(dc<.12){if(sp<2.2){gjDentro();return}const r=(Math.random()-.5)*.8,cs=Math.cos(r),sn=Math.sin(r),vx=b.vx;b.vx=(vx*cs-b.vz*sn)*.7;b.vz=(vx*sn+b.vz*cs)*.7}}
   const acc=GJG*Math.hypot(gx,gz)*pend;if(sp<.05&&acc<L.r*.95){gjPara();return}}
  if(b.t>30)gjPara()}}
function gjBota(){const b=GJ.b,lie=gjLie(b.x,b.z);b.lie=lie;
 if(lie==='agua'){gjAgua();return}if(lie==='fuera'){gjFuera();return}
 const L=GJ_LIE[lie],pri=b.primero==null;if(pri){b.primero=lie;b.vuelo=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK;if(lie==='bunker')gjSnd('bunker',.7)}
 const hv=Math.hypot(b.vx,b.vz),f=pri?L.h*hv/(hv+Math.abs(b.vy)+1e-6):lie==='bunker'?.2:.75;b.vy=-b.vy*L.e;b.vx*=f;b.vz*=f
 if(GJ.modo!=='prac'&&lie==='green'){const c=GJ.h.cup,dc=Math.hypot(c[0]-b.x,c[1]-b.z)/GJK;if(dc<.12&&b.vy<2){gjDentro();return}}
 b.st=b.vy<1.4?'rueda':'vuelo';if(b.st==='rueda')b.vy=0}
function gjAgua(){const b=GJ.b;gjSnd('agua');GJ.stat.agua++;GJ.gol++;GJ.b.st='quieta';
 // se deja caer fuera del agua, en la línea por donde entró, un par de metros antes
 let dx=b.ox-b.x,dz=b.oz-b.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;let x=b.x,z=b.z;for(let i=0;i<200;i++){x+=dx*GJK*2;z+=dz*GJK*2;if(gjLie(x,z)!=='agua')break}x+=dx*GJK*2;z+=dz*GJK*2;
 gjMsg('💧 ¡Al agua!','+1 · dejas caer la bola',1.6);GJ.espera=1.6;GJ.tras=()=>gjSigue(x,z)}
function gjFuera(){const b=GJ.b;GJ.stat.fuera++;GJ.gol++;b.st='quieta';gjMsg('⛔ Fuera de límites','+1 · repites desde donde estabas',1.6);GJ.espera=1.6;const x=b.ox,z=b.oz,l=b.olie;GJ.tras=()=>{gjSigue(x,z);if(l==='salida')GJ.b.lie='salida'}}
function gjDentro(){const b=GJ.b,h=GJ.h,g=GJ.gol;b.st='dentro';const c=h.cup;b.x=c[0];b.z=c[1];b.y=gjY(c[0],c[1])-GJK*.06;gjSnd('hoyo');setTimeout(()=>gjSnd('aplauso',g<=h.par?1:.5),250);
 const d=g-h.par,txt=g===1?'🎉 ¡Hoyo en uno!':d<=-3?'🦅 ¡Albatros!':d===-2?'🦅 ¡Eagle!':d===-1?'🐦 ¡Birdie!':d===0?'👏 Par':d===1?'Bogey':d===2?'Doble bogey':'+'+d;
 gjMsg(txt,`${g} golpe${g===1?'':'s'} · par ${h.par}`,2.2);GJ.golpes.push({n:h.n,par:h.par,g});gjTotal();GJ.fase='fin';GJ.espera=2.4;
 GJ.tras=()=>{if(GJ.hi+1<GJ.lista.length)gjHoyo(GJ.hi+1);else gjTerminar('fin')}}
function gjPara(){const b=GJ.b;b.st='quieta';b.vx=b.vy=b.vz=0;b.y=gjY(b.x,b.z);b.lie=gjLie(b.x,b.z);const d=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK;
 if(GJ.modo==='prac'){const Q=GJ.prac;Q.mejor=Math.max(Q.mejor,d);let pts=0,cual=null;const[t,s]=gjTS(b.x,b.z);for(const[dt_,ds,v]of GOLF.campo_practicas.dianas){const e=Math.hypot(t-dt_,s-ds)/GJK;if(e<10){const p=(v/50-1)*(e<5?2:1);if(p>pts){pts=p;cual=v}}}
  Q.pts+=pts;GJH.querySelector('.to').textContent=Q.pts;GJH.querySelector('.me').textContent=Math.round(Q.mejor)+' m';gjMsg(pts?`🎯 +${pts}`:`${Math.round(d)} m`,pts?`junto a la de ${cual} m`:GJ_LIE[b.lie].n,1.1);GJ.espera=1.3;
  GJ.tras=()=>{if(Q.hechas>=Q.bolas){gjTerminar('fin');return}gjColoca(Q.tee[0],Q.tee[1],true);gjInfo()};return}
 if(b.olie==='salida'&&GJ.h.par>3&&(b.primero==='calle'||b.lie==='calle'))GJ.stat.calles++;if(b.lie==='green'&&!GJ.stat['g'+GJ.hi]){GJ.stat['g'+GJ.hi]=1;GJ.stat.greens++}if(b.lie==='bunker')GJ.stat.bunker++;
 if(GJ_PALOS[GJ.palo].c!=='P')GJ.stat.largo=Math.max(GJ.stat.largo,d);
 const max=GJ.h.par+5;if(GJ.gol>=max){GJ.golpes.push({n:GJ.h.n,par:GJ.h.par,g:max+1});gjTotal();gjMsg('Recoges la bola',`${max+1} golpes`,1.6);GJ.fase='fin';GJ.espera=1.8;GJ.tras=()=>{if(GJ.hi+1<GJ.lista.length)gjHoyo(GJ.hi+1);else gjTerminar('fin')};return}
 const al=Math.round(gjAlHoyo());gjMsg(GJ_PALOS[GJ.palo].c==='P'?`${al} m`:`${Math.round(d)} m`,`${GJ_LIE[b.lie].ic} ${GJ_LIE[b.lie].n} · al hoyo ${al} m`,1.1);GJ.espera=1.2;GJ.tras=()=>gjSigue(b.x,b.z)}
function gjSigue(x,z){gjColoca(x,z,false);if(GJ.modo!=='prac'){const c=GJ.h.cup;let tg=c;const b=GJ.b,h=GJ.h;if(h.dobla){const[t,s]=gjTS(x,z),q=gjPoli(h.pts,t,s),[t1]=[Math.hypot(h.pts[1][0]-h.pts[0][0],h.pts[1][1]-h.pts[0][1])];if(q.a<t1-.6)tg=h.dobla}
  GJ.ang=gjAng(tg[0]-b.x,tg[1]-b.z);gjAutoPalo()}gjInfo();GJ.cam.ini=false}
// ---- golfista y palo: al lado de la bola, mirando de frente a la línea de tiro (diestro)
function gjPose(){const b=GJ.b,[dx,dz]=gjDir(GJ.ang),rx=-dz,rz=dx,m=v=>v*GJK,gf=GJ.golfer,putt=GJ_PALOS[GJ.palo].c==='P';
 const sep=putt?m(.55):m(.78),gx=b.x-rx*sep,gz=b.z-rz*sep;gf.visible=GJ.fase==='apunta'||GJ.fase==='swing'||(GJ.fase==='bola'&&b.t<.8);gf.position.set(gx,gjY(gx,gz),gz);gf.rotation.y=Math.atan2(-rz,rx);
 const piv=new THREE.Vector3(gx+rx*m(.12),gf.position.y+GJ.alto*.72,gz+rz*m(.12)),bp=new THREE.Vector3(b.x,(b.st==='quieta'?b.y:gjY(gx+rx*sep,gz+rz*sep))+m(.02),b.z);
 if(!gf.visible){GJ.club.visible=false;return}GJ.club.visible=true;
 const u0=bp.clone().sub(piv),Lc=u0.length();u0.normalize();const w=new THREE.Vector3(-dx,0,-dz);w.addScaledVector(u0,-w.dot(u0)).normalize();
 let th=0;const S=GJ.swing,top=putt?.55:2.3;if(GJ.carga)th=Math.min(1,GJ.pw)*top;else if(S){const tb=S.pw*top;if(S.t<.2)th=tb*(1-S.t/.2)*(1-S.t/.2);else th=-Math.min(1,(S.t-.2)/.28)*(putt?.5:2.5)}
 const dir=u0.clone().multiplyScalar(Math.cos(th)).addScaledVector(w,Math.sin(th));GJ.club.position.copy(piv);GJ.club.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),dir);
 GJ.clubSh.scale.y=Lc;GJ.clubSh.position.y=-Lc/2;GJ.clubCab.position.y=-Lc}
// ---- cada fotograma jugando
function gjUpdate(dt){dt=Math.min(dt,.05);GJ.t+=dt;const b=GJ.b;if(!b)return;
 if(GJ.msgT>0){GJ.msgT-=dt;if(GJ.msgT<=0)GJH.querySelector('.msg').classList.remove('on')}
 if(GJ.espera>0){GJ.espera-=dt;if(GJ.espera<=0&&GJ.tras){const f=GJ.tras;GJ.tras=null;f()}}
 // apuntar
 if(GJ.fase==='apunta'&&!GJ.carga){const putt=GJ_PALOS[GJ.palo].c==='P',v=(GJ.k.fino?.12:putt?.35:.7);const st=(GJ.k.l?1:0)-(GJ.k.r?1:0)-GJ.padX;if(st){GJ.ang+=st*v*dt;GJ.infoT=(GJ.infoT||0)+dt;if(GJ.infoT>.15){GJ.infoT=0;gjInfo()}}}
 // fuerza: sube hasta el 110 % y vuelve a bajar mientras mantienes
 if(GJ.carga){const vel=GJ_PALOS[GJ.palo].c==='P'?.75:.95;GJ.pw+=GJ.dirC*vel*dt;if(GJ.pw>=1.1){GJ.pw=1.1;GJ.dirC=-1}if(GJ.pw<=0){GJ.pw=0;GJ.dirC=1}GJH.querySelector('.med i').style.width=(GJ.pw/1.1*100)+'%'}
 if(GJ.swing){const S=GJ.swing;S.t+=dt;if(!S.dado&&S.t>=.2){S.dado=true;gjGolpe(S.pw);setTimeout(()=>{if(GJ.on&&!GJ.carga)GJH.querySelector('.med').hidden=true},500)}if(S.t>.6){GJ.swing=null}}
 if(GJ.fase==='bola')gjBola(dt);
 // piezas
 const m=v=>v*GJK,[dx,dz]=gjDir(GJ.ang),putt=GJ_PALOS[GJ.palo].c==='P';
 GJ.bola.position.set(b.x,b.y+m(.07),b.z);GJ.bola.visible=b.st!=='dentro';GJ.som.visible=b.st==='vuelo';if(b.st==='vuelo')GJ.som.position.set(b.x,gjY(b.x,b.z)+m(.03),b.z);
 GJ.est.visible=GJ.eN>1&&GJ.fase!=='apunta';
 const ap=GJ.fase==='apunta';GJ.aro.visible=ap&&!putt;GJ.linG.visible=ap;
 if(ap){const L=GJ_LIE[b.lie]||GJ_LIE.calle,p=GJ_PALOS[GJ.palo],dd=putt?Math.min(gjMaxPutt(),gjAlHoyo()+1):p.d*(L.m||1)*(p.c==='D'&&b.lie!=='salida'?.9:1),ax=b.x+dx*m(dd),az=b.z+dz*m(dd);
  if(!putt){GJ.aro.position.set(ax,gjY(ax,az)+m(.3),az);const s=1+.1*Math.sin(GJ.t*4);GJ.aro.scale.setScalar(s*(1+dd/250))}
  const ll=putt?m(Math.min(gjAlHoyo(),12)):m(Math.min(dd,60));GJ.lin.scale.x=ll;GJ.lin.position.set(ll/2,0,0);GJ.linG.position.set(b.x,b.y+m(.05),b.z);GJ.linG.rotation.y=GJ.ang}
 gjPose();
 // cámara
 const cam=GJ.cam,wp=new THREE.Vector3(),wl=new THREE.Vector3(),gy0=gjY(b.x,b.z);
 if(GJ.vista&&ap){const p=GJ_PALOS[GJ.palo],dd=putt?Math.min(14,gjAlHoyo()):p.d*.75,tx=b.x+dx*m(dd),tz=b.z+dz*m(dd);wp.set(tx-dx*m(dd*.55),gjY(tx,tz)+m(Math.max(35,dd*.75)),tz-dz*m(dd*.55));wl.set(tx,gjY(tx,tz),tz)}
 else if(b.st==='vuelo'||b.st==='rueda'){let hx=b.vx,hz=b.vz;const hl=Math.hypot(hx,hz);if(hl>.5){hx/=hl;hz/=hl;cam.hd=[hx,hz]}else[hx,hz]=cam.hd||[dx,dz];
  const lejos=b.st==='vuelo'?16:putt?4:9;wp.set(b.x-hx*m(lejos),Math.max(b.y,gy0)+m(b.st==='vuelo'?5:2.2),b.z-hz*m(lejos));wl.set(b.x,b.y,b.z)}
 else if(b.st==='dentro'){const c=GJ.h.cup;wp.set(c[0]-dx*m(4),gjY(c[0],c[1])+m(2.2),c[1]-dz*m(4));wl.set(c[0],gjY(c[0],c[1]),c[1])}
 else{const back=putt?3.4:6.5,up=putt?1.35:2.4,ahead=putt?6:40;wp.set(b.x-dx*m(back),gy0+m(up),b.z-dz*m(back));wl.set(b.x+dx*m(ahead),gy0+m(putt?0:2),b.z+dz*m(ahead))}
 wp.y=Math.max(wp.y,gjY(wp.x,wp.z)+m(1.2));
 if(!cam.ini){cam.p.copy(wp);cam.l.copy(wl);cam.ini=true}else{const k=Math.min(1,dt*(b.st==='vuelo'?3.2:4));cam.p.lerp(wp,k);cam.l.lerp(wl,Math.min(1,dt*6))}
 pcam.position.copy(cam.p);pcam.lookAt(cam.l);pcam.fov=cv.clientWidth<cv.clientHeight?70:55;pcam.updateProjectionMatrix();
 {const Wt=TIEMPO.W;FOG.far=30*(1-.7*Wt.fog)*(1-.3*Wt.rain);FOG.near=6*(1-.85*Wt.fog)}}
