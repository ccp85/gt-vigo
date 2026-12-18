// ---------- Sabarís: urbanización Puente Romano (sabaris.js) ----------
// Sabarís (Baiona), zona B5: la urbanización Puente Romano, junto a la Ponte da Ramallosa, con Street View (junio de 2026),
// el satélite y OpenStreetMap como referencia (toda la geometría es propia). Datos en sabaris_detalle.json
// (fuente/herramientas/sabaris_hornear.py). En el mapa del juego la urbanización es la pradera central alargada con las
// hileras de adosados a los lados, las calles cortas en peine al este y el bucle de la Rúa Erizana al sur.
// · Pasada 1, colores (sabColor, desde subeMalla, antes que byn2Color): hileras de adosados enlucidas en blanco, salmón y
//   melocotón, crema y alguna en rojo teja; una misma hilera suele compartir color. En el resto de Sabarís, chalés y
//   bloques blancos, crema, salmón y gris claro con algo de granito.
// · Tejados de teja a cuatro aguas sobre cada casa de la urbanización (con alero), chimeneas altas con remate y
//   buhardillas con ventana; en el móvil, sin buhardillas.
// · Cierres: murete blanco con sebe recortada alta encima (1,5-2 m) en los frentes de parcela y al fondo de los jardines.
// · El club social, al sur de la pradera junto al bucle de la Rúa Erizana: edificio rojo almagre de teja con buhardillas,
//   galería acristalada de carpintería verde, terraza con sombrillas, letrero «MERES» y chimenea con mástil de antena;
//   la piscina grande y la infantil con su playa de losas y hamacas; la pista de tenis roja con borde verde y el campo
//   de futbito de hierba artificial, en terrazas con muro de contención, con malla verde alta, red, porterías y focos;
//   contenedores de reciclaje. Se esconden los bloques del catastro que caían en su sitio.
// · Pradera central con tilos, plátanos, olivos y alguna palmera, y farolas de báculo fino en las calles.
// En el GPS, en «📍 Direcciones frecuentes»: el club social y la urbanización.
// Con el núcleo rehecho (baionanucleo.js, sabaris_nucleo.json) las casas y calles son las reales, así que aquí ya no se
// ponen tejados, sebes, setos, árboles ni farolas (iban sobre las casas viejas); el club social se queda, movido a su sitio.
// Con ?sabaris=0 no se pone nada (ni los colores); estado en window.__SAB.
const SAB={root:null,datos:null,carga:null,off:/[?&]sabaris=0/.test(location.search)||!!window.__SAB_OFF};window.__SAB=SAB;
const SAB_PR=[[-15.5,181.94],[-14.94,181.38],[-14.13,181.25],[-13.5,183.06],[-13.41,185.06],[-16,185.06],[-16.38,184.75],[-16.31,183.38],[-15.75,182.75]];
function sabEnPR(x,z){let c=false;const P=SAB_PR;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
const SAB_PAL={// [prob. acumulada, r,g,b, tipo] · tipo 2 = enlucido, 3 = granito (sillería)
 pr:[[.40,.95,.94,.91,2],[.58,.95,.83,.73,2],[.70,.96,.88,.79,2],[.80,.93,.78,.68,2],[.88,.97,.93,.85,2],[.94,.73,.37,.29,2],[1.01,.79,.76,.70,3]],
 sab:[[.42,.95,.94,.91,2],[.58,.95,.90,.79,2],[.70,.94,.82,.72,2],[.82,.78,.75,.69,3],[.91,.95,.88,.68,2],[1.01,.86,.86,.84,2]]};
function sabColor(gx,gz){if(SAB.off||gx<-24||gx>-8||gz<180.8||gz>192)return null;
 let p,hc=null;
 if(sabEnPR(gx,gz)){p=SAB_PAL.pr;hc=Math.abs(Math.sin(Math.floor(gx/.2)*12.9898+Math.floor(gz/.2)*78.233)*43758.5453)%1}   // por hileras
 else if(gx<-12||gz>186)p=SAB_PAL.sab;else return null;
 SAB.col=(SAB.col||0)+1;
 const hi=Math.abs(Math.sin(gx*127.1+gz*311.7)*43758.5453)%1,h=hc!=null&&hi<.8?hc:hi,r=p.find(q=>h<q[0]),v=.97+.06*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
function sabChk(){if(SAB.off||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(!z||SAB.root===z.root)return;
 const r=z.root;SAB.root=r;
 (SAB.carga||(SAB.carga=fetch('sabaris_detalle.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{SAB.datos=d;if(SAB.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{sabCrea(r,d)}catch(e){console.warn('sabaris',e);SAB.err=String(e)+' '+String(e.stack).slice(0,600)}},3200)}).catch(e=>{SAB.carga=null;SAB.root=null;console.warn('sabaris json',e)})}
function sabCrea(root,D){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='sabaris_detalle';
 let rs=41;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 const PARTS=new Map(),SOLID=new Map(),PISO=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g;for(const k of['uv','uv1'])if(g.attributes[k])g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();return g};
 const mete=(dest,mat,g)=>{if(!dest.has(mat))dest.set(mat,[]);dest.get(mat).push(g)};
 const pon=(g,mat,x,y,z,ang=0,dest=PARTS)=>{g=prep(g);if(ang)g.rotateY(-ang);g.translate(x,y,z);mete(dest,mat,g)};
 const caja=(w,h,l,mat,x,y,z,ang=0,dest=PARTS)=>pon(new THREE.BoxGeometry(w,h,l),mat,x,y+h/2,z,ang,dest);
 const LOC=(x0,z0,a)=>{const ca=Math.cos(a),sa=Math.sin(a);return(u,v)=>[x0+u*ca-v*sa,z0+u*sa+v*ca]};
 // tejadillo a dos aguas: ancho w (cumbrera en el centro), largo l, alto h; la cumbrera va a lo largo de x local
 const dosAguas=(w,l,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);g.rotateY(Math.PI/2);return g};
 const HOR=M(0xc9c4b8,{roughness:.95}),HOR2=M(0xb5afa3,{roughness:.95}),BLA=M(0xf1efe8,{roughness:.75}),NEG=M(0x24272b,{roughness:.5,metalness:.5}),
  GRI=M(0x8d9196,{roughness:.5,metalness:.5}),VER=M(0x2f6b3a,{roughness:.6,metalness:.2}),VID=M(0x1f2b33,{roughness:.15,metalness:.35}),
  TEJ=M(0xa9512f,{roughness:.85}),ALM=M(0xb0412f,{roughness:.9}),LOS=M(0xd8d2c4,{roughness:.9}),MAD=M(0x7a5a3a,{roughness:.85});
 // ---------- esconder lo del catastro que cae donde va el club ----------
 const oculta=(x0,z0,x1,z1,y0)=>{const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|piezas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<x0||bb.min.x>x1||bb.max.z<z0||bb.min.z>z1)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(mx>x0&&mx<x1&&mz>z0&&mz<z1&&Math.max(a.y,b.y,c.y)>y0+.008){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 const CL=D.club||{};let nq=0;
 for(const k of Object.keys(CL)){const[x0,z0,x1,z1,lo]=CL[k],m=k==='casa'?.02:.004;nq+=oculta(x0-m,z0-m,x1+m,z1+m,lo)}
 SAB.quitados=nq;
 // fuera los árboles del mapa que caían en las pistas, las piscinas y el edificio social (otra vez a los 8 s, por si llegan tarde)
 const sinArboles=()=>{let k=0;const mt=new THREE.Matrix4(),p=new THREE.Vector3(),Z0=new THREE.Matrix4().makeScale(0,0,0),R_=Object.values(CL);
  root.traverse(o=>{if(!o.isInstancedMesh||o.parent===G)return;o.updateMatrixWorld(true);const mw=o.matrixWorld;let ch=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,mt);p.setFromMatrixPosition(mt).applyMatrix4(mw);if(R_.some(r=>p.x>r[0]-.02&&p.x<r[2]+.02&&p.z>r[1]-.02&&p.z<r[3]+.035)){o.setMatrixAt(i,Z0);ch++}}
   if(ch){o.instanceMatrix.needsUpdate=true;k+=ch;if(o.boundingSphere)o.computeBoundingSphere()}});SAB.arbolesQuitados=(SAB.arbolesQuitados||0)+k};
 sinArboles();setTimeout(()=>{try{if(root.parent)sinArboles()}catch(e){}},8000);
 // ================= tejados de teja a cuatro aguas, chimeneas y buhardillas =================
 {const P=[],Cc=[],TEJC=['#b0532f','#a34b2c','#b85d36','#9c472b','#ad5a3a','#a8502f'].map(C3);
  const tri=(a,b,c,col)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)Cc.push(...col)};
  const CHI=M(0xeeebe3,{roughness:.8}),BUH=M(0xf2f0ea,{roughness:.8});
  for(const[cx,cz,y,w,l,a]of(window.__BNU_ON?[]:D.tejados||[])){const col=TEJC[(rn()*TEJC.length)|0],ov=.006,W2=w/2+ov,L2=l/2+ov,h=Math.min(.065,l*.5),r=Math.max(0,W2-L2),e=-.004;
   const L=LOC(cx,cz,a),Pt=(u,v,yy)=>{const[x,z]=L(u,v);return[x,yy,z]};
   const A=Pt(-W2,-L2,y+e),B=Pt(W2,-L2,y+e),C_=Pt(W2,L2,y+e),Dd=Pt(-W2,L2,y+e),R1=Pt(-r,0,y+e+h),R2=Pt(r,0,y+e+h);
   tri(A,R2,B,col);tri(A,R1,R2,col);tri(C_,R1,Dd,col);tri(C_,R2,R1,col);tri(B,R2,C_,col);tri(Dd,R1,A,col);tri(A,B,C_,col);tri(A,C_,Dd,col);
   const ys=v=>y+e+h*(1-Math.abs(v)/L2);       // altura del faldón a una distancia v de la cumbrera
   // chimeneas: una por casa (cada ~6,5 m de hilera), en el faldón, altas y con remate oscuro
   const n=Math.max(1,Math.round(w/.09));
   for(let k=0;k<n;k++){if(rn()<.25)continue;const u=-w/2+(k+.5)*w/n+(rn()-.5)*.02,v=(rn()<.5?-1:1)*l*.16,[x,z]=L(u,v),yb=ys(v)-.01;
    caja(.011,.045,.011,CHI,x,yb,z,a);caja(.014,.004,.014,NEG,x,yb+.045,z,a)}
   // buhardillas con ventana en el faldón que da a la calle (o al jardín), una por casa
   if(!LT&&l>.06)for(let k=0;k<n;k++){if(rn()<.35)continue;const sd=rn()<.5?-1:1,u=-w/2+(k+.5)*w/n,v=sd*L2*.45,[x,z]=L(u,v),yb=ys(v)-.006;
    caja(.03,.022,.02,BUH,x,yb,z,a);{const[gx,gz]=L(u,v+sd*.0105);caja(.019,.014,.0016,VID,gx,yb+.004,gz,a)}
    pon(dosAguas(.036,.026,.012),TEJ,x,yb+.022,z,a+Math.PI/2)}}
  if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));
   g.setAttribute('rtip',new THREE.BufferAttribute(new Float32Array(P.length/3),1));g.computeVertexNormals();
   const mt=M(0xffffff,{vertexColors:true,roughness:.85});if(typeof tejadoReal==='function')try{tejadoReal(mt)}catch(e){}
   const mm=new THREE.Mesh(g,mt);mm.name='tejados_sabaris';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm)}
  SAB.tejados=(D.tejados||[]).length}
 // ================= murete blanco con sebe alta encima (frentes de parcela y fondo de los jardines) =================
 {const W=new Map(),wadd=(mat,pos,col)=>{let a=W.get(mat);if(!a)W.set(mat,a={p:[],c:[]});a.p.push(...pos);for(let i=0;i<pos.length/3;i++)a.c.push(...col)};
  const tramo=(ax,az,ay,bx,bz,by,e,h,y0,mat,col)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<1e-4)return;const nx=-dz/l*e/2,nz=dx/l*e/2;
   const a0=ay+y0,b0=by+y0,a1=ay+y0+h,b1=by+y0+h;
   const P=[[ax+nx,a0,az+nz],[bx+nx,b0,bz+nz],[bx+nx,b1,bz+nz],[ax+nx,a1,az+nz],[ax-nx,a0,az-nz],[bx-nx,b0,bz-nz],[bx-nx,b1,bz-nz],[ax-nx,a1,az-nz]];
   const F=[[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,0,3,7],[1,5,6,2]];const out=[];for(const[a,b,c,d]of F)out.push(...P[a],...P[b],...P[c],...P[a],...P[c],...P[d]);wadd(mat,out,col)};
  const mMu=M(0xffffff,{vertexColors:true,roughness:.85}),mSe=M(0xffffff,{vertexColors:true,roughness:1});
  try{if(typeof recorteVista==='function')recorteVista(mSe);if(typeof hojas==='function')hojas(mSe)}catch(e){}
  const BL=['#efede6','#e8e5dc','#f3efe4'].map(C3),SE=['#365f2e','#3f6b35','#2f5729','#46743a'].map(C3),ALB=C3('#d9d4c8');
  const seto=(ax,az,ay,bx,bz,by,conMuro)=>{const s=SE[(rn()*4)|0];
   if(conMuro){tramo(ax,az,ay,bx,bz,by,.008,.014,-.006,mMu,BL[(rn()*3)|0]);tramo(ax,az,ay,bx,bz,by,.0105,.0025,.008,mMu,ALB);tramo(ax,az,ay,bx,bz,by,.013,.034,.0105,mSe,s)}
   else tramo(ax,az,ay,bx,bz,by,.014,.044,-.004,mSe,s)};
  let ns=0;
  for(const m of(window.__BNU_ON?[]:D.setos||[])){for(let i=3;i+2<m.length;i+=3){seto(m[i-3],m[i-2],m[i-1],m[i],m[i+1],m[i+2],true);ns++}}
  for(const[ax,az,ay,bx,bz,by]of(window.__BNU_ON?[]:D.sebes||[])){seto(ax,az,ay,bx,bz,by,false);ns++}
  for(const[mat,a]of W){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));
   if(mat===mSe)g.setAttribute('hoja',new THREE.BufferAttribute(new Float32Array(a.p.length/3).fill(1),1));g.computeVertexNormals();
   const m=new THREE.Mesh(g,mat);m.name=mat===mSe?'sebes_sabaris':'muretes_sabaris';m.castShadow=!LT;m.receiveShadow=true;G.add(m)}
  SAB.sebes=ns}
 // ================= club social =================
 // muro de contención alrededor de una terraza (sin tapa: la tapa es la pista o la losa)
 const zocalo=(x0,z0,x1,z1,yb,yt,mat=HOR,dest=PARTS)=>{const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],pos=[];
  for(let i=0;i<4;i++){const[ax,az]=P[i],[bx,bz]=P[(i+1)%4];pos.push(ax,yb,az,bx,yt,bz,bx,yb,bz, ax,yb,az,ax,yt,az,bx,yt,bz)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();mete(dest,mat,g)};
 const plano=(x0,z0,x1,z1,y,mat,nombre)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);
  const m=new THREE.Mesh(g,mat);m.name=nombre;m.receiveShadow=true;G.add(m);try{colaBVH(m,true)}catch(e){}return m};
 const lienzo=(w,h,f)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.anisotropy=4;if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t};
 // malla metálica verde (rombos) con postes, travesaño arriba y abajo; y una caja invisible para chocar
 const FENCE={p:[],u:[]},INV=new THREE.MeshBasicMaterial({visible:false});
 const malla=(ax,az,bx,bz,yb,hf)=>{const l=Math.hypot(bx-ax,bz-az),K=1/.012;FENCE.p.push(ax,yb,az,bx,yb,bz,bx,yb+hf,bz, ax,yb,az,bx,yb+hf,bz,ax,yb+hf,az);
  FENCE.u.push(0,0,l*K,0,l*K,hf*K, 0,0,l*K,hf*K,0,hf*K);
  const n=Math.max(1,Math.round(l/.042)),a=Math.atan2(bz-az,bx-ax);
  for(let k=0;k<=n;k++){const f=k/n;pon(new THREE.CylinderGeometry(.0011,.0011,hf+.004,5),VER,ax+(bx-ax)*f,yb+hf/2,az+(bz-az)*f)}
  for(const yy of[yb+hf,yb+.004])caja(l,.0015,.0015,VER,(ax+bx)/2,yy-.00075,(az+bz)/2,a);
  caja(l,hf,.004,INV,(ax+bx)/2,yb,(az+bz)/2,a,SOLID)};
 const rodea=(x0,z0,x1,z1,yb,hf,huecos=[])=>{const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let i=0;i<4;i++){const[ax,az]=P[i],[bx,bz]=P[(i+1)%4];
   if(huecos.includes(i)){const mx=(ax+bx)/2,mz=(az+bz)/2,l=Math.hypot(bx-ax,bz-az),f=.022/l;malla(ax,az,mx-(bx-ax)*f,mz-(bz-az)*f,yb,hf);malla(mx+(bx-ax)*f,mz+(bz-az)*f,bx,bz,yb,hf)}
   else malla(ax,az,bx,bz,yb,hf)}};
 // foco: báculo alto con dos proyectores mirando a la pista
 const LAMP=M(0xfff6dc,{emissive:0xfff0c8,emissiveIntensity:.35,roughness:.4}),RED=M(0x1b1d20,{transparent:true,opacity:.55,roughness:.9}),RPO=M(0xe8e8e8,{transparent:true,opacity:.35}),
  SOM=[M(0xf3efe6,{roughness:.8}),M(0xe9e2cf,{roughness:.8})],ROJ=M(0xd23b3b),PTR=M(0x8a7a62,{roughness:.95});
 const foco=(x,z,yb,ang,alto)=>{pon(new THREE.CylinderGeometry(.0016,.0024,alto,6),GRI,x,yb+alto/2,z);const L=LOC(x,z,ang);
  for(const v of[-.006,.006]){const[px,pz]=L(.004,v);const g=new THREE.BoxGeometry(.006,.006,.0035);g.rotateZ(-.5);pon(g,GRI,px,yb+alto-.002,pz,ang);
   const[qx,qz]=L(.0068,v);const g2=new THREE.BoxGeometry(.0008,.0052,.0029);g2.rotateZ(-.5);pon(g2,LAMP,qx,yb+alto-.0035,qz,ang)}};
 // ---------- pista de tenis: roja con el borde verde, líneas blancas, red y malla de 4 m ----------
 if(CL.tenis){const[x0,z0,x1,z1,lo,hi]=CL.tenis,yt=hi+.003,w=x1-x0,l=z1-z0;zocalo(x0,z0,x1,z1,lo-.012,yt);
  const tx=lienzo(256,512,(c,W,H)=>{c.fillStyle='#2f6e4f';c.fillRect(0,0,W,H);const sx=W/18,sz=H/36,cx=W/2,cz=H/2;
   c.fillStyle='#b4493b';c.fillRect(cx-6.2*sx,cz-12.6*sz,12.4*sx,25.2*sz);c.strokeStyle='#f4f1ea';c.lineWidth=2.2;
   const r=(a,b,cc,d)=>c.strokeRect(cx+a*sx,cz+b*sz,(cc-a)*sx,(d-b)*sz);r(-5.485,-11.885,5.485,11.885);r(-4.115,-11.885,4.115,11.885);
   c.beginPath();c.moveTo(cx-4.115*sx,cz-6.4*sz);c.lineTo(cx+4.115*sx,cz-6.4*sz);c.moveTo(cx-4.115*sx,cz+6.4*sz);c.lineTo(cx+4.115*sx,cz+6.4*sz);
   c.moveTo(cx,cz-6.4*sz);c.lineTo(cx,cz+6.4*sz);c.moveTo(cx,cz-11.885*sz);c.lineTo(cx,cz-11.6*sz);c.moveTo(cx,cz+11.885*sz);c.lineTo(cx,cz+11.6*sz);c.stroke()});
  plano(x0,z0,x1,z1,yt,M(0xffffff,{map:tx,roughness:.85}),'tenis_sabaris');
  const cx=(x0+x1)/2,cz=(z0+z1)/2,m=.0139;
  for(const s of[-1,1])pon(new THREE.CylinderGeometry(.0008,.0008,.027,6),NEG,cx+s*6.4*m,yt+.0135,cz);
  caja(12.8*m,.022,.0004,RED,cx,yt+.002,cz);caja(12.8*m,.0018,.0012,BLA,cx,yt+.0225,cz);
  rodea(x0,z0,x1,z1,yt,.1,[3]);
  for(const s of[-1,1])for(const f of[.22,.78]){const z=z0+l*f,x=s<0?x0-.006:x1+.006;foco(x,z,yt,s<0?0:Math.PI,.22)}
  // banco de madera junto a la entrada
  caja(.03,.004,.008,MAD,x0+.02,yt+.008,z1-.03,Math.PI/2);for(const d of[-.012,.012])caja(.002,.008,.006,NEG,x0+.02,yt,z1-.03+d,0)}
 // ---------- campo de futbito: hierba artificial con líneas, porterías, malla alta de 5 m y focos ----------
 if(CL.futbito){const[x0,z0,x1,z1,lo,hi]=CL.futbito,yt=hi+.003,w=x1-x0,l=z1-z0;zocalo(x0,z0,x1,z1,lo-.012,yt);
  const tx=lienzo(256,512,(c,W,H)=>{for(let i=0;i<12;i++){c.fillStyle=i%2?'#3f8c3c':'#47963f';c.fillRect(0,i*H/12,W,H/12+1)}
   c.strokeStyle='#f2f2ec';c.lineWidth=2.5;const p=8;c.strokeRect(p,p,W-2*p,H-2*p);c.beginPath();c.moveTo(p,H/2);c.lineTo(W-p,H/2);c.stroke();
   c.beginPath();c.arc(W/2,H/2,W*.17,0,7);c.stroke();for(const s of[0,1]){const y=s?H-p:p,d=s?-1:1;c.beginPath();c.moveTo(W*.18,y);c.arc(W/2,y,W*.32,s?Math.PI:0,s?2*Math.PI:Math.PI,!!s);c.stroke();
    c.fillStyle='#f2f2ec';c.beginPath();c.arc(W/2,y+d*H*.15,3,0,7);c.fill()}});
  plano(x0,z0,x1,z1,yt,M(0xffffff,{map:tx,roughness:.95}),'futbito_sabaris');
  const cx=(x0+x1)/2;
  for(const s of[0,1]){const z=s?z1-.012:z0+.012,d=s?1:-1;   // portería de 3 x 2 m
   for(const e of[-1,1])pon(new THREE.CylinderGeometry(.0009,.0009,.05,6),BLA,cx+e*.021,yt+.025,z);caja(.044,.0018,.0018,BLA,cx,yt+.049,z);
   caja(.044,.05,.0004,RPO,cx,yt,z+d*.012);caja(.0004,.05,.012,RPO,cx-.021,yt,z+d*.006);caja(.0004,.05,.012,RPO,cx+.021,yt,z+d*.006)}
  rodea(x0,z0,x1,z1,yt,.13,[2]);
  for(const s of[-1,1])for(const f of[.2,.8]){const z=z0+l*f,x=s<0?x0-.006:x1+.006;foco(x,z,yt,s<0?0:Math.PI,.25)}}
 if(FENCE.p.length){const tx=lienzo(64,64,(c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#2c5a33';c.lineWidth=2.4;for(let k=-2;k<4;k++){c.beginPath();c.moveTo(k*W/2,0);c.lineTo(k*W/2+W,H);c.stroke();c.beginPath();c.moveTo(k*W/2+W,0);c.lineTo(k*W/2,H);c.stroke()}});
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(FENCE.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(FENCE.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,M(0xffffff,{map:tx,alphaTest:.35,transparent:false,side:THREE.DoubleSide,roughness:.6,metalness:.2}));mm.name='malla_sabaris';mm.castShadow=false;mm.receiveShadow=false;G.add(mm)}
 // ---------- piscinas: playa de losas claras, agua, vaso de gresite y hamacas ----------
 const AGUA=M(0x34a9d6,{roughness:.08,metalness:.15,emissive:0x0b3e5a,emissiveIntensity:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),GRE=M(0x8fd0e6,{roughness:.4});
 const piscina=(r,bor,nombre)=>{const[x0,z0,x1,z1,lo,hi]=r,yt=hi+.008,X0=x0-bor,X1=x1+bor,Z0=z0-bor,Z1=z1+bor;zocalo(X0,Z0,X1,Z1,lo-.012,yt,HOR2);
  const pl=new THREE.MeshStandardMaterial({color:0xddd6c6,roughness:.9}),T=[[X0,Z0,X1,z0],[X0,z1,X1,Z1],[X0,z0,x0,z1],[x1,z0,X1,z1]];
  for(const[a,b,c,d]of T)plano(a,b,c,d,yt,pl,'playa_'+nombre);
  // borde (albardilla) blanco alrededor del agua
  caja(x1-x0+.004,.0015,.003,BLA,(x0+x1)/2,yt,z0);caja(x1-x0+.004,.0015,.003,BLA,(x0+x1)/2,yt,z1);caja(.003,.0015,z1-z0,BLA,x0,yt,(z0+z1)/2);caja(.003,.0015,z1-z0,BLA,x1,yt,(z0+z1)/2);
  zocalo(x1,z0,x0,z1,yt-.03,yt,GRE);   // vaso (recorrido al revés: mira hacia dentro)
  const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,yt-.004,(z0+z1)/2);const m=new THREE.Mesh(g,AGUA);m.name='agua_'+nombre;m.receiveShadow=true;G.add(m);
  return yt};
 if(CL.piscina){const r=CL.piscina,yt=piscina(r,.024,'piscina_sabaris');const[x0,z0,x1,z1]=r;
  // corcheras y escalerilla
  for(const f of[.33,.66])caja(x1-x0,.0008,.0012,ROJ,(x0+x1)/2,yt-.0042,z0+(z1-z0)*f);
  for(const e of[-.004,.004])pon(new THREE.TorusGeometry(.005,.0006,4,8,Math.PI),GRI,x1-.02+e,yt,z0+.0005,Math.PI/2);
  // hamacas blancas al norte del agua
  for(let k=0;k<6;k++){const x=x0+.03+k*(x1-x0-.06)/5,z=z0-.014;caja(.007,.0025,.022,BLA,x,yt+.002,z);const g=new THREE.BoxGeometry(.007,.0018,.009);g.rotateX(.7);pon(g,BLA,x,yt+.008,z-.008)}
  // sombrillas
  for(const f of[.25,.75]){const x=x0+(x1-x0)*f,z=z1+.016;pon(new THREE.CylinderGeometry(.0006,.0006,.05,5),NEG,x,yt+.025,z);pon(new THREE.ConeGeometry(.016,.008,8),SOM[0],x,yt+.052,z)}
  // valla baja blanca alrededor de la zona de baño
  const ins=CL.infantil,X0=Math.min(x0,ins?ins[0]:x0)-.03,X1=x1+.03,Z0=Math.min(z0,ins?ins[1]:z0)-.03,Z1=z1+.03;
  const vb=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),a=Math.atan2(bz-az,bx-ax);caja(l,.022,.0012,M(0xf4f4f0,{transparent:true,opacity:.85,roughness:.5}),(ax+bx)/2,yt,(az+bz)/2,a);caja(l,.022,.003,INV,(ax+bx)/2,yt,(az+bz)/2,a,SOLID)};
  vb(X0,Z0,X1,Z0);vb(X1,Z0,X1,Z1);vb(X0,Z0,X0,Z1)}
 if(CL.infantil)piscina(CL.infantil,.012,'infantil_sabaris');
 // ---------- edificio social: rojo almagre, teja, buhardillas, galería acristalada verde, terraza y letrero ----------
 if(CL.casa){const[x0,z0,x1,z1,lo,hi]=CL.casa,yb=hi+.002,w=x1-x0,gal=.036,zf=z1-gal,l=zf-z0,cx=(x0+x1)/2,cz=(z0+zf)/2,HB=.09;
  zocalo(x0-.004,z0-.004,x1+.004,z1+.03,lo-.012,yb,HOR2);plano(x0-.004,z0-.004,x1+.004,z1+.03,yb,LOS,'losa_club_sabaris');
  caja(w,HB,l,ALM,cx,yb,cz,0,SOLID);
  // zócalo de granito
  caja(w+.002,.012,l+.002,M(0x9a948a,{roughness:.95}),cx,yb,cz);
  // ventanas con marco verde en los cuatro lados
  const ven=(x,z,ang,an=.018,al=.03,y0=.032)=>{caja(an+.005,al+.005,.0016,VER,x,yb+y0,z,ang);const L=LOC(x,z,ang);const[px,pz]=L(0,.0009);caja(an,al,.0016,VID,px,yb+y0+.0025,pz,ang)};
  for(let k=0;k<6;k++){const x=x0+.03+k*(w-.06)/5;ven(x,z0-.0008,0);if(k>0&&k<5)ven(x,z0-.0008,0,.014,.018,.064)}
  for(const s of[-1,1])for(let k=0;k<3;k++){const z=z0+.03+k*(l-.06)/2;ven(s<0?x0-.0008:x1+.0008,z,Math.PI/2)}
  // tejado a cuatro aguas con buhardillas
  {const ov=.008,W2=w/2+ov,L2=l/2+ov,h=.07,r=W2-L2,yy=yb+HB-.002,Pt=(u,v,y)=>[cx+u,y,cz+v],P=[];
   const A=Pt(-W2,-L2,yy),B=Pt(W2,-L2,yy),C_=Pt(W2,L2,yy),Dd=Pt(-W2,L2,yy),R1=Pt(-r,0,yy+h),R2=Pt(r,0,yy+h);
   for(const t of[[A,R2,B],[A,R1,R2],[C_,R1,Dd],[C_,R2,R1],[B,R2,C_],[Dd,R1,A],[A,B,C_],[A,C_,Dd]])P.push(...t[0],...t[1],...t[2]);
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();mete(SOLID,TEJ,g);
   for(const s of[-1,1])for(let k=0;k<3;k++){const x=x0+.07+k*(w-.14)/2,v=s*L2*.48,z=cz+v,yd=yy+h*(1-Math.abs(v)/L2)-.008;
    caja(.034,.026,.024,ALM,x,yd,z);caja(.022,.016,.0016,VER,x,yd+.004,z+s*.0122);caja(.017,.012,.0016,VID,x,yd+.006,z+s*.0128);pon(dosAguas(.042,.03,.014),TEJ,x,yd+.026,z,Math.PI/2)}
   // chimenea con el mástil de la antena
   const xc=x0+.05;caja(.014,.06,.014,ALM,xc,yy+.03,cz-.02);caja(.018,.004,.018,NEG,xc,yy+.09,cz-.02);pon(new THREE.CylinderGeometry(.0006,.0006,.12,4),GRI,xc+.01,yy+.12,cz-.02);
   for(const yv of[.15,.165])caja(.02,.0008,.0008,GRI,xc+.01,yy+yv,cz-.02,.6)}
  // galería acristalada en la fachada a la calle: montantes verdes, cristal y tejadillo de teja
  {const gx0=x0+.012,gx1=x1-.07,gw=gx1-gx0,gcx=(gx0+gx1)/2,gz=zf+gal/2,GH=.066;
   caja(gw,.012,gal,ALM,gcx,yb,gz);caja(gw,GH-.012,gal-.002,M(0x2a3a40,{roughness:.1,metalness:.3,transparent:true,opacity:.55}),gcx,yb+.012,gz);
   const n=Math.round(gw/.022);for(let k=0;k<=n;k++){const x=gx0+k*gw/n;caja(.0022,GH,.0022,VER,x,yb,z1-.001);if(k%2===0)caja(.0022,GH,.0022,VER,x,yb,zf+.001)}
   caja(gw,.0022,.0024,VER,gcx,yb+.012,z1-.001);caja(gw,.0024,.0024,VER,gcx,yb+GH-.0024,z1-.001);
   for(const s of[-1,1])for(let k=0;k<=2;k++)caja(.0022,GH,.0022,VER,s<0?gx0:gx1,yb,zf+k*gal/2);
   {const g=new THREE.BoxGeometry(gw+.012,.004,gal+.014);g.rotateX(-.28);pon(g,TEJ,gcx,yb+GH+.006,gz+.002)}}
  // puerta, letrero «MERES» y farolillos
  {const px=x1-.045;caja(.02,.05,.002,M(0x2b4a30,{roughness:.5}),px,yb,z1-gal-.0005);caja(.018,.046,.0016,VID,px,yb+.002,z1-gal-.0012);
   const tx=lienzo(256,64,(c,W,H)=>{c.fillStyle='#16181b';c.fillRect(0,0,W,H);c.fillStyle='#f1ede2';c.font='bold 44px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MERES',W/2,H/2+2)});
   const g=new THREE.PlaneGeometry(.04,.01);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.6}));m.position.set(px,yb+.062,z1-gal+.0012);m.name='letrero_meres';G.add(m)}
  // terraza con sombrillas, mesas y sillas
  for(let k=0;k<4;k++){const x=x0+.04+k*(w-.12)/3,z=z1+.016;pon(new THREE.CylinderGeometry(.0006,.0006,.05,5),NEG,x,yb+.025,z);
   pon(new THREE.ConeGeometry(.02,.009,8),SOM[k%2],x,yb+.0525,z);
   pon(new THREE.CylinderGeometry(.006,.006,.0012,10),BLA,x,yb+.018,z);pon(new THREE.CylinderGeometry(.0006,.0006,.018,4),NEG,x,yb+.009,z);
   for(const a of[0,1.6,3.2,4.7]){const sx=x+Math.cos(a)*.01,sz=z+Math.sin(a)*.01;caja(.005,.011,.005,NEG,sx,yb,sz,a)}}
  // contenedores de reciclaje en la esquina del aparcamiento: iglú verde, amarillo y azul
  {const x=x1+.035,z=z1+.012;const g=new THREE.SphereGeometry(.012,10,6,0,Math.PI*2,0,Math.PI/2);g.scale(1,1.6,1);pon(g,M(0x6aa84f,{roughness:.6}),x,yb,z);
   caja(.022,.03,.016,M(0xf0c419,{roughness:.6}),x+.026,yb,z,0,SOLID);caja(.022,.03,.016,M(0x2f6fb5,{roughness:.6}),x+.05,yb,z,0,SOLID)}
  SAB.club=[CL.casa[0],CL.casa[1]]}
 // ================= pradera central: tilos, plátanos, olivos y alguna palmera =================
 {const TRO=M(0x6b5a48,{roughness:1}),HO=[M(0x4f7d3a,{roughness:1,flatShading:true}),M(0x5c8a3f,{roughness:1,flatShading:true}),M(0x7b8a63,{roughness:1,flatShading:true})],PAL=M(0x5d7f3a,{roughness:.9,side:THREE.DoubleSide});
  for(const[x,z,y,t,s]of(window.__BNU_ON?[]:D.arboles||[])){if(t===3){const h=.14*s;pon(new THREE.CylinderGeometry(.0025,.0035,h,6),PTR,x,y+h/2,z);
    for(let k=0;k<8;k++){const a=k*Math.PI/4+rn()*.3,g=new THREE.ConeGeometry(.007,.05,3);g.rotateZ(Math.PI/2+.5);g.translate(.025,0,0);pon(g,PAL,x,y+h,z,a)}continue}
   const h=(t===2?.05:t===1?.11:.09)*s,r=(t===2?.025:t===1?.04:.034)*s,hm=HO[t===2?2:t===1?1:0];
   pon(new THREE.CylinderGeometry(r*.1,r*.15,h*.6,6),TRO,x,y+h*.3,z);
   for(let k=0;k<(LT?1:3);k++){const g=new THREE.IcosahedronGeometry(r*(k?.7:1),LT?0:1);g.scale(1,t===2?.7:.9,1);pon(g,hm,x+(k?(rn()-.5)*r:0),y+h*.6+r*.6+(k?r*.35:0),z+(k?(rn()-.5)*r:0))}}}
 // ================= farolas de báculo fino con luminaria rectangular =================
 {const FG=M(0x7d8186,{roughness:.5,metalness:.5}),LU=M(0xf6f2e6,{emissive:0xffe9c0,emissiveIntensity:.25,roughness:.4});
  for(const[x,z,y,a]of(window.__BNU_ON?[]:D.farolas||[])){pon(new THREE.CylinderGeometry(.0008,.0011,.11,5),FG,x,y+.055,z);const L=LOC(x,z,a),[px,pz]=L(.008,0);
   caja(.016,.0016,.0016,FG,(x+px)/2,y+.109,(z+pz)/2,a);caja(.012,.003,.0055,FG,px,y+.106,pz,a);caja(.01,.0008,.0045,LU,px,y+.1052,pz,a)}}
 // ---------- juntar por material ----------
 const junta=(P_,nombre,modo)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT&&mat.visible!==false;mm.receiveShadow=true;G.add(mm);
  if(modo)try{colaBVH(mm,modo==='piso')}catch(e){}}};
 junta(PARTS,'piezas_sabaris',null);
 root.add(G);junta(SOLID,'piezas_sabaris_solidas','solido');junta(PISO,'suelo_sabaris','piso');
 SAB.G=G;SAB.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(SAB.off||typeof DESTINOS==='undefined'||DESTINOS.some(d=>/Puente Romano/.test(d[0])))return;
 const f=d=>{const L=[],c=d.club||{};
  if(c.casa)L.push(['🎾 Club social Puente Romano (Sabarís, Baiona)',(c.casa[0]+c.casa[2])/2,c.casa[3]+.06]);
  L.push(['🏘️ Urbanización Puente Romano (Sabarís, Baiona)',-14.9,183.6]);DESTINOS.push(...L)};
 if(SAB.datos)f(SAB.datos);else fetch('sabaris_detalle.json').then(x=>x.json()).then(d=>{SAB.datos=SAB.datos||d;f(d)}).catch(()=>{})}catch(e){}},6500);
// ---------- fin de sabaris.js
