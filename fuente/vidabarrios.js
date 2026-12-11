// ===== Más gente en los barrios y ropa de verano en las playas (edit_vidabarrios.py) =====
// Como en el centro, en los barrios los peatones salen todos y más cerca del jugador, así que se ve más gente;
// en Samil, Nigrán y Baiona y las Cíes van con ropa de verano (pantalón corto o falda, camisetas claras, alguna de tirantes).
// Por zona (vigo_zonas.json): [radio en vehículo, radio a pie, verano]. Fuera de estas zonas, como antes.
const VB_ZON={centro:[3,2],puerto:[2.8,1.9],samil:[2.4,1.6,1],baiona:[2.6,1.7,1],cies:[3,2,1],bouzas:[2.8,1.9],oeste:[3,2],sur:[3,2],
 teis:[3,2],este:[3.2,2.1],cangas:[2.9,1.9],moana:[3.1,2],hueco1:[3,2],hueco2:[3,2]};
let VB_CEL=null,VB_K='',VB_Z=null;
function vcZona(x,y){if(!VB_CEL){if(typeof ZMETA==='undefined'||!ZMETA)return null;VB_CEL=new Map();for(const z of ZMETA.zonas){const c=z.celdas;for(let i=0;i<c.length;i+=2)VB_CEL.set(c[i]+','+c[i+1],z.id)}}
 const g=ZMETA.g,k=Math.floor(x/g)+','+Math.floor(y/g);if(k!==VB_K){VB_K=k;VB_Z=VB_CEL.get(k)||null}return VB_Z}
function vcRp(r){const V=window.__VC;let rr=r;V.en=false;let ver=false;
 if(driving&&!window.__VC_OFF){if(vcEnCentro(F.x,F.y)){V.en=true;rr=Math.min(r,MODO==='pie'?1.7:2.5)}
  else{const c=VB_ZON[vcZona(F.x,F.y)];if(c){V.en=true;rr=Math.min(r,MODO==='pie'?c[1]:c[0]);ver=!!c[2]}}}
 vbRopa(ver);V.zona=VB_Z;return rr}
// ropa de los peatones: la de siempre o la de verano (se cambia al entrar o salir de una zona de playa)
const VB_ROPA=[0xf4f4f2,0x9fd0ef,0xf2d34f,0xf08a6c,0x9be0c0,0xf3a6c4,0x3fb8c4,0xc9b3ea,0xe9e3d5,0xe2483a,0x5aa0e0,0xffffff,0xf6c28b,0x2f6db5],
 VB_CORTO=[0xd9c7a2,0x7fa3c8,0x2c3e66,0xbfa57a,0xf2f0ea,0xe58a6b,0x6f8f5a,0x4f78b0,0xe8d36a],VB_LARGO=[0xece6da,0xd8cdb5,0xf4f4f2,0x6f93c4];
let VB_VER=null;
function vbRopa(on){if(on===VB_VER||typeof PEA_G==='undefined'||!PEA_G)return;VB_VER=on;const G=PEA_G,C=new THREE.Color(),P=new THREE.Color();
 for(let i=0;i<G.N;i++){P.setHex(PIEL_C[(i*3)%PIEL_C.length]);
  if(!on){C.setHex(PANT_C[(i*5+1)%PANT_C.length]);G.pi.setColorAt(i,C);G.pd.setColorAt(i,C);G.cad.setColorAt(i,C);C.setHex(ROPA_C[(i*7+3)%ROPA_C.length]);G.to.setColorAt(i,C);G.bi.setColorAt(i,C);G.bd.setColorAt(i,C);continue}
  const h=(i*7+3)%20;
  if(h<12){C.setHex(VB_CORTO[(i*5+2)%VB_CORTO.length]);G.cad.setColorAt(i,C);G.pi.setColorAt(i,P);G.pd.setColorAt(i,P)}   // pantalón corto o falda: piernas al aire
  else{C.setHex(VB_LARGO[(i*3+1)%VB_LARGO.length]);G.cad.setColorAt(i,C);G.pi.setColorAt(i,C);G.pd.setColorAt(i,C)}   // pantalón largo claro
  C.setHex(VB_ROPA[(i*11+5)%VB_ROPA.length]);G.to.setColorAt(i,C);
  if((i*13+1)%4===0){G.bi.setColorAt(i,P);G.bd.setColorAt(i,P)}else{G.bi.setColorAt(i,C);G.bd.setColorAt(i,C)}}   // una de cada cuatro, de tirantes
 for(const m of G.all)if(m.instanceColor)m.instanceColor.needsUpdate=true}
