// ---------- Chalet de O Castro (chalet.js) ----------
// La casa del protagonista: chalet de lujo con piscina al sur del Monte do Castro (parcela libre junto al Paseo de Rosalía de Castro).
// Con JUGAR (coche o moto) la partida empieza en el dormitorio principal: se bajan las escaleras, se sale por la puerta principal o por
// la que da al garaje, y allí esperan el coche y la moto elegidos en el menú y otro coche más. Con «Elegir lugar», como siempre.
// Dentro de la parcela y a pie hay un modo propio de andar (enganchado en tunel(), como el centro comercial de la Praza Elíptica):
// dos plantas, escalera, paredes y muebles que chocan, cámara que no atraviesa paredes ni techos, y piscina en la que se nada.
// Medidas en metros de la parcela: u hacia el este, v hacia el sur, h hacia arriba. 1 m = .025 (la escala de los personajes y los coches).
// ?chalet=0 (o window.__CHA_OFF) lo quita. Estado en window.__CHA.
const CHA={hecho:0,S:null,x0:86.175,z0:31.625,m:.025,W:34,D:28,Y0:1.562,OU:2,OV:2,WA:[],MU:[],ACC:[],MATS:[],ini:null,G:null,
 PO:[10,18,22,24],// piscina
 FH:3.1,ES:[14.3,15.9,4.6,9.6]};window.__CHA=CHA;
CHA.off=/[?&]chalet=0/.test(location.search)||!!window.__CHA_OFF||!!window.SOLO_CARRERA;
const chaX=u=>CHA.x0+u*CHA.m,chaZ=v=>CHA.z0+v*CHA.m,chaU=x=>(x-CHA.x0)/CHA.m,chaV=z=>(z-CHA.z0)/CHA.m;
const chaCorte=(u,v)=>v-(22.2+u*.5);// > 0: fuera de la esquina cortada del suroeste (allí pasa la acera del Camiño da Atalaia)
// salida del juego: la llama empezarEn() con el botón JUGAR (sin elegir sitio en el mapa)
function chaIni(){if(CHA.off)return;CHA.ini=[chaX(30),chaZ(8)];START=CHA.ini;START_A=0;try{chaCeldas()}catch(e){console.warn('chalet',e)}}
// ---------- mapa de choques de los vehículos: calle dentro de la parcela, garaje abierto, casa, muros y piscina
function chaTipo(u,v){const[a,b,c,d]=CHA.PO;if(u>32&&v>4&&v<12)return 2;if(u<2||u>32||v<2||v>26||chaCorte(u,v)>-1.2)return 3;if(u<18&&v<14)return 3;if(u<26&&v<14)return 2;if(u>26&&v<16)return 2;if(u>a&&u<c&&v>b&&v<d)return 3;return 1}
function chaCeldas(){if(CHA.celdas||!MAPA||!MI)return;CHA.celdas=1;for(let u=1;u<CHA.W;u+=2)for(let v=1;v<CHA.D;v+=2){if(chaCorte(u,v)>1.2)continue;const i=Math.round((chaX(u)-MAPA.ox)*MAPA.res),j=Math.round((chaZ(v)-MAPA.oy)*MAPA.res),o=(j*MAPA.w+i)*4;
  MI[o]=chaTipo(u,v)*40;MI[o+1]=Math.round(CHA.Y0/MAPA.zmax*255);MI[o+2]=0}try{EDR.clear()}catch(e){}}
