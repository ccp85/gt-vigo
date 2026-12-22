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
// Pasada de fachadas una a una (sabPiel, más abajo): cada casa de la urbanización con su tipo de fachada de Street View.
// Remate (con el núcleo rehecho, sabCierres): cierres de parcela de Street View (muro blanco con cancela, murete de
// mampostería con sebe o murete con forja al frente, sebe baja entre jardines y sebe alta al fondo) y césped en los jardines.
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
 const oculta=(x0,z0,x1,z1,y0,todo=false,re=null)=>{const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!(re||(todo?/^(edificios|piezas|zocalo)/:/^(edificios|piezas)/)).test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<x0||bb.min.x>x1||bb.max.z<z0||bb.min.z>z1)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3,den=(p)=>p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1;if(todo?(den(a)||den(b)||den(c)):(mx>x0&&mx<x1&&mz>z0&&mz<z1&&Math.max(a.y,b.y,c.y)>y0+.008)){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 const CL=D.club||{};let nq=0;
 for(const k of Object.keys(CL)){const[x0,z0,x1,z1,lo]=CL[k],m=k==='casa'?.02:.004;nq+=oculta(x0-m,z0-m,x1+m,z1+m,lo)}
 // con el núcleo rehecho (baionanucleo.js), el club está en su sitio real: fuera todo lo viejo del glb (casas, piezas y
 // zócalos) en su recuadro, que dejaba trozos de pared sueltos entre las pistas
 {const R_=Object.values(CL);if(window.__BNU_ON&&R_.length)nq+=oculta(Math.min(...R_.map(r=>r[0]))-.05,Math.min(...R_.map(r=>r[1]))-.05,Math.max(...R_.map(r=>r[2]))+.05,Math.max(...R_.map(r=>r[3]))+.05,-9,true)
  // y las aceras, calzadas y taludes viejos que asomaban por encima de las pistas y de la playa de las piscinas
  if(window.__BNU_ON)for(const k of['tenis','futbito','piscina','infantil'])if(CL[k]){const[x0,z0,x1,z1,lo,hi]=CL[k],m=k==='piscina'||k==='infantil'?.03:.01;nq+=oculta(x0-m,z0-m,x1+m,z1+m,hi-.004,false,/^(aceras|calzada|lineas|labio|faldon)/)}}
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
  const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,yt-.004,(z0+z1)/2);const m=new THREE.Mesh(g,AGUA);m.name='agua_'+nombre;m.receiveShadow=true;aguaPisc(m);G.add(m);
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
  for(const[x,z,y,t,s]of(window.__BNU_ON?[]:D.arboles||[])){if(t===3){const h=.14*s;if(arbPon(x,y,z,.045,h*1.18,'pa'))continue;pon(new THREE.CylinderGeometry(.0025,.0035,h,6),PTR,x,y+h/2,z);
    for(let k=0;k<8;k++){const a=k*Math.PI/4+rn()*.3,g=new THREE.ConeGeometry(.007,.05,3);g.rotateZ(Math.PI/2+.5);g.translate(.025,0,0);pon(g,PAL,x,y+h,z,a)}continue}
   const h=(t===2?.05:t===1?.11:.09)*s,r=(t===2?.025:t===1?.04:.034)*s,hm=HO[t===2?2:t===1?1:0];if(arbPon(x,y,z,r*1.2,h*.6+r*2,'fr',t===2?0x7b8a63:null))continue;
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
 SAB.G=G;SAB.ms=Math.round(performance.now()-t0);
 // los cierres y el césped, cuando ya estén las casas del IGN (baionanucleo.js)
 if(window.__BNU_ON&&(D.cierres||D.jardines)){const t1=performance.now(),va=()=>{if(!root.parent||SAB.root!==root)return;const E=window.__BNU&&__BNU.z['sabaris_nucleo.json'];
  if((!E||!E.G)&&performance.now()-t1<40000){setTimeout(va,700);return}try{sabCierres(root,G,D)}catch(e){console.warn('sabaris cierres',e);SAB.err=String(e)+' '+String(e.stack).slice(0,600)}};setTimeout(va,500)}}
