// ---------- Monte do Castro, zona 2 (castro2.js) ----------
// Ladera norte del Castro, hacia el Casco Vello (OpenStreetMap y la ortofoto solo como referencia; geometría propia):
// · El eje de las Anclas: la plaza rectangular con el estanque, las tres anclas de los galeones de Rande sobre su peana
//   y los dos cañones; la escalinata hasta el Miradoiro das Áncoras (bancos, catalejo y farolas).
// · La Cruz do Castro (cruz de granito de 12 m, lisa, sin escudos ni inscripciones) en lo alto de su escalinata.
// · El monumento a Curros Enríquez en el bosque y su placa en el hornabeque, el Encoro da Paisana, el jardín de setos
//   radiales junto al hornabeque, catalejos en los miradores, fuente, panel y bancos.
// · Sendas de sauló y escaleras del monte, y el bosque cerrado de pinos, abetos, robles, castaños y camelias que cubre la ladera (pino y abeto son dos tercios).
// Datos (coordenadas del juego): fuente/herramientas/castro2_hornear.py a partir de castro_osm.json (© colaboradores de OSM).
const C2D={"sendas":[[[[86.0182,25.9298],[86.0402,25.957]],"sett"],[[[85.8078,24.4077],[86.0321,24.4943]],"compacted"],[[[85.6846,25.2446],[85.7983,25.226],[85.9007,25.2093],[85.9046,25.5014],[85.6772,25.5386],[85.6846,25.2446]],"compacted"],[[[85.6685,26.326],[85.6246,26.2716]],"asphalt"],[[[85.6588,24.9252],[85.7156,24.9159],[85.7952,24.9029],[85.8866,24.8725],[85.9207,24.8669]],"sett"],[[[85.9226,25.6834],[85.8751,25.7682]],"compacted"],[[[85.6724,25.7243],[85.6705,25.8017]],"compacted"],[[[85.6772,25.5386],[85.663,25.6488]],"compacted"],[[[85.6844,23.4724],[85.8095,23.4519]],"paving_stones"],[[[85.6026,26.2443],[85.514,26.1663],[85.5034,26.1373],[85.4932,26.0927],[85.5062,26.0289],[85.5187,25.9806],[85.5426,25.9305],[85.5662,25.8958],[85.6242,25.8401],[85.6705,25.8017],[85.7163,25.7788],[85.7732,25.7695],[85.8187,25.7621],[85.8751,25.7682],[85.8975,25.78],[85.9532,25.8171],[85.9971,25.8716]],"compacted"],[[[85.6059,23.8859],[85.6965,23.8865],[85.8102,23.8679],[85.9125,23.8512],[85.9929,23.8072]],"compacted"],[[[85.8078,24.4077],[85.5882,24.5823]],"compacted"],[[[85.9046,25.5014],[85.9144,25.5615],[85.9246,25.606]],"compacted"],[[[86.4369,26.3852],[86.4158,26.3271],[86.3828,26.2862],[86.3511,26.1989],[86.2817,26.2565],[86.2009,26.316],[86.0778,26.2591],[86.015,26.5005]],"compacted"],[[[87.1521,26.3145],[86.9345,25.9648],[86.8142,25.7996],[86.5774,25.7613],[86.4892,25.6678],[86.2786,25.4865],[86.112,25.3596],[86.0108,25.3299]],"compacted"],[[[86.4105,24.3091],[86.2207,24.2014],[86.098,24.129],[85.9851,24.1167],[85.8145,24.1446],[85.7118,24.1768],[85.5855,24.2437],[85.2024,24.6146],[85.0609,24.8381],[85.0248,24.921],[84.9734,25.1606],[84.9106,25.402]],"compacted"],[[[84.9256,24.367],[84.9723,24.3132],[85.1107,24.2135],[85.3177,24.0871],[85.5012,23.9955],[85.5012,23.9955],[85.6161,23.9305]],"compacted"],[[[85.7156,24.9159],[85.5768,25.0311],[85.4949,25.1369],[85.3898,25.262],[85.2721,25.4354],[85.2372,25.4719],[85.1902,25.5412],[85.0247,25.8149],[84.9302,25.969]],""],[[[85.514,26.1663],[85.4728,26.4505],[85.4481,26.5316]],"compacted"],[[[86.9883,25.1855],[86.6252,25.214],[86.332,25.1695],[86.2434,25.0916],[86.1759,25.0718],[85.9862,24.9641],[85.8866,24.8725]],"concrete"],[[[85.6504,26.591],[85.732,26.5006],[85.8472,26.4201],[85.9735,26.3532]],"compacted"],[[[84.9952,26.5286],[85.1148,26.2779],[85.2944,25.894],[85.4109,25.7671],[85.5148,25.6885],[85.5976,25.5517],[85.6772,25.5386]],"compacted"],[[[86.0321,24.4943],[86.1568,24.4893],[86.5959,24.587],[86.8582,24.9602],[86.9883,25.1855],[87.1659,25.3259]],"compacted"],[[[85.9144,25.5615],[85.983,25.5348],[86.0081,25.4383],[86.0108,25.3299],[85.956,25.2619]],"compacted"],[[[85.5976,25.5517],[85.6376,25.3139]],"compacted"],[[[85.6846,25.2446],[85.6391,25.252]],"compacted"],[[[85.9007,25.2093],[85.9462,25.2018]],"compacted"],[[[86.9145,26.3071],[86.7957,26.08],[86.6632,25.9476],[86.5515,25.8888],[86.2139,25.8053],[85.8751,25.7682]],"compacted"],[[[86.2213,25.9582],[86.208,26.0374],[86.1507,26.0622],[86.1382,26.1105],[86.0135,26.1155]],"sett"],[[[86.4369,26.3852],[86.4675,26.5189]],"compacted"],[[[85.0649,23.7895],[85.0194,23.7969],[84.917,23.8136]],"compacted"],[[[86.7608,26.5634],[86.573,26.3784],[86.4115,26.0504],[86.3358,25.9086]],"compacted"],[[[85.7257,25.8543],[85.7163,25.7788]],"compacted"],[[[85.8732,25.8456],[85.8975,25.78]],"compacted"],[[[85.5426,25.9305],[85.5983,25.9676]],"compacted"],[[[85.5034,26.1373],[85.5607,26.1125]],"compacted"],[[[84.9474,26.182],[85.1148,26.2779]],"ground"],[[[85.98,23.8709],[86.06,23.8425],[86.1168,23.8332],[86.1623,23.8257],[86.2415,23.8282],[86.3776,23.8213],[86.5011,23.8628],[86.6242,23.9197],[86.6779,24.0342],[86.7175,24.2589],[86.7053,24.2917],[86.5661,24.4223],[86.4865,24.4354]],""],[[[86.5959,24.587],[86.4865,24.4354],[86.4105,24.3091],[86.1168,23.8332]],""],[[[84.9051,25.6187],[84.9757,25.5147],[85.1153,25.3685],[85.1737,25.2973],[85.2208,25.228],[85.2565,25.1605],[85.3651,24.8962],[85.402,24.7823],[85.4377,24.7148],[85.4961,24.6436],[85.5882,24.5823]],"compacted"],[[[85.2372,25.4719],[85.2545,25.6848],[85.2756,25.743],[85.3203,25.7665],[85.3654,25.7746],[85.4109,25.7671]],"compacted"],[[[85.2372,25.4719],[85.2274,25.4118],[85.218,25.3363],[85.2208,25.228]],"compacted"],[[[86.4675,26.5189],[86.4883,26.5926]],"compacted"],[[[86.2139,25.8053],[86.2241,25.8499]],"compacted"],[[[86.115,26.5766],[86.2632,26.5369]],"compacted"],[[[86.2786,25.4865],[86.1653,25.4896],[86.063,25.5063],[85.983,25.5348]],"compacted"],[[[86.3828,26.2862],[86.2817,26.2565]],""]],"escaleras":[[[85.8102,23.8679],[85.8177,23.5739],[85.8095,23.4519]],[[85.8145,24.1446],[85.8078,24.4077]],[[85.9929,23.8072],[85.8177,23.5739],[85.6059,23.8859]],[[86.0321,24.4943],[86.0226,24.8657],[85.9207,24.8669]],[[85.5882,24.5823],[85.5678,24.9401],[85.6588,24.9252]],[[85.7983,25.226],[85.7952,24.9029]],[[85.9246,25.606],[85.9226,25.6834]],[[85.663,25.6488],[85.6724,25.7243]],[[85.6246,26.2716],[85.6026,26.2443]],[[85.6059,23.8859],[85.6161,23.9305],[85.8145,24.1446],[85.98,23.8709],[85.9929,23.8072]],[[85.9971,25.8716],[86.0182,25.9298]],[[85.3352,26.5192],[85.3136,26.4765],[85.2807,26.4357],[85.1148,26.2779]],[[84.9256,24.367],[84.9303,24.1813],[84.9437,24.1021],[84.9688,24.0055],[84.9821,23.9263],[84.9943,23.8935]],[[85.5012,23.9955],[85.3691,23.8476],[85.2911,23.7987],[85.2464,23.7752],[85.1899,23.769],[85.1331,23.7783],[85.0649,23.7895]],[[86.0135,26.1155],[85.9986,26.2566],[85.9735,26.3532]],[[85.6376,25.3139],[85.6391,25.252]],[[85.956,25.2619],[85.9462,25.2018]],[[86.4675,26.5189],[86.7608,26.5634]],[[85.5983,25.9676],[85.632,25.9775]],[[85.861,25.8784],[85.8732,25.8456]],[[85.7363,25.8834],[85.7257,25.8543]],[[85.5607,26.1125],[85.6061,26.105]],[[86.3968,23.51],[86.3509,23.5329],[86.316,23.5694],[86.2341,23.6753],[86.1988,23.7273],[86.1623,23.8257]],[[87.1088,23.563],[87.1665,23.5228]],[[86.4892,25.6678],[86.3531,25.6746],[86.2845,25.7013],[86.2386,25.7242],[86.2155,25.7434],[86.2139,25.8053]]],"setos":[[[85.6952,25.7206],[85.7634,25.7095],[85.8316,25.6983],[85.8998,25.6871]],[[85.432,26.2722],[85.3893,26.1713],[85.4525,25.9144],[85.5928,25.7374],[85.6383,25.7299]],[[85.9453,25.6797],[85.9904,25.6877],[86.0794,25.7502]],[[85.5865,25.985],[85.6203,25.9949],[85.6077,26.0431],[85.6069,26.0741],[85.5728,26.0797]],[[85.703,25.858],[85.7136,25.8871],[85.6791,25.9082],[85.6442,25.9447],[85.6218,25.933]],[[85.7489,25.8351],[85.7595,25.8642],[85.7936,25.8586],[85.8387,25.8667],[85.8508,25.8339]],[[85.5826,26.1397],[85.6171,26.1187],[85.6273,26.1632],[85.6493,26.1905],[85.6712,26.2177],[85.6363,26.2542],[85.6144,26.227]],[[85.8959,25.8419],[85.8838,25.8747],[85.9171,25.9001],[85.939,25.9273],[85.9606,25.97],[85.9955,25.9335],[85.9735,25.9062]]],"P":{"mirador":[85.7988,24.7636],"anclas":[85.8191,25.2997],"cruz":[85.8086,23.9298],"curros_placa":[86.2931,26.2547],"curros":[86.1387,25.2012]},"canones":[[85.747,25.4656],[85.8379,25.4507]],"miradores":[[86.0672,26.23],[86.3742,26.1798]],"fuentes":[[85.7857,25.7212]],"info":[[85.6897,25.9373]],"bancos":[[87.1786,23.49]],"estanque":[[85.7387,25.3436],[85.7375,25.3901],[85.8171,25.377],[85.8183,25.3306]],"paisana":[[86.2076,26.0529],[86.2303,26.0492],[86.2417,26.0473],[86.2531,26.0455],[86.2637,26.0745],[86.2633,26.09],[86.2515,26.1074],[86.2401,26.1092],[86.2288,26.1111],[86.2288,26.1111],[86.1951,26.1012],[86.1947,26.1167],[86.1833,26.1185],[86.1723,26.1049],[86.1609,26.1068],[86.1613,26.0913],[86.1617,26.0758],[86.1731,26.074],[86.1958,26.0702]]};
// abeto del monte: copa cónica de pisos de ramas en verticilo con las puntas que caen (como el visor «Abeto · GT Vigo»);
// medida unidad (radio 1, alto 1, base en y=0) para el esquema de especies del bosque. Unos 130 triángulos. Se usa también en castro3.js.
let _CAB=null,_CABM=null;
function castroAbetoCopa(){if(_CAB)return _CAB;let s=7;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};const gs=[],P=7;
 for(let k=0;k<P;k++){const t=k/P,alto=1/P*1.9,y0=t*.9,rad=Math.pow(1-t,.95)*(.92+R()*.12)+.06,ld=k>P-3?7:9,g=new THREE.ConeGeometry(rad,alto,ld,1,true).toNonIndexed(),p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=Math.hypot(x,z);
   if(r>1e-4&&y<0){const a=Math.atan2(z,x),idx=Math.round((a+Math.PI)/(2*Math.PI)*ld),pu=idx%2===0,rr=r*(pu?1.1:.74);x=Math.cos(a+k)*rr;z=Math.sin(a+k)*rr;y-=pu?alto*.16:-alto*.03}
   p.setXYZ(i,x,y,z)}
  g.deleteAttribute('uv');g.deleteAttribute('normal');g.translate(0,y0+alto*.5,0);gs.push(g)}
 const pu=new THREE.ConeGeometry(.05,.12,5,1).toNonIndexed();pu.deleteAttribute('uv');pu.deleteAttribute('normal');pu.translate(0,1,0);gs.push(pu);
 _CAB=mergeGeometries(gs);_CAB.computeVertexNormals();return _CAB}
