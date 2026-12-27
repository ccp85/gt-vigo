// ---------- Rúa de Urzáiz y Rúa Colón (urzaizcolon.js)
// De Porta do Sol a Vialia por Urzáiz y de Urzáiz al Areal por Colón, con Street View (2025-2026) de referencia. Vale para el
// mundo abierto y para el reparto de Navidad (el encendido de luces pasa por las dos calles).
//  1) CASAS: granito dorado y gris en Urzáiz y Colón alto, travertino y hormigón claro en Colón bajo (uzcColor, gancho en
//     subeMalla). Los bloques que venían de galería blanca de arriba abajo, sin bajos, pasan a fachada normal (uzcGaleria):
//     así edificios.js les pone portales, escaparates, balcones y ventanas encendidas.
//  2) REMATES: coronas de piedra con pináculos en el alero y miradores de hierro negro, con luz dentro de noche.
//  3) CALLE: farolas de fundición de tres faroles, jardineras de boj y begonias y olivos en cajón (Urzáiz bajo y Colón alto),
//     laureles de bola (Urzáiz alto), palmeras y bancos (Colón bajo). Losas de granito en las páginas sin suelo realista.
//  4) NOCHE: charco de luz bajo cada farola y luz de los escaparates en la acera.
// ?urzaizcolon=0 o window.__UZC_OFF=true lo quitan; estado en window.__UZC.
const UZC={t:0,n:{},err:null,cas:0,G:[]};window.__UZC=UZC;
try{if(new URLSearchParams(location.search).get('urzaizcolon')==='0')window.__UZC_OFF=true}catch(e){}
const UZC_S=[
 {id:'UB',tipo:'jar',L:[[93.46,20.19],[93.639,20.405],[94.569,20.759],[96.489,21.425],[96.93,21.56]]},
 {id:'UA',tipo:'lau',L:[[97.56,21.895],[99.31,22.464],[100.148,22.71],[100.503,22.842],[102.15,23.353]]},
 {id:'CA',tipo:'jar',L:[[93.32,19.97],[93.241,19.817],[93.128,18.396],[93.092,17.76]]},
 {id:'CB',tipo:'pal',L:[[93.083,17.48],[93.053,15.3]]},
 {id:'PS',tipo:'pol',L:[[88.0,17.93],[88.167,17.958],[89.104,18.115],[89.879,18.192],[90.059,18.173],[93.0,17.64]]},
 // la Alameda (los dos lados de la Praza de Compostela) y la Rúa do Areal: calle y luz; las casas y el parque, en alameda.js
 {id:'AN',tipo:'ala',L:[[88.85,15.325],[92.9,14.695]]},{id:'AS',tipo:'ala',L:[[88.85,16.075],[90.9,15.65],[92.9,15.235]]},
 {id:'R1',tipo:'are',L:[[93.15,15.18],[94.35,15.0]]},{id:'R2',tipo:'are',L:[[94.75,14.955],[96.35,14.69]]},
 {id:'R3',tipo:'are',L:[[97.0,14.87],[98.2,14.97],[99.5,15.07],[100.1,15.07],[102.15,14.8]]},{id:'R4',tipo:'are',L:[[102.3,14.775],[103.0,14.67],[103.5,14.48],[105.45,13.155]]},
 // Rúa de García Barbón, de Colón a la Ronda de Don Bosco: naranjos, boj, farolas y luz; las casas, en garciabarbon.js
 {id:'G1',tipo:'nar',L:[[93.391,17.695],[95.034,17.991],[95.502,18.051],[96.756,18.255],[97.162,18.288],[97.628,18.28],[98.215,18.181]]},{id:'G2',tipo:'nar',L:[[98.215,18.181],[102.071,17.391],[102.407,17.295],[102.524,17.247]]},
 {id:'G3',tipo:'nar',L:[[102.524,17.247],[102.763,17.11],[103.767,16.312],[103.997,16.149],[104.242,15.955],[105.692,14.762],[105.99,14.493],[106.445,14.118],[106.657,13.836]]},
 // Rúa do Progreso y Ronda de Don Bosco: calle, luz y color de lo que no lleva ficha; las casas y los singulares, en progreso.js
 {id:'P1',tipo:'pro',L:[[86.939,21.086],[88.424,21.089],[90.565,21.031],[91.153,21.017],[92.235,21.336]]},
 {id:'P2',tipo:'don',L:[[87.307,22.184],[88.644,22.08],[88.947,22.073],[91.132,21.985],[91.634,21.946],[91.705,21.905],[92.051,21.624],[92.483,20.917],[92.824,20.24]]}];   // Policarpo Sanz: solo calle y luz; las casas, en policarpofach.js
