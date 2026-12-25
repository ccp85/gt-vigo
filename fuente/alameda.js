// ---------- Alameda e Rúa do Areal (alameda.js)
// Praza de Compostela entera (los dos jardines, a un lado y a otro de Colón) y la Rúa do Areal hasta Isaac Peral, con Street View
// (2022-2026), la ortofoto del IGN y OpenStreetMap de referencia. Vale para el mundo abierto y para el reparto de Navidad.
//  1) PARQUE: paseos de tierra clara, pasos de losa, cuadros de césped con bordillo de granito, setos de hiedra, arriates de
//     begonias, castaños de Indias, magnolios, cedros y camelias; bancos blancos, farolas verdes de tres brazos, papeleras.
//  2) MONUMENTOS: fuente grande con su macizo de flores y sus chorros, Méndez Núñez, Curros Enríquez, Rubén Darío, las figuras de
//     granito de Camilo Nogueira y los animales de Medina.
//  3) FACHADAS: ficha por edificio en ALA_F, con psfCrea (policarpofach.js). La calle del norte, enlosada.
//  4) AREAL: Parque do Areal (plátanos, matas, valla, campo de futbito, parque infantil) y rotonda con la fuente «A Paelleira».
// Las aceras (farolas, magnolios, jardineras y luz de noche) son los tramos AN, AS y R1 a R4 de urzaizcolon.js.
// Datos del parque: alameda.json (herramientas/alameda_hornear.py). ?alameda=0 o window.__ALA_OFF=true lo quitan; estado en window.__ALA.
const ALA={n:{},err:null,F:{},D:null};window.__ALA=ALA;
try{if(new URLSearchParams(location.search).get('alameda')==='0')window.__ALA_OFF=true}catch(e){}
Object.assign(PSF_E,{
 bandaplanta:{c:[.80,.76,.67],cin:1,ch:1.5,ant:[.87,.83,.75],tie:1,vuelo:1.1},
 rosacurvo:{c:[.80,.69,.61],sil:1,v:3.2,w:1.7,h:1.6,rec:[.88,.80,.73],bal:k=>k===1?'c':k%2?'o':0,tie:1},
 bandascrema:{c:[.88,.84,.74],cin:1,ch:1.5,ant:[.92,.89,.81],tie:1,vuelo:.5},
 torreazul:{c:[.86,.87,.87],cri:1,tie:1},
 blancornado:{c:[.91,.89,.84],sil:1,v:2.6,w:1.2,h:2.1,rec:[.97,.95,.91],bal:(k,n)=>k===1?'c':k<n-2?'i':0,arco:1,imp:1,cor:1,clave:1},
 blancobal:{c:[.90,.90,.88],v:2.9,w:1.5,h:1.6,rec:[.96,.96,.94],bal:k=>k%3===1?'c':k%3===2?0:'i',tie:1,imp:1},
 manhattan:{c:[.89,.87,.83],sil:1,v:3,w:1.7,h:1.7,rec:[.95,.94,.90],bal:k=>k===1?'b':0,tie:1,imp:1,cor:0},
 sillar:{c:[.82,.78,.69],sil:1,v:2.6,w:1.2,h:2.1,rec:[.91,.88,.80],bal:k=>k===1?'c':'a',arco:1,imp:1,cor:0},
 palacete:{c:[.88,.86,.80],sil:1,v:2.7,w:1.2,h:2.1,rec:[.95,.93,.88],bal:k=>k===1?'b':'a',arco:1,pil:1,imp:1,cor:1,clave:1},
 correos:{c:[.81,.73,.57],sil:1,v:3,w:1.8,h:1.9,rec:[.89,.82,.67],pil:1,tie:1,imp:1,cor:1},
 racional:{c:[.75,.72,.66],v:3.3,w:2.2,h:1.5,rec:[.83,.80,.74],bal:k=>k>1&&k%4?'o':0,tie:1,imp:1},
 ornadogris:{c:[.70,.68,.62],sil:1,v:2.7,w:1.2,h:2.1,rec:[.80,.78,.72],bal:k=>k===2?'b':'i',arco:1,imp:1,cor:2,clave:1},
 noblegris:{c:[.69,.68,.64],sil:1,v:2.9,w:1.4,h:1.9,rec:[.79,.78,.74],bal:k=>k%2?'c':'a',arco:1,imp:1,cor:1},
 mansarda:{c:[.77,.72,.62],sil:1,v:2.7,w:1.1,h:2.1,rec:[.87,.83,.74],bal:(k,n)=>k===n-1?'c':'i',tie:1,imp:1,cor:2,clave:1},
 blancoverde:{c:[.91,.92,.88],v:3.6,w:2.6,h:1.5,rec:[.20,.28,.24],tie:1,imp:1},
 blancocurvo:{c:[.93,.92,.89],cin:1,ch:1.5,ant:[.96,.95,.93],tie:1,vuelo:1.2},
 barrocco:{c:[.80,.75,.65],sil:1,v:3.1,w:1.5,h:2.2,rec:[.42,.13,.17],tie:1,pil:1,imp:1,cor:0},
 hormgal:{c:[.67,.64,.58],cin:1,ch:1.5,ant:[.71,.68,.62],tie:1,vuelo:.6,cuerpos:1},
 terrazas:{c:[.93,.92,.90],cin:1,ch:1.7,ant:[.95,.94,.92],tie:1,vuelo:1.3,cuerpos:1},
 redazul:{c:[.38,.54,.63],v:2.7,w:1.15,h:2.1,rec:[.50,.64,.71],bal:()=>'c',arco:1,imp:1},
 areal90:{c:[.80,.75,.65],sil:1,v:3.4,w:1.9,h:1.2,rec:[.72,.67,.57],tie:1},
 acristalado:{c:[.66,.63,.58],cin:1,ch:1.65,ant:[.61,.57,.52],tie:1,vuelo:.4,cuerpos:1},
 azulejo:{c:[.80,.72,.65],v:3.2,w:1.6,h:1.35,rec:[.90,.88,.85],bal:k=>k%3===1?'o':0,tie:1}});