// ---------- remate: cierres de parcela y césped de los jardines de Puente Romano (con el núcleo rehecho) ----------
// De Street View (herramientas/sabaris_fachadas_hornear.py): 1 muro blanco macizo con albardilla y cancela (Balcagia, Ponte
// Romana) · 2 murete de mampostería con sebe encima y cancelilla blanca (Abobriga, Estuciana) · 3 murete blanco con barandilla
// de forja · 4 sebe baja entre jardines · 5 sebe alta al fondo de los jardines; y césped en cada jardín (el suelo viejo de
// debajo salía gris). Se hace cuando ya están las casas del IGN, y la altura es la del suelo que se ve (un rayo hacia abajo
// contra el suelo del juego, el más cercano a la cota horneada), para que en las cuestas nada quede en el aire ni enterrado.
function sabCierres(root,G,D){const t0=performance.now(),LT=!!window.LITE;let rs=97;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const C3=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
 const rc=new THREE.Raycaster();const o_=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);
 const GR=(typeof GROUND!=='undefined'?GROUND:[]).filter(o=>{let p=o;while(p){if(p===G)return false;p=p.parent}return o.visible!==false});
 // arriba=false: el suelo más cercano a la cota horneada (a menos de 0,035); arriba=true: el más alto entre -0,03 y +0,08 de
 // ella (jardines y sebes: lo que se ve encima, como los taludes grises que dejaba el suelo viejo)
 let nr=0;const suelo=(x,z,ref,arriba=false)=>{let best=ref,bd=.035,bt=-1e9;for(const o of GR){let b=o.userData.bbw;if(!b){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b=o.userData.bbw=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)}
   if(x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z)continue;o_.set(x,b.max.y+.5,z);rc.set(o_,dn);rc.far=b.max.y-b.min.y+1;nr++;for(const h of rc.intersectObject(o,false)){const y=h.point.y,d=Math.abs(y-ref);if(arriba){if(y>ref-.03&&y<ref+.08&&y>bt)bt=y}else if(d<bd){bd=d;best=y}}}return arriba&&bt>-1e9?bt:best};
 const W=new Map(),wadd=(mat,pos,col)=>{let a=W.get(mat);if(!a)W.set(mat,a={p:[],c:[]});a.p.push(...pos);for(let i=0;i<pos.length/3;i++)a.c.push(...col)};
 const tramo=(ax,az,ay,bx,bz,by,e,h,y0,mat,col)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<1e-4)return;const nx=-dz/l*e/2,nz=dx/l*e/2;
  const a0=ay+y0,b0=by+y0,a1=ay+y0+h,b1=by+y0+h;
  const P=[[ax+nx,a0,az+nz],[bx+nx,b0,bz+nz],[bx+nx,b1,bz+nz],[ax+nx,a1,az+nz],[ax-nx,a0,az-nz],[bx-nx,b0,bz-nz],[bx-nx,b1,bz-nz],[ax-nx,a1,az-nz]];
  const F=[[0,1,2,3],[5,4,7,6],[3,2,6,7],[4,0,3,7],[1,5,6,2]];const out=[];for(const[a,b,c,d]of F)out.push(...P[a],...P[b],...P[c],...P[a],...P[c],...P[d]);wadd(mat,out,col)};
 const mMu=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.85}),mSe=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1});
 try{if(typeof recorteVista==='function')recorteVista(mSe);if(typeof hojas==='function')hojas(mSe)}catch(e){}
 const SE=['#365f2e','#3f6b35','#2f5729','#46743a'].map(C3),MAM=C3('#8e877b'),ALB2=C3('#d7d3ca'),CAN=C3('#e2e2dc'),FOR=C3('#1f2124'),BL0=C3('#f1efe9');
 const sub=(ax,az,ay,bx,bz,by,t0,t1)=>[ax+(bx-ax)*t0,az+(bz-az)*t0,ay+(by-ay)*t0,ax+(bx-ax)*t1,az+(bz-az)*t1,ay+(by-ay)*t1];
 let ns=0;
 for(const[ax,az,ay0,bx,bz,by0,t,c]of D.cierres||[]){const ay=suelo(ax,az,ay0,t>3),by=suelo(bx,bz,by0,t>3),L=Math.hypot(bx-ax,bz-az),s=SE[(rn()*4)|0],g0=.5-.016/L,g1=.5+.016/L;
  if(t===1){tramo(ax,az,ay,bx,bz,by,.011,.036,-.004,mMu,BL0);tramo(ax,az,ay,bx,bz,by,.014,.003,.032,mMu,ALB2);
   if(c&&L>.045){const[p,q,r,u,v,w]=sub(ax,az,ay,bx,bz,by,g0,g1);tramo(p,q,r,u,v,w,.0135,.03,-.002,mMu,CAN)}
   if(rn()<.35)tramo(ax,az,ay,bx,bz,by,.012,.022,.035,mSe,s)}
  else if(t===2){tramo(ax,az,ay,bx,bz,by,.013,.018,-.004,mMu,MAM);tramo(ax,az,ay,bx,bz,by,.014,.026,.014,mSe,s);
   if(c&&L>.045){const[p,q,r,u,v,w]=sub(ax,az,ay,bx,bz,by,.5-.007/L,.5+.007/L);tramo(p,q,r,u,v,w,.015,.03,-.002,mMu,BL0)}}
  else if(t===3){tramo(ax,az,ay,bx,bz,by,.011,.015,-.004,mMu,BL0);tramo(ax,az,ay,bx,bz,by,.0022,.018,.011,mMu,FOR);if(rn()<.6)tramo(ax,az,ay,bx,bz,by,.012,.03,.008,mSe,s)}
  else if(t===4)tramo(ax,az,ay,bx,bz,by,.009,.026,-.004,mSe,s);
  else tramo(ax,az,ay,bx,bz,by,.014,.046,-.004,mSe,s);ns++}
 for(const[mat,a]of W){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(a.c,3));
  if(mat===mSe)g.setAttribute('hoja',new THREE.BufferAttribute(new Float32Array(a.p.length/3).fill(1),1));g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.name=mat===mSe?'sebes_parcelas_sabaris':'muros_parcelas_sabaris';m.castShadow=!LT;m.receiveShadow=true;m.userData.plano=1;G.add(m);if(mat===mMu)try{colaBVH(m,false)}catch(e){}}
 // césped de los jardines, siguiendo el suelo en una rejilla de 3 x 3
 {const P=[],Cc=[],VE=['#5e8f3e','#679a44','#577f39','#6f9a48'].map(C3),N=LT?2:3;
  for(const q of D.jardines||[]){const col=VE[(rn()*4)|0],V=[];
   for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const u=i/N,v=j/N,bl=(a,b,c,d)=>(1-v)*((1-u)*a+u*b)+v*((1-u)*d+u*c),x=bl(q[0],q[2],q[4],q[6]),z=bl(q[1],q[3],q[5],q[7]),ye=bl(q[8],q[9],q[10],q[11]);V.push([x,suelo(x,z,ye,true)+.0022,z])}
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=V[j*(N+1)+i],b=V[j*(N+1)+i+1],c=V[(j+1)*(N+1)+i+1],d=V[(j+1)*(N+1)+i];
    const up=(p,q2,r2)=>(q2[2]-p[2])*(r2[0]-p[0])-(q2[0]-p[0])*(r2[2]-p[2]);   // componente y de la normal (q-p)×(r-p)
    for(const[t0,t1,t2]of[[a,b,c],[a,c,d]]){const tr=up(t0,t1,t2)>0?[t0,t1,t2]:[t0,t2,t1];for(const p_ of tr){P.push(...p_);Cc.push(...col)}}}}
  if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.computeVertexNormals();
   const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.name='cesped_jardines_sabaris';m.receiveShadow=true;m.userData.plano=1;G.add(m);SAB.jardines=P.length/18}}
 SAB.cierres=ns;SAB.rayos=nr;SAB.msCierres=Math.round(performance.now()-t0)}
