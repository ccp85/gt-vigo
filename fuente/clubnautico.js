// ---------- Real Club Náutico (clubnautico.js) ----------
// Sede social del Real Club Náutico de Vigo (Francisco Castro Represas y Pedro Alonso Pérez, 1945), el edificio con forma de
// barco de As Avenidas, y la piscina del club al lado. Con la ortofoto del IGN, OpenStreetMap y Street View (2024-2025) como
// referencia; la geometría y las texturas son propias. Zona 'puerto'.
// · Sede: dos plantas blancas con franjas y barandillas azul marino; fachada sur con el rótulo y el pórtico de columnas; ojos
//   de buey en los costados; popa redondeada al norte sobre pilares, con la terraza volada, la ventana corrida, el rótulo curvo
//   y la marquesina en U de la azotea; puente de mando con sus alerones redondos, el lucernario y el mástil.
// · Piscina: nave blanca con el gran ventanal del sur, paños inclinados, cubierta con placas solares y el cuerpo azul del norte.
// · Suelo: la calle entre los dos edificios y la explanada de As Avenidas, que en el mapa estaban tapadas por bloques del catastro.
// · Aparcamiento del muelle y varadero: explanada de hormigón al norte de la popa con las plazas pintadas y coches, la valla, la
//   fila de veleros en seco con sus lonas, la grúa pórtico y las lanchas en cunas (sustituye al bucle de calle y los dos galpones del mapa).
// ?clubnautico=0 lo deja como antes; estado en window.__CNV.
const CNV={hecha:0,off:/[?&]clubnautico=0/.test(location.search)};window.__CNV=CNV;
function cnvChk(){if(CNV.hecha||CNV.off||!MAPA||!MI)return;const t=performance.now();if(t-(CNV.t||0)<700)return;CNV.t=t;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z)return;
 if(sueloRap(88.1,12.4)==null||sueloRap(87.7,12.8)==null||sueloRap(88.0,13.5)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.8&&(CNV.esp=(CNV.esp||0)+1)<60)return;
 CNV.hecha=1;const r=z.root;setTimeout(()=>{if(!r.parent){CNV.hecha=0;return}try{cnvCrea(r)}catch(e){console.warn('clubnautico',e);CNV.err=String(e)+' '+String(e.stack).slice(0,600)}},1200)}
function cnvCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='clubnautico';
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
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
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
  (CNV.llano=CNV.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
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
  (CNV.corte=CNV.corte||[]).push(n)};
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

 // ======================= marcos y polígonos =======================
 // sede: a hacia el este desde el eje, v hacia el norte desde la fachada de As Avenidas (1 m real = .0132)
 const E=.0132,rot=.07,cr=Math.cos(rot),sr=Math.sin(rot),W=(a,v)=>[88.30+a*cr+v*sr,13.095+a*sr-v*cr],WP=P=>P.map(p=>W(...p)),RO=rot;
 const PW=(a,v)=>[87.745+a*cr+v*sr,13.10+a*sr-v*cr],PP=P=>P.map(p=>PW(...p));
 const A=.131,VU=.416,VL=.511,Y0=.055,Y1=Y0+.100,Y2=Y1+.088;
 // contorno con la popa redonda: del lado oeste al este
 const casco=(w,v0,vt,n=22)=>{const P=[[-w,v0]];for(let i=0;i<=n;i++){const t=Math.PI*(1-i/n);P.push([Math.cos(t)*w,vt-w*1.02+Math.sin(t)*w*1.02])}P.push([w,v0]);return P};
 const HP=.235,VP=.575,YP=Y0+.150,YF=Y0+.176;
 {const Q1=[[87.42,13.14],[87.44,12.36],[88.10,12.36],[88.22,12.27],[88.46,12.27],[88.52,12.55],[88.515,13.135]],Q2=[[87.50,13.15],[88.52,13.12],[88.52,13.86],[87.50,13.86]],Q3=[[88.34,11.36],[88.80,11.08],[88.80,11.66],[88.76,11.70],[88.68,12.48],[88.56,12.48],[88.55,11.62],[88.34,11.62]];CNV.quita=[quitaBloque(Q1),quitaBloque(Q2),quitaBloque(Q3)]}
 // ======================= texturas =======================
 const vidrio=(x,X,Y,W_,H_,nx=1,ny=1,mar='#eef0ee',cort=.3)=>{x.fillStyle=mar;x.fillRect(X-4,Y-4,W_+8,H_+8);const cw=W_/nx,ch=H_/ny;for(let i=0;i<nx;i++){const c=r2()<cort,g=x.createLinearGradient(0,Y,0,Y+H_);g.addColorStop(0,c?'#dfe2dd':'#93aebf');g.addColorStop(.5,c?'#c3c9c6':'#41586b');g.addColorStop(1,c?'#a8b0b0':'#1d2933');x.fillStyle=g;for(let j=0;j<ny;j++)x.fillRect(X+i*cw+1.6,Y+j*ch+1.6,cw-3.2,ch-3.2);if(c){x.fillStyle='rgba(90,100,104,.25)';for(let k=0;k<4;k++)x.fillRect(X+i*cw+4+k*cw/4,Y+2,1.5,H_-4)}}
  x.fillStyle='rgba(0,0,0,.28)';x.fillRect(X-1,Y-1,W_+2,4);x.fillStyle='rgba(30,40,60,.25)';x.fillRect(X-5,Y+H_+4,W_+10,3)};
 const ojo=(x,X,Y,R)=>{x.fillStyle='#fdfdfb';x.beginPath();x.arc(X,Y,R+5,0,7);x.fill();x.strokeStyle='rgba(70,80,95,.5)';x.lineWidth=1.5;x.stroke();const g=x.createLinearGradient(0,Y-R,0,Y+R);g.addColorStop(0,'#1c2731');g.addColorStop(.55,'#4b6172');g.addColorStop(1,'#93a9b6');x.fillStyle=g;x.beginPath();x.arc(X,Y,R,0,7);x.fill();x.fillStyle='#e9ebe8';x.fillRect(X-R,Y-1.5,2*R,3)};
 const blanco=(x,W_,H_,z=0)=>{x.fillStyle='#f3f2ec';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,30,'176,172,158',20,120,.16);chorre(x,W_,H_,26,.12);ruido(x,W_,H_,W_*H_/90,.05,255,60);if(z){x.fillStyle='#1d2b56';x.fillRect(0,H_-z,W_,z);mancha(x,W_,H_,0,'0,0,0',1,2,0)}};
 const KA=3900,HT=Y2-Y0,NAVY='#1d2b56';
 // fachada de As Avenidas
 const tSUR=lienzo(1024,734,(x,W_,H_)=>{blanco(x,W_,H_,52);const Y=y=>H_-y*KA,yb=Y(.100);x.fillStyle=NAVY;x.fillRect(0,yb-8,W_,16);
  vidrio(x,56,Y(.150),190,66,4,1);vidrio(x,330,Y(.150),364,66,8,1);vidrio(x,778,Y(.150),190,66,4,1);
  vidrio(x,40,Y(.072),220,170,2,2,'#eef0ee',.1);vidrio(x,764,Y(.072),220,170,2,2,'#eef0ee',.1);x.fillStyle='rgba(214,222,226,.9)';x.fillRect(60,Y(.05),70,70);x.fillStyle='#b8323a';x.fillRect(790,Y(.045),54,40);
  x.font='bold 82px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.save();x.translate(W_/2,Y(.170));x.scale(1.02,1);x.fillStyle='rgba(60,66,84,.45)';x.fillText('REAL  CLUB  NAUTICO',5,5);x.fillStyle='#8d97ad';x.fillText('REAL  CLUB  NAUTICO',2,2);x.fillStyle='#46557c';x.fillText('REAL  CLUB  NAUTICO',0,0);x.restore()});
 // costados: u de sur a norte, longitud VL; arriba la planta alta
 const KL=2048/VL,LX=v=>v*KL,ladoY=(H_)=>y=>H_-y*KL;
 const tEST=lienzo(2048,752,(x,W_,H_)=>{blanco(x,W_,H_,64);const Y=ladoY(H_),e=E*KL;
  vidrio(x,LX(E*3.2),Y(.152),e*6.2,96,6,2);for(const q of[12.6,13.9,17.2,18.4,20.9,22.1,24.3,25.5])ojo(x,q*e,Y(.140),17);vidrio(x,27.8*e,Y(.150),e*1.7,62,1,1);
  for(const q of[11.6,13.5,15.8,17,20.4,21.6,26.4,31.5])ojo(x,q*e,Y(.078),21);ojo(x,35.6*e,Y(.074),23);vidrio(x,29.4*e,Y(.088),e*1.6,60,2,1);
  // bajos: tienda de náutica, puertas del bar y zócalo
  for(const[q,w,t]of[[1.2,3.6,'NÁUTICA'],[6.2,3.6,'VELAS']]){vidrio(x,q*e,Y(.05),w*e,196,3,1,'#eef0ee',.1);x.fillStyle='#f6f6f2';x.fillRect(q*e-6,Y(.064),w*e+12,50);x.strokeStyle='#b9bcc2';x.strokeRect(q*e-6,Y(.064),w*e+12,50);x.fillStyle='#c22f36';x.font='bold 34px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,q*e+w*e/2,Y(.064)+26)}
  for(const q of[13,19,25,32]){vidrio(x,q*e,Y(.056),e*3.2,222,4,1,'#f4f4f0',.05);x.fillStyle='#e9d9a8';x.fillRect(q*e+6,Y(.03),e*.7,30)}
  x.fillStyle='rgba(120,124,130,.7)';x.fillRect(33.4*e,Y(.098),4,H_)});
 const tOES=lienzo(2048,752,(x,W_,H_)=>{blanco(x,W_,H_,64);const Y=ladoY(H_),e=E*KL;/* u de norte a sur */const N=q=>W_-q*e;
  vidrio(x,N(9.6),Y(.150),e*6.6,86,7,1);vidrio(x,N(20.4),Y(.150),e*8.2,86,8,1);vidrio(x,N(29.6),Y(.150),e*5.4,86,5,1);x.strokeStyle='#8d97ad';x.lineWidth=2;for(let i=0;i<=8;i++)for(const k of[0,1]){x.beginPath();x.moveTo(N(31.2)+(k?0:i*7),Y(.158)+(k?i*13:0));x.lineTo(N(31.2)+(k?56:i*7),Y(.158)+(k?i*13:104));x.stroke()}
  for(const q of[4,8.2,12.4,29.2,33,36.8])vidrio(x,N(q),Y(.080),e*2.3,220,2,3,'#f4f4f0',.12);
  vidrio(x,N(23.6),Y(.066),e*2.1,244,2,1,'#f4f4f0',.05);vidrio(x,N(20.6),Y(.066),e*2.1,244,2,1,'#f4f4f0',.05);vidrio(x,N(17.6),Y(.066),e*2.1,244,2,1,'#f4f4f0',.05)});
 // planta alta de la popa: ventana corrida bajo el peto (u continuo; una vuelta = 16 m)
 const tPOP=lienzo(1024,400,(x,W_,H_)=>{blanco(x,W_,H_);const Y=.05*0;x.fillStyle='#e4e4dd';x.fillRect(0,H_*.44,W_,H_*.34);let X=8;while(X<W_-60){const w=r2()<.4?34:r2()<.6?92:62;vidrio(x,X,H_*.46,Math.min(w,W_-X-8),H_*.30,1,1,'#f4f4f0',.42);X+=w+9}ruido(x,W_,H_,1500,.05,255,60)});
 const tBAJ=lienzo(1024,400,(x,W_,H_)=>{blanco(x,W_,H_,70);vidrio(x,60,120,300,80,5,1);vidrio(x,470,96,150,236,2,2);vidrio(x,720,120,250,80,4,1);x.fillStyle='#e6e7e3';x.fillRect(395,150,44,180);x.strokeStyle='#a9adb2';x.strokeRect(395,150,44,180)});
 const tPUE=lienzo(1024,220,(x,W_,H_)=>{blanco(x,W_,H_);for(const X of[70,140,300,370,520,590,760,830])ojo(x,X,96,20);x.fillStyle='#eceee9';x.fillRect(660,60,62,160);vidrio(x,668,70,46,70,1,1)});
 const tSOL=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#8d5852';x.fillRect(0,0,W_,H_);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=(r2()-.5)*18;x.fillStyle=`rgb(${158+v|0},${98+v|0},${90+v|0})`;x.fillRect(i*32+1,j*32+1,30,30)}mancha(x,W_,H_,26,'70,44,40',20,90,.3);ruido(x,W_,H_,9000,.12,255,20)});
 const tLON=lienzo(512,64,(x,W_,H_)=>{x.fillStyle='#b98074';x.fillRect(0,0,W_,H_);for(let i=0;i<32;i++){x.fillStyle=i%2?'rgba(255,230,220,.10)':'rgba(70,24,18,.12)';x.fillRect(i*16,0,14,H_)}ruido(x,W_,H_,1600,.1,255,20)});
 const rot1=(w,h,f)=>{const t=lienzo(w,h,f);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const tROT=rot1(2048,300,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#26345f';x.font='bold 150px "Arial Black",Arial,sans-serif';x.fillText('REAL  CLUB  NAUTICO',W_/2,96);x.font='bold 84px "Arial Black",Arial,sans-serif';x.fillText('V I G O',W_/2,234)});
 // piscina
 const tPSU=lienzo(1024,384,(x,W_,H_)=>{blanco(x,W_,H_,14);x.fillStyle='#8f9c94';x.fillRect(150,120,720,264);for(let i=0;i<9;i++){const X=156+i*79.4;vidrio(x,X+5,126,66,60,1,1,'#c9d6cd',.05);vidrio(x,X+5,194,66,70,1,1,'#c9d6cd',.05);x.fillStyle='#cfd9d1';x.fillRect(X,268,76,22);vidrio(x,X+5,294,66,56,1,1,'#c9d6cd',.05);x.fillStyle='#a08c7c';x.fillRect(X+3,354,70,30)}x.fillStyle='#cdd8cf';for(let i=0;i<=9;i++)x.fillRect(150+i*79.4,118,9,266);
  x.textAlign='left';x.textBaseline='middle';x.fillStyle='rgba(70,72,76,.35)';x.font='bold 56px "Arial Black",Arial,sans-serif';x.fillText('PISCINA',184,46);x.fillStyle='#6d7076';x.fillText('PISCINA',181,43);x.font='bold 24px Arial,sans-serif';x.fillText('REAL CLUB NÁUTICO',182,88);x.fillStyle='#3a3432';x.fillRect(0,60,60,324);vidrio(x,72,150,60,200,1,3,'#c9d6cd',.05)});
 const tPLA=lienzo(1024,268,(x,W_,H_)=>{blanco(x,W_,H_);x.fillStyle=NAVY;x.fillRect(0,132,W_,9);x.fillRect(0,18,W_,7);for(let i=0;i<8;i++){const X=i*128+14;vidrio(x,X,34,100,88,3,2,'#e9ebe8',.12);vidrio(x,X,152,100,104,3,1,'#e9ebe8',.12)}});
 const tPAZ=lienzo(1024,268,(x,W_,H_)=>{x.fillStyle='#1f2c5e';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,30,'60,76,130',20,100,.3);chorre(x,W_,H_,24,.3);for(let i=0;i<6;i++){vidrio(x,i*166+24,60,126,66,3,1,'#c9c2b4',.1);x.fillStyle='#d8ddcf';x.fillRect(i*166+58,172,38,22);x.strokeStyle='#8f988a';x.lineWidth=1.5;for(let k=0;k<4;k++)x.strokeRect(i*166+58+k*9.5,172,9.5,11)}ruido(x,W_,H_,4000,.08,255,0)});
 const tCUB=lienzo(1024,1024,(x,W_,H_)=>{x.fillStyle='#e6e8e8';x.fillRect(0,0,W_,H_);for(let j=0;j<64;j++){x.fillStyle=j%2?'rgba(120,128,134,.16)':'rgba(255,255,255,.3)';x.fillRect(0,j*16,W_,14)}mancha(x,W_,H_,20,'140,142,138',30,130,.25);
  for(const[X,n]of[[360,1],[545,2],[680,2]])for(let j=0;j<16;j++)for(let i=0;i<n;i++){x.fillStyle='#1c2733';x.fillRect(X+i*56,90+j*54,52,50);x.strokeStyle='rgba(150,170,190,.5)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();x.moveTo(X+i*56+k*13,90+j*54);x.lineTo(X+i*56+k*13,140+j*54);x.stroke()}}});
 const tPAV=lienzo(1024,1024,(x,W_,H_)=>{x.fillStyle='#7d7972';x.fillRect(0,0,W_,H_);for(let j=0;j<16;j++)for(let i=0;i<8;i++){const v=(r2()-.5)*16;x.fillStyle=`rgb(${176+v|0},${172+v|0},${163+v|0})`;x.fillRect(i*128-(j%2)*64+1.5,j*64+1.5,125,61);if(j%2&&i===0)x.fillRect(W_-64+1.5,j*64+1.5,125,61)}mancha(x,W_,H_,44,'92,88,80',30,150,.14);ruido(x,W_,H_,30000,.14,255,20)});
 const tCAL=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#b3a894';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,40,'120,110,94',20,110,.22);ruido(x,W_,H_,22000,.16,255,30);x.fillStyle='rgba(90,84,74,.4)';x.fillRect(0,0,W_,3);x.fillRect(0,0,3,H_)});
 // ======================= materiales =======================
 const TX=(t,o={})=>M(0xffffff,Object.assign({map:t,roughness:.75},o)),CON=M(0xbdb8ac),BLN=M(0xf3f2ec,{roughness:.75}),SOF=M(0xe6e2d8,{roughness:.9}),AZU=M(0x22356c,{roughness:.5}),MSUR=TX(tSUR),MEST=TX(tEST),MOES=TX(tOES),MPOP=TX(tPOP),MBAJ=TX(tBAJ),MPUE=TX(tPUE),MSOL=TX(tSOL,{roughness:.95}),MLON=TX(tLON,{side:THREE.DoubleSide}),
  MROT=new THREE.MeshStandardMaterial({map:tROT,alphaTest:.45,roughness:.5}),MPSU=TX(tPSU),MPLA=TX(tPLA),MPAZ=TX(tPAZ),MCUB=TX(tCUB,{roughness:.5}),MPAV=M(0xffffff,PO({map:tPAV,roughness:.92},-3)),MCAL=M(0xffffff,PO({map:tCAL,roughness:.95},-3)),
  RAI=M(0x2c437f,{metalness:.4,roughness:.4}),INOX=M(0xc9ccd0,{metalness:.7,roughness:.35}),LUC=M(0xb9c4c8,{metalness:.3,roughness:.2}),CRE=M(0xeee3cc,{roughness:.9,side:THREE.DoubleSide}),MAD=M(0x8a6238),OSC=M(0x1c222c,{roughness:.4}),ROJ=M(0xb3202a,{roughness:.5}),HOJ=M(0x55793a,{side:THREE.DoubleSide}),TRO=M(0x6d553c),LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),ALU=M(0x9ea3a8,{metalness:.4,roughness:.5});
 const lin=(P,y)=>P.map(p=>[p[0],y,p[1]]),anillo=(P,d,y0,y1,mat)=>{const F=desp(P,d),I=desp(P,-.003);faja(F,y0,F,y1,mat,m(8),0,1);faja(I,y1,F,y1,mat,m(8),0,.1);faja(I,y0,F,y0,mat,m(8),0,.1)};
 // barandilla de tres tubos; pts en el mundo, abierta
 const rail=(P,y,h=.024,mat=RAI)=>{for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];for(const q of LT?[1]:[.4,.7,1])barra([a[0],y+h*q,a[1]],[b[0],y+h*q,b[1]],q===1?.0011:.0007,mat,4)}let r=0;for(let i=0;i<P.length;i++){const a=P[i];barra([a[0],y,a[1]],[a[0],y+h,a[1]],.001,mat,4);if(i+1<P.length){const b=P[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L_/.032);for(let k=1;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];barra([p[0],y,p[1]],[p[0],y+h,p[1]],.0008,mat,4)}}}};
 const cara=(mat,p,q,y0,y1,u0,u1,v0,v1,no)=>quad(mat,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[u0,v0,u1,v0,u1,v1,u0,v1],true,no);
 const NS=[-sr,cr],NN=[sr,-cr],NE=[cr,sr],NO=[-cr,-sr],falda=(P,y1,mat=AZU)=>paredes(P,(x,z)=>Math.min(gy(x,z),y1)-.012,y1,mat,m(6),.05,true);
 // ======================= sede social =======================
 const LB=WP([[-A,0],[A,0],[A,VL],[-A,VL]]),UB=WP([[-A,0],[A,0],[A,VU],[-A,VU]]);
 falda(LB,Y0);
 cara(MSUR,W(-A,0),W(A,0),Y0,Y2,0,1,0,1,NS);const fr=(Y1-Y0)/(752/KL);
 cara(MEST,W(A,0),W(A,VL),Y0,Y1,0,1,0,fr,NE);cara(MEST,W(A,0),W(A,VU),Y1,Y2,0,VU/VL,fr,1,NE);
 cara(MOES,W(-A,VL),W(-A,0),Y0,Y1,0,1,0,fr,NO);cara(MOES,W(-A,VU),W(-A,0),Y1,Y2,1-VU/VL,1,fr,1,NO);
 cara(BLN,W(-A,VL),W(A,VL),Y0,Y1,0,1,0,1,NN);cara(BLN,W(-A,VU),W(A,VU),Y1,Y2,0,1,0,1,NN);
 tapa(LB,Y1,MSOL,m(8),true);tapa(UB,Y2,MSOL,m(8),true);
 anillo(LB,.0035,Y1-.004,Y1+.003,AZU);anillo(UB,.0045,Y2-.004,Y2+.003,AZU);
 rail(WP([[-A,VU],[-A,0],[A,0],[A,VU]]),Y2+.003);
 for(const s of[-1,1])rail(WP([[s*A,VU],[s*A,VL],[s*.1,VL]]),Y1+.003);
 // pórtico de la entrada: cuatro columnas, dintel azul y escudo
 {const w=.058,P=WP([[-w,-.012],[w,-.012],[w,.002],[-w,.002]]);paredes(P,()=>Y0+.074,Y1-.004,BLN,m(8),.1,true);techo(P,Y0+.074,SOF);tapa(P,Y1-.004,BLN,m(8));anillo(P,.003,Y1-.006,Y1+.001,AZU);const g=.049;
  for(let i=0;i<4;i++){const p=W(-.052+i*.0347,-.008);add(cil(.0046,.0052,.076+Y0-g,14),BLN,p[0],(g+Y0+.074)/2,p[1],0,true);add(cub(.013,.005,.013),BLN,p[0],Y0+.0715,p[1],-RO);add(cub(.013,.008,.013),BLN,p[0],g+.005,p[1],-RO)}
  const tP=lienzo(512,340,(x,W_,H_)=>{x.fillStyle='#f0f0ea';x.fillRect(0,0,W_,H_);vidrio(x,14,40,146,288,2,2,'#f6f6f2',.05);vidrio(x,184,30,146,308,2,1,'#f6f6f2',.05);vidrio(x,354,40,146,288,2,2,'#f6f6f2',.05)});cara(TX(tP),W(-.053,-.001),W(.053,-.001),Y0-.004,Y0+.072,0,1,0,1,NS);
  const e=W(0,-.0165);add(new THREE.SphereGeometry(.0085,14,8).scale(1,1.15,.25),OSC,e[0],Y1-.016,e[1],-RO);add(new THREE.TorusGeometry(.0085,.0012,6,18).scale(1,1.15,1),INOX,e[0],Y1-.016,e[1],-RO);add(cub(.009,.004,.003),INOX,e[0],Y1-.003,e[1],-RO);const u=W(0,-.02);add(cub(.13,.006,.03),CON,u[0],g+.0015,u[1],-RO)}
 // entrada del costado oeste, con sus macetones rojos
 {const P=WP([[-A-.012,.215],[-A+.002,.215],[-A+.002,.330],[-A-.012,.330]]);paredes(P,()=>Y0+.074,Y1-.004,BLN,m(8),.1,true);techo(P,Y0+.074,SOF);tapa(P,Y1-.004,BLN,m(8));anillo(P,.003,Y1-.006,Y1+.001,AZU);for(let i=0;i<4;i++){const p=W(-A-.008,.220+i*.035),g=gy(...p);add(cil(.0046,.0052,Y0+.076-g,12),BLN,p[0],(g+Y0+.074)/2,p[1],0,true)}
  for(const v of[.205,.340]){const p=W(-A-.020,v),g=gy(...p);add(cil(.010,.0075,.024,14),ROJ,p[0],g+.012,p[1],0,true);add(cil(.0014,.002,.03,6),TRO,p[0],g+.036,p[1]);for(let k=0;k<18;k++){const a=k*2.4,h=.012+r2()*.014,g2=new THREE.PlaneGeometry(.0022,.03);g2.translate(0,.015,0);g2.rotateX(.5+r2()*.8);add(g2,HOJ,p[0],g+.05,p[1],a)}}}
 // popa: bajo retranqueado, pilares, terraza volada, planta alta con ventana corrida y rótulo
 {const BG=WP([[-.064,VL-.01],[.064,VL-.01],[.064,.60],[.045,.625],[-.045,.625],[-.064,.60]]);falda(BG,Y0);faja(ccw(BG),Y0,ccw(BG),Y1-.008,MBAJ,m(20),0,1,true);
  const T_=WP(casco(.099,VL-.02,.770)),C_=WP(casco(.076,VU-.01,.745,30));
  techo(T_,Y1-.010,SOF);faja(T_,Y1-.010,T_,Y1-.004,BLN,m(8),0,1,true);anillo(T_,.002,Y1-.005,Y1+.003,AZU);tapa(T_,Y1+.0005,MSOL,m(8),true);rail(T_.slice(1,-1),Y1+.003);
  for(const[a,v]of[[-.072,.60],[.072,.60],[-.066,.68],[.066,.68],[0,.735]]){const p=W(a,v),g=gy(...p),h=Y1-.010-g;add(cil(.0075,.0075,h,14),BLN,p[0],g+h/2,p[1],0,true);add(cil(.008,.008,.018,14),AZU,p[0],g+.009,p[1])}
  faja(C_,Y1,C_,Y2,MPOP,m(16),0,1,true);tapa(C_,Y2-.001,MSOL,m(8),true);anillo(C_,.004,Y2-.004,Y2+.003,AZU);rail(C_.slice(1,-1),Y2+.003);
  // rótulo curvo: se recorre de este a oeste (de izquierda a derecha visto desde el mar)
  {const n=30,w=.0775,a0=.18,a1=Math.PI-.18,V=t=>{const q=a0+(a1-a0)*t;return W(Math.cos(q)*w,.745-.076*1.02+Math.sin(q)*w*1.02)};for(let i=0;i<n;i++){const p=V(i/n),q=V((i+1)/n),no=outN(C_,q,p);quad(MROT,[p[0],Y1+.052,p[1]],[q[0],Y1+.052,q[1]],[q[0],Y1+.0815,q[1]],[p[0],Y1+.0815,p[1]],[i/n,0,(i+1)/n,0,(i+1)/n,1,i/n,1],false,no)}}
  // mesas y sillas de la terraza
  for(let i=0;i<11;i++){const q=.25+i*.264,p=W(Math.cos(q)*.087,.668+Math.sin(q)*.089);add(cil(.0055,.0055,.001,10),OSC,p[0],Y1+.013,p[1]);add(cil(.0007,.0007,.012,5),OSC,p[0],Y1+.007,p[1]);for(const k of[-1,1])add(cub(.005,.0085,.005),OSC,p[0]+k*Math.sin(q)*.009,Y1+.005,p[1]+k*Math.cos(q)*.009)}
  for(const s of[-1,1])for(const v of[.44,.485]){const p=W(s*.112,v);add(new THREE.ConeGeometry(.022,.009,4).rotateY(Math.PI/4),CRE,p[0],Y1+.043,p[1]);barra([p[0],Y1,p[1]],[p[0],Y1+.046,p[1]],.0008,INOX,5)}
  // bandera de España en su asta inclinada, en la punta
  {const p=W(0,.768),q=W(0,.795),y1=Y1+.066;barra([p[0],Y1,p[1]],[q[0],y1,q[1]],.001,INOX,6);const tB=lienzo(96,64,(x,W_,H_)=>{x.fillStyle='#c60b1e';x.fillRect(0,0,W_,H_);x.fillStyle='#ffc400';x.fillRect(0,H_/4,W_,H_/2)}),g=new THREE.PlaneGeometry(.03,.02,6,2),z=g.attributes.position;for(let i=0;i<z.count;i++){const t=(z.getX(i)+.015)/.03;z.setZ(i,Math.sin(t*5)*.003*t);z.setY(i,z.getY(i)-t*t*.006)}g.computeVertexNormals();g.translate(.015,0,0);add(g,M(0xffffff,{map:tB,side:THREE.DoubleSide}),q[0],y1-.011,q[1],.5)}
  // marquesina en U de la azotea: lámina rosada que sube hacia la punta, con el hueco alargado en el centro
  {const n=26,O=[],I=[],w=.075,vt=.742,v0=VU-.004,ex=[];for(let i=0;i<=8;i++)ex.push([-w,v0+(vt-w-v0)*i/8,-.0125,v0+(.672-v0)*i/8]);for(let i=1;i<=n;i++){const t=Math.PI*(1-i/n);ex.push([Math.cos(t)*w,vt-w+Math.sin(t)*w,Math.cos(t)*.0125,.672+Math.sin(t)*.0125])}for(let i=1;i<=8;i++)ex.push([w,vt-w-(vt-w-v0)*i/8,.0125,.672-(.672-v0)*i/8]);
   const alt=v=>Y2+.042+.012*Math.max(0,(v-v0)/(vt-v0))**1.5;let u=0;for(let i=0;i+1<ex.length;i++){const a=ex[i],b=ex[i+1],o1=W(a[0],a[1]),o2=W(b[0],b[1]),i1=W(a[2],a[3]),i2=W(b[2],b[3]),yo1=alt(a[1]),yo2=alt(b[1]),yi1=alt(a[3]),yi2=alt(b[3]),L_=Math.hypot(o2[0]-o1[0],o2[1]-o1[1])/m(9)+.001,V=(p,y)=>[p[0],y,p[1]];
     for(const d of[0,.005])quad(MLON,V(o1,yo1+d),V(o2,yo2+d),V(i2,yi2+d),V(i1,yi1+d),[u,0,u+L_,0,u+L_,1,u,1],false,null);quad(MLON,V(o1,yo1),V(o2,yo2),V(o2,yo2+.005),V(o1,yo1+.005),[u,0,u+L_,0,u+L_,.1,u,.1],false,null);quad(MLON,V(i1,yi1),V(i2,yi2),V(i2,yi2+.005),V(i1,yi1+.005),[u,0,u+L_,0,u+L_,.1,u,.1],false,null);u+=L_;
     if(i%4===2){const p=W((a[0]*.7+a[2]*.3),a[1]*.7+a[3]*.3);barra([p[0],Y2,p[1]],[p[0],alt(a[1])+.001,p[1]],.0013,BLN,6)}}}}
 // puente de mando: cuerpo con ojos de buey y frente curvo, alerones redondos, lucernario y mástil
 {const YB=Y2+.050,P=[];for(let i=0;i<=14;i++){const t=i/14;P.push([-.104+.208*t,.190-.022*Math.sin(Math.PI*t)])}P.push([.104,.300],[.088,.300],[.088,VU-.002],[-.088,VU-.002],[-.088,.300],[-.104,.300]);const B=WP(P);faja(ccw(B),Y2,ccw(B),YB,MPUE,m(26),0,1,true);tapa(B,YB,MSOL,m(8),true);anillo(B,.003,YB-.003,YB+.002,AZU);rail([...B,B[0]],YB+.002,.02);
  // antepecho ondulado de la terraza sur
  {const Q=[];for(let i=0;i<=20;i++){const t=i/20;Q.push([-.112+.224*t,.150-.010*Math.sin(Math.PI*t*2)*Math.sign(.5-t)-.008*Math.sin(Math.PI*t)])}for(let i=0;i<20;i++){const a=W(...Q[i]),b=W(...Q[i+1]);cara(BLN,a,b,Y2,Y2+.013,0,1,0,1,NS);cara(BLN,W(Q[i][0],Q[i][1]+.004),W(Q[i+1][0],Q[i+1][1]+.004),Y2,Y2+.013,0,1,0,1,NN);const c=W(Q[i+1][0],Q[i+1][1]+.004),d=W(Q[i][0],Q[i][1]+.004);quad(AZU,[a[0],Y2+.013,a[1]],[b[0],Y2+.013,b[1]],[c[0],Y2+.013,c[1]],[d[0],Y2+.013,d[1]],[0,0,1,0,1,1,0,1],false,null);quad(AZU,[d[0],Y2+.013,d[1]],[c[0],Y2+.013,c[1]],[b[0],Y2+.013,b[1]],[a[0],Y2+.013,a[1]],[0,0,1,0,1,1,0,1],false,null)}}
  for(const s of[-1,1]){const p=W(s*.106,.214);add(cil(.020,.017,.005,20),BLN,p[0],YB-.001,p[1]);add(cil(.021,.021,.002,20),AZU,p[0],YB+.002,p[1]);const R_=[];for(let i=0;i<=10;i++){const t=(s>0?-1.5:1.64)+i/10*3.14;R_.push([p[0]+Math.cos(t+RO)*.02,p[1]+Math.sin(t+RO)*.02])}rail(R_,YB+.002,.02)}
  // caseta central y lucernario con forma de barca
  const Q=WP([[-.055,.215],[.055,.215],[.055,.335],[-.055,.335]]);muroL(Q,YB,YB+.022);function muroL(P_,a,b){paredes(P_,()=>a,b,BLN,m(8),.1,true,a);tapa(P_,b,MSOL,m(8));anillo(P_,.002,b-.002,b+.001,AZU)}
  {const N_=20,K_=6,el=(i,k)=>{const t=i/N_*2-1,w=.026*Math.pow(Math.max(0,1-Math.abs(t)**(t>0?1.6:2.6)),.75),q=k/K_*Math.PI,p=W(Math.cos(q)*w,.275+t*.050);return[p[0],YB+.022+Math.sin(q)*w*.62,p[1]]};for(let i=0;i<N_;i++)for(let k=0;k<K_;k++){const a=el(i,k),b=el(i,k+1),c=el(i+1,k+1),d=el(i+1,k);raw(LUC,[...a,...b,...c,...a,...c,...d],Array(12).fill(0));raw(LUC,[...a,...c,...b,...a,...d,...c],Array(12).fill(0))}}
  {const p=W(0,.205),y=YB+.002;barra([p[0],y,p[1]],[p[0],y+.105,p[1]],.0013,BLN,6);for(const[h,w]of[[.06,.024],[.08,.015]]){const a=W(-w,.205),b=W(w,.205);barra([a[0],y+h,a[1]],[b[0],y+h,b[1]],.0008,BLN,5)}for(const s of[-1,1]){const a=W(s*.024,.205);barra([a[0],y+.06,a[1]],[p[0],y+.1,p[1]],.0004,INOX,3)}
   const CO=[0xd8402e,0xf2c230,0x1f4fa3,0xf6f6f2,0x2a7a4f,0xd8402e];for(let i=0;i<6;i++){const t=(i+.5)/6,q=W(.024+(.05)*t*0+.024*0-(.024*(1-t))*0,.205+.12*t);add(new THREE.PlaneGeometry(.007,.005),M(CO[i],{side:THREE.DoubleSide}),q[0],y+.1-.075*t,q[1],Math.PI/2-RO)}const e=W(0,.33);barra([p[0],y+.104,p[1]],[e[0],y+.024,e[1]],.0004,INOX,3)}}
 // terraza del bar en el costado este: toldos cremas, mesas y jardineras
 for(let i=0;i<5;i++){const p=W(A+.024,.155+i*.066),g=gy(...p),h=.074;const c=new THREE.ConeGeometry(.043,.014,4,1,true).rotateY(Math.PI/4);add(c,CRE,p[0],g+h+.007,p[1],-RO);add(cub(.060,.006,.060).scale(1,1,1),CRE,p[0],g+h-.003,p[1],-RO);barra([p[0],g,p[1]],[p[0],g+h,p[1]],.0013,INOX,6);
  for(const d of[-.018,.018]){const q=W(A+.020,.155+i*.066+d);add(cil(.0068,.0068,.0014,10),MAD,q[0],g+.030,q[1]);barra([q[0],g,q[1]],[q[0],g+.03,q[1]],.001,OSC,5);for(const k of[-1,1]){const r_=W(A+.020+k*.011,.155+i*.066+d);add(cub(.0065,.016,.0065),OSC,r_[0],g+.008,r_[1],-RO)}}}
 for(const v of[.112,.49]){const p=W(A+.02,v),g=gy(...p);add(cub(.03,.018,.012),BLN,p[0],g+.009,p[1],-RO,true);for(let k=0;k<20;k++){const g2=new THREE.PlaneGeometry(.0022,.03);g2.translate(0,.015,0);g2.rotateX(.3+r2()*.8);add(g2,HOJ,p[0]+(r2()-.5)*.018,g+.016,p[1],r2()*6)}}
 // ======================= piscina del club =======================
 {const PB=PP([[-HP,.012],[HP,.012],[HP,VP],[-HP,VP]]);falda(PB,Y0,BLN);
  // frente: muro grueso algo más alto, con el ventanal
  const F=PP([[-HP-.004,0],[HP+.006,0],[HP+.006,.016],[-HP-.004,.016]]);falda(F,Y0,BLN);cara(MPSU,PW(-HP-.004,0),PW(HP+.006,0),Y0,YF,0,1,0,1,NS);cara(BLN,PW(HP+.006,0),PW(HP+.006,.016),Y0,YF,0,1,0,1,NE);cara(BLN,PW(-HP-.004,0),PW(-HP-.004,.016),Y0,YF,0,1,0,1,NO);cara(BLN,PW(-HP,.016),PW(HP,.016),YP-.01,YF,0,1,0,1,NN);tapa(F,YF,BLN,m(8),true);
  cara(MPLA,PW(HP,.012),PW(HP,VP),Y0,YP,0,1,0,1,NE);cara(MPLA,PW(-HP,VP),PW(-HP,.012),Y0,YP,0,1,0,1,NO);cara(MPAZ,PW(HP,VP),PW(-HP,VP),Y0,YP,0,1,0,1,NN);falda(PP([[-HP+.002,VP-.02],[HP-.002,VP-.02],[HP-.002,VP+.001],[-HP+.002,VP+.001]]),Y0);
  // contrafuertes inclinados de los lados largos
  for(const s of[-1,1])for(let i=0;i<=8;i++){const v=.02+i*(VP-.03)/8,a=PW(s*HP,v),b=PW(s*(HP+.017),v),c=PW(s*(HP+.004),v);const Q=[[-.004],[.004]];const p1=PW(s*(HP+.017),v-.004),p2=PW(s*(HP+.017),v+.004),t1=PW(s*(HP+.004),v-.004),t2=PW(s*(HP+.004),v+.004),i1=PW(s*HP,v-.004),i2=PW(s*HP,v+.004),yb=Math.min(gy(...p1),gy(...p2))-.006,V=(p,y)=>[p[0],y,p[1]],no=s>0?NE:NO;quad(BLN,V(p1,yb),V(p2,yb),V(t2,YP),V(t1,YP),[0,0,1,0,1,1,0,1],true,no);quad(BLN,V(i1,yb),V(p1,yb),V(t1,YP),V(i1,YP),[0,0,1,0,1,1,0,1],true,NS);quad(BLN,V(i2,yb),V(p2,yb),V(t2,YP),V(i2,YP),[0,0,1,0,1,1,0,1],true,NN)}
  // cubierta a dos aguas muy tendida
  {const V=(a,v,y)=>{const p=PW(a,v);return[p[0],y,p[1]]};for(const s of[-1,1]){const w=s*(HP+.006);const q=[V(0,.014,YP+.020),V(w,.014,YP+.001),V(w,VP+.004,YP+.001),V(0,VP+.004,YP+.020)],uv=[.5,0,.5+s*.5,0,.5+s*.5,1,.5,1];s>0?raw(MCUB,[...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]],[uv[0],1-uv[1],uv[2],1-uv[3],uv[4],1-uv[5],uv[0],1-uv[1],uv[4],1-uv[5],uv[6],1-uv[7]],true):raw(MCUB,[...q[0],...q[2],...q[1],...q[0],...q[3],...q[2]],[uv[0],1-uv[1],uv[4],1-uv[5],uv[2],1-uv[3],uv[0],1-uv[1],uv[6],1-uv[7],uv[4],1-uv[5]],true);const a=V(w,.012,0),b=V(w,VP+.004,0);barra([a[0],YP+.001,a[2]],[b[0],YP+.001,b[2]],.0025,AZU,5)}
   {const a=V(-HP,VP+.003,YP),b=V(HP,VP+.003,YP),c=V(0,VP+.003,YP+.020);raw(BLN,[...a,...c,...b,...a,...b,...c],Array(12).fill(0))}}
  // cuerpo azul del norte
  {const N_=PP([[-.150,VP-.004],[.150,VP-.004],[.150,VP+.085],[-.150,VP+.085]]),y=Y0+.100;falda(N_,Y0);cara(MPAZ,PW(.150,VP+.085),PW(-.150,VP+.085),Y0,y,0,1,0,.94,NN);cara(MPAZ,PW(.150,VP),PW(.150,VP+.085),Y0,y,0,.33,0,.94,NE);cara(MPAZ,PW(-.150,VP+.085),PW(-.150,VP),Y0,y,0,.33,0,.94,NO);tapa(N_,y,MSOL,m(8),true);anillo(N_,.007,y-.004,y+.003,AZU);rail(PP([[.150,VP],[.150,VP+.085],[-.150,VP+.085],[-.150,VP]]),y+.003,.02)}}
 // ======================= suelo =======================
 {const PL=[[87.455,13.15],[87.47,12.325],[88.235,12.325],[88.345,12.325],[88.36,12.42],[88.445,12.50],[88.435,13.10],[88.40,13.16],[88.40,13.80],[87.86,13.84],[87.52,13.86],[87.515,13.20]],alt=llano(PL,.10,(x,z)=>Math.max(Math.min((x-88.33)/.07,(z-13.22)/.12),(x-88.40)/.03*(z<=13.12?1:0),(z-13.70)/.09,(87.52-x)/.05,0));CNV.alt=alt;
  // muelle: de la popa al varadero; la altura baja suave hacia el norte y hacia la dársena
  const QM=[[88.12,12.325],[88.12,12.240],[88.236,12.225],[88.24,11.66],[88.335,11.385],[88.42,11.325],[88.775,11.125],[88.755,11.50],[88.73,11.72],[88.672,12.26],[88.642,12.43],[88.445,12.50],[88.36,12.42],[88.345,12.325]],
   hz=z=>{const T_=[[11.1,.012],[11.45,.015],[11.7,.026],[12.0,.043],[12.6,.047]];for(let i=1;i<T_.length;i++)if(z<=T_[i][0]){const a=T_[i-1],b=T_[i];return a[1]+(b[1]-a[1])*Math.max(0,(z-a[0])/(b[0]-a[0]))}return .047},
   altM=(x,z)=>{const h=hz(z)+.004,t=Math.min(1,Math.max(0,(x-88.54)/.1))*Math.min(1,Math.max(0,(z-11.8)/.2))*(1-Math.min(1,Math.max(0,(z-12.32)/.08))*.8);return h+(.018-h)*t};CNV.altM=altM;
  const enM=(x,z)=>dentroP(QM,x,z),enP=(x,z)=>dentroP(PL,x,z);
  reborde(QM,altM,(x,z)=>enP(x,z)?alt(x,z):gy(x,z));
  reborde(PL,alt,(x,z)=>enM(x,z)?altM(x,z):gy(x,z));
  // cinta de granito que remata el borde del suelo nuevo
  for(const[PO_,al]of[[PL,alt],[QM,altM]]){const Q=desp(PO_,.012),I=desp(PO_,-.012);for(let i=0;i<Q.length;i++){const j=(i+1)%Q.length,L_=Math.hypot(Q[j][0]-Q[i][0],Q[j][1]-Q[i][1]),n=Math.ceil(L_/.02),l=(P,t)=>[P[i][0]+(P[j][0]-P[i][0])*t,P[i][1]+(P[j][1]-P[i][1])*t],y=(a,b)=>{const u=enM(...a)?altM(...a):enP(...a)?alt(...a):gy(...a),v=al(...b);return Math.abs(u-v)<.022?Math.max(u,v)+.003:null};for(let k=0;k<n;k++){const a=l(Q,k/n),b=l(Q,(k+1)/n),c=l(I,(k+1)/n),d=l(I,k/n),y1=y(a,d),y2=y(b,c);if(y1==null||y2==null)continue;const A_=[a[0],y1,a[1]],B_=[b[0],y2,b[1]],C_=[c[0],y2,c[1]],D_=[d[0],y1,d[1]];quad(CON,A_,B_,C_,D_,[0,0,1,0,1,1,0,1],false,null);quad(CON,D_,C_,B_,A_,[0,0,1,0,1,1,0,1],false,null)}}}
  CNV.fr=[-.13,-.06,0,.06,.13].map(a=>+alt(...W(a,-.03)).toFixed(3)).concat([-.1,0,.1].map(a=>+alt(...W(a,.7)).toFixed(3)),[-.2,0,.2].map(a=>+alt(...PW(a,-.03)).toFixed(3)));recorta(PL);recorta(QM);const e=m(10),cal=(x,z)=>z<13.09;manta(PL,alt,.02,(x,z)=>cal(x,z)?[MCAL,v=>[v[0]/m(9),v[2]/m(9)]]:[MPAV,v=>[v[0]/e,v[2]/e]]);zonas.push(PL.map(q=>q.slice()),QM.map(q=>q.slice()),[[88.20,12.10],[88.30,12.10],[88.30,12.33],[88.20,12.33]]);
  // ---- aparcamiento y varadero
  {const tMUE=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#b9b2a4';x.fillRect(0,0,W_,H_);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=(r2()-.5)*12;x.fillStyle=`rgb(${190+v|0},${182+v|0},${167+v|0})`;x.fillRect(i*128+1.5,j*128+1.5,125,125)}mancha(x,W_,H_,34,'84,80,72',14,80,.2);mancha(x,W_,H_,12,'40,38,36',6,24,.4);ruido(x,W_,H_,20000,.16,255,20)}),tVAR=lienzo(512,512,(x,W_,H_)=>{x.fillStyle='#9c9a94';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,50,'70,72,74',16,90,.3);mancha(x,W_,H_,14,'60,90,150',8,30,.3);mancha(x,W_,H_,10,'150,60,50',8,26,.28);ruido(x,W_,H_,24000,.18,255,10)}),
    MMU=M(0xffffff,PO({map:tMUE,roughness:.95},-3)),MVA=M(0xffffff,PO({map:tVAR,roughness:.95},-3)),PIN=M(0xe9e6db,PO({roughness:.9},-6)),AMA=M(0xd9a92e,PO({roughness:.9},-6)),NEG=M(0x22252a,{roughness:.7}),EST=M(0x3a57a0,{roughness:.45,metalness:.2}),e4=m(16);
   manta(QM,altM,.02,(x,z)=>[z<11.67?MVA:MMU,v=>[v[0]/e4,v[2]/e4]]);
   // canto del muelle hacia la dársena, con sus bolardos y defensas
   {const B=[[88.775,11.125],[88.755,11.50],[88.73,11.72],[88.672,12.26]];for(let i=0;i+1<B.length;i++){const a=B[i],b=B[i+1],L_=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L_/.04),q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let k=0;k<n;k++){const p=q(k/n),o=q((k+1)/n);quad(CON,[p[0],-.07,p[1]],[o[0],-.07,o[1]],[o[0],altM(...o)+.001,o[1]],[p[0],altM(...p)+.001,p[1]],[k*.2,0,k*.2+.2,0,k*.2+.2,1,k*.2,1],true,[1,.1])}
     for(let k=0;k<n;k+=3){const p=q((k+.5)/n),y=altM(p[0]-.012,p[1]);add(cil(.0032,.004,.010,10),NEG,p[0]-.012,y+.005,p[1]);add(cil(.0046,.0046,.003,10),NEG,p[0]-.012,y+.0105,p[1])}}}
   const raya=(x0,z0,x1,z1,w,mat)=>{const L_=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L_/.02),nx=-(z1-z0)/L_*w/2,nz=(x1-x0)/L_*w/2,V=(x,z)=>[x,altM(x,z)+.0012,z];for(let k=0;k<n;k++){const a=[x0+(x1-x0)*k/n,z0+(z1-z0)*k/n],b=[x0+(x1-x0)*(k+1)/n,z0+(z1-z0)*(k+1)/n];quad(mat,V(a[0]+nx,a[1]+nz),V(b[0]+nx,b[1]+nz),V(b[0]-nx,b[1]-nz),V(a[0]-nx,a[1]-nz),[0,0,1,0,1,1,0,1],false,null);quad(mat,V(a[0]-nx,a[1]-nz),V(b[0]-nx,b[1]-nz),V(b[0]+nx,b[1]+nz),V(a[0]+nx,a[1]+nz),[0,0,1,0,1,1,0,1],false,null)}};
   // plazas: una fila pegada a la valla y otra en el centro
   const COL=[0xf2f2ef,0x2b2f36,0x9aa2ab,0xb52d2a,0x2e5da3,0xd8d4c8,0x5b6570,0x1f3a34,0xc9ccd0],coche=(x,z,a)=>{const y=altM(x,z),c=COL[(r2()*COL.length)|0];let ok=false;try{ok=typeof apcPon==='function'&&apcPon(x,y,z,a,c)}catch(q){}const bz=!ok;add(cub(bz?.062:.048,.014,bz?.03:.020),bz?M(c,{roughness:.4}):NEG,x,y+.012,z,a,true);if(bz){add(cub(.034,.011,.026),OSC,x-.003,y+.024,z,a);for(const u of[-.02,.02])for(const w of[-.013,.013]){const p=[x+Math.cos(a)*u+Math.sin(a)*w,z-Math.sin(a)*u+Math.cos(a)*w];add(cil(.0055,.0055,.005,10).rotateX(Math.PI/2),NEG,p[0],y+.0055,p[1],a)}}CNV.coches=(CNV.coches||0)+1};
   const pz=.044,xa=88.288,xb=88.432;for(let k=0;k<=13;k++){const z=11.70+k*pz;raya(xa-.037,z,xa+.036,z,.0018,PIN);raya(xb-.037,z,xb+.037,z,.0018,PIN)}
   for(let k=0;k<13;k++){const z=11.70+(k+.5)*pz;if(![2,5,9].includes(k))coche(xa,z,k%3?0:Math.PI);if(![0,4,10].includes(k))coche(xb,z,k%2?Math.PI:0)}
   coche(88.395,12.375,1.5);coche(88.30,12.36,1.62);
   for(const[z,s]of[[11.86,1],[12.12,1]]){raya(88.360,z,88.360,z+.05,.0022,PIN);raya(88.360,z,88.353,z+.014,.0022,PIN);raya(88.360,z,88.367,z+.014,.0022,PIN)}
   raya(88.27,11.672,88.72,11.672,.004,AMA);
   // valla de malla con postes azules junto al césped, con el paso abierto al lado de la popa
   {const tVAL=lienzo(128,128,(x,W_,H_)=>{x.clearRect(0,0,W_,H_);x.strokeStyle='#5b6472';x.lineWidth=3;for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16+128,128);x.stroke();x.beginPath();x.moveTo(i*16+128,0);x.lineTo(i*16,128);x.stroke()}}),MVL=new THREE.MeshStandardMaterial({map:tVAL,alphaTest:.35,side:THREE.DoubleSide,roughness:.6,metalness:.4}),A0=[88.242,11.66],A1=[88.237,12.22],n=12,h=.045;for(let k=0;k<=n;k++){const p=[A0[0]+(A1[0]-A0[0])*k/n,A0[1]+(A1[1]-A0[1])*k/n],y=altM(...p);add(cil(.0014,.0014,h+.004,6),AZU,p[0],y+h/2,p[1],0,true);if(k<n){const q=[A0[0]+(A1[0]-A0[0])*(k+1)/n,A0[1]+(A1[1]-A0[1])*(k+1)/n],z=altM(...q);quad(MVL,[p[0],y,p[1]],[q[0],z,q[1]],[q[0],z+h,q[1]],[p[0],y+h,p[1]],[0,0,3,0,3,3,0,3],true,null);barra([p[0],y+h,p[1]],[q[0],z+h,q[1]],.0007,AZU,4)}}}
   // veleros ligeros en seco: casco sobre carrito, palo tumbado o arriba y lona de color
   const LON=[0x2f7d5c,0x2d5fa6,0xe9e7df,0x2f7d5c,0x4f93b5,0xb8452f].map(c=>M(c,{roughness:.85})),CAS=M(0xf6f6f2,{roughness:.4}),GEL=[M(0x274a86,{roughness:.5}),M(0xa3292c,{roughness:.5}),M(0x262a30,{roughness:.5})];
   const cascoB=(L_,B,H_,D,f)=>{const g=BARC.casco({L:L_,B,H:H_,D,fondo:f,popa:.7,arrufo:H_*.35,NS:LT?8:12,NU:4});if(g.attributes.color)g.deleteAttribute('color');return g};
   const cub1=(L_,B,H_)=>{const g=new THREE.SphereGeometry(1,12,5,0,Math.PI*2,0,Math.PI/2);g.scale(L_*.47,H_,B*.46);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i)/(L_*.47);p.setZ(i,p.getZ(i)*(t>0?1-t*t*.35:1));p.setY(i,p.getY(i)*(.75+.25*(1-Math.abs(t))))}g.computeVertexNormals();return g};
   let nb=0;for(let k=0;k<13;k++){const z=11.725+k*.041,x=88.625-(z-11.72)*.045,y=altM(x,z),L_=.072+r2()*.012,a=Math.PI+(r2()-.5)*.08,h=.016;add(cascoB(L_,.026,.007,.007,'redondo'),CAS,x,y+h,z,a);add(cub1(L_,.027,.007+r2()*.004),LON[k%LON.length],x,y+h+.0065,z,a);
    for(const s_ of[-1,1])add(cil(.0042,.0042,.0025,8).rotateX(Math.PI/2),NEG,x+.012,y+.0042,z+s_*.011);add(cub(L_*.9,.0015,.0022),INOX,x,y+.0085,z,a);add(cub(L_*.7,.012,.014),NEG,x,y+.010,z,a,true);if(k%3!==1)barra([x-.012,y+h+.006,z],[x-.012,y+h+.105,z],.0008,INOX,5);else barra([x-.045,y+h+.016,z],[x+.05,y+h+.016,z],.0009,INOX,5);nb++}
   // varadero: grúa pórtico (travelift) con un velero en las cinchas
   {const gx=88.575,gz=11.425,y=altM(gx,gz),w=.052,l=.055,H_=.135,a=-.06,R=(u,v)=>[gx+u*Math.cos(a)+v*Math.sin(a),gz-u*Math.sin(a)+v*Math.cos(a)];for(const u of[-w,w]){for(const v of[-l,l]){const p=R(u,v);add(cub(.009,H_-.012,.009),EST,p[0],y+.012+(H_-.012)/2,p[1],a,true);for(const d of[-.006,.006]){const q=R(u+d,v);add(cil(.0095,.0095,.006,14).rotateZ(Math.PI/2),NEG,q[0],y+.0095,q[1],a)}}const p=R(u,0);add(cub(.010,.012,l*2+.014),EST,p[0],y+H_,p[1],a);add(cub(.007,.008,l*2),EST,p[0],y+.026,p[1],a)}{const p=R(0,-l);add(cub(w*2,.012,.010),EST,p[0],y+H_,p[1],a);const q=R(w+.010,.012);add(cub(.012,.024,.02),CAS,q[0],y+.045,q[1],a);add(cub(.0125,.010,.016),OSC,q[0],y+.05,q[1],a)}
     const yb=y+.052;add(cascoB(.135,.040,.012,.014,'redondo'),CAS,...[gx,yb,gz],a+Math.PI/2);add(cub1(.13,.038,.006),LON[2],gx,yb+.0115,gz,a+Math.PI/2);add(cub(.004,.030,.03),GEL[0],gx,yb-.022,gz,a);{const p=R(0,.004);barra([p[0],yb+.012,p[1]],[p[0],yb+.012+.02,p[1]],.0011,INOX,5)}
     for(const v of[-.03,.032])for(const u of[-1,1]){const p=R(u*w*.92,v),q=R(u*.018,v),o=R(0,v);barra([p[0],y+H_-.004,p[1]],[q[0],yb+.002,q[1]],.0010,NEG,4);barra([q[0],yb+.002,q[1]],[o[0],yb-.014,o[1]],.0012,NEG,4)}}
   // barcos en cunas y alguna lancha a motor
   const cuna=(x,z,a,L_,c,palo)=>{const y=altM(x,z),yb=y+.032;add(cascoB(L_,L_*.31,.012,.015,palo?'redondo':'V'),CAS,x,yb,z,a);add(cub1(L_*.98,L_*.30,.004),CAS,x,yb+.011,z,a);const R=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];{const p=R(-L_*.04,0);add(cub(L_*.34,.012,L_*.17),CAS,p[0],yb+.019,p[1],a);add(cub(L_*.345,.005,L_*.172),OSC,p[0],yb+.020,p[1],a);if(palo){add(cub(L_*.16,.018,.004),c,p[0],yb-.018,p[1],a);barra([p[0],yb+.02,p[1]],[p[0],yb+.17,p[1]],.0011,INOX,5);const q=R(-L_*.34,0);barra([p[0],yb+.034,p[1]],[q[0],yb+.034,q[1]],.0024,LON[1],6)}else{const q=R(-L_*.53,0);add(cub(.010,.022,.010),NEG,q[0],yb+.004,q[1],a)}}
     for(const u of[-.25,.2])for(const v of[-1,1]){const p=R(u*L_,v*L_*.17),q=R(u*L_,v*L_*.12);barra([p[0],y,p[1]],[q[0],yb+.002,q[1]],.0014,GEL[0],5)}add(cub(L_*.6,.004,L_*.12),MAD,x,y+.004,z,a);add(cub(L_*.6,.03,L_*.14),NEG,x,y+.016,z,a,true);nb++};
   cuna(88.44,11.50,1.35,.115,GEL[1],true);cuna(88.365,11.55,1.45,.085,GEL[0],false);cuna(88.505,11.585,.1,.075,GEL[2],false);cuna(88.665,11.33,1.5,.12,GEL[2],true);cuna(88.69,11.60,.08,.08,GEL[0],false);
   // contenedor-taller, bidones y farolas del muelle
   {const x=88.40,z=11.405,y=altM(x,z);add(cub(.085,.036,.034),EST,x,y+.018,z,.48,true);for(let i=0;i<4;i++)add(cil(.0055,.0055,.014,10),GEL[i%3],88.46+i*.012,altM(88.46,11.39)+.007,11.385-i*.005)}
   for(const[x,z]of[[88.505,11.70],[88.50,12.02],[88.51,12.30],[88.70,11.42]]){const y=altM(x,z),H_=.17;add(cil(.002,.003,H_,8),ALU,x,y+H_/2,z,0,true);for(const s_ of[-1,1])add(cub(.026,.003,.007),LUZ,x+s_*.014,y+H_,z)}CNV.barcos=nb}
  // canal y franja clara a lo largo de la calle, postes, bancos, jardinera y farolas de la explanada
  for(let k=0;k<26;k++){const a=W(-A-.062,.03+k*.026),b=W(-A-.062,.056+k*.026);if(!dentroP(PL,b[0],b[1]))break;const y=Math.max(alt(...a),alt(...b))+.0012,c=[(a[0]+b[0])/2,(a[1]+b[1])/2];add(cub(.005,.0012,.0262),OSC,c[0],y,c[1],-RO)}
  for(let k=0;k<6;k++){const p=W(-A-.075,.05+k*.12),y=alt(...p);if(!dentroP(PL,...p))continue;add(cil(.0024,.0028,.085,8),BLN,p[0],y+.0425,p[1],0,true)}
  {const p=[87.98,13.70],y=alt(...p);add(cub(.34,.012,.036),CON,p[0],y+.006,p[1],0,true);for(let i=0;i<34;i++)add(new THREE.IcosahedronGeometry(.007+r2()*.007,0),HOJ,p[0]-.155+r2()*.31,y+.015,p[1]+(r2()-.5)*.02)}
  for(const[x,z]of[[87.72,13.36],[88.06,13.32],[88.31,13.40]]){const y=alt(x,z),H_=.24;add(cil(.0028,.0042,H_,8),ALU,x,y+H_/2,z,0,true);for(const a of[0,2.1,4.2]){const c=Math.cos(a),s=Math.sin(a);barra([x,y+H_-.012,z],[x+c*.04,y+H_+.004,z+s*.04],.0014,ALU,5);add(cub(.022,.0035,.008),LUZ,x+c*.046,y+H_+.004,z+s*.046,-a)}}
  for(const[x,z,a]of[[87.80,13.50,0],[88.10,13.52,0],[87.64,13.56,1.57]]){const y=alt(x,z);add(cub(.05,.014,.013),CON,x,y+.007,z,a,true);add(cub(.05,.0016,.014),MAD,x,y+.0148,z,a)}
  // celdas del mapa: los edificios son sólidos y lo demás (calle y explanada) se puede andar
  const ED=[LB,WP([[-.064,VL-.02],[.064,VL-.02],[.064,.615],[-.064,.615]]),PP([[-HP,0],[HP,0],[HP,VP],[-HP,VP]]),PP([[-.150,VP],[.150,VP],[.150,VP+.085],[-.150,VP+.085]])],q=.5/MAPA.res;let n=0;const LIB=[...PL],enMu=(x,z)=>enM(x,z)&&x<88.77;
  for(let x=88.2;x<88.80;x+=q)for(let z=11.1;z<12.52;z+=q){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),o=(j*MAPA.w+i)*4;if(Math.round(MI[o]/40)===3&&enMu(MAPA.ox+i/MAPA.res,MAPA.oy+j/MAPA.res)){MI[o]=40;MI[o+2]=0;n++}}
  for(let x=87.40;x<88.52;x+=q)for(let z=12.26;z<13.90;z+=q){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(ED.some(P=>dentroP(P,cx,cz))){if(t!==3){MI[o]=120;n++}}else if(t===3&&(dentroP(LIB,cx,cz)||cz<13.14||cx>87.50)){MI[o]=40;MI[o+2]=0;n++}}try{EDR.clear()}catch(e){}CNV.celdas=n}
 // árboles y farolas sueltas del mapa que caían encima
