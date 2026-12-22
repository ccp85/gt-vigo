// ================= Minijuego: Golf en el Real Aero Club de Vigo (Peinador) · golfjuego.js (lo mete edit_golfjuego.py) =================
// Se juega en el campo que monta peinador.js (peiGolf, datos en GOLF); mientras juegas, golfcampo.js viste cada hoyo de cerca. En el GPS,
// «🎯 Misiones» → «⛳ Golf en Peinador»: la línea azul lleva al aparcamiento del club; al llegar (o a pie junto a la salida del 1) sale la ficha.
//  Modos: torneo de 9 hoyos contra 7 rivales, 9 hoyos, 3 hoyos, «Más cerca» (6 tiros a bandera) y cancha de prácticas. Dos dificultades:
//  Fácil (el impacto va solo y se ve la línea del putt) y Pro (tercer toque para el impacto, sin línea).
//  - ◀ ▶ apuntar (Mayús: fino) · ▲ ▼ palo · Espacio / ⛳: empieza el swing, otra vez fija la fuerza (o mantener y soltar) y, en Pro, otra vez al
//    llegar la aguja a la raya blanca: pronto = se va a la izquierda, tarde = a la derecha. V vista desde arriba.
//  - Efecto (Q E W S o tocando la bola dibujada): a los lados, curva; abajo, sube más y frena o retrocede; arriba, sale baja y rueda.
//  - La bola vuela con resistencia, sustentación por el efecto y viento; choca con troncos y copas; bota y rueda según dónde cae.
//    Agua: +1 y dejas caer donde entró. Fuera de límites: +1 y repites. Espacio mientras rueda acelera; en la presentación, la salta.
// Récords y monedas 🪙 en el navegador (gtvigo_golf). En la consola, golfT.
const GJK=.0139,GJG=9.81,GJKD=.0046;
const GJ={on:false,ficha:false,ruta:false,cerca:false,modo:'9',fase:'',hi:0,lista:[],golpes:[],gol:0,b:null,ang:0,palo:0,m:{f:0,p:0,pw:0},ef:{x:0,y:0},viento:{x:0,z:0,v:0,a:0},
 cam:{p:new THREE.Vector3(),l:new THREE.Vector3(),fov:50,ini:false,plano:''},k:{l:0,r:0,fino:0},padX:0,msgT:0,t:0,vista:false,sw:null,H:null,G:null,prac:null,res:null,espera:0,part:[]};
let GJD=null;try{GJD=JSON.parse(localStorage.getItem('gtvigo_golf')||'null')}catch(e){}
GJD=Object.assign({modo:'9',mejor:{},partidas:0,dif:'facil'},GJD||{});
function gjGuardar(){try{localStorage.setItem('gtvigo_golf',JSON.stringify(GJD))}catch(e){}}
const GJ9=[0,1,2,3,4,5,6,7,8];
const GJ_MODOS={torneo:{n:'Torneo',ico:'🏆',sub:'9 hoyos contra 7 rivales',hoyos:GJ9},'9':{n:'9 hoyos',ico:'⛳',sub:'par 35 · todo el campo',hoyos:GJ9},'3':{n:'3 hoyos',ico:'🏌️',sub:'del 1 al 3 · par 12',hoyos:[0,1,2]},
 bandera:{n:'Más cerca',ico:'📍',sub:'6 tiros a bandera',tiros:[[8,0],[3,110],[6,70],[4,150],[2,95],[1,0]]},'prac':{n:'Prácticas',ico:'🎯',sub:'15 bolas a las dianas',bolas:15}};
const GJ_RIVALES=[['Brais Outeiro',-.32],['Uxía Lamas',-.24],['Antón Rial',-.1],['Noa Freire',.02],['Xurxo Pazos',.14],['Sabela Couto',.26],['Martiño Dopico',.42]];   // inventados · golpes de más por hoyo
// d: vuelo (m) al 100 % sin viento desde la calle · la: ángulo de salida · sp: dispersión · kl: sustentación por el efecto · bs: cuánto frena en el green · vs: lo que saca de más del bote
const GJ_PALOS=[{n:'Driver',c:'D',d:215,la:12.5,sp:.03,kl:.0030,bs:.15,L:1.12},{n:'Madera 3',c:'M3',d:195,la:13.5,sp:.026,kl:.0031,bs:.2,L:1.07},{n:'Híbrido',c:'H',d:175,la:16,sp:.022,kl:.0033,bs:.3,L:1.0},{n:'Hierro 5',c:'5',d:156,la:18,sp:.02,kl:.0035,bs:.42,L:.96},
 {n:'Hierro 7',c:'7',d:134,la:23,sp:.018,kl:.0037,bs:.55,L:.93},{n:'Hierro 9',c:'9',d:112,la:30,sp:.016,kl:.0038,bs:.7,L:.9},{n:'Wedge',c:'PW',d:92,la:36,sp:.015,kl:.0038,bs:.82,L:.89},{n:'Sand wedge',c:'SW',d:66,la:48,sp:.015,kl:.0034,bs:.95,L:.88},{n:'Putter',c:'P',d:0,la:0,sp:.006,kl:0,bs:0,L:.86}];
// e: rebote vertical · h: lo que conserva de velocidad en el primer bote (en los siguientes, el 75 %) · r: frenado rodando (m/s²) · m: cuánto sale la bola desde ahí
const GJ_LIE={salida:{n:'Salida',e:.27,h:.5,r:1.5,m:1,ic:'🟩'},calle:{n:'Calle',e:.27,h:.5,r:1.5,m:1,ic:'🟩'},semi:{n:'Semirrough',e:.2,h:.38,r:2.4,m:.93,ic:'🌱'},antegreen:{n:'Antegreen',e:.23,h:.42,r:1.1,m:.98,ic:'🟢'},
 green:{n:'Green',e:.2,h:.42,r:.56,m:.97,ic:'⛳'},rough:{n:'Rough',e:.12,h:.24,r:4,m:.8,ic:'🌿'},bunker:{n:'Búnker',e:.03,h:.05,r:10,m:.6,ic:'🏖️'},camino:{n:'Camino',e:.4,h:.6,r:.9,m:.95,ic:'🟫'},
 agua:{n:'Agua',ic:'💧'},fuera:{n:'Fuera de límites',ic:'⛔'}};
MISIONES.push({id:'golf',ico:'⛳',n:'Golf en Peinador',d:'Minijuego en el campo del Real Aero Club · torneo, 9 hoyos, 3 hoyos, más cerca o prácticas',da:'Vas camino del golf · toca para cancelar',ir:()=>golfIr(),on:()=>GJ.ruta,fin:()=>golfCancelar()});
// ---- geometría: marco del aeropuerto (t a lo largo de la pista, s de través) y mundo
const gjTS=(x,z)=>{const D=PED,dx=x-D.RC[0],dz=z-D.RC[1];return[dx*D.D[0]+dz*D.D[1],dx*D.E[0]+dz*D.E[1]]};
const gjW=(t,s)=>{const D=PED;return[D.RC[0]+t*D.D[0]+s*D.E[0],D.RC[1]+t*D.D[1]+s*D.E[1]]};
function gjPoli(pts,t,s){let best=1e9,al=0,acc=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ax=b[0]-a[0],ay=b[1]-a[1],L2=ax*ax+ay*ay,L=Math.sqrt(L2);
  const f=L2?Math.max(0,Math.min(1,((t-a[0])*ax+(s-a[1])*ay)/L2)):0,d=Math.hypot(t-a[0]-f*ax,s-a[1]-f*ay);if(d<best){best=d;al=acc+f*L}acc+=L}return{d:best,a:al}}
function gjHoyos(){return GOLF.hoyos.map(h=>{const pts=h.p,gT=pts[pts.length-1],ag=h.n*2.3,hp=[gT[0]+Math.cos(ag)*h.g*.4,gT[1]+Math.sin(ag)*h.g*.4];let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const ini=h.par===3?Math.max(.2,L-.7):Math.min(1.55,L*.35);return{n:h.n,par:h.par,m:h.m,pts,g:h.g,gT,ini,L,b:h.b,tee:gjW(...pts[0]),cup:gjW(...hp),dobla:pts.length>2?gjW(...pts[1]):null}})}
function gjLie(x,z){if(GC.g){const q=GC.F.de(x,z);if(q[0]>GC.F.u0+.1&&q[0]<GC.F.u1-.1&&Math.abs(q[1])<GC.F.V-.1){const l=gcLie(q[0],q[1]);if(l)return l;if(q[0]<GC.F.L+.35&&q[0]>-.3&&Math.abs(q[1])<.5)return'rough'}}
 const[t,s]=gjTS(x,z),G=GOLF,H=GJ.H||(GJ.H=gjHoyos());
 for(const l of G.lago)if(((t-l[0])/l[2])**2+((s-l[1])/l[3])**2<1)return'agua';
 for(const h of H)for(const b of h.b)if(Math.hypot(t-b[0],s-b[1])<b[2])return'bunker';
 for(const b of G.bunker_calle||[])if(Math.hypot(t-b[0],s-b[1])<b[2])return'bunker';
 for(const h of H){const d=Math.hypot(t-h.gT[0],s-h.gT[1]);if(d<h.g)return'green';if(d<h.g+.045)return'antegreen'}
 for(const h of H){if(Math.hypot(t-h.pts[0][0],s-h.pts[0][1])<.08)return'salida';const q=gjPoli(h.pts,t,s);if(q.d<.22&&q.a>h.ini-.12)return'calle'}
 if(G.carretera&&gjPoli(G.carretera,t,s).d<.055)return'camino';
 const R=G.campo_practicas;if(GJ.modo==='prac'&&t<R.t[0]&&t>R.t[1]&&s<R.s[0]+.05&&s>R.s[1])return'calle';
 const Q=PEI.golf;if(Q&&Q.alfa){const i=Math.round((s-Q.S0)*Q.PPU),j=Math.round((Q.T1-t)*Q.PPU);if(i>=0&&j>=0&&i<Q.W&&j<Q.H&&Q.alfa[(j*Q.W+i)*4+3]>8)return'rough'}
 return'fuera'}
const gjY=(x,z)=>{const y=gcY(x,z);return y==null?groundY(x,z):y};
const gjDir=a=>[Math.cos(a),-Math.sin(a)];
const gjAng=(dx,dz)=>Math.atan2(-dz,dx);
const gjGauss=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random();return(u-2)/.577};
// ---- vuelo: un paso (aire, sustentación por el efecto, curva y viento); b en unidades del juego, velocidades en m/s
function gjAire(b,h,W){const rx=b.vx-W.x,ry=b.vy,rz=b.vz-W.z,sp=Math.hypot(rx,ry,rz)||1e-6,hz=Math.hypot(rx,rz)||1e-6,dx=rx/hz,dz=rz/hz,sv=ry/sp,cv=hz/sp,de=Math.exp(-(b.t||0)/16);
 const L=(b.kl||0)*sp*sp*de,C=(b.kc||0)*sp*sp*de,D=GJKD*sp;b.vx+=(-D*rx-L*sv*dx-C*dz)*h;b.vy+=(-GJG-D*ry+L*cv)*h;b.vz+=(-D*rz-L*sv*dz+C*dx)*h}
function gjSimula(v,la,kl){const c=Math.cos(la*Math.PI/180),s=Math.sin(la*Math.PI/180),b={vx:v*c,vy:v*s,vz:0,kl,t:0},W={x:0,z:0};let x=0,y=0;const dt=.015;for(let i=0;i<1500;i++){gjAire(b,dt,W);b.t+=dt;x+=b.vx*dt;y+=b.vy*dt;if(y<0&&b.vy<0)return x}return x}
// velocidad de salida para volar d metros con cada palo (tabla de 24 distancias, al cargar)
for(const p of GJ_PALOS){if(!p.d)continue;p.V=[0];for(let k=1;k<=24;k++){const d=p.d*k/20;let a=1,b=120;for(let i=0;i<22;i++){const m=(a+b)/2;if(gjSimula(m,p.la,p.kl)<d)a=m;else b=m}p.V.push((a+b)/2)}}
const gjVel=(p,d)=>{const k=Math.max(0,Math.min(23.99,d/p.d*20)),i=k|0;return p.V[i]+(p.V[i+1]-p.V[i])*(k-i)};
const gjPutter=()=>GJ_PALOS[GJ.palo].c==='P';
const gjFacil=()=>GJD.dif!=='pro';
// factor de distancia desde el lie, con cada palo
function gjFac(p,lie){const L=GJ_LIE[lie]||GJ_LIE.rough;let m=L.m||1;if(lie==='bunker'&&p.c==='SW')m=.88;if(lie==='rough'&&p.d<120)m=.88;if(p.c==='D'&&lie!=='salida')m*=.88;return m}
// salida de la bola: fuerza (0-1,12), error de impacto (-1 pronto/izquierda … 1 tarde/derecha)
function gjSalida(pw,err){const b=GJ.b,p=GJ_PALOS[GJ.palo],m=gjFac(p,b.lie),v=gjVel(p,p.d*m*pw)*(1-.05*Math.abs(err)),a=GJ.ang-err*.045,la=(p.la*(1-.24*GJ.ef.y)+(b.lie==='rough'?2:0))*Math.PI/180,[dx,dz]=gjDir(a);
 return{vx:dx*v*Math.cos(la),vz:dz*v*Math.cos(la),vy:v*Math.sin(la),kl:p.kl*(1-.42*GJ.ef.y)*(b.lie==='rough'?.7:1),kc:(GJ.ef.x*.0011+err*.00135)*(p.d>100?1:.8),bs:p.bs*(1-.95*GJ.ef.y)*(b.lie==='rough'?.45:1)}}
// trayectoria prevista (sin botes): puntos y sitio de caída
function gjPredice(s,W){const b={x:GJ.b.x,y:GJ.b.y,z:GJ.b.z,t:0,...s},pts=[[b.x,b.y,b.z]],h=.03;for(let i=0;i<420;i++){gjAire(b,h,W);b.t+=h;b.x+=b.vx*h*GJK;b.y+=b.vy*h*GJK;b.z+=b.vz*h*GJK;if(i%3===2)pts.push([b.x,b.y,b.z]);if(b.vy<0&&b.y<=gjY(b.x,b.z)){pts.push([b.x,gjY(b.x,b.z),b.z]);break}}return{pts,x:b.x,z:b.z,T:b.t}}
// rodar un paso h: devuelve la velocidad
function gjRuedaPaso(b,h,lie){const L=GJ_LIE[lie],e=GJK*.35,gx=(gjY(b.x+e,b.z)-gjY(b.x-e,b.z))/(2*e),gz=(gjY(b.x,b.z+e)-gjY(b.x,b.z-e))/(2*e),pe=lie==='green'||lie==='antegreen'?5/7:lie==='bunker'?.3:.45;
 b.vx-=GJG*gx*pe*h;b.vz-=GJG*gz*pe*h;let sp=Math.hypot(b.vx,b.vz);const d=L.r*h;if(sp>d){const f=(sp-d)/sp;b.vx*=f;b.vz*=f;sp-=d}else{b.vx=b.vz=0;sp=0}b.x+=b.vx*h*GJK;b.z+=b.vz*h*GJK;b.pend=Math.hypot(gx,gz)*GJG*pe;return sp}
