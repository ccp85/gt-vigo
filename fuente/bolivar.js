// ---------- Venezuela, Simón Bolívar y Padre Don Rúa con detalle (bolivar.js)
// Repaso con Street View (las dos aceras), la ortofoto del IGN (PNOA) y OpenStreetMap (diciembre 2026). Va después de
// policarpo.js y usa sus utilidades (pgbMuro, pgbJunta, pgbCaja...). Toda la geometría es propia.
// 1) Colexio Maristas El Pilar (Rúa de Venezuela 20): en lugar de la fila de pisos con galerías del catastro, el colegio
//    como es (rehecho con Street View y la ortofoto): bloque largo levantado sobre un zócalo alto de granito tostado en
//    bruto, con la escalinata de la entrada; planta de entrada de sillería con los huecos de cristal y la banda azul del
//    rótulo; dos plantas de ventana corrida de cristal azul claro con montantes grises entre antepechos blancos; la última
//    planta de ventanas cuadradas sobre gris perla, y cubierta de teja a cuatro aguas. Al oeste, la torre de granito: ocho
//    plantas de sillería tostada con ventanas sueltas, azotea blanca con peto y casetón (en la ortofoto es la azotea clara
//    que hay al lado del tejado rojo).
// 2) Colexio María Auxiliadora, Salesianas (Rúa de Venezuela 9): casa de sillería beige cálida de cuatro plantas con
//    pilastras, ventanas recercadas, cornisa, tejado de teja y pináculos en las esquinas.
// 3) Pistas del Maristas detrás del colegio como en la ortofoto: la de fútbol sala verde, la de baloncesto roja y una
//    gris, con sus líneas blancas.
// 4) Simón Bolívar: cada fachada con su color (el bloque beige de bandas marrones y el blanco al oeste, el gris azulado
//    de bandas y el de hormigón claro al este).
// 5) Árboles en las aceras: ciruelos de hoja morada y árboles de copa verde alternos en Venezuela, tilos en Simón
//    Bolívar y Padre Don Rúa, solo donde la acera es ancha y está libre.
// Segunda pasada:
// 6) Pabellón del Maristas: la nave grande detrás del colegio, de hormigón gris claro con la banda alta de ventanas y
//    cubierta gris nervada a dos aguas muy tendida (en el catastro era un bajo de una planta).
// 7) Parque infantil de la Rúa de Venezuela, la isleta alargada del cruce con Simón Bolívar y Padre Don Rúa, como en la
//    ortofoto y Street View, alrededor de la cúpula de cuerdas que ya había: suelo de caucho gris con ondas roja,
//    rosa, azul y ocre; el montículo rojo; dos areneros con marco de madera; dos balancines de muelle; los
//    bancos verde, azul y rojo en el borde con su parterre de flores detrás.
// Tercera pasada (calle):
// 8) Carril bici verde de la Rúa de Venezuela pegado al bordillo de la acera norte, con su línea blanca discontinua.
// 9) Farolas clásicas negras de farol en el tramo estrecho del este (desde El Corte Inglés hasta Pizarro); en el resto
//    de Venezuela, árboles. Las aceras se buscan ahora por la malla del suelo (calzada / aceras), no por la cuadrícula
//    del mapa, que aquí marcaba la acera como calzada: salen muchos más árboles y en su sitio.
// window.__VBL_OFF=true (o ?bolivar=0) lo deja como antes; estado en window.__VBL.
const VBL={hecha:0,arb:{},n:0,err:null,t:0};window.__VBL=VBL;
try{if(new URLSearchParams(location.search).get('bolivar')==='0')window.__VBL_OFF=true}catch(e){}
const VBL_L={VZ:[[86.931,23.017],[87.289,23.052],[87.751,23.216],[88.94,23.689],[91.104,24.507],[92.125,24.866],[92.499,24.971],[94.338,25.555],[98.742,26.832]],
 SB:[[93.477,24.698],[94.43,22.855]],PD:[[93.26,25.23],[93.08,25.64],[92.9,26.03],[92.78,26.3],[92.55,26.4]]};
function vblEn(L,s){let a=L[0],acc=0;for(let i=1;i<L.length;i++){const b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=acc+l||i===L.length-1){const t=(s-acc)/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l]}acc+=l;a=b}}
// punto a la distancia s del principio del eje y d hacia un lado (lado 1: izquierda mirando al final del eje, -1: derecha)
function vblPt(L,s,d,lado){const[x,z,tx,tz]=vblEn(L,s);return[x+tz*d*lado,z-tx*d*lado]}
// huellas de los dos colegios (en el eje de Venezuela: s y distancia a la fachada; los dos a 0,2 de la calzada)
const VBL_MAR={s0:3.91,s1:5.08,d0:.205,d1:.44,lado:-1,alto:.39};   // Maristas, acera sur
const VBL_MART={s0:3.6,s1:3.91,d0:.212,d1:.6,lado:-1,alto:.63};    // su torre de granito, al oeste (azotea blanca en la ortofoto)
const VBL_SAL={s0:1.92,s1:2.32,d0:.205,d1:.47,lado:1,alto:.29};     // Salesianas, acera norte
// pabellón del Maristas (cuatro esquinas: norte-oeste, norte-este, sur-este, sur-oeste) e isleta del parque infantil
const VBL_PAB=[[90.22,25.27],[91.2,25.68],[91.1,25.88],[90.12,25.47]];
const VBL_PAR=[[92.84,24.83],[93.47,24.84],[93.68,24.97],[93.83,25.13],[93.78,25.17],[93.38,25.08],[93.05,24.96],[92.86,24.9]];
// para esconder: hacia la calle se alarga 0,07 (galerías y balcones del catastro que sobresalían de la fachada)
function vblHuellaOc(H){return vblHuella(Object.assign({},H,{d0:H.d0-.07+.004}),-.004)}
function vblHuella(H,m=0){const P=[];for(const s of[H.s0-m,H.s1+m])for(const d of(s===H.s0-m?[H.d0-m,H.d1+m]:[H.d1+m,H.d0-m]))P.push(vblPt(VBL_L.VZ,s,d,H.lado));return P}

