// ---------- Navia con detalle (navia.js) ----------
// Ampliación de San Paio de Navia tal como está a finales de 2026. La Xunta urbanizó los polígonos 1, 2 y 3 del Plan
// Parcial (unas 1.600 vivendas protexidas; el polígono 1 terminó en junio de 2025) y las calles ya estaban en el juego,
// pero el catastro todavía no tiene los edificios, así que las manzanas salían como solares beis vacíos. Ahora:
// · Bloques nuevos de vivienda protegida (bajo comercial + 5 a 7 plantas), en lámina, con portales, terrazas con
//   barandilla de vidrio, carpinterías oscuras, cubierta plana con petos, casetones y placas solares; de noche se
//   encienden ventanas sueltas. Tres acabados: revoco blanco, blanco con paneles cerámicos y gris claro con color.
// · Manzanas en obra: estructura de hormigón a medio subir con encofrados y puntales, grúa torre (gira despacio),
//   valla de obra, casetas, palés de ladrillo, montones de áridos, contenedor y el cartel de la obra.
// · Solares a la espera (polígonos 2 y 3): hierba seca, toxos y silvas, rodadas de máquinas y el cartel de la parcela.
// · Parque central y ramblas con césped, sendas, árboles recién plantados con sus tutores, bancos y farolas LED.
// · Parque infantil con el tobogán en forma de faro, columpios, balancines y red de trepar sobre suelo de caucho.
// · Carballeiras que se conservan dentro de la ampliación (robles grandes sobre hojarasca).
// Las formas son las de las manzanas del juego; qué uso tiene cada una es una interpretación (no hay planos públicos
// de cada parcela). Datos: fuente/herramientas/navia_hornear.py → herramientas/navia_datos.json.
const NVD=__NAVIA_DATOS__;
const NV={roots:new Map(),hecha:{}};window.__NV=NV;
function nvChk(){if(!MAPA||!MI)return;for(const zid of['oeste','sur']){const z=ZROOTS.find(q=>q.root&&q.root.name===zid&&q.root.parent);if(!z||NV.roots.get(zid)===z.root)continue;
  const B=NVD.m.filter(b=>b.z===zid);if(!B.length)continue;if(sueloRap(B[0].c[0],B[0].c[1])==null)continue;const r=z.root;NV.roots.set(zid,r);
  setTimeout(()=>{if(!r.parent)return;try{nvCrea(r,zid,B)}catch(e){console.warn('navia',e);NV.err=String(e)+' '+String(e.stack).slice(0,600)}},2900)}}