// putt previsto con velocidad v en la dirección a: puntos, cuánto avanza hacia el hoyo y lo cerca que pasa
function gjPuttSim(v,a){const[dx,dz]=gjDir(a),b={x:GJ.b.x,z:GJ.b.z,vx:dx*v,vz:dz*v},pts=[[b.x,gjY(b.x,b.z),b.z]],c=GJ.h.cup,D=gjAlHoyo(),ux=(c[0]-b.x)/GJK/D,uz=(c[1]-b.z)/GJK/D,x0=b.x,z0=b.z;let mn=1e9,k=0,av=0;
 for(let i=0;i<900;i++){const l=gjLie(b.x,b.z);if(!GJ_LIE[l].r)break;const s=gjRuedaPaso(b,.02,l);av=Math.max(av,((b.x-x0)*ux+(b.z-z0)*uz)/GJK);mn=Math.min(mn,Math.hypot(c[0]-b.x,c[1]-b.z)/GJK);if(++k%4===0)pts.push([b.x,gjY(b.x,b.z),b.z]);if(s<.03)break}return{pts,av,mn}}
const gjMaxPutt=()=>Math.max(5,Math.min(45,gjAlHoyo()*1.55+2));
const gjVPutt=d=>Math.sqrt(2*(GJ_LIE[GJ.b.lie]||GJ_LIE.green).r*Math.max(0,d));
// fuerza que pide el golpe (raya amarilla del medidor): en Fácil cuenta la cuesta; en Pro, solo la distancia
function gjIdeal(){if(GJ.modo==='prac')return null;const D=gjAlHoyo(),p=GJ_PALOS[GJ.palo];
 if(gjPutter()){const M=gjMaxPutt();if(!gjFacil())return Math.min(1.1,(D+.25)/M);let a=0,b=1.1;for(let i=0;i<9;i++){const m=(a+b)/2;if(gjPuttSim(gjVPutt(m*M),GJ.ang).av<D+.3)a=m;else b=m}return(a+b)/2}
 const c=GJ.h.cup,dh=(gjY(c[0],c[1])-GJ.b.y)/GJK,q=(D+(gjFacil()?dh*.9:0)-(p.d>100?6:2))/(p.d*gjFac(p,GJ.b.lie));return q>1.04?null:Math.max(.05,q)}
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
#gjHud{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 13px var(--body);color:#fff;user-select:none;-webkit-user-select:none;--v:rgba(9,22,16,.8)}
#gjHud .mar{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;background:var(--v);border-radius:6px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.35)}
#gjHud .mar div{padding:5px 13px;text-align:center;border-left:1px solid rgba(255,255,255,.1)}#gjHud .mar b{display:block;font:800 19px/1.1 var(--body);font-variant-numeric:tabular-nums}#gjHud .mar small{font:700 10px var(--body);opacity:.72}
#gjHud .mar .h{background:#f3c81a;color:#10251a;border:0}#gjHud .mar .h small{opacity:.8}
#gjHud .inf{position:absolute;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));width:216px;background:var(--v);border-radius:8px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.3)}
#gjHud .inf .p{display:flex;align-items:center;gap:10px;padding:9px 11px}#gjHud .inf .p i{font:800 17px/40px var(--body);font-style:normal;width:40px;height:40px;text-align:center;border-radius:50%;background:#f3c81a;color:#10251a;flex:none}
#gjHud .inf .p b{display:block;font:800 16px/1.15 var(--body)}#gjHud .inf .p span{opacity:.8;font-size:12px}#gjHud .inf .l{display:flex;justify-content:space-between;padding:6px 11px;background:rgba(255,255,255,.07);font-size:12px}
#gjHud .inf .c{padding:7px 11px 9px;font-size:12px;line-height:1.4;color:#e4efd9}#gjHud .inf .c:empty{display:none}
#gjHud .mapa{position:absolute;right:max(12px,env(safe-area-inset-right,0px));top:calc(56px + env(safe-area-inset-top,0px));width:132px;background:var(--v);border-radius:8px;overflow:hidden;box-shadow:0 4px 18px rgba(0,0,0,.3)}
#gjHud .mapa canvas{display:block;width:132px;height:236px}#gjHud .mapa .w{display:flex;align-items:center;gap:8px;padding:6px 9px;font-size:12px}#gjHud .mapa .w i{display:inline-block;width:20px;height:20px;transition:transform .2s;flex:none}#gjHud .mapa .w svg{display:block}
#gjHud .x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));border:0;background:var(--v);color:#fff;border-radius:999px;width:36px;height:36px;font:800 14px var(--body);cursor:pointer;pointer-events:auto}
#gjHud .msg{position:absolute;top:25%;left:50%;transform:translate(-50%,-50%);text-align:center;font:800 40px/1.05 var(--display,var(--body));text-shadow:0 2px 3px rgba(0,0,0,.45),0 6px 26px rgba(0,0,0,.5);white-space:nowrap;opacity:0;transition:opacity .25s}
#gjHud .msg small{display:block;font:700 16px/1.4 var(--body)}#gjHud .msg.on{opacity:1}
#gjHud .rot{position:absolute;left:max(26px,env(safe-area-inset-left,0px));bottom:16%;transform:translateX(-120%);transition:transform .55s cubic-bezier(.2,.8,.2,1);display:flex;align-items:stretch;box-shadow:0 8px 30px rgba(0,0,0,.4)}
#gjHud .rot.on{transform:none}#gjHud .rot i{font:900 58px/1 var(--display,var(--body));font-style:normal;background:#f3c81a;color:#10251a;padding:16px 22px;display:flex;align-items:center}
#gjHud .rot div{background:rgba(9,22,16,.9);padding:12px 22px 12px 18px}#gjHud .rot b{display:block;font:800 26px/1.15 var(--display,var(--body))}#gjHud .rot span{display:block;font-size:14px;opacity:.86;margin-top:3px;max-width:44ch}
#gjHud .med{position:absolute;bottom:calc(62px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(460px,56vw);height:22px;transition:opacity .2s}#gjHud .med.off{opacity:.0}
#gjHud .med .f{position:absolute;inset:0;border-radius:5px;background:var(--v);box-shadow:inset 0 0 0 2px rgba(255,255,255,.85);overflow:hidden}
#gjHud .med .f i{position:absolute;left:10%;top:0;bottom:0;width:0;background:linear-gradient(90deg,#7bd24a,#f3c81a)}#gjHud .med .f i.r{background:#e5533d}
#gjHud .med .f s{position:absolute;top:0;bottom:0;left:8.6%;width:2.8%;background:rgba(255,255,255,.3)}#gjHud .med .f em{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.45)}
#gjHud .med .f s.z{width:auto;position:absolute;top:0;bottom:0;right:0;left:91.8%;background:repeating-linear-gradient(115deg,rgba(229,83,61,.7) 0 5px,rgba(229,83,61,.35) 5px 10px)}
#gjHud .med u{position:absolute;top:-5px;bottom:-5px;left:10%;width:3px;margin-left:-1.5px;background:#fff;border-radius:2px}
#gjHud .med .n{position:absolute;top:-7px;bottom:-7px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 8px #fff;border-radius:2px}
#gjHud .med .o{position:absolute;top:-22px;transform:translateX(-50%);font:800 11px var(--body);color:#10251a;background:#f3c81a;padding:1px 6px;border-radius:4px;white-space:nowrap}#gjHud .med .o:after{content:'';position:absolute;left:50%;top:100%;width:3px;height:27px;margin-left:-1.5px;background:#f3c81a}
#gjHud .tip{position:absolute;bottom:calc(20px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);font:600 12px var(--body);background:var(--v);padding:6px 12px;border-radius:6px;white-space:nowrap;max-width:56vw;overflow:hidden;text-overflow:ellipsis}#gjHud .tip:empty{display:none}
#gjHud .tip kbd{font:800 11px var(--body);background:rgba(255,255,255,.18);border-radius:3px;padding:1px 5px;margin:0 2px}
#gjHud .pin{position:absolute;left:0;top:0;font:800 13px var(--body);background:var(--v);border-radius:5px;padding:3px 8px;white-space:nowrap}#gjHud .pin small{font-weight:600;opacity:.8}
#gjHud .dat{position:absolute;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(150px + env(safe-area-inset-bottom,0px));background:var(--v);border-radius:8px;padding:8px 12px;display:grid;grid-template-columns:auto auto;gap:3px 14px;font-size:12px;opacity:0;transition:opacity .3s}#gjHud .dat.on{opacity:1}#gjHud .dat b{text-align:right;font-variant-numeric:tabular-nums}
#gjHud .tab{position:absolute;left:max(12px,env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));background:var(--v);border-radius:8px;overflow:hidden;min-width:200px;font-size:12px}#gjHud .tab:empty{display:none}
#gjHud .tab p{margin:0;padding:6px 11px;font-weight:800;background:#f3c81a;color:#10251a}#gjHud .tab div{display:grid;grid-template-columns:18px 1fr auto;gap:6px;padding:4px 11px}#gjHud .tab div.yo{background:rgba(255,255,255,.16);font-weight:800}#gjHud .tab .bj{color:#ff9c8a}
#gjHud .tab.gr{left:50%;top:50%;transform:translate(-50%,-50%);font-size:16px;min-width:min(420px,86vw);box-shadow:0 14px 60px rgba(0,0,0,.5);z-index:3;background:rgba(9,22,16,.93)}#gjHud .tab.gr div{padding:7px 16px;grid-template-columns:26px 1fr auto}#gjHud .tab.gr p{padding:10px 16px}
#gjHud .efe{position:absolute;right:calc(max(12px,env(safe-area-inset-right,0px)) + 112px);bottom:calc(20px + env(safe-area-inset-bottom,0px));width:76px;height:76px;border-radius:50%;pointer-events:auto;cursor:crosshair;touch-action:none;background:radial-gradient(circle at 36% 30%,#fff,#e9ecea 45%,#aab4ae);box-shadow:0 3px 12px rgba(0,0,0,.4),inset 0 0 0 3px rgba(9,22,16,.25)}
#gjHud .efe i{position:absolute;width:16px;height:16px;margin:-8px;left:50%;top:50%;border-radius:50%;background:#d6311f;box-shadow:0 0 0 2px #fff}#gjHud .efe:before,#gjHud .efe:after{content:'';position:absolute;background:rgba(9,22,16,.22)}#gjHud .efe:before{left:50%;top:8px;bottom:8px;width:1px}#gjHud .efe:after{top:50%;left:8px;right:8px;height:1px}
#gjHud .efe span{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font:700 11px var(--body);white-space:nowrap;margin-bottom:5px;text-shadow:0 1px 4px #000}
#gjHud button.b{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.85);background:var(--v);color:#fff;font:800 11px var(--body);touch-action:none;pointer-events:auto;cursor:pointer;padding:0}#gjHud button.b span{display:block;font:400 22px/1 system-ui}#gjHud button.b.on{background:#2f8a4a}
#gjHud .bG{width:94px;height:94px;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px))}#gjHud .bG span{font-size:32px}
#gjHud .tc{display:none}
#gjHud.pres .inf,#gjHud.pres .efe,#gjHud.pres .med,#gjHud.pres .mapa,#gjHud.pres button.b:not(.bG){visibility:hidden}
@media (pointer:coarse){#gjHud .tc{display:block}#gjHud .inf{bottom:auto;top:calc(54px + env(safe-area-inset-top,0px));width:178px}#gjHud .inf .c{display:none}#gjHud .tab:not(.gr){display:none}#gjHud .mapa canvas{width:88px;height:158px}#gjHud .mapa{width:88px}
#gjHud .bL,#gjHud .bR{width:66px;height:66px;bottom:calc(14px + env(safe-area-inset-bottom,0px))}#gjHud .bL{left:12px}#gjHud .bR{left:86px}#gjHud .bU,#gjHud .bD,#gjHud .bV{width:50px;height:50px;bottom:calc(88px + env(safe-area-inset-bottom,0px))}#gjHud .bU{left:12px}#gjHud .bD{left:68px}#gjHud .bV{left:124px}#gjHud .tip{display:none}#gjHud .med{bottom:calc(24px + env(safe-area-inset-bottom,0px));width:34vw}#gjHud .dat{display:none}}
@media (max-width:760px){#gjHud .msg{font-size:28px}#gjHud .mar div{padding:3px 8px}#gjHud .mar b{font-size:15px}#gjHud .rot i{font-size:38px;padding:10px 14px}#gjHud .rot b{font-size:19px}#gjHud .rot span{font-size:12px}#gjHud .rot{left:12px}
#gjHud .med{bottom:calc(172px + env(safe-area-inset-bottom,0px));width:86vw}}
@media (prefers-reduced-motion:reduce){#gjHud .rot,#gjHud .msg{transition:none}}
body.gjg #bkHud,body.gjg #hudFps{display:none!important}`;document.head.appendChild(st)}
const GJF=document.createElement('div');GJF.id='gjFicha';GJF.hidden=true;document.body.appendChild(GJF);
const GJH=document.createElement('div');GJH.id='gjHud';GJH.hidden=true;GJH.innerHTML=`<div class="mar"></div><div class="tab"></div>
<div class="inf"><div class="p"><i></i><div><b></b><span></span></div></div><div class="l"><span></span><span></span></div><div class="c"></div></div>
<div class="mapa"><canvas width="264" height="472"></canvas><div class="w"><i><svg viewBox="0 0 20 20" width="20" height="20"><path d="M10 1l6 9h-4v9H8v-9H4z" fill="#fff"/></svg></i><span></span></div></div>
<button class="x" title="Salir del golf" aria-label="Salir del golf">✕</button><div class="pin" hidden></div><div class="msg"></div><div class="rot"><i></i><div><b></b><span></span></div></div><div class="dat"></div>
<div class="med off"><div class="f"><s></s><i></i><s class="z"></s><em style="left:30.4%"></em><em style="left:50.9%"></em><em style="left:71.4%"></em><em style="left:91.8%"></em></div><u></u><div class="o" hidden>Hoyo</div><div class="n" hidden></div></div><div class="tip"></div>
<div class="efe" title="Efecto: dónde golpeas la bola"><i></i><span></span></div>
<button class="b tc bL" data-k="l"><span>◀</span>Apuntar</button><button class="b tc bR" data-k="r"><span>▶</span>Apuntar</button>
<button class="b tc bU" data-k="u"><span>▲</span>Palo</button><button class="b tc bD" data-k="d"><span>▼</span>Palo</button><button class="b tc bV" data-k="v"><span>👁</span>Vista</button>
<button class="b bG" data-k="g"><span>⛳</span>Golpear</button>`;document.body.appendChild(GJH);
const gjE=q=>GJH.querySelector(q);
gjE('.x').onclick=()=>gjTerminar('menu');
GJH.querySelectorAll('button.b').forEach(b=>{const k=b.dataset.k;
 const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');gjBoton(k,true)},off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');gjBoton(k,false)};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
{const q=gjE('.efe'),f=e=>{e.preventDefault();e.stopPropagation();if(e.type==='pointermove'&&!(e.buttons&1))return;const r=q.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;x/=.72;y/=.72;const l=Math.max(1,Math.hypot(x,y));gjEfecto(x/l,y/l)};q.addEventListener('pointerdown',e=>{try{q.setPointerCapture(e.pointerId)}catch(_){}f(e)});q.addEventListener('pointermove',f);q.addEventListener('dblclick',()=>gjEfecto(0,0))}
function gjEfecto(x,y){if(GJ.fase!=='apunta'||GJ.m.f||gjPutter())return;const s=v=>Math.abs(v)<.12?0:Math.max(-1,Math.min(1,v));GJ.ef={x:s(x),y:s(y)};gjInfo()}
function gjVista(){GJ.vista=!GJ.vista;GJ.cam.ini=false}
function gjBoton(k,on){if(!GJ.on)return;if(k==='l'||k==='r'){GJ.k[k]=on?1:0;return}
 if(!on){if(k==='g')gjSuelta();return}
 if(k==='g')gjPulsa();else if(k==='u')gjCambiaPalo(-1);else if(k==='d')gjCambiaPalo(1);else if(k==='v')gjVista()}
// teclado (antes que el resto del juego)
addEventListener('keydown',e=>{if(!GJ.on&&!GJ.ficha)return;const c=e.code;
 if(GJ.ficha){if(c==='Escape'){const b=GJF.querySelector('.no');b&&b.click()}else if(c==='Enter'&&!e.repeat){const b=GJF.querySelector('.go');b&&b.click()}if(!/^Tab$/.test(c)){e.stopImmediatePropagation();if(c!=='Enter'||document.activeElement===document.body)e.preventDefault()}return}
 const E=GJ.ef;if(c==='Escape')gjTerminar('menu');else if(c==='ArrowLeft'||c==='KeyA')GJ.k.l=1;else if(c==='ArrowRight'||c==='KeyD')GJ.k.r=1;else if(c==='ShiftLeft'||c==='ShiftRight')GJ.k.fino=1;
 else if(c==='KeyQ')gjEfecto(E.x-.25,E.y);else if(c==='KeyE')gjEfecto(E.x+.25,E.y);else if(c==='KeyW')gjEfecto(E.x,E.y+.25);else if(c==='KeyS')gjEfecto(E.x,E.y-.25);
 else if(!e.repeat&&c==='ArrowUp')gjCambiaPalo(-1);else if(!e.repeat&&c==='ArrowDown')gjCambiaPalo(1);else if(!e.repeat&&(c==='Space'||c==='Enter'))gjPulsa();
 else if(!e.repeat&&c==='KeyV')gjVista();else if(c==='KeyM'||c==='KeyN'||c==='KeyR')return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(!GJ.on)return;const c=e.code;if(c==='ArrowLeft'||c==='KeyA')GJ.k.l=0;else if(c==='ArrowRight'||c==='KeyD')GJ.k.r=0;else if(c==='ShiftLeft'||c==='ShiftRight')GJ.k.fino=0;else if(c==='Space'||c==='Enter')gjSuelta();e.stopImmediatePropagation()},true);
// mando: stick o cruceta ◀ ▶ apuntar · cruceta ▲ ▼ o LB/RB palo · stick derecho efecto · Ⓐ swing · Ⓨ vista · Menú salir (lo llama padTick)
function gjPad(b,ax,dn){const P_=k=>!!(b[k]&&b[k].pressed);let x=Math.abs(ax[0]||0)<.2?0:ax[0];if(P_(14))x=-1;if(P_(15))x=1;GJ.padX=x;
 if(Math.hypot(ax[2]||0,ax[3]||0)>.3)gjEfecto(ax[2],-ax[3]);if(dn(11))gjEfecto(0,0);
 if(dn(12)||dn(4))gjCambiaPalo(-1);if(dn(13)||dn(5))gjCambiaPalo(1);if(dn(3))gjVista();
 const a=P_(0);if(a&&!GJ.pdA){GJ.pdA=1;gjPulsa()}else if(!a&&GJ.pdA){GJ.pdA=0;gjSuelta()}if(dn(9))gjTerminar('menu')}
// ---- sonidos: golpe de cada palo, putt, cazoleta, agua, arena, hojas, tronco, público y pájaros
function gjSnd(tipo,v=1){try{if(typeof AC==='undefined'||!AC||!master||!soundOn)return;const t=AC.currentTime;
 const tono=(f,d,g,ty='sine',f2,r=0)=>{const o=AC.createOscillator(),q=AC.createGain(),T=t+r;o.type=ty;o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+d);q.gain.setValueAtTime(.0001,T);q.gain.linearRampToValueAtTime(g*v,T+.002);q.gain.exponentialRampToValueAtTime(.0005,T+d);o.connect(q);q.connect(master);o.start(T);o.stop(T+d+.02)};
 if(!GJ.nb){const n=AC.sampleRate*2,bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;GJ.nb=bf}
 const ru=(f0,Q,g,d,a,ty='bandpass',r=0)=>{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),q=AC.createGain(),T=t+r;s.buffer=GJ.nb;f.type=ty;f.frequency.value=f0;f.Q.value=Q;q.gain.setValueAtTime(.0001,T);q.gain.linearRampToValueAtTime(g*v,T+a);q.gain.exponentialRampToValueAtTime(.0005,T+d);s.connect(f);f.connect(q);q.connect(master);s.start(T,Math.random()*.4);s.stop(T+d+.1)};
 if(tipo==='driver'){tono(3100,.16,.13,'triangle',2700);tono(4650,.09,.07);tono(300,.07,.3,'sine',120);ru(3800,.7,.5,.05,.001);ru(900,.6,.12,.7,.02)}
 else if(tipo==='hierro'){tono(2100,.05,.14,'triangle',1300);tono(220,.09,.32,'sine',90);ru(2600,.7,.5,.045,.001);ru(500,.6,.3,.13,.004)}
 else if(tipo==='putt'){tono(1250,.045,.12,'triangle',760);tono(420,.05,.08)}
 else if(tipo==='hoyo'){for(const[f,r]of[[620,0],[540,.07],[600,.13],[500,.19],[470,.24]])tono(f,.09,.15,'triangle',f*.8,r);ru(700,1.4,.16,.2,.002)}
 else if(tipo==='bota')ru(260,.8,.3,.09,.002,'lowpass');
 else if(tipo==='tronco'){tono(330,.09,.4,'triangle',150);ru(900,1.2,.3,.06,.001)}
 else if(tipo==='hoja')ru(4200,.5,.17,.3,.02);
 else if(tipo==='palo'){tono(2600,.35,.1,'triangle');tono(3900,.2,.06)}
 else if(tipo==='agua'){ru(700,.6,.3,.7,.01);for(let k=0;k<4;k++)tono(500+k*160,.09,.07,'sine',900+k*200,.1+k*.09)}
 else if(tipo==='bunker')ru(2600,.6,.22,.32,.01);
 else if(tipo==='swing')ru(1300,1.1,.16*v,.3,.14);
 else if(tipo==='aplauso'){for(let k=0;k<Math.round(46*v);k++)ru(1500+Math.random()*1500,1.6,.075,.045,.002,'bandpass',.05+Math.random()*2.2*(.4+.6*Math.random()));ru(800,.6,.05*v,2.2,.3)}
 else if(tipo==='ohh'){for(const f of[190,240,285])tono(f,.9,.035,'sawtooth',f*.72)}
 else if(tipo==='pajaro'){const f=2600+Math.random()*1800,n=2+(Math.random()*4|0);for(let k=0;k<n;k++)tono(f*(1+Math.random()*.15),.07,.014,'sine',f*(1.2+Math.random()*.3),k*.13)}}catch(e){}}
// ---- ficha (al llegar) y resultado
const GJ_DATOS=[['📍','<b>Dónde:</b> Real Aero Club de Vigo, en la Avenida do Aeroporto (Peinador), pegado a la pista del aeropuerto.'],
 ['⛳','<b>El campo:</b> 9 hoyos de par 35 (70 a dos vueltas), estrecho y con muchos fuera de límites. Uno de los campos más antiguos de Galicia.'],
 ['🎯','<b>Para practicar:</b> cancha de prácticas con 12 puestos cubiertos, putting green y zona de approach.'],
 ['🦆','<b>Laguna de Mol:</b> junto a la casa club, con su piscina, el restaurante y las pistas de tenis y pádel.'],
 ['✈️','<b>Lo curioso:</b> juegas viendo despegar y aterrizar los aviones de Peinador.'],
 ['🚗','<b>Cómo llegar:</b> por la Avenida do Aeroporto (N-556), en coche o en bus de Vitrasa hasta el aeropuerto. Para jugar de visitante hay que reservar.']];
function gjSel(){return `<div class="opt">Modo</div><div class="sel sm">${Object.entries(GJ_MODOS).map(([k,v])=>`<button data-m="${k}" class="${GJD.modo===k?'on':''}">${v.ico} ${v.n}<small>${v.sub}</small></button>`).join('')}</div>
 <div class="opt">Dificultad</div><div class="sel sd"><button data-d="facil" class="${gjFacil()?'on':''}">Fácil<small>impacto automático y línea del putt</small></button><button data-d="pro" class="${gjFacil()?'':'on'}">Pro<small>tres toques, sin línea, monedas ×1,5</small></button></div>`}
function gjProg(){const m=GJD.mejor;const f=k=>m[k]==null?'—':(k==='prac'||k==='bandera'?m[k]+' ptos':k==='torneo'?m[k]+'.º':m[k]+' golpes ('+gjPar(m[k]-(k==='9'?35:12))+')');return `<div class="prog">🏆 Récords: torneo <b>${f('torneo')}</b> · 9 hoyos <b>${f('9')}</b> · 3 hoyos <b>${f('3')}</b> · más cerca <b>${f('bandera')}</b> · prácticas <b>${f('prac')}</b></div>`}
const gjPar=d=>d===0?'par':d>0?'+'+d:String(d);
function gjCab(){return `<div class="cab"><span class="av">✈️</span><div class="ban"><i></i></div><span class="sello">REAL AERO CLUB DE VIGO · GOLF</span></div>`}
function gjFicha(modo){const fin=modo==='fin';GJ.ficha=true;let cuerpo;
 if(!fin)cuerpo=`<h2>⛳ Golf en Peinador</h2><p class="sub">Vigo · Real Aero Club, junto al aeropuerto</p>${gjSel()}${gjProg()}<ul>${GJ_DATOS.map(d=>`<li><i>${d[0]}</i><span>${d[1]}</span></li>`).join('')}</ul>
  <p class="sub" style="font-size:12px;margin:8px 0 0">◀ ▶ apuntar (Mayús: fino) · ▲ ▼ palo · Espacio: empieza el swing y otra vez fija la fuerza (en Pro, una tercera al pasar por la raya blanca) · Q E W S efecto · V vista</p>
  <div class="acc"><button class="no">Ahora no</button><button class="go">⛳ ¡A jugar!</button></div>`;
 else{const R=GJ.res;cuerpo=`<h2>${R.titulo}</h2><p class="sub">Real Aero Club de Vigo · ${R.modoN}</p><div class="res">${R.marc}<small>${R.sub}</small></div>${R.tabla||''}
  <ul>${R.lineas.map(l=>`<li><i>${l[0]}</i><span>${l[1]}</span></li>`).join('')}</ul>${R.gana?`<div class="gana">${R.gana}</div>`:''}${gjProg()}${gjSel()}
  <div class="acc"><button class="no">Salir</button><button class="go">🔁 Otra vuelta</button></div>`}
 GJF.innerHTML=`<div class="c">${gjCab()}<div class="in">${cuerpo}</div></div>`;GJF.hidden=false;
 const el=(q,f)=>GJF.querySelectorAll(q+' button').forEach(b=>b.onclick=()=>{f(b.dataset);gjGuardar();GJF.querySelectorAll(q+' button').forEach(x=>x.classList.toggle('on',x===b))});
 el('.sm',d=>GJD.modo=d.m);el('.sd',d=>GJD.dif=d.d);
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
// ---- cinta: una línea con grosor que siempre mira a la cámara (estela de la bola, trayectoria prevista y línea del putt)
function gjCinta(n,col,op,an,cola){const g=new THREE.BufferGeometry(),pos=new Float32Array(n*6),c=new Float32Array(n*8),ix=[];for(let i=0;i<n;i++){const a=cola?Math.pow(i/(n-1),1.3):Math.sin(Math.min(1,i/(n-1)*1.02)*Math.PI*.5+.35)*(i%2||cola===false?1:.0);for(const s of[0,1])c.set([1,1,1,a],(i*2+s)*4);if(i<n-1){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(c,4));g.setIndex(ix);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,vertexColors:true,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.frustumCulled=false;m.renderOrder=4;m.visible=false;
 const A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),V=new THREE.Vector3();
 return{m,pon(pts,min=an){const N=pts.length;if(N<2){m.visible=false;return}m.visible=true;const cp=pcam.position,at=(t,o)=>{const x=Math.min(N-1.001,t*(N-1)),i=x|0,f=x-i,a=pts[i],b=pts[Math.min(N-1,i+1)];return o.set(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f)};
  for(let i=0;i<n;i++){const t=i/(n-1);at(t,A);at(Math.min(1,t+1/(n-1)),B);at(Math.max(0,t-1/(n-1)),D);D.subVectors(B,D);V.subVectors(cp,A);const d=V.length();D.cross(V).normalize().multiplyScalar(Math.max(GJK*min,d*.0011)*(cola?.35+.65*t:1));pos[i*6]=A.x+D.x;pos[i*6+1]=A.y+D.y;pos[i*6+2]=A.z+D.z;pos[i*6+3]=A.x-D.x;pos[i*6+4]=A.y-D.y;pos[i*6+5]=A.z-D.z}g.attributes.position.needsUpdate=true}}}
// línea del putt pegada al suelo
function gjSuelta2(pts){return pts.map(p=>[p[0],p[1]+GJK*.02,p[2]])}
// ---- golfista: el personaje del juego con polo, gorra y guante; el swing se calcula con las dos manos en el palo (brazos, codos, giro de hombros y cadera)
const GJ_S=.083/1.8;
function gjGolfista(){const g=mkPersonaR({c:{ROPA:0xf4f6f8,ROPA2:0x1f5a8c,PANT:0x26364a,PANT2:0x26364a,ZAP:0xf4f3ee,FRANJA:0x1f5a8c}}),ud=g.userData,s=GJ_S,M=(c,r=.7,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)),az=M(0x1f5a8c);
 {const c=ud.cabeza,a=new THREE.Mesh(new THREE.SphereGeometry(.121*s,24,14,0,Math.PI*2,0,Math.PI*.46),az);a.position.set(-.004*s,.142*s,0);a.scale.set(1.02,.86,.86);c.add(a);const v=new THREE.Mesh(new THREE.CylinderGeometry(.082*s,.082*s,.009*s,24,1,false,0,Math.PI),az);v.scale.set(1,1,1.15);v.position.set(.075*s,.157*s,0);v.rotation.z=-.16;c.add(v)}
 ud.brazos.children.forEach((b,i)=>{const gu=new THREE.Mesh(new THREE.SphereGeometry(.05*s,14,10),i?M(0xf0bf94,.55):M(0xfafafa,.6));gu.scale.set(.95,1.05,.8);gu.position.y=-.29*s;b.userData.codo.add(gu);   // el izquierdo, con guante blanco
  const ho=b.userData.codo.children[1];if(ho&&ho!==gu)ho.visible=true});
 g.scale.setScalar(GJK*1.84/.083);g.traverse(o=>{if(o.isMesh)o.castShadow=true});ud.tronco.rotation.order='ZYX';
 const P=ud.palo=new THREE.Group();g.add(P);const AC_=M(0xcfd5da,.22,{metalness:.9}),NE=M(0x15181c,.3,{metalness:.3}),GR=M(0x1b1d20,.9);
 ud.var=new THREE.Mesh(new THREE.CylinderGeometry(.0065*s,.0045*s,1,8),AC_);P.add(ud.var);const gr=new THREE.Mesh(new THREE.CylinderGeometry(.0135*s,.0105*s,.27*s,10),GR);gr.position.y=.02*s;P.add(gr);
 // cabezas: X = punta (hacia fuera), Y = arriba por la varilla, Z = cara hacia el objetivo
 const H=ud.cab={},cz=()=>{const q=new THREE.Group();P.add(q);return q},E=(q,geo,mt,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,mt);m.position.set(x*s,y*s,z*s);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);q.add(m)};
 H.madera=cz();E(H.madera,new THREE.SphereGeometry(.058*s,24,16),NE,.035,.012,-.035,0,0,0,1.05,.56,.95);E(H.madera,new THREE.BoxGeometry(.1*s,.05*s,.006*s),AC_,.035,.012,.016);
 H.hierro=cz();E(H.hierro,new THREE.BoxGeometry(.078*s,.05*s,.012*s),AC_,.036,.012,0,-.3,0,.12);E(H.hierro,new THREE.CylinderGeometry(.007*s,.007*s,.06*s,8),AC_,0,.03,0);
 H.putter=cz();E(H.putter,new THREE.BoxGeometry(.11*s,.026*s,.022*s),AC_,.03,.004,0);E(H.putter,new THREE.BoxGeometry(.05*s,.02*s,.05*s),NE,.03,.002,-.03);
 return g}