// ---------- texturas propias
function chaTex(w,h,f,rep=1){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.userData={rep};return t}
function chaCrea(){if(CHA.hecho||CHA.off)return;CHA.hecho=1;const t0=performance.now(),C=CHA,m=C.m,LT=!!window.LITE,FH=C.FH;chaCeldas();
 let rs=77;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 // ===== texturas (en metros: rep = metros que ocupa cada repetición)
 const T={
  parq:chaTex(256,256,(x)=>{const C_=['#b98a58','#b08150','#c1935f','#a97a4a','#bb8c5b'];for(let j=0;j<8;j++)for(let i=-1;i<3;i++){const o=(j%3)*43+(j%2)*21;x.fillStyle=C_[(rn()*5)|0];x.fillRect(i*128+o,j*32,128,32);for(let k=0;k<7;k++){x.fillStyle=`rgba(70,40,15,${.05+rn()*.09})`;x.fillRect(i*128+o,j*32+rn()*32,128,1+rn())}x.fillStyle='rgba(50,28,10,.45)';x.fillRect(i*128+o,j*32,1.5,32);x.fillRect(i*128+o,j*32,128,1.2)}},2),
  marm:chaTex(256,256,(x)=>{x.fillStyle='#e9e6e0';x.fillRect(0,0,256,256);for(let i=0;i<26;i++){x.strokeStyle=`rgba(140,132,122,${.08+rn()*.16})`;x.lineWidth=.6+rn()*2;x.beginPath();let a=rn()*256,b=rn()*256;x.moveTo(a,b);for(let k=0;k<4;k++){a+=(rn()-.3)*70;b+=(rn()-.5)*60;x.lineTo(a,b)}x.stroke()}x.strokeStyle='rgba(110,104,96,.5)';x.lineWidth=2;x.strokeRect(0,0,256,256);x.strokeRect(0,0,128,256)},2),
  gran:chaTex(256,256,(x)=>{for(let j=0;j<4;j++)for(let i=-1;i<3;i++){const o=(j%2)*50,g=150+rn()*34;x.fillStyle=`rgb(${g+8},${g+3},${g-6})`;x.fillRect(i*110+o,j*64,110,64);x.strokeStyle='rgba(70,66,60,.7)';x.lineWidth=2.4;x.strokeRect(i*110+o,j*64,110,64)}for(let i=0;i<5200;i++){x.fillStyle=rn()<.5?'rgba(40,38,36,.22)':'rgba(255,250,240,.24)';x.fillRect(rn()*256,rn()*256,1.6,1.6)}},2.4),
  losa:chaTex(256,256,(x)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const g=196+rn()*20;x.fillStyle=`rgb(${g},${g-4},${g-13})`;x.fillRect(i*64,j*64,64,64);x.strokeStyle='rgba(110,104,94,.55)';x.lineWidth=2;x.strokeRect(i*64,j*64,64,64)}for(let i=0;i<2600;i++){x.fillStyle=rn()<.5?'rgba(60,56,50,.12)':'rgba(255,255,255,.16)';x.fillRect(rn()*256,rn()*256,1.6,1.6)}},4),
  adoq:chaTex(256,256,(x)=>{x.fillStyle='#6f6c68';x.fillRect(0,0,256,256);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const g=118+rn()*34;x.fillStyle=`rgb(${g+4},${g},${g-5})`;x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}},2.6),
  deck:chaTex(256,256,(x)=>{const C_=['#9c6b41','#a57348','#936339','#ab7a4e'];for(let j=0;j<16;j++){x.fillStyle=C_[(rn()*4)|0];x.fillRect(0,j*16,256,16);for(let k=0;k<3;k++){x.fillStyle='rgba(60,32,12,.12)';x.fillRect(0,j*16+rn()*16,256,1)}x.fillStyle='rgba(30,16,6,.7)';x.fillRect(0,j*16,256,2)}},2.4),
  lama:chaTex(128,128,(x)=>{for(let i=0;i<8;i++){const g=rn()*14;x.fillStyle=`rgb(${146+g},${96+g},${56+g})`;x.fillRect(i*16,0,16,128);x.fillStyle='rgba(30,14,4,.75)';x.fillRect(i*16,0,4,128);x.fillStyle='rgba(255,220,170,.14)';x.fillRect(i*16+5,0,2,128)}},1.2),
  cesp:chaTex(256,256,(x)=>{x.fillStyle='#4f8a34';x.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const g=rn();x.fillStyle=`rgba(${50+g*90},${110+g*75},${30+g*40},.35)`;x.fillRect(rn()*256,rn()*256,1.4,2.6)}},3.2),
  gres:chaTex(256,256,(x)=>{for(let j=0;j<16;j++)for(let i=0;i<16;i++){const g=rn();x.fillStyle=`rgb(${60+g*50},${168+g*40},${196+g*36})`;x.fillRect(i*16,j*16,16,16)}x.strokeStyle='rgba(235,250,255,.55)';x.lineWidth=1.4;for(let i=0;i<=16;i++){x.beginPath();x.moveTo(i*16,0);x.lineTo(i*16,256);x.moveTo(0,i*16);x.lineTo(256,i*16);x.stroke()}},1.6),
  azul:chaTex(128,128,(x)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){const g=222+rn()*14;x.fillStyle=`rgb(${g-14},${g},${g-2})`;x.fillRect(i*32,j*32,32,32)}x.strokeStyle='rgba(120,140,140,.5)';x.lineWidth=1.5;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,128);x.moveTo(0,i*32);x.lineTo(128,i*32);x.stroke()}},1.2),
  seto:chaTex(128,128,(x)=>{x.fillStyle='#2f5a2a';x.fillRect(0,0,128,128);for(let i=0;i<1500;i++){const g=rn();x.fillStyle=`rgba(${30+g*70},${70+g*80},${26+g*40},.75)`;x.beginPath();x.arc(rn()*128,rn()*128,1+rn()*2.6,0,7);x.fill()}},1.4),
  alfo:chaTex(128,128,(x)=>{x.fillStyle='#d9cfbf';x.fillRect(0,0,128,128);for(let i=0;i<8;i++){x.fillStyle=i%2?'#7c8fa0':'#c98a5a';x.fillRect(0,i*16+5,128,3)}for(let i=0;i<1800;i++){x.fillStyle=rn()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.12)';x.fillRect(rn()*128,rn()*128,2,1)}},1.6),
  libr:chaTex(256,256,(x)=>{x.fillStyle='#3a2416';x.fillRect(0,0,256,256);const C_=['#8a2f2a','#27496b','#d8c9a4','#3d6b4a','#c28a3a','#e8e4da','#5a3a62','#20242c'];for(let j=0;j<4;j++){let a=4;while(a<250){const w=5+rn()*9,h=36+rn()*16;if(rn()<.1){a+=w*1.6;continue}x.fillStyle=C_[(rn()*8)|0];x.fillRect(a,j*64+60-h,w-1,h);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(a+1,j*64+60-h*.7,w-3,2);a+=w}x.fillStyle='#6b4426';x.fillRect(0,j*64+60,256,4)}},1.6)};
 // cuadros: óleos de la ría (inventados)
 const cuadro=(k)=>chaTex(192,128,(x,w,h)=>{const P_=[['#f0b46a','#d8703e','#3a5f86','#24405f'],['#a9cbe0','#e8ddc4','#3f7f9c','#2c5a72'],['#5a4a7a','#e08a5a','#2f4468','#1b2a44'],['#c9d6cf','#f2e6c0','#5f9a94','#3d6b5a']][k%4];const g=x.createLinearGradient(0,0,0,h*.55);g.addColorStop(0,P_[0]);g.addColorStop(1,P_[1]);x.fillStyle=g;x.fillRect(0,0,w,h);
   x.fillStyle=P_[3];x.beginPath();x.moveTo(20,h*.55);x.lineTo(46,h*.4);x.lineTo(70,h*.46);x.lineTo(92,h*.36);x.lineTo(128,h*.55);x.fill();x.fillStyle=P_[2];x.fillRect(0,h*.54,w,h);
   for(let i=0;i<260;i++){x.fillStyle=`rgba(255,${200+rn()*50},${150+rn()*90},${rn()*.28})`;x.fillRect(rn()*w,h*.55+rn()*h*.45,4+rn()*16,1.6)}x.fillStyle='#f6f1e6';x.beginPath();x.moveTo(136,h*.74);x.lineTo(136,h*.5);x.lineTo(152,h*.72);x.fill();x.fillStyle='#7a2f24';x.fillRect(126,h*.74,30,4)},0);
 const tTele=chaTex(256,144,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c3f78');g.addColorStop(.5,'#ff9a5a');g.addColorStop(.52,'#28567c');g.addColorStop(1,'#0e2a44');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#ffe9b0';x.beginPath();x.arc(170,66,13,0,7);x.fill();x.fillStyle='#0c1c30';x.beginPath();x.moveTo(0,74);x.lineTo(40,50);x.lineTo(76,62);x.lineTo(110,46);x.lineTo(150,74);x.fill();x.fillStyle='#fff';x.font='bold 24px sans-serif';x.fillText('GT VIGO',14,130)},0);
 // ===== materiales: los de dentro llevan algo de luz propia (de noche, encendidos) y no gastan luces del juego
 const M=(c,o={})=>{const t=o.map;const q=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o));return q};
 const eK=R.isWebGPURenderer?.4:.85;// el motor nuevo aclara más
 const I=(c,o={},e=.3)=>{e*=eK;const q=M(c,o);q.emissive=new THREE.Color(c);if(o.map)q.emissiveMap=o.map;q.emissiveIntensity=e;q.userData.int=e;C.MATS.push(q);return q};
 const L=(c,d,n,o={})=>{const q=M(c,Object.assign({emissive:c,emissiveIntensity:d},o));q.userData.lz=[d,n];C.MATS.push(q);return q};
 const mt={bl:M(0xf3f1ec,{roughness:.85}),gr:M(0xffffff,{map:T.gran}),lam:M(0xffffff,{map:T.lama,roughness:.7}),neg:M(0x23262b,{roughness:.45,metalness:.5}),hor:M(0xcfccc5,{roughness:.9}),losa:M(0xffffff,{map:T.losa}),ado:M(0xffffff,{map:T.adoq}),
  deck:M(0xffffff,{map:T.deck}),ces:M(0xffffff,{map:T.cesp,roughness:1}),seto:arbSeto(M(0xffffff,{map:T.seto,roughness:1})),gres:I(0xffffff,{map:T.gres,roughness:.3},.16),grava:M(0xa7a39a,{roughness:1}),
  vid:new THREE.MeshStandardMaterial({color:0xa9cddb,roughness:.06,metalness:.25,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),
  tela:M(0xf0ece2,{roughness:.95}),tel2:M(0x3f7f9c,{roughness:.95}),mad:M(0x9a6a40,{roughness:.8}),tro:M(0x7a5f45,{roughness:1}),pal:M(0x4f8f3c,{roughness:.9,side:THREE.DoubleSide}),oli:M(0x7d9470,{roughness:1,flatShading:true}),cam:M(0x3d7038,{roughness:1,flatShading:true}),flo:M(0xd8456e,{roughness:.9}),
  luz:L(0xffe2ac,.5,2.4),
  // dentro
  par:I(0xddd3c2,{roughness:.92},.3),par2:I(0xc9d3d2,{roughness:.92},.28),par3:I(0xd9c8ae,{roughness:.92},.28),tec:I(0xe8e2d6,{roughness:.95},.36),parq:I(0xffffff,{map:T.parq,roughness:.45},.22),marm:I(0xe4dfd6,{map:T.marm,roughness:.25},.24),azu:I(0xe6e8e4,{map:T.azul,roughness:.3},.28),
  ibl:I(0xe2ddd3,{roughness:.6},.26),ineg:I(0x2a2d33,{roughness:.4,metalness:.3},.2),imad:I(0x9a6a40,{roughness:.6},.25),ilam:I(0xffffff,{map:T.lama,roughness:.6},.25),igri:I(0x7d8590,{roughness:.95},.25),iazu:I(0x355a78,{roughness:.95},.25),icre:I(0xdccfb8,{roughness:.95},.28),iter:I(0xc0683f,{roughness:.95},.25),
  iac:I(0xc3c8cd,{roughness:.25,metalness:.6},.18),ior:I(0xc9a14e,{roughness:.3,metalness:.5},.25),alf:I(0xffffff,{map:T.alfo,roughness:1},.25),lib:I(0xffffff,{map:T.libr,roughness:.9},.25),pla:I(0x3f7a40,{roughness:.95,flatShading:true},.22),igr:I(0xffffff,{map:T.gran},.2),esp:I(0xaec6cf,{roughness:.05,metalness:.85},.25),
  ilu:L(0xfff0cf,1.1,1.7),fue:L(0xff5a14,.75,1.1),tele:new THREE.MeshStandardMaterial({color:0x11141a,roughness:.3,emissive:0xffffff,emissiveMap:tTele,emissiveIntensity:1.1})};
 C.tele=mt.tele;const cuad=[0,1,2,3].map(k=>I(0xffffff,{map:cuadro(k),roughness:.7},.34));
 for(const k of['vid'])mt[k].name='chalet_'+k;
 // ===== piezas por grupo y material
 const BA={ext:new Map(),int:new Map(),tg:new Map()};let g='ext',OU=0,OV=0;
 const mete=(mat,geo,uv)=>{let q=geo.index?geo.toNonIndexed():geo;if(!q.attributes.normal)q.computeVertexNormals();
  if(mat.map&&!uv){const p=q.attributes.position,n=q.attributes.normal,r=mat.map.userData.rep||1,U=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let a,b;if(ay>=ax&&ay>=az){a=p.getX(i);b=p.getZ(i)}else if(ax>az){a=p.getZ(i);b=p.getY(i)}else{a=p.getX(i);b=p.getY(i)}U[i*2]=a/r;U[i*2+1]=b/r}q.setAttribute('uv',new THREE.BufferAttribute(U,2))}
  if(!q.attributes.uv)q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);
  if(!BA[g].has(mat))BA[g].set(mat,[]);BA[g].get(mat).push(q)};
 // caja por esquina y tamaño (u, v, h, ancho, fondo, alto)
 const cj=(mat,u,v,h,a,b,c)=>{if(a<=0||b<=0||c<=0)return;const q=new THREE.BoxGeometry(a,c,b);q.translate(OU+u+a/2,h+c/2,OV+v+b/2);mete(mat,q)};
 const ci=(mat,u,v,h,r0,r1,c,s=12)=>{const q=new THREE.CylinderGeometry(r1,r0,c,LT?Math.min(s,8):s);q.translate(OU+u,h+c/2,OV+v);mete(mat,q)};
 const bola=(mat,u,v,h,r,sy=1,d=1)=>{const q=new THREE.IcosahedronGeometry(r,d);q.scale(1,sy,1);q.translate(OU+u,h,OV+v);mete(mat,q)};
 const lam=(mat,u,v,h,a,c,cara)=>{const q=new THREE.PlaneGeometry(a,c);const o={s:0,n:Math.PI,e:Math.PI/2,o:-Math.PI/2}[cara];q.rotateY(o);q.translate(OU+u,h,OV+v);mete(mat,q,true)};
 // choques: WA paredes (tapan la cámara), MU muebles; planta f, rectángulo en metros de la parcela
 const wa=(f,a,b,c,d)=>C.WA.push([f,OU+a,OV+b,OU+c,OV+d]),mu=(f,a,b,c,d)=>C.MU.push([f,OU+a,OV+b,OU+c,OV+d]);
 // muro con huecos: e='u' (corre a lo largo de u, en v=c) o 'v'; huecos [a,b,h0,h1]
 const muro=(mat,e,c,t,a,b,h0,h1,H=[],f=null)=>{const pon=(p,q,y0,y1)=>e==='u'?cj(mat,p,c,y0,q-p,t,y1-y0):cj(mat,c,p,y0,t,q-p,y1-y0);const cho=(p,q)=>{if(f!=null&&q>p+.01)e==='u'?wa(f,p,c,q,c+t):wa(f,c,p,c+t,q)};
  let p=a,w=a;for(const[x,y,l,k]of[...H].sort((i,j)=>i[0]-j[0])){pon(p,x,h0,h1);pon(x,y,h0,h0+l);pon(x,y,h0+k,h1);p=y;if(l<.1){cho(w,x);w=y}}pon(p,b,h0,h1);cho(w,b)};
 // carpintería: marco negro y cristal en un hueco
 const vent=(e,c,a,b,h0,h1,div=2,vid=true)=>{const r=.06,w=(p,q,y0,y1)=>e==='u'?cj(mt.neg,p,c-.05,y0,q-p,.1,y1-y0):cj(mt.neg,c-.05,p,y0,.1,q-p,y1-y0);w(a,b,h0,h0+r);w(a,b,h1-r,h1);w(a,a+r,h0,h1);w(b-r,b,h0,h1);for(let i=1;i<div;i++){const x=a+(b-a)*i/div;w(x-r/2,x+r/2,h0,h1)}
  if(vid)e==='u'?cj(mt.vid,a,c-.01,h0,b-a,.02,h1-h0):cj(mt.vid,c-.01,a,h0,.02,b-a,h1-h0)};
 // marco y hoja abierta de una puerta de paso (hoja pegada a la pared, no choca)
 const puerta=(e,c,t,a,b,h0,lado=1,h=2.1)=>{const k=.05,w=(p,q,y0,y1)=>e==='u'?cj(mt.ibl,p,c-.03,y0,q-p,t+.06,y1-y0):cj(mt.ibl,c-.03,p,y0,t+.06,q-p,y1-y0);w(a-k,a,h0,h0+h+k);w(b,b+k,h0,h0+h+k);w(a-k,b+k,h0+h,h0+h+k);
  const L_=b-a;if(e==='u'){cj(mt.imad,a-.02,lado>0?c+t:c-L_,h0+.02,.045,L_,h-.03);cj(mt.ior,a+.03,lado>0?c+t+L_-.12:c-L_+.08,h0+1,.05,.04,.04)}else{cj(mt.imad,lado>0?c+t:c-L_,a-.02,h0+.02,L_,.045,h-.03);cj(mt.ior,lado>0?c+t+L_-.12:c-L_+.08,a+.03,h0+1,.04,.05,.04)}};

 // =================================================================== PARCELA
 const[pa,pb,pc,pd]=C.PO,GE=[],W=C.W,D=C.D;
 // suelos (con el hueco de la piscina): césped, terraza de madera alrededor de la piscina, entrada adoquinada y losas hasta la puerta
 const suelo=(mat,u0,v0,u1,v1,h=0)=>{const q=[];const re=(a,b,c,d)=>{if(c-a>.01&&d-b>.01)q.push([a,b,c,d])};
  if(u1<=pa||u0>=pc||v1<=pb||v0>=pd)re(u0,v0,u1,v1);else{re(u0,v0,u1,Math.max(v0,pb));re(u0,Math.min(v1,pd),u1,v1);const a=Math.max(v0,pb),b=Math.min(v1,pd);re(u0,a,Math.max(u0,pa),b);re(Math.min(u1,pc),a,u1,b)}
  for(const[a,b,c,d]of q){const s=new THREE.PlaneGeometry(c-a,d-b);s.rotateX(-Math.PI/2);s.translate((a+c)/2,h,(b+d)/2);mete(mat,s)}};
 {// césped con la esquina cortada
  const sh=new THREE.Shape([[0,0],[W,0],[W,D],[11.6,D],[0,22.2]].map(p=>new THREE.Vector2(p[0],-p[1])));const ho=new THREE.Path([[pa,pb],[pa,pd],[pc,pd],[pc,pb]].map(p=>new THREE.Vector2(p[0],-p[1])));sh.holes.push(ho);const q=new THREE.ShapeGeometry(sh);q.rotateX(-Math.PI/2);mete(mt.ces,q)}
 suelo(mt.deck,8.2,15.8,24,25.4,.02);suelo(mt.losa,2,14,26.2,15.8,.024);suelo(mt.ado,26,2,34,16,.022);suelo(mt.losa,24.6,17,32.6,25.4,.02);suelo(mt.grava,.3,.3,33.7,2,.015);
 // muro de la finca (baja hasta el terreno), albardilla de granito y seto por dentro
 const tapia=(u,v,a,b)=>{cj(mt.bl,u,v,-3.2,a,b,5.1);cj(mt.gr,u-.06,v-.06,1.9,a+.12,b+.12,.12);cj(mt.gr,u-.04,v-.04,-3.2,a+.08,b+.08,3.5)};
 tapia(0,0,W,.3);tapia(0,0,.3,22.3);tapia(11.6,D-.3,W-11.6,.3);tapia(W-.3,0,.3,4);tapia(W-.3,12,.3,D-12);wa(0,0,0,W,.4);wa(0,0,0,.4,22.4);wa(0,11.4,D-.4,W,D);wa(0,W-.4,0,W,4);wa(0,W-.4,12,W,D);
 {const a=[.15,22.2],b=[11.75,27.95],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(const[mat,w,h0,h1]of[[mt.bl,.3,-3.2,1.9],[mt.gr,.42,1.9,2.02],[mt.gr,.38,-3.2,.3]]){const q=new THREE.BoxGeometry(l+.2,h1-h0,w);q.rotateY(ry);q.translate((a[0]+b[0])/2,(h0+h1)/2,(a[1]+b[1])/2);mete(mat,q)}
  const q=new THREE.BoxGeometry(l-.6,1.75,.7);q.rotateY(ry);q.translate((a[0]+b[0])/2+.28,.87,(a[1]+b[1])/2-.56);mete(mt.seto,q)}
 cj(mt.seto,.35,15,0,.8,6.6,1.8);mu(0,.3,15,1.2,22);cj(mt.seto,12.4,D-1.15,0,W-12.8,.8,1.8);mu(0,12,D-1.2,W,D-.3);cj(mt.seto,W-1.15,16.4,0,.8,D-17.4,1.8);mu(0,W-1.2,16.4,W-.3,D);
 // machones, buzón y placa de la entrada
 for(const v of[3.6,12]){cj(mt.gr,W-.5,v,-.6,.7,.5,2.9);cj(mt.luz,W+.21,v+.12,1.5,.03,.26,.4)}
 lam(new THREE.MeshStandardMaterial({map:chaTex(256,96,(x,w,h)=>{x.fillStyle='#23262b';x.fillRect(0,0,w,h);x.fillStyle='#e9d8a8';x.font='600 34px Georgia,serif';x.textAlign='center';x.fillText('VILLA O CASTRO',w/2,58)},0),roughness:.4}),W+.02,13.6,1.2,1.7,.6,'e');
 // piscina: vaso de gresite, escalones al oeste, borde de granito, luces
 {const h=-1.5,q=new THREE.PlaneGeometry(pc-pa,pd-pb);q.rotateX(-Math.PI/2);q.translate((pa+pc)/2,h,(pb+pd)/2);mete(mt.gres,q);cj(mt.gres,pa-.1,pb,h,.1,pd-pb,1.5);cj(mt.gres,pc,pb,h,.1,pd-pb,1.5);cj(mt.gres,pa,pb-.1,h,pc-pa,.1,1.5);cj(mt.gres,pa,pd,h,pc-pa,.1,1.5);
  for(let i=0;i<4;i++)cj(mt.gres,pa+i*.45,pb,h,.45,pd-pb,1.5-(i+1)*.3);cj(mt.gr,pa-.35,pb-.35,0,pc-pa+.7,.35,.06);cj(mt.gr,pa-.35,pd,0,pc-pa+.7,.35,.06);cj(mt.gr,pa-.35,pb,0,.35,pd-pb,.06);cj(mt.gr,pc,pb,0,.35,pd-pb,.06);
  for(let u=pa+2;u<pc;u+=2.6){ci(mt.luz,u,pb+.02,-.75,.12,.12,.02);cj(mt.luz,u-.12,pd-.03,-.75,.24,.03,.24)}
  // escalera de acero y trampolín bajo
  for(const v of[pb+2.6,pb+3.2]){ci(mt.neg,pc+.25,v,0,.025,.025,.85,6);cj(mt.neg,pc-.2,v-.02,.83,.47,.04,.04);ci(mt.neg,pc-.18,v,-1,.025,.025,1.85,6)}}
 // tumbonas, sombrillas, cenador con barbacoa y comedor de fuera, ducha
 const tumbona=(u,v)=>{cj(mt.mad,u,v,.22,.75,1.9,.07);for(const[a,b]of[[.05,.1],[.63,.1],[.05,1.7],[.63,1.7]])cj(mt.mad,u+a,v+b,0,.07,.07,.22);cj(mt.tela,u+.03,v+.55,.29,.69,1.32,.12);const q=new THREE.BoxGeometry(.69,.12,.75);q.rotateX(.7);q.translate(u+.375,.58,v+.33);mete(mt.tela,q);cj(mt.tel2,u+.12,v+.12,.72,.5,.16,.1);mu(0,u,v,u+.75,v+1.9)};
 for(const u of[11,13.4,17.6,20])tumbona(u,24.0+.05);
 for(const u of[12.6,19.2]){ci(mt.neg,u,24.7,0,.3,.3,.08);ci(mt.neg,u,24.7,0,.035,.035,2.5,6);const q=new THREE.ConeGeometry(1.5,.5,8,1,true);q.translate(u,2.5,24.7);mete(mt.tel2,q);const q2=q.clone();q2.scale(.99,1,.99);mu(0,u-.2,24.5,u+.2,24.9)}
 mt.tel2.side=THREE.DoubleSide;
 for(const[a,b]of[[25,18],[32,18],[25,24.6],[32,24.6]]){cj(mt.neg,a,b,0,.16,.16,2.6);mu(0,a,b,a+.16,b+.16)}cj(mt.neg,24.8,17.9,2.6,7.6,.18,.2);cj(mt.neg,24.8,24.68,2.6,7.6,.18,.2);for(let u=25;u<32.2;u+=.45)cj(mt.lam,u,17.7,2.8,.12,7.3,.14);
 cj(mt.gr,29.6,24,0,2.9,.8,.9);cj(mt.neg,30.2,24.05,.9,1.1,.7,.32);cj(mt.bl,29.5,23.95,.88,3.1,.9,.05);mu(0,29.5,23.9,32.6,24.9);
 {cj(mt.mad,26.9,20.2,.7,3.2,1.2,.07);for(const[a,b]of[[27,20.3],[29.9,20.3],[27,21.2],[29.9,21.2]])cj(mt.neg,a,b,0,.08,.08,.7);mu(0,26.9,20.2,30.1,21.4);for(let i=0;i<3;i++)for(const s of[0,1]){const u=27.2+i*1,v=s?21.6:19.45;cj(mt.tela,u,v,.42,.5,.5,.06);cj(mt.mad,u,s?v+.44:v,.48,.5,.06,.5);for(const[a,b]of[[.02,.02],[.43,.02],[.02,.43],[.43,.43]])cj(mt.mad,u+a,v+b,0,.05,.05,.42);mu(0,u,v,u+.5,v+.5)}
  bola(mt.flo,28.5,20.8,.98,.16,.7);ci(mt.bl,28.5,20.8,.77,.09,.12,.16)}
 ci(mt.neg,9,17.2,0,.04,.04,2.3,6);cj(mt.neg,9,17.18,2.24,.4,.04,.04);ci(mt.neg,9.4,17.2,2.18,.12,.12,.04);
 // plantas: palmeras, olivos, camelias en flor, macetones y balizas
 const palmera=(u,v,h)=>{if(arbPon(chaX(OU+u),CHA.Y0,chaZ(OV+v),2.5*CHA.m,(h+1.1)*CHA.m,'pa')){mu(0,u-.25,v-.25,u+.25,v+.25);return}for(let i=0;i<7;i++)ci(mt.tro,u+Math.sin(i*.5)*.05*i,v,h*i/7,.2-.012*i,.17-.012*i,h/7+.03,7);const cu=u+Math.sin(3)*.3,n=LT?8:13;for(let i=0;i<n;i++){const a=i/n*6.2832+rn()*.2,l=2.1+rn()*.5,q=new THREE.PlaneGeometry(l,.62,5,2),p=q.attributes.position;for(let k=0;k<p.count;k++){const s=p.getX(k)/l+.5,w=p.getY(k);p.setXYZ(k,s*l,Math.sin(s*2.5)*.75-s*s*1.5-Math.abs(w)*.55,w*Math.sin(Math.min(1,s*1.4+.18)*3)*1.15)}q.rotateY(a);q.translate(cu,h,v);q.computeVertexNormals();mete(mt.pal,q)}bola(mt.tro,cu,v,h,.24);mu(0,u-.25,v-.25,u+.25,v+.25)};
 palmera(4,19.8,5.2);palmera(6.6,22.6,4.4);palmera(23.2,26.2,4.8);palmera(3.6,16.8,3.8);
 const olivo=(u,v,s)=>{if(arbPon(chaX(OU+u),CHA.Y0,chaZ(OV+v),1.35*s*CHA.m,3.2*s*CHA.m,'fr',0x7b8a63)){mu(0,u-.25,v-.25,u+.25,v+.25);return}ci(mt.tro,u,v,0,.2*s,.13*s,1.3*s,7);for(let i=0;i<5;i++)bola(mt.oli,u+(rn()-.5)*1.3*s,v+(rn()-.5)*1.3*s,(1.7+rn()*.8)*s,(.65+rn()*.25)*s,.8);mu(0,u-.25,v-.25,u+.25,v+.25)};
 olivo(29.6,14.6-.1,1);olivo(32.2,1.6+1.2,.75);
 for(const[u,v]of[[8.9,26.4],[15.6,26.3],[27,26.2],[31.6,26.1]]){if(!arbPon(chaX(OU+u),CHA.Y0-.05*CHA.m,chaZ(OV+v),.95*CHA.m,1.65*CHA.m,'ma'))for(let i=0;i<3;i++)bola(mt.cam,u+(rn()-.5)*.6,v+(rn()-.5)*.3,.6+rn()*.5,.55,1);for(let i=0;i<9;i++)bola(mt.flo,u+(rn()-.5)*1.3,v-.2-rn()*.4,.4+rn()*.9,.07,1,0)}
 for(const[u,v]of[[13.7,14.5],[16.6,14.5],[25.4,14.5],[2.6,15]]){ci(mt.bl,u,v,0,.24,.32,.6);bola(mt.cam,u,v,.9,.42);mu(0,u-.3,v-.3,u+.3,v+.3)}
 for(const[u,v]of[[18.4,15.5],[21,15.5],[23.6,15.5],[26.3,16.3],[9,25.6],[22.6,25.6],[9.6,17.4],[22.6,17.4],[33,16.1]]){ci(mt.neg,u,v,0,.06,.06,.5,6);ci(mt.luz,u,v,.5,.075,.075,.13,6)}

 // =================================================================== CASA POR FUERA (coordenadas de la casa: 16 × 12 m)
 OU=C.OU;OV=C.OV;const H1=FH,HT=5.9,PB_=[0,2.86],
  hS0=[[1,4.5,.02,2.6],[4.5,7.2,.02,2.6],[7.2,9.8,.02,2.6],[12,14.2,.02,2.5]],hN0=[[2,8,1.12,2.3],[13,14.4,1.6,2.3]],hW0=[[1.2,3.8,.4,2.5]],hE0=[[3.15,4.25,.02,2.15],[10.2,11.2,.4,2.6]],
  hS1=[[1,3.4,1.2,2.3],[5.2,6.8,.02,2.5],[6.8,8.8,.02,2.5],[8.8,10.4,.02,2.5],[11.8,15.2,.1,2.5]],hN1=[[1,4,.8,2.3],[6.5,9.5,.8,2.3],[12.6,14.4,1.4,2.3]],hW1=[[1.8,4.6,.8,2.3]],hE1=[[5.2,9,1,2.4]];
 // los ventanales de suelo a techo son hueco en el muro pero chocan (menos las puertas)
 g='ext';
 muro(mt.gr,'u',0,.2,0,16,0,FH,hN0);muro(mt.bl,'u',11.8,.2,0,16,0,FH,hS0);muro(mt.gr,'v',0,.2,0,12,0,FH,hW0);muro(mt.gr,'v',15.8,.2,0,12,0,FH,hE0);
 muro(mt.bl,'u',0,.2,0,16,FH,HT+.35,hN1);muro(mt.bl,'u',11.8,.2,0,16,FH,HT+.35,hS1);muro(mt.bl,'v',0,.2,0,12,FH,HT+.35,hW1);muro(mt.bl,'v',15.8,.2,0,12,FH,HT+.35,hE1);
 cj(mt.lam,10.42,12,.02,1.5,.06,2.95);cj(mt.lam,14.25,12,.02,1.72,.06,2.95);cj(mt.lam,-.06,5.4,FH+.2,.06,5.6,2.5);cj(mt.lam,10.6,12,FH+.05,1.1,.06,2.75);
 // vuelos: forjado y cubierta plana con peto fino, alero de madera por debajo, claraboya, placas solares y chimenea
 {const h=FH-.2,E=C.ES;cj(mt.hor,-.12,-.12,h,E[0]+.12,12.2,.2);cj(mt.hor,E[0],-.12,h,16.12-E[0],E[2]+.12,.2);cj(mt.hor,E[0],E[3],h,16.12-E[0],12.08-E[3],.2);cj(mt.hor,E[1]-.05,E[2],h,16.12-E[1]+.05,E[3]-E[2],.2)}cj(mt.bl,-.7,-.5,HT+.2,17.2,14.3,.32);cj(mt.lam,-.66,12.02,HT+.14,17.1,1.74,.07);cj(mt.grava,-.4,-.2,HT+.5,16.6,13.7,.05);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){const q=new THREE.BoxGeometry(1.5,.05,1.7);q.rotateX(.3);q.translate(OU+2+i*1.6,HT+.95,OV+2.4+j*2.1);mete(mt.neg,q)}cj(mt.gr,9.2,4.2,HT+.5,1,.8,1.1);cj(mt.vid,12.4,5,HT+.55,2.6,3.6,.15);cj(mt.neg,12.3,4.9,HT+.5,2.8,3.8,.08);
 // ventanas y puertas de fuera
 vent('u',11.9,1,4.5,.02,2.6);vent('u',11.9,7.2,9.8,.02,2.6);vent('u',11.84,3.4,4.6,.04,2.56,1);vent('u',11.9,4.5,7.2,.02,2.6,1,false);
 vent('u',.1,2,8,1.12,2.3,3);vent('u',.1,13,14.4,1.6,2.3,1);vent('v',.1,1.2,3.8,.4,2.5);vent('v',15.9,10.2,11.2,.4,2.6,1);
 vent('u',11.9,1,3.4,FH+1.2,FH+2.3);vent('u',11.9,5.2,6.8,FH+.02,FH+2.5,1);vent('u',11.9,8.8,10.4,FH+.02,FH+2.5,1);vent('u',11.84,8.7,10.3,FH+.04,FH+2.46,1);vent('u',11.9,6.8,8.8,FH+.02,FH+2.5,1,false);vent('u',11.9,11.8,15.2,FH+.1,FH+2.5,3);
 vent('u',.1,1,4,FH+.8,FH+2.3);vent('u',.1,6.5,9.5,FH+.8,FH+2.3);vent('u',.1,12.6,14.4,FH+1.4,FH+2.3,1);vent('v',.1,1.8,4.6,FH+.8,FH+2.3);vent('v',15.9,5.2,9,FH+1,FH+2.4);vent('u',11.9,12,14.2,.02,2.5,1,false);
 for(const[a,b]of[[1,4.5],[7.2,9.8]])wa(0,a,11.7,b,12);for(const[a,b]of[[5.2,6.8],[8.8,10.4],[11.8,15.2]])wa(1,a,11.7,b,12);
 // balcón del dormitorio (hace de porche del salón) y marquesina de la puerta
 cj(mt.hor,4.4,12,FH-.22,6.2,1.9,.22);cj(mt.lam,4.45,12.05,FH-.28,6.1,1.8,.06);cj(mt.deck,4.5,12,FH,6,1.8,.03);for(const u of[4.5,10.36]){cj(mt.neg,u,13.62,0,.14,.14,FH-.2);mu(0,u,13.6,u+.16,13.78)}
 cj(mt.vid,4.45,13.82,FH,6.1,.03,1.05);cj(mt.neg,4.42,13.8,FH+1.03,6.16,.07,.05);for(const u of[4.44,10.52]){cj(mt.vid,u,12,FH,.03,1.85,1.05);cj(mt.neg,u-.02,12,FH+1.03,.07,1.87,.05)}wa(1,4.3,13.75,10.7,14);wa(1,4.3,11.9,4.5,14);wa(1,10.45,11.9,10.7,14);
 cj(mt.neg,11.7,12,2.62,2.8,1.5,.1);for(const u of[12.4,13.1,13.8])ci(mt.luz,u,12.8,2.6,.08,.08,.03);
 for(const u of[6,7.6,9.2])ci(mt.luz,u,12.9,FH-.31,.08,.08,.03);

 // =================================================================== CASA POR DENTRO
 g='int';
 // piel interior de los muros de fuera y tabiques (los que llevan planta chocan)
 const z0=.02,a0=2.86,z1=FH+.02,a1=HT;
 muro(mt.par,'u',.2,.1,0,16,z0,a0,hN0,0);muro(mt.par,'u',11.7,.1,0,16,z0,a0,hS0,0);muro(mt.par,'v',.2,.1,0,12,z0,a0,hW0,0);muro(mt.par,'v',15.7,.1,0,12,z0,a0,hE0,0);
 muro(mt.par,'u',.2,.1,0,16,z1,a1,hN1,1);muro(mt.par,'u',11.7,.1,0,16,z1,a1,hS1,1);muro(mt.par,'v',.2,.1,0,12,z1,a1,hW1,1);muro(mt.par,'v',15.7,.1,0,12,z1,a1,hE1,1);
 muro(mt.par,'v',10.94,.12,0,12,z0,a0,[[9.7,11.6,0,2.5]],0);muro(mt.par,'u',4.94,.12,.3,10.95,z0,a0,[[3.2,8.2,0,2.55]],0);muro(mt.par,'u',2.94,.12,11,15.8,z0,a0,[[12.6,13.6,0,2.1]],0);
 muro(mt.par,'u',2.94,.12,11,15.8,z1,a1,[[11.6,12.6,0,2.1]],1);muro(mt.par,'v',10.94,.12,0,12,z1,a1,[[4.96,6.26,0,2.5]],1);muro(mt.par,'u',4.84,.12,5,10.95,z1,a1,[[7.2,8.2,0,2.1]],1);muro(mt.par,'u',6.26,.12,.3,10.95,z1,a1,[[9.2,10.2,0,2.1]],1);
 muro(mt.par,'v',4.94,.12,0,6.3,z1,a1,[[5.1,6.1,0,2.1]],1);muro(mt.par,'v',4.44,.12,6.3,12,z1,a1,[[8.4,9.4,0,2.1]],1);
 puerta('u',2.94,.12,12.6,13.6,z0,-1);puerta('v',15.7,.12,3.15,4.25,z0,-1);puerta('u',2.94,.12,11.6,12.6,z1,-1);puerta('u',4.84,.12,7.2,8.2,z1,-1);puerta('u',6.26,.12,9.2,10.2,z1,1);puerta('v',4.94,.12,5.1,6.1,z1,-1);puerta('v',4.44,.12,8.4,9.4,z1,-1);
 // suelos y techos; el forjado de la planta alta con el hueco de la escalera
 const pl=(mat,a,b,c,d,h,ab)=>{const q=new THREE.PlaneGeometry(c-a,d-b);q.rotateX(ab?Math.PI/2:-Math.PI/2);q.translate(OU+(a+c)/2,h,OV+(b+d)/2);mete(mat,q)};
 const[e0,e1,e2,e3]=C.ES;
 pl(mt.parq,0,5,11,12,.05);pl(mt.marm,0,0,11,5,.05);pl(mt.marm,11,3,16,12,.05);pl(mt.azu,11,0,16,3,.05);pl(mt.losa,11.9,11.7,14.3,12.3,.052);
 for(const[a,b,c,d]of[[0,0,e0,12],[e0,0,16,e2],[e0,e3,16,12]]){pl(mt.tec,a,b,c,d,2.84,1)}
 pl(mt.parq,0,0,5,6.3,z1);pl(mt.parq,5,0,11,12,z1);pl(mt.azu,0,6.3,4.5,12,z1+.001);pl(mt.parq,4.5,6.3,5,12,z1);pl(mt.azu,11,0,16,3,z1);pl(mt.parq,11,3,e0,12,z1);pl(mt.parq,e0,3,16,e2,z1);pl(mt.parq,e0,e3,16,12,z1);pl(mt.tec,0,0,16,12,HT-.02,1);
 cj(mt.par,15.68,e2-.1,2.8,.12,e3-e2+.2,.36);cj(mt.tec,e0-.08,e2,2.7,.08,e3-e2,.44);cj(mt.tec,e0,e2-.08,2.7,1.6,.08,.44);cj(mt.tec,e0,e3,2.7,1.6,.06,.4);
 // escalera de 16 peldaños: huella de madera, costado blanco, barandilla de cristal
 {const n=16,h=FH/n,l=(e3-e2)/n;for(let i=0;i<n;i++){cj(mt.imad,e0,e2+i*l,(i+1)*h-.05,1.6,l+.04,.05);cj(mt.ibl,e0+.03,e2+i*l+.03,0,1.55,l-.02,(i+1)*h-.05);cj(mt.ibl,e0-.04,e2+i*l,0,.05,l,(i+1)*h+.02)}
  const an=Math.atan2(FH,e3-e2),L_=Math.hypot(FH,e3-e2);const q=new THREE.BoxGeometry(.02,.85,L_);q.rotateX(-an);q.translate(OU+e0+.02,FH/2+.62,OV+(e2+e3)/2);mete(mt.vid,q);const q2=new THREE.BoxGeometry(.06,.05,L_);q2.rotateX(-an);q2.translate(OU+e0+.02,FH/2+1.12,OV+(e2+e3)/2);mete(mt.ineg,q2);
  wa(0,e0-.08,e2+.05,e0+.02,e3+.1);wa(0,e0,e3,16,e3+.1);C.MU.push([1,OU+e0-.08,OV+e2-.1,OU+e0+.02,OV+e3],[1,OU+e0,OV+e2-.1,OU+16,OV+e2]);
  cj(mt.vid,e0-.02,e2,FH,.02,e3-e2,1);cj(mt.ineg,e0-.05,e2,FH+1,.06,e3-e2,.05);cj(mt.vid,e0,e2-.02,FH,1.5,.02,1);cj(mt.ineg,e0,e2-.05,FH+1,1.5,.06,.05)}
 // rodapiés de sombra: oscurecido suave junto a paredes y muebles (se pinta al final, con todos los choques)
 // ---- focos de techo
 const foco=(u,v,h)=>ci(mt.ilu,u,v,h-.03,.09,.09,.025,10);for(const[u,v]of[[2,1.4],[4.6,1.4],[7.2,1.4],[9.6,3.6],[1.8,6.4],[4.6,6.2],[8,6.2],[1.8,10.6],[4.6,10.8],[8.6,10.6],[12.4,1.5],[14.6,1.5],[12.6,4.4],[12.6,7.6],[13.2,10.6]])foco(u,v,2.85);
 for(const[u,v]of[[1.6,4.6],[3.6,1.2],[8,3.6],[6,1.2],[7.8,5.6],[10,5.6],[12.6,3.9],[12.6,7],[12.6,10.6],[15,10.8],[12.4,1.5],[14.6,1.5],[2.2,7.8],[2.2,10.8],[6,10.8],[9.6,10.6]])foco(u,v,HT-.02);
 // utilidades de muebles (h0: suelo de la planta)
 const planta=(f,u,v,h0,s=1,k=1)=>{ci(mt.ibl,u,v,h0,.16*s,.21*s,.42*s);ci(mt.imad,u,v,h0+.4*s,.02,.02,.5*s,5);for(let i=0;i<4;i++)bola(mt.pla,u+(rn()-.5)*.3*s,v+(rn()-.5)*.3*s,h0+(.8+i*.18)*s,.24*s,1.1);if(k)mu(f,u-.2*s,v-.2*s,u+.2*s,v+.2*s)};
 const lampara=(u,v,h,b=.32)=>{ci(mt.ior,u,v,h,.07,.05,.05);ci(mt.ior,u,v,h,.012,.012,b,5);ci(mt.ilu,u,v,h+b-.06,.13,.09,.2)};
 const marco=(k,u,v,h,a,c,cara)=>{const f=.05;cara==='n'||cara==='s'?cj(mt.ineg,u-a/2-f,v-(cara==='s'?.04:0),h-c/2-f,a+2*f,.04,c+2*f):cj(mt.ineg,v===v?u-(cara==='e'?.04:0):u,v-a/2-f,h-c/2-f,.04,a+2*f,c+2*f);lam(cuad[k],u+(cara==='e'?.006:cara==='o'?-.006:0),v+(cara==='s'?.006:cara==='n'?-.006:0),h,a,c,cara)};
 const cama=(f,u,v,h0,a,col)=>{cj(mt.imad,u-.12,v,h0,a+.24,.12,1.15);cj(mt.imad,u-.04,v+.1,h0+.12,a+.08,2.05,.2);cj(mt.ibl,u,v+.12,h0+.32,a,2,.22);cj(col,u-.03,v+.75,h0+.36,a+.06,1.42,.22);cj(mt.icre,u-.03,v+.72,h0+.38,a+.06,.35,.22);const n=a>1.3?2:1;for(let i=0;i<n;i++){const w=a/n-.16;cj(mt.ibl,u+.08+i*a/n,v+.2,h0+.54,w,.42,.13);cj(col,u+.16+i*a/n,v+.5,h0+.56,w-.16,.16,.22)}mu(f,u-.12,v,u+a+.12,v+2.18)};
 const mesita=(f,u,v,h0)=>{cj(mt.imad,u,v,h0+.1,.46,.42,.42);cj(mt.ior,u+.16,v+.42,h0+.3,.14,.02,.02);lampara(u+.23,v+.2,h0+.52);mu(f,u,v,u+.46,v+.42)};
 const armario=(f,u,v,h0,a,b,h=2.3)=>{cj(mt.ibl,u,v,h0,a,b,h);const e=a>b,n=Math.max(2,Math.round((e?a:b)/.6));for(let i=1;i<n;i++)e?cj(mt.igri,u+a*i/n-.008,v-.004,h0+.05,.016,b+.008,h-.1):cj(mt.igri,u-.004,v+b*i/n-.008,h0+.05,a+.008,.016,h-.1);mu(f,u,v,u+a,v+b)};
 const wc=(f,u,v,h0,s=1)=>{cj(mt.ibl,u-.19,s>0?v:v-.18,h0+.35,.38,.18,.55);const q=new THREE.CylinderGeometry(.2,.15,.4,12);q.scale(1,1,1.3);q.translate(OU+u,h0+.2,OV+v+s*.42);mete(mt.ibl,q);mu(f,u-.22,Math.min(v,v+s*.7),u+.22,Math.max(v,v+s*.7))};
 const lavabo=(f,u,v,h0,a,n)=>{cj(mt.imad,u,v,h0+.3,a,.48,.45);cj(mt.marm,u-.02,v,h0+.75,a+.04,.5,.05);cj(mt.esp,u+.05,v+.01,h0+1.15,a-.1,.025,.95);cj(mt.ilu,u+.05,v+.02,h0+2.14,a-.1,.05,.04);for(let i=0;i<n;i++){const c=u+a*(i+.5)/n;ci(mt.ibl,c,v+.26,h0+.8,.16,.2,.1,14);cj(mt.iac,c-.015,v+.06,h0+.8,.03,.03,.25);cj(mt.iac,c-.015,v+.06,h0+1.03,.03,.16,.025)}mu(f,u,v,u+a,v+.5)};
 const ducha=(f,u,v,h0,a,b)=>{cj(mt.ibl,u,v,h0,a,b,.05);cj(mt.vid,u,v+b,h0+.05,a,.02,1.95);ci(mt.iac,u+.12,v+.12,h0+.9,.015,.015,1.25,6);cj(mt.iac,u+.12,v+.1,h0+2.12,.3,.03,.03);ci(mt.iac,u+.42,v+.12,h0+2.08,.11,.11,.03);mu(f,u,v+b-.03,u+a,v+b+.03)};
 const silla=(f,u,v,h0,s)=>{cj(mt.icre,u-.22,v-.22,h0+.43,.44,.44,.06);const[a,b,c,d]={n:[-.22,-.24,.44,.05],s:[-.22,.19,.44,.05],e:[.19,-.22,.05,.44],o:[-.24,-.22,.05,.44]}[s];cj(mt.icre,u+a,v+b,h0+.49,c,d,.48);for(const[x,y]of[[-.2,-.2],[.16,-.2],[-.2,.16],[.16,.16]])cj(mt.imad,u+x,v+y,h0,.04,.04,.43);mu(f,u-.22,v-.22,u+.22,v+.22)};
 // ---- SALÓN: tele, sofá en L, mesa baja, chimenea de granito, librería, butacas
 const S0=.05,S1=FH+.02;
 cj(mt.ilam,.3,6.1,S0,.05,4.3,2.75);cj(mt.imad,.35,6.5,S0+.25,.42,3.5,.35);mu(0,.3,6.5,.8,10);cj(mt.ineg,.36,7.05,.98,.05,2.4,1.36);lam(mt.tele,.42,8.25,1.66,2.3,1.28,'e');cj(mt.ineg,.45,7.7,.67,.12,1.1,.07);
 pl(mt.alf,1.4,6.5,5.2,10.2,.062);
 cj(mt.igri,4.2,6.6,S0+.12,.95,3.4,.32);cj(mt.igri,4.95,6.6,S0+.12,.24,3.4,.72);cj(mt.igri,4.2,6.4,S0+.12,.99,.22,.52);cj(mt.igri,2.9,9.1,S0+.12,1.4,.95,.32);cj(mt.igri,4.2,10,S0+.12,.99,.2,.52);for(let i=0;i<3;i++)cj(i%2?mt.iter:mt.iazu,4.74,6.85+i*1,S0+.44,.2,.48,.42);mu(0,4.15,6.4,5.2,10.2);mu(0,2.9,9.1,4.3,10.05);
 cj(mt.marm,2.3,7.2,S0+.36,.9,1.5,.05);cj(mt.ineg,2.45,7.4,S0,.6,1.1,.36);mu(0,2.3,7.2,3.2,8.7);ci(mt.ior,2.7,7.6,.46,.06,.1,.12);bola(mt.pla,2.7,7.6,.65,.12);cj(mt.iazu,2.55,8.1,.46,.4,.28,.05);
 cj(mt.igr,8.5,5.06,S0,2.2,.42,2.79);cj(mt.ineg,8.9,5.44,S0+.3,1.4,.06,.75);cj(mt.imad,8.4,5.06,1.35,2.4,.55,.09);mu(0,8.4,5.05,10.8,5.6);for(let i=0;i<16;i++){const h=.12+rn()*.34*(1-Math.abs(i-7.5)/11),q=new THREE.ConeGeometry(.035+rn()*.03,h,7);q.rotateZ((rn()-.5)*.35);q.translate(OU+9.12+i*.065,S0+.42+h/2,OV+5.53+rn()*.05);mete(i%3?mt.fue:mt.ilu,q)}for(const[a,h]of[[9.05,.33],[9.15,.4]])cj(mt.imad,a,5.48,S0+h,1.05,.09,.08);marco(0,9.6,5.5,2.05,1.3,.8,'s');
 cj(mt.lib,10.6,6,S0,.33,3.2,2.4);cj(mt.imad,10.58,5.95,S0,.36,.05,2.45);cj(mt.imad,10.58,9.2,S0,.36,.05,2.45);cj(mt.imad,10.58,5.95,2.45,.36,3.3,.05);mu(0,10.55,5.9,11,9.25);
 for(const v of[7,8.5]){cj(mt.iter,8.6,v,S0+.15,.8,.8,.3);cj(mt.iter,9.25,v,S0+.15,.18,.8,.75);cj(mt.iter,8.6,v-.08,S0+.15,.8,.12,.5);cj(mt.iter,8.6,v+.76,S0+.15,.8,.12,.5);mu(0,8.55,v-.1,9.45,v+.9)}ci(mt.ineg,8.9,8.15,S0,.15,.15,.02);ci(mt.ior,8.9,8.15,S0,.015,.015,1.55,5);ci(mt.ilu,8.9,8.15,1.5,.22,.15,.3);planta(0,.9,11.1,S0,1.25);
 // ---- COCINA y comedor: frente con horno y placa, isla con taburetes, nevera, mesa de 6
 cj(mt.ibl,1,.32,S0+.1,7.4,.6,.78);cj(mt.ineg,1,.36,S0,7.4,.5,.1);cj(mt.marm,.95,.3,S0+.88,7.5,.66,.05);for(let i=1;i<9;i++)cj(mt.igri,1+i*.82,.915,S0+.14,.014,.012,.7);cj(mt.ineg,2.2,.92,S0+.2,.6,.012,.55);cj(mt.ineg,2.1,.42,S0+.931,.75,.45,.012);cj(mt.iac,4.6,.4,S0+.925,.8,.42,.012);cj(mt.iac,4.98,.36,S0+.93,.03,.03,.32);cj(mt.iac,4.98,.36,S0+1.23,.03,.2,.03);
 armario(0,.32,.32,S0,.62,.62,2.4);cj(mt.iac,8.5,.32,S0,1,.68,2.1);cj(mt.ineg,8.99,1,S0+.1,.015,.01,1.95);cj(mt.ineg,8.9,1,S0+1,.03,.03,.5);cj(mt.ibl,8.5,.32,S0+2.1,2.4,.62,.3);cj(mt.ibl,9.55,.32,S0,1.35,.62,2.1);cj(mt.ineg,9.8,.94,S0+.9,.8,.012,.5);cj(mt.ineg,9.8,.94,S0+1.5,.8,.012,.36);mu(0,.3,.3,10.95,1);
 cj(mt.ibl,3,2.1,S0+.05,3.4,.9,.86);cj(mt.marm,2.85,2,S0+.9,3.7,1.25,.06);cj(mt.ilam,3,3,S0+.05,3.4,.03,.85);mu(0,2.85,2,6.55,3.2);for(let i=0;i<3;i++){const u=3.6+i*1.1;ci(mt.iac,u,3.55,S0,.17,.17,.03);ci(mt.iac,u,3.55,S0,.03,.03,.66,6);ci(mt.iter,u,3.55,S0+.66,.18,.2,.08);mu(0,u-.18,3.37,u+.18,3.73);ci(mt.ineg,u,2.6,2.1,.008,.008,.75,4);ci(mt.ilu,u,2.6,1.95,.15,.05,.17)}
 bola(mt.iter,5.6,2.5,1.06,.09);bola(mt.fue,5.75,2.6,1.06,.08);ci(mt.ibl,5.66,2.55,1,.2,.12,.03);
 cj(mt.imad,8.5,1.9,S0+.7,1,2.2,.06);for(const[a,b]of[[8.55,1.95],[9.38,1.95],[8.55,3.98],[9.38,3.98]])cj(mt.ineg,a,b,S0,.07,.07,.7);mu(0,8.5,1.9,9.5,4.1);for(const v of[2.3,3,3.7]){silla(0,8.25,v,S0,'o');silla(0,9.75,v,S0,'e')}ci(mt.ior,9,3,1.9,.01,.01,.95,4);bola(mt.ilu,9,3,1.85,.2,.7);ci(mt.ibl,9,3,.81,.07,.12,.2);bola(mt.pla,9,3,1.1,.16);marco(1,10.92,3,1.7,1.5,.95,'o');planta(0,.75,4.4,S0,1);
 // ---- ASEO y RECIBIDOR
 lavabo(0,11.3,.32,S0,1.2,1);wc(0,13.7,.34,S0);ducha(0,14.6,.32,S0,1.1,1.1);cj(mt.iazu,12.4,1.4,S0,.9,.6,.03);
 cj(mt.imad,11.08,5.2,S0+.7,.36,1.5,.06);for(const v of[5.25,6.6])cj(mt.ior,11.1,v,S0,.3,.04,.7);mu(0,11.05,5.2,11.45,6.7);cj(mt.esp,11.07,5.4,1.1,.03,1.1,1.1);lampara(11.25,5.4,.81);marco(2,11.07,8.2,1.65,1.5,1,'e');planta(0,15.3,11.2,S0,1);pl(mt.alf,12,5.2,13.6,9.2,.062);
 cj(mt.igri,11.08,7.6,S0+.35,.42,1.3,.1);for(const v of[7.65,8.8])cj(mt.ineg,11.1,v,S0,.36,.05,.35);mu(0,11.05,7.6,11.52,8.9);
 // lámpara grande del hueco de la escalera
 for(let i=0;i<7;i++){const u=15.1+(rn()-.5)*.7,v=7.2+(rn()-.5)*1.4,h=4.7-rn()*.7;ci(mt.ior,u,v,h,.006,.006,HT-h,3);bola(mt.ilu,u,v,h,.12)}
 // ---- DORMITORIO PRINCIPAL (aquí empieza el juego)
 cj(mt.ilam,4.62,6.38,S1,3.9,.05,2.7);cama(1,5.85,6.44,S1,1.9,mt.iazu);mesita(1,5.15,6.46,S1);mesita(1,7.96,6.46,S1);pl(mt.alf,5.2,7.9,8.6,10,S1+.012);armario(1,10.3,7,S1,.62,3);marco(3,6.8,6.44,S1+1.75,1.4,.8,'s');
 cj(mt.iter,5,10.6,S1+.15,.8,.8,.28);cj(mt.iter,5,10.6,S1+.15,.18,.8,.75);mu(1,4.95,10.55,5.85,11.45);planta(1,10.55,11.2,S1,1.1);cj(mt.imad,4.6,9.55,S1+.45,.36,.95,.05);mu(1,4.58,9.5,4.98,10.5);
 cj(mt.icre,6,8.75,S1+.12,1.6,.45,.35);mu(1,6,8.72,7.6,9.2);
 // ---- BAÑO DEL DORMITORIO: bañera exenta, lavabo doble, ducha
 lavabo(1,.6,6.4,S1,2.4,2);{const q=new THREE.CylinderGeometry(.5,.4,.58,20,1,true),b=new THREE.CylinderGeometry(.4,.4,.03,20),k=new THREE.CylinderGeometry(.44,.44,.02,20);for(const[o,mm,y]of[[q,mt.ibl,.29],[b,mt.ibl,.02],[k,mt.vid,.46]]){o.scale(1.75,1,1);o.translate(OU+1.6,S1+y,OV+10.9);mete(mm,o)}mt.ibl.side=THREE.DoubleSide;mu(1,.72,10.4,2.48,11.4);ci(mt.iac,2.7,10.9,S1,.02,.02,.95,6);cj(mt.iac,2.42,10.88,S1+.93,.3,.04,.03)}
 ducha(1,.32,8.1,S1,1.5,1.2);wc(1,3.9,11.6,S1,-1);cj(mt.iazu,2,9.3,S1+.005,1.1,.7,.03);planta(1,.65,11.35,S1,.8);
 // ---- DORMITORIO 2 y DORMITORIO 3
 cama(1,1.7,.36,S1,1.4,mt.iter);mesita(1,1.05,.38,S1);mesita(1,3.3,.38,S1);armario(1,.32,4.75,S1,.62,1.45);pl(mt.alf,1,2.4,3.9,4,S1+.012);cj(mt.imad,4.35,1.4,S1+.72,.58,1.6,.05);for(const v of[1.42,2.92])cj(mt.ineg,4.4,v,S1,.5,.05,.72);mu(1,4.33,1.4,4.95,3);silla(1,4,2.2,S1,'o');cj(mt.ineg,4.7,1.8,S1+.85,.04,.8,.45);cj(mt.ineg,4.65,2.15,S1+.77,.14,.1,.1);marco(1,4.92,3.9,S1+1.6,1.1,.7,'o');
 cama(1,7,.36,S1,1.6,mt.pla);mesita(1,6.3,.38,S1);mesita(1,8.8,.38,S1);armario(1,10.3,.5,S1,.62,2.4);pl(mt.alf,6.3,2.5,9.4,4,S1+.012);cj(mt.lib,5.08,1.2,S1,.3,2.2,2.2);mu(1,5.05,1.2,5.4,3.4);marco(2,10.92,3.9,S1+1.6,1.1,.7,'o');planta(1,5.45,4.35,S1,.8);
 // ---- BAÑO y DISTRIBUIDOR de arriba
 lavabo(1,12.9,.32,S1,1.5,1);wc(1,15.2,.34,S1);ducha(1,11.1,.32,S1,1.4,1.1);cj(mt.iter,13,1.5,S1+.005,.9,.6,.03);
 marco(0,11.07,8.8,S1+1.6,1.7,1.05,'e');cj(mt.imad,11.08,9.9,S1+.7,.34,1.3,.05);cj(mt.ior,11.12,9.95,S1,.05,.05,.7);cj(mt.ior,11.12,11.1,S1,.05,.05,.7);mu(1,11.05,9.9,11.45,11.2);lampara(11.25,10.4,S1+.75);planta(1,15.35,11.25,S1,1.1);pl(mt.alf,11.7,3.6,13.5,8.6,S1+.012);

 // =================================================================== GARAJE (u 18–26, v 2–14 de la parcela)
 OU=0;OV=0;g='ext';
 muro(mt.gr,'u',1.8,.2,18,26.2,0,3,[],0);muro(mt.gr,'u',14,.2,18,26.2,0,3,[],0);suelo(mt.hor,18,2,26.05,14,.026);cj(mt.gr,26,1.8,0,.2,.35,3);cj(mt.gr,26,13.85,0,.2,.35,3);
 cj(mt.igri,18.05,2,.6,.25,2.2,.06);cj(mt.imad,18.05,6.6,.85,.6,3.4,.07);cj(mt.igri,18.05,6.6,.03,.55,3.4,.82);cj(mt.ineg,18.03,6.6,1.2,.04,3.4,1.1);mu(0,18,6.6,18.7,10);for(let i=0;i<12;i++)cj([mt.iac,mt.iter,mt.ior][i%3],18.08,6.8+i*.26,1.35+(i%4)*.18,.03,.05+rn()*.07,.2+rn()*.25);cj(mt.iter,18.2,10.6,.03,.55,.9,1.05);mu(0,18,10.6,18.8,11.5);
 for(const v of[12.2,12.9]){cj(mt.igri,18.05,v,.4,.4,.6,.35);cj(mt.imad,18.05,v,1.1,.4,.6,.4)}mu(0,18,12.1,18.5,13.6);for(const v of[4.7,9.9])cj(mt.ibl,19.4,v,.03,6.2,.09,.004);
 cj(mt.neg,24.6,2.05,.6,.3,.12,.55);cj(mt.luz,24.68,2.18,1.02,.14,.02,.06);// cargador eléctrico
 for(const v of[3.6,8,12.2])cj(mt.ilu,19.5,v-.06,2.82,5.4,.12,.05);
 g='tg';cj(mt.bl,17.95,1.6,2.9,8.65,12.8,.4);cj(mt.lam,26.1,1.7,2.55,.12,12.6,.6);cj(mt.tec,18.1,2,2.86,8,12,.05);cj(mt.ces,18.3,2,3.3,8,12,.06);cj(mt.hor,18.05,1.7,3.28,8.45,.2,.14);cj(mt.hor,18.05,14.1,3.28,8.45,.2,.14);cj(mt.hor,26.35,1.7,3.28,.2,12.6,.14);
 mt.lam.side=THREE.DoubleSide;

 // =================================================================== montaje
 const Q=new THREE.Group();Q.name='chalet';Q.position.set(C.x0,C.Y0,C.z0);Q.scale.setScalar(m);Q.userData.cha=1;const GR={};
 for(const k in BA){const G_=new THREE.Group();G_.name='chalet_'+k;for(const[mat,gs]of BA[k]){const q=mergeGeometries(gs);if(!q){console.warn('chalet: no se junta',k);continue}q.computeBoundingSphere();const o=new THREE.Mesh(q,mat);const de=!!mat.userData.int||!!mat.userData.lz||mat===mt.vid||mat===mt.tele;o.castShadow=!LT&&!de&&k!=='int';o.receiveShadow=!de;if(mat===mt.vid)o.renderOrder=3;o.userData.cha=1;o.name='chalet_'+k;G_.add(o)}Q.add(G_);GR[k]=G_}
 C.GR=GR;
 // sombra pintada junto a paredes y muebles, una lámina por planta
 for(const f of[0,1]){const K=LT?32:56,cv_=document.createElement('canvas');cv_.width=16*K;cv_.height=12*K;const x=cv_.getContext('2d');x.save();x.shadowColor='rgba(40,26,12,.62)';x.shadowOffsetX=4000;for(const[l,bl]of[[C.MU,.3],[C.WA,.42]])for(const[p,a,b,c,d]of l){if(p!==f||a>18.1||b>14.1)continue;x.shadowBlur=bl*K;x.fillStyle='#000';x.fillRect((a-2)*K-4000,(b-2)*K,(c-a)*K,(d-b)*K)}x.restore();if(f)x.clearRect(C.ES[0]*K,C.ES[2]*K,2*K,(C.ES[3]-C.ES[2])*K);
  const t=new THREE.CanvasTexture(cv_);t.colorSpace=THREE.SRGBColorSpace;const q=new THREE.PlaneGeometry(16,12);q.rotateX(-Math.PI/2);const o=new THREE.Mesh(q,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.position.set(2+8,(f?FH+.02:.05)+.02,2+6);o.renderOrder=1;o.userData.cha=1;GR.int.add(o)}
 // piezas que se mueven: puerta principal, portón del garaje (dos hojas que suben), portalón corredero y agua
 const suelta=(mat,a,b,c,x,y,z,pa_)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),mat);o.position.set(x,y,z);o.castShadow=!LT;o.receiveShadow=true;o.userData.cha=1;(pa_||Q).add(o);return o};
 const matP=M(0x8a5a34,{roughness:.6});C.pta=new THREE.Group();C.pta.position.set(2+12.06,0,2+11.9);suelta(matP,2.08,2.42,.07,1.04,1.24,0,C.pta);suelta(mt.neg,.05,1.5,.14,1.85,1.2,0,C.pta);Q.add(C.pta);
 C.por=[[2.35,7.95],[8.05,13.85]].map(([a,b])=>{const G_=new THREE.Group();G_.position.set(26.06,0,(a+b)/2);suelta(mt.neg,.08,2.8,b-a,0,1.42,0,G_);for(let i=0;i<5;i++)suelta(matP,.1,.44,b-a-.1,.01,.32+i*.55,0,G_);Q.add(G_);return G_});
 suelta(mt.neg,.14,2.85,.12,26.06,1.42,8);
 C.ver=new THREE.Group();suelta(mt.neg,.06,.1,8,0,.12,0,C.ver);suelta(mt.neg,.06,.1,8,0,1.8,0,C.ver);for(let i=0;i<24;i++)suelta(matP,.05,1.66,.24,0,.98,-3.86+i*.335,C.ver);C.ver.position.set(W-.62,0,8);Q.add(C.ver);
 const tAgua=chaTex(256,256,(x)=>{x.fillStyle='rgba(96,205,228,.78)';x.fillRect(0,0,256,256);x.lineCap='round';for(let k=0;k<90;k++){x.strokeStyle=`rgba(255,255,255,${.1+rn()*.3})`;x.lineWidth=1+rn()*2.4;const a=rn()*256,b=rn()*256,c=(rn()-.5)*50,d=(rn()-.5)*50;for(const[o,p]of[[0,0],[256,0],[-256,0],[0,256],[0,-256]]){x.beginPath();x.moveTo(a+o,b+p);x.quadraticCurveTo(a+c+o,b+d*.3+p,a+c*1.4+o,b+d+p);x.stroke()}}},0);tAgua.repeat.set(4,2);C.tAgua=tAgua;
 {const q=new THREE.PlaneGeometry(pc-pa,pd-pb);q.rotateX(-Math.PI/2);const o=new THREE.Mesh(q,new THREE.MeshStandardMaterial({map:tAgua,color:0xffffff,transparent:true,opacity:.62,roughness:.08,metalness:.1,depthWrite:false}));o.position.set((pa+pc)/2,-.14,(pb+pd)/2);o.renderOrder=2;o.userData.cha=1;aguaSup(o,CHA.m);Q.add(o);C.agua=o}
 Q.traverse(o=>{o.userData.noLote=true});scene.add(Q);Q.updateMatrixWorld(true);C.G=Q;
 // ---- suelo de conducir: la parcela plana y la rampa hasta la calzada
 {const x1=chaX(W),z1=chaZ(D),y=C.Y0+.0005,pos=[],idx=[];const nz=8,xs=Array.from({length:17},(_,i)=>x1-.004+i*.0055);const s=(x,z)=>{let h=null;for(const d of[-.007,-.0035,0,.0035,.007]){const q=sueloRap(x+d,z);if(q!=null&&(h==null||q>h))h=q}return h};const Zs=[];for(let j=0;j<=nz;j++)Zs.push(chaZ(4)+(chaZ(12)-chaZ(4))*j/nz);
  const ra=[];for(const x of xs)for(const z of Zs){const h=s(x,z);ra.push(h)}
  const L0=[[C.x0,C.z0],[x1,C.z0],[x1,z1],[chaX(11.6),z1],[C.x0,chaZ(22.2)]];const sh=new THREE.Shape(L0.map(p=>new THREE.Vector2(p[0],-p[1]))),q=new THREE.ShapeGeometry(sh);q.rotateX(-Math.PI/2);q.translate(0,y,0);
  const inv=new THREE.MeshBasicMaterial({visible:false}),o=new THREE.Mesh(q,inv);o.name='chalet_suelo';o.userData.cha=1;o.visible=false;scene.add(o);C.suelos=[o];
  xs.forEach((x,i)=>Zs.forEach((z,j)=>{const h=ra[i*(nz+1)+j];const base=i===0?y:h==null?y-.001*i:h+(i===xs.length-1?.0008:.0022);pos.push(x,base,z)}));for(let i=0;i<xs.length-1;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,b=a+1,c=a+nz+1,d=c+1;idx.push(a,b,c,b,d,c)}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]/m/2.6,pos[i+2]/m/2.6);r.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));r.setIndex(idx);r.computeVertexNormals();const mr=mt.ado.clone();mr.side=THREE.DoubleSide;mr.polygonOffset=true;mr.polygonOffsetFactor=mr.polygonOffsetUnits=-2;const rm=new THREE.Mesh(r,mr);rm.receiveShadow=true;rm.name='chalet_rampa';rm.userData.noLote=true;rm.userData.cha=1;scene.add(rm);C.suelos.push(rm);
  for(const k of C.suelos){k.updateMatrixWorld(true);try{k.geometry.computeBoundsTree&&k.geometry.computeBoundsTree()}catch(e){}GROUND.push(k)}}
 // ---- bultos de choque para los vehículos (cajas invisibles sobre las celdas de edificio) y para la cámara y el helicóptero
 {const gs=[],bx=(a,b,c,d,h)=>{const q=new THREE.BoxGeometry((c-a)*m,h*m,(d-b)*m);q.translate(chaX((a+c)/2),C.Y0+h*m/2,chaZ((b+d)/2));gs.push(q)};bx(2,2,18,14,6.3);
  for(let u=1;u<W;u+=2)for(let v=1;v<D;v+=2){if(chaCorte(u,v)>1.2||chaTipo(u,v)!==3||(u>2&&u<18&&v>2&&v<14))continue;bx(u-1,v-1,u+1,v+1,(u>pa&&u<pc&&v>pb&&v<pd)?.8:1.9)}
  const q=mergeGeometries(gs),o=new THREE.Mesh(q,new THREE.MeshBasicMaterial({visible:false}));o.userData.noLote=true;o.name='chalet_choque';o.visible=false;o.userData.cha=1;scene.add(o);o.updateMatrixWorld(true);try{q.computeBoundsTree&&q.computeBoundsTree()}catch(e){}(window.OBST=window.OBST||[]).push(o);C.choque=o;try{EDR.clear()}catch(e){}}
 // ---- cosas que se pueden usar
 C.ACC=[{f:0,u:2+2.6,v:2+8.2,r:2.3,txt:()=>C.teleOn===false?'Encender la tele':'Apagar la tele',fn:()=>{C.teleOn=C.teleOn===false;mt.tele.emissiveIntensity=C.teleOn?1.1:0}},
  {f:1,u:2+6.8,v:2+8,r:2.1,txt:()=>'Echarse a dormir',fn:()=>chaDuerme()}];
 C.ms=Math.round(performance.now()-t0);chaDespeja()}