function castroAbetoMat(){return _CABM||(_CABM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true,side:THREE.DoubleSide}))}
const C2={hecha:0};window.__C2=C2;
function c2Piezas(){if(!C2.caja)return;const[x0,x1,z0,z1]=C2.caja;let n=0;for(const r of scene.children){if(r===C2.G||r===(window.__CST&&__CST.G))continue;if(!r.isGroup&&!r.isMesh)continue;r.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.c2)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
 if(bb.min.x>x0&&bb.max.x<x1&&bb.min.z>z0&&bb.max.z<z1&&bb.max.x-bb.min.x<.3){o.visible=false;n++}})}if(n)C2.piezas=(C2.piezas||0)+n}
function c2Chk(){if(C2.G&&performance.now()-(C2.t||0)>2500){C2.t=performance.now();try{c2Piezas()}catch(e){}}if(C2.hecha||!MAPA||!MI)return;if(typeof CST!=='undefined'&&!CST.G)return;
 if(sueloRap(85.82,25.3)==null||sueloRap(85.81,23.95)==null||sueloRap(86.14,25.2)==null)return;
 C2.hecha=1;setTimeout(()=>{try{c2Crea()}catch(e){console.warn('castro2',e);C2.err=String(e)+' '+String(e.stack).slice(0,600)}},1500)}
