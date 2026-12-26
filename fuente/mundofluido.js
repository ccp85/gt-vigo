// ---------- Mundo abierto fluido · mundofluido.js (lo mete edit_mundofluido.py) ----------
// ¿Se ve el mar desde la cámara? Dos rayos por imagen, en abanico (24 direcciones): el mapa dice dónde hay agua en esa dirección
// (la más cercana y la más lejana, hasta 840 m) y el rayo mira si lo tapan los edificios de verdad o el terreno. Una vuelta entera
// sin ver agua (~0,4 s) y se deja de dibujar su reflejo, que era volver a dibujar la ciudad; en cuanto un rayo la ve, vuelve.
const MFL={off:/[?&]mundofluido=0/.test(location.search),tV:-1e9,ve:true,k:0,s:0,rc:new THREE.Raycaster(),d:new THREE.Vector3()};window.__MFL=MFL;MFL.rc.firstHitOnly=true;
const mflSuelo=()=>MODO==='coche'||MODO==='pie'||MODO==='skate';
const mflVeMar=()=>MFL.off||!mflSuelo()||MFL.ve;
function mflRayo(k,lej){const c=pcam.position,d=pcam.getWorldDirection(MFL.d),ab=Math.min(3.1,Math.atan(Math.tan(pcam.fov*Math.PI/360)*pcam.aspect)+.12),a=Math.atan2(d.z,d.x)+ab*(((k*7)%24+Math.random())/12-1),cx=Math.cos(a),cy=Math.sin(a),h=ARF.h;let D=0,M=-1e9;
 for(let s=.15;s<12;s+=.12){const q=cell(c.x+cx*s,c.z+cy*s);if(q.t<=0){if((h-c.y)/s<M)continue;D=s;if(!lej)break}else{const p=(q.z-c.y)/s;if(p>M)M=p}}   // M: el terreno también tapa
 if(!D)return false;d.set(cx*D,h-c.y,cy*D);const L=d.length();MFL.rc.set(c,d.multiplyScalar(1/L));MFL.rc.far=L;
 const x0=Math.min(c.x,c.x+cx*D),x1=Math.max(c.x,c.x+cx*D),z0=Math.min(c.z,c.z+cy*D),z1=Math.max(c.z,c.z+cy*D),li=MFL.li||(MFL.li=[]);li.length=0;
 for(const o of window.OBST||[]){let b=o.userData.bbw;if(!b){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b=o.userData.bbw=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)}
  if(b.min.x>x1||b.max.x<x0||b.min.z>z1||b.max.z<z0)continue;
  // cruce del rayo con la caja, visto desde arriba
  const e1=(b.min.x-c.x)/cx,e2=(b.max.x-c.x)/cx,f1=(b.min.z-c.z)/cy,f2=(b.max.z-c.z)/cy;if(Math.max(Math.min(e1,e2),Math.min(f1,f2),0)>Math.min(Math.max(e1,e2),Math.max(f1,f2),D))continue;li.push(o)}
 return !MFL.rc.intersectObjects(li,false).length}
function mflMar(){if(!mflSuelo()||!MAPA||!(window.OBST||[]).length||window.__CAM||window.__CAMO||window.__CAMV||PCA.on){MFL.ve=true;MFL.s=0;return}const now=performance.now();
 for(let q=0;q<2;q++){if(mflRayo(MFL.k>>1,MFL.k&1)){MFL.tV=now;MFL.s=0;if(!MFL.ve){MFL.ve=true;ARF.tV=-1e9}}else MFL.s++;MFL.k=(MFL.k+1)%48}
 if(MFL.ve&&MFL.s>=48&&now-MFL.tV>1200){MFL.ve=false;ARF.tV=-1e9}}
// barcos del Náutico (700.000 triángulos): fuera si estás a más de 350 m y desde ahí no se ve el mar
function mflTick(){if(window.LITE||MFL.off||REP.on)return;if(!driving){if(NVF.lj)nvfLejos(true);return}mflMar();nvfLejos()}
const mflLejos=()=>mflSuelo()&&!MFL.ve?1:99;
// ---------- fin de mundofluido.js
