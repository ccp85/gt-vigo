// ---------- Barrio de Coia (coiabarrio.js) ----------
// Coia entera: de la Rúa Porriño a la Florida y de Quintela al Parque da Bouza, con la Rotonda y la Praza da Miñoca en medio.
// Con Street View (mayo de 2026), la ortofoto del IGN y OpenStreetMap (© colaboradores, ODbL) como referencia; geometría y texturas propias.
// · Suelo real en lugar de la explanada beige: céspedes, senderos, aparcamientos con sus rayas, carril bici de Castelao, pistas,
//   parques infantiles y los paseos de ladrillo rosado de A Miñoca (coiabarrio_suelo.png: una clase por píxel; el color se pone aquí).
// · Fachadas por familias, como son: torres azul marino con franjas crema (Castelao 69-79), verde oliva (junto al volcán), hormigón con
//   balcones gris azulado (Nigrán), terracota y ocre con bandas crema, verde salvia de Quintela, granito con miradores verdosos de Martín
//   Echegaray... Cada pared a la vista lleva sus franjas, bandas, balcones y galerías, alineados con las ventanas del juego.
// · Tejados planos con el color de la ortofoto. Árboles donde los hay de verdad y coches en los aparcamientos.
// · Igrexa do Cristo da Vitoria (planta en abanico, cubierta inclinada, celosía de hormigón y cruz roja), el Volcán de Coia, la escultura
//   de A Miñoca con su canal y sus surtidores, el pavillón municipal rojo, el campo de Coia y las letras «A XENTE DO MAR» de la rotonda.
// Datos con herramientas/coiabarrio_hornear.py. ?coiabarrio=0 lo quita; estado en window.__CBI.
const CBI={off:/[?&]coiabarrio=0/.test(location.search),hecha:0,D:null,carga:null,suelos:0};window.__CBI=CBI;
const CBC=/*DATOS*/null;
{const m=CBI.m=new Map();for(const[x,z,k]of CBC.col){const q=Math.floor(x*10)+','+Math.floor(z*10);(m.get(q)||m.set(q,[]).get(q)).push([x,z,k])}}
// color de la pieza cuyo centro cae en (x,z); null = no es de Coia
function cbiColor(x,z){if(CBI.off||x<52.85||x>73.5||z<45||z>60)return null;const i=Math.floor(x*10),j=Math.floor(z*10);let b=null,bd=.03;
 for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)for(const p of CBI.m.get((i+a)+','+(j+c))||[]){const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=p}}
 if(!b||b[2]<0)return null;const e=CBC.est[b[2]];CBI.n=(CBI.n||0)+1;return[0,e[0],e[1],e[2],e[3]]}
// árboles de los espacios libres (los llama coiaCrea en lugar de repartirlos al azar)
function cbiVerde(TR){for(const a of window.LITE?CBC.arb.filter((_,i)=>i%2===0):CBC.arb)TR.push(a.slice())}
const CBP=[[0,0,0],[86,113,60],[140,126,92],[190,184,173],[84,86,90],[200,182,146],[64,128,88],[166,72,58],[62,122,68],[58,102,146],[160,80,62],[178,128,113],[168,164,156],[232,232,228],[60,96,104],[84,118,80]];
const CBR=[1,10,14,6,5,12,3,7,9,4,4,9,7,3,6,5];
function cbiTextura(){return CBI.tex||(CBI.tex=new Promise((ok,mal)=>{const im=new Image();im.onerror=()=>mal(new Error('coiabarrio_suelo.png'));im.onload=()=>{
  const W=window.LITE?im.width>>1:im.width,H=window.LITE?im.height>>1:im.height,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,0,0,W,H);
  let y=0,s=36209;const paso=()=>{const t0=performance.now();while(y<H&&performance.now()-t0<9){const h=Math.min(40,H-y),d=g.getImageData(0,y,W,h),a=d.data;
    for(let i=0;i<a.length;i+=4){const r=a[i],v=a[i+1],b=a[i+2];let k=CBI.pal.get(r<<16|v<<8|b);if(k===undefined)k=12;if(!k){a[i+3]=0;continue}
     s=(s*16807)%2147483647;const n=(s%1000)/500-1,x=(i>>2)%W,yy=y+((i>>2)/W|0);let q=n*CBR[k];
     if(k===1)q+=Math.sin(x*.021+Math.sin(yy*.017)*3)*7+Math.sin(yy*.043+x*.031)*4;               // manchas del césped
     else if(k===3)q-=(x%5===0||yy%5===0)?9:0;                                                        // juntas de las losas
     else if(k===11)q-=((yy%3===0)||((x+(yy/3|0)*2)%5===0))?13:0;                                    // ladrillo
     else if(k===8)q+=((x*.976-yy*.22)/33&1)?5:-3;
     const p=CBP[k];a[i]=p[0]+q;a[i+1]=p[1]+q;a[i+2]=p[2]+q}
    g.putImageData(d,0,y);y+=h}
   if(y<H)return setTimeout(paso,12);const t=new THREE.CanvasTexture(c);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;CBI.img=1;ok(t)};paso()};im.src='coiabarrio_suelo.png'}))}
