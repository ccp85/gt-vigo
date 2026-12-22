// ---------- Rúa do Redondo con detalle (redondo.js) ----------
// A Rúa do Redondo (Navia, entre la Avenida de Samil y Rúa San Paio), con Google Earth, Street View (2013, 2022 y 2026)
// y OpenStreetMap como referencia; la geometría es propia.
// · Las parcelas de la calle (zona 'samil', solo el rectángulo de samil_jardin.json) van con bouzas.js: céspedes y
//   huertas, muros de cierre de enlucido gris con pilastras y de bloque, sebes, frutales, palmeras, parras y postes.
// · Tendido de postes de la luz a lo largo de la calle (madera y hormigón, cada ~30 m) con los cables y farola de brazo
//   cada dos postes, que se enciende de noche.
// · Los dos ramales estrechos que suben hacia Gran Lar, de hormigón con juntas (no de asfalto), y la pista de tierra
//   con sus rodadas y hierba en medio.
// · Tapas de registro, espejos convexos en las curvas cerradas, contenedores en los cruces, señal de 30 al entrar desde
//   la avenida y ceda el paso al llegar a San Paio; portales de hierro con pilares de granito donde los marca OSM;
//   la hilera de cipreses de las primeras casas y el grupo de árboles junto a la avenida.
// · Segunda pasada: las piscinas de las casas del primer tramo subiendo desde Samil, en su sitio y con su forma de la
//   ortofoto (rectangulares, con media luna, en riñón y una desmontable redonda), con playa de losas, albardilla, escalera,
//   tumbonas y sombrilla; la de la casa grande, en terraza alzada con muro, escalera y caseta. De noche se iluminan.
// Datos (coordenadas del juego): fuente/herramientas/redondo_hornear.py a partir de redondo_osm.txt (© colaboradores de OSM).
const RDD=__REDONDO_DATOS__;
const RD={hecha:0,root:null};window.__RD=RD;
function rdChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='samil'&&q.root.parent);if(!z||RD.root===z.root)return;
 const c=RDD.calles[RDD.calles.length-1];if(sueloRap(c[0],c[1])==null)return;const r=z.root;RD.root=r;
 setTimeout(()=>{if(!r.parent)return;try{rdCrea(r)}catch(e){console.warn('redondo',e);RD.err=String(e)+' '+String(e.stack).slice(0,600)}},2800)}
