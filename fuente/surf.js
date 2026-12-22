// ================= Minijuego: Surf en la playa de Patos (Nigrán) · surf.js (lo mete edit_surf.py) =================
// En el GPS, «🎯 Misiones» → «🏄 Surf en Patos»: la línea azul lleva a la playa. En la arena hay una tabla clavada con su aro:
// al llegar (en coche, moto, andando o en moto de agua) sale la ficha de la playa y empieza la sesión, que NO tiene final:
// las olas vienen en serie sin parar y solo se acaba si sales (✕ / Esc).
//  - En el agua: tumbado en la tabla remas (↑ / Espacio) y giras (◀ ▶) hasta el pico, la línea donde rompen. Si te viene la espuma
//    encima, C / 🦆 Pato pasa por debajo. Cuando la ola te llega por detrás, ¡rema! y te pones de pie.
//  - En la ola: ◀ ▶ subes y bajas por la pared (abajo más rápido). ↓ / S / Shift / 🖐 Freno: frenas con la mano en la pared para que el
//    labio te tape: ¡tubo! Cuanto más dentro, más puntos; si la espuma te alcanza o el labio te da, revolcón.
//    🌀 Giro (C / Ⓧ): cutback. 🚀 Aéreo (↑ / Espacio / Ⓐ en la cresta). Tocar la cresta y bajar de golpe: snap. V: tubo en primera persona.
//  - Al acabar la ola (o al caerte) sigues en el agua donde estabas: remas mar adentro y a por la siguiente. Cada ola surfeada la
//    serie crece un poco (hasta un 30 %).
//  - Siempre de día o al atardecer (se elige en la ficha; nunca de noche). Al terminar vuelve la hora que había.
//  - Retos: 3 cutbacks, 5 s dentro de un tubo y 5 olas seguidas sin caerte. Dan monedas 🪙 y, con el récord, suben el nivel y
//    desbloquean tablas (Clásica, Cíes, Monteferro). Todos los tamaños de ola están abiertos. Se guarda en gtvigo_surf.
const SG={on:false,ficha:false,ruta:false,cerca:false,sp:null,fase:'',tt:0,flow:0,TR:[],OLD:[],pts:0,mult:1,multT:0,olas:0,caidas:0,cut:0,maxRide:0,
 k:{l:0,r:0,a:0,b:0,f:0},padX:0,W:null,S:null,sf:null,cam:{p:new THREE.Vector3(),l:new THREE.Vector3(),ini:false},msgT:0,retoHecho:{},mk:null,cies:null,prevPie:false};
let SGD=null;try{SGD=JSON.parse(localStorage.getItem('gtvigo_surf')||'null')}catch(e){}
SGD=Object.assign({nivel:1,olas:1,mejor:0,retos:{},racha:0,tabla:0,sesiones:0},SGD||{});
if(!SGD.v2){SGD.v2=1;SGD.olas=Math.max(2,SGD.olas);delete SGD.retos.t20}   // olas nuevas (dic 2026): todas abiertas y el reto de 20 s pasa a ser de tubo
function sgGuardar(){try{localStorage.setItem('gtvigo_surf',JSON.stringify(SGD))}catch(e){}}
const SG_NIV=[null,{n:'Grandes',H:.155,T:19,vc:.235,chop:.20,km:.95},{n:'Muy grandes',H:.205,T:20,vc:.27,chop:.28,km:.98},{n:'Gigantes',H:.265,T:21,vc:.305,chop:.36,km:1}];
const SG_TABLAS=[{n:'Clásica',c:0xf4f1e8,f:0x1f6fd0,traje:0x1b1d22,acento:0x1f6fd0,niv:1},{n:'Cíes',c:0x3fd0c9,f:0xffffff,traje:0x0f3f4a,acento:0x3fd0c9,niv:2},{n:'Monteferro',c:0xd8352a,f:0x15171c,traje:0x241414,acento:0xff9f1a,niv:3}];
const SG_RETOS=[{id:'cut3',n:'Haz 3 cutbacks',ico:'🌀'},{id:'t20',n:'Aguanta 5 segundos en el tubo',ico:'🌊'},{id:'seq5',n:'Surfea 5 olas seguidas sin caerte',ico:'🔥'}];
MISIONES.push({id:'surf',ico:'🏄',n:'Surf en Patos',d:'Minijuego en la playa de Patos (Nigrán)',da:'Vas camino de Patos · toca para cancelar',ir:()=>surfIr(),on:()=>SG.ruta,fin:()=>surfCancelar()});
// ---- estilos: ficha de la playa, marcador y HUD del minijuego
{const st=document.createElement('style');st.textContent=`
body.surfg #bNoche,body.surfg .bar,body.surfg #pad,body.surfg #mini,body.surfg #vel,body.surfg #calle,body.surfg #gps,body.surfg #bAcc,body.surfg #taxiHud,body.surfg #contra,body.surfg #aviso,body.surfg #rCuenta,body.surfg #joy,body.surfg #radio,body.surfg #radioPanel,body.surfg .hint,body.surfg #lim,body.surfg .lim{display:none!important}
#sgFicha{position:fixed;inset:0;z-index:40;background:rgba(8,30,44,.55);display:flex;align-items:center;justify-content:center;padding:14px}
#sgFicha[hidden],#sgHud[hidden]{display:none!important}
#sgFicha .c{background:#fffdf7;color:#10232e;border-radius:20px;max-width:460px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4);font:500 13px var(--body)}
#sgFicha .foto{position:relative;height:170px;background:linear-gradient(180deg,#8fd3e8,#2a8fb0 60%,#e9d7a8 60%);border-radius:20px 20px 0 0;overflow:hidden}
#sgFicha .foto img{width:100%;height:100%;object-fit:cover;display:block}
#sgFicha .foto small{position:absolute;right:8px;bottom:6px;font:500 10px var(--body);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8)}#sgFicha .foto small a{color:#fff}
#sgFicha .foto .sello{position:absolute;left:12px;bottom:10px;background:#ffcf3a;color:#2a1a00;font:800 11px var(--body);letter-spacing:.06em;border-radius:6px;padding:3px 7px}
#sgFicha .in{padding:14px 16px 16px}
#sgFicha h2{margin:0;font:800 22px var(--display,var(--body))}#sgFicha .sub{margin:2px 0 10px;opacity:.7}
#sgFicha ul{list-style:none;margin:0 0 10px;padding:0}#sgFicha li{display:flex;gap:8px;padding:5px 0;border-top:1px solid #eee3cc;line-height:1.35}#sgFicha li i{font-style:normal;flex:none;width:22px;text-align:center}
#sgFicha .prog{background:#f2f7f8;border-radius:12px;padding:8px 10px;margin:8px 0}#sgFicha .prog b{font-weight:800}
#sgFicha .reto{display:flex;gap:6px;align-items:center;margin:3px 0}#sgFicha .reto.ok{color:#14804a}#sgFicha .reto.ok::after{content:' ✓';font-weight:800}
#sgFicha .opt{margin:8px 0 2px;font:700 11px var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.65}
#sgFicha .sel{display:flex;gap:6px;flex-wrap:wrap}#sgFicha .sel button{flex:1;min-width:90px;border:2px solid #d9e6ea;background:#fff;border-radius:10px;padding:7px 6px;font:700 12px var(--body);cursor:pointer;color:#10232e}
#sgFicha .sr{gap:5px}#sgFicha .sr button{min-width:70px;padding:4px 2px 7px;font-size:11px}#sgFicha .sr img{display:block;margin:0 auto 3px;height:96px;width:100%;object-fit:contain}#sgFicha .sr small{display:block;font-weight:600;opacity:.75}
#sgFicha .sel button.on{border-color:#1f6fd0;background:#e6f0fc}#sgFicha .sel button:disabled{opacity:.45;cursor:default}
#sgFicha .acc{display:flex;gap:8px;margin:12px -16px -16px;padding:10px 16px 14px;position:sticky;bottom:0;background:linear-gradient(180deg,rgba(255,253,247,.85),#fffdf7 30%)}#sgFicha .acc button{flex:1;border:0;border-radius:12px;padding:11px;font:800 15px var(--body);cursor:pointer}
#sgFicha .acc .go{background:linear-gradient(135deg,#1fb5c9,#1f6fd0);color:#fff}#sgFicha .acc .no{flex:.6;background:#eef1f2;color:#10232e}
#sgFicha .res{text-align:center;padding:6px 0 2px}#sgFicha .res .p{font:900 40px/1 var(--body);color:#1f6fd0}#sgFicha .res small{display:block;opacity:.7}
#sgFicha .gana{background:#fff4cf;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:700}
#sgHud{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 13px var(--body);color:#fff}
#sgHud .top{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;pointer-events:auto}
#sgHud .top>div{background:rgba(6,30,44,.72);border-radius:12px;padding:5px 10px;text-align:center;min-width:52px}
#sgHud .top b{display:block;font:900 20px/1.05 var(--body)}#sgHud .top small{font:600 10px var(--body);opacity:.8}
#sgHud .top .mul b{color:#ffcf3a}#sgHud .x{border:0;background:rgba(6,30,44,.72);color:#fff;border-radius:999px;width:34px;height:34px;font:800 14px var(--body);cursor:pointer}
#sgHud .bal{position:absolute;top:calc(64px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);width:min(260px,60vw);height:10px;border-radius:6px;background:rgba(6,30,44,.6);overflow:hidden}
#sgHud .bal i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fe07a,#ffcf3a 60%,#e0352b);transition:width .1s}
#sgHud .bal span{position:absolute;inset:0;font:700 8px/10px var(--body);text-align:center;letter-spacing:.1em;color:#fff;text-shadow:0 1px 2px #000}
#sgHud .retos{position:absolute;top:calc(84px + env(safe-area-inset-top,0px));left:max(10px,env(safe-area-inset-left,0px));display:flex;flex-direction:column;gap:3px}
#sgHud .retos div{background:rgba(6,30,44,.6);border-radius:8px;padding:3px 8px;font:600 11px var(--body)}#sgHud .retos div.ok{background:rgba(20,128,74,.85)}
#sgHud .msg{position:absolute;top:30%;left:50%;transform:translate(-50%,-50%);text-align:center;font:900 30px/1.1 var(--body);text-shadow:0 3px 12px rgba(0,0,0,.55);white-space:nowrap;opacity:0;transition:opacity .2s}
#sgHud .tfx{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse 62% 55% at 60% 46%,rgba(255,255,220,0) 38%,rgba(120,150,60,.28) 66%,rgba(20,60,45,.62) 100%)}
#sgHud .vel{position:absolute;inset:-12%;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 46%,rgba(255,255,255,0) 0deg 3.1deg,rgba(255,255,255,.20) 3.4deg 3.6deg,rgba(255,255,255,0) 4.1deg 7.3deg,rgba(255,255,255,.13) 7.5deg 7.6deg,rgba(255,255,255,0) 8deg 11deg);-webkit-mask-image:radial-gradient(ellipse at 50% 46%,transparent 46%,#000 82%);mask-image:radial-gradient(ellipse at 50% 46%,transparent 46%,#000 82%);}
@keyframes sgVel{to{transform:rotate(11deg)}}
#sgHud .gotas{position:absolute;inset:0;opacity:0;background-repeat:no-repeat}
#sgHud .bajo{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 30% 40%,rgba(255,255,255,.55),transparent 22%),radial-gradient(circle at 68% 30%,rgba(255,255,255,.5),transparent 26%),radial-gradient(circle at 55% 72%,rgba(255,255,255,.45),transparent 24%),linear-gradient(180deg,rgba(120,205,200,.85),rgba(8,70,90,.94));animation:sgBajo 1.1s ease-in-out infinite alternate}
@keyframes sgBajo{to{transform:scale(1.18) rotate(5deg)}}
#sgHud .msg small{display:block;font:700 15px var(--body)}#sgHud .msg.on{opacity:1;animation:sgPop .35s}
@keyframes sgPop{0%{transform:translate(-50%,-50%) scale(.6)}70%{transform:translate(-50%,-50%) scale(1.12)}100%{transform:translate(-50%,-50%) scale(1)}}
#sgHud .rema{position:absolute;bottom:calc(150px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(240px,56vw);height:14px;border-radius:8px;background:rgba(6,30,44,.6);overflow:hidden;border:2px solid #fff}
#sgHud .rema i{display:block;height:100%;width:0;background:#1fb5c9}#sgHud .rema[hidden]{display:none}
#sgHud .ctl{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom,0px));display:flex;justify-content:space-between;padding:0 max(14px,env(safe-area-inset-left,0px));pointer-events:none}
#sgHud .ctl .g{display:flex;gap:10px;pointer-events:auto}
#sgHud .ctl button{width:74px;height:74px;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:rgba(6,30,44,.55);color:#fff;font:800 13px var(--body);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
#sgHud .ctl button.on{background:rgba(31,181,201,.8)}#sgHud .ctl button.off{opacity:.35}#sgHud .ctl button span{display:block;font:400 24px/1 system-ui}
#sgHud .tip{position:absolute;bottom:calc(100px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);font:600 12px var(--body);background:rgba(6,30,44,.55);padding:4px 10px;border-radius:10px;white-space:nowrap}
@media (pointer:fine){#sgHud .ctl{opacity:.75}#sgHud .ctl button{width:62px;height:62px}}
@media (max-width:700px){#sgHud .msg{font-size:24px}#sgHud .top b{font-size:17px}}`;document.head.appendChild(st)}
// ---- HTML: ficha y HUD
const SGF=document.createElement('div');SGF.id='sgFicha';SGF.hidden=true;document.body.appendChild(SGF);
const SGH=document.createElement('div');SGH.id='sgHud';SGH.hidden=true;SGH.innerHTML=`<div class="top"><div class="pt"><b>0</b><small>puntos</small></div><div class="mul"><b>x1</b><small>combo</small></div><div class="tm"><b>0:00</b><small>sesión</small></div><div class="ol"><b>0</b><small>olas</small></div><button class="x" title="Salir del surf" aria-label="Salir del surf">✕</button></div>
<div class="bal"><i></i><span>EQUILIBRIO</span></div><div class="retos"></div><div class="tfx"></div><div class="vel"></div><div class="gotas"></div><div class="bajo"></div><div class="msg"></div><div class="rema" hidden><i></i></div><div class="tip"></div>
<div class="ctl"><div class="g"><button data-k="l" aria-label="Izquierda"><span>◀</span></button><button data-k="r" aria-label="Derecha"><span>▶</span></button></div>
<div class="g"><button data-k="f" class="bF" aria-label="Freno"><span>🖐</span>Freno</button><button data-k="b" class="bB" aria-label="Giro"><span>🌀</span>Giro</button><button data-k="a" class="bA" aria-label="Remar"><span>🏊</span>Remar</button></div></div>`;document.body.appendChild(SGH);
{let g=[];for(let i=0;i<46;i++){const r=1.5+Math.pow(Math.random(),2.2)*8,h=r*(1+Math.random()*.7),x=(Math.random()*100).toFixed(1),y=(Math.random()*100).toFixed(1);g.push(`radial-gradient(ellipse ${r.toFixed(1)}px ${h.toFixed(1)}px at ${x}% ${y}%,rgba(255,255,255,.34) 0,rgba(225,245,245,.20) 60%,transparent)`)}SGH.querySelector('.gotas').style.backgroundImage=g.join(',')}   // gotas en la lente
SGH.querySelector('.x').onclick=()=>sgTerminar('menu');
SGH.querySelectorAll('.ctl button').forEach(b=>{const k=b.dataset.k;
 const on=e=>{e.preventDefault();e.stopPropagation();if(!SG.k[k]){SG.k[k]=1;if(k==='a')sgBotonA();if(k==='b')sgBotonB()}b.classList.add('on')},off=e=>{SG.k[k]=0;b.classList.remove('on')};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
// teclado (antes que el resto del juego: el coche no se mueve mientras surfeas)
addEventListener('keydown',e=>{if(!SG.on&&!SG.ficha)return;const c=e.code;
 if(SG.ficha){if(c==='Escape'){const b=SGF.querySelector('.no');b&&b.click()}else if(c==='Enter'&&!e.repeat){const b=SGF.querySelector('.go');b&&b.click()}if(!/^Tab$/.test(c)){e.stopImmediatePropagation();if(c!=='Enter'||document.activeElement===document.body)e.preventDefault()}return}
 if(c==='ArrowLeft'||c==='KeyA')SG.k.l=1;else if(c==='ArrowRight'||c==='KeyD')SG.k.r=1;
 else if(c==='ArrowUp'||c==='KeyW'||c==='Space'){if(!e.repeat)sgBotonA();SG.k.a=1}
 else if(c==='KeyC'||c==='KeyX'){if(!e.repeat)sgBotonB();SG.k.b=1}
 else if(c==='ShiftLeft'||c==='ShiftRight'||c==='ArrowDown'||c==='KeyS')SG.k.f=1;
 else if(c==='KeyV'){if(!e.repeat){SGD.pov=!SGD.pov;sgGuardar();sgMsg(SGD.pov?'👁️ Tubo en primera persona':'🎥 Tubo desde atrás','',1)}}
 else if(c==='Escape'){sgTerminar('menu')}
 else if(c==='KeyM'||c==='KeyN'||c==='KeyR')return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(!SG.on)return;const c=e.code;
 if(c==='ArrowLeft'||c==='KeyA')SG.k.l=0;else if(c==='ArrowRight'||c==='KeyD')SG.k.r=0;else if(c==='ArrowUp'||c==='KeyW'||c==='Space')SG.k.a=0;
 else if(c==='KeyC'||c==='KeyX')SG.k.b=0;else if(c==='ShiftLeft'||c==='ShiftRight'||c==='ArrowDown'||c==='KeyS')SG.k.f=0;e.stopImmediatePropagation()},true);
// mando: stick/cruceta ◀ ▶, Ⓐ remar/aéreo, Ⓧ o Ⓑ giro/pato, gatillos o abajo freno, Menú salir (lo llama padTick)
function sgPad(b,ax,dn){const P_=k=>!!(b[k]&&b[k].pressed);let x=Math.abs(ax[0]||0)<.2?0:ax[0];if(P_(14))x=-1;if(P_(15))x=1;SG.padX=x;
 if(dn(0))sgBotonA();SG.padA=P_(0)?1:0;SG.padF=P_(6)||P_(7)||P_(13)||(ax[1]||0)>.6?1:0;if(dn(2)||dn(1))sgBotonB();if(dn(9))sgTerminar('menu')}
// ---- la playa: orilla, hacia dónde mira y el punto de la arena (se calcula con la textura de la costa)
function sgSpot(){if(SG.sp)return SG.sp;const img=UCO.uCos.value.image;if(!img||!img.data||img.width<2)return null;
 const W=img.width,H=img.height,d=img.data,R4=UCO.uCoR.value;
 const smp=(x,z,ch)=>{const u=(x-R4.x)/R4.z*W-.5,v=(z-R4.y)/R4.w*H-.5,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  const g=(a,b)=>{a=Math.max(0,Math.min(W-1,a));b=Math.max(0,Math.min(H-1,b));return d[(b*W+a)*4+ch]/255};
  return (g(i,j)*(1-fu)+g(i+1,j)*fu)*(1-fv)+(g(i,j+1)*(1-fu)+g(i+1,j+1)*fu)*fv};
 const cs=(x,z)=>smp(x,z,3),tierra=(x,z)=>smp(x,z,0)>.97;
 let n=[.57,.82],q=[-24.5-n[0]*1.2,130.3-n[1]*1.2];
 for(let it=0;it<4;it++){const e=.3,gx=cs(q[0]+e,q[1])-cs(q[0]-e,q[1]),gz=cs(q[0],q[1]+e)-cs(q[0],q[1]-e),l=Math.hypot(gx,gz);if(l>1e-4)n=[gx/l,gz/l];
  const c=cs(q[0],q[1]);q=[q[0]+n[0]*(.4-c)*2.5,q[1]+n[1]*(.4-c)*2.5]}
 let S=null;for(let k=0;k<120;k++){const x=q[0]+n[0]*k*.04,z=q[1]+n[1]*k*.04;if(tierra(x,z)){S=[x,z];break}}if(!S)return null;
 let B=[S[0]+n[0]*.2,S[1]+n[1]*.2];for(let k=0;k<10;k++){const t=cell(B[0],B[1]).t;if(t>=1&&t<=5)break;B=[B[0]+n[0]*.05,B[1]+n[1]*.05]}
 SG.sp={n,t:[-n[1],n[0]],S,B,cs,tierra,o:S};return SG.sp}
const sgSm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},sgL=(a,b,t)=>a+(b-a)*t;
function sgWY(){return typeof SURF!=='undefined'&&SURF.m&&SURF.yOk?SURF.m.position.y-.0015:-.03}
// ---- marcador en la arena: tabla clavada + aro amarillo
function sgMarca(){const g=new THREE.Group();const tb=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),new THREE.MeshStandardMaterial({color:0x1fb5c9,roughness:.35}));tb.scale.set(.0085,.03,.0022);tb.position.y=.026;g.add(tb);
 const fr=new THREE.Mesh(new THREE.BoxGeometry(.0012,.05,.0046),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.4}));fr.position.y=.026;g.add(fr);
 const r=new THREE.Mesh(new THREE.RingGeometry(.075,.095,32),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,fog:false}));r.rotation.x=-Math.PI/2;r.position.y=.008;g.add(r);g.userData.r=r;
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.6,16,1,true),new THREE.MeshBasicMaterial({color:0x1fb5c9,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false,fog:false}));c.position.y=.3;g.add(c);
 const f=new THREE.Mesh(new THREE.ConeGeometry(.02,.036,4),new THREE.MeshBasicMaterial({color:0x1fb5c9,fog:false}));f.rotation.x=Math.PI;f.position.y=.12;g.add(f);g.userData.f=f;
 g.visible=false;scene.add(g);return g}