// ---------- colores de Simón Bolívar y de los dos colegios (desde subeMalla, antes que los de Venezuela)
// [eje, lado (1 oeste / -1 este en Simón Bolívar), s0, s1, r, g, b, tipo]
const VBL_R=[['SB',1,0,.55,.84,.76,.62,2],['SB',1,.55,2.2,.92,.91,.89,2],['SB',-1,0,.5,.56,.59,.65,2],['SB',-1,.5,2.2,.82,.80,.75,2]];
function vblProj(L,x,z){let b=null,acc=0;for(let i=1;i<L.length;i++){const a=L[i-1],c=L[i],dx=c[0]-a[0],dz=c[1]-a[1],l2=dx*dx+dz*dz,l=Math.sqrt(l2),t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),
 qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(x-qx,z-qz);if(!b||d<b.d)b={d,s:acc+l*t,lado:(dx*(z-a[1])-dz*(x-a[0]))<0?1:-1};acc+=l}return b}
function vblColor(gx,gz,pts){if(window.__VBL_OFF)return null;
 if(pgbDentro(gx,gz,vblHuella(VBL_MAR,.03))||pgbDentro(gx,gz,vblHuella(VBL_MART,.03))||pgbDentro(gx,gz,vblHuella(VBL_SAL,.03))||pgbDentro(gx,gz,VBL_PAB))return null;   // se esconden: los hace el modelo
 const p=vblProj(VBL_L.SB,gx,gz);if(p.d>.6)return null;let dm=p.d;for(const q of pts){const r=vblProj(VBL_L.SB,q[0],q[1]);if(r.d<dm)dm=r.d}if(dm>.3)return null;
 for(const r of VBL_R)if(r[1]===p.lado&&p.s>=r[2]&&p.s<r[3]){const v=.97+.06*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);VBL.col=(VBL.col||0)+1;return[0,r[4]*v,r[5]*v,r[6]*v,r[7]]}return null}

function vblChk(){if(window.__VBL_OFF)return;const ahora=performance.now();if(ahora-VBL.t<900)return;VBL.t=ahora;if(typeof MAPA==='undefined'||!MAPA)return;
 const p1=vblPt(VBL_L.VZ,4.5,.1,-1),p2=vblPt(VBL_L.VZ,2.1,.1,1);
 if(!VBL.hecha&&sueloRap(p1[0],p1[1])!=null&&sueloRap(p2[0],p2[1])!=null){VBL.hecha=-1;setTimeout(()=>{try{vblCrea()}catch(e){console.warn('bolivar',e);VBL.err=String(e)+' '+String(e.stack).slice(0,500)}},1500)}
 if(VBL.hecha===1)try{vblOculta()}catch(e){}
 try{vblArboles()}catch(e){VBL.errA=String(e)}}
setInterval(()=>{try{vblChk()}catch(e){}},2000);

// esconder (triángulo a triángulo) lo del catastro y las piezas que quedaban dentro de las huellas de los colegios
function vblOculta(){const HU=[vblHuellaOc(VBL_MAR),vblHuellaOc(VBL_MART),vblHuellaOc(VBL_SAL),pgbEncoge(VBL_PAB,.98)];
 scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas)/.test(o.name))return;const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!pos||!ix)return;
  o.updateMatrixWorld(true);const k=o.uuid+':'+ix.count;if(VBL['h'+k])return;VBL['h'+k]=1;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(!HU.some(P=>P.some(p=>p[0]>bb.min.x&&p[0]<bb.max.x&&p[1]>bb.min.z&&p[1]<bb.max.z)))return;const e=o.matrixWorld.elements;let n=0;
  for(let t=0;t<ix.count;t+=3){let sx=0,sz=0;for(let j=0;j<3;j++){const i=ix.getX(t+j),x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);sx+=e[0]*x+e[4]*y+e[8]*z+e[12];sz+=e[2]*x+e[6]*y+e[10]*z+e[14]}
   sx/=3;sz/=3;if(HU.some(P=>pgbDentro(sx,sz,P))){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0);n++}}
  if(n){ix.needsUpdate=true;VBL.ocultos=(VBL.ocultos||0)+n}})}

