// ---------- Fluidez del mundo abierto · fluidez.js (lo mete edit_fluidez.py) ----------
// Medido conduciendo por el centro con el motor WebGPU: por imagen, ~5.000 dibujos y ~9.500 subidas de datos a la tarjeta. La cuenta la paga el
// procesador, y encima a golpes: sombras, foto de 6 caras y repasos de las calles coincidían en la misma imagen. Aquí:
//  1) No se dibuja lo que mide menos de ~2 píxeles (algo más si ya lo come la niebla) ni lo que la niebla tapa entero; en las sombras, lo que no llega
//     a dos puntos del mapa; en la foto de 6 caras y en el reflejo del mar, solo lo que se distingue.
//  2) Cada imagen lleva como mucho un trabajo pesado: una de cada tres, la cascada media; en las otras, o la lejana o una cara de la foto.
//  3) Los datos que cambian de una pieza se suben juntos, no de uno en uno (los comunes a todas ya van en el grupo de la imagen: GT.U en gpu_tsl.js), y
//     las piezas que llevan un rato sin cambiar nada se repasan enteras una de cada 8 imágenes (moverse, sí se mira siempre).
//  4) Los rayos (cámara, suelo de los peatones) solo prueban las piezas que tienen cerca.
//  5) El paso del tiempo va con el reloj de la pantalla, no con el momento en que le toca al código: sin eso, a 60 fps clavados también se ven saltitos.
//  6) La calidad automática mira quién no llega: si es la gráfica, baja la resolución; si es el procesador, la distancia.
// En el móvil valen 1, 4 y 5 y el reparto en ratos cortos; lo demás es del motor nuevo, y la calidad automática sigue siendo la suya.
// Los repasos con temporizador van de uno en uno entre imagen e imagen (FLT, al principio de la página). ?fluidez=0 quita todo; estado en __FLU.
const FLU={off:/[?&]fluidez=0/.test(location.search),mov:!!window.LITE,k:null,f:0,cara:false,nP:0,js:0,jsN:0,st:{pant:0,somb:0,cubo:0,mar:0,niebla:0}};window.__FLU=FLU;
// un trabajo largo escrito como función* (con yield), a ratos de ms milisegundos entre imagen e imagen; fin: se llama siempre al acabar
function fluTanda(it,fin,ms=3){const p=()=>{const t=performance.now(),carga=PCA.on||!driving,q=FLU.off?1e9:carga?30:ms;try{for(;;){if(it.next().done){fin&&fin();return}if(performance.now()-t>q)break}}catch(e){console.warn('tanda',e);fin&&fin();return}setTimeout(p,carga?0:10)};p()}
// triángulos (su primer índice) de una pieza que tocan un rectángulo visto desde arriba; con árbol de búsqueda no hay que pasar por todos
function fluTris(o,x0,z0,x1,z1){const g=o.geometry,I=g.index,p=g.attributes.position,N=I?I.count:p.count,L=[],t=g.boundsTree;o.updateWorldMatrix(true,false);
 if(t&&t.shapecast&&I){const b=new THREE.Box3(new THREE.Vector3(x0,-99,z0),new THREE.Vector3(x1,99,z1)).applyMatrix4(new THREE.Matrix4().copy(o.matrixWorld).invert());t.shapecast({intersectsBounds:q=>q.intersectsBox(b),intersectsTriangle:(_,i)=>{L.push(i*3);return false}});return L}
 const e=o.matrixWorld.elements;for(let k=0;k+2<N;k+=3){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let j=0;j<3;j++){const v=I?I.getX(k+j):k+j,x=p.getX(v),y=p.getY(v),z=p.getZ(v),X=e[0]*x+e[4]*y+e[8]*z+e[12],Z=e[2]*x+e[6]*y+e[10]*z+e[14];if(X<a)a=X;if(X>b)b=X;if(Z<c)c=Z;if(Z>d)d=Z}if(b>=x0&&a<=x1&&d>=z0&&c<=z1)L.push(k)}return L}
