// ================= Minijuego: Motos de agua (Samil) · motosria.js (lo mete edit_motosria.py) =================
// Carreras arcade de MOTOS DE AGUA en la ría, frente a la praia de Samil: un circuito de 3,2 km marcado con boyas sobre el agua (inventado
// para el juego), con rampas flotantes, una plataforma, una zona de olas, turbos y monedas. Está siempre en el mundo (se monta al acercarte a
// Samil): se entra por el pantalán desde la arena o llegando en tu moto de agua a la salida. En el GPS, «🎯 Misiones» → «🌊 Motos de agua».
//  - Modos: Carrera (3 vueltas contra 5 rivales), Contrarreloj (3 vueltas, tú solo) y Acrobacias (2 minutos de trucos y monedas).
//  - ▲ / W gas · ▼ / S freno · ◀ ▶ girar · Espacio o Mayús turbo · C cámara · R volver al circuito · Esc salir.
//  - En el aire: ▲ mortal adelante, ▼ mortal atrás, ◀ ▶ giro (360). Hay que caer recto al agua o vuelcas.
//  - Las rampas flotantes van en medio del canal: si quieres saltar, apunta a ellas. Las boyas frenan si las tocas.
//  - Los trucos llenan la barra de turbo. Monedas 🪙 para la cartera del juego según el puesto, las monedas y los trucos.
// Récords en el navegador (gtvigo_motos). En la consola, motosT.
const MRK=.0139,MR_G=.42,MR_W=.56,MR_WY=-.031,MR_H0=MR_WY,MR_VMAX=.86,MR_VTUR=1.14,MR_GRIP=.85,MR_ACC=.42,MR_S0=3.6,MR_KMH=.5;
const MR_CP=[[24.5,64.4],[24.5,58.28],[23.75,55.22],[22.05,53.18],[19.67,52.5],[17.29,53.18],[16.61,55.22],[17.63,56.92],[19.67,57.94],[21.03,59.64],[19.67,61.34],[17.63,62.02],[16.61,64.06],[17.29,66.44],[19.33,67.46],[21.71,67.12],[23.62,66.1]];
const MR_ENT=[27.55,61.5];   // pantalán: entrada desde la arena de Samil
// rampas flotantes (en medio del canal, de ancho w), plataforma y olas, por distancia a lo largo del circuito (s, en unidades del mundo)
const MR_F=[{t:'salto',n:'Salto do Areal',s:6.5,up:.42,h:.13,w:.26},
 {t:'olas',n:'As Ondas',s:12.3,len:2.25,a:.014,p:.5},
 {t:'mesa',n:'A Plataforma',s:22.75,up:.32,h:.085,top:.45,down:.42,w:.3},
 {t:'salto',n:'Salto das Cíes',s:37.95,up:.48,h:.19,w:.28}];
const MR_TURBOS=[[4.4,-.12],[11.4,.12],[21.9,0],[27.4,-.1],[37.2,0]];
const MR_MODOS={carrera:{n:'Carrera',ico:'🏁',sub:'3 vueltas · 5 rivales'},crono:{n:'Contrarreloj',ico:'⏱️',sub:'3 vueltas · tú solo'},trucos:{n:'Acrobacias',ico:'🤸',sub:'2 minutos · trucos y monedas'}};
const MR_DIF={facil:{n:'Fácil',v:.82},normal:{n:'Normal',v:.93},dificil:{n:'Difícil',v:1.01}};
const MR_RIV=[{n:'Brais',c:0x2f8cff},{n:'Uxía',c:0xff4fa3},{n:'Xoán',c:0x35c46a},{n:'Iria',c:0xffb020},{n:'Antía',c:0x9b59d0}];
const MR={on:false,ficha:false,ruta:false,cerca:false,G:null,T:null,modo:'carrera',k:{l:0,r:0,g:0,f:0,t:0},padX:0,padY:0,padG:0,padF:0,padT:0,cam:{p:new THREE.Vector3(),l:new THREE.Vector3(),ini:false,lejos:true,hd:[1,0]},msgT:0};
let MRD=null;try{MRD=JSON.parse(localStorage.getItem('gtvigo_motos')||'null')}catch(e){}
MRD=Object.assign({modo:'carrera',dif:'normal',vuelta:null,carrera:null,crono:null,trucos:0,partidas:0,victorias:0},MRD||{});
if(!MRD.agua){MRD.agua=1;MRD.vuelta=MRD.carrera=MRD.crono=null;MRD.trucos=0}   // los récords de las motos de carretera no valen para las de agua
function mrGuardar(){try{localStorage.setItem('gtvigo_motos',JSON.stringify(MRD))}catch(e){}}
MISIONES.push({id:'motos',ico:'🌊',n:'Motos de agua',d:'Carreras arcade de motos de agua en la ría frente a Samil · rampas, turbos, monedas y acrobacias',da:'Vas camino de Samil · toca para cancelar',ir:()=>motosIr(),on:()=>MR.ruta,fin:()=>motosCancelar()});
// ---- la pista: Catmull-Rom cerrada por los puntos de control, remuestreada cada .025
function mrPista(){if(MR.T)return MR.T;const C=MR_CP,N=C.length,raw=[];
 for(let i=0;i<N;i++){const p0=C[(i-1+N)%N],p1=C[i],p2=C[(i+1)%N],p3=C[(i+2)%N];
  for(let k=0;k<40;k++){const t=k/40,t2=t*t,t3=t2*t,f=j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3);raw.push([f(0),f(1)])}}
 const M=raw.length,acc=[0];for(let i=1;i<=M;i++){const a=raw[i-1],b=raw[i%M];acc.push(acc[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const L=acc[M],n=Math.round(L/.025),ds=L/n,X=new Float32Array(n),Z=new Float32Array(n),TX=new Float32Array(n),TZ=new Float32Array(n),K=new Float32Array(n);
 let j=0;for(let i=0;i<n;i++){const s=i*ds;while(acc[j+1]<s)j++;const f=(s-acc[j])/((acc[j+1]-acc[j])||1),a=raw[j],b=raw[(j+1)%M];X[i]=a[0]+(b[0]-a[0])*f;Z[i]=a[1]+(b[1]-a[1])*f}
 const th=new Float32Array(n);for(let i=0;i<n;i++){const a=(i-1+n)%n,b=(i+1)%n;let tx=X[b]-X[a],tz=Z[b]-Z[a];const l=Math.hypot(tx,tz)||1;TX[i]=tx/l;TZ[i]=tz/l;th[i]=Math.atan2(TZ[i],TX[i])}
 const k0=new Float32Array(n);for(let i=0;i<n;i++){let d=th[(i+1)%n]-th[(i-1+n)%n];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;k0[i]=d/(2*ds)}
 for(let i=0;i<n;i++){let a=0;for(let q=-6;q<=6;q++)a+=k0[(i+q+n)%n];K[i]=a/13}
 MR.T={L,n,ds,X,Z,TX,TZ,K};return MR.T}
const MRP={x:0,z:0,tx:1,tz:0,k:0};
function mrAt(s,o=MRP){const T=MR.T;let u=(s%T.L+T.L)%T.L/T.ds;const i=Math.floor(u),f=u-i,a=i%T.n,b=(i+1)%T.n;
 o.x=T.X[a]+(T.X[b]-T.X[a])*f;o.z=T.Z[a]+(T.Z[b]-T.Z[a])*f;let tx=T.TX[a]+(T.TX[b]-T.TX[a])*f,tz=T.TZ[a]+(T.TZ[b]-T.TZ[a])*f;const l=Math.hypot(tx,tz)||1;o.tx=tx/l;o.tz=tz/l;o.k=T.K[a]+(T.K[b]-T.K[a])*f;return o}
const mrWrap=s=>{const L=MR.T.L;return(s%L+L)%L};
function mrDeck(s,d=0){s=mrWrap(s);for(const f of MR_F){const u=s-f.s;if(u<0)continue;
  if(f.t==='salto'){if(u<f.up&&Math.abs(d)<f.w/2)return MR_WY+.004+f.h*Math.pow(u/f.up,1.6)}
  else if(f.t==='mesa'){if(Math.abs(d)>=f.w/2)continue;const e=x=>x*x*(3-2*x);if(u<f.up)return MR_WY+.004+f.h*e(u/f.up);if(u<f.up+f.top)return MR_WY+.004+f.h;const g=(u-f.up-f.top)/f.down;if(g<1)return MR_WY+.004+f.h*(1-e(g))}
  else if(f.t==='olas'){if(u<f.len)return MR_WY+f.a*(1-Math.cos(2*Math.PI*u/f.p))*.5*Math.min(1,u/.3,(f.len-u)/.3)}}
 return MR_WY}
function mrPend(s,d=0){const a=mrDeck(s-.01,d),c=mrDeck(s,d),b=mrDeck(s+.01,d),bk=(c-a)/.01,fw=(b-c)/.01;return Math.abs(bk-fw)>.3?(Math.abs(bk)<Math.abs(fw)?bk:fw):(bk+fw)/2}   // en el borde de una rampa, la pendiente del lado bueno
function mrZonaSalto(s){s=mrWrap(s);for(const f of MR_F){if(f.t!=='salto'&&f.t!=='mesa')continue;const u=s-f.s;if(u>-.15&&u<(f.t==='salto'?f.up+1.6:f.up+f.top+f.down+.3))return f}return null}
// ---- texturas
function mrTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=4;return t}
function mrTexturas(){if(MR.tx)return MR.tx;const tx={};
 tx.rampa=mrTex(128,128,(x,w,h)=>{x.fillStyle='#16181c';x.fillRect(0,0,w,h);x.fillStyle='#ffc21a';for(let k=-1;k<3;k++){x.beginPath();x.moveTo(0,k*h/2+h*.5);x.lineTo(w/2,k*h/2);x.lineTo(w,k*h/2+h*.5);x.lineTo(w,k*h/2+h*.8);x.lineTo(w/2,k*h/2+h*.3);x.lineTo(0,k*h/2+h*.8);x.fill()}},true);
 tx.turbo=mrTex(64,128,(x,w,h)=>{x.clearRect(0,0,w,h);for(let k=0;k<2;k++){const y0=k*h/2;x.fillStyle='#2ff3ff';x.beginPath();x.moveTo(w*.1,y0+h*.4);x.lineTo(w*.5,y0+h*.12);x.lineTo(w*.9,y0+h*.4);x.lineTo(w*.9,y0+h*.48);x.lineTo(w*.5,y0+h*.24);x.lineTo(w*.1,y0+h*.48);x.fill()}},true);
 tx.meta=mrTex(128,16,(x,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*8,j*8,8,8)}});
 tx.cartel=(txt,c1,c2)=>mrTex(512,96,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(5,5,w-10,h-10);
  x.fillStyle='#fff';x.font='italic 900 50px Arial Black,Arial';x.textAlign='center';x.textBaseline='middle';x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=6;x.fillText(txt,w/2,h/2+3)});
 tx.madera=mrTex(64,64,(x,w,h)=>{for(let k=0;k<8;k++){x.fillStyle=k%2?'#9a6a3e':'#a8774a';x.fillRect(0,k*8,w,8);x.fillStyle='rgba(60,35,15,.5)';x.fillRect(0,k*8+7,w,1)}},true);
 tx.ola=mrTex(64,128,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.42,'rgba(230,248,255,.15)');g.addColorStop(.5,'rgba(255,255,255,.85)');g.addColorStop(.6,'rgba(230,248,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},true);
 tx.espuma=mrTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 MR.tx=tx;return tx}
