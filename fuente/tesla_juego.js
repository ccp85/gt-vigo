// ---------- Tesla Model 3 vivo en el juego (tesla_juego.js, metido por edit_tesla3.py después de los vehículos oficiales)
// Los demás coches oficiales se aplanan en una malla por material; el Tesla no: se conduce con su rig (ruedas que giran y
// se orientan con Ackermann, cabeceo y balanceo, luces de freno, volante, brazos con IK y pantalla central). Va dentro de una
// «caja» invisible (teslaCaja) con sus medidas, para que vestirCoche lo copie entero y la cabina sepa dónde sentarse.
// Vista interior: en vez de la cabina común, la cámara va en el ojo del conductor dentro del propio coche (plano cercano
// pequeño mientras dura), con el FOV de teslaFov y la cabeza escondida. Con window.__TESLA_1P_OFF=true vuelve la cabina común.
function teslaJuego(m,i){const K=.038;m.scale.setScalar(K);m.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
 const geo=new THREE.BoxGeometry(sz.x,sz.y,sz.z);geo.translate(c.x,c.y,c.z);
 const caja=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));caja.name='teslaCaja';caja.frustumCulled=false;caja.castShadow=false;caja.userData.oficial='coche'+i;
 caja.add(m);const out=new THREE.Group();out.add(caja);out.add(manchaSombra(.09,.18));const h=hazFaros(.085);h.scale.set(1.6,1,1.6);out.add(h);
 out.scale.setScalar(.6);out.userData.tipo='oficial'+i;return out}
const TES={on:false,near0:.01,t:0,raiz:null,ck:null,eye:new THREE.Vector3(),q1:new THREE.Quaternion(),q2:new THREE.Quaternion(),
 qy:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-Math.PI/2),qp:new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-.1),s:new THREE.Vector3(),st:0};
window.__TES=TES;
function teslaRaiz(){try{const c0=car.children[0];if(TES.ck!==c0){TES.ck=c0;TES.raiz=car.getObjectByName('teslaRaiz')||null}return TES.raiz}catch(e){return null}}
function teslaFuera(){TES.on=false;pcam.near=TES.near0||.01;pcam.updateProjectionMatrix()}
// cada fotograma: ruedas, carrocería, luces, volante, brazos y pantalla del Tesla que conduces
(function teslaTick(){requestAnimationFrame(teslaTick);try{const n=performance.now(),dt=Math.min(.1,(n-(TES.t||n))/1000);TES.t=n;
 const r=teslaRaiz();if(TES.on&&!(CAB&&CAB.on))teslaFuera();if(!r||!window.__TESLA_API)return;
 const dentro=!!(driving&&MODO==='coche');r.getWorldScale(TES.s);const ups=Math.max(1e-6,TES.s.x);
 let st=0,ac=0,fr=0;try{st=((keys.left?1:0)-(keys.right?1:0))*(typeof JOY!=='undefined'&&JOY.act?JOY.k:1);ac=keys.up?1:0;fr=keys.down&&P.v>.002?1:0}catch(e){}
 TES.st+=(st-TES.st)*Math.min(1,dt*6);
 let h=12;try{h=((CIELO.h%24)+24)%24}catch(e){}
 window.__TESLA_API.actualizar(r,dt,{speed:dentro?P.v/ups:0,steer:dentro?TES.st:0,brake:dentro?fr:0,accel:dentro?ac:0,turnSignal:0,lightsOn:h<7.6||h>21.2,
  isPlayerInside:dentro,isFirstPerson:TES.on,doorsOpen:false,hora:String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0')})}catch(e){}})();
// vista interior propia del Tesla
{const c0=cabCam;cabCam=function(dt,gy){const r=teslaRaiz();if(!r||window.__TESLA_1P_OFF||!window.__TESLA_API)return c0(dt,gy);
 if(CAB.g)CAB.g.visible=false;CAB.on=true;if(!TES.on){TES.on=true;TES.near0=pcam.near||.01;CAB.qi=false}
 const A=r.userData.cameraAnchors||window.__TESLA_API.rig(r).anclas;car.updateMatrixWorld(true);A.firstPerson.getWorldPosition(TES.eye);
 const qCar=car.getWorldQuaternion(TES.q1);if(!CAB.qi){CAB.q.copy(qCar);CAB.qi=true}else CAB.q.slerp(qCar,Math.min(1,dt*12));
 pcam.up.set(0,1,0);pcam.position.copy(TES.eye);pcam.quaternion.copy(TES.q2.copy(CAB.q).multiply(TES.qy)).multiply(TES.qp);
 const asp=cv.clientWidth/Math.max(1,cv.clientHeight);pcam.near=.0028;pcam.fov=window.__TESLA_API.teslaFov(asp);pcam.updateProjectionMatrix();camInit=false;window.CD=undefined}}
{const o0=cabOff;cabOff=function(){if(TES.on)teslaFuera();return o0()};window.cabOff=cabOff}
// (los que dejas aparcados se quedan sin conductor con cm2SinConductor de cochesmejor.js)
// ---------- fin de tesla_juego.js
