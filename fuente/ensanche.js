// ---------- Calles ensanchadas a su medida (ensanche.js)
// En el modelo todas las calles menores miden lo mismo (.135) y en Colón bajo y en la Rúa do Areal no cabían sus carriles. Aquí, nada más
// abrir cada zona y antes de pintar las líneas, se recorta la acera (y el césped) por el bordillo nuevo, se pone asfalto en la franja
// ganada y se pasa a calzada en el mapa de celdas. Los cantos del bordillo los pone calles.js como en el resto.
// Franjas en vigo_ensanche.json (herramientas/ensanche_hornear.mjs): por franja, puntos [x,z,y del bordillo viejo, x,z,y del nuevo].
// Las mismas funciones las usa lineas_hornear.mjs. ?ensanche=0 lo quita (hay que cargar entonces las líneas de antes); estado en window.__ENS.
const ENS={J:null,cel:0,n:{}};if(typeof window!=='undefined')window.__ENS=ENS;
// cuadros convexos [x0,z0,...x3,z3] de una franja
function ensCuadros(J){const Q=[];for(const F of J)for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i],q=[[a[0],a[1]],[b[0],b[1]],[b[3],b[4]],[a[3],a[4]]];let s=0;for(let k=0;k<4;k++){const p=q[k],r=q[(k+1)%4];s+=p[0]*r[1]-r[0]*p[1]}if(Math.abs(s)<1e-7)continue;if(s<0)q.reverse();q.bb=[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];Q.push(q)}return Q}
// quita de un triángulo (en el mundo, [x,y,z] x3) lo que cae en los cuadros; null si no lo tocan, o los polígonos que quedan
function ensResta(T,Q){const x0=Math.min(T[0][0],T[1][0],T[2][0]),x1=Math.max(T[0][0],T[1][0],T[2][0]),z0=Math.min(T[0][2],T[1][2],T[2][2]),z1=Math.max(T[0][2],T[1][2],T[2][2]);let L=null;
 for(const q of Q){const b=q.bb;if(x1<b[0]||x0>b[2]||z1<b[1]||z0>b[3])continue;const N=[];let toca=false;for(const P of L||[T]){let den=P;const fue=[];for(let k=0;k<4&&den.length>2;k++){const a=q[k],c=q[(k+1)%4],dx=c[0]-a[0],dz=c[1]-a[1],A=[],B=[],h=den.map(p=>dx*(p[2]-a[1])-dz*(p[0]-a[0]));
    for(let i=0;i<den.length;i++){const j=(i+1)%den.length,p=den[i],r=den[j];(h[i]>=0?A:B).push(p);if(h[i]>=0!==h[j]>=0){const t=h[i]/(h[i]-h[j]),m=[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t,p[2]+(r[2]-p[2])*t];A.push(m);B.push(m)}}
    if(B.length>2)fue.push(B);den=A}
   let ar=0;for(let i=1;i+1<den.length;i++)ar+=Math.abs((den[i][0]-den[0][0])*(den[i+1][2]-den[0][2])-(den[i+1][0]-den[0][0])*(den[i][2]-den[0][2]));
   if(den.length>2&&ar>1e-9){toca=true;N.push(...fue)}else N.push(P)}if(toca)L=N}
 return L}