CBI.pal=new Map([[0,0,0],[106,150,70],[158,140,98],[196,190,178],[86,88,92],[205,186,146],[66,140,92],[176,74,58],[58,128,66],[58,104,150],[170,82,62],[186,132,116],[176,172,163],[238,238,234],[70,120,130],[90,140,84]].map((c,i)=>[c[0]<<16|c[1]<<8|c[2],i]));
function cbiChk(){if(CBI.off||!MAPA||!MI)return;const t=performance.now();if(t-(CBI.t||0)<900)return;CBI.t=t;
 // cerca del barrio, para no gastar memoria en quien no viene
 const px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z;if(Math.hypot(Math.max(53-px,0,px-73.5),Math.max(45-pz,0,pz-60))>12)return;
 for(const z of ZROOTS){const r=z.root;if(!r||!r.parent||!['oeste','centro','puerto'].includes(r.name)||r.userData.cbi)continue;let hay=0;r.traverse(o=>{if(o.isMesh&&/^tierra$/.test(o.name))hay=1});if(!hay)continue;r.userData.cbi=1;
  cbiTextura().then(tx=>{if(r.parent)cbiSuelo(r,tx)}).catch(e=>{console.warn('coiabarrio suelo',e);CBI.err=String(e)})}
 if(CBI.hecha)return;if([[64.6,51.6],[60,52.2],[68,51.2],[57.9,56.05],[53.7,53.3],[61,56.6]].some(p=>sueloRap(...p)==null))return;
 CBI.hecha=1;fetch('coiabarrio_datos.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(D=>{CBI.D=D;setTimeout(()=>{try{cbiCrea(D)}catch(e){console.warn('coiabarrio',e);CBI.err=String(e)+' '+String(e.stack).slice(0,500)}},900)}).catch(e=>{CBI.hecha=0;console.warn('coiabarrio datos',e)})}
// suelo: los mismos triángulos de tierra y verde de la zona, un pelo por encima y con la textura en coordenadas del mundo
function cbiSuelo(root,tx){const[X0,Z0,X1,Z1]=[53.1,45,73.5,60],p=[],u=[],a=new THREE.Vector3(),n=[];root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.trozo||!/^(tierra|verde|verde_paseo)$/.test(o.name))return;const g=o.geometry,q=g.attributes.position,ix=g.index,N=ix?ix.count:q.count,T=new Float32Array(9);
  for(let i=0;i+2<N;i+=3){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<3;k++){a.fromBufferAttribute(q,ix?ix.getX(i+k):i+k).applyMatrix4(o.matrixWorld);T[k*3]=a.x;T[k*3+1]=a.y;T[k*3+2]=a.z;x0=Math.min(x0,a.x);x1=Math.max(x1,a.x);z0=Math.min(z0,a.z);z1=Math.max(z1,a.z)}
   if(x1<X0||x0>X1||z1<Z0||z0>Z1)continue;for(let k=0;k<3;k++){a.set(T[k*3],T[k*3+1]+.0012,T[k*3+2]).applyMatrix4(inv);p.push(a.x,a.y,a.z);u.push((T[k*3]-X0)/(X1-X0),(T[k*3+2]-Z0)/(Z1-Z0))}}});
 if(!p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();
 {const m=g.attributes.normal;for(let i=0;i<m.count;i++)if(m.getY(i)<0)m.setXYZ(i,-m.getX(i),-m.getY(i),-m.getZ(i))}
 if(!CBI.mat){CBI.mat=new THREE.MeshStandardMaterial({map:tx,roughness:.95,alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});CBI.mat.name='coia_suelo'}
 const m=new THREE.Mesh(g,CBI.mat);m.name='suelo_coia';m.receiveShadow=true;root.add(m);CBI.suelos++}