// ---- geometría de la pista: tablero, rampas, faldón, vallas, pilares, turbos, meta, arcos, boyas, pantalán y monedas
function mrRibbon(s0,s1,dA,dB,yfn,uvV,dy=0){const T=mrPista(),pos=[],uv=[],idx=[];const st=Math.max(2,Math.ceil((s1-s0)/T.ds));let k=0;
 for(let i=0;i<=st;i++){const s=s0+(s1-s0)*i/st,p=mrAt(s),y=yfn(s);if(y==null)continue;const nx=-p.tz,nz=p.tx;
  pos.push(p.x+nx*dA,y+dy,p.z+nz*dA,p.x+nx*dB,y+dy,p.z+nz*dB);uv.push(0,uvV(s),1,uvV(s));if(k>0)idx.push(2*k-2,2*k-1,2*k,2*k-1,2*k+1,2*k);k++}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
function mrConstruir(){if(MR.G)return;const T=mrPista(),tx=mrTexturas(),G=new THREE.Group();G.name='motosAgua';const lite=!!window.LITE;
 const STD=o=>new THREE.MeshStandardMaterial(o),mR=STD({map:tx.rampa,roughness:.6}),mFl=STD({color:0x2a2f38,roughness:.7}),mY=STD({color:0xffc21a,roughness:.6,side:THREE.DoubleSide});
 // boyas a los dos lados del canal, rojas y blancas, unidas por una cuerda flotante
 {const geo=new THREE.SphereGeometry(.017,12,8),pts=[];for(let s=0;s<T.L;s+=lite?.42:.3){const p=mrAt(s);for(const sd of[-1,1])pts.push([p.x-p.tz*sd*MR_W/2,p.z+p.tx*sd*MR_W/2])}
  const im=new THREE.InstancedMesh(geo,STD({color:0xffffff,roughness:.45}),pts.length),M=new THREE.Matrix4(),c=new THREE.Color();
  pts.forEach((q,i)=>{M.makeScale(1,.85,1);M.setPosition(q[0],MR_WY+.004,q[1]);im.setMatrixAt(i,M);im.setColorAt(i,c.setHex(Math.floor(i/2)%2?0xf4f4f0:0xe5302a))});im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;G.add(im);MR.boyas={im,pts};
  const mc=new THREE.MeshBasicMaterial({color:0xffd23a,fog:true});for(const sd of[-1,1])G.add(new THREE.Mesh(mrRibbon(0,T.L+T.ds,sd*MR_W/2-.003,sd*MR_W/2+.003,()=>MR_WY+.002,s=>0),mc))}
 // rampas flotantes y la plataforma: tablero a rayas, costados, frente y flotadores
 for(const f of MR_F){if(f.t!=='salto'&&f.t!=='mesa')continue;const L_=f.t==='salto'?f.up:f.up+f.top+f.down,w=f.w;
  G.add(new THREE.Mesh(mrRibbon(f.s,f.s+L_-1e-4,-w/2,w/2,s=>mrDeck(s,0),s=>s/.18),mR));
  for(const sd of[-1,1]){const g=mrRibbon(f.s,f.s+L_-1e-4,0,0,s=>mrDeck(s,0),s=>s/.3),pa=g.attributes.position,n=pa.count/2;
   for(let i=0;i<pa.count;i++){const p=mrAt(f.s+(L_-1e-4)*Math.floor(i/2)/(n-1));pa.setXYZ(i,p.x-p.tz*sd*w/2,i%2?MR_WY-.01:pa.getY(i),p.z+p.tx*sd*w/2)}g.computeVertexNormals();G.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x2a2f38,roughness:.7,side:THREE.DoubleSide})))}
  if(f.t==='salto'){const s=f.s+f.up-1e-3,p=mrAt(s),y=mrDeck(s,0),nx=-p.tz,nz=p.tx,g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute([p.x-nx*w/2,y,p.z-nz*w/2,p.x+nx*w/2,y,p.z+nz*w/2,p.x-nx*w/2,MR_WY-.01,p.z-nz*w/2,p.x+nx*w/2,MR_WY-.01,p.z+nz*w/2],3));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();G.add(new THREE.Mesh(g,mY))}
  for(const sd of[-1,1]){const fl=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,L_+.06,10),STD({color:0xff7a1a,roughness:.5}));const p=mrAt(f.s+L_/2);fl.position.set(p.x-p.tz*sd*(w/2-.01),MR_WY,p.z+p.tx*sd*(w/2-.01));fl.rotation.set(0,-Math.atan2(p.tz,p.tx),Math.PI/2);G.add(fl)}}
 // olas: rodillos de espuma sobre el agua
 {const f=MR_F.find(q=>q.t==='olas');const m=new THREE.MeshBasicMaterial({map:tx.ola,transparent:true,depthWrite:false,fog:true});tx.ola.repeat.set(1,1);
  G.add(new THREE.Mesh(mrRibbon(f.s,f.s+f.len,-MR_W/2,MR_W/2,s=>mrDeck(s,0)+.002,s=>(s-f.s)/f.p+.5),m))}
 // turbos flotantes
 const mT=new THREE.MeshBasicMaterial({map:tx.turbo,transparent:true,opacity:.95,depthWrite:false,fog:true});tx.turbo.repeat.set(1,2);MR.turboMat=tx.turbo;
 for(const[s,d]of MR_TURBOS){G.add(new THREE.Mesh(mrRibbon(s,s+.3,d-.08,d+.08,q=>MR_WY,q=>(q-s)/.3,.004),mT));
  const b=new THREE.Mesh(mrRibbon(s-.02,s+.32,d-.095,d+.095,q=>MR_WY,q=>0,.002),new THREE.MeshBasicMaterial({color:0x062a3a,transparent:true,opacity:.75,depthWrite:false}));G.add(b)}
 // línea de salida flotante y arcos sobre pontones (salida y rampas)
 G.add(new THREE.Mesh(mrRibbon(MR_S0-.02,MR_S0+.02,-MR_W/2,MR_W/2,q=>MR_WY,q=>(q-MR_S0+.02)/.04,.003),new THREE.MeshBasicMaterial({map:tx.meta,transparent:true,opacity:.9,depthWrite:false})));
 const arco=(s,txt,c1,c2,alto,anch)=>{const p=mrAt(s),y=MR_WY,a=new THREE.Group(),rot=-Math.atan2(p.tz,p.tx);a.position.set(p.x,y,p.z);a.rotation.y=rot;
  const mm=STD({color:0x1d2a5a,roughness:.4,metalness:.4}),mp=STD({color:0xf4f4f0,roughness:.5});for(const sd of[-1,1]){const t=new THREE.Mesh(new THREE.BoxGeometry(.025,alto,.025),mm);t.position.set(0,alto/2,sd*(anch/2+.03));a.add(t);
   const pn=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.02,14),mp);pn.position.set(0,.002,sd*(anch/2+.03));a.add(pn)}
  const ct=new THREE.MeshBasicMaterial({map:tx.cartel(txt,c1,c2)}),b=new THREE.Mesh(new THREE.BoxGeometry(.03,.07,anch+.09),[ct,ct,mm,mm,mm,mm]);b.position.y=alto;a.add(b);G.add(a);return a};
 MR.arcoMeta=arco(MR_S0,'MOTOS DE AGUA','#0b6fb8','#21b3c9',.19,MR_W);
 {const lz=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.009,10,8),new THREE.MeshBasicMaterial({color:0x330000}));m.position.set(-.02,.235,(i-2)*.045);MR.arcoMeta.add(m);lz.push(m)}MR.luces=lz}
 for(const f of MR_F)if(f.t!=='olas')arco(f.s-.08,f.n.toUpperCase(),'#e5302a','#ff8a1a',.17,f.w+.1);
 // pontón de salida y pantalán desde la arena de Samil
 {const p=mrAt(2.9),xp=p.x+MR_W/2+.2,z=MR_ENT[1],x1=MR_ENT[0],y1=Math.max(.04,groundY(x1,z)),mm=STD({map:tx.madera,roughness:.85}),mb=STD({color:0xeeeeea,roughness:.5}),mPil=STD({color:0xc9ccd2,roughness:.5,metalness:.5});
  const po=new THREE.Mesh(new THREE.BoxGeometry(.3,.02,.34),mm);po.position.set(xp,MR_WY+.008,z);G.add(po);
  const x0=xp+.15,L=x1-x0,y0=MR_WY+.018;tx.madera.repeat.set(L/.06,1);
  const dk=new THREE.Mesh(new THREE.BoxGeometry(L,.008,.1),mm);dk.position.set((x0+x1)/2,(y0+y1)/2-.004,z);dk.rotation.z=Math.atan2(y1-y0,L);dk.receiveShadow=true;G.add(dk);
  for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(L,.004,.004),mb);r.position.set((x0+x1)/2,(y0+y1)/2+.03,z+sd*.048);r.rotation.z=dk.rotation.z;G.add(r)}
  for(let x=x0+.05;x<x1;x+=.3){const y=y0+(y1-y0)*(x-x0)/L;for(const sd of[-1,1]){const c=new THREE.Mesh(new THREE.BoxGeometry(.005,.035,.005),mb);c.position.set(x,y+.014,z+sd*.048);G.add(c);
    const pl=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,y+.07,6),mPil);pl.position.set(x,(y-.07)/2,z+sd*.04);G.add(pl)}}
  const cart=new THREE.Mesh(new THREE.PlaneGeometry(.22,.042),new THREE.MeshBasicMaterial({map:tx.cartel('🌊 MOTOS DE AGUA','#0b6fb8','#21b3c9'),side:THREE.DoubleSide}));cart.position.set(x1-.03,y1+.12,z);cart.rotation.y=Math.PI/2;G.add(cart);
  for(const sd of[-1,1]){const c=new THREE.Mesh(new THREE.BoxGeometry(.006,.12,.006),mb);c.position.set(x1-.03,y1+.05,z+sd*.1);G.add(c)}
  // motos de agua amarradas al pontón (decoración)
  for(let i=0;i<3;i++){try{const m=mkMoto(false,i?MR_RIV[i].c:null);m.position.set(xp-.06+i*.06,MR_WY-.004,z+.24);m.rotation.y=-Math.PI/2;m.name='moto_ponton';m.traverse(q=>{q.userData.noLote=true});if(i)m.traverse(q=>{if(q.isMesh&&q.material&&q.material.color&&q.material.color.getHex()===0xe0553a){q.material=q.material.clone();q.material.color.setHex(MR_RIV[i].c)}});G.add(m)}catch(e){}}}
 // estela (espuma) de las motos
 {const n=lite?220:480,im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tx.espuma,transparent:true,opacity:.5,depthWrite:false,fog:true}),n);im.frustumCulled=false;
  const M=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++)im.setMatrixAt(i,M);G.add(im);MR.est={im,n,P:Array.from({length:n},()=>({t:9,x:0,z:0,a:0,s:0})),k:0}}
 // monedas
 MR.mon=mrMonedasPos();const cg=new THREE.CylinderGeometry(.02,.02,.005,18);cg.rotateZ(Math.PI/2);
 const cm=STD({color:0xffc21a,metalness:.85,roughness:.25,emissive:0xb07800,emissiveIntensity:.45});MR.monIM=new THREE.InstancedMesh(cg,cm,MR.mon.length);MR.monIM.frustumCulled=false;G.add(MR.monIM);
 scene.add(G);MR.G=G;mrMonedasPinta(0)}
function mrEstela(x,z,a,sz){if(!ESPA.off)return;const E=MR.est;if(!E)return;const q=E.P[E.k];E.k=(E.k+1)%E.n;q.t=0;q.x=x;q.z=z;q.a=a;q.s=sz}
function mrEstelaTick(dt){const E=MR.est;if(!E)return;const M=MR_M4;for(let i=0;i<E.n;i++){const q=E.P[i];if(q.t>1.2)continue;q.t+=dt;const f=Math.min(1,q.t/1.1),sc=q.t>1.1?0:q.s*(1+f*1.6)*(1-f*.7);
  MR_E.set(0,q.a,0);MR_Q.setFromEuler(MR_E);MR_V1.set(q.x,MR_WY+.003,q.z);M.compose(MR_V1,MR_Q,MR_V2.set(sc*1.8,1,sc));E.im.setMatrixAt(i,M)}E.im.instanceMatrix.needsUpdate=true}
