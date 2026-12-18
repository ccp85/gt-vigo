// ---------- Peatones más vivos (peatonesvivos.js)
// Ideas de lo que se hace hoy con NPCs en three.js (boids, semáforos, andares distintos, escenas de calle), hechas a la
// manera del juego (sobre las rutas de las aceras que ya existen, sin librerías nuevas):
//  - separación tipo boids: al cruzarse de frente cada uno se hace a su lado; detrás de alguien más lento frenan o lo adelantan
//  - esperan en rojo antes de cruzar por un paso de cebra con semáforo (tienen verde cuando lo tienen los coches de su sentido)
//  - cada uno anda a su manera: normal, con prisa, paseando despacio o mirando el móvil; el paso va con la velocidad (sin patinar)
//  - a veces dos que se cruzan se paran a charlar un rato, cara a cara
//  - de vez en cuando alguien se para a mirar un escaparate o el móvil
// ?pvivos=0 o window.__PV_OFF=true lo quita; estado en window.__PV
const PV={on:!/[?&]pvivos=0/.test(location.search),n:{charlas:0,semaforo:0,pausas:0,esperan:0,apartados:0,charlando:0},H:new Map()};window.__PV=PV;
// [velocidad, braceo, cadencia, inclinación hacia delante] de cada forma de andar
const PV_GAIT=[[1,.55,1,0],[1.25,.62,1.12,.07],[.7,.38,.9,.05],[.8,.4,.92,.04]];
const PV_HOLA=['¡Boas!','¿Que tal?','¡Canto tempo!','¡Ola!','¿Vas ao centro?','¡Que frío fai!','¡Ei!'];
function pvOn(){return PV.on&&!window.__PV_OFF}
function pvIni(q,i){if(q.gt!=null)return;const r=((i*2654435761)>>>0)%100;q.id=i;q.gt=r<58?0:r<74?1:r<90?2:3;q.pzT=10+Math.random()*40;q.chT=Math.random()*8;q.vm=1;q.sig=1;q.sepS=0;q.sepT=0;q.charla=0;q.pausa=0;q.espera=0;q.fase=q.ph||0}
function pvLibre(q){return !(q.charla>0||q.pausa>0||q.espera>0||q.cruza||q.caido>0||q.esq>0||q.enfT>0)}
// antes del bucle: rejilla de vecinos y decisiones (apartarse, seguir al de delante, empezar una charla)
function pvPre(dt){if(!pvOn())return;const H=PV.H,C=.04;H.clear();
 for(let i=0;i<PEA.length;i++){const q=PEA[i];if(q.x>1e4||!q.r)continue;pvIni(q,i);if(q.nuevo){q.charla=0;q.espera=0;q.pausa=0;q.sepT=0;q.sepS=0}
  const k=Math.floor(q.x/C)+','+Math.floor(q.y/C);let L=H.get(k);if(!L)H.set(k,L=[]);L.push(q)}
 let ap=0,es=0,ch=0;const enCoche=driving&&MODO!=='pie';
 for(const q of PEA){if(q.x>1e4||!q.r||q.gt==null)continue;if(q.chT>0)q.chT-=dt;
  if(q.espera>0)es++;if(q.charla>0)ch++;
  q.sepT=0;q.sig=1;if(q.charla>0||q.caido>0)continue;
  const fx=Math.cos(q.a),fy=-Math.sin(q.a),kx=Math.floor(q.x/C),ky=Math.floor(q.y/C),nx=q.nx||0,ny=q.ny||0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=H.get((kx+a)+','+(ky+b));if(!L)continue;
   for(const o of L){if(o===q||o.caido>0)continue;const dx=o.x-q.x,dy=o.y-q.y,al=dx*fx+dy*fy;if(al<=0||al>.042)continue;   // delante, a menos de ~3 m
    if(Math.abs(dx*fy-dy*fx)>.015)continue;                                                                         // y en su línea (~1 m)
    const dot=fx*Math.cos(o.a)-fy*Math.sin(o.a);
    const lado=()=>{const p=-(dx*nx+dy*ny);return Math.abs(p)>.002?Math.sign(p):(q.id<o.id?1:-1)};
    if(dot<-.4){// de frente: charla o cada uno a su lado
     if(al<.024&&q.chT<=0&&o.chT<=0&&pvLibre(q)&&pvLibre(o)&&!(enCoche&&Math.hypot(q.x-P.x,q.y-P.y)<.25)){q.chT=o.chT=30+Math.random()*30;
      if(Math.random()<.2){const t=5+Math.random()*8;q.charla=o.charla=t;q.chAng=Math.atan2(-dy,dx);o.chAng=Math.atan2(dy,-dx);PV.n.charlas++;
       if(Math.random()<.6)try{burbuja(Math.random()<.5?q:o,PV_HOLA[(Math.random()*PV_HOLA.length)|0],'')}catch(e){}continue}}
     q.sepT=lado()*.011;ap++}
    else if(dot>.4){// mismo sentido: si el de delante va más lento (o parado), se adelanta por un lado o se frena detrás
     const vo=o.vEf??o.v,vq=q.v*PV_GAIT[q.gt][0];if(vo>=vq*.95)continue;q.sepT=lado()*.011;q.adel=1;if(al<.016)q.sig=Math.min(q.sig,vq>0?Math.max(0,vo/vq):1);ap++}}}}
 PV.n.esperan=es;PV.n.apartados=ap;PV.n.charlando=ch}