// dormir: fundido y pasa a la mañana (o a la noche, si es de día)
function chaDuerme(){if(CHA.zz)return;CHA.zz=1;const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#05060f;opacity:0;transition:opacity .8s;z-index:25;pointer-events:none';document.body.appendChild(d);requestAnimationFrame(()=>{d.style.opacity=1});
 setTimeout(()=>{const h=((CIELO.h%24)+24)%24,no=h<7.5||h>20.5;if(CIELO.modo!=='fijo'){CIELO.modo='auto';CIELO.h=no?9:21.8;CIELO.txt='';try{cielo(0)}catch(e){}mostrar(no?'☀️ Buenos días, Vigo':'🌙 Ya es de noche en Vigo')}else mostrar('El clima está fijo (📌): la hora no cambia');d.style.opacity=0;setTimeout(()=>{d.remove();CHA.zz=0},900)},1000)}
// ---------- quitar lo que había en la parcela (árboles sueltos, tapias, trozos de casa); se repasa al llegar piezas nuevas
const CHA_V=new WeakSet();
const CHA_VI=new WeakMap();
function chaDespeja(){if(!CHA.G||CHA.gd)return;CHA.gd=1;fluTanda(chaDespejaG(),()=>{CHA.gd=0})}
function*chaDespejaG(){let nv=0;const x0=CHA.x0-.004,x1=chaX(CHA.W)+.006,z0=CHA.z0-.004,z1=chaZ(CHA.D)+.006,Y=CHA.Y0+.0015,M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),v=[0,1,2].map(()=>new THREE.Vector3()),cero=new THREE.Matrix4().makeScale(0,0,0);let n=0,ni=0;
 const den=(x,z,k=0)=>x>x0-k&&x<x1+k&&z>z0-k&&z<z1+k&&chaCorte(chaU(x),chaV(z))<k/CHA.m;
 const veh=new Set([car,moto,persona,heli]);for(const a of APARC)veh.add(a.g);for(const t of TRAF)veh.add(t.g);
 // los lotes (lotes_pc.js) funden piezas de coches aparcados con otras: esos trozos no se tocan (se borraban las ruedas y lo negro)
 const deVeh=o=>{for(;o;o=o.parent)if(veh.has(o))return true;return false},salta=o=>{const F=o.userData.firmas;if(!F)return null;const L=[];let a=0;for(const s of F.keys()){const q=s.geometry,k=q.index?q.index.count:q.attributes.position.count;if(deVeh(s))L.push([a,a+k]);a+=k}return L.length?L:null};
 const visita=function*(o){if(o.userData.cha||veh.has(o))return;if(++nv%40===0)yield;
  if(o.isInstancedMesh){const kv=o.instanceMatrix.version*1e6+o.count;if(o.count<=20000&&CHA_VI.get(o)!==kv){let ch=false;for(let i=0;i<o.count;i++){if(i%1500===1499)yield;o.getMatrixAt(i,M4);const e=M4.elements;if(e[0]===0&&e[5]===0&&e[10]===0)continue;W4.multiplyMatrices(o.matrixWorld,M4);const w=W4.elements;if(w[13]<Y+.9&&w[13]>Y-.35&&den(w[12],w[14],.02)){o.setMatrixAt(i,cero);ch=true;ni++}}if(ch)o.instanceMatrix.needsUpdate=true;else CHA_VI.set(o,kv)}}
  else if(o.isMesh&&!GROUND.includes(o)&&o.geometry&&o.geometry.attributes.position&&!CHA_V.has(o.geometry)){const g=o.geometry,p=g.attributes.position,ix=g.index;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);CHA_V.add(g);
   if(!(bb.max.x<x0||bb.min.x>x1||bb.max.z<z0||bb.min.z>z1||bb.max.y<Y||bb.min.y>Y+1)){let ch=0;const N=ix?ix.count:p.count,SV=salta(o);for(let t=0;t+2<N;t+=3){if(t%3000===0)yield;if(SV){const z=SV.find(z=>t>=z[0]&&t<z[1]);if(z){t=z[1]-3;continue}}const I=[0,1,2].map(k=>ix?ix.getX(t+k):t+k);v[0].fromBufferAttribute(p,I[0]).applyMatrix4(o.matrixWorld);if(Math.abs(v[0].x-(x0+x1)/2)>1.6||Math.abs(v[0].z-(z0+z1)/2)>1.6)continue;v[1].fromBufferAttribute(p,I[1]).applyMatrix4(o.matrixWorld);v[2].fromBufferAttribute(p,I[2]).applyMatrix4(o.matrixWorld);
     const my=Math.max(v[0].y,v[1].y,v[2].y);if(my<Y||my>Y+1||!den((v[0].x+v[1].x+v[2].x)/3,(v[0].z+v[1].z+v[2].z)/3))continue;if(ix){ix.setX(t+1,I[0]);ix.setX(t+2,I[0])}else for(const k of[1,2])p.setXYZ(I[k],p.getX(I[0]),p.getY(I[0]),p.getZ(I[0]));ch++}
    if(ch){n+=ch;if(ix)ix.needsUpdate=true;else p.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}}}
  for(const c of[...o.children])yield*visita(c)};
 for(const o of[...scene.children])yield*visita(o);CHA.oc=(CHA.oc||0)+n;CHA.oi=(CHA.oi||0)+ni;if(n)try{EDR.clear()}catch(e){}}
