// ---------- El Corte Inglés de Vigo (corteingles.js)
// La manzana entera entre la Gran Vía y la Rúa de Venezuela, con Street View, la ortofoto del IGN y OpenStreetMap como
// referencia (toda la geometría y las texturas son propias; sin rótulos ni logotipos). Va después de vzfachadas.js.
// · Volumen: el bloque de la manzana donde lo tiene el juego (medido con las mallas del catastro: 94 x 60 m), de siete
//   plantas, con el ático retranqueado encima, en lugar del bloque genérico del catastro.
// · Fachadas de placa de piedra gris claro en grandes paños, partidos cada 12 m por las ranuras verticales hundidas de
//   cristal oscuro; remate corrido más oscuro.
// · Planta baja de escaparates de cristal oscuro con marco gris, bajo la marquesina corrida de hormigón que vuela 2,5 m
//   por la Rúa de Venezuela y la Gran Vía; carteles grandes en algunos escaparates; la entrada de cristal de la esquina.
// · En la esquina del este, los dos tambores redondos blancos de bandas horizontales con cintas de cristal (los dos
//   bastiones redondos de la ortofoto).
// · Azotea gris con las máquinas, los conductos y los casetones claros de la ortofoto.
// Lo del catastro que había en la manzana (bloque, galerías, aletas y cajas en instancias) se esconde.
// window.__CIN_OFF=true (o ?corteingles=0) lo deja como antes; estado en window.__CIN.
const CIN={hecha:0,t:0,err:null,oc:0};window.__CIN=CIN;
try{if(new URLSearchParams(location.search).get('corteingles')==='0')window.__CIN_OFF=true}catch(e){}
// marco de la manzana: origen en el eje de Venezuela (s = 10), u a lo largo de la calle (hacia Pizarro), v hacia el norte
const CIN_O=[96.41,26.16],CIN_T=[0.9603,0.2785],CIN_N=[0.2785,-0.9603];
const CIN_U=[-.48,.82],CIN_V=[.19,1.03],CIN_H=.66;
function cinP(u,v){return[CIN_O[0]+CIN_T[0]*u+CIN_N[0]*v,CIN_O[1]+CIN_T[1]*u+CIN_N[1]*v]}
function cinUV(x,z){const dx=x-CIN_O[0],dz=z-CIN_O[1];return[dx*CIN_T[0]+dz*CIN_T[1],dx*CIN_N[0]+dz*CIN_N[1]]}
function cinDentro(x,z,m=0){const[u,v]=cinUV(x,z);return u>CIN_U[0]-m&&u<CIN_U[1]+m&&v>CIN_V[0]-m&&v<CIN_V[1]+m}
function cinChk(){if(window.__CIN_OFF||CIN.hecha)return;const ahora=performance.now();if(ahora-CIN.t<900)return;CIN.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA)return;for(const[u,v]of[[0,.1],[-.6,.5],[.3,1.15]]){const p=cinP(u,v);if(sueloRap(p[0],p[1])==null)return}
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const bb=o.userData.bbci||(o.userData.bbci=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>95.6&&bb.min.x<97.8&&bb.max.z>24.9&&bb.min.z<26.6){n++;if(g.boundsTree)nb++}});
 if(n<2)return;if(nb<n*.8&&(CIN.esp=(CIN.esp||0)+1)<40)return;if(CIN.firma!==n){CIN.firma=n;CIN.tf=ahora;return}if(ahora-CIN.tf<3000)return;
 CIN.hecha=1;setTimeout(()=>{try{cinCrea()}catch(e){console.warn('corteingles',e);CIN.err=String(e)+' '+String(e.stack).slice(0,600)}},700)}
setInterval(()=>{try{cinChk()}catch(e){}},2000);
// esconde lo del catastro dentro de la manzana (repetible: cada malla una vez por tamaño de índice)
function cinOculta(){let n=0;const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 scene.traverse(o=>{if(!o.isMesh||(CIN.G&&o.parent===CIN.G))return;
  if(o.isInstancedMesh){if(!o.count)return;let c=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements;if(q[0]===0&&q[5]===0&&q[10]===0)continue;
    if(cinDentro(q[12],q[14],.02)){const g=sueloRap(q[12],q[14]);if(g!=null&&q[13]<g+.03)continue;o.setMatrixAt(i,Z4);c=true;n++}}if(c)o.instanceMatrix.needsUpdate=true;return}
  if(!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;
  const k=o.uuid+':'+(I?I.count:P.count);if(CIN['h'+k])return;CIN['h'+k]=1;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bb.max.x<95.6||bb.min.x>97.8||bb.max.z<24.9||bb.min.z>26.6)return;const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j;let ch=false;
  for(let t=0;t+2<cnt;t+=3){let cx=0,cz=0;for(let j=0;j<3;j++){const v=ix(t+j),x=P.getX(v),y=P.getY(v),z=P.getZ(v);cx+=e[0]*x+e[4]*y+e[8]*z+e[12];cz+=e[2]*x+e[6]*y+e[10]*z+e[14]}
   if(!cinDentro(cx/3,cz/3,.03))continue;if(I){const a=I.getX(t);I.setX(t+1,a);I.setX(t+2,a)}else for(let j=1;j<3;j++)P.setXYZ(t+j,P.getX(t),P.getY(t),P.getZ(t));ch=true;n++}
  if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;g.computeBoundingSphere();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});CIN.oc+=n;return n}
function cinCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='corte_ingles';CIN.G=G;
 let s2=53;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const grano=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+r2())})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}};
 // ---- alturas: el suelo más bajo alrededor de la manzana; arriba, el remate ----
 let g0=9;for(let i=0;i<=12;i++){const f=i/12;for(const p of[cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*f,CIN_V[0]-.06),cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*f,CIN_V[1]+.06),cinP(CIN_U[0]-.06,CIN_V[0]+(CIN_V[1]-CIN_V[0])*f),cinP(CIN_U[1]+.06,CIN_V[0]+(CIN_V[1]-CIN_V[0])*f)]){const g=pgbAlto(p[0],p[1]);if(g!=null&&g>0)g0=Math.min(g0,g)}}
 const yB=g0-.03,yV=(()=>{let m=9;for(let i=0;i<=10;i++){const p=cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*i/10,CIN_V[0]-.05);m=Math.min(m,pgbAlto(p[0],p[1]))}return m})(),yT=yV+CIN_H;
 CIN.suelo=+yV.toFixed(3);
 // ---- texturas ----
 // paño de fachada: 12 m de ancho por toda la altura; placas de piedra gris de 1,5 x 1 m, la ranura hundida de cristal oscuro
 // a un lado, el remate arriba y la planta baja de escaparates abajo
 const FR=(yT-yB),fb=(yV+.1-yB)/FR,fa=1-(yV+.1-yB)/FR;   // fracción de la planta baja (abajo) y de lo de encima
 const tFA=lienzo(256,512,(x,W,H)=>{x.fillStyle='#a8a6a0';x.fillRect(0,0,W,H);const hb=H*fb,ha=H-hb;
  for(let y=0;y<ha;y+=ha/22)for(let i=32;i<W;i+=W/7.5){const c=182+(r2()-.5)*16|0;x.fillStyle=`rgb(${c},${c-1},${c-4})`;x.fillRect(i+1,y+1,W/7.5-2,ha/22-2)}
  grano(x,W,ha,5000,.05);
  // ranura vertical hundida (1 m) con su sombra
  const gs=x.createLinearGradient(0,0,32,0);gs.addColorStop(0,'#2a3138');gs.addColorStop(.7,'#3d4a55');gs.addColorStop(1,'#6b737a');x.fillStyle=gs;x.fillRect(0,0,30,ha);
  x.fillStyle='rgba(160,190,210,.18)';for(let y=0;y<ha;y+=ha/22)x.fillRect(4,y+2,20,ha/22-6);x.fillStyle='#8e8c86';x.fillRect(30,0,3,ha);
  x.fillStyle='#8f8d87';x.fillRect(0,0,W,14);x.fillStyle='#7d7b76';x.fillRect(0,12,W,3);
  // planta baja: escaparates de cristal oscuro con marco gris
  x.fillStyle='#5c5f62';x.fillRect(0,ha,W,hb);x.fillStyle='#24292e';x.fillRect(8,ha+10,W-16,hb-18);const g=x.createLinearGradient(0,ha+10,0,H);g.addColorStop(0,'#3e4d58');g.addColorStop(1,'#1b2026');
  x.fillStyle=g;x.fillRect(12,ha+14,W-24,hb-26);x.fillStyle='#707479';for(let i=12;i<W-12;i+=58)x.fillRect(i,ha+14,4,hb-26);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(20,ha+18,40,hb-34)});
 // tambores de la esquina: bandas blancas y cintas de cristal (una planta cada 3,8 m)
 const tTA=lienzo(128,512,(x,W,H)=>{x.fillStyle='#eceae4';x.fillRect(0,0,W,H);const n=8,h=H/n;for(let k=0;k<n;k++){const y=k*h;
   const g=x.createLinearGradient(0,y+h*.3,0,y+h*.78);g.addColorStop(0,'#8fb0c4');g.addColorStop(1,'#46606f');x.fillStyle=g;x.fillRect(0,y+h*.3,W,h*.48);
   x.fillStyle='#b8bcbe';for(let i=0;i<W;i+=32)x.fillRect(i,y+h*.3,2,h*.48);x.fillStyle='#d9d7d0';x.fillRect(0,y+h*.78,W,3)}
  x.fillStyle='#5c5f62';x.fillRect(0,H-h*1.1,W,h*1.1);x.fillStyle='#2a3036';x.fillRect(0,H-h,W,h*.9);grano(x,W,H,2500,.04)});
 tTA.repeat.set(6,1);
 const tCAR=lienzo(256,128,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#86bcd6');g.addColorStop(.55,'#efe0b3');g.addColorStop(1,'#cf9f66');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#f6f1e4';x.beginPath();x.arc(196,36,16,0,7);x.fill();x.fillStyle='#2c6078';x.beginPath();x.moveTo(0,78);for(let i=0;i<=W;i+=12)x.lineTo(i,72+Math.sin(i/22)*5);x.lineTo(W,H);x.lineTo(0,H);x.fill();
  x.fillStyle='#e05c3a';x.beginPath();x.moveTo(60,104);x.lineTo(84,62);x.lineTo(90,104);x.fill();x.fillStyle='#1d1f22';x.fillRect(0,0,W,4);x.fillRect(0,H-4,W,4);x.fillRect(0,0,4,H);x.fillRect(W-4,0,4,H)});
 const tCAR2=lienzo(256,128,(x,W,H)=>{x.fillStyle='#2f3b46';x.fillRect(0,0,W,H);const g=x.createRadialGradient(80,70,6,80,70,90);g.addColorStop(0,'#f1c68a');g.addColorStop(1,'rgba(241,198,138,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='#c9a26b';x.fillRect(150,30,70,70);x.fillStyle='#e8e2d4';x.fillRect(160,40,50,8);x.fillRect(160,56,36,6);x.fillStyle='#1d1f22';x.fillRect(0,0,W,4);x.fillRect(0,H-4,W,4);x.fillRect(0,0,4,H);x.fillRect(W-4,0,4,H)});
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const FA=M(0xffffff,{map:tFA,roughness:.8}),TA=M(0xffffff,{map:tTA,roughness:.6}),HOR=M(0x8b8a86,{roughness:.9}),HORC=M(0xa3a29d,{roughness:.9}),AZO=M(0x7f8285,{roughness:.95,side:THREE.DoubleSide}),
  ATI=M(0xb2b0aa,{roughness:.9}),MAQ=M(0xc9ccc8,{roughness:.7}),MAQV=M(0xb5c2b3,{roughness:.7}),CON=M(0xd9dad6,{roughness:.5,metalness:.3}),VID=M(0x2a333b,{roughness:.2,metalness:.4}),
  CAR=M(0xffffff,{map:tCAR,roughness:.6}),CAR2=M(0xffffff,{map:tCAR2,roughness:.6}),BLA=M(0xeceae4,{roughness:.7});
 const PARTS=new Map(),add=(mat,g)=>{if(!PARTS.has(mat))PARTS.set(mat,[]);PARTS.get(mat).push(g)};
 const ANG=-Math.atan2(CIN_T[1],CIN_T[0]);
 const caja=(mat,w,h,d,u,v,y,rot=0)=>{const p=cinP(u,v);add(mat,pgbCaja(w,h,d,p[0],y,p[1],ANG+rot))};
 // ---- bloque: cuatro fachadas (sudoeste, sudeste, nordeste, noroeste: el exterior a la derecha) ----
 const C=[cinP(CIN_U[0],CIN_V[0]),cinP(CIN_U[1],CIN_V[0]),cinP(CIN_U[1],CIN_V[1]),cinP(CIN_U[0],CIN_V[1])];
 for(let i=0;i<4;i++)add(FA,pgbMuro(C[i],C[(i+1)%4],yB,yT,.167));
 add(AZO,pgbTapa(C,yT));
 // remate: cornisa corrida algo volada
 const LU=CIN_U[1]-CIN_U[0],LV=CIN_V[1]-CIN_V[0],um=(CIN_U[0]+CIN_U[1])/2,vm=(CIN_V[0]+CIN_V[1])/2;
 caja(HOR,LU+.012,.014,.012,um,CIN_V[0]-.002,yT+.003);caja(HOR,LU+.012,.014,.012,um,CIN_V[1]+.002,yT+.003);
 caja(HOR,.012,.014,LV+.012,CIN_U[0]-.002,vm,yT+.003);caja(HOR,.012,.014,LV+.012,CIN_U[1]+.002,vm,yT+.003);
 // ático retranqueado
 {const a=[CIN_U[0]+.05,CIN_U[1]-.13],b=[CIN_V[0]+.11,CIN_V[1]-.05];const Q=[cinP(a[0],b[0]),cinP(a[1],b[0]),cinP(a[1],b[1]),cinP(a[0],b[1])];
  for(let i=0;i<4;i++)add(ATI,pgbMuro(Q[i],Q[(i+1)%4],yT,yT+.045,.2));add(AZO,pgbTapa(Q,yT+.045));
  // máquinas, casetones y conductos de la azotea (como en la ortofoto)
  const nM=LT?14:30;for(let k=0;k<nM;k++){const u=a[0]+.03+r2()*(a[1]-a[0]-.06),v=b[0]+.03+r2()*(b[1]-b[0]-.06),w=.02+r2()*.04,d=.02+r2()*.035,h=.008+r2()*.02;caja(k%3?MAQ:MAQV,w,h,d,u,v,yT+.045+h/2)}
  for(let k=0;k<(LT?2:5);k++){const u=a[0]+.05+r2()*(a[1]-a[0]-.3),v=b[0]+.05+r2()*(b[1]-b[0]-.1),l=.1+r2()*.2;caja(CON,l,.008,.008,u+l/2,v,yT+.054);if(k%2)caja(CON,.008,.008,.12,u+l,v+.06,yT+.054)}
  // terraza de la cafetería, al este de la azotea: suelo claro y peto
  caja(HORC,.12,.004,.16,CIN_U[1]-.07,vm+.12,yT+.002)}
 // ---- marquesina corrida de hormigón por Venezuela (sur) y la Gran Vía (oeste), con su canto ----
 const yM=yV+.1;
 caja(HOR,LU-.22,.012,.035,um-.11,CIN_V[0]-.0175,yM+.006);caja(HORC,LU-.22,.016,.004,um-.11,CIN_V[0]-.035,yM+.004);
 caja(HOR,.035,.012,LV,CIN_U[0]-.0175,vm,yM+.006);caja(HORC,.004,.016,LV,CIN_U[0]-.035,vm,yM+.004);
 caja(HOR,.035,.012,.035,CIN_U[0]-.0175,CIN_V[0]-.0175,yM+.006);
 // carteles grandes en los escaparates de Venezuela y la entrada de cristal de la esquina de la Gran Vía
 for(let k=0;k<5;k++){const u=CIN_U[0]+.17+k*.2;if(u>CIN_U[1]-.3)break;caja(k%2?CAR2:CAR,.1,.05,.004,u,CIN_V[0]-.003,yV+.045)}
 caja(VID,.09,.085,.004,CIN_U[0]+.06,CIN_V[0]-.002,yV+.042);caja(VID,.004,.085,.09,CIN_U[0]-.002,CIN_V[0]+.06,yV+.042);
 // ---- los dos tambores redondos de la esquina del este ----
 for(const[u,v,r,h]of[[CIN_U[1]-.095,CIN_V[0]+.08,.095,CIN_H+.01],[CIN_U[1]-.27,CIN_V[0]+.05,.065,CIN_H-.06]]){const p=cinP(u,v);const g=new THREE.CylinderGeometry(r,r,h+(yV-yB),LT?20:36,1,false);g.translate(p[0],yB+(h+(yV-yB))/2,p[1]);add(TA,g);
  add(HOR,pgbCil(r+.004,r+.004,.012,p[0],yV+h+.006,p[1],LT?20:36));add(AZO,pgbCil(r-.002,r-.002,.004,p[0],yV+h+.012,p[1],LT?20:36))}
 // ---- juntar por material ----
 for(const[mat,gs]of PARTS){const L=gs.map(g=>{let h=g.index?g.toNonIndexed():g;if(!h.attributes.uv)h.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(h.attributes.position.count*2),2));
   for(const k of Object.keys(h.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')h.deleteAttribute(k);if(!h.attributes.normal)h.computeVertexNormals();return h});
  const m=new THREE.Mesh(mergeGeometries(L),mat);m.name='corte_ingles';m.castShadow=!LT;m.receiveShadow=true;G.add(m)}
 scene.add(G);cinOculta();let k=0;const iv=setInterval(()=>{try{cinOculta()}catch(e){}if(++k>30)clearInterval(iv)},2000);
 CIN.ms=Math.round(performance.now()-t0)}
// ---------- fin de corteingles.js