// lo primero que toca el rayo en una pieza, sin pasar por el Raycaster (mismo resultado que intersectObject con firstHitOnly)
const FLC={r:new THREE.Ray(),L:[]};
function fluCae(o,rc){const t=o.geometry.boundsTree;if(!t||!t.raycastFirst||FLU.off||o.isInstancedMesh||o.raycast!==THREE.Mesh.prototype.raycast)return rc.intersectObject(o,false);if(!o.layers.test(rc.layers)||!o.material)return[];
 const e=o.matrixWorld.elements;let c=o.__inv;if(c===undefined||c.a!==e[0]||c.b!==e[5]||c.c!==e[10]||c.d!==e[2]||c.x!==e[12]||c.y!==e[13]||c.z!==e[14])c=o.__inv={m:new THREE.Matrix4().copy(o.matrixWorld).invert(),a:e[0],b:e[5],c:e[10],d:e[2],x:e[12],y:e[13],z:e[14]};
 FLC.r.copy(rc.ray).applyMatrix4(c.m);const h=t.raycastFirst(FLC.r,o.material);FLC.L.length=0;if(h){h.point.applyMatrix4(o.matrixWorld);if(h.point.distanceTo(rc.ray.origin)<=rc.far){h.object=o;FLC.L.push(h)}}return FLC.L}