const gjV=()=>new THREE.Vector3(),GJP={a:gjV(),b:gjV(),c:gjV(),d:gjV(),e:gjV(),f:gjV(),q:new THREE.Quaternion(),q2:new THREE.Quaternion(),m:new THREE.Matrix4(),m2:new THREE.Matrix4(),ab:new THREE.Vector3(0,-1,0)};
// brazo i hasta T (metros, marco del golfista): hombro → codo → mano; pista = hacia dónde cae el codo
function gjBrazo(g,i,T,hx,hy,hz){const ud=g.userData,b=ud.brazos.children[i],tr=ud.tronco,l=.31,m=.3,Q=GJP;tr.updateMatrix();Q.m.copy(tr.matrix).invert();const t=Q.a.copy(T).multiplyScalar(GJ_S).applyMatrix4(Q.m).multiplyScalar(1/GJ_S),A=Q.b.copy(b.position).multiplyScalar(1/GJ_S),d=t.sub(A);
 const D=Math.min(d.length(),(l+m)*.998);d.normalize();const a=(l*l-m*m+D*D)/(2*D),h=Math.sqrt(Math.max(0,l*l-a*a)),p=Q.c.set(hx,hy,hz).transformDirection(Q.m);p.addScaledVector(d,-p.dot(d)).normalize();const E=Q.d.copy(d).multiplyScalar(a).addScaledVector(p,h);
 b.quaternion.setFromUnitVectors(Q.ab,Q.e.copy(E).normalize());const f=Q.f.copy(d).multiplyScalar(D).sub(E).normalize().applyQuaternion(Q.q.copy(b.quaternion).invert());b.userData.codo.quaternion.setFromUnitVectors(Q.ab,f)}
