// ---------- rendimiento (edit_rendimiento.py): menos trabajo en los dibujos "de reflejo" (solo ordenador) ----------
// Medido conduciendo (centro y Samil): por cada imagen el juego dibujaba la ciudad tres veces: la pantalla, el reflejo del
// mar (cámara bajo el agua) y la "foto de 6 caras" para el reflejo de la pintura y la luz del entorno (2 caras por imagen).
// La foto y el reflejo costaban más que la pantalla: ~1.000 de los ~1.800 dibujos y ~11 de los ~16 millones de
// triángulos por imagen. Casi todo era hierba (2,2 millones de triángulos en cada pasada), gente y piezas pequeñas
// que en un reflejo de 128 px o en el mar ondulado no se distinguen.
//  - En el reflejo del mar y en la foto de 6 caras no se dibujan la hierba, los peatones, la gente de la playa, el polvo
//    de arena, los charcos ni el haz de los faros.
//  - En la foto de 6 caras tampoco las piezas pequeñas (menos de ~2,5 m de radio) y en el reflejo del mar las muy pequeñas
//    (menos de ~1,6 m de radio: bolardos, papeleras, señales, bancos...), nunca las del vehículo que llevas.
// La pantalla y las sombras se dibujan igual que siempre. Con ?rend=0 se desactiva para comparar; en la consola, __REND.
(()=>{if(window.LITE||/[?&]rend=0/.test(location.search))return;
 const RD={on:true,t:-1e9,a:[],b:[],c:[],lj:[],nA:0,nB:0,nC:0,nLJ:0};window.__REND=RD;
 const NOM=/^(hierba|peatones|vida_playa|vida_centro|vida_centro_sentados|polvo_arena|charcos|haz)$/,PEQ=.04,MINI=.025;
 const veh=()=>{const s=new Set();for(const f of [()=>car,()=>moto,()=>persona,()=>heli]){try{const v=f();if(v&&v.isObject3D)v.traverse(o=>s.add(o))}catch(e){}}return s};
 function rehacer(){const A=[],B=[],C=[],LJ=[],V=veh(),cp=pcam.position,W=new THREE.Vector3();
  scene.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||V.has(o))return;
   if(NOM.test(o.name)){A.push(o);return}
   const g=o.geometry;if(!g||!g.attributes||!g.attributes.position)return;
   if(!g.boundingSphere)try{g.computeBoundingSphere()}catch(e){return}
   const bs=g.boundingSphere;if(!bs||!(bs.radius>=0))return;
   const r=bs.radius*o.matrixWorld.getMaxScaleOnAxis();if(r<PEQ)B.push(o);if(r<MINI&&!o.isInstancedMesh)C.push(o);
   // en el mar, lo que queda entero a más de ~2,5 km (40 u) y no es un monte ni un suelo grande: en la imagen ondulada
   // del agua son unos pocos píxeles (medido en Teis: 200 de los ~290 dibujos del reflejo estaban a más de 60 u)
   else if(r<8&&!o.isInstancedMesh){W.copy(bs.center).applyMatrix4(o.matrixWorld);if(W.distanceTo(cp)-r>40)LJ.push(o)}
   else if(o.isInstancedMesh&&o.count>0){if(!o.boundingSphere)o.computeBoundingSphere();const s2=o.boundingSphere;if(s2&&s2.radius<8){W.copy(s2.center).applyMatrix4(o.matrixWorld);if(W.distanceTo(cp)-s2.radius*o.matrixWorld.getMaxScaleOnAxis()>40)LJ.push(o)}}});
  // detalles de fachada (ventanas, persianas, balcones...): en el agua ondulada no se distinguen (en el puerto eran
  // ~110 de los ~530 dibujos del reflejo)
  if(typeof FACH!=='undefined'&&FACH.trozos)for(const t of FACH.trozos)if(t.g)A.push(t.g);
  RD.a=A;RD.b=B;RD.c=C;RD.lj=LJ;RD.nLJ=LJ.length;RD.nA=A.length;RD.nB=B.length;RD.nC=C.length}
 const tapa=(L,out)=>{for(const o of L)if(o.visible){o.visible=false;out.push(o)}};
 const r0=R.render;
 R.render=function(sc,c){
  if(!RD.on||sc!==scene||!c)return r0.call(this,sc,c);
  const cubo=!!(c.parent&&c.parent.type==='CubeCamera'),mar=typeof ARF!=='undefined'&&c===ARF.cam;
  if(!cubo&&!mar){if(c===pcam||c===cam)RD.fr=R.info.frame;return r0.call(this,sc,c)}
  const now=performance.now();if(now-RD.t>2000){RD.t=now;try{rehacer()}catch(e){console.warn('rendimiento',e)}}
  const h=[];tapa(RD.a,h);tapa(cubo?RD.b:RD.c,h);if(mar&&RD.lj)tapa(RD.lj,h);
  // la posición de todas las piezas se calcula para la pantalla en cada imagen: los reflejos usan la de la imagen anterior
  // (1/60 s) en vez de recalcularla para las 15.000 piezas (~2,2 ms cada vez)
  const au=scene.matrixWorldAutoUpdate,ya=RD.fr>=R.info.frame-1;if(ya)scene.matrixWorldAutoUpdate=false;else RD.fr=R.info.frame;
  try{return r0.call(this,sc,c)}finally{scene.matrixWorldAutoUpdate=au;for(const o of h)o.visible=true}};
})();
// ---------- fin de rendimiento.js