// montar al acercarse, repasar lo que tapa y apagar lo de dentro de lejos
setInterval(()=>{if(CHA.off||!driving)return;const d=Math.hypot(P.x-chaX(17),P.y-chaZ(14));if(!CHA.hecho){if(d<9&&MAPA&&sueloRap(chaX(33),chaZ(8))!=null)try{chaCrea()}catch(e){console.warn('chalet',e);CHA.err=String(e&&e.stack||e)}return}
 if(CHA.G&&d<12){CHA.rep=(CHA.rep||0)+1;if(CHA.rep<12||CHA.rep%6===0)try{chaDespeja()}catch(e){console.warn('chalet despeja',e)}}},2500);
// ---------- empezar la partida en el dormitorio, con los vehículos en el garaje
// aparcados van sin nadie dentro; al subirse se viste el modelo de siempre, con el protagonista
function chaCoche(src,tipo,u,v,vacio){let q=src;try{q=vacio()||src}catch(e){}vestirCoche(q,tipo);const g=copiaCoche(car.userData.body.color.getHex()),x=chaX(u),y=chaZ(v);g.position.set(x,CHA.Y0,y);g.rotation.y=0;APARC.push({tipo:'coche',g,x,y,a:0,col:car.userData.body.color.getHex(),moto:tipo==='moto',cha:()=>vestirCoche(src,tipo)})}
function chaEmpieza(modo){if(!CHA.hecho)chaCrea();if(!CHA.G)return;
 const hay=(u,v)=>APARC.some(a=>Math.hypot(a.x-chaX(u),a.y-chaZ(v))<.05);
 try{const o=OF_SEL.coche===3?2:3;if(!hay(22.6,3.6))chaCoche(MOTO_OF,'moto',22.6,3.6,()=>OFJ.moto(OF_SEL.moto,false));if(!hay(22.4,11.9))chaCoche(OFJ.coche(o),'oficial',22.4,11.9,()=>OFJ.coche(o,false));if(!hay(22.4,7.6))chaCoche(CAR_OF,'oficial',22.4,7.6,()=>OFJ.coche(OF_SEL.coche,false));else vestirCoche(CAR_OF,'oficial');P.vestidoMoto=false}catch(e){console.warn('chalet coches',e)}
 cambiarModo('pie');P.x=chaX(2+8.9);P.y=chaZ(2+9.3);P.a=1.15;P.v=0;P.gy=null;CHA.S={f:1,y:CHA.FH,vy:0,esc:0};camInit=false;CHA.vez=(CHA.vez||0)+1;
 const pad=document.body.classList.contains('pad'),tac=matchMedia('(pointer:coarse)').matches;
 setTimeout(()=>{if(CHA.S)chaDi('🏡 Estás en tu chalet de O Castro',3.2)},500);setTimeout(()=>{if(CHA.S&&CHA.S.f===1)chaDi((pad?'Joystick':tac?'▲ ▼ ◀ ▶':'Flechas o WASD')+' para andar · baja las escaleras: el coche está en el garaje',5)},4200)}
