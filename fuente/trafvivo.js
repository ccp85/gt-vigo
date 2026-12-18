// ---------- Tráfico vivo (trafvivo.js)
// Coches del tráfico que conducen con más sentido:
//  - IDM (Intelligent Driver Model): aceleran y frenan según la distancia al de delante y su velocidad; arrancan y paran
//    suave, guardan distancia de seguridad y forman colas reales (sin atravesar al de delante ni frenar en seco).
//  - Personalidad de cada conductor: paciencia, agresividad, velocidad preferida y distancia de seguridad.
//  - Cortesía en los cruces sin semáforo: primero la vía principal, luego el que viene por la derecha; quien gira a la
//    izquierda cede al que viene de frente. Si se bloquean, pasa el menos paciente.
//  - Frenan antes de las curvas y de los giros (eligen la calle siguiente antes de llegar) y el coche traza la curva.
//  - Ámbar con sentido: si ya no le da tiempo a frenar, pasa; los agresivos apuran más.
// ?trafvivo=0 o window.__TV_OFF=true vuelven al tráfico de antes. Estado en window.__TV
const TV={on:!/[?&]trafvivo=0/.test(location.search)&&!window.__TV_OFF,a:.32,b:.55,s0:.02,dbg:{}};window.__TV=TV;
const TV_RANGO=c=>c==='T'?4:c==='P'?3:c==='S'?2:c==='E'?1:0;
let TV_N=0;const tvId=c=>c._id||(c._id=++TV_N);
function tvLargo(c){return c.bus?.14:c.tipo==='moto'?.025:.045}
function tvPers(c){if(!c._p){const agr=Math.random();c._p={agr,pac:2.5+Math.random()*6,T:.13+.14*(1-agr)+Math.random()*.04,vk:.9+.2*agr}}return c._p}
// velocidad de crucero según la calle y el conductor
function tvV0(c){const p=tvPers(c),r=c.r.c;return(r==='m'?.24:r==='T'?.62:r==='P'?.48:r==='E'?.4:.45)*c.k*p.vk}
function tvWrap(a){while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a}
// coche (u obstáculo) de delante: hueco y velocidad
function tvLider(c,fx,fy,dt){c._fx=fx;c._fy=fy;c._lg=1e9;c._lv=0;
 if(c.libre>0){c.libre-=dt}else{const Lc=tvLargo(c)/2;
  for(const o of TRAF){if(o===c||o.inact)continue;const ex=o.x-c.x,ey=o.y-c.y;if(Math.abs(ex)>.62||Math.abs(ey)>.62)continue;const al=ex*fx+ey*fy;if(al<=0||al>.6)continue;
   const lat=Math.abs(ex*fy-ey*fx);if(lat>.03+al*.05)continue;const od=o._fx==null?1:o._fx*fx+o._fy*fy;let vl;
   if(od>.4)vl=Math.max(0,(o.vv||0)*od);else if(od<-.6){if(lat>.018||al>.15)continue;vl=0}else{if(al>.25||lat>.035)continue;vl=0}
   const g=al-Lc-tvLargo(o)/2;if(od>.4&&Math.hypot(ex,ey)<.03&&tvId(c)<tvId(o))continue;   // montados uno sobre otro: uno sigue y se separan
   if(g<c._lg){c._lg=g;c._lv=o.ko>0?0:vl}}}
 // atasco de verdad (más de un ciclo de semáforo parado): deja que la lógica de antes lo resuelva
 if((c.vv||0)<.02)c._esp=(c._esp||0)+dt;else c._esp=0;return c._esp>26}
function tvPeaton(c,fx,fy){c._gp=1e9;const Lc=tvLargo(c)/2;
 for(const q of PEA){if(!(q.cruza||q.caido>0||q.esq>0)||q.x>1e4)continue;const ex=q.x-c.x,ey=q.y-c.y;if(Math.abs(ex)>.32||Math.abs(ey)>.32)continue;const al=ex*fx+ey*fy;
  if(al>0&&al<.3&&Math.abs(ex*fy-ey*fx)<.045){const g=al-Lc-.015;if(g<c._gp)c._gp=g}}return false}