function uzcDist(x,z){let b=9,id=null;for(const S of UZC_S)for(let i=1;i<S.L.length;i++){const a=S.L[i-1],c=S.L[i],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d<b){b=d;id=S.id}}return[b,id]}
const uzcAla=(x,z)=>x>88.7&&x<106&&z>12.9&&z<16.3&&z<16.55-(x-88.7)*.2+Math.max(0,x-94)*.17-Math.max(0,x-103)*.45&&z>14.8-(x-88.7)*.19+Math.max(0,x-94)*.19-Math.max(0,x-103)*.5;
const uzcGar=(x,z)=>x>93.3&&x<106.9&&Math.abs(z-(x<98.2?17.73+(x-93.4)*.115:x<102.5?18.18-(x-98.2)*.217:17.25-(x-102.5)*.823))<.62;
const uzcPro=(x,z)=>x>86.9&&x<92.95&&z>20.35&&z<22.5&&/^P[12]$/.test(uzcDist(x,z)[1])&&uzcDist(x,z)[0]<.62;
const uzcEn=(x,z)=>uzcPro(x,z)||x>92.2&&x<102.8&&z>14.8&&z<24.4||x>87.7&&x<=92.2&&z>17.2&&z<18.7||uzcAla(x,z)||uzcGar(x,z),uzcH=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
// [prob. acumulada, r, g, b, tipo] (2 enlucido o aplacado, 3 sillería)
const UZC_P={jar:[[.44,.86,.79,.66,3],[.66,.77,.74,.67,3],[.78,.68,.63,.54,3],[.90,.90,.87,.80,2],[1.01,.87,.80,.66,2]],
 lau:[[.38,.76,.73,.67,3],[.58,.85,.79,.67,3],[.74,.91,.86,.74,2],[.90,.91,.90,.86,2],[1.01,.67,.62,.54,3]],
 pol:[[.7,.82,.77,.67,3],[1.01,.86,.83,.76,2]],
 ala:[[.42,.79,.77,.72,3],[.66,.84,.79,.68,3],[.84,.89,.88,.84,2],[1.01,.86,.80,.70,2]],
 are:[[.26,.74,.70,.62,3],[.50,.78,.76,.72,2],[.74,.85,.80,.71,2],[.88,.72,.66,.60,2],[1.01,.90,.89,.86,2]],
 nar:[[.3,.86,.80,.69,2],[.5,.80,.79,.76,2],[.75,.90,.88,.83,2],[1.01,.78,.72,.61,3]],
 pro:[[.40,.78,.72,.62,3],[.62,.85,.80,.70,3],[.78,.68,.61,.51,3],[.92,.90,.88,.83,2],[1.01,.80,.79,.77,2]],
 don:[[.42,.76,.69,.58,3],[.62,.83,.78,.68,3],[.76,.67,.61,.52,3],[.92,.89,.87,.81,2],[1.01,.78,.77,.75,2]],
 pal:[[.34,.84,.77,.70,2],[.60,.85,.79,.67,3],[.82,.76,.75,.72,2],[1.01,.90,.88,.83,2]]};
function uzcCerca(gx,gz,pts,lejos=.95){if(window.__UZC_OFF||!uzcEn(gx,gz))return null;const c=uzcDist(gx,gz);if(c[0]>lejos)return null;let m=c[0]-.12,id=c[1];for(const q of pts){const d=uzcDist(q[0],q[1]);if(d[0]<m){m=d[0];id=d[1]}if(m<.33)break}return m<.33?id:null}
function uzcColor(gx,gz,pts){const id=uzcCerca(gx,gz,pts);if(!id)return null;UZC.cas++;const S=UZC_S.find(s=>s.id===id),h=uzcH(gx,gz,1),c=UZC_P[S.tipo].find(q=>h<q[0]),v=.95+.09*uzcH(gx,gz,2);
 return[0,Math.min(1,c[1]*v),Math.min(1,c[2]*v),Math.min(1,c[3]*v),c[4]]}
// galerías azules, bandas de escaparate y balcones de la primera maqueta (piezas_1 a 12 de «centro») delante de estas casas: fuera
function uzcPiezas(rt){if(window.__UZC_OFF||rt.name!=='centro')return;const V=new THREE.Vector3();rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^piezas_([1-9]|1[0-2])$/.test(o.name)||o.userData.uzc)return;o.userData.uzc=1;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!ix)return;o.updateWorldMatrix(true,false);let n=0;
  for(let t=0;t<ix.count;t+=3){const a=ix.getX(t);V.fromBufferAttribute(p,a).applyMatrix4(o.matrixWorld);if(!uzcEn(V.x,V.z)||uzcDist(V.x,V.z)[0]>.36)continue;ix.setX(t+1,a);ix.setX(t+2,a);n++}if(n){ix.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}UZC.pie=(UZC.pie||0)+n}})}