function chaDi(t,s){mostrar(t);avisoT=s||2}
{const sd=setDrive;setDrive=function(on,modo='coche'){const deCha=on&&!CHA.off&&CHA.ini&&START===CHA.ini&&(modo==='coche'||modo==='motoc')&&!RACE.on&&!REP.on;if(!on&&CHA.S)chaSale();if(deCha)window._avClx=1;sd(on,modo);if(deCha)try{chaEmpieza(modo)}catch(e){console.warn('chalet',e);CHA.err=String(e&&e.stack||e);if(MODO==='pie')cambiarModo('coche')}}}
// ---------- andar por la parcela y por la casa
const chaEnCasa=(u,v)=>u>2&&u<18&&v>2&&v<14,chaEnEsc=(u,v)=>{const E=CHA.ES;return u>2+E[0]&&u<2+E[1]+.1&&v>2+E[2]&&v<2+E[3]},chaEnBalc=(u,v)=>u>6.4&&u<12.7&&v>=13.9&&v<16;
const chaEnGar=(u,v)=>u>18&&u<26.3&&v>1.8&&v<14.2,chaEnPis=(u,v)=>{const[a,b,c,d]=CHA.PO;return u>a&&u<c&&v>b&&v<d};
function chaHondo(u){const e=(u-CHA.PO[0])/.45;return e<4?-.3*(Math.floor(e)+1):-1.5}
function chaChoca(f,u,v,r){for(const L of[CHA.WA,CHA.MU])for(const q of L)if(q[0]===f){const dx=u-Math.max(q[1],Math.min(q[3],u)),dy=v-Math.max(q[2],Math.min(q[4],v));if(dx*dx+dy*dy<r*r)return true}
 if(f===0){if(chaCorte(u,v)>-.75)return true;if(u>CHA.W-1.1&&window.__RAP&&__RAP.cerrada)return true;for(const a of APARC){const x=chaX(u)-a.x,y=chaZ(v)-a.y;if(Math.abs(x)>.12||Math.abs(y)>.12||a.tipo==='heli')continue;const c=Math.cos(a.a),s=Math.sin(a.a),k=Math.abs(x*c-y*s)/CHA.m,l=Math.abs(x*s+y*c)/CHA.m;if(k<(a.moto?1.25:2.15)+r*.7&&l<(a.moto?.35:.95)+r*.7)return true}}return false}
