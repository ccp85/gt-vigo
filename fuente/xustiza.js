// ---------- Cidade da Xustiza (xustiza.js) ----------
// El antiguo Hospital Xeral de Vigo («o Pirulí»), hoy Cidade da Xustiza: la manzana entera entre as rúas Pizarro, Padre Feijóo
// e Alcalde Vázquez Varela. Con la ortofoto del IGN, OpenStreetMap (20 plantas, 70 m) y Street View (mayo y agosto de 2026) como
// referencia; la geometría y las texturas son propias. Zona 'centro'.
// · Torre blanca de 20 plantas, escalonada hacia los lados, con el mirador cilíndrico acristalado del oeste, sus cornisas y el
//   templete redondo de arriba.
// · Cuerpos bajos en H con ventanas altas y estrechas, el resalte de Vázquez Varela con pilastras estriadas y las cubiertas con
//   lucernarios; patios ajardinados.
// · Edificio de Pizarro: placas de zinc sobre zócalo de piedra al este y revoco blanco con la esquina curva a Padre Feijóo.
// · Vestíbulo nuevo de vidrio bajo el volumen de lamas blancas y la explanada con su escalinata, banderas y arbolado.
// La ortofoto se pasa al juego con el ajuste de castro_osm.json corregido para esta manzana. ?xustiza=0 lo quita; estado en window.__XUS.
const XUS={hecha:0,off:/[?&]xustiza=0/.test(location.search)};window.__XUS=XUS;
function xusChk(){if(XUS.off||!MAPA||!MI)return;const t=performance.now();if(t-(XUS.t||0)<800)return;XUS.t=t;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='centro'&&q.root.parent);if(!z)return;
 // si la zona se descarga al alejarse y vuelve a cargarse, hay que montarlo otra vez en la nueva
 if(XUS.hecha){if(!XUS.root||XUS.root===z.root)return;XUS.hecha=0;XUS.esp=0;XUS.G=null}
 if(sueloRap(96.12,29.3)==null||sueloRap(96.5,29.3)==null||sueloRap(97.55,29.2)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.8&&(XUS.esp=(XUS.esp||0)+1)<60)return;
 XUS.hecha=1;const r=XUS.root=z.root;setTimeout(async ()=>{if(!r.parent){XUS.hecha=0;return}try{await tzMonta(()=>xusCrea(r))}catch(e){console.warn('xustiza',e);XUS.err=String(e)+' '+String(e.stack).slice(0,600)}},1500)}