function rdCrea(root){const t0=performance.now(),LT=!!window.LITE,D=RDD,G=new THREE.Group();G.name='redondo_detalle';
 const K=.0139,m=v=>v*K;
 const gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 let rs=3107;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-3)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
 const PARTS=new Map(),SOLID=new Map();
 const add=(geo,mat,x,y,z,ry=0,sol=false)=>{let g=geo.index?geo.toNonIndexed():geo;if(g===geo)g=geo.clone();if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(g.attributes.normal)g.deleteAttribute('normal');
  if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=sol?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 // materiales
 const HOR=M(0x99958b,PO({roughness:.95})),JUN=M(0x6f6b63,PO({roughness:1},-4)),TIE=M(0x8a7458,PO({roughness:1})),HIE=M(0x5f7a3a,PO({roughness:1},-4)),
  MAD=M(0x5a4532,{roughness:.95}),HRM=M(0xa3a097,{roughness:.9}),HIER=M(0x2e3336,{roughness:.55,metalness:.6}),GRA=M(0xa9a49a,{roughness:.9}),
  TAP=M(0x3d3f42,PO({roughness:.6,metalness:.5},-4)),CIP=M(0x274a2a,{roughness:1}),HOJ=M(0x3d6a2f,{roughness:1}),TRO=M(0x4e3b2b,{roughness:1}),
  NAR=M(0xe36a1c,{roughness:.6}),ESPM=M(0xdfe6ee,{roughness:.05,metalness:.95}),
  CV=M(0x2f6b3c,{roughness:.6}),CA=M(0xe4c21c,{roughness:.6}),CZ=M(0x2a62b0,{roughness:.6}),TAPA=M(0x2b2f2c,{roughness:.6}),
  LUZ=new THREE.MeshStandardMaterial({color:0xfff2d0,emissive:0xffd69a,emissiveIntensity:.05,roughness:.3});
 // ===================== 1) ramales de hormigón (calzada entera) con juntas cada ~4 m =====================
 const tira=(c,mat,f0,f1,dy,paso=1)=>{const R=[];for(let i=0;i<c.length;i+=4*paso)R.push(c.slice(i,i+4));if(R.length<2)return;const pos=[];
  for(let i=0;i<R.length-1;i++){const[a,b]=[R[i],R[i+1]];const da=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(da[0],da[1])||1,nx=-da[1]/l,nz=da[0]/l;
   const P=(r,f)=>{const w=f>=0?r[2]*f:r[3]*f;const x=r[0]+nx*w,z=r[1]+nz*w;return[x,gy(x,z)+dy,z]};
   const p00=P(a,f0),p01=P(a,f1),p10=P(b,f0),p11=P(b,f1);pos.push(...p00,...p10,...p11,...p00,...p11,...p01)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));add(g,mat,0,0,0)};
 for(const ic of D.hormigon){const c=D.calles[ic];tira(c,HOR,1,-1,.0016);
  // juntas transversales
  let acc=0;for(let i=4;i<c.length;i+=4){acc+=Math.hypot(c[i]-c[i-4],c[i+1]-c[i-3]);if(acc<m(4))continue;acc=0;const a=c.slice(i-4,i),b=c.slice(i,i+4);const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;
   const w=b[2]+b[3],cx=b[0]+nx*(b[2]-b[3])/2,cz=b[1]+nz*(b[2]-b[3])/2;add(cub(m(.12),m(.01),w),JUN,cx,gy(cx,cz)+.0019,cz,-Math.atan2(nz,nx)+Math.PI/2)}}
 // ===================== 2) pista de tierra (OSM 'track') con rodadas y hierba en medio =====================
 for(const t of D.pista){const c=[];for(const[x,z]of t)c.push(x,z,m(1.6),m(1.6));
  // densificar para que siga el terreno
  const d=[];for(let i=0;i<c.length-4;i+=4){const n=Math.max(1,Math.round(Math.hypot(c[i+4]-c[i],c[i+5]-c[i+1])/.01));for(let k=0;k<n;k++){const f=k/n;d.push(c[i]+(c[i+4]-c[i])*f,c[i+1]+(c[i+5]-c[i+1])*f,c[i+2],c[i+3])}}d.push(...c.slice(-4));
  tira(d,TIE,1,-1,.0022);tira(d,HIE,.28,-.28,.0026)}
 // ===================== 3) postes de la luz con farola y cables =====================
 const PH=m(8.6),PHH=m(9.4);const W_=[];const TOP=[];
 for(const[x,z,a,tipo,farola]of D.postes){const y=gy(x,z)-m(.3),h=tipo?PHH:PH;
  if(tipo){const g=new THREE.CylinderGeometry(m(.1),m(.17),h,4);g.rotateY(Math.PI/4);add(g,HRM,x,y+h/2,z,a,true)}
  else add(new THREE.CylinderGeometry(m(.1),m(.14),h,7),MAD,x,y+h/2,z,0,true);
  // cruceta con aisladores
  const ux=Math.cos(a),uz=Math.sin(a);add(cub(m(.12),m(.1),m(1.3)),tipo?HRM:MAD,x,y+h-m(.35),z,-a);
  for(const k of[-1,0,1]){const px=x-uz*m(.55)*k,pz=z+ux*m(.55)*k;add(new THREE.CylinderGeometry(m(.05),m(.07),m(.22),6),GRA,px,y+h-m(.18),pz)}
  TOP.push([x,y+h-m(.1),z,a]);
  if(farola){// brazo curvo hacia la calle y luminaria
   const by=y+h-m(1.6);for(let s=0;s<6;s++){const f=s/5,r=m(.25)+f*m(1.3),yy=by+Math.sin(f*1.2)*m(.45);add(cub(m(.26),m(.06),m(.06)),HIER,x+ux*r,yy,z+uz*r,-a)}
   const lx=x+ux*m(1.65),lz=z+uz*m(1.65),ly=by+m(.38);add(cub(m(.62),m(.14),m(.3)),HIER,lx,ly,lz,-a);add(cub(m(.5),m(.03),m(.24)),LUZ,lx,ly-m(.08),lz,-a)}}
 for(const[i,j]of D.cables){const A=TOP[i],B=TOP[j];if(!A||!B)continue;for(const k of[-1,0,1]){const oa=[-Math.sin(A[3])*m(.55)*k,Math.cos(A[3])*m(.55)*k],ob=[-Math.sin(B[3])*m(.55)*k,Math.cos(B[3])*m(.55)*k];
   const a=[A[0]+oa[0],A[1],A[2]+oa[1]],b=[B[0]+ob[0],B[1],B[2]+ob[1]],L=Math.hypot(b[0]-a[0],b[2]-a[2]),sag=Math.min(m(.9),L*.035);let p=a;
   for(let s=1;s<=8;s++){const f=s/8,q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-4*sag*f*(1-f),a[2]+(b[2]-a[2])*f];W_.push(...p,...q);p=q}}
  // y el cable de teléfono, más bajo y más colgado
  const a=[A[0],A[1]-m(1.8),A[2]],b=[B[0],B[1]-m(1.8),B[2]],L=Math.hypot(b[0]-a[0],b[2]-a[2]),sag=Math.min(m(1.4),L*.05);let p=a;
  for(let s=1;s<=8;s++){const f=s/8,q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-4*sag*f*(1-f),a[2]+(b[2]-a[2])*f];W_.push(...p,...q);p=q}}
 if(W_.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(W_,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x262626,transparent:true,opacity:.75}));l.name='redondo_cables';G.add(l)}
 // ===================== 4) tapas de registro =====================
 for(const[x,z,a,red]of D.tapas){if(red)add(new THREE.CylinderGeometry(m(.32),m(.32),m(.02),14),TAP,x,gy(x,z)+.0012,z);else add(cub(m(.55),m(.02),m(.55)),TAP,x,gy(x,z)+.0012,z,-a)}
 // ===================== 5) contenedores (resto, envases y papel) =====================
 for(const[x,z,a]of D.cont){const ux=Math.cos(a+Math.PI/2),uz=Math.sin(a+Math.PI/2);[CV,CV,CA,CZ].forEach((mat,i)=>{const o=(i-1.5)*m(1.35),cx=x+ux*o,cz=z+uz*o,y=gy(cx,cz);
   add(cub(m(1.2),m(1.25),m(1),),mat,cx,y+m(.66),cz,-a,true);add(cub(m(1.26),m(.1),m(1.08)),mat===CV?TAPA:mat,cx,y+m(1.32),cz,-a);
   for(const s of[-1,1])add(new THREE.CylinderGeometry(m(.08),m(.08),m(.06),8),TAPA,cx+Math.cos(a)*m(.4)*s,y+m(.06),cz+Math.sin(a)*m(.4)*s)})}
 // ===================== 6) cipreses (hilera de las primeras casas) y árboles de OSM junto a la avenida =====================
 {const g0=new THREE.IcosahedronGeometry(1,1);{const p=g0.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.12*Math.sin(x*9.1+y*7.3+z*5.7);p.setXYZ(i,x*n*.32,(y+1)*.5,z*n*.32)}}
  const cop=new THREE.IcosahedronGeometry(1,1);{const p=cop.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.18*Math.sin(x*6.1+y*4.3+z*5.7);p.setXYZ(i,x*n,y*n*.8,z*n)}}
  for(const[x,z,s]of D.cipreses){const h=m(10)*s,y=gy(x,z)-m(.2);if(!arbPon(x,y,z,h*.17,h+m(.5),'ab')){const g=g0.clone();g.scale(h*.55,h,h*.55);add(g,CIP,x,y+m(.5),z)}add(new THREE.CylinderGeometry(m(.1),m(.14),m(1),5),TRO,x,y+m(.5),z)}
  for(const[x,z,s]of D.arboles){const h=m(11)*s,y=gy(x,z)-m(.2);add(new THREE.CylinderGeometry(m(.18),m(.28),h*.6,6),TRO,x,y+h*.3,z,0,true);
   if(!arbPon(x,y,z,m(3.2)*s,h*.62+m(3.9),'fr'))for(let k=0;k<3;k++){const g=cop.clone(),r=m(2.6)*s*(.8+rn()*.35);g.scale(r,r,r);add(g,HOJ,x+(rn()-.5)*m(1.6),y+h*.62+k*m(.9),z+(rn()-.5)*m(1.6),rn()*6)}}}
 // ===================== 7) espejos convexos en las curvas =====================
 for(const[x,z,a]of D.espejos){const y=gy(x,z);add(new THREE.CylinderGeometry(m(.05),m(.05),m(2.6),6),HIER,x,y+m(1.3),z);
  const e=new THREE.CircleGeometry(m(.4),16);e.rotateY(Math.PI/2);add(e,ESPM,x+Math.cos(a)*m(.06),y+m(2.6),z+Math.sin(a)*m(.06),-a);
  const ar=new THREE.TorusGeometry(m(.42),m(.05),5,16);ar.rotateY(Math.PI/2);add(ar,NAR,x+Math.cos(a)*m(.05),y+m(2.6),z+Math.sin(a)*m(.05),-a)}
 // ===================== 8) señales: 30 al entrar desde la avenida y ceda el paso al final =====================
 const SEN30=new THREE.MeshStandardMaterial({map:lienzo(128,128,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#c8102e';c.lineWidth=16;c.beginPath();c.arc(64,64,54,0,7);c.stroke();c.fillStyle='#111';c.font='bold 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('30',64,68)}),transparent:true,alphaTest:.5,roughness:.6,side:THREE.DoubleSide});
 const CEDA=new THREE.MeshStandardMaterial({map:lienzo(128,128,(c)=>{c.fillStyle='#c8102e';c.beginPath();c.moveTo(4,8);c.lineTo(124,8);c.lineTo(64,120);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(26,20);c.lineTo(102,20);c.lineTo(64,94);c.closePath();c.fill()}),transparent:true,alphaTest:.5,roughness:.6,side:THREE.DoubleSide});
 const senal=(x,z,a,mat)=>{const y=gy(x,z);add(new THREE.CylinderGeometry(m(.04),m(.04),m(2.4),6),HIER,x,y+m(1.2),z);const p=new THREE.PlaneGeometry(m(.7),m(.7));p.rotateY(Math.PI/2);add(p,mat,x,y+m(2.35),z,-a)};
 for(const[x,z,a]of D.senal)senal(x,z,a,SEN30);
 for(const[x,z]of D.ceda){let best=9e9,ba=0;for(const c of D.calles)for(let i=0;i<c.length;i+=4){const d=Math.hypot(c[i]-x,c[i+1]-z);if(d<best){best=d;const j=Math.min(i+4,c.length-4),k=Math.max(i-4,0);ba=Math.atan2(c[j+1]-c[k+1],c[j]-c[k])}}
  const ox=-Math.sin(ba)*m(4.5),oz=Math.cos(ba)*m(4.5);senal(x+ox,z+oz,ba+Math.PI,CEDA)}
 // ===================== 9) portales de hierro con pilares de granito (OSM barrier=gate) =====================
 for(const[x,z,a]of D.portales){const y=gy(x,z),ux=-Math.sin(a),uz=Math.cos(a),W=m(3.4);
  for(const s of[-1,1]){const px=x+ux*W/2*s,pz=z+uz*W/2*s;add(cub(m(.5),m(2),m(.5)),GRA,px,gy(px,pz)+m(1),pz,-a,true);add(cub(m(.62),m(.12),m(.62)),GRA,px,gy(px,pz)+m(2.06),pz,-a)}
  add(cub(m(.06),m(.08),W-m(.5)),HIER,x,y+m(1.65),z,-a);add(cub(m(.06),m(.08),W-m(.5)),HIER,x,y+m(.25),z,-a);
  for(let k=0;k<17;k++){const o=-W/2+m(.35)+k*(W-m(.7))/16,px=x+ux*o,pz=z+uz*o;add(cub(m(.03),m(1.5),m(.03)),HIER,px,y+m(.95),pz,-a)}}
 // ===================== 10) piscinas de las casas del primer tramo (medidas en la ortofoto) =====================
 // rect: rectangular; rectRedonda: con un extremo en media luna; rinon: en riñón; redonda + elevada: piscina desmontable
 // sobre el césped. 'alta': en una terraza alzada con muro de contención y caseta de la depuradora.
 const AGUA=new THREE.MeshStandardMaterial({color:0x39b8d6,emissive:0x0f6f8a,emissiveIntensity:.12,roughness:.06,metalness:.15}),
  BAL=M(0xd9d2c3,{roughness:.8}),COR=M(0xf1eee6,{roughness:.6}),ENL=M(0xe9e4d8,{roughness:.9}),CRO=M(0xd8dde2,{roughness:.2,metalness:.9}),
  LON=M(0xf4f4f0,{roughness:.5}),TEL=M(0xefe6d2,{roughness:.9,side:THREE.DoubleSide}),PVC=M(0x2b6fb4,{roughness:.5}),TEC=M(0x5c5a56,{roughness:.7});
 const contorno=(forma,L,W)=>{const P=[],N=48;
  if(forma==='redonda'||forma==='rinon'){for(let i=0;i<N;i++){const t=i/N*Math.PI*2;let u=L/2*Math.cos(t),v=W/2*Math.sin(t);if(forma==='rinon'&&v>0)v-=W*.42*Math.exp(-(Math.cos(t)**2)/.06)*Math.sin(t);P.push([u,v])}}
  else if(forma==='rectRedonda'){const R=W/2,u1=L/2-R;P.push([-L/2,-W/2],[u1,-W/2]);for(let i=1;i<16;i++){const t=-Math.PI/2+i/16*Math.PI;P.push([u1+R*Math.cos(t),R*Math.sin(t)])}P.push([u1,W/2],[-L/2,W/2])}
  else{const r=m(.3);for(const[cu,cv,a0]of[[L/2-r,-W/2+r,-Math.PI/2],[L/2-r,W/2-r,0],[-L/2+r,W/2-r,Math.PI/2],[-L/2+r,-W/2+r,Math.PI]])for(let i=0;i<=4;i++){const t=a0+i/4*Math.PI/2;P.push([cu+r*Math.cos(t),cv+r*Math.sin(t)])}}
  return P};
 const ensancha=(P,d)=>P.map((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];let tx=b[0]-a[0],tv=b[1]-a[1];const l=Math.hypot(tx,tv)||1;// normal hacia fuera (contorno en sentido antihorario)
  return[p[0]+tv/l*d,p[1]-tx/l*d]});
 const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
 const forma2=(ext,huecos=[])=>{const sh=new THREE.Shape(ext.map(p=>new THREE.Vector2(p[0],-p[1])));for(const h of huecos)sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1]))));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);return g};
 const PIS=[];
 for(const[forma,cx,cz,ang,L,W,extra]of D.piscinas||[]){const ux=Math.cos(ang),uz=Math.sin(ang),vx=-uz,vz=ux;const at=(u,v)=>[cx+ux*u+vx*v,cz+uz*u+vz*v];
  let P=contorno(forma,L,W);if(area(P)<0)P.reverse();
  const elev=extra==='elevada',alta=extra==='alta',estrecha=forma==='rinon';
  // márgenes de la playa de la piscina: más ancha del lado de las tumbonas (+v)
  const mU0=m(estrecha?.7:1.2),mU1=m(estrecha?.7:alta?1.6:1.2),mV0=m(estrecha?.6:1),mV1=m(estrecha?.9:alta?3:2.6);
  let ymax=-9,ymin=9;for(let a=-1;a<=1.001;a+=.25)for(let b=-1;b<=1.001;b+=.25){const[x,z]=at(a*(L/2+mU1),b*(W/2+mV1));const y=gy(x,z);ymax=Math.max(ymax,y);ymin=Math.min(ymin,y)}
  const Y=ymax+(alta?m(1):m(.22));
  if(elev){// piscina desmontable redonda: pared azul, borde blanco, agua y escalera por fuera
   const R=L/2,h=m(1.2),y0=gy(cx,cz);add(new THREE.CylinderGeometry(R,R,h,28,1,true),PVC,cx,y0+h/2,cz,0,true);add(new THREE.TorusGeometry(R,m(.07),5,28).rotateX(Math.PI/2),COR,cx,y0+h,cz);
   add(new THREE.CircleGeometry(R-m(.03),28).rotateX(-Math.PI/2),AGUA,cx,y0+h-m(.15),cz);
   for(let k=0;k<6;k++){const t=k/6*Math.PI*2;add(cub(m(.12),h,m(.08)),COR,cx+Math.cos(t)*(R+m(.03)),y0+h/2,cz+Math.sin(t)*(R+m(.03)),-t)}
   const ex=cx+ux*(R+m(.45)),ez=cz+uz*(R+m(.45));for(const s of[-1,1])add(cub(m(.04),m(1.5),m(.04)),CRO,ex+vx*m(.25)*s,y0+m(.75),ez+vz*m(.25)*s,-ang);for(let k=1;k<4;k++)add(cub(m(.3),m(.04),m(.55)),CRO,ex,y0+k*m(.35),ez,-ang);
   PIS.push([cx,cz]);continue}
  // playa (losas), con el hueco de la piscina y su albardilla
  const B0=[[-L/2-mU0,-W/2-mV0],[L/2+mU1,-W/2-mV0],[L/2+mU1,W/2+mV1],[-L/2-mU0,W/2+mV1]],Pc=ensancha(P,m(.35));
  const pon=(g,mat,y,sol)=>{const g2=g.clone();g2.rotateY(-ang);g2.translate(cx,y,cz);add(g2,mat,0,0,0,0,sol)};
  pon(forma2(B0,[Pc]),BAL,Y,false);pon(forma2(Pc,[P]),COR,Y+m(.05),false);pon(forma2(P),AGUA,Y-m(.08),false);
  // canto de la albardilla y faldón de la playa hasta el suelo (o muro de la terraza alzada)
  for(let i=0;i<4;i++){const a=B0[i],b=B0[(i+1)%4],mx=(a[0]+b[0])/2,mv=(a[1]+b[1])/2,lx=Math.hypot(b[0]-a[0],b[1]-a[1]);const[x,z]=at(mx,mv);const h=Y-Math.min(ymin,gy(x,z))+m(.3);
   const ea=Math.atan2(b[1]-a[1],b[0]-a[0]);add(cub(lx,h,m(alta?.3:.12)),alta?ENL:BAL,x,Y-h/2,z,-(ang+ea),true);if(alta)add(cub(lx+m(.1),m(.08),m(.38)),COR,x,Y+m(.04),z,-(ang+ea))}
  for(let i=0;i<Pc.length;i++){const a=Pc[i],b=Pc[(i+1)%Pc.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const[x,z]=at((a[0]+b[0])/2,(a[1]+b[1])/2);add(cub(l,m(.05),m(.04)),COR,x,Y+m(.025),z,-(ang+Math.atan2(b[1]-a[1],b[0]-a[0])))}
  // escalera de acero en el extremo -u
  {const u0=P.reduce((s,p)=>Math.min(s,p[0]),9)+m(.05);for(const s of[-1,1]){const[x,z]=at(u0,s*m(.3));add(cub(m(.04),m(.9),m(.04)),CRO,x,Y+m(.3),z,-ang);const[x2,z2]=at(u0-m(.25),s*m(.3));add(cub(m(.28),m(.04),m(.04)),CRO,(x+x2)/2,Y+m(.75),(z+z2)/2,-ang);add(cub(m(.04),m(.75),m(.04)),CRO,x2,Y+m(.38),z2,-ang)}}
  // tumbonas y sombrilla en la playa ancha (+v)
  if(!estrecha){const vL=W/2+m(.35)+m(1.25);const nT=Math.max(2,Math.min(3,Math.floor(L/m(2.6))));
   for(let k=0;k<nT;k++){const u=-L/2+m(1.2)+k*m(1.5);const[x,z]=at(u,vL);const ry=-(ang+Math.PI/2);
    add(cub(m(1.9),m(.08),m(.66)),LON,x,Y+m(.32),z,ry);for(const[a,b]of[[.8,.25],[-.8,.25],[.8,-.25],[-.8,-.25]]){const[px,pz]=at(u+b*K,vL+a*K);add(cub(m(.05),m(.3),m(.05)),TEC,px,Y+m(.15),pz)}
    const[bx,bz]=at(u,vL+m(.75));const g=cub(m(.06),m(.75),m(.64));g.rotateZ(.0);add(g,LON,bx,Y+m(.62),bz,ry)}
   {const[x,z]=at(-L/2+m(1.2)+nT*m(1.5)-m(.2),vL);add(new THREE.CylinderGeometry(m(.03),m(.03),m(2.4),6),TEC,x,Y+m(1.2),z);add(new THREE.ConeGeometry(m(1.4),m(.45),10,1,true),TEL,x,Y+m(2.3),z)}}
  // terraza alzada: escalera hasta el jardín y caseta de la depuradora al fondo (-u)
  if(alta){const[x,z]=at(-L/2-mU0-m(1.9),-W/2+m(.4));add(cub(m(3.6),m(2.5),m(2.6)),ENL,x,gy(x,z)+m(1.25),z,-ang,true);add(cub(m(3.9),m(.15),m(2.9)),COR,x,gy(x,z)+m(2.55),z,-ang);
   const[dx,dz]=at(-L/2-mU0-m(1.9),-W/2+m(.4)+m(1.31));add(cub(m(.9),m(1.9),m(.04)),TEC,dx,gy(x,z)+m(.95),dz,-ang);
   const nE=Math.max(2,Math.round((Y-ymin)/m(.18)));for(let k=0;k<nE;k++){const[sx,sz]=at(L/2+mU1+m(.35)+k*m(.28),W/2+mV1-m(.7));add(cub(m(.3),Y-ymin-k*m(.18),m(1.1)),COR,sx,ymin+(Y-ymin-k*m(.18))/2,sz,-ang,true)}}
  PIS.push([cx,cz])}
 RD.piscinas=PIS.length;
 if(AGUA)AGUA.userData.noMate=true;
 // ===================== juntar por material =====================
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const g=mergeGeometries(gs);g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_redondo_solidas':'piezas_redondo';
   const plano=mat===HOR||mat===JUN||mat===TIE||mat===HIE||mat===TAP||mat===AGUA||mat===BAL;mm.castShadow=!LT&&!plano;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.4};
   // de noche la piscina se ilumina por dentro
   if(mat===AGUA)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;AGUA.emissiveIntensity=.12+nf*1.1};if(mat===AGUA)aguaPisc(mm)}};
 junta(PARTS,false);junta(SOLID,true);
 // el detalle cuelga de la zona: se va con ella cuando se descarga
 root.add(G);RD.G=G;RD.ms=Math.round(performance.now()-t0);RD.hecha=1;
 RD.n={piscinas:RD.piscinas,postes:D.postes.length,tapas:D.tapas.length,cipreses:D.cipreses.length,arboles:D.arboles.length,portales:D.portales.length}}
// ---------- fin de redondo.js
