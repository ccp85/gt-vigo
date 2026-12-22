// ---------- Isla de Toralla (islatoralla.js) ----------
// La isla alrededor de la torre (toralla.js), con la ortofoto del IGN y OpenStreetMap como referencia; geometría y texturas propias.
// Quita las casas, bloques, muretes y pedruscos genéricos del mapa y pone lo que hay:
// · Estación de Ciencias Mariñas (Universidade de Vigo): cinco cubiertas blancas en punta contra un muro curvo con placas solares.
// · Los chalés, cada uno con su planta, su tejado (teja, pizarra o blanco), césped, seto, piscina y jardín.
// · La piscina de la isla, la caseta del puente con su barrera, los aparcamientos con coches y la hilera de árboles.
// · La playa A Area Grande con su anchura real y la escollera de piedras todo alrededor.
// Las calles del juego son más anchas que las reales: los chalés van en su orden y su lado, algo más pequeños donde no cabían.
// Zona 'samil'. ?islatoralla=0 la quita; estado en window.__ITO.
const ITO={root:null,off:/[?&]islatoralla=0/.test(location.search)};window.__ITO=ITO;
function itoChk(){if(ITO.off||!MAPA||!MI)return;const t=performance.now();if(t-(ITO.t||0)<800)return;ITO.t=t;
 if(ITO.FCH){const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;for(const m of ITO.FCH)m.emissiveIntensity=nf*1.1}
 const z=ZROOTS.find(q=>q.root&&q.root.name==='samil'&&q.root.parent);if(!z||z.root===ITO.root||sueloRap(-2.2,75.24)==null||sueloRap(-5,78.8)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^(edificios|piezas)/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.5&&(ITO.esp=(ITO.esp||0)+1)<60)return;
 const r=ITO.root=z.root;setTimeout(()=>{if(!r.parent){ITO.root=null;return}try{itoCrea(r)}catch(e){console.warn('islatoralla',e);ITO.err=String(e)+' '+String(e.stack).slice(0,600)}},2300)}
function itoCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='islatoralla';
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
  (ITO.llano=ITO.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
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
  (ITO.corte=ITO.corte||[]).push(n)};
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

 const iso=(u,v)=>[u*.005936-7.804,v*.005936+73.178],PI=Math.PI;
 // ======================= fuera lo genérico (todo menos la torre, el pantalán y el puente) =======================
 const QS=[[[-6.95,76.9],[-4.4,76.2],[-3.9,75.4],[-3.05,75.35],[-3.02,76.42],[-3.9,76.75],[-3.9,77.7],[-2.75,77.75],[-2.85,78.3],[-2.85,78.6],[-3.55,78.75],[-3.6,79.9],[-4.7,80.5],[-6.95,80.3]],
  [[-3.9,75.4],[-3.1,74.25],[-2.2,73.95],[-1.2,74.95],[-1.70,75.75],[-1.95,75.75],[-2.13,75.3],[-2.18,74.78],[-2.6,74.50],[-3.15,74.72],[-3.35,75.35]],
  [[-2.13,76.5],[-1.3,76.5],[-1.3,78.75],[-2.05,78.75],[-2.30,78.35],[-2.7,78.05],[-2.62,77.2],[-2.2,77.2]],[[-3.15,77.0],[-2.78,77.0],[-2.78,77.5],[-3.15,77.5]],[[-3.9,77.45],[-3.6,77.45],[-3.6,77.78],[-3.9,77.78]]];
 ITO.quita=QS.map(q=>quitaBloque(q));const enQ=(x,z)=>QS.some(q=>dentroP(q,x,z));
 // losas y muretes sueltos de las piezas viejas, a cualquier altura (el pantalán, el puente y sus barcos se quedan)
 {const v=[0,1,2].map(()=>new THREE.Vector3());let n=0;root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas_\d+$/.test(o.name))return;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!p)return;o.updateWorldMatrix(true,false);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<-7||b.min.x>-1.2||b.max.z<73.9||b.min.z>80.5)return;const I=j=>ix?ix.getX(j):j,c=ix?ix.count:p.count;let ch=0;
  for(let i=0;i+2<c;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,I(i+k)).applyMatrix4(o.matrixWorld);const x=(v[0].x+v[1].x+v[2].x)/3,z=(v[0].z+v[1].z+v[2].z)/3;if(x<-7||x>-1.2||z<73.9||z>80.5||x>-2.02&&z>75.65&&z<76.55||x>-2.6&&z>78.2)continue;if(ix){const q=ix.getX(i);ix.setX(i+1,q);ix.setX(i+2,q)}else for(const j of[i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));ch++}
  if(ch){n+=ch;(ix||p).needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});ITO.losas=n}
 // para poder recortar aceras y césped del mapa hay que separar antes sus datos entrelazados
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(aceras|faldon|verde|lineas|calzada)/.test(o.name))return;const g=o.geometry,a=g.attributes;if(!a.position||!a.position.isInterleavedBufferAttribute)return;for(const k of Object.keys(a))if(a[k].isInterleavedBufferAttribute)g.setAttribute(k,a[k].clone());ITO.sep=(ITO.sep||0)+1});
 // bloques que el módulo de Coruxo (coruxo.js) suelta en la isla: aquí no hay ninguno
 const sinBloques=()=>{let n=0;const v=[0,1,2].map(()=>new THREE.Vector3());scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^corx_/.test(o.name)||(ITO.vi=ITO.vi||new WeakSet()).has(o))return;ITO.vi.add(o);const g=o.geometry,p=g.attributes.position,ix=g.index;if(!p)return;o.updateWorldMatrix(true,false);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(b.max.x<-7||b.min.x>-1.3||b.max.z<74||b.min.z>80.5)return;let ch=0;const I=j=>ix?ix.getX(j):j,c=ix?ix.count:p.count;
  for(let i=0;i+2<c;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,I(i+k)).applyMatrix4(o.matrixWorld);const x=(v[0].x+v[1].x+v[2].x)/3,z=(v[0].z+v[1].z+v[2].z)/3;if(x<-7||x>-1.3||z<74||z>80.5||z>78.6&&x>-3.6)continue;if(ix){const q=ix.getX(i);ix.setX(i+1,q);ix.setX(i+2,q)}else for(const j of[i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));ch++}
  if(ch){n+=ch;(ix||p).needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});ITO.corx=(ITO.corx||0)+n};sinBloques();for(const t of[2,5,9,15,30,60,120])setTimeout(()=>{try{sinBloques()}catch(e){}},t*1000);
 const celda=(f)=>{const q=.5/MAPA.res;let n=0;for(let x=-7;x<-1.2;x+=q)for(let z=73.9;z<80.6;z+=q){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40),v=f(cx,cz,t);if(v!=null&&v!==t){MI[o]=v*40;MI[o+2]=0;n++}}try{EDR.clear()}catch(e){}return n};
 ITO.libres=celda((x,z,t)=>t===3&&enQ(x,z)?1:null);
 // ======================= texturas y materiales =======================
 const tCES=lienzo(512,512,(x,W,H)=>{x.fillStyle='#6f9148';x.fillRect(0,0,W,H);mancha(x,W,H,40,'150,160,84',30,110,.30);mancha(x,W,H,30,'62,98,44',30,100,.32);for(let i=0;i<9000;i++){x.strokeStyle=`rgba(${70+r2()*90|0},${110+r2()*70|0},${40+r2()*40|0},.35)`;const a=r2()*W,b=r2()*H;x.beginPath();x.moveTo(a,b);x.lineTo(a+r2()*3-1.5,b-2-r2()*4);x.stroke()}}),
  tASF=lienzo(512,512,(x,W,H)=>{x.fillStyle='#5f6166';x.fillRect(0,0,W,H);mancha(x,W,H,26,'50,52,56',30,130,.24);mancha(x,W,H,16,'150,150,148',20,90,.16);ruido(x,W,H,16000,.16,255,20)}),
  tPAV=lienzo(512,512,(x,W,H)=>{x.fillStyle='#c9c4b8';x.fillRect(0,0,W,H);mancha(x,W,H,26,'120,112,98',30,120,.18);x.strokeStyle='rgba(92,86,76,.30)';x.lineWidth=2;for(let i=0;i<8;i++){x.strokeRect(i*64,-2,64,W+4);x.strokeRect(-2,i*64,W+4,64)}ruido(x,W,H,9000,.10,255,40)}),
  tARE=lienzo(512,512,(x,W,H)=>{x.fillStyle='#e6d8b8';x.fillRect(0,0,W,H);mancha(x,W,H,40,'255,246,222',30,120,.35);mancha(x,W,H,26,'176,152,110',20,90,.16);ruido(x,W,H,14000,.12,255,110)}),
  tTEJ=lienzo(512,512,(x,W,H)=>{x.fillStyle='#a8593c';x.fillRect(0,0,W,H);for(let j=0;j<16;j++)for(let i=0;i<20;i++){const v=(r2()-.5)*38;x.fillStyle=`rgb(${184+v|0},${100+v*.8|0},${68+v*.6|0})`;x.fillRect(i*25.6+1,j*32,22,30);x.fillStyle='rgba(255,220,190,.18)';x.fillRect(i*25.6+7,j*32,5,30);x.fillStyle='rgba(50,18,8,.35)';x.fillRect(i*25.6,j*32+28,25.6,4)}mancha(x,W,H,16,'70,60,44',20,80,.18)}),
  tPIZ=lienzo(512,512,(x,W,H)=>{x.fillStyle='#5b6671';x.fillRect(0,0,W,H);for(let j=0;j<20;j++)for(let i=0;i<17;i++){const v=(r2()-.5)*26;x.fillStyle=`rgb(${104+v|0},${118+v|0},${131+v|0})`;x.fillRect(i*32-(j%2)*16+1,j*25.6+1,30,23.6)}mancha(x,W,H,14,'150,160,150',20,80,.15)});
 // fachada de chalé: 4 módulos por planta, con ventanal, ventana, muro y puerta; mapa de luz para la noche
 const fach=(muro,marco,pied)=>{const Z=[],t=lienzo(1024,256,(x,W,H)=>{x.fillStyle=muro;x.fillRect(0,0,W,H);mancha(x,W,H,14,'130,120,100',30,110,.12);if(pied)for(let j=0;j<8;j++)for(let i=0;i<22;i++){const v=(r2()-.5)*34;x.fillStyle=`rgb(${168+v|0},${158+v|0},${140+v|0})`;x.fillRect(i*48-(j%2)*24+1,j*32+1,46,30)}
   const v=(a,b,w,h,n)=>{Z.push([a,b,w,h]);x.fillStyle=marco;x.fillRect(a-5,b-5,w+10,h+10);const g=x.createLinearGradient(0,b,0,b+h);g.addColorStop(0,'#7e9db0');g.addColorStop(1,'#33454f');x.fillStyle=g;x.fillRect(a,b,w,h);x.fillStyle='rgba(225,240,248,.30)';x.beginPath();x.moveTo(a,b+h*.7);x.lineTo(a+w*.6,b);x.lineTo(a+w*.8,b);x.lineTo(a,b+h);x.fill();x.fillStyle=marco;for(let k=1;k<n;k++)x.fillRect(a+w*k/n-2,b,4,h)};
   v(30,44,196,196,3);v(318,74,120,104,2);v(566,44,150,196,2);v(838,74,130,104,2);x.fillStyle='rgba(60,50,40,.16)';x.fillRect(0,0,W,8);chorre(x,W,H,20,.10);ruido(x,W,H,4000,.06,255,40)});
  const e=lienzo(1024,256,(x,W,H)=>{x.fillStyle='#000';x.fillRect(0,0,W,H);Z.forEach((q,i)=>{if(i===1)return;x.fillStyle=['rgba(255,206,130,.95)','#000','rgba(255,188,104,.7)','rgba(255,226,170,.85)'][i];x.fillRect(...q)})});return M(0xffffff,{map:t,emissive:0xffffff,emissiveMap:e,emissiveIntensity:0})};
 const FCH=[fach('#f1ece0','#f7f7f4'),fach('#e6d6ba','#6d4a30'),fach('#b0a692','#5a4230',true),fach('#f6f5f1','#3c444a')],
  CES=M(0xffffff,{map:tCES,roughness:1}),ASF=M(0xffffff,{map:tASF,roughness:.95}),PAV=M(0xffffff,{map:tPAV}),ARE=M(0xffffff,{map:tARE,roughness:1}),TEJ=M(0xffffff,{map:tTEJ,side:THREE.DoubleSide}),PIZ=M(0xffffff,{map:tPIZ,side:THREE.DoubleSide,roughness:.7}),
  BLA=M(0xf2f1ec),BL2=M(0xfafaf8,{side:THREE.DoubleSide,roughness:.55}),CON=M(0xb9b5aa),VID=M(0x3d5665,{roughness:.2,metalness:.2}),MAD=M(0x8a6242),PLA=M(0x1d2b4a,{roughness:.25,metalness:.35}),AGU=M(0x36b4d6,{roughness:.08,metalness:.1,emissive:0x0e5f7a,emissiveIntensity:.25}),LIN=M(0xf0f0ea),ROJ=M(0xc8362c),OSC=M(0x3b4045),LUZ=null;
 ITO.FCH=FCH;
 // ======================= suelos sobre el terreno: solo donde es tierra firme y sin salto de bordillo =======================
 const libre=(x,z)=>{const t=T(x,z);return t===1||t===3};
 const alfombra=(P,mat,esc,p=.03,al=.004,f=null)=>{let x0=9,x1=-9,z0=99,z1=0;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const H=new Map(),h=(i,j)=>{const k=i*4096+j;if(!H.has(k)){const x=x0+i*p,z=z0+j*p;H.set(k,libre(x,z)&&dentroP(P,x,z)&&(!f||f(x,z))?gy(x,z):null)}return H.get(k)};let n=0;
  for(let j=0;j*p<z1-z0;j++)for(let i=0;i*p<x1-x0;i++){const a=h(i,j),b=h(i,j+1),c=h(i+1,j+1),d=h(i+1,j);if(a==null||b==null||c==null||d==null||Math.max(a,b,c,d)-Math.min(a,b,c,d)>.032)continue;const x=x0+i*p,z=z0+j*p,q=[[x,a,z],[x,b,z+p],[x+p,c,z+p],[x+p,d,z]].map(v=>[v[0],v[1]+al,v[2]]),u=v=>[v[0]/esc,v[2]/esc];raw(mat,[...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]],[q[0],q[1],q[2],q[0],q[2],q[3]].flatMap(u));n++}return n};
 // ======================= chalés =======================
 // x, z, ancho, fondo, giro, tejado (t teja, p pizarra, b blanco), aprovechamiento de la planta
 const CH=[[-3.22,78.17,0.328,0.181,-0.02,"b",0.77],[-3.96,78.51,0.222,0.209,-1.061,"p",0.94],[-3.86,78.2,0.141,0.242,-0.527,"t",0.89],[-4.25,79.2,0.152,0.269,-0.493,"p",0.95],[-4.48,79.4,0.18,0.205,-0.144,"p",0.82],[-4.72,79.58,0.21,0.299,-0.268,"p",0.89],[-5.12,79.45,0.184,0.335,-1.539,"p",0.93],[-5.52,79.4,0.324,0.189,-1.089,"t",0.97],[-5.76,79.26,0.279,0.155,-0.732,"p",0.87],[-5.96,79.11,0.252,0.166,-0.71,"p",0.96],[-6.1,78.9,0.278,0.223,-0.645,"t",0.6],[-6.27,78.6,0.299,0.171,-1.502,"t",0.93],[-6.42,78.34,0.14,0.156,-1.981,"p",0.7],[-6.36,77.95,0.2,0.19,0.3,"t",0.87],[-5.09,78.67,0.13,0.15,0.1,"p",0.97],[-5.22,78.86,0.144,0.36,-0.946,"t",0.75],[-5.54,78.53,0.2,0.299,-0.497,"p",0.65],[-4.71,78.66,0.12,0.19,0.0,"b",0.5],[-5.17,78.05,0.15,0.1,0.35,"p",0.95],[-4.9,78.235,0.15,0.11,0.6,"p",0.95],[-5.62,77.97,0.148,0.223,-1.157,"t",0.9],[-5.95,78.0,0.194,0.113,-0.088,"b",0.82],[-5.7,78.22,0.18,0.199,-0.898,"t",0.74],[-5.95,77.54,0.192,0.126,-0.459,"p",0.94],[-6.33,77.7,0.28,0.16,-1.075,"b",0.73],[-5.42,77.555,0.17,0.1,0.3,"t",0.97],[-5.12,77.71,0.17,0.115,0.45,"p",0.91],[-4.82,77.875,0.16,0.12,0.45,"p",0.93],[-4.53,78.03,0.16,0.16,0.35,"p",0.96],[-4.42,78.29,0.14,0.15,0.1,"t",0.89],[-3.55,78.18,0.213,0.189,-0.02,"t",0.87]],cas=[];
 const rec=(x,z,w,h,a)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2*Math.cos(a)-j*h/2*Math.sin(a),z+i*w/2*Math.sin(a)+j*h/2*Math.cos(a)]);
 const tri=(mat,A,B,C,uv)=>raw(mat,[...A,...B,...C],uv,true);
 // tejado a cuatro aguas con alero
 const cuatro=(x,z,w,h,a,y,alt,mat)=>{if(h>w){[w,h]=[h,w];a+=PI/2}const o=.012,R=rec(x,z,w+2*o,h+2*o,a),c=Math.max(.0,(w-h)/2),A=[x-c*Math.cos(a),y+alt,z-c*Math.sin(a)],B=[x+c*Math.cos(a),y+alt,z+c*Math.sin(a)],P=R.map(p=>[p[0],y-.003,p[1]]),e=.12,L=(w+2*o)/e,F=(h+2*o)/e,k=Math.hypot(h/2,alt)/e;
  tri(mat,P[1],P[0],A,[L,0,0,0,F/2,k]);tri(mat,P[1],A,B,[L,0,F/2,k,L-F/2,k]);tri(mat,P[3],P[2],B,[0,0,L,0,L-F/2,k]);tri(mat,P[3],B,A,[0,0,L-F/2,k,F/2,k]);tri(mat,P[0],P[3],A,[0,0,F,0,F/2,k]);tri(mat,P[2],P[1],B,[0,0,F,0,F/2,k]);techo(R,y-.003,BLA);
  add(cub(.018,alt+.012,.014),BLA,x+Math.cos(a+.9)*h*.22,y+alt*.55,z+Math.sin(a+.9)*h*.22,-a)};
 CH.forEach(([x,z,w,h,a,tp,f],i)=>{const R=rec(x,z,w,h,a),ys=R.map(p=>gy(...p)).concat(gy(x,z)),y1=Math.max(...ys),y0=Math.min(...ys)-.02,fa=FCH[tp==='b'?3:tp==='t'?i%2:(i%3===0?2:0)],mt=tp==='t'?TEJ:PIZ,pl=.072,b=y1+.006;cas.push({x,z,w,h,a,R});
  paredes(R,()=>y0,b,CON,.06,.06,true);
  if(tp==='b'){// moderno: dos cuerpos blancos cruzados con terraza
   paredes(R,()=>b,b+pl,fa,.30,pl,true);tapa(desp(R,.008),b+pl+.010,BL2,1,true);techo(desp(R,.008),b+pl,BLA);faja(desp(R,.008),b+pl,desp(R,.008),b+pl+.010,BLA,.1,0,.2);
   const c=Math.cos(a),s=Math.sin(a),q=w*.16,X=x-c*q,Z=z-s*q,U=rec(X,Z,w*.58,h*.92,a);paredes(U,()=>b+pl+.01,b+2*pl,fa,.30,pl,true);tapa(desp(U,.012),b+2*pl+.010,BL2,1,true);techo(desp(U,.012),b+2*pl,BLA);faja(desp(U,.012),b+2*pl,desp(U,.012),b+2*pl+.010,BLA,.1,0,.2);return}
  const gr=Math.min(w,h)>.15;if(f<.82&&gr){// planta baja con terraza y cuerpo alto a un lado
   paredes(R,()=>b,b+pl,fa,.30,pl,true);tapa(desp(R,.006),b+pl+.006,PAV,.2,true);techo(desp(R,.006),b+pl,BLA);faja(desp(R,.006),b+pl,desp(R,.006),b+pl+.018,BLA,.1,0,.2);
   const c=Math.cos(a),s=Math.sin(a),W=w>h,q=(W?w:h)*.18,X=x-(W?c:-s)*q,Z=z-(W?s:c)*q,ww=W?w*.6:w*.94,hh=W?h*.94:h*.6,U=rec(X,Z,ww,hh,a);paredes(U,()=>b+pl,b+2*pl,fa,.30,pl,true);tapa(U,b+2*pl,BLA,1,true);cuatro(X,Z,ww,hh,a,b+2*pl,Math.min(ww,hh)*.33,mt)}
  else{const n=i%4===3||!gr&&i%2?1:2;paredes(R,()=>b,b+n*pl,fa,.30,pl,true);tapa(R,b+n*pl,BLA,1,true);cuatro(x,z,w,h,a,b+n*pl,Math.min(w,h)*.33,mt);
   if(n===2&&gr){const c=Math.cos(a),s=Math.sin(a),p=[x-s*(h/2+.012),z+c*(h/2+.012)];add(cub(w*.62,.004,.030),BLA,p[0],b+pl,p[1],-a);add(cub(w*.62,.018,.002),VID,p[0]-s*.014,b+pl+.011,p[1]+c*.014,-a)}}});
 const enCasa=(x,z,d)=>cas.some(q=>{const u=(x-q.x)*Math.cos(q.a)+(z-q.z)*Math.sin(q.a),v=-(x-q.x)*Math.sin(q.a)+(z-q.z)*Math.cos(q.a);return Math.abs(u)<q.w/2+d&&Math.abs(v)<q.h/2+d});
 // césped de las parcelas; la campa del centro se queda en prado
 const URB=[[-6.7,77.30],[-6.1,77.35],[-5.6,77.38],[-4.9,77.62],[-4.2,77.95],[-3.75,77.95],[-3.0,77.95],[-2.95,78.25],[-3.55,78.35],[-3.85,78.62],[-3.65,79.4],[-3.85,79.9],[-4.8,80.15],[-5.6,80.0],[-6.3,79.4],[-6.7,78.6]];
 ITO.cesped=alfombra(URB,CES,.45,.03,.005);
 // piscinas: al otro lado de la calle, donde haya sitio
 const pis=[];{let n=0;for(const q of cas){if(n>=15)break;let best=null;for(let k=0;k<16;k++){const an=q.a+k*PI/8,r=Math.max(q.w,q.h)/2+.085,x=q.x+Math.cos(an)*r,z=q.z+Math.sin(an)*r,R=rec(x,z,.12,.075,q.a);if(enCasa(x,z,.045)||pis.some(p=>Math.hypot(p[0]-x,p[1]-z)<.2)||R.some(p=>!libre(...p)||enCasa(...p,.008)))continue;const hs=R.map(p=>gy(...p));if(Math.max(...hs)-Math.min(...hs)>.03)continue;let s=0;for(let u=.05;u<.3;u+=.05)if(libre(x+Math.cos(an)*u,z+Math.sin(an)*u))s++;s+=Math.hypot(x+5.0,z-78.5)*2;if(!best||s>best[0])best=[s,x,z,Math.max(...hs)]}
   if(!best)continue;const[,x,z,y]=best;pis.push([x,z]);n++;tapa(rec(x,z,.118,.074,q.a),y+.010,PAV,.2);faja(rec(x,z,.118,.074,q.a),y-.02,rec(x,z,.118,.074,q.a),y+.010,CON,.06,0,.3);tapa(rec(x,z,.088,.046,q.a),y+.0125,AGU,1);for(const s of[-1,1])add(cub(.022,.004,.009),BLA,x+Math.cos(q.a)*s*.02-Math.sin(q.a)*.031,y+.014,z+Math.sin(q.a)*s*.02+Math.cos(q.a)*.031,-q.a)}ITO.piscinas=n}
 // ======================= Estación de Ciencias Mariñas =======================
 {const DX=-.17,DZ=-.12,E=(u,v)=>{const p=iso(u,v);return[p[0]+DX,p[1]+DZ]},RV=[[783,425],[786,450],[785,475],[782,502],[776,528],[765,548],[748,564],[728,576]],LV=[[776,424],[773,452],[765,480],[757,508],[744,533],[728,552],[716,566]],P=[...RV,...LV.slice().reverse()].map(p=>E(...p)),y=Math.max(...P.map(p=>gy(...p)))+.004,H=.115;ITO.ecim=y;
  ITO.expl=alfombra([[-3.42,74.98],[-3.24,75.0],[-3.24,75.6],[-3.08,75.62],[-3.08,76.26],[-3.5,76.40],[-3.9,76.72],[-4.08,76.62],[-3.86,76.05],[-3.66,75.5]],PAV,.42,.03,.005);
  // muro curvo, con su cuerpo de laboratorios y las placas encima
  paredes(P,()=>y-.06,y+H,BLA,.1,.1,true);tapa(P,y+H,CON,1,true);faja(desp(P,.004),y+H-.004,desp(P,.004),y+H+.008,BL2,.1,0,.2);
  for(let i=0;i<RV.length-1;i++){const a=E(...RV[i]),b=E(...RV[i+1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=outN(P,a,b);add(cub(L*.72,.026,.003),VID,(a[0]+b[0])/2+n[0]*.001,y+.072,(a[1]+b[1])/2+n[1]*.001,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
  for(const[u,v]of[[771,500],[768,512],[763,524],[777,496],[774,508],[769,521]]){const p=E(u,v);const g=cub(.030,.002,.052);g.rotateX(-.25);add(g,PLA,p[0],y+H+.012,p[1],-.32)}
  // cinco naves cuadradas con la cubierta en punta y el pico adelantado hacia el mar
  const lado=.180,an=.86;[[757,446],[746,476],[737,505],[722,533],[704,558]].forEach(([u,v],i)=>{const c=E(u,v),R=rec(c[0],c[1],lado*.86,lado*.86,an),y0=Math.min(...R.map(p=>gy(...p)))-.02,hh=y+.075;paredes(R,()=>y0,hh,BLA,.1,.1,true);tapa(R,hh,CON,1,true);
   for(let k=0;k<4;k++){const a=R[k],b=R[(k+1)%4],n=outN(R,a,b),L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);if(n[0]<.2)for(const s of[-.26,.26])add(cub(L*.40,.044,.003),VID,(a[0]+b[0])/2+(b[0]-a[0])*s+n[0]*.001,y+.040,(a[1]+b[1])/2+(b[1]-a[1])*s+n[1]*.001,ry)}
   const A=rec(c[0],c[1],lado,lado,an),pt=[c[0]+.012,hh+.058,c[1]-.012],hs=[hh+.004,hh+.030,hh+.004,hh+.004];for(let k=0;k<4;k++){const a=A[k],b=A[(k+1)%4],n=8;for(let j=0;j<n;j++){const q=t=>{const f=t/n;return[a[0]+(b[0]-a[0])*f,hs[k]+(hs[(k+1)%4]-hs[k])*f,a[1]+(b[1]-a[1])*f]},m1=q(j),m2=q(j+1),md=(p,w)=>[p[0]+(pt[0]-p[0])*w,p[1]+(pt[1]-p[1])*w*w*.75+(pt[1]-p[1])*w*.25,p[2]+(pt[2]-p[2])*w];let pr=[m1,m2];for(const w of[.35,.7,1]){const s=[md(m1,w),md(m2,w)];raw(BL2,[...pr[0],...pr[1],...s[1],...pr[0],...s[1],...s[0]],Array(12).fill(0));pr=s}}}
   barra([pt[0],pt[1]-.005,pt[2]],[pt[0],pt[1]+.02,pt[2]],.002,CON,5)});ITO.naves=5;
  ITO.LAB=P;
  // letrero
  const t=lienzo(1024,128,(x,W_,H_)=>{x.fillStyle='#f2f1ec';x.fillRect(0,0,W_,H_);x.fillStyle='#1f5c86';x.font='bold 62px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ESTACIÓN DE CIENCIAS MARIÑAS',W_/2,66)}),a=E(785,470),b=E(783,497),n=outN(P,a,b),c=[(a[0]+b[0])/2+n[0]*.006,(a[1]+b[1])/2+n[1]*.006];add(new THREE.PlaneGeometry(.26,.0325),M(0xffffff,{map:t}),c[0],y+.040,c[1],Math.atan2(n[0],n[1]))}
 // ======================= piscina de la isla =======================
 {const a=-.476,c=iso(583,659),C=Math.cos(a),S=Math.sin(a),L=(u,v)=>[c[0]+u*C-v*S,c[1]+u*S+v*C],R=rec(c[0],c[1],.35,.27,a),y=Math.max(...R.map(p=>gy(...p)))+.006;ITO.POL=R;paredes(R,()=>y-.06,y,CON,.1,.1,true);tapa(R,y,PAV,.42,true);
  const q=L(-.055,0),B=rec(q[0],q[1],.215,.245,a);paredes(B,()=>y,y+.085,BLA,.1,.1,true);tapa(desp(B,.008),y+.094,BL2,1,true);faja(desp(B,.008),y+.085,desp(B,.008),y+.094,BLA,.1,0,.2);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const p=L(-.115+i*.036,-.01+j*.036);add(cub(.024,.006,.024),VID,p[0],y+.098,p[1],-a)}for(const v of[-.075,0,.075]){const p=L(.0535,v);add(cub(.003,.055,.060),VID,p[0],y+.040,p[1],-a)}
  const p=L(.112,-.01);tapa(rec(p[0],p[1],.070,.160,a),y+.003,AGU,1);tapa(rec(p[0],p[1],.082,.172,a),y+.0015,BLA,1);for(let i=0;i<4;i++){const s=L(.112,.095+.0);add(cub(.026,.004,.010),BLA,s[0]+i*.018*C-.03,y+.006,s[1]+i*.018*S,-a+PI/2)}}
 // ======================= aparcamientos =======================
 const COL=[0xe9ebee,0x2b2f36,0x8c939c,0xc22a26,0x2f4f7f,0xf4f4f2,0x5d6670,0x9b2a2a,0xb9bec4],coche=(x,z,a)=>{if(apcPon(x,gy(x,z)+.002,z,a,COL[r2()*COL.length|0]))ITO.coches=(ITO.coches||0)+1};ITO.coches=0;
 {// el grande, al este de la torre: fuera las franjas de césped
  const P=[[-2.17,74.90],[-2.05,74.79],[-1.66,75.09],[-1.87,75.50],[-2.02,75.42],[-2.09,75.18]],a0=llano(P,.10);recorta(P);const hg=new Map(),al=(x,z)=>{const k=x.toFixed(3)+','+z.toFixed(3);if(!hg.has(k)){const g=sueloRap(x,z);hg.set(k,Math.max(a0(x,z),g!=null&&g<a0(x,z)+.03?g+.006:-9))}return hg.get(k)};const d=[.80,.60],n=[-.60,.80],o=[-1.985,74.90];manta(P,al,.02,(x,z)=>[ASF,v=>[v[0]/.5,v[2]/.5]]);
  const pz=(u,v)=>[o[0]+d[0]*u+n[0]*v,o[1]+d[1]*u+n[1]*v];for(const[v,u0,k]of[[.045,-.02,7],[.185,.0,8],[.255,.06,7],[.395,.16,4]])for(let i=0;i<k;i++){const p=pz(u0+i*.048,v),l=pz(u0+(i-.5)*.048,v);if(!dentroP(P,...p))continue;const y=al(...l)+.0012;if(dentroP(P,...l)){const g=new THREE.PlaneGeometry(.0016,.066);g.rotateX(-PI/2);add(g,LIN,l[0],y+.0008,l[1],-Math.atan2(n[1],n[0])+PI/2)}if(r2()<.86){if(apcPon(p[0],al(...p)+.001,p[1],-Math.atan2(n[1],n[0])+(r2()<.5?PI:0),COL[r2()*COL.length|0]))ITO.coches++}}}
 {// el del oeste, en la franja entre las dos calzadas
  const P=[[-3.075,75.02],[-2.985,75.02],[-2.965,75.55],[-3.045,75.57]],a0=llano(P,.05);recorta(P);const al=(x,z)=>{const g=sueloRap(x,z);return Math.max(a0(x,z),g!=null&&g<a0(x,z)+.03?g+.004:-9)};manta(P,al,.03,()=>[ASF,v=>[v[0]/.5,v[2]/.5]]);for(let i=0;i<11;i++){const z=75.05+i*.047,x=-3.03+i*.002;if(r2()<.85&&apcPon(x,al(x,z)+.001,z,r2()<.5?0:PI,COL[r2()*COL.length|0]))ITO.coches++}}
 {const B=[[-4.34,77.20],[-4.20,77.18],[-4.24,77.62],[-4.38,77.58]];alfombra(B,ASF,.5,.02,.005);for(let i=0;i<8;i++){const z=77.23+i*.046,x=-4.275-i*.004;if(libre(x,z))coche(x,z,.08)}}
 for(const[x,z,a]of[[-3.36,75.10,1.2],[-3.40,75.22,1.25],[-3.47,75.42,1.2],[-3.24,75.66,1.5]])if(libre(x,z))coche(x,z,a);
 // ======================= playa A Area Grande =======================
 {const EN=[[-2.16,76.44],[-2.10,76.70],[-2.05,77.0],[-2.06,77.25],[-2.10,77.5],[-2.19,77.8],[-2.32,78.1],[-2.42,78.34]],FU=[[-1.96,76.40],[-1.64,76.66],[-1.46,76.96],[-1.40,77.26],[-1.45,77.58],[-1.60,77.90],[-1.90,78.20],[-2.33,78.40]],N=LT?28:44,K=LT?9:14,cr=(A,t)=>{const u=t*(A.length-1),i=Math.min(A.length-2,u|0),f=u-i,p=k=>A[Math.max(0,Math.min(A.length-1,k))],c=k=>{const a=p(i-1)[k],b=p(i)[k],d=p(i+1)[k],e=p(i+2)[k];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)};return[c(0),c(1)]},V=[],SU=[];
  for(let i=0;i<=N;i++){const a=cr(EN,i/N),b=cr(FU,i/N),h0=Math.max(.02,Math.min(.075,gy(a[0],a[1])+.004)),r=[];for(let j=0;j<=K;j++){const s=j/K,x=a[0]+(b[0]-a[0])*s,z=a[1]+(b[1]-a[1])*s,ext=Math.min(1,Math.min(i,N-i)/4),pe=h0*(1-s)*(1-.35*s)+(-.085)*Math.pow(s,2.1),g=T(x,z)===1?gy(x,z)+.004:-9;r.push([x,j===0?h0:Math.max(pe*ext+(-.05)*(1-ext)*s+(1-ext)*(1-s)*h0,Math.min(g,.08)),z])}V.push(r)}
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const q=[V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1]],T_=[q[0],q[1],q[2],q[0],q[2],q[3]];const n=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);const O=n>0?T_:[T_[0],T_[2],T_[1],T_[3],T_[5],T_[4]];raw(ARE,O.flat(),O.flatMap(v=>[v[0]/.5,v[2]/.5]));if(Math.min(...q.map(v=>v[1]))>-.06)SU.push(...O.flat())}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(SU,3));g.computeVertexNormals();SUELO.push(g);
  const PB=[...EN,...FU.slice().reverse()],lam=(x,z)=>{let m=9,y=-9;for(const r of V)for(const v of r){const d=(v[0]-x)**2+(v[2]-z)**2;if(d<m){m=d;y=v[1]}}return y};ITO.playa=celda((x,z,t)=>(t===0||t===4||t===6)&&dentroP(PB,x,z)&&lam(x,z)>-.03?1:null);
  // espuma en la orilla nueva y arena mojada
  const tE=lienzo(512,64,(x,W,H)=>{x.clearRect(0,0,W,H);for(let i=0;i<900;i++){const a=r2()*W,b=H*.5+(r2()-.5)*H*.8*(.4+.6*Math.sin(a*.05)**2),r=.6+r2()*2.6;x.fillStyle=`rgba(255,255,255,${.25+r2()*.55})`;x.beginPath();x.arc(a,b,r,0,7);x.fill()}}),ES=new THREE.MeshBasicMaterial({map:tE,transparent:true,depthWrite:false,opacity:.8,side:THREE.DoubleSide});let u=0;const bor=V.map(r=>{for(let j=0;j<K;j++)if(r[j][1]>-.034&&r[j+1][1]<=-.034){const f=(r[j][1]+.034)/(r[j][1]-r[j+1][1]);return[r[j][0]+(r[j+1][0]-r[j][0])*f,r[j][2]+(r[j+1][2]-r[j][2])*f]}return null});
  for(let i=1;i<bor.length;i++){const a=bor[i-1],b=bor[i];if(!a||!b)continue;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L*.022,nz=-(b[0]-a[0])/L*.022,v=u+L/.4;raw(ES,[a[0]-nx,-.031,a[1]-nz,b[0]-nx,-.031,b[1]-nz,b[0]+nx,-.031,b[1]+nz,a[0]-nx,-.031,a[1]-nz,b[0]+nx,-.031,b[1]+nz,a[0]+nx,-.031,a[1]+nz],[u,0,v,0,v,1,u,0,v,1,u,1]);u=v}
  // sombrillas y toallas
  const cs=[0xe2503c,0x2f8fc9,0xf2c230,0x3aa76d,0xf4f4f0,0xe07aa8].map(c=>M(c,{side:THREE.DoubleSide}));for(let i=0;i<(LT?6:12);i++){const r=V[4+(r2()*(N-8)|0)],p=r[2+(r2()*K*.42|0)],m=cs[i%6];if(p[1]<.0)continue;barra([p[0],p[1]-.005,p[2]],[p[0],p[1]+.052,p[2]],.0011,BLA,5);const g=new THREE.ConeGeometry(.030,.012,10,1,true);add(g,m,p[0],p[1]+.050,p[2]);add(cub(.030,.0012,.013),cs[(i+2)%6],p[0]+.026,p[1]+.003,p[2]+.014,r2()*3)}}
 // ======================= caseta y barrera del puente =======================
 {let m=null;for(let x=-2.75;x<-2.35;x+=.02)for(let z=78.15;z<78.75;z+=.02){if(T(x,z)!==1||T(x+.03,z)!==1||T(x-.03,z)!==1||T(x,z+.03)!==1||T(x,z-.03)!==1)continue;let d=9;for(let a=0;a<6.28;a+=.4)for(let r=.03;r<.2;r+=.02)if(T(x+Math.cos(a)*r,z+Math.sin(a)*r)===2)d=Math.min(d,r);if(d>.1)continue;const s=Math.hypot(x+2.52,z-78.45);if(!m||s<m[0])m=[s,x,z]}
  if(m){const[,x,z]=m,y=gy(x,z),a=.80;ITO.caseta=[x,z];ITO.CAS=rec(x,z,.05,.04,a);add(cub(.05,.026,.04),BLA,x,y+.012,z,-a,true);add(cub(.048,.026,.038),VID,x,y+.038,z,-a,true);add(cub(.062,.006,.052),BL2,x,y+.054,z,-a,true);
   const p=[x+Math.cos(a)*.045,z+Math.sin(a)*.045];add(cub(.010,.028,.010),ROJ,p[0],y+.014,p[1],-a);for(let i=0;i<6;i++){const q=.012+i*.020,h=i*.024;barra([p[0]+.2*q,y+.028+h,p[1]-.2*q],[p[0]+.2*(q+.02),y+.028+h+.024,p[1]-.2*(q+.02)],.0022,i%2?LIN:ROJ,5)}}}
 // ======================= setos, piedras y árboles =======================
 const mm=new THREE.Matrix4(),qt=new THREE.Quaternion(),eu=new THREE.Euler(),siembra=(geo,mat,L,nom)=>{if(!L.length)return;const im=new THREE.InstancedMesh(geo,mat,L.length),c=new THREE.Color();L.forEach(([x,y,z,sx,sy,sz,g,h,s,l],i)=>{eu.set(g?(r2()-.5)*2:0,r2()*6.28,g?(r2()-.5)*2:0);qt.setFromEuler(eu);mm.compose(new THREE.Vector3(x,y,z),qt,new THREE.Vector3(sx,sy,sz));im.setMatrixAt(i,mm);im.setColorAt(i,c.setHSL(h,s,l))});im.name=nom;im.castShadow=!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)};
 const bulto=(d,am)=>{const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const s=1+Math.sin(p.getX(i)*5.1+1)*Math.cos(p.getY(i)*4.3)*Math.sin(p.getZ(i)*6.2+2)*am;p.setXYZ(i,p.getX(i)*s,p.getY(i)*s,p.getZ(i)*s)}g.computeVertexNormals();return g};
 {const L=[],p=LT?.036:.026;for(let x=-6.7;x<-3;x+=p)for(let z=77.4;z<80.1;z+=p){if(!dentroP(URB,x,z)||T(x,z)!==1||enCasa(x,z,.022)||pis.some(q=>Math.hypot(q[0]-x,q[1]-z)<.075))continue;let a=9,b=9;for(const q of cas){const d=Math.hypot(q.x-x,q.z-z);if(d<a){b=a;a=d}else if(d<b)b=d}if(b-a<p*1.15&&a<.42)L.push([x+(r2()-.5)*.006,gy(x,z)+.014,z+(r2()-.5)*.006,.019+r2()*.006,.024+r2()*.010,.019+r2()*.006,0,.27+r2()*.05,.38,.20+r2()*.09])}
  ITO.setos=L.length;siembra(bulto(1,.18),M(0xffffff,{roughness:1}),L,'setos_toralla')}
 {// escollera: por todo el borde de la isla salvo playas, pantalán y puente
  const L=[],p=LT?.05:.033,mar=(x,z)=>{const t=T(x,z);return t===0||t===6||t===4},fuera=(x,z)=>x>-2.35&&z>76.3&&z<78.6||x>-3.86&&x<-2.7&&z>78.1&&z<78.75||x>-2.05&&z>75.72&&z<76.4||x>-2.75&&z>78.3;for(let x=-6.9;x<-1.25;x+=p)for(let z=74;z<80.5;z+=p){if(!mar(x,z)||fuera(x,z))continue;let d=9;for(let a=0;a<6.28;a+=.52)for(const r of[.04,.08,.12])if(T(x+Math.cos(a)*r,z+Math.sin(a)*r)===1)d=Math.min(d,r);if(d>.13||r2()<.12)continue;const s=(.020+r2()*.020)*(d<.05?1.12:.95),w=(d<.05?.006:d<.09?-.014:-.034)+r2()*.012,k=r2();L.push([x+(r2()-.5)*.03,w,z+(r2()-.5)*.03,s*(.8+r2()*.5),s*(.6+r2()*.35),s*(.8+r2()*.5),1,.075+k*.025,.16+k*.12,.27+r2()*.17])}
  ITO.piedras=L.length;const g=bulto(0,.35);siembra(g,M(0xffffff,{roughness:.95,flatShading:true}),L,'escollera_toralla')}
 // hilera de la calle norte y árboles de jardín
 for(let i=0;i<9;i++){const x=-5.35+i*.125,z0=77.18+i*.05;for(let k=0;k<10;k++){const z=z0+.09-k*.02;if(T(x,z)===1&&T(x,z+.03)===1&&T(x,z-.03)===1){arbPon(x,gy(x,z)-.003,z,.045,.13,'fr');break}}}
 {let n=0;for(let k=0;k<3000&&n<34;k++){const q=cas[r2()*cas.length|0],a=r2()*6.28,r=.16+r2()*.12,x=q.x+Math.cos(a)*r,z=q.z+Math.sin(a)*r;if(T(x,z)!==1||T(x+.03,z)!==1||T(x-.03,z)!==1||T(x,z+.03)!==1||enCasa(x,z,.045)||pis.some(p=>Math.hypot(p[0]-x,p[1]-z)<.09))continue;if(arbPon(x,gy(x,z)-.003,z,.028+r2()*.03,.08+r2()*.09,'fr'))n++}ITO.arb=n}
 // ======================= celdas de lo nuevo =======================
 {const PS=[...cas.map(q=>q.R),ITO.LAB,ITO.POL,ITO.CAS].filter(Boolean);{const DX=-.17,DZ=-.12;for(const[u,v]of[[757,446],[746,476],[737,505],[722,533],[704,558]]){const p=iso(u,v);PS.push(rec(p[0]+DX,p[1]+DZ,.155,.155,.86))}}ITO.ocup=celda((x,z,t)=>t!==2&&PS.some(p=>dentroP(p,x,z))?3:null)}
 // farolas y árboles del mapa que caen dentro de lo nuevo
 {const PS=[...cas.map(q=>q.R),ITO.LAB,ITO.POL].map(p=>desp(p,.02)),limpia=()=>{const pp=new THREE.Vector3(),sc=new THREE.Vector3(),w=new THREE.Vector3(),m2=new THREE.Matrix4();let n=0;scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isInstancedMesh||!/arbol|farola|banco|copas/.test(o.name)||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,m2);m2.decompose(pp,qt,sc);if(sc.x<=0)continue;w.copy(pp).applyMatrix4(o.matrixWorld);if(w.x<-7||w.x>-1.4||w.z<74||w.z>80.5)continue;if(PS.some(p=>dentroP(p,w.x,w.z))||dentroP([[-2.01,74.83],[-1.66,75.09],[-1.87,75.50],[-2.01,75.42]],w.x,w.z)){sc.setScalar(0);m2.compose(pp,qt,sc);o.setMatrixAt(k,m2);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});ITO.sueltos=(ITO.sueltos||0)+n};limpia();for(const t of[3,7,14,30,60,120])setTimeout(()=>{try{limpia()}catch(e){}},t*1000)}
 // ===================== juntar por material =====================
 const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_islatoralla_solidas':'piezas_islatoralla_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)ITO.pendBVH.push(mm)}};ITO.pendBVH=[];
 mkRaw(RAW,false);mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_islatoralla_solidas':'piezas_islatoralla';mm.castShadow=!LT&&true;mm.receiveShadow=true;G.add(mm);if(solido)ITO.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);junta(SOLID,true);root.add(G);G.updateMatrixWorld(true);for(const mm of ITO.pendBVH)try{colaBVH(mm)}catch(e){}for(const mm of CORTES)try{colaBVH(mm,true)}catch(e){}
 if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));sg.name='suelo_islatoralla';sg.visible=false;G.add(sg);sg.updateMatrixWorld(true);try{colaBVH(sg,true)}catch(e){}ITO.suelo=sg}
 ITO.G=G;ITO.ms=Math.round(performance.now()-t0)}

// ---------- fin de islatoralla.js
