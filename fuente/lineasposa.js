// ---------- Marcas viales posadas en el asfalto (lineasposa.js)
// Las marcas venían a la misma altura que la calzada (casi la mitad, unos milímetros por debajo) y el asfalto se comía trozos: rayas de
// cebra en cuña y trazos cortados. Al cargar cada zona se mide la calzada bajo cada raya y se sube la raya hasta quedar justo encima.
const LPO={ms:0,n:0,zonas:{}};window.__LPO=LPO;
async function lineasPosa(root){if(window.__LPO_OFF)return;let lin=null;const C=[];root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;if(o.userData.lineasRectas)lin=o;else if(/^(calzada|carril|puente)/.test(o.name))C.push(o)});if(!lin||!C.length)return;
 let t0=performance.now(),ms=0;const cede=async()=>{const t=performance.now();if(t-t0<6)return;ms+=t-t0;await new Promise(r=>setTimeout(r,0));t0=performance.now()};
 // triángulos de la calzada en el mundo
 let nt=0;for(const m of C)nt+=(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3|0;const T=new Float32Array(nt*9);let k=0,x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const v=new THREE.Vector3();
 for(const m of C){const p=m.geometry.attributes.position,I=m.geometry.index,V=new Float32Array(p.count*3),e=m.matrixWorld;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(e);V[i*3]=v.x;V[i*3+1]=v.y;V[i*3+2]=v.z;x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);if(!(i&4095))await cede()}
  const n=(I?I.count:p.count)/3|0;for(let i=0;i<n*3;i++){const q=(I?I.getX(i):i)*3;T[k++]=V[q];T[k++]=V[q+1];T[k++]=V[q+2]}await cede()}
 const G=.1,NX=Math.floor((x1-x0)/G)+1,NZ=Math.floor((z1-z0)/G)+1,cn=new Uint32Array(NX*NZ+1);
 const caja=(t,f)=>{const o=t*9,i0=Math.floor((Math.min(T[o],T[o+3],T[o+6])-x0)/G),i1=Math.floor((Math.max(T[o],T[o+3],T[o+6])-x0)/G),j0=Math.floor((Math.min(T[o+2],T[o+5],T[o+8])-z0)/G),j1=Math.floor((Math.max(T[o+2],T[o+5],T[o+8])-z0)/G);for(let j=Math.max(0,j0);j<=Math.min(NZ-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(NX-1,i1);i++)f(j*NX+i)};
 for(let t=0;t<nt;t++){caja(t,c=>cn[c+1]++);if(!(t&2047))await cede()}for(let c=1;c<cn.length;c++)cn[c]+=cn[c-1];const en=new Uint32Array(cn[cn.length-1]),fi=cn.slice(0,NX*NZ);for(let t=0;t<nt;t++){caja(t,c=>{en[fi[c]++]=t});if(!(t&2047))await cede()}
 // la calzada más alta en (x,z) que esté cerca de la raya: la de un puente por encima o por debajo no cuenta
 const alt=(x,z,y)=>{const i=Math.floor((x-x0)/G),j=Math.floor((z-z0)/G);if(i<0||j<0||i>=NX||j>=NZ)return NaN;let b=NaN;for(let q=cn[j*NX+i],f=cn[j*NX+i+1];q<f;q++){const o=en[q]*9,ax=T[o],az=T[o+2],bx=T[o+3]-ax,bz=T[o+5]-az,cx=T[o+6]-ax,cz=T[o+8]-az,px=x-ax,pz=z-az,d=bx*cz-cx*bz;if(Math.abs(d)<1e-12)continue;
   const u=(px*cz-cx*pz)/d,w=(bx*pz-px*bz)/d;if(u<-1e-4||w<-1e-4||u+w>1.0002)continue;const h=T[o+1]+u*(T[o+4]-T[o+1])+w*(T[o+7]-T[o+1]);if(Math.abs(h-y)<.012&&!(h<=b))b=h}return b};
 const g=lin.geometry,A=g.attributes.position,I=g.index.array,N=I.length,M=lin.matrixWorld,inv=M.clone().invert(),SUBE=.00035;let n=0;
 for(let q=0;q<N;){const b=I[q],cu=q+5<N&&I[q+3]===b&&Math.max(I[q+1],I[q+2],I[q+4],I[q+5])===b+3,nv=cu?4:3;q+=cu?6:3;const P=[];for(let i=0;i<nv;i++)P.push(new THREE.Vector3().fromBufferAttribute(A,b+i).applyMatrix4(M));
  let ok=0;for(const p of P){const h=alt(p.x,p.z,p.y);if(h===h){p.y=h;ok++}}if(!ok)continue;
  // la calzada puede abombarse entre las esquinas: se sube la raya entera lo que asome
  let s=0;const mira=(x,z,y)=>{const h=alt(x,z,y);if(h-y>s)s=h-y};
  if(cu){const L=Math.hypot(P[1].x-P[0].x,P[1].z-P[0].z),W=Math.hypot(P[3].x-P[0].x,P[3].z-P[0].z),a=Math.max(2,Math.min(12,Math.ceil(L/.012))),c=Math.max(2,Math.min(12,Math.ceil(W/.012)));
   // el cuadro son dos triángulos con la diagonal 0-2
   for(let i=0;i<=a;i++)for(let j=0;j<=c;j++){const u=i/a,w=j/c,y=u>=w?P[0].y+(P[1].y-P[0].y)*u+(P[2].y-P[1].y)*w:P[0].y+(P[3].y-P[0].y)*w+(P[2].y-P[3].y)*u;mira(P[0].x+(P[1].x-P[0].x)*u+(P[3].x-P[0].x)*w,P[0].z+(P[1].z-P[0].z)*u+(P[3].z-P[0].z)*w,y)}}
  else for(const[a,c,d]of[[1/3,1/3,1/3],[.5,.5,0],[0,.5,.5],[.5,0,.5]])mira(P[0].x*a+P[1].x*c+P[2].x*d,P[0].z*a+P[1].z*c+P[2].z*d,P[0].y*a+P[1].y*c+P[2].y*d);
  s=Math.min(s,.004)+SUBE;for(let i=0;i<nv;i++){P[i].y+=s;P[i].applyMatrix4(inv);A.setXYZ(b+i,P[i].x,P[i].y,P[i].z)}n++;if(!(n&127))await cede()}
 A.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();LPO.n+=n;LPO.zonas[root.name]=[n,Math.round(ms+performance.now()-t0)]}
// ---------- fin de lineasposa.js