function chaSale(){const S=CHA.S;CHA.S=null;if(!S)return;if(S.nad)chaSeca(S);sombraPie.scale.setScalar(1);P.gy=null;P._sx=P.x;P._sy=P.y;const s_=document.querySelector('#vel small');if(s_)s_.textContent='km/h · flechas o WASD · E subir/bajar'}
function chaMoja(S){const nad=new THREE.Group(),piv=new THREE.Group(),f=mkPersona();f.scale.setScalar(.8*window.ESC_PJ);f.position.y=-.026;piv.add(f);piv.rotation.z=-1.2;nad.add(piv);nad.userData.f=piv;nad.userData.cha=1;scene.add(nad);S.nad=nad;S.B={WY:CHA.Y0-.14*CHA.m,libre:true};persona.visible=false;sombraPie.visible=false;if(!CHA.banho){CHA.banho=1;chaDi('🏊 ¡Al agua! Nada hacia el borde para salir',3)}}
function chaSeca(S){scene.remove(S.nad);S.nad=null;try{nadoAnimFin()}catch(e){}persona.visible=driving&&MODO==='pie'}
function chaSala(S,u,v){const U=u-2,V=v-2;if(S.f===1){if(chaEnBalc(u,v))return'Balcón';if(V<3&&U>11)return'Baño';if(U>11)return'Distribuidor';if(V>6.3)return U<4.5?'Baño del dormitorio':'Dormitorio principal';if(U<5)return'Dormitorio 2';return V<4.9?'Dormitorio 3':'Pasillo'}
 if(chaEnCasa(u,v))return U>11?(V<3?'Aseo':chaEnEsc(u,v)?'Escalera':'Recibidor'):V<5?'Cocina':'Salón';if(chaEnGar(u,v))return'Garaje';if(chaEnPis(u,v))return'Piscina';return'Jardín'}
