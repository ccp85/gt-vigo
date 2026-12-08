// ---- Mercedes-AMG GT (mercedesAMGGT.js, cuarto coche oficial): el modelo paramétrico del usuario metido en el sistema de
// vehículos oficiales. Va dentro de GTV_OF: medidas en metros (≈ las del menú), frente girado de +z a +x como los demás coches,
// materiales pasados a los roles de T (pintura con el barniz del juego, faros y pilotos que se encienden de noche...).
// Con o.piloto lleva el conductor con las manos en el volante (pose de la IK ya resuelta al crearlo).
function amg(o={}){
 if(!window.GTV_AMG)return coche(o);
 const A=(window.__GTV_AMG_K||(window.__GTV_AMG_K=new Map()));if(!A.has(THREE))A.set(THREE,window.GTV_AMG(THREE));
 const c=A.get(THREE).crearMercedesAMGGT({color:'amgGreenHell',conConductor:!!o.piloto,conInteriorDetallado:true});
 const mt=c.userData.materiales,col='#236b32',R=new Map();
 const tex=m=>m&&m.map?{map:m.map}:{};
 const rol={
  pintura:()=>T('pintura',col,{metalness:.7,roughness:.22,envMapIntensity:1.4}),
  cristalExterior:()=>T('cristal',0x0b1020,{metalness:.9,roughness:.06,transparent:true,opacity:.42}),
  cristalFaro:()=>T('cristal',0xd8e8f8,{metalness:.1,roughness:.05,transparent:true,opacity:.28}),
  faroLED:()=>T('faro',0xffffff,{emissive:0xfff3d0,emissiveIntensity:2.5}),
  drlLED:()=>T('faro',0xf0f9ff,{emissive:0xbae6fd,emissiveIntensity:2.5}),
  pilotoRojo:()=>T('piloto',0xff0010,{emissive:0xff1020,emissiveIntensity:2.5}),
  intermitenteIzq:()=>T('otro',0x8a4a0c,{roughness:.25}),intermitenteDer:()=>T('otro',0x8a4a0c,{roughness:.25}),
  negroPiano:()=>T('negro',0x101318,{metalness:.35,roughness:.16}),gomaJunta:()=>T('negro',0x15181e,{metalness:.08,roughness:.85}),
  fosoNegro:()=>T('negro',0x090b0f,{metalness:.05,roughness:.92}),carcasaFaro:()=>T('negro',0x0c1016,{metalness:.5,roughness:.25}),
  llantaNegra:()=>T('negro',0x161a21,{metalness:.72,roughness:.26}),neumatico:()=>T('negro',0x1a1d22,{metalness:.04,roughness:.86,...tex(mt.neumatico)}),
  alcantara:()=>T('negro',0x181b21,{metalness:.02,roughness:.92}),cueroNegro:()=>T('otro',0x1b1f26,{metalness:.06,roughness:.62}),
  cromo:()=>T('cromo',0xe2e8f0,{metalness:1,roughness:.12}),aluminioPulido:()=>T('cromo',0xcbd5e1,{metalness:.88,roughness:.22}),
  espejoRetrovisor:()=>T('cromo',0xb8c8d8,{metalness:1,roughness:.04}),
  discoFreno:()=>T('otro',0x889098,{metalness:.84,roughness:.34}),pinzaAmarilla:()=>T('otro',0xeab308,{metalness:.45,roughness:.26}),
  matricula:()=>T('otro',0xf4f6f8,{metalness:.08,roughness:.42,...tex(mt.matricula)}),emblemaEstrella:()=>T('cromo',0xdfe3ea,{metalness:.82,roughness:.22}),
  cueroRombos:()=>T('otro',0x1d2027,{metalness:.05,roughness:.58,...tex(mt.cueroRombos)}),
  fibraCarbono:()=>T('otro',0x22262d,{metalness:.28,roughness:.25,...tex(mt.fibraCarbono)}),
  ledAmbiente:()=>T('luz',0x38bdf8,{emissive:0x38bdf8}),esferaReloj:()=>T('luz',0x0c1522,{emissive:0x38bdf8}),
  rojoAMG:()=>T('otro',0xdc2626,{metalness:.18,roughness:.42}),pielOrganica:()=>T('otro',0xd59d7a,{metalness:.02,roughness:.64}),
  una:()=>T('otro',0xf2d3c4,{metalness:.05,roughness:.35}),ropaConductor:()=>T('otro',0x1e293b,{metalness:.02,roughness:.86}),
  peloConductor:()=>T('otro',0x231914,{roughness:.9})};
 const nom=new Map();for(const k in mt)nom.set(mt[k],k);
 const nuevo=m=>{if(R.has(m))return R.get(m);const k=nom.get(m);
  const n=k&&rol[k]?rol[k]():m.emissiveMap?T('luz',0x10203a,{emissive:0x1e3a5f}):T('otro',m.color?m.color.getHex():0x888888,{metalness:m.metalness??.3,roughness:m.roughness??.5});
  R.set(m,n);return n};
 c.traverse(q=>{if(q.isMesh)q.material=Array.isArray(q.material)?q.material.map(nuevo):nuevo(q.material);
  if(q.isMesh&&q.name==='')q.name=q.material&&q.material===R.get(mt.pintura)?'carroceria':''});
 for(const m of R.keys())m.dispose();
 for(const k of ['firstPerson','chase','hood'])c.userData.cameraAnchors[k].removeFromParent();
 c.userData.mirrorCam.removeFromParent();
 const g=new THREE.Group();c.rotation.y=Math.PI/2;g.add(c);
 // el menú hace girar las ruedas con rotation.z (eje a lo ancho del coche): se pasa al giro de cada rueda del modelo
 g.userData.wheels=Object.values(c.userData.ruedas).map(w=>({rotation:{get z(){return -w.spinPivot.rotation.x},set z(v){w.spinPivot.rotation.x=-v}}}));
 g.userData.amg=c;return g}