// por tramo de UZC_S: [acera, s inicial, s final, distancia de la pared en cada punta, alto, estilo]
const ALA_F={
 AN:[[1,0,0.125,[0.1107,0.1069],0.35,'granitop'],
  [1,0.13,0.325,[0.108,0.1006],0.37,'sillar'],
  [1,0.335,0.505,[0.1055,0.1089],0.5,'bandascrema'],
  [1,0.51,0.825,[0.1084,0.1091],0.8,'rosacurvo'],
  [1,1.115,1.8,[0.1354,0.1509],0.72,'bandaplanta'],
  [1,1.805,1.955,[0.1507,0.1543],0.88,'torreazul'],
  [1,1.995,2.165,[0.155,0.155],0.65,'blancornado'],
  [1,2.185,2.505,[0.1492,0.158],0.73,'blancobal'],
  [1,2.75,2.9,[0.1115,0.1041],0.5,'manhattan'],
  [1,2.905,3.15,[0.104,0.111],0.44,'palacete'],
  [1,3.155,3.505,[0.1114,0.1083],0.95,'blancobal'],
  [1,3.51,3.685,[0.1087,0.1121],0.27,'sillar'],
  [1,3.69,4.09,[0.1113,0.1128],0.37,'palacete']],
 AS:[[-1,0,0.115,[0.143,0.1353],0.43,'granitop'],
  [-1,0.12,0.395,[0.1364,0.1282],0.45,'crema'],
  [-1,0.42,0.695,[0.1306,0.129],0.28,'correos'],
  [-1,0.7,0.8,[0.124,0.1526],0.35,'correos'],
  [-1,1.09,1.345,[0.1554,0.138],0.58,'racional'],
  [-1,1.35,1.515,[0.1353,0.1408],0.45,'racional'],
  [-1,1.7,1.835,[0.1502,0.1422],0.45,'ornadogris'],
  [-1,1.88,1.955,[0.1647,0.143],0.43,'crema'],
  [-1,1.96,2.085,[0.1455,0.151],0.73,'racional'],
  [-1,2.09,2.285,[0.1505,0.1424],0.43,'afundacion'],
  [-1,2.29,2.465,[0.1424,0.1479],0.81,'blancocurvo'],
  [-1,2.69,2.725,[0.1604,0.1544],0.28,'granitop'],
  [-1,2.73,2.915,[0.1421,0.1686],0.36,'arcos'],
  [-1,2.93,3.125,[0.1624,0.1566],0.42,'mansarda'],
  [-1,3.16,3.305,[0.1547,0.1684],0.43,'mansarda'],
  [-1,3.31,3.435,[0.1599,0.1763],0.28,'granitop'],
  [-1,3.45,3.565,[0.1689,0.1729],0.35,'blancoverde'],
  [-1,3.57,3.895,[0.1681,0.183],0.42,'noblegris'],
  [-1,3.93,4.075,[0.1843,0.1832],0.6,'noblegris']],
 R1:[[-1,0.02,0.145,[0.2244,0.2151],0.28,'arcos'],
  [-1,0.15,0.365,[0.2145,0.217],0.58,'hormgal'],
  [-1,0.38,0.525,[0.2544,0.2348],0.54,'pilastras'],
  [-1,0.62,0.715,[0.2135,0.21],0.28,'granitop'],
  [-1,0.74,0.895,[0.2115,0.2249],0.28,'balcones'],
  [-1,0.9,1.065,[0.194,0.1754],0.21,'crema'],
  [-1,1.1,1.205,[0.1867,0.1777],0.5,'granofi']],
 R2:[[-1,0.04,0.97,[0.1691,0.1559],0.28,'barrocco'],
  [-1,0.98,1.105,[0.1566,0.15],0.36,'granitop'],
  [-1,1.11,1.325,[0.1451,0.1531],0.28,'arcos'],
  [-1,1.335,1.485,[0.1494,0.1564],0.45,'crema'],
  [-1,1.49,1.57,[0.157,0.1937],0.28,'balcones']],
 R3:[[-1,0.01,0.155,[0.1478,0.16],0.28,'balcones'],
  [-1,0.26,0.315,[0.1801,0.1904],0.28,'crema'],
  [-1,0.32,0.465,[0.1883,0.2059],0.36,'balcones'],
  [-1,0.47,0.625,[0.2048,0.2128],0.3,'arcos'],
  [-1,0.66,0.785,[0.2177,0.2391],0.35,'granitop'],
  [-1,1.08,1.205,[0.2663,0.2253],0.34,'crema'],
  [-1,1.43,1.575,[0.18,0.1801],0.66,'bandascrema'],
  [-1,1.58,1.825,[0.1818,0.1919],0.81,'blancobal'],
  [-1,1.83,1.935,[0.185,0.1869],0.6,'areal90'],
  [-1,1.95,2.335,[0.1905,0.1922],0.73,'hormgal'],
  [-1,2.34,2.475,[0.1867,0.1818],0.82,'acristalado'],
  [-1,2.48,2.765,[0.1809,0.1816],0.73,'bandaplanta'],
  [-1,2.79,2.945,[0.1914,0.1904],0.28,'balcones'],
  [-1,2.95,3.205,[0.195,0.1775],0.73,'hormgal'],
  [-1,3.51,4.135,[0.2004,0.1948],0.8,'terrazas'],
  [-1,4.15,4.335,[0.2669,0.2616],0.32,'redazul'],
  [-1,4.36,4.515,[0.1899,0.1908],0.6,'areal90'],
  [-1,4.52,4.655,[0.1773,0.1818],0.35,'granitop'],
  [-1,4.66,4.895,[0.1847,0.1739],0.81,'acristalado'],
  [-1,4.97,5.17,[0.1742,0.1734],0.81,'acristalado']],
 R4:[[-1,0.13,0.445,[0.1854,0.1834],0.73,'bandaplanta'],
  [-1,0.45,0.655,[0.1803,0.1952],0.57,'granofi'],
  [-1,0.93,1.015,[0.2207,0.2278],0.8,'terrazas'],
  [-1,2.1,2.435,[0.1899,0.1707],0.79,'azulejo'],
  [-1,2.56,2.785,[0.1667,0.1591],0.81,'azulejo'],
  [-1,2.79,3.105,[0.1538,0.1835],0.73,'hormgal'],
  [-1,3.11,3.395,[0.1543,0.1577],0.73,'azulejo'],
  [-1,3.4,3.575,[0.1571,0.1535],0.81,'acristalado']]};
// ---------- limpieza: paseo, fuente y bancos de la primera maqueta, y tejados con el color de la ortofoto
const ALA_V=[88.8,94.45,14.4,16.0];
function alaPiezas(rt){if(window.__ALA_OFF)return;const B=new THREE.Box3(),Q=[];rt.updateWorldMatrix(true,true);rt.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))return;
  if(rt.name==='puerto'&&/^piezas_(2[3-9]|3[0-5])$/.test(o.name)){B.setFromObject(o);if(B.min.x>ALA_V[0]-.1&&B.max.x<ALA_V[1]+.1&&B.min.z>ALA_V[2]&&B.max.z<ALA_V[3])Q.push(o);return}
  if(/^edificios/.test(o.name)&&o.material&&!o.material.map&&o.material.color&&!/fachada/.test(o.material.name||'')){B.setFromObject(o);const x=(B.min.x+B.max.x)/2,z=(B.min.z+B.max.z)/2;if(B.max.x-B.min.x>1.4||!uzcAla(x,z+.1)&&!uzcAla(x,z-.1)&&!uzcAla(x,z+.35))return;alaTeja(o,x,z)}});
 for(const o of Q)o.parent.remove(o);ALA.n.piezas=(ALA.n.piezas||0)+Q.length}
