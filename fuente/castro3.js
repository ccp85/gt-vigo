// ---------- Monte do Castro, zona 3 (castro3.js) ----------
// Ladera oeste del Castro, hacia el Paseo do Cronista Xosé María Álvarez Blázquez (OpenStreetMap, la ortofoto y la
// descripción del yacimiento solo como referencia; la geometría es propia):
// · El Castro de Vigo en su recinto real: valla, suelo de tierra, pasarela de madera con barandilla y paneles, los
//   cimientos de piedra de las casas redondas y ovaladas (algunas con vestíbulo) y muretes de terraza, y las tres
//   construcciones reconstruidas: la casa redonda con vestíbulo, el almacén y la casa cuadrangular de época romana.
// · El miradoiro de Martín Códax: plaza de sauló, piedra con placa de bronce, estanque, bancos, catalejo y farola.
// · Sendas, escaleras y el bosque de la ladera oeste (pinos, abetos, robles, castaños y camelias; más de la mitad, pino y abeto), con robles dentro del recinto.
// · Quita el poblado de casas redondas que castro.js ponía al norte de la fortaleza, en un sitio que no era el suyo.
// Datos (coordenadas del juego): fuente/herramientas/castro3_hornear.py a partir de castro_osm.json (© colaboradores de OSM).
const C3D={"sitio":[[84.0674,28.2831],[84.2372,28.2862],[84.416,27.9333],[84.4772,27.7537],[84.4944,27.5198],[84.5105,27.3322],[84.5533,26.9862],[84.2581,27.019],[84.1706,26.8946],[84.1252,26.9021],[84.1106,27.4747],[84.0937,27.6932]],"casa":[[84.1388,27.2543],[84.1828,27.3087],[84.2408,27.253],[84.1969,27.1986]],"codax_agua":[[84.7742,30.325],[84.9192,30.4092],[84.9663,30.3398],[84.833,30.2384]],"sendas":[[[[85.4457,27.0714],[85.3669,27.0534],[85.2877,27.051]],"compacted"],[[[85.2091,28.8053],[85.1864,28.809],[85.175,28.8108],[85.1746,28.8263],[85.1628,28.8436]],"compacted"],[[[85.0247,25.8149],[84.9302,25.969],[84.8596,26.073]],""],[[[85.4728,26.4505],[85.4481,26.5316],[85.3179,26.7532],[85.3057,26.786],[85.1865,27.0213],[85.1128,27.2491],[85.063,27.4268]],"compacted"],[[[85.3988,29.8068],[85.3835,29.9634],[85.3709,30.0117],[85.3592,30.029],[85.336,30.0482],[85.2788,30.073],[85.2,30.055]],"asphalt"],[[[85.063,27.4268],[85.05,27.4905],[85.0108,27.6973],[84.93,28.2037],[84.8684,28.3987],[84.7692,28.7385],[84.7425,28.897],[84.7382,29.0672],[84.9373,29.6973],[84.913,29.7629],[84.8757,29.8923],[84.9051,30.0724],[85.329,30.3268],[85.4195,30.3273]],"compacted"],[[[84.7917,27.4095],[84.9376,27.0158],[84.9952,26.5286],[85.1148,26.2779],[85.2944,25.894],[85.4109,25.7671]],"compacted"],[[[84.678,26.9812],[84.5941,27.1644],[84.5301,27.4523],[84.5101,27.7946],[84.4132,28.0416]],"compacted"],[[[84.913,29.7629],[84.7221,29.7017],[84.488,29.5551],[84.3939,29.2468],[84.3681,28.9274],[84.3967,28.6916],[84.5312,28.2997],[84.6646,27.9543],[84.7756,27.5971],[84.7917,27.4095],[84.678,26.9812],[84.6235,26.8976],[84.6129,26.8685],[84.5608,26.6921]],"compacted"],[[[85.1684,28.627],[85.3464,27.8581],[85.448,27.4254]],"compacted"],[[[85.2091,28.8053],[85.1883,28.7316],[85.1774,28.718],[85.1672,28.6734],[85.1684,28.627]],"compacted"],[[[85.1865,27.0213],[85.2877,27.051]],"compacted"],[[[85.3838,30.3948],[85.1776,30.4902]],"sett"],[[[85.1752,30.5831],[85.4148,30.5131]],"compacted"],[[[85.2428,28.8152],[85.2091,28.8053]],"compacted"],[[[84.6129,26.8685],[84.6823,26.8109],[84.7863,26.2854],[84.8235,26.156],[84.8596,26.073],[84.9474,26.182],[85.1148,26.2779]],"ground"],[[[85.2756,25.743],[85.3203,25.7665],[85.3654,25.7746],[85.4109,25.7671]],"compacted"],[[[84.7777,25.732],[84.6961,25.8224],[84.591,25.9474]],"compacted"],[[[84.7756,27.5971],[84.7948,27.7326],[84.8046,27.7927],[84.814,27.8682],[84.8234,27.9437],[84.821,28.0365],[84.8281,28.2049]],""],[[[85.0629,28.7675],[85.1656,28.7353],[85.1774,28.718]],""],[[[85.0629,28.7675],[85.1566,28.6443],[85.1684,28.627]],""],[[[85.0629,28.7675],[85.175,28.8108]],""],[[[85.0108,27.6973],[85.1014,27.6979]],""],[[[85.05,27.4905],[85.1406,27.4911]],""],[[[85.1128,27.2491],[85.2143,27.2633]],""],[[[85.006,28.7768],[84.9719,28.7824]],""]],"escaleras":[[[85.3179,26.7532],[85.3195,26.6913],[85.3352,26.5192],[85.3136,26.4765],[85.2807,26.4357],[85.1148,26.2779]],[[85.3988,29.8068],[85.3431,29.7696],[85.3325,29.7406],[85.3106,29.7133],[85.3008,29.6533],[85.2902,29.6242],[85.2683,29.597],[85.2585,29.5369],[85.2714,29.4732],[85.2839,29.4249],[85.2847,29.3939],[85.2742,29.3648],[85.2189,29.3122],[85.2318,29.2485],[85.2103,29.2058],[85.1883,29.1785],[85.1546,29.1686],[85.1322,29.1569],[85.1099,29.1451],[85.0652,29.1216],[85.0319,29.0962]],[[85.1628,28.8436],[85.1617,28.8901],[85.1499,28.9074],[85.1385,28.9093],[85.1162,28.8975],[85.1048,28.8994],[85.0915,28.9786],[85.0562,29.0306],[85.0319,29.0962]],[[85.2932,27.2812],[85.3037,27.3103],[85.2747,27.5617],[85.2821,27.7145],[85.3021,27.8192],[85.3237,27.8619],[85.3464,27.8581]],[[84.2092,25.825],[84.346,26.2341],[84.4436,26.4031],[84.5608,26.6921]],[[84.0356,28.6427],[84.4132,28.0416]],[[85.1748,30.5985],[85.1752,30.5831],[85.1776,30.4902]],[[85.0319,29.0962],[84.8503,29.1105]],[[84.8281,28.2049],[84.8265,28.2668],[84.8367,28.3114],[84.8684,28.3987]],[[85.006,28.7768],[85.0629,28.7675]]],"P":{"codax":[84.8424,30.3139]},"bancos":[[85.3272,28.1695],[85.315,28.2023],[85.3029,28.2351],[84.9703,28.8443],[85.0072,28.7304]],"miradores":[[84.9719,28.7824]]};
const C3={hecha:0};window.__C3=C3;
function c3Chk(){if(C3.hecha||!MAPA||!MI)return;if(typeof CST!=='undefined'&&!CST.G)return;
 if(sueloRap(84.3,27.6)==null||sueloRap(84.84,30.3)==null||sueloRap(84.3,26.2)==null)return;
 C3.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>c3Crea())}catch(e){console.warn('castro3',e);C3.err=String(e)+' '+String(e.stack).slice(0,600)}},1600)}
