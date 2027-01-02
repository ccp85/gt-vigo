// ---------- Franja de la Porta do Sol (franjasol.js)
// la zona peatonal del Casco Vello venía como una lámina de triángulos muy grandes que no seguía el terreno: cruzaba la plaza a
// más de un metro del suelo y tapaba los pies de la gente. Se quita entera; debajo está el suelo que ya se pisa
function franjaSol(){let k=0;scene.traverse(o=>{if(!o.isMesh||!/^piezas/.test(o.name)||o.userData.franja)return;const g=o.geometry,P=g.attributes.position,I=g.index;if(!P||!I)return;
  if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<86.2||bb.min.x>88.1||bb.max.z<17||bb.min.z>18.4)return;
  const n=P.count,par=new Int32Array(n).map((_,i)=>i),fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i},V=new THREE.Vector3(),W=new Float32Array(n*3),kk=new Map();
  for(let i=0;i<n;i++){V.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=V.x;W[i*3+1]=V.y;W[i*3+2]=V.z;const q=Math.round(V.x*2e3)+','+Math.round(V.y*2e3)+','+Math.round(V.z*2e3),j=kk.get(q);if(j===undefined)kk.set(q,i);else par[fd(i)]=fd(j)}
  for(let t=0;t<I.count;t+=3){const a=fd(I.getX(t));par[fd(I.getX(t+1))]=a;par[fd(I.getX(t+2))]=a}
  const C=new Map();for(let t=0;t<I.count;t+=3){const a=I.getX(t),b=I.getX(t+1),c=I.getX(t+2),r=fd(a);let e=C.get(r);if(!e)C.set(r,e={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,A:0,S:0});
   for(const i of[a,b,c]){e.x0=Math.min(e.x0,W[i*3]);e.x1=Math.max(e.x1,W[i*3]);e.z0=Math.min(e.z0,W[i*3+2]);e.z1=Math.max(e.z1,W[i*3+2])}
   {const ux=W[b*3]-W[a*3],uy=W[b*3+1]-W[a*3+1],uz=W[b*3+2]-W[a*3+2],vx=W[c*3]-W[a*3],vy=W[c*3+1]-W[a*3+1],vz=W[c*3+2]-W[a*3+2];e.S+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2}
   e.A+=Math.abs((W[b*3]-W[a*3])*(W[c*3+2]-W[a*3+2])-(W[c*3]-W[a*3])*(W[b*3+2]-W[a*3+2]))/2}
  // solo la lámina: enorme, casi toda plana y pasando por la plaza
  const mal=new Set();for(const[r,e]of C){if(e.A>1)(PSOL.lam=PSOL.lam||[]).push([+e.A.toFixed(2),+(e.A/e.S).toFixed(3)]);if(e.A>1&&e.A/e.S>.8&&e.x0<88.1&&e.x1>86.2&&e.z0<18.4&&e.z1>17)mal.add(r)};if(!mal.size)return;
  const idx=[];for(let t=0;t<I.count;t+=3){if(mal.has(fd(I.getX(t)))){k++;continue}idx.push(I.getX(t),I.getX(t+1),I.getX(t+2))}
  const g2=new THREE.BufferGeometry();for(const a in g.attributes)g2.setAttribute(a,g.attributes[a]);g2.setIndex(idx);o.geometry=g2;o.userData.franja=1;colaBVH(o)});PSOL.franja=k}
// si la zona del puerto se descarga al alejarse y vuelve a cargarse, trae otra vez la lámina: se vuelve a quitar en la nueva
// (hasta que aparece, unas cuantas veces: las piezas pueden tardar un poco más que la zona)
setInterval(()=>{if(PSOL.franja==null)return;for(const z of ZROOTS){const r=z.root;if(!r||r.name!=='puerto'||!r.parent)continue;const u=r.userData;if(u.franja)continue;
  let ya=false;r.traverse(o=>{if(o.userData.franja)ya=true});if(ya||(u.franjaN=(u.franjaN||0)+1)>20){u.franja=1;continue}
  const k=PSOL.franja;try{franjaSol()}catch(e){console.warn('franjaSol',e);u.franja=1}if(!PSOL.franja)PSOL.franja=k}},900);
// ---------- fin de franjasol.js