// ---- la ola del minijuego (surf AAA, dic 2026): una malla que se rehace cada fotograma
// Coordenadas de la playa: L a lo largo de la orilla, w hacia la arena (negativo = mar adentro), siempre en el mundo: nada salta de sitio.
// Cada fila es una sección: mar de fuera (con las olas que vienen) → espalda → labio por fuera → techo del tubo → pared → llano y orilla.
//  - El labio se lanza como un chorro y cae delante de la ola: entre él y la pared queda un tubo hueco de verdad, con sitio para la cámara.
//  - La textura del agua corre pared arriba (SG.flow): en la ola el agua viene hacia ti y sube, como en una ola real.
//  - La espuma es una simulación (SGF2): un campo donde la ola, el labio y la tabla dejan espuma, que el agua arrastra y que se
//    deshace en encaje poco a poco.
//  - Sombreado propio (agua profunda, luz a través del labio, reflejo del cielo, sol y espuma) en GLSL y en TSL (motor WebGPU).
const SG_LT=!!window.LITE,SG_WB=-2.6;   // SG_WB: línea donde rompen (el pico)
const SG_MA=14,SG_MB=8,SG_NA=SG_LT?11:18,SG_NB=SG_LT?24:40,SG_MF=14;   // columnas: mar de fuera, espalda, labio por fuera, cara de dentro (labio, techo y pared seguidos) y llano
const SGW={NR:SG_LT?86:176,NC:SG_MA+SG_MB+SG_NA+SG_NB+SG_MF,IT:SG_MA+SG_MB+SG_NA,P1:SG_MA+SG_MB+SG_NA+SG_NB-1,m:null,Lc:0,
 u:{uT:{value:0},uTv:{value:new THREE.Vector3(1,0,0)},uFoS:{value:new THREE.Vector2(1/10.24,1/5.76)},uLu:{value:1},uEc:{value:new THREE.Vector2()}}};
SGW.sec=new Float32Array(SGW.NC*5);
// ruido suave barato (tabla) para la espuma con volumen
const SGN=(()=>{const n=64,a=new Float32Array(n*n);let s=7;for(let i=0;i<n*n;i++){s=(s*16807)%2147483647;a[i]=s/2147483647}
 return(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const i0=i&63,i1=(i+1)&63,j0=(j&63)*64,j1=((j+1)&63)*64;return(a[j0+i0]*(1-u)+a[j0+i1]*u)*(1-v)+(a[j1+i0]*(1-u)+a[j1+i1]*u)*v}})();
// ---- campo de espuma: 512 × 192 celdas que se repiten (toroidal) y se mueven con el agua
const SGE={W:512,H:192,LW:10.24,LH:5.76,f:null,b:null,tx:null,fila:0};
const SGT={W:512,H:256,LW:2.56,LH:1.28,f:null,b:null,tx:null,fila:0};   // la estela de la tabla: el mismo invento, cuatro veces más fino
function sgEspInit(){for(const E of[SGE,SGT]){if(E.tx)continue;E.f=new Float32Array(E.W*E.H);E.b=new Uint8Array(E.W*E.H);const t=new THREE.DataTexture(E.b,E.W,E.H,THREE.RedFormat,THREE.UnsignedByteType);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.unpackAlignment=1;t.needsUpdate=true;E.tx=t}}
function sgEsp(L,s,r,a,E=SGE){const cx=L/E.LW*E.W-.5,cy=(s+SG.flow)/E.LH*E.H-.5,rx=r/E.LW*E.W,ry=r/E.LH*E.H,x0=Math.ceil(cx-rx),x1=Math.floor(cx+rx),y0=Math.ceil(cy-ry),y1=Math.floor(cy+ry);
 for(let y=y0;y<=y1;y++){const dy=(y-cy)/ry,j=(((y%E.H)+E.H)%E.H)*E.W;for(let x=x0;x<=x1;x++){const dx=(x-cx)/rx,q=1-dx*dx-dy*dy;if(q<=0)continue;const i=j+(((x%E.W)+E.W)%E.W);const v=E.f[i]+a*q;E.f[i]=v>1?1:v}}}
function sgEspTick(dt,E=SGE,ta=4.6,mi=.012){const n=4,h=E.H/n;const y0=E.fila*h,k=Math.exp(-dt*n/ta),mn=mi*dt*n;for(let i=y0*E.W,e=i+h*E.W;i<e;i++){let v=E.f[i];if(v>0){v=v*k-mn;if(v<0)v=0;E.f[i]=v}E.b[i]=v*255}E.fila=(E.fila+1)%n;E.tx.needsUpdate=true}
// ---- material
const SG_GLSL=`uniform float uT,uDusk,uNight,uLu;uniform vec3 uTv,uSun,uZen,uHor;uniform vec2 uFoS,uEc;uniform sampler2D uFo,uEs;varying vec4 vX,vY;varying vec3 vNo,vPw;
float sgh(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sgn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sgh(i),sgh(i+vec2(1,0)),f.x),mix(sgh(i+vec2(0,1)),sgh(i+vec2(1,1)),f.x),f.y);}
float sgr(vec2 q,float fi){return sgn(q*vec2(9.,15.)+uT*.35)*.55+sgn(q*vec2(31.,52.)-uT*.5)*.27+sgn(q*vec2(105.,170.)+uT*.9)*.11*fi;}
vec4 sgAguaC(){vec2 q=vec2(vX.y,vX.x);vec3 N=normalize(vNo),V=normalize(cameraPosition-vPw),S=normalize(uSun);float dist=length(cameraPosition-vPw),fi=1.-smoothstep(.5,2.2,dist);
 float e=.0035,h0=sgr(q,fi),hx=sgr(q+vec2(e,0.),fi)-h0,hy=sgr(q+vec2(0.,e),fi)-h0;vec3 B=normalize(cross(N,uTv));float am=.020*(1.-.65*smoothstep(1.2,5.,dist));
 vec3 Nw=normalize(N-(uTv*hx+B*hy)/e*am);if(dot(N,V)<0.){Nw=-Nw;N=-N;}
 float nv=max(dot(Nw,V),0.),occ=vY.y,hh=vY.z,g=vX.z,day=(1.-uNight)*uLu;
 vec3 deep=mix(vec3(.006,.060,.095),vec3(.020,.050,.085),uDusk),mid=mix(vec3(.008,.185,.215),vec3(.035,.150,.165),uDusk),thin=mix(vec3(.13,.66,.50),vec3(.78,.56,.24),uDusk*.8);
 float st=sgn(vec2(q.x*46.+sgn(q*vec2(5.,7.))*7.,q.y*8.+sgn(q*3.+5.)*4.))*.65+sgn(vec2(q.x*110.+h0*4.,q.y*21.))*.35;                                      // vetas del agua que sube por la pared
 vec3 c=mix(deep,mid,clamp(hh*.85+.12+(h0-.45)*.35,0.,1.))*(.62+.5*max(dot(Nw,S),0.));c*=.80+.44*st*smoothstep(.05,.5,hh);
 float bl=pow(max(dot(-V,normalize(S+vec3(0.,.12,0.))),0.),3.);c+=thin*g*(.20+.95*bl+.42*st)*day;             // la luz atraviesa el agua fina
 vec3 R=reflect(-V,Nw);R.y=abs(R.y);vec3 sky=mix(uHor,uZen,smoothstep(0.,.5,R.y)*.65+.35)*.82;vec3 dentro=mid*.75+thin*(.10+.25*g);
 float F=.02+.72*pow(1.-nv,5.);c=mix(c,mix(sky,dentro,occ),F*(1.-.35*occ));
 float sd=max(dot(R,S),0.);c+=mix(vec3(1.,.95,.86),vec3(1.,.55,.25),uDusk)*(pow(sd,420.)*7.+pow(sd,48.)*.28)*(1.-occ)*day;
 float cam=texture2D(uFo,vec2(q.x,q.y)*uFoS).r*vY.w;float fo=clamp(max(vX.w,cam)+vX.w*cam*.5,0.,1.);
 vec2 wq=q+vec2(sgn(q*11.+uT*.2),sgn(q*11.+7.-uT*.17))*.05;float r1=1.-abs(2.*sgn(wq*vec2(26.,30.))-1.),r2=1.-abs(2.*sgn(wq*vec2(67.,74.)+3.)-1.),fn=sgn(q*210.+uT*.6);
 float pa=r1*.5+r2*.34+fn*.16*fi+.08*(1.-fi);pa+=((sgn(q*vec2(125.,140.)+uT*.3)-.5)*.30+(sgn(q*vec2(330.,350.))-.5)*.16)*fi;float mk=smoothstep(1.08-fo*.92,1.34-fo*.98,pa)*smoothstep(0.,.08,fo);
 float vo=sgn(q*46.-uT*.4)*.6+fn*.4;vec3 fc=mix(vec3(.90,.95,.97),vec3(1.,.84,.70),uDusk*.7)*(.27+.26*max(dot(N,S),0.)+.30*vo+.17*r1)*(1.-.38*occ);
 c=mix(c,mix(c,thin*.55*day,.5),clamp(fo*.8-mk,0.,1.)*.55);                             // agua aireada (turquesa) alrededor de la espuma
 vec2 de=abs(q-uEc);float es=texture2D(uEs,q*vec2(1./2.56,1./1.28)).r*(1.-smoothstep(.95,1.2,de.x))*(1.-smoothstep(.44,.6,de.y));float en=sgn(q*vec2(230.,260.)-uT*.7)*.5+sgn(q*vec2(520.,560.)+uT)*.3+r2*.2;
 c=mix(c,c*.55+thin*.55*day,es*.55);mk=max(mk,smoothstep(.90-es*.62,1.12-es*.52,en)*smoothstep(.04,.22,es));   // estela de la tabla: agua batida y espuma fina
 c=mix(c,fc*mix(1.,.3,uNight),mk);float a=vY.x;if(a>1.001){if(sgn(q*vec2(105.,62.))*.6+sgn(q*vec2(38.,20.))*.25+fn*.15<(a-1.)*.84)discard;a=1.;}   // borde del labio deshilachado
 return vec4(c,a);}
`;
function sgMatGL(){const m=new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,SGW.u,{uFo:{value:SGE.tx},uEs:{value:SGT.tx},uSun:SKYU.uSun,uZen:SKYU.uZen,uHor:SKYU.uHor,uDusk:SKYU.uDusk,uNight:SKYU.uNight});
  sh.vertexShader='attribute vec4 aX,aY;varying vec4 vX,vY;varying vec3 vNo,vPw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvX=aX;vY=aY;vNo=normal;vPw=(modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader=SG_GLSL+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor=sgAguaC();')};
 m.customProgramCacheKey=()=>'sgola3';return m}