async function xusCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='xustiza';
 const K=.0139,m=v=>v*K,VM=.025;// horizontal: 1 m = .0139; en vertical las plantas del juego miden .072 (3 m ≈ .075)
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 let s2=1719;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const ruido=(x,W,H,n,a=.3,c1=255,c0=0)=>{for(let i=0;i<n;i++){const g=r2()<.5?c0:c1;x.fillStyle=`rgba(${g},${g},${g},${r2()*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}};
 await tzCede();const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),RAWS=new Map(),raw=(mat,arr,uv,solid=false)=>{const MP=solid?RAWS:RAW;if(!MP.has(mat))MP.set(mat,{p:[],u:[]});const R=MP.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // cuadrilátero A-B-C-D; con no=[nx,nz] (hacia fuera) se da la vuelta si hace falta para que mire hacia fuera
 await tzCede();const quad=(mat,A,B,C,D,uv,solid,no)=>{if(no){const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],nz=e1[0]*e2[1]-e1[1]*e2[0];
   if(nx*no[0]+nz*no[1]<0){raw(mat,[...A,...C,...B,...A,...D,...C],[uv[0],uv[1],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],solid);return}}
  raw(mat,[...A,...B,...C,...A,...C,...D],[uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[0],uv[1],uv[4],uv[5],uv[6],uv[7]],solid)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);return a/2};
 await tzCede();const ccw=P=>area(P)>0?P.slice():P.slice().reverse();
 // normal horizontal del lado a-b que mira hacia fuera del polígono P
 const outN=(P,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(dentroP(P,(a[0]+b[0])/2+n[0]*.003,(a[1]+b[1])/2+n[1]*.003))n=[-n[0],-n[1]];return n};
 const zonas=[],huella=P=>zonas.push(P);
 // plano horizontal de un polígono (ShapeGeometry) a la altura y, UV en unidades/esc
 const tapa=(P,y,mat,esc,solid=false,abajo=false)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);if(!abajo){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}}
  g.computeVertexNormals();const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)/esc,p.getZ(i)/esc);p.setY(i,y)}const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(prep(g,!!mat.map));return g};
 // paredes de un polígono entre y0(x,z) e y1, UV: u en metros/escU, v por plantas (alto hv)
 await tzCede();const paredes=(P,y0f,y1,mat,escU,hv,solid=true,y0v=null)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-5)continue;const n=Math.max(1,Math.round(L/m(4)));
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
 await tzCede();const llano=(P,r,mez,p=.02)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const nx=Math.ceil((x1-x0)/p),nz=Math.ceil((z1-z0)/p),w=nx+1,N=w*(nz+1),B=new Float32Array(N),K=Math.round(r/p),id=(i,j)=>j*w+i;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)B[id(i,j)]=gy(x0+i*p,z0+j*p);
  const paso=(A,f)=>{const C=new Float32Array(N),D=new Float32Array(N);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=A[id(i,j)];for(let k=Math.max(0,i-K);k<=Math.min(nx,i+K);k++)v=f(v,A[id(k,j)]);C[id(i,j)]=v}for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=C[id(i,j)];for(let k=Math.max(0,j-K);k<=Math.min(nz,j+K);k++)v=f(v,C[id(i,k)]);D[id(i,j)]=v}return D};
  let H=paso(paso(B,Math.min),Math.max);for(let n=0;n<24;n++){const Q=H.slice();for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let a=0,c=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+u,J=j+v;if(I>=0&&J>=0&&I<=nx&&J<=nz){a+=Q[id(I,J)];c++}}H[id(i,j)]=a/c}}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=id(i,j),t=mez?Math.min(1,Math.max(0,mez(x0+i*p,z0+j*p))):0;H[k]=(H[k]*(1-t)+B[k]*t)+.004}
  const alt=(x,z)=>{const u=Math.min(nx-1e-3,Math.max(0,(x-x0)/p)),v=Math.min(nz-1e-3,Math.max(0,(z-z0)/p)),i=u|0,j=v|0,a=u-i,b=v-j;return(H[id(i,j)]*(1-a)+H[id(i+1,j)]*a)*(1-b)+(H[id(i,j+1)]*(1-a)+H[id(i+1,j+1)]*a)*b};
  const a=new THREE.Vector3(),inv=new THREE.Matrix4(),bx=new THREE.Box3();let baj=0;const nom=new Set();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||/^(edificios|tejados|cubiertas|piezas|aceras|faldon|calzada|lineas|verde)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;const g=o.geometry,pos=g.attributes.position;if(!pos||pos.isInterleavedBufferAttribute)return;if(!g.boundingBox)g.computeBoundingBox();bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bx.max.x<x0||bx.min.x>x1||bx.max.z<z0||bx.min.z>z1)return;
   inv.copy(o.matrixWorld).invert();let ch=0;for(let i=0;i<pos.count;i++){a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);if(a.x<x0||a.x>x1||a.z<z0||a.z>z1||!dentroP(P,a.x,a.z))continue;const h=alt(a.x,a.z)-.004;if(a.y>h&&a.y<h+.075){a.y=h;a.applyMatrix4(inv);pos.setXYZ(i,a.x,a.y,a.z);ch++}}
   if(ch){pos.needsUpdate=true;baj+=ch;nom.add(o.name+':'+ch);if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}if(o.layers.mask!==1&&o.material&&o.material.clone)o.material=o.material.clone()}});
  (XUS.llano=XUS.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
 // recorta aceras, bordillos y calzada por el borde de P: lo de dentro se quita y lo que queda a caballo se trocea
 await tzCede();const CORTES=[];const recorta=P=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const L=[...CORTES];root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(aceras|faldon|calzada|lineas|verde|tierra)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;L.push(o)});let n=0;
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
  (XUS.corte=XUS.corte||[]).push(n)};
 // bordillo de hormigón donde el terreno de fuera queda más alto que el suelo nuevo
 await tzCede();const reborde=(P,alt,fuera)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.02),no=outN(P,a,b),q=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];for(let k=0;k<n;k++){const p=q(k),r=q(k+1),hp=fuera(p[0]+no[0]*.02,p[1]+no[1]*.02),hr=fuera(r[0]+no[0]*.02,r[1]+no[1]*.02),ap=alt(...p),ar=alt(...r);if(hp<ap+.003&&hr<ar+.003||hp>ap+.09)continue;
   quad(CON,[p[0],ap-.002,p[1]],[r[0],ar-.002,r[1]],[r[0],Math.max(ar,hr),r[1]],[p[0],Math.max(ap,hp),p[1]],[k*.1,.2,k*.1+.1,.2,k*.1+.1,.4,k*.1,.4],false,[-no[0],-no[1]])}}};
 // suelo nuevo de una pieza: malla de paso p con altura alt; mat y uv según el punto
 const manta=(P,alt,p,sel)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const SU=[];for(let z=z0;z<z1;z+=p)for(let x=x0;x<x1;x+=p){const cx=x+p/2,cz=z+p/2;if(!dentroP(P,cx,cz))continue;const h=(a,b)=>[a,alt(a,b),b],q=[h(x,z),h(x,z+p),h(x+p,z+p),h(x+p,z)],[mat,uv]=sel(cx,cz),T_=[q[0],q[1],q[2],q[0],q[2],q[3]];raw(mat,T_.flat(),T_.flatMap(uv));SU.push(...T_.flat())}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(SU,3));g.computeVertexNormals();SUELO.push(g)};

 await tzCede();const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const SUELO=[];
 const mancha=(x,W,H,n,c,r0,r1,a)=>{for(let i=0;i<n;i++){const px=r2()*W,py=r2()*H,r=r0+r2()*(r1-r0),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${r2()*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}},
  chorre=(x,W,H,n,a,y0=0,l=.7)=>{for(let i=0;i<n;i++){const px=r2()*W,h=H*(.1+r2()*l),g=x.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,`rgba(44,40,34,${a*(.3+r2()*.7)})`);g.addColorStop(1,'rgba(44,40,34,0)');x.fillStyle=g;x.fillRect(px,y0,1+r2()*5,h)}};
 // polígono desplazado hacia fuera (d>0) o dentro, con inglete
 await tzCede();const desp=(P,d)=>{P=ccw(P);const N=P.length,n=P.map((p,i)=>outN(P,p,P[(i+1)%N]));return P.map((p,i)=>{const a=n[(i-1+N)%N],b=n[i],k=1+a[0]*b[0]+a[1]*b[1];return[p[0]+(a[0]+b[0])*d/k,p[1]+(a[1]+b[1])*d/k]})};
 const faja=(Pa,ya,Pb,yb,mat,esc,v0,v1,sol=false)=>{let u=0;for(let i=0;i<Pa.length;i++){const j=(i+1)%Pa.length,a=Pa[i],b=Pa[j],c=Pb[j],d=Pb[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])/esc,no=outN(Pa,a,b);quad(mat,[a[0],ya,a[1]],[b[0],ya,b[1]],[c[0],yb,c[1]],[d[0],yb,d[1]],[u,v0,u+L,v0,u+L,v1,u,v1],sol,no);u+=L}};
 // tapa vista desde abajo (techo de los voladizos)
 const techo=(P,y,mat)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);const n=g.attributes.normal;if(n.getY(0)>0){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}g.computeVertexNormals()}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,y);add(g,mat,0,0,0)};

 // ======================= marco: u hacia Vázquez Varela, v hacia el sur, con el centro en la torre =======================
 await tzCede();const EU=[.954,.30],DV=[-.30,.954],Q=(u,v)=>[97.113+u*EU[0]+v*DV[0],28.958+u*EU[1]+v*DV[1]],QP=P=>P.map(p=>Q(...p)),RC=(u0,u1,v0,v1)=>QP([[u0,v0],[u1,v0],[u1,v1],[u0,v1]]),RY=-Math.atan2(EU[1],EU[0]);
 const NOR=[-DV[0],-DV[1]],SUR=DV,EST=EU,OES=[-EU[0],-EU[1]];
 const P0=1.505,FL=.072,HB=.40,YB=P0+HB,YZ=1.885,lv=n=>P0+n*FL,YD=1.562;
 // frente de Pizarro
 const FP=[.829,-.559],FN=[.559,.829],F0=[96.25,28.80],PF=(s,d)=>[F0[0]+FP[0]*s+FN[0]*d,F0[1]+FP[1]*s+FN[1]*d];
 await tzCede();{const zf=x=>28.80-.675*(x-96.25);await tzCede();XUS.quita=quitaBloque([[96.17,29.62],[96.17,zf(96.17)-.045],[97.2,zf(97.2)-.055],[97.98,zf(97.98)-.055],[98.005,27.86],[97.98,28.12],[97.80,28.42],[97.36,29.63],[96.62,29.63]])}
 // ======================= texturas =======================
 await tzCede();const vid=(x,X,Y,w,h,nx=1,ny=1,mar='#cfd2d4',cort=.25)=>{x.fillStyle='rgba(70,76,86,.30)';x.fillRect(X-2,Y-2,w+4,h+4);x.fillStyle=mar;x.fillRect(X,Y,w,h);const cw=w/nx,ch=h/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const c=r2()<cort,g=x.createLinearGradient(0,Y+j*ch,0,Y+j*ch+ch);g.addColorStop(0,c?'#d5dadb':'#7fa0bf');g.addColorStop(.5,c?'#b4bcc0':'#3f5e80');g.addColorStop(1,'#1d2a3b');x.fillStyle=g;x.fillRect(X+i*cw+1.2,Y+j*ch+1.2,cw-2.4,ch-2.4)}x.fillStyle='rgba(20,26,36,.45)';x.fillRect(X,Y,w,Math.max(2,h*.07));x.fillRect(X,Y,Math.max(1.5,w*.06),h)};
 const enf=(x,W_,H_,b='#f2f2ee')=>{x.fillStyle=b;x.fillRect(0,0,W_,H_);mancha(x,W_,H_,26,'170,172,170',30,150,.13);ruido(x,W_,H_,W_*H_/110,.05,255,60)};
 // torre: módulo de 4 huecos por 4 plantas
 await tzCede();const tTOR=lienzo(512,512,(x,W_,H_)=>{enf(x,W_,H_);for(let j=0;j<4;j++){for(let i=0;i<4;i++){vid(x,i*128+42,j*128+38,44,46,1,2,'#d7dadb',.3);x.fillStyle='rgba(120,124,130,.35)';x.fillRect(i*128+38,j*128+86,52,3)}}x.fillStyle='rgba(150,154,160,.28)';for(let i=0;i<4;i++){x.fillRect(i*128+4,0,2,H_);x.fillRect(i*128+122,0,2,H_)}});
 // mirador cilíndrico: ventana corrida partida por nervios blancos, con antepecho en cada planta
 const tMIR=lienzo(512,256,(x,W_,H_)=>{enf(x,W_,H_);for(let j=0;j<2;j++){vid(x,0,j*128+22,W_,74,16,2,'#e6e8e8',.3);x.fillStyle='#f3f3ef';for(let i=0;i<8;i++){x.fillRect(i*64-6,j*128,12,128);x.fillStyle='rgba(120,126,134,.4)';x.fillRect(i*64+6,j*128+20,3,78);x.fillStyle='#f3f3ef'}x.fillStyle='rgba(120,126,134,.35)';x.fillRect(0,j*128+97,W_,3)}});
 const tCOL=lienzo(512,256,(x,W_,H_)=>{enf(x,W_,H_);vid(x,0,20,W_,196,16,3,'#e6e8e8',.2);x.fillStyle='#f5f5f1';for(let i=0;i<8;i++){x.fillRect(i*64-10,0,20,H_);x.fillStyle='rgba(110,116,126,.45)';x.fillRect(i*64+10,20,4,196);x.fillStyle='#f5f5f1'}});
 // cuerpos bajos: zócalo estriado de chapa, dos filas de ventanas altas y una de cuadradas (alto = HB, ancho = .36)
 await tzCede();const KB=1280/HB,barra4=(x,W_,H_,n,al)=>{enf(x,W_,H_);const Y=y=>H_-y*KB,p=W_/n;for(let i=0;i<n;i++){const X=i*p+p/2;for(const[y0,y1,w]of[[.098,.198,24],[.226,.312,22]]){x.fillStyle='rgba(120,124,130,.4)';x.fillRect(X-w/2-9,Y(y1)-7,w+18,4);vid(x,X-w/2-2,Y(y1),w+4,(y1-y0)*KB,1,3,'#d4d8da',.2)}vid(x,X-14,Y(.368),28,.026*KB,1,1,'#d4d8da',.2)}
  x.fillStyle='#b9bcbb';x.fillRect(0,Y(.074),W_,H_);for(let i=0;i<W_;i+=9){x.fillStyle='rgba(70,74,78,.30)';x.fillRect(i,Y(.074),3,H_);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(i+4,Y(.074),2,H_)}x.fillStyle='rgba(80,84,90,.5)';x.fillRect(0,Y(.074)-3,W_,4);if(al)for(let k=0;k<2;k++)vid(x,p*(1+k*4)+8,Y(.060),p*.9,.052*KB,2,1,'#8d9294',.1)};
 const tBAR=lienzo(1024,1280,(x,W_,H_)=>barra4(x,W_,H_,6,false)),tBAE=lienzo(1024,1280,(x,W_,H_)=>barra4(x,W_,H_,6,true));
 await tzCede();const tPAT=lienzo(512,512,(x,W_,H_)=>{enf(x,W_,H_,'#ebebe6');for(let j=0;j<4;j++)for(let i=0;i<4;i++)vid(x,i*128+34,j*128+30,58,66,2,1,'#d4d8da',.35)});
 const HC=YB-P0+.105,tCEN=lienzo(640,Math.round(640*HC/.2),(x,W_,H_)=>{enf(x,W_,H_);const k=W_/.2,Y=y=>H_-y*k;for(const X of[118,320,522])for(let j=0;j<6;j++){const y=.112+j*.063,h=j===0?.034:.030;x.fillStyle='rgba(120,124,130,.4)';x.fillRect(X-40,Y(y)+2,80,4);vid(x,X-30,Y(y+h),60,h*k,1,2,'#cfd3d5',.25)}
  for(const X of[18,219,421,622]){for(let q=0;q<5;q++){x.fillStyle=q%2?'rgba(110,114,122,.42)':'rgba(255,255,255,.75)';x.fillRect(X-15+q*6,Y(HC-.012),5,(HC-.09)*k)}x.fillStyle='rgba(110,114,122,.4)';x.fillRect(X-17,Y(.078),34,4)}
  x.fillStyle='#b9bcbb';x.fillRect(0,Y(.074),W_,H_);for(let i=0;i<W_;i+=9){x.fillStyle='rgba(70,74,78,.30)';x.fillRect(i,Y(.074),3,H_)}x.fillStyle='#1c2226';x.fillRect(120,Y(.064),400,H_);vid(x,126,Y(.062),180,.058*k,3,1,'#5c6468',.05);vid(x,312,Y(.062),200,.058*k,3,1,'#5c6468',.05)});
 // Pizarro: alto útil de 1,40 a YZ; filas de huecos a las mismas cotas en los dos tramos
 await tzCede();const Y00=1.38,HP=YZ-Y00,KP=1024/HP,FI=[1.835,1.765,1.695,1.625,1.553],yp=y=>1024-(y-Y00)*KP;
 const tZIN=lienzo(2048,1024,(x,W_,H_)=>{x.fillStyle='#a3a5a3';x.fillRect(0,0,W_,H_);let y=0,j=0;while(y<yp(1.515)){let i=-r2()*150;while(i<W_){const w=170+r2()*130,v=(r2()-.5)*13;x.fillStyle=`rgb(${171+v|0},${172+v|0},${169+v|0})`;x.fillRect(i+1.5,y+1.5,w-3,31);i+=w}y+=34;j++}
  const g=x.createLinearGradient(0,0,W_,0);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.4,'rgba(60,66,74,.08)');g.addColorStop(1,'rgba(255,255,255,.10)');x.fillStyle=g;x.fillRect(0,0,W_,H_);
  FI.forEach((c,q)=>{for(let i=0;i<15;i++){const X=i*136+20+((q*53+i*29)%46),w=q===4&&i%3===1?46:84;x.fillStyle='#e4e6e4';x.fillRect(X-4,yp(c)-46,w+8,92);vid(x,X,yp(c)-42,w,84,w>50?2:1,1,'#eceeec',.35);if(i%4===1&&w>50){x.fillStyle='#5e6f86';x.fillRect(X+w-22,yp(c)-42,22,84)}}});
  x.fillStyle='#b9a893';x.fillRect(0,yp(1.515),W_,H_);for(let i=0;i<8;i++){const v=(r2()-.5)*10;x.fillStyle=`rgb(${190+v|0},${174+v|0},${153+v|0})`;x.fillRect(i*256+1.5,yp(1.513),253,H_)}mancha(x,W_,H_,16,'110,98,82',30,120,.18);chorre(x,W_,H_,26,.22,yp(1.515),.25);ruido(x,W_,H_,16000,.08,255,30)});
 await tzCede();const tBLP=lienzo(1024,1024,(x,W_,H_)=>{enf(x,W_,H_);FI.concat([1.478]).forEach((c,q)=>{for(let i=0;i<11;i++){const X=i*93.1+24;vid(x,X,yp(c)-46,44,92,1,2,'#dfe2e3',.35);x.fillStyle='rgba(120,124,130,.45)';x.fillRect(X-4,yp(c)+47,52,4)}});chorre(x,W_,H_,30,.10)});
 // vestíbulo de vidrio y volumen de lamas
 const tVES=lienzo(1024,160,(x,W_,H_)=>{x.fillStyle='#1b2524';x.fillRect(0,0,W_,H_);for(let i=0;i<12;i++){const g=x.createLinearGradient(0,0,0,H_);g.addColorStop(0,'#24423f');g.addColorStop(.6,'#3a5f5a');g.addColorStop(1,'#1b2b2a');x.fillStyle=g;x.fillRect(i*85.3+2,4,81.3,H_-8);x.fillStyle='rgba(220,236,230,.10)';x.fillRect(i*85.3+8,8,16,H_-20)}x.fillStyle='rgba(206,224,216,.6)';for(const y of[62,74,98,110])x.fillRect(0,y,W_,4);x.fillStyle='#0f1615';x.fillRect(700,30,120,H_);x.fillStyle='#cfd6d3';for(const X of[700,740,780,820])x.fillRect(X,30,3,H_)});
 await tzCede();const tLAM=lienzo(512,256,(x,W_,H_)=>{x.fillStyle='#e9ebea';x.fillRect(0,0,W_,H_);for(let i=0;i<16;i++){const g=x.createLinearGradient(i*32,0,i*32+32,0);g.addColorStop(0,'#c9cdcd');g.addColorStop(.25,'#f3f5f4');g.addColorStop(1,'#dcdfde');x.fillStyle=g;x.fillRect(i*32,0,31,H_)}ruido(x,W_,H_,2500,.05,255,60)});
 const tEXP=lienzo(1024,1024,(x,W_,H_)=>{x.fillStyle='#8f8e8a';x.fillRect(0,0,W_,H_);for(let j=0;j<16;j++){let i=-(j%3)*90;while(i<W_){const w=150+((j*37+i*13)%3+3)%3*60,v=(r2()-.5)*13;x.fillStyle=`rgb(${199+v|0},${199+v|0},${194+v|0})`;x.fillRect(i+1,j*64+1,w-2,62);i+=w}}mancha(x,W_,H_,40,'110,110,106',30,150,.12);ruido(x,W_,H_,26000,.10,255,30)});
 const tCUB=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#d3d2cb';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,34,'130,130,120',14,90,.22);ruido(x,W_,H_,14000,.18,255,30)});
 await tzCede();const tCES2=lienzo(256,256,(x,W_,H_)=>{x.fillStyle='#567a3d';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,20,'110,120,60',10,50,.3);for(let i=0;i<7000;i++){x.fillStyle=r2()<.5?`rgba(30,60,20,${r2()*.35})`:`rgba(160,190,95,${r2()*.3})`;x.fillRect(r2()*W_,r2()*H_,1,2+r2()*3)}});
 // ======================= materiales =======================
 const TX=(t,o={})=>M(0xffffff,Object.assign({map:t,roughness:.75},o)),CON=M(0xc9c7bf),BLN=M(0xf1f1ec,{roughness:.75}),SOF=M(0xb9bab6,{roughness:.9}),MTOR=TX(tTOR),MMIR=TX(tMIR,{roughness:.5}),MCOL=TX(tCOL,{roughness:.5}),MBAR=TX(tBAR),MBAE=TX(tBAE),MPAT=TX(tPAT),MCEN=TX(tCEN),MZIN=TX(tZIN,{roughness:.45,metalness:.25}),MBLP=TX(tBLP),MVES=TX(tVES,{roughness:.2,metalness:.3}),MLAM=TX(tLAM),
  MEXP=M(0xffffff,PO({map:tEXP,roughness:.92},-3)),MCUB=TX(tCUB,{roughness:.95}),CES=TX(tCES2,{roughness:1}),GRI=M(0x8f9596,{roughness:.6,metalness:.3}),INOX=M(0xc4c8cb,{metalness:.6,roughness:.35}),LUC=M(0x5d7690,{metalness:.35,roughness:.2}),OSC=M(0x24292d,{roughness:.6}),MAD=M(0x8a6a48),HOJ=M(0x4f7338,{flatShading:true,roughness:1}),HOJ2=M(0x6a8544,{flatShading:true,roughness:1}),LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),GRA=M(0xb7b5ae);
 await tzCede();const cara=(mat,p,q,y0,y1,u0,u1,v0,v1,no,sol=true)=>quad(mat,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[u0,v0,u1,v0,u1,v1,u0,v1],sol,no);
 const cinta=(P,d,y0,y1,mat=BLN)=>{const F=desp(P,d),I=desp(P,-.003);faja(F,y0,F,y1,mat,m(8),0,1);faja(I,y1,F,y1,mat,m(8),0,.1);faja(I,y0,F,y0,mat,m(8),0,.1)};
 const azotea=(P,y,h=.014,mat=MCUB)=>{tapa(P,y,mat,m(12),true);cinta(P,.003,y-.008,y+h);const I=desp(P,-.006);faja(I,y,I,y+h,BLN,m(8),0,1,false);const O=desp(P,.003);faja(I,y+h,O,y+h,BLN,m(8),0,.1)};
 // paredes de la torre con el módulo centrado en cada cara: tantos huecos como quepan
 const PA=.050,torre=(P,n0,n1,mat=MTOR)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L_/PA));cara(mat,a,b,lv(n0),lv(n1),0,n/4,n0/4,n1/4,outN(P,a,b))}};
 // pilastras estriadas en las esquinas
 await tzCede();const pil=(u,v,y0,y1,w=.010)=>{const p=Q(u,v);add(cub(w,y1-y0,w),BLN,p[0],(y0+y1)/2,p[1],RY)};
 // ======================= torre =======================
 await tzCede();{const N=20,A=RC(-.155,.155,-.104,.104),B=RC(-.100,.100,-.195,.195),C=RC(-.095,.075,-.285,.285),D=RC(.150,.225,-.085,.085),E=RC(-.215,-.150,-.080,.080),B2=RC(-.130,.130,-.150,.150);
  await tzCede();torre(A,0,N-1);await tzCede();torre(B2,0,18);await tzCede();torre(B,0,16);await tzCede();torre(C,0,14);await tzCede();torre(D,0,15);await tzCede();torre(E,0,N-2);
  await tzCede();azotea(A,lv(N-1));await tzCede();azotea(B2,lv(18));await tzCede();azotea(B,lv(16));await tzCede();azotea(C,lv(14));await tzCede();azotea(D,lv(15));await tzCede();azotea(E,lv(N-2));
  const T_=RC(-.105,.105,-.072,.072);await tzCede();torre(T_,N-1,N);await tzCede();azotea(T_,lv(N));const T2=RC(-.045,.055,-.045,.045);await tzCede();paredes(T2,()=>lv(N),lv(N)+.045,BLN,m(8),.1,true,lv(N));await tzCede();azotea(T2,lv(N)+.045,.008);
  // impostas a dos alturas y pilastras en las esquinas
  await tzCede();for(const[P,n]of[[C,13],[B,15],[B2,17],[D,14],[A,18],[E,17]]){await tzCede();cinta(P,.0028,lv(n)-.002,lv(n)+.003);}
  await tzCede();for(const s of[-1,1]){await tzCede();for(const[u,v,n]of[[-.155,.104,19],[.155,.104,19],[-.130,.150,18],[.130,.150,18],[-.100,.195,16],[.100,.195,16],[-.095,.285,14],[.075,.285,14]]){await tzCede();pil(u,v*s,P0,lv(n)+.006);}await tzCede();for(const v of[.105]){await tzCede();pil(-.0,v*s*0+.0,0,0.0001);}await tzCede();pil(.225,.085*s,P0,lv(15)+.006)}
  // mirador redondo: once lados vistos, columnata doble arriba, cornisa y templete
  await tzCede();const cir=(u,r,n=28)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;P.push(Q(u+Math.cos(a)*r,Math.sin(a)*r))}return P},R1=ccw(cir(-.212,.064)),per=2*Math.PI*.064,e1=per/2;// dos vueltas de 8 nervios
  await tzCede();faja(R1,P0,R1,lv(16),MMIR,e1,0,8,true);await tzCede();faja(R1,lv(16),R1,lv(18),MCOL,e1,0,1,true);await tzCede();cinta(R1,.006,lv(18)-.004,lv(18)+.010);await tzCede();tapa(R1,lv(18)+.010,BLN,m(8));await tzCede();cinta(R1,.004,lv(16)-.004,lv(16)+.003);await tzCede();cinta(R1,.004,P0+.070,P0+.078);
  const R2=ccw(cir(-.170,.050,24));await tzCede();faja(R2,lv(18),R2,lv(19)+.045,MCOL,Math.PI*.05,0,1,true);await tzCede();cinta(R2,.006,lv(19)+.043,lv(19)+.055);await tzCede();{const p=Q(-.170,0);const g=new THREE.SphereGeometry(.052,20,6,0,Math.PI*2,0,Math.PI/2);await tzCede();g.scale(1,.24,1);await tzCede();add(g,BLN,p[0],lv(19)+.054,p[1])}
  // antenas y maquinaria
  await tzCede();for(const[u,v,h]of[[.02,.02,.16],[-.03,-.02,.09],[.08,.05,.10],[.05,-.05,.07]]){await tzCede();const p=Q(u,v);barra([p[0],lv(N),p[1]],[p[0],lv(N)+.045+h,p[1]],m(.07),INOX,5)}await tzCede();{const p=Q(.03,.0);await tzCede();add(cub(.03,.018,.03),GRI,p[0],lv(N)+.053,p[1],RY)}
  await tzCede();for(const[u,v,n]of[[.05,.24,14],[-.04,-.24,14],[.19,0,15]]){await tzCede();const p=Q(u,v);add(cub(.034,.020,.024),GRI,p[0],lv(n)+.010,p[1],RY)}await tzCede();XUS.alto=+(lv(N)+.205).toFixed(3)}
 // ======================= cuerpos bajos =======================
 await tzCede();const V0=-.72,V1=.57;
 // fachada con el módulo de .36 u centrado; lado = normal
 const baja=(p,q,no,mat=MBAR,y1=YB)=>{const L_=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L_/.06));cara(mat,p,q,P0-.02,y1,0,n/6,-.02/HB,(y1-P0)/HB,no)};
 const patio=(p,q,no,y0=YD)=>{const L_=Math.hypot(q[0]-p[0],q[1]-p[1]);cara(MPAT,p,q,y0,YB,0,Math.round(L_/.06)/4,(y0-P0)/(4*FL),(YB-P0)/(4*FL),no)};
 await tzCede();{// ala de Vázquez Varela
  baja(Q(.40,V0),Q(.40,V1),EST,MBAE);await tzCede();baja(Q(.28,V1),Q(.40,V1),SUR);await tzCede();baja(Q(.28,V0),Q(.40,V0),NOR);await tzCede();patio(Q(.28,V0),Q(.28,V1),OES);await tzCede();azotea(RC(.28,.40,V0,V1),YB);
  // ala oeste al sur (la de la explanada) y al norte
  await tzCede();baja(Q(-.10,.10),Q(-.10,V1),OES);await tzCede();baja(Q(-.10,V1),Q(.07,V1),SUR);await tzCede();patio(Q(.07,.10),Q(.07,V1),EST);await tzCede();azotea(RC(-.10,.07,.10,V1),YB);
  await tzCede();patio(Q(-.13,-.66),Q(-.13,-.10),OES);await tzCede();patio(Q(-.13,-.66),Q(.06,-.66),NOR);await tzCede();patio(Q(.06,-.66),Q(.06,-.10),EST);await tzCede();azotea(RC(-.13,.06,-.66,-.10),YB);
  // cierre del patio al sur
  await tzCede();baja(Q(.07,V1-.004),Q(.28,V1-.004),SUR,MBAR,P0+.205);await tzCede();{const a=RC(.07,.28,V1-.05,V1-.004);await tzCede();tapa(a,P0+.205,MCUB,m(12),true);await tzCede();cara(BLN,Q(.07,V1-.05),Q(.28,V1-.05),YD,P0+.205,0,1,0,1,NOR)}
  // resalte central de Vázquez Varela, dos plantas más alto
  await tzCede();const y=P0+HC,c0=-.10,c1=.10;await tzCede();cara(MCEN,Q(.412,c0),Q(.412,c1),P0,y,0,1,0,1,EST);await tzCede();for(const[v,n]of[[c0,NOR],[c1,SUR]]){await tzCede();cara(MPAT,Q(.20,v),Q(.412,v),P0,y,0,1,0,HC/(4*FL),n)}await tzCede();cara(BLN,Q(.40,c0),Q(.40,c1),YB,y,0,1,0,1,OES);await tzCede();azotea(RC(.20,.412,c0,c1),y);
  // umbral oscuro y falda hasta la acera
  await tzCede();for(const[p,q,n]of[[Q(.401,V0),Q(.401,V1),EST],[Q(.413,c0),Q(.413,c1),EST],[Q(-.101,.1),Q(-.101,V1),OES],[Q(-.1,V1+.001),Q(.4,V1+.001),SUR]]){await tzCede();const g=Math.min(gy(...p),gy(...q))-.02;if(g<P0)cara(GRI,p,q,g,P0+.003,0,1,0,1,n)}
  // lucernarios en fila, casetones y conductos de las cubiertas
  await tzCede();for(let i=0;i<24;i++){await tzCede();const v=V0+.05+i*.0525;if(v>V1-.03||Math.abs(v)<.125)continue;const p=Q(.342,v);add(cub(.05,.016,.022),BLN,p[0],YB+.008,p[1],RY);const g=cub(.046,.003,.020);g.rotateX(-.35);add(g,LUC,p[0],YB+.018,p[1],RY)}
  await tzCede();for(const[u,v,a,b,h]of[[-.03,.30,.07,.05,.03],[-.02,.40,.05,.07,.024],[-.05,-.50,.06,.10,.034],[-.02,-.33,.05,.06,.026],[.02,.50,.04,.04,.02]]){await tzCede();const p=Q(u,v);add(cub(a,h,b),BLN,p[0],YB+h/2,p[1],RY);add(cub(a*.8,.006,b*.8),GRI,p[0],YB+h+.003,p[1],RY)}
  // marquesina ligera y tubos delante del ala de la explanada
  await tzCede();{const y=P0+.078;await tzCede();for(let i=0;i<11;i++){await tzCede();const v=.135+i*.042,p=Q(-.135,v),q=Q(-.10,v);if(v>V1)break;add(cil(.0014,.0014,.078,6),INOX,p[0],P0+.039,p[1],0,true);barra([p[0],y,p[1]],[q[0],y,q[1]],.001,INOX,4)}await tzCede();const a=[Q(-.142,.12),Q(-.10,.12),Q(-.10,V1),Q(-.142,V1)];await tzCede();tapa(a,y+.002,LUC,m(8));await tzCede();techo(a,y,LUC);await tzCede();cinta(a,.001,y-.001,y+.004,BLN)}}
 // ======================= edificio de Pizarro =======================
 await tzCede();const LP=1.985,SB=.56,DP=.150,XW=96.25;
 await tzCede();{// esquina curva a Padre Feijóo
  const zs=28.945,arc=[],c=[XW+.075,0];await tzCede();{const pa=PF(.10,0),n=9,P1=[XW,28.862];await tzCede();for(let i=0;i<=n;i++){await tzCede();const t=i/n,k=1-t;arc.push([k*k*P1[0]+2*k*t*(XW+.004)+t*t*pa[0],k*k*P1[1]+2*k*t*28.795+t*t*pa[1]])}}
  await tzCede();const FR=[[XW,zs],...arc,PF(SB,0)];let u=0;await tzCede();for(let i=0;i+1<FR.length;i++){await tzCede();const a=FR[i],b=FR[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1])/.50;quad(MBLP,[a[0],Y00,a[1]],[b[0],Y00,b[1]],[b[0],YZ,b[1]],[a[0],YZ,a[1]],[u,0,u+L_,0,u+L_,1,u,1],true,[-(b[1]-a[1])*-1,-(b[0]-a[0])]);u+=L_}
  await tzCede();for(let i=1;i<FR.length-1;i+=1){await tzCede();const a=FR[i];add(cub(.0028,YZ-Y00,.0028),BLN,a[0]-.0008,(YZ+Y00)/2,a[1]-.0008,.6)}
  // tramo de zinc hasta la punta de Vázquez Varela
  await tzCede();const pt=PF(LP,0),pt2=PF(LP+.018,.028);await tzCede();cara(MZIN,PF(SB,0),pt,Y00,YZ,0,(LP-SB)/.96,0,1,[-FN[0],-FN[1]]);await tzCede();cara(MZIN,pt,pt2,Y00,YZ,.93,.965,0,1,[FP[0],FP[1]]);
  const vf=(x,z)=>(z-28.958)*DV[1]+(x-97.113)*DV[0],uf=(x,z)=>(z-28.958)*EU[1]+(x-97.113)*EU[0],v0=vf(...pt2),U_=uf(...pt2);await tzCede();XUS.punta=[pt,pt2,U_,v0];
  const v1=v0+.185,e2=Q(.395,v1);await tzCede();cara(MZIN,pt2,e2,Y00,YZ,.1,.30,0,1,EST);
  // trasera y cubierta
  const PB=[...FR,pt,pt2,e2,PF(1.62,DP),PF(.30,DP),[XW+.115,28.945]];const tr=[e2,PF(1.62,DP),PF(.30,DP),[XW+.115,28.945],[XW,28.945]];await tzCede();for(let i=0;i+1<tr.length;i++){await tzCede();const a=tr[i],b=tr[i+1];cara(MPAT,a,b,YD-.05,YZ,0,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.055)/4,0,1.2,outN(PB,a,b))}
  await tzCede();azotea(PB,YZ,.012);await tzCede();XUS.PB=PB;
  await tzCede();for(const[s,d,a,b,h]of[[1.72,.055,.10,.05,.03],[1.58,.055,.08,.04,.024],[.62,.075,.09,.07,.04],[.52,.09,.05,.05,.03],[1.2,.07,.05,.04,.018],[.9,.06,.04,.04,.016]]){await tzCede();const p=PF(s,d);add(cub(a,h,b),s>1?GRI:BLN,p[0],YZ+h/2,p[1],Math.atan2(-FP[1],FP[0]));if(s<.65)add(cub(a*.6,.004,b*.6),OSC,p[0],YZ+h+.001,p[1],Math.atan2(-FP[1],FP[0]))}
  // mirador de pavés y rejas de los locales, en el centro del tramo
  await tzCede();{const p=PF(.86,-.012),ry=Math.atan2(-FP[1],FP[0]);await tzCede();add(cub(.075,.055,.026),M(0xa9b8b4,{roughness:.25,metalness:.2}),p[0],1.585,p[1],ry);await tzCede();for(let i=0;i<=6;i++){await tzCede();const q=PF(.8225+i*.0125,-.0255);add(cub(.0012,.055,.0012),GRI,q[0],1.585,q[1],ry)}await tzCede();for(let j=0;j<=4;j++){await tzCede();add(cub(.076,.0012,.0265),GRI,p[0],1.5575+j*.01375,p[1],ry)}}}
 // ======================= vestíbulo y volumen de lamas =======================
 await tzCede();const VA=[XW,28.945],VB=[96.835,29.035],vl=Math.hypot(VB[0]-VA[0],VB[1]-VA[1]),vd=[(VB[0]-VA[0])/vl,(VB[1]-VA[1])/vl],vn=[-vd[1],vd[0]],VV=(s,d)=>[VA[0]+vd[0]*s+vn[0]*d,VA[1]+vd[1]*s+vn[1]*d];
 await tzCede();{const y0=P0+.074,y1=P0+.232,VS=[VV(0,.014),VV(vl,.014),VV(vl+.01,-.13),VV(0,-.115)];
  await tzCede();cara(MVES,VV(0,-.012),VV(vl,-.012),P0-.004,y0,0,1,0,1,vn);await tzCede();cara(MVES,VV(0,-.115),VV(0,-.012),P0-.004,y0,0,.18,0,1,[-1,0]);await tzCede();cara(MLAM,VV(0,.014),VV(vl,.014),y0,y1,0,vl/.11,0,1,vn);await tzCede();cara(MLAM,VV(0,-.115),VV(0,.014),y0,y1,0,1.1,0,1,[-1,0]);await tzCede();techo(VS,y0,SOF);await tzCede();azotea(VS,y1,.006);
  await tzCede();for(let i=0;i<=(LT?22:46);i++){await tzCede();const p=VV(vl*i/(LT?22:46),.0165);add(cub(.0016,y1-y0-.004,.006),BLN,p[0],(y0+y1)/2,p[1],-Math.atan2(vd[1],vd[0]))}
  await tzCede();for(let i=1;i<6;i++){await tzCede();const p=VV(vl*i/6,.004);add(cil(.0032,.0032,.074,10),INOX,p[0],P0+.037,p[1],0,true)}
  // rótulo del edificio en el canto
  await tzCede();const tR=lienzo(1024,96,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);x.fillStyle='#4a5054';x.font='600 62px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CIDADE  DA  XUSTIZA  DE  VIGO',W_/2,50)});await tzCede();tR.wrapS=tR.wrapT=THREE.ClampToEdgeWrapping;const MR=new THREE.MeshStandardMaterial({map:tR,alphaTest:.4,roughness:.6});await tzCede();cara(MR,VV(.29,.0205),VV(.56,.0205),y1-.045,y1-.018,0,1,0,1,vn,false)}
 // ======================= interior de la manzana: patios, cubierta baja y centro de la rúa Vázquez Varela =======================
 await tzCede();{const IN=[[XW+.10,28.93],PF(.30,DP-.01),PF(1.60,DP-.01),Q(.395,-1.18),Q(.395,-.70),Q(.29,-.70),Q(.29,.56),Q(.06,.56),Q(.06,.09),Q(-.2,.03),[96.80,29.0]];await tzCede();tapa(IN,YD,GRA,m(10),false);
  // jardines de los patios
  const jar=(u0,u1,v0,v1,n)=>{const P=RC(u0,u1,v0,v1);tapa(P,YD+.004,CES,m(9));cinta(P,.002,YD,YD+.007,BLN);for(let i=0;i<n;i++){const p=Q(u0+.015+r2()*(u1-u0-.03),v0+.02+r2()*(v1-v0-.04)),r=.012+r2()*.018;add(new THREE.IcosahedronGeometry(r,1).scale(1,1.25,1),r2()<.5?HOJ:HOJ2,p[0],YD+.004+r*1.1,p[1])}};
  await tzCede();jar(.13,.24,.17,.50,14);await tzCede();jar(.12,.23,-.60,-.18,12);
  // sala baja junto a la torre y el lucernario del paso
  const S1=RC(-.42,-.17,-.33,-.09);await tzCede();paredes(S1,()=>YD,YD+.06,MPAT,m(16),.29,true,YD);await tzCede();azotea(S1,YD+.06);await tzCede();{const p=Q(.17,-.13);const g=new THREE.CylinderGeometry(.035,.035,.18,12,1,false,0,Math.PI);await tzCede();g.rotateZ(Math.PI/2);await tzCede();g.rotateX(-Math.PI/2);await tzCede();add(g,LUC,p[0],YD+.02,p[1],RY)}
  // edificio bajo del norte, hacia Vázquez Varela
  await tzCede();const v0=XUS.punta[3]+.20,N1=[PF(1.36,DP-.01),PF(1.66,DP-.01),Q(.395,v0),Q(.395,-.78),Q(.13,-.78)],y=P0+.150;await tzCede();paredes(N1,(x,z)=>Math.min(gy(x,z),P0)-.01,y,MBAR,.36,HB,true,P0);await tzCede();azotea(N1,y);await tzCede();{const p=Q(.25,(v0-.78)/2);await tzCede();add(cub(.07,.02,.05),GRI,p[0],y+.01,p[1],RY)}
  // muro y verja de la entrada de vehículos entre los cuerpos
  await tzCede();cara(GRI,Q(.395,-.785),Q(.395,-.715),P0-.01,P0+.10,0,1,0,1,EST);await tzCede();cara(GRI,Q(.392,XUS.punta[3]+.18),Q(.392,v0+.002),P0-.05,P0+.13,0,1,0,1,EST)}
 // ======================= explanada de Padre Feijóo =======================
 await tzCede();const PLA=[[XW+.045,28.935],[96.835,29.025],Q(-.225,.05),Q(-.095,.09),Q(-.095,V1+.004),[96.70,29.545],[96.545,29.495],[XW+.045,29.495]],altP=()=>P0+.002;
 await tzCede();{recorta(PLA);await tzCede();manta(PLA,altP,.02,()=>[MEXP,v=>[v[0]/m(14),v[2]/m(14)]]);
  // escalinata de cinco peldaños hacia la calle, con su rampa invisible para subir andando
  const z0=28.955,z1=29.495,n=5,x1=XW+.045,xa=XW-.012,ESC=[[xa-.004,z0],[x1,z0],[x1,z1],[xa-.004,z1]];let yb=0,c=0;await tzCede();for(let z=z0;z<=z1;z+=.06){await tzCede();yb+=gy(xa-.012,z);c++}await tzCede();yb/=c;await tzCede();recorta(ESC);
  await tzCede();for(let k=0;k<n;k++){await tzCede();const a=xa+(x1-xa)*k/n,h=yb+(P0+.002-yb)*(k+1)/n;add(cub(x1-a+.002,.03,z1-z0),k%2?GRA:CON,(a+x1)/2,h-.015,(z0+z1)/2);add(cub(.0016,.0016,z1-z0),GRI,a+.001,h+.0002,(z0+z1)/2)}
  await tzCede();{const g=new THREE.BufferGeometry(),v=[[xa-.012,yb,z0],[x1+.004,P0+.002,z0],[x1+.004,P0+.002,z1],[xa-.012,yb,z1]];await tzCede();g.setAttribute('position',new THREE.Float32BufferAttribute([v[0],v[3],v[2],v[0],v[2],v[1]].flat(),3));await tzCede();g.computeVertexNormals();await tzCede();SUELO.push(g)}
  await tzCede();cara(CON,[xa,z0],[x1,z0],yb-.03,P0+.003,0,1,0,1,[0,-1]);await tzCede();cara(CON,[xa,z1],[x1,z1],yb-.03,P0+.003,0,1,0,1,[0,1]);await tzCede();XUS.esc=[+yb.toFixed(3),P0];
  // borde sur: muro bajo, banco corrido de madera, seto y árboles
  const BS=[[XW+.045,29.495],[96.545,29.495],[96.70,29.545],Q(-.095,V1+.004)];await tzCede();for(let i=0;i+1<BS.length;i++){await tzCede();const a=BS[i],b=BS[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),no=[-(b[1]-a[1])/L_,(b[0]-a[0])/L_],g=Math.min(gy(a[0],a[1]+.03),gy(b[0],b[1]+.03),P0)-.02;cara(CON,a,b,g,P0+.002,0,1,0,1,no);if(i<2){const c=[(a[0]+b[0])/2-no[0]*.008,(a[1]+b[1])/2-no[1]*.008],ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);add(cub(L_,.014,.010),MAD,c[0],P0+.009,c[1],ry,true);await tzCede();for(let k=0;k<L_/.014;k++){await tzCede();const t=(k+.5)*.014/L_;if(t>1)break;const q=[a[0]+(b[0]-a[0])*t+no[0]*.012,a[1]+(b[1]-a[1])*t+no[1]*.012];add(new THREE.IcosahedronGeometry(.009+r2()*.006,0),r2()<.5?HOJ:HOJ2,q[0],P0+.004,q[1])}}}
  await tzCede();let na=0;await tzCede();for(const[x,z,h]of[[96.36,29.545,.17],[96.47,29.55,.13],[96.60,29.565,.18],[96.72,29.585,.14],[96.40,29.63,.16]]){await tzCede();const y=gy(x,z);await tzCede();try{if(arbPon(x,y-.002,z,h*.36,h,'fr')){na++;continue}}catch(q){}await tzCede();add(cil(.003,.005,h*.5,6),MAD,x,y+h*.25,z);add(new THREE.IcosahedronGeometry(h*.32,1),HOJ,x,y+h*.68,z)}await tzCede();XUS.arb=na;
  // banderas: Galicia, España y Europa
  const BD=k=>lienzo(128,84,(x,W_,H_)=>{if(k===0){x.fillStyle='#fff';x.fillRect(0,0,W_,H_);x.strokeStyle='#2a8fd0';x.lineWidth=17;x.beginPath();x.moveTo(0,0);x.lineTo(W_,H_);x.stroke()}else if(k===1){x.fillStyle='#c60b1e';x.fillRect(0,0,W_,H_);x.fillStyle='#ffc400';x.fillRect(0,H_/4,W_,H_/2)}else{x.fillStyle='#003399';x.fillRect(0,0,W_,H_);x.fillStyle='#ffcc00';for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.arc(W_/2+Math.cos(a)*25,H_/2+Math.sin(a)*25,3.4,0,7);x.fill()}}});
  await tzCede();for(let k=0;k<3;k++){await tzCede();const p=VV(.10+k*.055,.055),H_=.20,y=P0+.002;add(cil(.0011,.0016,H_,8),INOX,p[0],y+H_/2,p[1],0,true);const g=new THREE.PlaneGeometry(.046,.030,6,2),q=g.attributes.position;await tzCede();for(let i=0;i<q.count;i++){await tzCede();const t=(q.getX(i)+.023)/.046;q.setZ(i,Math.sin(t*5+k)*.0045*t);q.setY(i,q.getY(i)-t*t*.012)}await tzCede();g.computeVertexNormals();g.translate(.024,0,0);add(g,M(0xffffff,{map:BD(k),side:THREE.DoubleSide}),p[0],y+H_-.018,p[1],-.25+k*.1)}
  // monolito con el nombre, bancos de piedra y luces bajas
  await tzCede();{const p=VV(.06,.085),tM=lienzo(256,320,(x,W_,H_)=>{x.fillStyle='#e8eae8';x.fillRect(0,0,W_,H_);x.fillStyle='#39618f';x.fillRect(0,0,W_,34);x.fillStyle='#2f3437';x.font='bold 40px Arial,sans-serif';x.textAlign='center';x.fillText('CIDADE',W_/2,110);x.fillText('DA XUSTIZA',W_/2,160);x.font='28px Arial,sans-serif';x.fillText('Rúa Padre Feijóo, 1',W_/2,230)});await tzCede();add(cub(.034,.048,.004),GRI,p[0],P0+.026,p[1],.0,true);const g=new THREE.PlaneGeometry(.032,.044);await tzCede();add(g,TX(tM),p[0],P0+.027,p[1]+.0024)}
  await tzCede();for(const[x,z]of[[96.46,29.30],[96.62,29.36]]){await tzCede();add(cub(.07,.016,.018),GRA,x,P0+.010,z,-.15,true);}
  await tzCede();for(const[x,z]of[[96.33,29.47],[96.33,29.0],[96.62,29.49],[96.76,29.42]]){await tzCede();const H_=.17;add(cil(.0018,.0026,H_,8),GRI,x,P0+H_/2,z,0,true);add(cub(.026,.003,.008),LUZ,x+.012,P0+H_,z)}
  await tzCede();zonas.push(PLA.map(q=>q.slice()),ESC,XUS.PB.map(q=>q.slice()),RC(-.3,.42,-1.3,.58))}
 // celdas: la manzana edificada es sólida; la explanada y la escalinata, acera
 await tzCede();{const ED=[XUS.PB,RC(-.13,.365,XUS.punta[3]+.1,V1-.02),[VV(0,-.012),VV(vl,-.012),VV(vl,-.3),VV(0,-.115)],RC(-.27,-.1,-.2,.08)],LIB=[PLA,[[XW-.02,28.96],[XW+.05,28.96],[XW+.05,29.49],[XW-.02,29.49]]],q=.5/MAPA.res;let n=0;await tzCede();for(let x=96.18;x<98.02;x+=q){await tzCede();for(let z=27.55;z<29.72;z+=q){await tzCede();const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);
   if(ED.some(P=>dentroP(P,cx,cz))){if(t!==3){MI[o]=120;MI[o+2]=0;n++}}else if(LIB.some(P=>dentroP(P,cx,cz))&&(t===3||t===2)){MI[o]=40;MI[o+2]=0;n++}else if(t===3&&dentroP(RC(.365,.50,-1.36,.60),cx,cz)){MI[o]=40;MI[o+2]=0;n++}}}await tzCede();try{EDR.clear()}catch(e){}await tzCede();XUS.celdas=n}
 // árboles y farolas del mapa que caían dentro (los del paseo llegan más tarde: se repasa unas cuantas veces)
 await tzCede();{const limpia=()=>{const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isInstancedMesh||!/arbol|farola|banco/.test(o.name)||o.count>20000||o.userData.xusNo)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(zonas.some(P=>dentroP(P,w.x,w.z))){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});XUS.sueltos=(XUS.sueltos||0)+n};await tzCede();limpia();await tzCede();for(const t of[3,7,14,30,60,120]){await tzCede();setTimeout(()=>{try{limpia()}catch(e){}},t*1000)}}
 // ===================== juntar por material =====================
 await tzCede();const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_xustiza_solidas':'piezas_xustiza_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)XUS.pendBVH.push(mm)}};await tzCede();XUS.pendBVH=[];
 await tzCede();mkRaw(RAW,false);await tzCede();mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_xustiza_solidas':'piezas_xustiza';mm.castShadow=!LT&&true;mm.receiveShadow=true;G.add(mm);if(solido)XUS.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 await tzCede();junta(PARTS,false);await tzCede();junta(SOLID,true);await tzCede();root.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();for(const mm of XUS.pendBVH){await tzCede();try{colaBVH(mm)}catch(e){}}await tzCede();for(const mm of CORTES){await tzCede();try{colaBVH(mm,true)}catch(e){}}
 await tzCede();if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));await tzCede();sg.name='suelo_xustiza';await tzCede();sg.visible=false;await tzCede();G.add(sg);await tzCede();sg.updateMatrixWorld(true);await tzCede();try{colaBVH(sg,true)}catch(e){}await tzCede();XUS.suelo=sg}
 await tzCede();XUS.G=G;await tzCede();XUS.ms=Math.round(performance.now()-t0)}

// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Xustiza/.test(d[0])))DESTINOS.push(["⚖️ Cidade da Xustiza (antigo Xeral)",96.2,29.22])}catch(e){}},0);
// ---------- fin de xustiza.js
