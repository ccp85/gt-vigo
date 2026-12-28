// ---------- Policarpo Sanz y García Barbón con detalle (policarpo.js)
// Repaso de las dos calles con Street View, la ortofoto del IGN (PNOA), OpenStreetMap y las fichas del Concello como
// referencia (diciembre 2026). Toda la geometría es propia.
// 1) Color de cada fachada que da a las dos calles (pgbColor, desde subeMalla) y tipo de tejado (pgbTejado, desde
//    tejadoZona), tramo a tramo y acera a acera, como se ve en Street View:
//    · Policarpo Sanz: granito claro entre gris y beige casi en todo; El Moderno (n.º 1) de granito beige cálido con
//      mansarda de pizarra; oficinas de los años 70 en gris y blanco (n.º 3 y 5); la casita crema con galerías; el teatro
//      de granito gris claro; la Casa das Artes beige pálido; Afundación (n.º 24-26) y los bancos de granito junto a Colón.
//    · García Barbón: sede de Abanca, Artes e Oficios y Casa Odriozola de granito; Casas de Oya (hotel NH) de granito
//      claro con mansarda de pizarra; el Garaxe Americano; y de ahí al este bloques de los 60 a los 90 en blanco, gris
//      claro, beige, crema y ladrillo ocre, con azotea.
//    La zona del centro (ZONAS_C) se alarga por García Barbón hasta la Ronda de Don Bosco, así esos edificios también
//    reciben los bajos, las cornisas y los tejados del centro.
// 2) Teatro García Barbón (Antonio Palacios, 1913-1927): sustituye a la caja lisa. Granito gris claro, planta baja con
//    arcos y escalinata, balcón corrido, orden gigante de columnas en las plantas 2.ª y 3.ª, cornisa con balaustrada y
//    figuras de piedra, mansarda de cobre verde con óculos, esquina curva a Policarpo Sanz y Reconquista y, encima, el
//    pilar de granito con el jinete alado de bronce.
// 3) Igrexa de Santiago de Vigo (1896-1907): neogótica de granito gris, fachada a García Barbón con portada ojival y
//    rosetón entre dos torres cuadradas con pináculos y chapiteles octogonales (más bajas que en el proyecto, como la
//    real), nave con cubierta de pizarra. Sustituye a la torre única de antes.
// 4) El Moderno (Michel Pacewicz, 1897): torre redonda en la esquina de Porta do Sol con cúpula de plomo y linterna.
// 5) Farolas de fundición verde de varios brazos con globos (las de Street View) en las aceras de las dos calles; de
//    noche se encienden con las demás.
// window.__PGB_OFF=true antes de cargar lo deja como antes. Estado en window.__PGB.
const PGB={hecha:0,mod:0,farolas:{},n:0,err:null,t:0};window.__PGB=PGB;
try{if(new URLSearchParams(location.search).get('policarpo')==='0')window.__PGB_OFF=true}catch(e){}
// ejes de las dos calles (los de vigo_calles.json, en coordenadas del juego)
const PGB_L={PS:[[88.167,17.958],[89.104,18.115],[89.879,18.192],[90.059,18.173],[93.085,17.624]],
 GB:[[93.085,17.624],[93.391,17.695],[95.034,17.991],[95.502,18.051],[96.756,18.255],[97.162,18.288],[97.628,18.28],[98.215,18.181],[102.071,17.391],[102.407,17.295],[102.524,17.247],[102.763,17.11],[103.767,16.312],[103.997,16.149],[104.242,15.955],[105.692,14.762],[105.99,14.493],[106.445,14.118],[106.657,13.836]]};
// García Barbón entra en la zona del centro (fachadas, bajos y tejados del centro)
if(!window.__PGB_OFF&&typeof ZONAS_C!=='undefined')ZONAS_C.push([96.9,13.3,107.2,19.2]);
function pgbProj(x,z){let b=null;for(const k in PGB_L){const P=PGB_L[k];for(let i=1;i<P.length;i++){const a=P[i-1],c=P[i],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz,
 t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(x-qx,z-qz);
 if(!b||d<b.d){const L=Math.sqrt(L2);b={k,qx,qz,d,tx:dx/L,tz:dz/L,lado:(dx*(z-a[1])-dz*(x-a[0]))<0?'N':'S'}}}}return b}