// postura: al = ángulo de brazos (0 en la bola, + atrás, − acabando), be = quiebro de muñecas, gi = giro de hombros, fin = 0..1 hacia el final
function gjPostura(g,o){const ud=g.userData,s=GJ_S,Q=GJP,{al,be,gi,fin,B,putt}=o,ben=(putt?.6:.5)*(1-.72*fin),fl=(putt?.12:.24)*(1-.5*fin),dy=.43*2*(1-Math.cos(fl))+.012;
 ud.piernas.position.y=ud.tronco.position.y=(.93-dy)*s;ud.tronco.position.x=-.07*(1-fin)*s;ud.piernas.position.x=-.07*(1-fin)*s;const des=-.09*fin;ud.tronco.position.z=ud.piernas.position.z=des*s;
 ud.piernas.children.forEach((L,i)=>{const rod=L.userData.rod;L.rotation.set((i?-.13:.13)*(putt?.6:1)+(fin*-des*1.05),0,fl+.07*(1-fin)+(i?fin*.12:0));rod.rotation.z=-2*fl-(i?fin*.75:0);const pie=rod.children.find(c=>c.isGroup);if(pie){pie.rotation.z=fl-.07*(1-fin)-(i?fin*.75:0);pie.rotation.x=-L.rotation.x}});ud.piernas.rotation.y=gi*(gi>0?.42:.22);
 ud.tronco.rotation.set(-.1*(fin>0?fin*.6:0)+(putt?0:.05*(1-fin)),gi,-ben);ud.cabeza.rotation.y=fin>.25?(1-fin)*-gi*.9:-gi*.92;ud.cabeza.rotation.z=(putt?-.32:-.26)*(1-fin);
 const M0=Q.v1||(Q.v1=gjV()),G=Q.v2||(Q.v2=gjV()),u=Q.v3||(Q.v3=gjV()),c=Q.v4||(Q.v4=gjV()),SH=Q.v5||(Q.v5=gjV()),pr=Q.v6||(Q.v6=gjV());
 // eje del swing: entre los hombros en la postura inicial; el plano pasa por la bola
 const b0=putt?.6:.5,y0=.93-dy;M0.set(-.07+Math.sin(b0)*.5,y0+Math.cos(b0)*.5,des);u.set(B.x-M0.x,B.y-M0.y,0).normalize();const R=.545;
 const ca=Math.cos(al),sa=Math.sin(al);G.copy(M0).addScaledVector(u,R*ca);G.z+=R*sa;const ba=Math.max(0,ca);G.x+=u.y*.1*ba;G.y-=u.x*.1*ba;
 ud.tronco.updateMatrix();for(let k=0;k<4;k++)for(const i of[1,0]){SH.copy(ud.brazos.children[i].position).applyMatrix4(ud.tronco.matrix).multiplyScalar(1/s);pr.copy(G).sub(SH);const L=pr.length();if(L>.6)G.copy(SH).addScaledVector(pr,.6/L);if(L<.26)G.copy(SH).addScaledVector(pr,.26/L)}
 // el palo: en la bola apunta justo a ella; al girar, sigue el plano con el quiebro de muñecas
 const G0=pr.copy(M0).addScaledVector(u,R);G0.x+=u.y*.1;G0.y-=u.x*.1;const Lc=G0.distanceTo(SH.set(B.x,B.y,0)),k=al+be;SH.sub(G0).normalize();c.copy(SH).multiplyScalar(Math.cos(k));c.z+=Math.sin(k);
 const X=Q.v7||(Q.v7=gjV()),Y=Q.v8||(Q.v8=gjV()),Z=Q.v9||(Q.v9=gjV());Y.copy(c).negate();Z.copy(SH).multiplyScalar(Math.sin(k));Z.z-=Math.cos(k);X.crossVectors(Y,Z);Q.m2.makeBasis(X,Y,Z);
 const P=ud.palo;P.position.copy(G).multiplyScalar(s);P.quaternion.setFromRotationMatrix(Q.m2);ud.var.scale.y=(Lc-.0)*s;ud.var.position.y=-Lc/2*s;for(const n in ud.cab){ud.cab[n].position.y=-Lc*s+.008*s;ud.cab[n].visible=n===o.cab}
 const M1=Q.v10||(Q.v10=gjV());M1.copy(G).addScaledVector(c,-.03);gjBrazo(g,0,M1,.25,-.8,-.5);M1.copy(G).addScaledVector(c,.06);gjBrazo(g,1,M1,-.15,-1,.35+.4*Math.max(0,sa))}
function gjFestejo(g,t){const ud=g.userData,s=GJ_S,k=Math.min(1,t*3),r=Math.abs(Math.sin(t*7))*Math.max(0,1-t/2.2),T=GJP.v11||(GJP.v11=gjV());ud.piernas.position.set(0,.93*s,0);ud.tronco.position.set(0,.93*s,0);ud.piernas.rotation.y=0;ud.piernas.children.forEach((L,i)=>{L.rotation.set(i?-.12:.12,0,.05);L.userData.rod.rotation.z=-.1});
 ud.tronco.rotation.set(0,Math.sin(t*3)*.12,.06-.1*r);ud.cabeza.rotation.set(0,0,.12);T.set(.2,1.55+.38*k+.12*r,.24);gjBrazo(g,1,T,.4,-.6,.6);T.set(.24,.95,-.3);gjBrazo(g,0,T,-.4,-.7,-.4);ud.palo.position.set(.24*s,.95*s,-.3*s);ud.palo.quaternion.setFromEuler(new THREE.Euler(0,0,.35))}
// ---- público del torneo: gente horneada en una sola malla por tipo
function gjPublico(){if(window.LITE||(GJ.modo!=='torneo'&&GJ.modo!=='bandera'))return;try{if(!GJ.pubG){GJ.pubG=[];const C=[[0xc8402f,0x2b3a4c],[0x2f7a4a,0xd8cdb4],[0xe8b93a,0x33373d],[0x3a6ea8,0xc9bfa8]];for(let k=0;k<4;k++){const p=mkPersonaR({mujer:k%2===1,ligero:1,c:{ROPA:C[k][0],ROPA2:C[k][0],PANT:C[k][1],PANT2:C[k][1],PELO:[0x3a2a20,0x7a4e2c,0x1c1714,0xb08a52][k]}}),L=[];
   const ba=p.userData.brazos.children;gjBrazo(p,0,gjV().set(.3,1.2,-.03),0,-1,-.6);gjBrazo(p,1,gjV().set(.3,1.18,.03),0,-1,.6);p.updateMatrixWorld(true);const co=new THREE.Color();
   p.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();const n=g.attributes.position.count,c=new Float32Array(n*3);co.copy(o.material.color);for(let i=0;i<n;i++)c.set([co.r,co.g,co.b],i*3);for(const a in g.attributes)if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.setAttribute('color',new THREE.BufferAttribute(c,3));L.push(g)});GJ.pubG.push(mergeGeometries(L))}}
  const h=GJ.h,F=GC.F,mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),N=[[],[],[],[]],r0=h.g*1.13+GJK*6.5,cu=h.cup;for(let i=0;i<30;i++){const a=(i/30-.5)*3.9+(gcN1(i,h.n)-.5)*.07,r=r0*(1+.05*gcN1(i,7+h.n)),u=F.L+Math.cos(a)*r,v=Math.sin(a)*r;if(Math.abs(v)>F.V-.05||F.bk.some(b=>Math.hypot(u-b[0],v-b[1])<b[2]*1.5))continue;const w=F.xz(u,v);if(gcCercanos(w[0],w[1],(t,d)=>d<GJK*.8))continue;N[(gcN1(i,31)*3.99)|0].push(w)}
  GJ.pub=[];N.forEach((L,k)=>{if(!L.length)return;const im=new THREE.InstancedMesh(GJ.pubG[k].clone(),mt.clone(),L.length);im.castShadow=true;im.frustumCulled=false;im.userData.L=L.map(w=>[w[0],gjY(w[0],w[1]),w[1],Math.atan2(-(cu[1]-w[1]),cu[0]-w[0]),Math.random()*6]);GC.G.add(im);GJ.pub.push(im)});GJ.pubS=0;gjPubPon(0)}catch(e){console.warn('público golf',e)}}
function gjPubPon(t){if(!GJ.pub)return;const o=GJ.obj||(GJ.obj=new THREE.Object3D()),e=GJK*1.76/.083;for(const im of GJ.pub){im.userData.L.forEach((p,i)=>{const s=GJ.pubS>0?Math.max(0,Math.sin(t*9+p[4]))*GJK*.22:0;o.position.set(p[0],p[1]+s,p[2]);o.rotation.set(0,p[3]+Math.sin(t*.6+p[4])*.12,0);o.scale.setScalar(e*(1+.05*Math.sin(p[4])));o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.instanceMatrix.needsUpdate=true}}
// ---- piezas: bola con hoyuelos, sombra, tee, cintas, aro de caída, polvo y golfista
function gjMontar(){const G=new THREE.Group();G.name='golfJuego';scene.add(G);const m=v=>v*GJK;
 const k=document.createElement('canvas');k.width=256;k.height=128;{const x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,128);for(let j=0;j<13;j++)for(let i=0;i<26;i++){const X=(i+(j&1)*.5)*256/26,Y=(j+.5)*128/13,q=x.createRadialGradient(X,Y,0,X,Y,4.2);q.addColorStop(0,'#777');q.addColorStop(1,'#fff');x.fillStyle=q;x.beginPath();x.arc(X,Y,4.2,0,7);x.fill()}}
 const bt=new THREE.CanvasTexture(k);bt.wrapS=THREE.RepeatWrapping;const bola=new THREE.Mesh(new THREE.SphereGeometry(m(.045),28,20),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.32,bumpMap:bt,bumpScale:window.LITE?0:.6,emissive:0xffffff,emissiveIntensity:.1}));bola.castShadow=true;G.add(bola);
 const som=new THREE.Mesh(new THREE.CircleGeometry(m(.12),20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.32,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));som.geometry.rotateX(-Math.PI/2);som.renderOrder=2;G.add(som);
 const tee=new THREE.Mesh(new THREE.CylinderGeometry(m(.02),m(.007),m(.05),10),new THREE.MeshStandardMaterial({color:0xe9d9b0,roughness:.6}));G.add(tee);
 const est=gjCinta(90,0xffffff,.92,.05,true),arc=gjCinta(120,0xfff2b0,.75,.045,false),lp=gjCinta(110,0xf3d21a,.95,.035,false);G.add(est.m,arc.m,lp.m);
 const aro=new THREE.Mesh(new THREE.RingGeometry(.84,1,48),new THREE.MeshBasicMaterial({color:0xf3c81a,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false,depthTest:false,fog:false}));aro.geometry.rotateX(-Math.PI/2);aro.renderOrder=4;G.add(aro);
 const pol=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(m(.02)),new THREE.MeshStandardMaterial({roughness:1}),70);pol.setColorAt(0,new THREE.Color(1,1,1));pol.count=0;pol.frustumCulled=false;G.add(pol);
 const gf=gjGolfista();G.add(gf);Object.assign(GJ,{G,bola,som,tee,est,arc,lp,aro,pol,golfer:gf,part:[]})}