function nvCrea(root,zid,BL){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='navia_detalle_'+zid;
 const K=.0139,m=v=>v*K;
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=zid==='sur'?2025:1996;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const lienzo=(w,h,f,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=31;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(base,var_,n,a=.5,w=128)=>lienzo(w,w,(x,W,H)=>{x.fillStyle=base;x.fillRect(0,0,W,H);for(let i=0;i<n;i++){const g=(r2()-.5)*var_;x.fillStyle=`rgba(${g>0?255:0},${g>0?255:0},${g>0?255:0},${Math.abs(g)*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}});
 // ---------------- fachadas: una tesela = 12 m de ancho (4 huecos de 3 m) x 12 m de alto (4 plantas de 3 m)
 // esquemas: 0 revoco blanco con terrazas, 1 blanco con paneles cerámicos terracota, 2 gris claro con antepechos de color
 const ESQ=[{muro:'#efece5',panel:null,marco:'#2d3035',ante:'#d9dde0'},{muro:'#f1eee8',panel:'#b8613f',marco:'#3a3d42',ante:'#cfd6da'},{muro:'#d9dbd8',panel:'#5f8f86',marco:'#26292d',ante:'#e8c94e'}];
 const fachada=(e,noche)=>lienzo(512,512,(x,W,H)=>{const E=ESQ[e];const fw=128,fh=128;
  if(noche){x.fillStyle='#000';x.fillRect(0,0,W,H)}else{x.fillStyle=E.muro;x.fillRect(0,0,W,H);for(let i=0;i<2500;i++){const g=r2()-.5;x.fillStyle=`rgba(${g>0?255:60},${g>0?255:60},${g>0?255:60},${Math.abs(g)*.12})`;x.fillRect(r2()*W,r2()*H,2,2)}}
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){const px=i*fw,py=j*fh;
   // panel de color entre huecos (esquemas 1 y 2) y forjado marcado
   if(!noche&&E.panel&&i%2===1){x.fillStyle=E.panel;x.fillRect(px+4,py+6,fw-8,fh-12);if(e===1){x.fillStyle='rgba(0,0,0,.18)';for(let k=1;k<6;k++)x.fillRect(px+4,py+6+k*(fh-12)/6,fw-8,1.5)}}
   if(!noche){x.fillStyle='rgba(0,0,0,.10)';x.fillRect(px,py+fh-4,fw,4)}
   const ww=i%2===0?78:64,wh=i%2===0?92:66,wx=px+(fw-ww)/2,wy=py+(i%2===0?20:30);   // balconera (puerta de terraza) o ventana
   if(noche){if(r2()<.28){const c=r2()<.7?'#ffcf86':r2()<.5?'#fff1cf':'#bcd8ff';x.fillStyle=c;x.fillRect(wx+5,wy+5,ww-10,wh-10)}continue}
   x.fillStyle=E.marco;x.fillRect(wx,wy,ww,wh);
   const gr=x.createLinearGradient(wx,wy,wx+ww,wy+wh);gr.addColorStop(0,'#6f8ea3');gr.addColorStop(.5,'#9fb8c6');gr.addColorStop(1,'#4d6575');x.fillStyle=gr;x.fillRect(wx+5,wy+5,ww-10,wh-10);
   x.fillStyle=E.marco;x.fillRect(wx+ww/2-2,wy+4,4,wh-8);
   // estor o cortina en algunas
   if(r2()<.45){x.fillStyle=['#e9e2d2','#d8d2c4','#c9c2b0','#f4efe4'][Math.floor(r2()*4)];x.fillRect(wx+5,wy+5,ww-10,(wh-10)*(.2+r2()*.5))}
   // persiana de lamas en las ventanas pequeñas
   if(i%2===1&&r2()<.5){x.fillStyle='#8a8f94';const hh=(wh-10)*(.3+r2()*.6);x.fillRect(wx+5,wy+5,ww-10,hh);x.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<hh;k+=4)x.fillRect(wx+5,wy+5+k,ww-10,1)}
   // antepecho de vidrio en las balconeras
   if(i%2===0){x.fillStyle=E.ante;x.globalAlpha=.55;x.fillRect(px+8,py+fh-46,fw-16,36);x.globalAlpha=1;x.fillStyle=E.marco;x.fillRect(px+8,py+fh-48,fw-16,3)}
   else{x.fillStyle='rgba(255,255,255,.6)';x.fillRect(wx-4,wy+wh,ww+8,4)}}});
 const bajoTex=(noche)=>lienzo(512,171,(x,W,H)=>{// 12 m x 4 m: dos locales y un portal
  if(noche){x.fillStyle='#000';x.fillRect(0,0,W,H)}else{x.fillStyle='#5b5f63';x.fillRect(0,0,W,H);x.fillStyle='#4a4d51';x.fillRect(0,H-14,W,14)}
  for(let i=0;i<3;i++){const px=i*W/3+8,pw=W/3-16;
   if(noche){if(i===1||r2()<.35){x.fillStyle=i===1?'#fff0c8':'#ffe2a8';x.fillRect(px+4,24,pw-8,H-44)}continue}
   const gr=x.createLinearGradient(0,20,0,H);gr.addColorStop(0,'#40505c');gr.addColorStop(1,'#7f95a2');x.fillStyle=gr;x.fillRect(px,20,pw,H-36);
   x.fillStyle='#202326';x.fillRect(px,20,pw,4);for(let k=1;k<3;k++)x.fillRect(px+k*pw/3,20,3,H-36);
   if(i===1){x.fillStyle='#7a5a3c';x.fillRect(px+pw/2-30,34,60,H-50);x.fillStyle='#c9b48a';x.fillRect(px+pw/2+18,H/2+6,4,14);x.fillStyle='#e8e4da';x.font='bold 15px Arial';x.textAlign='center';x.fillText(String(1+Math.floor(r2()*40)),px+pw/2,30)}
   else if(r2()<.5){x.fillStyle='#f4f1e8';x.fillRect(px+pw*.25,44,pw*.5,46);x.fillStyle='#c0392b';x.font='bold 13px Arial';x.textAlign='center';x.fillText('SE ALUGA',px+pw/2,64);x.fillStyle='#333';x.font='11px Arial';x.fillText('LOCAL',px+pw/2,80)}}});
 const tFAC=[0,1,2].map(e=>fachada(e,false)),tFACn=[0,1,2].map(e=>fachada(e,true)),tBAJ=bajoTex(false),tBAJn=bajoTex(true);
 const tGRAV=grano('#8d8a84',.6,2600,.4),tCES=grano('#5f8a3e',.5,2600,.35),tSECO=grano('#9c9466',.7,2800,.4),tTER=grano('#8a7557',.6,2600,.4),tHOJA=grano('#6b5a3a',.7,2600,.45),
  tCAU=grano('#3f7f9a',.35,1600,.3),tCAU2=grano('#7bb24b',.35,1600,.3),tSAI=grano('#cfc6b0',.5,2000,.35),tHOR=grano('#a9a7a1',.5,2200,.35);
 const tFARO=lienzo(64,128,(x,W,H)=>{for(let j=0;j<6;j++){x.fillStyle=j%2?'#f3f1ec':'#d23a32';x.fillRect(0,j*H/6,W,H/6)}},false);
 const tVALLA=lienzo(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='rgba(235,238,240,1)';x.lineWidth=2;for(let i=0;i<=W;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(let j=0;j<=H;j+=18){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}x.lineWidth=5;x.strokeRect(2,2,W-4,H-4)});
 const tCELO=lienzo(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='#e8b820';x.lineWidth=5;x.strokeRect(3,3,W-6,H-6);x.lineWidth=3;x.beginPath();for(let k=-H;k<W;k+=32){x.moveTo(k,H);x.lineTo(k+H,0)}x.stroke();x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke()});
 const cartel=(l1,l2,l3,fondo='#ffffff',tinta='#1d3b6e')=>lienzo(512,256,(x,W,H)=>{x.fillStyle=fondo;x.fillRect(0,0,W,H);x.fillStyle=tinta;x.fillRect(0,0,W,52);x.fillStyle='#fff';x.font='bold 30px Arial';x.textAlign='center';x.fillText(l1,W/2,37);
  x.fillStyle=tinta;x.font='bold 30px Arial';x.fillText(l2,W/2,116);x.font='22px Arial';x.fillText(l3,W/2,160);x.fillStyle='#6f7a86';for(let i=0;i<3;i++)x.fillRect(70,190+i*14,W-140-r2()*80,6)},false);
 const tOBRA=cartel('SAN PAIO DE NAVIA','Construción de vivendas','de promoción pública · Polígono 1'),tPARC=cartel('SAN PAIO DE NAVIA','Parcela residencial','Plan Parcial · solo urbanizado','#ffffff','#2c6e49');
 const FAC=tFAC.map((t,i)=>M(0xffffff,{map:t,emissiveMap:tFACn[i],emissive:0xffffff,emissiveIntensity:0,roughness:.75})),BAJ=M(0xffffff,{map:tBAJ,emissiveMap:tBAJn,emissive:0xffffff,emissiveIntensity:0,roughness:.5});
 const NOCT=[...FAC,BAJ];
 const GRAV=M(0xffffff,PO({map:tGRAV,roughness:1})),CES=M(0xffffff,PO({map:tCES,roughness:1})),SECO=M(0xffffff,PO({map:tSECO,roughness:1})),TER=M(0xffffff,PO({map:tTER,roughness:1})),HOJA_S=M(0xffffff,PO({map:tHOJA,roughness:1})),
  CAU=M(0xffffff,PO({map:tCAU,roughness:.97},-4)),CAU2=M(0xffffff,PO({map:tCAU2,roughness:.97},-4)),SAI=M(0xffffff,PO({map:tSAI,roughness:1},-3)),HOR=M(0xffffff,{map:tHOR,roughness:.9}),
  PETO=M(0xe4e1da,{roughness:.8}),ZOC=M(0x8e8b84,{roughness:.9}),CORN=M(0xd4d1ca,{roughness:.7}),CAS=M(0xc8c5be,{roughness:.85}),SOL=M(0x1d2a44,{roughness:.25,metalness:.4}),ALU=M(0xb9bec4,{metalness:.6,roughness:.35}),
  VID=M(0xa9c4cf,{roughness:.08,metalness:.2,transparent:true,opacity:.55,depthWrite:false}),FORJ=M(0x9d9a93,{roughness:.9}),
  HIE=M(0x2a2d31,{metalness:.55,roughness:.45}),GRI=M(0x7d838a,{metalness:.5,roughness:.45}),MAD=M(0x9b6b3f,{roughness:.9}),MAD2=M(0x6b4a2e,{roughness:.92}),MADC=M(0xc49a63,{roughness:.85}),
  AMA=M(0xf2c230,{roughness:.55,metalness:.25}),ROJ=M(0xc8382e,{roughness:.6}),AZU=M(0x2f6fb5,{roughness:.55}),VER=M(0x3f9a4a,{roughness:.6}),NAR=M(0xe8742c,{roughness:.6}),BLA=M(0xf2f2ee,{roughness:.6}),
  LAD=M(0xb5603e,{roughness:.95}),ARE=M(0xc9b48a,{roughness:1,flatShading:true}),GRA=M(0x9c9a92,{roughness:.95,flatShading:true}),
  HOJ=M(0x2f5a2c,{roughness:.95,flatShading:true}),HOJ2=M(0x3f6e35,{roughness:.95,flatShading:true}),HOJ3=M(0x5a8a3a,{roughness:.95,flatShading:true}),TOX=M(0x45602c,{roughness:1,flatShading:true}),
  TOXF=M(0xd9b62a,{roughness:.9}),TRO=M(0x5a4232,{roughness:1}),TUT=M(0xb89668,{roughness:.9}),
  FAROM=M(0xffffff,{map:tFARO,roughness:.6}),
  VALLA=new THREE.MeshStandardMaterial({map:tVALLA,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.6,metalness:.4}),
  CELO=new THREE.MeshStandardMaterial({map:tCELO,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.5,metalness:.3}),
  OBRA=M(0xffffff,{map:tOBRA,roughness:.6}),PARC=M(0xffffff,{map:tPARC,roughness:.6}),
  LUZ=M(0xfff4d6,{emissive:0xfff0d0,emissiveIntensity:.05});
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false,P_=null)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);P_=P_||(solid?SOLID:PARTS);if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 // caja con UV de fachada: u por la longitud del muro, v desde abajo, en teselas de 'tu' x 'tv'
 const cajaFac=(w,h,d,tu,tv)=>{const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<uv.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let u,v;if(ay>.5){u=0;v=0}else if(ax>.5){u=z+d/2;v=y+h/2}else{u=x+w/2;v=y+h/2}uv.setXY(i,u/tu,v/tv)}return g};
 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);for(let i=0;i<arr.length;i++)R.p.push(arr[i]);for(let i=0;i<uv.length;i++)R.u.push(uv[i])};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const dSeg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1;let u=((x-a[0])*dx+(y-a[1])*dy)/l;u=Math.max(0,Math.min(1,u));return Math.hypot(a[0]+dx*u-x,a[1]+dy*u-y)};
 const dPol=(P,x,y)=>{let d=9;for(let i=0;i<P.length;i++)d=Math.min(d,dSeg(x,y,P[i],P[(i+1)%P.length]));return d};
 const dLin=(L,x,y)=>{let d=9;for(let i=0;i<L.length-1;i++)d=Math.min(d,dSeg(x,y,L[i],L[i+1]));return d};
 // losa pegada al suelo sobre un polígono (con 'fuera' para dejar huecos)
 const losa=(P,mat,h=.0018,paso=LT?.034:.024,uvk=1/m(4),fuera=null)=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const nx=Math.ceil((x1-x0)/paso),ny=Math.ceil((y1-y0)/paso),H=[];for(let j=0;j<=ny;j++){H[j]=[];for(let i=0;i<=nx;i++){const x=x0+i*paso,y=y0+j*paso;H[j][i]=gy(x,y)+h}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*paso,y=y0+j*paso;if(!dentroP(P,x+paso/2,y+paso/2)||(fuera&&fuera(x+paso/2,y+paso/2)))continue;
   const a=[x,H[j][i],y],b=[x+paso,H[j][i+1],y],c=[x+paso,H[j+1][i+1],y+paso],d=[x,H[j+1][i],y+paso];raw(mat,[...a,...d,...c,...a,...c,...b],[x*uvk,y*uvk,x*uvk,(y+paso)*uvk,(x+paso)*uvk,(y+paso)*uvk,x*uvk,y*uvk,(x+paso)*uvk,(y+paso)*uvk,(x+paso)*uvk,y*uvk])}};
 // losa sobre un polígono cualquiera: se triangula y se parte en triángulos de lado < e para seguir el terreno (bordes limpios)
 const GYC=new Map(),gyc=(x,z)=>{const k=Math.round(x*400)+','+Math.round(z*400);let v=GYC.get(k);if(v===undefined){v=gy(x,z);GYC.set(k,v)}return v};
 const losaT=(P,mat,h=.0018,e=LT?.03:.02,uvk=1/m(4))=>{if(!P||P.length<3)return;const V2=P.map(q=>new THREE.Vector2(q[0],q[1]));if(THREE.ShapeUtils.isClockWise(V2))V2.reverse();
  const tri=THREE.ShapeUtils.triangulateShape(V2,[]);const out=[],uv=[];
  const parte=(a,b,c,d)=>{const lab=Math.hypot(b[0]-a[0],b[1]-a[1]),lbc=Math.hypot(c[0]-b[0],c[1]-b[1]),lca=Math.hypot(a[0]-c[0],a[1]-c[1]),mx=Math.max(lab,lbc,lca);
   if(mx<e||d>12){for(const q of[a,c,b]){out.push(q[0],gyc(q[0],q[1])+h,q[1]);uv.push(q[0]*uvk,q[1]*uvk)}return}
   if(mx===lab){const m_=[(a[0]+b[0])/2,(a[1]+b[1])/2];parte(a,m_,c,d+1);parte(m_,b,c,d+1)}else if(mx===lbc){const m_=[(b[0]+c[0])/2,(b[1]+c[1])/2];parte(a,b,m_,d+1);parte(a,m_,c,d+1)}else{const m_=[(c[0]+a[0])/2,(c[1]+a[1])/2];parte(a,b,m_,d+1);parte(m_,b,c,d+1)}};
  for(const[i,j,k]of tri)parte([V2[i].x,V2[i].y],[V2[j].x,V2[j].y],[V2[k].x,V2[k].y],0);raw(mat,out,uv)};
 const cinta=(pts,w,mat,h=.0026,uvk=1/m(4))=>{if(pts.length<2)return;const den=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.015));for(let k=0;k<n;k++)den.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}den.push(pts[pts.length-1]);
  let acc=0;const V=[];for(let i=0;i<den.length;i++){const a=den[Math.max(0,i-1)],b=den[Math.min(den.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;const nx=-dy/l,ny=dx/l;if(i)acc+=Math.hypot(den[i][0]-den[i-1][0],den[i][1]-den[i-1][1]);
   const[x,y]=den[i];const lx=x+nx*w/2,ly=y+ny*w/2,rx=x-nx*w/2,ry_=y-ny*w/2;V.push([lx,gy(lx,ly)+h,ly,rx,gy(rx,ry_)+h,ry_,acc*uvk])}
  for(let i=0;i<V.length-1;i++){const A=V[i],B=V[i+1];raw(mat,[A[0],A[1],A[2],B[3],B[4],B[5],A[3],A[4],A[5],A[0],A[1],A[2],B[0],B[1],B[2],B[3],B[4],B[5]],[0,A[6],w*uvk,B[6],w*uvk,A[6],0,A[6],0,B[6],w*uvk,B[6]])}};
 const MARCO=(x0,z0,ax)=>{const ux=ax[0],uz=ax[1],vx=-uz,vz=ux;return{p:(u,v)=>[x0+ux*u+vx*v,z0+uz*u+vz*v],ry:-Math.atan2(uz,ux)}};
 const rect=(F,u0,u1,v0,v1)=>[F.p(u0,v0),F.p(u1,v0),F.p(u1,v1),F.p(u0,v1)];
 const encoge=(P,r)=>{let cx=0,cz=0;for(const q of P){cx+=q[0];cz+=q[1]}cx/=P.length;cz/=P.length;return P.map(q=>{const d=Math.hypot(q[0]-cx,q[1]-cz)||1;const k=Math.max(.05,1-r/d);return[cx+(q[0]-cx)*k,cz+(q[1]-cz)*k]})};
 const zonas=[],huella=P=>zonas.push(P);
 // ---------------- piezas sueltas
 const carballo=(x,z,s=1)=>{const y=gy(x,z);add(cil(m(.25*s),m(.42*s),m(3.4*s),7),TRO,x,y+m(1.7*s),z,0,true);
  for(let k=0;k<(LT?3:6);k++){const a=rn()*6.28,r=m((1+rn()*1.8)*s);const g=new THREE.IcosahedronGeometry(m((2.1+rn()*1.3)*s),0);g.scale(1,.78,1);add(g,k%3===0?HOJ:k%3===1?HOJ2:HOJ3,x+Math.cos(a)*r,y+m((4.2+rn()*2)*s),z+Math.sin(a)*r)}};
 // árbol recién plantado: tronco fino con tres tutores de madera y copa pequeña
 const arbolNuevo=(x,z)=>{const y=gy(x,z),h=m(3+rn()*1.2);add(cil(m(.06),m(.08),h,5),TRO,x,y+h/2,z);const g=new THREE.IcosahedronGeometry(m(1+rn()*.5),0);g.scale(1,1.3,1);add(g,rn()<.5?HOJ2:HOJ3,x,y+h+m(.6),z);
  if(!LT)for(let k=0;k<3;k++){const a=k*2.094+.3;barra([x+Math.cos(a)*m(.45),y,z+Math.sin(a)*m(.45)],[x+Math.cos(a)*m(.1),y+m(1.9),z+Math.sin(a)*m(.1)],m(.035),TUT,4)}
  add(cil(m(.6),m(.6),m(.06),10),HORq,x,y+m(.03),z)};
 const HORq=M(0x6b5a44,PO({roughness:1}));
 const toxo=(x,z,s=1)=>{const y=gy(x,z);const g=new THREE.IcosahedronGeometry(m((.7+rn()*.6)*s),0);g.scale(1.3,.7,1.1);add(g,TOX,x,y+m(.35*s),z,rn()*3);if(rn()<.4&&!LT)for(let k=0;k<4;k++)add(new THREE.SphereGeometry(m(.12),4,3),TOXF,x+(rn()-.5)*m(1.2*s),y+m(.6*s),z+(rn()-.5)*m(1.2*s))};
 const farolaLED=(x,z,a=0)=>{const y=gy(x,z),H=m(7.5);add(cil(m(.07),m(.11),H,8),GRI,x,y+H/2,z,0,true);add(cil(m(.16),m(.18),m(.4),8),GRI,x,y+m(.2),z);
  const c=Math.cos(-a),s=Math.sin(-a);add(cub(m(1.1),m(.08),m(.08)),GRI,x+c*m(.5),y+H-m(.05),z+s*m(.5),a);add(cub(m(.7),m(.1),m(.3)),GRI,x+c*m(1.05),y+H-m(.1),z+s*m(1.05),a);add(cub(m(.55),m(.03),m(.22)),LUZ,x+c*m(1.05),y+H-m(.17),z+s*m(1.05),a)};
 const banco=(x,z,a)=>{const y=gy(x,z);for(const s of[-1,1])add(cub(m(.08),m(.42),m(.5)),HIE,x+Math.cos(-a)*s*m(.75),y+m(.21),z+Math.sin(-a)*s*m(.75),a);
  for(let k=0;k<3;k++)add(cub(m(1.8),m(.05),m(.12)),MADC,x+Math.sin(-a)*m(-.15+k*.14),y+m(.45),z-Math.cos(-a)*m(-.15+k*.14),a);
  for(let k=0;k<2;k++)add(cub(m(1.8),m(.12),m(.04)),MADC,x+Math.sin(-a)*m(.27),y+m(.62+k*.16),z-Math.cos(-a)*m(.27),a)};
 const papelera=(x,z)=>{const y=gy(x,z);add(cil(m(.22),m(.2),m(.75),8),GRI,x,y+m(.45),z);add(cil(m(.04),m(.04),m(.8),5),HIE,x+m(.26),y+m(.4),z)};
 const panelP=(x,z,a,mat,W_=m(3.2),H_=m(1.6),alto=m(1.2))=>{const y=gy(x,z);for(const s of[-1,1])add(cub(m(.12),alto+H_,m(.12)),GRI,x+Math.cos(-a)*s*(W_/2-m(.1)),y+(alto+H_)/2,z+Math.sin(-a)*s*(W_/2-m(.1)),a,true);
  const p=new THREE.PlaneGeometry(W_,H_);add(p,mat,x,y+alto+H_/2,z,a);const p2=new THREE.PlaneGeometry(W_,H_);p2.rotateY(Math.PI);add(p2,GRI,x,y+alto+H_/2,z,a)};
 // franja libre a lo largo de u (a distancia v del eje) en la que cabe un bloque de fondo d dentro del polígono
 const franja=(P,F,L,v,d,paso=m(1.5))=>{let best=null,cur=null;for(let u=-L/2;u<=L/2;u+=paso){const ok=dentroP(P,...F.p(u,v-d/2))&&dentroP(P,...F.p(u,v+d/2))&&dentroP(P,...F.p(u,v));
   if(ok){if(!cur)cur=[u,u];cur[1]=u}else{if(cur&&(!best||cur[1]-cur[0]>best[1]-best[0]))best=cur;cur=null}}if(cur&&(!best||cur[1]-cur[0]>best[1]-best[0]))best=cur;return best};
 const tramos=(B,d,sep)=>{const F=MARCO(B.c[0],B.c[1],B.ax),out=[];const n=Math.max(1,Math.floor((B.W-d-m(2))/sep)+1);
  for(let i=0;i<n;i++){const v=n===1?0:-(B.W/2-d/2-m(1.5))+i*(B.W-d-m(3))/(n-1);const fr=franja(B.P,F,B.L,v,d);if(fr&&fr[1]-fr[0]>m(18))out.push({F,v,u0:fr[0]+m(.8),u1:fr[1]-m(.8)})}return out};
 // ---------------- edificio de vivienda: portales de ~22 m con bajo comercial y 5-7 plantas
 const yMin=(F,u0,u1,v0,v1)=>{let a=9,b=-9;for(const[u,v]of[[u0,v0],[u1,v0],[u1,v1],[u0,v1],[(u0+u1)/2,(v0+v1)/2],[u0,(v0+v1)/2],[u1,(v0+v1)/2]]){const q=F.p(u,v),h=gy(q[0],q[1]);a=Math.min(a,h);b=Math.max(b,h)}return[a,b]};
 const vivienda=(t,esq,plantas,terrazas)=>{const{F,v,u0,u1}=t,d=m(13),n=Math.max(1,Math.round((u1-u0)/m(22)));let nPl=plantas;
  for(let k=0;k<n;k++){const a=u0+(u1-u0)*k/n,b=u0+(u1-u0)*(k+1)/n,l=b-a,um=(a+b)/2,q=F.p(um,v),ry=F.ry;
   if(n>1&&rn()<.35)nPl=plantas+(rn()<.5?-1:1);nPl=Math.max(4,Math.min(8,nPl));
   const[ya,yb]=yMin(F,a,b,v-d/2,v+d/2),hb=m(4),hu=nPl*m(3),y0=yb+m(.15);
   add(cub(l,y0-ya+m(.4),d),ZOC,q[0],ya-m(.4)+(y0-ya+m(.4))/2,q[1],ry,true);
   add(cajaFac(l,hb,d,m(12),m(4)),BAJ,q[0],y0+hb/2,q[1],ry,true);
   add(cub(l+m(.15),m(.35),d+m(.15)),CORN,q[0],y0+hb+m(.17),q[1],ry);
   add(cajaFac(l,hu,d,m(12),m(12)),FAC[esq],q[0],y0+hb+m(.35)+hu/2,q[1],ry,true);
   const yt=y0+hb+m(.35)+hu;
   // terrazas corridas en las dos fachadas largas: canto del forjado y barandilla de vidrio
   if(terrazas)for(const s of[-1,1])for(let p=1;p<=nPl;p++){if(LT&&p%2)continue;const w=F.p(um,v+s*(d/2+m(.8)));const yy=y0+hb+m(.35)+(p-1)*m(3);
     add(cub(l-m(1.2),m(.22),m(1.6)),PETO,w[0],yy+m(.11),w[1],ry);const g=F.p(um,v+s*(d/2+m(1.55)));add(cub(l-m(1.2),m(1),m(.04)),VID,g[0],yy+m(.72),g[1],ry);add(cub(l-m(1.2),m(.05),m(.07)),ALU,g[0],yy+m(1.22),g[1],ry);
     if(!LT)for(let c=0;c<=Math.round(l/m(6));c++){const r_=F.p(a+m(.6)+c*(l-m(1.2))/Math.max(1,Math.round(l/m(6))),v+s*(d/2+m(.8)));add(cub(m(.1),m(3),m(.1)),PETO,r_[0],yy+m(1.6),r_[1],ry)}}
   // cubierta: petos, grava, casetón del ascensor y placas
   add(cub(l,m(.05),d),GRAVb,q[0],yt+m(.03),q[1],ry);
   for(const s of[-1,1]){const e=F.p(um,v+s*(d/2-m(.12)));add(cub(l,m(1),m(.25)),PETO,e[0],yt+m(.5),e[1],ry);const f=F.p(um+s*(l/2-m(.12)),v);add(cub(m(.25),m(1),d),PETO,f[0],yt+m(.5),f[1],ry)}
   const cs=F.p(um+(rn()-.5)*l*.3,v+m(1.5));add(cub(m(4),m(2.8),m(3.5)),CAS,cs[0],yt+m(1.4),cs[1],ry,true);add(cub(m(4.3),m(.2),m(3.8)),CORN,cs[0],yt+m(2.9),cs[1],ry);
   if(!LT){const np=Math.max(1,Math.floor(l/m(5))-1);for(let i=0;i<np;i++){const p=F.p(a+m(3)+i*(l-m(6))/Math.max(1,np-1||1),v-m(3.2));const g=new THREE.BoxGeometry(m(1.7),m(.05),m(1.1));g.rotateX(-.4);add(g,SOL,p[0],yt+m(.55),p[1],ry);add(cub(m(.05),m(.6),m(.05)),ALU,p[0],yt+m(.3),p[1],ry)}
    for(let i=0;i<2;i++){const p=F.p(a+l*(.25+i*.5),v-m(5));add(cub(m(1.2),m(1),m(1)),ALU,p[0],yt+m(.5),p[1],ry)}}
   // portal con marquesina hacia la calle más cercana
   const pv=v+(dentroP(BLp,...F.p(um,v+d/2+m(6)))?-1:1)*(d/2+m(.4));const pq=F.p(um,pv);add(cub(m(3.2),m(.15),m(1.6)),CORN,pq[0],y0+m(3),pq[1],ry);
   huella(rect(F,a-m(1),b+m(1),v-d/2-m(3),v+d/2+m(3)))}};
 let BLp=[];
 const GRAVb=M(0xffffff,{map:tGRAV,roughness:1});
 // ---------------- edificio en obra: estructura de hormigón con los forjados hechos hasta 'np' y encofrado arriba
 const GRUAS=[];
 const obra=(t,np,total)=>{const{F,v,u0,u1}=t,d=m(13),l=u1-u0,um=(u0+u1)/2,ry=F.ry;const[ya,yb]=yMin(F,u0,u1,v-d/2,v+d/2),y0=yb+m(.1),hp=m(3);
  const q0=F.p(um,v);add(cub(l,y0-ya+m(.5),d),HOR,q0[0],ya-m(.5)+(y0-ya+m(.5))/2,q0[1],ry,true);
  const nu=Math.max(2,Math.round(l/m(5))),nv=3;
  for(let p=0;p<np;p++){const yy=y0+p*hp;
   for(let i=0;i<=nu;i++)for(let j=0;j<nv;j++){const c=F.p(u0+m(.3)+i*(l-m(.6))/nu,v-d/2+m(.3)+j*(d-m(.6))/(nv-1));add(cub(m(.35),hp-m(.3),m(.35)),HOR,c[0],yy+(hp-m(.3))/2,c[1],ry,true)}
   const q=F.p(um,v);add(cub(l,m(.3),d),FORJ,q[0],yy+hp-m(.15),q[1],ry,true);
   // fábrica de ladrillo cerrando las plantas de abajo, a medias
   if(p<np-2)for(const s of[-1,1]){const w=F.p(um,v+s*(d/2-m(.15)));add(cub(l*(.5+rn()*.5),hp-m(.5),m(.25)),LAD,w[0],yy+(hp-m(.5))/2,w[1],ry)}}
  // planta de arriba: encofrado con puntales y esperas
  {const yy=y0+np*hp,q=F.p(um,v);add(cub(l*.6,m(.12),d),MAD,F.p(um-l*.2,v)[0],yy+hp-m(.1),F.p(um-l*.2,v)[1],ry);
   if(!LT)for(let i=0;i<10;i++){const c=F.p(um-l*.5+m(1)+rn()*l*.55,v-d/2+m(1)+rn()*(d-m(2)));add(cil(m(.04),m(.04),hp-m(.2),5),GRI,c[0],yy+(hp-m(.2))/2,c[1])}
   for(let i=0;i<=nu;i++)for(let j=0;j<nv;j++){if((i+j)%2)continue;const c=F.p(u0+m(.3)+i*(l-m(.6))/nu,v-d/2+m(.3)+j*(d-m(.6))/(nv-1));add(cub(m(.04),m(1.2),m(.04)),HIE,c[0],yy+m(.6),c[1],ry)}
   // red de seguridad en el borde
   for(const s of[-1,1]){const w=F.p(um,v+s*(d/2+m(.3)));add(new THREE.PlaneGeometry(l,m(1.2)),CELO,w[0],yy+m(.6),w[1],ry)}}
  // cartel de las plantas que quedan, sobre el andamio de la fachada
  if(!LT)for(const s of[-1,1]){const w=F.p(um,v+s*(d/2+m(1)));for(let p=0;p<np;p++){add(cub(l,m(.06),m(.8)),MAD,w[0],y0+p*hp+m(1),w[1],ry);}
   for(let i=0;i<=Math.round(l/m(3));i++){const c=F.p(u0+i*l/Math.round(l/m(3)),v+s*(d/2+m(1.3)));add(cil(m(.03),m(.03),np*hp,4),GRI,c[0],y0+np*hp/2,c[1])}}
  huella(rect(F,u0-m(1),u1+m(1),v-d/2-m(3),v+d/2+m(3)));return y0+np*hp};
 // grúa torre: mástil de celosía, pluma y contrapluma, carro y gancho; la parte de arriba gira despacio
 const tCEL=lienzo(64,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.strokeStyle='#f2c230';x.lineWidth=6;x.strokeRect(3,3,W-6,H-6);x.lineWidth=4;x.beginPath();x.moveTo(0,H);x.lineTo(W,0);x.stroke()});
 const CELM=new THREE.MeshStandardMaterial({map:tCEL,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.55,metalness:.3});
 const grua=(x,z,H,pluma,ang)=>{const y=gy(x,z),lado=m(1.6);add(cub(m(5),m(1.2),m(5)),HOR,x,y+m(.6),z,0,true);
  const mg=new THREE.BoxGeometry(lado,H,lado);{const uv=mg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*H/lado)}add(mg,CELM,x,y+m(1.2)+H/2,z,0,true);
  const top=new Map(),at=(geo,mat,X,Y,Z,ry=0)=>add(geo,mat,X,Y,Z,ry,false,top);const yt=0;
  at(cub(m(2.4),m(2),m(2.4)),AMA,0,yt+m(1),0);at(cub(m(2),m(2),m(2)),BLA,m(1.2),yt-m(1),m(1.6));
  const jg=new THREE.BoxGeometry(pluma,m(1.3),m(1.1));{const uv=jg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*pluma/m(1.3))}at(jg,CELM,pluma/2,yt+m(2.6),0);
  const cj=new THREE.BoxGeometry(m(14),m(1),m(1.6));at(cj,AMA,-m(7),yt+m(2.6),0);at(cub(m(3),m(3),m(2.2)),HOR,-m(12.5),yt+m(1.4),0);
  at(cub(m(.9),m(6),m(.9)),AMA,0,yt+m(5),0);
  const tir=(x2)=>{const dy=m(5.8)-m(2.6),L=Math.hypot(x2,dy),g=new THREE.CylinderGeometry(m(.035),m(.035),L,4);g.rotateZ(Math.atan2(x2,dy));at(g,HIE,x2/2,yt+m(2.6)+dy/2,0)};tir(pluma*.6);tir(-m(12));
  const cx_=pluma*(.4+rn()*.45);at(cub(m(1.2),m(.5),m(1.2)),HIE,cx_,yt+m(1.7),0);const hl=H*(.25+rn()*.5);at(cil(m(.03),m(.03),hl,4),HIE,cx_,yt+m(1.5)-hl/2,0);at(cub(m(.5),m(.6),m(.4)),ROJ,cx_,yt+m(1.4)-hl,0);
  GRUAS.push({top,x,y:y+m(1.2)+H,z,ang,vel:(rn()<.5?-1:1)*(.02+rn()*.03)})};
 const valla=(P,h=m(2))=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;const n=Math.max(1,Math.round(L/m(3.5))),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/n,z=a[1]+(b[1]-a[1])*(k+.5)/n,y=gy(x,z);const p=new THREE.PlaneGeometry(L/n,h);add(p,VALLA,x,y+m(.2)+h/2,z,ry);
    const px=a[0]+(b[0]-a[0])*k/n,pz=a[1]+(b[1]-a[1])*k/n;add(cub(m(.6),m(.18),m(.25)),HOR,px,gy(px,pz)+m(.09),pz,ry)}}};
 const caseta=(x,z,a,c)=>{const y=gy(x,z);add(cub(m(6),m(2.6),m(2.4)),c,x,y+m(1.4),z,a,true);add(cub(m(6.1),m(.15),m(2.5)),BLA,x,y+m(2.75),z,a)};
 // ---------------- los bloques, uno a uno
 const cuenta={};
 for(const B of BL){const F=MARCO(B.c[0],B.c[1],B.ax),P=B.P;BLp=P;cuenta[B.uso]=(cuenta[B.uso]||0)+1;const uso=(B.W<m(25)&&/bloques|obra|solar/.test(B.uso))?'rambla':B.uso;
  huella(P);
  if(uso==='bloques'){const esq=B.id%3,pl=5+(B.id*7)%3,ts=tramos(B,m(13),m(36));
   const jard=[];for(const t of ts){vivienda(t,esq,pl,esq!==1);jard.push(t)}
   // patio de manzana / frente: césped con sendas y árboles nuevos donde no hay edificio
   const libre=(x,z)=>{for(const t of jard){const dx=x-t.F.p(0,t.v)[0],dz=z-t.F.p(0,t.v)[1];const u=dx*B.ax[0]+dz*B.ax[1],vv=-dx*B.ax[1]+dz*B.ax[0];if(u>t.u0-m(2)&&u<t.u1+m(2)&&Math.abs(vv)<m(9.5))return false}return true};
   losaT(B.S,CES);
   {let ej=[];const fin=()=>{if(ej.length>2)cinta(ej,m(2.5),SAI);ej=[]};for(let u=-B.L/2;u<=B.L/2;u+=m(2)){const p=F.p(u,0);if(dentroP(P,...p)&&dPol(P,...p)>m(2)&&libre(...p))ej.push(p);else fin()}fin()}
   for(let i=0;i<(LT?10:24);i++){const u=(rn()-.5)*B.L,v=(rn()-.5)*B.W,p=F.p(u,v);if(dentroP(P,...p)&&libre(...p)&&dPol(P,...p)>m(3)&&Math.abs(v)>m(2.5))arbolNuevo(...p)}
   for(let i=0;i<3;i++){const p=F.p((i-1)*B.L*.25,m(2.2));if(dentroP(P,...p)&&libre(...p)){banco(p[0],p[1],F.ry);farolaLED(...F.p((i-1)*B.L*.25+m(4),-m(2.2)),F.ry+Math.PI/2)}}
  }else if(uso==='obra'){const ts=tramos(B,m(13),m(36));losaT(B.S,TER);let ytop=0;
   ts.forEach((t,i)=>{ytop=Math.max(ytop,obra(t,2+((B.id+i)%4),7))});
   const vg=ts.length?ts[0].v+(ts[0].v<=0?m(13):-m(13)):0,ug=ts.length?(ts[0].u0+ts[0].u1)/2:0,pg=F.p(ug,vg);
   if(dentroP(P,...pg))grua(pg[0],pg[1],Math.max(m(34),ytop-gy(...pg)+m(12)),m(40),rn()*6.28);
   valla(encoge(P,m(.8)));
   const c0=F.p(-B.L/2+m(8),-B.W/2+m(5));if(dentroP(P,...c0)){caseta(c0[0],c0[1],F.ry,BLA);if(!LT){const c1=F.p(-B.L/2+m(8),-B.W/2+m(5));add(cub(m(6),m(2.6),m(2.4)),AZU,c1[0],gy(...c1)+m(4.1),c1[1],F.ry)}}
   for(let i=0;i<(LT?3:7);i++){const p=F.p((rn()-.5)*B.L*.8,(rn()-.5)*B.W*.8);if(!dentroP(P,...p))continue;let ok=true;for(const t of ts){const q=t.F.p((t.u0+t.u1)/2,t.v);const du=Math.abs((p[0]-q[0])*B.ax[0]+(p[1]-q[1])*B.ax[1]),dv=Math.abs(-(p[0]-q[0])*B.ax[1]+(p[1]-q[1])*B.ax[0]);if(du<(t.u1-t.u0)/2+m(3)&&dv<m(9.5))ok=false}if(!ok)continue;
    const y=gy(...p),k=i%3;if(k===0){add(cub(m(1.2),m(.15),m(1)),MAD,p[0],y+m(.08),p[1],F.ry);add(cub(m(1.1),m(.9),m(.9)),LAD,p[0],y+m(.6),p[1],F.ry)}
    else if(k===1){const g=new THREE.ConeGeometry(m(2),m(1.4),7);add(g,i%2?ARE:GRA,p[0],y+m(.6),p[1],rn()*3)}
    else{add(cub(m(4),m(1.3),m(1.8)),NAR,p[0],y+m(.65),p[1],F.ry);add(cub(m(3.6),m(.4),m(1.4)),GRA,p[0],y+m(1.3),p[1],F.ry)}}
   // cartel de la obra mirando a la calle
   {const e=P.reduce((b,q,i)=>{const r_=P[(i+1)%P.length],L=Math.hypot(r_[0]-q[0],r_[1]-q[1]);return L>b.L?{L,a:q,b:r_}:b},{L:0});if(e.a){const x=(e.a[0]+e.b[0])/2,z=(e.a[1]+e.b[1])/2,ang=-Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]);const nx=-(e.b[1]-e.a[1])/e.L,nz=(e.b[0]-e.a[0])/e.L;
     const sgn=dentroP(P,x+nx*m(2),z+nz*m(2))?1:-1;panelP(x+nx*sgn*m(1.6),z+nz*sgn*m(1.6),ang+(sgn>0?Math.PI:0),OBRA,m(5),m(2.5),m(1.6))}}
  }else if(uso==='solar'){losaT(B.S,SECO);
   for(let i=0;i<(LT?12:34);i++){const p=F.p((rn()-.5)*B.L,(rn()-.5)*B.W);if(dentroP(P,...p)&&dPol(P,...p)>m(1.5))toxo(p[0],p[1],.7+rn()*.8)}
   for(let i=0;i<3;i++){const p=F.p((rn()-.5)*B.L*.7,(rn()-.5)*B.W*.6);if(dentroP(P,...p))carballo(p[0],p[1],.45+rn()*.3)}
   // rodadas de las máquinas de la urbanización
   const a=F.p(-B.L*.45,-B.W*.1),b=F.p(0,B.W*.15),c=F.p(B.L*.4,-B.W*.05);const lin=[a,b,c].filter(p=>dentroP(P,...p));if(lin.length>1){cinta(lin,m(1),TER,.0024);const o=lin.map(p=>[p[0]+B.ax[1]*m(-1.9),p[1]-B.ax[0]*m(-1.9)]);cinta(o,m(1),TER,.0024)}
   {const e=P.reduce((b,q,i)=>{const r_=P[(i+1)%P.length],L=Math.hypot(r_[0]-q[0],r_[1]-q[1]);return L>b.L?{L,a:q,b:r_}:b},{L:0});if(e.a){const x=(e.a[0]+e.b[0])/2,z=(e.a[1]+e.b[1])/2,ang=-Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]);const nx=-(e.b[1]-e.a[1])/e.L,nz=(e.b[0]-e.a[0])/e.L;
     const sgn=dentroP(P,x+nx*m(2),z+nz*m(2))?1:-1;panelP(x+nx*sgn*m(1.4),z+nz*sgn*m(1.4),ang+(sgn>0?Math.PI:0),PARC)}}
  }else if(uso==='rambla'||uso==='parque'){losaT(B.S,CES);
   const ej=[F.p(-B.L/2,0),F.p(B.L/2,0)];let eje=[];for(let u=-B.L/2;u<=B.L/2;u+=m(2)){const p=F.p(u,0);if(dentroP(P,...p)&&dPol(P,...p)>m(2))eje.push(p)}
   if(eje.length>1)cinta(eje,uso==='parque'?m(3.5):m(3),SAI);
   if(uso==='parque'){const an=encoge(P,m(9));const ring=an.concat([an[0]]);cinta(ring,m(2.5),SAI);
    for(let i=0;i<ring.length-1;i++){const a=ring[i],b=ring[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/m(22));for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,ang=-Math.atan2(b[1]-a[1],b[0]-a[0]);
      const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,sg=dentroP(an,x+nx*m(2),z+nz*m(2))?1:-1;if(k%2===0)banco(x-nx*sg*m(2),z-nz*sg*m(2),ang+(sg<0?Math.PI:0));else farolaLED(x-nx*sg*m(2),z-nz*sg*m(2),ang+(sg<0?-Math.PI/2:Math.PI/2));if(k%3===1)papelera(x-nx*sg*m(2.2)+m(1),z-nz*sg*m(2.2))}}
    for(let i=0;i<(LT?14:36);i++){const p=F.p((rn()-.5)*B.L,(rn()-.5)*B.W);if(!dentroP(P,...p)||dPol(P,...p)<m(2.5)||dLin(ring,...p)<m(3)||dLin(eje,...p)<m(3.5))continue;if(rn()<.4)carballo(p[0],p[1],.8+rn()*.5);else arbolNuevo(...p)}}
   else{for(const s of[-1,1]){for(let u=-B.L/2+m(4);u<B.L/2-m(4);u+=m(LT?12:8)){const p=F.p(u,s*Math.min(B.W/2-m(2.5),m(6)));if(dentroP(P,...p)&&dPol(P,...p)>m(1.5)&&dLin(eje,...p)>m(2.5))arbolNuevo(...p)}}
    let k=0;for(let u=-B.L/2+m(10);u<B.L/2-m(10);u+=m(18)){const p=F.p(u,m(2.6));if(!dentroP(P,...p))continue;if(k%2===0)banco(p[0],p[1],F.ry);else{const q=F.p(u,-m(2.6));farolaLED(q[0],q[1],F.ry-Math.PI/2)}k++}}
  }else if(uso==='infantil'){losaT(B.S,CES);
   // área de juegos: suelo de caucho en dos colores con el faro en medio
   const L2=Math.min(B.L*.42,m(26)),W2=Math.min(B.W-m(5),m(16)),ar=rect(F,-L2/2,L2/2,-W2/2,W2/2);
   const ym=gy(...F.p(0,0));losa(ar,CAU,.0032,.012,1/m(3),(x,z)=>{const dx=x-B.c[0],dz=z-B.c[1];return dx*B.ax[0]+dz*B.ax[1]<-L2*.1});losa(ar,CAU2,.0032,.012,1/m(3),(x,z)=>{const dx=x-B.c[0],dz=z-B.c[1];return dx*B.ax[0]+dz*B.ax[1]>=-L2*.1});
   for(const s of[-1,1]){const a=F.p(-L2/2,s*W2/2),b=F.p(L2/2,s*W2/2);for(let k=0;k<=Math.round(L2/m(2));k++){const x=a[0]+(b[0]-a[0])*k/Math.round(L2/m(2)),z=a[1]+(b[1]-a[1])*k/Math.round(L2/m(2));add(cil(m(.03),m(.03),m(.9),4),VER,x,gy(x,z)+m(.45),z)}
    const yv=gy(...F.p(0,s*W2/2));add(cub(L2,m(.05),m(.05)),VER,...[F.p(0,s*W2/2)[0],yv+m(.9),F.p(0,s*W2/2)[1]],F.ry)}
   // el faro: torre a franjas rojas y blancas, balcón, linterna, cúpula, y el tobogán que baja desde el balcón
   {const p=F.p(L2*.12,0),y=gy(...p),Hf=m(4.8),R=m(1.1);add(cil(R*.82,R,Hf,14),FAROM,p[0],y+Hf/2,p[1],0,true);add(cil(R*1.35,R*1.35,m(.15),14),BLA,p[0],y+Hf,p[1]);
    for(let k=0;k<12;k++){const a=k/12*6.283;add(cil(m(.03),m(.03),m(.8),4),HIE,p[0]+Math.cos(a)*R*1.3,y+Hf+m(.4),p[1]+Math.sin(a)*R*1.3)}add(new THREE.TorusGeometry(R*1.3,m(.03),4,20).rotateX(Math.PI/2),HIE,p[0],y+Hf+m(.8),p[1]);
    add(cil(R*.55,R*.55,m(1.1),10),VIDsol,p[0],y+Hf+m(.7),p[1]);add(new THREE.ConeGeometry(R*.7,m(.8),10),ROJ,p[0],y+Hf+m(1.65),p[1]);add(new THREE.SphereGeometry(m(.15),6,4),AMA,p[0],y+Hf+m(2.1),p[1]);
    add(cub(m(.9),m(1.7),m(.12)),AZU,...[F.p(L2*.12+R*.86,0)[0],y+m(.85),F.p(L2*.12+R*.86,0)[1]],F.ry+Math.PI/2);
    // tobogán: rampa con bordes, del balcón (h ~2,6 m) al suelo
    const hT=m(2.6),Ls=m(5),a0=F.p(L2*.12-R*1.2,0),a1=F.p(L2*.12-R*1.2-Ls,0);const ang=Math.atan2(hT,Ls);const g=new THREE.BoxGeometry(Math.hypot(Ls,hT),m(.08),m(.7));g.rotateZ(-ang);
    add(g,AMA,(a0[0]+a1[0])/2,y+hT/2+m(.1),(a0[1]+a1[1])/2,F.ry);for(const s of[-1,1]){const g2=new THREE.BoxGeometry(Math.hypot(Ls,hT),m(.3),m(.06));g2.rotateZ(-ang);const o=F.p(L2*.12-R*1.2-Ls/2,s*m(.35));add(g2,AMA,o[0],y+hT/2+m(.25),o[1],F.ry)}
    add(cub(m(1.6),m(.12),m(1.2)),MADC,a0[0],y+hT,a0[1],F.ry);for(const s of[-1,1])add(cil(m(.06),m(.06),hT,5),HIE,...[F.p(L2*.12-R*1.2,s*m(.5))[0],y+hT/2,F.p(L2*.12-R*1.2,s*m(.5))[1]])}
   // columpios
   {const c=F.p(-L2*.3,-W2*.2),y=gy(...c),Hc=m(2.4),L_=m(4.6);for(const s of[-1,1]){const e=F.p(-L2*.3+s*L_/2,-W2*.2);barra([e[0]+Math.sin(-F.ry)*m(.7),y,e[1]-Math.cos(-F.ry)*m(.7)],[e[0],y+Hc,e[1]],m(.05),AZU,6,true);barra([e[0]-Math.sin(-F.ry)*m(.7),y,e[1]+Math.cos(-F.ry)*m(.7)],[e[0],y+Hc,e[1]],m(.05),AZU,6,true)}
    add(cub(L_,m(.1),m(.1)),AZU,c[0],y+Hc,c[1],F.ry);for(const s of[-1,1]){const q=F.p(-L2*.3+s*m(1),-W2*.2);add(cub(m(.5),m(.05),m(.22)),HIE,q[0],y+m(.5),q[1],F.ry);for(const t of[-1,1])add(cil(m(.01),m(.01),Hc-m(.5),3),GRI,q[0]+Math.cos(-F.ry)*t*m(.22),y+m(.5)+(Hc-m(.5))/2,q[1]+Math.sin(-F.ry)*t*m(.22))}}
   // balancines de muelle y red de trepar
   for(const[uu,vv,c]of[[-L2*.05,W2*.28,VER],[L2*.0,-W2*.3,NAR],[-L2*.42,W2*.25,ROJ]]){const q=F.p(uu,vv),y=gy(...q);add(new THREE.TorusGeometry(m(.18),m(.06),4,8).rotateX(Math.PI/2),GRI,q[0],y+m(.1),q[1]);add(cil(m(.1),m(.1),m(.4),6),GRI,q[0],y+m(.3),q[1]);add(cub(m(1.1),m(.5),m(.3)),c,q[0],y+m(.75),q[1],F.ry);add(new THREE.SphereGeometry(m(.2),6,4),c,...[F.p(uu+m(.5),vv)[0],y+m(1.05),F.p(uu+m(.5),vv)[1]])}
   {const q=F.p(L2*.38,W2*.1),y=gy(...q),R=m(2.2),Hn=m(3.2);add(cil(m(.07),m(.07),Hn+m(.3),6),GRI,q[0],y+(Hn+m(.3))/2,q[1],0,true);for(let k=0;k<8;k++){const a=k/8*6.283;barra([q[0]+Math.cos(a)*R,y,q[1]+Math.sin(a)*R],[q[0],y+Hn,q[1]],m(.025),ROJ,4)}
    for(let r=1;r<4;r++)add(new THREE.TorusGeometry(R*(1-r/4),m(.02),3,16).rotateX(Math.PI/2),ROJ,q[0],y+Hn*r/4,q[1])}
   for(const s of[-1,1]){const p=F.p(s*(L2/2+m(3)),W2/2-m(1));if(dentroP(P,...p))banco(p[0],p[1],F.ry+Math.PI/2)}
   for(let u=-B.L/2+m(3);u<B.L/2-m(3);u+=m(LT?11:7))for(const s of[-1,1]){const p=F.p(u,s*(B.W/2-m(2.2)));if(Math.abs(u)<L2/2+m(2))continue;if(dentroP(P,...p)&&dPol(P,...p)>m(1.2))arbolNuevo(...p)}
   {const ej=[];for(let u=-B.L/2;u<=B.L/2;u+=m(2)){if(Math.abs(u)<L2/2+m(1))continue;const p=F.p(u,0);if(dentroP(P,...p)&&dPol(P,...p)>m(2))ej.push(p);else if(ej.length>1){cinta(ej.splice(0),m(3),SAI)}else ej.length=0}if(ej.length>1)cinta(ej,m(3),SAI)}
  }else if(uso==='carballeira'){losaT(B.S,HOJA_S);
   for(let u=-B.L/2+m(4);u<B.L/2-m(3);u+=m(LT?11:7.5))for(let v=-B.W/2+m(4);v<B.W/2-m(3);v+=m(LT?11:7.5)){const p=F.p(u+(rn()-.5)*m(4),v+(rn()-.5)*m(4));if(dentroP(P,...p)&&dPol(P,...p)>m(2))carballo(p[0],p[1],1.05+rn()*.55)}
   for(let i=0;i<5;i++){const p=F.p((rn()-.5)*B.L*.8,(rn()-.5)*B.W*.8);if(!dentroP(P,...p))continue;const g=new THREE.DodecahedronGeometry(m(.6+rn()*.7),0);g.scale(1.3,.6,1);add(g,GRA,p[0],gy(...p)+m(.15),p[1],rn()*3,true)}
   const ej=[];for(let u=-B.L/2;u<=B.L/2;u+=m(2)){const p=F.p(u,B.W*.12*Math.sin(u/m(9)));if(dentroP(P,...p)&&dPol(P,...p)>m(1.5))ej.push(p)}if(ej.length>1)cinta(ej,m(1.8),TER,.0026);
   for(let i=0;i<2;i++){const p=F.p((i?.25:-.25)*B.L,m(2.2));if(dentroP(P,...p))banco(p[0],p[1],F.ry)}}
 }
 NV.cuenta=Object.assign(NV.cuenta||{},cuenta);
 // ===================== quitar los árboles sueltos que caían en las manzanas =====================
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0,bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;for(const P of zonas)for(const q of P){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}
  const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.nv||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});NV.arbolesQuitados=(NV.arbolesQuitados||0)+n}
 // ===================== juntar por material =====================
 for(const[mat,R]of RAW){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='piezas_navia_suelo';mm.receiveShadow=true;G.add(mm)}
 const noche=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;return nf};
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_navia_solidas':'piezas_navia';mm.castShadow=!LT&&mat!==VID&&mat!==VALLA&&mat!==CELO;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{LUZ.emissiveIntensity=.05+noche()*2.2};else if(NOCT.includes(mat))mm.onBeforeRender=()=>{mat.emissiveIntensity=noche()*(mat===BAJ?1.1:.9)}}};
 junta(PARTS,false);junta(SOLID,true);
 // grúas: la parte de arriba es una pieza aparte que gira sobre el mástil
 for(const g of GRUAS){const gs=[];for(const[mat,arr]of g.top){const mm=new THREE.Mesh(mergeGeometries(arr),mat);mm.castShadow=!LT;gs.push(mm)}const gr=new THREE.Group();gs.forEach(o=>gr.add(o));gr.position.set(g.x,g.y,g.z);gr.rotation.y=g.ang;gr.name='grua_navia';
  let tp=performance.now();gs[0].onBeforeRender=()=>{const t=performance.now(),dt=Math.min(.1,(t-tp)/1000);tp=t;gr.rotation.y+=g.vel*dt*(.6+.4*Math.sin(t/9000+g.x))};G.add(gr)}
 root.add(G);NV.hecha[zid]={ms:Math.round(performance.now()-t0),manzanas:BL.length,gruas:GRUAS.length}}
const VIDsol=new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffe38a,emissiveIntensity:.35,roughness:.1,metalness:.1});
// ---------- fin de navia.js