// [calle, acera, x0, x1, r, g, b, tipo (2 enlucido, 3 granito/sillería), tejado (1 pizarra, 0 teja o azotea, -1 como esté)]
const PGB_R=[
 ['PS','N',87.9,88.62,.84,.76,.66,3,1],    // El Moderno: granito beige cálido, mansarda de pizarra
 ['PS','N',88.62,89.15,.86,.86,.84,2,0],   // n.º 3 y 5: oficinas de franjas gris y blanca
 ['PS','N',89.15,89.36,.93,.91,.85,2,0],   // casa crema con galerías blancas
 ['PS','N',89.36,89.8,.82,.81,.78,3,0],    // Teatro García Barbón (modelo propio)
 ['PS','N',89.8,90.56,.85,.81,.73,3,-1],   // Casa das Artes (modelo propio)
 ['PS','N',90.56,91.1,.82,.79,.73,3,0],    // n.º 17-21 (Solleiro): granito claro, balcones de hierro
 ['PS','N',91.1,91.5,.78,.77,.74,3,1],     // esquina de Velázquez Moreno con cúpula
 ['PS','N',91.5,92.4,.81,.78,.72,3,-1],
 ['PS','N',92.4,93.2,.77,.76,.72,3,0],     // bancos de granito gris junto a Colón
 ['PS','S',87.9,88.75,.80,.76,.68,3,0],    // n.º 2: granito beige con pilastras
 ['PS','S',88.75,89.3,.75,.74,.71,3,0],    // n.º 10: granito gris y cristal
 ['PS','S',89.3,90.3,.81,.78,.72,3,-1],    // n.º 12-22: granito claro
 ['PS','S',90.3,91.35,.83,.80,.73,3,0],    // Afundación (n.º 24-26)
 ['PS','S',91.35,92.1,.80,.77,.71,3,-1],   // n.º 28-36: granito con galerías blancas arriba
 ['PS','S',92.1,93.2,.83,.81,.76,2,0],     // torres de los 70 junto a Colón
 ['GB','N',93.0,93.65,.83,.81,.76,3,0],    // sede de Abanca (esquina de Colón)
 ['GB','N',93.65,94.25,.72,.71,.68,3,1],   // Escola de Artes e Oficios
 ['GB','N',94.25,94.8,.89,.86,.79,2,0],    // bloque moderno blanco
 ['GB','N',94.8,95.5,.81,.80,.76,3,1],     // Casas de Oya (hotel NH): mansarda de pizarra
 ['GB','N',95.5,97.1,.85,.81,.73,2,0],     // bloques beige y gris con balcones
 ['GB','N',97.1,99.0,.80,.79,.77,2,0],
 ['GB','S',93.0,93.65,.73,.72,.69,3,1],    // Casa Odriozola
 ['GB','S',93.65,94.7,.85,.85,.83,2,0],    // muro cortina gris claro
 ['GB','S',94.7,95.6,.81,.79,.74,3,0],     // basamento de granito
 ['GB','S',95.6,96.25,.58,.57,.55,3,0],    // Igrexa de Santiago (modelo propio)
 ['GB','S',96.25,97.2,.75,.73,.69,3,-1],   // casas de granito
 ['GB','S',97.2,97.9,.77,.75,.71,3,0],     // Garaxe Americano
 ['GB','S',97.9,99.2,.81,.76,.67,2,0]];    // aplacado beige
// de ahí al este: bloques de los 60 a los 90 (blanco, gris claro, beige, crema y ladrillo ocre)
const PGB_MOD=[[.3,.92,.91,.88],[.55,.80,.80,.79],[.75,.86,.80,.70],[.9,.91,.87,.77],[1.01,.72,.52,.38]];
function pgbRegla(p,x,z){for(const r of PGB_R)if(r[0]===p.k&&r[1]===p.lado&&p.qx>=r[2]&&p.qx<r[3])return r;
 if(p.k==='GB'&&p.qx>=97){const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1,c=PGB_MOD.find(q=>h<q[0]);return['GB',p.lado,0,0,c[1],c[2],c[3],2,0]}return null}
function pgbColor(gx,gz,pts){if(window.__PGB_OFF)return null;PGB.llam=(PGB.llam||0)+1;const pc=pgbProj(gx,gz);if(pc.d>.9)return null;let dm=pc.d-.12;for(const q of pts){const p=pgbProj(q[0],q[1]);if(p.d<dm)dm=p.d;if(dm<.33)break}if(dm>=.33){PGB.lejos=(PGB.lejos||0)+1;return null}
 const p=pgbProj(gx,gz),r=pgbRegla(p,gx,gz);if(!r)return null;PGB.col=(PGB.col||0)+1;const v=.97+.06*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);   // cada edificio un pelín distinto
 return[0,Math.min(1,r[4]*v),Math.min(1,r[5]*v),Math.min(1,r[6]*v),r[7]]}
function pgbTejado(x,z){if(window.__PGB_OFF)return null;const p=pgbProj(x,z);if(p.d>.42)return null;const r=pgbRegla(p,x,z);if(!r||r[8]<0)return null;return r[8]}

function pgbChk(){if(window.__PGB_OFF)return;const ahora=performance.now();if(ahora-PGB.t<900)return;PGB.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA)return;
 const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);
 if(z&&PGB.root!==z.root){if(sueloRap(89.55,18.1)!=null&&sueloRap(96.0,18.2)!=null){let pz=0;z.root.traverse(o=>{if(o.isMesh&&/^piezas_(46|52)$/.test(o.name))pz++});
  if(pz>=2||(PGB.esp=(PGB.esp||0)+1)>12){PGB.root=z.root;const r=z.root;setTimeout(async ()=>{if(!r.parent){PGB.root=null;return}try{await tzMonta(()=>pgbCrea(r))}catch(e){console.warn('policarpo',e);PGB.err=String(e)+' '+String(e.stack).slice(0,600)}},1500)}}}
 if(PGB.hecha)try{pgbOcultaTodo()}catch(e){}
 try{pgbFarolas()}catch(e){console.warn('policarpo farolas',e);PGB.errF=String(e)}}
setInterval(()=>{try{pgbChk()}catch(e){}},2000);