function chaTick(dt){if(CHA.off||!CHA.G)return false;chaMueve(dt);
 if(MODO!=='pie'||!driving||P.ferry||P.tun||RACE.on||REP.on||BUC.on||SKC.on||SKT.on){if(CHA.S)chaSale();return false}
 let u=chaU(P.x),v=chaV(P.y);
 if(!CHA.S){if(u<.5||u>CHA.W-.7||v<.5||v>CHA.D-.5||chaCorte(u,v)>-.8)return false;CHA.S={f:0,y:0};
  if(chaChoca(0,u,v,.26)){let ok=null;for(let r=.2;r<9&&!ok;r+=.2)for(let k=0;k<20;k++){const a=k/20*6.2832,x=u+Math.cos(a)*r,y=v+Math.sin(a)*r;if(x>.6&&x<CHA.W-.8&&y>.6&&y<CHA.D-.6&&!chaChoca(0,x,y,.28)&&!(chaEnCasa(x,y)&&!chaEnCasa(u,v))&&!chaEnPis(x,y)){ok=[x,y];break}}if(ok){[u,v]=ok}}}
 const S=CHA.S,tn=performance.now()/1000;dt=Math.min(dt,.06);
 const den=chaEnCasa(u,v)||S.f===1,esc=chaEnEsc(u,v),nada=!!S.nad;
 // andar, con el mismo mando que por la calle (más despacio dentro)
 const vm=nada?1.9:den?(esc?2.1:2.9):chaEnGar(u,v)?3.2:5,tg=keys.up?vm:keys.down?-vm*.6:0;S.v=(S.v||0)+(tg-(S.v||0))*Math.min(1,dt*(nada?3:9));
 P.a+=((keys.left?1:0)-(keys.right?1:0))*(JOY.act?JOY.k:1)*(nada?2.3:2.8)*dt;const fx=Math.cos(P.a),fy=-Math.sin(P.a);
 const n=Math.max(1,Math.ceil(Math.abs(S.v)*dt/.08)),R_=.24;for(let i=0;i<n;i++){const du=fx*S.v*dt/n,dv=fy*S.v*dt/n;
  const mueve=(a,b)=>{if(chaChoca(S.f,a,b,R_)&&!(chaChoca(S.f,u,v,R_)&&!chaChoca(S.f,a,b,.05)))return false;const antes=chaEnEsc(u,v),E=CHA.ES;u=a;v=b;if(antes&&!chaEnEsc(u,v)){if(v>=2+E[3])S.f=1;else if(v<=2+E[2])S.f=0}else if(!antes&&chaEnEsc(u,v)){S.f=v>2+(E[2]+E[3])/2?1:0}
   else if(chaEnEsc(u,v))S.f=v>2+(E[2]+E[3])/2?1:0;return true};
  if(!mueve(u+du,v+dv))if(!mueve(u+du,v))mueve(u,v+dv)}
 // salir por el portalón: sigue el modo de siempre
 if(u>CHA.W-.35){P.x=chaX(CHA.W+.3);P.y=chaZ(v);P.v=S.v*CHA.m;chaSale();persona.rotation.set(0,P.a,0);return false}
 P.x=chaX(u);P.y=chaZ(v);P.v=S.v*CHA.m;
 // altura: planta, escalera o fondo de la piscina
 const E=CHA.ES,pis=S.f===0&&chaEnPis(u,v),hd=pis?chaHondo(u):0;let h=chaEnEsc(u,v)?.05+(v-2-E[2])/(E[3]-E[2])*(CHA.FH-.03):S.f===1?CHA.FH+.02:pis?hd:chaEnCasa(u,v)?.05:.02;
 if(pis&&hd<-1&&!S.nad)chaMoja(S);else if(S.nad&&(!pis||hd>-1))chaSeca(S);
 S.y+=(h-S.y)*Math.min(1,dt*(chaEnEsc(u,v)?16:9));const Y=CHA.Y0+S.y*CHA.m;
 if(S.nad){P.z=S.B.WY-.001;try{nadoAnim(dt,S.B,S.nad,false,tn)}catch(e){S.nad.position.set(P.x,P.z,P.y);S.nad.rotation.set(0,P.a,0)}persona.visible=false}
 else{const at=S.v<-.1?1:0;P.vuelta=(P.vuelta||0)+(at-(P.vuelta||0))*Math.min(1,dt*9);const amp=Math.min(1,Math.abs(S.v)/2.6);persona.position.set(P.x,Y+.0015+Math.abs(Math.sin(tn*11))*.0018*amp,P.y);persona.rotation.set(0,P.a+P.vuelta*Math.PI,0);animPersona(persona,tn*.8,amp);persona.visible=true;sombraPie.visible=!pis;sombraPie.position.set(P.x,Y+.0012,P.y);sombraPie.scale.setScalar(.6)}
 // cámara: detrás, sin atravesar paredes ni techos
 const dentro=chaEnCasa(u,v),gar=chaEnGar(u,v),cer=dentro||gar||S.f===1;S.cd=S.cd??(cer?2.8:6.4);const quiere=S.nad?5:cer?(gar?3.6:2.8):6.4,alto=S.nad?2.2:cer?1.95:3.3;
 let cd=quiere;for(let q=1;q<=18;q++){const s=q/18*quiere,a=u-fx*s,b=v-fy*s;let t=false;for(const w of CHA.WA)if(w[0]===S.f&&a>w[1]-.16&&a<w[3]+.16&&b>w[2]-.16&&b<w[4]+.16){t=true;break}if(S.f===0&&chaCorte(a,b)>-.4&&alto<2.2)t=true;if(gar&&!t)for(const w of APARC)if(w.moto&&Math.abs(chaU(w.x)-a)<1.6&&Math.abs(chaV(w.y)-b)<.7)t=true;if(!cer&&alto>2&&t&&!chaEnCasa(a,b)&&!chaEnGar(a,b))t=false;if(t){cd=Math.max(.75,s-.3);break}}
 S.cd+=(cd-S.cd)*Math.min(1,dt*(cd<S.cd?14:3));const cu=u-fx*S.cd,cv_=v-fy*S.cd,falta=Math.max(0,quiere-S.cd);let ch=S.y+alto+falta*(cer?.12:.25);
 if(S.f===1&&!chaEnEsc(cu,cv_))ch=Math.max(ch,CHA.FH+1.2);
 const techo=S.f===1?(chaEnCasa(cu,cv_)?5.7:9):chaEnEsc(cu,cv_)?5.6:chaEnCasa(cu,cv_)?2.68:chaEnBalc(cu,cv_)?2.6:chaEnGar(cu,cv_)?2.7:99;ch=Math.min(ch,techo);
 const want=new THREE.Vector3(chaX(cu),CHA.Y0+ch*CHA.m,chaZ(cv_));if(!camInit){pcam.position.copy(want);S.cd=cd;camInit=true}else pcam.position.lerp(want,Math.min(1,dt*(cer?13:7)));
 const la=cer?.9:2;look.set(P.x+fx*la*CHA.m,CHA.Y0+(S.nad?-.1:S.y+(cer?1.3:1.1))*CHA.m,P.y+fy*la*CHA.m);pcam.lookAt(look);const fo=cv.clientWidth<cv.clientHeight?76:cer?68:60;pcam.fov+=(fo-pcam.fov)*Math.min(1,dt*6);pcam.updateProjectionMatrix();
 hudAccion(dt);const b_=document.getElementById('bAcc');if(objetivo&&objetivo.k==='cha')b_.textContent='Usar';
 try{const sa=chaSala(S,u,v);const V_=document.getElementById('vel');V_.firstChild.nodeValue=Math.round(Math.abs(S.v)*3.6);V_.querySelector('small').textContent='km/h · '+sa}catch(e){}
 return true}