function mrMonedasPos(){const L=[],T=MR.T,add=(s,d,y)=>{const p=mrAt(s);L.push({s:mrWrap(s),d,x:p.x-p.tz*d,z:p.z+p.tx*d,y,lap:-1,t:0})};
 const fila=(a,b,st,fd)=>{for(let s=a;s<=b+1e-6;s+=st){const dd=fd(s);add(s,dd,mrDeck(s,dd)+.035)}};
 const arco=(f,v)=>{const la=f.s+f.up,y0=mrDeck(la-1e-3),sl=mrPend(la-.02),a=Math.atan(sl);let vh=v*Math.cos(a),vy=v*Math.sin(a),s=la,y=y0,last=-9;
  for(let t=0;t<4;t+=.01){s+=vh*.01;y+=vy*.01;vy-=MR_G*.01;const dk=mrDeck(s);if(y<dk+.02)break;if(s-last>.13){add(s,0,y+.03);last=s}}};
 fila(4.9,6.1,.16,()=>-.16);arco(MR_F[0],.74);fila(9.2,10.6,.2,()=>.07);
 fila(12.4,14.5,.2,s=>.1*Math.sin((s-12.4)*3));
 fila(16.6,19.8,.22,s=>.16*Math.sign(mrAt(s).k));
 {const f=MR_F[2];fila(f.s+f.up,f.s+f.up+f.top,.12,()=>0);for(const q of L.slice(-4))q.y+=.07}
 fila(25.3,26.7,.2,s=>.16*Math.sign(mrAt(s).k));fila(29.6,31.2,.2,s=>.16*Math.sign(mrAt(s).k));
 fila(33.2,35.8,.22,s=>.09*Math.sin((s-33.2)*2.4));arco(MR_F[3],.8);fila(41,43.4,.22,s=>-.09*Math.sign(mrAt(s).k));
 return L}
const MR_M4=new THREE.Matrix4(),MR_Q=new THREE.Quaternion(),MR_E=new THREE.Euler(),MR_V1=new THREE.Vector3(),MR_V2=new THREE.Vector3(),MR_V0=new THREE.Vector3(0,0,0),MR_S1=new THREE.Vector3(1,1,1);
function mrMonedasPinta(now){if(!MR.monIM)return;const lap=MR.on&&MR.yo?MR.yo.lap:-1;
 MR.mon.forEach((c,i)=>{const vis=MR.modo==='trucos'&&MR.on?now-c.t>20:c.lap<lap||!MR.on;MR_E.set(0,now*3+i*.4,0);MR_Q.setFromEuler(MR_E);MR_V1.set(c.x,c.y+Math.sin(now*3+i)*.006,c.z);MR_M4.compose(MR_V1,MR_Q,vis?MR_S1:MR_V0);MR.monIM.setMatrixAt(i,MR_M4)});MR.monIM.instanceMatrix.needsUpdate=true}
// ---- motos (la tuya, la que elegiste en el menú; los rivales con otros modelos y colores)
function mrMoto(i,col){const g=mkMoto(true,col);g.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;if(col!=null&&o.material&&o.material.color&&o.material.color.getHex()===0xe0553a){o.material=o.material.clone();o.material.color.setHex(col)}});
 const w=new THREE.Group();w.add(g);w.rotation.order='YZX';g.updateMatrixWorld(true);
 const bx=new THREE.Box3().setFromObject(g);w.userData.len=Math.max(.05,bx.max.x-bx.min.x);w.userData.alto=bx.max.y-bx.min.y;
 // chorro de agua de popa: crece con la velocidad y se ilumina con el turbo
 const fl=new THREE.Mesh(new THREE.ConeGeometry(.009,.07,10,1,true),new THREE.MeshBasicMaterial({color:0xeaf8ff,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide}));fl.geometry.translate(0,-.035,0);fl.rotation.z=-Math.PI/2-.55;fl.position.set(bx.min.x+.004,.008,0);fl.visible=false;w.add(fl);w.userData.fl=fl;
 return w}
function mrSombra(){const m=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(.05,.02,1);return m}
// ---- estilos y HTML
{const st=document.createElement('style');st.textContent=`
#mrFicha{position:fixed;inset:0;z-index:40;background:rgba(6,20,40,.55);display:flex;align-items:center;justify-content:center;padding:14px}
#mrFicha[hidden],#mrHud[hidden]{display:none!important}
#mrFicha .c{background:#f8fbff;color:#0d1e33;border-radius:20px;max-width:490px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.45);font:500 13px var(--body)}
#mrFicha .cab{position:relative;height:118px;border-radius:20px 20px 0 0;overflow:hidden;background:linear-gradient(180deg,#ffb26b 0%,#ffd7a0 38%,#9fd1ef 39%,#2a78b4 62%,#1d5a8e 100%)}
#mrFicha .cab .is{position:absolute;bottom:52px;left:18%;width:120px;height:18px;background:#3b5b46;border-radius:60% 70% 0 0;opacity:.9}#mrFicha .cab .is.b{left:52%;width:90px;height:13px}
#mrFicha .cab .olas{position:absolute;left:0;right:0;bottom:0;height:40px;background:repeating-radial-gradient(circle at 50% 120%,transparent 0 10px,rgba(255,255,255,.35) 10px 12px,transparent 12px 22px);opacity:.8}#mrFicha .cab .boy{position:absolute;bottom:30px;width:12px;height:12px;border-radius:50%;background:#e5302a;box-shadow:0 0 0 2px #fff}
#mrFicha .cab .mo{position:absolute;right:26px;bottom:18px;font:400 46px/1 system-ui;transform:rotate(-8deg)}
#mrFicha .cab .sello{position:absolute;left:12px;top:10px;background:#e5302a;color:#fff;font:800 11px var(--body);letter-spacing:.08em;border-radius:6px;padding:3px 8px}
#mrFicha .in{padding:14px 16px 16px}#mrFicha h2{margin:0;font:800 22px var(--display,var(--body))}#mrFicha .sub{margin:2px 0 10px;opacity:.7}
#mrFicha ul{list-style:none;margin:0 0 10px;padding:0}#mrFicha li{display:flex;gap:8px;padding:5px 0;border-top:1px solid #e1eaf4;line-height:1.35}#mrFicha li i{font-style:normal;flex:none;width:22px;text-align:center}
#mrFicha .prog{background:#e9f2fb;border-radius:12px;padding:8px 10px;margin:8px 0}
#mrFicha .opt{margin:8px 0 2px;font:700 11px var(--body);letter-spacing:.06em;text-transform:uppercase;opacity:.65}
#mrFicha .sel{display:flex;gap:6px;flex-wrap:wrap}#mrFicha .sel button{flex:1;min-width:96px;border:2px solid #d3e0ee;background:#fff;border-radius:10px;padding:7px 6px;font:700 12px var(--body);cursor:pointer;color:#0d1e33}
#mrFicha .sel button small{display:block;font:600 10px var(--body);opacity:.65}#mrFicha .sel button.on{border-color:#e5302a;background:#ffece6}
#mrFicha .acc{display:flex;gap:8px;margin:12px -16px -16px;padding:10px 16px 14px;position:sticky;bottom:0;background:linear-gradient(180deg,rgba(248,251,255,.85),#f8fbff 30%)}
#mrFicha .acc button{flex:1;border:0;border-radius:12px;padding:11px;font:800 14px var(--body);cursor:pointer}#mrFicha .acc .go{background:linear-gradient(135deg,#e5302a,#ff8a1a);color:#fff}#mrFicha .acc .no{flex:.6;background:#e6ecf2;color:#0d1e33}
#mrFicha .res{text-align:center;padding:4px 0}#mrFicha .res .p{font:900 40px/1 var(--body)}#mrFicha .res small{display:block;opacity:.7;margin-top:4px}
#mrFicha table{width:100%;border-collapse:collapse;margin:6px 0;font:600 12px var(--body)}#mrFicha td{padding:4px 4px;border-bottom:1px solid #e1eaf4}#mrFicha tr.yo td{font-weight:900;background:#fff3d6}
#mrFicha .gana{background:#fff4cf;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:700}
#mrHud{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 13px var(--body);color:#fff;user-select:none;-webkit-user-select:none}
#mrHud .mar{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;background:rgba(8,18,34,.82);border-radius:12px;overflow:hidden;box-shadow:0 3px 12px rgba(0,0,0,.3)}
#mrHud .mar div{padding:4px 12px;text-align:center}#mrHud .mar b{display:block;font:900 19px/1.1 var(--body)}#mrHud .mar small{font:700 10px var(--body);opacity:.75;letter-spacing:.04em}#mrHud .mar .po{background:#e5302a}
#mrHud .inf{position:absolute;left:max(10px,env(safe-area-inset-left,0px));top:calc(64px + env(safe-area-inset-top,0px));background:rgba(8,18,34,.66);border-radius:12px;padding:7px 10px;line-height:1.55;min-width:130px}
#mrHud .x{position:absolute;top:calc(10px + env(safe-area-inset-top,0px));right:max(10px,env(safe-area-inset-right,0px));border:0;background:rgba(8,18,34,.72);color:#fff;border-radius:999px;width:36px;height:36px;font:800 14px var(--body);cursor:pointer;pointer-events:auto}
#mrHud canvas.mapa{position:absolute;right:max(10px,env(safe-area-inset-right,0px));top:calc(54px + env(safe-area-inset-top,0px));width:150px;height:150px;border-radius:14px;background:rgba(8,18,34,.55)}
#mrHud .msg{position:absolute;top:27%;left:50%;transform:translate(-50%,-50%);text-align:center;font:900 34px/1.1 var(--body);text-shadow:0 3px 12px rgba(0,0,0,.6);white-space:nowrap;opacity:0;transition:opacity .2s}
#mrHud .msg small{display:block;font:700 16px var(--body)}#mrHud .msg.on{opacity:1;animation:mrPop .35s}
#mrHud .cta{position:absolute;top:42%;left:50%;transform:translate(-50%,-50%);font:900 96px/1 var(--body);text-shadow:0 4px 18px rgba(0,0,0,.6)}
@keyframes mrPop{0%{transform:translate(-50%,-50%) scale(.6)}70%{transform:translate(-50%,-50%) scale(1.1)}100%{transform:translate(-50%,-50%) scale(1)}}
#mrHud .vel{position:absolute;bottom:calc(16px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);text-align:center;background:rgba(8,18,34,.66);border-radius:14px;padding:6px 14px 8px;min-width:200px}
#mrHud .vel b{font:900 30px/1 var(--body)}#mrHud .vel small{font:700 11px var(--body);opacity:.75;margin-left:4px}
#mrHud .tb{margin-top:5px;height:10px;border-radius:6px;background:rgba(255,255,255,.18);overflow:hidden}#mrHud .tb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2ff3ff,#3a7bff 60%,#c04bff)}
#mrHud .tb.on i{box-shadow:0 0 10px #2ff3ff;background:linear-gradient(90deg,#fff,#2ff3ff)}
#mrHud .tip{position:absolute;bottom:calc(88px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);font:600 12px var(--body);background:rgba(8,18,34,.55);padding:4px 10px;border-radius:10px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}
#mrHud button.b{position:absolute;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:rgba(8,18,34,.55);color:#fff;font:800 11px var(--body);touch-action:none;pointer-events:auto;cursor:pointer;padding:0}
#mrHud button.b span{display:block;font:400 24px/1 system-ui}#mrHud button.b.on{background:rgba(229,48,42,.85)}
#mrHud .bG{width:92px;height:92px;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px))}
#mrHud .bF{width:62px;height:62px;right:calc(max(12px,env(safe-area-inset-right,0px)) + 100px);bottom:calc(10px + env(safe-area-inset-bottom,0px))}
#mrHud .bT{width:62px;height:62px;right:calc(max(12px,env(safe-area-inset-right,0px)) + 16px);bottom:calc(116px + env(safe-area-inset-bottom,0px))}
#mrHud .bL{width:74px;height:74px;left:max(12px,env(safe-area-inset-left,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px))}
#mrHud .bR{width:74px;height:74px;left:calc(max(12px,env(safe-area-inset-left,0px)) + 84px);bottom:calc(16px + env(safe-area-inset-bottom,0px))}
@media (pointer:fine){#mrHud button.b{display:none}}
@media (pointer:coarse){#mrHud .vel{bottom:calc(110px + env(safe-area-inset-bottom,0px));min-width:150px}#mrHud .tip{display:none}}
@media (max-width:700px){#mrHud .msg{font-size:25px}#mrHud .inf{font-size:11px;min-width:0}#mrHud .mar div{padding:3px 8px}#mrHud .mar b{font-size:15px}#mrHud canvas.mapa{width:104px;height:104px}#mrHud .cta{font-size:70px}}
body.mrg #bkHud,body.mrg #gjHud{display:none!important}`;document.head.appendChild(st)}
const MRF=document.createElement('div');MRF.id='mrFicha';MRF.hidden=true;document.body.appendChild(MRF);
const MRH=document.createElement('div');MRH.id='mrHud';MRH.hidden=true;MRH.innerHTML=`<div class="mar"></div><div class="inf"></div><button class="x" title="Salir de la carrera" aria-label="Salir de la carrera">✕</button>
<canvas class="mapa" width="300" height="300"></canvas><div class="msg"></div><div class="cta"></div><div class="tip"></div>
<div class="vel"><b class="kmh">0</b><small>km/h</small><div class="tb"><i></i></div></div>
<button class="b bL" data-k="l"><span>◀</span></button><button class="b bR" data-k="r"><span>▶</span></button>
<button class="b bF" data-k="f"><span>▼</span>Freno</button><button class="b bT" data-k="t"><span>🔥</span>Turbo</button><button class="b bG" data-k="g"><span>▲</span>Gas</button>`;document.body.appendChild(MRH);
MRH.querySelector('.x').onclick=()=>mrTerminar('menu');
MRH.querySelectorAll('button.b').forEach(b=>{const k=b.dataset.k;const on=e=>{e.preventDefault();e.stopPropagation();b.classList.add('on');MR.k[k]=1},off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');MR.k[k]=0};
 b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off)});