// ---------- materiales y utilidades comunes
const PGB_K=.0139,PGB_V=.025;// horizontal: 1 m = .0139; vertical: 1 m = .025 (una planta de 3 m = .075)
let PGB_M=null;
function pgbMats(){if(PGB_M)return PGB_M;let s=97;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const sil=(x,W,H,base,var_,hh=10)=>{x.fillStyle=`rgb(${base-28},${base-30},${base-34})`;x.fillRect(0,0,W,H);let y=0,f=0;while(y<H){const o=(f&1)*13;for(let i=-o;i<W;i+=26){const v=base+(rn()-.5)*var_;x.fillStyle=`rgb(${v|0},${v-2|0},${v-7|0})`;x.fillRect(i+1,y+1,25,hh-1)}y+=hh;f++}
  for(let i=0;i<W*H/60;i++){const g=rn()<.5?90:240;x.fillStyle=`rgba(${g},${g},${g},${rn()*.06})`;x.fillRect(rn()*W,rn()*H,2,2)}};
 const vid=(x,X,Y,w,h)=>{const g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#3e4a55');g.addColorStop(1,'#1c242b');x.fillStyle=g;x.fillRect(X,Y,w,h);x.fillStyle='rgba(180,205,225,.25)';x.fillRect(X,Y,w,Math.max(2,h*.12))};
 const arco=(x,cx,y0,w,h,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx-w/2,y0+h);x.lineTo(cx-w/2,y0+w/2);x.arc(cx,y0+w/2,w/2,Math.PI,0);x.lineTo(cx+w/2,y0+h);x.closePath();x.fill()};
 // teatro: un vano (128 x 512) de abajo arriba: planta baja con arco, balcón, orden gigante (2.ª y 3.ª), 4.ª, friso y cornisa
 const tTEA=lienzo(128,512,(x,W,H)=>{sil(x,W,H,214,14,12);
  arco(x,W/2,H-150,70,150,'#a9a59b');arco(x,W/2,H-142,58,142,'#20272e');vid(x,W/2-24,H-120,48,112);x.fillStyle='#e8e4da';x.fillRect(W/2-1,H-118,2,110);
  x.fillStyle='#b4afa4';x.fillRect(0,H-160,W,10);   // imposta sobre la planta baja
  x.fillStyle='#e9e6de';x.fillRect(W/2-30,H-330,60,150);vid(x,W/2-25,H-325,50,66);vid(x,W/2-25,H-252,50,66);x.fillStyle='#e9e6de';x.fillRect(W/2-25,H-262,50,8);x.fillRect(W/2-1,H-325,2,140);
  x.fillStyle='#b9b4a9';x.fillRect(W/2-34,H-338,68,10);
  x.fillStyle='#e9e6de';x.fillRect(W/2-22,H-410,44,58);vid(x,W/2-18,H-406,36,50);x.fillStyle='#b9b4a9';x.fillRect(0,H-350,W,6);
  x.fillStyle='#a8a398';x.fillRect(0,H-440,W,14);x.fillStyle='#c2bdb2';for(let i=4;i<W;i+=16)x.fillRect(i,H-426,8,8);x.fillStyle='#9f9a8f';x.fillRect(0,H-462,W,10)});
 // esquina curva del teatro: vanos más estrechos y sin arco abajo (columnata)
 const tTEC=lienzo(64,512,(x,W,H)=>{sil(x,W,H,214,14,12);x.fillStyle='#20272e';x.fillRect(14,H-140,36,132);x.fillStyle='#e9e6de';x.fillRect(16,H-330,32,150);vid(x,19,H-325,26,140);
  vid(x,20,H-404,24,46);x.fillStyle='#a8a398';x.fillRect(0,H-440,W,14);x.fillStyle='#9f9a8f';x.fillRect(0,H-462,W,10)});
 const tTEL=lienzo(128,128,(x,W,H)=>sil(x,W,H,210,14,12));   // muro liso de sillería
 // iglesia: sillería de granito gris con ventanal ojival (128 x 256)
 const ojiva=(x,cx,y0,w,h,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx-w/2,y0+h);x.lineTo(cx-w/2,y0+w*.6);x.quadraticCurveTo(cx-w/2,y0,cx,y0-w*.25);x.quadraticCurveTo(cx+w/2,y0,cx+w/2,y0+w*.6);x.lineTo(cx+w/2,y0+h);x.closePath();x.fill()};
 const tIGL=lienzo(128,256,(x,W,H)=>{sil(x,W,H,150,22,10);ojiva(x,W/2,70,34,110,'#5b5852');ojiva(x,W/2,76,26,102,'#1e2329');x.fillStyle='#5b5852';x.fillRect(W/2-1,80,2,96);x.fillRect(W/2-13,128,26,2)});
 const tIGT=lienzo(128,512,(x,W,H)=>{sil(x,W,H,148,22,10);ojiva(x,W/2,60,50,120,'#58554f');ojiva(x,W/2,68,40,112,'#171b20');x.fillStyle='#58554f';x.fillRect(W/2-1,70,2,110);   // campanario
  ojiva(x,W/2,300,24,70,'#58554f');ojiva(x,W/2,305,18,64,'#1e2329');x.fillStyle='#6d6a63';x.fillRect(0,214,W,8);x.fillRect(0,40,W,8)});
 const tIGP=lienzo(256,256,(x,W,H)=>{sil(x,W,H,150,22,10);   // fachada central: portada ojival con arquivoltas y rosetón
  for(let k=0;k<4;k++)ojiva(x,W/2,150+k*4,110-k*16,110-k*4,k%2?'#5f5c55':'#77736b');ojiva(x,W/2,170,48,86,'#3a2a1e');x.fillStyle='#2a1f16';x.fillRect(W/2-1,176,2,80);
  x.fillStyle='#625f58';x.beginPath();x.arc(W/2,70,46,0,7);x.fill();x.fillStyle='#1d2329';x.beginPath();x.arc(W/2,70,38,0,7);x.fill();x.strokeStyle='#625f58';x.lineWidth=3;
  for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(W/2,70);x.lineTo(W/2+Math.cos(a)*38,70+Math.sin(a)*38);x.stroke()}x.beginPath();x.arc(W/2,70,12,0,7);x.stroke();
  x.fillStyle='rgba(150,60,70,.25)';x.beginPath();x.arc(W/2,70,36,0,7);x.fill()});
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const T=(t,o={})=>M(0xffffff,Object.assign({map:t},o));
 PGB_M={TEA:T(tTEA),TEC:T(tTEC),TEL:T(tTEL),IGL:T(tIGL),IGT:T(tIGT),IGP:T(tIGP),
  GRA:M(0xcfcbc2),GRA2:M(0xb7b2a7),GRAI:M(0x8a867e),GRAO:M(0x6f6b64),COB:M(0x5f9480,{roughness:.55,metalness:.35}),COBO:M(0x3f6e5e,{roughness:.6,metalness:.3}),
  PIZ:M(0x4a4f57,{roughness:.7}),PLO:M(0x6e757d,{roughness:.45,metalness:.55}),BRO:M(0x4f5a43,{roughness:.45,metalness:.6}),VID:M(0x1f2a33,{roughness:.15,metalness:.5}),
  FUN:M(0x1e3a2d,{roughness:.45,metalness:.45}),GLO:M(0xf4efe2,{roughness:.3,emissive:0xffd890,emissiveIntensity:0}),ESC:M(0xbab5aa,{roughness:.92})};
 setInterval(()=>{try{PGB_M.GLO.emissiveIntensity=LAMPARA_MAT.emissiveIntensity*.9}catch(e){}},1000);
 return PGB_M}
