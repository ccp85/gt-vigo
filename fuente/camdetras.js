// ---------- Cámara pegada detrás (camdetras.js) ----------
// Tercera persona muy de cerca, justo detrás de lo que llevas: coche, moto, bici, moto de agua, lancha, cualquier barco y helicóptero. Es la
// primera vista del mundo abierto. 🎥 Cámara (tecla C) pasa: pegada detrás → cercana → alta → interior o primera persona; en el agua y en
// vuelo, pegada detrás ↔ de lejos. Se recuerda en localStorage gtvigo_camdetras («tierra»+«agua y aire», p. ej. 11).
// La distancia sale del tamaño de cada vehículo: el coche se mide al vestirlo, los barcos traen eslora y manga (window.__BCJ). Si detrás hay
// una pared se acerca y sube. Medidas en unidades del juego antes de la corrección de proporcion.js, que lo encoge todo por igual.
// No actúa en carrera, reparto, minijuegos con cámara propia, túnel, avioneta ni de pasajero. En el salvamento, al rescatar manda svCam.
// window.__CAMDET_OFF=true la quita. Estado en window.__CDT. Va detrás de bicipov.js (edit_camdetras.py).
const CDT={t:true,a:true,c:null,k:null,m:null,L:new THREE.Vector3(),W:new THREE.Vector3(),
 // l: del centro a la trasera · h: alto · g: hueco entre la trasera y la cámara · y: alto de la cámara · de: a qué distancia mira por delante · ym: alto al que mira · gi: lo rápido que sigue el giro
 bici:{l:.014,h:.025,g:.042,y:.034,de:.12,ym:.016,gi:7},agua:{l:.064,h:.062,g:.075,y:.078,de:.26,ym:.034,gi:5},heli:{l:.235,h:.14,g:.1,y:.165,de:.6,ym:.06,gi:5}};window.__CDT=CDT;
try{const v=localStorage.getItem('gtvigo_camdetras');if(v){CDT.t=v[0]==='1';CDT.a=v[1]==='1'}else{CAMC=0;localStorage.setItem('gtvigo_camdetras','11')}}catch(e){}
const cdtAgua=()=>MODO==='moto'||MODO==='heli',cdtTierra=()=>MODO==='coche'||MODO==='motoc'||MODO==='bici';
const cdtSitio=()=>driving&&!window.__CAMDET_OFF&&!window.__TRAILER&&!RACE.on&&!REP.on&&!LGR.on&&!MR.on&&!GJ.on&&!BK.on&&!SG.on&&!P.tun&&!P.ferry&&!(window.__AVI&&__AVI.on)&&(cdtAgua()||cdtTierra());
const cdtVale=()=>cdtSitio()&&(cdtAgua()?CDT.a:CDT.t&&CAMC===0);
// medidas del coche o la moto que llevas (solo al cambiar de vehículo)
function cdtMide(){const k=car.children[0]||null;if(CDT.k===k&&CDT.m)return CDT.m;CDT.k=k;car.updateMatrixWorld(true);const b=new THREE.Box3(),q=new THREE.Box3(),I=new THREE.Matrix4().copy(car.matrixWorld).invert(),M=new THREE.Matrix4();
 for(const o of car.children)o.traverseVisible(m=>{if(!m.isMesh||!m.geometry||!m.geometry.attributes.position)return;const t=Array.isArray(m.material)?m.material[0]:m.material;if(!t||t.transparent&&t.depthWrite===false)return;
  m.geometry.boundingBox||m.geometry.computeBoundingBox();q.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(I,m.matrixWorld));if(isFinite(q.min.x))b.union(q)});
 const s=car.scale.y,en=(v,a,z)=>Number.isFinite(v)?Math.max(a,Math.min(z,v)):a,l=en(-b.min.x*s,.014,.13),h=en(b.max.y*s,.02,.075),w=en((b.max.z-b.min.z)*s,.01,.06);
 return CDT.m={l,h,g:Math.max(w*1.42,h*1.2),y:h*1.2+.008,de:.12+l,ym:h*.55,gi:7}}
function cdtBarco(){const B=window.__BCJ;if(!B)return CDT.agua;if(CDT.b&&CDT.b.B===B)return CDT.b;const s=.85,L=B.L*s,w=Math.min(B.B*s,L*.45),h=Math.max(.05,Math.min(.34*L,1.6*w));
 return CDT.b={B,l:L/2,h,g:Math.max(.075,w*1.05),y:h*1.15+.02,de:.2+L*.55,ym:h*.5,gi:Math.max(2.2,5-L)}}