const MR_TECLAS={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'g',KeyW:'g',ArrowDown:'f',KeyS:'f',Space:'t',ShiftLeft:'t',ShiftRight:'t'};
addEventListener('keydown',e=>{if(!MR.on&&!MR.ficha)return;const c=e.code;
 if(MR.ficha){if(c==='Escape'){const b=MRF.querySelector('.no');b&&b.click()}else if(c==='Enter'&&!e.repeat){const b=MRF.querySelector('.go');b&&b.click()}if(!/^Tab$/.test(c)){e.stopImmediatePropagation();if(c!=='Enter'||document.activeElement===document.body)e.preventDefault()}return}
 if(c==='Escape')mrTerminar('menu');else if(MR_TECLAS[c])MR.k[MR_TECLAS[c]]=1;else if(!e.repeat&&c==='KeyC'){MR.cam.lejos=!MR.cam.lejos}else if(!e.repeat&&c==='KeyR'){if(MR.yo&&!MR.yo.caida)mrCaer(MR.yo,'reset')}else if(c==='KeyM'||c==='KeyN')return;
 e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(!MR.on)return;const k=MR_TECLAS[e.code];if(k)MR.k[k]=0;e.stopImmediatePropagation()},true);
// mando: stick o cruceta ◀ ▶ · RT o Ⓐ gas · LT o Ⓑ freno · Ⓧ o RB turbo · Ⓨ cámara · Menú salir. En el aire el stick (o gas/freno) hace los trucos
function mrPad(b,ax,dn){const P_=k=>!!(b[k]&&b[k].pressed),V=k=>b[k]?b[k].value||(b[k].pressed?1:0):0;let x=Math.abs(ax[0]||0)<.18?0:ax[0],y=Math.abs(ax[1]||0)<.35?0:ax[1];
 if(P_(14))x=-1;if(P_(15))x=1;if(P_(12))y=-1;if(P_(13))y=1;MR.padX=x;MR.padY=y;MR.padG=Math.max(V(7),P_(0)?1:0);MR.padF=Math.max(V(6),P_(1)?1:0);MR.padT=P_(2)||P_(5)?1:0;
 if(dn(3))MR.cam.lejos=!MR.cam.lejos;if(dn(9))mrTerminar('menu')}
// ---- sonidos
function mrSnd(tipo,v=1){try{if(typeof AC==='undefined'||!AC||!master||!soundOn)return;const t=AC.currentTime;
 const tono=(f,d,g,ty='sine',f2,t0=0)=>{const o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+t0+d);q.gain.setValueAtTime(0,t);q.gain.setValueAtTime(g*v,t+t0);q.gain.exponentialRampToValueAtTime(.0005,t+t0+d);o.connect(q);q.connect(master);o.start(t);o.stop(t+t0+d+.02)};
 if(tipo==='moneda'){tono(1320,.07,.07,'square');tono(1980,.12,.06,'square',null,.06);return}
 if(tipo==='pip'){tono(660,.18,.12,'square');return}if(tipo==='ya'){tono(1320,.45,.14,'square');return}
 if(tipo==='truco'){tono(880,.1,.08,'triangle');tono(1320,.18,.08,'triangle',null,.08);tono(1760,.25,.07,'triangle',null,.16);return}
 if(tipo==='vuelta'){tono(990,.12,.09,'triangle');tono(1480,.3,.09,'triangle',null,.12);return}
 if(!MR.nb){const n=AC.sampleRate*1.5,bf=AC.createBuffer(1,n,AC.sampleRate),d=bf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;MR.nb=bf}
 const P_={boya:[180,1.2,.3,.35,.005],agua:[600,.5,.35,1.2,.01],golpe:[300,.8,.35,.4,.005],roce:[2500,1.5,.08,.25,.01],turbo:[1200,.6,.18,.9,.05],aterriza:[200,1,.25,.25,.005],aplauso:[2200,.5,.13,2.2,.15]}[tipo];if(!P_)return;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=MR.nb;f.type='bandpass';f.frequency.value=P_[0];f.Q.value=P_[1];
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(P_[2]*v,t+P_[4]);g.gain.exponentialRampToValueAtTime(.0005,t+P_[3]);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+P_[3]+.1)}catch(e){}}
function mrMotor(on){try{if(!on){if(MR.eng){const E=MR.eng;E.g.gain.setTargetAtTime(0,AC.currentTime,.05);setTimeout(()=>{try{E.o1.stop();E.o2.stop()}catch(e){}},300);MR.eng=null}return}
 if(MR.eng||typeof AC==='undefined'||!AC||!master)return;const o1=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o1.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=1400;g.gain.value=0;
 o1.connect(f);o2.connect(f);f.connect(g);g.connect(master);o1.start();o2.start();MR.eng={o1,o2,f,g}}catch(e){}}
function mrMotorTick(o){const E=MR.eng;if(!E)return;const ct=AC.currentTime,vm=o.turboT>0||o.nitroOn?MR_VTUR:MR_VMAX,r=Math.min(1.2,o.v/vm)*5.2,gear=Math.min(5,Math.floor(r)),fr=r-gear,rpm=o.air?.95:.35+.6*fr;
 const f0=85+rpm*230+gear*10;E.o1.frequency.setTargetAtTime(f0,ct,.04);E.o2.frequency.setTargetAtTime(f0*.5,ct,.04);E.f.frequency.setTargetAtTime(700+rpm*1800,ct,.05);
 E.g.gain.setTargetAtTime(soundOn?(.035+.05*(MR.inG||o.air?1:.3)):0,ct,.06)}
// ---- ficha (al llegar) y resultado
const MR_DATOS=[['📍','<b>Dónde:</b> en el agua frente a la praia de Samil, la playa urbana más grande de Vigo, con su paseo marítimo y la escultura del Rapto de Europa.'],
 ['🏝️','<b>Las vistas:</b> la boca de la ría con las Illas Cíes al fondo; a la derecha, Toralla y la costa de Canido.'],
 ['🌊','<b>El circuito:</b> inventado para el juego, 3,2 km marcados con boyas sobre la ría: dos rampas flotantes (Salto do Areal y Salto das Cíes), una plataforma, una zona de olas, cinco turbos y monedas por todas partes. Las rampas van en medio del canal: apunta a ellas para saltar.'],
 ['🤸','<b>Acrobacias:</b> en el aire, ▲ mortal adelante, ▼ mortal atrás y ◀ ▶ giro. Cae recto al agua o vuelcas: los trucos llenan el turbo.'],
 ['🚗','<b>Cómo llegar a Samil:</b> por la Avenida de Samil, en coche o en el bus urbano de Vitrasa; hay aparcamiento a lo largo del paseo.']];
const mrT=t=>{if(t==null||!isFinite(t))return'—';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2).replace('.',',')};
function mrSel(){return `<div class="opt">Modo</div><div class="sel sm">${Object.entries(MR_MODOS).map(([k,v])=>`<button data-m="${k}" class="${MRD.modo===k?'on':''}">${v.ico} ${v.n}<small>${v.sub}</small></button>`).join('')}</div>
 <div class="opt">Rivales</div><div class="sel sd">${Object.entries(MR_DIF).map(([k,v])=>`<button data-d="${k}" class="${MRD.dif===k?'on':''}">${v.n}</button>`).join('')}</div>`}