// juntar piezas por material (pocas llamadas de dibujo); conU: conserva las coordenadas de textura
function pgbJunta(G,PARTS){for(const[mat,gs] of PARTS){if(!gs.length)continue;const conU=!!mat.map;const L=gs.map(g=>{let h=g.index?g.toNonIndexed():g;if(!conU&&h.attributes.uv)h.deleteAttribute('uv');
  if(conU&&!h.attributes.uv)h.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(h.attributes.position.count*2),2));for(const k of Object.keys(h.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')h.deleteAttribute(k);return h});
  const m=new THREE.Mesh(mergeGeometries(L),mat);m.castShadow=true;m.receiveShadow=false;m.name='pgb';G.add(m)}}
// muro de un tramo a-b entre y0 e y1 con la textura repetida cada «paso» (u) a lo largo; normal hacia fuera = a la derecha de a->b
function pgbMuro(a,b,y0,y1,paso,v0=0,v1=1){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),U=L/paso,g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],a[0],y1,a[1]]),3));
 g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,v0,U,v0,U,v1,0,v0,U,v1,0,v1]),2));g.computeVertexNormals();return g}
// prisma de planta P (lista de [x,z] en sentido antihorario visto desde arriba) entre y0 e y1, con tapa
function pgbPrisma(P,y0,y1){const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y0,0);return g}
const pgbCaja=(w,h,d,x,y,z,ry=0)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateY(ry);g.translate(x,y,z);return g};
const pgbCil=(r0,r1,h,x,y,z,n=10)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n);g.translate(x,y,z);return g};
const pgbAlto=(x,z)=>{try{const g=sueloRap(x,z);return g==null?groundY(x,z):g}catch(e){return 0}};
const pgbEdif=(x,z)=>{try{return repAltura(x,z,repMallas(x,z))}catch(e){return -1}};

async function pgbCrea(root){const t0=performance.now(),M=pgbMats(),G=new THREE.Group();await tzCede();G.name='policarpo_garciabarbon';const PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};
 // fuera las piezas lisas de antes (siguen sirviendo para chocar)
 await tzCede();await tzPara(root,o=>{if(o.isMesh&&/^piezas_(46|47|48|52|53|54)$/.test(o.name)){o.visible=false;o.userData.pgbOculta=1}});
 await tzCede();pgbTeatro(add,M);await tzCede();pgbIglesia(add,M);await tzCede();pgbOcultaTodo();await tzCede();try{pgbModerno(add,M)}catch(e){PGB.errMod=String(e)}
 await tzCede();pgbJunta(G,PARTS);await tzCede();root.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();PGB.G=G;await tzCede();PGB.hecha=1;await tzCede();PGB.ms=Math.round(performance.now()-t0)}

// los bloques del catastro que quedaban dentro del teatro y de la iglesia asomaban por las fachadas nuevas: se esconden
// enteros (cada edificio = vértices unidos por triángulos) si el centro de su planta cae dentro de la huella nueva
const PGB_HUE=[[[89.33,17.33],[89.73,17.32],[89.73,17.82],[89.6,17.97],[89.33,17.97]],
 [[95.84,18.37],[96.16,18.42],[96.08,18.96],[95.76,18.92]]];