function sgMatTSL(){GT.ini();const{vec2,vec3,float,normalize,max,mix,pow,dot,cross,smoothstep,step,abs,clamp,select,length,reflect,attribute,varying,positionWorld,cameraPosition,texture}=TSL,vn=GT.vn;
 const X=varying(attribute('aX','vec4')),Y=varying(attribute('aY','vec4')),Nv=varying(attribute('normal','vec3')),uT=GT.U(SGW.u.uT),uTv=GT.U(SGW.u.uTv),uLu=GT.U(SGW.u.uLu),uSun=GT.U(SKYU.uSun),uZen=GT.U(SKYU.uZen),uHor=GT.U(SKYU.uHor),uDusk=GT.U(SKYU.uDusk),uNight=GT.U(SKYU.uNight);
 const q=vec2(X.y,X.x).toVar(),D=cameraPosition.sub(positionWorld),dist=length(D),V=normalize(D).toVar(),S=normalize(uSun),fi=smoothstep(.5,2.2,dist).oneMinus().toVar();
 const N0=normalize(Nv).toVar(),sg=select(dot(N0,V).lessThan(0),float(-1),float(1)).toVar();
 const sgr=p=>vn(p.mul(vec2(9,15)).add(uT.mul(.35))).mul(.55).add(vn(p.mul(vec2(31,52)).sub(uT.mul(.5))).mul(.27)).add(vn(p.mul(vec2(105,170)).add(uT.mul(.9))).mul(.11).mul(fi));
 const e=.0035,h0=sgr(q).toVar(),hx=sgr(q.add(vec2(e,0))).sub(h0),hy=sgr(q.add(vec2(0,e))).sub(h0),B=normalize(cross(N0,uTv)),am=smoothstep(1.2,5,dist).mul(.65).oneMinus().mul(.020);
 const Nw=normalize(N0.sub(uTv.mul(hx).add(B.mul(hy)).div(e).mul(am))).mul(sg).toVar(),N=N0.mul(sg);
 const nv=max(dot(Nw,V),0),occ=Y.y,hh=Y.z,g=X.z,day=uNight.oneMinus().mul(uLu);
 const deep=mix(vec3(.006,.060,.095),vec3(.020,.050,.085),uDusk),mid=mix(vec3(.008,.185,.215),vec3(.035,.150,.165),uDusk).toVar(),thin=mix(vec3(.13,.66,.50),vec3(.78,.56,.24),uDusk.mul(.8)).toVar();
 const st=vn(vec2(q.x.mul(46).add(vn(q.mul(vec2(5,7))).mul(7)),q.y.mul(8).add(vn(q.mul(3).add(5)).mul(4)))).mul(.65).add(vn(vec2(q.x.mul(110).add(h0.mul(4)),q.y.mul(21))).mul(.35)).toVar();
 let c=mix(deep,mid,clamp(hh.mul(.85).add(.12).add(h0.sub(.45).mul(.35)),0,1)).mul(max(dot(Nw,S),0).mul(.5).add(.62));c=c.mul(st.mul(.44).mul(smoothstep(.05,.5,hh)).add(.80));
 const bl=pow(max(dot(V.negate(),normalize(S.add(vec3(0,.12,0)))),0),3);c=c.add(thin.mul(g).mul(bl.mul(.95).add(.20).add(st.mul(.42))).mul(day));
 const R0=reflect(V.negate(),Nw),Rf=vec3(R0.x,abs(R0.y),R0.z).toVar(),sky=mix(uHor,uZen,smoothstep(0,.5,Rf.y).mul(.65).add(.35)).mul(.82),dentro=mid.mul(.75).add(thin.mul(g.mul(.25).add(.10)));
 const F=pow(clamp(nv.oneMinus(),0,1),5).mul(.72).add(.02);c=mix(c,mix(sky,dentro,occ),F.mul(occ.mul(.35).oneMinus()));
 const sd=max(dot(Rf,S),0);c=c.add(mix(vec3(1,.95,.86),vec3(1,.55,.25),uDusk).mul(pow(sd,420).mul(7).add(pow(sd,48).mul(.28))).mul(occ.oneMinus()).mul(day));
 const cam=texture(SGE.tx,q.mul(vec2(SGW.u.uFoS.value.x,SGW.u.uFoS.value.y))).r.mul(Y.w),fo=clamp(max(X.w,cam).add(X.w.mul(cam).mul(.5)),0,1).toVar();
 const wq=q.add(vec2(vn(q.mul(11).add(uT.mul(.2))),vn(q.mul(11).add(7).sub(uT.mul(.17)))).mul(.05)).toVar(),r1=abs(vn(wq.mul(vec2(26,30))).mul(2).sub(1)).oneMinus(),r2=abs(vn(wq.mul(vec2(67,74)).add(3)).mul(2).sub(1)).oneMinus(),fn=vn(q.mul(210).add(uT.mul(.6))).toVar();
 const pa=r1.mul(.5).add(r2.mul(.34)).add(fn.mul(.16).mul(fi)).add(fi.oneMinus().mul(.08)).add(vn(q.mul(vec2(125,140)).add(uT.mul(.3))).sub(.5).mul(.30).add(vn(q.mul(vec2(330,350))).sub(.5).mul(.16)).mul(fi)),mk0=smoothstep(float(1.08).sub(fo.mul(.92)),float(1.34).sub(fo.mul(.98)),pa).mul(smoothstep(0,.08,fo)).toVar();
 const vo=vn(q.mul(46).sub(uT.mul(.4))).mul(.6).add(fn.mul(.4)),fc=mix(vec3(.90,.95,.97),vec3(1,.84,.70),uDusk.mul(.7)).mul(max(dot(N,S),0).mul(.26).add(.27).add(vo.mul(.30)).add(r1.mul(.17))).mul(occ.mul(.38).oneMinus());
 c=c.toVar();c=mix(c,mix(c,thin.mul(.55).mul(day),.5),clamp(fo.mul(.8).sub(mk0),0,1).mul(.55));const uEc=GT.U(SGW.u.uEc),de=abs(q.sub(uEc)),es=texture(SGT.tx,q.mul(vec2(1/2.56,1/1.28))).r.mul(smoothstep(.95,1.2,de.x).oneMinus()).mul(smoothstep(.44,.6,de.y).oneMinus()).toVar(),en=vn(q.mul(vec2(230,260)).sub(uT.mul(.7))).mul(.5).add(vn(q.mul(vec2(520,560)).add(uT)).mul(.3)).add(r2.mul(.2));
 c=mix(c,c.mul(.55).add(thin.mul(.55).mul(day)),es.mul(.55));const mk=max(mk0,smoothstep(float(.90).sub(es.mul(.62)),float(1.12).sub(es.mul(.52)),en).mul(smoothstep(.04,.22,es)));c=mix(c,fc.mul(mix(float(1),float(.3),uNight)),mk);
 const a=select(Y.x.greaterThan(1.001),step(Y.x.sub(1).mul(.84),vn(q.mul(vec2(105,62))).mul(.6).add(vn(q.mul(vec2(38,20))).mul(.25)).add(fn.mul(.15))),Y.x);
 const m=new THREE.MeshBasicNodeMaterial({transparent:true,side:THREE.DoubleSide});m.colorNode=c;m.opacityNode=a;m.alphaTest=.004;return m}
// la estela: remolinos bajo la cola, la línea del canto y una V que se abre y se apaga
function sgEstela(L,s,an,fz,gi,dt){const S=SG.S,c=s+SG.flow,P_=S.pt;SGW.u.uEc.value.set(L,c);const E=SGT,r_=Math.random;if(!P_||Math.hypot(P_[0]-L,P_[1]-c)>.2){S.pt=[L,c];S.hi=[];return}
 const dx=L-P_[0],dy=c-P_[1],d=Math.hypot(dx,dy);if(d<1e-5)return;const ux=dx/d,uy=dy/d,n=Math.min(24,Math.ceil(d/.004)),f=-SG.flow;
 for(let i=1;i<=n;i++){const x=P_[0]+dx*i/n,y=P_[1]+dy*i/n;for(let q=0;q<2;q++){const o=(r_()-.5)*an*1.7;sgEsp(x-uy*o,y+ux*o+f,.0052+r_()*.004*(1+gi),.17*fz,E)}for(const z of[-1,1])sgEsp(x-uy*z*an*.95,y+ux*z*an*.95+f,.0046,.22*fz*(1+gi*.6),E)}
 S.pt=[L,c];const H=S.hi||(S.hi=[]);S.hA=(S.hA||0)+d;if(S.hA>.007){S.hA=0;H.push([L,c,-uy,ux,0,fz])}
 for(const h of H){h[4]+=dt;const a=h[4],o=an+.030*Math.pow(a,.8),v=.55*h[5]*dt*7*Math.max(0,1-a/.9);if(r_()<.85)for(const z of[-1,1])sgEsp(h[0]+h[2]*z*o,h[1]+h[3]*z*o-SG.flow,.0046,v,E)}while(H.length&&H[0][4]>.9)H.shift()}
function sgOlaInit(){sgEspInit();if(SGW.m)return;const NR=SGW.NR,NC=SGW.NC,N=NR*NC,g=new THREE.BufferGeometry();SGW.pos=new Float32Array(N*3);SGW.nor=new Float32Array(N*3);SGW.ax=new Float32Array(N*4);SGW.ay=new Float32Array(N*4);
 const at=(k,a,n)=>{const b=new THREE.BufferAttribute(a,n);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)};at('position',SGW.pos,3);at('normal',SGW.nor,3);at('aX',SGW.ax,4);at('aY',SGW.ay,4);
 const idx=[];for(let r=0;r<NR-1;r++)for(let c=0;c<NC-1;c++){const a=r*NC+c,b=a+1,d=a+NC,e=d+1;idx.push(a,b,d,b,e,d)}g.setIndex(idx);
 SGW.m=new THREE.Mesh(g,R.isWebGPURenderer&&typeof TSL!=='undefined'?sgMatTSL():sgMatGL());SGW.m.name='ola_surf';SGW.m.frustumCulled=false;SGW.m.renderOrder=2;SGW.m.visible=false;SGW.m.userData.notoon=1;scene.add(SGW.m)}
// parámetros de cada fila según su distancia a la rompiente (sg>0: por delante, sg<0: ya rota): b espuma, k cuánto se enrosca, H altura
const SGFI={b:0,k:0,H:0};
function sgFila(W,sg){const x=sg/W.H,pk=W.pk,rk=W.rk;SGFI.b=Math.max(rk,(1-sgSm(-2.9,-1.7,x))*pk);
 SGFI.k=Math.max(sgSm(-2.5,-1.5,x)*(1-.92*sgSm(1.5,4.2,x))*pk*(W.km||1)*(W.abre??1),.22*W.pre*(1-pk))*(1-rk);
 SGFI.H=W.H*(1-.42*SGFI.b)*(1-.5*pk*sgSm(7,24,x));return SGFI}
const sgBw=H=>3.7*H+1e-4,sgFw=(H,b=0)=>(2.1*H+1e-4)*(1-.42*b);
// la ola de perfil, en alturas: por fuera (de la espalda a la punta del labio) y por dentro (de la punta al pie, sin esquinas: techo y pared
// son la misma curva) en cuatro momentos: sin romper, empinada, con el labio lanzado y con el tubo hecho. Se alisa y se guarda en una tabla.
const SGC=(()=>{const g=d=>Math.exp(-Math.pow(2*d/3.7,2)),q=d=>{const t=d/2.1;return 1-3*t*t+2*t*t*t},FA=[
 [[-.6,g(-.6)],[-.42,g(-.42)],[-.25,g(-.25)],[-.1,g(-.1)],[0,1],[.06,q(.06)]],[[-.6,.90],[-.4,.965],[-.2,1.005],[0,1.025],[.14,1.02],[.25,.985]],
 [[-.6,.90],[-.35,.985],[-.05,1.05],[.3,1.055],[.65,.96],[.90,.76]],[[-.6,.90],[-.30,1.0],[.10,1.085],[.64,1.065],[1.19,.70],[1.37,.04]]],
 FB=[[.06,.35,.62,.92,1.22,1.55,1.86,2.1].map(d=>[d,q(d)]),[[.25,.985],[.30,.93],[.36,.78],[.48,.56],[.70,.34],[1.05,.15],[1.55,.03],[2.1,0]],
 [[.90,.76],[.68,.865],[.38,.86],[.16,.68],[.16,.42],[.46,.17],[1.15,.03],[2.1,0]],[[1.37,.04],[1.14,.50],[.76,.885],[.29,.875],[.03,.58],[.13,.26],[.78,.045],[2.1,0]]],KK=[0,.35,.7,1],NK=65;
 const cu=(P,n)=>{const f=[],N=200,pt=(i)=>P[Math.max(0,Math.min(P.length-1,i))];for(let a=0;a<=N;a++){const u=a/N*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),t=u-i,p0=i?pt(i-1):[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],p1=pt(i),p2=pt(i+1),p3=i+2<P.length?pt(i+2):[2*p2[0]-p1[0],p2[1]];
   f.push([0,1].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t*t*t)))}
  const S=[0];for(let a=1;a<=N;a++)S.push(S[a-1]+Math.hypot(f[a][0]-f[a-1][0],f[a][1]-f[a-1][1]));const o=[];let a=0;for(let k=0;k<n;k++){const w=S[N]*k/(n-1);while(a<N-1&&S[a+1]<w)a++;const t=(w-S[a])/(S[a+1]-S[a]||1);o.push(f[a][0]+(f[a+1][0]-f[a][0])*t,f[a][1]+(f[a+1][1]-f[a][1])*t)}return o};
 const tab=(F,n)=>{const C=F.map(P=>cu(P,n)),R=[];for(let k=0;k<NK;k++){const v=k/(NK-1);let i=0;while(i<2&&v>KK[i+1])i++;const t=(v-KK[i])/(KK[i+1]-KK[i]);R.push(C[i].map((x,j)=>x+(C[i+1][j]-x)*t))}
  let A=R;for(let p=0;p<14;p++)A=A.map((r,k)=>k===0?r:r.map((x,j)=>(A[k-1][j]+2*x+A[k===NK-1?k-1:k+1][j])/4));const o=new Float32Array(NK*n*2);A.forEach((r,k)=>o.set(r,k*n*2));return o};
 return{NK,A:tab(FA,SG_NA+1),B:tab(FB,SG_NB)}})();
