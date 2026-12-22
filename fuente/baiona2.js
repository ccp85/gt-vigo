// ---------- Baiona: zonas 3 a 5 (baiona2.js) ----------
// Baiona con detalle, zonas 3, 4 y 5, con Street View, OpenStreetMap y la ortofoto del IGN como referencia (toda la geometría es propia).
// Datos en baiona2_detalle.json (fuente/herramientas/baiona2_hornear.py); las parcelas de las casas van en bouzas.js (baiona_jardin.json).
// · Pasada 1, colores de las fachadas en toda la villa (byn2Color, desde subeMalla): en el Casco Vello, granito a la vista
//   (sillería) en casi la mitad de las casas y el resto encaladas de blanco o crema, alguna ocre; en el frente marítimo
//   (Avenida Elduayen y Joaquín Nogueira) bloques blancos y crema con galerías y bajos de granito; en el resto, chalés y
//   bloques blancos, crema y gris claro con algo de granito; el Parador, todo de granito.
// · Zona 3, Monte Sansón: la Virxe da Rocha (Antonio Palacios, 1910-1930) en la cima, sobre su peñasco de granito: la
//   Virxe coronada con el manto, mirando al mar, con la barca de piedra en la mano derecha; plataforma con baranda de
//   hierro alrededor y escalinata. Se quitan los pinos que le caían encima.
// · Zona 4, Ensanche: el Cruceiro da Santísima Trindade (s. XIV, gótico): plataforma de escalones, cuatro columnas y
//   el tejadillo de piedra con cruz, y dentro el cruceiro.
// · Zona 5, Santa Marta y praia da Ladeira: la capela de Santa Marta en la península (granito, tejado de teja, puerta
//   de madera en arco, espadaña de dos campanas con su cruz, cabecera más baja), el cruceiro delante y el pretil de
//   postes de granito; en las playas (Ladeira, Santa Marta, Ribeira), pasarelas de madera hasta la arena, torres de
//   socorrista con bandera y barrón en la duna.
// · Zona B1, pasada de fachadas una a una (fichas en baiona2_detalle.json, herramientas/baiona_fachadas_hornear.py):
//   en el frente marítimo, bajos comerciales con pilares de granito y galerías blancas de cuarterones en las plantas de
//   arriba (o granito con balcón corrido); en el Casco Vello (Ventura Misa, Laureano Salgado...), granito a hiladas con
//   puertas verdes y de madera, balcones de forja con losa de granito y xeranios, o encalado con recercados de granito.
//   En Monterreal, el Parador (granito dorado, ventanas pequeñas y regulares, almenas en las partes altas) con la misma piel,
//   y por las fotos del Parador: la torre de recepción (almenas en punta, arco de entrada con escalinata, escudo con
//   corona, ventanas de 3x2 y balcón volado redondo), el ala de la galería de columnas toscanas con balaustrada bajo el
//   alero y ventanales de madera abajo, la explanada con balaustrada de bolas, la piscina y la pista de tenis; y las
//   almenas de la muralla de Monterreal rematan en punta.
//   Singulares, cada uno en lugar de su bloque del catastro: el Pazo de Mendoza (granito, puerta en arco, balcón corrido,
//   ventanas verdes, buhardillas y tejado a cuatro aguas), la Casa da Navegación (soportal de arcos, balcones y torre) y
//   la Igrexa e convento da Anunciada (nave de granito con contrafuertes, portada en arco con hornacina, espadaña de dos
//   campanas y el convento detrás).
// · Zona B3, Monte Sansón y carretera de Oia (herramientas/baiona_sanson_hornear.py): la subida a la Virxe da Rocha por el
//   parque Mercedes Ruiz de la Escalera, camino enlosado de granito por donde menos pendiente hay, con pasamanos de madera,
//   bancos, farolas de farol y mesas de merendero junto a la plataforma; en la PO-552 hacia Oia, pretil de granito con
//   albardilla del lado del mar, bionda galvanizada en las curvas que dan al monte y hitos blancos con reflectante.
// · Zona B4, Ensanche, singulares: la capela de Santa Liberata (granito, fachada con pináculos, hornacina y espadaña, atrio
//   con postes y cadenas), el Pavillón Municipal (muros claros, chapa gris, cubierta curva, entrada acristalada) y el CPI
//   de Cova Terreña (alas de dos y tres plantas encaladas con bandas de ventanas de marco azul, porche y pista).
// · Zona B5, Sabarís y el camping: las parcelas de las casas (bouzas.js) llegan ahora de la PO-552 hacia Oia hasta Sabarís
//   y A Ramallosa, y detrás de la duna de la Ladeira está el Camping Praia de Baiona (herramientas/baiona_sabaris_hornear.py):
//   seto alrededor, calles de jabre, tiendas canadienses e iglú de colores, caravanas y autocaravanas con toldo, pinos de
//   copa en parasol, la recepción con su letrero y la barrera de la entrada.
// · Paseo marítimo, porto y Monterreal: los muros del mar (muro_costa) pasan de hormigón gris oscuro a sillería de granito
//   a hiladas, más oscura y con verdín abajo junto al agua (y también los costados de los peiraos y del paseo, que eran la
//   calzada bajando al agua en asfalto casi negro); y dentro de la muralla de Monterreal, césped, prado y el pinar
//   (herramientas/baiona_monterreal_verde.py) en lugar de la explanada beige.
// · Paseo marítimo según las fotos (herramientas/baiona_paseo_hornear.py): barandilla de hierro oscuro con celosía en
//   aspa sobre el muro, farolas de columna oscura con el tubo de luz blanco sobre peana de granito, la fila de mástiles
//   blancos con banderas del Paseo da Ribeira, árboles podados en bola en jardineras y bancos largos de madera.
// · Playas de Monterreal (herramientas/baiona_praias_hornear.py): Ribeira, Barbeira, Os Frades y la Cuncheira, esta de
//   cantos rodados (suelo de guijarro y unos 2.000 cantos de granito, más gruesos arriba); Os Frades cerrada por bolos; y
//   sus accesos desde el paseo de Monte Boi o la calle: escaleiras de granito con pasamanos de acero (rampa en Os Frades),
//   ducha con lavapiés y letrero azul con el nombre de la playa.
// En el GPS, en «📍 Direcciones frecuentes»: la Virxe da Rocha, Santa Marta, el Cruceiro da Trindade y la Ladeira.
// Con ?baiona2=0 no se pone nada (ni los colores); estado en window.__BYN2.
const BYN2={root:null,datos:null,carga:null,off:/[?&]baiona2=0/.test(location.search)||!!window.__BYN2_OFF};window.__BYN2=BYN2;
// ---------- pasada 1: color de cada fachada (lo llama subeMalla con el centro del edificio) ----------
const BYN2_EJE=[[-47.69,173.19],[-47.27,173.59],[-46.83,174.01],[-46.38,174.41],[-45.95,174.83],[-45.48,175.21],[-45.01,175.39],[-44.59,176.03],[-44.07,176.33],[-43.6,176.58],[-42.75,176.97],[-42.45,177.19],[-41.98,177.56],[-41.56,177.98],[-41.13,178.41],[-40.73,178.81],[-40.4,178.98]];
const BYN2_PAL={// [prob. acumulada, r,g,b, tipo] · tipo 2 = enlucido, 3 = granito (sillería)
 casco:[[.30,.81,.78,.72,3],[.44,.72,.70,.66,3],[.74,.95,.94,.90,2],[.86,.95,.90,.78,2],[.93,.93,.82,.6,2],[1.01,.84,.87,.88,2]],
 frente:[[.44,.96,.95,.92,2],[.64,.94,.9,.8,2],[.88,.8,.77,.71,3],[1.01,.87,.87,.85,2]],
 resto:[[.44,.95,.94,.91,2],[.62,.95,.9,.79,2],[.76,.78,.75,.69,3],[.84,.95,.88,.68,2],[.89,.93,.79,.69,2],[1.01,.86,.86,.84,2]],
 parador:[[1.01,.74,.71,.65,3]]};