// cámara del coche dentro de la parcela: baja y detrás, bajo el techo del garaje (la de siempre se subía por encima de la casa)
function chaCam(dt,u,v){const C=CHA;if(MODO!=='coche'||!driving||CAMC!==0||u<17||u>35.5||v<0||v>27||RACE.on||REP.on){if(C.cc){C.cc=null;window.__CAMV=null}return}
 const fx=Math.cos(P.a),fy=-Math.sin(P.a),cub=(a,b)=>a>17.6&&a<26.7&&b>1.8&&b<14.2,mal=(a,b)=>a<18.5&&b<14.3||(a<26.4&&(Math.abs(b-14)<.5||b<2.4));let D=1;for(let d=1.5;d<=11.5;d+=.5){if(mal(u-fx*d,v-fy*d))break;D=d}
 let a=u-fx*D,b=v-fy*D,h=1.9+D*.33;if(cub(a,b))h=Math.min(h,2.5);if(!C.cc)C.cc=[a,b,h];else{const k=Math.min(1,dt*6);C.cc[0]+=(a-C.cc[0])*k;C.cc[1]+=(b-C.cc[1])*k;C.cc[2]+=(h-C.cc[2])*k}
 if(cub(C.cc[0],C.cc[1]))C.cc[2]=Math.min(C.cc[2],2.55);window.__CAMV={p:[chaX(C.cc[0]),C.Y0+C.cc[2]*C.m,chaZ(C.cc[1])],l:[P.x+fx*2.5*C.m,C.Y0+.9*C.m,P.y+fy*2.5*C.m],f:cv.clientWidth<cv.clientHeight?78:66}}
// lo que se mueve solo: puerta, portón, portalón, agua y luces según la hora
function chaMueve(dt){const C=CHA,u=chaU(P.x),v=chaV(P.y),d=Math.hypot(u-17,v-14);C.G.visible=d<640;if(d>400)return;const k=Math.min(1,dt*2.6),ap=(o,q)=>o+(q-o)*k,pie=MODO==='pie'||MODO==='coche';
 C.GR.int.visible=d<150||MODO==='heli'&&d<200;C.GR.tg.visible=!(MODO==='coche'&&CAMC===2&&chaEnGar(u-1.6,v));chaCam(dt,u,v);
 const f0=!C.S||C.S.f===0;C.ap=C.ap||[0,0,0];C.ap[0]=ap(C.ap[0],pie&&f0&&Math.hypot(u-15.1,v-14)<3?1:0);C.ap[1]=ap(C.ap[1],pie&&f0&&u>17.2&&u<37&&v>0&&v<18?1:0);C.ap[2]=ap(C.ap[2],pie&&f0&&u>23&&u<46&&v>-3&&v<19&&!(window.__RAP&&__RAP.cerrada)?1:0);if(window.__RAP)__RAP.frena(u,v);
 C.pta.rotation.y=C.ap[0]*1.75;for(const p of C.por){p.position.y=C.ap[1]*2.62;p.scale.y=1-C.ap[1]*.88}C.ver.position.z=8+C.ap[2]*7.7;
 const t=performance.now()/1000;C.tAgua.offset.set(t*.012+Math.sin(t*.4)*.02,t*.008);const nf=CIELO.nf||0;if(C.nf===undefined||Math.abs(nf-C.nf)>.02){C.nf=nf;for(const q of C.MATS)q.emissiveIntensity=q.userData.lz?q.userData.lz[0]+(q.userData.lz[1]-q.userData.lz[0])*nf:q.userData.int*(1+.75*nf)}}
{const t0=tunel;tunel=function(dt){try{if(chaTick(dt))return true}catch(e){console.warn('chalet',e);CHA.err=String(e&&e.stack||e);CHA.S=null}return t0(dt)}}
// acciones: usar las cosas de la casa; dentro no se sube uno a los coches a través de la pared
function chaAcc(){const S=CHA.S;if(!S)return null;const u=chaU(P.x),v=chaV(P.y);for(const a of CHA.ACC)if(a.f===S.f&&Math.hypot(a.u-u,a.v-v)<a.r)return a;return null}
{const b0=buscarObjetivo;buscarObjetivo=function(){if(!CHA.S||MODO!=='pie')return b0();const a=chaAcc();if(a){objetivo={k:'cha',a};return a.txt()}objetivo=null;const u=chaU(P.x),v=chaV(P.y);if(CHA.S.f===1||CHA.S.nad||chaEnCasa(u,v))return null;const t=b0();if(objetivo&&objetivo.k==='aparc'&&objetivo.v.moto)return'Subir a la moto';return t}}
{const a0=accion;accion=function(){const de=MODO==='pie'&&objetivo&&objetivo.k==='aparc'&&objetivo.v.cha?objetivo.v:null;if(de&&!CHA.S){a0();if(MODO==='coche')de.cha();return}if(CHA.S&&MODO==='pie'&&driving){const a=chaAcc();if(a){a.fn();return}if(CHA.S.nad||CHA.S.f===1||chaEnCasa(chaU(P.x),chaV(P.y)))return}a0();if(de&&MODO==='coche'){de.cha();chaDi(de.moto?'🏍️ ¡A rodar por Vigo!':window.__RAP&&__RAP.cerrada?'🚗 El portalón se abre en un momento…':'🚗 El portalón se abre solo: ¡a la ciudad!',3.5)}}}
CHA.tick=chaTick;CHA.choca=chaChoca;
// ---------- fin de chalet.js