function gjLimpiar(){gcFuera();GJ.pub=null;if(!GJ.G)return;scene.remove(GJ.G);GJ.G.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const q of[].concat(o.material||[])){if(q.bumpMap)q.bumpMap.dispose();q.dispose()}});GJ.G=null}
// terrones, arena, hojas o agua que saltan
function gjPolvo(x,y,z,col,n,f,dx=0,dz=0){for(let i=0;i<n&&GJ.part.length<70;i++){const a=Math.random()*6.28,r=Math.random();GJ.part.push({x,y,z,vx:Math.cos(a)*f*r*.5+dx*f*Math.random(),vz:Math.sin(a)*f*r*.5+dz*f*Math.random(),vy:f*(.5+Math.random()*.8),t:0,T:.7+Math.random()*.6,s:.5+Math.random()*1.4,c:col[(Math.random()*col.length)|0],a})}}
function gjPolvoTick(dt){const I=GJ.pol,o=GJ.obj||(GJ.obj=new THREE.Object3D()),c=new THREE.Color();let k=0;GJ.part=GJ.part.filter(p=>(p.t+=dt)<p.T);for(const p of GJ.part){p.vy-=GJG*dt;p.x+=p.vx*dt*GJK;p.y+=p.vy*dt*GJK;p.z+=p.vz*dt*GJK;o.position.set(p.x,p.y,p.z);o.rotation.set(p.a+p.t*9,p.t*7,p.a);o.scale.setScalar(p.s*(1-p.t/p.T*.7));o.updateMatrix();I.setMatrixAt(k,o.matrix);I.setColorAt(k,c.setHex(p.c));k++}I.count=k;if(k){I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}
const GJ_COL={tierra:[0x5d7f36,0x6b4a2a,0x49682c],arena:[0xe6d6ae,0xd2bd8c,0xf2e8cc],hoja:[0x4d7a2c,0x6b9440,0x39601f],agua:[0xcfe6f2,0xffffff,0x9cc4d8]};
// ---- empezar, hoyo, terminar
function gjEmpezar(){if(!PEI.golf||!driving)return;GJ.H=gjHoyos();GJ.modo=GJ_MODOS[GJD.modo]?GJD.modo:'9';const M=GJ.M=GJ_MODOS[GJ.modo];gjLimpiar();gjMontar();
 Object.assign(GJ,{on:true,golpes:[],hi:0,lista:M.hoyos||[],t:0,claT:0,clave:'',cae:null,arp:null,lpp:null,fie:0,pubS:0,hiA:null,mapT:0,msgT:0,vista:false,sw:null,m:{f:0,p:0,pw:0},ef:{x:0,y:0},espera:0,tras:null,prac:null,riv:null,cer:null,stat:{agua:0,fuera:0,bunker:0,calles:0,salidas:0,greens:0,putts:0,largo:0,cerca:null}});
 GJ.k={l:0,r:0,fino:0};for(const k in keys)keys[k]=false;P.v=0;GJ.prevPie=MODO==='pie'&&persona.visible;if(GJ.prevPie)persona.visible=false;if(GJ.mk)GJ.mk.visible=false;
 // de noche no se ve la bola: si es tarde, se juega por la mañana; al salir vuelve la hora que era
 if(!GJ.prevCielo){GJ.prevCielo={modo:CIELO.modo,h:CIELO.h,t:TIEMPO.modo};const h=((CIELO.h%24)+24)%24;CIELO.modo='golf';CIELO.h=h>8.6&&h<19.2?h:9.8;CIELO.txt='';if(TIEMPO.W.rain>.2||TIEMPO.W.fog>.3)TIEMPO.modo='despejado';try{cielo(0)}catch(e){}}
 document.body.classList.add('bkg','gjg');GJH.hidden=false;GJD.partidas++;gjGuardar();gjE('.tab').className='tab';gjE('.tab').innerHTML='';
 if(GJ.modo==='torneo')GJ.riv=GJ_RIVALES.map(([n,k])=>({n,h:GJ9.map(i=>{const par=GJ.H[i].par,x=k+gjGauss()*.62;return Math.max(-2,Math.min(3,Math.round(x)))*(par===3&&x<-1.5?.5:1)|0})}));
 if(GJ.modo==='prac'){const R=GOLF.campo_practicas,tm=(R.t[0]+R.t[1])/2,s0=R.marquesina_s[1]-.03,far=R.s[1]+.12,H={n:10,par:4,m:250,prac:true,pts:[[tm,s0],[tm,far]],g:.1,gT:[tm,far],b:[],ini:.02,L:s0-far,mas:R.dianas.map(d=>[d[0],d[1],.1,d[2]])};H.tee=gjW(tm,s0);H.cup=gjW(tm,far);GJ.h=H;gcHoyo(H);
  GJ.prac={bolas:M.bolas,hechas:0,pts:0,mejor:0,tee:gjW(tm,s0-.02)};gjMar([['PRÁCTICAS','🎯','h'],['BOLAS',M.bolas,'go'],['PUNTOS',0,'to'],['MEJOR','0 m','me']]);
  gjViento(.5);GJ.ang=gjAng(-PED.E[0],-PED.E[1]);GJ.palo=0;gjColoca(...GJ.prac.tee,'salida');GJ.cam.ini=false;gjInfo();gjMapaIni();gjMsg('Cancha de prácticas','15 bolas · apunta a las banderas',1.8)}
 else if(GJ.modo==='bandera'){GJ.cer={i:0,pts:0,mejor:null};gjMar([['MÁS CERCA','📍','h'],['TIRO','1/6','go'],['METROS',0,'me'],['PUNTOS',0,'to']]);gjTiro(0)}
 else{gjMar([['HOYO',1,'h hn'],['PAR',4,'pa'],['METROS',0,'me'],['GOLPES',0,'go'],['TOTAL','E','to']]);gjHoyo(0)}
 try{gtvEv('minijuego/golf-'+GJ.modo,'Golf Peinador '+GJ.modo)}catch(e){}}
const gjMar=L=>{gjE('.mar').innerHTML=L.map(([a,b,c])=>`<div class="${c[0]==='h'?'h':''}"><small>${a}</small><b class="${c}">${b}</b></div>`).join('')};
const gjSet=(c,v)=>{const e=gjE('.mar .'+c);if(e)e.textContent=v};
function gjViento(f=1){const v=Math.random()<.15?0:f*(1+Math.random()*6),a=Math.random()*Math.PI*2;GJ.viento={v,a,x:Math.cos(a)*v,z:-Math.sin(a)*v}}
const GJ_CONSEJO={1:'Par 5 largo: driver a la calle y otra madera; en tres golpes estás en green.',2:'Par 3 con búnker delante: mejor pasarse un poco que quedarse corto.',3:'Tres búnkeres defienden el green. Busca el centro.',4:'De vuelta al oeste: deja la salida en la calle y ataca con un hierro corto.',5:'El par 4 más largo del campo. Si dudas, coge un palo más.',6:'Corto y goloso: con un hierro a la calle basta.',7:'Búnkeres a los dos lados del green: entra alto y frena.',8:'El más corto de los pares 4. ¿Te atreves con el driver?',9:'Último hoyo, par 3 corto. A por la bandera.'};
function gjRotulo(a,b,c){const r=gjE('.rot');r.querySelector('i').textContent=a;r.querySelector('b').textContent=b;r.querySelector('span').textContent=c;r.classList.add('on')}
function gjHoyo(i){GJ.hi=i;const h=GJ.H[GJ.lista[i]];GJ.h=h;GJ.gol=0;gjViento();gcHoyo(h);gjPublico();
 const te=h.tee,tg=h.dobla||h.cup;GJ.ang=gjAng(tg[0]-te[0],tg[1]-te[1]);gjColoca(te[0],te[1],'salida');gjAutoPalo();
 gjSet('hn',h.n);gjSet('pa',h.par);gjSet('me',h.m);gjSet('go',0);gjTotal();gjMapaIni();gjTabla();gjRotulo(h.n,`Par ${h.par} · ${h.m} m`,GJ_CONSEJO[h.n]||'');GJ.fase='intro';GJH.classList.add('pres');GJ.introT=0;GJ.cam.ini=false;gjInfo()}
// «más cerca»: seis tiros desde la calle de otros tantos hoyos
function gjTiro(i){const[k,d]=GJ.M.tiros[i],h=GJ.H[k];GJ.cer.i=i;GJ.h=h;GJ.gol=0;gjViento(.8);gcHoyo(h);gjPublico();const F=GC.F,tee=h.par===3,u=F.cup[0]-d*GJK,p=tee?h.tee:F.xz(u,F.vc(Math.max(0,u)));GJ.ang=gjAng(h.cup[0]-p[0],h.cup[1]-p[1]);gjColoca(p[0],p[1],tee?'salida':'calle');gjAutoPalo();const D=Math.round(gjAlHoyo());   // en los pares 3, desde la salida
 gjSet('go',(i+1)+'/'+GJ.M.tiros.length);gjSet('me',D);gjSet('to',GJ.cer.pts);gjMapaIni();gjMsg(D+' m','a la bandera del '+h.n,1.7);GJ.cam.ini=false;gjInfo()}
function gjColoca(x,z,lie){const y=gjY(x,z);GJ.b={x,z,y,vx:0,vy:0,vz:0,st:'quieta',lie:lie||gjLie(x,z),t:0,ox:x,oz:z,oy:y,rx:0};if(GJ.b.lie==='fuera'||GJ.b.lie==='agua')GJ.b.lie='rough';GJ.fase='apunta';GJ.m={f:0,p:0,pw:0};GJ.sw=null;GJ.ef={x:0,y:0};GJ.tr=[];GJ.ideal=undefined;GJ.clave='';GJ.org={x,z,y,ang:null};GJ.fie=0;gjE('.med').classList.add('off');gjE('.n').hidden=true;gjE('.dat').classList.remove('on');gjParche()}
function gjParche(){const b=GJ.b,h=GJ.h;if(!GC.G)return;const c=h.cup,d=Math.hypot(c[0]-b.x,c[1]-b.z)/GJK;if(!h.prac&&d<34)gcParche((c[0]+b.x)/2,(c[1]+b.z)/2,GJK*Math.max(24,d*1.25+17));else{const[dx,dz]=gjDir(GJ.ang);gcParche(b.x+dx*GJK*7,b.z+dz*GJK*7,GJK*36)}GJ.parA=GJ.ang}
function gjTotal(){let d=0;for(const g of GJ.golpes)d+=g.g-g.par;gjSet('to',d===0?'E':d>0?'+'+d:String(d))}
function gjAlHoyo(){const b=GJ.b,c=GJ.h.cup;return Math.hypot(c[0]-b.x,c[1]-b.z)/GJK}
function gjAutoPalo(){const b=GJ.b;if(!b)return;if(GJ.modo==='prac'){GJ.palo=0;return}const d=gjAlHoyo(),lie=b.lie;
 if(lie==='green'||(lie==='antegreen'&&d<14)){GJ.palo=8;return}let k=7;
 for(let i=7;i>=0;i--){if(GJ_PALOS[i].d*gjFac(GJ_PALOS[i],lie)>=d*.97){k=i;break}k=i}
 if(k===0&&lie!=='salida')k=1;if(k===0&&GJ.h.par>3&&d<235)k=1;if(lie==='bunker'&&k<3)k=3;GJ.palo=k}
function gjCambiaPalo(d){if(!GJ.on||GJ.fase!=='apunta'||GJ.m.f)return;let k=GJ.palo+d;k=Math.max(0,Math.min(GJ_PALOS.length-1,k));if(k===0&&GJ.b.lie!=='salida'&&GJ.modo!=='prac')k=1;GJ.palo=k;if(k===8)GJ.ef={x:0,y:0};GJ.ideal=undefined;GJ.clave='';gjInfo()}
function gjMsg(t,s='',d=1.2){const m=gjE('.msg');m.innerHTML=t+(s?`<small>${s}</small>`:'');m.classList.add('on');GJ.msgT=d}
function gjInfo(){const b=GJ.b,p=GJ_PALOS[GJ.palo],L=GJ_LIE[b.lie]||GJ_LIE.rough,W=GJ.viento,f=gjFac(p,b.lie),ap=GJ.fase==='apunta',putt=p.c==='P',E=GJ.ef;
 gjE('.inf .p i').textContent=p.c;gjE('.inf .p b').textContent=p.n;gjE('.inf .p span').textContent=putt?`medidor hasta ${Math.round(gjMaxPutt())} m`:`vuela ${Math.round(p.d*f)} m`;
 const l=gjE('.inf .l').children;l[0].textContent=`${L.ic} ${L.n}`;l[1].textContent=f<.995&&!putt?Math.round(f*100)+' %':'';let c='';
 if(GJ.modo!=='prac'){const D=gjAlHoyo(),q=GJ.h.cup,dh=(gjY(q[0],q[1])-b.y)/GJK;if(putt){c=Math.abs(dh)<.04?'Casi llano.':dh>0?`Cuesta arriba: ${Math.round(dh*100)} cm. Dale más.`:`Cuesta abajo: ${Math.round(-dh*100)} cm. Suave.`}
  else{const u=[(q[0]-b.x)/GJK/D,(q[1]-b.z)/GJK/D],fr=W.x*u[0]+W.z*u[1],la=-W.x*u[1]+W.z*u[0],j=Math.round(D+dh*.9-fr*D*.007);if(Math.abs(j-D)>=2)c=`Juega como ${j} m`+(Math.abs(dh)>1?dh>0?', green en alto':', green más abajo':'')+'.';if(Math.abs(la)>1.5)c+=` Viento hacia la ${la>0?'derecha':'izquierda'}.`;if(b.lie==='bunker')c=(D<60?'Sand wedge y con ganas: la arena frena.':'Desde la arena, primero sal.');else if(b.lie==='rough'&&!c)c='Del rough sale más corta y con menos efecto.'}}
 gjE('.inf .c').textContent=c.trim();gjE('.mapa .w span').innerHTML=W.v?`<b>${W.v.toFixed(1)}</b> m/s`:'En calma';gjE('.mapa .w i').style.transform=`rotate(${W.v?-(W.a-GJ.ang)*180/Math.PI:0}deg)`;gjE('.mapa .w i').style.opacity=W.v?1:.25;
 const e=gjE('.efe');e.style.display=putt||!ap?'none':'';e.querySelector('i').style.left=50+E.x*36+'%';e.querySelector('i').style.top=50-E.y*36+'%';e.querySelector('span').textContent=(E.x<0?'Curva izq.':E.x>0?'Curva der.':'')+(E.x&&E.y?' · ':'')+(E.y<0?'Frena':E.y>0?'Baja y rueda':'')||'Efecto';
 const T=gjE('.tip');if(ap&&!GJ.m.f)T.innerHTML=`<kbd>◀</kbd><kbd>▶</kbd> apuntar · <kbd>▲</kbd><kbd>▼</kbd> palo · <kbd>Espacio</kbd> swing · ${putt?'':'<kbd>Q E W S</kbd> efecto · '}<kbd>V</kbd> vista`;else if(GJ.fase==='intro')T.innerHTML='<kbd>Espacio</kbd> saltar';else if(!GJ.m.f)T.textContent='';
 for(const q of['.bG'])gjE(q).style.visibility='visible'}
// clasificación del torneo tras el hoyo i
function gjTabla(gr){const T=gjE('.tab');if(!GJ.riv){T.innerHTML='';return[]}const n=GJ.golpes.length,yo=GJ.golpes.reduce((a,g)=>a+g.g-g.par,0),L=[...GJ.riv.map(r=>({n:r.n,d:r.h.slice(0,n).reduce((a,b)=>a+b,0)})),{n:'Tú',d:yo,yo:1}].sort((a,b)=>a.d-b.d||(a.yo?-1:b.yo?1:0));let pos=0;L.forEach((r,i)=>{if(!i||r.d!==L[i-1].d)pos=i+1;r.pos=pos});
 T.className='tab'+(gr?' gr':'');const k=L.findIndex(r=>r.yo),V=gr?L:L.filter((r,i)=>i<3||Math.abs(i-k)<2);T.innerHTML=`<p>${gr?'Torneo de Peinador · tras '+n+(n===1?' hoyo':' hoyos'):'Torneo'}</p>`+V.map(r=>`<div class="${r.yo?'yo':''}"><span>${r.pos}</span><span>${r.n}</span><b class="${r.d<0?'bj':''}">${r.d===0?'E':r.d>0?'+'+r.d:r.d}</b></div>`).join('');return L}
function gjTerminar(motivo){if(!GJ.on)return;GJ.on=false;document.body.classList.remove('gjg');if(!(typeof BK!=='undefined'&&BK.on))document.body.classList.remove('bkg');GJH.hidden=true;GJH.classList.remove('pres');gjE('.rot').classList.remove('on');gjE('.pin').hidden=true;
 const L=motivo==='fin'&&GJ.riv?gjTabla():null;gjLimpiar();if(GJ.prevCielo){CIELO.modo=GJ.prevCielo.modo;CIELO.h=GJ.prevCielo.h;TIEMPO.modo=GJ.prevCielo.t;CIELO.txt='';GJ.prevCielo=null;try{cielo(0)}catch(e){}}
 if(GJ.prevPie)persona.visible=true;GJ.prevPie=false;camInit=false;GJ.cerca=true;let gana='';const ok=motivo==='fin',x=gjFacil()?1:1.5,paga=n=>{n=Math.round(n*x);if(n>0){try{taxiMon(n)}catch(e){}gana=`🪙 +${n} monedas`}},S=GJ.stat;
 if(GJ.modo==='prac'){const Q=GJ.prac,rec=Q.pts>(GJD.mejor.prac||0);if(ok&&rec)GJD.mejor.prac=Q.pts;if(ok)paga(Math.floor(Q.pts/2));
  GJ.res={titulo:ok?'🎯 ¡Cubo terminado!':'🎯 Prácticas abandonadas',modoN:'Cancha de prácticas',marc:`<div class="p" style="color:#2f8a4a">${Q.pts}</div>`,sub:'puntos'+(rec&&ok&&Q.pts?' · 🏆 ¡nuevo récord!':''),
   lineas:[['🏌️',`${Q.hechas} bolas · la más larga ${Math.round(Q.mejor)} m`],['🎯','Cerca de una bandera: 100 m = 1, 150 m = 2, 200 m = 3, 250 m = 4 puntos (a menos de 5 m, el doble)']],gana}}
 else if(GJ.modo==='bandera'){const C=GJ.cer,rec=C.pts>(GJD.mejor.bandera||0);if(ok&&rec)GJD.mejor.bandera=C.pts;if(ok)paga(C.pts/12);
  GJ.res={titulo:ok?'📍 ¡Seis tiros!':'📍 Reto abandonado',modoN:'Más cerca',marc:`<div class="p" style="color:#2f8a4a">${C.pts}</div>`,sub:'puntos'+(rec&&ok&&C.pts?' · 🏆 ¡nuevo récord!':''),lineas:[['📍',C.mejor==null?'Ninguna bola en green':`Tu mejor tiro, a ${C.mejor.toFixed(1)} m`],['🎯','Hasta 100 puntos por tiro, según lo cerca que quede. Embocar vale 250']],gana}}
 else{const G_=GJ.golpes,tot=G_.reduce((a,g)=>a+g.g,0),par=G_.reduce((a,g)=>a+g.par,0),d=tot-par,comp=ok&&G_.length===GJ.lista.length;let pos=null,rec=false;
  if(comp){if(GJ.modo==='torneo'){pos=L.find(r=>r.yo).pos;rec=GJD.mejor.torneo==null||pos<GJD.mejor.torneo;if(rec)GJD.mejor.torneo=pos;if(GJD.mejor['9']==null||tot<GJD.mejor['9'])GJD.mejor['9']=tot;paga([150,90,60,40,25,15,10,5][pos-1]||5)}
   else{const k=GJ.modo;rec=GJD.mejor[k]==null||tot<GJD.mejor[k];if(rec)GJD.mejor[k]=tot;paga(Math.max(3,(k==='9'?40:14)-d*(k==='9'?3:2)))}if(rec)gana+=' · 🏆 ¡nuevo récord!'}
  const cls=g=>g.g<g.par?'bi':g.g>g.par?'bo':'';
  let tabla=G_.length?`<table><tr><th>HOYO</th>${G_.map(g=>`<th>${g.n}</th>`).join('')}<th>TOT</th></tr><tr><th>PAR</th>${G_.map(g=>`<td>${g.par}</td>`).join('')}<td>${par}</td></tr><tr><th>TÚ</th>${G_.map(g=>`<td class="${cls(g)}">${g.g}</td>`).join('')}<td>${tot}</td></tr></table>`:'';
  if(comp&&L)tabla+=`<table>${L.map(r=>`<tr${r.yo?' style="background:#e3f4da"':''}><td>${r.pos}.º</td><td style="text-align:left">${r.n}</td><td class="${r.d<0?'bi':r.d>0?'bo':''}">${r.d===0?'E':r.d>0?'+'+r.d:r.d}</td></tr>`).join('')}</table>`;
  GJ.res={titulo:!comp?'⛳ Vuelta abandonada':pos===1?'🏆 ¡Ganas el torneo!':pos&&pos<4?'🥉 ¡Al podio!'.replace('🥉',pos===2?'🥈':'🥉'):d<0?'🏆 ¡Bajo par!':d===0?'👏 ¡Al par!':'⛳ Vuelta terminada',modoN:GJ_MODOS[GJ.modo].n+(gjFacil()?' · Fácil':' · Pro'),
   marc:pos?`<div class="p">${pos}.º</div>`:`<div class="p">${tot} <span style="opacity:.45;font-size:22px">golpes</span></div>`,sub:G_.length?(pos?tot+' golpes · ':'')+`${gjPar(d)} · par ${par}`:'',tabla,
   lineas:[['🟩',`Calles cogidas desde la salida: ${S.calles}/${S.salidas}`],['⛳',`Greens: ${S.greens} · putts: ${S.putts}`],['🏌️',`Golpe más largo: ${Math.round(S.largo)} m`],['💧',`Agua: ${S.agua} · fuera de límites: ${S.fuera} · búnkeres: ${S.bunker}`]],gana}}
 gjGuardar();if(motivo!=='salir')gjFicha('fin')}
window.golfSalir=()=>{gjTerminar('salir');GJF.hidden=true;GJ.ficha=false};
window.golfT={st:()=>GJ,campo:()=>GC,datos:()=>GJD,ir:()=>golfIr(),empezar:m=>{if(m)GJD.modo=m;gjEmpezar()},hoyo:i=>gjHoyo(i),fin:()=>gjTerminar('menu'),ficha:()=>gjFicha('intro'),lie:(x,z)=>gjLie(x,z),palos:GJ_PALOS};
// ---- swing: 1.er toque empieza, 2.º fija la fuerza (o mantener y soltar) y, en Pro, el 3.º marca el impacto
function gjPulsa(){if(!GJ.on)return;const m=GJ.m;if(GJ.fase==='intro'){gjFinIntro();return}if(GJ.fase==='bola'||GJ.fase==='fin'){GJ.rapido=true;return}if(GJ.fase!=='apunta')return;
 if(m.f===0){GJ.m={f:1,p:0,pw:0,t0:GJ.t};gjE('.med').classList.remove('off');gjE('.n').hidden=true;gjE('.f i').className='';gjE('.tip').innerHTML='Otra vez (o suelta) para fijar la fuerza';GJ.vista=false;gjInfo()}
 else if(m.f===1)gjFija();else if(m.f===2&&!gjFacil()&&m.err==null){const T=.5+.25*m.pw,q=m.p/m.pw*T;m.err=Math.abs(q)<.022?0:Math.max(-1,Math.min(1,-(q-Math.sign(q)*.022)/.12));const n=gjE('.n');n.hidden=false;n.style.left=10+m.p/1.1*90+'%'}}
function gjSuelta(){GJ.rapido=false;if(GJ.on&&GJ.m.f===1&&GJ.t-GJ.m.t0>.3)gjFija()}
function gjFija(){const m=GJ.m;m.pw=Math.max(.03,m.p);m.f=2;m.t=0;gjSnd('swing',gjPutter()?.12:.5+m.pw*.7);if(!gjFacil())gjE('.tip').innerHTML='¡Ahora, al pasar por la raya blanca!'}
function gjGolpe(pw,err){const b=GJ.b,p=GJ_PALOS[GJ.palo],lie=b.lie,L=GJ_LIE[lie]||GJ_LIE.rough,putt=p.c==='P';b.ox=b.x;b.oz=b.z;b.oy=b.y;b.olie=lie;GJ.org={x:b.x,z:b.z,y:b.y,ang:GJ.ang};GJ.gol++;b.t=0;b.maxH=0;b.primero=null;GJ.tr=[[b.x,b.y,b.z]];GJ.rapido=false;GJ.sw={t:0,pw,putt};GJ.m={f:0,p:0,pw:0};GJ.fase='bola';GJ.cam.plano='';
 if(GJ.modo==='prac'){GJ.prac.hechas++;gjSet('go',GJ.prac.bolas-GJ.prac.hechas)}else if(GJ.modo!=='bandera')gjSet('go',GJ.gol);if(GJ.lista.length&&lie==='salida'&&GJ.h.par>3)GJ.stat.salidas++;gjE('.tip').textContent='';setTimeout(()=>{if(GJ.on&&!GJ.m.f)gjE('.med').classList.add('off')},700);
 if(putt){const v=gjVPutt(pw*gjMaxPutt()),a=GJ.ang-err*.02+(gjFacil()?0:gjGauss()*.003),[dx,dz]=gjDir(a);Object.assign(b,{vx:dx*v,vz:dz*v,vy:0,st:'rueda',bs:0});b.pl=null;gjSnd('putt',.5+pw*.6);if(GJ.lista.length)GJ.stat.putts++;gjInfo();return}
 // el lie y pasarse del 100 % añaden error
 err+=gjGauss()*(p.sp*(gjFacil()?5:3.4)+(lie==='rough'?.12:lie==='bunker'?.12:0))+(pw>1?(pw-1)*(Math.random()<.5?-1:1)*4.5:0);err=Math.max(-1.6,Math.min(1.6,err));const s=gjSalida(Math.min(1.12,pw),err);Object.assign(b,s,{st:'vuelo'});b.vel0=Math.hypot(s.vx,s.vy,s.vz);b.pl=gjPredice(s,GJ.viento);GJ.err=err;
 gjSnd(lie==='bunker'?'bunker':GJ.palo<3?'driver':'hierro',.7+.3*pw);const[dx,dz]=gjDir(GJ.ang);if(lie==='bunker')gjPolvo(b.x,b.y,b.z,GJ_COL.arena,46,4.5,dx,dz);else if(lie!=='salida')gjPolvo(b.x,b.y,b.z,GJ_COL.tierra,lie==='rough'?26:16,3.4,dx*.9,dz*.9);gjInfo()}
// ---- la bola: vuelo, árboles, botes y rodar
function gjBola(dt){const b=GJ.b,W=GJ.viento;b.t+=dt;
 if(b.st==='vuelo'){const n=Math.max(4,Math.ceil(dt/.004)),h=dt/n;for(let i=0;i<n;i++){gjAire(b,h,W);const vh=Math.hypot(b.vx,b.vy,b.vz);b.x+=b.vx*h*GJK;b.y+=b.vy*h*GJK;b.z+=b.vz*h*GJK;
   if(b.t>.12&&!(b.gol>0&&(b.gol-=h)>0)){const q=gcArbol(b.x,b.y,b.z);if(q&&q.q==='tronco'){const nx=b.x-q.t[0],nz=b.z-q.t[1],l=Math.hypot(nx,nz)||1,vn=(b.vx*nx+b.vz*nz)/l;if(vn<0){b.vx-=1.5*vn*nx/l;b.vz-=1.5*vn*nz/l}b.vx*=.55;b.vz*=.55;b.kl=b.kc=0;b.gol=.12;gjSnd('tronco');b.arb=1}
     else if(q&&Math.random()<1-Math.exp(-vh*h*.13)){const k=.25+.4*Math.random();b.vx=b.vx*k+(Math.random()-.5)*4;b.vz=b.vz*k+(Math.random()-.5)*4;b.vy=b.vy*k*.6-1;b.kl=b.kc=0;b.gol=.18;if(!b.arb)gjMsg('🌳 ¡Al árbol!','',.9);b.arb=1;gjSnd('hoja');gjPolvo(b.x,b.y,b.z,GJ_COL.hoja,12,2)}}
   const c=GJ.h.cup,gy=gjY(b.x,b.z);if(!GJ.h.prac&&!b.palo&&Math.hypot(c[0]-b.x,c[1]-b.z)<GJK*.09&&b.y-gy<GJK*2.3){b.palo=1;b.vx*=-.22;b.vz*=-.22;b.vy*=.4;b.kl=0;gjSnd('palo')}
   b.maxH=Math.max(b.maxH,(b.y-b.oy)/GJK);if(b.y<=gy&&b.vy<0){b.y=gy;gjBota();if(b.st!=='rueda'&&b.st!=='vuelo')return;break}}
  gjTraza();if(b.t>16)gjPara();return}
 if(b.st==='rueda'){const sp0=Math.hypot(b.vx,b.vz),n=Math.max(3,Math.ceil(sp0*dt/.035)),h=dt/n;for(let i=0;i<n;i++){const lie=gjLie(b.x,b.z);b.lie=lie;if(lie==='agua'){gjAgua();return}if(lie==='fuera'){gjFuera();return}
   const sp=gjRuedaPaso(b,h,lie);b.y=gjY(b.x,b.z);b.rx+=sp*h/.045;
   if(!GJ.h.prac&&(lie==='green'||lie==='antegreen')){const c=GJ.h.cup,dc=Math.hypot(c[0]-b.x,c[1]-b.z)/GJK;if(dc<.115){const vm=2.05*Math.sqrt(Math.max(0,1-(dc/.118)**2))+.12;if(sp<vm){gjDentro();return}if(!b.labio){b.labio=1;const r=(c[0]-b.x)*b.vz-(c[1]-b.z)*b.vx>0?-1:1,q=r*(.25+.5*Math.random())*dc/.115,cs=Math.cos(q),sn=Math.sin(q),vx=b.vx;b.vx=(vx*cs-b.vz*sn)*.62;b.vz=(vx*sn+b.vz*cs)*.62;gjSnd('putt',.6);gjSnd('ohh')}}else if(dc>.4)b.labio=0}
   if(sp<.035&&b.pend<GJ_LIE[lie].r){gjPara();return}}
  gjTraza();if(b.t>45)gjPara()}}
function gjTraza(){const b=GJ.b,T=GJ.tr,l=T[T.length-1];if(!l||Math.hypot(b.x-l[0],b.y-l[1],b.z-l[2])>GJK*(b.st==='vuelo'?1.2:.15))T.push([b.x,b.y+GJK*.045,b.z]);if(T.length>400)T.shift()}
function gjBota(){const b=GJ.b,lie=gjLie(b.x,b.z);b.lie=lie;if(lie==='agua'){gjAgua();return}if(lie==='fuera'){gjFuera();return}
 const L=GJ_LIE[lie],pri=b.primero==null,hv=Math.hypot(b.vx,b.vz),vy0=b.vy;if(pri){b.primero=lie;b.vuelo=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK}
 if(lie==='bunker'){gjSnd('bunker',.8);gjPolvo(b.x,b.y,b.z,GJ_COL.arena,26,2.6)}else{gjSnd('bota',Math.min(1,-vy0/14));if(pri&&hv>8)gjPolvo(b.x,b.y,b.z,GJ_COL.tierra,7,1.7)}
 // el efecto agarra en el primer y el segundo bote: con mucho retroceso, la bola frena en seco o vuelve
 let f=pri?L.h*(.45+.55*hv/(hv-vy0+1e-6)):lie==='bunker'?.2:.75;const ag=(b.bs||0)*(lie==='green'?1:lie==='antegreen'||lie==='calle'?.6:.15)*(pri?.55:.75),nv=hv*f-ag*Math.min(9,hv*.32+2.4);b.bs=(b.bs||0)*.62;b.kl=b.kc=0;
 const k=nv/(hv||1);b.vx*=k;b.vz*=k;b.vy=-vy0*L.e;
 // el suelo inclinado desvía el bote
 const e=GJK*.6,gx=(gjY(b.x+e,b.z)-gjY(b.x-e,b.z))/(2*e),gz=(gjY(b.x,b.z+e)-gjY(b.x,b.z-e))/(2*e);b.vx-=gx*-vy0*.5;b.vz-=gz*-vy0*.5;
 if(!GJ.h.prac&&lie==='green'){const c=GJ.h.cup;if(Math.hypot(c[0]-b.x,c[1]-b.z)/GJK<.1&&-vy0<16){gjDentro();return}}
 b.st=b.vy<1.3?'rueda':'vuelo';if(b.st==='rueda')b.vy=0}
function gjTrasGolpe(s,f){GJ.espera=s;GJ.tras=f;GJ.fase='fin'}
function gjAgua(){const b=GJ.b;gjSnd('agua');gjPolvo(b.x,b.y,b.z,GJ_COL.agua,40,4.5);GJ.stat.agua++;b.st='quieta';b.hun=1;if(gjSueltoFin(null))return;GJ.gol++;
 let dx=b.ox-b.x,dz=b.oz-b.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;let x=b.x,z=b.z;for(let i=0;i<200;i++){x+=dx*GJK*2;z+=dz*GJK*2;if(gjLie(x,z)!=='agua')break}x+=dx*GJK*2;z+=dz*GJK*2;
 gjMsg('💧 ¡Al agua!','+1 · dejas caer la bola',1.8);if(gjMax())return;gjTrasGolpe(1.8,()=>gjSigue(x,z))}
function gjFuera(){const b=GJ.b;GJ.stat.fuera++;b.st='quieta';if(gjSueltoFin(GJ.modo==='prac'?0:null))return;gjSnd('ohh');GJ.gol++;gjMsg('⛔ Fuera de límites','+1 · repites desde donde estabas',1.8);if(gjMax())return;const x=b.ox,z=b.oz,l=b.olie;gjTrasGolpe(1.8,()=>gjSigue(x,z,l))}
// modos de un solo golpe (prácticas y «más cerca»): puntuar y seguir. d = metros a la bandera o null si se perdió
function gjSueltoFin(d,dentro){if(GJ.modo==='prac'){const b=GJ.b,Q=GJ.prac,D=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK;let pts=0,cual=0;if(d!==null){Q.mejor=Math.max(Q.mejor,D);const[t,s]=gjTS(b.x,b.z);for(const[a,c,v]of GOLF.campo_practicas.dianas){const e=Math.hypot(t-a,s-c)/GJK;if(e<10){const p=(v/50-1)*(e<5?2:1);if(p>pts){pts=p;cual=v}}}}Q.pts+=pts;gjSet('to',Q.pts);gjSet('me',Math.round(Q.mejor)+' m');gjMsg(pts?`🎯 +${pts}`:d===null?'Bola perdida':`${Math.round(D)} m`,pts?`junto a la de ${cual} m`:'',1.2);if(pts)gjSnd('aplauso',.4);
   gjTrasGolpe(1.4,()=>{if(Q.hechas>=Q.bolas){gjTerminar('fin');return}const a=GJ.ang,p=GJ.palo;gjColoca(...Q.tee,'salida');GJ.ang=a;GJ.palo=p;GJ.cam.ini=false;gjInfo()});return true}
 if(GJ.modo==='bandera'){const C=GJ.cer,p=dentro?250:d===null?0:Math.max(0,Math.round(100*Math.pow(Math.max(0,1-d/25),1.25)));C.pts+=p;if(d!==null&&GJ.b.lie==='green'&&(C.mejor==null||d<C.mejor))C.mejor=d;gjSet('to',C.pts);if(!dentro)gjMsg(d===null?'Bola perdida':d.toFixed(1)+' m',`+${p} puntos`,2);if(p>55){gjSnd('aplauso',p/140);GJ.pubS=2.5}
   gjTrasGolpe(dentro?4.2:2.3,()=>{if(C.i+1<GJ.M.tiros.length)gjTiro(C.i+1);else gjTerminar('fin')});return true}return false}
function gjFinHoyo(g,s){GJ.golpes.push({n:GJ.h.n,par:GJ.h.par,g});gjTotal();gjTrasGolpe(s,()=>{const sig=()=>{gjTabla();if(GJ.hi+1<GJ.lista.length)gjHoyo(GJ.hi+1);else gjTerminar('fin')};if(GJ.riv){gjE('.msg').classList.remove('on');gjTabla(true);gjTrasGolpe(3.4,sig)}else sig()})}
function gjMax(){const max=GJ.h.par+5;if(GJ.gol<max)return false;setTimeout(()=>{if(GJ.on)gjMsg('Recoges la bola',`${max+1} golpes`,1.6)},900);gjFinHoyo(max+1,2.6);return true}
function gjDentro(){const b=GJ.b,h=GJ.h,g=GJ.gol,c=h.cup;b.st='dentro';b.t=0;b.x=c[0];b.z=c[1];b.y=gjY(c[0],c[1]);gjSnd('hoyo');GJ.lento=0;const d=g-h.par;
 if(GJ.modo==='bandera'){gjMsg('🎉 ¡Dentro!','+250 puntos',3);gjSnd('aplauso',1);GJ.pubS=4;GJ.fie=.01;gjSueltoFin(0,true);return}
 if(GJ.lista.length){setTimeout(()=>gjSnd('aplauso',d<0?1:d===0?.7:.35),250);GJ.pubS=d<=0?4:1.5;if(d<=0)GJ.fie=.01;gjMsg(g===1?'🎉 ¡Hoyo en uno!':d<=-3?'¡Albatros!':d===-2?'¡Eagle!':d===-1?'¡Birdie!':d===0?'Par':d===1?'Bogey':d===2?'Doble bogey':'+'+d,`${g} golpe${g===1?'':'s'} · par ${h.par}`,3);gjFinHoyo(g,d<=0?3.8:2.6)}}
function gjPara(){const b=GJ.b;b.st='quieta';b.vx=b.vy=b.vz=0;b.y=gjY(b.x,b.z);b.lie=gjLie(b.x,b.z);if(b.lie==='fuera'){gjFuera();return}const d=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK,al=gjAlHoyo(),putt=gjPutter();
 if(!putt)gjDatos();if(gjSueltoFin(al))return;const S=GJ.stat;
 if(b.olie==='salida'&&GJ.h.par>3&&(b.primero==='calle'||b.lie==='calle'||b.lie==='green'))S.calles++;if(b.lie==='green'&&!S['g'+GJ.hi]){S['g'+GJ.hi]=1;S.greens++}if(b.lie==='bunker')S.bunker++;if(!putt)S.largo=Math.max(S.largo,d);
 if(gjMax())return;if(putt)gjMsg(al<1?`A ${Math.round(al*100)} cm`:`A ${al.toFixed(1)} m`,'',1);else{const cl=b.lie==='green'&&al<4;gjMsg(cl?'¡Qué golpe!':b.lie==='green'?'¡En green!':`${Math.round(d)} m`,b.lie==='green'?`a ${al.toFixed(1)} m del hoyo`:`${GJ_LIE[b.lie].n} · quedan ${Math.round(al)} m`,1.5);if(b.lie==='green')gjSnd('aplauso',cl?.8:.35);if(cl)GJ.pubS=2.5}
 gjTrasGolpe(putt?1:1.7,()=>gjSigue(b.x,b.z))}
// ficha del golpe, como en la tele
function gjDatos(){const b=GJ.b,D=gjE('.dat'),t=Math.hypot(b.x-b.ox,b.z-b.oz)/GJK,[dx,dz]=gjDir(GJ.org.ang),lat=(-(b.x-b.ox)*dz+(b.z-b.oz)*dx)/GJK;D.innerHTML=[['Vuelo',Math.round(b.vuelo||t)+' m'],['Total',Math.round(t)+' m'],['Altura',Math.round(b.maxH)+' m'],['Velocidad',Math.round((b.vel0||0)*3.6)+' km/h'],['Desvío',Math.abs(lat)<1?'recta':Math.round(Math.abs(lat))+' m '+(lat>0?'dcha.':'izda.')]].map(([a,c])=>`<span>${a}</span><b>${c}</b>`).join('');D.classList.add('on')}
function gjSigue(x,z,lie){const c=GJ.h.cup,h=GJ.h;let tg=c;if(h.dobla&&GC.F.de(x,z)[0]<GC.F.eje[1][0]-.6)tg=h.dobla;GJ.ang=gjAng(tg[0]-x,tg[1]-z);gjColoca(x,z,lie);gjAutoPalo();gjInfo();GJ.cam.ini=false}
function gjFinIntro(){GJ.fase='apunta';GJH.classList.remove('pres');GJ.cam.ini=false;gjE('.rot').classList.remove('on');gjInfo()}
// ---- plano del hoyo
function gjMapaIni(){const c=gjE('.mapa canvas'),F=GC.F,x=c.getContext('2d'),W=c.width,H=c.height,k=Math.min((H-26)/(F.L+.5),W/(2*F.V)),o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');g.fillStyle='#24381f';g.fillRect(0,0,W,H);
 const w0=F.xz(0,0),w1=F.xz(1,0),w2=F.xz(0,1),s=-(w1[1]-w0[1])*(w2[0]-w0[0])+(w1[0]-w0[0])*(w2[1]-w0[1])>0?1:-1;   // s: hacia qué lado (derecha o izquierda del juego) va v
 GJ.map={c,x,o,k,p:(u,v)=>[W/2+s*v*k,H-15-(u+.12)*k]};g.save();const[a,b]=GJ.map.p(0,0);g.translate(a,b);g.rotate(-Math.PI/2);g.scale(k/GC.ppu,-s*k/GC.ppu);g.drawImage(GC.cv,F.u0*GC.ppu,-F.V*GC.ppu);g.restore();
 const y=GJ.map.o.getContext('2d');if(GC.arb){y.fillStyle='rgba(20,42,14,.8)';for(const L of GC.arb.values())for(const t of L){const[u,v]=F.de(t[0],t[1]);if(u<F.u0||u>F.u1||Math.abs(v)>F.V)continue;const[X,Y]=GJ.map.p(u,v);y.beginPath();y.arc(X,Y,Math.max(2,t[3]*k*.9),0,7);y.fill()}GJ.map.ar=1}}
function gjMapa(){const M=GJ.map;if(!M)return;if(GC.arb&&!M.ar)gjMapaIni();const F=GC.F,x=GJ.map.x,b=GJ.b,pt=(X,Z)=>GJ.map.p(...F.de(X,Z));x.drawImage(GJ.map.o,0,0);
 if(GJ.tr&&GJ.tr.length>1&&GJ.fase!=='apunta'){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();GJ.tr.forEach((p,i)=>x[i?'lineTo':'moveTo'](...pt(p[0],p[2])));x.stroke()}
 const o=pt(b.x,b.z);if(GJ.fase==='apunta'&&GJ.cae){const q=pt(GJ.cae.x,GJ.cae.z);x.strokeStyle='#f3c81a';x.lineWidth=3;x.setLineDash([7,6]);x.beginPath();x.moveTo(...o);x.lineTo(...q);x.stroke();x.setLineDash([]);x.beginPath();x.arc(...q,8,0,7);x.stroke()}
 if(!GJ.h.prac){const c=pt(...GJ.h.cup);x.fillStyle='#d6311f';x.fillRect(c[0]-1.5,c[1]-22,3,22);x.beginPath();x.moveTo(c[0],c[1]-22);x.lineTo(c[0]+16,c[1]-16);x.lineTo(c[0],c[1]-10);x.fill()}
 x.fillStyle='#fff';x.strokeStyle='#10251a';x.lineWidth=2.5;x.beginPath();x.arc(...o,6.5,0,7);x.fill();x.stroke()}
// ---- golfista: dónde está y en qué punto del swing
function gjPose(dt){const b=GJ.b,g=GJ.golfer,p=GJ_PALOS[GJ.palo],putt=p.c==='P',O=GJ.org,ang=O.ang??GJ.ang,ud=g.userData;
 if(GJ.fie>0){GJ.fie+=dt;const c=GJ.h.cup,[dx,dz]=gjDir(ang),r=GJK*2.1,x=c[0]-dx*r-dz*GJK*.8,z=c[1]-dz*r+dx*GJK*.8;g.position.set(x,gjY(x,z),z);g.rotation.y=gjAng(c[0]-x,c[1]-z)+.35;gjFestejo(g,GJ.fie);return}
 const[dx,dz]=gjDir(ang),rx=-dz,rz=dx,esc=g.scale.x*GJ_S,sep=(putt?.43:GJ.palo<2?.93:GJ.palo<4?.84:GJ.palo<6?.76:.68)*esc,gx=O.x-rx*sep,gz=O.z-rz*sep;g.position.set(gx,gjY(gx,gz),gz);g.rotation.y=Math.atan2(-rz,rx);
 const te=GJ.b.olie==='salida'||GJ.b.lie==='salida'&&!GJ.b.olie,B={x:sep/esc-(putt?0:.03),y:(O.y-g.position.y)/esc+(te&&GJ.palo<2?.05:.02)},m=GJ.m,S=GJ.sw,su=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};let q=0,fin=0,al,be,gi;
 if(m.f===1)q=Math.min(1,m.p);else if(m.f===2){const r=m.p/m.pw;q=Math.min(1,m.pw)*(r>.62?1-.04*(1-r):.985*su(Math.max(0,r)/.62))}
 if(putt){al=q*.5;be=0;gi=-al*.35;if(S){const k=su(S.t/.45);al=-(.12+.42*S.pw)*k;gi=.2*k}else if(m.f===2&&m.p<0)al=m.p*.3}
 else{const tp=su(q);al=2.5*(q*.55+.45*tp);be=1.75*Math.pow(q,m.f===2?.55:1.2);gi=-1.5*Math.pow(q,.85);if(m.f===2)gi*=.35+.65*Math.max(0,m.p/m.pw);   // la cadera y los hombros empiezan a bajar antes que las manos
  if(S){const k=1-Math.pow(1-Math.min(1,S.t/.62),2.6),f=.45+.55*Math.min(1,S.pw);al=-2.45*k*f;be=-1.7*su((k-.25)/.75)*f;gi=1.55*k*f;fin=su((k-.2)/.8)*f}
  else if(m.f===2&&m.p<=0){al=m.p*1.5;gi=.12}
  else if(!m.f){const w=Math.sin(GJ.t*1.6)*Math.max(0,Math.sin(GJ.t*.45));al=.05*w;be=.1*w}}
 gjPostura(g,{al,be,gi,fin,B,putt,cab:putt?'putter':GJ.palo<3?'madera':'hierro'})}