function c2Crea(){const t0=performance.now(),LT=!!window.LITE,D=C2D,G=new THREE.Group();G.name='castro_zona2';
 const K=.0139,m=v=>v*K;
 const T=(x,y)=>cell(x,y).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=1702;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=37;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(base,var_,n,a=.5)=>lienzo(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const g=(r2()-.5)*var_;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*a})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}});
 const tSAU=grano('#cdb791',.6,2400,.35),tPIE=grano('#9a9387',.6,2400,.45),tAGU=grano('#3f5f5a',.3,700,.25);
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const SAU=M(0xffffff,PO({map:tSAU,roughness:1})),PIEs=M(0xffffff,PO({map:tPIE,roughness:.95})),PIE2=M(0x6f6a62,PO({roughness:.95},-4)),
  AGU=new THREE.MeshStandardMaterial(PO({color:0x9ab0aa,map:tAGU,roughness:.06,metalness:.25,emissive:0x0b2420,emissiveIntensity:.25},-3)),
  GRA=M(0xb3ac9f,{roughness:.92}),GRAO=M(0x8a8376,{roughness:.95}),GRAC=M(0xc9c3b6,{roughness:.88}),
  HIE=M(0x2b2a29,{metalness:.55,roughness:.55}),OXI=M(0x4a3626,{metalness:.45,roughness:.7}),BRO=M(0x6b5338,{metalness:.65,roughness:.45}),
  MAD=M(0x8a6040,{roughness:.9}),NEG=M(0x24272b,{metalness:.5,roughness:.5}),PAN=M(0x2d4a63,{roughness:.6}),SETO=arbSeto(M(0x2c5f2a,{roughness:1})),
  LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),CESP=M(0x5b8f3e,PO({roughness:1}));
 const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let u=((x-a[0])*dx+(y-a[1])*dy)/l;u=Math.max(0,Math.min(1,u));return Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const cinta=(pts,w,mat,h=.003,cerr=false,uvk=1/m(3))=>{const P=cerr?pts.concat([pts[0]]):pts;let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const n=Math.max(1,Math.ceil(L/.012)),nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2;
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const A=[p[0]+nx,p[1]+ny],B=[p[0]-nx,p[1]-ny],C=[q[0]-nx,q[1]-ny],Dd=[q[0]+nx,q[1]+ny];const u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;
    const Y=r=>gy(r[0],r[1])+h;raw(mat,[A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1],A[0],Y(A),A[1],Dd[0],Y(Dd),Dd[1],C[0],Y(C),C[1]],[0,u0,w*uvk,u1,w*uvk,u0,0,u0,0,u1,w*uvk,u1])}}};
 const losa=(P,mat,h=.003,paso=.006,h0=null,uvk=1/m(3))=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(let y=y0;y<y1;y+=paso)for(let x=x0;x<x1;x+=paso){if(!dentroP(P,x+paso/2,y+paso/2))continue;const H=(a,b)=>h0!=null?h0:gy(a,b)+h;const a=[x,H(x,y),y],b=[x+paso,H(x+paso,y),y],c=[x+paso,H(x+paso,y+paso),y+paso],d=[x,H(x,y+paso),y+paso];
   raw(mat,[...a,...d,...c,...a,...c,...b],[x*uvk,y*uvk,x*uvk,(y+paso)*uvk,(x+paso)*uvk,(y+paso)*uvk,x*uvk,y*uvk,(x+paso)*uvk,(y+paso)*uvk,(x+paso)*uvk,y*uvk])}};
 const rect=(cx,cy,w,l,a)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[cx+Math.cos(a)*i*w/2-Math.sin(a)*j*l/2,cy+Math.sin(a)*i*w/2+Math.cos(a)*j*l/2]);
 const zonas=[];const libreAqui=[];// huecos para no plantar árboles
 const banco=(x,y,a)=>{const z=gy(x,y);add(cub(m(1.8),m(.06),m(.45)),MAD,x,z+m(.45),y,-a);add(cub(m(1.8),m(.35),m(.05)),MAD,x-Math.sin(a)*m(.22),z+m(.72),y+Math.cos(a)*m(.22),-a);for(const s of[-1,1])add(cub(m(.06),m(.45),m(.5)),NEG,x+Math.cos(a)*s*m(.75),z+m(.22),y+Math.sin(a)*s*m(.75),-a,true)};
 const farola=(x,y)=>{const z=gy(x,y),H=m(3.6);add(cil(m(.05),m(.08),H,8),NEG,x,z+H/2,y,0,true);add(new THREE.CylinderGeometry(m(.12),m(.2),m(.45),6),LUZ,x,z+H+m(.2),y);add(new THREE.ConeGeometry(m(.26),m(.22),6),NEG,x,z+H+m(.53),y)};
 const catalejo=(x,y)=>{const z=gy(x,y);add(cil(m(.08),m(.1),m(1.2),8),NEG,x,z+m(.6),y,0,true);const tb=cil(m(.1),m(.13),m(.55),10);tb.rotateZ(Math.PI/2-.15);add(tb,NEG,x,z+m(1.3),y,Math.PI/2);add(cub(m(.3),m(.25),m(.25)),NEG,x,z+m(1.25),y)};
 const canon=(x,y,a)=>{const z=gy(x,y);add(cub(m(1.5),m(.55),m(1)),GRA,x,z+m(.27),y,-a,true);const c=cil(m(.15),m(.22),m(2.6),10);c.rotateZ(Math.PI/2-.06);add(c,HIE,x,z+m(.8),y,-a);add(new THREE.SphereGeometry(m(.22),8,6),HIE,x-Math.cos(a)*m(1.3),z+m(.76),y+Math.sin(a)*m(1.3))};
 // ===== 1) plaza de los Galeones de Rande: rectángulo de sauló, estanque, anclas y cañones =====
 const ax=D.P.anclas||[85.82,25.3],mira=D.P.mirador||[85.8,24.76];const eje=Math.atan2(mira[1]-ax[1],mira[0]-ax[0]);// el eje mira al norte, al mirador
 {const ang=eje+Math.PI/2,R=rect(ax[0]+Math.cos(eje)*m(2),ax[1]+Math.sin(eje)*m(2),m(20),m(26),ang);{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,y]of R){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,y);z1=Math.max(z1,y)}C2.caja=[x0,x1,z0,z1]}losa(R,SAU,.0026,.006);zonas.push([ax[0],ax[1],m(15)]);
  // césped a los lados del estanque
  for(const s of[-1,1]){const cx=ax[0]+Math.cos(eje+Math.PI/2)*s*m(6)-Math.cos(eje)*m(5),cy=ax[1]+Math.sin(eje+Math.PI/2)*s*m(6)-Math.sin(eje)*m(5);losa(rect(cx,cy,m(5),m(9),ang),CESP,.0034,.006)}
  // pretil de granito alrededor de la plaza
  for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.012),an=Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let k=0;k<n;k++){const u=(k+.5)/n;if((i===0||i===2)&&Math.abs(u-.5)<.16)continue;const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;add(cub(L/n+.0005,m(.7),m(.45)),GRAC,x,gy(x,y)+m(.3),y,-an,true)}}}
 if(D.estanque&&D.estanque.length>2){const E=D.estanque;let zm=-9;for(const p of E)zm=Math.max(zm,gy(p[0],p[1]));losa(E,AGU,0,.004,zm+.0045);cinta(E,m(.6),GRAC,.0045,true)}
 // las tres anclas de los galeones: hierro oxidado, de pie sobre su peana de granito
 const ancla=(x,y,s,ry)=>{const z=gy(x,y);add(cub(m(2.2)*s,m(.8),m(1.6)*s),GRA,x,z+m(.4),y,ry,true);const zb=z+m(.8),H=m(4.2)*s;
  add(cub(m(.28)*s,H,m(.28)*s),OXI,x,zb+H/2,y,ry);const cep=cub(m(2.4)*s,m(.22)*s,m(.26)*s);add(cep,OXI,x,zb+H*.86,y,ry);
  const ar=new THREE.TorusGeometry(m(.28)*s,m(.07)*s,6,12);add(ar,OXI,x,zb+H+m(.25)*s,y,ry);
  const br=new THREE.TorusGeometry(m(1.3)*s,m(.16)*s,6,18,Math.PI);br.rotateZ(Math.PI);add(br,OXI,x,zb+m(1.35)*s,y,ry);
  for(const sd of[-1,1]){const pu=new THREE.ConeGeometry(m(.3)*s,m(.7)*s,4);pu.rotateZ(sd*.75);add(pu,OXI,x+Math.cos(-ry)*sd*m(1.32)*s,zb+m(1.55)*s,y+Math.sin(-ry)*sd*m(1.32)*s,ry)}};
 {const px=-Math.sin(eje),py=Math.cos(eje),bx=ax[0]+Math.cos(eje)*m(7),by=ax[1]+Math.sin(eje)*m(7),r0=-eje+Math.PI/2;
  ancla(bx-px*m(3.4)-Math.cos(eje)*m(.8),by-py*m(3.4)-Math.sin(eje)*m(.8),.92,r0+.25);ancla(bx,by,1.05,r0);ancla(bx+px*m(3.4)-Math.cos(eje)*m(.8),by+py*m(3.4)-Math.sin(eje)*m(.8),.92,r0-.25);C2.anclas=[bx,by]}
 for(const[x,y]of D.canones)canon(x,y,-eje);
 // ===== 2) escalinata del eje y Miradoiro das Áncoras =====
 {const a0=[ax[0]+Math.cos(eje)*m(15),ax[1]+Math.sin(eje)*m(15)],a1=[mira[0]-Math.cos(eje)*m(7),mira[1]-Math.sin(eje)*m(7)];
  cinta([a0,a1],m(4.2),PIEs,.004);const L=Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),px=-Math.sin(eje),py=Math.cos(eje);
  for(let s=m(.4);s<L;s+=m(.4)){const x=a0[0]+Math.cos(eje)*s,y=a0[1]+Math.sin(eje)*s;cinta([[x+px*m(2),y+py*m(2)],[x-px*m(2),y-py*m(2)]],m(.07),PIE2,.0052,false,1)}
  for(const sd of[-1,1])for(let s=0;s<L;s+=m(1.2)){const x=a0[0]+Math.cos(eje)*(s+m(.6))+px*sd*m(2.4),y=a0[1]+Math.sin(eje)*(s+m(.6))+py*sd*m(2.4);add(cub(m(1.22),m(.9),m(.35)),GRAC,x,gy(x,y)+m(.45),y,-eje,true)}
  zonas.push([(a0[0]+a1[0])/2,(a1[1]+a0[1])/2,L/2+m(3)])}
 {const[x,y]=mira,z=gy(x,y),R_=m(7);// media luna de sauló con barandilla de granito mirando a la ría
  const C=[];for(let k=0;k<=16;k++){const a=eje-Math.PI/2+k/16*Math.PI;C.push([x+Math.cos(a)*R_,y+Math.sin(a)*R_])}C.push([x-Math.cos(eje)*m(3),y-Math.sin(eje)*m(3)]);losa(C,SAU,.003,.006);
  for(let k=0;k<16;k++){const a=eje-Math.PI/2+(k+.5)/16*Math.PI,bx=x+Math.cos(a)*R_,by=y+Math.sin(a)*R_;add(cub(m(.5),m(1),m(2.8)),GRAC,bx,gy(bx,by)+m(.5),by,-a,true)}
  for(const sd of[-1,1]){const bx=x+Math.cos(eje+sd*.9)*R_*.62,by=y+Math.sin(eje+sd*.9)*R_*.62;banco(bx,by,-(eje+sd*.9)+Math.PI/2)}catalejo(x+Math.cos(eje)*R_*.75,y+Math.sin(eje)*R_*.75);
  for(const sd of[-1,1])farola(x-Math.cos(eje)*m(2.5)+Math.cos(eje+Math.PI/2)*sd*m(4),y-Math.sin(eje)*m(2.5)+Math.sin(eje+Math.PI/2)*sd*m(4));zonas.push([x,y,R_+m(2)])}
 // ===== 3) Cruz do Castro: cruz lisa de granito de 12 m sobre gradas =====
 if(D.P.cruz){const[x,y]=D.P.cruz;let z=9;for(const[a,b]of[[0,0],[.04,0],[-.04,0],[0,.04],[0,-.04]])z=Math.min(z,gy(x+a,y+b));const r=-eje;
  for(let k=0;k<4;k++)add(cub(m(10-k*2),m(.35)+(k?0:.02),m(10-k*2)),GRA,x,z+m(.17+k*.35)-(k?0:.01),y,r,true);const zb=z+m(1.4);
  add(cub(m(2.4),m(2.2),m(2.4)),GRAO,x,zb+m(1.1),y,r,true);const H=m(12);add(cub(m(1.05),H,m(.95)),GRAC,x,zb+m(2.2)+H/2,y,r);add(cub(m(4.6),m(1),m(.95)),GRAC,x,zb+m(2.2)+H*.74,y,r);
  zonas.push([x,y,m(9)]);C2.cruz=[x,y]}
 // ===== 4) Curros Enríquez, Encoro da Paisana, setos, miradores, fuente y panel =====
 if(D.P.curros){const[x,y]=D.P.curros,z=gy(x,y),a=rn()*6;add(cub(m(3.2),m(.4),m(2.4)),GRAO,x,z+m(.2),y,-a,true);add(cub(m(1.4),m(2.4),m(1)),GRA,x,z+m(1.6),y,-a,true);
  add(cil(m(.3),m(.38),m(.5),10),BRO,x,z+m(3.05),y);add(new THREE.SphereGeometry(m(.32),12,10),BRO,x,z+m(3.55),y);add(cub(m(.8),m(.5),m(.03)),BRO,x+Math.sin(a)*m(.52),z+m(1.9),y+Math.cos(a)*m(.52),-a);zonas.push([x,y,m(4)])}
 if(D.P.curros_placa){const[x,y]=D.P.curros_placa,z=gy(x,y);add(cub(m(1),m(1.2),m(.4)),GRA,x,z+m(.6),y,0,true);add(cub(m(.6),m(.4),m(.03)),BRO,x,z+m(.9),y+m(.22))}
 if(D.paisana&&D.paisana.length>2){const E=D.paisana;let zm=9;for(const p of E)zm=Math.min(zm,gy(p[0],p[1]));losa(E,AGU,0,.004,zm+.001);cinta(E,m(.8),GRAC,.006,true);
  for(const p of E){if(rn()<.5)continue;add(cub(m(.8),m(.6),m(.5)),GRA,p[0],gy(p[0],p[1])+m(.3),p[1],rn()*3,true)}}
 for(const P of D.setos){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.01)),an=Math.atan2(b[1]-a[1],b[0]-a[0]);
  for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/n,y=a[1]+(b[1]-a[1])*(k+.5)/n;add(cub(L/n+.0008,m(1),m(.8)),SETO,x,gy(x,y)+m(.5),y,-an)}}}
 for(const[x,y]of D.miradores)catalejo(x,y);
 for(const[x,y]of D.fuentes){const z=gy(x,y);add(cil(m(.12),m(.16),m(1),8),NEG,x,z+m(.5),y,0,true);add(cil(m(.2),m(.14),m(.12),10),NEG,x,z+m(1.06),y)}
 for(const[x,y]of D.info){const z=gy(x,y);add(cil(m(.05),m(.05),m(1),6),NEG,x,z+m(.5),y);const p=cub(m(.9),m(.6),m(.04));p.rotateX(-.6);add(p,PAN,x,z+m(1.05),y)}
 for(const[x,y]of D.bancos)banco(x,y,rn()*6);
 // ===== 5) sendas de sauló y escaleras =====
 const SND=D.sendas.map(s=>s[0]);for(const[P,sup]of D.sendas){const ok=[];let cur=[];for(const p of P){const t=T(p[0],p[1]);if(t===1||t===3||t===5)cur.push(p);else{if(cur.length>1)ok.push(cur);cur=[]}}if(cur.length>1)ok.push(cur);
  for(const Q of ok){cinta(Q,m(2),sup==='asphalt'?PIEs:SAU,.0028);for(const p of Q)zonas.push([p[0],p[1],m(2)])}}
 for(const P of D.escaleras){cinta(P,m(2),PIEs,.004);for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;for(let s=m(.35);s<L;s+=m(.35)){const x=a[0]+(b[0]-a[0])*s/L,y=a[1]+(b[1]-a[1])*s/L;cinta([[x+nx*m(.95),y+ny*m(.95)],[x-nx*m(.95),y-ny*m(.95)]],m(.06),PIE2,.0052,false,1)}}for(const p of P)zonas.push([p[0],p[1],m(2)])}
 // farolas y bancos a lo largo de las sendas
 {let acc=0;for(const P of SND)for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;acc+=L;
  while(acc>m(26)){acc-=m(26);const u=Math.max(0,1-acc/L),x=a[0]+(b[0]-a[0])*u+nx*m(1.6),y=a[1]+(b[1]-a[1])*u+ny*m(1.6);if(T(x,y)!==1)continue;farola(x,y);if(!LT&&rn()<.5){const x2=a[0]+(b[0]-a[0])*u-nx*m(1.5),y2=a[1]+(b[1]-a[1])*u-ny*m(1.5);if(T(x2,y2)===1)banco(x2,y2,Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI)}}}}
 // ===== 6) bosque de la ladera norte =====
 const enZ=(x,y)=>{for(const[a,b,r]of zonas)if(Math.abs(a-x)<r&&Math.abs(b-y)<r&&Math.hypot(a-x,b-y)<r)return true;return false};
 const dentroU=(x,y)=>typeof CST!=='undefined'&&CST.U&&dentroP(CST.U,x,y);
 const libre=(x,y,r)=>{for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(T(x+a,y+b)!==1)return false;return true};
 // quitar primero los árboles sueltos que caían en las plazas, sendas y escaleras
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.c2||o.userData.c4||o.count>5000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<84.9||w.x>87.2||w.z<23.45||w.z>26.6)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});C2.oc=n}
 const TR=[],paso=LT?.07:.045;for(let y=23.5;y<=26.4;y+=paso)for(let x=84.95;x<=87.1;x+=paso){const px=x+(rn()-.5)*paso*.9,py=y+(rn()-.5)*paso*.9;
  if(py>25.6&&px<86.6)continue;// junto al hornabeque ya planta castro.js
  if(!libre(px,py,.018)||enZ(px,py)||dentroU(px,py))continue;const n=.55+.25*Math.sin(px*4.1+Math.sin(py*2.7)*1.3)+.2*Math.sin(py*3.3+Math.cos(px*2.1)*2);if(n<.3)continue;
  const r=rn();TR.push([px,py,r<.38?0:r<.65?4:r<.8?1:r<.92?2:3])}
 C2.arboles=TR.length;
 {const esp=[{tr:cil(.003,.0045,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,0),h:[.09,.14],r:[.024,.034],sy:.5,cy:.9,col:[0x2f5f2c,0x356b30,0x2a5528]},// pino piñonero y marítimo
   {tr:cil(.0035,.005,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,1),h:[.07,.11],r:[.03,.042],sy:.85,cy:.7,col:[0x4c8f3a,0x3f7d34,0x5a9440]},// roble
   {tr:cil(.004,.006,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,1),h:[.08,.12],r:[.034,.046],sy:.8,cy:.68,col:[0x3e7a35,0x467f36]},// castaño
   {tr:cil(.002,.003,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,0),h:[.03,.045],r:[.016,.022],sy:1.1,cy:.6,col:[0x24502a,0x2b5a2e]},// camelia
   {tr:cil(.003,.0045,1,5).translate(0,.5,0),cp:castroAbetoCopa(),mat:castroAbetoMat(),h:[.1,.16],r:[.02,.028],sy:4.6,cy:.12,col:[0x223d2b,0x2a4833,0x1f3a2a,0x2d4d36]}];// abeto
  const trM=new THREE.MeshStandardMaterial({color:0x6b4a32,roughness:1}),cpM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true});
  const mm=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),co=new THREE.Color();
  esp.forEach((E,si)=>{const L=TR.filter(p=>p[2]===si);if(!L.length)return;const it=new THREE.InstancedMesh(E.tr,trM,L.length),ic=new THREE.InstancedMesh(E.cp,E.mat||cpM,L.length);it.userData.c2=ic.userData.c2=1;
   L.forEach(([x,y],i)=>{const h=E.h[0]+(E.h[1]-E.h[0])*rn(),r=E.r[0]+(E.r[1]-E.r[0])*rn(),z=gy(x,y)-.003;e.set(0,rn()*6.28,0);q.setFromEuler(e);
    mm.compose(new THREE.Vector3(x,z,y),q,new THREE.Vector3(1,h*E.cy,1));it.setMatrixAt(i,mm);mm.compose(new THREE.Vector3(x,z+h*E.cy,y),q,new THREE.Vector3(r,r*E.sy,r));ic.setMatrixAt(i,mm);
    co.setHex(E.col[(rn()*E.col.length)|0]).offsetHSL(0,0,(rn()-.5)*.06);ic.setColorAt(i,co)});
   it.castShadow=ic.castShadow=!LT;ic.receiveShadow=true;G.add(it,ic)})}
 // ===== juntar =====
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.receiveShadow=true;G.add(mm)}
 for(const[P_,sol]of[[PARTS,false],[SOLID,true]])for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='castro2';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}
  if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}
 scene.add(G);C2.G=G;try{c2Piezas()}catch(e){}C2.ms=Math.round(performance.now()-t0)}
// ---------- fin de castro2.js