// ---------- pasada de fachadas una a una: pieles de las casas de Puente Romano (sabPiel, desde baionanucleo.js) ----------
// Cada casa de la urbanización trae en sabaris_nucleo.json su tipo de fachada ('fa', herramientas/sabaris_fachadas_hornear.py)
// sacado de Street View (junio de 2026); baionanucleo.js llama a sabPiel para cada pared en vez de poner sus ventanas
// genéricas. Una casa es un tramo de ~6,5 m (una textura de 256 px de ancho) y cada planta, 256 px de alto; donde la
// textura es transparente se ve el color de la casa (el de su hilera), y lo demás (carpinterías, teja, forja, zócalo) va
// con su color. Las casas vecinas alternan la puerta a izquierda y derecha.
//  1 · visera de teja: ventanas blancas con cuarterones bajo viseras de teja que las envuelven; porche con puerta y
//      ventana en el bajo, y tejaroz corrido de teja (en relieve) entre el bajo y la planta.
//  2 · mansarda: bajo blanco con puerta y ventana; la planta, un faldón de teja muy inclinado que vuela sobre el bajo,
//      con una buhardilla de marco blanco.
//  3 · balcones de forja: puertas balconeras con balcón de losa y barandilla de forja negra (en relieve).
//  4 · bloque de sillería clara con ventanas blancas y persianas.
const SABP={};
function sabPielIni(){if(SABP.m)return SABP.m;
 const TX=(f)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=256;const g=cv.getContext('2d');g.clearRect(0,0,256,256);f(g);
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const X=m=>m*39.4,Y=m=>256-m*85.3;          // metros de la casa (6,5 m de ancho, 3 m de alto) a píxeles; y desde abajo
 const R=(g,c,x0,y0,x1,y1)=>{g.fillStyle=c;g.fillRect(X(x0),Y(y1),X(x1)-X(x0),Y(y0)-Y(y1))};
 // ventana de carpintería blanca: cx centro, s antepecho, w ancho, h alto (m); cua: cuarterones; per: persiana medio bajada
 const ven=(g,cx,s,w,h,cua=true,per=false,marco='#f6f5f1')=>{R(g,marco,cx-w/2,s,cx+w/2,s+h);R(g,'#2d3842',cx-w/2+.07,s+.07,cx+w/2-.07,s+h-.07);
  g.fillStyle='rgba(175,200,220,.38)';g.fillRect(X(cx-w/2+.1),Y(s+h-.1),X(w*.35)-X(0),Y(0)-Y(h-.2));
  R(g,marco,cx-.03,s+.07,cx+.03,s+h-.07);
  if(cua){for(const f of[1/3,2/3])R(g,marco,cx-w/2+.07,s+h*f-.015,cx+w/2-.07,s+h*f+.015);for(const f of[.25,.75])R(g,marco,cx-w/2+(w)*f-.015,s+.07,cx-w/2+(w)*f+.015,s+h-.07)}
  if(per)R(g,'#e9e6df',cx-w/2+.07,s+h*.6,cx+w/2-.07,s+h-.07);
  R(g,'#cfcabf',cx-w/2-.08,s-.07,cx+w/2+.08,s)};
 const puerta=(g,cx,w,h,c='#f3f2ee')=>{R(g,'#e2ded5',cx-w/2-.08,0,cx+w/2+.08,h+.08);R(g,c,cx-w/2,0,cx+w/2,h);R(g,'#2d3842',cx-w/2+.15,h*.55,cx+w/2-.15,h-.15);
  g.fillStyle='rgba(175,200,220,.35)';g.fillRect(X(cx-w/2+.17),Y(h-.17),X(.2)-X(0),Y(0)-Y(h*.4-.3));R(g,'#b9b2a4',cx+w/2-.2,1.0,cx+w/2-.12,1.06)};
 const teja=(g,x0,y0,x1,y1)=>{R(g,'#b4593a',x0,y0,x1,y1);let r_=0;for(let y=y0;y<y1;y+=.16,r_++){R(g,r_%2?'#a24f33':'#c0653f',x0,y,x1,y+.12);for(let x=x0+(r_%2?.1:0);x<x1;x+=.2)R(g,'rgba(60,20,10,.35)',x,y,x+.025,y+.16)}};   // como la teja de baionanucleo
 const zocalo=(g,c='#b9b4aa')=>{R(g,c,0,0,6.5,.32);R(g,'rgba(0,0,0,.12)',0,.3,6.5,.33)};
 // texturas
 const T={};
 T.Bb=TX(g=>{zocalo(g);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(X(.4),Y(2.7),X(2.9)-X(.4),Y(.32)-Y(2.7));puerta(g,1.55,1.0,2.25);ven(g,4.6,.9,1.6,1.35,true)});
 T.Bp=TX(g=>{for(const cx of[1.65,4.8]){const w=1.25,s=.85,h=1.3;g.fillStyle='#bd6340';g.beginPath();g.moveTo(X(cx-w/2-.35),Y(s-.05));g.lineTo(X(cx-w/2-.35),Y(s+h+.15));g.lineTo(X(cx-w/2-.05),Y(s+h+.62));
   g.lineTo(X(cx+w/2+.05),Y(s+h+.62));g.lineTo(X(cx+w/2+.35),Y(s+h+.15));g.lineTo(X(cx+w/2+.35),Y(s-.05));g.closePath();g.fill();g.save();g.clip();
   for(let y=s-.05;y<s+h+.65;y+=.13){g.fillStyle='rgba(120,45,25,.3)';g.fillRect(0,Y(y+.03),256,Y(y)-Y(y+.03))}g.restore();ven(g,cx,s,w,h,true)}});
 T.Ab=TX(g=>{zocalo(g,'#9e968a');puerta(g,1.5,1.0,2.25);ven(g,4.5,.95,1.4,1.3,false,true);R(g,'rgba(0,0,0,.18)',0,2.85,6.5,3)});
 T.Ap=TX(g=>{teja(g,0,0,6.5,3);R(g,'#8c3f2a',0,0,6.5,.08);const cx=3.25,w=2.1;R(g,'#f3f1ec',cx-w/2,.3,cx+w/2,2.1);ven(g,cx,.45,w-.4,1.4,false);
  g.fillStyle='#9d4a31';g.beginPath();g.moveTo(X(cx-w/2-.2),Y(2.05));g.lineTo(X(cx),Y(2.7));g.lineTo(X(cx+w/2+.2),Y(2.05));g.closePath();g.fill()});
 T.Cb=TX(g=>{zocalo(g,'#a39c8f');puerta(g,1.6,1.0,2.25,'#6b4a30');ven(g,4.7,.9,1.5,1.35,false,true)});
 T.Cp=TX(g=>{for(const cx of[1.65,4.85]){R(g,'#f4f2ed',cx-.62,.05,cx+.62,2.3);R(g,'#2d3842',cx-.52,.12,cx+.52,2.2);R(g,'#f4f2ed',cx-.03,.12,cx+.03,2.2);
   g.fillStyle='rgba(175,200,220,.35)';g.fillRect(X(cx-.48),Y(2.15),X(.3)-X(0),Y(0)-Y(1.6));R(g,'#e9e6df',cx-.52,1.75,cx+.52,2.2)}});
 T.Dp=TX(g=>{R(g,'#cfc6b4',0,0,6.5,3);for(let r=0;r<10;r++)for(let k=0;k<9;k++){const v=188+((r*7+k*13)%28);g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.fillRect(X(k*.75+(r%2)*.37-.37)+1,Y(r*.3+.3)+1,X(.72)-X(0),Y(0)-Y(.27))}
  for(const cx of[1.65,4.85])ven(g,cx,.9,1.3,1.35,false,true)});
 T.Db=TX(g=>{g.drawImage(T.Dp.image,0,0);zocalo(g,'#8f887c')});
 T.Ps=TX(g=>{for(const cx of[1.65,4.85])ven(g,cx,.9,1.25,1.3,true)});
 T.La=TX(g=>{ven(g,3.25,1.0,.9,1.1,false)});
 T.forja=TX(g=>{g.fillStyle='#1d1f22';const y0=0,y1=1.0;R(g,'#1d1f22',0,y1-.05,6.5,y1);R(g,'#1d1f22',0,.02,6.5,.07);for(let x=.06;x<6.5;x+=.12)R(g,'#1d1f22',x,.02,x+.025,y1);
  for(let x=.5;x<6.5;x+=1.2){g.strokeStyle='#1d1f22';g.lineWidth=2;g.beginPath();g.arc(X(x),Y(.55),9,0,7);g.stroke()}});
 // carpinterías y teja con su color; lo transparente, del color de la casa (color de vértice)
 const MX=t=>{const m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.88});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec4 skT=texture2D(map,vMapUv);').replace('#include <color_fragment>','diffuseColor.rgb=mix(vColor.rgb,skT.rgb,skT.a);')};
  m.customProgramCacheKey=()=>'sabPiel';return m};
 const M={};for(const k of['Bb','Bp','Ab','Ap','Cb','Cp','Db','Dp','Ps','La'])M[k]=MX(T[k]);
 M.losa=new THREE.MeshStandardMaterial({color:0xeeeae2,roughness:.8});
 M.forja=new THREE.MeshStandardMaterial({map:T.forja,alphaTest:.5,side:THREE.DoubleSide,roughness:.6,metalness:.3});
 SABP.m=M;SABP.n=0;return M}