function byn2DEje(x,z){let m=1e9;for(let i=1;i<BYN2_EJE.length;i++){const[ax,az]=BYN2_EJE[i-1],[bx,bz]=BYN2_EJE[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-ax-t*dx,z-az-t*dz))}return m}
function byn2Color(gx,gz){if(BYN2.off||gx<-62||gx>-24||gz<166||gz>192)return null;BYN2.col=(BYN2.col||0)+1;
 let p;if(gz<171.2&&gx>-52.5&&gx<-43)p=BYN2_PAL.parador;
 else if(byn2DEje(gx,gz)<.3&&gx>-48.6&&gx<-40)p=BYN2_PAL.frente;
 else if(gx>-50.6&&gx<-44.2&&gz>172.4&&gz<178.4)p=BYN2_PAL.casco;else p=BYN2_PAL.resto;
 const h=Math.abs(Math.sin(gx*127.1+gz*311.7)*43758.5453)%1,r=p.find(q=>h<q[0]),v=.97+.06*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
// ---------- zonas 3 a 5: monumentos y playas ----------
function byn2Chk(){if(BYN2.off||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(!z||BYN2.root===z.root)return;
 const r=z.root;BYN2.root=r;
 (BYN2.carga||(BYN2.carga=fetch('baiona2_detalle.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{BYN2.datos=d;if(BYN2.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{byn2Crea(r,d)}catch(e){console.warn('baiona2',e);BYN2.err=String(e)+' '+String(e.stack).slice(0,600)}},2600)}).catch(e=>{BYN2.carga=null;BYN2.root=null;console.warn('baiona2 json',e)})}
function byn2Crea(root,D){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='baiona2_detalle';
 let rs=29;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const sillar=mat=>{mat.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vWs;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWs=(modelMatrix*vec4(transformed,1.)).xyz;');
   sh.fragmentShader='varying vec3 vWs;\nfloat hS(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {float ry=vWs.y*115.;float row=floor(ry);float u=(vWs.x+vWs.z)*58.+fract(row*.5)*2.;float jh=smoothstep(.0,.07,fract(ry))*smoothstep(1.,.93,fract(ry)),jv=smoothstep(.0,.05,fract(u))*smoothstep(1.,.95,fract(u));
     float bl=hS(vec3(floor(u),row,7.));diffuseColor.rgb*=(.88+.16*bl)*mix(.76,1.,jh*jv);}`)};mat.customProgramCacheKey=()=>'sillarB2';return mat};
 const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const pon=(g,mat,x,y,z,ang=0,solido=false)=>{g=prep(g);if(ang)g.rotateY(-ang);g.translate(x,y,z);const P_=solido?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const caja=(w,h,l,mat,x,y,z,ang=0,solido=false)=>pon(new THREE.BoxGeometry(w,h,l),mat,x,y+h/2,z,ang,solido);
 // L(u,v): u hacia delante (dirección a), v a la derecha
 const LOC=(x0,z0,a)=>{const ca=Math.cos(a),sa=Math.sin(a);return(u,v)=>[x0+u*ca-v*sa,z0+u*sa+v*ca]};
 const tejado=(w,l,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);g.rotateY(Math.PI/2);return g};
 const GRA=M(0xb3ada1,{roughness:.95}),GRA2=M(0x9a948a,{roughness:.95}),GRAV=M(0xc2bdb2,{roughness:.92}),GRAO=M(0x2c2a27,{roughness:1}),TEJ=M(0xa9512f,{roughness:.85}),
  NEG=M(0x24272b,{roughness:.5,metalness:.55}),MAD=M(0x8a6a48,{roughness:.9}),MADP=M(0xa88a62,{roughness:.95}),MADO=M(0x5a3a22,{roughness:.8}),BLA=M(0xf1efe8,{roughness:.7}),
  ROJ=M(0xc8322c,{roughness:.6}),TEJ2=M(0x934528,{roughness:.85}),AMA=M(0xf2c230,{roughness:.6}),BRO=M(0x6d5a2c,{roughness:.45,metalness:.6});
 // granito con liquen: bolos deformados
 const bolo=(x,y,z,r,s,mat=GRA2,sol=true)=>{const g=new THREE.IcosahedronGeometry(1,LT?0:1),p=g.attributes.position,a_=s*12.3;
  for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),k=1+.2*Math.sin(px*3.1+a_)*Math.cos(pz*2.7-a_)+.1*Math.sin(py*5+a_*2);p.setXYZ(i,px*k,py*k,pz*k)}
  g.scale(r*(1.1+s*.4),r*(.6+s*.3),r*(1.15-s*.3));g.rotateY(s*6.28);pon(g,mat,x,y,z,0,sol)};
 const quitarArboles=[];
 // ================= zona 3: Virxe da Rocha en lo alto del Monte Sansón (según las fotos) =================
 // Estatua de granito muy esbelta (Antonio Palacios) sobre un gran peñasco: el manto se abre abajo en pliegues que bajan
 // por la roca como raíces; cara y manos de mármol blanco; corona de hojas y, detrás de la cabeza, el arco de piedra con el
 // aro oscuro y la cruz roja; en la mano derecha la barca de piedra clara con barandilla (un mirador donde se sube);
 // la izquierda en alto con la palma abierta; dos medallones con cruz en el manto y ventanucos de la escalera de dentro.
 // Alrededor: el peñasco de bolos, la terraza con muro de mampostería, las escaleiras de granito con barandilla y la
 // explanada de tierra con un cruceiro pequeño.
 if(D.virxe){const[x,z,y,a]=D.virxe,ca=Math.cos(a),sa=Math.sin(a),L=(u,v)=>[x+u*ca-v*sa,z+u*sa+v*ca];
  quitarArboles.push([x,z,.32]);
  const ACEm=M(0x8f969b,{roughness:.4,metalness:.5}),ACEv=()=>ACEm,VG=M(0xb6b1a6,{roughness:.95}),VG2=M(0x9e998e,{roughness:.95}),MARM=M(0xf1efe9,{roughness:.45}),RUBI=M(0xb3332b,{roughness:.5,emissive:0x2a0605,emissiveIntensity:.3}),
   ARO=M(0x3a2c28,{roughness:.6}),TIER=M(0xb8a587,{roughness:1}),MAMP=sillar(M(0x9a958c,{roughness:1})),HIER=NEG.clone();HIER.wireframe=true;
  const Bx=(du,h,dv,mat,u,v,yy,sol=false)=>{const[px,pz]=L(u,v);caja(du,h,dv,mat,px,yy,pz,a,sol)};
  // explanada de tierra alrededor y terraza con muro de mampostería por detrás (donde llegan las escaleiras)
  {const g=new THREE.CylinderGeometry(.24,.26,.01,28);pon(g,TIER,x,y-.007,z,0,true)}
  {const R=.15,n=16;for(let i=0;i<n;i++){const t0=Math.PI*.55+i/n*Math.PI*.9,t1=Math.PI*.55+(i+1)/n*Math.PI*.9,[ax,az]=L(Math.cos(t0)*R,Math.sin(t0)*R),[bx,bz]=L(Math.cos(t1)*R,Math.sin(t1)*R);
    caja(Math.hypot(bx-ax,bz-az)+.001,.028,.01,MAMP,(ax+bx)/2,y-.004,(az+bz)/2,Math.atan2(bz-az,bx-ax),true)}}
  // el peñasco: bolos grandes amontonados que suben hasta la base de la Virxe
  const RK=[[0,0,.07,.085],[.04,.045,.045,.06],[-.045,.04,.045,.06],[.035,-.05,.045,.06],[-.04,-.045,.04,.062],[.08,0,.02,.05],[-.085,.01,.02,.055],[0,.085,.018,.05],[0,-.085,.018,.052],[.06,.08,.004,.04],[-.07,-.075,.004,.04],[.075,-.07,.004,.042],[-.07,.08,.004,.04],[.1,.05,0,.03],[-.1,-.04,0,.03]];
  RK.forEach(([u,v,hh,r],i)=>{const[px,pz]=L(u,v);bolo(px,y+hh,pz,r,((i*.37)%1),i%2?VG2:VG,true)});
  const yb=y+.11;                                                 // donde arranca la estatua
  // escaleiras de granito con barandilla: de la explanada (por detrás) a la base, entre los bolos
  {const n=13;for(let k=0;k<n;k++){const u=-.22+k*.013,hh=(yb-.01-y)*(k+1)/n;Bx(.013,Math.max(.004,hh),.03,k%2?VG:VG2,u,-.03,y-.004,true)}
   for(const sv of[-1,1]){const[ax,az]=L(-.22,-.03+sv*.016),[bx,bz]=L(-.064,-.03+sv*.016);const l=Math.hypot(bx-ax,bz-az),dy=yb-.01-y,g=new THREE.CylinderGeometry(.0007,.0007,Math.hypot(l,dy),4);g.rotateZ(Math.PI/2);g.rotateZ(Math.atan2(dy,l));pon(g,ACEv(),(ax+bx)/2,y+dy/2+.014,(az+bz)/2,a);
    for(let k=0;k<=4;k++){const f=k/4;pon(new THREE.CylinderGeometry(.0006,.0006,.014,4),ACEv(),ax+(bx-ax)*f,y+dy*f+.007,az+(bz-az)*f)}}}
  // ---------- la Virxe ----------
  const HS=.38,R0=.078;
  // manto: perfil de campana que se abre abajo, cintura alta y hombros; pliegues hondos que abajo bajan como raíces
  {const pr=[[0,1.0],[.05,.8],[.12,.65],[.22,.56],[.35,.5],[.5,.46],[.62,.45],[.7,.46],[.74,.44],[.78,.28],[.8,.0]],P=pr.map(([h,r])=>new THREE.Vector2(r*R0,h*HS));
   const g=new THREE.LatheGeometry(P,LT?18:40),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),an=Math.atan2(pz,px),hn=py/HS,fold=Math.pow(Math.abs(Math.sin(an*7+hn*1.5)),.6),
     raiz=hn<.2?(1+.28*Math.max(0,Math.sin(an*5+1.3))*(1-hn/.2)):1,k=(1+.1*fold*Math.min(1,(.72-hn)/.3))*raiz;p.setX(i,px*k);p.setZ(i,pz*k*.8)}
   g.computeVertexNormals();pon(g,VG,x,yb,z,a,true)}
  // ventanucos de la escalera de dentro y los dos medallones con cruz
  for(const[hn,vv]of[[.3,.0],[.44,-.01],[.55,.008],[.2,.02]]){const r=R0*(hn<.4?.5:.42);Bx(.003,.006,.005,GRAO,r*.8,vv,yb+hn*HS)}
  for(const sv of[-1,1]){const[px,pz]=L(R0*.44,sv*R0*.36);const g=new THREE.CylinderGeometry(.008,.008,.003,16);g.rotateZ(Math.PI/2);pon(g,VG2,px,yb+.42*HS,pz,a);Bx(.004,.012,.003,VG,R0*.46,sv*R0*.36,yb+.42*HS-.006);Bx(.004,.003,.012,VG,R0*.46,sv*R0*.36,yb+.42*HS-.0015)}
  // cabeza: cara de mármol, melena y velo de granito, corona de hojas
  const hy=yb+.84*HS;{const g=new THREE.SphereGeometry(.011,14,12);g.scale(.85,1.15,.8);const[px,pz]=L(.006,0);pon(g,MARM,px,hy,pz,a)}
  {const g=new THREE.SphereGeometry(.015,12,10,0,Math.PI*2,0,Math.PI*.7);g.scale(1,1.2,1.05);const[px,pz]=L(-.004,0);pon(g,VG,px,hy+.002,pz,a)}
  pon(new THREE.CylinderGeometry(.013,.011,.008,12),VG2,...(()=>{const[px,pz]=L(0,0);return[px,hy+.017,pz]})());
  for(let k=0;k<8;k++){const t=k/8*Math.PI*2,[px,pz]=L(Math.cos(t)*.012,Math.sin(t)*.012);pon(new THREE.ConeGeometry(.004,.012,4),VG,px,hy+.026,pz)}
  // el arco de piedra detrás de la cabeza, con el aro oscuro y la cruz roja dentro
  const ua=-.014,ay0=yb+.7*HS,ay1=yb+1.08*HS,aw=.034;
  for(const sv of[-1,1])Bx(.012,ay1-ay0,.009,VG,ua,sv*aw,ay0,true);
  {const g=new THREE.TorusGeometry(aw,.006,8,20,Math.PI);g.scale(1,1,1.4);g.rotateY(Math.PI/2);const[px,pz]=L(ua,0);pon(g,VG,px,ay1,pz,a)}
  const cy=yb+1.02*HS;{const g=new THREE.TorusGeometry(.022,.0035,8,24);g.rotateY(Math.PI/2);const[px,pz]=L(ua+.004,0);pon(g,ARO,px,cy,pz,a);
   for(let k=0;k<8;k++){const t=k/8*Math.PI*2,[qx,qz]=L(ua+.007,Math.cos(t)*.022);pon(new THREE.SphereGeometry(.0028,6,5),ARO,qx,cy+Math.sin(t)*.022,qz)}
   Bx(.004,.04,.009,RUBI,ua+.004,0,cy-.02);Bx(.004,.009,.04,RUBI,ua+.004,0,cy-.0045);for(const[dv,dh]of[[0,.02],[0,-.02],[.02,0],[-.02,0]])Bx(.0045,.009+(dh?0:.004),.009+(dv?0:.004),RUBI,ua+.004,dv,cy+dh-.0045)
   {const[qx,qz]=L(ua+.008,0);pon(new THREE.SphereGeometry(.004,8,6),ARO,qx,cy,qz)}}
  // mangas anchas; la mano izquierda (de ella) en alto con la palma abierta, de mármol
  {const[px,pz]=L(.012,-R0*.5);const g=new THREE.CylinderGeometry(.008,.014,.05,10);g.rotateX(.5);pon(g,VG,px,yb+.64*HS,pz,a);
   const[hx,hz]=L(.03,-R0*.58);const hg=new THREE.BoxGeometry(.004,.016,.011);pon(hg,MARM,hx,yb+.72*HS,hz,a);for(let k=0;k<4;k++){const[fx,fz]=L(.03,-R0*.58-.004+k*.0027);pon(new THREE.BoxGeometry(.003,.007,.0018),MARM,fx,yb+.72*HS+.011,fz,a)}}
  // la barca: casco de piedra clara en la mano derecha, a la altura del hombro, con su barandilla (un mirador)
  {const[px,pz]=L(.01,R0*.62),by=yb+.66*HS;const g=new THREE.CylinderGeometry(.008,.014,.05,10);g.rotateX(-.4);pon(g,VG,px,yb+.6*HS,pz,a);
   {const[hx,hz]=L(.02,R0*.62);pon(new THREE.SphereGeometry(.007,8,6),MARM,hx,by-.008,hz)}
   const BC=M(0xd9d0bd,{roughness:.8}),s=new THREE.Shape();s.moveTo(-.034,.014);s.quadraticCurveTo(-.03,-.012,0,-.014);s.quadraticCurveTo(.03,-.012,.04,.02);s.lineTo(.034,.014);s.lineTo(-.034,.014);
   const bg=new THREE.ExtrudeGeometry(s,{depth:.028,bevelEnabled:false});bg.translate(0,0,-.014);const[bx,bz]=L(.012,R0*.75);pon(bg,BC,bx,by,bz,a);
   const rg=new THREE.CylinderGeometry(.03,.03,.012,18,1,true);rg.scale(1.15,1,.48);pon(rg,HIER,bx,by+.02,bz,a)}
  BYN2.virxe=[x,z,yb]}
 // ================= zona 4: Cruceiro da Santísima Trindade =================
 if(D.trindade){const[x,z,y,a]=D.trindade;quitarArboles.push([x,z,.06]);const L=LOC(x,z,a);
  caja(.06,.006,.06,GRA2,x,y-.003,z,a,true);caja(.05,.006,.05,GRA,x,y+.003,z,a,true);
  const yc=y+.009,hc=.075;
  for(const su of[-1,1])for(const sv of[-1,1]){const[px,pz]=L(su*.019,sv*.019);pon(new THREE.CylinderGeometry(.0025,.003,hc,8),GRAV,px,yc+hc/2,pz,0,true);caja(.008,.004,.008,GRA,px,yc+hc,pz,a)}
  caja(.05,.008,.05,GRA,x,yc+hc+.004,z,a,true);            // cornisa
  {const g=new THREE.ConeGeometry(.035,.035,4,1);g.rotateY(Math.PI/4);pon(g,GRA2,x,yc+hc+.012+.0175,z,a)}   // tejadillo de piedra
  caja(.003,.016,.003,GRAV,x,yc+hc+.03,z,a);caja(.01,.003,.003,GRAV,x,yc+hc+.04,z,a);
  // dentro: el cruceiro (varal y cruz)
  pon(new THREE.CylinderGeometry(.0022,.0028,.05,8),GRAV,x,yc+.025,z);caja(.003,.012,.003,GRAV,x,yc+.05,z,a);caja(.011,.003,.003,GRAV,x,yc+.057,z,a);
  BYN2.trindade=1}
 // ================= zona 5: capela de Santa Marta con su cruceiro =================
 if(D.marta){const[x,z,y,a,lm]=D.marta;quitarArboles.push([x,z,.2]);const L=LOC(x,z,a);
  const LL=Math.max(.09,Math.min(.13,lm)),WW=LL*.52,HN=.06;               // nave: u hacia la puerta (+u)
  const B=(w,h,l,mat,u,v,yy,sol=true)=>{const[px,pz]=L(u,v);caja(l,h,w,mat,px,y+yy,pz,a,sol)};
  B(WW+.012,.008,LL+.02,GRA2,0,0,-.006);                                  // zócalo
  B(WW,HN,LL*.72,GRA,LL*.1,0,0);                                          // nave
  B(WW*.78,HN*.8,LL*.3,GRA,-LL*.4,0,0);                                   // capilla mayor, más baja
  {const[px,pz]=L(LL*.1,0);pon(tejado(WW+.008,LL*.72+.006,.022),TEJ,px,y+HN,pz,a,true)}
  {const[px,pz]=L(-LL*.4,0);pon(tejado(WW*.78+.006,LL*.3,.018),TEJ,px,y+HN*.8,pz,a,true)}
  // fachada: piñón de piedra, puerta de madera con arco y espadaña de dos campanas con su cruz
  const uf=LL*.46+.0015;
  {const s=new THREE.Shape();s.moveTo(-WW/2,0);s.lineTo(WW/2,0);s.lineTo(0,.024);s.lineTo(-WW/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false});g.rotateY(Math.PI/2);const[px,pz]=L(uf-.002,0);pon(g,GRA,px,y+HN,pz,a,true)}
  B(.022,.032,.003,MADO,uf,0,0,false);{const g=new THREE.CylinderGeometry(.011,.011,.003,12,1,false,0,Math.PI);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);const[px,pz]=L(uf,0);pon(g,MADO,px,y+.032,pz,a)}
  B(.028,.003,.004,GRAV,uf+.001,0,.046,false);                            // cornisa sobre la puerta
  const ye=y+HN+.02;B(.032,.03,.008,GRA,uf-.002,0,HN+.016);                // espadaña
  for(const s of[-1,1]){B(.008,.013,.01,GRAO,uf-.002,s*.0075,HN+.024,false);const[bx,bz]=L(uf-.002,s*.0075);pon(new THREE.CylinderGeometry(.002,.0035,.006,8),BRO,bx,ye+.012,bz)}
  {const s=new THREE.Shape();s.moveTo(-.017,0);s.lineTo(.017,0);s.lineTo(0,.009);s.lineTo(-.017,0);const g=new THREE.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false});g.translate(0,0,-.004);g.rotateY(Math.PI/2);const[px,pz]=L(uf-.002,0);pon(g,GRA,px,y+HN+.046,pz,a)}
  {const[px,pz]=L(uf-.002,0);caja(.0025,.014,.0025,GRAV,px,y+HN+.054,pz,a);caja(.0025,.0025,.009,GRAV,px,y+HN+.062,pz,a)}
  // cruceiro delante de la puerta
  {const[cx,cz]=L(uf+.05,.02);caja(.018,.004,.018,GRA2,cx,y-.002,cz,a,true);caja(.012,.004,.012,GRA,cx,y+.002,cz,a,true);pon(new THREE.CylinderGeometry(.0018,.0024,.05,8),GRAV,cx,y+.031,cz,0,true);
   caja(.0032,.012,.0032,GRAV,cx,y+.056,cz,a);caja(.0032,.0032,.011,GRAV,cx,y+.062,cz,a)}
  // pretil de postes de granito con dos barras, en el lado de la puerta
  for(let k=-6;k<=6;k++){const[px,pz]=L(uf+.09,k*.017);caja(.004,.02,.004,GRAV,px,y-.004,pz,a,true)}
  for(const hy of[.006,.013]){const[px,pz]=L(uf+.09,0);caja(.0025,.0025,.205,GRA,px,y+hy,pz,a)}
  BYN2.marta=1}
 // ================= playas: pasarelas, torres de socorrista y barrón =================
 const bar=[];
 for(const P of D.praias||[]){
  for(const[x1,z1,y1,x0,z0,y0]of P.pasarelas){const dx=x0-x1,dz=z0-z1,l=Math.hypot(dx,dz),a=Math.atan2(dz,dx),n=Math.max(2,Math.round(l/.012));
   for(let k=0;k<n;k++){const f=(k+.5)/n,px=x1+dx*f,pz=z1+dz*f,py=Math.max(y1+(y0-y1)*f,y0)+.002;caja(l/n*.86,.0016,.02,k%3?MADP:MAD,px,py,pz,a)}
   // tablones apoyados en durmientes cada pocos tramos
   for(let k=0;k<=n;k+=4){const f=k/n,px=x1+dx*f,pz=z1+dz*f,py=Math.max(y1+(y0-y1)*f,y0);caja(.002,.002,.024,MADO,px,py,pz,a)}}
  for(const[x,z,y,a]of P.torres){const L=LOC(x,z,a),h=.05;
   for(const su of[-1,1])for(const sv of[-1,1]){const[px,pz]=L(su*.006,sv*.006);pon(new THREE.CylinderGeometry(.0008,.0011,h,5),BLA,px,y+h/2,pz,0,true)}
   for(const yy of[.014,.03]){const[px,pz]=L(0,0);caja(.014,.0012,.014,ROJ,px,y+yy,pz,a)}
   caja(.018,.002,.018,BLA,x,y+h,z,a,true);{const[px,pz]=L(-.004,0);caja(.006,.012,.012,ROJ,px,y+h+.002,pz,a);caja(.01,.0012,.016,BLA,px,y+h+.014,pz,a)}
   // escalerilla y la bandera
   {const[px,pz]=L(.012,0);for(let k=0;k<6;k++)caja(.0012,.0012,.008,BLA,px,y+k*.0085+.004,pz,a);}
   {const[px,pz]=L(-.008,.008);pon(new THREE.CylinderGeometry(.0005,.0005,.04,4),NEG,px,y+h+.02,pz);caja(.0006,.008,.012,(Math.abs(x*7.3)%1)<.7?ROJ.clone():AMA,px,y+h+.033,pz+.006,a)}}
  for(const b of P.barron)bar.push(b)}
 // barrón: matas de hojas finas y largas, de verde amarillento a pajizo (instanciadas)
 if(bar.length){const g0=new THREE.BufferGeometry(),pp=[];for(let k=0;k<(LT?3:6);k++){const t=k/(LT?3:6)*Math.PI,ca=Math.cos(t),sa=Math.sin(t),w=.0035,h=.012,inc=.004;
   pp.push(-ca*w,0,-sa*w, ca*w,0,sa*w, ca*inc*.3,h,sa*inc*.3, -ca*w,0,-sa*w, ca*inc*.3,h,sa*inc*.3, -ca*inc,h*.85,-sa*inc)}
  g0.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g0.computeVertexNormals();
  const mb=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});const im=new THREE.InstancedMesh(g0,mb,bar.length);im.name='barron_baiona';
  const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),cc=new THREE.Color();
  bar.forEach(([x,z,y,s],i)=>{e.set(0,s*6.28,0);q.setFromEuler(e);const k=.7+s*.8;sc.set(k,k*(.8+s*.5),k);ps.set(x,y-.001,z);mt.compose(ps,q,sc);im.setMatrixAt(i,mt);
   cc.setRGB(.55+.25*s,.6+.15*s,.3+.08*s);im.setColorAt(i,cc)});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=false;im.receiveShadow=true;G.add(im);BYN2.barron=bar.length}
 // ================= paseo y porto: los muros del mar pasan de hormigón gris oscuro a sillería de granito =================
 // (muro_costa de toda la zona: los peiraos, el paseo de la Ribeira, Monterreal y la costa de Nigrán; en Baiona son de granito a hiladas)
 {const hechos=new Set();root.traverse(o=>{if(!o.isMesh||!/^muro_costa/.test(o.name))return;const real=o.userData&&o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;
   for(const m of[].concat(real)){if(!m||hechos.has(m)||m.userData.byn2Sillar)continue;hechos.add(m);m.userData.byn2Sillar=1;if(m.color)m.color.set(0xb2ab9e);
    const prev=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;
    m.onBeforeCompile=(sh,r)=>{if(prev)prev(sh,r);sh.vertexShader='varying vec3 vWm2;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWm2=(modelMatrix*vec4(transformed,1.)).xyz;');
     const anc=['#include <lights_physical_fragment>','#include <roughnessmap_fragment>','#include <emissivemap_fragment>','#include <color_fragment>'].find(k=>sh.fragmentShader.includes(k));if(!anc)return;
     sh.fragmentShader='varying vec3 vWm2;\nfloat hM2(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+sh.fragmentShader.replace(anc,`
      {float ry=vWm2.y*95.;float row=floor(ry);float u=(vWm2.x+vWm2.z)*48.+fract(row*.5)*2.;float jh=smoothstep(.0,.08,fract(ry))*smoothstep(1.,.92,fract(ry)),jv=smoothstep(.0,.05,fract(u))*smoothstep(1.,.95,fract(u));
       float bl=hM2(vec3(floor(u),row,3.));vec3 g=vec3(.70,.67,.61)*(.84+.22*bl)*mix(.72,1.,jh*jv);
       float hum=1.-smoothstep(.0,.06,vWm2.y+.01);g=mix(g,g*vec3(.55,.6,.5),hum*.8);                    // abajo, mojado y con verdín
       diffuseColor.rgb=g;}
      `+anc).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));   // normales de cara a la cámara (las del muro venían al revés y salía casi negro)')};
    m.customProgramCacheKey=()=>(pk?pk():'')+'byn2sillar';m.needsUpdate=true}});BYN2.muros=hechos.size}
 // los costados de los peiraos y del paseo (los «faldones» que bajan al mar, la calzada y muro_costa) salían casi negros:
 // una piel de sillería encima, con los mismos triángulos verticales, en el porto y la Ribeira
 {const ARENA=D.arena||[];const pos=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3(),n=new THREE.Vector3();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(calzada|aceras|muelles|muro_costa|faldon)/.test(o.name))return;const mc=/^(muro_costa|faldon)/.test(o.name),g=o.geometry,p=g.attributes.position;if(!p)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<-52.5||bb.min.x>-37.5||bb.max.z<165||bb.min.z>181)return;const ix=g.index,cnt=ix?ix.count:p.count,mw=o.matrixWorld;
   for(let t=0;t+2<cnt;t+=3){a.fromBufferAttribute(p,ix?ix.getX(t):t).applyMatrix4(mw);if(a.x<-52.5||a.x>-37.5||a.z<165||a.z>181)continue;b.fromBufferAttribute(p,ix?ix.getX(t+1):t+1).applyMatrix4(mw);c.fromBufferAttribute(p,ix?ix.getX(t+2):t+2).applyMatrix4(mw);
    n.crossVectors(e1.subVectors(b,a),e2.subVectors(c,a));const l=n.length();if(l<1e-9)continue;const ny=Math.abs(n.y/l),y0_=Math.min(a.y,b.y,c.y);if(/^(faldon|muro_costa)/.test(o.name)&&ARENA.length){let cer=false;for(const v of[a,b,c]){for(const q of ARENA)if(Math.abs(q[0]-v.x)<.09&&Math.abs(q[1]-v.z)<.09){cer=true;break}if(cer)break}if(cer)continue}   // el faldón de la arena sigue siendo arena
    if(!((mc&&ny<.7)||(ny<.9&&y0_<.02&&Math.max(a.y,b.y,c.y)<.09)))continue;   // taludes y muros que bajan al agua y los costados de los peiraos
    pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    // y fuera el original (se queda en un punto), que tapaba la piel
    if(ix){const i0=ix.getX(t);ix.setX(t+1,i0);ix.setX(t+2,i0);ix.needsUpdate=true}else{for(const j of[t+1,t+2])p.setXYZ(j,p.getX(t),p.getY(t),p.getZ(t));p.needsUpdate=true}}});
  if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
   const mt=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
   mt.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vWm3;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWm3=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vWm3;\nfloat hM3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     {float ry=vWm3.y*95.;float row=floor(ry);float u=(vWm3.x+vWm3.z)*48.+fract(row*.5)*2.;float jh=smoothstep(.0,.08,fract(ry))*smoothstep(1.,.92,fract(ry)),jv=smoothstep(.0,.05,fract(u))*smoothstep(1.,.95,fract(u));
      float bl=hM3(vec3(floor(u),row,3.));vec3 g=vec3(.70,.67,.61)*(.84+.22*bl)*mix(.72,1.,jh*jv);float hum=1.-smoothstep(-.02,.04,vWm3.y);g=mix(g,g*vec3(.55,.6,.5),hum*.8);diffuseColor.rgb=g;}`)
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));')};
   mt.customProgramCacheKey=()=>'byn2peirao';const mm=new THREE.Mesh(g,mt);mm.name='sillar_peiraos_baiona';mm.receiveShadow=true;G.add(mm);BYN2.peiraos=pos.length/9}}
 // ================= fuera los árboles que caían encima de la Virxe, la capela y el cruceiro =================
 {let k=0;const mt=new THREE.Matrix4(),p=new THREE.Vector3(),Z0=new THREE.Matrix4().makeScale(0,0,0);
  root.traverse(o=>{if(!o.isInstancedMesh||o.parent===G)return;o.updateMatrixWorld(true);const mw=o.matrixWorld;let ch=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,mt);p.setFromMatrixPosition(mt).applyMatrix4(mw);for(const[x,z,r]of quitarArboles)if(Math.hypot(p.x-x,p.z-z)<r){o.setMatrixAt(i,Z0);ch++;break}}
   if(ch){o.instanceMatrix.needsUpdate=true;k+=ch;if(o.boundingSphere)o.computeBoundingSphere()}});BYN2.arbolesQuitados=k}
 // ================= zona B1, pasada de fachadas una a una: frente marítimo (galerías blancas) y Casco Vello =================
 // Una «piel» propia delante de cada fachada del catastro que da a la calle (ficha en baiona2_detalle.json: tramo, plantas,
 // tipo), con un atlas dibujado en canvas: granito a hiladas con ventanas de recercado, puertas verdes y de madera,
 // encalado con recercados de granito, galerías blancas de cuarterones y bajos comerciales con pilares de granito.
 // Delante, balcones de forja con losa de granito, macetas con xeranios, el balcón corrido y las cornisas.

 const GRS=sillar(M(0xb0aa9e,{roughness:.95})),GRS2=sillar(M(0x9d978b,{roughness:.95}));
 const TS=LT?128:256,atl=document.createElement('canvas');atl.width=TS*4;atl.height=TS*2;const cx=atl.getContext('2d');
 {let s_=5;const r_=()=>(s_=(s_*16807)%2147483647)/2147483647;const k=TS/256;
  const granito=(x0,y0,w,h)=>{cx.fillStyle='#a9a397';cx.fillRect(x0,y0,w,h);const rh=32*k;for(let y=y0;y<y0+h;y+=rh){let x=x0-r_()*60*k;while(x<x0+w){const bw=(48+r_()*44)*k,t=150+r_()*28|0;cx.fillStyle=`rgb(${t+6},${t+2},${t-8})`;cx.fillRect(x+1.5*k,y+1.5*k,bw-3*k,rh-3*k);
     for(let q=0;q<6;q++){cx.fillStyle=`rgba(${r_()<.5?'60,58,50':'225,220,205'},.12)`;cx.fillRect(x+r_()*bw,y+r_()*rh,2*k,2*k)}x+=bw}}
   cx.fillStyle='rgba(60,70,40,.10)';cx.fillRect(x0,y0+h*.8,w,h*.2)};
  const enlucido=(x0,y0,w,h)=>{cx.fillStyle='#efebe2';cx.fillRect(x0,y0,w,h);for(let q=0;q<200*k;q++){cx.fillStyle=`rgba(${r_()<.5?'120,115,100':'255,255,250'},.06)`;cx.fillRect(x0+r_()*w,y0+r_()*h,3*k,3*k)}};
  const vidrio=(x,y,w,h)=>{const g=cx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#3d4b58');g.addColorStop(.5,'#6f8496');g.addColorStop(1,'#2c3742');cx.fillStyle=g;cx.fillRect(x,y,w,h)};
  const ventana=(x0,y0,w,h,rec,marco,alta)=>{const cxw=x0+w/2,vw=w*.4,vh=alta?h*.8:h*.55,vy=alta?y0+h-vh:y0+h*.2;cx.fillStyle=rec;cx.fillRect(cxw-vw/2-9*k,vy-9*k,vw+18*k,vh+(alta?9:20)*k);
   vidrio(cxw-vw/2,vy,vw,vh);cx.fillStyle=marco;cx.fillRect(cxw-vw/2,vy,vw,4*k);cx.fillRect(cxw-vw/2,vy+vh-4*k,vw,4*k);cx.fillRect(cxw-vw/2,vy,4*k,vh);cx.fillRect(cxw+vw/2-4*k,vy,4*k,vh);cx.fillRect(cxw-2*k,vy,4*k,vh);
   for(let q=1;q<3;q++)cx.fillRect(cxw-vw/2,vy+vh*q/3,vw,3*k)};
  const puerta=(x0,y0,w,h,col)=>{const pw=w*.42,ph=h*.74,px=x0+(w-pw)/2,py=y0+h-ph;cx.fillStyle='#c6c0b3';cx.fillRect(px-9*k,py-9*k,pw+18*k,ph+9*k);cx.fillStyle=col;cx.fillRect(px,py,pw,ph);
   cx.fillStyle='rgba(0,0,0,.25)';for(const[a,b]of[[.12,.1],[.56,.1],[.12,.55],[.56,.55]])cx.fillRect(px+pw*a,py+ph*b,pw*.32,ph*.36);cx.fillStyle='#d8c27a';cx.fillRect(px+pw*.8,py+ph*.5,4*k,4*k)};
  // 0: granito con ventana · 1: granito, bajo con puerta verde · 2: encalado con recercado · 3: encalado, bajo con zócalo y puerta de madera
  granito(0,0,TS,TS);ventana(0,0,TS,TS,'#c4beb1','#f1eee6');
  granito(TS,0,TS,TS);puerta(TS,0,TS,TS,'#2f5a3c');
  enlucido(2*TS,0,TS,TS);ventana(2*TS,0,TS,TS,'#b9b3a6','#f4f2ec');
  enlucido(3*TS,0,TS,TS);granito(3*TS,TS*.78,TS,TS*.22);puerta(3*TS,0,TS,TS,'#6b4428');
  // 4: galería blanca de cuarterones · 5: bajo comercial con pilares de granito y escaparate
  {const x0=0,y0=TS;cx.fillStyle='#f6f5f0';cx.fillRect(x0,y0,TS,TS);for(let c=0;c<3;c++){const cw=TS/3;vidrio(x0+c*cw+8*k,y0+10*k,cw-16*k,TS*.2);vidrio(x0+c*cw+8*k,y0+TS*.2+22*k,cw-16*k,TS*.46);
    cx.fillStyle='#f6f5f0';cx.fillRect(x0+c*cw+cw/2-2*k,y0+TS*.2+22*k,4*k,TS*.46);cx.fillStyle='#e4e2da';cx.fillRect(x0+c*cw+12*k,y0+TS*.74,cw-24*k,TS*.2)}
   cx.fillStyle='rgba(0,0,0,.18)';cx.fillRect(x0,y0+TS*.71,TS,3*k)}
  {const x0=TS,y0=TS;granito(x0,y0,TS,TS);vidrio(x0+TS*.16,y0+TS*.2,TS*.68,TS*.8);cx.fillStyle='rgba(20,18,15,.55)';cx.fillRect(x0+TS*.2,y0+TS*.45,TS*.6,TS*.55);
   cx.fillStyle='#2a2d30';cx.fillRect(x0+TS*.16,y0+TS*.2,TS*.68,5*k);cx.fillRect(x0+TS*.5-2*k,y0+TS*.2,4*k,TS*.8);cx.fillStyle='#c9c3b6';cx.fillRect(x0,y0+TS*.06,TS,TS*.12)}
  // 6: granito con puerta de balcón · 7: encalado con puerta de balcón
  granito(2*TS,TS,TS,TS);ventana(2*TS,TS,TS,TS,'#c4beb1','#e9e6dd',true);
  enlucido(3*TS,TS,TS,TS);ventana(3*TS,TS,TS,TS,'#b9b3a6','#f4f2ec',true)}
 const tAtl=new THREE.CanvasTexture(atl);tAtl.colorSpace=THREE.SRGBColorSpace;tAtl.anisotropy=4;
 const mAtl=new THREE.MeshStandardMaterial({map:tAtl,vertexColors:true,roughness:.85});
 // barandilla de forja (con transparencia)
 const fv=document.createElement('canvas');fv.width=256;fv.height=64;{const g=fv.getContext('2d');g.strokeStyle='#1d1f22';g.lineWidth=4;g.strokeRect(2,3,252,58);g.lineWidth=3;
  for(let x=10;x<250;x+=12){g.beginPath();g.moveTo(x,4);g.lineTo(x,60);g.stroke()}g.lineWidth=2;for(let x=16;x<250;x+=24){g.beginPath();g.arc(x,32,7,0,6.3);g.stroke()}}
 const tFv=new THREE.CanvasTexture(fv);tFv.colorSpace=THREE.SRGBColorSpace;tFv.wrapS=THREE.RepeatWrapping;
 const mFv=new THREE.MeshStandardMaterial({map:tFv,alphaTest:.5,transparent:false,side:THREE.DoubleSide,roughness:.5,metalness:.5,color:0x9a9a9a});
 const QA={p:[],u:[],c:[]},QF={p:[],u:[]};
 // cuadro texturado de a (abajo izq.) a b (abajo der.), de y0 a y1, con el trozo (u0,v0)-(u1,v1) del atlas
 const cuadro=(Q,ax,az,bx,bz,y0,y1,u0,v0,u1,v1,col)=>{Q.p.push(ax,y0,az,bx,y0,bz,bx,y1,bz,ax,y0,az,bx,y1,bz,ax,y1,az);Q.u.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);if(col)for(let i=0;i<6;i++)Q.c.push(...col)};
 const tile=k=>{const c=k%4,r=k>>2;return[c/4,1-(r+1)/2,(c+1)/4,1-r/2]};
 let nPiel=0;
 if(D.pieles&&!BYN2.sinPieles)for(const[tipo,x0,z0,x1,z1,yb,pl,sd,nx,nz]of D.pieles){const BC_=window.__BNU_ON&&window.__BNU_CAJA;if(BC_&&x0>BC_[0]&&x0<BC_[2]&&z0>BC_[1]&&z0<BC_[3])continue;   // dentro del núcleo rehecho (baionanucleo.js) ya no hay estas casas

  // orden de los extremos: de izquierda a derecha mirando la fachada desde la calle
  let ax=x0,az=z0,bx=x1,bz=z1;if((bx-ax)*nz+(bz-az)*(-nx)<0){[ax,bx]=[bx,ax];[az,bz]=[bz,az]}
  const L_=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L_,tz=(bz-az)/L_,nb=Math.max(1,Math.round(L_/.042)),bw=L_/nb,FH=.075,OF=.0022;nPiel++;
  let s_=Math.floor(sd*1e5)+11;const r_=()=>(s_=(s_*16807)%2147483647)/2147483647;
  const tono=tipo===1||tipo===4?[.97+.03*r_(),.96+.03*r_(),.93+.04*r_()]:tipo===5?[1.2,1.04,.76]:[.9+.12*r_(),.88+.12*r_(),.84+.12*r_()];   // el Parador, granito dorado
  const P=(f,o)=>[ax+tx*bw*f+nx*o,az+tz*bw*f+nz*o];
  const bal=[];for(let k=1;k<pl;k++)bal[k]=[];
  for(let j=0;j<nb;j++){const[pax,paz]=P(j,OF),[pbx,pbz]=P(j+1,OF);
   for(let k=0;k<pl;k++){const y0=yb+k*FH,y1=y0+FH;let t;
    if(tipo===1)t=k===0?5:4;else if(tipo===2)t=k===0?5:(k===1?6:0);
    else if(tipo===3){const b=k>0&&r_()<.55;t=k===0?1:(b?6:0);if(b)bal[k].push(j)}
    else if(tipo===5){const b=k>0&&r_()<.04;t=k===0?(r_()<.3?1:0):(b?6:0);if(b)bal[k].push(j)}   // el Parador: pazo de granito
    else{const b=k>0&&r_()<.3;t=k===0?3:(b?7:2);if(b)bal[k].push(j)}
    if(t===4){// galería: sale un poco de la fachada, con su losa y los costados blancos
     const[gax,gaz]=P(j,.009),[gbx,gbz]=P(j+1,.009);const[u0,v0,u1,v1]=tile(4);cuadro(QA,gax,gaz,gbx,gbz,y0+.004,y1,u0,v0,u1,v1,[1,1,1]);continue}
    const[u0,v0,u1,v1]=tile(t);cuadro(QA,pax,paz,pbx,pbz,y0,y1,u0,v0,u1,v1,(t===4||t===2||t===3||t===7)?[tono[0],tono[1],tono[2]]:tono)}}
  const ang=Math.atan2(tz,tx),cxm=(ax+bx)/2,czm=(az+bz)/2;
  if(tipo===1)for(let k=1;k<pl;k++){const y0=yb+k*FH;caja(L_,.004,.011,BLA,cxm+nx*.005,y0,czm+nz*.005,ang);                    // losa de la galería
   for(const e of[0,1]){const[px,pz]=e?[bx,bz]:[ax,az];caja(.002,FH,.009,BLA,px+nx*.0045,y0,pz+nz*.0045,ang)}}
  if(tipo===1)caja(L_+.004,.005,.012,BLA,cxm+nx*.005,yb+pl*FH-.001,czm+nz*.005,ang);
  if(tipo===2){caja(L_,.0025,.009,GRA,cxm+nx*.0045,yb+FH,czm+nz*.0045,ang);const[qax,qaz]=[ax+nx*.0085,az+nz*.0085],[qbx,qbz]=[bx+nx*.0085,bz+nz*.0085];
   QF.p.push(qax,yb+FH+.0025,qaz,qbx,yb+FH+.0025,qbz,qbx,yb+FH+.02,qbz,qax,yb+FH+.0025,qaz,qbx,yb+FH+.02,qbz,qax,yb+FH+.02,qaz);const ru=L_/.04;QF.u.push(0,0,ru,0,ru,1,0,0,ru,1,0,1)}
  // balcones de forja con losa de granito y alguna maceta con xeranios
  if(!LT)for(let k=1;k<pl;k++)for(const j of bal[k]){const y0=yb+k*FH,[cx_,cz_]=P(j+.5,.0055),w=bw*.56;caja(w+.004,.0018,.008,GRA,cx_,y0,cz_,ang);
   const[qax,qaz]=[cx_-tx*w/2+nx*.004,cz_-tz*w/2+nz*.004],[qbx,qbz]=[cx_+tx*w/2+nx*.004,cz_+tz*w/2+nz*.004];
   QF.p.push(qax,y0+.0018,qaz,qbx,y0+.0018,qbz,qbx,y0+.019,qbz,qax,y0+.0018,qaz,qbx,y0+.019,qbz,qax,y0+.019,qaz);const ru=w/.04;QF.u.push(0,0,ru,0,ru,1,0,0,ru,1,0,1);
   if(r_()<.35){caja(w*.7,.004,.004,MADO,cx_+nx*.0035,y0+.019,cz_+nz*.0035,ang);for(let q=0;q<4;q++)pon(new THREE.IcosahedronGeometry(.0022,0),q%2?ROJ:M(0x3f7a35),cx_+tx*(q-1.5)*w*.18+nx*.0035,y0+.024,cz_+tz*(q-1.5)*w*.18+nz*.0035)}}
  // cornisa de granito arriba (casco y frente de granito)
  if(tipo!==1)caja(L_+.003,.004,.006,GRA,cxm+nx*.002,yb+pl*FH-.004,czm+nz*.002,ang);
  // en el Parador, las partes altas (torres) rematan en almenas como la muralla
  if(tipo===5&&pl>=4){const nm=Math.max(2,Math.round(L_/.016));for(let q=0;q<nm;q+=2){const[px,pz]=P((q+.5)*nb/nm,.003);caja(L_/nm*.95,.012,.007,GRS,px,yb+pl*FH,pz,ang,true)}}}
 if(QA.p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(QA.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(QA.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(QA.c,3));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mAtl);mm.name='pieles_baiona';mm.receiveShadow=true;mm.castShadow=false;G.add(mm)}
 BYN2.pieles=nPiel;
 // ================= zona B1, singulares: Pazo de Mendoza, Casa da Navegación e Igrexa da Anunciada =================
 const S_=D.singulares||{};
 const ocultaBloque=T_=>{const Q=[];for(let i=0;i<T_.quita.length;i+=2)Q.push([T_.quita[i],T_.quita[i+1]]);
  const dentro=(x,z)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const[xi,zi]=Q[i],[xj,zj]=Q[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<T_.x-.5||bb.min.x>T_.x+.5||bb.max.z<T_.z-.5||bb.min.z>T_.z+.5)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(dentro(mx,mz)&&Math.max(a.y,b.y,c.y)>T_.y+.008){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 // tejado a cuatro aguas: largo l (en v), ancho w (en u), alto h
 const cuatroAguas=(l,w,h)=>{const r=Math.max(0,(l-w)/2),A=[-w/2,0,-l/2],B=[w/2,0,-l/2],C_=[w/2,0,l/2],D_=[-w/2,0,l/2],E=[0,h,-r],F=[0,h,r];
  const p=[...A,...E,...B, ...B,...E,...F, ...B,...F,...C_, ...C_,...F,...D_, ...D_,...F,...E, ...D_,...E,...A];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
 const VID=M(0x34414c,{roughness:.2,metalness:.3});
 const ventanaB=(L,u,v,yy,w,h,marco,an)=>{const[px,pz]=L(u,v);caja(.003,h+.004,w+.004,GRAV,px,yy-.002,pz,an);const[qx,qz]=L(u+.0012,v);caja(.002,h,w,VID,qx,yy,qz,an);
  const[mx,mz]=L(u+.0022,v);caja(.0008,h,.0016,marco,mx,yy,mz,an);caja(.0008,.0016,w,marco,mx,yy+h*.62,mz,an)};
 const VERDE=M(0x1f5a55,{roughness:.6});
 for(const[nom,T_]of Object.entries(S_)){const k=ocultaBloque(T_);BYN2['quitados_'+nom]=k;const a=T_.a,ca=Math.cos(a),sa=Math.sin(a);
  // L(u,v): u hacia la fachada, v a lo largo; las cajas se giran a lo largo de v
  const L=(u,v)=>[T_.x+u*ca-v*sa,T_.z+u*sa+v*ca],y=T_.y-.003,ang=a;
  const Bx=(du,h,dv,mat,u,v,yy,sol=true)=>{const[px,pz]=L(u,v);caja(du,h,dv,mat,px,y+yy,pz,ang,sol)};
  if(nom==='mendoza'){// Pazo de Mendoza (s. XVIII, hoy hotel): granito, dos plantas y buhardillas, puerta en arco, balcón corrido y ventanas verdes
   const lv=Math.min(.24,T_.l),wu=Math.max(.07,Math.min(.12,T_.w)),H_=.155;
   Bx(wu,H_,lv,GRS,0,0,0);Bx(wu+.004,.006,lv+.004,GRA,0,0,H_-.004,false);
   {const[px,pz]=L(0,0);pon(cuatroAguas(lv+.01,wu+.01,.045),TEJ,px,y+H_+.002,pz,ang,true)}
   const uf=wu/2;const nvn=Math.max(4,Math.round(lv/.04));
   for(let i=0;i<nvn;i++){const v=-lv/2+lv*(i+.5)/nvn;
    if(i===Math.floor(nvn/2)){// portal en arco
     Bx(.003,.05,.03,M(0x3a2a1e,{roughness:.8}),uf+.0005,v,.0,false);{const g=new THREE.CylinderGeometry(.015,.015,.004,14);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);const[px,pz]=L(uf+.0005,v);pon(g,M(0x3a2a1e,{roughness:.8}),px,y+.05,pz,ang)}}
    else{ventanaB(L,uf,v,y+.012,.024,.045,VERDE,ang);const[px,pz]=L(uf+.012,v);if(!LT)caja(.022,.0015,.028,BLA,px,y+.062,pz,ang)}     // escaparates con toldo blanco
    ventanaB(L,uf,v,y+.085,.02,.05,VERDE,ang)}
   // balcón corrido de forja en la planta noble
   Bx(.01,.003,lv*.9,GRA,uf+.005,0,.083,false);{const[ax_,az_]=L(uf+.0095,-lv*.45),[bx_,bz_]=L(uf+.0095,lv*.45),y0=y+.086;QF.p.push(ax_,y0,az_,bx_,y0,bz_,bx_,y0+.02,bz_,ax_,y0,az_,bx_,y0+.02,bz_,ax_,y0+.02,az_);const ru=lv*.9/.04;QF.u.push(0,0,ru,0,ru,1,0,0,ru,1,0,1)}
   // escudo de piedra entre las ventanas y pilastras en las esquinas
   Bx(.004,.026,.018,GRAV,uf+.001,0,.115,false);for(const s of[-1,1])Bx(.004,H_,.01,GRA,uf+.001,s*(lv/2-.005),0,false);
   // tres buhardillas en el faldón de la fachada
   for(const v of[-lv*.3,0,lv*.3]){Bx(.02,.022,.022,BLA,uf-.01,v,H_+.004,false);ventanaB(L,uf,v,y+H_+.006,.012,.014,VERDE,ang);const[px,pz]=L(uf-.01,v);pon(tejado(.026,.022,.01),TEJ,px,y+H_+.026,pz,ang)}
   // letrero
   {const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#22313a';g.fillRect(0,0,512,64);g.fillStyle='#e9e2cc';g.font='600 34px Georgia,serif';g.textAlign='center';g.fillText('HOTEL PAZO DE MENDOZA',256,44);
    const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(lv*.5,lv*.0625);pl.rotateY(Math.PI/2);const[px,pz]=L(uf+.0035,0);pon(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.6}),px,y+.072,pz,ang)}
   BYN2.mendoza=1}
  if(nom==='navegacion'){// Casa da Navegación (museo): casona de granito con soportal de arcos, balcones y la torre del reloj de sol
   const lv=Math.min(.16,T_.l),wu=Math.max(.07,Math.min(.11,T_.w)),H_=.15,uf=wu/2;
   Bx(wu,H_,lv,GRS2,0,0,0);{const[px,pz]=L(0,0);pon(cuatroAguas(lv+.008,wu+.008,.04),TEJ,px,y+H_,pz,ang,true)}
   const na=3;for(let i=0;i<na;i++){const v=-lv/2+lv*(i+.5)/na;Bx(.003,.045,lv/na*.62,GRAO,uf+.0005,v,0,false);{const g=new THREE.CylinderGeometry(lv/na*.31,lv/na*.31,.0035,14);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);const[px,pz]=L(uf+.0005,v);pon(g,GRAO,px,y+.045,pz,ang)}
    ventanaB(L,uf,v,y+.08,.022,.05,MADO,ang);Bx(.008,.002,.03,GRA,uf+.004,v,.08,false);{const[ax_,az_]=L(uf+.008,v-.015),[bx_,bz_]=L(uf+.008,v+.015),y0=y+.082;QF.p.push(ax_,y0,az_,bx_,y0,bz_,bx_,y0+.018,bz_,ax_,y0,az_,bx_,y0+.018,bz_,ax_,y0+.018,az_);QF.u.push(0,0,.75,0,.75,1,0,0,.75,1,0,1)}}
   // torre cuadrada en la esquina con su remate
   Bx(.045,H_+.06,.045,GRS,-wu/2+.0225,lv/2-.0225,0);{const[px,pz]=L(-wu/2+.0225,lv/2-.0225);pon(cuatroAguas(.05,.05,.03),TEJ,px,y+H_+.06,pz,ang,true)}
   ventanaB(L,-wu/2+.045,lv/2-.0225,y+H_+.02,.014,.025,MADO,ang);
   {const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#e8e2d2';g.fillRect(0,0,512,64);g.fillStyle='#24384d';g.font='600 32px Georgia,serif';g.textAlign='center';g.fillText('CASA DA NAVEGACIÓN',256,44);
    const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(lv*.55,lv*.069);pl.rotateY(Math.PI/2);const[px,pz]=L(uf+.0025,0);pon(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.6}),px,y+.062,pz,ang)}
   BYN2.navegacion=1}
  if(nom==='anunciada'){// Igrexa e convento da Anunciada (s. XVI-XVII): nave de granito con portada lateral, espadaña de dos campanas, y el convento de dos plantas con rejas
   const lv=Math.min(.36,T_.l),wu=Math.min(.22,T_.w),uf=wu/2,wn=Math.min(.1,wu*.45),Hn=.14;
   // nave de la iglesia, a lo largo de la fachada
   Bx(wn,Hn,lv*.72,GRS,uf-wn/2,-lv*.14,0);{const[px,pz]=L(uf-wn/2,-lv*.14);pon(tejado(wn+.008,lv*.72+.006,.035),TEJ,px,y+Hn,pz,ang+Math.PI/2,true)}
   // capilla mayor más alta en la cabecera y la espadaña sobre el piñón de los pies
   Bx(wn*1.05,Hn+.015,lv*.16,GRS2,uf-wn/2,lv*.3,0);{const[px,pz]=L(uf-wn/2,lv*.3);pon(tejado(wn*1.05+.008,lv*.16+.004,.03),TEJ2,px,y+Hn+.015,pz,ang+Math.PI/2,true)}
   const ve=-lv*.14-lv*.36;Bx(.016,.05,.045,GRS,uf-wn/2,ve+.008,Hn+.01);
   for(const s of[-1,1]){Bx(.018,.016,.012,GRAO,uf-wn/2,ve+.008+s*.011,Hn+.03,false);const[bx_,bz_]=L(uf-wn/2,ve+.008+s*.011);pon(new THREE.CylinderGeometry(.002,.004,.008,8),BRO,bx_,y+Hn+.04,bz_)}
   {const[px,pz]=L(uf-wn/2,ve+.008);caja(.003,.018,.003,GRAV,px,y+Hn+.06,pz,ang);caja(.003,.003,.012,GRAV,px,y+Hn+.07,pz,ang)}
   // portada lateral: arco de medio punto con arquivolta, hornacina con la Virxe y escudo; contrafuertes
   {const v=-lv*.1;Bx(.004,.06,.03,M(0x4a3222,{roughness:.8}),uf+.0005,v,0,false);{const g=new THREE.TorusGeometry(.017,.003,6,16,Math.PI);g.rotateY(Math.PI/2);const[px,pz]=L(uf+.002,v);pon(g,GRAV,px,y+.06,pz,ang)}
    Bx(.006,.032,.02,GRAO,uf+.001,v,.088,false);Bx(.008,.004,.026,GRAV,uf+.003,v,.086,false);Bx(.005,.022,.018,GRAV,uf+.002,v,.125,false)}
   for(let i=0;i<4;i++)Bx(.014,Hn*.8,.012,GRA,uf+.006,-lv*.46+i*lv*.2,0);
   // convento detrás: dos plantas de granito con ventanas enrejadas y tejado de teja
   const wc=wu-wn;if(wc>.04){Bx(wc,.12,lv*.9,GRS2,uf-wn-wc/2,0,0);{const[px,pz]=L(uf-wn-wc/2,0);pon(tejado(wc+.008,lv*.9+.006,.03),TEJ,px,y+.12,pz,ang+Math.PI/2,true)}}
   BYN2.anunciada=1}
  const letrero=(txt,fondo,tinta,ancho,alto,u,v,yy,rot=0)=>{const cv=document.createElement('canvas');cv.width=512;cv.height=64;const g=cv.getContext('2d');g.fillStyle=fondo;g.fillRect(0,0,512,64);g.fillStyle=tinta;g.font='700 34px system-ui,sans-serif';g.textAlign='center';g.fillText(txt,256,45);
   const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(ancho,alto);pl.rotateY(Math.PI/2+rot);const[px,pz]=L(u,v);pon(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.6}),px,y+yy,pz,ang)};
  if(nom==='liberata'){// Capela de Santa Liberata (s. XVII, patrona de Baiona): granito, fachada barroca con pináculos, hornacina y espadaña
   const lv=Math.min(.12,T_.l*.92),wu=Math.min(.065,T_.w*.9),H_=.075,vf=lv/2;
   Bx(wu,H_,lv,GRS,0,0,0);{const[px,pz]=L(0,0);pon(tejado(wu+.008,lv+.006,.028),TEJ,px,y+H_,pz,ang+Math.PI/2,true)}
   // fachada en el lado corto: piñón, puerta con arco, hornacina con la santa, pináculos y espadaña de una campana
   {const s2=new THREE.Shape();s2.moveTo(-wu/2,0);s2.lineTo(wu/2,0);s2.lineTo(0,.03);s2.lineTo(-wu/2,0);const g=new THREE.ExtrudeGeometry(s2,{depth:.005,bevelEnabled:false});const[px,pz]=L(0,vf-.004);pon(g,GRS,px,y+H_,pz,ang+Math.PI/2)}
   Bx(.022,.04,.003,M(0x4a3222,{roughness:.8}),0,vf+.0005,0,false);{const g=new THREE.CylinderGeometry(.011,.011,.003,14);g.rotateX(Math.PI/2);const[px,pz]=L(0,vf+.0005);pon(g,M(0x4a3222,{roughness:.8}),px,y+.04,pz,ang+Math.PI/2)}
   Bx(.03,.004,.005,GRAV,0,vf+.002,.054,false);Bx(.014,.018,.004,GRAO,0,vf+.0015,.058,false);Bx(.008,.014,.003,BLA,0,vf+.003,.059,false);
   for(const s2 of[-1,1]){Bx(.006,H_,.006,GRAV,s2*(wu/2-.003),vf+.001,0,false);{const[px,pz]=L(s2*(wu/2-.003),vf+.001);pon(new THREE.ConeGeometry(.0035,.014,4),GRAV,px,y+H_+.007,pz,ang)}}
   Bx(.022,.03,.008,GRS,0,vf-.002,H_+.022);Bx(.01,.012,.009,GRAO,0,vf-.002,H_+.032,false);{const[px,pz]=L(0,vf-.002);pon(new THREE.CylinderGeometry(.0022,.0038,.007,8),BRO,px,y+H_+.038,pz);caja(.0025,.014,.0025,GRAV,px,y+H_+.052,pz,ang);caja(.009,.0025,.0025,GRAV,px,y+H_+.06,pz,ang)}
   // atrio enlosado con postes de granito y cadenas, como en Street View
   for(let i=-3;i<=3;i++){const[px,pz]=L(i*.016,vf+.05);caja(.004,.012,.004,GRAV,px,y-.002,pz,ang,true)}
   Bx(.096,.0012,.0012,NEG,0,vf+.05,.008,false)
   BYN2.liberata=1}
  if(nom==='pabellon'){// Pavillón Municipal de Baiona: nave alta de muros claros, banda de chapa gris, franja de ventanas y cubierta curva de chapa
   const lv=Math.min(.42,T_.l*.95),wu=Math.min(.3,T_.w*.92),H_=.13,CHA=M(0x8d9398,{roughness:.5,metalness:.35});
   Bx(wu,H_*.62,lv,M(0xe4e1d9,{roughness:.85}),0,0,0,true);Bx(wu+.002,H_*.38,lv+.002,CHA,0,0,H_*.62,true);
   for(const sg of[-1,1])Bx(.003,.012,lv*.9,M(0x2d3a45,{roughness:.2,metalness:.4}),sg*(wu/2+.0006),0,H_*.5,false);
   {const al=Math.asin(.5/.62),g=new THREE.CylinderGeometry(wu*.62,wu*.62,lv+.01,24,1,true,Math.PI-al,2*al);g.rotateX(Math.PI/2);const[px,pz]=L(0,0);   // bóveda a lo largo de la nave
    const cY=H_-Math.sqrt(.62*.62-.25)*wu;pon(g,M(0xb3b9bd,{roughness:.45,metalness:.4,side:THREE.DoubleSide}),px,y+cY,pz,ang,true)}
   // entrada acristalada con marquesina en el lado de la calle y el letrero
   Bx(.004,.045,lv*.35,M(0x2d3a45,{roughness:.2,metalness:.4}),wu/2+.001,0,0,false);Bx(.03,.004,lv*.4,CHA,wu/2+.015,0,.05,false);
   for(const sv of[-1,1])pon(new THREE.CylinderGeometry(.0015,.0015,.05,6),CHA,...(()=>{const[px,pz]=L(wu/2+.028,sv*lv*.18);return[px,y+.025,pz]})());
   letrero('PAVILLÓN MUNICIPAL','#1f4f7a','#ffffff',lv*.4,lv*.05,wu/2+.003,0,H_*.55);
   BYN2.pabellon=1}
  if(nom==='covaterrena'){// CPI de Cova Terreña: colegio de dos y tres plantas, encalado con bandas de ventanas de marco azul, azotea y porche de entrada
   const lv=Math.min(.5,T_.l*.95),wu=Math.min(.36,T_.w*.92),PB=M(0xefece3,{roughness:.85}),AZ=M(0x2f6aa8,{roughness:.5}),VG=M(0x2d3a45,{roughness:.2,metalness:.4});
   const ala=(u0,v0,du,dv,pl)=>{Bx(du,pl*.075,dv,PB,u0,v0,0,true);Bx(du+.004,.005,dv+.004,GRA,u0,v0,pl*.075,false);
    for(let k=0;k<pl;k++){const yy=k*.075+.025;for(const sg of[-1,1]){Bx(.003,.03,dv*.9,VG,u0+sg*(du/2+.0005),v0,yy,false);Bx(.004,.004,dv*.9,AZ,u0+sg*(du/2+.001),v0,yy-.004,false)}
     for(const sg of[-1,1]){Bx(du*.8,.03,.003,VG,u0,v0+sg*(dv/2+.0005),yy,false)}}};
   ala(wu/2-.06,0,.12,lv,3);ala(-wu/2+.06,-lv*.28,.12,lv*.44,2);ala(-.01,-lv/2+.07,wu*.5,.12,2);
   // porche de entrada con pilares y el letrero, y la pista del patio en el hueco
   Bx(.03,.004,.09,AZ,wu/2+.015,lv*.2,.05,false);for(const sv of[-1,1]){const[px,pz]=L(wu/2+.028,lv*.2+sv*.04);pon(new THREE.CylinderGeometry(.002,.002,.05,6),PB,px,y+.025,pz)}
   letrero('CPI COVA TERREÑA','#f4f2ea','#1f4f7a',lv*.32,lv*.04,wu/2-.06+.061,lv*.2,.07);
   {const[px,pz]=L(-wu*.1,lv*.22);caja(wu*.42,.002,lv*.4,M(0x3f7d5a,{roughness:.9}),px,y,pz,ang);for(const sv of[-1,1]){const[gx,gz]=L(-wu*.1,lv*.22+sv*lv*.19);caja(.024,.016,.002,BLA,gx,y+.002,gz,ang)}}
   BYN2.covaterrena=1}}
 // ================= zona B3: subida a la Virxe (parque Mercedes Ruiz de la Escalera) y carretera de Oia =================
 const LUZF=M(0xfff1d0,{emissive:0xffd98a,emissiveIntensity:.6,roughness:.3}),GALV=M(0xc3c8cc,{roughness:.45,metalness:.25}),NAR=M(0xff8a1c,{emissive:0x7a3000,emissiveIntensity:.4,roughness:.4});
 const seg=(a,b,h,e,mat,y0,sol=false)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-4)return;caja(l+.0006,h,e,mat,(a[0]+b[0])/2,Math.min(a[2],b[2])+y0,(a[1]+b[1])/2,Math.atan2(dz,dx),sol)};
 if(D.subida){const S=D.subida,C=S.camino;
  // camino enlosado de granito: cinta que sigue el terreno, con losas de tonos distintos
  if(C.length>1){const pos=[],col=[];const Wc=.011;
   for(let i=1;i<C.length;i++){const[ax,az,ay]=C[i-1],[bx,bz,by]=C[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*Wc,nz=dx/l*Wc,t=.55+.08*((i*7)%5)/5,cc=[t*1.02,t,t*.94];
    const A0=[ax+nx,ay+.0025,az+nz],A1=[ax-nx,ay+.0025,az-nz],B0=[bx+nx,by+.0025,bz+nz],B1=[bx-nx,by+.0025,bz-nz];
    for(const v of[A0,B0,B1,A0,B1,A1]){pos.push(...v);col.push(...cc)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
   const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));
   const mm=new THREE.Mesh(g,M(0xffffff,{vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));mm.name='subida_virxe';mm.receiveShadow=true;G.add(mm);
   // pasamanos de madera en el lado de la ladera, con postes cada pocos tramos
   for(let i=1;i<C.length;i++){const[ax,az,ay]=C[i-1],[bx,bz,by]=C[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*.014,nz=dx/l*.014;
    seg([ax+nx,az+nz,ay],[bx+nx,bz+nz,by],.0016,.0016,MAD,.012);if(i%2===0&&!LT)pon(new THREE.CylinderGeometry(.0009,.0011,.014,5),MADO,ax+nx,ay+.006,az+nz)}}
  // bancos de granito con asiento de madera, farolas de farol y mesas de merendero
  for(const[x,z,y,a]of S.bancos){const L=LOC(x,z,a);for(const t of[-1,1]){const[px,pz]=L(0,t*.008);caja(.004,.0055,.0035,GRA2,px,y,pz,a,true)}caja(.0055,.0012,.024,MAD,x,y+.0055,z,a);const[rx,rz]=L(-.003,0);caja(.0012,.006,.024,MAD,rx,y+.0075,rz,a)}
  for(const[x,z,y]of S.farolas){pon(new THREE.CylinderGeometry(.0009,.0013,.04,6),NEG,x,y+.02,z,0,true);pon(new THREE.CylinderGeometry(.0028,.0018,.0055,6),LUZF,x,y+.043,z);pon(new THREE.ConeGeometry(.0036,.0035,6),NEG,x,y+.0475,z)}
  for(const[x,z,y,a]of S.mesas){caja(.012,.0012,.026,MADP,x,y+.0085,z,a,true);const L=LOC(x,z,a);for(const s_ of[-1,1]){const[bx,bz]=L(s_*.011,0);caja(.0045,.001,.026,MADP,bx,y+.0055,bz,a);for(const t of[-1,1]){const[px,pz]=L(s_*.004,t*.01);caja(.0012,.0085,.0012,MADO,px,y,pz,a)}}}
  BYN2.subida=C.length}
 if(D.oia){const O=D.oia;
  // pretil de granito con albardilla del lado del mar
  for(const P of O.pretil)for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.hypot(b[0]-a[0],b[1]-a[1])>.05)continue;seg(a,b,.019,.007,GRS2,-.004,true);seg(a,b,.003,.0095,GRA,.015)}
  // bionda (quitamiedos) galvanizada sobre postes en las curvas que dan al monte
  for(const P of O.bionda){let acc=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.05)continue;seg(a,b,.0075,.0012,GALV,.009);
    acc+=l;if(acc>.03){acc=0;pon(new THREE.BoxGeometry(.0014,.016,.0014),GALV,b[0],b[2]+.007,b[1])}}}
  // hitos blancos con banda negra y reflectante naranja
  for(const[x,z,y,a]of O.hitos){caja(.0022,.017,.0022,BLA,x,y,z,a);caja(.0024,.003,.0024,NEG,x,y+.011,z,a);if(!LT){const[px,pz]=[x-Math.cos(a)*.0012,z-Math.sin(a)*.0012];caja(.0004,.0025,.0016,NAR,px,y+.0145,pz,a)}}
  BYN2.oia=[O.pretil.length,O.bionda.length,O.hitos.length]}
 // ================= Parador de Monterreal (fotos del Parador): torre de recepción, ala de la galería, explanada, piscina y tenis =================
 if(D.parador){const PR=D.parador,GD=sillar(M(0xd6be8e,{roughness:.9})),GD2=sillar(M(0xc4a979,{roughness:.9})),MADV=M(0x5b3a22,{roughness:.7}),VIDP=M(0x3a3f3a,{roughness:.25,metalness:.3});
  // las almenas de la muralla de Monterreal rematan en punta (pirámide), como en las fotos
  if(D.__almenasMR===undefined){const MRd=window.__BYN&&__BYN.datos&&__BYN.datos.monterreal;const AL=MRd&&MRd.almenas;if(AL&&AL.length){const g0=new THREE.ConeGeometry(.0044,.0075,4);g0.rotateY(Math.PI/4);
    const im=new THREE.InstancedMesh(g0,M(0xb9b2a4,{roughness:.95}),AL.length);im.name='almenas_punta_monterreal';const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(1,1,1),ps=new THREE.Vector3();
    AL.forEach(([x,z,y,a],i)=>{e.set(0,-a,0);q.setFromEuler(e);ps.set(x,y+.0085+.0037,z);mt.compose(ps,q,sc);im.setMatrixAt(i,mt)});im.instanceMatrix.needsUpdate=true;im.castShadow=!LT;G.add(im);BYN2.almenasPunta=AL.length}}
  if(PR.torre){const[x,z,y,a,tw]=PR.torre,ca=Math.cos(a),sa=Math.sin(a),L=(u,v)=>[x+u*ca-v*sa,z+u*sa+v*ca],Bx=(du,h,dv,mat,u,v,yy,sol=false)=>{const[px,pz]=L(u,v);caja(du,h,dv,mat,px,y+yy,pz,a,sol)};
   const HT=.38,uf=tw/2;Bx(tw,HT,tw,GD,0,0,-.01,true);
   // almenas en punta en los cuatro lados y gárgolas debajo
   const nm=Math.round(tw/.024);for(let i=0;i<nm;i++){const t=-tw/2+tw*(i+.5)/nm;for(const[u,v]of[[uf-.004,t],[-uf+.004,t],[t,uf-.004],[t,-uf+.004]]){Bx(.01,.016,.01,GD,u,v,HT-.01);const[px,pz]=L(u,v);pon(new THREE.ConeGeometry(.0072,.014,4),GD2,px,y+HT+.006+.007,pz,a+Math.PI/4)}}
   for(let i=0;i<nm;i+=2){const t=-tw/2+tw*(i+.5)/nm;Bx(.008,.003,.004,GD2,uf+.004,t,HT-.03)}
   // arco grande de entrada con su escalinata, y otro arco en el costado
   {const W_=.07,H_=.06;Bx(.004,H_,W_,GRAO,uf+.0006,tw*.1,0);const g=new THREE.CylinderGeometry(W_/2,W_/2,.004,18);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);const[px,pz]=L(uf+.0006,tw*.1);pon(g,GRAO,px,y+H_,pz,a);
    const g2=new THREE.TorusGeometry(W_/2+.002,.003,6,18,Math.PI);g2.rotateY(Math.PI/2);pon(g2,GD2,px+ca*.002,y+H_,pz+sa*.002,a);
    for(let k=0;k<3;k++)Bx(.008,.004,W_+.02-k*.006,GD2,uf+.008+.008*(2-k),tw*.1,-.004+k*.004)}
   {const[px,pz]=L(tw*.2,-uf-.0006);caja(.05,.055,.004,GRAO,px,y,pz,a);const g=new THREE.CylinderGeometry(.025,.025,.004,16);g.rotateX(Math.PI/2);pon(g,GRAO,px,y+.055,pz,a)}
   // escudo con corona, ventanas agrupadas de 3x2 con parteluz y el balcón volado redondo en la esquina
   Bx(.005,.04,.03,GD2,uf+.002,tw*.1,.24);Bx(.006,.008,.018,GD2,uf+.003,tw*.1,.284);
   for(let r=0;r<2;r++)for(let c=0;c<3;c++){const v=-tw*.22+(c-1)*.019,yy=.16+r*.028;Bx(.003,.024,.016,VIDP,uf+.0008,v,yy);Bx(.004,.002,.018,GD2,uf+.0012,v,yy-.002)}
   {const v=tw*.42,yy=.2,[px,pz]=L(uf+.012,v);const g=new THREE.CylinderGeometry(.014,.014,.004,14,1,false,-Math.PI/2,Math.PI);pon(g,GD2,px,y+yy,pz,a+Math.PI/2);
    const c2=new THREE.ConeGeometry(.012,.018,12,1,false,-Math.PI/2,Math.PI);c2.rotateX(Math.PI);pon(c2,GD2,px,y+yy-.011,pz,a+Math.PI/2);
    const r2=new THREE.CylinderGeometry(.014,.014,.016,14,1,true,-Math.PI/2,Math.PI);const mf=NEG.clone();mf.side=THREE.DoubleSide;mf.wireframe=true;pon(r2,mf,px,y+yy+.01,pz,a+Math.PI/2);
    Bx(.003,.034,.014,VIDP,uf+.0008,v,yy+.002)}
   for(const[u,v,yy]of[[-uf-.0008,0,.2],[-uf-.0008,0,.3],[0,uf+.0008,.3],[0,-uf-.0008,.3]]){const[px,pz]=L(u,v);caja(.003,.028,.012,VIDP,px,y+yy,pz,Math.abs(v)>.01?a+Math.PI/2:a)}
   // ala de la galería pegada a la torre: abajo ventanales de madera con cuarterones; arriba la galería de columnas toscanas con balaustrada bajo el alero de teja
   {const lv=.17,du=.08,v0=-tw/2-lv/2,u0=uf-du/2,HG=.15;Bx(du,HG,lv,GD,u0,v0,-.01,true);
    {const[px,pz]=L(u0,v0);pon(tejado(du+.03,lv+.012,.03),TEJ,px,y+HG-.01,pz,a+Math.PI/2,true)}
    const nv=4;for(let i=0;i<nv;i++){const v=v0-lv/2+lv*(i+.5)/nv;Bx(.003,.05,.03,MADV,uf+.0006,v,.008);Bx(.0035,.044,.026,VIDP,uf+.0009,v,.011);for(let k=1;k<4;k++)Bx(.004,.044,.0012,MADV,uf+.0011,v-.013+k*.0065,.011);for(let k=1;k<4;k++)Bx(.004,.0012,.026,MADV,uf+.0011,v,.011+k*.011)}
    Bx(.022,.004,lv,GD2,uf+.006,v0,.075);for(let i=0;i<6;i++){const v=v0-lv/2+.006+(lv-.012)*i/5;Bx(.008,.006,.005,GD2,uf+.005,v,.068)}       // losa voladiza sobre ménsulas
    Bx(.003,.06,lv,M(0x2a2420,{roughness:.9}),uf-.016,v0,.08);                                                                                   // fondo en sombra de la galería
    for(let i=0;i<5;i++){const v=v0-lv/2+.008+(lv-.016)*i/4,[px,pz]=L(uf+.012,v);pon(new THREE.CylinderGeometry(.0026,.003,.055,10),GRAV,px,y+.079+.0275,pz,0,true)}
    for(let i=0;i<4;i++){const vA=v0-lv/2+.008+(lv-.016)*i/4,vB=v0-lv/2+.008+(lv-.016)*(i+1)/4;for(let k=1;k<6;k++){const[px,pz]=L(uf+.014,vA+(vB-vA)*k/6);pon(new THREE.CylinderGeometry(.0012,.0016,.014,6),GRAV,px,y+.079+.007,pz)}const[px,pz]=L(uf+.014,(vA+vB)/2);caja(.005,.003,vB-vA,GRAV,px,y+.079+.014,pz,a)}
    Bx(.03,.004,lv+.012,MADV,uf+.004,v0,.134)}
   // explanada enlosada delante de la torre
   {const[px,pz]=L(uf+.13,tw*.05);caja(.22,.002,.34,M(0x9b9a95,{roughness:.95}),px,y-.006,pz,a)}
   BYN2.torrePar=1}
  if(PR.balaustrada){const[x0,z0,x1,z1,y]=PR.balaustrada,dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz),an=Math.atan2(dz,dx),nb=Math.round(l/.007);
   for(let i=0;i<=nb;i++){const f=i/nb,px=x0+dx*f,pz=z0+dz*f;if(i%9===0){caja(.008,.018,.008,GRA,px,y-.006,pz,an,true);pon(new THREE.SphereGeometry(.0042,10,8),GRA,px,y+.016,pz)}else pon(new THREE.CylinderGeometry(.0016,.0022,.011,6),GRAV,px,y-.004+.0055,pz)}
   caja(l,.003,.007,GRA,(x0+x1)/2,y+.008,(z0+z1)/2,an);caja(l,.003,.007,GRA,(x0+x1)/2,y-.006,(z0+z1)/2,an)}
  if(PR.piscina){const[x,z,y,a,l,w]=PR.piscina;caja(l+.02,.004,w+.02,M(0xe9e5dc,{roughness:.8}),x,y-.002,z,a,true);
   const ag=new THREE.MeshStandardMaterial({color:0x3fb7d6,roughness:.15,metalness:.1,emissive:0x0e4f63,emissiveIntensity:.35});{const pg=new THREE.PlaneGeometry(l,w);pg.rotateX(-Math.PI/2);const pm=new THREE.Mesh(pg,ag);pm.position.set(x,y+.0026,z);pm.rotation.y=-a;pm.name='agua_parador';aguaPisc(pm);G.add(pm)}
   const ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<6;i++){const v=-l/2+l*(i+.5)/6,px=x+(w/2+.016)*-sa+v*ca,pz=z+(w/2+.016)*ca+v*sa;caja(.012,.003,.006,BLA,px,y+.002,pz,a)}}
  if(PR.tenis){const[x,z,y,a,l,w]=PR.tenis;const cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');g.fillStyle='#3c7d4f';g.fillRect(0,0,256,128);g.fillStyle='#b5573b';g.fillRect(24,16,208,96);
    g.strokeStyle='#ffffff';g.lineWidth=2;g.strokeRect(36,26,184,76);g.strokeRect(36,36,184,56);g.beginPath();g.moveTo(128,26);g.lineTo(128,102);g.moveTo(82,64);g.lineTo(174,64);g.moveTo(82,36);g.lineTo(82,92);g.moveTo(174,36);g.lineTo(174,92);g.stroke();
   const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(l,w);pl.rotateX(-Math.PI/2);const mm=new THREE.Mesh(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3}));
   mm.position.set(x,y+.0025,z);mm.rotation.y=-a;mm.receiveShadow=true;G.add(mm);caja(.002,.008,w*.8,NEG,x,y+.002,z,a);
   const ca=Math.cos(a),sa=Math.sin(a);for(const su of[-1,1])for(const sv of[-1,1])pon(new THREE.CylinderGeometry(.0007,.0007,.03,4),M(0x2e5a3a),x+su*l/2*ca-sv*w/2*sa,y+.015,z+su*l/2*sa+sv*w/2*ca)}
  BYN2.parador=1}
 // ================= paseo marítimo según las fotos: barandilla de celosía, farolas de tubo blanco, mástiles con banderas, árboles en bola y bancos =================
 if(D.paseoB){const PB=D.paseoB,HIERRO=M(0x3b3f43,{roughness:.5,metalness:.5});
  // enlosado peatonal: el paseo no es carretera. Franja de losas de granito claro desde el muro hacia dentro, con bordillo;
  // en el tramo ancho del sureste, el dibujo en rombos de losa rosada y gris
  if(PB.losas){const mk=t=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='#8f8b84';g.fillRect(0,0,256,256);
    for(let j=0;j<8;j++)for(let i=0;i<4;i++){const v=178+((i*37+j*53)%23)-11;g.fillStyle=`rgb(${v},${v-4},${v-11})`;g.fillRect(i*64+(j%2)*32,j*32,62,30);g.fillRect(i*64+(j%2)*32-64,j*32,62,30)}
    if(t){g.save();g.globalAlpha=.55;g.strokeStyle='#b28f86';g.lineWidth=14;for(let k=-256;k<512;k+=128){g.beginPath();g.moveTo(k,0);g.lineTo(k+256,256);g.moveTo(k+256,0);g.lineTo(k,256);g.stroke()}g.restore()}
    for(let i=0;i<9000;i++){const v=Math.random()*60+150;g.fillStyle=`rgba(${v},${v},${v-6},.25)`;g.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
    const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;tc.wrapS=tc.wrapT=THREE.RepeatWrapping;tc.anisotropy=4;
    return new THREE.MeshStandardMaterial({map:tc,roughness:.92,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})};const MT=[mk(0),mk(1)];
   const BOR=M(0xb9b4aa,{roughness:.9,side:THREE.DoubleSide});
   for(const L of PB.losas){const F=L.f,NC=F[0].length/3,p=[],u=[],ix=[],bp=[],bi=[];let s_=0;const T=L.tipo?.09:.06;
    F.forEach((f,k)=>{if(k)s_+=Math.hypot(f[0]-F[k-1][0],f[1]-F[k-1][1]);const q=(NC-1)*3,an=Math.hypot(f[q]-f[0],f[q+1]-f[1]);
     for(let c=0;c<NC;c++){const yb=f[c*3+2]+(c===NC-1?.0042:.0015);p.push(f[c*3],yb,f[c*3+1]);u.push(s_/T,Math.hypot(f[c*3]-f[0],f[c*3+1]-f[1])/T)}
     if(k){const o=(k-1)*NC;for(let c=0;c<NC-1;c++)ix.push(o+c,o+c+1,o+NC+c,o+c+1,o+NC+c+1,o+NC+c)}
     const ux=(f[0]-f[q])/(an||1),uz=(f[1]-f[q+1])/(an||1),xb=f[q],zb=f[q+1],yb=f[q+2];bp.push(xb,yb-.003,zb,xb,yb+.0042,zb,xb-ux*.005,yb+.0042,zb-uz*.005,xb-ux*.005,yb-.003,zb-uz*.005);
     if(k){const o=k*4-4;for(const[a_,b_]of[[0,1],[1,2],[2,3]])bi.push(o+a_,o+b_,o+4+a_,o+b_,o+4+b_,o+4+a_)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
    const m=new THREE.Mesh(g,MT[L.tipo]);m.name='enlosado_paseo_baiona';m.receiveShadow=true;G.add(m);
    const gb=new THREE.BufferGeometry();gb.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));gb.setIndex(bi);gb.computeVertexNormals();const mb=new THREE.Mesh(gb,BOR);mb.name='bordillo_paseo_baiona';G.add(mb)}}
  // barandilla de hierro oscuro con celosía en aspa, encima de la albardilla del muro, del lado del mar
  {const cv=document.createElement('canvas');cv.width=128;cv.height=64;const g=cv.getContext('2d');g.strokeStyle='#2e3236';g.lineWidth=5;g.strokeRect(2,3,124,58);g.lineWidth=3;
   g.beginPath();g.moveTo(4,8);g.lineTo(124,56);g.moveTo(4,56);g.lineTo(124,8);g.moveTo(64,4);g.lineTo(64,60);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(4,32);g.lineTo(124,32);g.stroke();
   const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;tc.wrapS=THREE.RepeatWrapping;
   const mt=new THREE.MeshStandardMaterial({map:tc,alphaTest:.5,side:THREE.DoubleSide,roughness:.5,metalness:.5,color:0x9aa0a6});const Q={p:[],u:[]};
   const PA_=D.frente&&D.frente.pasarela&&D.frente.pasarela.a;   // hueco en la barandilla para entrar a la pasarela del puerto
   for(const T_ of PB.tramos){const P=T_.p;for(let i=1;i<P.length;i++){const[ax,az,ay]=P[i-1],[bx,bz,by]=P[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<1e-4)continue;if(PA_){const PB_=D.frente.pasarela.b,ll=Math.hypot(PB_[0]-PA_[0],PB_[1]-PA_[1]),qx=(PB_[0]-PA_[0])/ll,qz=(PB_[1]-PA_[1])/ll;let cort=false;for(const f_ of[0,.25,.5,.75,1]){const mx=ax+dx*f_-PA_[0],mz=az+dz*f_-PA_[1],s2=mx*qx+mz*qz;if(s2>-.02&&s2<.2&&Math.abs(-mx*qz+mz*qx)<.02)cort=true}if(cort)continue}
     const nx=-dz/l*.003*T_.mar,nz=dx/l*.003*T_.mar,y0a=ay+.0122,y0b=by+.0122,h=.022;const A=[ax+nx,az+nz],B=[bx+nx,bz+nz];
     Q.p.push(A[0],y0a,A[1],B[0],y0b,B[1],B[0],y0b+h,B[1],A[0],y0a,A[1],B[0],y0b+h,B[1],A[0],y0a+h,A[1]);const ru=l/.025;Q.u.push(0,0,ru,0,ru,1,0,0,ru,1,0,1);
     const np=Math.max(1,Math.round(l/.025));for(let k=0;k<=np;k++){const f=k/np;caja(.0016,h+.002,.0016,HIERRO,A[0]+(B[0]-A[0])*f,ay+(by-ay)*f+.0122,A[1]+(B[1]-A[1])*f,Math.atan2(dz,dx))}
     caja(l+.001,.0018,.003,HIERRO,(A[0]+B[0])/2,(ay+by)/2+.0122+h,(A[1]+B[1])/2,Math.atan2(dz,dx))}}
   const gq=new THREE.BufferGeometry();gq.setAttribute('position',new THREE.Float32BufferAttribute(Q.p,3));gq.setAttribute('uv',new THREE.Float32BufferAttribute(Q.u,2));gq.computeVertexNormals();const mm=new THREE.Mesh(gq,mt);mm.name='barandilla_paseo_baiona';G.add(mm)}
  // farolas: peana cuadrada de granito, columna oscura y el tubo de luz blanco con su remate
  const TUBO=M(0xf4f6f6,{emissive:0xdfe8ee,emissiveIntensity:.45,roughness:.3});
  for(const[x,z,y]of PB.farolas){caja(.011,.016,.011,GRA,x,y,z,0,true);pon(new THREE.CylinderGeometry(.0022,.0024,.06,8),HIERRO,x,y+.016+.03,z);pon(new THREE.CylinderGeometry(.0034,.0034,.026,10),TUBO,x,y+.076+.013,z);
   for(let k=0;k<4;k++)pon(new THREE.TorusGeometry(.0035,.0004,4,10),HIERRO,x,y+.08+k*.006,z,0);pon(new THREE.CylinderGeometry(.0036,.0034,.003,10),HIERRO,x,y+.104,z)}
  // mástiles blancos con banderas de colores (de países y regiones), como en el Paseo da Ribeira
  {const COLS=[['#c60b1e','#ffc400','#c60b1e'],['#ffffff','#0a6ab6','#ffffff'],['#002395','#ffffff','#ed2939'],['#009246','#ffffff','#ce2b37'],['#006847','#ffffff','#ce1126'],['#ffcd00','#003893','#ce1126'],['#3c3b6e','#ffffff','#b22234'],['#ffffff','#d52b1e','#ffffff'],['#007a3d','#fcd116','#007a3d'],['#74acdf','#ffffff','#74acdf'],['#000000','#dd0000','#ffce00'],['#ffffff','#e2001a','#ffffff'],['#0055a4','#ffffff','#0055a4']];
   const mats=COLS.map((c,i)=>{const cv=document.createElement('canvas');cv.width=96;cv.height=64;const g=cv.getContext('2d');const hz=i%3===2;c.forEach((col,k)=>{g.fillStyle=col;hz?g.fillRect(k*32,0,32,64):g.fillRect(0,k*21.4,96,21.4)});
    if(i===1){g.fillStyle='#0a6ab6';g.save();g.translate(48,32);g.rotate(-.55);g.fillRect(-60,-6,120,12);g.restore()}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.8})});
   const BL=M(0xf2f2ef,{roughness:.4,metalness:.3});
   PB.mastiles.forEach(([x,z,y],i)=>{const h=.11+.008*((i*7)%3);pon(new THREE.CylinderGeometry(.0008,.0012,h,6),BL,x,y+h/2,z);
    const g=new THREE.PlaneGeometry(.022,.014,6,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=(p.getX(k)+.011)/.022;p.setZ(k,Math.sin(u*5+i)*.0018*u)}g.computeVertexNormals();g.translate(.011,0,0);
    pon(g,mats[i%mats.length],x,y+h-.009,z,.6+((i*.37)%1)*.5)})}
  // árboles podados en bola en jardineras de granito, del lado de la calle
  {const HB=M(0x5f8f3a,{roughness:.95}),TRB=M(0x6c5a48,{roughness:1});for(const[x,z,y,ya]of PB.bolas){caja(.024,.008,.024,GRA,x,y,z,0,true);caja(.02,.0016,.02,M(0x4c3b2c),x,y+.008,z,0);
   if(arbPon(x,(ya??y)+.008,z,.017,.058,'fr'))continue;   // ya: cota ya aplanada (arbPon planta en la escena y el aplanado no lo mueve)
   pon(new THREE.CylinderGeometry(.0014,.0018,.035,6),TRB,x,y+.008+.0175,z);const c=new THREE.IcosahedronGeometry(.016,1);c.scale(1,.85,1);pon(c,HB,x,y+.052,z)}}
  // bancos largos de madera sobre patas de hierro, mirando al mar
  for(const[x,z,y,a]of PB.bancos){const ca=Math.cos(a),sa=Math.sin(a);for(const t of[-1,0,1])caja(.006,.006,.002,HIERRO,x-sa*t*.016,y+.0005,z+ca*t*.016,a);
   caja(.007,.0015,.04,MAD,x,y+.0065,z,a);caja(.0015,.006,.04,MAD,x-ca*.0035,y+.009,z-sa*.0035,a)}
  BYN2.paseoB=[(PB.losas||[]).length,PB.farolas.length,PB.mastiles.length,PB.bolas.length,PB.bancos.length]}
 // ================= el otro lado del paseo: las casas que dan al paseo y su acera (Street View jun 2026, ortofoto PNOA) =================
 // Avenida de Brasil: bloques de pisos de 6-8 plantas (enlucido crema, blanco o gris, bandas oscuras en los forjados,
 // miradores de aluminio blanco, bajos comerciales y tejado de teja a cuatro aguas) sobre acera de baldosa a cuadros rojos
 // y blancos; farolas fernandinas de tres brazos y árboles redondos. Rúa Elduayen: farolas fernandinas y terrazas con
 // sombrillas blancas delante de los bajos.
 if(D.frente){const FR=D.frente,FH=.075,HIERRO2=M(0x26292c,{roughness:.55,metalness:.5}),LUZ=M(0xfff6e0,{emissive:0xffe9b8,emissiveIntensity:.5,roughness:.3});
  // atlas: 0 bajos comerciales, 1 ventanas con persiana, 2 puerta de balcón con barandilla, 3 mirador de aluminio blanco
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const g=cv.getContext('2d');g.fillStyle='#f4f2ee';g.fillRect(0,0,512,256);
  const vid=(x,y,w,h)=>{g.fillStyle='#3d4a55';g.fillRect(x,y,w,h);g.fillStyle='rgba(190,210,225,.35)';g.fillRect(x+2,y+2,w*.45,h-4)};
  {const x=0,y=0;g.fillStyle='#d9d4ca';g.fillRect(x,y,256,128);vid(x+14,y+30,100,92);vid(x+142,y+30,100,92);
   const cs=['#b5302a','#2f6c9a','#3d7d43','#2b2b2b','#c47a1e'];g.fillStyle=cs[1];g.fillRect(x+14,y+12,100,14);g.fillStyle=cs[0];g.fillRect(x+142,y+12,100,14);g.fillStyle='#8c8780';g.fillRect(x+122,y,12,128)}
  {const x=256,y=0;for(const wx of[40,150]){g.fillStyle='#cfcac2';g.fillRect(x+wx-6,y+26,78,88);g.fillStyle='#fafafa';g.fillRect(x+wx-3,y+29,72,82);vid(x+wx+2,y+44,62,64);g.fillStyle='#e8e6e2';g.fillRect(x+wx+2,y+30,62,14)}}
  {const x=0,y=128;g.fillStyle='#fafafa';g.fillRect(x+70,y+14,116,110);vid(x+76,y+20,104,100);g.strokeStyle='#33373b';g.lineWidth=4;g.strokeRect(x+60,y+76,136,48);
   for(let k=0;k<11;k++){g.beginPath();g.moveTo(x+64+k*12.6,y+78);g.lineTo(x+64+k*12.6,y+122);g.stroke()}}
  {const x=256,y=128;g.fillStyle='#fbfbfb';g.fillRect(x,y,256,128);for(let k=0;k<4;k++)vid(x+8+k*62,y+18,52,70);g.fillStyle='#e9e9e9';g.fillRect(x,y+96,256,32)}
  const tx_=new THREE.CanvasTexture(cv);tx_.colorSpace=THREE.SRGBColorSpace;tx_.anisotropy=4;const mF=new THREE.MeshStandardMaterial({map:tx_,vertexColors:true,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const TL=k=>{const c=k%2,r=k>>1;return[c/2,1-(r+1)/2,(c+1)/2,1-r/2]};const QB={p:[],u:[],c:[]};
  const PAL=[[1,.94,.8],[1,1,.98],[.86,.87,.87],[.98,.9,.78],[.93,.93,.9]],BANDA=[M(0x7a4a36),M(0x8e8d88),M(0x6a6560)];
  const MUROS=PAL.map(c=>M(new THREE.Color(c[0]*.86,c[1]*.84,c[2]*.8),{roughness:.9}));
  const hip=(L,Dp,h)=>{const a=L/2,b=Dp/2,r=Math.max(0,a-b),P_=[-a,0,-b,a,0,-b,a,0,b,-a,0,b,-r,h,0,r,h,0],I=[0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0];const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));gg.setIndex(I);return gg.toNonIndexed()};
  const ac={p:[],u:[]};let nb_=0;
  for(const[tipo,x0,z0,x1,z1,yb,pl,sd,nx,nz,fondo,yt,nuevo]of(window.__BNU_ON?[]:FR.bloques)){let ax=x0,az=z0,bx=x1,bz=z1;if((bx-ax)*nz+(bz-az)*(-nx)<0){[ax,bx]=[bx,ax];[az,bz]=[bz,az]}
   const L_=Math.hypot(bx-ax,bz-az),tx=(bx-ax)/L_,tz=(bz-az)/L_,ang=Math.atan2(tz,tx),cxm=(ax+bx)/2,czm=(az+bz)/2;let s_=Math.floor(sd*1e5)+5;const r_=()=>(s_=(s_*16807)%2147483647)/2147483647;
   const pi=Math.floor(r_()*PAL.length),col=PAL[pi],nbay=Math.max(2,Math.round(L_/.045)),bw=L_/nbay,mir=r_()<.75,bal=r_()<.5,band=r_()<.6?BANDA[Math.floor(r_()*3)]:null;nb_++;
   const hT=nuevo?pl*FH:Math.max(FH*2,yt-yb);const plv=Math.max(2,Math.round(hT/FH));
   if(nuevo){// cuerpo del bloque nuevo y su tejado de teja a cuatro aguas
    pon(new THREE.BoxGeometry(L_,hT,fondo),MUROS[pi],cxm-nx*fondo/2,yb+hT/2-.01,czm-nz*fondo/2,ang,true);
    pon(hip(L_+.01,fondo+.01,.045),TEJ,cxm-nx*fondo/2,yb+hT-.01,czm-nz*fondo/2,ang,true)}
   const P=(f,o)=>[ax+tx*bw*f+nx*o,az+tz*bw*f+nz*o];
   for(let j=0;j<nbay;j++)for(let k=0;k<plv;k++){const y0=yb+k*FH,y1=y0+FH;
    if(k>0&&mir&&j%2===1){// mirador que sale de la fachada
     const[gax,gaz]=P(j+.08,.012),[gbx,gbz]=P(j+.92,.012),[sax,saz]=P(j+.08,.002),[sbx,sbz]=P(j+.92,.002);const[u0,v0,u1,v1]=TL(3);
     cuadro(QB,gax,gaz,gbx,gbz,y0+.004,y1,u0,v0,u1,v1,[1,1,1]);cuadro(QB,sax,saz,gax,gaz,y0+.004,y1,u0,v0,u0+.03,v1,[1,1,1]);cuadro(QB,gbx,gbz,sbx,sbz,y0+.004,y1,u0,v0,u0+.03,v1,[1,1,1]);continue}
    const t=k===0?0:(bal&&j%2===0&&k>1?2:1);const[pax,paz]=P(j,.0022),[pbx,pbz]=P(j+1,.0022);const[u0,v0,u1,v1]=TL(t);cuadro(QB,pax,paz,pbx,pbz,y0,y1,u0,v0,u1,v1,t===0?[1,1,1]:col)}
   if(band)for(let k=1;k<plv;k++)caja(L_,.0045,.005,band,cxm+nx*.003,yb+k*FH-.002,czm+nz*.003,ang);
   caja(L_+.002,.005,.008,BLA,cxm+nx*.003,yb+FH-.003,czm+nz*.003,ang);                                    // marquesina sobre los bajos
   // acera de baldosa a cuadros rojos y blancos delante del bloque
   const w=.045,[a1x,a1z]=[ax+nx*.002,az+nz*.002],[b1x,b1z]=[bx+nx*.002,bz+nz*.002],[a2x,a2z]=[ax+nx*w,az+nz*w],[b2x,b2z]=[bx+nx*w,bz+nz*w],y=yb+.0016,ru=L_/.02,rv=w/.02;
   ac.p.push(a1x,y,a1z,b1x,y,b1z,b2x,y,b2z,a1x,y,a1z,b2x,y,b2z,a2x,y,a2z);ac.u.push(0,0,ru,0,ru,rv,0,0,ru,rv,0,rv)}
  if(QB.p.length){const gq=new THREE.BufferGeometry();gq.setAttribute('position',new THREE.Float32BufferAttribute(QB.p,3));gq.setAttribute('uv',new THREE.Float32BufferAttribute(QB.u,2));gq.setAttribute('color',new THREE.Float32BufferAttribute(QB.c,3));gq.computeVertexNormals();
   const mm=new THREE.Mesh(gq,mF);mm.name='fachadas_avenida_brasil';mm.receiveShadow=true;G.add(mm)}
  if(ac.p.length){const c2=document.createElement('canvas');c2.width=c2.height=64;const q=c2.getContext('2d');q.fillStyle='#ece6dc';q.fillRect(0,0,64,64);q.fillStyle='#a8473b';q.fillRect(0,0,32,32);q.fillRect(32,32,32,32);
   const t2=new THREE.CanvasTexture(c2);t2.colorSpace=THREE.SRGBColorSpace;t2.wrapS=t2.wrapT=THREE.RepeatWrapping;t2.anisotropy=4;
   const gq=new THREE.BufferGeometry();gq.setAttribute('position',new THREE.Float32BufferAttribute(ac.p,3));gq.setAttribute('uv',new THREE.Float32BufferAttribute(ac.u,2));gq.computeVertexNormals();
   const mm=new THREE.Mesh(gq,new THREE.MeshStandardMaterial({map:t2,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));mm.name='acera_cuadros_avenida_brasil';mm.receiveShadow=true;G.add(mm)}
  // farolas fernandinas de hierro: peana, fuste con anillos, tres brazos con su farol
  for(const[x,z,y]of(window.__BNU_ON?[]:FR.farolas)){caja(.007,.008,.007,HIERRO2,x,y,z);pon(new THREE.CylinderGeometry(.0016,.0024,.05,8),HIERRO2,x,y+.008+.025,z);
   pon(new THREE.CylinderGeometry(.0028,.0028,.003,8),HIERRO2,x,y+.02,z);pon(new THREE.SphereGeometry(.0024,8,6),HIERRO2,x,y+.059,z);
   for(let q=0;q<3;q++){const a_=q*2.094+.4,ex=Math.cos(a_)*.009,ez=Math.sin(a_)*.009;caja(.009,.0011,.0011,HIERRO2,x+ex/2,y+.057,z+ez/2,-a_);
    pon(new THREE.CylinderGeometry(.0026,.0016,.0065,6),LUZ,x+ex,y+.063,z+ez);pon(new THREE.ConeGeometry(.003,.003,6),HIERRO2,x+ex,y+.0675,z+ez)}}
  // terrazas con sombrillas blancas, mesas y sillas
  {const SOM=M(0xf6f4ee,{roughness:.8,side:THREE.DoubleSide}),MES=M(0xdcdcd8,{roughness:.6,metalness:.2}),SIL=M(0x6b6f72,{roughness:.6,metalness:.3});
   for(const[x,z,y,a_,n]of(window.__BNU_ON?[]:FR.terrazas)){const c=Math.cos(a_),s2=Math.sin(a_);for(let q=0;q<n;q++){const o=(q-(n-1)/2)*.03,px=x+c*o,pz=z+s2*o;
    pon(new THREE.CylinderGeometry(.0006,.0006,.03,5),MES,px,y+.015,pz);pon(new THREE.ConeGeometry(.016,.006,8,1,true),SOM,px,y+.031,pz);
    pon(new THREE.CylinderGeometry(.0045,.0045,.001,10),MES,px+c*.008,y+.0095,pz+s2*.008);pon(new THREE.CylinderGeometry(.0006,.0006,.009,5),MES,px+c*.008,y+.0045,pz+s2*.008);
    for(const e of[-1,1])caja(.004,.0055,.004,SIL,px+c*.008-s2*e*.007,y,pz+s2*.008+c*e*.007,a_)}}}
  // árboles redondos en alcorque en la acera de la Avenida de Brasil
  {const HB=M(0x4f7d34,{roughness:.95}),TRB=M(0x6c5a48,{roughness:1});for(const[x,z,y]of(window.__BNU_ON?[]:FR.arboles)){caja(.012,.001,.012,GRAO,x,y,z);
   if(arbPon(x,y,z,.014,.053,'fr'))continue;pon(new THREE.CylinderGeometry(.0012,.0016,.03,6),TRB,x,y+.015,z);const c=new THREE.IcosahedronGeometry(.013,1);c.scale(1,.9,1);pon(c,HB,x,y+.04,z)}}
  // pasarela del paseo al puerto deportivo: tablero de madera estrecho sobre pilotes, barandilla blanca con cable y faroles
  // bajos; se quita el pantalán ancho que el juego tenía en su sitio
  if(FR.pasarela){const{a:A_,b:B_,medio}=FR.pasarela,dx=B_[0]-A_[0],dz=B_[1]-A_[1],L_=Math.hypot(dx,dz),ux=dx/L_,uz=dz/L_,nx=-uz,nz=ux,ang=Math.atan2(uz,ux);
   {const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
    root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^muelle/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;const mw=o.matrixWorld,I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
     for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
      const mx=(a.x+b.x+c.x)/3-A_[0],mz=(a.z+b.z+c.z)/3-A_[1],s_=mx*ux+mz*uz,d_=mx*nx+mz*nz;if(Math.abs(d_)<medio+.004&&s_>-.01&&s_<L_+.004){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
     if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});BYN2.pasarelaQuita=k}
   const cv=document.createElement('canvas');cv.width=64;cv.height=256;const q=cv.getContext('2d');for(let i=0;i<16;i++){const v=150+((i*37)%30);q.fillStyle=`rgb(${v},${v-35},${v-75})`;q.fillRect(0,i*16,64,15);q.fillStyle='rgba(60,40,20,.5)';q.fillRect(0,i*16+15,64,1)}
   const tw=new THREE.CanvasTexture(cv);tw.colorSpace=THREE.SRGBColorSpace;tw.wrapS=tw.wrapT=THREE.RepeatWrapping;tw.anisotropy=4;
   const W_=.028,yA=.032,yB=.024,yAt=f=>f<.85?yA:yA+(yB-yA)*(f-.85)/.15;const N=40,p=[],u=[];
   for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N;const x0=A_[0]+dx*f0,z0=A_[1]+dz*f0,x1=A_[0]+dx*f1,z1=A_[1]+dz*f1,y0=yAt(f0),y1=yAt(f1),h=W_/2;
    p.push(x0+nx*h,y0,z0+nz*h,x1+nx*h,y1,z1+nz*h,x1-nx*h,y1,z1-nz*h,x0+nx*h,y0,z0+nz*h,x1-nx*h,y1,z1-nz*h,x0-nx*h,y0,z0-nz*h);
    const v0=f0*L_/.03,v1=f1*L_/.03;u.push(0,v0,0,v1,1,v1,0,v0,1,v1,1,v0);
    caja(.004,.003,L_/N+.0005,MADO,(x0+x1)/2+nx*h,(y0+y1)/2-.003,(z0+z1)/2+nz*h,ang+Math.PI/2);caja(.004,.003,L_/N+.0005,MADO,(x0+x1)/2-nx*h,(y0+y1)/2-.003,(z0+z1)/2-nz*h,ang+Math.PI/2)}
   const gd=new THREE.BufferGeometry();gd.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gd.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));gd.computeVertexNormals();
   const md=new THREE.Mesh(gd,new THREE.MeshStandardMaterial({map:tw,roughness:.9,side:THREE.DoubleSide}));md.name='pasarela_puerto_baiona';md.receiveShadow=true;G.add(md);try{gd.computeBoundsTree&&gd.computeBoundsTree()}catch(e){}if(typeof GROUND!=='undefined')GROUND.push(md);
   const BLP=M(0xf3f3f0,{roughness:.5,metalness:.25}),PIL=M(0x3a3632,{roughness:.9});const np_=Math.round(L_/.022);
   for(let k=0;k<=np_;k++){const f=k/np_,x=A_[0]+dx*f,z=A_[1]+dz*f,y=yAt(f);for(const e of[-1,1]){caja(.0016,.014,.0016,BLP,x+nx*e*.0135,y,z+nz*e*.0135,ang);if(k%3===0)pon(new THREE.CylinderGeometry(.0022,.0022,y+.09,6),PIL,x+nx*e*.011,(y-.09)/2,z+nz*e*.011)}
    if(k%12===6){caja(.003,.009,.003,BLP,x+nx*.0135,y+.014,z+nz*.0135,ang);pon(new THREE.CylinderGeometry(.0018,.0018,.003,8),LUZ,x+nx*.0135,y+.0245,z+nz*.0135)}}
   for(const e of[-1,1])for(const hy of[.014,.008]){const N2=8;for(let i=0;i<N2;i++){const f0=i/N2,f1=(i+1)/N2,xm=A_[0]+dx*(f0+f1)/2+nx*e*.0135,zm=A_[1]+dz*(f0+f1)/2+nz*e*.0135,ym=(yAt(f0)+yAt(f1))/2+hy;
    caja(L_/N2+.001,hy>.01?.0018:.0007,hy>.01?.0024:.0007,BLP,xm,ym,zm,ang)}}}
  BYN2.frente=[nb_,FR.farolas.length,FR.terrazas.length,FR.arboles.length]}
 // ================= playas de Monterreal: Ribeira, Cuncheira (de cantos rodados), Barbeira y Os Frades, y sus accesos =================
 if(D.praiasM){const PM=D.praiasM;
  // la Cuncheira: la arena se cubre de cantos (suelo de guijarro gris y beige) y encima los cantos sueltos
  const Cu=PM.cuncheira;if(Cu){const[rx0,rz0,rx1,rz1]=Cu.rect,pos=[],a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();root.updateMatrixWorld(true);
   root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^playa/.test(o.name))return;const g=o.geometry,p=g.attributes.position;if(!p)return;const ix=g.index,cnt=ix?ix.count:p.count,mw=o.matrixWorld;
    for(let t=0;t+2<cnt;t+=3){a.fromBufferAttribute(p,ix?ix.getX(t):t).applyMatrix4(mw);if(a.x<rx0-.05||a.x>rx1+.05||a.z<rz0-.05||a.z>rz1+.05)continue;b.fromBufferAttribute(p,ix?ix.getX(t+1):t+1).applyMatrix4(mw);c.fromBufferAttribute(p,ix?ix.getX(t+2):t+2).applyMatrix4(mw);
     const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(mx<rx0-.01||mx>rx1+.01||mz<rz0-.01||mz>rz1+.01)continue;pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)}});
   if(pos.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();
    const mt=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide});
    mt.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vWc;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWc=(modelMatrix*vec4(transformed,1.)).xyz;');
     sh.fragmentShader='varying vec3 vWc;\nvec2 hC(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {vec2 q=vWc.xz*260.;vec2 i=floor(q),f=fract(q);float d1=8.,d2=8.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));vec2 r=o+hC(i+o)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+o;}else if(d<d2)d2=d;}
       float h=hC(id).x,borde=smoothstep(.0,.12,sqrt(d2)-sqrt(d1));vec3 g=mix(vec3(.58,.57,.54),vec3(.74,.69,.6),h)*(.85+.25*hC(id+3.).y);g*=mix(.55,1.,borde);
       float moj=1.-smoothstep(.0,.03,vWc.y);diffuseColor.rgb=mix(g,g*.62,moj);}`)};
    mt.customProgramCacheKey=()=>'byn2cantos';const mm=new THREE.Mesh(g,mt);mm.name='cuncheira_cantos_suelo';mm.receiveShadow=true;G.add(mm)}
   if(Cu.cantos&&Cu.cantos.length){const g0=new THREE.IcosahedronGeometry(1,LT?0:1);const mb=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85});const im=new THREE.InstancedMesh(g0,mb,Cu.cantos.length);im.name='cuncheira_cantos';
    const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),cc=new THREE.Color();
    Cu.cantos.forEach(([x,z,y,r,s_],i)=>{e.set(s_*1.3,s_*6.28,s_*.7);q.setFromEuler(e);sc.set(r*.62*(1.1+s_*.4),r*.26,r*.62*(1.25-s_*.3));ps.set(x,y+r*.06,z);mt.compose(ps,q,sc);im.setMatrixAt(i,mt);
     const t=.34+.2*((s_*7.3)%1);cc.setRGB(t*1.03,t,t*(s_<.4?.85:.95));im.setColorAt(i,cc)});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=!LT;im.receiveShadow=true;G.add(im);BYN2.cantos=Cu.cantos.length}}
  // Os Frades: arena gruesa cerrada por bolos de granito
  if(PM.frades&&PM.frades.bolos)for(const[x,z,y,r,s_]of PM.frades.bolos)bolo(x,y,z,r,s_,s_<.5?GRA2:GRA);
  // accesos: escaleiras de granito con pasamanos (rampa en Os Frades), ducha y letrero con el nombre de la playa
  const ACE=M(0x8f969b,{roughness:.4,metalness:.5});let nAcc=0;
  for(const[k,P]of Object.entries(PM))for(const[wx,wz,yw,ax,az,yb,rampa]of P.accesos||[]){nAcc++;
   const dx=ax-wx,dz=az-wz,L=Math.hypot(dx,dz)||1e-4,ang=Math.atan2(dz,dx),dy=Math.max(0,yw-yb),n=Math.max(3,Math.ceil(dy/(rampa?.002:.006)));
   for(let i=0;i<n;i++){const f=(i+.5)/n,px=wx+dx*f,pz=wz+dz*f,top=yw-dy*(i+1)/n;caja(L/n+.0008,Math.max(.002,top-yb+.003),.026,rampa?GRAV:(i%2?GRA:GRAV),px,yb-.003,pz,ang,true)}
   // pasamanos de acero a los dos lados
   for(const sv of[-1,1]){const ox=-Math.sin(ang)*.014*sv,oz=Math.cos(ang)*.014*sv;const np=Math.max(2,Math.round(L/.03));
    for(let i=0;i<=np;i++){const f=i/np;pon(new THREE.CylinderGeometry(.0006,.0006,.014,4),ACE,wx+dx*f+ox,yw-dy*f+.007,wz+dz*f+oz)}
    const l3=Math.hypot(L,dy),g=new THREE.CylinderGeometry(.0007,.0007,l3,4);g.rotateZ(Math.PI/2);g.rotateZ(Math.atan2(-dy,L));pon(g,ACE,(wx+ax)/2+ox,(yw+yb)/2+.014,(wz+az)/2+oz,ang)}
   // ducha y lavapiés al pie, y el letrero arriba
   {const px=ax+Math.cos(ang+1.57)*.03,pz=az+Math.sin(ang+1.57)*.03;caja(.012,.002,.012,GRA,px,yb,pz,ang,true);pon(new THREE.CylinderGeometry(.0012,.0012,.04,6),ACE,px,yb+.02,pz);caja(.008,.0015,.003,ACE,px+Math.cos(ang)*.003,yb+.04,pz+Math.sin(ang)*.003,ang)}
   {const px=wx-Math.cos(ang+1.57)*.025,pz=wz-Math.sin(ang+1.57)*.025;pon(new THREE.CylinderGeometry(.0009,.0009,.035,5),ACE,px,yw+.0175,pz);
    const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#1d5f9e';g.fillRect(0,0,256,96);g.fillStyle='#fff';g.font='700 26px system-ui,sans-serif';g.textAlign='center';
    const nm=P.nombre.replace('Praia ','');g.fillText('PRAIA',128,38);g.font='700 30px system-ui,sans-serif';g.fillText(nm.toUpperCase().replace('DA ','').replace('DOS ','OS '),128,78);
    const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(.026,.01);pl.rotateY(-Math.PI/2);pon(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.6,side:THREE.DoubleSide}),px,yw+.032,pz,ang)}}
  BYN2.accesos=nAcc}
 // ================= zona B5: Camping Praia de Baiona detrás de la duna de la Ladeira =================
 if(D.camping){const K=D.camping,[x0,z0,x1,z1]=K.rect,y0=K.y,cxm=(x0+x1)/2,czm=(z0+z1)/2,SEB=M(0x3d6b34,{roughness:1}),GRV=M(0xbdb3a0,{roughness:1});
  // seto alrededor (con hueco en la entrada) y calles interiores de jabre
  const[ex,ez,ey,ea]=K.entrada;
  const lado=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/.05));for(let i=0;i<n;i++){const f0=i/n,f1=(i+1)/n,px=ax+(bx-ax)*(f0+f1)/2,pz=az+(bz-az)*(f0+f1)/2;if(Math.hypot(px-ex,pz-ez)<.04)continue;caja(l/n+.001,.018,.008,SEB,px,y0-.003,pz,Math.atan2(bz-az,bx-ax),true)}};
  lado(x0,z0,x1,z0);lado(x1,z0,x1,z1);lado(x1,z1,x0,z1);lado(x0,z1,x0,z0);
  for(let z=z0+.02;z<z1-.02;z+=.085)caja(x1-x0-.03,.0015,.016,GRV,cxm,y0-.0005,z,0);
  caja(.016,.0015,z1-z0-.03,GRV,cxm,y0-.0005,czm,0);
  // tiendas de campaña: canadienses de colores y alguna iglú
  const TCOL=[0xe8622c,0x2f7fd0,0x3f9a4a,0xf2c230,0xb8282a,0x6e4aa8].map(c=>M(c,{roughness:.75}));
  for(const[x,z,y,a,c,iglu]of K.tiendas){if(iglu){const g=new THREE.SphereGeometry(.016,10,6,0,Math.PI*2,0,Math.PI/2);g.scale(1,1.25,1);pon(g,TCOL[c],x,y,z,a)}
   else{pon(tejado(.03,.04,.026),TCOL[c],x,y,z,a);const[px,pz]=[x+Math.cos(a)*.021,z+Math.sin(a)*.021];caja(.001,.012,.008,M(0x22252a),px,y,pz,a)}}
  // caravanas y autocaravanas: blancas, con su franja de color, ventanas y la rueda
  const CB=M(0xf3f1ea,{roughness:.6}),FR=[M(0x2f6aa8),M(0xb8282a),M(0x6b7d4a)],VEN=M(0x2a3540,{roughness:.2,metalness:.3});
  for(const[x,z,y,a,auto]of K.caravanas){const L=LOC(x,z,a),l=auto?.085:.07;caja(l,.042,.028,CB,x,y+.008,z,a,true);{const[px,pz]=L(0,0);caja(l+.001,.004,.029,FR[Math.abs(Math.round(x*97))%3],px,y+.02,pz,a)}
   {const[px,pz]=L(.01,0);caja(l*.6,.009,.0295,VEN,px,y+.034,pz,a)}
   if(auto){const[px,pz]=L(l/2-.004,0);caja(.014,.026,.027,CB,px+Math.cos(a)*.007,y+.008,pz+Math.sin(a)*.007,a,true);caja(.004,.014,.024,VEN,px+Math.cos(a)*.014,y+.02,pz+Math.sin(a)*.014,a)}
   else{const[px,pz]=L(l/2+.012,0);caja(.022,.002,.002,NEG,px,y+.008,pz,a)}
   for(const sv of[-1,1]){const[px,pz]=L(0,sv*.0145);const g=new THREE.CylinderGeometry(.007,.007,.004,10);g.rotateX(Math.PI/2);pon(g,M(0x1b1d20,{roughness:.8}),px,y+.007,pz,a+Math.PI/2)}
   // toldo de rayas en algunas
   if(Math.abs(x*53)%1<.4){const[px,pz]=L(0,.032);caja(l*.7,.002,.03,FR[1],px,y+.044,pz,a);for(const su of[-1,1]){const[qx,qz]=L(su*l*.33,.046);pon(new THREE.CylinderGeometry(.0006,.0006,.044,4),NEG,qx,y+.022,qz)}}}
  // pinos: tronco alto y copa en parasol
  for(const[x,z,y,k]of K.pinos){if(arbPon(x,y,z,.032*k,.14*k,'pi'))continue;pon(new THREE.CylinderGeometry(.0018*k,.003*k,.11*k,6),M(0x6b5240,{roughness:1}),x,y+.055*k,z);
   const c=new THREE.SphereGeometry(.03*k,8,5);c.scale(1,.42,1);pon(c,M(0x2f5a2e,{roughness:1}),x,y+.115*k,z);const c2=new THREE.SphereGeometry(.022*k,7,4);c2.scale(1,.5,1);pon(c2,M(0x38663a,{roughness:1}),x+.012*k,y+.128*k,z-.006*k)}
  // recepción junto a la entrada, con su letrero, y la barrera roja y blanca
  {const ca=Math.cos(ea),sa=Math.sin(ea),Lr=(u,v)=>[ex+u*ca-v*sa,ez+u*sa+v*ca],[rx,rz]=Lr(-.045,.05);caja(.04,.05,.06,BLA,rx,ey,rz,ea,true);pon(tejado(.046,.066,.016),TEJ,rx,ey+.05,rz,ea+Math.PI/2,true);
   const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#1f5a3a';g.fillRect(0,0,512,96);g.fillStyle='#ffffff';g.font='700 40px system-ui,sans-serif';g.textAlign='center';g.fillText('⛺ CAMPING',256,44);g.font='600 26px system-ui,sans-serif';g.fillText('PRAIA DE BAIONA',256,82);
   const tc=new THREE.CanvasTexture(cv);tc.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.PlaneGeometry(.05,.0095);pl.rotateY(Math.PI/2);const[sx,sz]=Lr(-.024,.05);pon(pl,new THREE.MeshStandardMaterial({map:tc,roughness:.6}),sx,ey+.042,sz,ea);
   const[bx,bz]=Lr(.004,-.025);pon(new THREE.BoxGeometry(.006,.014,.006),ROJ,bx,ey+.007,bz);const[mx,mz]=Lr(.004,0);caja(.002,.002,.05,BLA,mx,ey+.013,mz,ea);for(let i=-2;i<=2;i+=2){const[qx,qz]=Lr(.004,i*.01);caja(.0022,.0022,.008,ROJ,qx,ey+.013,qz,ea)}}
  BYN2.camping=[K.tiendas.length,K.caravanas.length,K.pinos.length]}
 if(QF.p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(QF.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(QF.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mFv);mm.name='forja_baiona';mm.receiveShadow=true;G.add(mm)}
 // ---------- juntar por material ----------
 const junta=(P_,nombre,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT&&mat.visible!==false;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}}};
 junta(PARTS,'piezas_baiona2',false);
 root.add(G);junta(SOLID,'piezas_baiona2_solidas',true);
 BYN2.G=G;BYN2.ms=Math.round(performance.now()-t0);
 if(D.paseoB&&D.paseoB.plano&&!/[?&]plano=0/.test(location.search)){const t1=performance.now();const va=()=>{if(!root.parent)return;
   const n=root.children.filter(c=>c.name==='baiona_detalle').length;if(n<2&&performance.now()-t1<9000){setTimeout(va,400);return}try{byn2Plano(root,D.paseoB.plano)}catch(e){console.warn('baiona2 plano',e);BYN2.err='plano '+e}};va()}}
// El paseo y su calle, llanos: la malla de la zona bajaba en rampa desde las casas hasta el muro. Se aplica una sola vez
// a todo lo que cuelga de la zona (suelo, edificios, tejados, pieles, árboles, mobiliario) el campo de desplazamientos
// horneado (baiona_plano_hornear.py); los edificios bajan con su calle. Con ?plano=0 no se aplica.
function byn2Plano(root,P){const W=P.nx,H=P.nz,F=new Float32Array(W*H);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const r of P.f){const j=r[0],i0=r[1];for(let k=2;k<r.length;k++)F[j*W+i0+k-2]=r[k]*1e-4}
 const ex=P.x0,ez=P.z0,R=P.res;const del=(x,z)=>{const fx=(x-ex)*R-.5,fz=(z-ez)*R-.5,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=W-1||j>=H-1)return 0;
  const u=fx-i,v=fz-j,k=j*W+i;return (F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+W]*(1-u)+F[k+W+1]*u)*v};
 const bx0=ex,bx1=ex+W/R,bz0=ez,bz1=ez+H/R;root.updateMatrixWorld(true);
 const uso=new Map();root.traverse(o=>{if(o.isMesh&&o.geometry)uso.set(o.geometry,(uso.get(o.geometry)||0)+1)});
 const V=new THREE.Vector3(),Mi=new THREE.Matrix4(),M4=new THREE.Matrix4(),bb=new THREE.Box3();let nv=0,no=0,ni=0;const mover=[];
 root.traverse(o=>{if(!o.isMesh||!o.geometry||o.userData.plano)return;const g=o.geometry;if(!g.attributes.position)return;
  if(!g.boundingBox)g.computeBoundingBox();bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bb.max.x<bx0||bb.min.x>bx1||bb.max.z<bz0||bb.min.z>bz1)return;
  if(/^(agua|barco|mar_|ola)/.test(o.name))return;o.userData.plano=1;
  if(o.isInstancedMesh){Mi.copy(o.matrixWorld).invert();let c=0;for(let k=0;k<o.count;k++){o.getMatrixAt(k,M4);V.setFromMatrixPosition(M4).applyMatrix4(o.matrixWorld);const d=del(V.x,V.z);if(!d)continue;V.y+=d;V.applyMatrix4(Mi);M4.elements[12]=V.x;M4.elements[13]=V.y;M4.elements[14]=V.z;o.setMatrixAt(k,M4);c++}
   if(c){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere&&o.computeBoundingSphere();o.boundingBox=null;ni+=c}return}
  if(uso.get(g)>1){o.getWorldPosition(V);const d=del(V.x,V.z);if(d)mover.push([o,d]);return}
  const p=g.attributes.position;Mi.copy(o.matrixWorld).invert();let c=0;
  for(let k=0;k<p.count;k++){V.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld);const d=del(V.x,V.z);if(!d)continue;V.y+=d;V.applyMatrix4(Mi);p.setXYZ(k,V.x,V.y,V.z);c++}
  if(c){p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();delete o.userData.bbw;if(g.boundsTree&&g.computeBoundsTree)try{g.computeBoundsTree()}catch(e){}nv+=c;no++}});
 for(const[o,d]of mover){const sy=o.parent?o.parent.getWorldScale(V).y:1;o.position.y+=d/(sy||1);o.updateMatrixWorld(true);delete o.userData.bbw}
 if(typeof SMC!=='undefined'){SMC.m.clear()}BYN2.plano=[no,nv,ni,mover.length]}
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(BYN2.off||typeof DESTINOS==='undefined'||DESTINOS.some(d=>/Virxe da Rocha/.test(d[0])))return;
 const f=()=>{const d=BYN2.datos;if(!d){setTimeout(f,4000);return}const L=[];
  if(d.virxe)L.push(['📸 Virxe da Rocha (Monte Sansón, Baiona)',d.virxe[0],d.virxe[1]]);
  if(d.marta)L.push(['⛪ Capela de Santa Marta (Baiona)',d.marta[0],d.marta[1]]);
  if(d.trindade)L.push(['✝️ Cruceiro da Trindade (Baiona)',d.trindade[0],d.trindade[1]]);
  const sg=d.singulares||{};if(sg.mendoza)L.push(['🏨 Pazo de Mendoza (Baiona)',sg.mendoza.x,sg.mendoza.z]);if(sg.navegacion)L.push(['⚓ Casa da Navegación (Baiona)',sg.navegacion.x,sg.navegacion.z]);if(sg.anunciada)L.push(['⛪ Igrexa da Anunciada (Baiona)',sg.anunciada.x,sg.anunciada.z]);if(sg.liberata)L.push(['⛪ Capela de Santa Liberata (Baiona)',sg.liberata.x,sg.liberata.z]);if(sg.pabellon)L.push(['🏀 Pavillón Municipal (Baiona)',sg.pabellon.x,sg.pabellon.z]);if(sg.covaterrena)L.push(['🏫 CPI Cova Terreña (Baiona)',sg.covaterrena.x,sg.covaterrena.z]);
  if(d.praiasM)for(const P of Object.values(d.praiasM))L.push(['🏖️ '+P.nombre+' (Baiona)',P.cen[0],P.cen[1]]);
  if(d.camping)L.push(['⛺ Camping Praia de Baiona',(d.camping.rect[0]+d.camping.rect[2])/2,(d.camping.rect[1]+d.camping.rect[3])/2]);
  const la=(d.praias||[]).slice().sort((a,b)=>b.area-a.area)[0];if(la)L.push(['🏖️ Praia da Ladeira (Baiona)',la.cen[0],la.cen[1]]);
  DESTINOS.push(...L)};
 fetch('baiona2_detalle.json').then(x=>x.json()).then(d=>{BYN2.datos=BYN2.datos||d;f()}).catch(()=>{})}catch(e){}},6000);
// ---------- fin de baiona2.js
