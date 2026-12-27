// ---------- Monte do Castro, zona 1 (castro1.js) ----------
// Cumbre y fortaleza, como es hoy (OpenStreetMap y la ortofoto solo como referencia; la geometría es propia):
// · Las murallas pasan a la planta real: el recinto alto en estrella con sus baluartes, el recinto bajo, la muralla
//   exterior del oeste, el hornabeque del norte y el lienzo del este (castro.js las levanta con talud, adarve y pretil).
// · Puertas Norte y Sur del recinto alto y la poterna del recinto bajo, con arco de granito.
// · El interior con su suelo de sauló y los céspedes donde están; el estanque central con el monumento al Empuxe Vigués
//   (barco de piedra con tres atletas que levantan el escudo de Vigo); la Polvoreira; los muretes de la plaza norte;
//   el cruceiro, la «Muller pensando», el Lugar da Memoria, la placa del asedio de 1719, los paneles de los barcos
//   ingleses, catalejos en los miradores, bancos y la boca de las galerías.
// · Las anclas de Rande se van a su sitio de verdad, fuera del recinto, al norte (la zona 2 las terminará).
// Datos (coordenadas del juego): fuente/herramientas/castro1_hornear.py a partir de castro_osm.json (© colaboradores de OSM).
const C1D={"U":[[86.1703,26.6292],[85.9719,27.3089],[85.9479,27.3591],[85.866,27.4649],[85.8354,27.3312],[85.744,27.3616],[85.784,27.5708],[85.5499,27.8711],[85.6836,27.9571],[85.6738,28.344],[85.6056,28.3551],[85.5824,28.3743],[85.5479,28.3954],[85.5354,28.4437],[85.5459,28.4728],[85.5679,28.5],[85.5557,28.5328],[85.5212,28.5539],[85.4973,28.604],[85.5079,28.6331],[85.5189,28.6467],[85.6326,28.6281],[85.6589,28.4851],[86.0117,28.412],[86.02,28.5339],[86.1897,28.537],[86.1909,28.4906],[86.2172,28.3476],[86.1051,28.3043],[86.3878,27.8727],[86.4772,27.9198],[86.6972,27.7297],[86.5423,27.5855],[86.4388,27.6486],[86.191,27.1498],[86.2828,27.104],[86.2385,26.618]],"L":[[85.1852,28.8554],[85.3714,29.5493],[85.3824,29.5629],[85.4047,29.5746],[85.4274,29.5709],[85.5066,29.5734],[85.6196,29.5857],[85.6533,29.5956],[85.6643,29.6092],[85.6752,29.6229],[85.6862,29.6365],[85.709,29.6328],[85.7317,29.629],[85.7548,29.6098],[85.825,29.5213],[85.9305,29.3808],[86.1674,28.9722],[86.1913,28.922],[86.2144,28.9028],[86.2372,28.8991],[86.5877,28.9188],[86.7006,28.9312],[86.7406,29.1404],[86.8657,29.1199],[87.0017,29.1131],[87.1264,29.1081],[87.0848,28.9608],[87.1217,28.8469],[87.2491,28.7336],[87.0386,28.5522],[86.6756,28.1339]],"X":[[[86.0209,26.7153],[85.7731,26.6633],[85.67,27.158],[85.5319,27.2422],[85.4735,27.3134],[85.4261,27.3982],[85.3245,27.8309]],[[85.3123,27.8637],[85.1829,28.5013],[85.1346,28.6171],[84.9845,28.7341],[84.948,28.8326],[84.9927,28.8561],[85.1503,28.8919]],[[86.4903,26.5152],[86.3868,26.1315],[86.179,26.2887],[86.0457,26.1873],[86.006,26.4095],[85.9813,26.4906]],[[86.6137,27.0036],[86.5189,26.7263],[86.4165,26.743]]],"muretes":[[[86.062,27.325],[86.0169,27.317],[85.9577,27.4191],[85.8754,27.5405]],[[85.784,27.5708],[85.826,27.7027],[85.9977,27.6283],[86.0095,27.611],[86.0216,27.5782],[86.0334,27.5608],[86.0338,27.5454],[86.0797,27.5225],[86.0691,27.4934],[86.0918,27.4896],[86.1036,27.4723]],[[86.1244,27.546],[86.1142,27.5014],[86.171,27.4921],[86.1279,27.4067],[86.1738,27.3838],[86.1636,27.3392],[86.0389,27.3442]],[[86.0797,27.5225],[86.0902,27.5515]]],"estanque":[[86.0173,27.7484],[86.0404,27.7292],[86.0518,27.7274],[86.0741,27.7391],[86.0851,27.7527],[86.0961,27.7663],[86.1071,27.78],[86.1181,27.7936],[86.1177,27.809],[86.1173,27.8245],[86.1051,27.8573],[86.0933,27.8747],[86.0588,27.8957],[86.0357,27.9149],[85.9549,27.9744],[85.9436,27.9762],[85.9322,27.9781],[85.9326,27.9626],[85.933,27.9471],[85.9338,27.9162],[85.9342,27.9007],[85.9236,27.8716],[85.9012,27.8599],[85.8899,27.8617],[85.8671,27.8654],[85.8557,27.8673],[85.8561,27.8518],[85.8561,27.8518],[85.8565,27.8363],[85.8679,27.8345]],"polvoreira":[[85.744,27.3616],[85.784,27.5708],[85.8299,27.5479],[85.8754,27.5405],[85.866,27.4649],[85.8354,27.3312]],"cesped":[[[85.9322,27.9781],[85.9212,27.9645],[85.8981,27.9837],[85.8749,28.0029],[85.8746,28.0183],[85.8969,28.0301],[85.931,28.0245],[85.9765,28.0171],[86.0918,27.9366],[86.138,27.8982],[86.1733,27.8462],[86.1859,27.7979],[86.1757,27.7533],[86.1651,27.7242],[86.1208,27.6852],[86.0871,27.6753],[86.053,27.6809],[85.904,27.7515],[85.8467,27.7763],[85.8236,27.7955],[85.8114,27.8283],[85.7997,27.8456],[85.7989,27.8766],[85.8103,27.8747],[85.8216,27.8729],[85.8557,27.8673],[85.8448,27.8537],[85.8452,27.8382],[85.8565,27.8363],[85.8569,27.8209],[86.0177,27.7329],[86.0404,27.7292],[86.0518,27.7274],[86.0745,27.7236],[86.0855,27.7373],[86.0965,27.7509],[86.1185,27.7781],[86.1181,27.7936],[86.1177,27.809],[86.1169,27.84],[86.1051,27.8573],[86.0933,27.8747],[86.0702,27.8939],[86.0467,27.9285],[85.9549,27.9744],[85.9436,27.9762]],[[86.5069,28.5313],[86.5226,28.3592],[86.5234,28.3283],[86.5721,28.1971],[86.6313,28.0949],[86.8681,27.6863],[86.8815,27.6071],[86.8713,27.5625],[86.8164,27.4944],[86.7066,27.3583],[86.5435,27.5391],[86.7423,27.7377],[86.4874,27.9643],[86.398,27.9173],[86.1396,28.2832],[86.2517,28.3265],[86.2113,28.5797],[86.2333,28.6069],[86.1988,28.628],[86.1184,28.6719],[86.0956,28.6757],[86.0501,28.6831],[85.9941,28.6615],[85.9827,28.6633],[85.9713,28.6652],[85.9364,28.7017],[85.9247,28.719],[85.9133,28.7209],[85.8902,28.7401],[85.8674,28.7438],[85.8223,28.7358],[85.811,28.7376],[85.7502,28.9017],[85.738,28.9345],[85.749,28.9481],[85.7706,28.9908],[85.8039,29.0162],[85.8376,29.0261],[85.86,29.0378],[85.8823,29.0496],[85.905,29.0459],[85.9392,29.0403],[85.9509,29.023],[85.9737,29.0192],[85.9972,28.9846],[86.0552,28.9289],[86.0909,28.8614],[86.185,28.7227],[86.2438,28.636],[86.3132,28.5784],[86.3705,28.5537],[86.4615,28.5388]],[[86.153,26.8632],[86.1028,27.0563],[86.1134,27.0854],[86.1812,27.0897],[86.2157,27.0687],[86.2279,27.0359],[86.2095,26.8694]]],"P":{"Porta Sur":[85.8408,28.4554],"Porta Norte":[85.9479,27.3591],"anclas":[85.8191,25.2997],"poterna":[86.5877,28.9188],"cruceiro":[85.991,28.3383],"muller":[85.9176,28.5507],"memoria":[85.782,28.542],"empuje":[86.0843,27.7837],"galerias":[86.3369,27.203],"cumbre":[86.02,28.087],"asedio":[86.0918,27.4896]},"info":[[85.8197,27.9503],[86.0279,27.3306],[86.5149,27.7749],[85.9761,27.5856],[85.9303,27.6085],[85.8954,27.6451],[86.0106,27.5646],[85.8495,27.668],[85.864,27.5423]],"bancos":[[85.5727,27.8674],[85.9797,27.4463]],"miradores":[[86.2036,26.6546],[85.6664,27.7442]]};
const C1={hecha:0};window.__C1=C1;
// las murallas de castro.js se levantan con estos polígonos (se cambian antes de que se construyan)
CST.U=C1D.U;CST.L=C1D.L;CST.X=C1D.X;CST.PU=[C1D.P['Porta Norte'],C1D.P['Porta Sur'],C1D.P.poterna].filter(Boolean);
function c1Chk(){if(C1.hecha||typeof CST==='undefined'||!CST.G)return;C1.hecha=1;setTimeout(()=>{try{c1Crea()}catch(e){console.warn('castro1',e);C1.err=String(e)+' '+String(e.stack).slice(0,600)}},600)}
function c1Crea(){const t0=performance.now(),LT=!!window.LITE,D=C1D,G=new THREE.Group();G.name='castro_zona1';
 const K=.0139,m=v=>v*K;
 const T=(x,y)=>cell(x,y).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=1719;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=23;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(base,var_,n,a=.5)=>lienzo(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const g=(r2()-.5)*var_;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*a})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}});
 const tSAU=grano('#d2bf98',.6,2600,.35),tAGU=grano('#4f6b48',.35,900,.25);
 const tPIE=lienzo(256,256,(x,w,h)=>{x.fillStyle='#8f877a';x.fillRect(0,0,w,h);for(let j=0;j<8;j++){let i=-r2()*40;while(i<w){const ww=34+r2()*30,l=150+r2()*55|0;x.fillStyle=`rgb(${l+8},${l+2},${l-8})`;x.fillRect(i+1.5,j*32+1.5,ww-3,29);i+=ww}}});
 const SAU=M(0xffffff,{map:tSAU,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  AGU=new THREE.MeshStandardMaterial({color:0x6f8f86,map:tAGU,roughness:.06,metalness:.25,emissive:0x0b2420,emissiveIntensity:.25,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
  GRA=M(0xffffff,{map:tPIE,roughness:.95}),GRAL=M(0xb7b0a2,{roughness:.9}),GRAO=M(0x8a8376,{roughness:.95}),NEG=M(0x111214,{roughness:1}),
  BRO=M(0x6b5338,{metalness:.65,roughness:.45}),HIE=M(0x2a2d33,{metalness:.55,roughness:.45}),MAD=M(0x8a6040,{roughness:.9}),
  TEJ=M(0xcfcac2,{roughness:.8}),PAN=M(0x2d4a63,{roughness:.6}),PANB=M(0xe9e4d6,{roughness:.7}),SETO=arbSeto(M(0x2f6b2c,{roughness:1}));
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let u=((x-a[0])*dx+(y-a[1])*dy)/l;u=Math.max(0,Math.min(1,u));return Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y)};
 const segMasCerca=(P,x,y,cerr)=>{let best=null,bd=9;const n=cerr?P.length:P.length-1;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%P.length],d=dSeg(x,y,a,b);if(d<bd){bd=d;best=[a,b]}}return[best,bd]};
 // superficie pegada al terreno: triangula el polígono (con agujeros) y parte los triángulos hasta ~2 m
 const manto=(contorno,agujeros,mat,h=.003,max=.03,uvk=1/m(3),plano=null)=>{const v2=p=>new THREE.Vector2(p[0],p[1]);const C=contorno.map(v2),H=agujeros.map(a=>a.map(v2));
  if(THREE.ShapeUtils.isClockWise(C))C.reverse();H.forEach(a=>{if(!THREE.ShapeUtils.isClockWise(a))a.reverse()});
  const tris=THREE.ShapeUtils.triangulateShape(C,H),all=C.concat(...H);
  const emit=(a,b,c,n)=>{const la=Math.hypot(a[0]-b[0],a[1]-b[1]),lb=Math.hypot(b[0]-c[0],b[1]-c[1]),lc=Math.hypot(c[0]-a[0],c[1]-a[1]);
   if(n<7&&Math.max(la,lb,lc)>max){if(la>=lb&&la>=lc){const p=[(a[0]+b[0])/2,(a[1]+b[1])/2];emit(a,p,c,n+1);emit(p,b,c,n+1)}else if(lb>=lc){const p=[(b[0]+c[0])/2,(b[1]+c[1])/2];emit(a,b,p,n+1);emit(a,p,c,n+1)}else{const p=[(c[0]+a[0])/2,(c[1]+a[1])/2];emit(a,b,p,n+1);emit(p,b,c,n+1)}return}
   const Y=p=>plano!=null?plano:gy(p[0],p[1])+h;// orden para que la cara mire arriba
   raw(mat,[a[0],Y(a),a[1],c[0],Y(c),c[1],b[0],Y(b),b[1]],[a[0]*uvk,a[1]*uvk,c[0]*uvk,c[1]*uvk,b[0]*uvk,b[1]*uvk])};
  for(const[i,j,k]of tris){const a=[all[i].x,all[i].y],b=[all[j].x,all[j].y],c=[all[k].x,all[k].y];const cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(cr>0)emit(a,b,c,0);else emit(a,c,b,0)}};
 const cinta=(pts,w,mat,h=.003,cerr=false,uvk=1/m(2))=>{const P=cerr?pts.concat([pts[0]]):pts;let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!(L>0))continue;const n=Math.max(1,Math.ceil(L/.012)),nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2;
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const A=[p[0]+nx,p[1]+ny],B=[p[0]-nx,p[1]-ny],C=[q[0]-nx,q[1]-ny],Dd=[q[0]+nx,q[1]+ny];const u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;
    const Y=r=>gy(r[0],r[1])+h;raw(mat,[A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1],A[0],Y(A),A[1],Dd[0],Y(Dd),Dd[1],C[0],Y(C),C[1]],[0,u0,1,u1,1,u0,0,u0,0,u1,1,u1])}}};
 // ===== 1) suelo de sauló del recinto alto con los céspedes, el estanque y la Polvoreira como huecos =====
 const enc=(P,o)=>{let cx=0,cy=0;for(const p of P){cx+=p[0];cy+=p[1]}cx/=P.length;cy/=P.length;return P.map(p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return[p[0]-dx/l*o,p[1]-dy/l*o]})};
 {const huecos=[...D.cesped,enc(D.estanque,-m(1.2)),D.polvoreira].filter(h=>h&&h.length>2);try{manto(enc(D.U,.026),huecos,SAU,.0026)}catch(e){C1.errSau=String(e)}}
 // ===== 2) estanque central y monumento al Empuxe Vigués =====
 {const E=D.estanque;let zmin=9;for(const p of E)zmin=Math.min(zmin,gy(p[0],p[1]));const zA=zmin-.002;manto(E,[],AGU,0,.03,1/m(6),zA);
  cinta(E,m(.7),GRAL,.004,true);// bordillo de granito
  C1.estanque=zA}
 if(D.P.empuje){const[x,y]=D.P.empuje,z=gy(x,y),a=Math.atan2(27.86-y,85.99-x);// la proa mira al centro del estanque
  add(cub(m(4.2),m(.6),m(2.4)),GRAO,x,z+m(.3),y,-a,true);
  const sh=new THREE.Shape();sh.moveTo(-m(2),0);sh.lineTo(m(1.2),0);sh.lineTo(m(2.4),m(1.1));sh.lineTo(-m(2.2),m(1.3));sh.lineTo(-m(2),0);const casco=new THREE.ExtrudeGeometry(sh,{depth:m(1.6),bevelEnabled:false});casco.translate(0,0,-m(.8));add(casco,GRA,x,z+m(.6),y,-a);
  for(let k=-1;k<=1;k++){const fx=x+Math.cos(a)*k*m(.9)-Math.sin(a)*m(.1),fy=y+Math.sin(a)*k*m(.9)+Math.cos(a)*m(.1),fz=z+m(1.9);
   add(cil(m(.2),m(.24),m(1.2),8),GRA,fx,fz+m(.6),fy);add(new THREE.SphereGeometry(m(.19),8,6),GRA,fx,fz+m(1.4),fy);
   for(const s of[-1,1])add(cil(m(.07),m(.07),m(.9),6),GRA,fx+Math.cos(a)*s*m(.22),fz+m(1.65),fy+Math.sin(a)*s*m(.22))}
  const esc=new THREE.CylinderGeometry(m(.9),m(.9),m(.22),6);esc.rotateX(Math.PI/2);esc.scale(1,1.25,1);add(esc,GRA,x,z+m(4.4),y,-a+Math.PI/2);C1.empuje=1}
 // ===== 3) Polvoreira: almacén de pólvora de granito (si el catastro no trae ya el edificio) =====
 {const P=D.polvoreira;let cx=0,cy=0;for(const p of P){cx+=p[0];cy+=p[1]}cx/=P.length;cy/=P.length;
  if(T(cx,cy)!==4){let z=9;for(const p of P)z=Math.min(z,gy(p[0],p[1]));const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0]-cx,p[1]-cy)));const H=m(4.2);
   const g=new THREE.ExtrudeGeometry(sh,{depth:H+.02,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,H,0);add(g,GRA,cx,z-.02,cy,0,true);
   let L=0,ia=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;ia=i}}const a=P[ia],b=P[(ia+1)%P.length],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
   let W=0;for(const p of P)W=Math.max(W,Math.abs(-(p[0]-cx)*Math.sin(ang)+(p[1]-cy)*Math.cos(ang)));W*=1.05;// tejado a dos aguas, claro como en la foto aérea
   const tsh=new THREE.Shape();tsh.moveTo(-W,0);tsh.lineTo(W,0);tsh.lineTo(0,W*.45);tsh.lineTo(-W,0);const tj=new THREE.ExtrudeGeometry(tsh,{depth:L*1.04,bevelEnabled:false});tj.translate(0,0,-L*.52);tj.rotateY(Math.PI/2);add(tj,TEJ,cx,z+H,cy,-ang);
   add(cub(m(1.2),m(2),m(.1)),MAD,a[0]+(b[0]-a[0])/2-Math.sin(ang)*m(.05),z+m(1),a[1]+(b[1]-a[1])/2+Math.cos(ang)*m(.05),-ang);C1.polvoreira='nueva'}else C1.polvoreira='catastro'}
 // ===== 4) muretes de la plaza norte =====
 for(const P of D.muretes)for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.015));const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/n,y=a[1]+(b[1]-a[1])*(k+.5)/n,z=gy(x,y);add(cub(L/n+.001,m(1.3),m(.6)),GRA,x,z+m(.55),y,-ang,true);add(cub(L/n+.001,m(.12),m(.75)),GRAL,x,z+m(1.25),y,-ang)}}
 // ===== 5) cruceiro, Muller pensando, Lugar da Memoria, placa de 1719 =====
 if(D.P.cruceiro){const[x,y]=D.P.cruceiro,z=gy(x,y);for(let k=0;k<3;k++)add(cub(m(2.6-k*.7),m(.28),m(2.6-k*.7)),GRAO,x,z+m(.14+k*.28),y,0,true);const zb=z+m(.84);
  add(cub(m(.6),m(.5),m(.6)),GRA,x,zb+m(.25),y);add(cil(m(.16),m(.19),m(3.4),8),GRA,x,zb+m(.5+1.7),y);add(cub(m(.5),m(.3),m(.5)),GRA,x,zb+m(4.05),y);
  add(cub(m(.16),m(1.3),m(.16)),GRA,x,zb+m(4.85),y);add(cub(m(.8),m(.16),m(.16)),GRA,x,zb+m(4.95),y)}
 if(D.P.muller){const[x,y]=D.P.muller,z=gy(x,y),a=rn()*6;add(cub(m(1.4),m(.5),m(.7)),GRAO,x,z+m(.25),y,-a,true);// figura sentada de bronce, pensando, con la mano en la barbilla
  const f=(g,dx,dy,dz)=>add(g,BRO,x+Math.cos(a)*dx-Math.sin(a)*dz,z+dy,y+Math.sin(a)*dx+Math.cos(a)*dz,-a);
  f(new THREE.CapsuleGeometry(m(.17),m(.45),4,8),0,m(1.05),0);f(new THREE.SphereGeometry(m(.13),10,8),m(.06),m(1.55),0);
  const mus=new THREE.CapsuleGeometry(m(.09),m(.4),4,8);mus.rotateX(Math.PI/2);for(const s of[-.1,.1])f(mus.clone(),s*m(1),m(.62),m(.25));
  for(const s of[-.1,.1])f(cil(m(.07),m(.06),m(.48),6),s*m(1),m(.25)+m(.0),m(.48));
  const br=new THREE.CapsuleGeometry(m(.05),m(.38),4,6);br.rotateX(-.9);f(br,m(.12),m(1.15),m(.2))}
 if(D.P.memoria){const[x,y]=D.P.memoria,z=gy(x,y);add(cub(m(1.2),m(.25),m(.6)),GRAO,x,z+m(.12),y,.4,true);add(cub(m(.8),m(1.9),m(.25)),GRA,x,z+m(1.2),y,.4);add(cub(m(.5),m(.35),m(.02)),BRO,x+Math.sin(.4)*m(.13),z+m(1.5),y+Math.cos(.4)*m(.13),.4)}
 if(D.P.asedio){const[x,y]=D.P.asedio,z=gy(x,y);add(cub(m(.9),m(1.1),m(.35)),GRA,x,z+m(.55),y,0,true);add(cub(m(.6),m(.4),m(.03)),BRO,x,z+m(.85),y+m(.19))}
 // ===== 6) paneles de información (los de los barcos ingleses del asedio, el de la fortaleza...) =====
 for(const[x,y]of D.info){if(T(x,y)===4)continue;const z=gy(x,y),a=rn()*6;add(cil(m(.05),m(.05),m(1),6),HIE,x,z+m(.5),y);const p=cub(m(.9),m(.6),m(.04));p.rotateX(-.6);add(p,PAN,x,z+m(1.05),y,-a);const q=cub(m(.8),m(.5),m(.01));q.rotateX(-.6);add(q,PANB,x+Math.sin(a)*0,z+m(1.07),y+m(.005),-a)}
 // ===== 7) miradores: catalejo de monedas y bancos =====
 for(const[x0,y0]of D.miradores){let x=x0,y=y0;const z=gy(x,y);add(cil(m(.08),m(.1),m(1.2),8),HIE,x,z+m(.6),y,0,true);const tub=cil(m(.1),m(.13),m(.55),10);tub.rotateZ(Math.PI/2-.15);add(tub,HIE,x,z+m(1.3),y,rn()*6);add(cub(m(.3),m(.25),m(.25)),HIE,x,z+m(1.25),y)}
 const banco=(x,y,a)=>{const z=gy(x,y);add(cub(m(1.8),m(.06),m(.45)),MAD,x,z+m(.45),y,-a);add(cub(m(1.8),m(.35),m(.05)),MAD,x-Math.sin(a)*m(.22),z+m(.72),y+Math.cos(a)*m(.22),-a);for(const s of[-1,1])add(cub(m(.06),m(.45),m(.5)),HIE,x+Math.cos(a)*s*m(.75),z+m(.22),y+Math.sin(a)*s*m(.75),-a,true)};
 for(const[x,y]of D.bancos)banco(x,y,rn()*6);
 // ===== 8) arcos de granito en las puertas y la boca de las galerías =====
 const arco=(x,y,ang,luz,H,prof)=>{const z=gy(x,y);for(const s of[-1,1])add(cub(m(1),H,prof),GRA,x+Math.cos(ang)*s*(luz/2+m(.5)),z+H/2,y+Math.sin(ang)*s*(luz/2+m(.5)),-ang,true);
  const ar=new THREE.TorusGeometry(luz/2+m(.25),m(.25),5,12,Math.PI);ar.scale(1,1,prof/m(.5));add(ar,GRA,x,z+H,y,-ang);add(cub(luz+m(2),m(.8),prof),GRA,x,z+H+luz/2+m(.6),y,-ang)};
 for(const[nm,P,cerr]of[['Porta Norte',D.U,true],['Porta Sur',D.U,true],['poterna',D.L,false]]){const p=D.P[nm];if(!p)continue;const[s]=segMasCerca(P,p[0],p[1],cerr);if(!s)continue;const ang=Math.atan2(s[1][1]-s[0][1],s[1][0]-s[0][0]);arco(p[0],p[1],ang,m(3.4),m(3),m(2))}
 if(D.P.galerias){const[x,y]=D.P.galerias;const[s]=segMasCerca(D.U,x,y,true);const ang=Math.atan2(s[1][1]-s[0][1],s[1][0]-s[0][0]),z=gy(x,y);arco(x,y,ang,m(2),m(1.8),m(1.4));add(cub(m(2),m(2.4),m(1.2)),NEG,x,z+m(1.2),y,-ang)}
 // ===== juntar =====
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.receiveShadow=true;G.add(mm)}
 for(const[P_,sol]of[[PARTS,false],[SOLID,true]])for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='castro1';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}}
 scene.add(G);C1.G=G;C1.ms=Math.round(performance.now()-t0)}
// ---------- fin de castro1.js