// ---- cámara: presentación del hoyo, detrás del jugador, salida, llegada, putt y cazoleta
function gjCam(dt){const b=GJ.b,cam=GJ.cam,m=v=>v*GJK,ang=GJ.org.ang??GJ.ang,[dx,dz]=gjDir(ang),rx=-dz,rz=dx,c=GJ.h.cup,O=GJ.org,wp=GJP.w1||(GJP.w1=gjV()),wl=GJP.w2||(GJP.w2=gjV()),putt=gjPutter(),F=GC.F;let fov=48,kp=4,kl=7,pl='apunta',alto=1.1;
 const pon=(v,x,h,z)=>v.set(x,gjY(x,z)+m(h),z);
 if(GJ.fase==='intro'){pl='intro';const T=GJ.introT/6.2,k=T*T*(3-2*T),u=-.32+k*(F.L-.1),q=F.xz(u,.1*Math.sin(k*3)),w=F.xz(Math.min(F.L,u+.85+.1*k),0),h=20-7*k;const g0=gjY(...F.xz(0,0)),g1=gjY(...F.xz(F.L,0));wp.set(q[0],g0+(g1-g0)*k+m(h),q[1]);wl.set(w[0],gjY(w[0],w[1])+m(1),w[1]);fov=52;kp=kl=30}
 else if(GJ.fie>.0){pl='fiesta';const a=ang+Math.PI-.75+GJ.fie*.12,g=GJ.golfer.position;pon(wp,g.x+Math.cos(a+Math.PI)*m(4.4),1.5,g.z-Math.sin(a+Math.PI)*m(4.4));wl.set((g.x*2+c[0])/3,g.y+m(1.15),(g.z*2+c[1])/3);fov=42;kp=2.5}
 else if(GJ.vista&&GJ.fase==='apunta'){pl='vista';const p=GJ.cae||{x:b.x+dx*m(20),z:b.z+dz*m(20)},D=Math.hypot(p.x-b.x,p.z-b.z)/GJK,h=putt?Math.max(5,D*.9):Math.max(28,D*.34),at=putt?3:h*.8;pon(wp,p.x-dx*m(at),h,p.z-dz*m(at));wl.set(p.x,gjY(p.x,p.z),p.z)}
 else if(GJ.fase==='apunta'||(GJ.fase==='bola'&&b.st!=='dentro'&&!putt&&b.t<.35&&!cam.salida)){ // detrás y un poco a la derecha, con el jugador a la izquierda del cuadro
  if(putt){const D=gjAlHoyo();pon(wp,b.x-dx*m(2.9)+rx*m(.55),1.05,b.z-dz*m(2.9)+rz*m(.55));wl.set(b.x+dx*m(Math.max(3,D*.75)),gjY(b.x+dx*m(D*.6),b.z+dz*m(D*.6))+m(.05),b.z+dz*m(Math.max(3,D*.75)));fov=46;alto=.7}
  else{const D=GJ.modo==='prac'?120:gjAlHoyo(),ce=D<60;pon(wp,b.x-dx*m(4.9)+rx*m(.95),1.75,b.z-dz*m(4.9)+rz*m(.95));const a=Math.min(60,D);wl.set(b.x+dx*m(a),b.y+m(1.2-a*.075)+(ce?(gjY(c[0],c[1])-b.y)*a/D:0)*1,b.z+dz*m(a));fov=50}}
 else if(putt||(b.st==='rueda'&&GJ.sw&&GJ.sw.putt)){const D=gjAlHoyo();if(!GJ.h.prac&&(cam.plano==='hoyo'||b.st==='dentro'||(D<1.7&&b.st==='rueda'&&Math.hypot(b.vx,b.vz)<3.2&&(c[0]-b.x)*b.vx+(c[1]-b.z)*b.vz>0))){pl='hoyo';if(cam.plano!=='hoyo'){const l=Math.hypot(b.vx,b.vz)||1;cam.h=[b.vx/l||dx,b.vz/l||dz]}const[hx,hz]=cam.h;pon(wp,c[0]+hx*m(1.5)-hz*m(.75),.5,c[1]+hz*m(1.5)+hx*m(.75));wl.set((c[0]+b.x)/2,gjY(c[0],c[1])+m(.03),(c[1]+b.z)/2);fov=40;alto=.4}
  else{pl='putt';const k=.2;pon(wp,b.x-dx*m(2.9)+rx*m(.75)-(b.x-O.x)*(1-k),1.15,b.z-dz*m(2.9)+rz*m(.75)-(b.z-O.z)*(1-k));wl.set(b.x+dx*m(.8),b.y,b.z+dz*m(.8));fov=44;alto=.7}}
 else{const Lp=b.pl,largo=Lp&&Lp.T>1.5;if(b.st==='dentro'){pl='hoyo';const h=cam.h||[dx,dz];pon(wp,c[0]+h[0]*m(1.5)-h[1]*m(.75),.7,c[1]+h[1]*m(1.5)+h[0]*m(.75));wl.set(c[0],gjY(c[0],c[1]),c[1])}
  else if(largo&&(cam.plano==='llegada'||b.t>Lp.T*.56||b.arb||b.st!=='vuelo')){pl='llegada';if(cam.plano!=='llegada'){const e=b.arb?{x:b.x,z:b.z}:Lp,gu=[e.x,gjY(e.x,e.z)+m(1),e.z];let mj=null;for(const[a,l,h]of[[13,9,3.2],[13,-9,3.2],[4,15,3.4],[4,-15,3.4],[18,0,4.5],[-14,7,6],[-14,-7,6],[2,3,24]]){const x=e.x+dx*m(a)+rx*m(l),z=e.z+dz*m(a)+rz*m(l),q={x,y:gjY(x,z)+m(h),z};if(gcVe(q,{x:gu[0],y:gu[1],z:gu[2]})&&gcVe(q,{x:gu[0]-dx*m(14),y:gu[1]+m(9),z:gu[2]-dz*m(14)})){mj=q;break}mj=q}cam.fija=mj}
    wp.copy(cam.fija);wl.set(b.x,b.y+m(.1),b.z);const D=wp.distanceTo(wl)/GJK;fov=Math.max(15,Math.min(46,900/Math.max(10,D+8)));kl=16;alto=.6}
  else{pl='salida';if(cam.plano!=='salida'&&!cam.salida)cam.salida=1;const s=Math.min(1,b.t/2.4);wp.set(O.x-dx*m(5.4)+rx*m(1.1),O.y+m(1.9+s*1.2),O.z-dz*m(5.4)+rz*m(1.1));wl.set(b.x,b.y,b.z);const D=wp.distanceTo(wl)/GJK;fov=Math.max(20,50-D*.16);kl=9;if(!largo){pon(wp,b.x-dx*m(6)+rx*m(1),2.4,b.z-dz*m(6)+rz*m(1));kp=2.6;fov=48}}}
 if(GJ.fase==='apunta')cam.salida=0;
 wp.y=Math.max(wp.y,gjY(wp.x,wp.z)+m(Math.min(alto,1.1)*.75));
 const corte=!cam.ini||(cam.plano!==pl&&(pl==='llegada'||pl==='hoyo'||pl==='fiesta'||pl==='vista'||cam.plano==='vista'||cam.plano==='intro'||cam.plano==='llegada'));cam.plano=pl;
 if(corte){cam.p.copy(wp);cam.l.copy(wl);cam.fov=fov;cam.ini=true}else{cam.p.lerp(wp,1-Math.exp(-dt*kp));cam.l.lerp(wl,1-Math.exp(-dt*kl));cam.fov+=(fov-cam.fov)*(1-Math.exp(-dt*5))}
 // cámara al hombro: respira un poco
 const j=pl==='intro'?0:m(.012);pcam.position.set(cam.p.x+Math.sin(GJ.t*.9)*j,cam.p.y+Math.sin(GJ.t*1.3)*j,cam.p.z+Math.cos(GJ.t*.7)*j);pcam.lookAt(cam.l);pcam.fov=cv.clientWidth<cv.clientHeight?Math.min(75,cam.fov*1.4):cam.fov;pcam.updateProjectionMatrix();
 {const Wt=TIEMPO.W;FOG.far=34*(1-.7*Wt.fog)*(1-.3*Wt.rain);FOG.near=8*(1-.85*Wt.fog)}}