function mrProg(){return `<div class="prog">🏆 Mejor vuelta <b>${mrT(MRD.vuelta)}</b> · carrera <b>${mrT(MRD.carrera)}</b> · contrarreloj <b>${mrT(MRD.crono)}</b> · acrobacias <b>${MRD.trucos?MRD.trucos.toLocaleString('es'):'—'}</b>${MRD.victorias?` · 🥇 ${MRD.victorias}`:''}</div>`}
function mrCab(){return `<div class="cab"><div class="is"></div><div class="is b"></div><div class="olas"></div><span class="boy" style="left:12%"></span><span class="boy" style="left:34%;background:#fff;box-shadow:0 0 0 2px #e5302a"></span><span class="boy" style="left:56%"></span><span class="mo">🌊</span><span class="sello">MOTOS DE AGUA · SAMIL</span></div>`}
function mrFicha(modo){const fin=modo==='fin';MR.ficha=true;let cuerpo;const tactil=matchMedia('(pointer:coarse)').matches;
 if(!fin)cuerpo=`<h2>🌊 Motos de agua</h2><p class="sub">Vigo · circuito de boyas en la ría, frente a la praia de Samil</p><ul>${MR_DATOS.map(d=>`<li><i>${d[0]}</i><span>${d[1]}</span></li>`).join('')}</ul>${mrProg()}${mrSel()}
  <div class="acc"><button class="no">Ahora no</button><button class="go">🏁 ¡A correr!</button></div><p class="sub" style="margin:8px 0 0;font-size:11px">${tactil?'◀ ▶ girar · ▲ gas · ▼ freno · 🔥 turbo · en el aire, ▲ ▼ mortales y ◀ ▶ giros':'▲ / W gas · ▼ / S freno · ◀ ▶ girar · Espacio turbo · C cámara · R volver al circuito · en el aire ▲ ▼ mortales y ◀ ▶ giros'}</p>`;
 else{const R=MR.res;cuerpo=`<h2>${R.titulo}</h2><p class="sub">Motos de agua · ${R.modoN}</p><div class="res">${R.marc}<small>${R.sub}</small></div>${R.tabla||''}
  <ul>${R.lineas.map(l=>`<li><i>${l[0]}</i><span>${l[1]}</span></li>`).join('')}</ul>${R.gana?`<div class="gana">${R.gana}</div>`:''}${mrProg()}${mrSel()}
  <div class="acc"><button class="no">Salir</button><button class="go">🔁 Otra</button></div>`}
 MRF.innerHTML=`<div class="c">${mrCab()}<div class="in">${cuerpo}</div></div>`;MRF.hidden=false;
 MRF.querySelectorAll('.sm button').forEach(b=>b.onclick=()=>{MRD.modo=b.dataset.m;mrGuardar();MRF.querySelectorAll('.sm button').forEach(x=>x.classList.toggle('on',x===b))});
 MRF.querySelectorAll('.sd button').forEach(b=>b.onclick=()=>{MRD.dif=b.dataset.d;mrGuardar();MRF.querySelectorAll('.sd button').forEach(x=>x.classList.toggle('on',x===b))});
 MRF.querySelector('.go').onclick=()=>{MRF.hidden=true;MR.ficha=false;mrEmpezar()};MRF.querySelector('.no').onclick=()=>{MRF.hidden=true;MR.ficha=false};
 setTimeout(()=>{const b=MRF.querySelector('.go');b&&b.focus({preventScroll:true})},50);if(!fin)try{gtvEv('minijuego/motos-ficha','Motos de agua · ficha')}catch(e){}}
// ---- GPS: ir a Samil
function mrSalida(){const p=mrAt(2.9);return[p.x+MR_W/2+.2,MR_ENT[1]]}   // pontón de salida, en el agua
function motosIr(){if(REP.on||RACE.on)return;const d=MR_ENT;
 if(driving&&MODO==='moto'){const S=mrSalida(),dd=Math.hypot(S[0]-P.x,S[1]-P.y);if(dd<.6){MR.cerca=true;mrFicha('intro');return}
  MR.ruta=true;MR.rutaAgua=true;MR.fin=S;mostrar('🌊 Navega hasta el pontón de salida, frente a la praia de Samil ('+fmtD(dd)+'): sigue el aro amarillo del minimapa');return}
 if(driving&&Math.hypot(d[0]-P.x,d[1]-P.y)<1.2){MR.cerca=true;mrFicha('intro');return}
 if(typeof TAXI!=='undefined'&&TAXI.on)taxiFin('otro');
 if(!driving)setDrive(true,'motoc');
 else if(MODO!=='coche'){const G=gpsGrafo(),i=G?gpsNodo(P.x,P.y):-1;if(i>=0){const A=G.ADJ[i];let a=P.a;if(A&&A.length){const j=A[0];a=Math.atan2(-(G.Y[j]-G.Y[i]),G.X[j]-G.X[i])}Object.assign(P,{x:G.X[i],y:G.Y[i],a,v:0});P.z=groundY(P.x,P.y)}
  cambiarModo('coche');try{vestirCoche(MOTO_OF,'moto');P.vestidoMoto=true}catch(e){}camInit=false;mostrar('🏍️ Vas en moto hasta Samil: allí te espera la moto de agua')}
 gpsIniciar(['🌊 Motos de agua (Samil)',d[0],d[1]]);
 if(GPS.on){MR.ruta=true;MR.rutaAgua=false;MR.fin=GPS.pts[GPS.pts.length-1].slice();setTimeout(()=>{if(MR.ruta)mostrar('🌊 Sigue la línea azul hasta el pantalán de Samil ('+fmtD(GPS.acc[GPS.acc.length-1])+')')},400)}}
function motosCancelar(){if(MR.ruta&&GPS.on&&GPS.dest&&/Motos/.test(GPS.dest[0]))gpsParar();MR.ruta=false;mostrar('🌊 Motos de agua cancelado')}
// marcador en la entrada del pantalán: aro amarillo y moneda gigante girando
function mrMarca(){const g=new THREE.Group();const r=new THREE.Mesh(new THREE.RingGeometry(.075,.095,32),new THREE.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false,fog:false}));r.rotation.x=-Math.PI/2;r.position.y=.006;g.add(r);g.userData.r=r;
 const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.6,16,1,true),new THREE.MeshBasicMaterial({color:0xff7a3a,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));c.position.y=.3;g.add(c);
 const mo=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.008,24),new THREE.MeshStandardMaterial({color:0xffc21a,metalness:.8,roughness:.3,emissive:0xb07800,emissiveIntensity:.4}));mo.rotation.z=Math.PI/2;const mg=new THREE.Group();mg.add(mo);mg.position.y=.12;g.add(mg);g.userData.b=mg;g.visible=false;scene.add(g);return g}
// ---- cada fotograma en el mundo: pista, marcador y llegada
function motosTick(dt){if(MR.on)return;if(typeof MAPA==='undefined'||!MAPA)return;const E=MR_ENT,d=Math.hypot(E[0]-P.x,E[1]-P.y),now=performance.now()/1000;
 const ver=d<34&&!REP.on&&!RACE.on;if(ver&&!MR.G){try{mrConstruir()}catch(e){console.error(e);MR.G=new THREE.Group()}}if(MR.G)MR.G.visible=ver;
 if(MR.G&&ver&&MR.turboMat){MR.turboMat.offset.y=-(now*1.6%1);if(MR.monIM&&d<20)mrMonedasPinta(now);if(MR.boyas&&d<14)mrBoyasTick(now)}
 // marcadores: en la arena (entrada del pantalán) y en el agua (pontón de salida, para llegar en moto de agua)
 if(!MR.mk){MR.mk=mrMarca();MR.mk2=mrMarca()}const S=MR.T?mrSalida():[E[0]-2.7,E[1]],ds=Math.hypot(S[0]-P.x,S[1]-P.y),base=d<30&&!RACE.on&&!REP.on&&!MR.ficha;
 for(const[mk,q,y]of[[MR.mk,E,groundY(E[0],E[1])],[MR.mk2,S,MR_WY+.004]]){mk.visible=base&&(q===S?MODO==='moto':MODO!=='moto');if(mk.visible){mk.position.set(q[0],y,q[1]);mk.userData.b.position.y=.12+Math.sin(now*3)*.02;mk.userData.b.rotation.y=now*2;mk.userData.r.material.opacity=.55+.3*Math.sin(now*4)}}
 const libre=!RACE.on&&!REP.on&&MODO!=='heli'&&!(typeof SG!=='undefined'&&SG.on)&&!(typeof BK!=='undefined'&&BK.on)&&!(typeof GJ!=='undefined'&&GJ.on);
 if(MR.ruta&&MR.fin&&!MR.ficha&&libre&&Math.hypot(MR.fin[0]-P.x,MR.fin[1]-P.y)<(MR.rutaAgua?.45:.32)){MR.ruta=false;if(GPS.on&&!MR.rutaAgua)gpsParar();P.v=0;MR.cerca=true;mrFicha('intro');return}
 if(MR.ruta&&!MR.rutaAgua&&(!GPS.on||!GPS.dest||!/Motos/.test(GPS.dest[0])))MR.ruta=false;
 if(MR.ruta&&MR.rutaAgua&&MODO!=='moto')MR.ruta=false;
 if(d>1.2&&ds>1.2)MR.cerca=false;
 if(!MR.cerca&&!MR.ficha&&libre&&((d<.3&&Math.abs(P.v)<.2&&MODO!=='moto')||(MODO==='moto'&&ds<.35&&Math.abs(P.v)<.25))){MR.cerca=true;if(MR.ruta){if(GPS.on&&!MR.rutaAgua)gpsParar();MR.ruta=false}P.v=0;mrFicha('intro')}}
function mrBoyasTick(now){const B=MR.boyas,M=MR_M4;B.pts.forEach((q,i)=>{MR_V1.set(q[0],MR_WY+.004+Math.sin(now*2.2+i*.7)*.003,q[1]);MR_E.set(Math.sin(now*1.7+i)*.15,0,Math.cos(now*1.3+i)*.15);MR_Q.setFromEuler(MR_E);M.compose(MR_V1,MR_Q,MR_V2.set(1,.85,1));B.im.setMatrixAt(i,M)});B.im.instanceMatrix.needsUpdate=true}
// ---- empezar y terminar
function mrNuevaMoto(mod,col,s,d,nombre,yo){const g=mrMoto(mod,col),sh=mrSombra();MR.G.add(g);MR.G.add(sh);
 const o={g,sh,nombre,yo,s,sTot:s,d,v:0,psi:0,y:mrDeck(s),vy:0,air:false,p:0,r:0,lean:0,pitch:0,lap:0,laps:[],tLap:0,fin:null,caida:null,inv:0,safe:s,turboT:0,nitro:yo?.25:0,nitroOn:false,
  lane:d,vmax:MR_VMAX,ai:{t:0,truco:0},len:g.userData.len,trk:{f:0,b:0,s:0,at:0,arm:{g:0,f:0,l:0,r:0}}};return o}
function mrEmpezar(){if(!driving)return;mrPista();if(!MR.G)mrConstruir();MR.G.visible=true;mrLimpiarMotos();
 MR.modo=MRD.modo;const M=MR.modo,dif=MR_DIF[MRD.dif]||MR_DIF.normal,nI=(window.GTV_OF_INFO&&GTV_OF_INFO.moto.length)||3,miM=(typeof OF_SEL!=='undefined'?OF_SEL.moto:0)||0;
 MR.motos=[];const grid=k=>[MR_S0-.2-Math.floor(k/2)*.3,k%2?.12:-.12];
 const nR=M==='carrera'?5:0;
 for(let k=0;k<nR;k++){const[s,d]=grid(k),R=MR_RIV[k],o=mrNuevaMoto((miM+1+k)%nI,R.c,s,d,R.n,false);o.vmax=MR_VMAX*dif.v*(1.04-k*.02);o.skill=.5+Math.random()*.5;MR.motos.push(o)}
 const[s,d]=M==='carrera'?grid(5):[MR_S0-.2,0];MR.yo=mrNuevaMoto(miM,null,s,d,'Tú',true);MR.motos.push(MR.yo);
 Object.assign(MR,{on:true,t:0,cuenta:3.6,go:false,pip3:0,spl:[],fin:false,finT:0,pts:0,monedas:0,trucos:0,mejorTruco:'',mejorPts:0,saltoMax:0,caidas:0,msgT:0,tLim:M==='trucos'?120:0,roce:0});
 MR.k={l:0,r:0,g:0,f:0,t:0};for(const k in keys)keys[k]=false;P.v=0;MR.prevPie=MODO==='pie'&&persona.visible;if(MR.prevPie)persona.visible=false;if(MR.mk)MR.mk.visible=false;
 for(const c of MR.mon){c.lap=-1;c.t=-99}
 window.MR_ON=true;document.body.classList.add('bkg','mrg');MRH.hidden=false;MR.cam.ini=false;MRD.partidas++;mrGuardar();mrMotor(true);mrMapaPrep();
 const tc=matchMedia('(pointer:coarse)').matches;MRH.querySelector('.tip').textContent=tc?'':'▲ gas · ▼ freno · ◀ ▶ girar · Espacio turbo · en el aire: ▲ ▼ mortales, ◀ ▶ giros · C cámara · R volver al circuito';
 if(M==='trucos'){MR.cuenta=1.2;MR.go=true;MR.yo.v=.3;mrMsg('🤸 ¡Acrobacias!','2 minutos · trucos, monedas y turbos',2)}
 for(const l of MR.luces||[])l.material.color.setHex(0x330000);
 mrHud(true);try{gtvEv('minijuego/motos-'+M,'Motos de agua '+M)}catch(e){}}