// los edificios de «galería» de estas calles se sacan de su malla a otra igual con el material de fachada de bloque (mismo uv)
function uzcGaleria(rt){if(window.__UZC_OFF)return;const mb={},L=[];rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.material)return;const n=o.material.name||'',d=o.geometry.attributes.detC?1:0;if(/fachada_bloque/.test(n)&&o.material.userData.real&&!mb[d])mb[d]=o.material;if(/fachada_galeria/.test(n)&&!o.userData.uzc)L.push([o,d])});
 const V=new THREE.Vector3();for(const[o,d]of L){if(!mb[d])continue;o.userData.uzc=1;const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!ix||!g.attributes.uv)continue;if(!g.boundingBox)g.computeBoundingBox();o.updateWorldMatrix(true,false);const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<86.9||bb.min.x>106||bb.max.z<12.9||bb.min.z>24.4)continue;
  const n=pos.count,par=new Int32Array(n).map((_,i)=>i),fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};for(let t=0;t<ix.count;t+=3){const a=fd(ix.getX(t));par[fd(ix.getX(t+1))]=a;par[fd(ix.getX(t+2))]=a}
  const key=new Map();for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*2048)+','+Math.round(pos.getY(i)*2048)+','+Math.round(pos.getZ(i)*2048),j=key.get(k);if(j!==undefined)par[fd(i)]=fd(j);else key.set(k,i)}
  const C=new Map();for(let i=0;i<n;i++){const c=fd(i);let e=C.get(c);if(!e)C.set(c,e={x:0,z:0,n:0,p:[]});V.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);e.x+=V.x;e.z+=V.z;e.n++;if(e.p.length<240)e.p.push([V.x,V.z])}
  const si=new Set();for(const[c,e]of C)if(uzcCerca(e.x/e.n,e.z/e.n,e.p,1.7))si.add(c);if(!si.size)continue;
  const mp=new Map(),or=[],I=[];for(let t=0;t<ix.count;t+=3){const a=ix.getX(t);if(!si.has(fd(a)))continue;for(let k=0;k<3;k++){const v=ix.getX(t+k);let j=mp.get(v);if(j===undefined){mp.set(v,j=or.length);or.push(v)}I.push(j)}ix.setX(t+1,a);ix.setX(t+2,a)}
  ix.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}
  const q=new THREE.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],z=A.itemSize,F=new Float32Array(or.length*z);for(let i=0;i<or.length;i++)for(let c=0;c<z;c++)F[i*z+c]=A[['getX','getY','getZ','getW'][c]](or[i]);q.setAttribute(k,new THREE.BufferAttribute(F,z))}q.setIndex(I);
  const m=new THREE.Mesh(q,mb[d]);m.name=o.name+'_uzc';m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.matrixAutoUpdate=o.matrixAutoUpdate;m.matrix.copy(o.matrix);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.userData.uzc=1;o.parent.add(m);m.updateMatrixWorld(true);try{colaBVH(m,false)}catch(e){}UZC.gal=(UZC.gal||0)+si.size}}
// ---------- materiales
let UZC_M=null;
function uzcMats(){if(UZC_M)return UZC_M;let s=71;const rn=()=>(s=(s*16807)%2147483647)/2147483647,tx=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},S=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.85},o)),
  A=(t,c)=>new THREE.MeshBasicMaterial({map:t,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 // mirador de hierro: una planta de alto, cuatro hojas con cuarterones; el mapa de luz enciende unas sí y otras no
 const mir=luz=>tx(256,512,(x,W,H)=>{x.fillStyle=luz?'#000':'#17191b';x.fillRect(0,0,W,H);for(let f=0;f<2;f++){const Y=f*256,on=f===0;for(let i=0;i<4;i++){const X=10+i*61;if(luz){if(on){const g=x.createLinearGradient(0,Y+20,0,Y+190);g.addColorStop(0,'#ffd9a0');g.addColorStop(1,'#b87434');x.fillStyle=g;x.fillRect(X,Y+18,51,170)}}else{const g=x.createLinearGradient(0,Y+18,0,Y+188);g.addColorStop(0,'#8ea6b8');g.addColorStop(1,'#4d5f6c');x.fillStyle=g;x.fillRect(X,Y+18,51,170)}
    x.fillStyle=luz?'#000':'#17191b';x.fillRect(X+24,Y+18,3,170);for(const k of[50,104,150])x.fillRect(X,Y+k,51,3)}
   if(!luz){x.fillStyle='#24272a';x.fillRect(0,Y+196,W,60);x.strokeStyle='#3a3f44';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.arc(16+i*32,Y+226,12,0,7);x.stroke()}}}});
 const cha=tx(128,128,(x,n)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.62)');g.addColorStop(.6,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle='#000';x.fillRect(0,0,n,n);x.fillStyle=g;x.fillRect(0,0,n,n)});
 const esc=tx(16,64,(x,W,H)=>{const g=x.createLinearGradient(0,H,0,0);g.addColorStop(0,'#fff');g.addColorStop(.35,'#777');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,W,H)});esc.wrapS=esc.wrapT=cha.wrapS=cha.wrapT=THREE.ClampToEdgeWrapping;
 const mm=mir(false),ml=mir(true);
 return UZC_M={PIE:S({color:0xc9bda4}),PIO:S({color:0x9f9580}),BLA:S({color:0xecebe6,roughness:.6}),BCO:S({color:0xd9dbdc,roughness:.4,metalness:.4}),GRA:S({color:0x6d1f2b,roughness:.5,metalness:.3}),NAR:S({color:0xf08a1c,roughness:.6}),CAJ:S({color:0x53575a,roughness:.55,metalness:.3}),FUN:S({color:0x1d3a30,roughness:.45,metalness:.45}),HIE:S({color:0x17191b,roughness:.5,metalness:.4}),
  FAR:S({color:0xf6efdc,emissive:0xffd08a,emissiveIntensity:.15,roughness:.4}),MIR:S({map:mm,emissive:0xffffff,emissiveMap:ml,emissiveIntensity:0,roughness:.35,metalness:.15}),
  LOS:S({roughness:.9,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,map:tx(512,512,(x,n)=>{x.fillStyle='#8d877c';x.fillRect(0,0,n,n);for(let j=0;j<8;j++){const o=(j%2)*64;for(let i=-1;i<4;i++){const v=172+rn()*30|0;x.fillStyle=`rgb(${v},${v-5|0},${v-14|0})`;x.fillRect(i*128+o+2,j*64+2,124,60)}}for(let i=0;i<26000;i++){x.fillStyle=rn()<.5?'rgba(40,36,30,.12)':'rgba(255,255,255,.12)';x.fillRect(rn()*n,rn()*n,2,2)}})}),
  CHA:A(cha,0xffb45e),ESC:A(esc,0xffc27a),HAL:A(cha,0xffa850)}}