// cuánto sitio hay detrás, en el agua y en el aire (en tierra, proLibre de proporcion.js)
function cdtLibre(y,dx,dy,dz,h){if(!window.OBST)return 1;_proO.set(P.x,y+h*.6,P.y);_proV.set(dx,dy-h*.6,dz);const l=_proV.length();_proV.divideScalar(l);RC.set(_proO,_proV);RC.far=l+.03;const q=RC.intersectObjects(window.OBST,false)[0];return q?Math.max(.3,(q.distance-.03)/l):1}
function cdtCam(dt){const he=MODO==='heli',ag=MODO==='moto',D=he?CDT.heli:ag?cdtBarco():MODO==='bici'?CDT.bici:cdtMide(),gy=he?P.z:ag?-.03:MODO==='bici'&&BCM.o?BCM.o.y:car.position.y;
 const v=Math.min(1,Math.abs(P.v)),c=CDT.c&&CDT.c.D===D&&Math.hypot(P.x-CDT.c.x,P.y-CDT.c.z)<.5?CDT.c:CDT.c={D,a:P.a,r:1,q:1,n:0,y:gy};c.x=P.x;c.z=P.y;
 const da=Math.atan2(Math.sin(P.a-c.a),Math.cos(P.a-c.a));c.a+=da*Math.min(1,dt*D.gi);if(he||Math.abs(gy-c.y)>.05)c.y=gy;else c.y+=(gy-c.y)*Math.min(1,dt*14);
 const X=Math.cos(c.a),Z=-Math.sin(c.a),d=D.l+D.g*(1+.4*v),h=D.y+D.h*.12*v;
 if(c.n++%2===0)c.q=he||ag?cdtLibre(c.y,-X*d,h,-Z*d,D.h):proLibre(c.y,-X*d,h,-Z*d);c.r+=(c.q-c.r)*Math.min(1,dt*(c.q<c.r?18:3));
 const r=c.r,j=Math.max(0,1-r*1.1),de=D.de+(D.l-D.de)*j,w=CDT.W.set(P.x-X*d*r,c.y+h+j*D.h*1.3,P.y-Z*d*r),l=CDT.L.set(P.x+X*de,c.y+D.ym*(1-.5*j),P.y+Z*de);
 // cuesta abajo el suelo de detrás queda más alto (solo desniveles pequeños: así no salta encima de un puente)
 const g=groundY(w.x,w.z);if(!he&&!ag&&Math.abs(g-c.y)<.04)w.y=Math.max(w.y,g+.02);else if(he||ag)w.y=Math.max(w.y,g+.04);
 if(he){l.y-=Math.min(.16,Math.max(0,P.z-groundY(P.x,P.y))*.05);svCam(w);svLook(l)}
 pcam.up.set(0,1,0);pcam.position.copy(w);pcam.lookAt(l);pcam.fov=(he?58:57)+(cv.clientWidth<cv.clientHeight?12:0)+9*v;pcam.updateProjectionMatrix();camInit=true}
{const c0=proCam;proCam=function(dt,gy){if(cdtVale()){PRO.c=null;return}c0(dt,gy)}}
{const u0=updateCar;updateCar=function(dt){u0(dt);if(cdtVale())cdtCam(dt);else CDT.c=null}}
{const c0=camCambia,guarda=()=>{try{localStorage.setItem('gtvigo_camdetras',(CDT.t?'1':'0')+(CDT.a?'1':'0'))}catch(e){}},di=t=>mostrar('🎥 '+t);
 camCambia=function(){if(!cdtSitio())return c0();
  if(cdtAgua()){CDT.a=!CDT.a;window.CD=undefined;guarda();di(CDT.a?'Cámara pegada detrás':'Cámara de lejos');return}
  if(CAMC===0&&CDT.t){CDT.t=false;window.CD=undefined;guarda();di(__PRO.act?'Cámara cercana':'Cámara de persecución');return}
  c0();if(CAMC===0){CDT.t=true;guarda();di('Cámara pegada detrás')}};
 document.getElementById('bCam').onclick=()=>camCambia()}
// ---------- fin de camdetras.js
