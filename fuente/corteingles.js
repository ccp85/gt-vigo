// ---------- El Corte Inglés de Vigo (corteingles.js)
// La manzana entera entre la Gran Vía y la Rúa de Venezuela, con Street View, la ortofoto del IGN y OpenStreetMap como
// referencia (toda la geometría y las texturas son propias; sin rótulos ni logotipos). Va después de vzfachadas.js.
// · Volumen: el bloque de la manzana donde lo tiene el juego (medido con las mallas del catastro: 94 x 60 m), de siete
//   plantas. La fachada de la Gran Vía va paralela al bordillo, como la de verdad (antes iba torcida y se comía la acera).
// · Fachadas con relieve (cinLado): paños de placas de piedra gris claro de 10 m, separados por ranuras hundidas de cristal
//   oscuro con dos aletas de acero; remate corrido.
// · Visera de hormigón inclinada con el labio de acero, que baja a escalones con la cuesta y dobla redonda en las esquinas de
//   la Gran Vía. Debajo, el soportal de verdad: pilares forrados de acero, techo claro con líneas de luz en diagonal, suelo de
//   losas y los escaparates al fondo, encendidos, con maniquíes; entradas de cristal.
// · Tres banderas sobre la visera de la esquina de Ecuador y dos lonas enmarcadas con sus focos (dibujo propio).
// · En la esquina del este, los dos tambores redondos blancos de bandas horizontales con cintas de cristal.
// · Azotea sacada de la ortofoto (CIN_MAQ, CIN_DUC): casetones verdosos y blancos, conductos, lucernario de sierra y pasarela.
// · En la acera de la Gran Vía, el parterre con arces japoneses y arbustos (pgvAcera, en pergolasgv.js).
// Lo del catastro que había en la manzana (bloque, galerías, aletas y cajas en instancias) se esconde.
// window.__CIN_OFF=true (o ?corteingles=0) lo deja como antes; estado en window.__CIN.
const CIN={hecha:0,t:0,err:null,oc:0};window.__CIN=CIN;
try{if(new URLSearchParams(location.search).get('corteingles')==='0')window.__CIN_OFF=true}catch(e){}
// marco de la manzana: origen en el eje de Venezuela (s = 10), u a lo largo de la calle (hacia Pizarro), v hacia el norte
const CIN_O=[96.41,26.16],CIN_T=[0.9603,0.2785],CIN_N=[0.2785,-0.9603];
const CIN_U=[-.48,.82],CIN_V=[.19,1.03],CIN_H=.66;
function cinP(u,v){return[CIN_O[0]+CIN_T[0]*u+CIN_N[0]*v,CIN_O[1]+CIN_T[1]*u+CIN_N[1]*v]}
function cinUV(x,z){const dx=x-CIN_O[0],dz=z-CIN_O[1];return[dx*CIN_T[0]+dz*CIN_T[1],dx*CIN_N[0]+dz*CIN_N[1]]}
function cinDentro(x,z,m=0){const[u,v]=cinUV(x,z);return u>CIN_U[0]-m&&u<CIN_U[1]+m&&v>CIN_V[0]-m&&v<CIN_V[1]+m}
// línea de la fachada de la Gran Vía: u para cada v (paralela al bordillo) y giro de las cajas que van a lo largo de ella
function cinUG(v){return -.553+(v-.19)*.1345}
const CIN_GIRO=(()=>{const x=CIN_T[0]*.1345+CIN_N[0],z=CIN_T[1]*.1345+CIN_N[1];return Math.atan2(-x,-z)})();
// malla a mano: cuadriláteros que miran hacia «n», con uv y color; vigas de A a B; cajas en un marco (d a lo largo, n hacia fuera)
function cinQ(){const P=[],N=[],U=[],C=[],W=[1,1,1];
 const v3=(p,n,u,c)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);U.push(u[0],u[1]);C.push(c[0],c[1],c[2])};
 const q=(a,b,c,d,n,uv,col)=>{let x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  let l=Math.hypot(x,y,z)||1e-9;x/=l;y/=l;z/=l;uv=uv||[[0,0],[1,0],[1,1],[0,1]];const K=col?(Array.isArray(col[0])?col:[col,col,col,col]):[W,W,W,W];let V=[a,b,c,d],T=uv,Q=K;
  if(n&&x*n[0]+y*n[1]+z*n[2]<0){x=-x;y=-y;z=-z;V=[a,d,c,b];T=[uv[0],uv[3],uv[2],uv[1]];Q=[K[0],K[3],K[2],K[1]]}const nn=[x,y,z];for(const i of[0,1,2,0,2,3])v3(V[i],nn,T[i],Q[i])};
 // prisma de 8 esquinas: E = base (4) y tapa (4) en el mismo orden
 const prisma=(B,T,col,sinT)=>{const c=[0,1,2].map(i=>(B[0][i]+B[2][i]+T[0][i]+T[2][i])/4),h=(a,b)=>[(a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1],(a[2]+b[2])/2-c[2]];
  for(let i=0;i<4;i++){const j=(i+1)%4;q(B[i],B[j],T[j],T[i],h(B[i],T[j]),null,col)}if(!sinT){q(T[0],T[1],T[2],T[3],h(T[0],T[2]),null,col);q(B[0],B[1],B[2],B[3],h(B[0],B[2]),null,col)}};
 return{q,prisma,n:()=>P.length/9,geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}}}