function uzcNoche(){if(!UZC_M)return;let n=0;try{n=CIELO.nf||0}catch(e){}let ap=1;try{if(LUZ.noche)ap=.15+.85*Math.min(1,LUZ.ilum||0)}catch(e){}   // en el encendido de luces, la ciudad empieza apagada
 const k=THREE.MathUtils.smoothstep(n,.15,.65)*ap,M=UZC_M;M.FAR.emissiveIntensity=.15+3.4*k;M.MIR.emissiveIntensity=.85*k;M.CHA.opacity=.95*k;M.ESC.opacity=.8*k;M.HAL.opacity=.38*k;
 for(const g of UZC.G){for(const o of g.userData.luz)o.visible=k>.01;const p=typeof driving!=='undefined'&&driving?[P.x,P.y]:[ctl.target.x,ctl.target.z];g.visible=Math.hypot(Math.max(g.userData.b[0]-p[0],0,p[0]-g.userData.b[2]),Math.max(g.userData.b[1]-p[1],0,p[1]-g.userData.b[3]))<7}}
setInterval(()=>{try{uzcNoche()}catch(e){}},700);
// farola de fundición: basa, fuste estriado, cruceta con volutas y tres faroles (el del centro, más alto)
// tipo 'ala', un solo farol grande, como las del borde de la Alameda; tipo 'are', báculo alto blanco con el pie granate de la Rúa do Areal
const UZC_F={};
function uzcFarola(tipo){const kt=tipo==='don'?'ala':tipo==='pro'?'are':tipo==='ala'||tipo==='are'?tipo:'tres';if(UZC_F[kt])return UZC_F[kt];if(kt==='are')return UZC_F.are=uzcBaculo();const F=[],K=[],LT=!!window.LITE,c=(a,b,h,x,y,z,n=8)=>F.push(pgbCil(a,b,h,x,y,z,n));c(.0064,.0072,.016,0,.008,0,8);c(.0046,.0062,.004,0,.018,0,8);c(.0034,.0044,.026,0,.033,0,8);c(.0044,.0036,.004,0,.048,0,8);c(.0015,.0025,.076,0,.088,0,8);c(.0032,.0018,.005,0,.1275,0,8);
 const far=(x,y)=>{c(.0024,.0010,.004,x,y-.0072,0,6);c(.0006,.0052,.005,x,y+.0078,0,6);c(.0002,.0008,.003,x,y+.0117,0,5);K.push(pgbCil(.0046,.0026,.0108,x,y,0,6))};far(0,.153);c(.0010,.0014,.016,0,.138,0,6);
 if(kt==='tres')for(const s of[-1,1]){far(s*.0225,.139);const t=(P,r)=>F.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0]*s,p[1],0))),LT?6:14,r,LT?3:5));t([[0,.118],[.007,.1155],[.013,.121],[.019,.1245],[.0225,.1305]],.0010);if(!LT)t([[.003,.128],[.009,.1275],[.012,.123],[.0095,.1195],[.0075,.1225],[.0095,.1245]],.0006)}
 const j=A=>mergeGeometries(A.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g}));if(kt==='ala')for(const g of[...F,...K])g.scale(1.12,.92,1.12);return UZC_F[kt]=[j(F),j(K)]}
