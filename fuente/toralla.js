// ---------- Torre de Toralla (toralla.js) ----------
// La torre de viviendas de la isla de Toralla (Xosé Bar Boo; unos 70 m), con el contorno de OpenStreetMap, la ortofoto del IGN y
// fotos de Wikimedia Commons como referencia; geometría y texturas propias. Sustituye al prisma triangular que traía el mapa.
// · Planta en Y: tres brazos escalonados con los testeros achaflanados, bandas blancas, galerías acristaladas, pilares finos de abajo
//   arriba, rendijas oscuras entre brazo y brazo, bajo porticado, cubiertas a dos alturas, depósito redondo y antena.
// · Se ve desde Samil, Canido, O Vao, Bouzas y el resto de la costa: no cuelga de la zona 'samil', sino de la escena, y tiene su propia
//   bruma, más suave que la niebla del juego (de lejos se pinta con opacidad según la distancia y el tiempo que haga; con néboa
//   desaparece). A su lado van la silueta de la isla, los chalés y el puente, que solo se ven de lejos, y el pinar.
// · De noche se encienden ventanas y la baliza roja de la antena.
// ?toralla=0 la quita; estado en window.__TOR.
const TOR={vista:0,root:null,off:/[?&]toralla=0/.test(location.search),C:[-2.655,75.235]};window.__TOR=TOR;
function torChk(){if(TOR.off||!MAPA||!MI)return;const t=performance.now();if(t-(TOR.t||0)<250)return;TOR.t=t;
 if(!TOR.vista){TOR.vista=1;try{torCrea(null)}catch(e){console.warn('toralla',e);TOR.err=String(e)+' '+String(e.stack).slice(0,600)}}
 try{torLejos()}catch(e){TOR.err=String(e)}
 if(t-(TOR.t2||0)<800)return;TOR.t2=t;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='samil'&&q.root.parent);if(!z||z.root===TOR.root||sueloRap(-2.2,75.24)==null)return;
 let k=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^(edificios|piezas)/.test(o.name))return;k++;if(o.geometry.boundsTree)nb++});if(!k||nb<k*.5&&(TOR.esp=(TOR.esp||0)+1)<60)return;
 const r=TOR.root=z.root;setTimeout(()=>{if(!r.parent){TOR.root=null;return}try{torCrea(r)}catch(e){console.warn('toralla',e);TOR.err=String(e)+' '+String(e.stack).slice(0,600)}},1700)}
// de cerca, materiales y niebla normales; de lejos, la versión con bruma propia
function torLejos(){const V=TOR.V;if(!V)return;const cp=TOR.ojo||(driving&&window.pcam?window.pcam:cam).position,d=Math.hypot(cp.x-TOR.C[0],cp.z-TOR.C[1]),W=(typeof TIEMPO!=='undefined'&&TIEMPO.W)||{},L=!!driving&&d>5.5&&!window.__BAJO;
 V.cerca.visible=!L;V.lejos.visible=L;TOR.d=d;const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;
 let a=1;if(L){a=1-.78*(1-Math.exp(-(d-5)/38));a*=1-Math.min(1,Math.max(0,(d-88)/24));a*=1-Math.min(1,((W.fog||0)*1.15+(W.rain||0)*.4)*Math.min(1,(d-5)/12));a=Math.max(0,a);
  for(const m of V.mats)m.opacity=a;V.isla.visible=d>9;V.mIsla.opacity=a*Math.min(1,Math.max(0,(d-9)/4));if(a<.02)V.lejos.visible=false}
 V.luz.opacity=nf*Math.min(1,a*1.25);V.luces.visible=nf>.04&&a>.02;V.bal.opacity=nf*a*(.35+.65*(Math.sin(performance.now()/1000*2.1)>0?1:0));V.baliza.visible=nf>.04&&a>.02;V.baliza.scale.setScalar(.06+Math.min(.5,d*.009))}