// azotea según la ortofoto del IGN: [s,t,ancho,fondo (m),tono] con s de la Gran Vía a México y t de Ecuador a Venezuela
const CIN_MAQ=[[0.165,0.251,8.8,7.0,0],[0.262,0.244,4.9,4.9,0],[0.206,0.375,8.8,6.1,0],[0.149,0.497,8.8,6.1,0],[0.211,0.648,6.3,6.3,1],[0.299,0.615,7.0,7.9,1],[0.309,0.501,7.7,6.3,1],[0.372,0.485,7.7,7.0,0],[0.439,0.389,7.0,6.3,0],[0.46,0.501,6.3,6.3,0],[0.368,0.626,7.0,5.3,1],[0.436,0.635,7.9,10.5,1],[0.536,0.55,5.3,7.0,1],[0.542,0.406,5.3,3.5,1],[0.624,0.441,8.8,5.3,0],[0.673,0.431,5.3,5.3,0],[0.743,0.446,8.8,6.3,0],[0.722,0.565,8.8,7.9,0],[0.8,0.531,8.8,6.3,0],[0.625,0.716,8.8,6.3,0],[0.865,0.566,7.0,6.3,0],[0.775,0.77,7.0,6.3,1],[0.717,0.86,7.0,5.3,0],[0.66,0.862,8.8,14.0,1],[0.858,0.776,6.1,8.8,0],[0.515,0.832,8.8,8.8,1],[0.292,0.779,8.8,7.0,0],[0.279,0.917,8.8,7.0,0],[0.174,0.842,10.5,7.9,1],[0.923,0.416,5.3,5.3,0],[0.728,0.06,2.5,3.5,1]];
const CIN_DUC=[[[0.074,0.948],[0.118,0.886],[0.112,0.748],[0.145,0.708]],[[0.15,0.961],[0.231,0.883],[0.263,0.801]],[[0.446,0.052],[0.493,0.157],[0.582,0.128],[0.651,0.042]],[[0.223,0.375],[0.18,0.067]],[[0.328,0.148],[0.373,0.039]],[[0.278,0.475],[0.368,0.259],[0.439,0.144]],[[0.823,0.323],[0.874,0.222],[0.895,0.351],[0.877,0.44]],[[0.587,0.601],[0.622,0.516],[0.66,0.543]]];
function cinChk(){if(window.__CIN_OFF||CIN.hecha)return;const ahora=performance.now();if(ahora-CIN.t<900)return;CIN.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA)return;for(const[u,v]of[[0,.1],[-.6,.5],[.3,1.15]]){const p=cinP(u,v);if(sueloRap(p[0],p[1])==null)return}
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  const bb=o.userData.bbci||(o.userData.bbci=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>95.6&&bb.min.x<97.8&&bb.max.z>24.9&&bb.min.z<26.6){n++;if(g.boundsTree)nb++}});
 if(n<2)return;if(nb<n*.8&&(CIN.esp=(CIN.esp||0)+1)<40)return;if(CIN.firma!==n){CIN.firma=n;CIN.tf=ahora;return}if(ahora-CIN.tf<3000)return;
 CIN.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>cinCrea())}catch(e){console.warn('corteingles',e);CIN.err=String(e)+' '+String(e.stack).slice(0,600)}},700)}
setInterval(()=>{try{cinChk()}catch(e){}},2000);
// esconde lo del catastro dentro de la manzana (repetible: cada malla una vez por tamaño de índice)
function cinOculta(raiz=scene){let n=0;const M4=new THREE.Matrix4(),W4=new THREE.Matrix4(),Z4=new THREE.Matrix4().makeScale(0,0,0);
 raiz.traverse(o=>{if(!o.isMesh||(CIN.G&&o.parent===CIN.G))return;
  if(o.isInstancedMesh){if(!o.count)return;let c=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,M4);W4.multiplyMatrices(o.matrixWorld,M4);const q=W4.elements;if(q[0]===0&&q[5]===0&&q[10]===0)continue;
    if(cinDentro(q[12],q[14],.02)||cinPorche(q[12],q[14])){const g=sueloRap(q[12],q[14]);if(g!=null&&q[13]<g+.03)continue;o.setMatrixAt(i,Z4);c=true;n++}}if(c)o.instanceMatrix.needsUpdate=true;return}
  if(!/^(edificios|piezas|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;
  const k=o.uuid+':'+(I?I.count:P.count);if(CIN['h'+k])return;CIN['h'+k]=1;if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bb.max.x<95.6||bb.min.x>97.8||bb.max.z<24.9||bb.min.z>26.6)return;const e=o.matrixWorld.elements,cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j;let ch=false;
  for(let t=0;t+2<cnt;t+=3){let cx=0,cz=0;for(let j=0;j<3;j++){const v=ix(t+j),x=P.getX(v),y=P.getY(v),z=P.getZ(v);cx+=e[0]*x+e[4]*y+e[8]*z+e[12];cz+=e[2]*x+e[6]*y+e[10]*z+e[14]}
   if(!cinDentro(cx/3,cz/3,.03))continue;if(I){const a=I.getX(t);I.setX(t+1,a);I.setX(t+2,a)}else for(let j=1;j<3;j++)P.setXYZ(t+j,P.getX(t),P.getY(t),P.getZ(t));ch=true;n++}
  if(ch){if(I)I.needsUpdate=true;else P.needsUpdate=true;g.computeBoundingSphere();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});CIN.oc+=n;return n}