function pgbDentro(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function pgbOcultaTodo(){scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.userData.pgbH||!/^edificios/.test(o.name))return;const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!pos||!ix)return;
  if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);o.userData.pgbH=1;
  const toca=PGB_HUE.filter(P=>P.some(p=>p[0]>bb.min.x-.05&&p[0]<bb.max.x+.05&&p[1]>bb.min.z-.05&&p[1]<bb.max.z+.05)||(bb.min.x<P[0][0]&&bb.max.x>P[0][0]&&bb.min.z<P[0][1]&&bb.max.z>P[0][1]));if(!toca.length)return;
  const n=pos.count,par=new Int32Array(n);for(let i=0;i<n;i++)par[i]=i;const fd=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i};
  for(let t=0;t<ix.count;t+=3){const a=fd(ix.getX(t));par[fd(ix.getX(t+1))]=a;par[fd(ix.getX(t+2))]=a}
  {const key=new Map();for(let i=0;i<n;i++){const k=Math.round(pos.getX(i)*2048)+','+Math.round(pos.getY(i)*2048)+','+Math.round(pos.getZ(i)*2048);const j=key.get(k);if(j!==undefined)par[fd(i)]=fd(j);else key.set(k,i)}}
  const S=new Map(),v=new THREE.Vector3();for(let i=0;i<n;i++){const c=fd(i);v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);let e=S.get(c);if(!e)S.set(c,e=[0,0,0]);e[0]+=v.x;e[1]+=v.z;e[2]++}
  const fuera=new Set();for(const[c,e] of S){const x=e[0]/e[2],z=e[1]/e[2];if(toca.some(P=>pgbDentro(x,z,P)))fuera.add(c)}if(!fuera.size)return;
  for(let t=0;t<ix.count;t+=3)if(fuera.has(fd(ix.getX(t)))){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0)}ix.needsUpdate=true;PGB.ocultos=(PGB.ocultos||0)+fuera.size})}

// ---------- 2) Teatro García Barbón
function pgbTeatro(add,M){const V=PGB_V,K=PGB_K;
 const g0=Math.min(pgbAlto(89.5,17.99),pgbAlto(89.75,17.9),pgbAlto(89.76,17.5))-.01,yC=g0+.56,yA=yC+.035;
 // planta: fachada a Policarpo Sanz (sur, z 17.945), a Reconquista (este, x 89.71) y esquina curva entre las dos
 const CX=89.6,CZ=17.80,RX=.11,RZ=.145,arc=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;arc.push([CX+RX*Math.cos(a),CZ+RZ*Math.sin(a)])}
 const P=[[89.36,17.36],[89.71,17.34],...arc,[89.36,17.945]];
 // cuerpo (tapa a la altura de la cornisa) y muros con textura
 add(M.TEL,pgbTapa(P,yC));   // solo la tapa: un prisma entero pelearía con los muros texturados (puntitos)
 const muro=(a,b,mat,paso)=>add(mat,pgbMuro(a,b,g0,yC,paso));
 // sentido: P va en antihorario visto desde arriba con z hacia el sur, así que el exterior queda a la izquierda: muros de b->a
 muro([89.36,17.945],[89.6,17.945],M.TEA,.06);muro([89.71,17.80],[89.71,17.34],M.TEA,.06);
 for(let i=0;i<8;i++)muro(arc[i+1],arc[i],M.TEC,.035);muro([89.36,17.36],[89.36,17.945],M.TEL,.08);muro([89.71,17.34],[89.36,17.36],M.TEL,.08);
 // escalinata delante de la esquina y de la fachada principal
 for(let k=0;k<4;k++){const e=.012*(4-k),y=g0+.004+k*.008;add(M.ESC,pgbCaja(.19,.008,e,89.47,y,17.945+e/2));
  const a0=Math.PI/4;add(M.ESC,pgbCaja(.1,.008,e,CX+(RX+e/2)*Math.cos(a0),y,CZ+(RZ+e/2)*Math.sin(a0),-a0-Math.PI/2))}
 // balcón corrido sobre la planta baja (losa y balaustrada) en las dos fachadas y en la curva
 const yB=g0+.155,balc=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,mx=(a[0]+b[0])/2+nx*.007,mz=(a[1]+b[1])/2+nz*.007;
  add(M.GRA2,pgbCaja(L,.006,.014,mx,yB,mz,ang));add(M.GRA,pgbCaja(L,.003,.004,mx+nx*.005,yB+.024,mz+nz*.005,ang));
  const n=Math.max(2,Math.round(L/.006));for(let i=0;i<=n;i++){const t=i/n;add(M.GRA,pgbCil(.0012,.0012,.02,a[0]+(b[0]-a[0])*t+nx*.012,yB+.013,a[1]+(b[1]-a[1])*t+nz*.012,5))}};
 balc([89.6,17.945],[89.36,17.945]);balc([89.71,17.34],[89.71,17.80]);for(let i=0;i<8;i++)balc(arc[i],arc[i+1]);
 // orden gigante: columnas corintias entre los vanos de las plantas 2.ª y 3.ª
 const colu=(x,z)=>{add(M.GRA,pgbCil(.0042,.0048,.2,x,yB+.115,z,10));add(M.GRA2,pgbCaja(.011,.01,.011,x,yB+.008,z));add(M.GRA2,pgbCaja(.012,.012,.012,x,yB+.222,z))};
 for(let i=0;i<=4;i++)colu(89.36+i*.06,17.952);for(let i=0;i<=7;i++)colu(89.717,17.34+i*.0657);
 for(let i=1;i<8;i++){const a=i/8*Math.PI/2;colu(CX+(RX+.007)*Math.cos(a),CZ+(RZ+.007)*Math.sin(a))}
 // cornisa volada, balaustrada y figuras de piedra
 const corn=(a,b,v)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ang=-Math.atan2(b[1]-a[1],b[0]-a[0]),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
  add(M.GRA2,pgbCaja(L+.01,.012,.024,mx+nx*.006,yC+.002,mz+nz*.006,ang));add(M.GRA,pgbCaja(L,.022,.006,mx+nx*.002,yC+.019,mz+nz*.002,ang));
  if(v)for(let i=1;i<Math.round(L/.06);i++){const t=i/Math.round(L/.06),x=a[0]+(b[0]-a[0])*t+nx*.004,z=a[1]+(b[1]-a[1])*t+nz*.004;add(M.GRA,pgbCaja(.009,.01,.009,x,yA+.005,z));
   add(M.GRA,pgbCil(.0028,.004,.032,x,yA+.026,z,7));add(M.GRA,pgbCil(.0024,.0024,.007,x,yA+.046,z,7))}};
 corn([89.6,17.945],[89.36,17.945],1);corn([89.71,17.34],[89.71,17.80],1);for(let i=0;i<8;i++)corn(arc[i],arc[i+1],0);corn([89.36,17.945],[89.36,17.36],0);corn([89.36,17.36],[89.71,17.34],0);
 // mansarda de cobre verde con óculos y buhardillas
 const I=.035,Pi=[[89.36+I,17.36+I],[89.71-I,17.34+I],[89.71-I,17.80],[CX,CZ+RZ-I],[89.36+I,17.945-I]];
 const Pt=pgbEncoge(Pi,.72);add(M.COB,pgbTronco(Pi,Pt,yA,yA+.075));add(M.COBO,pgbPrisma(Pt,yA+.075,yA+.081));
 for(let i=0;i<4;i++){const x=89.4+i*.06;add(M.COBO,pgbCaja(.018,.026,.02,x,yA+.03,17.945-I-.008));add(M.VID,pgbOculo(x,yA+.03,17.945-I+.0025))}
 for(let i=0;i<6;i++){const z=17.42+i*.07;add(M.COBO,pgbCaja(.02,.026,.018,89.71-I+.006,yA+.03,z));add(M.VID,pgbCaja(.002,.014,.009,89.71-I+.016,yA+.03,z))}
 // pilar de granito sobre la esquina con el jinete alado de bronce
 const am=Math.PI/4,tx=CX+(RX-.03)*Math.cos(am),tz=CZ+(RZ-.03)*Math.sin(am);
 add(M.GRA,pgbCaja(.05,.13,.05,tx,yA+.06,tz,-am));add(M.GRA2,pgbCaja(.056,.008,.056,tx,yA+.125,tz,-am));add(M.GRA2,pgbCaja(.056,.008,.056,tx,yA+.01,tz,-am));
 pgbJinete(add,M.BRO,tx,yA+.129,tz,-am)}