function cbiCrea(D){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='coiabarrio';const K=.0139,V3=(x,y,z)=>new THREE.Vector3(x,y,z),gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));let s=1973;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 // ---------------- piezas de fachada: cajas repetidas por trozos de 2,5 u
 const CH=new Map(),UB=new THREE.BoxGeometry(1,1,1),mx=new THREE.Matrix4(),vt=V3(),vy=V3(0,1,0),vn=V3();
 const cv=(x,z)=>{const k=Math.floor(x/2.5)+','+Math.floor(z/2.5);let e=CH.get(k);if(!e)CH.set(k,e={P:[],C:[],V:[]});return e};
 // caja sobre la pared w: s a lo largo, y de abajo, ancho, alto, fondo (sale d hacia fuera)
 const caja=(w,sc,y,an,al,d,col,cris)=>{if(al<.002||an<.002)return;const e=cv(w.ax,w.az),x=w.ax+w.tx*sc+w.nx*d/2,z=w.az+w.tz*sc+w.nz*d/2;vt.set(w.tx*an,0,w.tz*an);vn.set(w.nx*d,0,w.nz*d);mx.makeBasis(vt,V3(0,al,0),vn);if(mx.determinant()<0){vt.negate();mx.makeBasis(vt,V3(0,al,0),vn)}mx.setPosition(x,y+al/2,z);if(cris)e.V.push(...mx.elements);else{e.P.push(...mx.elements);e.C.push(col)}};
 const CRE=0xe6dcc4,BLA=0xeeeeea,NAV=0x3c4655,OLI=0x5c6b40,GAZ=0x5d6b7a,GCL=0xb9babb,GOS=0x5a5c60,TEA=0x4d6e70,GRA=0xbfb2a4,BUR=0x6d2f36,OSC=0x4b443f,ROS=0xcfa88f,HOR=0xb7b3a9;
 const NM=D.nom;let nP=0;
 for(const q of D.mur){const[ax,az,bx,bz,nx,nz,y0,y1,u0,u1,p0,p1,kk,nplt]=q,L=Math.hypot(bx-ax,bz-az),w={ax,az,nx,nz,tx:(bx-ax)/L,tz:(bz-az)/L},E=NM[kk>>3],H=y1-y0;if(!(p1-p0>.8))continue;
  const Y=p=>y0+(p-p0)/(p1-p0)*H,hf=H/(p1-p0),S=k=>Math.abs(u1-u0)<1e-4?0:(k-u0)/(u1-u0)*L,ka=Math.ceil(Math.min(u0,u1)-.02),kb=Math.floor(Math.max(u0,u1)+.02),B=[];for(let k=ka;k<=kb;k++)B.push(S(k));B.sort((a,b)=>a-b);
  const nb=B.length-1,f0=Math.max(1,Math.ceil(p0-.05)),f1=Math.floor(p1+.02),bajo=p0<.6;w.y0=y0;
  const franja=(c,x,an,d=.006,y=y0,h=H)=>{if(x-an/2<-.002)x=an/2;if(x+an/2>L+.002)x=L-an/2;caja(w,x,y,an,h,d,c)};
  const bandas=(c,al,d,des=0)=>{for(let f=f0;f<=f1;f++){const y=Y(f+des);if(y+al<=y1+.002&&y>y0)caja(w,L/2,y,L,al,d,c)}};
  // columna de balcones cerrados con antepecho entre dos ejes de ventana
  const col=(i,an,c,d,ante=.40,ab=0)=>{if(LT||i<0||i+an>nb)return;const x=(B[i]+B[i+an])/2,W=(B[i+an]-B[i])*.94;for(let f=f0;f<f1;f++){const y=Y(f);if(y+hf>y1+.004)break;caja(w,x,y-.004,W,hf*ante,d,c);if(!ab||((i*7+f*5+kk)%3))caja(w,x,y-.004+hf*ante,W*.96,hf*(1-ante)-.002,d*.86,0,1);else caja(w,x,y+hf*.96,W,.004,d,c)}};
  const cada=(n,pr,an,c,d,ante,ab)=>{if(nb<3)return;if(nb<n+1){col((nb-an)>>1,an,c,d,ante,ab);return}for(let i=pr;i+an<=nb;i+=n)col(i,an,c,d,ante,ab)};
  const alto=nplt>=5;
  if(E==='V'){for(let i=0;i<B.length;i++)franja(CRE,B[i],.013);franja(CRE,0,.014);franja(CRE,L,.014);cada(6,2,2,CRE,.016,.42,1);if(bajo)caja(w,L/2,y0,L,hf*.95,.007,0xcfc9ba)}
  else if(E==='G'){for(let i=0;i<B.length;i+=2)franja(OLI,B[i],.026,.006);cada(5,1,1,OLI,.016,.45,1);bandas(OLI,.006,.004)}
  else if(E==='B'){bandas(BLA,.012,.004,-.08);cada(6,2,1,CRE,.015,.4)}
  else if(E==='O'){bandas(CRE,.009,.004,-.05);if(nplt>4)cada(6,2,1,CRE,.014,.4)}
  else if(E==='S'){cada(5,2,1,BLA,.013,.38,1);if(bajo)caja(w,L/2,y0,L,.014,.004,0x8b8b80)}
  else if(E==='T'){cada(4,1,1,TEA,.007,.34);bandas(GRA,.004,.003)}
  else if(E==='N'){franja(GCL,0,.02,.01);franja(GCL,L,.02,.01);for(let i=1;i<B.length-1;i+=2)franja(GCL,B[i],.008,.008);cada(5,1,2,GAZ,.02,.44,1)}
  else if(E==='K'){cada(4,1,2,GCL,.015,.36);bandas(GOS,.006,.004)}
  else if(E==='W'){cada(5,1,1,alto?GAZ:BLA,.015,.42,1);if(nb>5)franja(GCL,B[nb>>1],.03,.004);if(bajo)caja(w,L/2,y0,L,Math.min(H,hf*.9),.005,GOS)}
  else if(E==='C'){cada(5,1,2,CRE,.017,.44,1)}
  else if(E==='R'){bandas(HOR,.010,.005,-.06);cada(5,1,1,BLA,.014,.4)}
  else if(E==='M'){for(let f=f0;f<f1;f++)caja(w,L/2,Y(f),L,hf*.34,.007,OSC);cada(6,2,2,OSC,.013,.36)}
  else if(E==='P'){for(let f=f0;f<=f1;f++){const y=Y(f)-hf*.12;if(y+hf*.42<y1+.01)caja(w,L/2,y,L,hf*.42,.011,ROS)}}
  else if(E==='L'){cada(3,1,1,GCL,.012,.34);if(nb>8)franja(BUR,B[nb>>1],.012,.008)}
  if(nplt>3)caja(w,L/2,y1-.007,L+.012,.011,.010,E==='V'||E==='N'?GOS:E==='O'||E==='S'||E==='B'?0x9c4a38:0x8f8a80);
  nP++}
 const MPI=M(0xffffff,{roughness:.82}),tV=lienzo(128,96,(x,W,H)=>{x.fillStyle='#e8e8e4';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#7f98a8');g.addColorStop(.5,'#3f505e');g.addColorStop(1,'#6b8494');for(let i=0;i<4;i++){x.fillStyle=g;x.fillRect(4+i*31,5,27,H-10);x.fillStyle='rgba(240,236,224,.55)';if(i!==2)x.fillRect(4+i*31,5,27,[30,14,0,44][i]);x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(6+i*31,60);x.lineTo(20+i*31,20);x.lineTo(26+i*31,20);x.lineTo(12+i*31,60);x.fill()}},false),MCR=new THREE.MeshStandardMaterial({map:tV,roughness:.22,metalness:.25});
 const cc=new THREE.Color();let nC=0;
 for(const e of CH.values()){const pon=(A,mat,col,nom)=>{const n=A.length/16;if(!n)return;const im=new THREE.InstancedMesh(UB,mat,n);im.name=nom;im.instanceMatrix.array.set(A);if(col)for(let i=0;i<n;i++)im.setColorAt(i,cc.setHex(col[i]));im.castShadow=false;im.receiveShadow=!LT;im.computeBoundingSphere();G.add(im);TROZOS.push({m:im,x:(im.boundingSphere.center.x),y:(im.boundingSphere.center.z)});nC+=n};pon(e.P,MPI,e.C,'fachada_coia');pon(e.V,MCR,null,'cristal_coia')}
 CBI.paredes=nP;CBI.cajas=nC;
 // ---------------- mallas sueltas por material
 const PZ=new Map(),add=(g,mat,x=0,y=0,z=0,ry=0)=>{g=g.index?g.toNonIndexed():g;if(!mat.map&&g.attributes.uv)g.deleteAttribute('uv');if(ry)g.rotateY(ry);if(x||y||z)g.translate(x,y,z);if(!g.attributes.normal)g.computeVertexNormals();(PZ.get(mat)||PZ.set(mat,[]).get(mat)).push(g);return g};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n);
 const tri=(mat,L)=>{const g=new THREE.BufferGeometry(),p=[],u=[];for(const v of L){p.push(v[0],v[1],v[2]);u.push(v[3]||0,v[4]||0)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.computeVertexNormals();return add(g,mat)};
 const barra=(a,b,r,mat,n=6)=>{const A=V3(...a),B=V3(...b),d=B.clone().sub(A),g=cil(r,r,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vy,d.normalize()));const c=A.add(B).multiplyScalar(.5);add(g,mat,c.x,c.y,c.z)};
 const dentro=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const plano=(P,yf,mat,esc=.1)=>{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(sh),p=g.attributes.position,u=g.attributes.uv,ix=g.index;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getY(i);u.setXY(i,x/esc,z/esc);p.setXYZ(i,x,typeof yf==='function'?yf(x,z):yf,z)}for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1),A=ix.getX(i),B=ix.getX(i+2);const cr=(p.getX(a)-p.getX(A))*(p.getZ(B)-p.getZ(A))-(p.getZ(a)-p.getZ(A))*(p.getX(B)-p.getX(A));if(cr>0){ix.setX(i+1,B);ix.setX(i+2,a)}}g.computeVertexNormals();add(g,mat)};
 // ---------------- tejados planos
 {const tT=lienzo(128,128,(x,W,H)=>{x.fillStyle='#a5604c';x.fillRect(0,0,W,H);for(let j=0;j<8;j++){x.fillStyle='rgba(60,25,15,.35)';x.fillRect(0,j*16+13,W,3);for(let i=0;i<16;i++){x.fillStyle=`rgba(${rn()<.5?255:60},${rn()<.5?190:40},150,${rn()*.16})`;x.fillRect(i*8,j*16,7,13)}}}),tG=lienzo(128,128,(x,W,H)=>{x.fillStyle='#a19e97';x.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=rn()<.5?40:235;x.fillStyle=`rgba(${v},${v},${v},${rn()*.22})`;x.fillRect(rn()*W,rn()*H,2,2)}}),tC=lienzo(64,64,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);for(let i=0;i<8;i++){x.fillStyle='rgba(0,0,0,.13)';x.fillRect(i*8,0,2,H)}});
  const MT=[null,M(0xffffff,{map:tT}),M(0xd9dcdc,{map:tC,roughness:.6}),M(0x9fb0a2,{map:tC,roughness:.7}),M(0x5b636b,{map:tG}),M(0xffffff,{map:tG})];for(const[k,y,,,c]of D.tej){const P=[];for(let i=0;i<c.length;i+=2)P.push([c[i],c[i+1]]);if(P.length>2)plano(P,y+.0025,MT[k],.09)}CBI.tejados=D.tej.length}
 // quita del catastro lo que cae dentro de un polígono
 const quita=Q=>{let k=0;const a=V3(),b=V3(),c=V3(),R=[Math.min(...Q.map(p=>p[0])),Math.min(...Q.map(p=>p[1])),Math.max(...Q.map(p=>p[0])),Math.max(...Q.map(p=>p[1]))];scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material||GROUND.includes(o))return;const re=!Array.isArray(o.material)&&o.material.userData&&o.material.userData.real;if(!re&&!/^(edificios|tejado|cubierta|piezas|faldon)/.test(o.name))return;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<R[0]||bb.min.x>R[2]||bb.max.z<R[1]||bb.min.z>R[3])return;let ch=0;const I=i=>ix?ix.getX(i):i,N=ix?ix.count:p.count;
   for(let i=0;i+2<N;i+=3){a.fromBufferAttribute(p,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(p,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(p,I(i+2)).applyMatrix4(o.matrixWorld);if(!dentro(Q,(a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3))continue;if(ix){const q=ix.getX(i);if(ix.getX(i+1)===q)continue;ix.setX(i+1,q);ix.setX(i+2,q)}else{p.setXYZ(i+1,p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i+2,p.getX(i),p.getY(i),p.getZ(i))}ch++}
   if(ch){(ix||p).needsUpdate=true;k+=ch}});return k};
 const engorda=(P,d)=>{let cx=0,cz=0;for(const p of P){cx+=p[0]/P.length;cz+=p[1]/P.length}return P.map(([x,z])=>{const l=Math.hypot(x-cx,z-cz)||1;return[x+(x-cx)/l*d,z+(z-cz)/l*d]})};
 // paredes de un polígono; yb(x,z) y yt(x,z), textura en metros
 const paredes=(P,yb,yt,mat,eu,ev)=>{let u=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-5)continue;const A=[a[0],yb(...a),a[1],u/eu,yb(...a)/ev],B=[b[0],yb(...b),b[1],(u+L)/eu,yb(...b)/ev],C=[b[0],yt(...b),b[1],(u+L)/eu,yt(...b)/ev],E=[a[0],yt(...a),a[1],u/eu,yt(...a)/ev];tri(mat,[A,B,C,A,C,E]);u+=L}};
 const DS={side:THREE.DoubleSide};
 // ---------------- Igrexa do Santísimo Cristo da Vitoria
 try{let P=D.cristo.slice(0,-1);CBI.quita=quita(engorda(P,.035));const g0=Math.min(...P.map(p=>gy(...p)))-.01,g1=Math.max(...P.map(p=>gy(...p))),B=P[1],bj=P[8],dx=B[0]-bj[0],dz=B[1]-bj[1],L2=dx*dx+dz*dz,cota=(x,z)=>g1+.15+.21*Math.max(0,Math.min(1.1,((x-bj[0])*dx+(z-bj[1])*dz)/L2));
  const tH=lienzo(128,128,(x,W,H)=>{x.fillStyle='#8f8975';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=i*32,Y=j*32;x.fillStyle='#a39c86';x.fillRect(X+2,Y+2,28,28);x.fillStyle='#4a4639';x.fillRect(X+10,Y+16,14,10);x.fillStyle='#c9c2aa';x.fillRect(X+8,Y+8,16,10);x.fillStyle='#ddd6c0';x.fillRect(X+8,Y+8,16,3)}});
  const MH=M(0xffffff,Object.assign({map:tH},DS)),BL=M(0xe9e8e3,DS),TE=M(0x8d8a84,DS),RO=M(0xb23a2e,{roughness:.6});
  paredes(P,()=>g0,()=>g1+.055,BL,1,1);const Pi=engorda(P,-.006);paredes(Pi,()=>g1+.05,cota,MH,.075,.12);
  const Pt=engorda(P,.028);plano(Pt,(x,z)=>cota(x,z)+.012,TE);paredes(Pt,(x,z)=>cota(x,z)-.003,(x,z)=>cota(x,z)+.012,TE,1,1);
  const y=cota(...B)+.01,q=[B[0]-.05,B[1]-.02];barra([q[0],y,q[1]],[q[0],y+.15,q[1]],.0028,RO);barra([q[0]-.022,y+.112,q[1]-.012],[q[0]+.022,y+.112,q[1]+.012],.0028,RO);
  // puertas rojas en la cara recta del sur
  const a=P[0],b=P[1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(const f of[.42,.5,.58]){const x=a[0]+t[0]*l*f+(-t[1])*.003,z=a[1]+t[1]*l*f+t[0]*.003;add(cub(.034,.055,.006),RO,x,gy(x,z)+.027,z,-Math.atan2(t[1],t[0]))}
 }catch(e){CBI.eCristo=String(e)}
 // cruz de la Igrexa do Rocío
 {const c=[59.1,50.95],h=(()=>{try{return repAltura(c[0]+.05,c[1]+.1,repMallas(c[0]+.05,c[1]+.1))}catch(e){return gy(...c)+.2}})(),BL=M(0xf2f2ee);if(Number.isFinite(h)){barra([c[0]+.05,h,c[1]+.1],[c[0]+.05,h+.12,c[1]+.1],.003,BL);barra([c[0]+.026,h+.09,c[1]+.1],[c[0]+.074,h+.09,c[1]+.1],.003,BL)}}
 // ---------------- Volcán de Coia: tronco de cono de mosaico, de azul abajo a rojo arriba, sobre un plato de piedra
 {const c=[53.48,53.12],y=gy(...c),t=lienzo(256,256,(x,W,H)=>{for(let j=0;j<64;j++)for(let i=0;i<64;i++){const f=1-j/64+(rn()-.5)*.35,az=f<.42;x.fillStyle=az?`rgb(${40+rn()*30|0},${50+rn()*30|0},${130+rn()*60|0})`:f<.62?`rgb(${110+rn()*50|0},${45+rn()*30|0},${70+rn()*50|0})`:`rgb(${175+rn()*50|0},${50+rn()*35|0},${40+rn()*20|0})`;x.fillRect(i*4,j*4,3.4,3.4)}},false);
  add(new THREE.CylinderGeometry(.011,.040,.115,32,1,true),M(0xffffff,{map:t,roughness:.35}),c[0],y+.066,c[1]);add(cil(.075,.078,.012,40),M(0xb5afa3),c[0],y+.004,c[1]);add(cil(.0105,.0105,.002,20),M(0x3a1512),c[0],y+.121,c[1]);
  for(let i=0;i<46;i++){const a=i*2.4,r=.052+rn()*.018;add(new THREE.IcosahedronGeometry(.0025+rn()*.0025,0),M(0x9a9488),c[0]+Math.cos(a)*r,y+.011,c[1]+Math.sin(a)*r)}}
 // ---------------- A Miñoca: la lombriz de bronce que entra y sale del césped, y el canal con surtidores
 try{const BR=M(0x7a4b38,{roughness:.5,metalness:.45}),tubo=(L,alt,r)=>{const C=new THREE.CatmullRomCurve3(L.map((p,i)=>{const t=i/(L.length-1);return V3(p[0],gy(...p)+alt(t),p[1])})),g=new THREE.TubeGeometry(C,LT?20:56,r,LT?7:14,false);
    const p=g.attributes.position,rs=(LT?7:14)+1;for(let i=0;i<p.count;i++){const a=Math.floor(i/rs),c=C.getPointAt(Math.min(1,a/(LT?20:56))),k=1+(a%4===0?.07:0);p.setXYZ(i,c.x+(p.getX(i)-c.x)*k,c.y+(p.getY(i)-c.y)*k,c.z+(p.getZ(i)-c.z)*k)}g.computeVertexNormals();add(g,BR);return C};
  tubo([[68.14,51.88],[68.13,51.96],[68.145,52.03],[68.11,52.13]],t=>-.02+Math.sin(t*Math.PI)*.085,.0125);
  tubo([[67.775,52.51],[67.765,52.59],[67.82,52.67],[67.79,52.755]],t=>-.02+Math.sin(t*Math.PI)*.075,.0125);
  const C=tubo([[67.965,52.435],[68.0,52.405],[68.03,52.365],[68.055,52.335]],t=>-.02+t*.10,.012);const f=C.getPointAt(1),sg=new THREE.SphereGeometry(.012,16,10);add(sg,BR,f.x,f.y,f.z);
  let E=D.estanque.slice(0,-1);const ye=Math.max(...E.map(p=>gy(...p)))+.004,AG=M(0x35525a,{roughness:.08,metalness:.35,transparent:true,opacity:.92}),GR=M(0xa9a399);plano(engorda(E,.002),ye,AG);
  for(let i=0;i<E.length;i++){const a=E[i],b=E[(i+1)%E.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.004)continue;add(cub(l+.008,.03,.009),GR,(a[0]+b[0])/2,ye-.005,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0]))}
  const JT=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55,roughness:.2,emissive:0x8fa6b0,emissiveIntensity:.25,depthWrite:false});let i0=E[0],j0=E[0],m=0;for(const a of E)for(const b of E){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>m){m=d;i0=a;j0=b}}
  for(const t of[.18,.39,.6,.81]){const x=i0[0]+(j0[0]-i0[0])*t,z=i0[1]+(j0[1]-i0[1])*t;if(!dentro(E,x,z))continue;add(new THREE.ConeGeometry(.0035,.05,7,1,true),JT,x,ye+.025,z);add(new THREE.ConeGeometry(.008,.016,8,1,true).rotateX(Math.PI),JT,x,ye+.046,z)}
 }catch(e){CBI.eMin=String(e)}
 // ---------------- pavillón municipal: chapa roja con franja de ventanas gris
 {const P=D.pavillon.slice(0,-1),g0=Math.min(...P.map(p=>gy(...p)))-.01,cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;let h=g0+.2;try{const v=repAltura(cx,cz,repMallas(cx,cz));if(v>g0+.08&&v<g0+.5)h=v}catch(e){}
  const tR=lienzo(128,128,(x,W,H)=>{x.fillStyle='#a94436';x.fillRect(0,0,W,H);for(let i=0;i<16;i++){x.fillStyle='rgba(40,0,0,.28)';x.fillRect(i*8,0,3,H)}x.fillStyle='#a9b2b6';x.fillRect(0,16,W,34);x.fillStyle='rgba(70,80,88,.5)';for(let i=0;i<8;i++)x.fillRect(i*16,16,2,34);x.fillStyle='#b9b4aa';x.fillRect(0,104,W,24)}),MR=M(0xffffff,Object.assign({map:tR},DS)),Q=engorda(P,.006);
  let u=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);tri(MR,[[a[0],g0,a[1],u,0],[b[0],g0,b[1],u+l/.3,0],[b[0],h+.004,b[1],u+l/.3,1],[a[0],g0,a[1],u,0],[b[0],h+.004,b[1],u+l/.3,1],[a[0],h+.004,a[1],u,1]]);u+=l/.3}plano(Q,h+.004,M(0x9c5144))}
 // ---------------- letras de la rotonda, cara a Castelao
 {const T='A XENTE DO MAR',c=[64.6,50.83],R=.222,am=2.36,pa=.115;for(let i=0;i<T.length;i++){if(T[i]===' ')continue;const an=am-(i-(T.length-1)/2)*pa,x=c[0]+Math.cos(an)*R,z=c[1]+Math.sin(an)*R,y=gy(x,z),t=lienzo(64,80,(k,W,H)=>{k.clearRect(0,0,W,H);k.fillStyle='#fff';k.font='bold 92px "Arial Black",Arial,sans-serif';k.textAlign='center';k.textBaseline='alphabetic';const w=k.measureText(T[i]).width;k.translate(W/2,H-6);k.scale(Math.min(1.1,60/w),1.05);k.fillText(T[i],0,0)},false),ml=new THREE.MeshStandardMaterial({map:t,color:0x9a9b98,alphaTest:.5,side:THREE.DoubleSide,roughness:.55}),ry=Math.PI/2-an;for(let q=0;q<4;q++){const d=(q-1.5)*.0016;add(new THREE.PlaneGeometry(.029,.040),ml,x+Math.cos(an)*d,y+.026,z+Math.sin(an)*d,ry)}}}
 // el Bernardo Alfageme con sus colores: casco azul, obra viva granate y superestructura ocre
 try{const g=HITOS_C[0].g,A=new THREE.Color(0x1f4c8c),R=new THREE.Color(0x7a3a30),B=new THREE.Color(0x16365f);g.traverse(o=>{if(!o.isMesh)return;const c=o.geometry.attributes.color;if(c){const p=o.geometry.attributes.position;for(let i=0;i<c.count;i++){const y=p.getY(i),q=y<-.002?R:y>.02?B:A;c.setXYZ(i,q.r,q.g,q.b)}c.needsUpdate=true}else{const h=o.material.color.getHex();if(h===0xf4f4f0)o.material.color.setHex(0xd8ab55);else if(h===0xb3322a)o.material.color.setHex(0xe9e4d6)}})}catch(e){CBI.eBarco=String(e)}
 // ---------------- pistas, campo de fútbol y parques infantiles
 {const BL=M(0xf1f1ee,{roughness:.5}),VE=M(0x3f7d4e,{roughness:.6,metalness:.3}),RED=new THREE.MeshStandardMaterial({color:0x5f8f6c,transparent:true,opacity:.28,side:THREE.DoubleSide,roughness:1,depthWrite:false}),TAB=M(0xe9ecee),NAR=M(0xd2602a),AZ=M(0x2f6db0),AM=M(0xe0b52c),RJ=M(0xc23b30),FO=M(0xfff4d8,{emissive:0xffe9b8,emissiveIntensity:.35});
  const porter=(x,z,ux,uz,an,al)=>{const px=-uz,pz=ux,y=gy(x,z),a=[x+px*an/2,y,z+pz*an/2],b=[x-px*an/2,y,z-pz*an/2];barra(a,[a[0],y+al,a[2]],.0011,BL);barra(b,[b[0],y+al,b[2]],.0011,BL);barra([a[0],y+al,a[2]],[b[0],y+al,b[2]],.0011,BL);const r=[ux*.018,uz*.018];tri(RED,[[a[0],y+al,a[2]],[b[0],y+al,b[2]],[b[0]+r[0],y,b[2]+r[1]],[a[0],y+al,a[2]],[b[0]+r[0],y,b[2]+r[1]],[a[0]+r[0],y,a[2]+r[1]]])};
  const valla=(c,u,v,l,w,al)=>{const Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c[0]+u[0]*a*l/2+v[0]*b*w/2,c[1]+u[1]*a*l/2+v[1]*b*w/2]);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4],n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.07));let p=null;for(let k=0;k<=n;k++){if(i===1&&k===(n>>1)){p=null;continue}const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(cell(x,z).t===2||cell(x,z).t===3){p=null;continue}const y=gy(x,z);barra([x,y,z],[x,y+al,z],.0009,VE,4);if(p)tri(RED,[[p[0],p[1],p[2]],[x,y,z],[x,y+al,z],[p[0],p[1],p[2]],[x,y+al,z],[p[0],p[1]+al,p[2]]]);p=[x,y,z]}}};
  for(const q of D.pistas){const[tp,x,z,a,l,w]=q;if(x<53.6||x>73.4||(x>67.7&&z>57.95))continue;
   if(tp==='xogos'){const y=gy(x,z);add(cub(.03,.002,.03),AZ,x,y+.032,z);for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]])barra([x+i*.014,y,z+j*.014],[x+i*.014,y+.06,z+j*.014],.001,RJ,5);add(new THREE.ConeGeometry(.026,.02,4).rotateY(.785),AM,x,y+.07,z);{const g=cub(.052,.002,.014);g.rotateZ(-.62);add(g,AM,x+.036,y+.017,z)}
    const hx=x-.075,hz=z+.02;for(const j of[-1,1])for(const i of[-1,1])barra([hx+i*.012,y,hz+j*.026],[hx,y+.05,hz+j*.026],.001,AZ,5);barra([hx,y+.05,hz-.026],[hx,y+.05,hz+.026],.001,AZ,5);for(const j of[-.012,.012]){add(cub(.008,.0015,.007),RJ,hx,y+.012,hz+j);for(const e of[-.003,.003])barra([hx,y+.012,hz+j+e],[hx,y+.05,hz+j+e],.0003,VE,3)}continue}
   const u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]],c=[x,z];
   if(tp==='futbol'){for(const g of[-1,1])porter(x+u[0]*g*(l/2-.035),z+u[1]*g*(l/2-.035),u[0]*g,u[1]*g,.102,.061);valla(c,u,v,l+.03,w+.03,.1);
    for(const i of[-1,1])for(const j of[-1,1]){const X=x+u[0]*i*l*.36+v[0]*j*(w/2+.035),Z=z+u[1]*i*l*.36+v[1]*j*(w/2+.035),y=gy(X,Z);if(cell(X,Z).t===2||cell(X,Z).t===3)continue;barra([X,y,Z],[X,y+.42,Z],.0032,BL,8);add(cub(.05,.022,.006),FO,X,y+.42,Z,Math.atan2(-v[0]*j,-v[1]*j))}}
   else{valla(c,u,v,l+.02,w+.02,.075);for(const g of[-1,1]){const X=x+u[0]*g*(l/2-.014),Z=z+u[1]*g*(l/2-.014),y=gy(X,Z);porter(X,Z,u[0]*g,u[1]*g,Math.min(.042,w*.4),.05);barra([X+u[0]*g*.008,y,Z+u[1]*g*.008],[X+u[0]*g*.008,y+.085,Z+u[1]*g*.008],.0014,VE);add(cub(.026,.026,.001),TAB,X,y+.088,Z,Math.atan2(u[0],u[1]));add(new THREE.TorusGeometry(.0034,.0005,5,12).rotateX(Math.PI/2),NAR,X-u[0]*g*.005,y+.079,Z-u[1]*g*.005)}}}}
 // ---------------- coches aparcados
 {const CO=[0xf2f2ef,0x2b2f36,0x9aa2ab,0xb52d2a,0x2e5da3,0xd8d4c8,0x5b6570,0x1f3a34,0xc9ccd0,0x6d2f36];let n=0;for(const[x,z,a,c]of D.coches){if(cell(x,z).t===2||cell(x,z).t===3)continue;if(typeof apcPon==='function'&&apcPon(x,gy(x,z)+.0015,z,a,CO[c]))n++}CBI.coches=n}
 for(const[mat,gs]of PZ){const m=new THREE.Mesh(gs.length>1?mergeGeometries(gs):gs[0],mat);m.name='coia_piezas';m.castShadow=!LT&&!mat.transparent;m.receiveShadow=true;G.add(m)}
 scene.add(G);CBI.G=G;CBI.ms=Math.round(performance.now()-t0)}
setTimeout(()=>{try{if(!CBI.off&&typeof DESTINOS!=='undefined')DESTINOS.push(['Praza da Miñoca (Coia)',67.0,51.4],['Igrexa do Cristo da Vitoria (Coia)',57.95,56.05],['Volcán de Coia',53.75,53.4])}catch(e){}},0);
// ---------- fin de coiabarrio.js