// sección: por punto [d (hacia la orilla), y, parte, a (avance dentro de la parte), –]
// partes: 0 mar de fuera y espalda, 1 labio por fuera, 2 cara de dentro (0 punta del labio … 1 pie de la ola), 4 llano
function sgSeccion(H,k,b,out){const Bw=sgBw(H),Fw=sgFw(H,b),eb=1-.42*b;let i=0;const put=(d,y,p,a)=>{out[i]=d;out[i+1]=y;out[i+2]=p;out[i+3]=a;out[i+4]=0;i+=5},ga=d=>H*Math.exp(-Math.pow(2*d/Bw,2));
 for(let j=0;j<SG_MA;j++){const q=1-j/SG_MA,d=-Bw-(5.2-Bw)*q*q*(.45+.55*q);put(d,ga(d),0,0)}
 for(let j=0;j<SG_MB;j++){const d=-.6*H-(Bw-.6*H)*(1-j/SG_MB);put(d,ga(d),0,j/SG_MB)}
 const f=Math.max(0,Math.min(1,k))*(SGC.NK-1),k0=Math.min(SGC.NK-2,Math.floor(f)),t=f-k0,cur=(T,n,j,p,a)=>{const o0=(k0*n+j)*2,o1=o0+n*2,d=(T[o0]+(T[o1]-T[o0])*t)*H,y=(T[o0+1]+(T[o1+1]-T[o0+1])*t)*H;put(d>0?d*eb:d,Math.max(y,0),p,a)};
 for(let j=0;j<SG_NA;j++)cur(SGC.A,SG_NA+1,j,1,j/SG_NA);
 let mx=-1;SGFIw.P0=SGW.IT;for(let j=0;j<SG_NB;j++){cur(SGC.B,SG_NB,j,2,j/(SG_NB-1));if(out[i-4]>mx){mx=out[i-4];SGFIw.P0=SGW.IT+j}}
 for(let j=1;j<=SG_MF;j++){const q=j/SG_MF;put(Fw+(2.9-Fw)*q*(.35+.65*q),0,4,q)}
 SGFIw.Bw=Bw;SGFIw.Fw=Fw;return SGFIw}
const SGFIw={Bw:0,Fw:0,P0:0};
// altura de una ola sin romper en un punto (las que vienen por detrás y para flotar)
function sgAltura(H,d,b=0){if(d<0){const q=2*d/sgBw(H);return q<-3?0:H*Math.exp(-q*q)}const Fw=sgFw(H,b);if(d>=Fw)return 0;const q=d/Fw;return H*(1-3*q*q+2*q*q*q)}
// el resto del mar: olas de la serie que vienen, espumas viejas que van a la orilla y el picado
function sgAmb(L,w){let y=.004+.0022*(Math.sin(L*5.1+w*7.3-SG.tt*1.7)+Math.sin(L*-3.7+w*11.9-SG.tt*2.2)*.8);
 for(const o of SG.TR){const h=o.Hr*(1+.10*Math.sin(L*.9+o.ph));if(h>.002)y+=sgAltura(h,w-o.wc)}
 for(const o of SG.OLD){const d=w-o.wc;if(d>-.6&&d<.4)y+=sgAltura(o.Hr,d,1)*(.8+.4*SGN(L*14+o.ph*9,w*22-SG.tt*3))}return y}
function sgOlaUpd(){const W=SG.W,sp=SG.sp;if(!W||!SGW.m)return;const NR=SGW.NR,NC=SGW.NC,pos=SGW.pos,nor=SGW.nor,X=SGW.ax,Y=SGW.ay,sec=SGW.sec,n=sp.n,t=sp.t,o=sp.o,WY=sgWY(),tt=SG.tt,IT=SGW.IT,P1=SGW.P1,fl=SG.flow;
 SGW.u.uT.value=tt%600;SGW.u.uTv.value.set(t[0],0,t[1]);
 for(let r=0;r<NR;r++){const q=2*r/(NR-1)-1,L=SGW.Lc+1.25*q+5.1*q*q*q,sg=L*W.dir-W.c,F=sgFila(W,sg),Hl=F.H*(1+.05*Math.sin(L*2.3+W.ph)*(1-W.pk*.6)),b=F.b,k=F.k;sgSeccion(Math.max(Hl,.0008),k,b,sec);
  const er=sgSm(0,.10,Math.min(r,NR-1-r)/(NR-1)),sB=W.wc+sec[P1*5];
  // s: coordenada que sigue la superficie (= w en el llano); la textura y la espuma van pegadas a ella
  let arc=0,sx=sec[P1*5],sy=sec[P1*5+1];
  for(let c=P1;c>=IT;c--){const O=c*5;arc+=Math.hypot(sec[O]-sx,sec[O+1]-sy);sx=sec[O];sy=sec[O+1];X[(r*NC+c)*4]=sB-arc+fl}
  arc=0;const CO=SG_MA+SG_MB;sx=sec[CO*5];sy=sec[CO*5+1];const s0=W.wc+sx;for(let c=CO;c<IT;c++){const O=c*5;arc+=Math.hypot(sec[O]-sx,sec[O+1]-sy);sx=sec[O];sy=sec[O+1];X[(r*NC+c)*4]=s0+arc+fl}
  for(let c=0;c<NC;c++){const O=c*5,i=r*NC+c,pa=sec[O+2],aa=sec[O+3];let d=sec[O],y0=sec[O+1];
   if(b>0&&pa>0||b>0&&d>-.35*SGFIw.Bw){const m=b*Math.min(1,y0/(W.H*.12)),nz=SGN(L*8+tt*.8,(y0+d)*13-tt*2.2)*.72+SGN(L*21,(y0-d)*30-tt*4)*.28;y0+=m*W.H*(.55*nz-.18);d+=m*W.H*.40*(nz-.4)*(pa===0?0:1)}   // espuma con volumen
   if(k>.05&&(pa===1||pa===2)){const m=(pa===1?Math.min(1,aa*3):1-sgSm(.30,.55,aa))*k*W.H*.05;const u_=pa===1?aa:1+aa*2.2;d+=m*(SGN(L*5.3+3,u_*2+tt*.25)-.5);y0+=m*(SGN(L*4.1+9,u_*2.3-tt*.2)-.5)*Math.min(1,y0/(.2*W.H))}   // el agua nunca es un tubo perfecto
   const w=W.wc+d,x=o[0]+t[0]*L+n[0]*w,z=o[1]+t[1]*L+n[1]*w;let lm=1;if(w>-2.4||L>3.6||L<-6)lm=1-sgSm(.80,.95,sp.cs(x,z));
   const ec=c===0||c===NC-1?0:c<4?c/4:c>NC-5?(NC-1-c)/4:1,ed=er*ec;
   pos[i*3]=x;pos[i*3+1]=WY+.0015+(y0+sgAmb(L,w))*lm*(.3+.7*ed)*(ed>0?1:0);pos[i*3+2]=z;
   const hh=W.H>.001?Math.min(1,y0/W.H):0;let gl=0,fm=0,occ=0,fw=1;
   if(pa===4)X[i*4]=W.wc+sec[O]+fl;
   if(pa===0){gl=.10*hh*hh*hh;X[i*4]=w+fl;fm=b*(.35+.65*hh)}
   else if(pa===1){gl=.10*(1-aa)+k*.55*aa*aa;fm=k*sgSm(.45,1,aa)*.95;fw=1-.8*aa}
   else if(pa===2){const kk=sgSm(.30,.9,k);gl=k*(.80*(1-sgSm(0,.60,aa))+.14*hh)+.09*hh*hh;occ=kk*(1-sgSm(.55,1,aa))*.95;fm=k*sgSm(.17,.02,aa)*.92;fw=1-kk*.8*(1-sgSm(.12,.5,aa));if(sg<0)fm=Math.max(fm,k*sgSm(-.6,-2.0,sg/W.H)*(.35+.65*aa))}
   if(b>0&&pa>0)fm=Math.max(fm,b*(pa===4?Math.max(0,1-aa*3.5)*.85:.90));gl*=1-b;occ*=1-b;
   let al=ed*lm*W.alfa;if(k>.3&&b<.6){const q=pa===1?(aa-.84)/.16:pa===2?(.075-aa)/.075:0;if(q>.001&&al>.98)al=1+q}   // borde del labio: jirones
   X[i*4+1]=L;X[i*4+2]=gl;X[i*4+3]=fm;Y[i*4]=al;Y[i*4+1]=occ;Y[i*4+2]=Math.max(0,hh);Y[i*4+3]=fw*(Math.abs(L-SG.S.L)<4.4?1:Math.max(0,1-(Math.abs(L-SG.S.L)-4.4)/.6))}}
 // normales por diferencias de la malla
 for(let r=0;r<NR;r++){const ra=(r>0?r-1:r)*NC,rb=(r<NR-1?r+1:r)*NC;for(let c=0;c<NC;c++){const a=(ra+c)*3,b=(rb+c)*3,i=r*NC+c;let e=(r*NC+(c>0?c-1:c))*3,f=(r*NC+(c<NC-1?c+1:c))*3;
  const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[f]-pos[e],vy=pos[f+1]-pos[e+1],vz=pos[f+2]-pos[e+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z);
  if(l>1e-12){nor[i*3]=x/l;nor[i*3+1]=y/l;nor[i*3+2]=z/l}else{const p=c>0?(i-1)*3:0;nor[i*3]=nor[p];nor[i*3+1]=nor[p+1]||1;nor[i*3+2]=nor[p+2]}}}
 const at=SGW.m.geometry.attributes;at.position.needsUpdate=at.normal.needsUpdate=at.aX.needsUpdate=at.aY.needsUpdate=true;SGW.m.visible=true}
// ---- salpicaduras: gotas, espuma y bruma (tres nubes de partículas con gravedad y rozamiento con el aire)
const SGP=[{N:SG_LT?300:1100,sz:.0056,op:.75,g:.55,fr:.5,v0:.5,v1:.7},{N:SG_LT?260:1000,sz:.017,op:.5,g:.42,fr:1.4,v0:.45,v1:.6},{N:SG_LT?80:300,sz:.085,op:.05,g:.07,fr:2.0,v0:.7,v1:.9}];
function sgPartInit(){if(SGP[0].pts)return;SGP.forEach((P_,k)=>{const N=P_.N;P_.i=0;P_.pos=new Float32Array(N*3);P_.vel=new Float32Array(N*3);P_.life=new Float32Array(N);for(let i=0;i<N;i++)P_.pos[i*3+1]=-99;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P_.pos,3));const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
 const bola=(a,b,r,o)=>{const gr=x.createRadialGradient(a,b,0,a,b,r);gr.addColorStop(0,`rgba(255,255,255,${o})`);gr.addColorStop(.5,`rgba(255,255,255,${o*.55})`);gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)};
 if(k===0)for(let i=0;i<16;i++)bola(5+Math.random()*54,5+Math.random()*54,1.3+Math.pow(Math.random(),3)*6,1);else if(k===1)for(let i=0;i<26;i++){const a=Math.random()*6.28,r=Math.pow(Math.random(),.7)*24;bola(32+Math.cos(a)*r,32+Math.sin(a)*r,2+Math.random()*6,.85)}else bola(32,32,32,.8);
 const mt=new THREE.PointsMaterial({size:P_.sz,map:new THREE.CanvasTexture(c),transparent:true,opacity:P_.op,depthWrite:false,color:0xf2fbff});
 P_.pts=typeof gpuPoints==='function'?gpuPoints(g,mt):new THREE.Points(g,mt);P_.pts.frustumCulled=false;P_.pts.renderOrder=3+k;scene.add(P_.pts)})}
function sgSpray(x,y,z,vx,vy,vz,n,sp,k=0){const P_=SGP[k];for(let q=0;q<n;q++){const i=P_.i=(P_.i+1)%P_.N,e=.4+Math.random()*.9;P_.pos[i*3]=x+(Math.random()-.5)*sp*.05;P_.pos[i*3+1]=y;P_.pos[i*3+2]=z+(Math.random()-.5)*sp*.05;
 P_.vel[i*3]=vx*e+(Math.random()-.5)*sp;P_.vel[i*3+1]=vy*e+(Math.random()-.25)*sp;P_.vel[i*3+2]=vz*e+(Math.random()-.5)*sp;P_.life[i]=P_.v0+Math.random()*P_.v1}}
function sgPartTick(dt){if(!SGP[0].pts)return;const WY=sgWY();for(const P_ of SGP){const p=P_.pos,v=P_.vel,f=Math.exp(-P_.fr*dt);for(let i=0;i<P_.N;i++){if(P_.life[i]<=0)continue;P_.life[i]-=dt;v[i*3]*=f;v[i*3+2]*=f;v[i*3+1]=v[i*3+1]*f-P_.g*dt;
 p[i*3]+=v[i*3]*dt;p[i*3+1]+=v[i*3+1]*dt;p[i*3+2]+=v[i*3+2]*dt;if(P_.life[i]<=0||p[i*3+1]<WY-.01){P_.life[i]=0;p[i*3+1]=-99}}P_.pts.geometry.attributes.position.needsUpdate=true}}
function sgPartFin(){for(const P_ of SGP)if(P_.pts){P_.life.fill(0);for(let i=0;i<P_.N;i++)P_.pos[i*3+1]=-99;P_.pts.geometry.attributes.position.needsUpdate=true}}
// ---- las Cíes al fondo (siluetas sacadas del mapa, sin niebla) en días claros
function sgCies(){if(SG.cies||!MAPA)return;const x0=-90,x1=-58,z0=0,z1=92,st=.5,nx=Math.round((x1-x0)/st)+1,nz=Math.round((z1-z0)/st)+1,N=nx*nz;
 const L=new Float32Array(N);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const t=cell(x0+i*st,z0+j*st).t;L[j*nx+i]=(t>=1&&t<=5)?1:0}
 let A=L.slice();for(let it=0;it<5;it++){const B=new Float32Array(N);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let s=0,c=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=nz)continue;s+=A[jj*nx+ii];c++}B[j*nx+i]=s/c}A=B}
 const pos=new Float32Array(N*3),col=new Float32Array(N*3);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i,h=L[k]?.05+Math.pow(A[k],1.6)*3.2*(.8+.4*Math.sin(i*.7)*Math.sin(j*.45)):-.35;
  pos[k*3]=x0+i*st;pos[k*3+1]=h;pos[k*3+2]=z0+j*st;const q=Math.max(0,Math.min(1,h/3));col[k*3]=sgL(.52,.62,q);col[k*3+1]=sgL(.6,.68,q);col[k*3+2]=sgL(.6,.66,q)}
 const idx=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;if(!(L[a]||L[a+1]||L[a+nx]||L[a+nx+1]))continue;idx.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
 SG.cies=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));SG.cies.visible=false;SG.cies.renderOrder=-2;scene.add(SG.cies)}
// ---- el surfista o la surfera (surfistas.js) y su tabla
function sgSurfista(){const g=new THREE.Group(),m=new THREE.Group(),T=scTabla(),tabla=new THREE.Group(),p=new THREE.Group();m.scale.setScalar(SC.K);tabla.add(T.g);m.add(tabla,p);g.add(m);g.visible=false;scene.add(g);return{g,tabla,p,T,C:{},c:null}}
function sgVestir(){const S=SG.sf;if(!SC.H||!S)return;const T=SG_TABLAS[SGD.tabla]||SG_TABLAS[0],q=SGD.quien==='ella'?'ella':'el',ropa=(SGD.ropa||{})[q]||'neopreno';if(!S.C[q]){S.C[q]=scCuerpo(q);S.p.add(S.C[q].g)}
 for(const k in S.C)S.C[k].g.visible=k===q;S.c=S.C[q];S.c.F=null;scPinta(S.T,T.c,T.f);S.T.mq.color.set(T.f===0xffffff?0x20303a:T.f);const n=ropa==='neopreno';scVestir(S.c,ropa,n?T.traje:T.acento,n?T.acento:0xf6f4ee)}
