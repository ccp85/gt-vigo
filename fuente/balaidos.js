// ---------- Estadio de Balaídos (balaidos.js) ----------
// Estadio municipal de Balaídos en su manzana, tras la reforma: las cuatro gradas y la piel celeste que lo envuelve (la de Gol se
// está rematando en diciembre de 2026; aquí va ya cerrada). Con la ortofoto del IGN, OpenStreetMap y Street View (mayo de 2026) como
// referencia; geometría y texturas propias. Sustituye a los anillos azules que traía el mapa. Zona 'centro'.
// · Piel de placas metálicas celestes por tramos ondulados, con las rendijas oscuras entre tramo y tramo, sobre un bajo negro con
//   las puertas numeradas; cubierta corrida de chapa clara con su malla por debajo.
// · Dos anillos de gradas con asientos celestes, azules y blancos, vomitorios, banquillos, videomarcadores y vallas del césped.
// · Se puede entrar a pie o en coche por los túneles de Marcador y de Gol y pisar el césped.
// · Letras grandes de la explanada, torres de luz y pavimento alrededor.
// El campo se ha encajado entre la avenida do Fragoso y la de Citroën del juego, algo más juntas que en la realidad.
// ?balaidos=0 lo quita; estado en window.__BLD.
const BLD={hecha:0,off:/[?&]balaidos=0/.test(location.search)};window.__BLD=BLD;
function bldChk(){if(BLD.hecha||BLD.off||!MAPA||!MI)return;const t=performance.now();if(t-(BLD.t||0)<800)return;BLD.t=t;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='centro'&&q.root.parent);if(!z)return;
 if(sueloRap(69.6,59.5)==null||sueloRap(68.2,59.9)==null||sueloRap(71.0,59.3)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^(edificios|piezas)/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.5&&(BLD.esp=(BLD.esp||0)+1)<60)return;
 BLD.hecha=1;const r=z.root;setTimeout(()=>{if(!r.parent){BLD.hecha=0;return}try{bldCrea(r)}catch(e){console.warn('balaidos',e);BLD.err=String(e)+' '+String(e.stack).slice(0,600)}},1700)}
function bldCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='balaidos';
 const K=.0139,m=v=>v*K,VM=.025;// horizontal: 1 m = .0139; en vertical las plantas del juego miden .072 (3 m ≈ .075)
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 let s2=1719;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const ruido=(x,W,H,n,a=.3,c1=255,c0=0)=>{for(let i=0;i<n;i++){const g=r2()<.5?c0:c1;x.fillStyle=`rgba(${g},${g},${g},${r2()*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}};
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),RAWS=new Map(),raw=(mat,arr,uv,solid=false)=>{const MP=solid?RAWS:RAW;if(!MP.has(mat))MP.set(mat,{p:[],u:[]});const R=MP.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // cuadrilátero A-B-C-D; con no=[nx,nz] (hacia fuera) se da la vuelta si hace falta para que mire hacia fuera
 const quad=(mat,A,B,C,D,uv,solid,no)=>{if(no){const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],nz=e1[0]*e2[1]-e1[1]*e2[0];
   if(nx*no[0]+nz*no[1]<0){raw(mat,[...A,...C,...B,...A,...D,...C],[uv[0],uv[1],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],solid);return}}
  raw(mat,[...A,...B,...C,...A,...C,...D],[uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[0],uv[1],uv[4],uv[5],uv[6],uv[7]],solid)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);return a/2};
 const ccw=P=>area(P)>0?P.slice():P.slice().reverse();
 // normal horizontal del lado a-b que mira hacia fuera del polígono P
 const outN=(P,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(dentroP(P,(a[0]+b[0])/2+n[0]*.003,(a[1]+b[1])/2+n[1]*.003))n=[-n[0],-n[1]];return n};
 const zonas=[],huella=P=>zonas.push(P);
 // plano horizontal de un polígono (ShapeGeometry) a la altura y, UV en unidades/esc
 const tapa=(P,y,mat,esc,solid=false,abajo=false)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);if(!abajo){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}}
  g.computeVertexNormals();const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)/esc,p.getZ(i)/esc);p.setY(i,y)}const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(prep(g,!!mat.map));return g};
 // paredes de un polígono entre y0(x,z) e y1, UV: u en metros/escU, v por plantas (alto hv)
 const paredes=(P,y0f,y1,mat,escU,hv,solid=true,y0v=null)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-5)continue;const n=Math.max(1,Math.round(L/m(4)));
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],ya=y0f(p[0],p[1]),yb=y0f(q[0],q[1]),u0=L*k/n/escU,u1=L*(k+1)/n/escU,base=y0v==null?y1:y0v;
    quad(mat,[p[0],ya,p[1]],[q[0],yb,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[u0,(ya-base)/hv,u1,(yb-base)/hv,u1,(y1-base)/hv,u0,(y1-base)/hv],solid,outN(P,a,b))}}};

 // ---- quitar del catastro lo que cae dentro (por encima del suelo)
 const quitaBloque=(Q)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;let R_=0;for(const q of Q)R_=Math.max(R_,Math.hypot(q[0]-cx,q[1]-cz));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|tejados|cubiertas|piezas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-R_||bb.min.x>cx+R_||bb.max.z<cz-R_||bb.min.z>cz+R_)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(dentroP(Q,mx,mz)&&Math.max(a.y,b.y,c.y)>gy(mx,mz)+.004){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 // ---- allanar un trozo del mapa: quita bordillos y murillos estrechos (apertura morfológica de radio r) y baja hasta ahí lo que sobresalga
 const llano=(P,r,mez,p=.02)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const nx=Math.ceil((x1-x0)/p),nz=Math.ceil((z1-z0)/p),w=nx+1,N=w*(nz+1),B=new Float32Array(N),K=Math.round(r/p),id=(i,j)=>j*w+i;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)B[id(i,j)]=gy(x0+i*p,z0+j*p);
  const paso=(A,f)=>{const C=new Float32Array(N),D=new Float32Array(N);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=A[id(i,j)];for(let k=Math.max(0,i-K);k<=Math.min(nx,i+K);k++)v=f(v,A[id(k,j)]);C[id(i,j)]=v}for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=C[id(i,j)];for(let k=Math.max(0,j-K);k<=Math.min(nz,j+K);k++)v=f(v,C[id(i,k)]);D[id(i,j)]=v}return D};
  let H=paso(paso(B,Math.min),Math.max);for(let n=0;n<24;n++){const Q=H.slice();for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let a=0,c=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+u,J=j+v;if(I>=0&&J>=0&&I<=nx&&J<=nz){a+=Q[id(I,J)];c++}}H[id(i,j)]=a/c}}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=id(i,j),t=mez?Math.min(1,Math.max(0,mez(x0+i*p,z0+j*p))):0;H[k]=(H[k]*(1-t)+B[k]*t)+.004}
  const alt=(x,z)=>{const u=Math.min(nx-1e-3,Math.max(0,(x-x0)/p)),v=Math.min(nz-1e-3,Math.max(0,(z-z0)/p)),i=u|0,j=v|0,a=u-i,b=v-j;return(H[id(i,j)]*(1-a)+H[id(i+1,j)]*a)*(1-b)+(H[id(i,j+1)]*(1-a)+H[id(i+1,j+1)]*a)*b};
  const a=new THREE.Vector3(),inv=new THREE.Matrix4(),bx=new THREE.Box3();let baj=0;const nom=new Set();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||/^(edificios|tejados|cubiertas|piezas|aceras|faldon|calzada|lineas|verde)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;const g=o.geometry,pos=g.attributes.position;if(!pos||pos.isInterleavedBufferAttribute)return;if(!g.boundingBox)g.computeBoundingBox();bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bx.max.x<x0||bx.min.x>x1||bx.max.z<z0||bx.min.z>z1)return;
   inv.copy(o.matrixWorld).invert();let ch=0;for(let i=0;i<pos.count;i++){a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);if(a.x<x0||a.x>x1||a.z<z0||a.z>z1||!dentroP(P,a.x,a.z))continue;const h=alt(a.x,a.z)-.004;if(a.y>h&&a.y<h+.075){a.y=h;a.applyMatrix4(inv);pos.setXYZ(i,a.x,a.y,a.z);ch++}}
   if(ch){pos.needsUpdate=true;baj+=ch;nom.add(o.name+':'+ch);if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}if(o.layers.mask!==1&&o.material&&o.material.clone)o.material=o.material.clone()}});
  (BLD.llano=BLD.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
 // recorta aceras, bordillos y calzada por el borde de P: lo de dentro se quita y lo que queda a caballo se trocea
 const CORTES=[];const recorta=P=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const L=[...CORTES];root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(aceras|faldon|calzada|lineas|verde|tierra)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;L.push(o)});let n=0;
  for(const o of L){const g=o.geometry,at=g.attributes,pos=at.position,ix=g.index;if(!pos||pos.isInterleavedBufferAttribute)continue;const cnt=ix?ix.count:pos.count,I=j=>ix?ix.getX(j):j,v=[0,1,2].map(()=>new THREE.Vector3()),nm=Object.keys(at),out={};for(const k of nm)out[k]=[];let ch=0;
   const lee=i=>{const q={};for(const k of nm){const A=at[k],w=[];for(let c=0;c<A.itemSize;c++)w.push(A.getComponent(i,c));q[k]=w}return q},med=(a,b)=>{const q={};for(const k of nm)q[k]=a[k].map((x,i)=>(x+b[k][i])/2);return q},pw=q=>{const w=new THREE.Vector3(...q.position).applyMatrix4(o.matrixWorld);return w};
   const parte=(a,b,c,d)=>{const A=pw(a),B=pw(b),C=pw(c),fu=Math.max(A.x,B.x,C.x)<x0||Math.min(A.x,B.x,C.x)>x1||Math.max(A.z,B.z,C.z)<z0||Math.min(A.z,B.z,C.z)>z1,l=[A.distanceTo(B),B.distanceTo(C),C.distanceTo(A)],m_=Math.max(...l);
    if(!fu&&m_>.012&&d<18&&!(dentroP(P,A.x,A.z)&&dentroP(P,B.x,B.z)&&dentroP(P,C.x,C.z)&&m_<.06)){if(l[0]===m_){const e=med(a,b);parte(a,e,c,d+1);parte(e,b,c,d+1)}else if(l[1]===m_){const e=med(b,c);parte(a,b,e,d+1);parte(a,e,c,d+1)}else{const e=med(c,a);parte(a,b,e,d+1);parte(e,b,c,d+1)}return}
    if(!fu&&dentroP(P,(A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3))return;for(const q of[a,b,c])for(const k of nm)out[k].push(...q[k])};
   for(let i=0;i+2<cnt;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(pos,I(i+k)).applyMatrix4(o.matrixWorld);if(Math.max(v[0].x,v[1].x,v[2].x)<x0||Math.min(v[0].x,v[1].x,v[2].x)>x1||Math.max(v[0].z,v[1].z,v[2].z)<z0||Math.min(v[0].z,v[1].z,v[2].z)>z1)continue;if(v[0].equals(v[1]))continue;
    // ¿toca el polígono? se mira con una rejilla de puntos del triángulo
    let toca=false;for(let a=0;a<=12&&!toca;a++)for(let b=0;a+b<=12;b++){const c=12-a-b;if(dentroP(P,(v[0].x*a+v[1].x*b+v[2].x*c)/12,(v[0].z*a+v[1].z*b+v[2].z*c)/12)){toca=true;break}}if(!toca)continue;
    const Q=[lee(I(i)),lee(I(i+1)),lee(I(i+2))];parte(Q[0],Q[1],Q[2],0);if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
   if(!ch)continue;n+=ch;if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}if(o.layers.mask!==1&&o.material&&o.material.clone)o.material=o.material.clone();
   if(out.position.length){const h=new THREE.BufferGeometry();for(const k of nm)h.setAttribute(k,new THREE.Float32BufferAttribute(out[k],at[k].itemSize));const mm=new THREE.Mesh(h,o.material);mm.name=o.name+'_corte';mm.receiveShadow=o.receiveShadow;mm.matrixAutoUpdate=false;mm.matrix.copy(o.matrixWorld);G.add(mm);mm.updateMatrixWorld(true);CORTES.push(mm)}}
  (BLD.corte=BLD.corte||[]).push(n)};
 // bordillo de hormigón donde el terreno de fuera queda más alto que el suelo nuevo
 const reborde=(P,alt,fuera)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.02),no=outN(P,a,b),q=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];for(let k=0;k<n;k++){const p=q(k),r=q(k+1),hp=fuera(p[0]+no[0]*.02,p[1]+no[1]*.02),hr=fuera(r[0]+no[0]*.02,r[1]+no[1]*.02),ap=alt(...p),ar=alt(...r);if(hp<ap+.003&&hr<ar+.003||hp>ap+.09)continue;
   quad(CON,[p[0],ap-.002,p[1]],[r[0],ar-.002,r[1]],[r[0],Math.max(ar,hr),r[1]],[p[0],Math.max(ap,hp),p[1]],[k*.1,.2,k*.1+.1,.2,k*.1+.1,.4,k*.1,.4],false,[-no[0],-no[1]])}}};
 // suelo nuevo de una pieza: malla de paso p con altura alt; mat y uv según el punto
 const manta=(P,alt,p,sel)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const SU=[];for(let z=z0;z<z1;z+=p)for(let x=x0;x<x1;x+=p){const cx=x+p/2,cz=z+p/2;if(!dentroP(P,cx,cz))continue;const h=(a,b)=>[a,alt(a,b),b],q=[h(x,z),h(x,z+p),h(x+p,z+p),h(x+p,z)],[mat,uv]=sel(cx,cz),T_=[q[0],q[1],q[2],q[0],q[2],q[3]];raw(mat,T_.flat(),T_.flatMap(uv));SU.push(...T_.flat())}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(SU,3));g.computeVertexNormals();SUELO.push(g)};

 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const SUELO=[];
 const mancha=(x,W,H,n,c,r0,r1,a)=>{for(let i=0;i<n;i++){const px=r2()*W,py=r2()*H,r=r0+r2()*(r1-r0),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${r2()*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}},
  chorre=(x,W,H,n,a,y0=0,l=.7)=>{for(let i=0;i<n;i++){const px=r2()*W,h=H*(.1+r2()*l),g=x.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,`rgba(44,40,34,${a*(.3+r2()*.7)})`);g.addColorStop(1,'rgba(44,40,34,0)');x.fillStyle=g;x.fillRect(px,y0,1+r2()*5,h)}};
 // polígono desplazado hacia fuera (d>0) o dentro, con inglete
 const desp=(P,d)=>{P=ccw(P);const N=P.length,n=P.map((p,i)=>outN(P,p,P[(i+1)%N]));return P.map((p,i)=>{const a=n[(i-1+N)%N],b=n[i],k=1+a[0]*b[0]+a[1]*b[1];return[p[0]+(a[0]+b[0])*d/k,p[1]+(a[1]+b[1])*d/k]})};
 const faja=(Pa,ya,Pb,yb,mat,esc,v0,v1,sol=false)=>{let u=0;for(let i=0;i<Pa.length;i++){const j=(i+1)%Pa.length,a=Pa[i],b=Pa[j],c=Pb[j],d=Pb[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])/esc,no=outN(Pa,a,b);quad(mat,[a[0],ya,a[1]],[b[0],ya,b[1]],[c[0],yb,c[1]],[d[0],yb,d[1]],[u,v0,u+L,v0,u+L,v1,u,v1],sol,no);u+=L}};
 // tapa vista desde abajo (techo de los voladizos)
 const techo=(P,y,mat)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);const n=g.attributes.normal;if(n.getY(0)>0){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}g.computeVertexNormals()}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,y);add(g,mat,0,0,0)};

 // ======================= marco: u a lo largo del campo (hacia Marcador, al este), v hacia la avenida de Citroën =======================
 const C0=[69.61,59.55],EU=[.917,-.399],DV=[.399,.917],Q=(u,v)=>[C0[0]+u*EU[0]+v*DV[0],C0[1]+u*EU[1]+v*DV[1]],RY=-Math.atan2(EU[1],EU[0]),PI=Math.PI;
 const inv=(x,z)=>[(x-C0[0])*EU[0]+(z-C0[1])*EU[1],(x-C0[0])*DV[0]+(z-C0[1])*DV[1]];
 // contornos en polares: exterior redondeado e interior (borde del césped)
 const sup=(f,a,b,p)=>1/Math.pow(Math.pow(Math.abs(Math.cos(f))/a,p)+Math.pow(Math.abs(Math.sin(f))/b,p),1/p),
  RO=f=>sup(f,Math.cos(f)>0?1.60:1.61,.85,3.1),RI=f=>sup(f,.93,.482,5),ps=(f,t)=>pt(f,t,-.104),
  pt=(f,t,d=0)=>{const a=RI(f),b=RO(f)+d,r=a+(b-a)*t;return Q(Math.cos(f)*r,Math.sin(f)*r)},pr=(f,r)=>Q(Math.cos(f)*r,Math.sin(f)*r);
 const Y0=.150,YC=.157,YB=.262,YT=.655,PM=.65,PV=.40,TUN=.085;
 BLD.quita=quitaBloque([[68.05,59.27],[68.27,59.05],[70.20,58.18],[70.62,58.16],[71.02,58.42],[71.27,58.80],[71.34,59.2],[71.33,59.50],[71.28,59.80],[71.07,59.94],[69.05,60.95],[68.66,61.06],[68.48,60.86],[68.26,60.54],[67.91,60.08],[67.84,59.75],[67.93,59.36]]);
 // ======================= texturas =======================
 const tPIE=lienzo(512,1024,(x,W_,H_)=>{x.fillStyle='#8fb4cc';x.fillRect(0,0,W_,H_);let j=0;for(let y=0;y<H_;y+=64,j++){let i=-(j%3)*70;while(i<W_){const w=150+((j*5+i)%3+3)%3*20,v=(r2()-.5)*13;x.fillStyle=`rgb(${160+v|0},${200+v|0},${226+v|0})`;x.fillRect(i+1.2,y+1.2,w-2.4,61.6);i+=w}}
  mancha(x,W_,H_,20,'226,242,252',40,170,.22);mancha(x,W_,H_,16,'70,104,130',40,150,.16);ruido(x,W_,H_,9000,.05,255,40)});
 const tCUB=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#b9c9d6';x.fillRect(0,0,W_,H_);for(let i=0;i<32;i++){x.fillStyle=i%2?'rgba(255,255,255,.16)':'rgba(70,96,120,.12)';x.fillRect(i*16,0,14,H_)}mancha(x,W_,H_,20,'110,132,150',30,130,.18);ruido(x,W_,H_,6000,.06,255,40)});
 // malla espacial que se ve desde las gradas
 const tMAL=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#7f909d';x.fillRect(0,0,W_,H_);x.strokeStyle='rgba(40,52,64,.55)';x.lineWidth=5;for(let i=-4;i<=8;i++){for(const s of[1,-1]){x.beginPath();x.moveTo(i*64+4,0);x.lineTo(i*64+4+s*512,512);x.stroke()}}x.strokeStyle='#eef2f4';x.lineWidth=4;for(let i=-8;i<=16;i++){for(const s of[1,-1]){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+s*512,512);x.stroke()}}x.lineWidth=5;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,i*64+1);x.lineTo(W_,i*64+1);x.stroke()}x.fillStyle='#fff';for(let j=0;j<8;j++)for(let i=0;i<9;i++){x.beginPath();x.arc(i*64+(j%2?0:0),j*64+1,7,0,7);x.fill()}});
 // asientos: el anillo entero desplegado (u = ángulo; mitad de abajo, anillo inferior; mitad de arriba, el superior)
 const NA=LT?14:18,NB=LT?14:18,tASI=lienzo(4096,576,(x,W_,H_)=>{const nx=682,sw=W_/nx,ny=36,sh=H_/ny,l=document.createElement('canvas');l.width=nx;l.height=ny;const y=l.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,nx,ny);y.fillStyle='#fff';y.textAlign='center';y.textBaseline='middle';y.font='bold 15px Arial,sans-serif';for(const[t,f]of[['CELTA',.25],['VIGO',.75]]){y.save();y.translate(nx*f,9);y.scale(1.5,1);y.fillText(t,0,0);y.restore()}const L=y.getImageData(0,0,nx,ny).data;
   x.fillStyle='#54707f';x.fillRect(0,0,W_,H_);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(i%22===0||i%22===21){x.fillStyle='#a9b1b5';x.fillRect(i*sw,j*sh,sw+.5,sh);continue}const bl=L[(j*nx+i)*4]>110,q=r2(),v=(r2()-.5)*16,sec=Math.floor(i/22),c=bl?[244,247,249]:j<18?(sec%4===1?[70,130,190]:[120,186,224]):(sec%3===2?[64,120,182]:[126,190,226]);x.fillStyle=q<.02?'#e9eef0':`rgb(${c[0]+v|0},${c[1]+v|0},${c[2]+v|0})`;x.fillRect(i*sw+.7,j*sh+3,sw-1.4,sh-5);x.fillStyle='rgba(14,30,46,.35)';x.fillRect(i*sw+.7,j*sh+sh-5,sw-1.4,3)}});
 const tCES=lienzo(2048,1330,(x,W_,H_)=>{const k=W_/1.72,cx=W_/2,cy=H_/2,mm=PM/52.5*k,L_=PM*k,A=PV*k,ym=PV/34*k;x.fillStyle='#4d8a3a';x.fillRect(0,0,W_,H_);for(let i=0;i<20;i++){x.fillStyle=i%2?'#5b9c44':'#4c8b39';x.fillRect(cx-L_+i*L_/10,0,L_/10+1,H_)}for(let i=0;i<60000;i++){x.fillStyle=r2()<.5?`rgba(20,60,16,${r2()*.25})`:`rgba(170,210,110,${r2()*.2})`;x.fillRect(r2()*W_,r2()*H_,1.5,3)}mancha(x,W_,H_,14,'96,120,50',30,90,.14);
  x.strokeStyle='#f6f8f2';x.lineWidth=5;x.strokeRect(cx-L_,cy-A,2*L_,2*A);x.beginPath();x.moveTo(cx,cy-A);x.lineTo(cx,cy+A);x.stroke();x.beginPath();x.ellipse(cx,cy,9.15*mm,9.15*ym,0,0,7);x.stroke();x.fillStyle='#f6f8f2';x.beginPath();x.arc(cx,cy,6,0,7);x.fill();
  for(const s of[-1,1]){x.strokeRect(s<0?cx-L_:cx+L_-16.5*mm,cy-20.15*ym,16.5*mm,40.3*ym);x.strokeRect(s<0?cx-L_:cx+L_-5.5*mm,cy-9.16*ym,5.5*mm,18.3*ym);x.beginPath();x.arc(cx+s*(L_-11*mm),cy,5,0,7);x.fill();x.save();x.beginPath();x.rect(s<0?cx-L_+16.5*mm:0,0,s<0?W_:cx+L_-16.5*mm,H_);x.clip();x.beginPath();x.ellipse(cx+s*(L_-11*mm),cy,9.15*mm,9.15*ym,0,0,7);x.stroke();x.restore();for(const t of[-1,1]){x.beginPath();x.ellipse(cx+s*L_,cy+t*A,2*mm,2*ym,0,s<0?(t<0?0:-PI/2):(t<0?PI/2:PI),s<0?(t<0?PI/2:0):(t<0?PI:PI*1.5));x.stroke()}}});
 const tVAL=lienzo(2048,64,(x,W_,H_)=>{const T=['VIGO','BALAÍDOS','CELESTES','AFOUTEZA E CORAZÓN','CIDADE OLÍVICA','A RÍA'],B=['#12366b','#6fb6e0','#ffffff','#b3202a','#0d2038','#6fb6e0'],F=['#fff','#0d2a4a','#1f4f8c','#fff','#8fd0f0','#fff'];x.font='bold 40px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<6;i++){x.fillStyle=B[i];x.fillRect(i*341.4,0,342,H_);x.fillStyle=F[i];x.fillText(T[i],i*341.4+170,34,310)}});
 // bajo: muro negro con puertas, cristaleras y números
 const tBAJ=lienzo(2048,160,(x,W_,H_)=>{x.fillStyle='#1c2024';x.fillRect(0,0,W_,H_);ruido(x,W_,H_,3000,.08,255,0);for(let i=0;i<8;i++){const X=i*256;x.fillStyle='#8d9296';x.fillRect(X,0,14,H_);if(i%2){const g=x.createLinearGradient(0,20,0,H_);g.addColorStop(0,'#5c7688');g.addColorStop(1,'#1f2c36');x.fillStyle=g;x.fillRect(X+40,34,190,100);x.fillStyle='#2b3036';for(let k=1;k<4;k++)x.fillRect(X+40+k*47,34,4,100)}else{x.fillStyle='#2c3238';x.fillRect(X+34,26,92,H_);x.fillRect(X+140,26,92,H_);x.strokeStyle='#4a525a';x.lineWidth=3;for(const q of[34,80,140,186])x.strokeRect(X+q,28,46,H_);x.fillStyle='#0f1316';x.fillRect(X+34,8,198,18);x.fillStyle='#bfe2f4';x.font='bold 22px Arial,sans-serif';x.textAlign='center';x.fillText('PORTA '+(i+1),X+133,25)}}});
 const tINT=lienzo(512,128,(x,W_,H_)=>{x.fillStyle='#c9ced1';x.fillRect(0,0,W_,H_);for(let i=0;i<4;i++){x.fillStyle='#27323b';x.fillRect(i*128+38,38,52,90);x.fillStyle='#3f6f9c';x.fillRect(i*128,0,128,16)}ruido(x,W_,H_,1500,.08,255,30)});
 const tPAV=lienzo(1024,1024,(x,W_,H_)=>{x.fillStyle='#a3a19a';x.fillRect(0,0,W_,H_);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=(r2()-.5)*12;x.fillStyle=`rgb(${198+v|0},${196+v|0},${188+v|0})`;x.fillRect(i*128+1.5,j*128+1.5,125,125)}mancha(x,W_,H_,40,'110,108,100',30,140,.13);ruido(x,W_,H_,24000,.1,255,30)});
 const tPAN=k=>lienzo(512,288,(x,W_,H_)=>{const g=x.createLinearGradient(0,0,0,H_);g.addColorStop(0,'#123a6d');g.addColorStop(1,'#0a1c38');x.fillStyle=g;x.fillRect(0,0,W_,H_);x.fillStyle='#8fd0f0';x.fillRect(0,0,W_,50);x.fillStyle='#0c2444';x.font='bold 34px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('BALAÍDOS',W_/2,27);x.fillStyle='#fff';x.font='bold 92px Arial,sans-serif';x.fillText(k?'VIGO':'0 - 0',W_/2,152);x.font='bold 32px Arial,sans-serif';x.fillStyle='#bfe2f4';x.fillText(k?'BENVIDOS':'LOCAL       VISITANTE',W_/2,238)});
 // ======================= materiales =======================
 const DS={side:THREE.DoubleSide},TX=(t,o={})=>M(0xffffff,Object.assign({map:t,roughness:.75},o)),CON=M(0xbcbfc0,DS),MPIE=TX(tPIE,Object.assign({roughness:.36,metalness:.38},DS)),MCUB=TX(tCUB,Object.assign({roughness:.5,metalness:.2},DS)),MMAL=TX(tMAL,Object.assign({emissive:0xffffff,emissiveMap:tMAL,emissiveIntensity:.24},DS)),MASI=TX(tASI,Object.assign({roughness:.65},DS)),MCES=M(0xffffff,PO({map:tCES,roughness:1},-3)),MVAL=TX(tVAL,Object.assign({roughness:.5},DS)),MBAJ=TX(tBAJ,Object.assign({roughness:.4},DS)),MINT=TX(tINT,DS),
  MPAV=M(0xffffff,PO({map:tPAV,roughness:.93},-3)),NEG=M(0x14181c,Object.assign({roughness:.8},DS)),BLN=M(0xeef1f2,Object.assign({roughness:.5},DS)),INOX=M(0xc4c8cb,{metalness:.6,roughness:.35}),AZU=M(0x2d5f9c,{roughness:.6}),OSC=M(0x23282d,{roughness:.6}),ANT=M(0x2f3336,{roughness:.6,metalness:.3}),CEL=M(0x7fbfe2,{roughness:.6}),LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),SOF=CON;
 // malla suave de nu x nv puntos: fn(i,j) -> [x,y,z], uv(i,j) -> [u,v]
 const paño=(nu,nv,fn,uv,mat,sol=false)=>{const p=[],t=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...fn(i,j));t.push(...uv(i,j))}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals();add(g,mat,0,0,0,0,sol)};
 // tiras alrededor del anillo, saltando los túneles si se pide
 const NT=LT?72:144,ang=i=>-PI+i/NT*2*PI,enTun=f=>Math.abs(Math.sin(f))*RI(f)<TUN&&Math.abs(Math.cos(f))>.8,
  tira=(ra,ya,rb,yb,mat,ua,va,vb,sol=false,tun=false)=>{for(let i=0;i<NT;i++){const f=ang(i),g=ang(i+1);if(tun&&enTun((f+g)/2))continue;const a=ra(f),b=ra(g),c=rb(g),d=rb(f),u0=i/NT*ua,u1=(i+1)/NT*ua;raw(mat,[a[0],ya,a[1],b[0],ya,b[1],c[0],yb,c[1],a[0],ya,a[1],c[0],yb,c[1],d[0],yb,d[1]],[u0,va,u1,va,u1,vb,u0,va,u1,vb,u0,vb],sol)}};
 // el borde del túnel, a la anchura exacta: se ajustan los ángulos más cercanos
 // ======================= gradas =======================
 const T1=.43,T2=.47,T3=.90,YA0=.185,YA1=.315,YA2=.350,YA3=.525;
 {const grada=(t0,t1,y0,y1,n,v0,v1,tun)=>{for(let k=0;k<n;k++){const a=t0+(t1-t0)*k/n,b=t0+(t1-t0)*(k+1)/n,ya=y0+(y1-y0)*k/n,yb=y0+(y1-y0)*(k+1)/n,w0=v0+(v1-v0)*k/n,w1=v0+(v1-v0)*(k+1)/n;tira(f=>ps(f,a),ya,f=>ps(f,a),yb,MASI,1,w0,(w0+w1)/2,false,tun);tira(f=>ps(f,a),yb,f=>ps(f,b),yb,MASI,1,(w0+w1)/2,w1,false,tun)}};
  grada(0,T1,YA0,YA1,NA,0,.5,true);grada(T2,T3,YA2,YA3,NB,.5,1,false);
  // muro delantero con las vallas, pasillo intermedio, cierre trasero y bajo de la grada superior sobre los túneles
  tira(f=>ps(f,0),Y0,f=>ps(f,0),YA0+.006,CON,30,0,1,true,true);tira(f=>ps(f,-.05),YC,f=>ps(f,-.05),YC+.026,MVAL,4,0,1,true,true);tira(f=>ps(f,-.05),YC+.026,f=>ps(f,-.035),YC+.026,NEG,4,0,1,false,true);tira(f=>ps(f,-.035),YC,f=>ps(f,-.035),YC+.026,NEG,4,0,1,false,true);
  tira(f=>ps(f,T1),YA1,f=>ps(f,T2),YA1,CON,30,0,1);tira(f=>ps(f,T2),YA1,f=>ps(f,T2),YA2+.004,MINT,26,0,1);tira(f=>ps(f,T3),YA3,f=>pt(f,1,-.101),YA3,CON,30,0,1);tira(f=>pt(f,1,-.101),YA3,f=>pt(f,1,-.101),YT,NEG,20,0,1);
  for(const[t,y]of[[0,YA0+.006],[T2,YA2+.004]])for(const h of[.010,.019])for(let i=0;i<NT;i++){const f=ang(i),g=ang(i+1);if(t===0&&enTun((f+g)/2))continue;const a=ps(f,t),b=ps(g,t);barra([a[0],y+h,a[1]],[b[0],y+h,b[1]],.0008,INOX,3)}
  // túneles de Marcador (este) y Gol (oeste)
  for(const s of[-1,1]){const fs=[];for(let i=0;i<NT;i++){const f=(ang(i)+ang(i+1))/2;if(enTun(f)&&Math.sign(Math.cos(f))===s)fs.push(ang(i),ang(i+1))}
   const c=s>0?fs:fs.map(f=>f<0?f+2*PI:f),f0=Math.min(...c),f1=Math.max(...c);for(const f of[f0,f1]){const n=10;for(let k=0;k<n;k++){const a=ps(f,k/n*T1),b=ps(f,(k+1)/n*T1),ya=YA0+(YA1-YA0)*k/n,yb=YA0+(YA1-YA0)*(k+1)/n;quad(CON,[a[0],Y0,a[1]],[b[0],Y0,b[1]],[b[0],yb+.012,b[1]],[a[0],ya+.012,a[1]],[0,0,1,0,1,1,0,1],true,null)}const a=ps(f,T1),b=pt(f,1,-.07);quad(NEG,[a[0],Y0,a[1]],[b[0],Y0,b[1]],[b[0],YA1,b[1]],[a[0],YA1,a[1]],[0,0,1,0,1,1,0,1],true,null)}
   const u0=[ps(f0,T1),ps(f1,T1),pt(f1,1,-.07),pt(f0,1,-.07)],y=YB+.004;quad(CON,...u0.map(p=>[p[0],y,p[1]]),[0,0,1,0,1,1,0,1],false,null);{const a=ps(f0,T1),b=ps(f1,T1);quad(BLN,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],YA1,b[1]],[a[0],YA1,a[1]],[0,0,1,0,1,1,0,1],false,null)}
   for(let k=0;k<4;k++){const a=ps((f0+f1)/2,T1+.08+k*.12);add(cub(.03,.002,.008),LUZ,a[0],y-.003,a[1],RY)}BLD['tun'+s]=[f0,f1]}}
 // tapa invisible: el juego solo da por sólida una celda de edificio si un rayo vertical encuentra algo encima
 {const INV=new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide});tira(f=>pt(f,1,-.080),YA1+.02,f=>ps(f,.02),YA1+.02,INV,1,0,1,true,true)}
 // ======================= bajo exterior y pilares =======================
 {const bj=f=>pt(f,1,-.075);tira(bj,Y0-.02,bj,YB+.012,MBAJ,7,0,1,true,true);
  tira(f=>pt(f,1,-.075),YB+.010,f=>pt(f,1,-.006),YB+.004,NEG,20,0,1);for(let i=0;i<48;i++){const f=-PI+(i+.5)/48*2*PI;if(Math.abs(Math.sin(f))*RO(f)<.12&&Math.abs(Math.cos(f))>.8)continue;const p=pt(f,1,-.045);add(cub(.010,YB-Y0+.02,.016),CON,p[0],(YB+Y0)/2,p[1],RY-f,true)}}
 // ======================= piel ondulada =======================
 {const NP=30,NY=LT?9:16,NX=LT?4:7;const H=(i,k)=>Math.abs(Math.sin((i+1)*127.1+k*311.7)*43758.5)%1;
  // desplazamiento radial de la piel a la altura s (0 abajo, 1 arriba) con vuelo a, cintura c y panza b
  const per=(s,q)=>{const vuelo=q[0]*Math.pow(1-s,2.2),pan=q[1]*Math.pow(Math.sin(PI*Math.min(1,Math.max(0,(s-q[2])/(1.02-q[2])))),1.3),cin=-.018*Math.sin(PI*Math.min(1,s/.62));return Math.min(.004,-.068+vuelo+pan+cin)};
  const F=[];{let a=-PI;const w=[];let t=0;for(let i=0;i<NP;i++){const q=.75+H(i,1)*.55;w.push(q);t+=q}for(let i=0;i<NP;i++){const b=a+w[i]/t*2*PI;F.push([a,b]);a=b}}
  const qf=(i,l)=>{const sur=Math.max(0,Math.sin((F[i%NP][0]+F[i%NP][1])/2));return[.040+.030*sur*(.6+H(i,3+l))+H(i,5+l)*.018,.034+H(i,7+l)*.034,.30+H(i,9+l)*.14]};
  for(let i=0;i<NP;i++){const[a,b]=F[i],A=qf(i,0),B=qf(i,20),y0=YB-.004+(H(i,11)-.5)*.022,y1=YT+.012+(H(i,12)-.5)*.016,L=(b-a)*RO((a+b)/2),hu=H(i,13);const yd=[y0,y0+(H(i,14)-.5)*.026];
   // la piel y su remate, que se enrolla hacia la cubierta
   paño(NX,NY+4,(u,j)=>{const t=u/NX,f=a+(b-a)*t-(t===0?.002:t===1?-.002:0),q=[0,1,2].map(k=>A[k]+(B[k]-A[k])*t);if(j<=NY){const s=j/NY,p=pt(f,1,per(s,q)),yy=yd[0]+(yd[1]-yd[0])*t;return[p[0],yy+(y1-yy)*s*.985,p[1]]}const w=(j-NY)/4*PI/2,p=pt(f,1,per(1,q)-.060*Math.sin(w));return[p[0],y1*1+(y0-y1)*.015*0-(y1-y0)*.015+.014*Math.sin(w*2)*.6+.004*Math.sin(w),p[1]]},(u,j)=>[hu+u/NX*L/.30,j/NY*1.0],MPIE,false);
   // canto oscuro de la rendija
   for(const[f,q]of[[b,B]]){for(let j=0;j<NY;j+=2){const s=j/NY,s2=(j+2)/NY,p=pt(f,1,per(s,q)),o=pt(f,1,per(s2,q)),r=pt(f,1,-.12),yy=yd[1];quad(NEG,[p[0],yy+(y1-yy)*s,p[1]],[r[0],yy+(y1-yy)*s,r[1]],[r[0],yy+(y1-yy)*Math.min(1,s2),r[1]],[o[0],yy+(y1-yy)*Math.min(1,s2),o[1]],[0,0,1,0,1,1,0,1],false,null)}}}
  const dk=f=>pt(f,1,-.098);tira(dk,YB,dk,YT,NEG,10,0,1);
  // ======================= cubierta =======================
  const CU=(f,t,h)=>{const p=pt(f,t,-.088);return[p[0],YT+.004+h+.022*Math.sin(PI*Math.min(1,(1-t)*.9)),p[1]]};
  for(let i=0;i<NP;i++){const[a,b]=F[i],h=(H(i,15)-.5)*.012,ti=.10+H(i,16)*.03,nx=LT?3:6,ny=LT?4:8;const L=(b-a)*RO((a+b)/2);
   paño(nx,ny,(u,j)=>CU(a+(b-a)*u/nx,1-(1-ti)*j/ny,h),(u,j)=>[u/nx*L/.35,j/ny*2],MCUB);paño(nx,ny,(u,j)=>{const p=CU(a+(b-a)*u/nx,1-(1-ti)*j/ny,h);p[1]-=.022*(1-.55*j/ny);return p},(u,j)=>[u/nx*Math.max(1,Math.round(L/.16)),j/ny*4],MMAL);
   for(let u=0;u<nx;u++){const p=CU(a+(b-a)*u/nx,ti,h),q=CU(a+(b-a)*(u+1)/nx,ti,h);quad(BLN,[p[0],p[1]-.011,p[2]],[q[0],q[1]-.011,q[2]],[q[0],q[1]+.002,q[2]],[p[0],p[1]+.002,p[2]],[0,0,1,0,1,1,0,1],false,null)}
   // focos en el borde de la cubierta
   for(let k=0;k<3;k++){const f=a+(b-a)*(k+.5)/3,p=CU(f,ti+.03,h);add(cub(.006,.006,.03),LUZ,p[0],p[1]-.018,p[2],RY-f)}
   // soportes: de la última fila a la malla
   if(i%1===0){const p=ps(a,.93),q=CU(a,.70,h),r=CU(a,.93,h);barra([p[0],YA3,p[1]],[q[0],q[1]-.018,q[2]],.0022,BLN,5);barra([p[0],YA3,p[1]],[r[0],r[1]-.02,r[2]],.0026,BLN,5)}}}
 // ======================= césped, porterías, banquillos y marcadores =======================
 {const a=.86,b=.86*1330/2048,V=(u,v)=>{const p=Q(u,v);return[p[0],YC,p[1]]},n=16,SU=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u0=-a+2*a*i/n,u1=-a+2*a*(i+1)/n,v0=-b+2*b*j/n,v1=-b+2*b*(j+1)/n,A=V(u0,v0),B=V(u0,v1),C=V(u1,v1),D=V(u1,v0);raw(MCES,[...A,...B,...C,...A,...C,...D],[i/n,1-j/n,i/n,1-(j+1)/n,(i+1)/n,1-(j+1)/n,i/n,1-j/n,(i+1)/n,1-(j+1)/n,(i+1)/n,1-j/n])}
  for(const s of[-1,1]){const w=.075,h=.050,d=.034,g=(u,v,y)=>{const p=Q(s*u,v);return[p[0],YC+y,p[1]]};for(const t of[-w,w]){barra(g(PM,t,0),g(PM,t,h),.0014,BLN,6);barra(g(PM,t,h),g(PM+d*.5,t,h),.0007,BLN,4);barra(g(PM+d*.5,t,h),g(PM+d,t,0),.0007,BLN,4)}barra(g(PM,-w,h),g(PM,w,h),.0014,BLN,6);const N=(A,B,n)=>{for(let k=0;k<=n;k++){const t=k/n;barra([0,1,2].map(q=>A[0][q]+(A[1][q]-A[0][q])*t),[0,1,2].map(q=>B[0][q]+(B[1][q]-B[0][q])*t),.0003,BLN,3)}};N([g(PM+d*.5,-w,h),g(PM+d*.5,w,h)],[g(PM+d,-w,0),g(PM+d,w,0)],LT?8:18);N([g(PM+d*.5,-w,h),g(PM+d,-w,0)],[g(PM+d*.5,w,h),g(PM+d,w,0)],LT?3:6);N([g(PM,-w,h),g(PM,w,h)],[g(PM+d*.5,-w,h),g(PM+d*.5,w,h)],LT?8:18)}
  for(const s of[-1,1])for(const t of[-1,1]){const p=Q(s*PM,t*PV);barra([p[0],YC,p[1]],[p[0],YC+.032,p[1]],.0006,BLN,4);add(new THREE.PlaneGeometry(.012,.008).translate(.006,0,0),M(0x7fbfe2,DS),p[0],YC+.028,p[1],.4)}
  // banquillos en la banda de Tribuna (sur)
  for(const s of[-1,1]){const p=Q(s*.16,.432);add(cub(.13,.003,.026),CEL,p[0],YC+.042,p[1],RY);add(cub(.13,.042,.002),M(0x9fc9dd,{roughness:.2,metalness:.2}),...(()=>{const q=Q(s*.16,.444);return[q[0],YC+.021,q[1]]})(),RY);for(let k=0;k<9;k++){const q=Q(s*.16-.056+k*.014,.436);add(cub(.010,.016,.010),AZU,q[0],YC+.010,q[1],RY)}}
  // videomarcadores colgados de la cubierta, en dos esquinas
  for(const[f,k]of[[-.62,0],[PI-.62,1]]){const p=pt(f,.36),y=YT-.062,c=Q(0,0),ry=Math.atan2(c[0]-p[0],c[1]-p[1]),W_=.30,H_=.115;add(cub(W_+.014,H_+.014,.016),NEG,p[0],y,p[1],ry);const q=[p[0]+Math.sin(ry)*.0095,p[1]+Math.cos(ry)*.0095];const t=tPAN(k);add(new THREE.PlaneGeometry(W_,H_),new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.55,roughness:.5}),q[0],y,q[1],ry);for(const s of[-1,1])barra([p[0]+Math.cos(ry)*s*.1,y+H_/2,p[1]-Math.sin(ry)*s*.1],[p[0]+Math.cos(ry)*s*.1,YT+.01,p[1]-Math.sin(ry)*s*.1],.0015,INOX,4)}}
 // ======================= rótulos de la fachada =======================
 {const tR=lienzo(1024,220,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);x.fillStyle='#e9eef0';x.textAlign='center';x.textBaseline='middle';x.font='bold 128px Arial,sans-serif';x.fillText('BALAÍDOS',W_/2,84);x.font='46px Arial,sans-serif';x.fillText('ESTADIO MUNICIPAL · VIGO',W_/2,184)});tR.wrapS=tR.wrapT=THREE.ClampToEdgeWrapping;const MR=new THREE.MeshStandardMaterial({map:tR,alphaTest:.4,roughness:.4,side:THREE.DoubleSide});
  for(const f of[-PI/2-.22,PI/2+.22]){const n=8,w=.27;for(let i=0;i<n;i++){const g=t=>f-w/2+w*t,A=pt(g(i/n),1,.0065),B=pt(g((i+1)/n),1,.0065);const flip=f>0||true,u0=f<0?1-i/n:1-i/n,u1=f<0?1-(i+1)/n:1-(i+1)/n;quad(MR,[A[0],.40,A[1]],[B[0],.40,B[1]],[B[0],.485,B[1]],[A[0],.485,A[1]],[u0,0,u1,0,u1,1,u0,1],false,null)}}}
 // ======================= explanada: pavimento, letras, torres de luz y bancos =======================
 {const PL=[[68.03,59.40],[68.28,59.10],[70.22,58.22],[70.62,58.20],[70.98,58.45],[71.22,58.80],[71.30,59.2],[71.32,59.72],[71.08,59.92],[69.05,60.93],[68.66,61.02],[68.40,60.62],[67.98,60.15],[67.86,59.75]],p=.025,SU=[],e=m(11),al=new Map(),h=(x,z)=>{const k=Math.round(x/p)+','+Math.round(z/p);let v=al.get(k);if(v===undefined){const[u,w]=inv(x,z),f=Math.atan2(w,u),r=Math.hypot(u,w);v=r<RO(f)-.02?Y0:Math.max(Y0-.004,gy(x,z))+.0035;al.set(k,v)}return v};
  const x0=Math.floor(67.84/p)*p,z0=Math.floor(58.18/p)*p;let nm=0;for(let x=x0;x<71.34;x+=p)for(let z=z0;z<61.04;z+=p){const cx=x+p/2,cz=z+p/2;if(!dentroP(PL,cx,cz))continue;const[u,w]=inv(cx,cz);if(Math.abs(u)<.84&&Math.abs(w)<.53)continue;const f=Math.atan2(w,u),ex=Math.hypot(u,w)>RO(f)-.02;if(ex&&[[0,0],[p*.6,0],[-p*.6,0],[0,p*.6],[0,-p*.6]].some(([a,b])=>cell(cx+a,cz+b).t===2))continue;const V=(a,b)=>[a,h(a,b),b],q=[V(x,z),V(x,z+p),V(x+p,z+p),V(x+p,z)];if(Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]))>.03)continue;const T_=[q[0],q[1],q[2],q[0],q[2],q[3]];raw(MPAV,T_.flat(),T_.flatMap(v=>[v[0]/e,v[2]/e]));SU.push(...T_.flat());nm++}
  // césped pisable
  {const a=.86,b=.56,V=(u,v)=>{const q=Q(u,v);return[q[0],YC,q[1]]},A=V(-a,-b),B=V(-a,b),C=V(a,b),D=V(a,-b);SU.push(...A,...B,...C,...A,...C,...D)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(SU,3));g.computeVertexNormals();SUELO.push(g);BLD.pav=nm;
  // letras de la explanada del nordeste: ocho letras sueltas, de alturas distintas, con grosor
  {const T='BALAÍDOS',HL=[.085,.095,.080,.082,.095,.062,.085,.080],o=[70.86,58.43],d=[-.66,-.75],no=[.75,-.66],ry=Math.atan2(no[0],no[1]);let s=-.36;for(let i=0;i<8;i++){const c=T[i],h_=HL[i],w=c==='Í'?.036:h_*.86,t=lienzo(128,160,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);x.fillStyle='#fff';x.font='bold 150px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='alphabetic';x.save();x.translate(W_/2,H_-3);const mw=x.measureText(c).width;x.scale(122/mw,c==='Í'?.96:1.36);x.fillText(c,0,0);x.restore()});t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;const ma=new THREE.MeshStandardMaterial({map:t,color:0x34393f,alphaTest:.5,side:THREE.DoubleSide,roughness:.55}),p=[o[0]+d[0]*(s+w/2),o[1]+d[1]*(s+w/2)],y=h(p[0],p[1]);for(let k=0;k<(LT?5:9);k++){const q=(k/((LT?5:9)-1)-.5)*.020;add(new THREE.PlaneGeometry(w,h_),ma,p[0]+no[0]*q,y+h_/2,p[1]+no[1]*q,ry)}add(cub(w*.6,.03,.012),OSC,p[0],y+.012,p[1],ry,true);s+=w+.014}}
  // torres de luz de celosía
  for(const[x,z]of[[70.62,58.36],[71.02,58.66],[71.20,59.05],[71.17,59.45]]){const y=h(x,z),H_=.40;for(const s of[-1,1]){barra([x+s*.007,y,z],[x+s*.007,y+H_*.72,z],.0024,ANT,5,true);barra([x+s*.007,y+H_*.72,z],[x+s*.026,y+H_,z],.0024,ANT,5)}for(let k=0;k<5;k++)barra([x-.012-k*.003,y+H_*(.76+k*.055),z],[x+.012+k*.003,y+H_*(.76+k*.055),z],.0014,ANT,4);for(const k of[.80,.88])add(cub(.02,.012,.010),LUZ,x,y+H_*k,z,.6)}
  // bancos de hormigón y bolardos ante las puertas de Marcador y Gol
  for(const[x,z,a]of[[71.12,58.88,1.2],[71.17,59.25,1.5],[70.95,58.62,.8]])add(cub(.07,.016,.018),CON,x,h(x,z)+.008,z,-a,true);
  for(const s of[-1,1])for(const v of[-.125,.125]){const q=Q(s*1.63,v);if(cell(...q).t!==2)add(cil(.005,.005,.03,10),OSC,q[0],h(...q)+.015,q[1],0,true)}
  zonas.push(PL)}
 // ======================= celdas: anillo sólido; césped, túneles y alrededores libres =======================
 {const q=.5/MAPA.res;let n=0;for(let x=67.8;x<71.4;x+=q)for(let z=58.1;z<61.1;z+=q){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40),[u,v]=inv(cx,cz),f=Math.atan2(v,u),r=Math.hypot(u,v),so=r<RO(f)-.10&&r>RI(f)+.02&&!(Math.abs(v)<.11);if(so){if(t!==3){MI[o]=120;MI[o+2]=0;n++}}else if(r<RO(f)+.10&&t===3&&dentroP(zonas[0],cx,cz)){MI[o]=40;MI[o+2]=0;n++}else if(t===3&&dentroP(zonas[0],cx,cz)){MI[o]=40;MI[o+2]=0;n++}}try{EDR.clear()}catch(e){}BLD.celdas=n}
 // árboles y farolas del mapa que caían dentro del estadio
 {const limpia=()=>{const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isInstancedMesh||!/arbol|farola|banco/.test(o.name)||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld),[u,v]=inv(w.x,w.z);if(Math.hypot(u,v)<RO(Math.atan2(v,u))+.03||Math.hypot(w.x-70.95,w.z-58.35)<.42){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});BLD.sueltos=(BLD.sueltos||0)+n};limpia();for(const t of[3,7,14,30,60,120])setTimeout(()=>{try{limpia()}catch(e){}},t*1000)}
 // ===================== juntar por material =====================
 const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_balaidos_solidas':'piezas_balaidos_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)BLD.pendBVH.push(mm)}};BLD.pendBVH=[];
 mkRaw(RAW,false);mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_balaidos_solidas':'piezas_balaidos';mm.castShadow=!LT&&true;mm.receiveShadow=true;G.add(mm);if(solido)BLD.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);junta(SOLID,true);root.add(G);G.updateMatrixWorld(true);for(const mm of BLD.pendBVH)try{colaBVH(mm)}catch(e){}for(const mm of CORTES)try{colaBVH(mm,true)}catch(e){}
 if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));sg.name='suelo_balaidos';sg.visible=false;G.add(sg);sg.updateMatrixWorld(true);try{colaBVH(sg,true)}catch(e){}BLD.suelo=sg}
 BLD.G=G;BLD.ms=Math.round(performance.now()-t0)}

// en el GPS el estadio ya estaba; se afina su punto a la explanada de las letras
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'){const d=DESTINOS.find(d=>/Bala[ií]dos/.test(d[0]));if(d){d[1]=71.0;d[2]=58.36}else DESTINOS.push(["🏟️ Estadio de Balaídos",71.0,58.36])}}catch(e){}},0);
// ---------- fin de balaidos.js