function mrLimpiarMotos(){for(const S of MR.spl||[])MR.G.remove(S.g);MR.spl=[];if(MR.est)for(const q of MR.est.P)q.t=9;if(!MR.motos)return;for(const o of MR.motos){MR.G.remove(o.g);MR.G.remove(o.sh);o.g.traverse(q=>{if(q.isMesh&&q.material){for(const m of[].concat(q.material)){try{REFLEJAN.delete(m);FAROMATS.delete(m)}catch(e){}}}});o.sh.geometry.dispose()}MR.motos=[];MR.yo=null}
function mrTerminar(motivo){if(!MR.on)return;MR.on=false;window.MR_ON=false;mrMotor(false);document.body.classList.remove('mrg');
 if(!(typeof BK!=='undefined'&&BK.on)&&!(typeof GJ!=='undefined'&&GJ.on))document.body.classList.remove('bkg');MRH.hidden=true;
 if(MR.prevPie)persona.visible=true;MR.prevPie=false;camInit=false;MR.cerca=true;const yo=MR.yo,M=MR.modo;let gana='',mon=0;
 const completo=motivo==='fin';
 if(M==='carrera'){const orden=mrOrden(),pos=orden.indexOf(yo)+1;
  if(completo){const rec=MRD.carrera==null||yo.fin<MRD.carrera;if(rec)MRD.carrera=yo.fin;if(pos===1)MRD.victorias++;mon=[0,25,15,10,6,4,3][pos]+Math.floor(MR.monedas/10)+Math.floor(MR.pts/2500);
   gana=`🪙 +${mon} monedas`+(rec?' · 🏆 ¡récord de carrera!':'')}
  const tabla=`<table>${orden.map((o,i)=>`<tr class="${o.yo?'yo':''}"><td>${i+1}º</td><td>${o.yo?'🌊 Tú':o.nombre}</td><td style="text-align:right">${o.fin!=null?mrT(o.fin):'Vuelta '+Math.min(3,o.lap+1)}</td></tr>`).join('')}</table>`;
  MR.res={titulo:!completo?'🌊 Carrera abandonada':pos===1?'🥇 ¡Ganas la carrera!':pos<=3?'🏆 ¡Al podio!':'🏁 Carrera terminada',modoN:'Carrera · '+(MR_DIF[MRD.dif]||MR_DIF.normal).n,
   marc:`<div class="p" style="color:#e5302a">${completo?pos+'º':'—'}</div>`,sub:completo?'tiempo '+mrT(yo.fin):'',tabla,lineas:mrLineas(),gana}}
 else if(M==='crono'){if(completo){const rec=MRD.crono==null||yo.fin<MRD.crono;if(rec)MRD.crono=yo.fin;mon=6+(rec?10:0)+Math.floor(MR.monedas/10);gana=`🪙 +${mon} monedas`+(rec?' · 🏆 ¡nuevo récord!':'')}
  MR.res={titulo:completo?'⏱️ ¡Contrarreloj terminada!':'⏱️ Contrarreloj abandonada',modoN:'Contrarreloj',marc:`<div class="p">${completo?mrT(yo.fin):'—'}</div>`,sub:yo.laps.map((t,i)=>`V${i+1} ${mrT(t)}`).join(' · '),lineas:mrLineas(),gana}}
 else{const P_=Math.round(MR.pts+MR.monedas*50);if(completo){const rec=P_>(MRD.trucos||0);if(rec)MRD.trucos=P_;mon=Math.floor(P_/1500);if(mon||rec)gana=(mon?`🪙 +${mon} monedas`:'')+(rec?(mon?' · ':'')+'🏆 ¡nuevo récord!':'')}
  MR.res={titulo:completo?'🤸 ¡Tiempo!':'🤸 Acrobacias abandonadas',modoN:'Acrobacias',marc:`<div class="p" style="color:#e5302a">${P_.toLocaleString('es')}</div>`,sub:`puntos · ${Math.round(MR.pts).toLocaleString('es')} de trucos + ${MR.monedas} monedas × 50`,lineas:mrLineas(),gana}}
 if(mon)try{taxiMon(mon)}catch(e){}
 mrLimpiarMotos();mrGuardar();if(motivo!=='salir')mrFicha('fin')}
function mrLineas(){const L=[['🪙',`Monedas recogidas: ${MR.monedas}`],['🤸',`Trucos: ${MR.trucos}`+(MR.mejorTruco?` · el mejor, ${MR.mejorTruco} (${MR.mejorPts.toLocaleString('es')})`:'')],['🛫',`Salto más largo: ${Math.round(MR.saltoMax/MRK*MR_KMH)} m`]];
 if(MR.yo&&MR.yo.laps.length){const b=Math.min(...MR.yo.laps);L.unshift(['⏱️',`Mejor vuelta: ${mrT(b)}`])}if(MR.caidas)L.push(['💦',`Vuelcos: ${MR.caidas}`]);return L}
window.motosSalir=()=>{mrTerminar('salir');MRF.hidden=true;MR.ficha=false};
window.motosT={st:()=>MR,datos:()=>MRD,ir:()=>motosIr(),empezar:m=>{if(m)MRD.modo=m;mrEmpezar()},fin:()=>mrTerminar('menu'),ficha:()=>mrFicha('intro'),pista:()=>mrPista(),deck:s=>mrDeck(s),
 aqui:()=>{if(!driving)setDrive(true,'motoc');Object.assign(P,{x:28.62,y:61.5,v:0});P.z=groundY(P.x,P.y);camInit=false},auto:on=>{window.__MR_AUTO=on},paso:dt=>mrUpdate(dt)};
function mrOrden(){return[...MR.motos].sort((a,b)=>(a.fin!=null&&b.fin!=null)?a.fin-b.fin:a.fin!=null?-1:b.fin!=null?1:b.sTot-a.sTot)}
function mrMsg(t,s='',d=1.2){const m=MRH.querySelector('.msg');m.innerHTML=t+(s?`<small>${s}</small>`:'');m.classList.remove('on');void m.offsetWidth;m.classList.add('on');MR.msgT=d}
// ---- física: (s, d) sobre la pista, ψ ángulo con la pista; en el aire, tiro parabólico
function mrVert(o,h,sd){// avanza s; devuelve 'aire', 'aterriza' o ''
 const s1=o.s+sd,dk=mrDeck(s1,o.d);
 if(!o.air){const vyb=o.vy-MR_G*h,vyd=o.vh*mrPend(s1,o.d);if(vyb>vyd+.0005||dk<o.y-.012){o.air=true;o.s=s1;o.y=Math.max(o.y+o.vy*h-.5*MR_G*h*h,dk);o.vy=vyb;o.airT=0;return'aire'}
  o.s=s1;o.y=dk;o.vy=vyd;return''}
 o.s=s1;o.y+=o.vy*h;o.vy-=MR_G*h;o.airT+=h;
 if(o.y<=dk){o.y=dk;o.air=false;return'aterriza'}
 return''}
function mrPaso(o,h,ent){const p=mrAt(o.s),k=p.k;
 if(o.caida){o.caida.t+=h;const C=o.caida;o.v=Math.max(0,o.v-h*1.6);o.s+=o.v*h;o.sTot+=o.v*h;o.y=MR_WY;if(C.t>(C.tipo==='reset'?.35:1.4))mrRespawn(o);return}
 const vm=(o.turboT>0||o.nitroOn)?MR_VTUR:o.vmax;
 if(!o.air){if(ent.g)o.v+=(MR_ACC*Math.pow(Math.max(0,1-o.v/vm),.6)+.03+(o.turboT>0||o.nitroOn?.45:0))*h;else o.v-=.16*h;
  if(ent.f)o.v-=1.0*h;if(o.v>vm)o.v-=(o.v-vm)*1.6*h;o.v=Math.max(0,o.v);
  const mY=Math.min(2.6,MR_GRIP/Math.max(o.v,.25));let yr=ent.yr!=null?Math.max(-mY,Math.min(mY,ent.yr)):ent.st*mY-o.psi*(ent.st?.25:1.1);o.yaw=yr;o.psi+=(yr-k*o.v*Math.cos(o.psi)/(1-k*o.d))*h}
 else{o.v-=.02*h;o.yaw=0;o.psi-=k*o.v*Math.cos(o.psi)/(1-k*o.d)*h*.25}   // en el aire, el circuito «tira» un poco de la moto (arcade)
 o.psi=Math.max(-1,Math.min(1,o.psi));
 const sd=o.v*Math.cos(o.psi)/(1-k*o.d)*h;o.vh=o.v*Math.cos(o.psi);o.d+=o.v*Math.sin(o.psi)*h;
 const half=MR_W/2-.035;if(Math.abs(o.d)>half){const imp=Math.abs(Math.sin(o.psi));o.d=Math.sign(o.d)*half;o.psi=-o.psi*.3;if(!o.air){o.v*=1-Math.min(.35,imp*.8+.012*h*60);if(o.yo&&(MR.boyaT||0)<=0){MR.boyaT=.35;MR.roce=.15;mrSnd('boya',.5+imp)}}}
 const s0=o.s,r=mrVert(o,h,sd);o.sTot+=o.s-s0;if(o.yo)MR.boyaT=(MR.boyaT||0)-h;
 if(r==='aire'){o.trk={f:0,b:0,s:0,at:0,ok:o.vy>.15,arm:{g:!ent.g,f:!ent.f,l:!ent.l,r:!ent.r}};o.p=0;o.r=0;o.pitch0=Math.atan(mrPend(o.s-.02,o.d));o.saltoS=o.sTot}
 else if(r==='aterriza')mrAterriza(o);
 if(!o.air&&!o.caida){const z=mrZonaSalto(o.s);if(!z){o.safe=o.s;o.safeD=o.d}}
 // turbos y monedas
 if(!o.air)for(const[ts,td]of MR_TURBOS){const ds=mrWrap(o.s-ts);if(ds<.3&&Math.abs(o.d-td)<.08){if(o.turboT<.9){o.v=Math.max(o.v,MR_VMAX*1.12);if(o.yo){mrSnd('turbo');mrMsg('🔥 ¡Turbo!','',.6)}}o.turboT=1.3}}
 if(o.yo&&MR.mon){const now=MR.t;for(const c of MR.mon){if(MR.modo==='trucos'?now-c.t<20:c.lap>=o.lap)continue;const ds=Math.abs(mrWrap(o.s-c.s+MR.T.L/2)-MR.T.L/2);if(ds<.05&&Math.abs(o.d-c.d)<.055&&Math.abs(o.y+.03-c.y)<.07){c.lap=o.lap;c.t=now;MR.monedas++;o.nitro=Math.min(1,o.nitro+.02);mrSnd('moneda',.8)}}}
 o.turboT=Math.max(0,o.turboT-h)}