// (las del paseo llegan más tarde que la zona: se repasa unas cuantas veces)
 {const limpia=()=>{const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;scene.updateMatrixWorld();scene.traverse(o=>{if(!o.isInstancedMesh||!/arbol|farola|banco/.test(o.name)||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(zonas.some(P=>dentroP(P,w.x,w.z))){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});CNV.sueltos=(CNV.sueltos||0)+n};limpia();for(const t of[3,7,14,30,60,120])setTimeout(()=>{try{limpia()}catch(e){}},t*1000)}
 // ===================== juntar por material =====================
 const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_nautico_solidas':'piezas_nautico_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)CNV.pendBVH.push(mm)}};CNV.pendBVH=[];
 mkRaw(RAW,false);mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_nautico_solidas':'piezas_nautico';mm.castShadow=!LT&&true;mm.receiveShadow=true;G.add(mm);if(solido)CNV.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);junta(SOLID,true);root.add(G);G.updateMatrixWorld(true);for(const mm of CNV.pendBVH)try{colaBVH(mm)}catch(e){}for(const mm of CORTES)try{colaBVH(mm,true)}catch(e){}
 if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));sg.name='suelo_nautico';sg.visible=false;G.add(sg);sg.updateMatrixWorld(true);try{colaBVH(sg,true)}catch(e){}CNV.suelo=sg}
 CNV.G=G;CNV.ms=Math.round(performance.now()-t0)}

// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Real Club Náutico/.test(d[0])))DESTINOS.push(["⛵ Real Club Náutico",88.24,13.22])}catch(e){}},0);
// ---------- fin de clubnautico.js