// los tejados del catastro venían con colores de plano (azul marino, morado): teja, gris de azotea o pizarra clara
function alaTeja(o,x,z){const c=o.material.color,h={};c.getHSL(h);const u=uzcH(x,z,6);if(h.h<.12&&h.s>.18)c.setHex([0xb0664a,0xa85c42,0xb87455][u*3|0]);else c.setHex(u<.45?0x9a9a98:u<.75?0x84868a:u<.88?0xb0aca4:0xa9654c);ALA.n.tejados=(ALA.n.tejados||0)+1}
const alaEntre=(H,x)=>{for(let i=5;i<H.length;i+=5)if(x<=H[i]||i===H.length-5){const t=Math.max(0,Math.min(1,(x-H[i-5])/(H[i]-H[i-5])));return[1,2,3,4].map(k=>H[i-5+k]+(H[i+k]-H[i-5+k])*t)}};
function alaY(x,z){const H=ALA.D.H[x<93.02?0:1],q=alaEntre(H,x),t=(z-q[0])/(q[2]-q[0]);return q[1]+(q[3]-q[1])*Math.max(-.1,Math.min(1.1,t))}
const alaDentro=(x,z,m=0)=>{if(x<88.84||x>94.42||x>92.9&&x<93.15)return false;const q=alaEntre(ALA.D.H[x<93.02?0:1],x);return z>q[0]-m&&z<q[2]+m};
const alaVerdeAreal=(x,z)=>x>96.9&&x<102.35&&z>14.2&&z<14.98&&/^verde/.test(vblSuelo(x,z)||'');
function alaLimpia(fn,re){const M=new THREE.Matrix4(),W=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.uzcM||o.userData.ala||!re.test(o.name)||o.count>20000)return;let ch=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);W.multiplyMatrices(o.matrixWorld,M);const e=W.elements;if(e[0]===0&&e[5]===0||!fn(e[12],e[14]))continue;o.setMatrixAt(i,Z);ch=true;n++}if(ch)o.instanceMatrix.needsUpdate=true});return n}
// ---------- materiales
let ALA_M=null;
function alaMats(){if(ALA_M)return ALA_M;const U=uzcMats(),GM=gvfMats();let s=29;const rn=()=>(s=(s*16807)%2147483647)/2147483647,tx=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t},S=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.95},o));
 const pun=(x,n,k,C,a,b)=>{for(let i=0;i<k;i++){x.fillStyle=C[rn()*C.length|0];const r=a+rn()*(b-a);x.fillRect(rn()*n,rn()*n,r,r)}};
 return ALA_M={U,GM,
  GRA:S({map:tx(512,(x,n)=>{x.fillStyle='#cdb994';x.fillRect(0,0,n,n);for(let i=0;i<60;i++){const X=rn()*n,Y=rn()*n,r=30+rn()*70,g=x.createRadialGradient(X,Y,0,X,Y,r),c=rn()<.5?'236,220,184':'176,154,116';g.addColorStop(0,`rgba(${c},.20)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;for(const a of[-n,0,n])for(const b of[-n,0,n]){x.setTransform(1,0,0,1,a,b);x.fillRect(X-r,Y-r,2*r,2*r)}x.setTransform(1,0,0,1,0,0)}pun(x,n,26000,['rgba(255,246,222,.35)','rgba(120,100,70,.28)','rgba(150,132,104,.35)','rgba(226,206,168,.5)'],1,3);for(let i=0;i<46;i++){x.save();x.translate(rn()*n,rn()*n);x.rotate(rn()*6.28);x.fillStyle=['#a8733c','#8d5a30','#b98a48'][i%3];x.beginPath();x.ellipse(0,0,4+rn()*3,2+rn()*1.5,0,0,7);x.fill();x.restore()}})}),
  CES:S({color:0xb4b096,map:tx(512,(x,n)=>{x.fillStyle='#4f7a30';x.fillRect(0,0,n,n);x.lineWidth=1.3;for(let i=0;i<15000;i++){const X=rn()*n,Y=rn()*n;x.strokeStyle=['#5f8c39','#44702a','#6c983f','#547f31','#78a04a','#3d6526'][rn()*6|0];x.beginPath();x.moveTo(X,Y);x.lineTo(X+(rn()-.5)*7,Y-3-rn()*7);x.stroke()}pun(x,n,60,['#e8e4c8','#d9c45a'],2,3)})}),
  BOR:S({color:0xb3aea2,roughness:.85}),SET:arbSeto(S({color:0xd5dcb8,map:GM.BOJ.map})),
  FLO:S({map:tx(512,(x,n)=>{x.fillStyle='#2c4a22';x.fillRect(0,0,n,n);pun(x,n,9000,['#38602b','#24401c','#456e33'],3,7);for(let i=0;i<2300;i++){const X=rn()*n,Y=rn()*n,r=4+rn()*4,c=['#b3202c','#c52b38','#8f1822','#d2404a'][rn()*4|0];x.fillStyle=c;for(let k=0;k<4;k++){const a=k*1.571+i;x.beginPath();x.arc(X+Math.cos(a)*r*.5,Y+Math.sin(a)*r*.5,r*.55,0,7);x.fill()}x.fillStyle='#e8b84a';x.fillRect(X-1,Y-1,2,2)}})}),LOS:U.LOS,
  GRN:S({roughness:.9,map:tx(256,(x,n)=>{x.fillStyle='#b9b3a6';x.fillRect(0,0,n,n);pun(x,n,14000,['rgba(255,255,255,.22)','rgba(70,64,56,.18)','rgba(120,112,100,.25)'],1,3)})}),
  BRO:S({color:0x3c4a3e,roughness:.45,metalness:.65}),BCO:S({color:0xe6ebe2,roughness:.6}),VER:S({color:0x1f4a37,roughness:.45,metalness:.4}),HIE:U.HIE,COR:S({color:0x7a4028,roughness:.7,metalness:.35}),TAB:S({color:0x9a7b52}),
  AGU:GM.AGU,CHO:GM.CHO,CAU:S({color:0xb5543a}),CAR:S({color:0xb0202e,roughness:.7}),MUR:S({color:0xd8d2c2}),TEJ:S({color:0xa85c42}),JUA:S({color:0xe0b02c,roughness:.5}),JUB:S({color:0x2f74b8,roughness:.5}),
  CAM:S({map:tx(512,(x,n)=>{x.fillStyle='#4c8a3a';x.fillRect(0,0,n,n);pun(x,n,16000,['#558f42','#447f33','#5d9849'],1,3);x.strokeStyle='#f2f2ea';x.lineWidth=7;x.strokeRect(14,14,n-28,n-28);x.beginPath();x.moveTo(n/2,14);x.lineTo(n/2,n-14);x.stroke();x.beginPath();x.ellipse(n/2,n/2,46,92,0,0,7);x.stroke();for(const q of[14,n-14]){x.beginPath();x.ellipse(q,n/2,80,150,0,q<99?-1.571:1.571,q<99?1.571:4.712);x.stroke()}})}),
  RED:new THREE.MeshStandardMaterial({color:0x2f4a38,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false,roughness:.8})}}
// ---------- capas del parque: triángulos y cantos con la rasante de las aceras
function alaCapa(G,cap,mat,dy,alto,nom,esc=.06){for(let q=0;q<cap.length;q++){const C=cap[q];if(!C.t.length)continue;const P=[],U=[],nv=C.v.length/2,Y=[];for(let i=0;i<nv;i++){const x=C.v[2*i]/1000,z=C.v[2*i+1]/1000,y=alaY(x,z)+dy;Y.push(y);P.push(x,y,z);U.push(x/esc,z/esc)}const I=C.t.slice();
  if(alto){let b=nv;for(let i=0;i<C.b.length;i+=2){const a=C.b[i],c=C.b[i+1],A=[P[3*a],P[3*a+2]],D=[P[3*c],P[3*c+2]],l=Math.hypot(D[0]-A[0],D[1]-A[1])/esc;P.push(D[0],Y[c]-alto,D[1],A[0],Y[a]-alto,A[1],A[0],Y[a],A[1],D[0],Y[c],D[1]);const h=alto/esc*.6;U.push(l,0,0,0,0,h,l,h);I.push(b,b+1,b+2,b,b+2,b+3);b+=4}}
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mat);o.name=nom;o.receiveShadow=true;o.castShadow=alto>.008&&!window.LITE;o.userData.noLote=true;G.add(o)}}
// piezas en metros: se escalan a la medida del juego (1 m = 0,0139 a lo ancho y 0,025 a lo alto)
const alaM=(g,x,y,z,ry=0)=>{const p=g.attributes.position,nn=g.attributes.normal,u=g.attributes.uv;if(u&&nn)for(let i=0;i<p.count;i++){const a=Math.abs(nn.getX(i)),b=Math.abs(nn.getY(i)),c=Math.abs(nn.getZ(i));if(b>a&&b>c)u.setXY(i,p.getX(i)/3,p.getZ(i)/3);else if(a>c)u.setXY(i,p.getZ(i)/3,p.getY(i)/3);else u.setXY(i,p.getX(i)/3,p.getY(i)/3)}g.scale(.0139,.025,.0139);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};
const alaB=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>{const g=new THREE.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);return g};
const alaC=(a,b,h,x,y,z,n=12)=>{const g=new THREE.CylinderGeometry(a,b,h,n);g.translate(x,y+h/2,z);return g};
const alaE=(a,b,c,x,y,z,rz=0,n=12)=>{const g=new THREE.SphereGeometry(1,n,Math.max(6,n*.7|0));g.scale(a,b,c);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g};
const alaT=(a,b,r0,r1,n=8)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r1,r0,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return g};
// figura de pie, a partir de y0 (m): casaca, brazos y cabeza
const alaFigura=(y0,k=1)=>{const f=[alaT([-.13,y0,0],[-.12,y0+.95*k,0],.11*k,.14*k),alaT([.15,y0,.12],[.12,y0+.95*k,0],.11*k,.14*k),alaC(.27*k,.36*k,.62*k,0,y0+.62*k,0,10),alaC(.25*k,.26*k,.5*k,0,y0+1.05*k,0,10),alaE(.31*k,.17*k,.2*k,0,y0+1.54*k,0),alaT([-.3*k,y0+1.52*k,0],[-.42*k,y0+1.08*k,.1*k],.095*k,.08*k),alaT([-.42*k,y0+1.08*k,.1*k],[-.2*k,y0+.98*k,.3*k],.08*k,.06*k),alaT([.3*k,y0+1.52*k,0],[.44*k,y0+1.1*k,.05*k],.095*k,.08*k),alaT([.44*k,y0+1.1*k,.05*k],[.46*k,y0+.72*k,.14*k],.08*k,.06*k),alaC(.07*k,.08*k,.12*k,0,y0+1.62*k,0,8),alaE(.13*k,.17*k,.15*k,0,y0+1.86*k,.01)];return f};
function alaMonumento(add,CH,t,x,y,z,i){const M=ALA_M,p=(m,L,ry=0)=>{for(const g of L)add(m,alaM(g,x,y,z,ry))},ry=(i*2.4)%6.28;
 if(t===0){// Méndez Núñez (Agustín Querol, 1890): pedestal de granito con basas y bronce mirando a la ría
  p(M.BOR,[alaB(5.6,.28,5.6,0,.14,0)],-.17);p(M.FLO,[alaB(5.1,.34,5.1,0,.2,0)],-.17);p(M.GRN,[alaB(3.4,.45,3.4,0,.4,0),alaB(2.7,.4,2.7,0,.82,0),alaB(2.2,.35,2.2,0,1.18,0),alaB(1.65,2.4,1.65,0,2.5,0),alaB(2.0,.22,2.0,0,3.8,0),alaB(1.75,.2,1.75,0,4.0,0),alaB(1.3,.35,1.3,0,4.25,0)],-.17);
  p(M.BRO,[...alaFigura(4.42,1.45),alaT([.62,5.55,.1],[.75,4.6,-.25],.03,.03,6),alaB(1.0,.7,.06,0,2.6,.85),alaE(.45,.3,.12,0,1.5,.95),alaC(.42,.42,.05,.7,1.36,.7)],Math.PI-.17);CH.push(alaM(alaB(3.4,6,3.4,0,3,0),x,y,z));return}
 if(t===1){// Curros Enríquez (1911): fuente y pedestal de granito con el busto del poeta y una figura sentada
  p(M.GRN,[alaC(1.9,2.0,.55,0,0,0,20),alaB(1.7,.5,1.7,0,.75,0),alaB(1.25,2.3,1.1,0,2.1,0),alaB(1.5,.2,1.35,0,3.3,0),alaE(.36,.24,.24,0,3.65,0),alaC(.1,.12,.16,0,3.78,0,8),alaE(.17,.23,.2,0,4.12,.02),alaE(.34,.28,.42,.1,1.15,.85),alaT([.1,1.25,.75],[.05,1.95,.68],.24,.2),alaE(.14,.18,.16,.05,2.18,.7),alaT([.0,1.2,1.0],[-.1,.7,1.35],.14,.1),alaT([.25,1.2,1.0],[.2,.7,1.35],.14,.1)],Math.PI);CH.push(alaM(alaB(3,4,3,0,2,0),x,y,z));return}
 if(t===2){// figuras de granito de Camilo Nogueira: cuerpos macizos, sentados, sobre un bloque
  const a=(i*.37)%1*.3;p(M.GRN,[alaB(1.25,.75,1.05,0,.37,0),alaE(.46,.3,.52,0,1.0,.05),alaT([0,.95,-.1],[a*.4,1.75,-.05],.34,.27,10),alaE(.36,.2,.24,a*.4,1.78,-.05),alaE(.17,.23,.19,a*.6,2.18,.02),alaT([-.32,1.75,-.03],[-.38,1.2,.25],.12,.1),alaT([-.38,1.2,.25],[-.02,1.15,.48],.1,.08),alaT([.34,1.75,-.03],[.42,1.25,.22],.12,.1),alaT([.42,1.25,.22],[.06,1.05,.5],.1,.08),alaT([-.2,1.0,.3],[-.22,.62,.6],.17,.12),alaT([.22,1.0,.3],[.2,.62,.62],.17,.12)],ry);CH.push(alaM(alaB(1.3,2,1.3,0,1,0),x,y,z));return}
 if(t===3){p(M.GRN,[alaB(.9,.3,.9,0,.15,0),alaB(.55,1.7,.55,0,1.1,0),alaB(.7,.12,.7,0,1.98,0)],ry);p(M.BRO,[alaE(.32,.2,.2,0,2.16,0),alaC(.09,.1,.15,0,2.26,0,8),alaE(.16,.21,.19,0,2.56,.01)],ry);CH.push(alaM(alaB(.9,2.4,.9,0,1.2,0),x,y,z));return}
 if(t===4){p(M.GRN,[alaB(1.5,.4,.8,0,.2,0),alaE(.55,.3,.26,0,.95,0),alaE(.2,.17,.15,.62,1.2,0),alaT([.4,1.0,0],[.6,1.2,0],.17,.12),alaT([-.35,.85,.12],[-.36,.4,.12],.08,.06),alaT([-.35,.85,-.12],[-.36,.4,-.12],.08,.06),alaT([.35,.85,.12],[.36,.4,.12],.08,.06),alaT([.35,.85,-.12],[.36,.4,-.12],.08,.06)],ry);CH.push(alaM(alaB(1.5,1.4,.8,0,.7,0),x,y,z,ry));return}
 p(M.GRN,[alaC(1.5,1.6,.45,0,0,0,20),alaC(.3,.42,.9,0,.4,0,12),alaC(.95,.35,.3,0,1.25,0,18)]);p(M.FLO,[alaE(.85,.28,.85,0,1.5,0,0,14)]);p(M.FLO,[alaC(1.32,1.32,.1,0,.42,0,20)]);CH.push(alaM(alaB(2.6,1.6,2.6,0,.8,0),x,y,z))}
// fuente central: vaso de granito lobulado, copa de dos alturas y chorros, dentro de un macizo de césped, begonias y boj
function alaFuente(add,CH,x,y,z,BO){const M=ALA_M,LT=!!window.LITE,p=(m,g)=>add(m,alaM(g,x,y,z,-.16)),forma=(R,k,n=64)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.2832,r=R*(1+k*Math.pow(Math.abs(Math.cos(2*a)),3));P.push([Math.cos(a)*r,Math.sin(a)*r])}return P},ex=(P,H,h0)=>{const s=new THREE.Shape(P.map(q=>new THREE.Vector2(...q)));if(H)s.holes.push(new THREE.Path(H.map(q=>new THREE.Vector2(...q))));return(h,y0)=>{const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return g}};
 p(M.BOR,ex(forma(7.6,.1),forma(7.35,.1))(.3,0));p(M.CES,ex(forma(7.35,.1),forma(4.9,.09))(.2,0));
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,P=[],n=10;for(let k=0;k<=n;k++){const b=a-.52+1.04*k/n;P.push([Math.cos(b)*6.85,Math.sin(b)*6.85])}for(let k=n;k>=0;k--){const b=a-.52+1.04*k/n;P.push([Math.cos(b)*5.5,Math.sin(b)*5.5])}p(M.FLO,ex(P)(.42,0));const c=i*Math.PI/2+.1,r=6.6;const q=[Math.cos(c)*r,Math.sin(c)*r];BO.push([x+q[0]*.0139,y+.013,z+q[1]*.0139,.0165])}
 p(M.GRN,ex(forma(4.9,.09),forma(4.45,.09))(.72,0));p(M.GRN,ex(forma(5.0,.09),forma(4.35,.09))(.1,.7));p(M.AGU,ex(forma(4.5,.09))(.5,0));
 p(M.GRN,alaC(1.75,1.9,.95,0,0,0,24));p(M.GRN,alaC(2.0,1.8,.14,0,.95,0,24));p(M.AGU,alaC(1.8,1.8,.02,0,1.09,0,24));p(M.GRN,alaC(.35,.55,.7,0,1.05,0,12));p(M.GRN,alaC(.8,.4,.18,0,1.7,0,18));
 const cho=(a,r0,y0,r1,y1,h,g0=.045)=>{const c=Math.cos(a),s=Math.sin(a),P=[];for(let i=0;i<=8;i++){const t=i/8,r=r0+(r1-r0)*t;P.push(new THREE.Vector3(c*r,y0+(y1-y0)*t+4*h*t*(1-t),s*r))}p(M.CHO,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),LT?6:12,g0,5))};
 for(let i=0;i<(LT?8:18);i++)cho(i/(LT?8:18)*6.283,.05,1.85,1.2+.35*(i%2),1.1,1.5+.5*(i%3)/2);for(let i=0;i<8;i++)cho(i/8*6.283,.1,1.8,.45,1.6,2.1,.06);for(let i=0;i<(LT?6:16);i++)cho(i/(LT?6:16)*6.283+.1,4.3,.72,2.3,.6,1.0,.035);
 CH.push(alaM(alaC(5.1,5.1,1.1,0,0,0,16),x,y,z))}
// ---------- montaje
function alaParque(){const t0=performance.now(),LT=!!window.LITE,D=ALA.D,M=alaMats(),{U,GM}=M,G=new THREE.Group();G.name='alameda';const PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},CH=[],BO=[],N=ALA.n,lee=(k,n,f)=>{const A=D[k];for(let i=0;i+n<=A.length;i+=n)f(A.slice(i,i+n).map(v=>v/1000),i/n)};
 N.quitados=alaLimpia((x,z)=>alaDentro(x,z,.012),/^(arboles|farolas|charcos|bancos|bosque|puerto_mob|flores|setos)/);
 alaCapa(G,D.C.gra,M.GRA,-.0003,0,'aceras_alameda');alaCapa(G,D.C.los,M.LOS,.0002,0,'aceras_alameda',.075);alaCapa(G,D.C.ces,M.CES,.0022,0,'aceras_alameda_cesped',.05);alaCapa(G,D.C.bor,M.BOR,.0042,.006,'ala_bordillo');alaCapa(G,D.C.flo,M.FLO,.0085,.0085,'ala_flores',.045);alaCapa(G,D.C.set,M.SET,.0185,.0185,'ala_setos');
 // la calle del norte, de losas de granito a ras
 {const C=D.CN,P=[],T=[],I=[],K=LT?2:5,F=LT?1:2;let n=0;for(let i=0;i+10<=C.length;i+=5)for(let f=0;f<(i+15>C.length?F+1:F);f++){const q=[0,1,2,3,4].map(k=>(C[i+k]+(C[i+5+k]-C[i+k])*f/F)/10000),[x,a,ya,b,yb]=q;for(let k=0;k<=K;k++){const t=k/K,z=a+(b-a)*t,yl=ya+(yb-ya)*t,y=Math.min(yl+.012,Math.max(...[-.5,0,.5].map(h=>{const zz=Math.max(a+.001,Math.min(b-.001,z+h*(b-a)/K));return sueloRap(x,zz)??yl}),yl-.002));P.push(x,y+.0014,z);T.push(x/.075,z/.075);if(n&&k){const c=P.length/3-1,e=K+1;I.push(c-e-1,c-e,c-1,c-e,c,c-1)}}n++}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,M.LOS);o.name='ala_losas';o.receiveShadow=true;G.add(o)}
 // casa de los números 20 y 21, que en el catastro del juego era un patio con una caseta: cuerpo detrás de su fachada
 {const L=UZC_S.find(q=>q.id==='AN').L,q=(s,d)=>{const[x,z,tx,tz]=vblEn(L,s);return[x+tz*d,z-tx*d]},P=[q(2.905,.108),q(3.15,.115),q(3.15,.33),q(2.905,.33)],y=alaY(P[0][0],P[0][1]+.2);for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],lx=b[0]-a[0],lz=b[1]-a[1];add(M.MUR,pgbCaja(Math.hypot(lx,lz),.46,.004,(a[0]+b[0])/2,y+.21,(a[1]+b[1])/2,-Math.atan2(lz,lx)))}add(M.TEJ,pgbTapa(P,y+.438));CH.push(pgbPrisma(P,y-.02,y+.44))}
 // árboles
 const TIP=[['fr',[0x5f8a3a,0x6b9440,0x557d34]],['fr',[0x2f5a2a,0x38642c]],['ab',[0x2f5a3a,0x3b6646]],['ma',[0x2f5a2c,0x3a6833]],['fr',[0x3f6a30,0x4a7634]]];
 lee('T',5,v=>{const[x,z,r,h]=v,e=Math.round(v[4]*1000),[esp,cols]=TIP[e],y=alaY(x,z)+.001,col=cols[(uzcH(x,z,3)*cols.length)|0];if(typeof arbPon==='function'&&arbPon(x,y,z,r,h,esp,col)){}else{add(GM.MAD,pgbCil(.004,.006,h*.6,x,y+h*.3,z,5));const g=new THREE.IcosahedronGeometry(1,1);g.scale(r,h*.32,r);g.translate(x,y+h*.68,z);add(GM.CES,g)}
  if(e===3){add(GM.MAD,pgbCil(.0016,.0024,.03,x,y+.015,z,5));if(!LT)for(let i=0;i<14;i++){const a=i*2.4+x*50,t=((i*.37)%1)*1.9-.7,q=Math.sqrt(Math.max(0,1-t*t));add(M.CAR,alaM(alaE(.075,.05,.075,0,0,0,0,6),x+Math.cos(a)*r*q*.74,y+h*(.56+.3*t),z+Math.sin(a)*r*q*.74))}}else CH.push(pgbCaja(.011,.12,.011,x,y+.06,z));N.arboles=(N.arboles||0)+1});
 lee('BO',3,([x,z,r])=>{r*=.72;BO.push([x,alaY(x,z)+.002+r*.8,z,r])});
 {const[x,z]=D.F.map(v=>v/1000);alaFuente(add,CH,x,alaY(x,z),z,BO)}
 lee('ES',3,([x,z,t],i)=>{alaMonumento(add,CH,Math.round(t*1000),x,alaY(x,z)+(t<.001?0:.002),z,i);N.estatuas=(N.estatuas||0)+1});
 // bancos blancos de listones, papeleras y farolas repetidos
 const m4=new THREE.Matrix4(),rep=(L,g,m,n,som=true)=>{if(!L.length)return;const im=new THREE.InstancedMesh(g,m,L.length);L.forEach(([x,y,z,ry],i)=>im.setMatrixAt(i,m4.makeRotationY(ry).setPosition(x,y,z)));im.name=n;im.castShadow=som&&!LT;im.receiveShadow=true;Object.assign(im.userData,{ala:1,arrB:1,cha:1,noLote:true,uzcM:1});im.computeBoundingSphere();G.add(im)},jun=A=>{const g=mergeGeometries(A.map(q=>{q=q.index?q.toNonIndexed():q;q.deleteAttribute('uv');return q}));return g};
 const BA=[],PA=[],FA=[];lee('BA',3,([x,z,a])=>{BA.push([x,alaY(x,z),z,a]);CH.push(pgbCaja(.034,.02,.01,x,alaY(x,z)+.01,z,a))});lee('PA',3,([x,z,a])=>PA.push([x,alaY(x,z),z,a]));lee('FA',3,([x,z,a])=>{FA.push([x,alaY(x,z)-.001,z,a+Math.PI/2]);CH.push(pgbCaja(.008,.1,.008,x,alaY(x,z)+.05,z))});
 {const b=[];for(const o of[-.2,-.07,.06,.19])b.push(alaB(2.3,.04,.1,0,.44,o));for(const y of[.56,.68,.80,.92])b.push(alaB(2.3,.08,.035,0,y,-.27-(y-.5)*.16));for(const u of[-1.08,0,1.08])b.push(alaB(.07,.44,.07,u,.22,.2),alaB(.07,.98,.07,u,.49,-.3),alaB(.06,.05,.5,u,.40,-.03));for(const u of[-1.1,1.1])b.push(alaB(.06,.05,.5,u,.64,-.03),alaB(.05,.24,.05,u,.52,.19));rep(BA,alaM(jun(b),0,0,0),M.BCO,'ala_bancos')}
 rep(PA,alaM(jun([alaC(.24,.2,.55,0,.35,0,10),alaC(.27,.27,.05,0,.9,0,10),alaC(.04,.05,1.0,0,0,-.27,6)]),0,0,0),M.VER,'ala_papeleras');
 {const[f,k]=uzcFarola('tres');rep(FA,f,M.VER,'ala_farolas');rep(FA,k,U.FAR,'ala_faroles',false)}
 if(BO.length){const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,LT?1:2),GM.BOJ,BO.length),q=new THREE.Quaternion(),V=new THREE.Vector3(),A=new THREE.Vector3(0,1,0),E=new THREE.Vector3();BO.forEach(([x,y,z,r],i)=>{im.setMatrixAt(i,m4.compose(V.set(x,y,z),q.setFromAxisAngle(A,i*1.7),E.set(r,r*1.25,r)));im.setColorAt(i,new THREE.Color().setScalar(.62+.2*uzcH(x,z,4)))});im.name='ala_boj';im.castShadow=!LT;im.receiveShadow=true;Object.assign(im.userData,{ala:1,arrB:1,cha:1,uzcM:1,noLote:true});im.computeBoundingSphere();G.add(im)}
 // charco de luz de cada farola
 const luz=[];{const P=[],T=[],I=[],r=.26;for(const[x,y,z]of FA){const b=P.length/3;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=x+(i/3-.5)*r,Z=z+(j/3-.5)*r;P.push(X,(alaDentro(X,Z)?alaY(X,Z):y)+.005,Z);T.push(i/3,j/3)}for(let j=0;j<3;j++)for(let i=0;i<3;i++){const c=b+j*4+i;I.push(c,c+4,c+1,c+1,c+4,c+5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,U.CHA);o.renderOrder=2;o.visible=false;o.name='uzc_luz';o.userData.cha=1;luz.push(o);G.add(o)}
 gvfMonta(G,PARTS,CH);for(const o of G.children)if(/^aceras_alameda/.test(o.name)){GROUND.push(o);try{colaBVH(o,true)}catch(e){}}
 G.userData.luz=luz;G.userData.b=[88.8,14.4,94.5,16];UZC.G.push(G);ALA.G=G;try{EDR.clear()}catch(e){}uzcNoche();N.msParque=Math.round(performance.now()-t0)}
// Parque do Areal y rotonda
function alaAreal(){const t0=performance.now(),LT=!!window.LITE,M=alaMats(),{GM,U}=M,G=new THREE.Group();G.name='parque_areal';const PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)},CH=[],N=ALA.n,su=(x,z)=>sueloRap(x,z)??groundY(x,z);let sd=4711;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 N.quitadosAreal=alaLimpia((x,z)=>alaVerdeAreal(x,z)||Math.hypot(x-96.7,z-14.51)<.24,/^(arboles|bosque|flores|setos)/);
 // franja verde: borde norte y sur a cada paso
 const B=[];for(let x=97.05;x<=102.15;x+=.05){let a=null,b=null;for(let z=14.22;z<14.96;z+=.01){if(/^verde/.test(vblSuelo(x,z)||'')){if(a==null)a=z;b=z}}if(a!=null&&b-a>.12)B.push([x,a,b])}if(B.length<20)return;
 const en=x=>{let q=B[0];for(const b of B)if(Math.abs(b[0]-x)<Math.abs(q[0]-x))q=b;return q},pu=(x,t)=>{const q=en(x);return[x,q[1]+(q[2]-q[1])*t]},ocu=[],plan=(x,t,r,h,e,c)=>{const p=pu(x,t);if(Math.abs(p[0]-97.93)<.27||Math.hypot(p[0]-100.95,p[1]-en(100.95)[1]-.12)<.15)return;if(ocu.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<(r+o[2])*.62))return;const y=su(...p);ocu.push([...p,r]);if(!(typeof arbPon==='function'&&arbPon(p[0],y,p[1],r,h,e,c))){add(GM.MAD,pgbCil(.005,.007,h*.6,p[0],y+h*.3,p[1],5));const g=new THREE.IcosahedronGeometry(1,1);g.scale(r,h*.32,r);g.translate(p[0],y+h*.68,p[1]);add(GM.CES,g)}if(e!=='ma')CH.push(pgbCaja(.013,.12,.013,p[0],y+.06,p[1]));N.arbolesAreal=(N.arbolesAreal||0)+1};
 for(let x=99.15;x<102.1;x+=.155)plan(x+rn()*.03,.8,.092+rn()*.018,.41+rn()*.07,'fr',rn()<.5?0x7a9a3e:0x6a8f3c);   // plátanos junto a la acera
 for(let x=99.25;x<102.1;x+=.21)plan(x+rn()*.06,.24+rn()*.12,.072+rn()*.02,.33+rn()*.08,rn()<.18?'ab':'fr',rn()<.5?0x56803a:0x8a9a3c);
 for(let x=97.2;x<99.1;x+=.17)plan(x+rn()*.05,.2+rn()*.65,.05+rn()*.02,.24+rn()*.12,'fr',rn()<.4?0x8a9a3c:0x5f8a3c);
 for(let i=0;i<70;i++)plan(97.1+rn()*5,rn()<.6?.9:.08+rn()*.8,.02+rn()*.016,.05+rn()*.04,'ma',[0x3f6a30,0x4d6b3a,0x5a4a44][rn()*3|0]);
 // las zanjas de tierra entre la acera y las casas (losa) o el parque (césped)
 for(const[k,mt,nom,e]of[['L',M.LOS,'aceras_areal',.075],['V',M.CES,'aceras_areal_cesped',.05]]){const P=[],T=[],I=[];for(const q0 of ALA.D.RE[k]){const q=q0.map(v=>v/10000),b=P.length/3;for(let i=0;i<12;i+=3){P.push(q[i],q[i+2]+.0004,q[i+1]);T.push(q[i]/e,q[i+1]/e)}const n=(q[4]-q[1])*(q[6]-q[0])-(q[3]-q[0])*(q[7]-q[1]);I.push(...(n>0?[b,b+1,b+2,b+1,b+3,b+2]:[b,b+2,b+1,b+1,b+2,b+3]))}if(!I.length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mt);o.name=nom;o.receiveShadow=true;G.add(o)}
 // valla de madera del lado de las vías
 if(!LT)for(let i=1;i<B.length;i++){const a=B[i-1],b=B[i];if(b[0]-a[0]>.08)continue;for(let k=0;k<2;k++){const t=(k+.5)/2,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t+.004,y=su(x,z),r=-Math.atan2(b[1]-a[1],b[0]-a[0]);add(M.TAB,pgbCaja(.0035,.03,.0025,x,y+.014,z,r));for(const h of[.012,.024])add(M.TAB,pgbCaja(.0262,.0028,.0012,x,y+h,z,r))}}
 // campo de futbito con su malla
 {const x=97.93,q=en(x),zc=(q[1]+q[2])/2,w=.42,d=Math.min(.21,q[2]-q[1]-.03),P=[],T=[],I=[],q0=en(x-w/2),q1=en(x+w/2),ry=Math.atan2((q1[1]+q1[2]-q0[1]-q0[2])/2,w),pt=(u,v)=>[x+u*Math.cos(ry)-v*Math.sin(ry),zc+u*Math.sin(ry)+v*Math.cos(ry)];
  let ym=-9;for(let j=0;j<=4;j++)for(let i=0;i<=8;i++)ym=Math.max(ym,su(...pt((i/8-.5)*w,(j/4-.5)*d)));for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){const p=pt((i-.5)*w,(j-.5)*d);P.push(p[0],ym+.0015,p[1]);T.push(i,j)}I.push(0,2,1,1,2,3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();add(M.CAM,g);
  for(const[u0,v0,u1,v1]of[[-.5,-.5,.5,-.5],[.5,-.5,.5,.5],[.5,.5,-.5,.5],[-.5,.5,-.5,-.5]]){const a=pt(u0*w,v0*d),b=pt(u1*w,v1*d),L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=-Math.atan2(b[1]-a[1],b[0]-a[0]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;add(M.BOR,pgbCaja(L,.02,.003,cx,ym-.0075,cz,r));add(M.RED,pgbCaja(L,.085,.0004,cx,ym+.044,cz,r));add(M.VER,pgbCaja(L,.0016,.0012,cx,ym+.086,cz,r));CH.push(pgbCaja(L,.09,.003,cx,ym+.045,cz,r));const n=Math.round(L/.055);for(let i=0;i<n;i++)add(M.VER,pgbCil(.0008,.0008,.086,a[0]+(b[0]-a[0])*i/n,ym+.043,a[1]+(b[1]-a[1])*i/n,5))}
  for(const s of[-1,1]){const p=pt(s*w*.475,0),r=-ry;for(const k of[-1,1]){const e=pt(s*w*.475,k*.021);add(M.BCO,pgbCil(.0009,.0009,.05,e[0],ym+.026,e[1],6))}add(M.BCO,pgbCaja(.0016,.0025,.044,p[0],ym+.051,p[1],r))}}
 // parque infantil: suelo de caucho, columpio y tobogán
 {const x=100.95,z=en(x)[1]+.12,y=su(x,z)+.002,m=(mt,L)=>{for(const g of L)add(mt,alaM(g,x,y,z,.12))};m(M.CAU,[alaC(6.2,6.2,.3,0,-.28,0,26)]);m(M.JUB,[alaT([-3.6,0,-1],[-3.4,2.3,-2],.06,.06),alaT([-3.6,0,-3],[-3.4,2.3,-2],.06,.06),alaT([-.4,0,-1],[-.6,2.3,-2],.06,.06),alaT([-.4,0,-3],[-.6,2.3,-2],.06,.06),alaB(3.0,.09,.09,-2,2.3,-2)]);m(M.HIE,[-2.7,-1.4].flatMap(u=>[alaT([u-.2,.5,-2],[u-.2,2.3,-2],.015,.015,4),alaT([u+.2,.5,-2],[u+.2,2.3,-2],.015,.015,4),alaB(.5,.05,.22,u,.5,-2)]));
  m(M.JUA,[alaB(1.2,.1,1.2,1.6,1.5,1.4),alaB(.7,.06,2.7,1.6,.85,3.1,.52),...[[1.05,.85],[2.15,.85],[1.05,1.95],[2.15,1.95]].map(([a,b])=>alaC(.06,.06,2.6,a,0,b,6))]);m(M.CAU,[alaC(.02,1.15,.8,1.6,2.6,1.4,4)]);CH.push(pgbCaja(.03,.05,.03,x+.022,y+.025,z+.02))}
 // rotonda: «A Paelleira», gran plato de acero con agua
 {const x=96.7,z=14.51;let y=-9;for(let i=0;i<8;i++)y=Math.max(y,su(x+Math.cos(i*.785)*.13,z+Math.sin(i*.785)*.13));const p=(m,g)=>add(m,alaM(g,x,y,z));p(M.GRN,alaC(12.2,12.4,.25,0,-.12,0,48));p(M.COR,alaC(10.6,9.2,.75,0,.1,0,48));p(M.COR,alaC(10.75,10.75,.08,0,.82,0,48));p(M.AGU,alaC(10.2,10.2,.02,0,.89,0,48));
  const n=LT?8:20;for(let i=0;i<n;i++){const a=i/n*6.283,c=Math.cos(a),s=Math.sin(a),P=[];for(let k=0;k<=7;k++){const t=k/7,r=8.6-3.6*t;P.push(new THREE.Vector3(c*r,.9+6*t*(1-t),s*r))}p(M.CHO,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),8,.05,5))}for(let i=0;i<5;i++)p(M.CHO,alaC(.04,.16,2.6+i*.3,Math.cos(i*1.257)*.8,.9,Math.sin(i*1.257)*.8,6));CH.push(alaM(alaC(10.7,10.7,1.4,0,0,0,20),x,y,z))}
 gvfMonta(G,PARTS,CH);G.traverse(o=>{if(o.isMesh&&o.material===M.RED)o.castShadow=false});for(const o of G.children)if(/^aceras_areal/.test(o.name)){GROUND.push(o);try{colaBVH(o,true)}catch(e){}}ALA.GA=G;N.msAreal=Math.round(performance.now()-t0)}
function alaChk(){if(window.__ALA_OFF||typeof MAPA==='undefined'||!MAPA||ALA.err)return;const S=id=>UZC_S.find(q=>q.id===id),ya=id=>S(id)&&S(id).hecha;
 if(!ALA.D){if(ALA.pide||!ZROOTS.some(z=>z.root&&z.root.parent&&z.root.name==='puerto'))return;ALA.pide=1;fetch('alameda.json').then(r=>r.json()).then(d=>{d.H=d.H.map(h=>h.map(v=>v/10000));ALA.D=d}).catch(e=>{ALA.err='datos '+e});return}
 try{if(!ALA.G&&ya('AN')&&ya('AS')&&ya('R1')){alaParque();return}if(!ALA.GA&&!ALA.arealNo&&ya('R3')){alaAreal();if(!ALA.GA)ALA.arealNo=1;return}
  if(window.LITE||!EDF.on||SUBE.cola.length)return;for(const id in ALA_F)if(!ALA.F[id]&&ya(id)){const t=performance.now();ALA.F[id]=psfCrea(S(id),ALA_F[id],'alameda_fachadas_'+id);ALA.n['ms'+id]=Math.round(performance.now()-t);return}}catch(e){console.warn('alameda',e);ALA.err=String(e)+' '+String(e.stack).slice(0,500)}}
setInterval(()=>{try{alaChk()}catch(e){}},1000);
// las fachadas se dibujan solo de cerca
setInterval(()=>{try{const p=driving?[P.x,P.y]:[ctl.target.x,ctl.target.z];for(const id in ALA.F){const L=UZC_S.find(q=>q.id===id).L,a=L[0],b=L[L.length-1];ALA.F[id].visible=Math.hypot(Math.max(a[0]-p[0],0,p[0]-b[0]),Math.max(Math.min(a[1],b[1])-.4-p[1],0,p[1]-Math.max(a[1],b[1])-.4))<7}}catch(e){}},700);
// ---------- fin de alameda.js