async function c3Crea(){const t0=performance.now(),LT=!!window.LITE,D=C3D,G=new THREE.Group();await tzCede();G.name='castro_zona3';
 const K=.0139,m=v=>v*K;
 const T=(x,y)=>cell(x,y).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=2170;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=71;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(base,var_,n,a=.5)=>lienzo(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const g=(r2()-.5)*var_;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*a})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}});
 await tzCede();const tSAU=grano('#cdb791',.6,2400,.35),tPIE=grano('#9a9387',.6,2400,.45),tAGU=grano('#3f5f5a',.3,700,.25);
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const SAU=M(0xffffff,PO({map:tSAU,roughness:1})),PIEs=M(0xffffff,PO({map:tPIE,roughness:.95})),PIE2=M(0x6f6a62,PO({roughness:.95},-4)),
  AGU=new THREE.MeshStandardMaterial(PO({color:0x9ab0aa,map:tAGU,roughness:.06,metalness:.25,emissive:0x0b2420,emissiveIntensity:.25},-3)),
  GRA=M(0xb3ac9f,{roughness:.92}),GRAO=M(0x8a8376,{roughness:.95}),GRAC=M(0xc9c3b6,{roughness:.88}),
  HIE=M(0x2b2a29,{metalness:.55,roughness:.55}),OXI=M(0x4a3626,{metalness:.45,roughness:.7}),BRO=M(0x6b5338,{metalness:.65,roughness:.45}),
  MAD=M(0x8a6040,{roughness:.9}),NEG=M(0x24272b,{metalness:.5,roughness:.5}),PAN=M(0x2d4a63,{roughness:.6}),SETO=arbSeto(M(0x2c5f2a,{roughness:1})),
  LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),CESP=M(0x5b8f3e,PO({roughness:1}));
 await tzCede();const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 await tzCede();const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let u=((x-a[0])*dx+(y-a[1])*dy)/l;u=Math.max(0,Math.min(1,u));return Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const cinta=(pts,w,mat,h=.003,cerr=false,uvk=1/m(3))=>{const P=cerr?pts.concat([pts[0]]):pts;let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const n=Math.max(1,Math.ceil(L/.012)),nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2;
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const A=[p[0]+nx,p[1]+ny],B=[p[0]-nx,p[1]-ny],C=[q[0]-nx,q[1]-ny],Dd=[q[0]+nx,q[1]+ny];const u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;
    const Y=r=>gy(r[0],r[1])+h;raw(mat,[A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1],A[0],Y(A),A[1],Dd[0],Y(Dd),Dd[1],C[0],Y(C),C[1]],[0,u0,w*uvk,u1,w*uvk,u0,0,u0,0,u1,w*uvk,u1])}}};
 await tzCede();const losa=(P,mat,h=.003,paso=.006,h0=null,uvk=1/m(3))=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(let y=y0;y<y1;y+=paso)for(let x=x0;x<x1;x+=paso){if(!dentroP(P,x+paso/2,y+paso/2))continue;const H=(a,b)=>h0!=null?h0:gy(a,b)+h;const a=[x,H(x,y),y],b=[x+paso,H(x+paso,y),y],c=[x+paso,H(x+paso,y+paso),y+paso],d=[x,H(x,y+paso),y+paso];
   raw(mat,[...a,...d,...c,...a,...c,...b],[x*uvk,y*uvk,x*uvk,(y+paso)*uvk,(x+paso)*uvk,(y+paso)*uvk,x*uvk,y*uvk,(x+paso)*uvk,(y+paso)*uvk,(x+paso)*uvk,y*uvk])}};
 const rect=(cx,cy,w,l,a)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[cx+Math.cos(a)*i*w/2-Math.sin(a)*j*l/2,cy+Math.sin(a)*i*w/2+Math.cos(a)*j*l/2]);
 await tzCede();const zonas=[];const libreAqui=[];// huecos para no plantar árboles
 const banco=(x,y,a)=>{const z=gy(x,y);add(cub(m(1.8),m(.06),m(.45)),MAD,x,z+m(.45),y,-a);add(cub(m(1.8),m(.35),m(.05)),MAD,x-Math.sin(a)*m(.22),z+m(.72),y+Math.cos(a)*m(.22),-a);for(const s of[-1,1])add(cub(m(.06),m(.45),m(.5)),NEG,x+Math.cos(a)*s*m(.75),z+m(.22),y+Math.sin(a)*s*m(.75),-a,true)};
 const farola=(x,y)=>{const z=gy(x,y),H=m(3.6);add(cil(m(.05),m(.08),H,8),NEG,x,z+H/2,y,0,true);add(new THREE.CylinderGeometry(m(.12),m(.2),m(.45),6),LUZ,x,z+H+m(.2),y);add(new THREE.ConeGeometry(m(.26),m(.22),6),NEG,x,z+H+m(.53),y)};
 const catalejo=(x,y)=>{const z=gy(x,y);add(cil(m(.08),m(.1),m(1.2),8),NEG,x,z+m(.6),y,0,true);const tb=cil(m(.1),m(.13),m(.55),10);tb.rotateZ(Math.PI/2-.15);add(tb,NEG,x,z+m(1.3),y,Math.PI/2);add(cub(m(.3),m(.25),m(.25)),NEG,x,z+m(1.25),y)};
 await tzCede();const canon=(x,y,a)=>{const z=gy(x,y);add(cub(m(1.5),m(.55),m(1)),GRA,x,z+m(.27),y,-a,true);const c=cil(m(.15),m(.22),m(2.6),10);c.rotateZ(Math.PI/2-.06);add(c,HIE,x,z+m(.8),y,-a);add(new THREE.SphereGeometry(m(.22),8,6),HIE,x-Math.cos(a)*m(1.3),z+m(.76),y+Math.sin(a)*m(1.3))};
 // ===== 1) el Castro de Vigo: recinto vallado con los restos excavados y las tres casas reconstruidas =====
 const S=D.sitio;let scx=0,scy=0;await tzCede();for(const p of S){await tzCede();scx+=p[0];scy+=p[1]}await tzCede();scx/=S.length;await tzCede();scy/=S.length;
 let sxx=0,sxy=0,syy=0;await tzCede();for(const p of S){await tzCede();const a=p[0]-scx,b=p[1]-scy;sxx+=a*a;sxy+=a*b;syy+=b*b}await tzCede();const th=.5*Math.atan2(2*sxy,sxx-syy),ux=Math.cos(th),uy=Math.sin(th);// eje largo del recinto
 const dPol=(P,x,y)=>{let d=9;for(let i=0;i<P.length;i++)d=Math.min(d,dSeg(x,y,P[i],P[(i+1)%P.length]));return d};
 const tTIE=grano('#8a7556',.6,2600,.4),TIE=M(0xffffff,PO({map:tTIE,roughness:1})),PIEC=M(0xffffff,{map:grano('#8d867a',.9,2600,.55),roughness:1}),PIEC2=M(0xffffff,{map:grano('#7a7368',.9,2600,.55),roughness:1}),
  PAJA=M(0xa88a52,{roughness:1,flatShading:true}),PAJA2=M(0x8f7444,{roughness:1,flatShading:true}),TELLA=M(0x9c4a32,{roughness:.9,flatShading:true}),VALLA=M(0x3c4a3a,{metalness:.3,roughness:.7}),MADC=M(0x7a5a3c,{roughness:.95});
 await tzCede();losa(S,TIE,.0024,.006);
 // valla perimetral con la entrada del lado del Paseo do Cronista
 await tzCede();{let ie=0,bd=9;await tzCede();for(let i=0;i<S.length;i++){await tzCede();const a=S[i],b=S[(i+1)%S.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,d=mx+my*0;if(d<bd){bd=d;ie=i}}
  await tzCede();for(let i=0;i<S.length;i++){await tzCede();const a=S[i],b=S[(i+1)%S.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/m(2.2)));
   await tzCede();for(let k=0;k<n;k++){await tzCede();const u0=k/n,u1=(k+1)/n;if(i===ie&&Math.abs((u0+u1)/2-.5)<.6/n+.03){if(Math.abs((u0+u1)/2-.5)<.5/n){C3.entrada=[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5]}continue}
    const p=[a[0]+(b[0]-a[0])*u0,a[1]+(b[1]-a[1])*u0],q=[a[0]+(b[0]-a[0])*u1,a[1]+(b[1]-a[1])*u1],zp=gy(...p),zq=gy(...q),H=m(1.5);
    add(cub(m(.08),H,m(.08)),VALLA,p[0],zp+H/2,p[1],0,true);await tzCede();for(const h of[m(.15),m(.8),H])barra([p[0],zp+h,p[1]],[q[0],zq+h,q[1]],m(.02),VALLA,4)}}}
 await tzCede();const ocup=[];const verde=(x,y,r)=>{for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(T(x+a,y+b)!==1)return false;return true};
 const cercaCalle=(x,y,R)=>{for(let k=0;k<12;k++){const a=k/12*6.283;for(const f of[.5,1])if(T(x+Math.cos(a)*R*f,y+Math.sin(a)*R*f)===2)return true}return false};// el borde del Paseo do Cronista tiene un talud verde más alto
 const libreS=(x,y,r,mg=m(3.5))=>dentroP(S,x,y)&&dPol(S,x,y)>r+mg&&!cercaCalle(x,y,r+m(6))&&verde(x,y,r)&&ocup.every(([a,b,c])=>Math.hypot(a-x,b-y)>r+c);
 // pasarela de madera por el eje del recinto
 let a0=9,a1=-9;await tzCede();for(const p of S){await tzCede();const a=(p[0]-scx)*ux+(p[1]-scy)*uy;a0=Math.min(a0,a);a1=Math.max(a1,a)}
 await tzCede();const PAS=[];await tzCede();for(let s=a0+m(3);s<=a1-m(3);s+=m(2)){await tzCede();const x=scx+ux*s,y=scy+uy*s;if(dentroP(S,x,y))PAS.push([x,y])}
 await tzCede();const tTAB=lienzo(64,64,(x,w,h)=>{x.fillStyle='#8a6a48';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'#7d5f40':'#93714d';x.fillRect(0,i*8,w,7)}x.fillStyle='#4a3826';for(let i=0;i<8;i++)x.fillRect(0,i*8+7,w,1)}),TAB=M(0xffffff,PO({map:tTAB,roughness:.95},-3));
 if(PAS.length>1){cinta(PAS,m(1.6),TAB,m(.45),false,1/m(1.6));await tzCede();for(let i=0;i<PAS.length;i++){await tzCede();const[x,y]=PAS[i],z=gy(x,y);await tzCede();for(const sd of[-1,1]){await tzCede();const px=x-uy*sd*m(.85),py=y+ux*sd*m(.85);add(cub(m(.08),m(1.5),m(.08)),MADC,px,z+m(.75),py,0,true);
   if(i<PAS.length-1){const[x2,y2]=PAS[i+1];barra([px,z+m(1.45),py],[x2-uy*sd*m(.85),gy(x2,y2)+m(1.45),y2+ux*sd*m(.85)],m(.03),MADC,4)}}await tzCede();ocup.push([x,y,m(1.3)])}
  await tzCede();for(const k of[1,Math.floor(PAS.length/2),PAS.length-2]){await tzCede();const p=PAS[Math.max(0,Math.min(PAS.length-1,k))];if(!p)continue;const x=p[0]-uy*m(1.6),y=p[1]+ux*m(1.6),z=gy(x,y);add(cil(m(.05),m(.05),m(1),6),NEG,x,z+m(.5),y);const pl=cub(m(.9),m(.6),m(.04));pl.rotateX(-.6);add(pl,PAN,x,z+m(1.05),y,-th)}}
 // casa cuadrangular (de la época romana) en su planta, con tejado de tella
 await tzCede();const casaQ=()=>{let P=D.casa;let cx=0,cy=0;for(const p of P){cx+=p[0];cy+=p[1]}cx/=P.length;cy/=P.length;
  if(!libreS(cx,cy,m(3.5),m(2))){let best=null;for(let k=0;k<300&&!best;k++){const a=k*2.4,d=m(2)+k*m(.3),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;if(libreS(x,y,m(3.5),m(2)))best=[x,y]}if(!best)return[scx,scy];if(best){P=P.map(p=>[p[0]-cx+best[0],p[1]-cy+best[1]]);cx=best[0];cy=best[1]}}let z=9;for(const p of P)z=Math.min(z,gy(p[0],p[1]));
  const a=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),wa=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),wb=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),H=m(2.2);
  add(cub(wa,H+.01,wb),PIEC,cx,z+H/2-.005,cy,-a,true);const tj=new THREE.ConeGeometry(1,m(2.2),4,1);tj.rotateY(Math.PI/4);tj.scale(wa/Math.SQRT2*1.12,1,wb/Math.SQRT2*1.12);add(tj,TELLA,cx,z+H+m(1.1),cy,-a);
  add(cub(m(1),m(1.8),m(.12)),MADC,cx+Math.sin(a)*wb/2,z+m(.9),cy-Math.cos(a)*wb/2,-a);ocup.push([cx,cy,Math.max(wa,wb)/2+m(1)]);C3.casaQ=[cx,cy];return[cx,cy]};
 await tzCede();const cq=D.casa&&D.casa.length>=4?casaQ():[scx,scy];
 // casa redonda con vestíbulo y alpendre/almacén, junto a la cuadrangular
 const redonda=(x,y,R,H,mat,vest,ang)=>{const z=gy(x,y)-.004;const n=20;for(let k=0;k<n;k++){const a=k/n*6.283;if(vest&&Math.abs(((a-ang+9.42)%6.283)-3.14)<.22)continue;// hueco de la puerta
   const px=x+Math.cos(a)*R,py=y+Math.sin(a)*R;add(cub(2*R*Math.sin(Math.PI/n)+.0008,H,m(.55)),PIEC,px,z+H/2,py,-a+Math.PI/2,true)}
  const tj=new THREE.ConeGeometry(R*1.32,R*1.25,16,1);const pa=tj.attributes.position;for(let i=0;i<pa.count;i++)if(pa.getY(i)<0)pa.setY(i,pa.getY(i)+(rn()-.5)*m(.12));add(tj,mat,x,z+H+R*.6,y);
  if(vest){for(const sd of[-1,1]){for(let k=1;k<=4;k++){const a=ang+sd*(.25+k*.14),rr=R+m(1.6),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;add(cub(m(.75),m(1.1),m(.5)),PIEC2,px,gy(px,py)+m(.55),py,-a+Math.PI/2,true)}}
   add(cub(m(.9),m(1.6),m(.1)),MADC,x+Math.cos(ang)*R,z+m(.8),y+Math.sin(ang)*R,-ang+Math.PI/2)}ocup.push([x,y,R+m(vest?2.4:1)])};
 await tzCede();{const cand=(d0,r)=>{for(let k=0;k<160;k++){const a=k*2.4,d=d0+k*m(.25),x=cq[0]+Math.cos(a)*d,y=cq[1]+Math.sin(a)*d;if(libreS(x,y,r))return[x,y]}return null};
  const c1=cand(m(9),m(4.6))||cand(m(4),m(3.6));if(c1){const ang=Math.atan2(cq[1]-c1[1],cq[0]-c1[0]);await tzCede();redonda(c1[0],c1[1],m(3),m(2),PAJA,true,ang);await tzCede();C3.casaRedonda=c1}
  const c2=cand(m(7),m(2.6));if(c2){redonda(c2[0],c2[1],m(1.9),m(1.7),PAJA2,false,0);await tzCede();C3.almacen=c2}}
 // restos excavados: cimientos circulares y ovalados de piedra, algunos con vestíbulo, y muretes de terraza
 await tzCede();{let n=0;await tzCede();for(let t=0;t<1500&&n<16;t++){await tzCede();const s=a0+rn()*(a1-a0),o=(rn()-.5)*.25,x=scx+ux*s-uy*o,y=scy+uy*s+ux*o,R=m(2)+rn()*m(1.4);if(!libreS(x,y,R+m(.6)))continue;
   const z=gy(x,y)-.003,ov=.85+rn()*.3,rot=rn()*6,nn=18,hb=m(.4)+rn()*m(.5),hu=rn()*6;await tzCede();for(let k=0;k<nn;k++){await tzCede();const a=k/nn*6.283;if(Math.abs(((a-hu+9.42)%6.283)-3.14)<.25)continue;if(rn()<.12)continue;// tramos caídos
    const lx=Math.cos(a)*R,ly=Math.sin(a)*R*ov,px=x+Math.cos(rot)*lx-Math.sin(rot)*ly,py=y+Math.sin(rot)*lx+Math.cos(rot)*ly,h=hb*(.55+rn()*.7);add(cub(2*R*Math.sin(Math.PI/nn)+.0006,h,m(.5)),rn()<.5?PIEC:PIEC2,px,z+h/2,py,-(a+rot)+Math.PI/2,true)}
   await tzCede();if(rn()<.4)for(let k=1;k<=3;k++){await tzCede();const a=hu+(rn()<.5?1:-1)*(.3+k*.18),rr=R+m(1.3),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;add(cub(m(.7),hb*.7,m(.45)),PIEC2,px,gy(px,py)+hb*.35,py,-a+Math.PI/2,true)}
   ocup.push([x,y,R+m(.6)]);n++}await tzCede();C3.cimientos=n}
 await tzCede();{let nt=0;await tzCede();for(let s=a0+m(6);s<a1-m(6);s+=m(11)){await tzCede();const cx=scx+ux*s,cy=scy+uy*s;const L=[];await tzCede();for(let o=-.2;o<=.2;o+=m(.8)){await tzCede();const x=cx-uy*o,y=cy+ux*o;if(dentroP(S,x,y)&&dPol(S,x,y)>m(1)&&ocup.every(([a,b,c])=>Math.hypot(a-x,b-y)>c))L.push([x,y])}
   await tzCede();for(const[x,y]of L){await tzCede();add(cub(m(.85),m(.6),m(.6)),PIEC2,x,gy(x,y)+m(.25),y,-th+Math.PI/2+(rn()-.5)*.2,true)}await tzCede();nt+=L.length}await tzCede();C3.muretes=nt}
 await tzCede();zonas.push(...S.map(p=>[p[0],p[1],m(2)]));await tzCede();for(const[a,b,c]of ocup){await tzCede();zonas.push([a,b,c]);}
 await tzCede();C3.sitio=[scx,scy];
 // ===== 2) miradoiro de Martín Códax: plaza, piedra con placa de bronce y estanque =====
 if(D.P.codax){const[x,y]=D.P.codax,z=gy(x,y);const C=[];await tzCede();for(let k=0;k<20;k++){await tzCede();const a=k/20*6.283;C.push([x+Math.cos(a)*m(9),y+Math.sin(a)*m(9)])}await tzCede();losa(C,SAU,.0026,.006);
  const pd=new THREE.DodecahedronGeometry(m(1),0);await tzCede();pd.scale(.75,1.4,.5);await tzCede();add(pd,GRA,x,z+m(1.2),y,.3,true);await tzCede();add(cub(m(.7),m(.5),m(.03)),BRO,x+Math.sin(.3)*m(.42),z+m(1.4),y+Math.cos(.3)*m(.42),.3);
  if(D.codax_agua&&D.codax_agua.length>2){const E=D.codax_agua;let zm=-9;await tzCede();for(const p of E){await tzCede();zm=Math.max(zm,gy(p[0],p[1]));}await tzCede();losa(E,AGU,0,.004,zm+.0045);await tzCede();cinta(E,m(.6),GRAC,.0055,true)}
  await tzCede();for(let k=0;k<3;k++){await tzCede();const a=k*2.1+.5,bx=x+Math.cos(a)*m(6.5),by=y+Math.sin(a)*m(6.5);banco(bx,by,-a+Math.PI/2)}await tzCede();catalejo(x+m(7.5),y);await tzCede();farola(x-m(7),y+m(3));await tzCede();zonas.push([x,y,m(10)])}
 await tzCede();for(const[x,y]of D.miradores){catalejo(x,y)}await tzCede();for(const[x,y]of D.bancos){await tzCede();if(T(x,y)===1||T(x,y)===3||T(x,y)===5)banco(x,y,rn()*6)}
 // ===== 3) sendas y escaleras =====
 await tzCede();for(const[P,sup]of D.sendas){await tzCede();const ok=[];let cur=[];await tzCede();for(const p of P){await tzCede();const t=T(p[0],p[1]);if(t===1||t===3||t===5)cur.push(p);else{if(cur.length>1)ok.push(cur);cur=[]}}await tzCede();if(cur.length>1)ok.push(cur);await tzCede();for(const Q of ok){await tzCede();cinta(Q,m(2),sup==='asphalt'?PIEs:SAU,.0028);await tzCede();for(const p of Q)zonas.push([p[0],p[1],m(2)])}}
 await tzCede();for(const P of D.escaleras){await tzCede();cinta(P,m(2),PIEs,.004);await tzCede();for(let i=0;i<P.length-1;i++){await tzCede();const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;await tzCede();for(let s=m(.35);s<L;s+=m(.35)){const x=a[0]+(b[0]-a[0])*s/L,y=a[1]+(b[1]-a[1])*s/L;cinta([[x+nx*m(.95),y+ny*m(.95)],[x-nx*m(.95),y-ny*m(.95)]],m(.06),PIE2,.0052,false,1)}}await tzCede();for(const p of P){await tzCede();zonas.push([p[0],p[1],m(2)])}}
 // ===== 4) bosque de la ladera oeste y robles dentro del recinto =====
 await tzCede();const enZ=(x,y)=>{for(const[a,b,r]of zonas)if(Math.abs(a-x)<r&&Math.abs(b-y)<r&&Math.hypot(a-x,b-y)<r)return true;return false};
 const libre=(x,y,r)=>{for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(T(x+a,y+b)!==1)return false;return true};
 await tzCede();{const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;
  await tzCede();await tzPara(scene,o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.c3||o.userData.c2||o.userData.c4||o.count>5000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<83.8||w.x>85.6||w.z<25.6||w.z>30.7)continue;if(enZ(w.x,w.z)||(dentroP(S,w.x,w.z)&&!ocup.length)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});await tzCede();C3.oc=n}
 await tzCede();const TR=[],paso=LT?.065:.042;await tzCede();for(let y=25.8;y<=30.5;y+=paso){await tzCede();for(let x=83.9;x<=84.56;x+=paso){await tzCede();const px=x+(rn()-.5)*paso*.9,py=y+(rn()-.5)*paso*.9;
  if(!libre(px,py,.016)||enZ(px,py)||dentroP(S,px,py))continue;const n=.6+.25*Math.sin(px*4.3+Math.sin(py*2.2)*1.5)+.15*Math.sin(py*3.1);if(n<.33)continue;const r=rn();TR.push([px,py,r<.32?0:r<.57?4:r<.8?1:r<.92?2:3])}}
 // robles grandes dentro del recinto, en los bordes (el yacimiento está bajo los árboles)
 await tzCede();for(let i=0;i<S.length;i++){await tzCede();const a=S[i],b=S[(i+1)%S.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);await tzCede();for(let s=m(4);s<L;s+=m(9)){await tzCede();const x0=a[0]+(b[0]-a[0])*s/L,y0=a[1]+(b[1]-a[1])*s/L,x=x0+(scx-x0)*.12,y=y0+(scy-y0)*.12;if(dentroP(S,x,y)&&ocup.every(([p,q,c])=>Math.hypot(p-x,q-y)>c+m(1.5)))TR.push([x,y,1])}}
 await tzCede();C3.arboles=TR.length;
 await tzCede();{const esp=[{tr:cil(.003,.0045,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,0),h:[.09,.14],r:[.024,.034],sy:.5,cy:.9,col:[0x2f5f2c,0x356b30,0x2a5528]},// pino piñonero y marítimo
   {tr:cil(.0035,.005,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,1),h:[.07,.11],r:[.03,.042],sy:.85,cy:.7,col:[0x4c8f3a,0x3f7d34,0x5a9440]},// roble
   {tr:cil(.004,.006,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,1),h:[.08,.12],r:[.034,.046],sy:.8,cy:.68,col:[0x3e7a35,0x467f36]},// castaño
   {tr:cil(.002,.003,1,5).translate(0,.5,0),cp:new THREE.IcosahedronGeometry(1,0),h:[.03,.045],r:[.016,.022],sy:1.1,cy:.6,col:[0x24502a,0x2b5a2e]},// camelia
   {tr:cil(.003,.0045,1,5).translate(0,.5,0),cp:castroAbetoCopa(),mat:castroAbetoMat(),h:[.1,.16],r:[.02,.028],sy:4.6,cy:.12,col:[0x223d2b,0x2a4833,0x1f3a2a,0x2d4d36]}];// abeto
  await tzCede();const trM=new THREE.MeshStandardMaterial({color:0x6b4a32,roughness:1}),cpM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,flatShading:true});
  const mm=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),co=new THREE.Color();
  await tzCede();esp.forEach((E,si)=>{const L=TR.filter(p=>p[2]===si);if(!L.length)return;const it=new THREE.InstancedMesh(E.tr,trM,L.length),ic=new THREE.InstancedMesh(E.cp,E.mat||cpM,L.length);it.userData.c3=ic.userData.c3=1;
   L.forEach(([x,y],i)=>{const h=E.h[0]+(E.h[1]-E.h[0])*rn(),r=E.r[0]+(E.r[1]-E.r[0])*rn(),z=gy(x,y)-.003;e.set(0,rn()*6.28,0);q.setFromEuler(e);
    mm.compose(new THREE.Vector3(x,z,y),q,new THREE.Vector3(1,h*E.cy,1));it.setMatrixAt(i,mm);mm.compose(new THREE.Vector3(x,z+h*E.cy,y),q,new THREE.Vector3(r,r*E.sy,r));ic.setMatrixAt(i,mm);
    co.setHex(E.col[(rn()*E.col.length)|0]).offsetHSL(0,0,(rn()-.5)*.06);ic.setColorAt(i,co)});
   it.castShadow=ic.castShadow=!LT;ic.receiveShadow=true;G.add(it,ic)})}
 // ===== juntar =====
 await tzCede();for(const[mat,R]of RAW){await tzCede();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.receiveShadow=true;G.add(mm)}
 await tzCede();for(const[P_,sol]of[[PARTS,false],[SOLID,true]]){await tzCede();for(const[mat,gs]of P_){await tzCede();if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name='castro3';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}
  if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}}
 await tzCede();scene.add(G);await tzCede();C3.G=G;await tzCede();C3.ms=Math.round(performance.now()-t0)}
// ---------- fin de castro3.js