// ---- cada fotograma jugando
function gjUpdate(dt){dt=Math.min(dt,.05);const b0=GJ.b;if(!b0||!GJ.G)return;const m=v=>v*GJK,D0=GJ.h.prac?99:gjAlHoyo();
 // a cámara lenta cuando el putt se acerca al hoyo; deprisa si mantienes pulsado
 let el=1;if(b0.st==='rueda'&&D0<.8&&gjPutter()&&!GJ.h.prac){const v=Math.hypot(b0.vx,b0.vz),c=GJ.h.cup;if(v>.15&&(c[0]-b0.x)*b0.vx+(c[1]-b0.z)*b0.vz>0)el=.42}GJ.lento=el;GJ.t+=dt;
 if(GJ.msgT>0){GJ.msgT-=dt;if(GJ.msgT<=0)gjE('.msg').classList.remove('on')}if(GJ.pubS>0)GJ.pubS-=dt;
 if(GJ.espera>0){GJ.espera-=dt*(GJ.rapido?3:1);if(GJ.espera<=0&&GJ.tras){const f=GJ.tras;GJ.tras=null;GJ.rapido=false;f();if(!GJ.on)return}}
 if(GJ.fase==='intro'){GJ.introT+=dt;if(GJ.introT>6.2)gjFinIntro()}
 const M=GJ.m,putt=gjPutter();
 if(GJ.fase==='apunta'&&!M.f){const v=GJ.k.fino?.1:putt?.22:.55,st=(GJ.k.l?1:0)-(GJ.k.r?1:0)-GJ.padX;if(st){GJ.ang+=st*v*dt;GJ.infoT=(GJ.infoT||0)+dt;if(GJ.infoT>.15){GJ.infoT=0;gjInfo()}}else if(Math.abs((GJ.parA||0)-GJ.ang)>.35)gjParche()}
 // medidor: sube hasta el 112 % y baja hasta la raya blanca; el swing va con él
 if(M.f===1){M.p+=(putt?.62:.8)*dt;if(M.p>=1.12){M.p=1.12;gjFija()}}
 else if(M.f===2){const T=.5+.25*M.pw;M.p-=M.pw/T*dt;if(gjFacil()&&M.p<=0){M.p=0;gjGolpe(M.pw,Math.max(-.5,Math.min(.5,gjGauss()*.12)))}else if(!gjFacil()&&(M.err!=null&&M.p<=0||M.p<-M.pw*.14/T))gjGolpe(M.pw,M.err??1)}
 if(GJ.m.f){const p=Math.max(0,GJ.m.f===2?GJ.m.pw:GJ.m.p),i=gjE('.f i');i.style.width=p/1.1*90+'%';if(p>1)i.className='r';gjE('.med u').style.left=10+GJ.m.p/1.1*90+'%'}
 if(GJ.sw)GJ.sw.t+=dt;
 if(GJ.fase==='bola')gjBola(dt*el*(GJ.rapido?3:1));const b=GJ.b;if(!GJ.on)return;
 // previsión: trayectoria y aro, o línea del putt; solo se recalcula si algo cambia
 const ap=GJ.fase==='apunta';if(ap){const cl=[GJ.ang.toFixed(4),GJ.palo,GJ.ef.x,GJ.ef.y,b.x,b.z,GJD.dif].join();if(cl!==GJ.clave&&GJ.t-(GJ.claT||0)>.05){GJ.clave=cl;GJ.claT=GJ.t;GJ.ideal=gjIdeal();
   if(putt){const v=gjVPutt((GJ.ideal||.5)*gjMaxPutt());GJ.lpp=gjSuelta2(gjPuttSim(v,GJ.ang).pts);const c=GJ.h.cup;GJ.cae={x:c[0],z:c[1]};if(!gjFacil()){const[dx,dz]=gjDir(GJ.ang),L=Math.min(gjAlHoyo(),2.2),a=[];for(let i=0;i<=8;i++){const x=b.x+dx*m(L*i/8),z=b.z+dz*m(L*i/8);a.push([x,gjY(x,z)+m(.02),z])}GJ.lpp=a}}
   else{GJ.cae=gjPredice(gjSalida(Math.min(1,GJ.ideal||1),0),{x:0,z:0});GJ.arp=GJ.cae.pts}
   const o=gjE('.med .o'),q=GJ.ideal;o.hidden=q==null||q>1.1;if(q!=null)o.style.left=10+q/1.1*90+'%';gjE('.med').classList.toggle('off',false)}
  if(!M.f){gjE('.f i').style.width=0;gjE('.med u').style.left='10%'}}
 const cont=ap&&!M.f;GJ.lp.m.visible=GJ.arc.m.visible=false;if(ap&&putt&&GJ.lpp)GJ.lp.pon(GJ.lpp);if(cont&&!putt&&GJ.arp)GJ.arc.pon(GJ.arp);
 GJ.aro.visible=ap&&!putt&&!!GJ.cae;if(GJ.aro.visible){const c=GJ.cae;GJ.aro.position.set(c.x,gjY(c.x,c.z)+m(.25),c.z);const d=pcam.position.distanceTo(GJ.aro.position);GJ.aro.scale.setScalar(Math.max(m(2.6),d*.016)*(1+.06*Math.sin(GJ.t*4)))}
 gcCaidas(ap&&putt,b.x,b.z,dt);
 // bola, sombra y tee
 const tee=ap||GJ.fase==='intro'?b.lie==='salida'&&GJ.palo<4:b.olie==='salida'&&GJ.palo<4,hB=b.st==='vuelo'?0:.045+(tee&&(ap||GJ.fase==='intro')?.035:0),dC=pcam.position.distanceTo(GJ.bola.position)/GJK;
 GJ.bola.position.set(b.x,b.y+m(hB),b.z);if(b.st==='dentro')GJ.bola.position.y-=m(Math.min(.3,b.t*1.6));if(b.st==='dentro'){b.t+=dt}GJ.bola.visible=!b.hun&&!(b.st==='dentro'&&b.t>.14);GJ.bola.scale.setScalar(Math.max(1,dC*(b.st==='vuelo'?.085:.06)*(cam_fov()/50)));
 GJ.bola.rotation.set(0,GJ.ang,0);GJ.bola.rotateZ(-(b.rx||0));GJ.som.visible=GJ.bola.visible;GJ.som.position.set(b.x,gjY(b.x,b.z)+m(.012),b.z);{const al=(b.y-gjY(b.x,b.z))/GJK;GJ.som.scale.setScalar((1+Math.min(6,al*.12))*Math.max(.6,GJ.bola.scale.x*.6));GJ.som.material.opacity=.34/(1+al*.04)}
 GJ.tee.visible=tee;{const O=GJ.org;GJ.tee.position.set(O.x,O.y+m(.022),O.z)}
 if(b.st==='vuelo'||(GJ.fase!=='apunta'&&GJ.tr.length>2&&!GJ.fie&&!(GJ.sw&&GJ.sw.putt)))GJ.est.pon([...(GJ.tr.length>140?GJ.tr.slice(-140):GJ.tr),[b.x,b.y+m(.045),b.z]]);else GJ.est.m.visible=false;
 gjPolvoTick(dt);gjPose(dt);gcTick(dt,GJ.viento);if(GJ.pub)gjPubPon(GJ.t);gjCam(dt);
 // hierba donde se está mirando: junto a la bola al apuntar; donde cae, al llegar
 {const c=GJ.cam;if(c.plano==='llegada'){const e=b.pl;if(!GJ.hiL){GJ.hiL=1;gcHierba((c.fija.x+e.x)/2,(c.fija.z+e.z)/2,0,0)}}else if(ap||GJ.fase==='intro'){GJ.hiL=0;const[dx,dz]=gjDir(GJ.org.ang??GJ.ang);if(GJ.hiA==null||Math.abs(GJ.hiA-GJ.ang)>.3||GJ.hiB!==b){GJ.hiA=GJ.ang;GJ.hiB=b;gcHierba(b.x+dx*m(1.5),b.z+dz*m(1.5),0,0)}}}
 if(Math.random()<dt*.22)gjSnd('pajaro');
 // cartelito de la bandera y plano
 {const e=gjE('.pin'),c=GJ.h.cup,ver=!GJ.h.prac&&(ap&&!GJ.vista||GJ.fase==='bola'&&b.st==='vuelo')&&!GJ.fie;let ok=false;if(ver){const v=GJP.w3||(GJP.w3=gjV());v.set(c[0],gjY(c[0],c[1])+m(putt?.55:2.7),c[1]).project(pcam);if(v.z<1&&v.z>-1&&Math.abs(v.x)<.97&&Math.abs(v.y)<.95&&v.x*0===0){const d=gjAlHoyo();ok=true;e.innerHTML=`⛳ ${d<20?d.toFixed(1):Math.round(d)} m`;e.style.transform=`translate(${((v.x+1)/2*innerWidth).toFixed(1)}px,${((1-v.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-135%)`}}e.hidden=!ok}
 GJ.mapT=(GJ.mapT||0)-dt;if(GJ.mapT<=0){GJ.mapT=.1;gjMapa()}}
const cam_fov=()=>GJ.cam.fov;