let VBL_M=null;
function vblMats(){if(VBL_M)return VBL_M;let s=31;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const sil=(x,X,Y,W,H,base,v,hh=10,tono=[0,-3,-9])=>{x.fillStyle=`rgb(${base-30},${base-32},${base-36})`;x.fillRect(X,Y,W,H);let y=Y,f=0;while(y<Y+H){const o=(f&1)*12;for(let i=X-o;i<X+W;i+=24){const c=base+(rn()-.5)*v;x.fillStyle=`rgb(${c+tono[0]|0},${c+tono[1]|0},${c+tono[2]|0})`;x.fillRect(Math.max(X,i+1),y+1,Math.min(23,X+W-i-1),Math.min(hh-1,Y+H-y-1))}y+=hh;f++}};
 const vid=(x,X,Y,w,h,c1='#5f7f99',c2='#2c3e4e')=>{const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(X,Y,w,h);x.fillStyle='rgba(210,230,245,.22)';x.fillRect(X,Y,w,Math.max(2,h*.15))};
 // Maristas, vano de 128 x 512 (5 m de fachada; de abajo arriba): zócalo alto de granito tostado en bruto (el muro que levanta el
 // colegio sobre la acera), planta de entrada de sillería con los huecos de cristal oscuro y la banda azul del rótulo encima, dos
 // plantas de ventana corrida de cristal azul claro con montantes grises entre antepechos blancos, última planta de ventanas
 // cuadradas sobre fondo gris perla y el remate
 const bruto=(x,X,Y,W,H,hh,base,v)=>{x.fillStyle=`rgb(${base[0]-40},${base[1]-40},${base[2]-40})`;x.fillRect(X,Y,W,H);let y=Y,f=0;while(y<Y+H){let i=X-((f*13)%24);while(i<X+W){const l=18+rn()*22,c=(rn()-.5)*v;
   x.fillStyle=`rgb(${base[0]+c|0},${base[1]+c|0},${base[2]+c|0})`;x.fillRect(Math.max(X,i+1),y+1,Math.min(l-2,X+W-i-1),Math.min(hh-2,Y+H-y-1));x.fillStyle='rgba(255,255,255,.08)';x.fillRect(Math.max(X,i+1),y+1,Math.min(l-2,X+W-i-1),2);i+=l}y+=hh;f++}};
 const tMAR=lienzo(128,512,(x,W,H)=>{x.fillStyle='#cfccc4';x.fillRect(0,0,W,H);
  bruto(x,0,412,W,100,20,[176,158,128],34);                                                       // zócalo en bruto
  bruto(x,0,312,W,100,14,[186,170,142],22);for(const X of[22,76]){x.fillStyle='rgba(60,50,40,.4)';x.fillRect(X-3,333,36,46);vid(x,X,336,30,40,'#5b6f7e','#26313a');x.fillStyle='#9c8f78';x.fillRect(X-4,376,38,4)}   // planta de entrada: sillería con ventanas sueltas
  x.fillStyle='#244f93';x.fillRect(0,294,W,20);x.fillStyle='#e9eef6';x.fillRect(0,294,W,2);x.fillStyle='#1b3c70';x.fillRect(0,312,W,3);   // banda azul del rótulo
  for(let k=0;k<2;k++){const y=110+k*92;x.fillStyle='#ecebe6';x.fillRect(0,y,W,92);vid(x,0,y+22,W,58,'#bcd6e6','#7da3bd');x.fillStyle='#8d949a';for(let i=0;i<W;i+=32)x.fillRect(i,y+22,4,58);
   x.fillRect(0,y+22,W,3);x.fillRect(0,y+77,W,3);x.fillStyle='#d2d1cb';x.fillRect(0,y+86,W,6)}
  x.fillStyle='#dcdbd6';x.fillRect(0,30,W,80);for(const X of[14,46,78,110-8])vid(x,X,46,22,34,'#7f9fb6','#3d5468');x.fillStyle='#b9b7b0';x.fillRect(0,104,W,6);
  x.fillStyle='#c4c2bb';x.fillRect(0,0,W,30);x.fillStyle='#a9a7a0';x.fillRect(0,26,W,4)});
 // torre de granito del Maristas (al oeste): sillería tostada, ocho plantas de ventanas sueltas de cristal oscuro, zócalo en bruto
 const tMAT=lienzo(128,512,(x,W,H)=>{bruto(x,0,0,W,H,14,[184,166,136],26);bruto(x,0,446,W,66,20,[172,154,124],32);
  for(let k=0;k<7;k++){const y=380-k*56;for(const X of[16,72]){x.fillStyle='rgba(60,50,40,.35)';x.fillRect(X-3,y-3,46,40);vid(x,X,y,40,34,'#6d8aa0','#2f4352');x.fillStyle='#c9c3b6';x.fillRect(X+19,y,2,34);x.fillStyle='#a89a82';x.fillRect(X-4,y+34,48,4)}}
  x.fillStyle='#a89a82';x.fillRect(0,0,W,10)});
 // Salesianas: sillería beige cálida, pilastras y ventanas recercadas (vano 128 x 512, cuatro plantas)
 const tSAL=lienzo(128,512,(x,W,H)=>{sil(x,0,0,W,H,196,18,12,[6,-4,-22]);x.fillStyle='rgba(120,95,60,.18)';x.fillRect(0,0,10,H);x.fillRect(W-10,0,10,H);
  for(let k=0;k<4;k++){const y=H-110-k*100;x.fillStyle='#e8dcc2';x.fillRect(34,y-6,60,82);vid(x,40,y,48,70,'#4d5d6a','#232b33');x.fillStyle='#f3efe6';x.fillRect(63,y,2,70);x.fillRect(40,y+24,48,2);x.fillStyle='#a8916b';x.fillRect(30,y+76,68,6)}
  x.fillStyle='#a8916b';x.fillRect(0,H-26,W,26);x.fillStyle='#9b855f';x.fillRect(0,50,W,12)});
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const tPAB=lienzo(128,256,(x,W,H)=>{x.fillStyle='#cfd0cc';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=32){x.fillStyle='#bdbeba';x.fillRect(i,0,3,H)}
  x.fillStyle='#e6ebee';x.fillRect(0,40,W,46);for(let i=4;i<W;i+=16){x.fillStyle='#a9bccb';x.fillRect(i,44,12,38)}x.fillStyle='#9a9b97';x.fillRect(0,H-20,W,20);x.fillStyle='#5d7f9c';x.fillRect(40,H-90,48,70)});
 const tCHA=lienzo(256,256,(x,W,H)=>{x.fillStyle='#8b8f92';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=8){x.fillStyle=i%16?'#9ca0a3':'#7c8083';x.fillRect(i,0,4,H)}});
 // caucho del parque: gris con ondas de colores (se repite cada 0,4 del juego)
 const tCAU=lienzo(512,512,(x,W,H)=>{x.fillStyle='#7f8489';x.fillRect(0,0,W,H);const onda=(y0,a,col,w)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();for(let i=0;i<=W;i+=8){const y=y0+Math.sin(i/W*6.283*2)*a;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()};
  onda(80,30,'#c4524f',34);onda(190,22,'#d98c9a',20);onda(300,34,'#5f93c2',26);onda(420,26,'#c9a04e',22);for(let i=0;i<4000;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*.08})`;x.fillRect(Math.random()*W,Math.random()*H,2,2)}});
 tCAU.repeat.set(1,1);
 VBL_M={NEG:M(0x1d1f21,{roughness:.5,metalness:.5}),BICI:M(0x4e9e6a,{roughness:.85}),PAB:M(0xffffff,{map:tPAB}),CHA:M(0xffffff,{map:tCHA,roughness:.5,metalness:.4}),CAU:M(0xffffff,{map:tCAU,roughness:.95}),CUE:M(0x9a3d33,{roughness:.7}),MAS:M(0x6b6f73,{roughness:.4,metalness:.6}),
  MON:M(0xb4463f,{roughness:.9}),MAD:M(0x8a6440,{roughness:.9}),ARE:M(0xd8c393,{roughness:1}),BV:M(0x2f8f4e,{roughness:.6}),BA:M(0x2d6fd1,{roughness:.6}),BR:M(0xd23b31,{roughness:.6}),
  PAT:M(0x2b2b2b,{roughness:.6,metalness:.5}),FLO:M(0xd84a6b,{roughness:.9,flatShading:true}),BOJ:M(0x3f6e35,{roughness:.9,flatShading:true}),AMA:M(0xf0c419,{roughness:.6}),
  MAR:M(0xffffff,{map:tMAR}),MAT:M(0xffffff,{map:tMAT}),SAL:M(0xffffff,{map:tSAL}),TEJ:M(0xb65a3d,{roughness:.8}),AZO:M(0xe6e4dd,{roughness:.9}),BAZ:M(0x244f93,{roughness:.6}),GRAO:M(0xa89a82,{roughness:.9}),TEJO:M(0x8f4430),GRA:M(0xb3ada1),SALP:M(0xcdb991),
  VERDE:M(0x3f8c5a,{roughness:.75}),ROJA:M(0xb5543f,{roughness:.75}),GRIS:M(0x8d9499,{roughness:.8}),LIN:M(0xf3f3ef,{roughness:.7}),
  TRON:M(0x5a4636),MOR:M(0x6a2c3c,{roughness:.9,flatShading:true}),VER:M(0x4f7b38,{roughness:.9,flatShading:true}),TIL:M(0x5f8f3e,{roughness:.9,flatShading:true})};
 return VBL_M}

function vblCrea(){const t0=performance.now(),M=vblMats(),PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};
 vblOculta();vblEdificio(add,M,VBL_MAR,'mar');vblTorre(add,M,VBL_MART);vblEdificio(add,M,VBL_SAL,'sal');vblPistas(add,M);
 try{vblPabellon(add,M)}catch(e){VBL.errP=String(e)}try{vblParque(add,M)}catch(e){VBL.errQ=String(e)}
 const G=new THREE.Group();G.name='bolivar_colegios';pgbJunta(G,PARTS);scene.add(G);VBL.G=G;VBL.hecha=1;VBL.ms=Math.round(performance.now()-t0)}
// un edificio de planta casi rectangular siguiendo el eje de Venezuela (s0-s1 a lo largo, d0-d1 hacia dentro)
function vblEdificio(add,M,H,tipo){const L=VBL_L.VZ,pt=(s,d)=>vblPt(L,s,d,H.lado),n=Math.max(2,Math.round((H.s1-H.s0)/.12));
 let g0=9;for(let i=0;i<=n;i++){const s=H.s0+(H.s1-H.s0)*i/n,p=pt(s,H.d0-.02);g0=Math.min(g0,pgbAlto(p[0],p[1]))}g0-=.01;const yT=g0+H.alto;
 const F=[],B=[];for(let i=0;i<=n;i++){const s=H.s0+(H.s1-H.s0)*i/n;F.push(pt(s,H.d0));B.push(pt(s,H.d1))}
 // el exterior queda a la derecha del sentido del muro: fachada recorrida según el lado
 const muroY=(a,b,mat,paso,y0,y1)=>add(mat,H.lado<0?pgbMuro(b,a,y0,y1,paso):pgbMuro(a,b,y0,y1,paso)),muro=(a,b,mat,paso)=>muroY(a,b,mat,paso,g0,yT);
 const corte=n;   // (la torre de granito del Maristas va aparte, al oeste: vblTorre)
 for(let i=0;i<n;i++)muro(F[i],F[i+1],tipo==='mar'?(i<corte?M.MAR:M.MAT):M.SAL,tipo==='mar'?.07:.075);
 for(let i=0;i<n;i++)muro(B[i+1],B[i],tipo==='mar'?M.MAR:M.SAL,.1);muro(B[0],F[0],tipo==='mar'?M.MAR:M.SAL,.1);muro(F[n],B[n],tipo==='mar'?M.MAR:M.SAL,.1);
 const P=[...F,...B.slice().reverse()];add(M.GRA,pgbTapa(P,yT));
 // cornisa
 for(let i=0;i<n;i++){const a=F[i],b=F[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);const o=vblPt(L,H.s0+(H.s1-H.s0)*(i+.5)/n,H.d0-.006,H.lado);
  add(tipo==='mar'?M.GRA:M.SALP,pgbCaja(l+.002,.01,.014,o[0],yT-.004,o[1],ang))}
 // cubierta de teja a cuatro aguas (Maristas: la torre del este un poco más alta, con su propio tejado)
 const tejado=(sA,sB,y,h)=>{const Q=[pt(sA,H.d0-.008),pt(sB,H.d0-.008),pt(sB,H.d1+.008),pt(sA,H.d1+.008)];const T=pgbEncoge(Q,.45);
  add(M.TEJ,pgbTronco(Q,T,y,y+h));add(M.TEJO,pgbTapa(T,y+h))};
 if(tipo==='mar'){tejado(H.s0,H.s1,yT,.06);
  // entrada: escalinata de granito que sube del todo de la acera al vestíbulo, con sus dos muretes
  const sE=4.3,w=.07,nE=5;for(let k=0;k<nE;k++){const p=pt(sE,H.d0-.004-(nE-k)*.006),ang=-Math.atan2(...(()=>{const a=pt(sE-.05,H.d0),b=pt(sE+.05,H.d0);return[b[1]-a[1],b[0]-a[0]]})());
   add(M.GRA,pgbCaja(w,.015*(k+1),.0062,p[0],g0+.0075*(k+1),p[1],ang))}
  {const a=pt(sE-.05,H.d0),b=pt(sE+.05,H.d0),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]),p=pt(sE,H.d0-.0015);add(M.NEG,pgbCaja(.066,.052,.003,p[0],g0+.078+.026,p[1],ang));add(M.BAZ,pgbCaja(.074,.008,.006,p[0],g0+.078+.056,p[1],ang))}   // puerta de cristal y su rótulo
  for(const sg of[-1,1]){const a=pt(sE-.05,H.d0),b=pt(sE+.05,H.d0),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]),p=pt(sE+sg*(w/2+.003),H.d0-.019);add(M.GRAO,pgbCaja(.006,.085,.038,p[0],g0+.042,p[1],ang))}}
 else{tejado(H.s0,H.s1,yT,.075);for(const s of[H.s0,H.s1])for(const d of[H.d0,H.d1]){const p=pt(s,d);add(M.SALP,pgbCil(.006,.008,.012,p[0],yT+.006,p[1],8));const c=new THREE.ConeGeometry(.006,.04,6);c.translate(p[0],yT+.032,p[1]);add(M.SALP,c)}}}
// torre de granito del Maristas: prisma de sillería con azotea blanca, peto y casetón
function vblTorre(add,M,H){const L=VBL_L.VZ,pt=(s,d)=>vblPt(L,s,d,H.lado),n=Math.max(2,Math.round((H.s1-H.s0)/.07));
 let g0=9;for(let i=0;i<=n;i++){const p=pt(H.s0+(H.s1-H.s0)*i/n,H.d0-.02);g0=Math.min(g0,pgbAlto(p[0],p[1]))}g0-=.01;const yT=g0+H.alto;
 const F=[],B=[];for(let i=0;i<=n;i++){const s=H.s0+(H.s1-H.s0)*i/n;F.push(pt(s,H.d0));B.push(pt(s,H.d1))}
 const muro=(a,b)=>add(M.MAT,pgbMuro(b,a,g0,yT,.07));for(let i=0;i<n;i++){muro(F[i],F[i+1]);muro(B[i+1],B[i])}muro(B[0],F[0]);muro(F[n],B[n]);
 const P=[...F,...B.slice().reverse()];add(M.AZO,pgbTapa(P,yT));
 for(let i=0;i<n;i++){const a=F[i],b=F[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]),o=pt(H.s0+(H.s1-H.s0)*(i+.5)/n,H.d0-.004);add(M.GRAO,pgbCaja(l+.002,.012,.01,o[0],yT+.004,o[1],ang))}
 // peto de la azotea y casetón de la escalera
 const Q=pgbEncoge(P,.97);for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;add(M.GRA,pgbCaja(l,.02,.004,(a[0]+b[0])/2,yT+.01,(a[1]+b[1])/2,-Math.atan2(b[1]-a[1],b[0]-a[0])))}
 const c=pt((H.s0+H.s1)/2+.04,(H.d0+H.d1)/2+.06),a0=pt(H.s0,H.d0),a1=pt(H.s1,H.d0);add(M.GRA,pgbCaja(.09,.04,.07,c[0],yT+.02,c[1],-Math.atan2(a1[1]-a0[1],a1[0]-a0[0])))}
// ---------- 6) pabellón del Maristas
function vblPabellon(add,M){const Q=VBL_PAB;let g0=9;for(const p of Q)g0=Math.min(g0,pgbAlto(p[0],p[1]));g0-=.01;const yT=g0+.24,yC=yT+.035;
 for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];add(M.PAB,pgbMuro(b,a,g0,yT,.1))}   // Q da la vuelta noroeste-noreste-sureste-suroeste: el muro va al revés para que mire hacia fuera
 // cubierta a dos aguas muy tendida, cumbrera a lo largo (de oeste a este), con aleros
 const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ex=(p,c,k)=>[c[0]+(p[0]-c[0])*k,c[1]+(p[1]-c[1])*k];let cx=0,cz=0;for(const p of Q){cx+=p[0];cz+=p[1]}cx/=4;cz/=4;
 const R=Q.map(p=>ex(p,[cx,cz],1.03)),W=mid(R[0],R[3]),E=mid(R[1],R[2]);
 const tri=(a,b,c,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...a,...b,...c]),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,(Math.hypot(b[0]-a[0],b[2]-a[2]))/.06,0,0,Math.hypot(c[0]-a[0],c[2]-a[2])/.06]),2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array;for(let k=0;k<3;k++){const t=p[3+k];p[3+k]=p[6+k];p[6+k]=t}g.computeVertexNormals()}add(mat,g)};
 const v=(p,y)=>[p[0],y,p[1]];tri(v(R[0],yT),v(R[1],yT),v(E,yC),M.CHA);tri(v(R[0],yT),v(E,yC),v(W,yC),M.CHA);tri(v(R[3],yT),v(E,yC),v(R[2],yT),M.CHA);tri(v(R[3],yT),v(W,yC),v(E,yC),M.CHA);
 for(const[a,b,c] of[[Q[0],Q[3],W],[Q[1],Q[2],E]]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([...v(a,yT),...v(b,yT),...v(c,yC),...v(b,yT),...v(a,yT),...v(c,yC)]),3));g.computeVertexNormals();add(M.GRA,g)}}

// ---------- 7) parque infantil de la Rúa de Venezuela
function vblParque(add,M){const P=VBL_PAR,K=.004;
 // suelo de caucho (malla que sigue el terreno dentro de la isleta)
 let x0=9,x1=-9,z0=9,z1=-9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
 const Pi=pgbEncoge(P,.97),st=.02,V=[],U=[];for(let x=x0;x<x1;x+=st)for(let z=z0;z<z1;z+=st){const c=[x+st/2,z+st/2];if(!pgbDentro(c[0],c[1],Pi))continue;
  const q=[[x,z],[x+st,z],[x+st,z+st],[x,z+st]].map(p=>[p[0],pgbAlto(p[0],p[1])+K,p[1]]);for(const i of[0,2,1,0,3,2]){V.push(...q[i]);U.push(q[i][0]/.4,q[i][2]/.4)}}
 if(V.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(U),2));g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array,u=g.attributes.uv.array;for(let k=0;k<p.length;k+=9)for(let c=0;c<3;c++){const t=p[k+3+c];p[k+3+c]=p[k+6+c];p[k+6+c]=t}for(let k=0;k<u.length;k+=6)for(let c=0;c<2;c++){const t=u[k+2+c];u[k+2+c]=u[k+4+c];u[k+4+c]=t}g.computeVertexNormals()}add(M.CAU,g)}
 // (la cúpula de cuerdas ya estaba en el juego: se deja la que hay)
 // montículo rojo, areneros y balancines
 {const p=[93.5,25.02],g=new THREE.SphereGeometry(.035,12,6,0,6.283,0,Math.PI/2);g.scale(1,.55,.7);g.translate(p[0],pgbAlto(p[0],p[1]),p[1]);add(M.MON,g)}
 for(const p of[[93.4,25.04],[93.62,25.09]]){const y=pgbAlto(p[0],p[1]),w=.04;add(M.ARE,pgbCaja(w,.004,w,p[0],y+.004,p[1],.3));
  for(const[dx,dz,l,ry] of[[0,-w/2,w,.3],[0,w/2,w,.3],[-w/2,0,w,.3+Math.PI/2],[w/2,0,w,.3+Math.PI/2]]){const c=Math.cos(.3),s=Math.sin(.3);add(M.MAD,pgbCaja(l+.004,.008,.004,p[0]+dx*c+dz*s,y+.005,p[1]-dx*s+dz*c,ry))}}
 for(const[p,col] of[[[93.08,24.88],M.AMA],[[93.16,24.9],M.BA]]){const y=pgbAlto(p[0],p[1]);add(M.PAT,pgbCil(.0015,.0015,.012,p[0],y+.006,p[1],6));const b=new THREE.SphereGeometry(.007,8,6);b.scale(1.4,1,.8);b.translate(p[0],y+.017,p[1]);add(col,b)}
 // bancos de colores en el borde sur (mirando al parque) con su parterre de flores detrás
 const S0=P[7],S1=P[5],bc=[M.BV,M.BA,M.BR];for(let i=0;i<6;i++){const t=(i+.5)/6,x=S0[0]+(S1[0]-S0[0])*t,z=S0[1]+(S1[1]-S0[1])*t,dx=S1[0]-S0[0],dz=S1[1]-S0[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l,ry=-Math.atan2(dz,dx);
  const bx=x+nx*.025,bz=z+nz*.025,y=pgbAlto(bx,bz);add(bc[i%3],pgbCaja(.028,.0025,.009,bx,y+.016,bz,ry));add(bc[i%3],pgbCaja(.028,.01,.0018,bx-nx*.005,y+.024,bz-nz*.005,ry));
  for(const s of[-1,1])add(M.PAT,pgbCaja(.0015,.016,.009,bx+dx/l*s*.012,y+.008,bz+dz/l*s*.012,ry));
  for(let k=0;k<3;k++){const fx=x+nx*.008+dx/l*(k-1)*.012,fz=z+nz*.008+dz/l*(k-1)*.012,fy=pgbAlto(fx,fz);const f=new THREE.IcosahedronGeometry(.006,0);f.scale(1,.7,1);f.translate(fx,fy+.006,fz);add(k===1?M.FLO:M.BOJ,f)}}}

// pistas del colegio (planos pegados al suelo, cada vértice a su altura)
function vblPistas(add,M){const PIS=[[[[89.862,25.948],[90.325,26.148],[90.462,25.891],[90.001,25.689]],M.VERDE],[[[90.349,26.16],[90.804,26.359],[90.949,26.101],[90.491,25.902]],M.ROJA],
  [[[90.878,26.525],[91.115,26.62],[91.352,26.163],[91.114,26.064]],M.GRIS]];
 for(const[Q,mat] of PIS){const N=8,V=[];const at=(u,v)=>{const a=[Q[0][0]+(Q[1][0]-Q[0][0])*u,Q[0][1]+(Q[1][1]-Q[0][1])*u],b=[Q[3][0]+(Q[2][0]-Q[3][0])*u,Q[3][1]+(Q[2][1]-Q[3][1])*u];const x=a[0]+(b[0]-a[0])*v,z=a[1]+(b[1]-a[1])*v;return[x,pgbAlto(x,z)+.004,z]};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=at(i/N,j/N),q=at((i+1)/N,j/N),r=at((i+1)/N,(j+1)/N),w=at(i/N,(j+1)/N);V.push(...p,...r,...q,...p,...w,...r)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){g.index=null;const a=g.attributes.position.array;for(let k=0;k<a.length;k+=9)for(let c=0;c<3;c++){const t=a[k+3+c];a[k+3+c]=a[k+6+c];a[k+6+c]=t}g.computeVertexNormals()}add(mat,g);
  // líneas: borde, línea de medio campo y círculo central
  const lin=(u0,v0,u1,v1)=>{const a=at(u0,v0),b=at(u1,v1),l=Math.hypot(b[0]-a[0],b[2]-a[2]);add(M.LIN,pgbCaja(l,.0015,.004,(a[0]+b[0])/2,Math.max(a[1],b[1])+.0012,(a[2]+b[2])/2,-Math.atan2(b[2]-a[2],b[0]-a[0])))};
  lin(.04,.06,.96,.06);lin(.04,.94,.96,.94);lin(.04,.06,.04,.94);lin(.96,.06,.96,.94);lin(.5,.06,.5,.94);
  for(let k=0;k<12;k++){const a1=k/12*6.283,a2=(k+1)/12*6.283;lin(.5+Math.cos(a1)*.08,.5+Math.sin(a1)*.18,.5+Math.cos(a2)*.08,.5+Math.sin(a2)*.18)}}}

// qué malla de suelo hay en (x, z): 'calzada', 'aceras'... (la más alta, como sueloRap)
const VBL_RC=new THREE.Raycaster(),VBL_DN=new THREE.Vector3(0,-1,0),VBL_O=new THREE.Vector3();
function vblSuelo(x,z){let best=null,yb=-9;for(const o of GROUND){const b=o.userData.bbw;if(!b||x<b.min.x||x>b.max.x||z<b.min.z||z>b.max.z)continue;VBL_O.set(x,b.max.y+1,z);VBL_RC.set(VBL_O,VBL_DN);VBL_RC.far=b.max.y-b.min.y+2;
 const h=VBL_RC.intersectObject(o,false);if(h.length&&h[0].point.y>yb){yb=h[0].point.y;best=o.name||''}}return best}
// acera a un lado del eje en el punto s: [distancia del bordillo, distancia del final de la acera] o null
function vblAcera(L,s,lado,dmax=.5){const[x,z,tx,tz]=vblEn(L,s);const nx=tz*lado,nz=-tx*lado;let a0=null,a1=null;
 for(let d=.02;d<dmax;d+=.006){const px=x+nx*d,pz=z+nz*d,g=sueloRap(px,pz);if(g==null)return null;const nm=vblSuelo(px,pz)||'',ac=/^aceras/.test(nm),ed=pgbEdif(px,pz)>g+.02;
  if(a0==null){if(ed)return null;if(ac)a0=d}else if(ed||!ac){a1=d;break}}return a0!=null&&a1!=null?[a0,a1,x,z,nx,nz]:null}

VBL.suelo=vblSuelo;VBL.acera=(s,l)=>vblAcera(VBL_L.VZ,s,l);   // para depurar desde la consola
// ---------- árboles en las aceras
function vblArboles(){const M=vblMats(),PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};let nuevos=0;
 for(const k of['VZ','SB','PD']){const L=VBL_L[k];let tot=0;for(let i=1;i<L.length;i++)tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
  const paso=k==='VZ'?.3:.26;for(let s=.15;s<tot-.1;s+=paso){const key=k+s.toFixed(2);if(VBL.arb[key])continue;const[x,z,tx,tz]=vblEn(L,s);if(sueloRap(x,z)==null)continue;
   if(k==='VZ'&&(s<2.0))continue;   // Praza de España y el arranque ya tienen sus jardines
   const farol=k==='VZ'&&s>=9.3;   // tramo estrecho del este: farolas en vez de árboles
   const T=[];let vistas=0;for(const lado of[1,-1]){const o=lado>0?0:paso/2,A=vblAcera(L,Math.min(tot-.01,s+o),lado);if(!A)continue;vistas++;const[a0,a1,ax,az,nx,nz]=A;
    if(a1-a0<(farol?.035:.06))continue;const d=a0+(farol?.012:.02),px=ax+nx*d,pz=az+nz*d,g=sueloRap(px,pz);if(g==null||pgbEdif(px,pz)>g+.012)continue;
    if(pgbDentro(px,pz,vblHuella(VBL_MAR,.02))||pgbDentro(px,pz,vblHuella(VBL_MART,.02))||pgbDentro(px,pz,vblHuella(VBL_SAL,.02))||pgbDentro(px,pz,VBL_PAR))continue;T.push([px,g,pz])}
   // si aún no se ve ninguna acera (el suelo de la zona sin cargar), se vuelve a probar más tarde (hasta 6 veces)
   if(!vistas&&(VBL.arb['n'+key]=(VBL.arb['n'+key]||0)+1)<6)continue;VBL.arb[key]=1;for(const q of T){const h=Math.abs(Math.sin(q[0]*53.1+q[2]*17.7)*1e4)%1;if(farol)vblFarol(add,M,q[0],q[1],q[2]);else vblArbol(add,M,q[0],q[1],q[2],k==='VZ'?(h<.45?M.MOR:M.VER):M.TIL,.85+h*.3)}nuevos+=T.length}}
 try{vblCarril(add,M)}catch(e){VBL.errC=String(e)}
 if(PARTS.size){const G=new THREE.Group();G.name='bolivar_arboles';pgbJunta(G,PARTS);scene.add(G);VBL.n+=nuevos}}
// farola clásica negra de farol (pie, fuste, corona y farol de cristal con tejadillo)
function vblFarol(add,M,x,y,z){const P=pgbMats();add(M.NEG,pgbCil(.0024,.003,.01,x,y+.005,z,8));add(M.NEG,pgbCil(.0009,.0013,.08,x,y+.05,z,8));add(M.NEG,pgbCil(.0018,.0011,.006,x,y+.092,z,8));
 const f=new THREE.CylinderGeometry(.0042,.0026,.016,4);f.rotateY(Math.PI/4);f.translate(x,y+.103,z);add(P.GLO,f);const t=new THREE.ConeGeometry(.0048,.007,4);t.rotateY(Math.PI/4);t.translate(x,y+.1145,z);add(M.NEG,t);add(M.NEG,pgbCil(.0004,.0008,.005,x,y+.12,z,4))}
// carril bici verde junto al bordillo norte de Venezuela, con línea blanca discontinua por dentro
function vblCarril(add,M){if(VBL.carril)return;const L=VBL_L.VZ;let tot=0;for(let i=1;i<L.length;i++)tot+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);
 const P=[];for(let s=1;s<=tot-.05;s+=.04){const[x,z,tx,tz]=vblEn(L,s),nx=tz,nz=-tx;let c=null;if(sueloRap(x,z)==null)return;   // hasta que esté cargada toda la calle
  for(let d=0;d<.35;d+=.005){const nm=vblSuelo(x+nx*d,z+nz*d);if(nm!=null&&!/^calzada/.test(nm)){c=d;break}}P.push(c!=null&&c>.06?[x,z,nx,nz,c]:null)}
 VBL.carril=1;const V=[],W=[],q=(a,b,d0,d1)=>{const pa0=[a[0]+a[2]*(a[4]-d0),a[1]+a[3]*(a[4]-d0)],pa1=[a[0]+a[2]*(a[4]-d1),a[1]+a[3]*(a[4]-d1)],pb0=[b[0]+b[2]*(b[4]-d0),b[1]+b[3]*(b[4]-d0)],pb1=[b[0]+b[2]*(b[4]-d1),b[1]+b[3]*(b[4]-d1)];
  // altura tomada en el centro del carril (junto al bordillo sueloRap daría la de la acera, más alta)
  const ya=sueloRap(a[0]+a[2]*(a[4]-.02),a[1]+a[3]*(a[4]-.02))+.0025,yb=sueloRap(b[0]+b[2]*(b[4]-.02),b[1]+b[3]*(b[4]-.02))+.0025;return[[pa0[0],ya,pa0[1]],[pb0[0],yb,pb0[1]],[pb1[0],yb,pb1[1]],[pa1[0],ya,pa1[1]]]};
 for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(!a||!b||Math.abs(a[4]-b[4])>.03)continue;const Q=q(a,b,.003,.038);for(const k of[0,2,1,0,3,2])V.push(...Q[k]);
  if(i%3!==0){const R=q(a,b,.038,.042);for(const k of[0,2,1,0,3,2])W.push(...R[k].map((v,j)=>j===1?v+.0003:v))}}
 const mk=(A,mat)=>{if(!A.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(A),3));g.computeVertexNormals();
  if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array;for(let k=0;k<p.length;k+=9)for(let c=0;c<3;c++){const t=p[k+3+c];p[k+3+c]=p[k+6+c];p[k+6+c]=t}g.computeVertexNormals()}add(mat,g)};
 mk(V,M.BICI);mk(W,M.LIN);VBL.carrilN=V.length/18}
function vblArbol(add,M,x,y,z,copa,e){if(arbPon(x,y,z,.034*e,.165*e,'fr'))return;add(M.TRON,pgbCil(.0018*e,.0026*e,.075*e,x,y+.037*e,z,6));
 const c=new THREE.IcosahedronGeometry(.03*e,1);c.scale(1,1.45,1);c.translate(x,y+.12*e,z);add(copa,c);
 const c2=new THREE.IcosahedronGeometry(.02*e,0);c2.scale(1,1.3,1);c2.translate(x+.012*e,y+.1*e,z-.008*e);add(copa,c2)}
// ---------- fin de bolivar.js