// tronco de pirámide entre dos plantas con el mismo número de vértices (mansardas)
function pgbEncoge(P,f){let cx=0,cz=0;for(const p of P){cx+=p[0];cz+=p[1]}cx/=P.length;cz/=P.length;return P.map(p=>[cx+(p[0]-cx)*f,cz+(p[1]-cz)*f])}
function pgbTronco(P0,P1,y0,y1){const V=[];const n=P0.length;let cx=0,cz=0;for(const p of P0){cx+=p[0];cz+=p[1]}cx/=n;cz/=n;
 for(let i=0;i<n;i++){const a=P0[i],b=P0[(i+1)%n],c=P1[(i+1)%n],d=P1[i];const q=[[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]];
  // la cara tiene que mirar hacia fuera (lejos del centro)
  const ex=b[0]-a[0],ez=b[1]-a[1],ox=(a[0]+b[0])/2-cx,oz=(a[1]+b[1])/2-cz,fuera=(-ez*ox+ex*oz)>0;
  const T=fuera?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(const k of T)V.push(...q[k])}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3));g.computeVertexNormals();return g}
function pgbTapa(P,y){const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,y,0);return g}
function pgbOculo(x,y,z){const g=new THREE.CircleGeometry(.0055,12);g.translate(x,y,z);return g}
// jinete alado de bronce sobre un caballo encabritado (figura estilizada de pocas caras)
function pgbJinete(add,mat,x,y,z,ry){const P=[],s=1;const T=(g,px,py,pz,rx=0,rz=0)=>{g.rotateX(rx);g.rotateZ(rz);g.translate(px,py,pz);P.push(g)};
 T(new THREE.SphereGeometry(.013,8,6).scale(1.5,.8,.75),0,.048,0,0,.55);                     // cuerpo, levantado de delante
 T(new THREE.CylinderGeometry(.004,.006,.026,6),.019,.07,0,0,-.5);T(new THREE.BoxGeometry(.016,.007,.007),.03,.083,0,0,.4);   // cuello y cabeza
 for(const sz of[-.006,.006]){T(new THREE.CylinderGeometry(.0026,.002,.04,5),-.016,.02,sz,0,-.15);T(new THREE.CylinderGeometry(.0024,.0018,.026,5),.016,.064,sz,0,-1.1)}   // patas: traseras al suelo, delanteras en el aire
 T(new THREE.CylinderGeometry(.002,.0005,.03,5),-.03,.03,0,0,.9);                             // cola
 T(new THREE.CylinderGeometry(.0045,.0055,.024,6),.004,.075,0,0,.15);T(new THREE.SphereGeometry(.005,6,5),.002,.093,0);   // jinete
 for(const sz of[-1,1]){const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,.08,0,-.03,.125,sz*.022,-.022,.075,sz*.02, 0,.08,0,-.022,.075,sz*.02,-.03,.125,sz*.022]),3));w.computeVertexNormals();P.push(w)}   // alas
 for(const g of P){let h=g.index?g.toNonIndexed():g;if(h.attributes.uv)h.deleteAttribute('uv');h.scale(s,s,s);h.rotateY(ry);h.translate(x,y,z);add(mat,h)}}