if(!FLU.off){
 // ---- 1) lo que no se distingue
 const W=new THREE.Vector3(),F=THREE.Frustum.prototype,f0=F.intersectsObject,st=FLU.st;
 const niebla=m=>{if(Array.isArray(m)){for(const q of m)if(!niebla(q))return false;return true}return !!m&&m.fog!==false&&!m.isShaderMaterial};
 // px: radio aparente (radio/distancia) de un punto de la pantalla
 const PANT={t:1,x:0,y:0,z:0,dx:0,dy:0,dz:0,px:.001,n0:5,n1:20,nie:true},SOMB={t:2,r:0},CUBO={t:3,x:0,y:0,z:0},MAR={t:4,x:0,y:0,z:0};
 F.intersectsObject=function(o){const k=FLU.k;if(k===null)return f0.call(this,o);
  let s=o.boundingSphere;if(s===undefined){const g=o.geometry;if(!g)return f0.call(this,o);s=g.boundingSphere;if(s===null){g.computeBoundingSphere();s=g.boundingSphere}}else if(s===null){o.computeBoundingSphere();s=o.boundingSphere}
  const e=o.matrixWorld.elements,a=s.center,x=e[0]*a.x+e[4]*a.y+e[8]*a.z+e[12],y=e[1]*a.x+e[5]*a.y+e[9]*a.z+e[13],z=e[2]*a.x+e[6]*a.y+e[10]*a.z+e[14],
   r=s.radius*Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10]));
  if(!(r>=0))return f0.call(this,o);if(k.t===2&&!o.castShadow)return false;
  const P=this.planes;for(let i=0;i<6;i++){const p=P[i],n=p.normal;if(n.x*x+n.y*y+n.z*z+p.constant<-r)return false}
  if(k.t===1){const ax=x-k.x,ay=y-k.y,az=z-k.z,d=Math.sqrt(ax*ax+ay*ay+az*az),q=o.__flu?1.15:1;   // con margen para volver: nada parpadea en el límite
   if(d>.8&&r<8){if(k.nie){const v=ax*k.dx+ay*k.dy+az*k.dz-r;if(v>k.n1*(o.__flu?1:1.03)&&niebla(o.material)){o.__flu=true;st.niebla++;return false}}
    const b=d<k.n0?0:Math.min(1,(d-k.n0)/(k.n1-k.n0));if(r<d*k.px*(2+4*b)*q){o.__flu=true;st.pant++;return false}}
   o.__flu=false;return true}
  if(k.t===2){if(r<k.r){st.somb++;return false}return true}
  const d=Math.hypot(x-k.x,y-k.y,z-k.z);if(k.t===3){if(r<.05||r<d*.09){st.cubo++;return false}return true}
  if(r<d*.008){st.mar++;return false}return true};
 const sombra=c=>{const C=typeof CSMG!=='undefined'&&CSMG.csm;if(!C||!C.lights)return null;for(let i=0;i<C.lights.length;i++){const s=C.lights[i].shadow;if(s&&s.camera===c){SOMB.r=(c.right-c.left)/Math.max(1,s.mapSize.x)*(i===2?2.2:i?2.6:1.4);return SOMB}}return null};
 const suelo=()=>!P.tun&&(MODO==='coche'||MODO==='pie'||MODO==='moto'||MODO==='skate'||MODO==='heli');
 const modo=c=>{if(!driving)return null;if(typeof LGF!=='undefined'&&LGF.on)return sombra(c);
  if(c===pcam){const e=c.matrixWorld.elements,f=c.matrixWorld;PANT.x=e[12];PANT.y=e[13];PANT.z=e[14];c.getWorldDirection(W);PANT.dx=W.x;PANT.dy=W.y;PANT.dz=W.z;PANT.px=2*Math.tan(c.fov*Math.PI/360)/Math.max(300,cv.clientHeight*Math.max(1,R.getPixelRatio()));{const w=1+.6*((window.TIEMPO||{}).W?.fog||0);PANT.n0=FOG.near;PANT.n1=FOG.near+(FOG.far-FOG.near)*w}PANT.nie=scene.fog===FOG&&suelo();return PANT}
  const k=c.parent&&c.parent.type==='CubeCamera'?CUBO:typeof ARF!=='undefined'&&c===ARF.cam?MAR:null;if(!k)return c.isOrthographicCamera?sombra(c):null;const e=(k===CUBO?c.parent:c).matrixWorld.elements;k.x=e[12];k.y=e[13];k.z=e[14];return k};
 {const r0=R.render;R.render=function(sc,c){const a=FLU.k;try{FLU.k=FLU.no||sc!==scene||!c?null:modo(c)}catch(e){FLU.k=null;FLU.err=String(e)}try{return r0.apply(this,arguments)}finally{FLU.k=a}}}
 // ---- 2) un trabajo pesado por imagen (la lejana la frena gpu_csm.js mirando FLU.cara)
 if(typeof CSMG!=='undefined'){const f=reflejosCoches;let u=-9;reflejosCoches=function(){FLU.cara=false;if(FLU.no||!driving||!RCUBO.listo||PCA.on||RCUBO.mal)return f.apply(this,arguments);
   if((CSMG.act==='csm'?CSMG.f:FLU.f)%3===2||FLU.f-u<3)return;const a=RCUBO.face,t=RCUBO.t;f.apply(this,arguments);if(RCUBO.face!==a||RCUBO.t!==t){u=FLU.f;FLU.cara=true}}}
 // ---- 3) una subida por grupo de datos
 if(R.backend&&R.backend.isWebGPUBackend){const B=R.backend,f=B.updateBinding,fb=B.updateBindings;let Q=null;
  B.updateBinding=function(b){const L=b.updateRanges;if(Q!==null&&b.groupNode&&b.groupNode.shared!==true)Q.n=0;
   if(L&&L.length>1){let i=1e9,j=0;for(let n=0;n<L.length;n++){const q=L[n];if(q.start<i)i=q.start;if(q.start+q.count>j)j=q.start+q.count}L[0].start=i;L[0].count=j-i;FLU.sub=(FLU.sub||0)+L.length-1;L.length=1}return f.call(this,b)};
  B.updateBindings=function(){if(Q!==null)Q.n=0;return fb.apply(this,arguments)};
  // FLU.ep: cambia cuando se suelta o se cambia una textura que usan muchas piezas (tamaño de la imagen, la otra foto de 6 caras): todas se repasan enteras
  FLU.ep=1;FLU.qt=0;const ep=()=>{FLU.ep++};for(const C of[THREE.Texture,THREE.RenderTarget])if(C){const d=C.prototype.dispose;C.prototype.dispose=function(){ep();return d.apply(this,arguments)}}
  {const g=rcuboCambia;rcuboCambia=function(){ep();return g.apply(this,arguments)}}{const g=rcuboLee;rcuboLee=function(){const a=RCUBO.lee;g.apply(this,arguments);if(RCUBO.lee!==a)ep()}}
  // por cada pieza y pasada: 12 imágenes seguidas sin subir nada suyo y pasa a repasarse una de cada 8; en cuanto cambia algo, vuelve a todas
  const N=R._nodes,g=N.needsRefresh,ver=ro=>{let s=0;const A=ro.attributes;if(A)for(let i=0;i<A.length;i++){const a=A[i];s+=a.isInterleavedBufferAttribute?a.data.version:a.version|0}const I=ro.geometry.index;if(I)s+=I.version;return s};
  N.needsRefresh=function(ro){const o=ro.object;if(FLU.no||ro.scene!==scene||!o.isMesh||o.isSkinnedMesh||o.morphTargetInfluences){Q=null;return g.call(this,ro)}
   let q=ro.__flu;const e=o.matrixWorld.elements,im=o.isInstancedMesh?o.instanceMatrix.version+(o.instanceColor?o.instanceColor.version*65536:0)+o.count*1e-4:0,t=ro.material.version,v=ver(ro),rt=R.getRenderTarget();
   if(q===undefined)q=ro.__flu={n:0,ep:0,a:NaN,b:0,c:0,x:0,y:0,z:0,im:0,t:0,v:0,rt:null,id:FLU.qi=(FLU.qi|0)+1};
   const mv=q.a!==e[0]||q.b!==e[2]||q.c!==e[5]||q.x!==e[12]||q.y!==e[13]||q.z!==e[14]||q.im!==im||q.v!==v||q.t!==t||q.rt!==rt;
   if(mv){q.a=e[0];q.b=e[2];q.c=e[5];q.x=e[12];q.y=e[13];q.z=e[14];q.im=im;q.v=v;q.t=t;q.rt=rt;q.n=0}
   if(q.n>=12&&q.ep===FLU.ep&&(FLU.f+q.id)%8!==0){Q=null;FLU.qt++;return 1}
   q.ep=FLU.ep;q.n++;Q=q;return g.call(this,ro)};
  const u=N.updateAfter;N.updateAfter=function(ro){Q=null;return u.call(this,ro)}}
 // las piezas que ya van dentro de un lote fijo (lotes_pc.js) no se dibujan: su posición se repasa una de cada 16 imágenes
 {const p=THREE.Mesh.prototype,f=p.updateMatrixWorld;p.updateMatrixWorld=function(x){if(this.__fijo===true&&!FLU.no&&((FLU.f+this.id)&15)!==0)return;f.call(this,x)}}
 // ---- 4) rayos: fuera las piezas por las que no puede pasar (vistas desde arriba; con árbol de búsqueda, que es quien sabe su tamaño de verdad).
 //      Los muros (OBST, varios miles) y el suelo (GROUND) van además en una cuadrícula de 2 u, que se rehace cada pocos segundos
 {const B=new THREE.Box3(),L=[],X=THREE.Raycaster.prototype,i0=X.intersectObjects,K=2,REJ=new WeakMap();let tk=0;
  const caja=o=>{const t=o.geometry&&o.geometry.boundsTree;if(!t||o.isInstancedMesh||!t.getBoundingBox)return null;let c=o.__caja;const e=o.matrixWorld.elements;
   if(c===undefined||c.b!==t||c.e12!==e[12]||c.e14!==e[14]||c.e0!==e[0]||c.e2!==e[2]){t.getBoundingBox(B);B.applyMatrix4(o.matrixWorld);c=o.__caja={b:t,e12:e[12],e14:e[14],e0:e[0],e2:e[2],x0:B.min.x-.02,x1:B.max.x+.02,z0:B.min.z-.02,z1:B.max.z+.02,k:0}}return c};
  const mete=(J,o)=>{const c=caja(o);if(c===null||!(c.x1-c.x0<16&&c.z1-c.z0<16)){J.g.push(o);return}for(let i=Math.floor(c.x0/K);i<=Math.floor(c.x1/K);i++)for(let j=Math.floor(c.z0/K);j<=Math.floor(c.z1/K);j++){const k=i*4096+j;let a=J.c.get(k);if(a===undefined)J.c.set(k,a=[]);a.push(o)}};
  const rejilla=M=>{let J=REJ.get(M);if(J===undefined||FLU.f-J.f>600||M.length<J.n||M[J.n-1]!==J.u){J={f:FLU.f,n:0,u:null,c:new Map(),g:[]};REJ.set(M,J)}if(M.length>J.n){for(let i=J.n;i<M.length;i++)mete(J,M[i]);J.n=M.length;J.u=M[J.n-1]}return J};
  X.intersectObjects=function(M,rec,out){const N=M.length;if(FLU.no||rec!==false||N<12)return i0.call(this,M,rec,out);const o=this.ray.origin,d=this.ray.direction,f=this.far;let x0=o.x,x1=o.x,z0=o.z,z1=o.z;
   if(d.x||d.z){if(!(f<1e4))return i0.call(this,M,rec,out);const a=o.x+d.x*f,b=o.z+d.z*f;if(a<x0)x0=a;else x1=a;if(b<z0)z0=b;else z1=b}
   const l=L.length?[]:L,T=++tk,pon=A=>{for(let i=0;i<A.length;i++){const q=A[i],c=caja(q);if(c!==null){if(c.k===T||c.x1<x0||c.x0>x1||c.z1<z0||c.z0>z1)continue;c.k=T}l.push(q)}};
   if((M===window.OBST||M===GROUND)&&x1-x0<12&&z1-z0<12){const J=rejilla(M);pon(J.g);for(let i=Math.floor(x0/K);i<=Math.floor(x1/K);i++)for(let j=Math.floor(z0/K);j<=Math.floor(z1/K);j++){const a=J.c.get(i*4096+j);if(a!==undefined)pon(a)}}
   else if(N<600)pon(M);else return i0.call(this,M,rec,out);
   try{return i0.call(this,l,rec,out)}finally{l.length=0}}}
 // ---- 5) el reloj
 {const g=clock.getDelta;let t0=0;clock.getDelta=function(){const t=FLU.ts;if(FLU.no||!t||document.hidden||!this.running)return g.call(this);const n=performance.now();
   if(!(t>t0)||t>n+50||n-t>250){t0=t;return g.call(this)}const d=t0?Math.max(0,(t-t0)/1000):0;t0=t;this.oldTime=t;this.elapsedTime+=d;return d}}
 // ---- lo que aparece por primera vez entra poco a poco (entradarapida.js), también sin haber empezado en la casa, y con menos materiales de golpe
 {const sl=R.setAnimationLoop.bind(R);let m0=null;R.setAnimationLoop=q=>sl(q&&((t,...a)=>{FLU.ts=typeof t==='number'?t:0;
   if(window.__CMG&&!LGF.on){if(m0===null)m0=CMG.MAX;CMG.MAX=driving&&!PCA.on?3:m0}if(typeof RAP!=='undefined'&&RAP.puede&&!RAP.gob&&driving&&!PCA.on&&!RACE.on&&!REP.on)RAP.gob=true;
   {const d=R.domElement;if(d.width!==FLU.cw||d.height!==FLU.ch){FLU.cw=d.width;FLU.ch=d.height;FLU.ep=(FLU.ep||0)+1}}
   const c=performance.now();try{return q(t,...a)}finally{const d=performance.now()-c;FLU.js+=d;FLU.jsN++;if(window.__FLT)__FLT.imagen(d)}}))}
 // ---- 6) calidad automática: la meta son 60 (o lo que dé la pantalla), y se toca lo que de verdad va justo
 {const f=resolucionAdaptativa;let t=0,n=0,u=0,mal=0,bien=0,espera=6000,len=0;const H=[];   // H: los intervalos más cortos vistos, para saber a cuánto va la pantalla
 resolucionAdaptativa=function(dt){FLU.f++;   // imágenes de verdad (con el límite de 30, una de cada dos vueltas no dibuja)
  if(dt>.006&&(H.length<8||dt<H[7])){H.push(dt);H.sort((a,b)=>a-b);if(H.length>8)H.pop()}
  if(FLU.no||FLU.mov||FPSLIM.on||!driving||LGR.on||MR.on||RACE.on||REP.on)return f(dt);
   if(window.__TRAILER||window.NOADAPT||PCA.on||window.__RAP?.on||document.hidden||(dt>.2?++len<4:(len=0))){t=n=0;FLU.js=FLU.jsN=0;return}
   t+=dt;n++;if(t<1.5)return;const ft=t/n,js=FLU.js/Math.max(1,FLU.jsN)/1000;t=n=0;FLU.js=FLU.jsN=0;FLU.med={ms:+(ft*1000).toFixed(1),js:+(js*1000).toFixed(1)};const ah=performance.now();if(ah-u<espera)return;
   const min=Math.min(CVN.pm,PRmax);let nv=prAct;
   const meta=Math.max(1/60,H.length>7?H[7]:0);FLU.med.meta=+(meta*1000).toFixed(1);if(ft>meta*1.11){bien=0;if(++mal<2)return;mal=0;const cpu=js>.0125;
    if(cpu&&QF>CVN.qm)QF=Math.max(CVN.qm,QF-.1);else if(prAct>min)nv=Math.max(min,prAct-(ft>meta*1.5?.2:.1));else if(QF>CVN.qm)QF=Math.max(CVN.qm,QF-.1);else return;u=ah;espera=4000;FLU.baja=ah}
   else{mal=0;if(ah-(FLU.baja||-1e9)<45000)return;if(++bien<4)return;bien=0;if(QF<CVN.q&&js<.009)QF=Math.min(CVN.q,QF+.1);else if(prAct<PRmax)nv=Math.min(PRmax,prAct+.1);else return;u=ah;espera=6000}
   if(Math.abs(nv-prAct)>.01){prAct=nv;R.setPixelRatio(nv);frame()}FLU.cal={pr:+prAct.toFixed(2),qf:+QF.toFixed(2)}}}
}
// ---------- fin de fluidez.js