// franja del soportal que se sale del bloque del catastro (farolas y postes que se quedarían dentro de la visera)
function cinPorche(x,z){const[u,v]=cinUV(x,z);return v>CIN_V[0]&&v<CIN_V[1]&&u>cinUG(v)-.012&&u<=CIN_U[0]}
// el soportal se pisa: en el mapa de celdas pasa a zona peatonal
function cinCeldas(){let n=0;if(!MAPA||!MI)return;for(let v=CIN_V[0]+.02;v<CIN_V[1]-.02;v+=.4/MAPA.res)for(let d=-.03;d<.05;d+=.4/MAPA.res){const p=cinP(cinUG(v)+d,v),i=Math.round((p[0]-MAPA.ox)*MAPA.res),j=Math.round((p[1]-MAPA.oy)*MAPA.res);if(i<0||j<0||i>=MAPA.w||j>=MAPA.h)continue;const o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);if(t===3||t===6){MI[o]=200;n++}}CIN.celdas=n}
async function cinCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='corte_ingles';await tzCede();CIN.G=G;
 let s2=53;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const grano=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+r2())})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}};
 // ---- alturas: el suelo más bajo alrededor de la manzana; arriba, el remate ----
 let g0=9;await tzCede();for(let i=0;i<=12;i++){await tzCede();const f=i/12;await tzCede();for(const p of[cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*f,CIN_V[0]-.06),cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*f,CIN_V[1]+.06),cinP(CIN_U[0]-.06,CIN_V[0]+(CIN_V[1]-CIN_V[0])*f),cinP(CIN_U[1]+.06,CIN_V[0]+(CIN_V[1]-CIN_V[0])*f)]){await tzCede();const g=pgbAlto(p[0],p[1]);if(g!=null&&g>0)g0=Math.min(g0,g)}}
 await tzCede();const yB=g0-.03,yV=(()=>{let m=9;for(let i=0;i<=10;i++){const p=cinP(CIN_U[0]+(CIN_U[1]-CIN_U[0])*i/10,CIN_V[0]-.05);m=Math.min(m,pgbAlto(p[0],p[1]))}return m})(),yT=yV+CIN_H;
 await tzCede();CIN.suelo=+yV.toFixed(3);
 // ---- texturas ----
 // placas de piedra gris claro (8 x 8 por hoja: 9,6 x 5,6 m), con juntas, vetas y churretes de lluvia
 const tPIE=lienzo(LT?512:1024,LT?512:1024,(x,W,H)=>{x.fillStyle='#8f8d87';x.fillRect(0,0,W,H);const a=W/8,b=H/8;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const c=218+(r2()-.5)*18|0;x.fillStyle=`rgb(${c},${c-1},${c-5})`;x.fillRect(i*a+1.5,j*b+1.5,a-2.5,b-2.5);
   x.fillStyle='rgba(255,255,255,.16)';x.fillRect(i*a+1.5,j*b+1.5,a-2.5,1.5);for(let k=0;k<5;k++){const g=r2()<.6?90:235;x.fillStyle=`rgba(${g},${g},${g-6},${.04+r2()*.05})`;x.beginPath();x.ellipse((i+.1+r2()*.8)*a,(j+.1+r2()*.8)*b,a*(.05+r2()*.25),b*(.04+r2()*.16),r2()*3,0,7);x.save();x.clip();x.fillRect(i*a+2,j*b+2,a-4,b-4);x.restore()}}
  grano(x,W,H,LT?6000:22000,.07);for(let i=0;i<46;i++){const X=r2()*W,l=H*(.1+r2()*.5),y=r2()*H,g=x.createLinearGradient(0,y,0,y+l);g.addColorStop(0,`rgba(72,70,64,${.05+r2()*.1})`);g.addColorStop(1,'rgba(72,70,64,0)');x.fillStyle=g;x.fillRect(X,y,2+r2()*7,l)}});
 // hormigón de la visera, con el verdín de la lluvia
 await tzCede();const tHOR=lienzo(512,128,(x,W,H)=>{x.fillStyle='#b3b1aa';x.fillRect(0,0,W,H);grano(x,W,H,9000,.09);for(let i=0;i<60;i++){const X=r2()*W,l=H*(.2+r2()*.7),g=x.createLinearGradient(0,0,0,l);g.addColorStop(0,`rgba(58,56,50,${.1+r2()*.18})`);g.addColorStop(1,'rgba(58,56,50,0)');x.fillStyle=g;x.fillRect(X,0,3+r2()*12,l)}x.fillStyle='rgba(50,48,44,.5)';for(let i=0;i<4;i++)x.fillRect(i*W/4,0,2,H)});
 // cristal oscuro de las ranuras, una banda por planta
 const tRAN=lienzo(32,256,(x,W,H)=>{for(let i=0;i<8;i++){const g=x.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#4c5a66');g.addColorStop(1,'#232b33');x.fillStyle=g;x.fillRect(0,i*32,W,32);x.fillStyle='#171b1f';x.fillRect(0,i*32,W,3)}});
 // losas del soportal
 const tLOS=lienzo(256,256,(x,W,H)=>{x.fillStyle='#8d877e';x.fillRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const c=176+(r2()-.5)*22|0;x.fillStyle=`rgb(${c},${c-6},${c-15})`;x.fillRect(i*64+(j&1)*32+1,j*32+1,62,30)}grano(x,W,H,3500,.07)});
 // escaparates: cinco escenas propias con telas, tarimas y maniquíes, bajo focos cálidos; y la entrada de cristal (la sexta)
 await tzCede();const tESC=lienzo(1536,192,(x,W,H)=>{const w=256,mani=(X,y,k,ro,fa)=>{x.save();x.translate(X,y);x.scale(k,k);x.fillStyle='#e9ddcb';x.beginPath();x.ellipse(0,-92,6.5,8.5,0,0,7);x.fill();x.fillRect(-2.5,-85,5,8);x.fillRect(-10,-24,6,24);x.fillRect(4,-24,6,24);
   x.fillStyle=ro;x.beginPath();x.moveTo(-13,-78);x.lineTo(13,-78);x.lineTo(16,-48);x.lineTo(10,-46);x.lineTo(9,-52);if(fa){x.lineTo(20,-12);x.lineTo(-20,-12)}else{x.lineTo(11,-2);x.lineTo(2,-2);x.lineTo(0,-36);x.lineTo(-2,-2);x.lineTo(-11,-2)}x.lineTo(-9,-52);x.lineTo(-10,-46);x.lineTo(-16,-48);x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.16)';x.fillRect(-8,-74,4,58);x.restore()};
  const F=[['#b4691c','#f0b65a'],['#5d2631','#d88a62'],['#23485a','#9fc7c6'],['#6b5638','#efd9a8'],['#3c3a57','#c9a7c9']];
  for(let k=0;k<5;k++){x.save();x.beginPath();x.rect(k*w,0,w,H);x.clip();x.translate(k*w,0);const g=x.createRadialGradient(w/2,H*.45,10,w/2,H*.5,w*.62);g.addColorStop(0,F[k][1]);g.addColorStop(1,F[k][0]);x.fillStyle=g;x.fillRect(0,0,w,H);
   for(let i=0;i<w;i+=9){x.fillStyle=`rgba(${i%18?'0,0,0':'255,240,210'},${.05+r2()*.09})`;x.fillRect(i,0,5,H)}for(let i=0;i<4;i++){const X=32+i*64,h=x.createLinearGradient(0,0,0,H*.8);h.addColorStop(0,'rgba(255,240,200,.5)');h.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=h;x.beginPath();x.moveTo(X-3,0);x.lineTo(X+3,0);x.lineTo(X+28,H*.8);x.lineTo(X-28,H*.8);x.fill()}
   x.fillStyle='rgba(40,26,16,.75)';x.fillRect(0,H-22,w,22);const R=[['#1f2a38','#b3322c','#e8e0d2'],['#e6c27a','#20242b','#f0ebe0'],['#e9e4d8','#d9662f','#27415c'],['#7b2f3b','#2f4b3a','#c9b28a'],['#f2efe8','#8a4f9b','#2a2d36']][k];
   const n=2+(k&1);for(let i=0;i<n;i++)mani(w*(i+.75)/(n+.5),H-20-(i&1)*7,1.15+.12*((i+k)%2),R[i%3],(i+k)%2);
   for(let i=0;i<3;i++){const X=w*(.1+.36*i),a=12+r2()*13;x.fillStyle=R[(i+1)%3];x.fillRect(X,H-22-a,a*1.3,a);x.fillStyle='rgba(255,255,255,.3)';x.fillRect(X+a*.55,H-22-a,3,a)}x.restore()}
  x.save();x.translate(5*w,0);const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff0cf');g.addColorStop(1,'#b79a6d');x.fillStyle=g;x.fillRect(0,0,w,H);for(let i=0;i<16;i++){x.fillStyle=['#8a3b32','#36506a','#d8c7a4','#4d6648'][i&3]+'b0';x.fillRect(10+i*15,H*.52+r2()*14,11,H*.3)}x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<6;i++)x.fillRect(14+i*42,14,26,4);
  x.fillStyle='#33363a';for(const X of[0,62,125,188,250])x.fillRect(X,0,6,H);x.fillRect(0,0,w,7);x.fillRect(0,H*.24,w,5);x.fillRect(0,H-6,w,6);x.fillStyle='#d5d8da';for(const X of[118,133])x.fillRect(X,H*.45,3,H*.28);x.restore()});
 // lonas de la fachada: paisaje propio de las Cíes
 await tzCede();const tLON=lienzo(256,512,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,H*.62);g.addColorStop(0,'#27698f');g.addColorStop(.6,'#f2b06a');g.addColorStop(1,'#f7dfa6');x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle='#fff3cf';x.beginPath();x.arc(170,235,26,0,7);x.fill();x.fillStyle='#35506a';x.beginPath();x.moveTo(0,318);for(const p of[[34,262],[62,270],[96,232],[128,282],[150,318]])x.lineTo(p[0],p[1]);x.fill();x.fillStyle='#2b4259';x.beginPath();x.moveTo(140,318);for(const p of[[178,276],[205,284],[232,258],[256,290],[256,318]])x.lineTo(p[0],p[1]);x.fill();x.fillStyle='#f4efe4';x.fillRect(93,214,6,20);x.fillStyle='#1c6a86';x.fillRect(0,316,W,H);for(let i=0;i<150;i++){x.fillStyle=`rgba(255,${220+r2()*30|0},190,${.1+r2()*.4})`;x.fillRect(r2()*W,320+r2()*150,8+r2()*34,1.6)}
  x.fillStyle='#fdf8ec';x.beginPath();x.moveTo(74,404);x.lineTo(104,340);x.lineTo(108,404);x.fill();x.fillStyle='#8e2f2a';x.fillRect(66,406,52,6);x.fillStyle='#fdf8ec';x.font='700 44px Georgia,serif';x.textAlign='center';x.fillText('VIGO',W/2,74);x.font='500 15px Georgia,serif';x.fillText('mar por todas partes',W/2,98)});
 await tzCede();const tBAN=lienzo(384,128,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,128,H);x.strokeStyle='#5fb0e2';x.lineWidth=30;x.beginPath();x.moveTo(-8,-6);x.lineTo(136,134);x.stroke();x.fillStyle='#c8102e';x.fillRect(128,0,128,H);x.fillStyle='#ffc72c';x.fillRect(128,32,128,64);x.fillStyle='#12399a';x.fillRect(256,0,128,H);x.fillStyle='#ffd617';for(let i=0;i<12;i++){const a=i*Math.PI/6;x.beginPath();x.arc(320+Math.cos(a)*36,64+Math.sin(a)*36,5,0,7);x.fill()}});
 // tambores de la esquina: bandas blancas y cintas de cristal (una planta cada 3,8 m)
 const tTA=lienzo(128,512,(x,W,H)=>{x.fillStyle='#eceae4';x.fillRect(0,0,W,H);const n=8,h=H/n;for(let k=0;k<n;k++){const y=k*h;
   const g=x.createLinearGradient(0,y+h*.3,0,y+h*.78);g.addColorStop(0,'#8fb0c4');g.addColorStop(1,'#46606f');x.fillStyle=g;x.fillRect(0,y+h*.3,W,h*.48);
   x.fillStyle='#b8bcbe';for(let i=0;i<W;i+=32)x.fillRect(i,y+h*.3,2,h*.48);x.fillStyle='#d9d7d0';x.fillRect(0,y+h*.78,W,3)}
  x.fillStyle='#5c5f62';x.fillRect(0,H-h*1.1,W,h*1.1);x.fillStyle='#2a3036';x.fillRect(0,H-h,W,h*.9);grano(x,W,H,2500,.04)});
 await tzCede();tTA.repeat.set(6,1);
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const PIE=M(0xffffff,{map:tPIE,roughness:.86,vertexColors:true}),VIS=M(0xffffff,{map:tHOR,roughness:.92}),RAN=M(0xffffff,{map:tRAN,roughness:.18,metalness:.35}),LOS=M(0xffffff,{map:tLOS,roughness:.75}),ACE=M(0xa9adb0,{roughness:.34,metalness:.62}),TEC=M(0xd6d3cc,{roughness:.7,emissive:0x8a7050,emissiveIntensity:.22}),BRO=M(0x6b6156,{roughness:.55,emissive:0x3a2c1c,emissiveIntensity:.35}),
  ESC=M(0xffffff,{map:tESC,emissiveMap:tESC,emissive:0xffffff,emissiveIntensity:.55,roughness:.35}),LUZL=new THREE.MeshBasicMaterial({color:0xffd9a0}),LON=M(0xffffff,{map:tLON,roughness:.8}),BAN=M(0xffffff,{map:tBAN,roughness:.9,side:THREE.DoubleSide}),TA=M(0xffffff,{map:tTA,roughness:.6}),HOR=M(0x8b8a86,{roughness:.9}),HORC=M(0xa3a29d,{roughness:.9}),AZO=M(0x596067,{roughness:.95,side:THREE.DoubleSide}),
  ATI=M(0xb2b0aa,{roughness:.9}),MAQ=M(0xc9ccc8,{roughness:.7}),MAQV=M(0xb5c2b3,{roughness:.7}),CON=M(0xd9dad6,{roughness:.5,metalness:.3}),VID=M(0x2a333b,{roughness:.2,metalness:.4}),
  BLA=M(0xeceae4,{roughness:.7});
 await tzCede();const PARTS=new Map(),add=(mat,g)=>{if(!PARTS.has(mat))PARTS.set(mat,[]);PARTS.get(mat).push(g)};
 const ANG=-Math.atan2(CIN_T[1],CIN_T[0]);
 const caja=(mat,w,h,d,u,v,y,rot=0)=>{const p=cinP(u,v);add(mat,pgbCaja(w,h,d,p[0],y,p[1],ANG+rot))};
 // ---- bloque: cuatro fachadas (Venezuela, México, Ecuador y Gran Vía: el exterior a la derecha) ----
 const C=[cinP(cinUG(CIN_V[0]),CIN_V[0]),cinP(CIN_U[1],CIN_V[0]),cinP(CIN_U[1],CIN_V[1]),cinP(cinUG(CIN_V[1]),CIN_V[1])];
 const Q={},m_=(k,mat)=>(Q[k]||(Q[k]={m:mat,q:cinQ()})).q,pie=m_('pie',PIE),vis=m_('vis',VIS),ran=m_('ran',RAN),los=m_('los',LOS),ace=m_('ace',ACE),tec=m_('tec',TEC),bro=m_('bro',BRO),esc=m_('esc',ESC),lin=m_('lin',LUZL),lon=m_('lon',LON),ban=m_('ban',BAN);
 const alt=(x,z)=>{const g=pgbAlto(x,z);return g==null||g<yB-.12||g>yV+.12?yV:g},UP=[0,1,0],DN=[0,-1,0],VL=.03,VH=.037,RD=.04,GR=.0196,HL=.096;
 await tzCede();const NB=[9,6,9,6],REC=[.042,.012,.042,.066],caras=[];
 await tzCede();for(let e=0;e<4;e++){await tzCede();const A=C[e],B=C[(e+1)%4],L=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/L,(B[1]-A[1])/L];caras.push({A,L,d,n:[-d[1],d[0]],p:L/NB[e],N:NB[e],rec:REC[e]})}
 await tzCede();CIN.bY=[];const hEsq={};
 await tzCede();for(let e=0;e<4;e++){await tzCede();const F=caras[e],{A,L,d,n,p,N,rec}=F,X=(s,o,y)=>[A[0]+d[0]*s+n[0]*o,y,A[1]+d[1]*s+n[1]*o],n3=[n[0],0,n[1]],d3=[d[0],0,d[1]],m3=[-d[0],0,-d[1]],
   ra=caras[(e+3)%4].rec,rb=caras[(e+1)%4].rec,cur=[e===0||e===3,e===2||e===3],// esquinas redondas: las dos de la Gran Vía
   g=(s,o)=>{const q=X(s,o,0);return alt(q[0],q[2])},box=(t,s0,s1,o0,o1,y0,y1)=>t.prisma([X(s0,o0,y0),X(s1,o0,y0),X(s1,o1,y0),X(s0,o1,y0)],[X(s0,o0,y1),X(s1,o0,y1),X(s1,o1,y1),X(s0,o1,y1)]);
  const hs=[];await tzCede();for(let i=0;i<N;i++){await tzCede();let m=-9;await tzCede();for(let k=0;k<=4;k++)m=Math.max(m,g((i+k/4)*p,.02));await tzCede();hs.push(Math.min(m+HL,yV+.115))}
  await tzCede();for(let i=0;i<N;i++){await tzCede();const s0=i*p,s1=s0+p,abre=e!==1&&!(e===0&&s1>L-.3),hc=hs[i],ht=hc+VH;if(e===3)CIN.bY[N-1-i]=ht;
   // ranura a cada lado y paño de piedra en medio, con el tono algo distinto en cada uno y más oscuro arriba y abajo
   const a=s0+GR/2,b=s1-GR/2,k=1.0+r2()*.1,Y=[[ht-.01,.84],[ht+.05,.97],[yT-.07,1],[yT-.016,.86]];
   await tzCede();for(let j=0;j<3;j++){const[y0,c0]=Y[j],[y1,c1]=Y[j+1],o=.004,C0=[c0*k,c0*k,c0*k],C1=[c1*k,c1*k,c1*k],V=y=>(y-yB)/.14;pie.q(X(a,o,y0),X(b,o,y0),X(b,o,y1),X(a,o,y1),n3,[[a/.1334,V(y0)],[b/.1334,V(y0)],[b/.1334,V(y1)],[a/.1334,V(y1)]],[C0,C0,C1,C1]);
    for(const[s,m]of[[a,m3],[b,d3]])pie.q(X(s,o,y0),X(s,-.014,y0),X(s,-.014,y1),X(s,o,y1),m,[[0,V(y0)],[.13,V(y0)],[.13,V(y1)],[0,V(y1)]],[C0,C0,C1,C1])}
   await tzCede();for(const[q0,q1]of[[s0,a],[b,s1]]){const V=y=>(y-yB)/.6;ran.q(X(q0,-.012,ht-.01),X(q1,-.012,ht-.01),X(q1,-.012,yT-.004),X(q0,-.012,yT-.004),n3,[[0,V(ht)],[1,V(ht)],[1,V(yT)],[0,V(yT)]])}
   await tzCede();for(const s of[a-.0012,b+.0012])box(ace,s-.0011,s+.0011,-.012,.0062,ht-.004,yT-.012);
   // ---- planta baja
   await tzCede();const ga=(s,o)=>g(s,o)+.0016,sa=abre?Math.max(s0,i===0?ra:0):s0,sb=abre?Math.min(s1,i===N-1?L-rb:L):s1,o=abre?-rec:.0015,yb=Math.min(g(sa,o),g(sb,o))-.02;
   bro.q(X(sa,o,yb),X(sb,o,yb),X(sb,o,hc+.002),X(sa,o,hc+.002),n3);
   await tzCede();{const l=sb-sa,ent=e===3?i===1||i===4||i===0:i%4===1,y0=Math.max(g(sa,o),g(sb,o)),nv=l>.09?2:1,u=(j,t)=>(j+t)/6;
    if(ent){const w=Math.min(l*.8,.095),c=(sa+sb)/2,yy=Math.min(g(c-w/2,o),g(c+w/2,o));esc.q(X(c-w/2,o+.0012,yy),X(c+w/2,o+.0012,yy),X(c+w/2,o+.0012,y0+.074),X(c-w/2,o+.0012,y0+.074),n3,[[u(5,0),0],[u(5,1),0],[u(5,1),1],[u(5,0),1]]);box(ace,c-w/2-.002,c+w/2+.002,o,o+.004,y0+.074,y0+.0775)}
    else for(let j=0;j<nv;j++){const w=l/nv*.9,c=sa+l*(j+.5)/nv,z=(i*2+j+e*2)%5,ya=y0+.013,yc=y0+.074,f=.0018;esc.q(X(c-w/2,o+.0012,ya),X(c+w/2,o+.0012,ya),X(c+w/2,o+.0012,yc),X(c-w/2,o+.0012,yc),n3,[[u(z,.01),.01],[u(z,.99),.01],[u(z,.99),1],[u(z,.01),1]]);
     for(const[q0,q1,y1,y2]of[[c-w/2-f,c+w/2+f,ya-f*1.6,ya],[c-w/2-f,c+w/2+f,yc,yc+f*1.6],[c-w/2-f,c-w/2,ya,yc],[c+w/2,c+w/2+f,ya,yc]])box(ace,q0,q1,o,o+.0035,y1,y2)}}
   await tzCede();if(!abre){box(vis,s0,s1,0,.012,hc,ht-.012);continue}
   // ---- visera: frente inclinado de hormigón, labio de acero, cara de arriba y techo del soportal con sus líneas de luz
   const va=i===0&&cur[0]?RD:s0,vb=i===N-1&&cur[1]?L-RD:s1;if(i===0)hEsq[e+'a']=hc;if(i===N-1)hEsq[e+'b']=hc;
   vis.q(X(va,VL,hc+.004),X(vb,VL,hc+.004),X(vb,VL-.005,ht-.002),X(va,VL-.005,ht-.002),n3,[[va/.28,0],[vb/.28,0],[vb/.28,1],[va/.28,1]]);vis.q(X(va,VL-.005,ht-.002),X(vb,VL-.005,ht-.002),X(vb,-.012,ht),X(va,-.012,ht),UP,[[va/.28,.8],[vb/.28,.8],[vb/.28,1],[va/.28,1]]);
   box(ace,va,vb,VL-.004,VL+.0012,hc-.001,hc+.0045);tec.q(X(va,VL-.003,hc),X(vb,VL-.003,hc),X(vb,-rec-.002,hc),X(va,-rec-.002,hc),DN);
   await tzCede();for(const[s,m]of[[va,m3],[vb,d3]])vis.q(X(s,VL,hc),X(s,-.012,hc),X(s,-.012,ht),X(s,VL-.005,ht-.002),m,[[0,0],[.15,0],[.15,1],[.03,1]]);
   await tzCede();for(let j=0;j<2;j++){const s=va+(vb-va)*(.1+.48*j),l=(vb-va)*.3,w=.0011,y=hc-.0008,o0=-rec+.012,o1=VL-.012;lin.q(X(s-w,o0,y),X(s+w,o0,y),X(s+l+w,o1,y),X(s+l-w,o1,y),DN)}
   // suelo de losas del soportal
   await tzCede();for(let j=0;j<3;j++){const q0=va+(vb-va)*j/3,q1=va+(vb-va)*(j+1)/3;los.q(X(q0,.004,ga(q0,.004)),X(q1,.004,ga(q1,.004)),X(q1,-rec,ga(q1,-rec)),X(q0,-rec,ga(q0,-rec)),UP,[[q0/.09,0],[q1/.09,0],[q1/.09,.7],[q0/.09,.7]])}
   // pilar de acero, más ancho abajo, en cada ranura
   await tzCede();{const pil=s=>{const y0=g(s,-.004)-.01,w=.0075,v=.0058,o0=-.017,o1=.004;ace.prisma([X(s-w,o0,y0),X(s+w,o0,y0),X(s+w,o1,y0),X(s-w,o1,y0)],[X(s-v,o0,hc+.001),X(s+v,o0,hc+.001),X(s+v,o1,hc+.001),X(s-v,o1,hc+.001)],null,1)};if(i>0)pil(s0);if(i===N-1&&e!==3&&!cur[1])pil(s1-.01)}}
  // remate corrido
  await tzCede();box(vis,-.004,L+.004,-.02,.0075,yT-.016,yT+.004)}
 await tzCede();add(AZO,pgbTapa(C,yT));
 // ---- esquinas redondas de la visera (Gran Vía con Venezuela y con Ecuador)
 await tzCede();for(const[e1,e2]of[[3,0],[2,3]]){await tzCede();const F=caras[e1],K=caras[e2],Pc=K.A,n1=F.n,n2=K.n,c0=[Pc[0]-(n1[0]+n2[0])*RD,Pc[1]-(n1[1]+n2[1])*RD],R=RD+VL,hc=Math.min(hEsq[e1+'b'],hEsq[e2+'a']),ht=hc+VH,nA=LT?6:12;
  const a1=Math.atan2(n1[1],n1[0]);let da=Math.atan2(n2[1],n2[0])-a1;await tzCede();while(da>Math.PI)da-=2*Math.PI;await tzCede();while(da<-Math.PI)da+=2*Math.PI;await tzCede();const pt=(t,r,y)=>[c0[0]+Math.cos(a1+da*t)*r,y,c0[1]+Math.sin(a1+da*t)*r];
  await tzCede();for(let i=0;i<nA;i++){await tzCede();const t=i/nA,t1=(i+1)/nA,m=pt((t+t1)/2,1,0),nn=[m[0]-c0[0],0,m[2]-c0[1]],c=y=>[c0[0],y,c0[1]],U=[[t*.4,0],[t1*.4,0],[t1*.4,1],[t*.4,1]];vis.q(pt(t,R,hc+.004),pt(t1,R,hc+.004),pt(t1,R-.005,ht-.002),pt(t,R-.005,ht-.002),nn,U);vis.q(pt(t,R-.005,ht-.002),pt(t1,R-.005,ht-.002),c(ht),c(ht),UP,U);tec.q(pt(t,R-.002,hc),pt(t1,R-.002,hc),c(hc),c(hc),DN);
   ace.q(pt(t,R+.0012,hc-.001),pt(t1,R+.0012,hc-.001),pt(t1,R+.0012,hc+.0045),pt(t,R+.0012,hc+.0045),nn);los.q(pt(t,.044,alt(pt(t,.044,0)[0],pt(t,.044,0)[2])+.0016),pt(t1,.044,alt(pt(t1,.044,0)[0],pt(t1,.044,0)[2])+.0016),c(alt(c0[0],c0[1])+.0016),c(alt(c0[0],c0[1])+.0016),UP,[[t,0],[t1,0],[t1,.5],[t,.5]])}
  await tzCede();{const q=[Pc[0]-(n1[0]+n2[0])*.012,Pc[1]-(n1[1]+n2[1])*.012],y0=alt(q[0],q[1])-.01,s=.0085,E=(w,y)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([a,b])=>[q[0]+F.d[0]*a+F.n[0]*b,y,q[1]+F.d[1]*a+F.n[1]*b]);ace.prisma(E(s,y0),E(s*.8,hc+.001),null,1)}
  // tres banderas sobre la visera de la esquina de Ecuador (Galicia, España y Europa)
  await tzCede();if(e1===2)for(let i=0;i<3;i++){await tzCede();const b=pt(.2+.3*i,R-.02,ht-.002),w=.0009,yf=ht+.082;ace.prisma([[b[0]-w,b[1],b[2]-w],[b[0]+w,b[1],b[2]-w],[b[0]+w,b[1],b[2]+w],[b[0]-w,b[1],b[2]+w]],[[b[0]-w,yf,b[2]-w],[b[0]+w,yf,b[2]-w],[b[0]+w,yf,b[2]+w],[b[0]-w,yf,b[2]+w]]);
   const t=[Math.cos(a1+da*(.2+.3*i)+.9),Math.sin(a1+da*(.2+.3*i)+.9)],on=k=>Math.sin(k*1.5+i)*.0016*k/3,f=(k,y)=>[b[0]+t[0]*k*.0058-t[1]*on(k),y-k*.0022,b[2]+t[1]*k*.0058+t[0]*on(k)];await tzCede();for(let k=0;k<5;k++)ban.q(f(k,yf-.034),f(k+1,yf-.034),f(k+1,yf-.002),f(k,yf-.002),null,[[(i+k/5)/3,0],[(i+(k+1)/5)/3,0],[(i+(k+1)/5)/3,1],[(i+k/5)/3,1]])}}
 // ---- lonas enmarcadas con tres focos en el primer paño de Venezuela y en el de Ecuador junto a la Gran Vía
 await tzCede();for(const[e,i]of[[0,0],[2,8]]){await tzCede();const F=caras[e],s=(i+.5)*F.p,X=(q,o,y)=>[F.A[0]+F.d[0]*q+F.n[0]*o,y,F.A[1]+F.d[1]*q+F.n[1]*o],w=.041,y0=yV+.24,y1=yV+.53,n3=[F.n[0],0,F.n[1]];lon.q(X(s-w,.0075,y0),X(s+w,.0075,y0),X(s+w,.0075,y1),X(s-w,.0075,y1),n3);
  const bx=(q0,q1,o0,o1,a,b)=>ace.prisma([X(q0,o0,a),X(q1,o0,a),X(q1,o1,a),X(q0,o1,a)],[X(q0,o0,b),X(q1,o0,b),X(q1,o1,b),X(q0,o1,b)]);bx(s-w-.002,s+w+.002,.004,.009,y0-.004,y0);bx(s-w-.002,s+w+.002,.004,.009,y1,y1+.004);bx(s-w-.002,s-w,.004,.009,y0,y1);bx(s+w,s+w+.002,.004,.009,y0,y1);
  await tzCede();for(const k of[-.028,0,.028]){await tzCede();bx(s+k-.0005,s+k+.0005,.006,.03,y1+.004,y1+.005);bx(s+k-.0035,s+k+.0035,.028,.032,y1+.001,y1+.005)}}
 await tzCede();for(const k in Q){await tzCede();if(Q[k].q.n())add(Q[k].m,Q[k].q.geo());}
 // ---- azotea: casetones, conductos, lucernario de sierra y pasarela del borde, según la ortofoto
 await tzCede();const enA=(s,t)=>cinP(cinUG(CIN_V[1]-t*(CIN_V[1]-CIN_V[0]))*(1-s)+CIN_U[1]*s,CIN_V[1]-t*(CIN_V[1]-CIN_V[0])),cR=(mat,s,t,w,f,h,y,rot=0)=>{const q=enA(s,t);add(mat,pgbCaja(w*.0139,h,f*.0139,q[0],y+h/2,q[1],ANG+rot))},yA=yT+.004;
 await tzCede();CIN_MAQ.forEach(([s,t,w,f,c],i)=>{if(LT&&i%2)return;const h=.03+((i*7)%5)*.007;cR(c?MAQ:MAQV,s,t,w,f,h,yA);cR(CON,s,t,w*.5,f*.5,.006,yA+h);if(i%3===0)cR(HOR,s,t+.001,w*1.06,f*1.06,.004,yA)});
 await tzCede();for(const[s,t]of[[.045,.5]]){await tzCede();cR(BLA,s,t,2.2,54,.02,yA);}await tzCede();cR(AZO,.12,.42,8,42,.018,yA);await tzCede();cR(AZO,.62,.1,26,8,.03,yA);
 await tzCede();for(let i=0;i<6;i++){await tzCede();cR(CON,.36,.79+i*.026,13,1.1,.022,yA,.0);}
 await tzCede();for(const D of CIN_DUC){await tzCede();for(let i=1;i<D.length;i++){await tzCede();const a=enA(D[i-1][0],D[i-1][1]),b=enA(D[i][0],D[i][1]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new THREE.BoxGeometry(l+.012,.02,.014);g.rotateY(-Math.atan2(b[1]-a[1],b[0]-a[0]));g.translate((a[0]+b[0])/2,yA+.03,(a[1]+b[1])/2);add(CON,g)}}
 // ---- los dos tambores redondos de la esquina del este ----
 await tzCede();for(const[u,v,r,h]of[[CIN_U[1]-.095,CIN_V[0]+.08,.095,CIN_H+.01],[CIN_U[1]-.27,CIN_V[0]+.05,.065,CIN_H-.06]]){await tzCede();const p=cinP(u,v);const g=new THREE.CylinderGeometry(r,r,h+(yV-yB),LT?20:44,1,false);g.translate(p[0],yB+(h+(yV-yB))/2,p[1]);add(TA,g);
  add(HOR,pgbCil(r+.004,r+.004,.012,p[0],yV+h+.006,p[1],LT?20:36));add(AZO,pgbCil(r-.002,r-.002,.004,p[0],yV+h+.012,p[1],LT?20:36))}
 // ---- juntar por material ----
 await tzCede();for(const[mat,gs]of PARTS){await tzCede();const L=gs.map(g=>{let h=g.index?g.toNonIndexed():g;if(!h.attributes.uv)h.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(h.attributes.position.count*2),2));
   for(const k of Object.keys(h.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv'&&!(k==='color'&&mat.vertexColors))h.deleteAttribute(k);if(!h.attributes.normal)h.computeVertexNormals();return h});
  const m=new THREE.Mesh(mergeGeometries(L),mat);m.name='corte_ingles';m.castShadow=!LT;m.receiveShadow=true;G.add(m)}
 await tzCede();scene.add(G);await tzCede();try{pgvAcera(G)}catch(e){console.warn('pgvAcera',e);CIN.err='acera '+e}await tzCede();try{cinCeldas()}catch(e){console.warn('cinCeldas',e)}await tzCede();cinOculta();let k=0;const iv=setInterval(()=>{try{cinOculta()}catch(e){}if(++k>30)clearInterval(iv)},2000);
 await tzCede();CIN.ms=Math.round(performance.now()-t0)}
// ---------- fin de corteingles.js