// ---- sonidos (sintetizados con el ruido del juego)
function sgSnd(tipo){try{if(typeof AC==='undefined'||!AC||!master||!NB||!soundOn)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;
 const P_={salpica:[1500,.6,.32,.9,.006],giro:[2800,1.1,.16,.5,.03],caida:[700,.5,.55,1.4,.01],ola:[450,.6,.22,1.8,.35],remo:[1900,1.4,.07,.22,.01]}[tipo];if(!P_)return;
 f.type='bandpass';f.frequency.value=P_[0];f.Q.value=P_[1];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(P_[2],t+P_[4]);g.gain.exponentialRampToValueAtTime(.0005,t+P_[3]);
 s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*1.5);s.stop(t+P_[3]+.1)}catch(e){}}
function sgDing(n=3){try{if(typeof AC==='undefined'||!AC||!master||!soundOn)return;const t=AC.currentTime;for(let i=0;i<n;i++){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=660*Math.pow(1.26,i);
 g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.12,t+i*.09+.01);g.gain.exponentialRampToValueAtTime(.0005,t+i*.09+.3);o.connect(g);g.connect(master);o.start(t+i*.09);o.stop(t+i*.09+.35)}}catch(e){}}
// el rugido de la ola (en el tubo, grave y con eco) y el viento de la velocidad
function sgRugido(v,fr=520,vi=0){try{if(typeof AC==='undefined'||!AC||!master||!NB)return;if(!SG.rg){const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=SG.rf=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.Q.value=1.1;SG.rg=AC.createGain();SG.rg.gain.value=0;
  const de=AC.createDelay(.5),re=SG.re=AC.createGain();de.delayTime.value=.085;re.gain.value=0;s.connect(f);f.connect(SG.rg);SG.rg.connect(master);SG.rg.connect(de);de.connect(re);re.connect(master);re.connect(de);s.start();
  const s2=AC.createBufferSource();s2.buffer=NB;s2.loop=true;const f2=SG.vf=AC.createBiquadFilter();f2.type='bandpass';f2.frequency.value=1200;f2.Q.value=.8;SG.vg=AC.createGain();SG.vg.gain.value=0;s2.connect(f2);f2.connect(SG.vg);SG.vg.connect(master);s2.start(0,.7)}
 const t=AC.currentTime;SG.rg.gain.setTargetAtTime(soundOn?v:0,t,.2);SG.rf.frequency.setTargetAtTime(fr,t,.15);SG.re.gain.setTargetAtTime(soundOn&&fr<=300?.5:0,t,.2);SG.vg.gain.setTargetAtTime(soundOn?.11*vi*vi:0,t,.2);SG.vf.frequency.setTargetAtTime(800+1500*vi,t,.2)}catch(e){}}
// ---- ficha de la playa (al llegar) y resultados (al terminar)
const SG_FOTO='https://commons.wikimedia.org/wiki/Special:FilePath/Praia_de_Patos,_Nigr%C3%A1n.jpg?width=640',SG_FOTOW='https://commons.wikimedia.org/wiki/File:Praia_de_Patos,_Nigr%C3%A1n.jpg';
const SG_DATOS=[['📍','<b>Dónde:</b> ensenada de Carreira, en Nigrán (Pontevedra). Arenal de unos 1,7 km abierto al océano, con las Islas Cíes enfrente.'],
 ['🚗','<b>Desde Vigo:</b> unos 16 km, de 20 a 30 minutos en coche por la carretera de la costa (PO-325).'],
 ['🚌','<b>En bus:</b> línea Vigo–Baiona, parada en Patos (unos 30 minutos desde Vigo).'],
 ['🌊','<b>La ola:</b> beach break de arena y roca con varios picos. Entra con mar del norte, noroeste y oeste, mejor de media marea a pleamar y con viento del sur o del este.'],
 ['🎯','<b>Nivel:</b> para todos. Es la playa donde aprende a surfear medio Vigo: hay varias escuelas de surf.'],
 ['📅','<b>Mejor época:</b> otoño e invierno, cuando entra más mar; en verano las olas son pequeñas, ideales para aprender (y la playa se llena: llega pronto).'],
 ['🌅','<b>Consejo:</b> quédate al atardecer: el sol se pone detrás de las Cíes.']];
function sgRetosHtml(ses){return SG_RETOS.map(r=>{const ok=ses?!!SG.retoHecho[r.id]:!!SGD.retos[r.id];return `<div class="reto${ok?' ok':''}">${r.ico} ${r.n}${r.id==='seq5'&&!ok?` <small>(racha: ${SGD.racha})</small>`:''}</div>`}).join('')}
function sgSelRopa(){const Q=SGD.quien==='ella'?'ella':'el';let h='';for(const q in SC_QUIEN)for(const c in SC_QUIEN[q].ropa)h+=`<button data-q="${q}" data-c="${c}" class="${Q===q&&((SGD.ropa||{})[q]||'neopreno')===c?'on':''}"><img src="img/surf_${q}_${c}.webp" alt="" width="84" height="112">${SC_QUIEN[q].n}<small>${SC_QUIEN[q].ropa[c]}</small></button>`;return h}
function sgSel(){const bo=SG_NIV.slice(1).map((v,i)=>`<button data-o="${i+1}" class="${SGD.olas===i+1?'on':''}">${v.n}</button>`).join('');
 const bt=SG_TABLAS.map((v,i)=>`<button data-t="${i}" class="${SGD.tabla===i?'on':''}" ${v.niv>SGD.nivel?'disabled':''}><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#${v.c.toString(16).padStart(6,'0')};border:1px solid #0003"></span> ${v.niv>SGD.nivel?'🔒 ':''}${v.n}</button>`).join('');
 const bh=[['dia','☀️ De día'],['tarde','🌅 Atardecer']].map(([k,t])=>`<button data-h="${k}" class="${sgHora()===k?'on':''}">${t}</button>`).join('');
 return `<div class="opt">Quién surfea y con qué ropa</div><div class="sel sr">${sgSelRopa()}</div><div class="opt">Hora</div><div class="sel sh">${bh}</div><div class="opt">Olas</div><div class="sel so">${bo}</div><div class="opt">Tabla</div><div class="sel st">${bt}</div>`}
// hora de la sesión: siempre de día o al atardecer, nunca de noche (si no la has elegido, la que se parezca a la hora del juego)
function sgHora(){return SGD.hora||(CIELO.h>=18.3&&CIELO.h<22.5?'tarde':'dia')}
function sgFicha(modo){const fin=modo==='fin';SG.ficha=true;scCargar().catch(()=>{});
 const cab=`<div class="foto"><span class="sello">PLAYA REAL · RÍAS BAIXAS</span><small>Foto: HombreDHojalata · <a href="${SG_FOTOW}" target="_blank" rel="noopener">Wikimedia Commons</a></small></div>`;
 let cuerpo;
 if(!fin){cuerpo=`<h2>🏄 Playa de Patos</h2><p class="sub">Nigrán · a unos 20–30 min de Vigo</p><ul>${SG_DATOS.map(d=>`<li><i>${d[0]}</i><span>${d[1]}</span></li>`).join('')}</ul>
  <div class="prog">Nivel <b>${SGD.nivel}</b> · récord <b>${SGD.mejor}</b> puntos${typeof TAXI!=='undefined'?' · 🪙 '+TAXI.mon:''}${sgRetosHtml(false)}</div>${sgSel()}
  <div class="acc"><button class="no">Ahora no</button><button class="go">🏄 ¡A surfear!</button></div><p class="sub" style="margin:8px 0 0;font-size:11px">◀ ▶ girar y subir/bajar por la ola · ↑/Espacio remar y aéreo · ↓ frenar para entrar en el tubo · C giro o pato · V cámara del tubo · sin límite de tiempo: sales con ✕ o Esc</p>`}
 else{const R=SG.res;cuerpo=`<h2>🏄 ¡Sesión terminada!</h2><p class="sub">Playa de Patos · Nigrán</p><div class="res"><div class="p">${R.pts}</div><small>puntos${R.record?' · 🏆 ¡nuevo récord!':' · récord '+SGD.mejor}</small></div>
  <ul><li><i>🌊</i><span>${R.olas} ola${R.olas===1?'':'s'} surfeada${R.olas===1?'':'s'} · ${R.caidas} revolcón${R.caidas===1?'':'es'}</span></li><li><i>⏱️</i><span>Ola más larga: ${R.maxRide.toFixed(1).replace('.',',')} s</span></li><li><i>🌀</i><span>Tubo más largo: ${R.maxTubo.toFixed(1).replace('.',',')} s · ${R.cut} cutback${R.cut===1?'':'s'}</span></li></ul>
  ${R.gana?`<div class="gana">${R.gana}</div>`:''}<div class="prog">Retos de la sesión${sgRetosHtml(true)}</div>${sgSel()}
  <p class="sub" style="margin:10px 0 0">📍 Playa de Patos (Nigrán): beach break para todos los niveles, frente a las Cíes. Otoño e invierno, más mar; verano, olas para aprender.</p>
  <div class="acc"><button class="no">Salir</button><button class="go">🔁 Otra sesión</button></div>`}
 SGF.innerHTML=`<div class="c">${cab}<div class="in">${cuerpo}</div></div>`;SGF.hidden=false;
 {const im=new Image();im.alt='Playa de Patos, Nigrán';im.decoding='async';im.onload=()=>{const f=SGF.querySelector('.foto');if(f&&!f.querySelector('img'))f.prepend(im)};im.onerror=()=>{};im.src=SG_FOTO}
 SGF.querySelectorAll('.sr button').forEach(b=>b.onclick=()=>{SGD.quien=b.dataset.q;SGD.ropa=Object.assign({},SGD.ropa,{[b.dataset.q]:b.dataset.c});sgGuardar();SGF.querySelectorAll('.sr button').forEach(x=>x.classList.toggle('on',x===b))});
 SGF.querySelectorAll('.so button').forEach(b=>b.onclick=()=>{SGD.olas=+b.dataset.o;sgGuardar();SGF.querySelectorAll('.so button').forEach(x=>x.classList.toggle('on',x===b))});
 SGF.querySelectorAll('.sh button').forEach(b=>b.onclick=()=>{SGD.hora=b.dataset.h;sgGuardar();SGF.querySelectorAll('.sh button').forEach(x=>x.classList.toggle('on',x===b))});
 SGF.querySelectorAll('.st button').forEach(b=>b.onclick=()=>{SGD.tabla=+b.dataset.t;sgGuardar();SGF.querySelectorAll('.st button').forEach(x=>x.classList.toggle('on',x===b))});
 SGF.querySelector('.go').onclick=()=>{SGF.hidden=true;SG.ficha=false;sgEmpezar()};
 SGF.querySelector('.no').onclick=()=>{SGF.hidden=true;SG.ficha=false};
 setTimeout(()=>{const b=SGF.querySelector('.go');b&&b.focus({preventScroll:true})},50);
 if(!fin)try{gtvEv('minijuego/surf-ficha','Surf Patos · ficha')}catch(e){}}
// ---- GPS: ir a Patos
function surfIr(){if(REP.on||RACE.on)return;const sp=sgSpot();if(!sp){mostrar('⏳ Un momento, cargando la costa…');return}
 if(driving&&Math.hypot(sp.B[0]-P.x,sp.B[1]-P.y)<1.2){SG.cerca=true;sgFicha('intro');return}
 if(typeof TAXI!=='undefined'&&TAXI.on)taxiFin('otro');
 // la misión empieza en coche: si vas a pie, en moto de agua, nadando o en helicóptero, te subes a uno en la calle más cercana
 if(!driving)setDrive(true,'coche');
 if(MODO!=='coche'){const G=gpsGrafo(),i=G?gpsNodo(P.x,P.y):-1;if(i>=0){const A=G.ADJ[i];let a=P.a;if(A&&A.length){const j=A[0];a=Math.atan2(-(G.Y[j]-G.Y[i]),G.X[j]-G.X[i])}Object.assign(P,{x:G.X[i],y:G.Y[i],a,v:0});P.z=groundY(P.x,P.y)}
  cambiarModo('coche');camInit=false;mostrar('🚗 Te subes a un coche para ir a Patos')}
 // ruta hasta el aparcamiento de la playa (el punto de la calle más cerca de la tabla en la arena)
 gpsIniciar(['🏄 Playa de Patos (Nigrán)',sp.B[0],sp.B[1]]);
 if(GPS.on){SG.ruta=true;SG.fin=GPS.pts[GPS.pts.length-1].slice();setTimeout(()=>{if(SG.ruta)mostrar('🏄 Sigue la línea azul hasta la playa de Patos ('+fmtD(GPS.acc[GPS.acc.length-1])+')')},MODO==='coche'?0:1700)}}
function surfCancelar(){if(SG.ruta&&GPS.on&&GPS.dest&&/Patos/.test(GPS.dest[0]))gpsParar();SG.ruta=false;mostrar('🏄 Surf cancelado')}
// ---- cada fotograma conduciendo: marcador, llegada a la playa
function surfgTick(dt){if(SG.on)return;const sp=SG.sp||(MAPA&&Math.hypot(P.x+25,P.y-128)<40?sgSpot():null);if(!sp)return;
 if(!SG.mk)SG.mk=sgMarca();const d=Math.hypot(sp.B[0]-P.x,sp.B[1]-P.y),mk=SG.mk;mk.visible=d<30&&!RACE.on&&!REP.on;
 if(mk.visible){const now=performance.now()/1000;mk.position.set(sp.B[0],groundY(sp.B[0],sp.B[1]),sp.B[1]);mk.rotation.y=Math.atan2(sp.n[0],sp.n[1]);mk.userData.f.position.y=.12+Math.sin(now*3)*.02;mk.userData.f.rotation.y=now*2;mk.userData.r.material.opacity=.55+.3*Math.sin(now*4)}
 // fin de la ruta: al llegar al aparcamiento de la playa empieza la misión (aunque no pares del todo)
 if(SG.ruta&&SG.fin&&!SG.ficha&&MODO==='coche'&&Math.hypot(SG.fin[0]-P.x,SG.fin[1]-P.y)<.32){SG.ruta=false;if(GPS.on)gpsParar();P.v=0;SG.cerca=true;sgFicha('intro');return}
 if(SG.ruta&&(!GPS.on||!GPS.dest||!/Patos/.test(GPS.dest[0])))SG.ruta=false;
 if(d>1.4)SG.cerca=false;
 if(!SG.cerca&&!SG.ficha&&d<.6&&Math.abs(P.v)<.15&&!RACE.on&&!REP.on&&MODO!=='heli'){SG.cerca=true;if(SG.ruta){if(GPS.on)gpsParar();SG.ruta=false}P.v=0;sgFicha('intro')}}
// ---- empezar / terminar la sesión
function sgEmpezar(){const sp=sgSpot();if(!sp||!driving)return;if(!SC.H){mostrar('🏄 Preparando la tabla…');scCargar().then(()=>{if(!SG.on)sgEmpezar()}).catch(e=>{console.warn('surfistas',e);mostrar('No se pudo cargar el surf: prueba otra vez')});return}sgOlaInit();sgPartInit();sgCies();if(!SG.sf)SG.sf=sgSurfista();sgVestir();
 Object.assign(SG,{on:true,tt:0,gana:'',maxTubo:0,tb:0,sac:0,gotas:0,escupe:0,tx:-1,tip:null,mejor0:SGD.mejor,pts:0,mult:1,multT:0,olas:0,caidas:0,cut:0,maxRide:0,retoHecho:{},msgT:0});SG.k={l:0,r:0,a:0,b:0,f:0};SG.padX=0;SG.padF=0;SG.cam.ini=false;
 for(const k in keys)keys[k]=false;P.v=0;SG.prevPie=MODO==='pie'&&persona.visible;if(SG.prevPie)persona.visible=false;if(SG.mk)SG.mk.visible=false;
 if(!SG.prevCielo)SG.prevCielo={modo:CIELO.modo,h:CIELO.h};CIELO.modo='surf';CIELO.h=sgHora()==='tarde'?20.45:(SG.prevCielo.h>=9&&SG.prevCielo.h<=18?SG.prevCielo.h:12.5);CIELO.txt='';try{cielo(0)}catch(e){}
 document.body.classList.add('surfg');SGH.hidden=false;SG.sf.g.visible=true;SGD.sesiones++;sgGuardar();sgRetosHud();sgPrimera();SGW.Lc=SG.S.L;SGE.f.fill(0);SGT.f.fill(0);
 try{gtvEv('minijuego/surf','Surf Patos')}catch(e){}}
