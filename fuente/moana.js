// ---------- Moaña: Alameda, porto deportivo e esculturas do paseo (moana.js) ----------
// Lo que un vecino reconoce, puesto en su sitio de OpenStreetMap (© colaboradores, ODbL) y con Street View (sep 2026) y la ortofoto del IGN
// como referencia; toda la geometría y las texturas son propias:
// · el Palco de Música da Alameda: cubierta redonda sobre pies de madera, con su escenario y el mural del fondo;
// · el Concello: bajo blanco con soportales, planta de cristal azulado y cubierta oscura a cuatro aguas; el caballo de bronce del parque;
// · las esculturas del paseo: O Fisgón en la punta del espigón, el Bufón (el choco xigante), A Balea Anduriña do Con, Peixes e Luras,
//   el Monumento ao Mariñeiro e ao Emigrante y el can e o gato do Pontillón;
// · el porto deportivo: unas 300 lanchas, motoras y veleros amarrados a los cuatro pantalanes, que se mecen, y los dedos de amarre;
// · el banco corrido de madera mirando a la ría.
// El casco, las casas y el suelo van en baionanucleo.js (moana_casco.json y moana_nucleo.json). ?moana=0 lo quita. Estado en window.__MOA.
const MOA={on:!/[?&]moana=0/.test(location.search)&&!window.__MOANA_OFF,root:null,t:0};window.__MOA=MOA;
const MOA_PAN=[[76.62,-32.60,75.74,-30.80],[77.06,-32.55,76.15,-30.72],[77.60,-32.48,76.65,-30.60],[78.15,-32.36,77.19,-30.38]];   // pantalanes: punta y arranque
function moaChk(){if(!MOA.on||typeof ZROOTS==='undefined'||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='moana'&&q.root.parent);if(!z||MOA.root===z.root)return;
 const B=window.__BNU&&BNU.z&&BNU.z['moana_nucleo.json'];if(window.__BNU_ON&&!(B&&(B.err||(B.G&&B.G.parent===z.root))))return;   // después de las casas
 MOA.root=z.root;try{moaCrea(z.root)}catch(e){console.warn('moana',e);MOA.err=String(e)+' '+String(e.stack).slice(0,500)}}
function moaCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='moana_sitios';G.userData.plano=1;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o)),P=new Map(),S=new Map();
 const mete=(m,g,sol)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(k==='uv'&&m.map))g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();const Q=sol?S:P;if(!Q.has(m))Q.set(m,[]);Q.get(m).push(g)};
 const suelo=(x,z)=>{const y=sueloRap(x,z);return y==null?0:y};
 const PI=Math.PI,E=1/80,V=.021;                    // metros a unidades: en planta y en alto (las alturas del juego van algo estiradas)
 const GRA=M(0xa9a294),GRC=M(0xc4bdae),GRO=M(0x817a6d),MAD=M(0x8a6742),MAD2=M(0x6b4d31),BLA=M(0xf1efe8,{roughness:.75}),HIE=M(0x2a2d31,{roughness:.5,metalness:.5}),BRO=M(0x3d3a33,{roughness:.45,metalness:.6}),ZIN=M(0x8f9a98,{roughness:.6,metalness:.3}),PIZ=M(0x3b424a,{roughness:.6}),CRI=M(0x3f6f8e,{roughness:.12,metalness:.35}),HOR=M(0xb9b6ac,{roughness:.85}),NEG=M(0x17181a,{roughness:.3});
 // sitio local: u, v en metros (girado an), alto en metros
 const sitio=(x,z,an,y=suelo(x,z),e=1)=>{const c=Math.cos(an),s=Math.sin(an),m4=new THREE.Matrix4().makeRotationY(-an).setPosition(x,y,z);
  const pon=(m,g,sol)=>{g.applyMatrix4(m4);g.computeVertexNormals();mete(m,g,sol)},es=(g,a=1,b=1)=>{g.scale(E*e*a,V*e,E*e*b);return g};
  return{caja:(m,a,h,b,u=0,v=0,y0=0,g_=0,sol=false)=>{const g=new THREE.BoxGeometry(a,h,b);g.translate(0,h/2,0);if(g_)g.rotateY(-g_);g.translate(u,y0,v);pon(m,es(g),sol)},
   cil:(m,r0,r1,h,u=0,v=0,y0=0,n=10,sol=false)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n);g.translate(u,y0+h/2,v);pon(m,es(g),sol)},
   bola:(m,rx,ry,rz,u,v,y0,n=12,rz_=0)=>{const g=new THREE.SphereGeometry(1,n,Math.max(6,n>>1));g.scale(rx,ry,rz);if(rz_)g.rotateZ(rz_);g.translate(u,y0,v);pon(m,es(g))},
   // palo de A a B (u, alto, v) con radio en cada punta
   palo:(m,A,B,r0,r1=r0,n=7)=>{const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),d=b.clone().sub(a),g=new THREE.CylinderGeometry(r1,r0,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);pon(m,es(g))},
   tubo:(m,Q,r,n=18,rf=null)=>{const cu=new THREE.CatmullRomCurve3(Q.map(q=>new THREE.Vector3(...q))),g=new THREE.TubeGeometry(cu,n,r,7);if(rf){const p=g.attributes.position;for(let i=0;i<=n;i++){const c_=cu.getPointAt(i/n),k=rf(i/n);for(let j=0;j<=7;j++){const q=i*8+j;p.setXYZ(q,c_.x+(p.getX(q)-c_.x)*k,c_.y+(p.getY(q)-c_.y)*k,c_.z+(p.getZ(q)-c_.z)*k)}}}pon(m,es(g))},
   geo:(m,g,sol)=>pon(m,es(g),sol)}};
 // ---- 0. la losa de la explanada y del paseo (moana_hornear.py): placas claras de granito con sus juntas
 {const D=window.__BNU&&BNU.z&&BNU.z['moana_nucleo.json']&&BNU.z['moana_nucleo.json'].datos,Q=D&&D.losaAl;if(Q&&Q.length){const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=196+((i*37+j*53+i*j*11)%26);g.fillStyle=`rgb(${v},${v-6},${v-18})`;g.fillRect(i*64,j*64,64,64);g.strokeStyle='rgba(90,82,68,.5)';g.lineWidth=2;g.strokeRect(i*64,j*64,64,64)}for(let i=0;i<900;i++){g.fillStyle=i%2?'rgba(255,255,255,.1)':'rgba(60,54,44,.1)';g.fillRect((i*97)%256,(i*57)%256,2,2)}
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=8;const LO=new THREE.MeshStandardMaterial({map:tx,roughness:.9,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),p=[],n=[],u=[];
  for(const q of Q){const V2=[];for(let i=0;i<q.length;i+=3)V2.push(new THREE.Vector2(q[i],q[i+1]));for(const f of THREE.ShapeUtils.triangulateShape(V2,[])){const[a,b,c]=f,A=V2[a],B=V2[b],C=V2[c],cr=(B.y-A.y)*(C.x-A.x)-(B.x-A.x)*(C.y-A.y);for(const k of cr>=0?[a,b,c]:[a,c,b]){p.push(q[3*k],q[3*k+2]+.0042,q[3*k+1]);n.push(0,1,0);u.push(q[3*k]/.1,q[3*k+1]/.1)}}}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const mm=new THREE.Mesh(ge,LO);mm.name='losa_moana';mm.userData.plano=1;mm.receiveShadow=true;G.add(mm);MOA.losa=p.length/9}}
 // ---- 1. Palco de Música da Alameda (20 m de ancho en la ortofoto)
 {const x=75.611,z=-35.041,L=sitio(x,z,0),k=.62;   // el mapa del juego está más encogido de norte a sur
  const disco=(m,r0,r1,h,y0,n=40,sol=false)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n);g.scale(1,1,k);g.translate(0,y0+h/2,0);L.geo(m,g,sol)};
  disco(GRC,10.2,10.2,.5,-.35,40,true);disco(GRA,8.4,8.4,.9,0,40,true);disco(MAD2,11.4,11.4,.22,4.7);disco(ZIN,11.6,1.6,1.15,4.92);disco(ZIN,1.7,.2,.35,6.05,20);
  for(let i=0;i<14;i++){const a=i/14*2*PI;if(Math.cos(a)>.86)continue;L.palo(MAD,[Math.cos(a)*8.9,0,Math.sin(a)*8.9*k],[Math.cos(a)*9.3,4.75,Math.sin(a)*9.3*k],.2,.16)}
  for(let i=0;i<20;i++){const a=i/20*2*PI;L.palo(MAD2,[Math.cos(a)*1.2,5.5,Math.sin(a)*1.2*k],[Math.cos(a)*11.2,4.62,Math.sin(a)*11.2*k],.11,.11,5)}
  // mural del fondo, del lado de la ría: bandas de mar, bateas y barcos
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const g=cv.getContext('2d');const d=g.createLinearGradient(0,0,0,256);d.addColorStop(0,'#f0b560');d.addColorStop(.42,'#d9785c');d.addColorStop(.5,'#2f6f93');d.addColorStop(1,'#123a5a');g.fillStyle=d;g.fillRect(0,0,1024,256);
  g.fillStyle='#4c5b4e';g.beginPath();g.moveTo(0,118);for(let i=0;i<=32;i++)g.lineTo(i*32,118-22*Math.abs(Math.sin(i*.6))-12*Math.sin(i*.23));g.lineTo(1024,122);g.lineTo(0,122);g.fill();
  for(let i=0;i<46;i++){g.strokeStyle=`rgba(230,240,245,${.12+.25*((i*37%10)/10)})`;g.lineWidth=2;const yy=134+(i*53)%118,xx=(i*211)%1024;g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+26,yy-7,xx+58,yy);g.stroke()}
  for(const[q,c]of[[150,'#c8352b'],[420,'#f2efe6'],[700,'#2e8b57'],[900,'#e9c234']]){g.fillStyle=c;g.beginPath();g.moveTo(q-52,150);g.quadraticCurveTo(q,186,q+62,142);g.lineTo(q+50,172);g.lineTo(q-38,174);g.fill();g.fillStyle='#22313c';g.fillRect(q-2,112,4,42);g.fillStyle='#f4f1e6';g.fillRect(q-26,134,30,18)}
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;const MUR=new THREE.MeshStandardMaterial({map:tx,roughness:.85,side:THREE.DoubleSide});
  const w=new THREE.CylinderGeometry(7.9,7.9,3.1,24,1,true,PI/2-1.02,2.04);w.scale(1,1,k);w.translate(0,2.4,0);const u=w.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));L.geo(MUR,w,true);
  for(let i=0;i<3;i++)L.caja(GRC,1.1,.3*(3-i),3.4,-8.3-i*.55,0,0,0,true)}
 // ---- 2. Concello
 {const x=77.73,z=-40.399,an=-.55,L=sitio(x,z,an);const a=27,b=14;
  L.caja(GRC,a+3,.5,b+3,0,0,-.35,0,true);L.caja(BLA,a-3,3.4,b-3,0,0,.15,0,true);L.caja(BLA,a+1.4,.5,b+1.4,0,0,3.5,0,true);L.caja(CRI,a,3.3,b,0,0,4,0,true);L.caja(BLA,a+1,.35,b+1,0,0,7.3);
  for(let i=0;i<=9;i++)for(const s of[-1,1]){const u=-a/2+.4+i*(a-.8)/9;L.caja(BLA,.5,3.5,.5,u,s*(b/2+.1),.1);L.caja(HIE,.12,3.3,.12,u,s*(b/2+.05),4)}
  for(let i=0;i<=4;i++)for(const s of[-1,1]){const v=-b/2+.4+i*(b-.8)/4;L.caja(BLA,.5,3.5,.5,s*(a/2+.1),v,.1);L.caja(HIE,.12,3.3,.12,s*(a/2+.05),v,4)}
  for(let i=0;i<7;i++)for(const s of[-1,1])L.caja(i===3?CRI:NEG,2.2,i===3?2.7:1.5,.1,-9+i*3,s*(b/2-1.46),i===3?.2:1.1);
  const A=a/2+.9,Bm=b/2+.9,r=a/2-b/2,h=2.7,y=7.6,p=[],q=(...c)=>c.forEach(v=>p.push(...v)),K=[[-A,y,-Bm],[A,y,-Bm],[A,y,Bm],[-A,y,Bm]],R0=[-r,y+h,0],R1=[r,y+h,0];q(K[3],K[2],R1,K[3],R1,R0,K[1],K[0],R0,K[1],R0,R1,K[2],K[1],R1,K[0],K[3],R0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));L.geo(PIZ,g);
  for(const[k,c]of[[-1.6,0xd8c02c],[0,0xf4f4f0],[1.6,0x2b5aa8]]){L.cil(HIE,.06,.05,7,k,b/2+3.4,0,6);L.caja(M(c,{side:THREE.DoubleSide}),1.3,.85,.04,k+.7,b/2+3.4,6)}
  // el caballo de bronce del parque
  const H=sitio(78.02,-40.2,.35);H.bola(BRO,.95,.42,.34,0,0,1.55,12);H.tubo(BRO,[[.7,1.65,0],[1.05,2.15,0],[1.25,2.5,0]],.22,10,t=>1.15-.45*t);H.bola(BRO,.38,.16,.14,1.45,0,2.42,10,-.5);for(const[u,v]of[[.7,.18],[.62,-.18],[-.72,.18],[-.66,-.18]])H.palo(BRO,[u,1.4,v],[u+.06,0,v],.13,.07);H.tubo(BRO,[[-.9,1.65,0],[-1.2,1.3,0],[-1.25,.7,0]],.08,8)}
 // ---- 3. esculturas
 {const figura=(L,m,y0,s=1,o={})=>{const h=(u,a,v)=>[u*s,y0+a*s,v*s];L.palo(m,h(0,0,-.14),h(0,.86,-.1),.12*s,.15*s);L.palo(m,h(0,0,.14),h(0,.86,.1),.12*s,.15*s);L.palo(m,h(0,.8,0),h(0,1.45,0),.24*s,.29*s,9);L.bola(m,.14*s,.18*s,.14*s,0,0,y0+1.72*s,10);if(o.barba)L.bola(m,.13*s,.2*s,.12*s,.08*s,0,y0+1.56*s,8);if(o.gorro)L.cil(m,.19*s,.13*s,.12*s,0,0,y0+1.8*s,10);
   L.palo(m,h(0,1.4,.28),h(...(o.d||[.12,.85,.42])),.085*s,.07*s);L.palo(m,h(0,1.4,-.28),h(...(o.i||[.12,.85,-.42])),.085*s,.07*s)};
  // O Fisgón (Neptuno) en la punta del espigón, con la fisga en alto
  let L=sitio(76.21,-35.452,.3);L.cil(GRO,1.5,1.35,.7,0,0,-.1,8,true);L.cil(GRC,1,.9,2.1,0,0,.6,8,true);figura(L,GRC,2.65,1.55,{barba:1,d:[.32,1.75,.5]});L.palo(GRC,[.55,2.9,.85],[.48,6.9,.78],.07);for(const k of[-.22,0,.22])L.palo(GRC,[.48,6.5,.78+k],[.48,7.3,.78+k],.045);L.palo(GRC,[.48,6.5,.5],[.48,6.5,1.06],.05);
  // Monumento ao Mariñeiro e ao Emigrante
  L=sitio(76.047,-37.08,-.2);L.caja(GRO,3.2,.5,3.2,0,0,-.1,0,true);L.caja(GRA,1.9,1.5,1.9,0,0,.4,0,true);L.caja(GRC,.55,3.6,1.3,-.5,0,1.9);figura(L,GRC,1.9,1.3,{gorro:1,i:[.45,1.05,-.25]});L.caja(GRC,.5,.45,.7,.55,.75,1.9);
  // o Bufón: choco xigante, 7 m de largo y 1,4 de alto
  L=sitio(75.304,-35.333,-.5,undefined,1.25);L.bola(HOR,2.3,.72,1.05,-1.2,0,.66,18);L.geo(HOR,(()=>{const g=new THREE.SphereGeometry(1,18,8);g.scale(2.5,.1,1.55);g.translate(-1.2,.5,0);return g})());L.bola(HOR,.85,.62,.72,1.35,0,.7,14);for(const s of[-1,1]){L.bola(BLA,.2,.2,.1,1.5,s*.62,.95,10);L.bola(NEG,.1,.1,.06,1.53,s*.7,.96,8)}
  for(let i=0;i<8;i++){const a=(i-3.5)/3.5,y=.35+.18*((i*3)%4);L.tubo(HOR,[[1.9,.6,a*.4],[2.6,y+.25,a*.75],[3.2,.12+(i%3)*.22,a*1.05],[3.6,.3+(i%2)*.35,a*.95]],.14,14,t=>1.1-.8*t)}
  // A Balea Anduriña do Con, 15 m de largo
  L=sitio(71.08,-27.905,-.53,undefined,.9);{const BAL=M(0x6e8796,{roughness:.6}),g=new THREE.SphereGeometry(1,22,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),t=(u+1)/2,k=.28+.9*Math.pow(t,.7)*(t>.92?1-(t-.92)*3:1);p.setXYZ(i,u*6.3,Math.max(-.35,p.getY(i)*k*1.55+(1-t)*(1-t)*1.5),p.getZ(i)*k*1.75)}g.translate(.8,.9,0);L.geo(BAL,g);
   L.tubo(BAL,[[-5,1.9,0],[-6.1,2.7,0],[-6.9,3.9,0]],.42,12,t=>1-.45*t);for(const s of[-1,1]){const c=new THREE.SphereGeometry(1,12,6);c.scale(.75,.13,1.35);c.rotateX(s*.35);c.rotateY(s*.45);c.translate(-7.1,4.05,s*1.05);L.geo(BAL,c);const f=new THREE.SphereGeometry(1,10,6);f.scale(1.1,.13,.5);f.rotateY(s*.8);f.rotateX(s*.5);f.translate(2.3,.55,s*1.9);L.geo(BAL,f);L.bola(NEG,.13,.13,.07,5.1,s*1.25,1.15,8)}
   L.tubo(BLA,[[7,.75,0],[6.3,.65,1.1],[4.8,.72,1.62]],.07,10);L.tubo(BLA,[[7,.75,0],[6.3,.65,-1.1],[4.8,.72,-1.62]],.07,10)}
  // Peixes e Luras
  for(const[k,h,g_]of[[-1.4,2.2,.2],[0,3,-.3],[1.5,2.5,.5]]){L=sitio(69.659+k*E,-26.651+k*.006,g_);L.cil(HIE,.07,.05,h,0,0,0,6);L.bola(ZIN,1.05,.34,.2,0,0,h+.2,12,.5);const c=new THREE.ConeGeometry(.42,.6,3);c.scale(1,1,.2);c.rotateZ(-PI/2+.5);c.translate(-1.1,h-.35,0);L.geo(ZIN,c)}
  // o can e o gato do Pontillón
  L=sitio(79.286,-39.977,.6);L.caja(GRA,1.6,.5,1.1,0,0,-.05,0,true);L.bola(GRC,.55,.3,.26,0,0,1.15,10);for(const[u,v]of[[.35,.14],[.35,-.14],[-.38,.14],[-.38,-.14]])L.palo(GRC,[u,1.05,v],[u,.45,v],.08);L.tubo(GRC,[[.45,1.25,0],[.72,1.25,0],[.85,1,0]],.13,8);L.bola(GRC,.24,.16,.15,.92,0,.95,8);L.bola(GRC,.2,.22,.14,.05,0,.65,8);L.bola(GRC,.11,.11,.1,.2,0,.92,8)}
 // ---- 4. banco corrido de madera del paseo, mirando a la ría
 {const D=window.__MRZ&&MRZ.moana&&MRZ.moana.datos,Q=D&&D.paseos&&D.paseos[1];let n=0;if(Q)for(const m of Q.muro){const T=[];for(let i=0;i<m.length;i+=3)T.push([m[i],m[i+1]]);for(let i=1;i<T.length;i+=1){const[ax,az]=T[i-1],[bx,bz]=T[i];if(bz>-35.4||az<-40||(i%6)>3)continue;const l=Math.hypot(bx-ax,bz-az);if(l<.01||l>.12)continue;let nx=-(bz-az)/l,nz=(bx-ax)/l;if(nx>0){nx=-nx;nz=-nz}
   const x=(ax+bx)/2+nx*.085,z=(az+bz)/2+nz*.085,an=Math.atan2(bz-az,bx-ax),L=sitio(x,z,an),w=l/E+.1;L.caja(MAD,w,.1,.55,0,0,.42);L.caja(MAD,w,.12,.1,0,-.3,.8);for(const s of[-1,1])L.caja(MAD2,.16,.95,.5,s*w*.42,-.05,0);n++}}MOA.bancos=n}
 // ---- 5. porto deportivo: barcos amarrados
 if(typeof BARC!=='undefined'&&BARC.casco){let sd=71;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,c0=new THREE.Color();
  const junta=(partes)=>{const p=[],n=[],c=[];for(const[g0,col]of partes){let g=g0.index?g0.toNonIndexed():g0;if(!g.attributes.normal)g.computeVertexNormals();const P_=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;c0.set(col);for(let i=0;i<P_.count;i++){p.push(P_.getX(i),P_.getY(i),P_.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(...(C?[C.getX(i),C.getY(i),C.getZ(i)]:[c0.r,c0.g,c0.b]))}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const cj=(a,h,b,x,y,z)=>{const g=new THREE.BoxGeometry(a,h,b);g.translate(x,y+h/2,z);return g},pl=(r,h,x,y,z)=>{const g=new THREE.CylinderGeometry(r,r,h,5);g.translate(x,y+h/2,z);return g},ho=(r,l,x,y,z)=>{const g=new THREE.CylinderGeometry(r,r,l,6);g.rotateZ(PI/2);g.translate(x,y,z);return g};
  const cas=(o,cu,y)=>{const g=BARC.casco(Object.assign({NS:12,NU:5,obra:0x1f3550,flot:-.001,anchoBanda:.002,franja:0xf2efe6},o)),c=BARC.cubierta(g,.02,.99,y,MAD).geometry.clone();return[[g,0xffffff],[c,cu]]};
  const T=[ // lancha abierta con consola, motora con cabina, velero, lancha con lona
   junta([...cas({L:.072,B:.027,H:.0105,D:.005,col:0xf3f2ee,banda:0x2f6fb0},0xd9d4c8,.005),[cj(.01,.009,.009,-.002,.007,0),0xe9e7e0],[cj(.0015,.007,.011,.005,.0145,0),0x4d6a7a],[cj(.007,.012,.006,-.037,.005,0),0x23262a]]),
   junta([...cas({L:.098,B:.034,H:.0145,D:.006,col:0xf5f4f0,banda:0x1f3550},0xe9e5da,.004),[cj(.034,.012,.021,.006,.0095,0),0xf5f4f0],[cj(.03,.0055,.0215,.006,.0135,0),0x24343f],[cj(.026,.0012,.02,.002,.0215,0),0xf5f4f0],[cj(.008,.013,.007,-.05,.006,0),0x23262a]]),
   junta([...cas({L:.108,B:.032,H:.0125,D:.006,col:0xf5f4f0,banda:0x7a2b24,popa:.6},0xcbb894,.0025),[cj(.036,.006,.016,.006,.009,0),0xf5f4f0],[cj(.028,.0025,.0165,.006,.0115,0),0x24343f],[pl(.0009,.205,.016,.009,0),0xd5d8da],[ho(.0024,.05,-.01,.031,0),0x2b4f7a],[ho(.0008,.05,-.01,.0285,0),0xd5d8da]]),
   junta([...cas({L:.082,B:.03,H:.012,D:.005,col:0xf2efe6,banda:0xc8352b},0xd9d4c8,.004),[(()=>{const g=new THREE.SphereGeometry(1,10,4,0,PI*2,0,PI/2);g.scale(.033,.011,.0135);g.translate(-.004,.0095,0);return g})(),0x2c4a72],[cj(.007,.012,.006,-.042,.005,0),0x23262a]])];
  // los barcos de cajas que traía el glb en los pantalanes, fuera
  root.updateMatrixWorld(true);{const a=new THREE.Vector3();root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.name!=='barcos'||!o.geometry)return;const g_=o.geometry,ix=g_.index,p=g_.attributes.position,N=ix?ix.count:p.count;let ch=0;for(let i=0;i+2<N;i+=3){const k=ix?ix.getX(i):i;a.fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld);if(a.x<75.6||a.x>78.6||a.z<-33||a.z>-30.25)continue;if(ix){ix.setX(i+1,k);ix.setX(i+2,k)}else for(const j of[i+1,i+2])p.setXYZ(j,p.getX(i),p.getY(i),p.getZ(i));ch++}if(ch){(ix||p).needsUpdate=true;MOA.viejos=(MOA.viejos||0)+ch}})}
  const MB=M(0xffffff,{vertexColors:true,roughness:.5,side:THREE.DoubleSide}),L=[];
  const dedos=[];for(const[a,[x0,z0,x1,z1]]of MOA_PAN.entries()){const l=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/l,tz=(z1-z0)/l;for(const s of a===3?[1]:[-1,1]){const nx=-tz*s,nz=tx*s,paso=a===3?.05:.045;let k=0;for(let d=.05;d<l-.12;d+=paso,k++){if(k%2===0)dedos.push([x0+tx*(d-paso/2)+nx*.045,z0+tz*(d-paso/2)+nz*.045,Math.atan2(nz,nx)]);if(rn()<.09)continue;
     const r=rn(),t=r<.4?0:r<.66?1:r<.78+(a>1?.08:0)?2:3,h=[.05,.063,.068,.055][t]+.016,pr=rn()<.72?1:-1;L.push([t,x0+tx*d+nx*h,z0+tz*d+nz*h,Math.atan2(nz,nx)+(pr>0?0:PI)+(rn()-.5)*.07,.88+rn()*.2])}}}
  const lis=LT?L.filter((b,i)=>i%2===0):L,m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),e=new THREE.Vector3(),CO=[0xffffff,0xffffff,0xfaf6ea,0xe6eef5,0xffffff,0xf3e3d8],c=new THREE.Color(),B=[];
  T.forEach((g,t)=>{const Q=lis.filter(b=>b[0]===t);if(!Q.length)return;for(const f of[0,1]){const R=Q.filter((b,i)=>i%2===f);if(!R.length)continue;const im=new THREE.InstancedMesh(g,MB,R.length);R.forEach((b,i)=>{q.setFromAxisAngle(Y,-b[3]);im.setMatrixAt(i,m4.compose(v.set(b[1],0,b[2]),q,e.set(b[4],b[4],b[4])));im.setColorAt(i,c.setHex(CO[(i*7+t)%6]))});im.name='barcos_moana';im.userData.plano=1;im.castShadow=!LT;im.receiveShadow=true;im.position.y=-.03;im.computeBoundingSphere();G.add(im);B.push([im,t*1.7+f*2.4])}});
  const gd=new THREE.BoxGeometry(.075,.004,.006),id=new THREE.InstancedMesh(gd,M(0xb7ab97),dedos.length);dedos.forEach(([x,z,a],i)=>{q.setFromAxisAngle(Y,-a);id.setMatrixAt(i,m4.compose(v.set(x,-.021,z),q,e.set(1,1,1)))});id.name='dedos_moana';id.userData.plano=1;id.computeBoundingSphere();G.add(id);
  if(B.length)B[0][0].onBeforeRender=()=>{const t=performance.now()*.001;for(const[m,f]of B){m.position.y=-.03+.0011*Math.sin(t*1.05+f);m.updateMatrixWorld()}};MOA.barcos=lis.length}
 for(const[Q,sol]of[[P,0],[S,1]])for(const[m,gs]of Q){const mm=new THREE.Mesh(mergeGeometries(gs),m);mm.name=sol?'piezas_moana_sitios_solidas':'piezas_moana_sitios';mm.userData.plano=1;mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}}
 root.add(G);G.updateMatrixWorld(true);MOA.G=G;MOA.ok=1;MOA.ms=Math.round(performance.now()-t0)}
setInterval(()=>{try{moaChk()}catch(e){}},1900);
setTimeout(()=>{try{if(MOA.on&&typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Alameda de Moaña/.test(d[0])))DESTINOS.push(['🎵 Alameda de Moaña (palco de música)',75.02,-35.6],['🏛️ Concello de Moaña',77.55,-39.95])}catch(e){}},0);
// ---------- fin de moana.js