// semáforo de delante: distancia a la línea de parada si hay que parar
function tvSem(c,fx,fy,v){c._hasSem=false;if(typeof SEMA==='undefined'||!SEMA.grid)return 1e9;const x=c.x,y=c.y,k0=Math.floor(x/.5),k1=Math.floor(y/.5),Lc=tvLargo(c)/2,p=tvPers(c);let best=1e9;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=SEMA.grid.get((k0+a)+','+(k1+b));if(!L)continue;
  for(const s of L){const dx=s.x-x,dy=s.y-y,al=dx*fx+dy*fy;if(al<.02||al>.34)continue;if(Math.abs(dx*fy-dy*fx)>.16)continue;c._hasSem=true;
   const g=Math.abs(fx*s.ax+fy*s.ay)>.7?0:1,f=faseSem(s,g);if(f===0)continue;const gap=al-.035-Lc;if(gap<-.01)continue;
   if(f===1&&v*v/(2*TV.b*(1.2+.8*p.agr))>gap)continue;   // ámbar y ya no da para frenar: pasa
   if(gap<best)best=gap}}return best}
// elige la calle siguiente antes de llegar al final del tramo (para frenar y ceder a tiempo)
function tvElegir(c){const fin=c.dir>0?c.r.ends[1]:c.r.ends[0];const[,,a0]=posRuta(c.r,c.dir>0?c.r.L-.01:.01);const ain=a0+(c.dir<0?Math.PI:0);
 const cx=conexiones(fin[0],fin[1]).filter(([r])=>r!==c.r);let best=null,bs=-9;
 for(const[r,e]of cx){const d=e===0?1:-1;if(r.u&&d!==r.u)continue;const[,,a1]=posRuta(r,e===0?.01:r.L-.01);const aout=a1+(d<0?Math.PI:0),dA=tvWrap(aout-ain);
  let ocup=0;const ex=r.ends[e];for(const q of TRAF){if(q!==c&&!q.inact&&Math.abs(q.x-ex[0])<.25&&Math.abs(q.y-ex[1])<.25)ocup++}
  const sc=Math.cos(dA)+(r.c===c.r.c?.5:0)+TV_RANGO(r.c)*.08+Math.random()*.7-(r.dead?2.5:0)-ocup*1.3+(c.r.ring&&!r.ring?1.2:0)-(Math.abs(dA)>2.6?3:0)-((r.c==='m')!==(c.r.c==='m')?.8:0);
  if(sc>bs){bs=sc;best={r,e,dA}}}
 c._sig={from:c.r,dir:c.dir,r:best&&bs>-2.4?best.r:null,e:best?best.e:0,dA:best?best.dA:0,n:cx.length,N:fin,nk:kN(fin[0],fin[1])}}
function tvSiguiente(c){const s=c._sig;c._sig=null;c._fz=null;c._espC=0;
 if(s&&s.r&&s.from===c.r&&s.dir===c.dir){const sobra=c.dir>0?c.s-c.r.L:-c.s;c.r=s.r;c.dir=s.e===0?1:-1;c.s=s.e===0?Math.min(s.r.L,Math.max(0,sobra)):Math.max(0,s.r.L-Math.max(0,sobra));return}
 TV.dbg.vuelta=(TV.dbg.vuelta||0)+1;siguiente(c,false)}
// ¿tengo que ceder en el cruce? devuelve el hueco hasta la línea de parada
function tvCruce(c,fx,fy,rem,dt){const s=c._sig;if(!s||!s.r||s.n<2||c._hasSem||rem>.24)return 1e9;
 const N=s.N,rvx=-fy,rvy=fx,mio=TV_RANGO(c.r.c),gizq=s.dA>.45;   // dA>0: gira a la izquierda (sentido antihorario visto desde arriba)
 let cede=false;
 for(const o of TRAF){if(o===c||o.inact||o.ko>0)continue;const dx=o.x-N[0],dy=o.y-N[1];if(Math.abs(dx)>.3||Math.abs(dy)>.3)continue;const dN=Math.hypot(dx,dy);
  const ofx=o._fx??1,ofy=o._fy??0;
  if(dN<.07){// ya está dentro del cruce: si no va por delante de mí en mi misma dirección de salida, espero
   const[,,a1]=posRuta(s.r,s.e===0?.01:s.r.L-.01),ang=a1+(s.e===0?0:Math.PI),sx=Math.cos(ang),sy=-Math.sin(ang);
   if(ofx*sx+ofy*sy<.7&&ofx*fx+ofy*fy<.7&&(o.vv||0)>.01){cede=true;break}continue}
  if(o._nk!==s.nk||!(o._rem<.24))continue;
  if(c._fz===s.nk)continue;if(o._fz===s.nk){cede=true;break}
  const suyo=TV_RANGO(o.r.c);if(suyo<mio)continue;if(suyo>mio){cede=true;break}
  const od=ofx*fx+ofy*fy;
  if(od<-.6){// de frente: cede el que gira a la izquierda
   if(gizq&&!(o._sig&&o._sig.dA>.45)){cede=true;break}continue}
  if(od>.6)continue;   // mismo sentido: lo lleva el seguimiento
  const der=(o.x-c.x)*rvx+(o.y-c.y)*rvy;   // por la derecha (hacia donde va el carril)
  if(der>0){cede=true;break}}
 if(cede){if((c.vv||0)<.03){c._espC=(c._espC||0)+dt;if(c._espC>tvPers(c).pac){c._fz=s.nk;return 1e9}}return rem-.02-tvLargo(c)/2}
 return 1e9}