// ---------- 3) Igrexa de Santiago de Vigo
function pgbIglesia(add,M){const t=[.987,.161],n=[.161,-.987];   // t: a lo largo de García Barbón; n: hacia la calle
 const F=[95.99,18.425],w=.15,ld=.5,ry=-Math.atan2(t[1],t[0]);
 const pt=(a,b)=>[F[0]+t[0]*a-n[0]*b,F[1]+t[1]*a-n[1]*b];   // a: a lo largo de la fachada; b: hacia dentro (sur)
 const g0=Math.min(pgbAlto(...pt(-w,-.02)),pgbAlto(...pt(w,-.02)),pgbAlto(...pt(0,-.02)))-.01,yE=g0+.3,yR=yE+.13,yT=g0+.55,yS=yT+.17;
 // nave: paredes con ventanales ojivales, cubierta de pizarra a dos aguas y ábside poligonal
 const A=pt(-.12,.0),B=pt(.12,0),C=pt(.12,ld),D=pt(-.12,ld);
 add(M.IGL,pgbMuro(B,A,g0,yE,.08));add(M.IGL,pgbMuro(C,B,g0,yE,.08));add(M.IGL,pgbMuro(A,D,g0,yE,.08));add(M.IGL,pgbMuro(D,C,g0,yE,.08));
 {const sh=new THREE.Shape([new THREE.Vector2(-.13,0),new THREE.Vector2(.13,0),new THREE.Vector2(0,yR-yE)]);const g=new THREE.ExtrudeGeometry(sh,{depth:ld-.02,bevelEnabled:false});
  g.translate(0,yE,.01);g.rotateY(ry);g.translate(F[0],0,F[1]);add(M.PIZ,g)}
 add(M.IGL,pgbPrisma([A,B,C,D].reverse(),yE-.002,yE));
 {const c=pt(0,ld),P=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI;P.push([c[0]+t[0]*Math.cos(a)*.11-n[0]*Math.sin(a)*.1,c[1]+t[1]*Math.cos(a)*.11-n[1]*Math.sin(a)*.1])}
  add(M.GRAO,pgbPrisma(P.reverse(),g0,yE-.03));const g=new THREE.ConeGeometry(.11,.08,6,1,false,-Math.PI/2,Math.PI);g.rotateY(ry);g.translate(c[0],yE+.01,c[1]);add(M.PIZ,g)}
 // fachada central entre las torres: portada ojival y rosetón, con piñón
 const pA=pt(-.075,-.01),pB=pt(.075,-.01);add(M.IGP,pgbMuro(pB,pA,g0,yE+.06,.15));
 {const sh=new THREE.Shape([new THREE.Vector2(-.075,0),new THREE.Vector2(.075,0),new THREE.Vector2(0,.1)]);const g=new THREE.ShapeGeometry(sh);g.rotateY(ry+Math.PI);
  const c=pt(0,-.0102);g.translate(c[0],yE+.06,c[1]);add(M.GRAI,g);const g2=new THREE.ShapeGeometry(sh);g2.rotateY(ry);const c2=pt(0,-.009);g2.translate(c2[0],yE+.06,c2[1]);add(M.GRAI,g2)}
 {const c=pt(0,-.012);add(M.GRAO,pgbCaja(.012,.018,.012,c[0],yE+.166,c[1],ry));add(M.GRAI,pgbCaja(.003,.03,.003,c[0],yE+.19,c[1],ry));add(M.GRAI,pgbCaja(.016,.003,.003,c[0],yE+.195,c[1],ry))}
 // dos torres cuadradas con contrafuertes, campanario, pináculos y chapitel octogonal
 for(const sa of[-1,1]){const c=pt(sa*.11,.02),h=.04;const Q=[[-h,-h],[h,-h],[h,h],[-h,h]].map(q=>[c[0]+t[0]*q[0]-n[0]*q[1],c[1]+t[1]*q[0]-n[1]*q[1]]);
  for(let i=0;i<4;i++)add(M.IGT,pgbMuro(Q[(i+1)%4],Q[i],g0,yT,.08));add(M.GRAO,pgbPrisma(Q.slice().reverse(),yT-.004,yT+.006));
  for(const q of Q){add(M.GRAI,pgbCaja(.012,yT-g0-.04,.012,q[0],(g0+yT-.04)/2,q[1],ry));const p=new THREE.ConeGeometry(.0065,.05,4);p.rotateY(ry+Math.PI/4);p.translate(q[0],yT+.03,q[1]);add(M.GRAI,p)}
  const s=new THREE.ConeGeometry(.033,yS-yT,8);s.rotateY(ry+Math.PI/8);s.translate(c[0],(yS+yT)/2+.004,c[1]);add(M.GRAI,s);
  add(M.GRAO,pgbCil(.0012,.0012,.03,c[0],yS+.017,c[1],4));add(M.GRAO,pgbCaja(.012,.0025,.0025,c[0],yS+.022,c[1],ry))}}