// en el aire: trucos (solo cuentan las teclas pulsadas después de despegar) y, sin tocar nada, la moto termina la vuelta que lleva
function mrTrucos(o,h,ent){if(!o.air||o.caida||!o.trk.ok)return;   // en los baches no hay tiempo para trucos
const T=o.trk,A=T.arm;for(const k of['g','f','l','r'])if(!ent[k])A[k]=1;
 const TAU=2*Math.PI,meta=x=>{const q=Math.abs(x)/TAU,k=Math.floor(q+1e-6);return Math.sign(x)*TAU*(q-k>.25?k+1:k)},RF=TAU/.8,RS=TAU/.72,fl=(A.g&&ent.g?-1:0)+(A.f&&ent.f?1:0),sp=(A.r&&ent.r?1:0)-(A.l&&ent.l?1:0);
 if(fl)o.p+=fl*RF*h;else{const tg=meta(o.p),dd=tg-o.p;o.p+=Math.sign(dd)*Math.min(Math.abs(dd),RF*h)}
 if(sp)o.r+=sp*RS*h;else{const tg=meta(o.r),dd=tg-o.r;o.r+=Math.sign(dd)*Math.min(Math.abs(dd),RS*h)}
 const nf=Math.floor(Math.abs(o.p)/(2*Math.PI)+.0001),ns=Math.floor(Math.abs(o.r)/(2*Math.PI)+.0001),nfx=o.p<0?'f':'b';
 if(nf>T.f+T.b){if(nfx==='f')T.f++;else T.b++;if(o.yo)mrMsg(nfx==='f'?'Mortal adelante':'Mortal atrás','',.7)}if(ns>T.s){T.s=ns;if(o.yo)mrMsg(ns*360+'°','',.6)}}
function mrNombreTruco(T){const p=[];const f=(n,a,b)=>n===1?a:n===2?'Doble '+b:n===3?'Triple '+b:n+'× '+b;
 if(T.b)p.push(f(T.b,'Mortal atrás','mortal atrás'));if(T.f)p.push(f(T.f,'Mortal adelante','mortal adelante'));if(T.s)p.push(T.s*360+'');return p.join(' + ')}
function mrAterriza(o){const pn=o.p-2*Math.PI*Math.round(o.p/(2*Math.PI)),rn=o.r-2*Math.PI*Math.round(o.r/(2*Math.PI)),T=o.trk,lejos=o.sTot-(o.saltoS||o.sTot);
 if(Math.abs(pn)>.62||Math.abs(rn)>.7){mrCaer(o,'golpe');return}
 o.p=0;o.r=0;o.vy=o.vh*mrPend(o.s,o.d);if(o.airT>.5){o.v*=.96;if(o.g.visible&&(o.yo||mrCerca(o))){mrSalpica(o,Math.min(1.6,.6+o.airT*.4));if(!o.yo)mrSnd('agua',.3)}}
 if(!o.yo){return}
 MR.cam.sh=Math.min(.5,o.airT*.3);if(o.airT>.3)mrSnd('agua',.5+Math.min(.6,o.airT*.3));MR.saltoMax=Math.max(MR.saltoMax,lejos);
 const n=T.f+T.b+T.s;if(n){const pts=Math.round(((T.f+T.b)*600+T.s*350+o.airT*120)*((T.f||T.b)&&T.s?1.5:1)*(n>2?1.25:1)/10)*10,nom=mrNombreTruco(T),limpio=Math.abs(pn)<.2&&Math.abs(rn)<.25;
  const tot=limpio?Math.round(pts*1.2/10)*10:pts;MR.pts+=tot;MR.trucos+=n;if(tot>MR.mejorPts){MR.mejorPts=tot;MR.mejorTruco=nom}o.nitro=Math.min(1,o.nitro+.3*(T.f+T.b)+.2*T.s+.08*o.airT);
  mrSnd('truco');mrMsg('🤸 '+nom,(limpio?'¡Aterrizaje perfecto! ':'')+'+'+tot.toLocaleString('es'),1.6)}
 else if(o.airT>1.1)mrMsg('🛫 '+Math.round(lejos/MRK*MR_KMH)+' m','',.8)}
function mrCaer(o,tipo){if(o.caida)return;o.caida={t:0,tipo};o.air=false;o.y=MR_WY;if(tipo==='golpe'&&o.g.visible&&(o.yo||mrCerca(o))){mrSalpica(o,1.4);mrSnd('agua',o.yo?1:.4)}
 if(o.yo&&tipo!=='reset'){MR.caidas++;mrMsg('💦 ¡Volcaste!','hay que caer recto al agua',1.4)}}
function mrSalpica(o,k=1){if(!MR.G)return;if(espGolpe(o.wx||0,o.wz||0,k,Math.cos(o.phi||0)*(o.v||0),Math.sin(o.phi||0)*(o.v||0)))return;const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false}),gs=new THREE.SphereGeometry(.008,6,4),P_=[];
 for(let i=0;i<20;i++){const q=new THREE.Mesh(gs,m),a=Math.random()*6.283,rr=(.05+Math.random()*.2)*k;q.userData.v=[Math.cos(a)*rr,(.25+Math.random()*.35)*k,Math.sin(a)*rr];g.add(q);P_.push(q)}
 const ring=new THREE.Mesh(new THREE.RingGeometry(.02,.032,24),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;g.add(ring);
 g.position.set(o.wx||0,MR_WY,o.wz||0);MR.G.add(g);(MR.spl=MR.spl||[]).push({g,P:P_,ring,m,t:0,gs})}
function mrSplTick(dt){const L=MR.spl||[];for(let i=L.length-1;i>=0;i--){const S=L[i];S.t+=dt;for(const q of S.P){const v=q.userData.v;q.position.x+=v[0]*dt;q.position.y+=v[1]*dt;q.position.z+=v[2]*dt;v[1]-=.9*dt;if(q.position.y<0)q.visible=false}
  S.ring.scale.setScalar(1+S.t*5);S.ring.material.opacity=Math.max(0,.8-S.t*.6);S.m.opacity=Math.max(0,.9-S.t*.6);
  if(S.t>1.4){MR.G.remove(S.g);S.gs.dispose();S.ring.geometry.dispose();S.ring.material.dispose();S.m.dispose();L.splice(i,1)}}}
const mrCerca=o=>MR.yo&&Math.abs(o.sTot-MR.yo.sTot)<4;
function mrRespawn(o){const z=mrZonaSalto(o.s);let s=o.caida.tipo==='reset'?o.safe-.05:z?o.safe-.1:o.s;const ds=mrWrap(o.s-s+MR.T.L/2)-MR.T.L/2;o.sTot-=ds;o.s=s;o.d=z?(o.safeD||0):Math.max(-.15,Math.min(.15,o.d));o.psi=0;o.v=o.yo?.3:.4;o.y=MR_WY;o.vy=0;o.air=false;o.p=o.r=0;o.caida=null;o.inv=1.5;o.turboT=0}
// ---- rivales: línea de carrera, velocidad según la curva de delante y un poco de goma con el jugador
function mrIA(o,h){const A=o.ai;let vl=o.vmax;for(let q=.15;q<=1.2;q+=.21){const k=Math.abs(mrAt(o.s+q).k);if(k>.05)vl=Math.min(vl,Math.sqrt(MR_GRIP*.95/k)*(1+q*.25))}
 const z=mrZonaSalto(o.s+.9);if(z)vl=Math.max(vl,.72);const rmp=MR_F.find(f=>(f.t==='salto'||f.t==='mesa')&&mrWrap(f.s-o.s)<1.4);
 let band=1;if(MR.yo&&MR.modo==='carrera'){const df=MR.yo.sTot-o.sTot;band=1+Math.max(-.07,Math.min(.1,df*.035))}
 const tgt=vl*band,g=o.v<tgt-.01,f=o.v>tgt+.08;
 // carril: el suyo, hacia dentro en las curvas y apartándose del que tiene delante
 const kk=mrAt(o.s+.4).k;let dt_=o.lane*.6+Math.sign(kk)*Math.min(.1,Math.abs(kk)*.35);
 for(const q of MR.motos){if(q===o||q.caida)continue;const ds=q.sTot-o.sTot;if(ds>0&&ds<.35&&Math.abs(q.d-o.d)<.07)dt_=q.d+(q.d>0?-.1:.1)}
 if(rmp){if(A.rmp!==rmp){A.rmp=rmp;A.va=Math.random()<.35+.5*(o.skill||.6)}dt_=A.va?Math.max(-rmp.w/2+.04,Math.min(rmp.w/2-.04,o.lane*.3)):(o.lane>=0?1:-1)*(rmp.w/2+.07)}dt_=Math.max(-.2,Math.min(.2,dt_));const want=Math.max(-.35,Math.min(.35,Math.atan2((dt_-o.d)*2.2,Math.max(.2,o.v)))),k0=mrAt(o.s).k;
 const ent={g,f,st:0,yr:k0*o.v*Math.cos(o.psi)/(1-k0*o.d)+(want-o.psi)*4,l:0,r:0};mrPaso(o,h,ent);
 // en los saltos grandes, algún rival hace un giro o un mortal
 if(o.air&&!o.caida){if(!A.truco&&o.vy>.25&&Math.random()<o.skill*.5)A.truco=Math.random()<.5?'s':'b';if(A.truco==='s'&&o.r<2*Math.PI)o.r=Math.min(2*Math.PI,o.r+h*2*Math.PI/.75);if(A.truco==='b'&&o.p<2*Math.PI)o.p=Math.min(2*Math.PI,o.p+h*2*Math.PI/.85)}else A.truco=0}
function mrChoques(){const M=MR.motos;for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const a=M[i],b=M[j];if(a.caida||b.caida||a.inv>0||b.inv>0||Math.abs(a.y-b.y)>.04)continue;
  const ds=b.sTot-a.sTot,dd=b.d-a.d,L=(a.len+b.len)*.42;if(Math.abs(ds)<L&&Math.abs(dd)<.05){const push=(.05-Math.abs(dd))*.5*(dd>=0?1:-1);a.d-=push;b.d+=push;
   const tras=ds>0?a:b;tras.v*=.985;if(a.yo||b.yo){MR.roce=.12;if(Math.random()<.1)mrSnd('roce',.5)}}}}
// ---- vueltas, meta y orden
function mrVueltas(o){const prog=o.sTot-MR_S0,lap=Math.floor(prog/MR.T.L);if(lap>o.lap&&prog>0){o.lap=lap;const t=MR.t-o.tLap;o.tLap=MR.t;if(lap>=1){o.laps.push(t);
   if(o.yo){const rec=MRD.vuelta==null||t<MRD.vuelta;if(rec&&MR.modo!=='trucos')MRD.vuelta=t;if(MR.modo!=='trucos'){mrSnd('vuelta');if(lap<3)mrMsg(lap===2?'🏁 ¡Última vuelta!':'Vuelta '+(lap+1)+' / 3',mrT(t)+(rec?' · 🏆 récord':''),1.8)}}}
  if(lap>=3&&o.fin==null&&MR.modo!=='trucos'){o.fin=MR.t;if(o.yo){MR.fin=true;MR.finT=0;const pos=mrOrden().indexOf(o)+1;mrSnd('aplauso');mrMsg('🏁 ¡META!',MR.modo==='carrera'?pos+'º · '+mrT(o.fin):mrT(o.fin),3)}}}}