// paso IDM: nueva velocidad
function tvIDM(c,dt,fx,fy,ahead,lat,bloq,pvx,pvy){if(c.ko>0)return 0;const p=tvPers(c),v=Math.max(0,c.vv??c.v),a=TV.a*(.8+.4*p.agr),b=TV.b;
 const rem=c.dir>0?c.r.L-c.s:c.s;
 if(rem<.36&&!(c._sig&&c._sig.from===c.r&&c._sig.dir===c.dir))tvElegir(c);
 const s=c._sig&&c._sig.from===c.r&&c._sig.dir===c.dir?c._sig:null;
 if(s&&rem<.24){c._nk=s.nk;c._rem=rem}else{c._nk=null;c._rem=9}
 // velocidad deseada: la de crucero, recortada antes de un giro y en las curvas del propio tramo
 let v0=c.v;const vt=d=>c.v*(.3+.7*Math.pow(Math.cos(Math.min(Math.PI,Math.abs(d))/2),2));
 if(s&&s.r){const vT=vt(s.dA);v0=Math.min(v0,Math.sqrt(vT*vT+2*b*.8*Math.max(0,rem-.02)))}
 {const s2=Math.max(0,Math.min(c.r.L,c.s+c.dir*.14));const[,,a2]=posRuta(c.r,s2);const[,,a1]=posRuta(c.r,c.s);const vT=vt(tvWrap(a2-a1));if(vT<v0)v0=Math.max(vT,Math.min(v0,vT+.1))}
 v0=Math.max(.02,v0);
 const obst=[];
 if(c._lg<1e8)obst.push([c._lg,c._lv,'lider']);
 if(c._gp<1e8)obst.push([c._gp,0,'peaton']);
 const gs=tvSem(c,fx,fy,v);if(gs<1e8)obst.push([gs,0,'semaforo']);
 const gc=tvCruce(c,fx,fy,rem,dt);if(gc<1e8)obst.push([gc,0,'cruce']);
 if(bloq)obst.push([ahead-tvLargo(c)/2-.03,Math.max(0,pvx*fx+pvy*fy),'jugador']);
 if(c.esq>0&&ahead>0&&ahead<.5&&lat<.07)obst.push([ahead-.05,0,'esquiva']);
 let inter=0,cual=0;for(let i=0;i<obst.length;i++){const[g,vl]=obst[i];const sx=TV.s0+v*p.T+v*(v-vl)/(2*Math.sqrt(a*b)),gg=Math.max(.003,g);const k=sx/gg;if(k*k>inter){inter=k*k;cual=obst[i][2]}}
 let acc=Math.max(-.7,a*(1-Math.pow(v/v0,4)))-a*inter;   // si la calle pide ir más despacio, levanta el pie sin frenazolet gmin=1e9;for(const o of obst)if(o[0]<gmin)gmin=o[0];acc=Math.max(-(c.esq>0?3.2:gmin<.015?2.4:1.6),Math.min(a,acc));
 if(c.bus&&c.parT>0)acc=Math.min(acc,v>.02?-1.2:-9);   // en la parada: frena firme pero sin clavarse
 if(acc<-1.4&&v>.02){const k=cual||'curva';TV.dbg[k]=(TV.dbg[k]||0)+1}
 let nv=v+acc*dt;if(nv<.004&&acc<0)nv=0;return Math.max(0,nv)}
// rumbo suave: el coche traza las esquinas en vez de girar de golpe en cada quiebro de la calle
function tvAng(c,ang,dt,x,y){if(c._ang==null||c._lx==null||Math.hypot(x-c._lx,y-c._ly)>.12){c._ang=ang}else{const d=tvWrap(ang-c._ang);c._ang+=d*Math.min(1,dt*(Math.abs(d)>2.5?4:10))}c._lx=x;c._ly=y;return c._ang}
// ---------- fin de trafvivo.js