TOR.lejos=torLejos;
function torCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='toralla';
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
  (TOR.llano=TOR.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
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
  (TOR.corte=TOR.corte||[]).push(n)};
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

 // contorno (OpenStreetMap) en píxeles de la ortofoto; el centro de la Y en C
 const S=.0056,C=TOR.C,O=[[857.1,292.3],[872.2,313.7],[874.6,312.4],[883.8,325],[878,328.9],[882.3,336],[891.5,336.6],[891.9,329.5],[906,330.1],[906,333.8],[932,336],[937.3,347.3],[931.1,359.2],[907.7,360.7],[907.9,364.4],[891.9,365.7],[891.5,358.4],[882.8,359.4],[878.6,366.7],[884.3,370.2],[875,383.3],[872.4,381.9],[857.1,403.2],[844.3,402.1],[837.1,391.7],[848.2,368.4],[844.4,366.5],[851.3,351.3],[858.1,355],[862,347.4],[858,339.6],[852.4,343],[846.3,328.7],[848.7,327.2],[837.7,304],[844.5,293.3]],
  P=O.map(([u,v])=>[C[0]+(u-870.3)*S,C[1]+(v-347.4)*S]),J=L=>L.map(i=>P[i]),
  Y0=.105,PL=.072,PB=.10,NP=20,H1=Y0+PB+NP*PL,H2=H1+.052;
 const iso=(px,py)=>[px*.005936-7.804,py*.005936+73.178],jue=(px,py)=>[-2+(px-420)*.009805,77.5+(py-420)*.009805];
 if(root){
  // ======================= obra en la zona: fuera el prisma, celdas y suelo macizo =======================
  TOR.quita=quitaBloque([[-2.88,74.66],[-2.72,74.62],[-2.24,74.98],[-2.24,75.30],[-2.30,75.36],[-2.70,75.48],[-2.88,75.42]]);
  const INV=new THREE.MeshBasicMaterial({visible:false});tapa(P,H1,INV,1,true);tapa(P,Y0+.5,INV,1,true);
  {const q=.5/MAPA.res;let n=0;for(let x=-2.9;x<-2.2;x+=q)for(let z=74.6;z<75.6;z+=q){const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40),so=dentroP(P,cx,cz);if(so&&t!==3){MI[o]=120;MI[o+2]=0;n++}else if(!so&&t===3){MI[o]=40;MI[o+2]=0;n++}}try{EDR.clear()}catch(e){}TOR.celdas=n}
  // los pinos, a la altura real del terreno
  {const V=TOR.V,mm=new THREE.Matrix4();let n=0;V.pin.forEach((p,i)=>{const y=sueloRap(p[0],p[1]);if(y==null)return;V.pinos.getMatrixAt(i,mm);mm.elements[13]=y-.006;V.pinos.setMatrixAt(i,mm);n++});V.pinos.instanceMatrix.needsUpdate=true;TOR.pinY=n}
  const LUZ=null;
 // ===================== juntar por material =====================
 const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_toralla_solidas':'piezas_toralla_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)TOR.pendBVH.push(mm)}};TOR.pendBVH=[];
 mkRaw(RAW,false);mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_toralla_solidas':'piezas_toralla';mm.castShadow=!LT&&true;mm.receiveShadow=true;G.add(mm);if(solido)TOR.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);junta(SOLID,true);root.add(G);G.updateMatrixWorld(true);for(const mm of TOR.pendBVH)try{colaBVH(mm)}catch(e){}for(const mm of CORTES)try{colaBVH(mm,true)}catch(e){}
 if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));sg.name='suelo_toralla';sg.visible=false;G.add(sg);sg.updateMatrixWorld(true);try{colaBVH(sg,true)}catch(e){}TOR.suelo=sg}
 TOR.G=G;TOR.ms=Math.round(performance.now()-t0);return}

 // ======================= texturas =======================
 // galería corrida: 8 módulos por 7 plantas; antepecho blanco abajo, ventanas arriba con persianas y toldos a medio bajar
 const VEN=[],tFA=(den,osc)=>{const mm=[],t=lienzo(1024,1024,(x,W_,H_)=>{const mw=W_/8,ph=H_/7;x.fillStyle=osc?'#8f979c':'#e9e8e2';x.fillRect(0,0,W_,H_);for(let j=0;j<7;j++)for(let i=0;i<8;i++){const X=i*mw,Y=j*ph,wy=Y+ph*.10,wh=ph*(den?.60:.50),r=r2();x.fillStyle=osc?'#59636b':'#cfd0cc';x.fillRect(X+4,wy-4,mw-8,wh+8);
   const cie=['#51697a','#466072','#5f7888','#3b5060','#6f8898'][r2()*5|0],g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,cie);g.addColorStop(1,'#2d3c47');x.fillStyle=g;x.fillRect(X+8,wy,mw-16,wh);x.fillStyle='rgba(205,226,238,.30)';x.beginPath();x.moveTo(X+8,wy+wh*.8);x.lineTo(X+mw*.5,wy);x.lineTo(X+mw*.75,wy);x.lineTo(X+8,wy+wh);x.fill();
   if(r<.46){const h=wh*(r<.18?1:.25+r2()*.5);x.fillStyle=['#f3f1ea','#e2e0d8','#d8d2c2','#f6f6f3'][r2()*4|0];x.fillRect(X+8,wy,mw-16,h);x.fillStyle='rgba(90,90,88,.20)';for(let k=3;k<h;k+=6)x.fillRect(X+8,wy+k,mw-16,1.4)}
   x.fillStyle=osc?'#aab0b3':'#f7f7f4';const n=den?4:2;for(let k=0;k<=n;k++)x.fillRect(X+6+(mw-14)*k/n,wy-2,k%n?3:4,wh+4);x.fillRect(X+6,wy+wh*.36,mw-12,2.6);mm.push([i,j,r]);
   x.fillStyle='rgba(70,70,66,.16)';x.fillRect(X,Y+ph*(den?.72:.62),mw,2);if(!osc&&r2()<.16){x.fillStyle='#c9cbca';x.fillRect(X+mw*.35,Y+ph*.76,mw*.3,ph*.15);x.fillStyle='#8b9092';x.fillRect(X+mw*.38,Y+ph*.79,mw*.2,ph*.09)}}
   mancha(x,W_,H_,16,'120,112,96',40,130,.10);chorre(x,W_,H_,70,.10,0,.4);ruido(x,W_,H_,7000,.05,255,40)});
  const e=lienzo(1024,1024,(x,W_,H_)=>{const mw=W_/8,ph=H_/7;x.fillStyle='#000';x.fillRect(0,0,W_,H_);for(const[i,j,r]of mm){if(r2()>.40)continue;const c=['255,214,140','255,196,112','255,232,186','236,240,255'][r2()*4|0],a=.55+r2()*.45,wy=j*ph+ph*.10,wh=ph*(den?.60:.50);x.fillStyle=`rgba(${c},${a})`;x.fillRect(i*mw+8,wy,mw-16,wh)}});return[t,e]};
 const[tA,eA]=tFA(false,false),[tB,eB]=tFA(true,false),[tD,eD]=tFA(true,true);
 const tHO=lienzo(256,256,(x,W_,H_)=>{x.fillStyle='#efeee8';x.fillRect(0,0,W_,H_);mancha(x,W_,H_,14,'140,132,112',20,70,.14);chorre(x,W_,H_,24,.12);ruido(x,W_,H_,4000,.07,255,60)}),
  tRO=lienzo(256,256,(x,W_,H_)=>{x.fillStyle='#9aa1a4';x.fillRect(0,0,W_,H_);x.strokeStyle='rgba(70,76,80,.35)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,i*52+6);x.lineTo(W_,i*52+6);x.stroke()}mancha(x,W_,H_,16,'80,86,88',20,70,.22);ruido(x,W_,H_,5000,.09,255,30)});
 const FA=M(0xffffff,{map:tA,roughness:.7}),FB=M(0xffffff,{map:tB,roughness:.6}),FD=M(0xc3c9cd,{map:tD,roughness:.7}),HO=M(0xffffff,{map:tHO}),OS=M(0x7f888d),RO=M(0xffffff,{map:tRO}),VI=M(0x33434d,{roughness:.25,metalness:.15}),AN=M(0x6f777c);
 const LU=[new Map([[FA,eA],[FB,eB],[FD,eD]]),[]];
 // ======================= fachadas =======================
 // clase de cada lado: A testeros y brazos por fuera, B galerías de junto al núcleo, C quiebros ciegos, D rendijas
 const CL='ACBCDDDBCAAAACBDDDDBCAAAACBDDDDBCAAA'.split('');
 const lado=(a,b,y0,np,c,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,al=(s,f)=>[a[0]+dx*s+n[0]*f,a[1]+dz*s+n[1]*f],y1=y0+np*PL;
  const liso=(mat,s0,s1,ya,yb,f,uv)=>{const p=al(s0,f),q=al(s1,f);quad(mat,[p[0],ya,p[1]],[q[0],ya,q[1]],[q[0],yb,q[1]],[p[0],yb,p[1]],uv||[s0/.06,ya/.06,s1/.06,ya/.06,s1/.06,yb/.06,s0/.06,yb/.06],false,n)};
  // repisa horizontal de canto (arriba, frente y abajo)
  const rep=(mat,ya,yb,f)=>{liso(mat,-.0005,L+.0005,ya,yb,f);for(const[y,s]of[[yb,1],[ya,-1]]){const p=al(0,0),q=al(L,0),r=al(L,f),t=al(0,f),v=[0,0,L/.06,0,L/.06,.1,0,.1],A=[p[0],y,p[1]],B=[q[0],y,q[1]],D=[r[0],y,r[1]],E=[t[0],y,t[1]],up=(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]);if(up*s>0)quad(mat,A,B,D,E,v);else quad(mat,A,E,D,B,[v[0],v[1],v[6],v[7],v[4],v[5],v[2],v[3]])}};
  if(c==='C'){liso(HO,0,L,y0,y1,0);return}
  const mw=c==='A'?.043:.036,nm=Math.max(1,Math.round(L/mw)),mat=c==='A'?FA:c==='B'?FB:FD,u0=(r2()*8|0)/8,v0=(r2()*7|0)/7,uv=[u0,v0,u0+nm/8,v0,u0+nm/8,v0+np/7,u0,v0+np/7];liso(mat,0,L,y0,y1,0,uv);
  LU[1].push([mat,()=>{const p=al(0,.0009),q=al(L,.0009);return[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],uv,n]}]);
  const f=c==='A'?.0035:c==='B'?.0075:.0035,hb=c==='A'?.027:c==='B'?.020:.012;for(let k=0;k<np;k++)rep(c==='D'?OS:HO,y0+k*PL-.001,y0+k*PL+hb,f);
  if(c==='D')return;const ry=-Math.atan2(dz,dx),gr=c==='A'?.0045:.0032,sal=f+(c==='A'?.0035:.001);
  for(let k=0;k<=nm;k++){if(c==='B'&&k%2)continue;const s=Math.min(L-gr/2,Math.max(gr/2,L*k/nm)),p=al(s,sal/2),q=al(s,.004);add(cub(gr,np*PL,sal),HO,p[0],y0+np*PL/2,p[1],ry);if(k%2===0||c==='B')add(cub(.009,PB+.02,.009),HO,al(s,-.004)[0],Y0+PB/2-.01,al(s,-.004)[1],ry)}};
 {const Q=P;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];lado(a,b,Y0+PB,NP,CL[i],outN(Q,a,b))}}
 // bajo: vidrio retranqueado, forjado blanco encima y zócalo
 {const R=desp(P,-.013);paredes(R,()=>Y0-.02,Y0+PB,VI,m(1),.1,false);techo(P,Y0+PB-.001,HO);faja(desp(P,.002),Y0-.05,desp(P,.002),Y0+.007,HO,.06,0,.2);tapa(desp(P,.002),Y0+.007,HO,.06)}
 // cubiertas: brazos más bajos, cuerpo central más alto
 const BR=[[33,34,35,0,1],[9,10,11,12,13],[21,22,23,24,25]].map(J),IN=J([1,2,3,4,5,6,7,8,9,13,14,15,16,17,18,19,20,21,25,26,27,28,29,30,31,32,33]);
 const corn=(Q,y,al=.026,v=.006)=>{const A=desp(Q,v),B=desp(Q,-.006);faja(A,y,A,y+al,HO,.06,0,.4);techo(A,y,HO);faja(A,y+al,B,y+al+.0005,HO,.06,0,.1);const I=ccw(B);for(let i=0;i<I.length;i++){const a=I[i],b=I[(i+1)%I.length],n=outN(I,a,b);quad(HO,[a[0],y+al-.012,a[1]],[b[0],y+al-.012,b[1]],[b[0],y+al,b[1]],[a[0],y+al,a[1]],[0,0,1,0,1,.2,0,.2],false,[-n[0],-n[1]])}tapa(B,y+al-.012,RO,.3)};
 for(const Q of BR)corn(Q,H1);paredes(IN,()=>H1-.002,H2+.002,HO,m(5),.06,false);corn(IN,H2);
 // casetones, claraboyas y chimeneas (de la ortofoto), depósito redondo y antena
 {const T2=H2+.014,T1=H1+.014,at=(u,v)=>[C[0]+(u-870.3)*S,C[1]+(v-347.4)*S];for(const[u,v,a,b,h,y,r]of[[858,322,.030,.022,.030,T2,.95],[906,344,.040,.026,.018,T2,-.05],[866,372,.034,.024,.030,T2,-1.0],[849,308,.012,.012,.026,T1,.9],[920,346,.012,.012,.026,T1,0],[850,392,.012,.012,.026,T1,-.9],[893,341,.014,.014,.034,T2,0]]){const p=at(u,v);add(cub(a,h,b),HO,p[0],y+h/2,p[1],-r);add(cub(a+.005,.004,b+.005),RO,p[0],y+h+.002,p[1],-r)}
  const N=LT?20:36;add(cil(.050,.050,.052,N),HO,C[0],T2+.026,C[1]);add(cil(.062,.058,.016,N),HO,C[0],T2+.058,C[1]);add(cil(.058,.058,.004,N),RO,C[0],T2+.068,C[1]);{const t=new THREE.TorusGeometry(.040,.0016,5,N);t.rotateX(Math.PI/2);add(t,HO,C[0],T2+.071,C[1])}
  add(cub(.026,.022,.018),HO,C[0]+.012,T2+.08,C[1]-.008,.4);barra([C[0]-.008,T2+.07,C[1]+.004],[C[0]-.008,T2+.235,C[1]+.004],.0018,AN,5);for(const y of[.15,.18,.21])barra([C[0]-.022,T2+y,C[1]+.004],[C[0]+.006,T2+y,C[1]+.004],.0009,AN,4);TOR.punta=[C[0]-.008,T2+.24,C[1]+.004]}
 // marquesina de la entrada, al norte, entre los dos brazos
 {const a=P[4],b=P[5],e=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=[.66,-.75],q=[e[0]+d[0]*.055,e[1]+d[1]*.055],ry=Math.atan2(d[0],d[1]);add(cub(.075,.008,.11),HO,q[0],Y0+.082,q[1],ry);for(const s of[-1,1]){const p=[e[0]+d[0]*.10-d[1]*s*.031,e[1]+d[1]*.10+d[0]*s*.031];add(cub(.006,.085,.006),HO,p[0],Y0+.037,p[1],ry)}}
 // ======================= juntar: de cerca y de lejos =======================
 const V=TOR.V={mats:[],cerca:new THREE.Group(),lejos:new THREE.Group()},geos=new Map(),mete=(mat,g)=>{if(!geos.has(mat))geos.set(mat,[]);geos.get(mat).push(g)};
 for(const[mat,gs]of PARTS)for(const g of gs)mete(mat,g);for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));if(mat.map)g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();mete(mat,g)}
 const PRE=new THREE.MeshBasicMaterial({colorWrite:false,fog:false,transparent:true}),lej=mat=>{const n=mat.clone();n.fog=false;n.transparent=true;n.opacity=1;V.mats.push(n);return n};
 for(const[mat,gs]of geos){const g=mergeGeometries(gs);if(!g){TOR.mal=(TOR.mal||0)+1;continue}const a=new THREE.Mesh(g,mat);a.name='torre_toralla';a.castShadow=!LT;a.receiveShadow=true;V.cerca.add(a);const p=new THREE.Mesh(g,PRE);p.renderOrder=-9;const b=new THREE.Mesh(g,lej(mat));b.renderOrder=-8;V.lejos.add(p,b)}
 // ventanas encendidas y baliza
 V.luces=new THREE.Group();V.luz={set opacity(v){for(const m of this.L)m.opacity=v},L:[]};for(const[mat,e]of LU[0]){const p=[],u=[];for(const[k,f]of LU[1])if(k===mat){const[A,B,D,E,uv,n]=f(),q=new Map();const R0=RAW.get('x');RAW.delete('x');quad('x',A,B,D,E,uv,false,n);const R=RAW.get('x');p.push(...R.p);u.push(...R.u);RAW.delete('x')}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const mt=new THREE.MeshBasicMaterial({map:e,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});V.luz.L.push(mt);const mm=new THREE.Mesh(g,mt);mm.renderOrder=-6;V.luces.add(mm)}
 {const t=lienzo(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,235,225,1)');g.addColorStop(.18,'rgba(255,70,50,.9)');g.addColorStop(1,'rgba(255,20,10,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});V.bal=new THREE.SpriteMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});V.baliza=new THREE.Sprite(V.bal);V.baliza.position.set(...TOR.punta);V.baliza.renderOrder=-5}
 // ======================= pinar =======================
 const pinta=(g,c)=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');g.computeVertexNormals();const n=g.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(),y=g.attributes.normal;for(let i=0;i<n;i++){k.set(c).multiplyScalar(.78+.30*Math.max(-.6,y.getY(i)));a.set([k.r,k.g,k.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 {const Z1=[[265,312],[385,315],[402,375],[393,440],[365,485],[305,447],[247,440]].map(p=>jue(...p)),Z2=[[332,246],[398,232],[401,245],[378,284],[332,284]].map(p=>jue(...p)),pin=V.pin=[];
  const cas=jue(320,390),cla=iso(850,640);for(const[Z,sep,mx]of[[Z1,LT?.135:.115,LT?46:74],[Z2,.10,14]]){let x0=9,x1=-9,z0=99,z1=0;for(const[x,z]of Z){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const D=desp(Z,-.045);let n=0;for(let k=0;k<4000&&n<mx;k++){const x=x0+r2()*(x1-x0),z=z0+r2()*(z1-z0);if(!dentroP(D,x,z)||Math.hypot(x-cas[0],z-cas[1])<.15||Math.hypot(x-cla[0],z-cla[1])<.13||pin.some(p=>Math.hypot(p[0]-x,p[1]-z)<sep))continue;pin.push([x,z]);n++}}
  const gs=[],tr=(a,b,ra,rb)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),g=cil(rb,ra,L,5);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));g.translate(...a);gs.push(pinta(g,'#6b5644'))};
  tr([0,0,0],[.012,.6,.008],.026,.016);tr([.010,.5,.006],[-.13,.74,.05],.012,.007);tr([.012,.55,.008],[.14,.80,-.04],.012,.007);
  for(const[x,y,z,r,h,c]of[[.0,.88,.0,.21,.12,'#3f5c34'],[-.17,.78,.06,.15,.09,'#36522f'],[.17,.83,-.05,.16,.09,'#456338'],[.03,.76,-.17,.14,.08,'#324c2c'],[.02,.80,.17,.15,.09,'#3c5832']]){const g=new THREE.IcosahedronGeometry(1,LT?0:1);const q=g.attributes.position;for(let i=0;i<q.count;i++){const s=Math.sin(q.getX(i)*7.1+q.getY(i)*5.3+c.charCodeAt(2))*Math.cos(q.getZ(i)*6.7+x*20)*.13+1;q.setXYZ(i,q.getX(i)*s,q.getY(i)*s,q.getZ(i)*s)}g.scale(r,h,r);g.translate(x,y,z);gs.push(pinta(g,c))}
  const g=mergeGeometries(gs),MP=M(0xffffff,{vertexColors:true,roughness:.95}),A=V.pinos=new THREE.InstancedMesh(g,MP,pin.length),q=new THREE.Quaternion(),e=new THREE.Euler(),mm=new THREE.Matrix4(),kc=new THREE.Color();pin.forEach((p,i)=>{const h=.27+r2()*.13,w=h*(.72+r2()*.3);e.set((r2()-.5)*.1,r2()*6.28,(r2()-.5)*.1);q.setFromEuler(e);mm.compose(new THREE.Vector3(p[0],.12,p[1]),q,new THREE.Vector3(w,h,w));A.setMatrixAt(i,mm);A.setColorAt(i,kc.setHSL(.27,.1,.80+r2()*.2))});
  A.name='pinos_toralla';A.castShadow=!LT;A.receiveShadow=true;A.computeBoundingSphere();V.cerca.add(A);for(const[mt,ro]of[[PRE,-9],[lej(MP),-8]]){const B=new THREE.InstancedMesh(g,mt,pin.length);B.instanceMatrix=A.instanceMatrix;B.instanceColor=A.instanceColor;B.renderOrder=ro;B.computeBoundingSphere();V.lejos.add(B)}}
 // ======================= la isla, los chalés y el puente en silueta (solo de lejos) =======================
 {const gs=[],caja=(a,h,b,c,x,y,z,r=0)=>{const g=cub(a,h,b);if(r)g.rotateY(r);g.translate(x,y+h/2,z);gs.push(pinta(g,c))},Q=ccw([[812,262],[905,216],[985,234],[1084,322],[1008,440],[992,530],[1050,650],[990,790],[930,886],[850,856],[690,955],[640,1016],[560,1126],[430,1172],[290,1126],[154,1014],[104,880],[126,776],[288,694],[556,594],[694,476],[754,328]].map(p=>iso(...p)));
  const tira=(A,ya,B,yb,c)=>{const p=[];for(let i=0;i<A.length;i++){const j=(i+1)%A.length,a=A[i],b=A[j],d=B[j],e=B[i];p.push(a[0],ya,a[1],d[0],yb,d[1],b[0],ya,b[1],a[0],ya,a[1],e[0],yb,e[1],d[0],yb,d[1])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();if(g.attributes.normal.getX(0)*outN(A,A[0],A[1])[0]+g.attributes.normal.getZ(0)*outN(A,A[0],A[1])[1]<0){for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}gs.push(pinta(g,c))};
  const Q1=desp(Q,-.05);tira(Q,-.06,Q1,.05,'#8d8172');tira(Q1,.05,Q1,.115,'#b9ad97');{const g=new THREE.ShapeGeometry(new THREE.Shape(Q1.map(p=>new THREE.Vector2(p[0],p[1]))));g.rotateX(Math.PI/2);const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}g.translate(0,.115,0);gs.push(pinta(g,'#7f8f5e'))}
  for(const[u,v]of[[742,836],[602,915],[630,857],[541,1001],[504,1035],[463,1062],[387,1053],[333,1055],[290,1029],[248,1007],[236,962],[183,947],[153,922],[212,876],[417,994],[337,973],[277,912],[481,946],[385,859],[437,879],[327,843],[275,847],[308,885],[242,797],[175,815],[348,787],[535,887],[407,802],[448,817],[495,835],[552,840],[682,848]]){const p=iso(u,v),h=.13+r2()*.06,r=r2()*3;caja(.14,h,.12,'#efe9dc',p[0],.10,p[1],r);const g=new THREE.ConeGeometry(.115,.06,4);g.rotateY(Math.PI/4+r);g.translate(p[0],.10+h+.03,p[1]);gs.push(pinta(g,r2()<.6?'#b4573a':'#69727c'))}
  caja(.10,.12,.55,'#e6e4de',...[iso(735,505)].flatMap(p=>[p[0],.10,p[1]]),-.62);
  const a=iso(905,878),b=iso(1462,1472),L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);caja(L,.035,.13,'#c9c5ba',(a[0]+b[0])/2,.10,(a[1]+b[1])/2,ry);for(let k=1;k<13;k++)caja(.05,.18,.11,'#a39d90',a[0]+(b[0]-a[0])*k/13,-.07,a[1]+(b[1]-a[1])*k/13,ry);
  const g=mergeGeometries(gs);V.mIsla=M(0xffffff,{vertexColors:true,roughness:.95,fog:false,transparent:true});V.isla=new THREE.Group();const p=new THREE.Mesh(g,PRE),q=new THREE.Mesh(g,V.mIsla);p.renderOrder=-9;q.renderOrder=-8;V.isla.add(p,q);V.lejos.add(V.isla)}
 G.add(V.cerca,V.lejos,V.luces,V.baliza);scene.add(G);G.updateMatrixWorld(true);TOR.GV=G;TOR.tri=[...geos.values()].reduce((s,l)=>s+l.reduce((a,g)=>a+(g.index?g.index.count:g.attributes.position.count)/3,0),0)|0;TOR.ms0=Math.round(performance.now()-t0)}
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Toralla/.test(d[0])))DESTINOS.push(["🏝️ Torre de Toralla",-2.2,75.24])}catch(e){}},0);
// ---------- fin de toralla.js
