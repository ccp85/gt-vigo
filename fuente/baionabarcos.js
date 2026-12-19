// ---------- Baiona: barcos en los portos y fondeados frente al paseo (baionabarcos.js)
// Con las fotos del usuario del paseo marítimo y de Monterreal (y Street View) como referencia: la ensenada de Baiona
// llena de barcos, como en verano.
// · Porto deportivo (los pantalanes del Monte Real Club de Yates, al pie de Monterreal, y los del paseo): unos 360
//   barcos amarrados de popa al pantalán, dos de cada tres veleros. Velero: casco blanco (o azul marino, gris o crema)
//   con franja, cubierta de teca, camarote con portillos corridos, capota, mástil alto con crucetas, obenques y backstay,
//   génova enrollado en el estay, botavara con la mayor recogida en su funda de color (azul, granate, verde o gris) y
//   cabos de amarre al pantalán. Yate a motor: casco en V, plataforma de baño de teca, salón con ventanas tintadas,
//   flybridge con bimini de lona y arco de radar. Todos instanciados (dos o tres dibujos por material).
// · Fondeados frente al paseo y al pie de Monterreal, cada uno con su boya y su cabo, aproados más o menos al mismo
//   viento del noroeste: gamelas de pescadores de colores, botes de pesca con fueraborda tapados con su lona (azul,
//   verde o roja, como en las fotos), planeadoras con su caseta, y yates y veleros. Se mecen por tandas.
// Datos: baiona_barcos.json (fuente/herramientas/baiona_barcos_hornear.py, sale de los pantalanes y el agua del mapa).
// · Los barcos viejos de la maqueta (prismas triangulares en los muelles) se quitan, y donde no había ya un barco de los
//   pantalanes se pone un velero amarrado (clave «viejos» de baiona_barcos.json, herramientas/baiona_viejos_hornear.mjs).
// · Todos se pueden coger con barcosj.js (BBA.lista: amarrados; BBA.fond: fondeados, con su malla y sus vértices).
// window.__BBA: estado (amarres, fondeados, ms). Con ?baionabarcos=0 (o window.__BBA_OFF=true) no se ponen.
const BBA={off:/[?&]baionabarcos=0/.test(location.search)||!!window.__BBA_OFF,root:null,carga:null};window.__BBA=BBA;
function bbaChk(){if(BBA.off||!MAPA||!MI||typeof BARC==='undefined'||!BARC.casco)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(!z||BBA.root===z.root)return;
 const r=z.root;BBA.root=r;
 (BBA.carga||(BBA.carga=fetch('baiona_barcos.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{if(BBA.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{bbaCrea(r,d)}catch(e){console.warn('baionabarcos',e);BBA.err=String(e)+' '+String(e.stack).slice(0,600)}},2400)}).catch(e=>{BBA.carga=null;BBA.root=null;console.warn('baionabarcos json',e)})}
function bbaCrea(root,D){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='baiona_barcos';
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o));
 const MAR_Y=-.03;
 // materiales compartidos (casco y lona llevan color por barco: blanco × color de la instancia)
 const CASCO=M(0xffffff,{vertexColors:true,roughness:.38}),LONA=M(0xffffff,{roughness:.85}),TECA=M(0xc9ad80,{roughness:.85}),BLA=M(0xf5f5f1,{roughness:.4}),
  VID=M(0x1a2330,{roughness:.12,metalness:.3}),INOX=M(0xd3d7dc,{roughness:.28,metalness:.65}),CAB=M(0x8f949b,{roughness:.6}),GEN=M(0xf1efe8,{roughness:.8}),NEG=M(0x24272c,{roughness:.5});
 const ten=(g,o)=>{g.add(o);return o};
 // ======================= modelos (proa hacia +x, flotación en y = 0) =======================
 // velero de ~11 m amarrado: génova enrollado, mayor en su funda sobre la botavara
 const velero=(amarre)=>{const g=new THREE.Group(),L=.17,B=.052,H=.012;
  const cg=BARC.casco({L,B,H,D:.012,fondo:'redondo',popa:.64,arrufo:.004,NS:16,NU:5,col:0xffffff,banda:0x24344f,obra:0x2a2f3a,flot:-.006,anchoBanda:.0024});
  ten(g,new THREE.Mesh(cg,CASCO));ten(g,BARC.cubierta(cg,0,.99,.001,TECA));for(const r of BARC.regala(cg,.0008,INOX))g.add(r);
  // camarote con portillos corridos y la capota de lona delante de la bañera
  {const s=new THREE.Shape();s.moveTo(-.03,0);s.lineTo(.03,0);s.lineTo(.024,.009);s.lineTo(-.028,.009);s.lineTo(-.03,0);
   const q=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});q.translate(0,.011,-.015);ten(g,new THREE.Mesh(q,BLA));
   const v=new THREE.BoxGeometry(.04,.0028,.0306);v.translate(-.002,.0165,0);ten(g,new THREE.Mesh(v,VID));
   const c=new THREE.CylinderGeometry(.009,.009,.027,10,1,false,0,Math.PI);c.rotateX(Math.PI/2);c.rotateZ(Math.PI/2);c.scale(1,.8,1);c.translate(-.031,.0145,0);ten(g,new THREE.Mesh(c,LONA))}
  // mástil con crucetas, botavara y mayor recogida en su funda
  ten(g,BARC.cil([.02,.012,0],[.02,.215,0],.0017,INOX,6));
  ten(g,BARC.cil([.02,.13,-.016],[.02,.13,.016],.0006,INOX,4));
  ten(g,BARC.cil([.02,.031,0],[-.066,.031,0],.0014,INOX,5));
  {const f=new THREE.BoxGeometry(.078,.009,.0064);f.translate(-.023,.0365,0);ten(g,new THREE.Mesh(f,LONA));
   const t_=new THREE.CylinderGeometry(.0032,.0032,.078,8);t_.rotateZ(Math.PI/2);t_.scale(1,1,1);t_.translate(-.023,.041,0);ten(g,new THREE.Mesh(t_,LONA))}
  // jarcia: obenques por las crucetas, backstay y el génova enrollado en el estay
  for(const z of[-1,1]){ten(g,BARC.cil([.02,.212,0],[.02,.13,z*.016],.00028,CAB,3));ten(g,BARC.cil([.02,.13,z*.016],[.018,.012,z*.024],.00028,CAB,3))}
  ten(g,BARC.cil([.02,.212,0],[-.083,.013,0],.00028,CAB,3));
  ten(g,BARC.cil([.021,.205,0],[.083,.016,0],.0017,GEN,6));
  // púlpito de proa y balcón de popa
  ten(g,BARC.cil([.07,.02,-.009],[.083,.02,0],.0005,INOX,4));ten(g,BARC.cil([.07,.02,.009],[.083,.02,0],.0005,INOX,4));
  for(const z of[-1,1])ten(g,BARC.cil([-.084,.021,z*.015],[-.07,.021,z*.024],.0005,INOX,4));ten(g,BARC.cil([-.084,.021,-.015],[-.084,.021,.015],.0005,INOX,4));
  if(amarre)for(const z of[-1,1])ten(g,BARC.cil([-.083,.013,z*.013],[-.096,.05,z*.02],.00035,CAB,3));   // cabos de popa al pantalán
  return g};
 // yate a motor de ~11 m: salón con ventanas tintadas, flybridge con bimini y arco de radar
 const yate=(amarre)=>{const g=new THREE.Group(),L=.16,B=.054,H=.017;
  const cg=BARC.casco({L,B,H,D:.008,fondo:'v',popa:.86,arrufo:.007,NS:16,NU:5,col:0xffffff,banda:0x22324a,obra:0x2a2f3a,flot:-.004,anchoBanda:.003});
  ten(g,new THREE.Mesh(cg,CASCO));ten(g,BARC.cubierta(cg,0,.99,.0015,BLA));for(const r of BARC.regala(cg,.0007,INOX,.97))g.add(r);
  {const p=new THREE.BoxGeometry(.014,.0022,.05);p.translate(-.086,.004,0);ten(g,new THREE.Mesh(p,TECA))}   // plataforma de baño
  // salón: perfil con el parabrisas inclinado, extruido a lo ancho
  {const s=new THREE.Shape();s.moveTo(-.05,0);s.lineTo(.032,0);s.lineTo(.018,.017);s.lineTo(-.05,.017);s.lineTo(-.05,0);
   const q=new THREE.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false});q.translate(0,.0165,-.02);ten(g,new THREE.Mesh(q,BLA));
   const w=new THREE.Shape();w.moveTo(-.045,0);w.lineTo(.0262,0);w.lineTo(.021,.0065);w.lineTo(-.045,.0065);w.lineTo(-.045,0);
   const wq=new THREE.ExtrudeGeometry(w,{depth:.0408,bevelEnabled:false});wq.translate(0,.0245,-.0204);ten(g,new THREE.Mesh(wq,VID))}
  // flybridge: consola, asientos y bimini de lona sobre sus tubos
  {const c=new THREE.BoxGeometry(.012,.006,.016);c.translate(.005,.0365,0);ten(g,new THREE.Mesh(c,BLA));
   const a=new THREE.BoxGeometry(.016,.004,.03);a.translate(-.018,.0355,0);ten(g,new THREE.Mesh(a,LONA));
   for(const x of[-.04,.01])for(const z of[-1,1])ten(g,BARC.cil([x,.0335,z*.018],[x+.004,.052,z*.017],.0005,INOX,4));
   const bi=new THREE.BoxGeometry(.056,.0014,.037);bi.translate(-.013,.0525,0);ten(g,new THREE.Mesh(bi,LONA));
   ten(g,BARC.cil([-.044,.0335,-.019],[-.04,.062,0],.0009,BLA,5));ten(g,BARC.cil([-.044,.0335,.019],[-.04,.062,0],.0009,BLA,5));
   const ra=new THREE.CylinderGeometry(.0045,.0045,.0018,12);ra.translate(-.04,.064,0);ten(g,new THREE.Mesh(ra,BLA))}
  if(amarre)for(const z of[-1,1])ten(g,BARC.cil([-.079,.018,z*.02],[-.094,.05,z*.024],.00035,CAB,3));
  return g};
 // ======================= 1) porto deportivo: amarrados de popa a los pantalanes (instanciados) =======================
 const porMat=g=>{const P=new Map();g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);
   for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal'&&!(k==='color'&&o.material===CASCO))q.deleteAttribute(k);if(!q.attributes.normal)q.computeVertexNormals();
   if(!P.has(o.material))P.set(o.material,[]);P.get(o.material).push(q)});const out=new Map();for(const[m,gs]of P)out.set(m,mergeGeometries(gs));return out};
 const HULL=[0xffffff,0x1f3150,0xc9ccd0,0xefe6cf],FUNDA=[0x1f4f8f,0x7a2328,0x2b5a3c,0x5c6168],TOLDO=[0xe9e4d6,0x1f3a5f,0x30353b,0xb9ad97];
 const mm=new THREE.Matrix4(),qq=new THREE.Quaternion(),e=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),co=new THREE.Color();
 const amarres=(D.amarres||[]).slice();
 // los barcos viejos de la maqueta (prismas triangulares en los muelles): fuera, y en su sitio veleros (los que no tenían ya
 // encima uno de los pantalanes; clave «viejos» de baiona_barcos.json, herramientas/baiona_viejos_hornear.mjs)
 {const vie=root.getObjectByName('barcos');if(vie&&vie.isMesh&&!G.getObjectById(vie.id)){vie.visible=false;if(vie.geometry)vie.geometry.setDrawRange(0,0);vie.userData.bbaFuera=1;BBA.viejosQuitados=1}}
 (LT?(D.viejos||[]).filter((b,i)=>i%2===0):(D.viejos||[])).forEach(([x,z,a,L],i)=>amarres.push([x,z,a,0,Math.max(.1,L*1.15),(i*7)%9<6?0:1+i%3,i%4,1]));
 BBA.lista=[];
 for(const[tipo,mk,Lb]of[[0,velero,.17],[1,yate,.16]]){const L_=amarres.filter(a=>a[3]===tipo);if(!L_.length)continue;const geos=porMat(mk(true)),ims=[];
  for(const[mat,geo]of geos){const im=new THREE.InstancedMesh(geo,mat,L_.length);im.name='barcos_amarrados_baiona';ims.push(im);
   L_.forEach(([x,z,a,,L,ci,vi],i)=>{e.set(0,-a,0);qq.setFromEuler(e);const s=L/Lb;V.set(x,MAR_Y,z);S.set(s,s,s);im.setMatrixAt(i,mm.compose(V,qq,S));
    if(mat===CASCO)im.setColorAt(i,co.setHex(HULL[ci%HULL.length]));else if(mat===LONA)im.setColorAt(i,co.setHex((tipo?TOLDO:FUNDA)[vi%4]))});
   im.castShadow=!LT;im.receiveShadow=true;im.frustumCulled=false;G.add(im)}
  L_.forEach(([x,z,a,,L],i)=>BBA.lista.push({x,y:z,a:-a,L,B:L*(tipo?.34:.31),s:L/Lb,tipo:tipo?'yate':'velero',ims,i}))}
 BBA.viejos=(D.viejos||[]).length;
 BBA.amarres=amarres.length;
 // ======================= 2) fondeados frente al paseo: con boya y cabo, se mecen por tandas =======================
 const PAL=[[0x2f6fb0,0xf2efe6],[0x2e8b57,0xf2efe6],[0xc8352b,0xf2efe6],[0xf2efe6,0x2f6fb0],[0xe9c234,0x2f6fb0],[0x1f4f8f,0xc8352b],[0xf2efe6,0x2e8b57],[0xf2efe6,0xc8352b]];
 const TARP=[0x2f62b8,0x2f8f5a,0xb8322b,0x2f62b8,0x3a78c2,0x6a8f3a,0x2f62b8,0x23507a];
 const tmp=new THREE.Color();
 const aplana=(g,out,tinte)=>{g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh)return;let q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);
   const p=q.attributes.position,cc=q.attributes.color,mc=tinte&&tinte.has(o.material)?tmp.setHex(tinte.get(o.material)):(o.material.color||tmp.set(0xffffff));
   for(let i=0;i<p.count;i++){out.p.push(p.getX(i),p.getY(i),p.getZ(i));if(cc)out.c.push(cc.getX(i)*mc.r,cc.getY(i)*mc.g,cc.getZ(i)*mc.b);else out.c.push(mc.r,mc.g,mc.b)}})};
 const barca=(tipo,ci)=>{const g=new THREE.Group(),[c1,c2]=PAL[ci%PAL.length],MM=BARC.mat;
  if(tipo===0){   // gamela de pescador: fondo plano, proa alta, colores vivos, bancadas y remos recogidos
   const cg=BARC.casco({L:.07,B:.026,H:.011,D:.005,NS:14,NU:5,fondo:'plano',popa:.58,arrufo:.008,arrufoPopa:.002,col:c1,banda:c2,obra:0x2f3b2e,flot:-.002,anchoBanda:.0028,franja:0xf2efe6});
   g.add(new THREE.Mesh(cg,MM(0xffffff,{vertexColors:true})));g.add(BARC.cubierta(cg,.03,.93,.0085,MM(0x9b7653)));for(const r of BARC.regala(cg,.0009,MM(0x6b4a2e),.985))g.add(r);
   const sec=cg.userData.sec;for(const t of[.3,.62]){const s_=sec(t),b=new THREE.Mesh(new THREE.BoxGeometry(.007,.0014,s_.w*1.85),MM(0x9b7653));b.position.set(-.035+t*.07,s_.top-.004,0);g.add(b)}
   for(const z of[-.004,.004])g.add(BARC.cil([-.022,.011,z],[.026,.012,z*1.6],.0006,MM(0xc8a77a),4))}
  else if(tipo===1){   // bote de pesca con fueraborda, tapado con su lona (como en las fotos del paseo)
   const cg=BARC.casco({L:.075,B:.028,H:.011,D:.006,NS:14,NU:5,fondo:'v',popa:.8,arrufo:.006,col:0xf3f2ee,banda:c2===0xf2efe6?c1:c2,obra:0x3a2b2b,flot:-.003,anchoBanda:.0032});
   g.add(new THREE.Mesh(cg,MM(0xffffff,{vertexColors:true})));g.add(BARC.cubierta(cg,.03,.95,-.0022,MM(TARP[ci%TARP.length],{roughness:.9})));
   {const t_=new THREE.CylinderGeometry(.0105,.0105,.05,10,1,false,0,Math.PI);t_.rotateX(Math.PI/2);t_.rotateZ(Math.PI/2);t_.scale(1,.32,1);t_.translate(-.002,.0125,0);g.add(new THREE.Mesh(t_,MM(TARP[ci%TARP.length],{roughness:.9})))}
   const mo=new THREE.Mesh(new THREE.BoxGeometry(.008,.011,.007),MM(0x1d1f24));mo.position.set(-.04,.013,0);g.add(mo);const pi=new THREE.Mesh(new THREE.BoxGeometry(.003,.014,.002),MM(0x1d1f24));pi.position.set(-.041,.002,0);g.add(pi)}
  else if(tipo===2){   // planeadora: casco de pesca con caseta a popa, halador y antenas
   const cg=BARC.casco({L:.1,B:.034,H:.013,D:.009,NS:14,NU:5,fondo:'v',popa:.72,arrufo:.008,col:c1===0xf2efe6?0xf3f2ee:c1,banda:0xf2efe6,obra:0x6b2a26,flot:-.003,anchoBanda:.003,franja:0xf2efe6});
   g.add(new THREE.Mesh(cg,MM(0xffffff,{vertexColors:true})));g.add(BARC.cubierta(cg,.02,.97,.006,MM(0x9aa3a8)));
   const ca_=new THREE.Mesh(new THREE.BoxGeometry(.026,.016,.022),MM(0xf3f2ee));ca_.position.set(-.024,.019,0);g.add(ca_);
   const te=new THREE.Mesh(new THREE.BoxGeometry(.03,.0016,.026),MM(c2===0xf2efe6?c1:c2));te.position.set(-.024,.0278,0);g.add(te);
   const vi=new THREE.Mesh(new THREE.BoxGeometry(.0262,.004,.0222),MM(0x1a2330,{roughness:.15}));vi.position.set(-.024,.0225,0);g.add(vi);
   g.add(BARC.cil([-.03,.028,0],[-.03,.052,0],.0006,MM(0xd3d7dc,{metalness:.5}),4));g.add(BARC.cil([-.018,.028,.004],[-.018,.045,.004],.0004,MM(0xdddddd),3));
   const ha=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.004,8),MM(0xe9c234));ha.rotation.x=Math.PI/2;ha.position.set(.012,.017,.011);g.add(ha);
   for(const k of[0,1,2]){const b=new THREE.Mesh(new THREE.SphereGeometry(.0028,8,6),MM(k%2?0xff7a1a:0xe9e2d0));b.position.set(.022+k*.006,.015,-.006+k*.004);g.add(b)}}
  else if(tipo===3)g.add(yate(false));
  else g.add(velero(false));
  return g};
 const fondeo=LT?(D.fondeo||[]).filter((b,i)=>i%2===0):(D.fondeo||[]);
 // tandas por sitio (celdas de 1,5) y por fase: cada malla se mece alrededor de su propio centro
 const TANDAS=new Map(),BOY=[],tinte=new Map(),FON=[];
 for(const[x,z,a,tipo,L,ci,s]of fondeo){const g=barca(tipo,ci);
  if(tipo>=3){const t_=new Map();g.traverse(o=>{if(!o.isMesh)return;if(o.material===CASCO)t_.set(CASCO,HULL[ci%3===0?1:0]);if(o.material===LONA)t_.set(LONA,(tipo===4?FUNDA:TOLDO)[ci%4])});
   const k=L/(tipo===3?.16:.17);g.scale.setScalar(k);aplanaT(g,x,z,a,s,t_,[tipo,ci,L,k,t_])}else aplanaT(g,x,z,a,s,null,[tipo,ci,L,1,null]);
  const bl=L/2+.03;BOY.push([x+Math.cos(a)*bl,z+Math.sin(a)*bl,x+Math.cos(a)*L*.48,z+Math.sin(a)*L*.48,ci])}
 function aplanaT(g,x,z,a,s,t_,info){g.rotation.y=-a;g.position.set(x,0,z);const key=Math.floor(x/1.5)+','+Math.floor(z/1.5)+','+(Math.floor(s*3)%3);if(!TANDAS.has(key))TANDAS.set(key,{p:[],c:[],f:(Math.floor(s*3)%3)*2.1+Math.floor(x/1.5)*.7});const T=TANDAS.get(key),v0=T.p.length/3;aplana(g,T,t_);if(info)FON.push({x,y:z,a:-a,T,v0,v1:T.p.length/3,tipo:info[0],ci:info[1],L:info[2],k:info[3],t_:info[4]})}
 const mB=M(0xffffff,{vertexColors:true,roughness:.5,side:THREE.DoubleSide}),mallas=[];
 for(const T of TANDAS.values()){if(!T.p.length)continue;let cx=0,cz=0;const n=T.p.length/3;for(let i=0;i<T.p.length;i+=3){cx+=T.p[i];cz+=T.p[i+2]}cx/=n;cz/=n;for(let i=0;i<T.p.length;i+=3){T.p[i]-=cx;T.p[i+2]-=cz}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(T.c,3));g.computeVertexNormals();
  const m_=new THREE.Mesh(g,mB);m_.name='barcos_fondeados_baiona';m_.position.set(cx,MAR_Y,cz);m_.castShadow=!LT;m_.receiveShadow=true;m_.userData.fase=T.f;G.add(m_);mallas.push(m_);T.m=m_}
 // boyas de fondeo (naranjas y blancas) con el cabo hasta la proa
 {const NAR=[],BLB=[],CBS=[],lim=q=>{q=q.index?q.toNonIndexed():q;for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal')q.deleteAttribute(k);return q};
  for(const[bx,bz,px,pz,ci]of BOY){const b=lim(new THREE.SphereGeometry(.0042,10,8));b.translate(bx,MAR_Y+.0012,bz);(ci%3?NAR:BLB).push(b);
   const c=BARC.cil([px,MAR_Y+.012,pz],[bx,MAR_Y+.002,bz],.00035,CAB,3);c.updateMatrix();const q=lim(c.geometry);q.applyMatrix4(c.matrix);CBS.push(q)}
  for(const[L_,mat]of[[NAR,M(0xff7a1e,{roughness:.55})],[BLB,M(0xf2efe6,{roughness:.55})],[CBS,CAB]])if(L_.length){const m_=new THREE.Mesh(mergeGeometries(L_),mat);m_.name='boyas_baiona';G.add(m_)}}
 // vaivén suave, cada tanda con su fase
 const tt=performance.now();const meces=()=>{if(!mallas.length||!G.parent)return;const t=(performance.now()-tt)/1000;
  for(const m_ of mallas){const f=m_.userData.fase;m_.position.y=MAR_Y+Math.sin(t*1.25+f)*.0011;m_.rotation.z=Math.sin(t*.85+f)*.0025;m_.rotation.x=Math.sin(t*1.05+f*1.7)*.002}
  requestAnimationFrame(meces)};requestAnimationFrame(meces);
 BBA.fondeo=fondeo.length;BBA.tandas=mallas.length;
 // para coger los fondeados (barcosj.js): cada uno sabe su malla y sus vértices; la boya se quita por sitio
 const TIPOS=['gamela','bote','pla','yate','velero'];
 BBA.fond=FON.filter(f=>f.T.m).map(f=>({x:f.x,y:f.y,a:f.a,L:f.L,B:f.L*(f.tipo===0?.37:f.tipo===1?.37:.34),tipo:TIPOS[f.tipo],m:f.T.m,v0:f.v0,v1:f.v1,
  mk:()=>{const g=barca(f.tipo,f.ci);if(f.t_)g.traverse(o=>{if(!o.isMesh)return;const c=f.t_.get(o.material);if(c!=null){o.material=o.material.clone();o.material.color.setHex(c)}});g.scale.setScalar(f.k);return g}}));
 root.add(G);BBA.G=G;BBA.ms=Math.round(performance.now()-t0)}
// ---------- fin de baionabarcos.js