// triángulos de asfalto de las franjas, mirando hacia arriba
function ensAsfalto(J){const O=[];for(const F of J)for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i],q=[[a[0],a[2],a[1]],[b[0],b[2],b[1]],[b[3],b[5],b[4]],[a[3],a[5],a[4]]];for(const t of[[0,1,2],[0,2,3]]){const[p,r,s]=t.map(k=>q[k]),up=(r[2]-p[2])*(s[0]-p[0])-(r[0]-p[0])*(s[2]-p[2]);if(Math.abs(up)<1e-10)continue;O.push(...p,...(up>0?[...r,...s]:[...s,...r]))}}return O}
if(typeof fetch==='function'&&typeof location!=='undefined'&&!/[?&]ensanche=0/.test(location.search))ENS.pr=fetch('vigo_ensanche.json').then(r=>r.ok?r.json():null).then(j=>{ENS.J=j}).catch(e=>console.warn('ensanche',e));
async function ensZona(root,id){if(id!=='centro'&&id!=='puerto'||!ENS.pr)return;await ENS.pr;if(!ENS.J)return;const Q=ensCuadros(ENS.J),V=new THREE.Vector3(),B=new THREE.Box3();let x0=9e9,z0=9e9,x1=-9e9,z1=-9e9,n=0,cal=null;for(const q of Q){x0=Math.min(x0,q.bb[0]);z0=Math.min(z0,q.bb[1]);x1=Math.max(x1,q.bb[2]);z1=Math.max(z1,q.bb[3])}
 root.updateMatrixWorld(true);const mas=[];const malla=(P,o,nom)=>{const inv=root.matrixWorld.clone().invert(),A=new Float32Array(P);for(let i=0;i<A.length;i+=3){V.set(A[i],A[i+1],A[i+2]).applyMatrix4(inv);A[i]=V.x;A[i+1]=V.y;A[i+2]=V.z}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(A,3));g.setIndex([...Array(A.length/3).keys()]);
   if(o.geometry.attributes.normal)g.computeVertexNormals();if(o.geometry.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(A.length/3*2),2));const m=new THREE.Mesh(g,o.material);m.name=nom;mas.push(m)};
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(/^calzada/.test(o.name)&&!cal)cal=o;if(!/^(aceras|verde)/.test(o.name))return;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!ix)return;if(!g.boundingBox)g.computeBoundingBox();B.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(B.max.x<x0||B.min.x>x1||B.max.z<z0||B.min.z>z1)return;const N=[],e=o.matrixWorld;let ch=0;
  for(let t=0;t<ix.count;t+=3){V.fromBufferAttribute(p,ix.getX(t)).applyMatrix4(e);if(V.x<x0-4||V.x>x1+4||V.z<z0-4||V.z>z1+4)continue;const T=[[V.x,V.y,V.z]];for(const k of[1,2]){V.fromBufferAttribute(p,ix.getX(t+k)).applyMatrix4(e);T.push([V.x,V.y,V.z])}
   const L=ensResta(T,Q);if(!L)continue;ch++;const a=ix.getX(t);ix.setX(t+1,a);ix.setX(t+2,a);for(const P of L)for(let i=1;i+1<P.length;i++)N.push(...P[0],...P[i],...P[i+1])}
  if(ch){ix.needsUpdate=true;n+=ch;if(N.length)malla(N,o,o.name+'_ens')}});
 if(cal&&id==='centro')malla(ensAsfalto(ENS.J),cal,'calzada_ens');for(const m of mas)root.add(m);ENS.n[id]=n;ensCeldas()}
// el mapa de celdas (por dónde van coches y peatones, y el plano): la franja es calzada
function ensCeldas(){if(ENS.cel||!ENS.J)return;if(typeof MAPA==='undefined'||!MAPA||!MI){setTimeout(ensCeldas,600);return}ENS.cel=1;const r=MAPA.res;let n=0;for(const F of ENS.J)for(let i=1;i<F.length;i++){const a=F[i-1],b=F[i];for(let u=0;u<1;u+=.2)for(let v=0;v<=1;v+=.1){const k=(p,q,s,t)=>(p*(1-u)+q*u)*(1-v)+(s*(1-u)+t*u)*v,x=k(a[0],b[0],a[3],b[3]),z=k(a[1],b[1],a[4],b[4]),y=k(a[2],b[2],a[5],b[5]),c=Math.round((x-MAPA.ox)*r),d=Math.round((z-MAPA.oy)*r);if(c<0||d<0||c>=MAPA.w||d>=MAPA.h)continue;const o=(d*MAPA.w+c)*4,t=Math.round(MI[o]/40);if(t===1||t===5){MI[o]=80;MI[o+1]=Math.max(0,Math.min(255,Math.round(y/MAPA.zmax*255)));n++}}}ENS.celdas=n}
// ---------- fin de ensanche.js