// ---------- 4) El Moderno: torre redonda con cúpula en la esquina de Porta do Sol
function pgbModerno(add,M){let p=null;
 // fachada norte de Policarpo Sanz a la altura del n.º 1 y, hacia el oeste, la esquina
 for(let d=.05;d<.45;d+=.005){const x=88.42,z=18.03-d;const g=pgbAlto(x,z),h=pgbEdif(x,z);if(h>g+.1){p=[x,z,h];break}}if(!p)return;
 let c=null;for(let x=p[0];x>87.85;x-=.004){const h=pgbEdif(x,p[1]-.01);if(h<pgbAlto(x,p[1]-.01)+.1){c=[x+.004,p[1]];break}}if(!c)return;
 const cx=c[0]+.032,cz=c[1]-.03,top=pgbEdif(cx,cz);if(top<0)return;PGB.mod=[+cx.toFixed(3),+cz.toFixed(3),+top.toFixed(3)];
 add(M.GRA,pgbCil(.038,.038,.08,cx,top-.01,cz,16));add(M.GRA2,pgbCil(.042,.042,.008,cx,top+.03,cz,16));   // tambor de granito con cornisa
 for(let i=0;i<8;i++){const a=i/8*6.283;add(M.VID,pgbCaja(.006,.022,.002,cx+Math.cos(a)*.0383,top+.008,cz+Math.sin(a)*.0383,-a+Math.PI/2))}
 const d=new THREE.SphereGeometry(.038,16,8,0,6.283,0,Math.PI/2);d.scale(1,1.5,1);d.translate(cx,top+.034,cz);add(M.PLO,d);   // cúpula de plomo
 add(M.PLO,pgbCil(.008,.01,.026,cx,top+.1,cz,8));const k=new THREE.SphereGeometry(.009,8,5);k.translate(cx,top+.118,cz);add(M.PLO,k);add(M.PLO,pgbCil(.0008,.0016,.035,cx,top+.142,cz,5))}

// ---------- 5) farolas de fundición verde de varios brazos (Street View), en las aceras de las dos calles
function pgbFarolas(){const M=pgbMats(),PARTS=new Map(),add=(m,g)=>{if(!PARTS.has(m))PARTS.set(m,[]);PARTS.get(m).push(g)};let nuevas=0;
 for(const k in PGB_L){if(typeof UZC!=='undefined'&&!window.__UZC_OFF)continue;   // las de las dos calles, en urzaizcolon.js
  const P=PGB_L[k];let s=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(;s<L;s+=.3){const key=k+i+':'+s.toFixed(2);if(PGB.farolas[key])continue;const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;if(sueloRap(x,z)==null)continue;
   const tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;const L2=[];
   for(const sd of[-1,1]){const nx=-tz*sd,nz=tx*sd,o=sd>0?.15:0;   // al tresbolillo: la acera sur desplazada media separación
    const x0=x+tx*o,z0=z+tz*o;let a0=null,a1=null;
    for(let d=.03;d<.5;d+=.006){const px=x0+nx*d,pz=z0+nz*d,c=cell(px,pz).t,g=sueloRap(px,pz);if(g==null)break;const ed=pgbEdif(px,pz)>g+.02;
     if(a0==null){if(c===1||c===5){if(ed)break;a0=d}}else if(ed||!(c===1||c===5)){a1=d;break}}
    if(a0==null||a1==null||a1-a0<.035)continue;const d=a0+.013,px=x0+nx*d,pz=z0+nz*d,g=sueloRap(px,pz);if(g==null||pgbEdif(px,pz)>g+.012)continue;L2.push([px,g,pz])}
   PGB.farolas[key]=1;for(const q of L2)pgbFarola(add,M,q[0],q[1],q[2]);nuevas+=L2.length}
  s-=L}}
 if(nuevas){const G=new THREE.Group();G.name='pgb_farolas';pgbJunta(G,PARTS);scene.add(G);PGB.n+=nuevas}}
function pgbFarola(add,M,x,y,z){const V=PGB_V;
 add(M.FUN,pgbCil(.0028,.0034,.012,x,y+.006,z,8));add(M.FUN,pgbCil(.0018,.0024,.01,x,y+.017,z,8));add(M.FUN,pgbCil(.0009,.0012,.075,x,y+.058,z,6));
 add(M.FUN,pgbCil(.0018,.0012,.006,x,y+.097,z,6));
 for(let i=0;i<3;i++){const a=i/3*6.283+.5,ex=x+Math.cos(a)*.0075,ez=z+Math.sin(a)*.0075;const br=pgbCaja(.0085,.0008,.0008,x+Math.cos(a)*.0038,y+.099,z+Math.sin(a)*.0038,-a);add(M.FUN,br);
  add(M.FUN,pgbCil(.0012,.0006,.004,ex,y+.101,ez,5));const gl=new THREE.SphereGeometry(.0024,8,6);gl.scale(1,1.4,1);gl.translate(ex,y+.107,ez);add(M.GLO,gl)}
 const gl=new THREE.SphereGeometry(.0026,8,6);gl.scale(1,1.4,1);gl.translate(x,y+.108,z);add(M.GLO,gl);add(M.FUN,pgbCil(.0004,.0008,.005,x,y+.115,z,4))}
// ---------- fin de policarpo.js