// ¿lo que tiene delante (~2 m) es un paso de cebra?
function pvAntesPaso(q){if(!q.r||q.offL==null)return false;const s=Math.max(0,Math.min(q.r.L,q.s+q.dir*.028));const[x,y,a]=posRuta(q.r,s);
 const c=cell(x+Math.sin(a)*q.side*q.offL,y+Math.cos(a)*q.side*q.offL);return c.t===2&&!!c.c}
// semáforo del cruce más cercano: rojo o ámbar para quien va en su sentido
function pvRojo(q){if(typeof SEMA==='undefined'||!SEMA.grid)return false;const fx=Math.cos(q.a),fy=-Math.sin(q.a),k0=Math.floor(q.x/.5),k1=Math.floor(q.y/.5);let b=null,bd=.34;
 for(let a=-1;a<=1;a++)for(let c_=-1;c_<=1;c_++){const L=SEMA.grid.get((k0+a)+','+(k1+c_));if(!L)continue;for(const c of L){const d=Math.hypot(c.x-q.x,c.y-q.y);if(d<bd){bd=d;b=c}}}
 if(!b)return false;return faseSem(b,Math.abs(fx*b.ax+fy*b.ay)>.7?0:1)!==0}
// factor de velocidad: 0 si espera en rojo, charla o se para; si no, el de su forma de andar (y frena detrás de otro)
function pvVel(q,dt){if(!pvOn()||q.gt==null){q.vEf=q.v;return 1}
 if(q.caido>0||q.esq>0){q.vEf=q.v;return 1}
 if(q.charla>0){q.charla-=dt;q.vEf=0;return 0}
 if(q.pausa>0){q.pausa-=dt;q.vEf=0;return 0}
 if(!q.cruza){
  if(q.espera>0){q.espera+=dt;if(q.espera<16&&pvRojo(q)){q.vEf=0;return 0}q.espera=0}
  else if(pvAntesPaso(q)&&pvRojo(q)){q.espera=dt;PV.n.semaforo++;q.vEf=0;return 0}
  q.pzT-=dt;if(q.pzT<=0){q.pzT=20+Math.random()*45;if(Math.random()<(q.gt===3?.55:.25)){q.pausa=2+Math.random()*4;q.pzAng=Math.atan2(-(q.ny||0),q.nx||0);PV.n.pausas++;q.vEf=0;return 0}}}
 q.vm+=((q.sig??1)-q.vm)*Math.min(1,dt*4);const m=PV_GAIT[q.gt][0]*q.vm;q.vEf=q.v*m;return m}
// desplazamiento lateral sobre la acera (solo si se sigue pisando acera o zona peatonal)
function pvLat(q,x,y,sd,cd,off,dt){q.nx=sd;q.ny=cd;q.offL=off+(q.oxs||0);if(!pvOn()||q.gt==null)return 0;
 if(q.cruza){q.sepS=(q.sepS||0)*Math.max(0,1-dt*5);return 0}
 const ok=v=>{const t=cell(x+sd*(q.offL+v),y+cd*(q.offL+v)).t;return t===1||t===5};
 let T=q.sepT||0;if(T&&!ok(T))T=0;q.sepS=(q.sepS||0)+(T-(q.sepS||0))*Math.min(1,dt*3);if(q.sepS&&!ok(q.sepS))q.sepS=0;return q.sepS}
// hacia dónde mira: a quien le habla, al escaparate, o por donde va (girando suave)
function pvAng(q,ang,dt){if(!pvOn()||q.gt==null)return ang;let t=ang;const rx=q.caido>0||q.esq>0||q.enfT>0;
 if(!rx){if(q.charla>0)t=q.chAng;else if(q.pausa>0)t=q.pzAng}
 if(q.dA==null||rx){q.dA=t;return t}let d=t-q.dA;d=Math.atan2(Math.sin(d),Math.cos(d));q.dA+=d*Math.min(1,dt*7);return q.dA}
// zancada: la cadencia va con la velocidad (no patinan); parados, solo un leve balanceo
function pvSw(q,corre,huye,dt){if(!pvOn()||q.gt==null)return Math.sin(performance.now()/(corre?75:160)+q.ph)*.55*(q.cruza||corre?1.4:1)*(huye&&!corre?.2:1);
 if(corre)return Math.sin(performance.now()/75+q.ph)*.77;
 if(q.charla>0)return Math.sin(performance.now()/700+q.ph)*.07;
 if(!(q.vEf>0)&&!q.cruza)return Math.sin(performance.now()/1300+q.ph)*.03;
 const G=PV_GAIT[q.gt],vr=(q.vEf||q.v)/.032,A=G[1]*(q.cruza?1.3:1);let w=6.25*vr*G[2]*(.55/G[1])*(q.cruza?1.8:1);w=Math.max(3,Math.min(14,w));
 q.fase=((q.fase??q.ph)+dt*w)%62.83;return Math.sin(q.fase)*A*(huye?.2:1)}
function pvBob(q){return pvOn()&&q.gt!=null&&!(q.vEf>0)&&!q.cruza?0:1}
PV.dbg={antes:q=>pvAntesPaso(q),rojo:q=>pvRojo(q)};
function pvLean(q){if(!pvOn()||q.gt==null||q.caido>0||!(q.vEf>0))return 0;return -PV_GAIT[q.gt][3]}
// ---------- fin de peatonesvivos.js