function uzcBaculo(){const F=[],K=[],R=[],j=A=>mergeGeometries(A.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g}));
 F.push(pgbCil(.0011,.0021,.17,0,.155,0,8));R.push(pgbCil(.0022,.0028,.07,0,.035,0,8),pgbCil(.0042,.0046,.006,0,.003,0,8));{const g=pgbCaja(.0022,.0022,.034,0,.2405,.0155);F.push(g)}F.push(pgbCaja(.0062,.0026,.016,0,.2405,.036));K.push(pgbCaja(.005,.0008,.013,0,.2388,.036));return[j(F),j(K),j(R)]}
// ---------- montaje por tramos
function uzcChk(){if(window.__UZC_OFF||typeof MAPA==='undefined'||!MAPA)return;const t=performance.now();if(t-UZC.t<900)return;UZC.t=t;if(SUBE.cola.length||BVHQ.some(o=>o.userData.suelo))return;
 for(const S of UZC_S){if(S.hecha)continue;let L=0;for(let i=1;i<S.L.length;i++)L+=Math.hypot(S.L[i][0]-S.L[i-1][0],S.L[i][1]-S.L[i-1][1]);S.T=L;if(![.03,.5,.97].every(k=>{const[x,z]=vblEn(S.L,L*k);return(S.tipo==='don'?sueloRap(x,z):gvfCal(x,z))!=null}))continue;
  // con las casas de alrededor ya cargadas y sin cambios durante 2 s
  let n=0;for(const o of window.OBST||[])if(/^edificios/.test(o.name))n++;if(!n)continue;if(S.fir!==n&&(S.esp=(S.esp||0)+1)<25){S.fir=n;S.tf=t;continue}if(t-S.tf<2000)continue;
  S.hecha=1;try{uzcCrea(S)}catch(e){console.warn('urzaizcolon',S.id,e);UZC.err=S.id+' '+e+' '+String(e.stack).slice(0,500)}return}}