// ---- cámara y dibujo
function mrPose(o){const p=mrAt(o.s),x=p.x-p.tz*o.d,z=p.z+p.tx*o.d,th=Math.atan2(p.tz,p.tx);o.wx=x;o.wz=z;o.phi=th+o.psi;
 const tl=o.air?Math.atan2(o.vy,Math.max(.05,o.vh))*.65+(o.pitch0||0)*.35:Math.atan(mrPend(o.s));o.pitch+=(tl-o.pitch)*.35;
 const lean=o.air?0:Math.max(-.6,Math.min(.6,o.v*(o.yaw||0)*.5));o.lean+=(lean-o.lean)*.15;
 const tw=MR.t*3+(o.ph||(o.ph=Math.random()*6)),sobre=!o.air&&o.y<MR_WY+.003,bob=sobre?Math.sin(tw)*.0025:0,proa=sobre?Math.min(.12,o.v*.12)+Math.sin(tw*1.3)*.02:0;
 let rx=o.lean+(sobre?Math.sin(tw*.8)*.03:0),ry=-(o.phi+o.r),rz=o.pitch+o.p+proa;if(o.caida&&o.caida.tipo==='golpe'){const t=Math.min(1,o.caida.t*2);rx+=t*2.6;rz=Math.sin(o.caida.t*4)*.15}
 o.g.position.set(x,o.y-.004+bob,z);
 if(sobre&&o.v>.08&&!o.caida&&(o.yo||mrCerca(o))){const bk=o.len*.45,ex=x-Math.cos(o.phi)*bk,ez=z-Math.sin(o.phi)*bk;if(!o.est||Math.hypot(ex-o.est[0],ez-o.est[1])>.014){o.est=[ex,ez];mrEstela(ex,ez,-o.phi,.016+o.v*.014)}}o.g.rotation.set(rx,ry,rz);o.g.visible=!(o.inv>0&&Math.floor(o.inv*10)%2===0);
 const dk=mrDeck(o.s,o.d);o.sh.visible=!o.caida&&o.y>dk+.006;o.sh.position.set(x,dk+.002,z);o.sh.rotation.set(-Math.PI/2,0,-o.phi);const hh=Math.max(0,o.y-dk);o.sh.scale.set(o.len*.55*(1+hh*2),.022,1);o.sh.material.opacity=.35/(1+hh*8);
 const fl=o.g.userData.fl;if(fl){const tb=o.turboT>0||o.nitroOn;fl.visible=ESPA.off&&sobre&&o.v>.15&&!o.caida;if(fl.visible){const k=Math.min(1.4,o.v*1.1)*(tb?1.5:1);fl.scale.set(1,k*(.85+Math.random()*.3),1);fl.material.color.setHex(tb?0x8ff4ff:0xeaf8ff)}}}
function mrCamara(dt){const o=MR.yo,C=MR.cam,m=v=>v;if(!o)return;
 let hx=Math.cos(o.phi),hz=Math.sin(o.phi);if(o.caida){[hx,hz]=C.hd}if(!C.ini)C.hd=[hx,hz];C.hd=[C.hd[0]+(hx-C.hd[0])*Math.min(1,dt*4),C.hd[1]+(hz-C.hd[1])*Math.min(1,dt*4)];const l=Math.hypot(...C.hd)||1,dx=C.hd[0]/l,dz=C.hd[1]/l;
 const lj=C.lejos?1:.7,back=(.3+o.v*.06)*lj,up=(.1+(o.air?.03:0))*lj,wp=new THREE.Vector3(o.wx-dx*back,Math.max(o.y,MR_H0)+up,o.wz-dz*back),wl=new THREE.Vector3(o.wx+dx*.22,o.y+.03,o.wz+dz*.22);
 wp.y=Math.max(wp.y,MR_WY+.04);if(!C.ini){C.p.copy(wp);C.l.copy(wl);C.ini=true}else{C.p.lerp(wp,Math.min(1,dt*7));C.l.lerp(wl,Math.min(1,dt*10))}
 const sh=(C.sh||0)+(MR.roce>0?.15:0)+((o.turboT>0||o.nitroOn)?.05:0);C.sh=Math.max(0,(C.sh||0)-dt*1.5);
 pcam.position.copy(C.p);if(sh>0){pcam.position.x+=(Math.random()-.5)*.006*sh;pcam.position.y+=(Math.random()-.5)*.006*sh}pcam.lookAt(C.l);
 const fov=(cv.clientWidth<cv.clientHeight?78:62)+Math.min(14,o.v*10)+((o.turboT>0||o.nitroOn)?6:0);pcam.fov+=(fov-pcam.fov)*Math.min(1,dt*4);pcam.updateProjectionMatrix();
 {const Wt=TIEMPO.W;FOG.far=36*(1-.7*Wt.fog)*(1-.3*Wt.rain);FOG.near=8*(1-.85*Wt.fog)}}
// ---- HUD: marcador, información, velocidad, turbo y minimapa del circuito
function mrMapaPrep(){const T=mrPista();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<T.n;i++){x0=Math.min(x0,T.X[i]);x1=Math.max(x1,T.X[i]);z0=Math.min(z0,T.Z[i]);z1=Math.max(z1,T.Z[i])}
 const s=260/Math.max(x1-x0,z1-z0);MR.mp={s,ox:150-(x0+x1)/2*s,oz:150-(z0+z1)/2*s}}
function mrHud(todo){const o=MR.yo;if(!o)return;const M=MR.modo,q=MRH;
 if(todo||MR.hudT<=0){MR.hudT=.12;const orden=mrOrden(),pos=orden.indexOf(o)+1,lap=Math.min(3,Math.max(1,o.lap+1));
  q.querySelector('.mar').innerHTML=M==='carrera'?`<div class="po"><small>PUESTO</small><b>${pos}º<span style="font-size:12px;opacity:.7">/${MR.motos.length}</span></b></div><div><small>VUELTA</small><b>${lap}/3</b></div><div><small>TIEMPO</small><b>${mrT(MR.go?MR.t:0)}</b></div>`
   :M==='crono'?`<div class="po"><small>CONTRARRELOJ</small><b>⏱️</b></div><div><small>VUELTA</small><b>${lap}/3</b></div><div><small>TIEMPO</small><b>${mrT(MR.go?MR.t:0)}</b></div>`
   :`<div class="po"><small>ACROBACIAS</small><b>🤸</b></div><div><small>PUNTOS</small><b>${Math.round(MR.pts+MR.monedas*50).toLocaleString('es')}</b></div><div><small>QUEDAN</small><b>${Math.max(0,Math.ceil(MR.tLim-MR.t))} s</b></div>`;
  const ml=o.laps.length?Math.min(...o.laps):null;
  q.querySelector('.inf').innerHTML=(M!=='trucos'?`⏱️ Vuelta <b>${mrT(MR.go?MR.t-o.tLap:0)}</b><br>🏆 Mejor <b>${mrT(ml)}</b><br>`:'')+`🪙 <b>${MR.monedas}</b> · 🤸 <b>${MR.trucos}</b>`;
  // minimapa
  const c=q.querySelector('canvas.mapa'),g=c.getContext('2d'),T=MR.T,mp=MR.mp;g.clearRect(0,0,300,300);g.lineCap='round';g.lineJoin='round';
  g.beginPath();for(let i=0;i<=T.n;i+=4){const j=i%T.n;const X=T.X[j]*mp.s+mp.ox,Y=T.Z[j]*mp.s+mp.oz;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=14;g.stroke();g.strokeStyle='#3a3f4a';g.lineWidth=9;g.stroke();
  {const p=mrAt(MR_S0);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo((p.x-p.tz*.25)*mp.s+mp.ox,(p.z+p.tx*.25)*mp.s+mp.oz);g.lineTo((p.x+p.tz*.25)*mp.s+mp.ox,(p.z-p.tx*.25)*mp.s+mp.oz);g.stroke()}
  for(const f of MR_F){if(f.t!=='salto')continue;const p=mrAt(f.s+f.up);g.fillStyle='#ffc21a';g.beginPath();g.arc(p.x*mp.s+mp.ox,p.z*mp.s+mp.oz,6,0,7);g.fill()}
  for(const m of MR.motos){if(m===o)continue;g.fillStyle='#'+(MR_RIV[MR.motos.indexOf(m)]||{c:0xffffff}).c.toString(16).padStart(6,'0');g.beginPath();g.arc(m.wx*mp.s+mp.ox,m.wz*mp.s+mp.oz,8,0,7);g.fill()}
  g.fillStyle='#e5302a';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(o.wx*mp.s+mp.ox,o.wz*mp.s+mp.oz,10,0,7);g.fill();g.stroke()}
 q.querySelector('.kmh').textContent=Math.round(o.v/MRK*3.6*MR_KMH);const tb=q.querySelector('.tb');tb.querySelector('i').style.width=Math.round(o.nitro*100)+'%';tb.classList.toggle('on',o.nitroOn||o.turboT>0)}
// ---- cada fotograma jugando
function mrUpdate(dt){dt=Math.min(dt,.05);const o=MR.yo;if(!o)return;MR.hudT=(MR.hudT||0)-dt;
 if(MR.msgT>0){MR.msgT-=dt;if(MR.msgT<=0)MRH.querySelector('.msg').classList.remove('on')}
 const cta=MRH.querySelector('.cta');
 if(!MR.go){const c0=MR.pip3?Math.ceil(MR.cuenta-.6):4;MR.pip3=1;MR.cuenta-=dt;const c1=Math.ceil(MR.cuenta-.6);if(c1!==c0&&c1>=1&&c1<=3){mrSnd('pip');const n={3:2,2:4,1:5}[c1];(MR.luces||[]).forEach((l,i)=>l.material.color.setHex(i<n?0xff2a1a:0x330000))}
  cta.textContent=MR.cuenta>.6&&MR.cuenta<3.6?Math.ceil(MR.cuenta-.6):'';if(MR.cuenta<=.6){MR.go=true;MR.t=0;cta.textContent='¡YA!';mrSnd('ya');(MR.luces||[]).forEach(l=>l.material.color.setHex(0x2aff5a));setTimeout(()=>{if(cta.textContent==='¡YA!')cta.textContent=''},800);
   if(MR.k.g||MR.padG>.5){o.turboT=.8;mrMsg('🚀 ¡Salida perfecta!','',1)}}}
 const tecla=(k,pad)=>MR.k[k]||pad;
 const ent={g:tecla('g',MR.padG>.4||MR.padY<-.5&&o.air),f:tecla('f',MR.padF>.4||MR.padY>.5&&o.air),l:tecla('l',MR.padX<-.4),r:tecla('r',MR.padX>.4),st:0};
 ent.st=Math.max(-1,Math.min(1,(ent.r?1:0)-(ent.l?1:0)+(Math.abs(MR.padX)>.4?0:MR.padX)));MR.inG=ent.g;
 const tb=MR.k.t||MR.padT;o.nitroOn=MR.go&&!o.air&&!o.caida&&tb&&o.nitro>0&&!MR.fin;if(o.nitroOn){o.nitro=Math.max(0,o.nitro-dt*.35);if(!MR.nitroSnd){MR.nitroSnd=1;mrSnd('turbo',.7)}}else MR.nitroSnd=0;
 if(MR.go){MR.t+=dt;const n=3,h=dt/n;const yoEnt=MR.fin?{g:false,f:o.v>.4,st:0,l:0,r:0}:ent;
  for(let i=0;i<n;i++){if(window.__MR_AUTO&&!MR.fin){mrIA(o,h);mrTrucos(o,h,{g:MR.k.g,f:MR.k.f,l:MR.k.l,r:MR.k.r})}else{mrPaso(o,h,yoEnt);mrTrucos(o,h,yoEnt)}for(const m of MR.motos)if(m!==o)mrIA(m,h);mrChoques()}
  for(const m of MR.motos){m.inv=Math.max(0,m.inv-dt);if(m.air)m.airT2=(m.airT2||0)+dt;mrVueltas(m)}
  if(MR.modo==='trucos'&&MR.t>=MR.tLim&&!MR.fin){MR.fin=true;MR.finT=0;mrSnd('aplauso');mrMsg('⏱️ ¡Tiempo!',Math.round(MR.pts+MR.monedas*50).toLocaleString('es')+' puntos',2.5)}
  if(MR.fin){MR.finT+=dt;if(MR.finT>3.2){mrTerminar('fin');return}}}
 MR.roce=Math.max(0,MR.roce-dt);mrSplTick(dt);mrEstelaTick(dt);if(MR.boyas)mrBoyasTick(MR.t);
 for(const m of MR.motos)mrPose(m);
 if(MR.turboMat)MR.turboMat.offset.y=-(performance.now()/1000*1.6%1);mrMonedasPinta(MR.t);
 mrMotorTick(o);mrCamara(dt);mrHud(false)}
// ---------- fin de motosria.js
