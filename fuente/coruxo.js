// ---------- Coruxo: polígono, VG-20, xunqueira do Lagares, depuradora e iglesia (coruxo.js) ----------
// Entre las zonas del mapa quedaba un agujero en Coruxo: el polígono de Ricardo Mella y Camposancos y la depuradora no
// existían, la VG-20 y cuatro calles se cortaban en seco, la marisma era un llano beige y la iglesia estaba a 2 km de su
// sitio. Además el suelo de toda la parroquia era liso y las casas, grises. Todo sale de datos reales (OpenStreetMap y la
// ortofoto PNOA del IGN como referencia; ninguna foto va dentro del juego) con herramientas/coruxo_hornear.py, y pasado al
// mapa con coruxo_ajuste.json (los ejes de calle reales caen a ~2 m de los del juego):
//  · 4,2 km de calles nuevas empalmadas con las viejas: la VG-20 entera, Ricardo Mella, Camposancos, Camiño do Romeu, As
//    Pereiras y las del polígono, con marcas, biondas y farolas, y dos pasos elevados sobre la autovía (corxPasos);
//  · naves con cubierta a dos aguas, en diente de sierra o plana, del color que tienen desde el aire, y casas que faltaban;
//  · la depuradora del Lagares (EDAR) con sus decantadores y digestores; la xunqueira con canales, lodo, xuncos, garzas y senda;
//  · el cementerio de Coruxo con sus calles de nichos (la iglesia va en iglesias_so.js, ya en su sitio);
//  · suelo de toda la parroquia (césped y huerta, prado, patios) con cxSuelo (lo genera edit_coruxo.py desde bzSuelo), muros,
//    sebes, parras, postes y arbustos (coruxo_jardin.json, con las piezas de bouzas.js) y ~5.700 árboles donde los hay;
//  · colores de fachada (corColor, gancho en subeMalla);
//  · la costa, de O Vao a O Fechiño (coruxocosta.js).
// Con ?coruxo=0 se ve como antes; estado en window.__COX.
const COX={off:/[?&]coruxo=0/.test(location.search)||!!window.__COX_OFF,D:null,J:null,G:null,pas:null,ocu:new WeakSet(),mm:new WeakSet()};window.__COX=COX;
const COX_CAJA=[-9,73.5,41.5,99.6];
const COX_PAL=[[.40,.95,.94,.90,2],[.56,.95,.90,.79,2],[.70,.80,.77,.71,3],[.80,.94,.85,.66,2],[.88,.93,.78,.68,2],[.94,.84,.86,.86,2],[1.01,.80,.52,.40,2]];
function corColor(gx,gz){if(COX.off||gx<COX_CAJA[0]||gx>COX_CAJA[2]||gz<COX_CAJA[1]||gz>COX_CAJA[3])return null;
 const h=Math.abs(Math.sin(gx*113.7+gz*271.9)*43758.5453)%1,r=COX_PAL.find(q=>h<q[0]),v=.96+.07*(Math.abs(Math.sin(gx*83.1+gz*41.7)*1e4)%1);COX.col=(COX.col||0)+1;
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
/*__CXSUELO__*/
/*__COSTA__*/
function corxChk(){if(COX.off||!MAPA||!MI)return;const px=driving?P.x:ctl.target.x,pz=driving?P.y:ctl.target.z,dx=Math.max(COX_CAJA[0]-px,0,px-COX_CAJA[2]),dz=Math.max(COX_CAJA[1]-pz,0,pz-COX_CAJA[3]),d=Math.hypot(dx,dz);
 if(COX.G)COX.G.visible=d<22;
 if(d>9)return;
 if(!COX.carga)COX.carga=Promise.all(['coruxo_detalle.json','coruxo_jardin.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}))).then(([a,b])=>{COX.D=a;COX.J=b;corxCeldas(a)}).catch(e=>{COX.carga=null;console.warn('coruxo json',e)});
 if(!COX.D)return;
 COX.t=(COX.t||0)+1;if(!COX.G||COX.t%4===0)for(const q of ZROOTS){const r=q.root;if(!r||!r.parent)continue;r.traverse(o=>{if(!o.isMesh||o.userData.trozo||COX.mm.has(o)||!/^tierra/.test(o.name))return;COX.mm.add(o);
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);const ma=COX.D.mascara;if(b.max.x<ma[0]||b.min.x>ma[0]+ma[2]||b.max.z<ma[1]||b.min.z>ma[1]+ma[3])return;
   const real=o.userData.__trozosListos&&o.userData.materialReal?o.userData.materialReal:o.material;for(const m of[].concat(real))try{cxSuelo(m,COX.D,'coruxo')}catch(e){console.warn('coruxo suelo',e)}});
  if(!COX.ocu.has(r)&&/^(samil|baiona)$/.test(r.name)){let hay=false;r.traverse(o=>{if(/^edificios/.test(o.name))hay=true});if(hay){COX.ocu.add(r);corxOculta(r);if(r.name==='samil'&&COX.D.costa)corxCostaOculta(r,COX.D.costa)}}}
 // espera al terreno (como mucho 90 s) para que los paneles y rótulos tengan suelo
 if(!COX.G&&!COX.haz){COX.esp=COX.esp||performance.now();if(performance.now()-COX.esp<90000&&[[29.75,80.95],[28.94,83.42],[25.62,95.2]].some(p=>sueloRap(p[0],p[1])==null))return;COX.haz=1;setTimeout(async ()=>{try{await tzMonta(()=>corxCrea(COX.D,COX.J))}catch(e){COX.err=String(e)+' '+String(e.stack).slice(0,700);console.warn('coruxo',e)}},400)}}
setInterval(()=>{try{corxChk()}catch(e){console.warn('coruxo',e)}},1300);
// colisiones, minimapa y suelo transitable: las celdas del mapa
function corxCeldas(D){const C=D.cel;let n=0;C.f.forEach((f,j)=>{let i=0;for(let k=0;k<f.length;k+=2){const v=f[k];if(v)for(let a=i;a<i+f[k+1];a++){const x=C.x+(a+.5)/C.r,z=C.z+(j+.5)/C.r,I=Math.round((x-MAPA.ox)*MAPA.res),J=Math.round((z-MAPA.oy)*MAPA.res);if(I<0||J<0||I>=MAPA.w||J>=MAPA.h)continue;const o=(J*MAPA.w+I)*4;if(v===3){if(Math.round(MI[o]/40)===0){MI[o]=40;MI[o+1]=0}}else MI[o]=v===1?80:120;n++}i+=f[k+1]}});
 // el bloque del catastro del cementerio deja de chocar (se entra por la puerta)
 const q=D.cem;for(let x=23.4;x<24.8;x+=.05)for(let z=94.2;z<95.1;z+=.05)if(corxDen(q,x,z)){const I=Math.round((x-MAPA.ox)*MAPA.res),J=Math.round((z-MAPA.oy)*MAPA.res),o=(J*MAPA.w+I)*4;if(Math.round(MI[o]/40)===3)MI[o]=40}
 try{EDR.clear()}catch(e){}COX.celdas=n}
function corxDen(P,x,z){let c=false;for(let i=0,n=P.length/2,j=n-1;i<n;j=i++){const xi=P[2*i],zi=P[2*i+1],xj=P[2*j],zj=P[2*j+1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
// fuera lo del catastro que cae en el cementerio y en el atrio de la iglesia, y la mancha de piezas sueltas que tapaba la xunqueira y los zócalos del
// borde entre las dos zonas, que se veían como una raya oscura
function corxOculta(root){const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);const Q=COX.D.cem,OC_=COX.D.costa?['cap','cruz','cam','fut','par'].map(n=>{const[x,z,ux,uz,L,W]=COX.D.costa[n],a=L/2+.02,b=W/2+.02;return[[-a,-b],[a,-b],[a,b],[-a,b]].flatMap(([u,v])=>[x+ux*u-uz*v,z+uz*u+ux*v])}):[];
 root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(edificios|piezas|zocalo)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld),pz=/^piezas/.test(o.name);
  const enC=!(bb.max.x<23.4||bb.min.x>25.4||bb.max.z<94.2||bb.min.z>95.1),enX=pz&&!(bb.max.x<24||bb.min.x>27||bb.max.z<77.7||bb.min.z>82);const enZ=/^zocalo/.test(o.name)&&!(bb.max.x<22.5||bb.min.x>36.2||bb.max.z<79.6||bb.min.z>89);const enK=OC_.length&&!(bb.max.x<4||bb.min.x>10||bb.max.z<83.5||bb.min.z>87.2);if(!enC&&!enX&&!enZ&&!enK)return;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;let ch=0;
  for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(o.matrixWorld);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(o.matrixWorld);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(o.matrixWorld);const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3;
   if((enC&&(corxDen(Q,x,z)||(x>24.87&&x<25.36&&z>94.37&&z<94.66)))||(enK&&OC_.some(p=>corxDen(p,x,z)))||(enX&&x>24.1&&x<26.95&&z>77.75&&z<81.95&&Math.max(a.y,b.y,c.y)<.1)||(enZ&&x>22.5&&x<36.2&&z>79.6&&z<89)){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
  if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});COX.quitados=(COX.quitados||0)+k}
async function corxCrea(D,JD){if(typeof xqDen==='function'&&xqDen(28,79.3)){const nada={v:[],i:[]};D={...D,agua:nada,lodo:nada,senda:xqFuera(D.senda),ren:xqFuera(D.ren),junco:D.junco.filter(q=>!xqDen(q[0],q[1])),garzas:D.garzas.filter(q=>!xqDen(q[0],q[1])),arb:D.arb.filter(q=>!xqDen(q[0],q[1]))}}   // la marisma la hace xunqueira.js
 const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='coruxo_detalle';const K=.0139;
 let rs=77;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const tex=(w,h,f)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
 const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.9},o)),PO=f=>({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f});
 const mota=(g,W,H,n,a,s=1.5)=>{for(let i=0;i<n;i++){const v=rn()>.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${rn()*a})`;g.fillRect(rn()*W,rn()*H,s,s)}};
 const tAsf=tex(256,256,(g,W,H)=>{g.fillStyle='#55575a';g.fillRect(0,0,W,H);mota(g,W,H,9000,.16);g.strokeStyle='rgba(20,20,22,.35)';for(let k=0;k<4;k++){g.beginPath();let x=rn()*W,y=rn()*H;g.moveTo(x,y);for(let i=0;i<7;i++)g.lineTo(x+=(rn()-.5)*50,y+=(rn()-.5)*50);g.stroke()}});
 await tzCede();const tAce=tex(128,128,(g,W,H)=>{g.fillStyle='#b5b0a6';g.fillRect(0,0,W,H);mota(g,W,H,1800,.12);g.fillStyle='rgba(70,66,60,.4)';for(let k=0;k<4;k++){g.fillRect(k*32,0,1.5,H);g.fillRect(0,k*32,W,1.5)}});
 // chapa de nave: nervios verticales, franja de ventanas, portón y zócalo de bloque
 const tNave=tex(512,256,(g,W,H)=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=8){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x,0,2,H);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+2,0,1,H)}g.fillStyle='#8f8c86';g.fillRect(0,H-44,W,44);g.fillStyle='rgba(0,0,0,.18)';for(let y=H-44;y<H;y+=11)g.fillRect(0,y,W,1);
  g.fillStyle='#33404a';g.fillRect(24,52,200,34);g.fillStyle='rgba(190,215,230,.45)';for(let k=0;k<5;k++)g.fillRect(27+k*40,55,34,14);g.fillStyle='#d8d8d4';for(let k=0;k<=5;k++)g.fillRect(22+k*40,50,4,38);
  g.fillStyle='#5f666c';g.fillRect(300,96,130,160);g.fillStyle='rgba(255,255,255,.14)';for(let y=100;y<256;y+=12)g.fillRect(302,y,126,3);g.fillStyle='#3a4046';g.fillRect(250,176,34,80);
  const s=g.createLinearGradient(0,0,0,60);s.addColorStop(0,'rgba(60,50,40,.22)');s.addColorStop(1,'rgba(60,50,40,0)');g.fillStyle=s;g.fillRect(0,0,W,60)});
 await tzCede();const tCub=tex(128,128,(g,W,H)=>{g.fillStyle='#f2f2f2';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=16){g.fillStyle='rgba(0,0,0,.20)';g.fillRect(x,0,3,H);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x+3,0,2,H)}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,W,2);mota(g,W,H,900,.10,2)});
 const tLuc=tex(64,64,(g,W,H)=>{g.fillStyle='#7f98a5';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(0,0,W,24);g.fillStyle='#d5d8d8';g.fillRect(0,0,4,H);g.fillRect(0,0,W,5);g.fillRect(0,H-5,W,5)});
 const tTej=tex(128,128,(g,W,H)=>{g.fillStyle='#a8553a';g.fillRect(0,0,W,H);for(let r=0;r<8;r++)for(let k=0;k<8;k++){const v=(rn()-.5)*40;g.fillStyle=`rgb(${182+v},${92+v*.6},${60+v*.4})`;g.fillRect(k*16+1,r*16,13,14);g.fillStyle='rgba(50,18,10,.4)';g.fillRect(k*16+13,r*16,3,16);g.fillRect(k*16,r*16+13,16,3)}});
 await tzCede();const tCas=tex(128,128,(g,W,H)=>{g.fillStyle='#fff';g.fillRect(0,0,W,H);mota(g,W,H,700,.05,2);g.fillStyle='#cbc4b6';g.fillRect(38,28,52,68);g.fillStyle='#f7f6f2';g.fillRect(43,33,42,58);g.fillStyle='#2f3b45';g.fillRect(47,37,34,50);g.fillStyle='rgba(180,205,222,.4)';g.fillRect(49,39,13,46);g.fillStyle='#f7f6f2';g.fillRect(62,37,4,50);g.fillStyle='#bdb5a5';g.fillRect(32,96,64,5)});
 const tHor=tex(256,128,(g,W,H)=>{g.fillStyle='#cfccc3';g.fillRect(0,0,W,H);mota(g,W,H,2500,.10);g.fillStyle='rgba(0,0,0,.16)';for(let k=0;k<4;k++)g.fillRect(k*64,0,2,H);g.fillStyle='#38454d';g.fillRect(14,30,36,26);g.fillRect(78,30,36,26);g.fillRect(142,30,36,26);g.fillStyle='rgba(190,212,225,.4)';for(const x of[16,80,144])g.fillRect(x,32,15,22)});
 await tzCede();const tNic=tex(256,256,(g,W,H)=>{g.fillStyle='#dedad0';g.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const t=rn(),x=i*64,y=j*64;g.fillStyle=t<.6?'#efece5':t<.82?'#5a5752':'#b7b0a2';g.fillRect(x+5,y+5,54,54);g.strokeStyle='rgba(0,0,0,.35)';g.strokeRect(x+5,y+5,54,54);g.fillStyle=t<.6?'rgba(60,60,60,.5)':'rgba(235,225,200,.6)';for(let l=0;l<3;l++)g.fillRect(x+16,y+16+l*7,30-rn()*8,2.5);
   if(rn()<.75){g.fillStyle=['#d6324a','#f0c419','#fff','#e86aa6','#7a3fb0'][rn()*5|0];for(let f=0;f<7;f++){g.beginPath();g.arc(x+32+(rn()-.5)*24,y+49+(rn()-.5)*6,3.5,0,7);g.fill()}}}});
 const tLod=tex(128,128,(g,W,H)=>{g.fillStyle='#6b5f4c';g.fillRect(0,0,W,H);mota(g,W,H,2600,.18,2)}),tTie=tex(128,128,(g,W,H)=>{g.fillStyle='#b39d78';g.fillRect(0,0,W,H);mota(g,W,H,2600,.14,2)});
 await tzCede();const tSil=tex(128,128,(g,W,H)=>{g.fillStyle='#8c867a';g.fillRect(0,0,W,H);for(let r=0;r<4;r++)for(let k=-1;k<3;k++){const v=(rn()-.5)*26;g.fillStyle=`rgb(${166+v},${160+v},${147+v})`;g.fillRect(k*52+(r%2)*26+1,r*32+1,50,30)}mota(g,W,H,1300,.14)});
 const tMod=tex(256,128,(g,W,H)=>{g.fillStyle='#f1efe9';g.fillRect(0,0,W,H);mota(g,W,H,900,.05,2);for(const y of[14,76]){g.fillStyle='#2b3b46';g.fillRect(12,y,150,40);g.fillStyle='rgba(190,215,230,.42)';for(let k=0;k<3;k++)g.fillRect(16+k*50,y+3,30,34);g.fillStyle='#e6e4dd';for(let k=1;k<3;k++)g.fillRect(12+k*50,y,4,40);g.fillStyle='#8c7a5e';g.fillRect(180,y-4,58,48)}g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,62,W,3)});
 await tzCede();tMod.wrapT=tNave.wrapT=tHor.wrapT=THREE.ClampToEdgeWrapping;   // en cuesta, por debajo del bajo sigue el zócalo
 const VC={vertexColors:true};
 const mAsf=M({map:tAsf,roughness:.94,...PO(-1)}),mAce=M({map:tAce}),mBor=M({color:0xa6a196}),mBla=M({color:0xe9e9e4,roughness:.7,...PO(-4)}),mNav=M({map:tNave,roughness:.6,metalness:.15,...VC}),mCub=M({map:tCub,roughness:.55,metalness:.2,...VC,side:THREE.DoubleSide}),mLuc=M({map:tLuc,roughness:.25,metalness:.2}),
  mTej=M({map:tTej,side:THREE.DoubleSide}),mCas=M({map:tCas,...VC}),mHor=M({map:tHor}),mMod=M({map:tMod,roughness:.7}),mLosa=M({color:0xb9b6ae}),mNic=M({map:tNic,roughness:.75}),mCal=M({color:0xece8dd}),mLod=M({map:tLod,...PO(-1)}),mTie=M({map:tTie,roughness:1,...PO(-1)}),mSil=M({map:tSil}),
  mAgu=M({color:0x3d5a5c,roughness:.12,metalness:.25,...PO(-2)}),mRen=M({color:0x8b8a55,roughness:1}),mAci=M({color:0xb9bec2,roughness:.4,metalness:.7}),mGal=M({color:0x8b9196,roughness:.5,metalness:.6}),mVal=M({color:0x4c6b52,roughness:.6,metalness:.3}),mLuz=M({color:0xfff3d8,emissive:0xffe0a0,emissiveIntensity:.35}),mDep=M({color:0xe4e4df,roughness:.6});
 await tzCede();const B=new Map(),cub=m=>{let q=B.get(m);if(!q)B.set(m,q={p:[],u:[],c:[]});return q},BL=[1,1,1];
 const tri=(m,a,b,c,ua,ub,uc,col=BL)=>{const q=cub(m);q.p.push(...a,...b,...c);q.u.push(...ua,...ub,...uc);q.c.push(...col,...col,...col)};
 const quad=(m,a,b,c,d,u,v,col=BL,u0=0,v0=0)=>{tri(m,a,b,c,[u0,v0],[u0+u,v0],[u0+u,v0+v],col);tri(m,a,c,d,[u0,v0],[u0+u,v0+v],[u0,v0+v],col)};
 const arriba=(m,a,b,c,d,ks=20,col=BL)=>{const U=p=>[p[0]*ks,p[2]*ks],f=(p,q,r)=>{const s=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);s>0?tri(m,p,q,r,U(p),U(q),U(r),col):tri(m,p,r,q,U(p),U(r),U(q),col)};f(a,b,c);if(d)f(a,c,d)};
 const caja=(m,x,y,z,w,h,l,an=0,col=BL,ku=1,kv=1)=>{const c=Math.cos(an),s=Math.sin(an),p=(u,v)=>[x+u*c-v*s,z+u*s+v*c],Q=[p(-w/2,-l/2),p(w/2,-l/2),p(w/2,l/2),p(-w/2,l/2)],Y=y+h;for(let i=0;i<4;i++){const a=Q[(i+1)%4],b=Q[i],L=i%2?l:w;quad(m,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],ku*L,kv*h,col)}arriba(m,...Q.map(q=>[q[0],Y,q[1]]),ku,col)};
 await tzCede();const malla=(m,D_,ks,dy=0,noche)=>{const V=D_.v,I=D_.i;for(let k=0;k<I.length;k+=3){const P_=[0,1,2].map(j=>{const i=I[k+j]*3;return[V[i],V[i+2]+dy,V[i+1]]});arriba(m,...P_,null,ks)}};
 // ---------- calzadas, aceras, faldones, marcas y biondas ----------
 await tzCede();malla(mAsf,D.asf,9);await tzCede();malla(mAce,D.ace,14);await tzCede();malla(mLod,D.lodo,8);await tzCede();malla(mAgu,D.agua,1);await tzCede();malla(mTie,D.senda,10);await tzCede();malla(mRen,D.ren,8);
 await tzCede();for(const L of D.fal){await tzCede();for(let i=0;i+7<L.length;i+=4){await tzCede();quad(mBor,[L[i],L[i+3],L[i+1]],[L[i+4],L[i+7],L[i+5]],[L[i+4],L[i+6],L[i+5]],[L[i],L[i+2],L[i+1]],1,1);}}
 await tzCede();const raya=(p,w,on)=>{const n=p.length/3;for(let i=0;i+1<n;i++){if(!on(i))continue;const x=p[3*i],z=p[3*i+1],y=p[3*i+2]+.0022,X=p[3*i+3],Z=p[3*i+4],Y=p[3*i+5]+.0022,l=Math.hypot(X-x,Z-z)||1,nx=-(Z-z)/l*w,nz=(X-x)/l*w;arriba(mBla,[x+nx,y,z+nz],[x-nx,y,z-nz],[X-nx,Y,Z-nz],[X+nx,Y,Z+nz])}};
 await tzCede();for(const[t,p]of D.mar){await tzCede();raya(p,.00085,t?i=>i%4<2:()=>true);}
 await tzCede();for(const L of D.bio){await tzCede();for(let i=0;i+5<L.length;i+=3){await tzCede();const x=L[i],z=L[i+1],y=L[i+2],X=L[i+3],Z=L[i+4],Y=L[i+5];await tzCede();for(const s of[1,-1]){const a=[x,y+.009,z],b=[X,Y+.009,Z],c=[X,Y+.0165,Z],d=[x,y+.0165,z];s>0?quad(mGal,a,b,c,d,1,1):quad(mGal,b,a,d,c,1,1)}await tzCede();if(i%2===0)caja(mGal,x,y-.004,z,.0016,.02,.0016)}}
 // ---------- pasos elevados sobre la VG-20 ----------
 await tzCede();const mPas=M({map:tAsf,roughness:.94}),pasos=[];
 await tzCede();for(const S of D.pasos){await tzCede();const n=S.p.length/5,w=S.w/2,W=w+S.a,pt=i=>{const k=5*i,a=5*Math.max(0,i-1),b=5*Math.min(n-1,i+1),dx=S.p[b]-S.p[a],dz=S.p[b+1]-S.p[a+1],l=Math.hypot(dx,dz)||1;return{x:S.p[k],z:S.p[k+1],y:S.p[k+2],s:S.p[k+3],v:S.p[k+4],nx:-dz/l,nz:dx/l}};const Q=[];await tzCede();for(let i=0;i<n;i++)Q.push(pt(i));await tzCede();pasos.push(Q);
  const at=(q,o,y)=>[q.x+q.nx*o,y,q.z+q.nz*o];
  await tzCede();for(let i=0;i+1<n;i++){await tzCede();const a=Q[i],b=Q[i+1];arriba(mPas,at(a,-w,a.y),at(a,w,a.y),at(b,w,b.y),at(b,-w,b.y),9);
   await tzCede();for(const s of[-1,1]){arriba(mAce,at(a,s*w,a.y+.004),at(a,s*W,a.y+.004),at(b,s*W,b.y+.004),at(b,s*w,b.y+.004),14);
    const fa=a.v&&b.v?a.y-.02:Math.min(a.s,a.y-.004),fb=a.v&&b.v?b.y-.02:Math.min(b.s,b.y-.004),A=at(a,s*W,fa),B_=at(b,s*W,fb),C=at(b,s*W,b.y+.004),E=at(a,s*W,a.y+.004),L=Math.hypot(b.x-a.x,b.z-a.z);
    s<0?quad(mSil,A,B_,C,E,L*12,(a.y-fa)*12):quad(mSil,B_,A,E,C,L*12,(a.y-fa)*12);quad(mBor,at(a,s*w,a.y),at(b,s*w,b.y),at(b,s*w,b.y+.004),at(a,s*w,a.y+.004),1,1);quad(mBor,at(b,s*w,b.y),at(a,s*w,a.y),at(a,s*w,a.y+.004),at(b,s*w,b.y+.004),1,1);
    if(a.y-a.s>.03||a.v){const o=s*(W-.003);for(const h of[.014,.028]){const p=at(a,o,a.y+h),q=at(b,o,b.y+h),p2=at(a,o,a.y+h+.0022),q2=at(b,o,b.y+h+.0022);quad(mVal,p,q,q2,p2,1,1);quad(mVal,q,p,p2,q2,1,1)}caja(mVal,...at(a,o,a.y+.004),.0014,.026,.0014)}}
   await tzCede();if(a.v&&b.v)for(const[p,q,r]of[[at(a,-W,a.y-.02),at(b,W,b.y-.02),at(a,W,a.y-.02)],[at(a,-W,a.y-.02),at(b,-W,b.y-.02),at(b,W,b.y-.02)]]){tri(mLosa,p,q,r,[0,0],[1,0],[1,1]);tri(mLosa,p,r,q,[0,0],[1,0],[1,1])}
   if(a.v!==b.v){const q=a.v?a:b,p1=at(q,-W,q.s),p2=at(q,W,q.s),p3=at(q,W,q.y-.004),p4=at(q,-W,q.y-.004);quad(mSil,p1,p2,p3,p4,W*24,3);quad(mSil,p2,p1,p4,p3,W*24,3)}}}
 await tzCede();COX.pasos=pasos;
 // ---------- naves y casas ----------
 const C_=new THREE.Color(),col=(r,g,b)=>{C_.setRGB(r/255,g/255,b/255,THREE.SRGBColorSpace);return[C_.r,C_.g,C_.b]};
 // recorta un polígono [u,v] a la banda v0<=v<=v1
 const banda=(P_,v0,v1)=>{const cor=(Q,f)=>{const o=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],da=f(a),db=f(b);if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};return cor(cor(P_,p=>p[1]-v0),p=>v1-p[1])};
 const PARED=[[244,244,240],[226,228,228],[236,230,214],[205,214,222],[214,190,170]];
 await tzCede();for(const[tp,an0,y0,y1,h,c,H]of D.ed){await tzCede();const n=H.length/2;let P_=[],an=an0;let cs=Math.cos(an),sn=Math.sin(an);await tzCede();for(let i=0;i<n;i++){await tzCede();P_.push([H[2*i]*cs+H[2*i+1]*sn,-H[2*i]*sn+H[2*i+1]*cs]);}
  await tzCede();let A2=0;await tzCede();for(let i=0;i<n;i++){await tzCede();const a=P_[i],b=P_[(i+1)%n];A2+=a[0]*b[1]-b[0]*a[1]}await tzCede();if(A2<0)P_.reverse();
  let v0=1e9,v1=-1e9;await tzCede();for(const p of P_){await tzCede();v0=Math.min(v0,p[1]);v1=Math.max(v1,p[1])}
  await tzCede();const W=v1-v0,mund=(p,y)=>[p[0]*cs-p[1]*sn,y,p[0]*sn+p[1]*cs],yt=y1+h,BA=[];let alto,mr=mCub,cr=col(...c);
  if(tp===1){const k=Math.max(1,Math.round(W/.115)),pa=W/k;await tzCede();for(let i=0;i<k;i++){await tzCede();BA.push([v0+i*pa,v0+(i+1)*pa]);}await tzCede();alto=(v,b)=>yt+.045*(1-(v-b[0])/pa)}
  else if(tp===2||tp===4||tp===5){BA.push([v0,v1]);alto=()=>yt;if(tp>=4)mr=mLosa}
  else{const vm=(v0+v1)/2,s=tp===3?Math.min(.06,W*.24):Math.min(.05,W*.09);BA.push([v0,vm],[vm,v1]);alto=v=>yt+s*(1-Math.abs(v-vm)/(W/2));if(tp===3)mr=mTej}
  const mp=tp===3?mCas:tp===4?mHor:tp===5?mMod:mNav,cp=tp===3?(q=>[q[1],q[2],q[3]])(COX_PAL[rn()*6|0]):tp>=4?BL:(q=>col(...q))(Math.max(...c)-Math.min(...c)>45&&rn()<.5?c.map(v=>Math.min(255,v*.6+110)):PARED[rn()*5|0]);
  await tzCede();for(const b of BA){await tzCede();const Q=banda(P_,b[0],b[1]);if(Q.length<3)continue;const m2=Q.length;
   await tzCede();for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(Q.map(q=>new THREE.Vector2(q[0],q[1])),[])){const T3=[i,j,k].map(q=>mund(Q[q],alto(Q[q][1],b)+.001)),U=[i,j,k].map(q=>tp===3?[Q[q][0]*24,Q[q][1]*24]:[Q[q][0]*7,Q[q][1]*7]);const s=(T3[1][2]-T3[0][2])*(T3[2][0]-T3[0][0])-(T3[1][0]-T3[0][0])*(T3[2][2]-T3[0][2]);s>0?tri(mr,T3[0],T3[1],T3[2],U[0],U[1],U[2],cr):tri(mr,T3[0],T3[2],T3[1],U[0],U[2],U[1],cr)}
   await tzCede();for(let i=0;i<m2;i++){const a=Q[i],e=Q[(i+1)%m2],L=Math.hypot(e[0]-a[0],e[1]-a[1]);if(L<1e-4)continue;const int=BA.length>1&&Math.abs(a[1]-e[1])<1e-6&&((Math.abs(a[1]-b[0])<1e-6&&b[0]>v0+1e-6)||(Math.abs(a[1]-b[1])<1e-6&&b[1]<v1-1e-6));
    if(int){if(tp===1&&Math.abs(a[1]-b[0])<1e-6){const p=mund(a,yt),q=mund(e,yt),r=mund(e,yt+.045),s=mund(a,yt+.045),u=Math.max(1,Math.round(L/.06));quad(mLuc,q,p,s,r,u,1);quad(mLuc,p,q,r,s,u,1)}continue}
    const ya=alto(a[1],b),ye=alto(e[1],b),p=mund(e,y0),q=mund(a,y0),r=mund(a,ya),s=mund(e,ye);
    if(tp===3){const nu=Math.max(1,Math.round(L/.05)),nv=Math.round(h/.075);tri(mCas,p,q,r,[0,(y0-y1)/.075],[nu,(y0-y1)/.075],[nu,(ya-y1)/.075],cp);tri(mCas,p,r,s,[0,(y0-y1)/.075],[nu,(ya-y1)/.075],[0,(ye-y1)/.075],cp)}
    else{const nu=Math.max(.25,Math.round(L/.36*4)/4),of=(rn()*4|0)/4;tri(mp,p,q,r,[of,(y0-y1)/h],[of+nu,(y0-y1)/h],[of+nu,(ya-y1)/h],cp);tri(mp,p,r,s,[of,(y0-y1)/h],[of+nu,(ya-y1)/h],[of,(ye-y1)/h],cp);
     if(L>.04&&tp!==1){const o=.003;const dx=(e[0]-a[0])/L,dz=(e[1]-a[1])/L,A_=[a[0]+dz*o,a[1]-dx*o],E_=[e[0]+dz*o,e[1]-dx*o];quad(mGal,mund(E_,ye-.004),mund(A_,ya-.004),mund(A_,ya+.004),mund(E_,ye+.004),1,1)}}}}
  await tzCede();if(tp===2||tp===0&&W>.25)for(let k=0;k<(LT?1:3);k++){await tzCede();const u=P_[0][0]+(P_[2%n][0]-P_[0][0])*(.25+.25*k),v=(v0+v1)/2+W*.2;const g=mund([u,v],0);let den=corxDen(H,g[0],g[2]);if(den)caja(mGal,g[0],alto(v,BA[0]),g[2],.03,.022,.024,an)}}
 // ---------- rótulos de gremios (sin marcas) en las naves que dan a calle ----------
 await tzCede();{const GR=['TALLERES','ALMACÉN','MÁRMOLES','CARPINTERÍA','CONXELADOS','FERRALLA','MOBLES','NÁUTICA'],CO=['#1f4e8c','#b3261e','#2c6b3f','#33383d','#0d6f8a','#8a4b12','#5b2a6b','#14566e'];const tR=tex(1024,512,(g)=>{GR.forEach((t,i)=>{const x=i%2*512,y=(i>>1)*128;g.fillStyle=CO[i];g.fillRect(x,y,512,128);g.fillStyle='#fff';g.font='bold 74px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+256,y+68,480)})}),mR=M({map:tR,roughness:.5});let k=0;
  await tzCede();for(const[tp,an,y0,y1,h,c,H]of D.ed){await tzCede();if(tp!==0&&tp!==2)continue;const n=H.length/2;let bm=null,bL=.2;let A2=0;await tzCede();for(let i=0;i<n;i++){await tzCede();A2+=H[2*i]*H[(2*i+3)%(2*n)]-H[(2*i+2)%(2*n)]*H[2*i+1];}await tzCede();const sg=A2>0?1:-1;
   await tzCede();for(let i=0;i<n;i++){await tzCede();const x=H[2*i],z=H[2*i+1],X=H[(2*i+2)%(2*n)],Z=H[(2*i+3)%(2*n)],L=Math.hypot(X-x,Z-z),nx=sg*(Z-z)/L,nz=-sg*(X-x)/L;if(L<.15)continue;await tzCede();for(const d of[.05,.1,.16,.22])if(cell((x+X)/2+nx*d,(z+Z)/2+nz*d).t===2&&L>bL){bL=L;bm=[x,z,X,Z,nx,nz,L]}}
   await tzCede();if(!bm)continue;const[x,z,X,Z,nx,nz,L]=bm,mx=(x+X)/2+nx*.004,mz=(z+Z)/2+nz*.004,tx=nz,tz=-nx,w=Math.min(.12,L*.35),y=y1+h*.80,i=k++%8,u=i%2*.5,v=1-((i>>1)+1)*.25;quad(mR,[mx-tx*w,y,mz-tz*w],[mx+tx*w,y,mz+tz*w],[mx+tx*w,y+w*.5*.62,mz+tz*w],[mx-tx*w,y+w*.5*.62,mz-tz*w],.5,.25,BL,u,v)}await tzCede();COX.rotulos=k}
 // ---------- depuradora: decantadores, digestores y valla ----------
 await tzCede();for(const[x,z,r,y,k]of D.tanques){await tzCede();const n=24,h=k?.17:.055;await tzCede();for(let i=0;i<n;i++){await tzCede();const a=i/n*6.2832,b=(i+1)/n*6.2832,pa=[x+Math.cos(a)*r,z+Math.sin(a)*r],pb=[x+Math.cos(b)*r,z+Math.sin(b)*r],m=k?mDep:mLosa;quad(m,[pb[0],y-.02,pb[1]],[pa[0],y-.02,pa[1]],[pa[0],y+h,pa[1]],[pb[0],y+h,pb[1]],1,1);
   if(k){const c1=.62;arriba(mDep,[pa[0],y+h,pa[1]],[pb[0],y+h,pb[1]],[x+Math.cos(b)*r*c1,y+h+.035,z+Math.sin(b)*r*c1],[x+Math.cos(a)*r*c1,y+h+.035,z+Math.sin(a)*r*c1]);arriba(mDep,[x+Math.cos(a)*r*c1,y+h+.035,z+Math.sin(a)*r*c1],[x+Math.cos(b)*r*c1,y+h+.035,z+Math.sin(b)*r*c1],[x,y+h+.047,z],null)}
   else{const s=.9;arriba(mLosa,[pa[0],y+h,pa[1]],[pb[0],y+h,pb[1]],[x+Math.cos(b)*r*s,y+h,z+Math.sin(b)*r*s],[x+Math.cos(a)*r*s,y+h,z+Math.sin(a)*r*s]);quad(mLosa,[x+Math.cos(a)*r*s,y+h-.012,z+Math.sin(a)*r*s],[x+Math.cos(b)*r*s,y+h-.012,z+Math.sin(b)*r*s],[x+Math.cos(b)*r*s,y+h,z+Math.sin(b)*r*s],[x+Math.cos(a)*r*s,y+h,z+Math.sin(a)*r*s],1,1);arriba(mAgu,[x+Math.cos(a)*r*s,y+h-.01,z+Math.sin(a)*r*s],[x+Math.cos(b)*r*s,y+h-.01,z+Math.sin(b)*r*s],[x,y+h-.01,z],null)}}
  await tzCede();if(!k)caja(mGal,x,y+h,z,r*1.9,.004,.012,x*3)}
 await tzCede();{const V=D.valla,n=V.length/3;await tzCede();for(let i=0;i<n;i++){await tzCede();const j=(i+1)%n,x=V[3*i],z=V[3*i+1],y=V[3*i+2],X=V[3*j],Z=V[3*j+1],Y=V[3*j+2],t=cell((x+X)/2,(z+Z)/2).t;if(t===2||cell(x,z).t===2)continue;caja(mVal,x,y-.005,z,.0016,.045,.0016);if(cell(X,Z).t===2)continue;await tzCede();for(const h of[.004,.021,.038]){await tzCede();const a=[x,y+h,z],b=[X,Y+h,Z],c=[X,Y+h+.0014,Z],d=[x,y+h+.0014,z];quad(mVal,a,b,c,d,1,1);quad(mVal,b,a,d,c,1,1)}}}
 // ---------- cementerio de Coruxo: tapia encalada y calles de nichos ----------
 await tzCede();{const Q=D.cem,n=Q.length/2,y=D.cemY[1],yb=D.cemY[0]-.02;const pl=[];await tzCede();for(let i=0;i<n;i++){await tzCede();pl.push([Q[2*i],Q[2*i+1]]);}
  await tzCede();for(const[i,j,k]of THREE.ShapeUtils.triangulateShape(pl.map(p=>new THREE.Vector2(...p)),[])){await tzCede();arriba(mAce,[pl[i][0],y+.003,pl[i][1]],[pl[j][0],y+.003,pl[j][1]],[pl[k][0],y+.003,pl[k][1]],null,16);}
  await tzCede();for(let i=0;i<n;i++){await tzCede();const a=pl[i],b=pl[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),tr=i===2?[[0,.4],[.52,1]]:[[0,1]];   // la puerta, al este, hacia la iglesia
   await tzCede();for(const[f,g]of tr){await tzCede();const x=a[0]+(b[0]-a[0])*(f+g)/2,z=a[1]+(b[1]-a[1])*(f+g)/2,l=L*(g-f);caja(mCal,x,yb,z,l,y-yb+.05,.007,an);caja(mBor,x,y+.05,z,l+.004,.004,.011,an)}}
  await tzCede();for(let f=0;f<4;f++){await tzCede();for(let c=0;c<3;c++){await tzCede();const x=23.76+c*.31,z=94.46+f*.133;if(!corxDen(Q,x+.14,z)||!corxDen(Q,x-.13,z+.03)||!corxDen(Q,x+.14,z-.03))continue;const w=.25,h=.062,l=.04;caja(mNic,x,y,z,w,h,l,-.03,BL,16,16);caja(mCal,x,y+h,z,w+.012,.005,l+.012,-.03)}}
  await tzCede();for(const[x,z]of[[23.53,94.42],[23.53,94.95],[24.42,94.4],[24.4,94.86]]){await tzCede();arbPon(x,y,z,.014,.14,'ab')}}
 // ---------- farolas de las calles nuevas ----------
 await tzCede();const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),VV=new THREE.Vector3(),S1=new THREE.Vector3(),EJ=new THREE.Vector3(0,1,0);
 const inst=(geo,mat,L,nom,som=true)=>{if(!L.length)return;const c=new Map();for(const q of L){const k=Math.floor(q[0]/5)+','+Math.floor(q[2]/5);if(!c.has(k))c.set(k,[]);c.get(k).push(q)}for(const l of c.values()){const im=new THREE.InstancedMesh(geo,mat,l.length);l.forEach(([x,y,z,a,sx,sy],i)=>{QQ.setFromAxisAngle(EJ,a||0);M4.compose(VV.set(x,y,z),QQ,S1.set(sx||1,sy||sx||1,sx||1));im.setMatrixAt(i,M4)});im.name=nom;im.castShadow=som&&!LT;im.receiveShadow=true;im.computeBoundingSphere();G.add(im)}};
 await tzCede();{const far=[];await tzCede();for(const L of D.fal){await tzCede();let s=.2;await tzCede();for(let i=4;i+3<L.length;i+=4){await tzCede();s+=Math.hypot(L[i]-L[i-4],L[i+1]-L[i-3]);if(s<.42)continue;const dx=L[i]-L[i-4],dz=L[i+1]-L[i-3],l=Math.hypot(dx,dz)||1;let nx=-dz/l,nz=dx/l;if(cell(L[i]+nx*.05,L[i+1]+nz*.05).t!==2){nx=-nx;nz=-nz}if(cell(L[i]+nx*.05,L[i+1]+nz*.05).t!==2||cell(L[i]-nx*.012,L[i+1]-nz*.012).t===2)continue;s=0;far.push([L[i]-nx*.004,L[i+2],L[i+1]-nz*.004,Math.atan2(-nz,nx)])}}
  await tzCede();const p=new THREE.CylinderGeometry(.0011,.0018,.15,6);await tzCede();p.translate(0,.075,0);const b=new THREE.BoxGeometry(.03,.0014,.0014);await tzCede();b.translate(.014,.149,0);const g=mergeGeometries([p,b]),l=new THREE.BoxGeometry(.012,.0018,.004);await tzCede();l.translate(.03,.1478,0);await tzCede();inst(g,mAci,far,'farolas_coruxo');await tzCede();inst(l,mLuz,far,'farolas_coruxo',false);await tzCede();COX.farolas=far.length}
 // ---------- xuncos, garzas y paneles de la xunqueira ----------
 await tzCede();{const JU=['#7d7a45','#6c7440','#8c8150','#5f6a3a'],hs=[];await tzCede();for(let k=0;k<9;k++){await tzCede();const g=new THREE.ConeGeometry(.0014,.028+.012*(k%3),3);g.translate(0,.015,0);g.rotateX((k%3-1)*.22);g.rotateZ(((k*2)%5-2)*.12);g.translate(Math.cos(k*2.4)*.0016*k,0,Math.sin(k*2.4)*.0016*k);hs.push(g)}await tzCede();const g=mergeGeometries(hs);
  await tzCede();for(let t=0;t<4;t++){await tzCede();inst(g,M({color:new THREE.Color(JU[t]),roughness:1}),D.junco.filter((q,i)=>q[4]===t&&(!LT||i%3===0)).map(q=>[q[0],q[2]-.002,q[1],q[0]*37%6.28,q[3]]),'juncos_coruxo',false);}
  await tzCede();if(!LT){const p=[],c=(g,x,y,z)=>{g.translate(x,y,z);p.push(g.index?g.toNonIndexed():g)};await tzCede();c(new THREE.CylinderGeometry(.0003,.0003,.009,4),-.0008,.0045,0);await tzCede();c(new THREE.CylinderGeometry(.0003,.0003,.009,4),.0008,.0045,0);const cu=new THREE.SphereGeometry(.003,8,6);await tzCede();cu.scale(1,.75,1.9);await tzCede();c(cu,0,.0108,0);const cl=new THREE.CylinderGeometry(.0005,.0008,.008,5);await tzCede();cl.rotateX(.35);await tzCede();c(cl,0,.016,.0062);await tzCede();c(new THREE.SphereGeometry(.0011,6,5),0,.0202,.0078);const pi=new THREE.ConeGeometry(.0005,.005,4);await tzCede();pi.rotateX(1.57);await tzCede();c(pi,0,.02,.0112);await tzCede();inst(mergeGeometries(p),M({color:0xf4f4f0}),D.garzas.map(q=>[q[0],q[2],q[1],q[3],1.25]),'garzas_coruxo',false)}}
 await tzCede();const panel=(x,z,an,t1,t2,f,w=.05,alt=.035)=>{const y=sueloRap(x,z);if(y==null)return;const t=tex(512,256,(g,W,H)=>{g.fillStyle=f;g.fillRect(0,0,W,H);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(10,10,W-20,H-20);g.fillStyle='#fff';g.textAlign='center';g.font='bold 66px Arial,sans-serif';g.fillText(t1,W/2,t2?118:150,W-50);if(t2){g.font='44px Arial,sans-serif';g.fillText(t2,W/2,190,W-50)}}),m=M({map:t,roughness:.5}),c=Math.cos(an),s=Math.sin(an),p=(u,h,o)=>[x+c*u-s*o,y+h,z+s*u+c*o];
  quad(m,p(-w,alt,.001),p(w,alt,.001),p(w,alt+w,.001),p(-w,alt+w,.001),1,1);quad(mGal,p(w,alt,-.001),p(-w,alt,-.001),p(-w,alt+w,-.001),p(w,alt+w,-.001),1,1);for(const u of[-w*.8,w*.8]){const q=p(u,0,0);caja(mGal,q[0],y,q[2],.002,alt+w,.002,an)}};
 await tzCede();panel(29.75,80.95,2.7,'XUNQUEIRA','do Lagares','#2f6b3a',.034,.014);await tzCede();panel(28.94,83.42,.1,'EDAR LAGARES','','#2d5f86',.036,.02);await tzCede();panel(25.62,95.2,2.9,'CORUXO','Vigo','#33415c',.036,.03);
 // ---------- árboles donde los hay de verdad ----------
 await tzCede();{const ES=['eu','pi','fr','ma','ab'],sob=[];let n=0;await tzCede();for(const[x,z,y,e,r,h]of D.arb){await tzCede();if(LT&&(n++%3))continue;if(!arbPon(x,y-.004,z,r,h,ES[e]))sob.push([x,y-.004,z,x*37%6.28,r,h,e])}
  await tzCede();if(sob.length&&typeof TREE_GEO!=='undefined'){const mt=M({roughness:.9,vertexColors:true}),c=new Map();await tzCede();for(const q of sob){await tzCede();const k=Math.floor(q[0]/3)+','+Math.floor(q[2]/3)+(q[6]===2||q[6]===3?'r':'c');if(!c.has(k))c.set(k,[]);c.get(k).push(q)}await tzCede();const CO=['#5d7a5a','#3d6e48','#4a7a3c','#5d8a45','#3f6634'].map(k=>new THREE.Color(k));
   await tzCede();for(const[k,l]of c){await tzCede();const im=new THREE.InstancedMesh(k.endsWith('r')?TREE_R:TREE_GEO,mt,l.length);l.forEach(([x,y,z,a,r,h,e],i)=>{QQ.setFromAxisAngle(EJ,a);M4.compose(VV.set(x,y,z),QQ,S1.set(r,h,r));im.setMatrixAt(i,M4);im.setColorAt(i,CO[e])});im.name='arboles';im.computeBoundingSphere();G.add(im)}}await tzCede();COX.arb=[D.arb.length,sob.length]}
 // ---------- la costa ----------
 await tzCede();if(D.costa)try{M_ver=M({color:0x2f9a4a,roughness:.7});corxCosta({tri,quad,arriba,caja,malla,inst,tex,M,PO,panel,rn,cub,mSil,mBor,mCal,mTej,mTie,mAsf,mBla,mGal,mAci,mLuz,mAce,mVal,mLosa,mCas},D.costa,G,LT)}catch(e){COX.errC=String(e)+' '+String(e.stack).slice(0,500);console.warn('coruxo costa',e)}
 // ---------- mallas, por trozos de 7 u para que se descarten las que no se ven ----------
 const SUE=new Set([mAsf,mAce,mPas,mTie,mRen]),PAR=new Set([mNav,mCas,mHor,mCal,mSil,mNic,mDep,mLosa,mCub,mTej,mMod]);let tr=0;
 await tzCede();for(const[m,q]of B){await tzCede();if(m.map&&m.vertexColors&&q.p.length&&m!==mNav&&m!==mCub&&m!==mCas)SUE.add(m);if(m===COX.mAre)SUE.add(m);   // la roca y la arena de la costa es suelo
  const T_=new Map();await tzCede();for(let i=0;i<q.p.length;i+=9){await tzCede();const k=Math.floor(q.p[i]/7)+','+Math.floor(q.p[i+2]/7);let t=T_.get(k);if(!t)T_.set(k,t=[]);t.push(i/9)}
  await tzCede();for(const t of T_.values()){await tzCede();const p=new Float32Array(t.length*9),u=new Float32Array(t.length*6),c=m.vertexColors?new Float32Array(t.length*9):null;t.forEach((k,j)=>{for(let e=0;e<9;e++){p[j*9+e]=q.p[k*9+e];if(c)c[j*9+e]=q.c[k*9+e]}for(let e=0;e<6;e++)u[j*6+e]=q.u[k*6+e]});tr+=t.length;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));if(c)g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
   const o=new THREE.Mesh(g,m);o.name=m===mPas?'corx_paso':SUE.has(m)?'corx_calles':m===mCub||m===mTej?'corx_cubiertas':PAR.has(m)?'corx_paredes':'corx_piezas';o.receiveShadow=true;await tzCede();o.castShadow=PAR.has(m)&&!LT;G.add(o);
   if(SUE.has(m)||PAR.has(m))try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}
   if(m===mPas)o.raycast=function(rc,out){if(corxDebajo(rc.ray.origin.x,rc.ray.origin.z,rc))return;THREE.Mesh.prototype.raycast.call(this,rc,out)};
   if(SUE.has(m))GROUND.push(o);else if(PAR.has(m)&&window.OBST)window.OBST.push(o)}}
 // muros, sebes, postes, parras y arbustos de las parcelas (las piezas de bouzas.js, sobre un grupo vacío)
 await tzCede();if(JD)try{const r=new THREE.Group(),pz={id:'coruxo'};bzCrea(r,JD,pz);if(pz.G){r.remove(pz.G);G.add(pz.G)}}catch(e){COX.errJ=String(e);console.warn('coruxo jardín',e)}
 await tzCede();scene.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();COX.G=G;await tzCede();COX.tri=tr;await tzCede();COX.ms=Math.round(performance.now()-t0);await tzCede();try{EDR.clear()}catch(e){}}
// Quien circula por la VG-20 por debajo de un paso no sube al tablero: si el coche que pregunta ya va claramente más bajo, el
// rayo del suelo atraviesa el tablero. Los rayos que no son verticales (cámara) lo ven siempre.
function corxDebajo(x,z,rc){if(rc.ray.direction.y>-.99)return false;let yt=null;for(const Q of COX.pasos||[])for(const q of Q)if(q.v&&Math.abs(q.x-x)<.14&&Math.abs(q.z-z)<.14){yt=q.y;break}if(yt==null)return false;
 if(driving&&P.gy!=null&&Math.hypot(P.x-x,P.y-z)<.09)return P.gy<yt-.06;
 for(const c of TRAF)if(c.z!=null&&Math.abs(c.x-x)<.06&&Math.abs(c.y-z)<.06)return c.z<yt-.06;return false}
setTimeout(()=>{try{if(COX.off||typeof DESTINOS==='undefined')return;for(const d of[['⛪ Igrexa de San Salvador de Coruxo',25.3,94.5],['🏭 Polígono de Coruxo (Ricardo Mella)',30.1,82.0],['🌾 Xunqueira do Lagares',30.9,81.25],['🏖️ Praia do Vao',8.3,85.0],['🪨 A Foz e O Fechiño (Coruxo)',14.6,80.9]])if(!DESTINOS.some(q=>q[0]===d[0]))DESTINOS.push(d)}catch(e){}},0);
// ---------- fin de coruxo.js