setInterval(()=>{try{uzcChk()}catch(e){}},1000);
// farolas de poste liso del mapa en estas dos calles: fuera (con su charco de luz)
function uzcLimpia(S){const M=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;scene.traverse(o=>{if(!o.isInstancedMesh||!/^(farolas|charcos)$/.test(o.name)||/extras/.test(o.parent&&o.parent.name||''))return;let ch=false;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M);const e=W.elements,x=e[12],z=e[14];if(!uzcEn(x,z)||e[0]===0&&e[5]===0)continue;const d=uzcDist(x,z);if(d[1]!==S.id||d[0]>.32)continue;o.setMatrixAt(i,Z);ch=true;n++}if(ch)o.instanceMatrix.needsUpdate=true});UZC.n.quitadas=(UZC.n.quitadas||0)+n}
// Sitios horneados con fuente/herramientas/urzaizcolon_hornear.js (rayos contra las mallas del juego): por tramo, F farolas, J
// jardineras, O olivos, L laureles, P palmeras y B bancos [x,y,z,giro,lado,largo]; f alturas del charco de cada farola (5 x 5);
// E escaparates [x,z,y,y a 1 m, dirección]; R paredes [x,z,y,x,z,y,alero,normal x,normal z]. En milésimas de unidad.
const UZC_D=/*DATOS*/{}/*FIN*/;
function uzcCrea(S){const t0=performance.now(),LT=!!window.LITE,M=uzcMats(),GM=gvfMats(),D=UZC_D[S.id]||{},G=new THREE.Group();G.name='urzaizcolon_'+S.id;const PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},CH=[],BO=[],N=UZC.n,mas=(k,v=1)=>{N[k]=(N[k]||0)+v};uzcLimpia(S);
 let sd=S.id.charCodeAt(0)*131+S.id.charCodeAt(1)*17;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,lee=(k,n,f)=>{const A=D[k]||[];for(let i=0;i+n<=A.length;i+=n)f(A.slice(i,i+n).map(v=>v/1000),i/n)};
 const sit=v=>{const ry=v[3];return{x:v[0],y:v[1],z:v[2],ry,l:v[4]*1000,lar:v[5],tx:Math.cos(ry),tz:-Math.sin(ry)}};
 const pz=(q,m,w,h,d,u,v,o)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(u,v,o);g.rotateY(q.ry);g.translate(q.x,q.y,q.z);add(m,g)};
 const arbol=(q,r,h,e,col,y0=0)=>{if(typeof arbPon==='function'&&arbPon(q.x,q.y+y0,q.z,r,h,e,col))return;add(GM.MAD,pgbCil(.0018,.0026,h*.7,q.x,q.y+y0+h*.35,q.z,5));const g=new THREE.IcosahedronGeometry(1,1);g.scale(r,e==='wa'?h*.12:h*.28,r);g.translate(q.x,q.y+y0+h*.78,q.z);add(GM.CES,g)};
 const FA=[];lee('F',6,v=>{const q=sit(v);FA.push(q);CH.push(pgbCaja(.008,.1,.008,q.x,q.y+.05,q.z));mas('farolas')});
 // jardinera: cajón gris, tierra con begonias y bolas de boj. En Policarpo Sanz, Urzáiz y Colón, a la escala de los coches (kj)
 const kj=/^(UB|UA|CA|PS)$/.test(S.id)?.68:1;
 lee('J',6,v=>{const q=sit(v),lar=q.lar;pz(q,M.CAJ,lar,.018*kj+.004,.022*kj,0,.009*kj-.002,0);pz(q,GM.CES,lar-.004,.002,.0185*kj,0,.0185*kj,0);{const g=new THREE.BoxGeometry(lar,.034*kj,.022*kj);g.rotateY(q.ry);g.translate(q.x,q.y+.012*kj,q.z);CH.push(g)}
  const n=Math.max(2,Math.round(lar/(.019*kj))),flor=(u,w,r,rz)=>{const g=new THREE.SphereGeometry(1,LT?6:9,LT?3:5,0,6.2832,0,1.571);g.scale(r,r*1.05,rz);g.translate(u,.0185*kj,w);g.rotateY(q.ry);g.translate(q.x,q.y,q.z);add(GM.FLO,g)};
  for(let i=0;i<n;i++){const u=-lar/2+(i+.5)*lar/n;if(S.tipo==='are'||S.tipo==='nar'||(S.tipo==='lau'?i%2===0:i%3!==1)){const r=(.0086+rn()*.003)*kj;BO.push([q.x+q.tx*u,q.y+.019*kj+r*.75,q.z+q.tz*u,r])}else flor(u,0,.0092*kj,.0092*kj);if(S.tipo!=='lau'&&S.tipo!=='are'&&S.tipo!=='nar'&&!LT&&i<n-1)flor(u+lar/n/2,.007*kj*q.l,.0068*kj,.0042*kj)}mas('jardineras')});
 // árbol en cajón: cajón de 1 m (por debajo de las ventanillas) y unos 3,5-4 m con la copa, medidos con la escala de los coches
 lee('O',6,v=>{const q=sit(v);pz(q,M.CAJ,.017,.015,.017,0,.0055,0);pz(q,GM.MAD,.0145,.002,.0145,0,.0125,0);CH.push(pgbCaja(.017,.045,.017,q.x,q.y+.0175,q.z,q.ry));arbol(q,.012+rn()*.003,.037+rn()*.007,'fr',rn()<.6?0x7f8f5c:0x6f8450,.011);mas('olivos')});
 lee('L',6,v=>{const q=sit(v);pz(q,M.PIO,.021,.002,.021,0,.001,0);CH.push(pgbCaja(.006,.08,.006,q.x,q.y+.04,q.z));if(S.tipo==='ala')arbol(q,.031+rn()*.006,.145+rn()*.03,'fr',rn()<.6?0x3c6428:0x4a6f2e);else if(S.tipo==='are')arbol(q,.029+rn()*.008,.13+rn()*.03,'fr',rn()<.5?0x7a9a48:0x5f8a3c);else if(S.tipo==='nar'){const r=.030+rn()*.006,h=.082+rn()*.014;arbol(q,r,h,'fr',rn()<.6?0x3f7028:0x4b7d2e);if(!LT)for(let i=0;i<11;i++){const a=i*2.4+rn(),e=-.45+1.1*(i/11)+rn()*.2,k=Math.cos(e)*r*.82,g=new THREE.IcosahedronGeometry(.0014,0);g.translate(q.x+Math.cos(a)*k,q.y+h*.70+Math.sin(e)*h*.24,q.z+Math.sin(a)*k);add(M.NAR,g)}}else if(S.tipo==='pro'||S.tipo==='don'){const g=D.G&&D.G.includes(Math.round(v[0]*1000));arbol(q,g?.044:.024+rn()*.004,g?.19:.105+rn()*.018,'fr',g?0x3f6a2a:rn()<.5?0x5d8a38:0x4c7a30)}else arbol(q,.024+rn()*.005,.115+rn()*.02,'fr',rn()<.5?0x4d7a30:0x5b8a37);mas('laureles')});
 lee('P',6,v=>{const q=sit(v);pz(q,M.PIO,.026,.003,.026,0,.001,0);CH.push(pgbCaja(.009,.12,.009,q.x,q.y+.06,q.z));arbol(q,.046+rn()*.006,.21+rn()*.05,'wa',null);mas('palmeras')});
 lee('B',6,v=>{const q=sit(v),MD=S.tipo==='pol'?M.BLA:GM.MAD;for(const o of[-.0055,0,.0055])pz(q,MD,.046,.0014,.0042,0,.0115,o);for(const y of[.0165,.0225])pz(q,MD,.046,.0042,.0014,0,y,.0085*q.l);for(const u of[-.018,.018])pz(q,GM.NEG,.002,.011,.015,u,.0055,0);mas('bancos')});
 if(!(typeof ucfOn==='function'&&ucfOn()&&/^([UC][AB]|G\d)$/.test(S.id)))lee('R',9,v=>uzcRemate(v,add,M,mas,LT));   // con fachadas una a una (urzcolonfach.js), cada casa trae su remate
 // ---- luces en el suelo
 const luz=[],mk=(P,U,I,m)=>{if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.renderOrder=2;o.visible=false;o.name='uzc_luz';o.userData.cha=1;luz.push(o);G.add(o)};
 {const P=[],U=[],I=[],r=.23,f=D.f||[];FA.forEach((q,k)=>{const b=P.length/3;for(let j=0;j<5;j++)for(let i=0;i<5;i++){P.push(q.x+(i/2-1)*r,f[k*25+j*5+i]/1000+.0035,q.z+(j/2-1)*r);U.push(i/4,j/4)}for(let j=0;j<4;j++)for(let i=0;i<4;i++){const c=b+j*5+i;I.push(c,c+5,c+1,c+1,c+5,c+6)}});mk(P,U,I,M.CHA)}
 {const P=[],U=[],I=[];lee('E',6,([x,z,y,y2,nx,nz])=>{const b=P.length/3;for(const[a,d]of[[-.0104,.0015],[.0104,.0015],[.0104,.07],[-.0104,.07]]){P.push(x-nz*a+nx*d,(d<.01?y:y2)+.0032,z+nx*a+nz*d);U.push(.5,d<.01?0:1)}I.push(b,b+1,b+2,b,b+2,b+3);mas('escaparates')});mk(P,U,I,M.ESC)}
 // resplandor de cada farola en la fachada que tiene detrás
 {const P=[],U=[],I=[],W=[];lee('E',6,v=>W.push(v));for(const q of FA){let b=null,bd=.13;for(const w of W){const d=Math.hypot(w[0]-q.x,w[1]-q.z);if(d<bd){bd=d;b=w}}if(!b)continue;const[x,z,,,nx,nz]=b,r=.2,c=P.length/3;for(const[a,h]of[[-1,-.09],[1,-.09],[1,.32],[-1,.32]]){P.push(x-nz*a*r+nx*.017,q.y+h,z+nx*a*r+nz*.017);U.push((a+1)/2,h<0?0:1)}I.push(c,c+1,c+2,c,c+2,c+3)}mk(P,U,I,M.HAL)}
 // ---- losas de granito: copia de los triángulos de la acera, solo donde no hay suelo realista
 if(!(EDF.on&&EDF.rl&&EDF.rl())){const P=[],U=[],V=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];for(const o of GROUND){if(!/^aceras/.test(o.name)||!o.parent)continue;const g=o.geometry,p=g.attributes.position,ix=g.index;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<86.9||bb.min.x>106||bb.max.z<12.9||bb.min.z>24.4)continue;const n=ix?ix.count:p.count;
   for(let t=0;t<n;t+=3){let fu=false;for(let k=0;k<3;k++){V[k].fromBufferAttribute(p,ix?ix.getX(t+k):t+k).applyMatrix4(o.matrixWorld)}const cx=(V[0].x+V[1].x+V[2].x)/3,cz=(V[0].z+V[1].z+V[2].z)/3;if(!uzcEn(cx,cz))continue;const d=uzcDist(cx,cz);if(d[0]>.42||d[1]!==S.id)continue;const nn=(V[1].z-V[0].z)*(V[2].x-V[0].x)-(V[1].x-V[0].x)*(V[2].z-V[0].z),ar=Math.abs(nn),lg=Math.max(V[0].distanceTo(V[1]),V[1].distanceTo(V[2]),V[2].distanceTo(V[0]));if(ar<lg*lg*.002)continue;
    const c=vblCer(S.L,cx,cz),a=Math.atan2(c[1],c[0]),ca=Math.cos(a),sa=Math.sin(a);for(const v of nn>0?V:[V[0],V[2],V[1]]){P.push(v.x,v.y+.0006,v.z);U.push((v.x*ca+v.z*sa)/.075,(-v.x*sa+v.z*ca)/.075)}}}
  if(P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();const o=new THREE.Mesh(g,M.LOS);o.name='uzc_losas';o.receiveShadow=true;G.add(o);mas('losas',P.length/9)}}
 // ---- farolas y boj, repetidos
 {const m4=new THREE.Matrix4(),[gf,gk,gr]=uzcFarola(S.tipo),are=S.tipo==='are'||S.tipo==='pro';if(FA.length)for(const[g,m]of[[gf,are?M.BCO:M.FUN],[gk,M.FAR],...(gr?[[gr,M.GRA]]:[])]){const im=new THREE.InstancedMesh(g,m,FA.length);FA.forEach((q,i)=>im.setMatrixAt(i,m4.makeRotationY(q.ry+(are&&q.l>0?Math.PI:0)).setPosition(q.x,q.y-.001,q.z)));im.name='uzc_farolas';im.castShadow=!LT&&g===gf;im.userData.uzcM=1;im.userData.cha=1;im.computeBoundingSphere();G.add(im)}
  if(BO.length){const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,LT?1:2),GM.BOJ,BO.length),q=new THREE.Quaternion(),V=new THREE.Vector3(),A=new THREE.Vector3(0,1,0),E_=new THREE.Vector3(),c=new THREE.Color();BO.forEach(([x,y,z,r],i)=>{im.setMatrixAt(i,m4.compose(V.set(x,y,z),q.setFromAxisAngle(A,i*1.7),E_.set(r,r*.94,r)));im.setColorAt(i,c.setScalar(.85+rn()*.3))});im.name='uzc_boj';im.castShadow=!LT;im.receiveShadow=true;Object.assign(im.userData,{uzcM:1,arrB:1,cha:1});im.computeBoundingSphere();G.add(im)}}
 gvfMonta(G,PARTS,CH);G.userData.luz=luz;const B=[99,99,0,0];for(const p of S.L){B[0]=Math.min(B[0],p[0]);B[1]=Math.min(B[1],p[1]);B[2]=Math.max(B[2],p[0]);B[3]=Math.max(B[3],p[1])}G.userData.b=B;UZC.G.push(G);try{EDR.clear()}catch(e){}uzcNoche();S.ms=Math.round(performance.now()-t0);N.ms=(N.ms||0)+S.ms}