function sgTerminar(motivo){if(!SG.on)return;SG.on=false;SG.pts=Math.round(SG.pts);SG.padA=0;document.body.classList.remove('surfg');SGH.hidden=true;if(SGW.m)SGW.m.visible=false;if(SG.sf)SG.sf.g.visible=false;if(SG.cies)SG.cies.visible=false;
 window.__TAAFOC=null;sgPartFin();if(typeof SURF!=='undefined'&&SURF.m)SURF.m.visible=true;
 if(SG.prevCielo){CIELO.modo=SG.prevCielo.modo;CIELO.h=SG.prevCielo.h;CIELO.txt='';SG.prevCielo=null;try{cielo(0)}catch(e){}}
 if(SG.prevPie)persona.visible=true;SG.prevPie=false;camInit=false;sgRugido(0);SG.cerca=true;SG.W=null;
 if(SG.pts>SGD.mejor)SGD.mejor=SG.pts;const rec=SG.pts>SG.mejor0,gana=SG.gana;
 sgGuardar();SG.res={pts:SG.pts,record:rec&&SG.pts>0,olas:SG.olas,caidas:SG.caidas,maxRide:SG.maxRide,cut:SG.cut,maxTubo:SG.maxTubo||0,gana};
 if(motivo!=='salir')sgFicha('fin')}
window.surfgSalir=()=>{sgTerminar('salir');SGF.hidden=true;SG.ficha=false};window.surfT={W:()=>SGW,E:()=>SGE,paso:dt=>surfUpdate(dt),a:()=>sgBotonA(),b:()=>sgBotonB(),st:()=>SG,ir:()=>surfIr(),empezar:()=>sgEmpezar(),fin:()=>sgTerminar('menu'),datos:()=>SGD};
// ---- olas: vienen en serie, sin parar; se rema mar adentro, se coge una, se surfea y se vuelve a remar a por la siguiente
function sgOla(wc){const N=SG_NIV[SGD.olas]||SG_NIV[1],g=1+Math.min(.3,.03*SG.olas);return{wc,Hm:N.H*g*(.9+Math.random()*.2),H:0,Hr:0,km:N.km,vc:N.vc,va:.40,vw:0,c:0,pk:0,rk:0,pre:0,abre:1,dir:1,alfa:1,t:0,ph:Math.random()*6.28}}
const sgCrece=o=>o.Hm*(.30+.70*sgSm(-7.2,SG_WB-.35,o.wc));
function sgSiguiente(){const o=SG.W=SG.TR.shift();o.H=sgCrece(o);while(SG.TR.length<2)SG.TR.push(sgOla(Math.min(o.wc,SG.TR.length?SG.TR[SG.TR.length-1].wc:o.wc)-3.7-Math.random()*.7));
 SG.S.avisoRema=0;SG.S.golpe=0;SG.S.pasada=0;if(SG.tt>3)sgMsg('🌊 ¡Viene otra ola!','',1.1)}
function sgPrimera(){SG.TR=[];SG.OLD=[];SG.flow=0;SG.W=null;SG.S={L:-.9,w:SG_WB-.02,s:0,h:.5,hv:0,vs:0,inst:0,air:0,cut:0,rem:0,pv:0,yaw:Math.atan2(SG.sp.n[1],-SG.sp.n[0]),rideT:0,tubo:0,enTubo:false,topT:0,snapT:0,fallT:0,aireY:0,spin:0,lado:Math.PI/2,popT:0,cutN:0,pato:0,emp:0,quieto:9,yOff:0,prof:0};
 SG.fase='mar';SG.TR.push(sgOla(-5.3));sgSiguiente();sgMsg('🌊 ¡Viene una ola!','cuando la tengas detrás, ¡rema!',1.8)}
function sgMsg(t,s='',d=1.1){const m=SGH.querySelector('.msg');m.innerHTML=t+(s?`<small>${s}</small>`:'');m.classList.remove('on');void m.offsetWidth;m.classList.add('on');SG.msgT=d}
function sgTip(t){if(SG.tip===t)return;SG.tip=t;SGH.querySelector('.tip').textContent=t;SGH.querySelector('.tip').style.visibility=t?'visible':'hidden'}
function sgPuntos(n,txt){const v=Math.round(n*SG.mult);SG.pts+=v;if(txt){sgMsg(txt,'+'+v+(SG.mult>1?' · x'+SG.mult:''),1.1);SG.mult=Math.min(5,SG.mult+1);SG.multT=6}}
function sgReto(id){if(SG.retoHecho[id])return;SG.retoHecho[id]=true;const pr=!SGD.retos[id];SGD.retos[id]=true;sgGuardar();const r=SG_RETOS.find(x=>x.id===id),mon=pr?50:15;
 try{if(typeof taxiMon==='function')taxiMon(mon)}catch(e){}sgMsg('✅ ¡Reto conseguido!',r.n+' · +🪙 '+mon,2);sgDing(4);sgRetosHud()}
function sgRetosHud(){SGH.querySelector('.retos').innerHTML=SG_RETOS.map(r=>{const ok=!!SG.retoHecho[r.id];let p='';if(!ok){if(r.id==='cut3')p=` ${SG.cut}/3`;else if(r.id==='t20')p=` ${Math.min(5,SG.maxTubo||0).toFixed(1).replace('.',',')}/5 s`;else p=` ${Math.min(5,SGD.racha)}/5`}return `<div class="${ok?'ok':''}">${r.ico} ${r.n}${p}${ok?' ✓':''}</div>`}).join('')}
function sgBotonA(){if(!SG.on)return;const S=SG.S,W=SG.W;if(!S||!W)return;
 if(SG.fase==='mar'){S.quieto=0;S.pv=Math.min(.34,S.pv+.07);if(S.cerca)S.rem=Math.min(1.2,S.rem+.21);sgSnd('remo')}
 else if(SG.fase==='ola'&&!S.air&&!S.cut&&!S.enTubo&&S.h>.74&&S.vs>W.vc*.7){S.air=1;S.airD=1;S.aireH=.055+.04*Math.min(1,S.vs/(W.vc*1.6));S.spin=0;sgSnd('giro');
  const p=SG.sf.g.position;sgSpray(p.x,p.y,p.z,0,.16,0,30,.14);sgSpray(p.x,p.y,p.z,0,.1,0,10,.1,1)}}
function sgBotonB(){if(!SG.on)return;const S=SG.S,W=SG.W;if(!S)return;
 if(SG.fase==='mar'){if(S.pato<=0){S.pato=1.25;S.quieto=0;sgSnd('salpica')}return}   // hacer el pato: pasar por debajo de la espuma
 if(SG.fase!=='ola'||S.air||S.cut||S.enTubo)return;const g=S.s-W.c;
 if(g<.6*W.H){S.inst=Math.min(1,S.inst+.25);sgMsg('😬 ¡Muy cerca de la espuma!','',.8);return}S.cut=.95;S.cutD=.95;S.vs0=Math.max(S.vs,W.vc*.9);S.h0=S.h;sgSnd('giro')}
function sgCaer(txt){const S=SG.S,W=SG.W;SG.fase='caida';S.fallT=0;S.enTubo=false;S.w=W.wc+(S.d||0);SG.caidas++;SGD.racha=0;sgGuardar();SG.mult=1;SG.multT=0;sgMsg('🌊 ¡Revolcón!',txt,1.6);sgSnd('caida');sgTip('');
 const p=SG.sf.g.position;sgSpray(p.x,p.y,p.z,0,.18,0,90,.25);sgSpray(p.x,p.y,p.z,0,.12,0,40,.16,1);sgGotas(1);sgFinOla()}
function sgOlaHecha(txt){const S=SG.S,W=SG.W;SG.fase='fin';S.fallT=0;S.w=W.wc+(S.d||0);SG.olas++;SGD.racha++;SG.maxRide=Math.max(SG.maxRide,S.rideT);
 sgPuntos(300,txt||'🏄 ¡Ola completada!');if(SGD.racha>=5)sgReto('seq5');sgTip('');sgFinOla()}
// lo que se guarda en cada ola (la sesión no tiene final: solo se acaba si sales)
function sgFinOla(){if(SG.pts>SGD.mejor)SGD.mejor=Math.round(SG.pts);const nr=Object.keys(SGD.retos).length;let nv=SGD.nivel;if(nv<2&&SGD.mejor>=4000&&nr>=1)nv=2;else if(nv===2&&SGD.mejor>=12000&&nr>=2)nv=3;
 if(nv>SGD.nivel){SGD.nivel=nv;SG.gana=`⬆️ ¡Nivel ${nv}! Tabla nueva: «${SG_TABLAS[nv-1].n}»`;SGD.tabla=nv-1;sgVestir();setTimeout(()=>{if(SG.on)sgMsg('⬆️ ¡Nivel '+nv+'!','tabla nueva: '+SG_TABLAS[nv-1].n,2)},1700)}
 sgGuardar();sgRetosHud()}
function sgGotas(v){SG.gotas=Math.max(SG.gotas||0,v)}
// volver a estar tumbado en la tabla, donde quedaste
function sgAlAgua(){const S=SG.S,W=SG.W;SG.fase='mar';S.pv=.05;S.rem=0;S.pato=0;S.emp=0;S.air=0;S.cut=0;S.aireY=0;S.spin=0;S.enTubo=false;S.tubo=0;S.quieto=0;S.golpe=1;S.pasada=1;W.rk=Math.max(W.rk,.5);W.va=.40;SG.vis=0}
// en pie: la ola empieza a romper junto a ti
function sgPillar(){const S=SG.S,W=SG.W,N=SG_NIV[SGD.olas]||SG_NIV[1];let dir=S.L>-.2?-1:S.L<-1.6?1:(Math.random()<.5?1:-1);
 SG.fase='pie';S.popT=0;W.dir=dir;S.s=S.L*dir;W.c=S.s-3.3*W.H;W.vw=(-1.45-W.wc)/N.T;S.h=.86;S.hv=-.5;S.vs=W.vc*1.15;S.inst=0;S.rideT=0;S.rem=0;S.lado=null;S.tubo=0;S.cut=0;S.air=0;W.secT=5+Math.random()*3;W.sec=0;sgSnd('ola');
 sgMsg('⬆️ ¡De pie!',dir*sgLadoCam()>0?'derecha ▶':'◀ izquierda',.9);sgTip('◀ ▶ sube y baja · frena (↓) para meterte en el tubo · C giro · ↑ aéreo en la cresta')}