function sabPielMats(){if(SAB.off)return[];const M=sabPielIni();return['Bb','Bp','Ab','Ap','Cb','Cp','Db','Dp','Ps','La'].map(k=>M[k])}
function sabPiel(fa,quad,x0,z0,x1,z1,y0,nf,FH,col,nrm,L,MTEJ){if(SAB.off||!fa)return false;const M=sabPielIni();
 const lado=L<.05,nh=lado?1:Math.max(1,Math.round(L/.071)),n2=Math.max(1,nf),W1=[1,1,1];
 const P=(t,y,o=0)=>[x0+(x1-x0)*t+nrm[0]*o,y,z0+(z1-z0)*t+nrm[2]*o];
 const uvw=p=>[p[0]/.03,p[2]/.03+p[1]/.03];
 for(let f=0;f<n2;f++){const yb=y0+f*FH,yt=yb+FH,ult=f===n2-1&&n2>1;
  const m=lado?M.La:f===0?(fa===1?M.Bb:fa===2?M.Ab:fa===3?M.Cb:M.Db):fa===1?M.Bp:fa===2?(ult?M.Ap:M.Ps):fa===3?M.Cp:M.Dp;
  for(let k=0;k<nh;k++){const t0=k/nh,t1=(k+1)/nh,fl=(k+(SABP.n&1))%2,u0=fl?1:0,u1=fl?0:1;
   if(m===M.Ap){// faldón de mansarda: abajo vuela 7 mm sobre el bajo; debajo, el alero blanco
    const o=.007,A=P(t0,yb,o),B=P(t1,yb,o),C=P(t1,yt),Dd=P(t0,yt);quad(m,A,B,C,Dd,[u0,0],[u1,0],[u1,1],[u0,1],col,[nrm[0]*.99,.09,nrm[2]*.99]);
    quad(M.losa,P(t0,yb),P(t1,yb),P(t1,yb,o),P(t0,yb,o),[0,0],[1,0],[1,1],[0,1],W1,[0,-1,0])}
   else quad(m,P(t0,yb),P(t1,yb),P(t1,yt),P(t0,yt),[u0,0],[u1,0],[u1,1],[u0,1],col,nrm)}
  if(lado)continue;
  // tejaroz corrido de teja entre el bajo y la planta
  if(fa===1&&f===0&&n2>1){const o=.0075,A=P(0,yt-.005,o),B=P(1,yt-.005,o),C=P(1,yt+.009),Dd=P(0,yt+.009);quad(MTEJ,A,B,C,Dd,uvw(A),uvw(B),uvw(C),uvw(Dd),W1,[nrm[0]*.55,.83,nrm[2]*.55])}
  // balcones de forja: losa en vuelo y barandilla
  if(fa===3&&f>0)for(let k=0;k<nh;k++){const t0=k/nh+.05/nh,t1=(k+1)/nh-.05/nh,o=.0065;
   quad(M.losa,P(t0,yb+.002),P(t1,yb+.002),P(t1,yb+.002,o),P(t0,yb+.002,o),[0,0],[1,0],[1,1],[0,1],W1,[0,1,0]);
   quad(M.losa,P(t0,yb-.001,o),P(t1,yb-.001,o),P(t1,yb+.002,o),P(t0,yb+.002,o),[0,0],[1,0],[1,1],[0,1],W1,nrm);
   quad(M.forja,P(t0,yb+.002,o),P(t1,yb+.002,o),P(t1,yb+.027,o),P(t0,yb+.027,o),[0,0],[1,0],[1,1/3],[0,1/3],W1,nrm)}}
 SABP.n++;return true}
// ---------- fin de la piel de Puente Romano
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(SAB.off||typeof DESTINOS==='undefined'||DESTINOS.some(d=>/Puente Romano/.test(d[0])))return;
 const f=d=>{const L=[],c=d.club||{};
  if(c.casa)L.push(['🎾 Club social Puente Romano (Sabarís, Baiona)',(c.casa[0]+c.casa[2])/2,c.casa[3]+.06]);
  L.push(['🏘️ Urbanización Puente Romano (Sabarís, Baiona)',-14.9,183.6]);DESTINOS.push(...L)};
 if(SAB.datos)f(SAB.datos);else fetch('sabaris_detalle.json').then(x=>x.json()).then(d=>{SAB.datos=SAB.datos||d;f(d)}).catch(()=>{})}catch(e){}},6500);
// ---------- fin de sabaris.js