// dirección del eje más cercano
function vblCer(L,x,z){let b=9,r=[1,0];for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz),t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d<b){b=d;r=[dx/l,dz/l]}}return r}
// corona de piedra en el alero y, en unas cuantas casas, mirador de hierro negro de la segunda planta al alero
function uzcRemate(R,add,M,mas,LT){const a=R.slice(0,3),b=R.slice(3,6),L=Math.hypot(b[0]-a[0],b[1]-a[1]),alt=R[6]-(a[2]+b[2])/2;if(L<.075||alt<.26||alt>.75)return;const tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;let nx=-tz,nz=tx;if(nx*R[7]+nz*R[8]<0){nx=-nx;nz=-nz}
 const ry=-Math.atan2(tz,tx),h=uzcH(a[0],a[1],8),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,
  pz=(m,g,u,y,v)=>{g.rotateY(ry);g.translate(cx+tx*u+nx*v,y,cz+tz*u+nz*v);add(m,g)},cj=(m,w,al,d,u,y,v)=>pz(m,new THREE.BoxGeometry(w,al,d),u,y+al/2,v);
 if(h<.62){const y=R[6]-.002,W=L-.01;cj(M.PIE,W,.012,.008,0,y,.001);cj(M.PIO,W+.004,.0035,.012,0,y+.012,.001);const n=L>.2?2:1;for(let i=0;i<n;i++){const u=n===1?0:(i?1:-1)*L*.25;cj(M.PIE,.036,.026,.008,u,y+.012,.001);{const g=new THREE.CylinderGeometry(.018,.018,.008,LT?10:18,1,false,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.scale(1,1.25,1);pz(M.PIE,g,u,y+.038,.001)}{const g=new THREE.CylinderGeometry(.0085,.0085,.0095,12);g.rotateX(Math.PI/2);g.scale(1,1.4,1);pz(M.PIO,g,u,y+.041,.001)}
    if(!LT)for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.009,.009,.0075,10,1,false,0,Math.PI);g.rotateX(Math.PI/2);g.scale(1,1.4,1);pz(M.PIE,g,u+s*.024,y+.013,.001)}}
  for(const s of[-1,1]){const u=s*(L/2-.011);cj(M.PIE,.011,.022,.011,u,y+.012,.001);pz(M.PIO,new THREE.ConeGeometry(.0055,.022,8),u,y+.045,.001);pz(M.PIE,new THREE.SphereGeometry(.0032,8,6),u,y+.058,.001)}mas('coronas')}
 if(h>.3&&h<.72&&alt>.32){const u=(h>.5?1:-1)*(L>.14?L*.28:0),y0=(a[2]+b[2])/2+.1+.072,pl=Math.max(1,Math.floor((R[6]-.03-y0)/.075)),al=pl*.075,an=.034,fo=.013,g=new THREE.BoxGeometry(an,al,fo),uv=g.attributes.uv,of=h>.5?.5:0;for(let i=0;i<uv.count;i++){const lat=i<8;uv.setXY(i,lat?uv.getX(i)*.3:uv.getX(i),i>=8&&i<16?.02:uv.getY(i)*pl/2+of)}pz(M.MIR,g,u,y0+al/2,fo/2+.006);
  cj(M.HIE,an+.004,.004,fo+.005,u,y0+al,fo/2+.006);cj(M.PIE,an+.002,.006,fo+.003,u,y0-.006,fo/2+.006);for(const s of[-1,1])cj(M.PIE,.004,.012,.009,u+s*.012,y0-.018,.009);mas('miradores')}}
// ---------- fin de urzaizcolon.js