const sgLadoCam=()=>1;
// ---- cada fotograma del minijuego (sustituye a updateCar)
function surfUpdate(dt){dt=window.__SGPAUSA?0:Math.min(dt,.05);const sp=SG.sp,S=SG.S,N=SG_NIV[SGD.olas]||SG_NIV[1],n=sp.n,tv=sp.t,o=sp.o,WY=sgWY();let W=SG.W;SG.tt+=dt;
 if(typeof SURF!=='undefined'&&SURF.m)SURF.m.visible=false;   // el mar de alrededor lo pone la malla de la ola
 if(SG.msgT>0){SG.msgT-=dt;if(SG.msgT<=0)SGH.querySelector('.msg').classList.remove('on')}
 if(SG.multT>0){SG.multT-=dt;if(SG.multT<=0)SG.mult=1}
 const st=Math.max(-1,Math.min(1,(SG.k.r?1:0)-(SG.k.l?1:0)+SG.padX)),rema=!!(SG.k.a||SG.padA),freno=!!(SG.k.f||SG.padF);
 const mundo=(L,w)=>[o[0]+tv[0]*L+n[0]*w,o[1]+tv[1]*L+n[1]*w];
 let px,py,pz,pose='sentado',yaw=S.yaw,pitch=0,face=null,vis=0;const riding=SG.fase==='pie'||SG.fase==='ola';
 // --- las olas de la serie
 W.t+=dt;if(!riding){W.wc+=W.va*dt;W.vw=0}else W.wc+=W.vw*dt;
 let ult=W.wc;for(const q of SG.TR){const hueco=ult-q.wc;q.wc+=q.va*dt*sgSm(3.3,3.8,hueco);q.Hr=q.H=sgCrece(q);ult=q.wc}
 for(const q of SG.OLD){q.wc+=.34*dt;q.Hr=Math.max(0,q.Hr-.045*dt)}SG.OLD=SG.OLD.filter(q=>q.Hr>.004&&q.wc<.4);
 if(!W.pk&&!W.rk)W.H=sgCrece(W);W.pre=sgSm(SG_WB-.9,SG_WB+.1,W.wc);
 if(!riding){if(SG.fase==='mar'&&W.wc>SG_WB+.34||W.rk>0)W.rk=Math.min(1,W.rk+dt*1.1);if(W.pk>0)W.pk=Math.max(0,W.pk-dt*.6);if(W.rk>=1&&W.pk>0)W.pk=0;if(W.rk>0)W.H=Math.max(W.Hm*.45,W.H-dt*W.Hm*.12)}
 else SG.flow+=(W.va-W.vw)*dt*Math.min(1,W.pk);
 // --- en el agua: remar, colocarse, hacer el pato, coger la ola
 if(SG.fase==='mar'){
  const dd=S.w-W.wc,Fw=sgFw(W.H);S.quieto+=dt;if(rema||st)S.quieto=0;S.pato=Math.max(0,S.pato-dt);
  const ang=Math.atan2(-n[1],n[0]),fuera=Math.atan2(n[1],-n[0]),zona=Math.abs(S.w-SG_WB)<.62;
  S.cerca=!S.pasada&&W.rk<.25&&dd>-.02&&dd<1.15&&zona;
  const gira=(q,v)=>{let dy=q-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));S.yaw+=dy*Math.min(1,dt*v)};
  if(S.cerca)gira(ang,dd<.8?5:3);else if(st)S.yaw-=st*1.9*dt;else if(rema)gira(fuera,1.6);else if(S.quieto>1.5)gira(fuera,1.2);
  S.yaw=Math.atan2(Math.sin(S.yaw),Math.cos(S.yaw));
  const vq=S.pato>0?.05:rema?(S.cerca?.16:.27):0;S.pv+=(vq-S.pv)*Math.min(1,dt*(vq>S.pv?3:1.1));
  const vx=Math.cos(S.yaw)*S.pv,vz=-Math.sin(S.yaw)*S.pv;S.L+=(vx*tv[0]+vz*tv[1])*dt;S.w+=(vx*n[0]+vz*n[1])*dt;
  if(S.emp>0){S.emp-=dt;S.w+=.42*dt*Math.min(1,S.emp*2)}S.L=Math.max(-4.9,Math.min(3.1,S.L));S.w=Math.max(-3.3,Math.min(-1.05,S.w));
  S.rem=Math.max(0,S.rem-dt*.28+(rema&&S.cerca?dt*.95:0));
  if(S.cerca&&!S.avisoRema){S.avisoRema=1;sgMsg('🏊 ¡REMA!','',1)}
  const m=Math.round(Math.abs(S.w-SG_WB)/.0139);
  sgTip(S.cerca?(S.rem>.05?'¡Más! ¡Rema, rema!':'🏊 ¡REMA! Mantén ↑ o pulsa Espacio varias veces'):S.w>SG_WB+.5?`🏊 Rema mar adentro (↑) hasta el pico · ${m} m · C para pasar bajo la espuma`:S.w<SG_WB-.55?`Estás muy fuera: vuelve hacia la playa · ${m} m`:'✅ Estás en el pico · espera la ola y rema cuando llegue');
  if(S.cerca&&S.rem>=1&&dd<.80*Fw&&dd>-.02)sgPillar();
  else{if(!S.pasada&&dd<-.04){S.pasada=1;if(S.avisoRema&&W.rk<.4)sgMsg('😅 Se escapó…','ya viene otra detrás',1.3)}
   if(!S.golpe&&W.rk>.35&&dd<.16&&dd>-.2){S.golpe=1;const p=mundo(S.L,S.w);
    if(S.pato>0){sgPuntos(60,'🦆 ¡Buen pato!');sgSpray(p[0],WY+.03,p[1],0,.1,0,30,.12)}else{S.emp=.9;sgMsg('🌊 ¡Te arrastra la espuma!','C para pasar por debajo',1.2);sgSnd('salpica');sgGotas(.8);sgSpray(p[0],WY+.05,p[1],n[0]*.1,.1,n[1]*.1,40,.16);sgSpray(p[0],WY+.05,p[1],n[0]*.1,.06,n[1]*.1,16,.1,1)}}
   if(W.wc>S.w+.75&&(W.rk>=1||W.wc>-1)||W.wc>-.5){W.Hr=W.H*(1-.42);SG.OLD.push(W);sgSiguiente();W=SG.W}}
  if(SG.fase==='mar'){const f=w=>sgAltura(W.H*(1-.42*W.rk),w-W.wc,W.rk)+sgAmb(S.L,w),h=f(S.w),e=.025,cn=Math.cos(S.yaw)*n[0]-Math.sin(S.yaw)*n[1];
   [px,pz]=mundo(S.L,S.w);py=WY+.002+h;pitch=Math.atan((f(S.w+e*cn)-f(S.w-e*cn))/(2*e));
   if(S.pato>0){const q=Math.sin((1-S.pato/1.25)*Math.PI);py-=.035*q;pitch-=Math.sin((1-S.pato/1.25)*Math.PI*2)*.5}
   S.yOff*=Math.exp(-dt*3);py+=S.yOff;yaw=S.yaw;pose=S.pv>.03||rema||S.cerca||S.pato>0?'rema':S.quieto>1.2?'sentado':'rema';
   sgEstela(S.L-(Math.cos(S.yaw)*tv[0]-Math.sin(S.yaw)*tv[1])*.030,S.w-(Math.cos(S.yaw)*n[0]-Math.sin(S.yaw)*n[1])*.030,.0065,Math.min(.55,S.pv*1.9),0,dt);
   if(S.pv>.08){if(Math.random()<dt*14)sgSpray(px+(Math.random()-.5)*.03,py+.003,pz+(Math.random()-.5)*.03,0,.05,0,2,.035)}
   sgRugido(.10+.16*sgSm(1.6,0,Math.abs(dd)),480,0)}}
 if(SG.fase==='fin'||SG.fase==='caida'){S.fallT+=dt;const cae=SG.fase==='caida';if(cae)S.w+=.12*dt*Math.max(0,1-S.fallT);S.vs*=Math.exp(-dt*1.6);S.L+=S.vs*W.dir*dt;
  const f=w=>sgAltura(W.H*(1-.42*W.rk),w-W.wc,W.rk)+sgAmb(S.L,w),h=f(S.w);if(S.fallT<=dt*1.5)S.yOff=SG.sf.g.position.y-(WY+.002+h);S.yOff*=Math.exp(-dt*(cae?4:3));[px,pz]=mundo(S.L,S.w);py=WY+.002+h+S.yOff;
  if(cae){const q=S.fallT/2;py-=.03*Math.sin(Math.min(1,q)*Math.PI);pose='cae';yaw=S.yaw;vis=sgSm(.25,.5,S.fallT)*(1-sgSm(1.35,1.75,S.fallT));if(Math.random()<dt*40)sgSpray(px,py+.02,pz,0,.08,0,4,.14,1)}
  else{pose='pie';S.lado=S.lado||Math.PI/2;const q=Math.atan2(n[1],-n[0]);let dy=q-S.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));S.yaw+=dy*Math.min(1,dt*1.8);yaw=S.yaw}
  sgRugido(cae?.5*(1-.5*vis):.24,cae?sgL(700,170,vis):500,0);
  if(S.fallT>(cae?1.9:1.5))sgAlAgua()}
 // --- en la ola
 if(SG.fase==='pie'||SG.fase==='ola'){const td=[tv[0]*W.dir,tv[1]*W.dir];
  // la rompiente no avanza siempre igual: a veces una sección se echa encima y luego afloja (y el tubo se abre)
  if(SG.fase==='ola'){W.secT-=dt;if(W.secT<=0){W.secT=6.5+Math.random()*4;W.sec=1.4;sgMsg('⚠️ ¡Sección rápida!','baja para coger velocidad',1.1)}}if(W.sec>-1.4)W.sec-=dt;
  {const L=S.s*W.dir;if(S.rideT>=N.T-1.5||L*W.dir>(W.dir>0?2.3:4.0))W.cierra=1;}if(W.cierra)W.vA=Math.min(.75,(W.vA||0)+dt*1.2);W.abre=W.cierra?Math.max(0,W.abre-dt*W.vA):.94+.06*Math.sin(W.t*1.1+W.ph);   // al final de la ola el tubo se abre y te deja salir
  W.c+=W.vc*(W.sec>0?1.55:W.sec>-1.4&&S.rideT>3?.86:1)*(1+.10*Math.sin(W.t*.7))*dt;W.pk=Math.min(1,W.pk+dt*1.35);
  if(SG.fase==='pie'){S.popT+=dt;S.h=Math.max(.30,S.h-dt*.75);S.vs=W.vc*(1.2+.5*S.popT);S.s+=S.vs*dt;S.hv=-.55;if(S.popT>.7)SG.fase='ola'}
  else{S.rideT+=dt;
   const cf=[SG.cam.l.x-SG.cam.p.x,SG.cam.l.z-SG.cam.p.z],ri=[-cf[1],cf[0]],ups=(ri[0]*-n[0]+ri[1]*-n[1])>=0?1:-1;let g=S.s-W.c;
   if(S.cut>0){S.cut-=dt;const q=1-S.cut/S.cutD;S.vs=S.vs0*(1-1.75*Math.sin(q*Math.PI));S.h=Math.min(1,S.h0+.22*Math.sin(q*Math.PI));S.hv=Math.cos(q*Math.PI)*.4;
    if(S.cut<=0){S.cut=0;SG.cut++;S.cutN++;sgPuntos(250,'🌀 ¡CUTBACK!');if(SG.cut>=3)sgReto('cut3');sgRetosHud()}}
   else if(S.air>0){S.air-=dt;const q=1-S.air/S.airD;S.aireY=4*S.aireH*q*(1-q);S.spin=q*q*(3-2*q)*Math.PI*2;S.h=Math.max(S.h,.95);S.inst=Math.min(1.1,S.inst+N.chop*.3*dt+Math.abs(st)*.2*dt);
    if(S.air<=0){S.air=0;S.aireY=0;S.spin=0;S.h=.72;const p=SG.sf.g.position;sgSpray(p.x,p.y,p.z,0,.1,0,50,.2);sgSpray(p.x,p.y,p.z,0,.06,0,20,.12,1);sgSnd('salpica');sgGotas(.5);SG.sac=.5;
     if(S.inst>.75){sgCaer('aterrizaje fallido')}else{S.inst+=.15;sgPuntos(500,'🚀 ¡AÉREO 360!')}}}
   else{const hv=st*ups*1.2;S.hv+=(hv-S.hv)*Math.min(1,dt*6);S.h=Math.max(.02,Math.min(1.08,S.h+S.hv*dt));
    let vt=W.vc*(.68+.98*(1-S.h));if(S.enTubo&&!st)S.h+=(.40-S.h)*Math.min(1,dt*1.2);if(S.enTubo)vt=sgL(vt,W.vc*(W.sec>0?1.38:1),st?.45:.85);if(freno)vt=Math.min(vt,W.vc*.42);   // en el tubo te colocas solo; frenando dejas que el labio te tape
    S.vs+=(vt-S.vs)*Math.min(1,dt*(freno?2.6:1.5))+Math.max(0,-S.hv)*.20*dt}
   if(SG.fase==='ola'){
   g=S.s-W.c;const Hh=W.H;if(g>5.2*Hh)S.vs-=(g-5.2*Hh)*.5*dt;S.s+=S.vs*dt;g=S.s-W.c;const x=g/Hh;
   // equilibrio
   let pr=N.chop*.20*(.4+Math.abs(Math.sin(SG.tt*2.3+Math.sin(SG.tt*.7)*3)));
   if(S.h>.95&&!S.air)pr+=(S.h-.95)*6;if(S.h<.05)pr+=.4;if(x<-.45)pr+=.35;if(S.cut>0)pr+=.1;
   const kS=sgFila(W,g).k;if(kS>.6&&S.h>.78&&!S.air){pr+=2.2*(kS-.5);if(!S.avLab){S.avLab=1;sgMsg('⚠️ ¡Cuidado con el labio!','baja o te come',.9)}}else S.avLab=0;
   S.inst=Math.max(0,S.inst+pr*dt-(pr<.25?.34*dt:0));
   if(S.h>.92&&!S.air)S.topT=.6;else S.topT=Math.max(0,S.topT-dt);S.snapT=Math.max(0,S.snapT-dt);
   if(S.topT>0&&S.hv<-.8&&S.snapT<=0&&!S.cut&&!S.air){S.snapT=1.4;S.topT=0;sgPuntos(150,'💥 ¡SNAP!');sgSnd('giro');S.snapF=.35}
   // tubo: cuanto más dentro, más puntos
   S.enTubo=kS>(S.enTubo?.50:.62)&&S.h<.80&&!S.air&&!S.cut;S.prof=S.enTubo?sgSm(1.9,-.5,x):0;
   if(S.enTubo){if(S.tubo===0){sgMsg('🌀 ¡TUBO!','',.9);sgSnd('ola')}S.tubo+=dt;SG.maxTubo=Math.max(SG.maxTubo||0,S.tubo);SG.pts+=(50+110*S.prof)*dt*SG.mult;if(S.tubo>=5&&!SG.retoHecho.t20)sgReto('t20')}
   else if(S.tubo>0){if(S.tubo>.7&&x>-.5){sgPuntos(200+Math.round(S.tubo*180),'🌀 ¡Salida del tubo! '+S.tubo.toFixed(1).replace('.',',')+' s');SG.escupe=.7;sgGotas(.7);SG.sac=.4;sgSnd('salpica')}S.tubo=0}
   SG.pts+=10*dt*SG.mult;const L=S.s*W.dir;
   if(x<-1.05)sgCaer(S.tubo>0?'el tubo se cerró':'te pilló la espuma');
   else if(S.inst>=1)sgCaer(kS>.6&&S.h>.76?'te comió el labio':S.h>.95?'te pasaste de la cresta':S.h<.07?'clavaste la punta':'perdiste el equilibrio');
   else if(g>13*Hh)sgOlaHecha('🏄 La ola se quedó sin fuerza');
   else if(!S.enTubo&&!S.air&&(S.rideT>=N.T||L*W.dir>(W.dir>0?2.9:4.7))||L*W.dir>(W.dir>0?3.3:5.1)||S.rideT>N.T+3)sgOlaHecha('🏄 ¡Ola completada!');
   if(Math.floor(S.rideT*4)!==Math.floor((S.rideT-dt)*4))sgRetosHud()}}
  // posición en la pared
  const H=W.H,F=sgFila(W,S.s-W.c),Fk=F.k,Hl=F.H,sec=sgSeccion(Math.max(Hl,.001),Fk,F.b,SGW.sec),s5=SGW.sec,P0=sec.P0,P1=SGW.P1,Ht=s5[P0*5+1],hy=Math.min(1,S.h)*Ht;let j=P0;while(j<P1-1&&s5[(j+1)*5+1]>hy)j++;
  const y1=s5[j*5+1],y2=s5[(j+1)*5+1],x1=s5[j*5],x2=s5[(j+1)*5],qq=y1-y2>1e-6?Math.max(0,Math.min(1,(y1-hy)/(y1-y2))):0;S.d=sgL(x1,x2,qq);
  let y=hy;if(S.h>1)y+=(S.h-1)*Hl*.6;let sl=(y2-y1)/Math.max(x2-x1,(y1-y2)/2.6,1e-5);S.sl=(S.sl??sl)+(sl-(S.sl??sl))*(1-Math.exp(-dt*6));sl=S.sl;
  S.L=S.s*W.dir;S.w=W.wc+S.d;const no=.003;[px,pz]=mundo(S.L,W.wc+S.d+no*Math.min(1,-sl)),py=WY+.0015+y+sgAmb(S.L,S.w)+.0022+(S.aireY||0);
  const fx=S.vs*td[0]-S.hv*sec.Fw*n[0]*.55,fz=S.vs*td[1]-S.hv*sec.Fw*n[1]*.55;yaw=Math.atan2(-fz,fx);
  if(SG.fase==='pie'){const a0=Math.atan2(-n[1],n[0]);let dy=yaw-a0;dy=Math.atan2(Math.sin(dy),Math.cos(dy));yaw=a0+dy*sgSm(.05,.7,S.popT)}
  const hn=Math.cos(yaw)*n[0]-Math.sin(yaw)*n[1];pitch=Math.atan(sl*hn);face={sl};
  pose=SG.fase==='pie'?(S.popT<.22?'rema':'pie'):S.air>0?'aire':'pie';
  if(S.lado==null){const fr=[Math.cos(yaw),-Math.sin(yaw)],zr=[-fr[1],fr[0]];S.lado=(td[0]*n[1]-td[1]*n[0])>0?-Math.PI/2:Math.PI/2}
  S.yaw=yaw;
  // --- espuma y salpicaduras: donde cae el labio, la ola rota, la cresta con viento, el canto y la estela de la tabla
  const r_=Math.random,nf=dt*60,sB=W.wc+sec.Fw;
  for(let q=0;q<Math.ceil(26*nf);q++){const L=W.c-1.8*H-r_()*r_()*4.2;sgEsp(L*W.dir,W.wc+r_()*2.6*H,.03+r_()*.05,.5)}
  if(W.pk>.4){for(let q=0;q<Math.ceil(5*nf);q++){const sg=(-1.9+r_()*3.3)*H,L=(W.c+sg)*W.dir,dl=(1.18+r_()*.18)*H,p=mundo(L,W.wc+dl);sgEsp(L,W.wc+dl+.02,.03+r_()*.03,.35);
     const fz_=sg<0?1:.55;if(r_()<.55*fz_)sgSpray(p[0],WY+.012,p[1],n[0]*.12+td[0]*.05,.20*(.6+H*2.2),n[1]*.12+td[1]*.05,3,.10);if(r_()<.45*fz_)sgSpray(p[0],WY+.015,p[1],n[0]*.07,.11+H*.25,n[1]*.07,1,.06,1)}
   for(let q=0;q<Math.ceil(2*nf);q++){const L=(W.c-(1.9+r_()*9)*H)*W.dir,p=mundo(L,W.wc+r_()*1.2*H);sgSpray(p[0],WY+H*(.3+.4*r_()),p[1],n[0]*.16,.13+H*.2,n[1]*.16,1,.12,1);if(r_()<.12)sgSpray(p[0],WY+H*.5,p[1],n[0]*.06,.05,n[1]*.06,1,.05,2)}
   if(r_()<.8*nf){const sg=(-1.2+r_()*7)*H,Fh=sgFila(W,sg).H,p=mundo((W.c+sg)*W.dir,W.wc+.05*H);sgSpray(p[0],WY+Fh*1.03,p[1],-n[0]*.22,.05,-n[1]*.22,3,.035);if(r_()<.22)sgSpray(p[0],WY+Fh*1.04,p[1],-n[0]*.2,.03,-n[1]*.2,1,.03,2)}}   // viento de tierra: la cresta echa humo hacia atrás
  if(SG.fase!=='caida'&&SG.fase!=='fin'&&!S.air){let ar=0;for(let c=P1;c>j+1;c--)ar+=Math.hypot(s5[c*5]-s5[(c-1)*5],s5[c*5+1]-s5[(c-1)*5+1]);const sS=sB-ar;
   S.sS=sS;{const la=S.tp?[S.L-S.tp[0],sS+SG.flow-S.tp[1]]:[W.dir*.01,0],ll=Math.hypot(la[0],la[1]);if(ll>1e-5)S.td=[sgL(S.td?S.td[0]:la[0]/ll,la[0]/ll,.3),sgL(S.td?S.td[1]:la[1]/ll,la[1]/ll,.3)];S.tp=[S.L,sS+SG.flow];const D_=S.td||[W.dir,0];sgEstela(S.L-D_[0]*.028,sS-D_[1]*.028,.0065,.85,Math.min(1.5,Math.abs(S.hv)+(S.cut>0?1.2:0)),dt)}
   const canto=Math.abs(S.hv)*.8+(S.cut>0?1.4:0)+(S.snapF>0?2:0)+(freno?.5:0)+.22*S.vs/W.vc;S.snapF=Math.max(0,(S.snapF||0)-dt);
   const m=canto*10*nf,k_=Math.floor(m)+(r_()<m%1?1:0),lat=S.cut>0||S.snapF>0?-1:S.hv>0?1:-1;if(k_){sgSpray(px-td[0]*.018,py+.002,pz-td[1]*.018,-td[0]*.05-lat*n[0]*-.10*Math.min(1,canto),.07+.06*Math.min(1.6,canto),-td[1]*.05-lat*n[1]*-.10*Math.min(1,canto),k_,.045);if(canto>.9&&r_()<.5*nf)sgSpray(px-td[0]*.018,py+.004,pz-td[1]*.018,-n[0]*.06,.10,-n[1]*.06,2,.05,1)}
   if(freno&&S.enTubo&&r_()<.7*nf)sgSpray(px-n[0]*.012,py+.02,pz-n[1]*.012,-td[0]*.12,.02,-td[1]*.12,3,.03)}   // la mano en la pared
  // el tubo escupe: bruma y gotas que salen disparadas hacia la boca
  if(S.enTubo){SG.escT=(SG.escT??1.5)-dt;if(SG.escT<=0){SG.escT=2+r_()*1.6;SG.escupe=.45}}
  if(SG.escupe>0){SG.escupe-=dt;const p=mundo((S.s-1.0*H)*W.dir,W.wc+.62*H);sgSpray(p[0],WY+.45*H,p[1],td[0]*1.15,.03,td[1]*1.15,Math.ceil(9*nf),.16);sgSpray(p[0],WY+.4*H,p[1],td[0]*1.0,.03,td[1]*1.0,S.enTubo?0:Math.ceil(2*nf),.10,2);if(S.enTubo)sgGotas(.3)}
  sgRugido(.26+.20*W.pk+.12*(S.prof||0),S.enTubo?300:620,Math.min(1,S.vs/(W.vc*1.6)))}
 // --- la malla, el surfista y su tabla
 W=SG.W;SGW.Lc+=(sgL(S.L,W.c*W.dir,riding?.35:0)-SGW.Lc)*(SG.cam.ini?Math.min(1,dt*3):1);SG.nEsp=(SG.nEsp||0)+1;
 sgEspTick(dt);sgEspTick(dt,SGT,1.7,.05);sgOlaUpd();sgPartTick(dt);const sf=SG.sf,G=sf.g;G.position.set(px,py,pz);
 {G.rotation.order='YZX';G.rotation.set(0,yaw+(S.spin||0),pitch);if(face){const sd=Math.sin(yaw)*n[0]+Math.cos(yaw)*n[1];G.rotation.x=-Math.atan(face.sl*sd)*(S.air>0?.35:.92)+st*.10}}
 {const cae=pose==='cae',qi=G.quaternion.clone().invert(),gr=v3(0,-1,0).applyQuaternion(qi),fy=SG.sf.fy=(SG.sf.fy||0)+dt*(S.cerca&&rema?10:rema?7.5:S.pv*18),der=[Math.sin(yaw),Math.cos(yaw)],muro=der[0]*-n[0]+der[1]*-n[1]>0?1:-1;
  if(cae){sf.tabla.rotation.set(Math.min(1,S.fallT)*2.2,0,S.fallT*3);sf.tabla.position.set(-.5*S.fallT,.9*Math.sin(Math.min(Math.PI,S.fallT*3)),-.5*S.fallT)}else{sf.tabla.rotation.set(0,0,0);sf.tabla.position.set(0,0,0)}
  const cut=S.cut>0?Math.sin((1-S.cut/S.cutD)*Math.PI):0,cr=S.enTubo?1.5:.95+.45*(1-Math.min(1,S.h))+cut*.35+Math.min(.35,Math.abs(S.hv)*.3)+(S.snapF>0?.3:0);S.giS=sgL(S.giS||0,cut,1-Math.exp(-dt*9));
  let po=pose,t_=SG.tt;const x={g:gr,vt:v3(-Math.min(1.5,riding?S.vs/W.vc*.9:S.pv*2),0,0)};if(pose==='pie'||pose==='aire')Object.assign(x,{f:SGD.quien==='ella'?-1:1,muro,cr,inc:-st*.30,giro:S.giS,tubo:S.enTubo?1:0,freno:freno?1:0,pop:SG.fase==='pie'?Math.min(1,S.popT/.62):1});
  else if(pose==='rema'){x.fi=fy;x.v=rema||S.pv>.05?8:0;if(S.pato>0){po='pato';x.q=1-S.pato/1.25}if(SG.fase==='pie'){po='pie';Object.assign(x,{f:SGD.quien==='ella'?-1:1,muro,cr:1.4,pop:Math.min(1,S.popT/.62)})}}
  else if(cae){t_=S.fallT;x.f=SGD.quien==='ella'?-1:1}
  if(sf.c&&dt>0)scPose(sf.c,po,t_,dt,x)}
 G.updateMatrixWorld(true);{const F_=SG.foc||(SG.foc={m:new THREE.Matrix4(),r:.048,y:-.022,mez:.28,id:'surf'});F_.m.copy(G.matrixWorld);window.__TAAFOC=F_}   // el suavizado de imagen (imagenfinal.js) sigue al surfista, no al coche aparcado
 // las Cíes al fondo si el día está claro
 if(SG.cies){const Wt=TIEMPO.W;SG.cies.visible=Wt.fog<.35&&Wt.rain<.3&&CIELO.nf<.75;if(SG.cies.visible){SG.cies.material.color.copy(FOG.color).lerp(new THREE.Color(0x8fa4ac),.35).multiplyScalar(1-CIELO.nf*.6);
  const cp=SG.cam.p,D=Math.hypot(cp.x+76,cp.z-45),k=pcam.far>D+25?1:Math.max(.02,pcam.far*.55/D);SG.cies.scale.setScalar(k);SG.cies.position.set(cp.x*(1-k),cp.y*(1-k),cp.z*(1-k))}}
 // --- cámara: baja y pegada, se abre con la velocidad, tiembla cerca de la espuma y se mete en el tubo
 {const ola=SG.fase==='ola'||SG.fase==='pie',td=[tv[0]*W.dir,tv[1]*W.dir],H=W.H,tg=new THREE.Vector3(px,py,pz),want=new THREE.Vector3(),lk=new THREE.Vector3(),vert=cv.clientWidth<cv.clientHeight,vr=ola?Math.min(1.25,S.vs/(W.vc*1.35)):0;let kp=3.2,kl=5;
  if(ola){const bx=S.w,c1=W.wc+1.62*H+.06,ab=sgSm(.0,.55,S.popT+(SG.fase==='ola'?1:0));const p=mundo(S.L-W.dir*(.155+.08*H),sgL(bx+.10,Math.max(bx+.05,c1),.62*ab));want.set(p[0],WY+.045+.30*H+.35*(py-WY)+(S.aireY||0)*.3,p[1]);
   const q=mundo(S.L+W.dir*(.17+.25*H),sgL(bx,W.wc+.45*H,.35));lk.set(q[0],WY+sgL(py-WY+.02,H*.55,.35),q[1]);kp=6;kl=8}
  else if(SG.fase==='caida'){want.set(px-td[0]*.12+n[0]*.26,py+.12,pz-td[1]*.12+n[1]*.26);lk.copy(tg);kp=1.6}
  else{const fx=Math.cos(yaw),fz=-Math.sin(yaw),cer=SG.fase==='mar'&&S.cerca;   // en el agua: detrás de la tabla, mirando al mar (o a la ola que viene, por encima del hombro)
   if(cer){want.set(px+n[0]*.30+tv[0]*.10,py+.065,pz+n[1]*.30+tv[1]*.10);lk.set(px-n[0]*.35,py+.05+.25*H,pz-n[1]*.35)}
   else{const mx=-n[0]*.55+fx*.45,mz=-n[1]*.55+fz*.45,l=Math.hypot(mx,mz)||1;want.set(px-mx/l*.24,py+.075,pz-mz/l*.24);lk.set(px+mx/l*.5,py+.035,pz+mz/l*.5)}kp=2.6;kl=4}
  want.y=Math.max(want.y,WY+.03);
  SG.tb=sgL(SG.tb||0,SG.fase==='ola'&&(S.enTubo||SG.tb>.4&&!S.air&&sgFila(W,S.s-.11-.08*W.H-W.c).k>.42)?1:0,Math.min(1,dt*(S.enTubo?3.4:2.6)));const tb=SG.tb*SG.tb*(3-2*SG.tb),pov=SGD.pov;
  if(tb>.01){let a,b,ya,yb;if(pov){a=mundo(S.L-W.dir*.012,S.w+.006);ya=py+.034;b=mundo(S.L+W.dir*.6,W.wc+.70*H);yb=WY+.42*H}
   else{a=mundo(S.L-W.dir*(.105+.08*H),W.wc+sgL(S.d,.66*H,.72));ya=WY+Math.max(.045,sgL(py-WY+.04,.47*H,.6));b=mundo(S.L+W.dir*.42,W.wc+sgL(S.d,.72*H,.55));yb=WY+sgL(py-WY+.02,.42*H,.5)}
   want.lerp(new THREE.Vector3(a[0],ya,a[1]),tb);lk.lerp(new THREE.Vector3(b[0],yb,b[1]),tb);kp=sgL(kp,16,tb);kl=sgL(kl,14,tb)}
  SG.sf.p.visible=!(pov&&tb>.5);
  if(!SG.cam.ini){SG.cam.p.copy(want);SG.cam.l.copy(lk);SG.cam.ini=true}
  else{if(ola){const mv=S.vs*dt,mw=W.vw*dt;SG.cam.p.x+=td[0]*mv+n[0]*mw;SG.cam.p.z+=td[1]*mv+n[1]*mw;SG.cam.l.x+=td[0]*mv+n[0]*mw;SG.cam.l.z+=td[1]*mv+n[1]*mw}SG.cam.p.lerp(want,1-Math.exp(-dt*kp));SG.cam.l.lerp(lk,1-Math.exp(-dt*kl))}   // la cámara va con la ola: no se queda atrás
  if(window.__SGCAM){const c=window.__SGCAM;SG.cam.p.set(c[0],c[1],c[2]);SG.cam.l.set(c[3],c[4],c[5])}   // para revisar la ola desde fuera
  SG.sac=Math.max(0,(SG.sac||0)-dt);const tm=.0045*SG.sac+(SG.fase==='caida'?.004*(1-Math.min(1,S.fallT)):0),T=SG.tt*9;
  pcam.position.copy(SG.cam.p);pcam.position.x+=(SGN(T,1)-.5)*tm*2;pcam.position.y+=(SGN(T,9)-.5)*tm*2;pcam.position.z+=(SGN(T,17)-.5)*tm*2;pcam.lookAt(SG.cam.l);pcam.far=230;
  SG.fov=sgL(SG.fov||62,sgL((vert?74:60)+(ola?20*Math.max(0,vr-.35):0),vert?100:88,tb),Math.min(1,dt*3.5));pcam.fov=SG.fov;pcam.updateProjectionMatrix();
  SG.rol=sgL(SG.rol||0,ola?(-st*.05-.05*W.dir*tb):0,Math.min(1,dt*4));pcam.rotateZ(SG.rol);
  const Q=k=>SGH.querySelector(k);SG.vel=sgL(SG.vel||0,ola?Math.max(0,vr-.55)*1.3*(1+.4*tb):0,Math.min(1,dt*3));SG.gotas=Math.max(0,(SG.gotas||0)-dt*.55);
  Q('.tfx').style.opacity=(tb*.35).toFixed(2);Q('.vel').style.opacity=Math.min(.34,SG.vel*.5).toFixed(2);Q('.gotas').style.opacity=Math.min(1,SG.gotas).toFixed(2);Q('.bajo').style.opacity=Math.max(vis,SG.fase==='mar'&&S.pato>0?.55*Math.sin((1-S.pato/1.25)*Math.PI):0).toFixed(2)}
 {const Wt=TIEMPO.W;FOG.far=34*(1-.7*Wt.fog)*(1-.3*Wt.rain);FOG.near=7*(1-.85*Wt.fog)}
 // --- marcador
 const s_=Math.floor(SG.tt),ride=SG.fase==='ola'||SG.fase==='pie';SGH.querySelector('.pt b').textContent=Math.floor(SG.pts);SGH.querySelector('.mul b').textContent='x'+SG.mult;SGH.querySelector('.tm b').textContent=ride?Math.round(Math.hypot(S.vs,W.va)/.0139*1.6)+'':Math.floor(s_/60)+':'+String(s_%60).padStart(2,'0');SGH.querySelector('.tm small').textContent=ride?'km/h':'sesión';
 SGH.querySelector('.ol b').textContent=SG.olas;SGH.querySelector('.bal i').style.width=Math.round(Math.min(1,S.inst)*100)+'%';SGH.querySelector('.bal').style.visibility=SG.fase==='ola'?'visible':'hidden';
 const rm=SGH.querySelector('.rema');rm.hidden=!(SG.fase==='mar'&&S.cerca);if(!rm.hidden)rm.querySelector('i').style.width=Math.round(Math.min(1,S.rem)*100)+'%';
 const bA=SGH.querySelector('.bA'),bB=SGH.querySelector('.bB'),bF=SGH.querySelector('.bF'),tx=ride?1:0;if(SG.tx!==tx){SG.tx=tx;bA.innerHTML=ride?'<span>🚀</span>Aéreo':'<span>🏊</span>Remar';bB.innerHTML=ride?'<span>🌀</span>Giro':'<span>🦆</span>Pato'}
 bF.style.display=ride?'':'none';bA.classList.toggle('off',ride&&!(S.h>.74&&S.vs>W.vc*.7&&!S.air&&!S.cut&&!S.enTubo));bB.classList.toggle('off',ride&&!(!S.air&&!S.cut&&!S.enTubo&&S.s-W.c>=.6*W.H))}
