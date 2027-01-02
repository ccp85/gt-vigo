// ---------- Casa do Concello, Praza do Rei y Castelo de San Sebastián (sansebastian.js) ----------
// Con OpenStreetMap, Google Earth, Street View y fotos como referencia (toda la geometría es propia). Zona 'puerto'.
// · Casa do Concello de Vigo (proyecto de 1971, inaugurada en 1976; rehecha en dic 2026 con la ortofoto y Street View de 2025-26):
//   bloque norte de tres plantas con bandas voladas de hormigón, la torre de nueve alturas con machones claros en las esquinas,
//   antepechos de piedra rosada y las dos últimas plantas en vuelo, cubierta roja y escalera de incendios; el auditorio de muro
//   blanco con el pico al oeste y la cubierta en curva; la portada de corten; el ala de entrada con sus banderas; la Policía Local.
// · Praza do Rei: explanada de una pieza (retícula parda y losa gris), con las dos escaleras redondas del aparcamiento, farolas
//   rojas y bancos; tapa el ramal de calle que la partía en el mapa.
// · Castelo de San Sebastián (s. XVII): lo que queda al norte del Concello. Recinto de muralla de sillería en talud con
//   cordón y parapeto, baluartes en punta con sus garitas (las dos del norte), y arriba el jardín: césped, paseos de
//   sauló, el cruceiro, bancos y farolas; escaleras de granito con pasamanos a los lados este y oeste.
// La huella del Concello y la plaza salen de los bloques del catastro y las calles de OpenStreetMap del juego; el castillo
// de la posición real (42.23689, -8.72663) pasada al mapa con el mismo ajuste que el Monte do Castro.
const SS={hecha:0};window.__SS=SS;
// foto de prueba desde un punto cualquiera (consola: __SS.foto([x,y,z],[tx,ty,tz]))
SS.foto=(p,t,f=50)=>{const R=window.__R;const c=new THREE.PerspectiveCamera(f,R.domElement.width/R.domElement.height,.003,60);c.position.set(...p);c.lookAt(...t);R.render(scene,c);return R.domElement.toDataURL('image/jpeg',.85)};
function ssChk(){if(!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z)return;
 // si la zona se descarga al alejarse y vuelve a cargarse, hay que montarlo otra vez en la nueva
 if(SS.hecha){if(!SS.root||SS.root===z.root)return;SS.hecha=0;SS.esp=0;SS.G=null}
 if(sueloRap(85.6,20.6)==null||sueloRap(85.6,21.8)==null||sueloRap(85.6,19.6)==null)return;
 let n=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;n++;if(o.geometry.boundsTree)nb++});if(!n||nb<n*.8&&(SS.esp=(SS.esp||0)+1)<40)return;
 SS.hecha=1;const r=SS.root=z.root;setTimeout(async ()=>{if(!r.parent){SS.hecha=0;return}try{await tzMonta(()=>ssCrea(r))}catch(e){console.warn('sansebastian',e);SS.err=String(e)+' '+String(e.stack).slice(0,600)}},2500)}
async function ssCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='concello_sansebastian';
 const K=.0139,m=v=>v*K,VM=.025;// horizontal: 1 m = .0139; en vertical las plantas del juego miden .072 (3 m ≈ .075)
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 let s2=1719;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const ruido=(x,W,H,n,a=.3,c1=255,c0=0)=>{for(let i=0;i<n;i++){const g=r2()<.5?c0:c1;x.fillStyle=`rgba(${g},${g},${g},${r2()*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}};
 // ---- texturas
 // sillería de la muralla: hiladas irregulares de granito con musgo y manchas de humedad abajo
 await tzCede();const tSIL=lienzo(256,256,(x,W,H)=>{x.fillStyle='#5e5a52';x.fillRect(0,0,W,H);let y=0;while(y<H){const hf=18+r2()*16|0;let i=-r2()*40;while(i<W){const w=30+r2()*46,v=(r2()-.5)*30;x.fillStyle=`rgb(${150+v|0},${144+v|0},${130+v|0})`;x.fillRect(i+1.5,y+1.5,w-3,hf-3);if(i+w>W)x.fillRect(i+1.5-W,y+1.5,w-3,hf-3);i+=w}y+=hf}
  ruido(x,W,H,6000,.22,250,20);for(let i=0;i<60;i++){x.fillStyle=`rgba(${60+r2()*30|0},${80+r2()*30|0},50,${.08+r2()*.14})`;x.beginPath();x.arc(r2()*W,r2()*H,3+r2()*16,0,7);x.fill()}
  for(let i=0;i<14;i++){x.fillStyle=`rgba(30,28,24,${.05+r2()*.08})`;x.fillRect(r2()*W,0,2+r2()*6,H)}});
 // fachada del cuerpo bajo: antepecho de granito y ventana corrida con montantes (una planta, un módulo de ~4 m)
 const tFAC=lienzo(256,128,(x,W,H)=>{x.fillStyle='#b9b3a6';x.fillRect(0,0,W,H);ruido(x,W,H,2500,.18,255,40);x.fillStyle='rgba(60,55,48,.5)';x.fillRect(0,0,W,2);x.fillRect(0,46,W,2);x.fillRect(W/2-1,0,2,48);
  const g=x.createLinearGradient(0,52,0,120);g.addColorStop(0,'#3c4650');g.addColorStop(.55,'#24303a');g.addColorStop(1,'#1a2229');x.fillStyle=g;x.fillRect(0,52,W,66);
  x.fillStyle='rgba(170,195,215,.22)';x.fillRect(0,52,W,10);x.fillStyle='#2b2620';for(let i=0;i<=4;i++)x.fillRect(i*W/4-3,52,6,66);x.fillRect(0,84,W,3);x.fillStyle='#8d877b';x.fillRect(0,118,W,10)});
 // fachada de la torre: ventana vertical entre aletas (las aletas son piezas aparte)
 await tzCede();const tTOR=lienzo(128,128,(x,W,H)=>{x.fillStyle='#b4aea1';x.fillRect(0,0,W,H);ruido(x,W,H,1500,.18,255,40);
  const g=x.createLinearGradient(0,18,0,110);g.addColorStop(0,'#46525c');g.addColorStop(1,'#1c252c');x.fillStyle=g;x.fillRect(14,18,W-28,92);x.fillStyle='rgba(170,195,215,.25)';x.fillRect(14,18,W-28,8);
  x.fillStyle='#2b2620';x.fillRect(W/2-2,18,4,92);x.fillRect(14,66,W-28,3);x.fillStyle='rgba(50,45,40,.45)';x.fillRect(0,H-3,W,3)});
 // muro ciego del Auditorio: placas de granito
 const tPLA=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a9a396';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=(r2()-.5)*18;x.fillStyle=`rgb(${174+v|0},${168+v|0},${156+v|0})`;x.fillRect(i*128+2,j*64+2,124,60)}ruido(x,W,H,5000,.16,255,30)});
 // losas de la plaza: cuadrados grandes de granito claro con bandas de granito oscuro cada ~6 m
 const tPZA=lienzo(256,256,(x,W,H)=>{x.fillStyle='#8d887e';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=(r2()-.5)*16;x.fillStyle=`rgb(${190+v|0},${185+v|0},${174+v|0})`;x.fillRect(i*64+1,j*64+1,62,62)}
  x.fillStyle='#6f6a62';x.fillRect(0,0,W,10);x.fillRect(0,0,10,H);ruido(x,W,H,9000,.2,255,20);for(let i=0;i<30;i++){x.fillStyle=`rgba(40,38,34,${r2()*.08})`;x.beginPath();x.arc(r2()*W,r2()*H,4+r2()*12,0,7);x.fill()}});
 await tzCede();const tCES=lienzo(256,256,(x,W,H)=>{x.fillStyle='#4f7a37';x.fillRect(0,0,W,H);for(let i=0;i<9000;i++){const v=r2();x.fillStyle=v<.5?`rgba(30,60,20,${r2()*.35})`:`rgba(150,190,90,${r2()*.3})`;x.fillRect(r2()*W,r2()*H,1,2+r2()*3)}
  for(let i=0;i<25;i++){x.fillStyle=`rgba(120,110,60,${r2()*.15})`;x.beginPath();x.arc(r2()*W,r2()*H,5+r2()*14,0,7);x.fill()}});
 const tSAU=lienzo(256,256,(x,W,H)=>{x.fillStyle='#b9a886';x.fillRect(0,0,W,H);ruido(x,W,H,14000,.35,255,60)});
 const tGRV=lienzo(128,128,(x,W,H)=>{x.fillStyle='#8a8780';x.fillRect(0,0,W,H);ruido(x,W,H,6000,.4,240,30)});
 const tLET=lienzo(1024,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#e9e4d6';x.font='bold 86px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CONCELLO DE VIGO',W/2,H/2+4)});await tzCede();tLET.wrapS=tLET.wrapT=THREE.ClampToEdgeWrapping;
 const tMON=lienzo(256,128,(x,W,H)=>{x.fillStyle='#8f8a7f';x.fillRect(0,0,W,H);ruido(x,W,H,3000,.2,255,30);x.fillStyle='#2a2722';x.font='bold 34px Georgia,serif';x.textAlign='center';x.fillText('PRAZA',W/2,52);x.fillText('DO REI',W/2,96)});
 const tPAN=lienzo(256,160,(x,W,H)=>{x.fillStyle='#4a3a28';x.fillRect(0,0,W,H);x.fillStyle='#efe6cf';x.fillRect(8,8,W-16,H-16);x.fillStyle='#3a2d1e';x.font='bold 22px Georgia,serif';x.textAlign='center';x.fillText('CASTELO DE',W/2,38);x.fillText('SAN SEBASTIÁN',W/2,64);
  x.font='15px Georgia,serif';x.fillText('Século XVII · BIC',W/2,90);x.fillStyle='#7a6a50';for(let i=0;i<3;i++)x.fillRect(30,104+i*12,W-60-r2()*50,4)});
 await tzCede();const bandera=k=>lienzo(192,128,(x,W,H)=>{if(k===0){x.fillStyle='#c60b1e';x.fillRect(0,0,W,H);x.fillStyle='#ffc400';x.fillRect(0,H/4,W,H/2)}
  else if(k===1){x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle='#0a7fc2';x.lineWidth=26;x.beginPath();x.moveTo(0,0);x.lineTo(W,H);x.stroke()}
  else if(k===2){x.fillStyle='#003399';x.fillRect(0,0,W,H);x.fillStyle='#ffcc00';for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.arc(W/2+Math.cos(a)*36,H/2+Math.sin(a)*36,5,0,7);x.fill()}}
  else{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#7a1c2b';x.fillRect(0,0,W*.3,H);x.fillStyle='#d8b23c';x.beginPath();x.arc(W*.62,H/2,22,0,7);x.fill()}});
 const SIL=M(0xffffff,{map:tSIL,roughness:.93}),FAC=M(0xffffff,{map:tFAC,roughness:.6,metalness:.1}),TOR=M(0xffffff,{map:tTOR,roughness:.6,metalness:.1}),PLA=M(0xffffff,{map:tPLA,roughness:.85}),
  PZA=M(0xffffff,PO({map:tPZA,roughness:.9},-3)),CES=M(0xffffff,PO({map:tCES,roughness:1},-2)),SAU=M(0xffffff,PO({map:tSAU,roughness:1},-5)),GRV=M(0xffffff,{map:tGRV,roughness:1}),
  GRA=M(0xb3ad9f,{roughness:.9}),GRA2=M(0x8f897d,{roughness:.93}),GRAO=M(0x6a655c,{roughness:.95}),HOR=M(0x9c968b,{roughness:.9}),VID=M(0x26313a,{roughness:.12,metalness:.6}),
  NEG=M(0x24272b,{metalness:.55,roughness:.45}),INOX=M(0xc9ccd0,{metalness:.85,roughness:.3}),MAD=M(0x6b4a30,{roughness:.85}),TRO=M(0x5a4636,{roughness:1}),
  HOJ=M(0x355f2c,{roughness:.95,flatShading:true}),HOJ2=M(0x4b7535,{roughness:.95,flatShading:true}),SET=M(0x2c4f26,{roughness:1,flatShading:true}),
  LUZ=M(0xfff4d6,{emissive:0xffd890,emissiveIntensity:.05}),LET=new THREE.MeshStandardMaterial({map:tLET,transparent:true,alphaTest:.4,roughness:.5,metalness:.3}),
  MON=M(0xffffff,{map:tMON,roughness:.85}),PAN=M(0xffffff,{map:tPAN,roughness:.7}),BAN=[0,1,2,3].map(k=>M(0xffffff,{map:bandera(k),side:THREE.DoubleSide,roughness:.8}));
 await tzCede();const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),RAWS=new Map(),raw=(mat,arr,uv,solid=false)=>{const MP=solid?RAWS:RAW;if(!MP.has(mat))MP.set(mat,{p:[],u:[]});const R=MP.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // cuadrilátero A-B-C-D; con no=[nx,nz] (hacia fuera) se da la vuelta si hace falta para que mire hacia fuera
 await tzCede();const quad=(mat,A,B,C,D,uv,solid,no)=>{if(no){const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],nz=e1[0]*e2[1]-e1[1]*e2[0];
   if(nx*no[0]+nz*no[1]<0){raw(mat,[...A,...C,...B,...A,...D,...C],[uv[0],uv[1],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],solid);return}}
  raw(mat,[...A,...B,...C,...A,...C,...D],[uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[0],uv[1],uv[4],uv[5],uv[6],uv[7]],solid)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);return a/2};
 await tzCede();const ccw=P=>area(P)>0?P.slice():P.slice().reverse();
 // normal horizontal del lado a-b que mira hacia fuera del polígono P
 const outN=(P,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(dentroP(P,(a[0]+b[0])/2+n[0]*.003,(a[1]+b[1])/2+n[1]*.003))n=[-n[0],-n[1]];return n};
 const zonas=[],huella=P=>zonas.push(P);
 // plano horizontal de un polígono (ShapeGeometry) a la altura y, UV en unidades/esc
 const tapa=(P,y,mat,esc,solid=false,abajo=false)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);if(!abajo){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}}
  g.computeVertexNormals();const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)/esc,p.getZ(i)/esc);p.setY(i,y)}const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(prep(g,true));return g};
 // paredes de un polígono entre y0(x,z) e y1, UV: u en metros/escU, v por plantas (alto hv)
 await tzCede();const paredes=(P,y0f,y1,mat,escU,hv,solid=true,y0v=null)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-5)continue;const n=Math.max(1,Math.round(L/m(4)));
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],ya=y0f(p[0],p[1]),yb=y0f(q[0],q[1]),u0=L*k/n/escU,u1=L*(k+1)/n/escU,base=y0v==null?y1:y0v;
    quad(mat,[p[0],ya,p[1]],[q[0],yb,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]],[u0,(ya-base)/hv,u1,(yb-base)/hv,u1,(y1-base)/hv,u0,(y1-base)/hv],solid,outN(P,a,b))}}};
 // ---- quitar del catastro lo que cae dentro (por encima del suelo)
 const quitaBloque=(Q)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;let R_=0;for(const q of Q)R_=Math.max(R_,Math.hypot(q[0]-cx,q[1]-cz));
  const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let k=0;root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.parent===G||!/^(edificios|tejados|cubiertas)/.test(o.name))return;const g=o.geometry,ix=g.index,pos=g.attributes.position;if(!pos)return;if(!g.boundingBox)g.computeBoundingBox();
   const bb=g.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.x<cx-R_||bb.min.x>cx+R_||bb.max.z<cz-R_||bb.min.z>cz+R_)return;const mw=o.matrixWorld;let ch=0;const I=j=>ix?ix.getX(j):j,cnt=ix?ix.count:pos.count;
   for(let i=0;i+2<cnt;i+=3){a.fromBufferAttribute(pos,I(i)).applyMatrix4(mw);b.fromBufferAttribute(pos,I(i+1)).applyMatrix4(mw);c.fromBufferAttribute(pos,I(i+2)).applyMatrix4(mw);
    const mx=(a.x+b.x+c.x)/3,mz=(a.z+b.z+c.z)/3;if(dentroP(Q,mx,mz)&&Math.max(a.y,b.y,c.y)>gy(mx,mz)+.004){if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}}
   if(ch){if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;k+=ch;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});return k};
 // ---- allanar un trozo del mapa: quita bordillos y murillos estrechos (apertura morfológica de radio r) y baja hasta ahí lo que sobresalga
 await tzCede();const llano=(P,r,mez,p=.02)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const nx=Math.ceil((x1-x0)/p),nz=Math.ceil((z1-z0)/p),w=nx+1,N=w*(nz+1),B=new Float32Array(N),K=Math.round(r/p),id=(i,j)=>j*w+i;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)B[id(i,j)]=gy(x0+i*p,z0+j*p);
  const paso=(A,f)=>{const C=new Float32Array(N),D=new Float32Array(N);for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=A[id(i,j)];for(let k=Math.max(0,i-K);k<=Math.min(nx,i+K);k++)v=f(v,A[id(k,j)]);C[id(i,j)]=v}for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let v=C[id(i,j)];for(let k=Math.max(0,j-K);k<=Math.min(nz,j+K);k++)v=f(v,C[id(i,k)]);D[id(i,j)]=v}return D};
  let H=paso(paso(B,Math.min),Math.max);for(let n=0;n<24;n++){const Q=H.slice();for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let a=0,c=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+u,J=j+v;if(I>=0&&J>=0&&I<=nx&&J<=nz){a+=Q[id(I,J)];c++}}H[id(i,j)]=a/c}}
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const k=id(i,j),t=mez?Math.min(1,Math.max(0,mez(x0+i*p,z0+j*p))):0;H[k]=(H[k]*(1-t)+B[k]*t)+.004}
  const alt=(x,z)=>{const u=Math.min(nx-1e-3,Math.max(0,(x-x0)/p)),v=Math.min(nz-1e-3,Math.max(0,(z-z0)/p)),i=u|0,j=v|0,a=u-i,b=v-j;return(H[id(i,j)]*(1-a)+H[id(i+1,j)]*a)*(1-b)+(H[id(i,j+1)]*(1-a)+H[id(i+1,j+1)]*a)*b};
  const a=new THREE.Vector3(),inv=new THREE.Matrix4(),bx=new THREE.Box3();let baj=0;const nom=new Set();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||/^(edificios|tejados|cubiertas|piezas|aceras|faldon|calzada|lineas|verde)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;const g=o.geometry,pos=g.attributes.position;if(!pos||pos.isInterleavedBufferAttribute)return;if(!g.boundingBox)g.computeBoundingBox();bx.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(bx.max.x<x0||bx.min.x>x1||bx.max.z<z0||bx.min.z>z1)return;
   inv.copy(o.matrixWorld).invert();let ch=0;for(let i=0;i<pos.count;i++){a.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);if(a.x<x0||a.x>x1||a.z<z0||a.z>z1||!dentroP(P,a.x,a.z))continue;const h=alt(a.x,a.z)-.004;if(a.y>h&&a.y<h+.075){a.y=h;a.applyMatrix4(inv);pos.setXYZ(i,a.x,a.y,a.z);ch++}}
   if(ch){pos.needsUpdate=true;baj+=ch;nom.add(o.name+':'+ch);if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}if(o.layers.mask!==1&&o.material&&o.material.clone)o.material=o.material.clone()}});
  (SS.llano=SS.llano||[]).push([baj,[...nom].slice(0,12)]);return alt};
 // recorta aceras, bordillos y calzada por el borde de P: lo de dentro se quita y lo que queda a caballo se trocea
 await tzCede();const CORTES=[];const recorta=P=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const L=[...CORTES];root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!/^(aceras|faldon|calzada|lineas|verde|tierra)/.test(o.name))return;for(let q=o;q;q=q.parent)if(q===G)return;L.push(o)});let n=0;
  for(const o of L){const g=o.geometry,at=g.attributes,pos=at.position,ix=g.index;if(!pos||pos.isInterleavedBufferAttribute)continue;const cnt=ix?ix.count:pos.count,I=j=>ix?ix.getX(j):j,v=[0,1,2].map(()=>new THREE.Vector3()),nm=Object.keys(at),out={};for(const k of nm)out[k]=[];let ch=0;
   const lee=i=>{const q={};for(const k of nm){const A=at[k],w=[];for(let c=0;c<A.itemSize;c++)w.push(A.getComponent(i,c));q[k]=w}return q},med=(a,b)=>{const q={};for(const k of nm)q[k]=a[k].map((x,i)=>(x+b[k][i])/2);return q},pw=q=>{const w=new THREE.Vector3(...q.position).applyMatrix4(o.matrixWorld);return w};
   const parte=(a,b,c,d)=>{const A=pw(a),B=pw(b),C=pw(c),fu=Math.max(A.x,B.x,C.x)<x0||Math.min(A.x,B.x,C.x)>x1||Math.max(A.z,B.z,C.z)<z0||Math.min(A.z,B.z,C.z)>z1,l=[A.distanceTo(B),B.distanceTo(C),C.distanceTo(A)],m_=Math.max(...l);
    if(!fu&&m_>.012&&d<18&&!(dentroP(P,A.x,A.z)&&dentroP(P,B.x,B.z)&&dentroP(P,C.x,C.z)&&m_<.06)){if(l[0]===m_){const e=med(a,b);parte(a,e,c,d+1);parte(e,b,c,d+1)}else if(l[1]===m_){const e=med(b,c);parte(a,b,e,d+1);parte(a,e,c,d+1)}else{const e=med(c,a);parte(a,b,e,d+1);parte(e,b,c,d+1)}return}
    if(!fu&&dentroP(P,(A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3))return;for(const q of[a,b,c])for(const k of nm)out[k].push(...q[k])};
   for(let i=0;i+2<cnt;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(pos,I(i+k)).applyMatrix4(o.matrixWorld);if(Math.max(v[0].x,v[1].x,v[2].x)<x0||Math.min(v[0].x,v[1].x,v[2].x)>x1||Math.max(v[0].z,v[1].z,v[2].z)<z0||Math.min(v[0].z,v[1].z,v[2].z)>z1)continue;if(v[0].equals(v[1]))continue;
    // ¿toca el polígono? se mira con una rejilla de puntos del triángulo
    let toca=false;for(let a=0;a<=12&&!toca;a++)for(let b=0;a+b<=12;b++){const c=12-a-b;if(dentroP(P,(v[0].x*a+v[1].x*b+v[2].x*c)/12,(v[0].z*a+v[1].z*b+v[2].z*c)/12)){toca=true;break}}if(!toca)continue;
    const Q=[lee(I(i)),lee(I(i+1)),lee(I(i+2))];parte(Q[0],Q[1],Q[2],0);if(ix){const i0=ix.getX(i);ix.setX(i+1,i0);ix.setX(i+2,i0)}else for(const j of[i+1,i+2])pos.setXYZ(j,pos.getX(i),pos.getY(i),pos.getZ(i));ch++}
   if(!ch)continue;n+=ch;if(ix)ix.needsUpdate=true;else pos.needsUpdate=true;if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}if(o.layers.mask!==1&&o.material&&o.material.clone)o.material=o.material.clone();
   if(out.position.length){const h=new THREE.BufferGeometry();for(const k of nm)h.setAttribute(k,new THREE.Float32BufferAttribute(out[k],at[k].itemSize));const mm=new THREE.Mesh(h,o.material);mm.name=o.name+'_corte';mm.receiveShadow=o.receiveShadow;mm.matrixAutoUpdate=false;mm.matrix.copy(o.matrixWorld);G.add(mm);mm.updateMatrixWorld(true);CORTES.push(mm)}}
  (SS.corte=SS.corte||[]).push(n)};
 // bordillo de hormigón donde el terreno de fuera queda más alto que el suelo nuevo
 await tzCede();const reborde=(P,alt,fuera)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.02),no=outN(P,a,b),q=k=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];for(let k=0;k<n;k++){const p=q(k),r=q(k+1),hp=fuera(p[0]+no[0]*.02,p[1]+no[1]*.02),hr=fuera(r[0]+no[0]*.02,r[1]+no[1]*.02),ap=alt(...p),ar=alt(...r);if(hp<ap+.003&&hr<ar+.003||hp>ap+.09)continue;
   quad(CON,[p[0],ap-.002,p[1]],[r[0],ar-.002,r[1]],[r[0],Math.max(ar,hr),r[1]],[p[0],Math.max(ap,hp),p[1]],[k*.1,.2,k*.1+.1,.2,k*.1+.1,.4,k*.1,.4],false,[-no[0],-no[1]])}}};
 // suelo nuevo de una pieza: malla de paso p con altura alt; mat y uv según el punto
 const manta=(P,alt,p,sel)=>{let x0=9e9,x1=-9e9,z0=9e9,z1=-9e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}const SU=[];for(let z=z0;z<z1;z+=p)for(let x=x0;x<x1;x+=p){const cx=x+p/2,cz=z+p/2;if(!dentroP(P,cx,cz))continue;const h=(a,b)=>[a,alt(a,b),b],q=[h(x,z),h(x,z+p),h(x+p,z+p),h(x+p,z)],[mat,uv]=sel(cx,cz),T_=[q[0],q[1],q[2],q[0],q[2],q[3]];raw(mat,T_.flat(),T_.flatMap(uv));SU.push(...T_.flat())}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(SU,3));g.computeVertexNormals();SUELO.push(g)};
 // ---- piezas sueltas
 await tzCede();const arbol=(x,z,s=1,y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.14)*s,m(.2)*s,m(3)*s,6),TRO,x,yy+m(1.5)*s,z);if(arbPon(x,yy,z,m(2.5)*s,m(6.9)*s,'fr'))return;const h=new THREE.IcosahedronGeometry(m(2.1)*s,1);h.scale(1,1.15,1);add(h,r2()<.5?HOJ:HOJ2,x,yy+m(4.4)*s,z);
  const h2=new THREE.IcosahedronGeometry(m(1.3)*s,0);add(h2,HOJ2,x+m(.9)*s,yy+m(5.4)*s,z-m(.5)*s)};
 const banco=(x,z,ry,y=null)=>{const yy=y==null?gy(x,z):y;add(cub(m(1.9),m(.42),m(.55)),GRA,x,yy+m(.21),z,ry,true);add(cub(m(1.8),m(.06),m(.5)),MAD,x,yy+m(.45),z,ry)};
 const farola=(x,z,H=m(7),y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.09),m(.13),H,8),NEG,x,yy+H/2,z,0,true);add(cub(m(.9),m(.08),m(.3)),NEG,x,yy+H,z);add(cub(m(.6),m(.05),m(.22)),LUZ,x,yy+H-m(.06),z)};
 await tzCede();const farolaC=(x,z,y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.07),m(.1),m(3.2),8),NEG,x,yy+m(1.6),z,0,true);add(cil(m(.22),m(.12),m(.55),6),LUZ,x,yy+m(3.45),z);add(new THREE.ConeGeometry(m(.3),m(.25),6),NEG,x,yy+m(3.85),z)};
 const cruceiro=(x,z,y,a=0)=>{for(let k=0;k<3;k++){const s=m(2.4-k*.6);add(cub(s,m(.3),s),GRA2,x,y+m(.15+k*.3),z,a,k===0)}add(cub(m(.6),m(.55),m(.6)),GRA,x,y+m(1.17),z,a);
  const H=m(4.4);add(cil(m(.14),m(.17),H,8),GRA,x,y+m(1.45)+H/2,z,0,true);add(cub(m(.45),m(.3),m(.45)),GRA,x,y+m(1.45)+H+m(.15),z,a);const yc=y+m(1.45)+H+m(.3);
  add(cub(m(.17),m(1.05),m(.17)),GRA,x,yc+m(.52),z,a);add(cub(m(.75),m(.17),m(.17)),GRA,x,yc+m(.68),z,a);add(cub(m(.22),m(.4),m(.13)),GRA2,x,yc+m(.55),z,a)};
 await tzCede();const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const SUELO=[];// rampas invisibles de las escaleras (entran como suelo)
 // escalera recta de granito: de a (arriba, ya) a b (abajo, terreno), ancho w, con pasamanos
 const escalera=(a,b,ya,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,vx=-uz,vz=ux,yb=gy(b[0],b[1]),dh=ya-yb;if(dh<=0)return;const n=Math.max(2,Math.round(dh/(m(.17)*VM/K))),ry=-Math.atan2(uz,ux);
  for(let i=0;i<n;i++){const t=(i+.5)/n,y1=ya-dh*i/n,cx=a[0]+dx*t,cz=a[1]+dz*t;const hh=y1-yb+.002;add(cub(L/n+.0005,hh,w),GRA,cx,yb-.002+hh/2,cz,ry,true)}
  for(const s of[-1,1]){const ox=vx*s*w/2,oz=vz*s*w/2;barra([a[0]+ox,ya+m(.9)*VM/K,a[1]+oz],[b[0]+ox,yb+m(.9)*VM/K,b[1]+oz],m(.035),INOX,6);
   for(let k=0;k<=4;k++){const t=k/4,x=a[0]+dx*t+ox,z=a[1]+dz*t+oz,yy=ya-dh*t;barra([x,yy,z],[x,yy+m(.9)*VM/K,z],m(.03),INOX,5)}}
  const g=new THREE.BufferGeometry(),p=[a[0]+vx*w/2,ya,a[1]+vz*w/2, a[0]-vx*w/2,ya,a[1]-vz*w/2, b[0]-vx*w/2,yb,b[1]-vz*w/2, b[0]+vx*w/2,yb,b[1]+vz*w/2];
  g.setAttribute('position',new THREE.Float32BufferAttribute([...p.slice(0,3),...p.slice(3,6),...p.slice(6,9),...p.slice(0,3),...p.slice(6,9),...p.slice(9,12)],3));g.computeVertexNormals();SUELO.push(g)};

 // ======================= CASA DO CONCELLO (dic 2026, rehecha) =======================
 // Volúmenes sacados de la ortofoto del IGN. Marco (a,b): a hacia el este, b hacia la plaza (el mapa del juego los trae algo sesgados).
 await tzCede();const W2=(a,b)=>[85.09+a-.14*b,20.28+b],AB=P=>P.map(p=>W2(p[0],p[1])),R4=(a0,a1,b0,b1)=>AB([[a0,b0],[a1,b0],[a1,b1],[a0,b1]]);
 const crece=(Q,r)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;return Q.map(q=>{const d=Math.hypot(q[0]-cx,q[1]-cz)||1;return[cx+(q[0]-cx)*(1+r/d),cz+(q[1]-cz)*(1+r/d)]})};
 const gmin=P=>{let v=9;for(const[x,z]of P)v=Math.min(v,gy(x,z));return v},FH=.072;
 await tzCede();{const PD=[[85.0,20.69],[85.08,20.19],[85.455,20.10],[85.825,20.11],[86.16,20.22],[86.09,20.985],[85.0,20.985]],AN=[[84.89,21.31],[84.94,20.97],[86.09,20.97],[86.06,21.31]];await tzCede();SS.oc=quitaBloque(PD)+quitaBloque(AN);await tzCede();huella(crece(PD,.03));await tzCede();huella(crece(AN,.03))}
 // ---- materiales: hormigón manchado, placas de piedra rosada, chapa roja con canalón verde, acero corten
 await tzCede();const mancha=(x,W,H,n,c,r0,r1,a)=>{for(let i=0;i<n;i++){const px=r2()*W,py=r2()*H,r=r0+r2()*(r1-r0),g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${c},${r2()*a})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)}},
  chorre=(x,W,H,n,a,y0=0,l=.7)=>{for(let i=0;i<n;i++){const px=r2()*W,h=H*(.1+r2()*l),g=x.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,`rgba(44,40,34,${a*(.3+r2()*.7)})`);g.addColorStop(1,'rgba(44,40,34,0)');x.fillStyle=g;x.fillRect(px,y0,1+r2()*5,h)}};
 const tCON=lienzo(512,128,(x,W,H)=>{x.fillStyle='#cfc7b8';x.fillRect(0,0,W,H);for(let i=0;i<8;i++){const v=(r2()-.5)*16;x.fillStyle=`rgb(${209+v|0},${201+v|0},${187+v|0})`;x.fillRect(i*64+1,0,62,H)}x.fillStyle='rgba(70,62,52,.45)';for(let i=0;i<8;i++)x.fillRect(i*64-1,0,2,H);mancha(x,W,H,20,'120,108,92',10,60,.4);chorre(x,W,H,90,.55);ruido(x,W,H,6000,.16,255,30)});
 await tzCede();const plancha=(b,j)=>lienzo(512,512,(x,W,H)=>{x.fillStyle=j;x.fillRect(0,0,W,H);for(let q=0;q<4;q++)for(let i=0;i<16;i++){const v=(r2()-.5)*20;x.fillStyle=`rgb(${b[0]+v|0},${b[1]+v|0},${b[2]+v|0})`;x.fillRect(i*32+.8,q*128+.8,30.4,126.4)}mancha(x,W,H,20,'130,110,96',14,80,.25);chorre(x,W,H,40,.25);ruido(x,W,H,14000,.13,255,40)});
 const tROS=plancha([208,186,170],'#8d7768'),tBLA=plancha([216,209,196],'#9a9284');
 const tVEN=lienzo(1024,128,(x,W,H)=>{x.fillStyle='#3b2f29';x.fillRect(0,0,W,H);for(let i=0;i<14;i++){const X=i*73.14+5,w=63,g=x.createLinearGradient(0,8,0,120);const q=r2();g.addColorStop(0,q<.35?'#c9d2d6':'#7f98ab');g.addColorStop(.5,q<.35?'#aab4b8':'#3d5468');g.addColorStop(1,'#1d2933');x.fillStyle=g;x.fillRect(X,8,w,112);if(q>.6){x.fillStyle='rgba(232,228,216,.75)';x.fillRect(X+1,9,w-2,18+r2()*60)}x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X,8,12,112);x.fillStyle='#2a211d';x.fillRect(X,i%2?78:44,w,3)}});
 await tzCede();const tVEP=lienzo(1024,128,(x,W,H)=>{x.fillStyle='#4a3a32';x.fillRect(0,0,W,H);for(let b=0;b<2;b++)for(let i=0;i<4;i++){const X=b*512+112+i*98,g=x.createLinearGradient(0,0,0,H),q=r2();g.addColorStop(0,'#8fa6b6');g.addColorStop(.5,'#40566a');g.addColorStop(1,'#1c262f');x.fillStyle=g;x.fillRect(X,6,90,116);if(q>.5){x.fillStyle='rgba(236,232,220,.7)';x.fillRect(X+2,8,86,26+r2()*60)}x.fillStyle='#2a211d';x.fillRect(X+44,6,3,116)}ruido(x,W,H,2500,.1,255,20)});
 const tROJ=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a05a60';x.fillRect(0,0,W,H);for(let i=0;i<16;i++){x.fillStyle=i%2?'rgba(255,220,215,.10)':'rgba(40,10,12,.10)';x.fillRect(i*16,0,14,H);x.fillStyle='rgba(60,20,24,.55)';x.fillRect(i*16+14,0,2,H)}mancha(x,W,H,16,'80,60,56',10,60,.3);ruido(x,W,H,4000,.12,255,20)});
 await tzCede();const tCOR=lienzo(256,256,(x,W,H)=>{x.fillStyle='#7c3f2a';x.fillRect(0,0,W,H);mancha(x,W,H,40,'150,78,42',8,50,.5);mancha(x,W,H,30,'60,28,20',8,50,.5);x.fillStyle='rgba(40,18,12,.6)';for(let i=0;i<4;i++)x.fillRect(i*64,0,2,H);ruido(x,W,H,7000,.16,255,10)});
 const tMUR=lienzo(1024,256,(x,W,H)=>{x.fillStyle='#d9d3c5';x.fillRect(0,0,W,H);for(let i=0;i<16;i++)for(let j=0;j<3;j++){const v=(r2()-.5)*10;x.fillStyle=`rgb(${217+v|0},${210+v|0},${196+v|0})`;x.fillRect(i*64+.7,j*85.3+.7,62.6,83.9)}mancha(x,W,H,36,'128,120,104',14,90,.35);chorre(x,W,H,150,.5);ruido(x,W,H,14000,.14,255,40)});
 const tCHA=lienzo(256,256,(x,W,H)=>{for(let i=0;i<32;i++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,'#63666a');g.addColorStop(.5,'#84888c');g.addColorStop(1,'#63666a');x.fillStyle=g;x.fillRect(i*8,0,8,H)}mancha(x,W,H,14,'70,72,68',20,90,.22);ruido(x,W,H,4000,.12,255,20)});
 // plaza: losas grandes pardas en la retícula central y gris alrededor (1 vuelta = 12 m)
 await tzCede();const tPLR=(b,l)=>lienzo(1024,1024,(x,W,H)=>{x.fillStyle='#57524b';x.fillRect(0,0,W,H);for(let j=0;j<12;j++)for(let i=0;i<12;i++){const v=(r2()-.5)*18,s=W/12;x.fillStyle=`rgb(${b[0]+v|0},${b[1]+v|0},${b[2]+v|0})`;x.fillRect(i*s+1.4,j*s+1.4,s-2.8,s-2.8)}mancha(x,W,H,40,'60,56,50',40,170,.13);mancha(x,W,H,20,'200,190,176',20,90,.2);if(l){x.fillStyle='rgba(224,216,202,.85)';x.fillRect(0,0,W,13);x.fillRect(0,0,13,H)}ruido(x,W,H,40000,.16,255,20)});
 const CON=M(0xffffff,{map:tCON}),ROS=M(0xffffff,{map:tROS,roughness:.8}),BLA=M(0xffffff,{map:tBLA,roughness:.8}),VEN=M(0xffffff,{map:tVEN,roughness:.25,metalness:.3}),VEP=M(0xffffff,{map:tVEP,roughness:.3,metalness:.25}),ROJ=M(0xffffff,{map:tROJ,roughness:.7}),COT=M(0xffffff,{map:tCOR,roughness:.95}),
  MUR=M(0xffffff,{map:tMUR}),CHA=M(0xffffff,{map:tCHA,roughness:.6,metalness:.3}),PPA=M(0xffffff,PO({map:tPLR([164,143,124],1),roughness:.92},-3)),PGR=M(0xffffff,PO({map:tPLR([134,132,128],0),roughness:.92},-3)),VRD=M(0xa9c4b0,{roughness:.6}),OSC=M(0x1b1816),SOF=M(0x6b6359),BRR=M(0x4a3a32),RJO=M(0xb8303a,{roughness:.5,metalness:.2}),LUC=M(0xe9e7e0,{roughness:.4}),
  MAL=M(0x3c7d45,{roughness:1}),ALU=M(0xb4b9bd,{metalness:.25,roughness:.55});
 // polígono desplazado hacia fuera (d>0) o dentro, con inglete
 await tzCede();const desp=(P,d)=>{P=ccw(P);const N=P.length,n=P.map((p,i)=>outN(P,p,P[(i+1)%N]));return P.map((p,i)=>{const a=n[(i-1+N)%N],b=n[i],k=1+a[0]*b[0]+a[1]*b[1];return[p[0]+(a[0]+b[0])*d/k,p[1]+(a[1]+b[1])*d/k]})};
 const faja=(Pa,ya,Pb,yb,mat,esc,v0,v1,sol=false)=>{let u=0;for(let i=0;i<Pa.length;i++){const j=(i+1)%Pa.length,a=Pa[i],b=Pa[j],c=Pb[j],d=Pb[i],L=Math.hypot(b[0]-a[0],b[1]-a[1])/esc,no=outN(Pa,a,b);quad(mat,[a[0],ya,a[1]],[b[0],ya,b[1]],[c[0],yb,c[1]],[d[0],yb,d[1]],[u,v0,u+L,v0,u+L,v1,u,v1],sol,no);u+=L}};
 // tapa vista desde abajo (techo de los voladizos)
 const techo=(P,y,mat)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);const n=g.attributes.normal;if(n.getY(0)>0){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}g.computeVertexNormals()}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,y);add(g,mat,0,0,0)};
 // banda de hormigón volada: canto vertical, chaflán por debajo y techo
 await tzCede();const banda=(P,y,h=.027,v=.017)=>{const F=desp(P,v),I=desp(P,-.004),B=desp(P,v*.25);faja(F,y+h*.32,F,y+h,CON,m(16),.25,1,true);faja(B,y,F,y+h*.32,CON,m(16),0,.25);techo(B,y,SOF);faja(I,y+h,F,y+h,CON,m(16),.9,1);tapa(F,y+h-.0004,CON,m(16),true)};
 const muro=(P,y0,y1,mat,esc,hv,sol=true)=>paredes(P,()=>y0,y1,mat,esc,hv,sol,y0);
 const roja=(P,y)=>{tapa(desp(P,.013),y,VRD,m(4),false);const R_=desp(P,-.004);tapa(R_,y+.0035,ROJ,m(7));faja(R_,y,R_,y+.0035,VRD,m(4),0,1)};
 const YB=.935,F1=.062,base2=(x,z)=>gy(x,z)-.01;
 // ---- bloque norte (tres plantas con bandas corridas) y cuerpo oeste, que lleva la torre
 const BN=AB([[0,0],[.385,0],[.385,-.085],[.755,-.085],[.755,0],[1.10,0],[1.10,.385],[.78,.385],[.78,.27],[.36,.27],[.36,.68],[0,.68]]),dn=desp(BN,-.014);
 await tzCede();paredes(BN,base2,YB+.012,MUR,m(16),.09,true,YB);await tzCede();for(let k=0;k<3;k++){await tzCede();const y=YB+.012+k*F1;muro(dn,y,y+F1-.02,VEP,m(15),F1-.02);banda(BN,y+F1-.026)}
 await tzCede();const YN=YB+.012+3*F1+.001;await tzCede();roja(BN,YN);await tzCede();SS.yn=YN;
 // garaje y puerta del Paseo de Granada (este), aparatos y claraboya de la cubierta
 await tzCede();{const p=W2(1.101,.30),q=W2(1.101,.16);await tzCede();add(cub(.004,.05,m(5)),OSC,p[0],gy(p[0]+.02,p[1])+.025,p[1],.14);await tzCede();add(cub(.004,.045,m(3)),COT,q[0],gy(q[0]+.02,q[1])+.022,q[1],.14);
  const c=W2(.62,.06),e=W2(.72,.15);await tzCede();add(cub(.085,.006,.19),ALU,c[0],YN+.006,c[1],.07);await tzCede();add(cub(.13,.012,.06),ALU,e[0],YN+.009,e[1]);await tzCede();for(const[a,b]of[[.63,-.05],[.80,.03],[.99,.06],[.97,.13],[.95,.29],[.50,.05]]){await tzCede();const w=W2(a,b);add(cub(.011,.02,.011),CON,w[0],YN+.012,w[1])}}
 // terraza baja del este y patio de operaciones con sus lucernarios blancos
 await tzCede();{const P=R4(.36,1.09,.27,.74),y=YB+.072;await tzCede();muro(P,YB-.03,y,VEP,m(15),.06);await tzCede();banda(P,y-.006,.02,.008);await tzCede();tapa(P,y+.0145,GRV,m(4));const v=R4(.90,1.05,.49,.62);await tzCede();tapa(v,y+.0155,MAL,m(3));
  const Q=R4(.40,.70,.36,.70);await tzCede();muro(Q,y+.012,y+.03,LUC,m(6),.03);await tzCede();for(let i=0;i<4;i++){await tzCede();const b0=.365+i*.083,b1=b0+.076,A_=W2(.405,b0),B_=W2(.695,b0),C_=W2(.695,b1),D_=W2(.405,b1),E_=W2(.405,b0+.02),F_=W2(.695,b0+.02),V=(p,h)=>[p[0],y+h,p[1]];
   quad(LUC,V(E_,.047),V(F_,.047),V(C_,.03),V(D_,.03),[0,0,1,0,1,1,0,1],true,null);quad(LUC,V(D_,.03),V(C_,.03),V(F_,.047),V(E_,.047),[0,0,1,0,1,1,0,1],true,null);quad(VEN,V(A_,.03),V(B_,.03),V(F_,.047),V(E_,.047),[0,0,1,0,1,1,0,1],true,[0,-1])}
  await tzCede();for(const[a,b]of[[.78,.56],[.82,.60],[.78,.62],[.745,.45]]){await tzCede();const w=W2(a,b);add(cub(.022,.022,.03),ALU,w[0],y+.026,w[1])}}
 // ---- torre: nueve alturas; machones claros en las esquinas, antepechos de piedra rosada y ventana corrida; las dos últimas plantas vuelan
 await tzCede();{const c=[.125,.355],T=(ha,hb,k=0)=>AB(k?[[c[0]-ha+k,c[1]-hb],[c[0]+ha-k,c[1]-hb],[c[0]+ha,c[1]-hb+k],[c[0]+ha,c[1]+hb-k],[c[0]+ha-k,c[1]+hb],[c[0]-ha+k,c[1]+hb],[c[0]-ha,c[1]+hb-k],[c[0]-ha,c[1]-hb+k]]:[[c[0]-ha,c[1]-hb],[c[0]+ha,c[1]-hb],[c[0]+ha,c[1]+hb],[c[0]-ha,c[1]+hb]]);
  const HA=.106,HB=.150,y0=YN,fh=.0605,yU=y0+.018+6*fh,yP=yU+.016+2*fh,yT=yP+.040;await tzCede();SS.torre=[y0,yT];
  await tzCede();muro(T(HA+.006,HB+.006),y0-.002,y0+.018,CON,m(16),.03);
  await tzCede();for(let k=0;k<6;k++){await tzCede();const y=y0+.018+k*fh;muro(T(HA,HB),y,y+.031,ROS,m(8),.062);muro(T(HA-.004,HB-.004),y+.031,y+fh,VEN,m(17),fh-.031);techo(T(HA,HB),y+fh-.0004,SOF);tapa(T(HA,HB),y+.0312,ROS,m(8),false)}
  // vuelo de las plantas altas
  await tzCede();faja(T(HA-.004,HB-.004),yU,T(HA+.013,HB+.013),yU+.016,ROS,m(8),0,.3,true);
  await tzCede();for(let k=0;k<2;k++){await tzCede();const y=yU+.016+k*fh;muro(T(HA+.013,HB+.013),y,y+.031,ROS,m(8),.062);muro(T(HA+.009,HB+.009),y+.031,y+fh,VEN,m(17),fh-.031);tapa(T(HA+.013,HB+.013),y+.0312,ROS,m(8),false);techo(T(HA+.013,HB+.013),y+fh-.0004,SOF)}
  await tzCede();muro(T(HA+.013,HB+.013),yP,yT-.010,ROS,m(8),.062);await tzCede();faja(T(HA+.0145,HB+.0145),yT-.010,T(HA+.0145,HB+.0145),yT+.002,BLA,m(8),0,.3,true);await tzCede();faja(T(HA+.013,HB+.013),yT-.010,T(HA+.0145,HB+.0145),yT-.010,SOF,m(8),0,1);
  // machones: abajo más metidos y, tres plantas antes del final, se abren con un chaflán
  const mac=(sa,sb)=>{const an=.030,Q=(d,an2)=>{const A1=c[0]+sa*(HA+d),B1=c[1]+sb*(HB+d),k=.010;let P=[[A1-sa*an2,B1-sb*.0],[A1-sa*k,B1],[A1,B1-sb*k],[A1,B1-sb*an2],[A1-sa*.012,B1-sb*an2],[A1-sa*an2,B1-sb*.012]];return AB(P)},yc=yU-.020;
   const a=Q(.0085,an),b=Q(.0215,an+.013);faja(a,y0-.002,a,yc,BLA,m(8),0,(yc-y0)/.25,true);faja(a,yc,b,yc+.026,BLA,m(8),0,.1,true);faja(b,yc+.026,b,yT+.006,BLA,m(8),0,(yT-yc)/.25,true);tapa(b,yT+.006,BLA,m(8));
   // juntas verticales del machón
   for(const[p,q]of[[0,1],[2,3]])for(const t of[.35,.7])for(const[S_,u0,u1]of[[a,y0,yc],[b,yc+.026,yT+.005]]){const A_=S_[p],B_=S_[q],n=outN(S_,A_,B_);add(cub(.0011,u1-u0,.0011),SOF,A_[0]+(B_[0]-A_[0])*t+n[0]*.0002,(u0+u1)/2,A_[1]+(B_[1]-A_[1])*t+n[1]*.0002)}};
  await tzCede();for(const sa of[-1,1]){await tzCede();for(const sb of[-1,1])mac(sa,sb);}
  // cubierta roja curva con franjas claras, antenas y pararrayos
  await tzCede();const S=8,ar=t=>yT-.004+.016*(1-(2*t-1)**2);await tzCede();for(let i=0;i<S;i++){await tzCede();const b0=c[1]-HB+2*HB*i/S,b1=c[1]-HB+2*HB*(i+1)/S;await tzCede();for(let j=0;j<6;j++){await tzCede();const t0=j/6,t1=(j+1)/6,V=(t,b)=>{const p=W2(c[0]-HA+2*HA*t,b);return[p[0],ar(t),p[1]]};const q=[V(t0,b0),V(t0,b1),V(t1,b1),V(t1,b0)];raw(i%2?ROJ:LUC,[...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]],[t0,0,t0,1,t1,1,t0,0,t1,1,t1,0],true)}}
  await tzCede();for(const[a,b,h]of[[.03,.22,.07],[.21,.24,.05],[.125,.50,.045],[.215,.45,.09]]){await tzCede();const p=W2(a,b);barra([p[0],yT,p[1]],[p[0],yT+h,p[1]],m(.06),INOX,5)}
  // escalera de incendios metálica, en la esquina nordeste
  await tzCede();{const A_=.125+HA+.036,B_=.355-HB+.02,w=.024,d=.045,n=9;await tzCede();for(const[a,b]of[[-w,-d],[w,-d],[w,d],[-w,d]]){await tzCede();const p=W2(A_+a,B_+b);barra([p[0],y0,p[1]],[p[0],yP+.02,p[1]],m(.09),ALU,4)}
   await tzCede();for(let k=0;k<=n;k++){await tzCede();const y=y0+.01+k*(yP-y0)/n,h=(yP-y0)/n;await tzCede();for(const q of[-1,1]){await tzCede();const p=W2(A_,B_+q*d*.8);add(cub(w*2,.0016,d*.42),ALU,p[0],y+(q>0?h/2:0),p[1])}await tzCede();if(k<n){const V=(a,b,yy)=>{const p=W2(A_+a,B_+b);return[p[0],yy,p[1]]};await tzCede();for(const[a,b0,b1,ya,yb]of[[-w*.5,-d*.62,d*.62,y,y+h/2],[w*.5,d*.62,-d*.62,y+h/2,y+h]]){await tzCede();barra(V(a-.008,b0,ya),V(a-.008,b1,yb),m(.08),ALU,4);barra(V(a+.008,b0,ya),V(a+.008,b1,yb),m(.08),ALU,4);barra(V(a-.008,b0,ya+.014),V(a-.008,b1,yb+.014),m(.04),ALU,4);await tzCede();for(let s_=1;s_<6;s_++){const t=s_/6,p=V(a,b0+(b1-b0)*t,ya+(yb-ya)*t);add(cub(.018,.0009,.004),ALU,...p)}}}
    if(k%2===0)for(const[a0,b0,a1,b1]of[[-w,-d,w,-d],[w,-d,w,d],[w,d,-w,d]]){await tzCede();const p=W2(A_+a0,B_+b0),q=W2(A_+a1,B_+b1);barra([p[0],y+.014,p[1]],[q[0],y+.014,q[1]],m(.045),ALU,4)}}}}
 // ---- cuerpo de unión y auditorio: muro blanco con el pico al oeste y la cubierta que cae en curva
 await tzCede();{const U=R4(-.005,.40,.68,.76);await tzCede();muro(U,YB-.04,1.012,MUR,m(16),.09);await tzCede();tapa(U,1.012,ROJ,m(7));
  const b0=.755,b1=1.03,aP=.035,yp=1.098,yb=1.006,al=a=>a<=aP?yp:yb+(yp-yb)*Math.max(0,1-(a-aP)/.19)**2.1,N=16,as=[];await tzCede();for(let i=0;i<=N;i++){await tzCede();as.push(aP+(.38-aP)*i/N);}await tzCede();const V=(a,b,y)=>{const p=W2(a,b);return[p[0],y,p[1]]},yS=YB-.05;
  await tzCede();for(let i=0;i<N;i++){await tzCede();const p=as[i],q=as[i+1];await tzCede();for(const[b,n]of[[b1,[0,1]],[b0,[0,-1]]]){await tzCede();quad(MUR,V(p,b,yS),V(q,b,yS),V(q,b,al(q)),V(p,b,al(p)),[p/m(16),0,q/m(16),0,q/m(16),(al(q)-yS)/.09,p/m(16),(al(p)-yS)/.09],true,n);}
   await tzCede();const A_=V(p,b0+.004,al(p)-.004),B_=V(p,b1-.004,al(p)-.004),C_=V(q,b1-.004,al(q)-.004),D_=V(q,b0+.004,al(q)-.004);raw(CHA,[...A_,...B_,...C_,...A_,...C_,...D_],[p*9,0,p*9,4,q*9,4,p*9,0,q*9,4,q*9,0],true)}
  // lado oeste inclinado
  await tzCede();const aB=-.036;await tzCede();for(const[b,n]of[[b1,[0,1]],[b0,[0,-1]]]){await tzCede();const T_=[V(aB,b,yS),V(aP,b,yS),V(aP,b,yp)];const uv=[aB/m(16),0,aP/m(16),0,aP/m(16),(yp-yS)/.09];quad(MUR,T_[0],T_[1],T_[2],T_[2],[...uv,uv[4],uv[5]],true,n)}
  await tzCede();quad(CHA,V(aB,b0,yS),V(aB,b1,yS),V(aP,b1,yp),V(aP,b0,yp),[0,0,4,0,4,1.6,0,1.6],true,[-1,0]);
  // puertas de corten del auditorio
  const g=gy(...W2(.2,1.05));await tzCede();for(const[a,w,h]of[[.135,.082,.052],[.235,.05,.036]]){await tzCede();const p=W2(a,b1+.0015);add(cub(w,h,.004),COT,p[0],g+h/2-.003,p[1]);await tzCede();for(let i=1;i<3;i++){await tzCede();add(cub(.0012,h,.0048),OSC,p[0]-w/2+w*i/3,g+h/2-.003,p[1])}}}
 // ---- entrada del auditorio: portada de corten, pancarta y escudo
 await tzCede();{const P=R4(.38,.505,.74,1.035);await tzCede();muro(P,YB-.04,1.027,MUR,m(16),.09);await tzCede();tapa(P,1.027,ROJ,m(7));const yg=gy(...W2(.44,1.07)),h=.056,V=(a,b)=>W2(a,b);
  await tzCede();for(const[a,w]of[[.385,.006],[.441,.004],[.498,.006]]){await tzCede();const p=V(a,1.044);add(cub(w,h,.02),COT,p[0],yg+h/2-.003,p[1],0,true)}await tzCede();{const p=V(.4415,1.044);await tzCede();add(cub(.119,.009,.024),COT,p[0],yg+h,p[1],0,true)}
  await tzCede();{const p=V(.413,1.0365),q=V(.469,1.0365);await tzCede();add(cub(.052,h,.002),COT,q[0],yg+h/2-.003,q[1]);await tzCede();add(cub(.052,h,.002),VID,p[0],yg+h/2-.003,p[1]);await tzCede();for(let i=0;i<4;i++){await tzCede();add(cub(.0012,h,.0034),OSC,q[0]-.02+i*.0135,yg+h/2,q[1])}}
  await tzCede();const tPAN2=lienzo(512,160,(x,W,H)=>{x.fillStyle='#b9a4dc';x.fillRect(0,0,W,H);x.fillStyle='#5b3a94';for(let i=0;i<9;i++){x.beginPath();x.arc(40+i*24,86+(i%3)*9,15,0,7);x.fill();x.fillRect(26+i*24,92+(i%3)*9,28,70)}x.fillStyle='#4a2f7d';x.font='bold 40px Arial,sans-serif';x.fillText('CONCELLO',284,72);x.fillText('DE VIGO',284,118)}),p=V(.445,1.0375);await tzCede();add(new THREE.PlaneGeometry(.108,.026),M(0xffffff,{map:tPAN2,roughness:.9}),p[0],1.0125,p[1]);
  const tESC=lienzo(128,160,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#3a3733';x.beginPath();x.moveTo(14,40);x.lineTo(114,40);x.lineTo(114,96);x.quadraticCurveTo(110,142,64,156);x.quadraticCurveTo(18,142,14,96);x.closePath();x.fill();x.fillStyle='#8c867a';x.fillRect(48,84,32,40);x.beginPath();x.arc(64,72,18,0,7);x.fill();x.fillStyle='#3a3733';for(let i=0;i<5;i++)x.fillRect(18+i*20,12+(i%2)*8,12,30);x.fillRect(14,30,100,10)}),e=W2(.506,.985),E=new THREE.PlaneGeometry(.026,.03);await tzCede();add(E,new THREE.MeshStandardMaterial({map:tESC,alphaTest:.5,roughness:.8}),e[0]+.001,.975,e[1],Math.PI/2+.14)}
 // ---- ala de entrada: planta baja acristalada bajo el voladizo, primera planta retranqueada entre dos bandas y cubierta roja
 await tzCede();{const P=R4(.42,1.09,.74,.94),y1=YB+.060,y2=y1+.026+.036;await tzCede();muro(R4(.44,1.08,.75,.905),YB-.04,y1,VEP,m(15),y1-YB+.04);
  const Q=AB([[.42,.74],[1.09,.74],[1.09,.955],[.77,.955],[.77,.99],[.505,.99],[.505,.94],[.42,.94]]);await tzCede();banda(Q,y1,.026,.012);await tzCede();muro(desp(P,-.014),y1+.026,y2,VEP,m(15),y2-y1-.026);await tzCede();banda(P,y2,.027,.02);await tzCede();roja(P,y2+.028);
  await tzCede();{const R_=desp(P,-.03),c=[(R_[0][0]+R_[2][0])/2,(R_[0][1]+R_[2][1])/2];await tzCede();add(cub(.075,.007,.028),ALU,c[0]-.05,y2+.036,c[1]);await tzCede();barra([c[0]+.2,y2+.03,c[1]],[c[0]+.2,y2+.09,c[1]],m(.05),INOX,4)}
  // tirantes del voladizo, puertas correderas, reja plegada y letrero
  await tzCede();for(const a of[.515,.60,.685,.762]){await tzCede();const p=W2(a,.978);add(cub(.007,y1-YB+.02,.012),MUR,p[0],(y1+YB-.02)/2,p[1],0,true)}
  await tzCede();{const p=W2(.67,.9065);await tzCede();add(cub(.075,.046,.002),VID,p[0],YB+.021,p[1]);await tzCede();for(let i=0;i<=4;i++){await tzCede();add(cub(.0016,.046,.0036),INOX,p[0]-.0375+i*.01875,YB+.021,p[1]);}await tzCede();add(cub(.085,.006,.006),INOX,p[0],YB+.047,p[1]);await tzCede();for(let i=0;i<18;i++){await tzCede();const r_=W2(.525+i*.0036,.93);add(cub(.0007,.05,.0007),OSC,r_[0],YB+.023,r_[1])}}
  await tzCede();{const p=W2(.64,.992+.0125),L=new THREE.PlaneGeometry(.17,.0212);await tzCede();add(L,LET,p[0],y1+.0165,p[1])}
  // jardinera de la banda, banderas en sus mástiles inclinados y focos
  await tzCede();for(let i=0;i<34;i++){await tzCede();const p=W2(.52+r2()*.24,.972+r2()*.02);add(new THREE.IcosahedronGeometry(.0024+r2()*.0032,0),r2()<.6?SET:M(0xa9683a),p[0],y1+.027,p[1])}
  await tzCede();const B_=[M(0xffffff,{map:bandera(3),side:THREE.DoubleSide,roughness:.8}),BAN[0],BAN[1],BAN[2]];await tzCede();for(let k=0;k<4;k++){await tzCede();const p=W2(.535+k*.062,1.002),A_=[p[0],y1+.012,p[1]],E_=[p[0],y1+.096,p[1]+.032];barra(A_,E_,m(.055),INOX,6);add(new THREE.SphereGeometry(m(.12),6,5),INOX,...E_);
   const g=new THREE.PlaneGeometry(.036,.024,6,2),q=g.attributes.position;await tzCede();for(let i=0;i<q.count;i++){await tzCede();const t=(q.getX(i)+.018)/.036;q.setZ(i,Math.sin(t*5+k)*.0035*t);q.setY(i,q.getY(i)-t*t*.007)}await tzCede();g.computeVertexNormals();g.translate(.018,0,0);add(g,B_[k],E_[0],E_[1]-.017,E_[2]-.004,-.35+k*.12)}
  await tzCede();for(let i=0;i<3;i++){await tzCede();const p=W2(.63+i*.035,.945);add(cub(.012,.009,.005),OSC,p[0],y2+.034,p[1])}
  // cuerpo bajo del este, con el antepecho grande de hormigón, y la Policía Local a la vuelta
  await tzCede();const S=R4(.775,1.055,.94,1.03);await tzCede();muro(S,YB-.04,YB+.046,VEP,m(15),.05);await tzCede();banda(S,YB+.040,.034,.02);await tzCede();tapa(desp(S,.012),YB+.0745,MAL,m(3));await tzCede();for(let i=0;i<30;i++){await tzCede();const p=W2(.79+r2()*.25,.95+r2()*.07);add(new THREE.IcosahedronGeometry(.004+r2()*.006,1),r2()<.5?SET:HOJ2,p[0],YB+.078,p[1])}
  await tzCede();const tPOL=lienzo(1024,64,(x,W,H)=>{x.fillStyle='#1f3f9a';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 40px Arial,sans-serif';x.textBaseline='middle';x.fillText('XEFATURA DA POLICÍA LOCAL',150,33);x.fillStyle='#dfe6fb';x.fillRect(0,0,W,4)}),p=W2(1.0905,.85),g=new THREE.PlaneGeometry(.19,.0119);await tzCede();add(g,M(0xffffff,{map:tPOL,roughness:.5}),p[0]+.0135,y1+.0155,p[1],Math.PI/2+.14);
  const q=W2(1.083,.85);await tzCede();add(cub(.002,.045,.05),OSC,q[0]+.001,YB+.018,q[1],.14)}
 // césped y murete que cierran el hueco entre el castillo y el bloque nuevo
 await tzCede();{const P=[[85.10,20.17],[85.455,20.10],[85.825,20.11],[86.13,20.215],[86.19,20.30],[85.07,20.30]];await tzCede();tapa(P,1.0452,CES,m(6));await tzCede();paredes(P,(x,z)=>gy(x,z)-.01,1.045,SIL,m(3.5),.08,true,1.045)}

 // ======================= PRAZA DO REI =======================
 // Toda la explanada delante del Concello, de una pieza: retícula parda en el centro y losa gris alrededor. Tapa el ramal de calle
 // que partía la plaza en el mapa (en la realidad no existe). Dos escaleras redondas del aparcamiento, farolas y barandillas rojas.
 await tzCede();const PAP=[[86.10,20.49],[86.335,20.49],[86.31,20.88],[86.275,21.18],[86.24,21.36],[86.086,21.36],[86.086,21.20],[86.02,21.20]];let altA=null;
 await tzCede();{const LIM=[[84.738,20.98],[85.02,20.98],[85.02,21.20],[86.085,21.20],[86.085,21.40],[86.055,22.24],[84.738,22.24]],alt=SS.altPlaza=llano(LIM,.13,(x,z)=>Math.max(z<21.37?0:Math.min((x-85.93)/.12,(z-21.37)/.05),(z-22.16)/.07));await tzCede();altA=llano(PAP,.15,(x,z)=>(x-86.27+.12*(z-20.9))/.06);
  await tzCede();reborde(LIM,alt,(x,z)=>dentroP(PAP,x,z)?altA(x,z):gy(x,z));await tzCede();reborde(PAP,altA,(x,z)=>dentroP(LIM,x,z)?alt(x,z):gy(x,z));await tzCede();recorta(LIM);await tzCede();recorta(PAP);
  const e=m(12),rt=.152;await tzCede();manta(LIM,alt,.02,(x,z)=>x>84.955&&x<85.715&&z>21.555&&z<22.075?[PPA,v=>[(v[0]-84.958)/rt,(v[2]-21.56)/rt]]:[PGR,v=>[v[0]/e,v[2]/e]]);
  await tzCede();huella(LIM.map(q=>q.slice()));
  // escaleras redondas del aparcamiento: antepecho de hormigón con barandilla roja y el hueco oscuro
  const caracol=(x,z)=>{const y=alt(x,z),R_=.046,h=.024,G_=new THREE.CylinderGeometry(R_,R_,h,28,1,true,.5,5.35);add(G_,CON,x,y+h/2,z,0,true);const Gi=new THREE.CylinderGeometry(R_-.006,R_-.006,h,28,1,true,.5,5.35);Gi.scale(-1,1,1);add(Gi,CON,x,y+h/2,z,Math.PI);const an=new THREE.RingGeometry(R_-.006,R_,28,1);an.rotateX(-Math.PI/2);add(an,CON,x,y+h,z);const ho=new THREE.CircleGeometry(R_-.006,24);ho.rotateX(-Math.PI/2);add(ho,OSC,x,y+.0012,z);for(let k=0;k<5;k++)add(cub(.012,.0022*(5-k),.03),GRA2,x+.030-k*.011,y+.0011*(5-k),z);
   for(let k=0;k<14;k++){const a=k/14*6.283,b=(k+1)/14*6.283,A_=[x+Math.cos(a)*R_*.94,z+Math.sin(a)*R_*.94],B_=[x+Math.cos(b)*R_*.94,z+Math.sin(b)*R_*.94];barra([A_[0],y+h,A_[1]],[A_[0],y+h+.02,A_[1]],m(.05),RJO,4);for(const q of[.011,.02])barra([A_[0],y+h+q,A_[1]],[B_[0],y+h+q,B_[1]],m(.045),RJO,4)}};
  await tzCede();caracol(84.915,21.62);await tzCede();caracol(85.63,21.60);
  // farolas rojas altas, de brazo corto
  let nF=0;await tzCede();for(const[x,z]of[[84.94,21.46],[85.18,21.46],[85.40,21.47],[84.985,21.66],[85.275,21.62],[85.055,21.86],[85.60,21.68],[85.86,21.52],[85.40,22.12],[84.93,22.10],[85.75,22.10],[85.96,21.86]]){await tzCede();const y=alt(x,z),H_=.17;add(cub(.0062,H_,.0062),RJO,x,y+H_/2,z,.3,true);add(cub(.03,.0045,.008),RJO,x+.011,y+H_-.012,z,0);add(cub(.018,.003,.0068),LUZ,x+.015,y+H_-.0158,z,0);add(cil(.012,.013,.006,10),GRA2,x,y+.003,z);nF++}
  await tzCede();for(const[x,z,a]of[[84.99,22.15,0],[85.2,22.17,0],[85.92,21.62,1.5],[85.90,21.98,1.5]]){await tzCede();banco(x,z,a,alt(x,z));}
  // árbol grande y seto de la esquina sureste, y casetas junto a la entrada de coches
  await tzCede();arbol(85.98,22.13,1.7,alt(85.98,22.13)-.002);await tzCede();arbol(86.0,21.98,1.15,alt(86,21.98)-.002);await tzCede();{const x=86.02,z=21.44,y=alt(x,z);await tzCede();add(cub(.045,.042,.036),MUR,x,y+.021,z,0,true);await tzCede();add(cub(.05,.009,.041),M(0x1f3f9a),x,y+.04,z);await tzCede();add(new THREE.ConeGeometry(.04,.016,4).rotateY(Math.PI/4),RJO,x,y+.052,z)}
  await tzCede();SS.plaza={farolas:nF}}
 // aparcamiento del Paseo de Granada: asfalto con sus plazas pintadas, en vez de los bordillos sueltos
 await tzCede();{const tAPA=lienzo(256,512,(x,W,H)=>{x.fillStyle='#55565a';x.fillRect(0,0,W,H);ruido(x,W,H,16000,.22,230,10);mancha(x,W,H,20,'40,40,42',10,60,.4);x.fillStyle='#e6e4dc';for(let i=0;i<8;i++){x.fillRect(0,i*64,84,5);x.fillRect(172,i*64,84,5)}}),APA=M(0xffffff,PO({map:tAPA,roughness:.95},-3));const P=PAP,alt=altA;await tzCede();manta(P,alt,.02,()=>[APA,v=>[(v[0]-86.13+.14*(v[2]-20.51))/.2,v[2]/.34]]);await tzCede();huella(P.map(q=>q.slice()))}
 // celdas: el edificio es sólido entero; el soportal de la entrada y la plaza (con el ramal de calle tapado) son acera
 await tzCede();{const ED2=[BN,R4(.36,1.09,.27,.74),R4(0,.505,.68,1.03),R4(.42,1.09,.74,.92),R4(.775,1.055,.92,1.03)],PLZ=[[84.738,20.98],[84.93,20.98],[84.93,21.32],[86.03,21.32],[86.03,22.24],[84.738,22.24]],SOP=R4(.51,.77,.925,1.05);let n=0;const q=.5/MAPA.res;await tzCede();for(let x=84.7;x<86.25;x+=q){await tzCede();for(let z=20.15;z<22.26;z+=q){await tzCede();const i=Math.round((x-MAPA.ox)*MAPA.res),j=Math.round((z-MAPA.oy)*MAPA.res),cx=MAPA.ox+i/MAPA.res,cz=MAPA.oy+j/MAPA.res,o=(j*MAPA.w+i)*4,t=Math.round(MI[o]/40);
   if(dentroP(SOP,cx,cz)||dentroP(PLZ,cx,cz)&&!ED2.some(P=>dentroP(P,cx,cz))){if(t===2||t===3){MI[o]=40;MI[o+2]=0;n++}}else if(ED2.some(P=>dentroP(P,cx,cz))&&t!==3){MI[o]=120;n++}}}await tzCede();try{EDR.clear()}catch(e){}await tzCede();SS.celdas=n}

 // ======================= CASTELO DE SAN SEBASTIÁN =======================
 // recinto: lo que queda al norte del Concello; baluartes en punta al NO, N-NE y O. El lado sur es la fachada del Concello.
 await tzCede();const CS=[[85.10,20.19],[85.12,19.60],[85.04,19.50],[85.13,19.38],[85.20,19.10],[85.47,19.14],[85.72,19.13],[86.10,19.06],[86.15,19.30],[86.12,19.52],[86.20,19.62],[86.11,19.76],[86.13,20.235],[85.825,20.13],[85.455,20.12]];
 const YT=1.045,PAR=m(.8),HPAR=m(1.1)*VM/K;
 await tzCede();{// muralla en talud con cordón y parapeto; abajo llega al terreno de fuera
  const P=ccw(CS),N=P.length,nor=i=>outN(P,P[i],P[(i+1)%N]);const ESC=[[86.16,19.68],[85.115,19.75]];// arranques de las escaleras: ahí el parapeto se abre
  // ¿el tramo da a la fachada del Concello? (lado sur): no lleva muralla
  const sur=i=>{const a=P[i],b=P[(i+1)%N];return a[1]>20.05&&b[1]>20.05};
  await tzCede();for(let i=0;i<N;i++){await tzCede();if(sur(i))continue;const a=P[i],b=P[(i+1)%N],[nx,nz]=nor(i),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/m(2.5))),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   await tzCede();for(let k=0;k<n;k++){await tzCede();const t0=k/n,t1=(k+1)/n,p=[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],q=[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1];
    const yo=v=>Math.min(gy(v[0]+nx*.012,v[1]+nz*.012),gy(v[0]+nx*.03,v[1]+nz*.03),YT-.02)-.008,ya=yo(p),yb=yo(q),ba=(YT-ya)*.18,bb=(YT-yb)*.18;// talud ~10°
    const A=[p[0]+nx*ba,ya,p[1]+nz*ba],B=[q[0]+nx*bb,yb,q[1]+nz*bb],C=[q[0],YT,q[1]],D=[p[0],YT,p[1]],u0=L*t0/m(3.5),u1=L*t1/m(3.5),hv=m(3.5)*VM/K;
    quad(SIL,A,B,C,D,[u0,(ya-YT)/hv,u1,(yb-YT)/hv,u1,0,u0,0],true,[nx,nz]);
    // parapeto con su albardilla, por trozos (se abre donde llega una escalera)
    const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,l=L/n;if(ESC.some(e=>Math.hypot(e[0]-mx,e[1]-mz)<m(2.2)))continue;
    const g=cub(l+.0008,HPAR,PAR);const uv=g.attributes.uv;await tzCede();for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*l/m(3.5),uv.getY(j)*.4);await tzCede();add(g,SIL,mx-nx*PAR/2,YT+HPAR/2,mz-nz*PAR/2,ry,true);
    add(cub(l+.0008,m(.12),PAR+m(.12)),GRA,mx-nx*PAR/2,YT+HPAR+m(.06),mz-nz*PAR/2,ry)}
   // cordón de granito y parapeto (con su albardilla)
   // cordón de granito a lo largo de todo el lado
   await tzCede();const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;add(cil(m(.22),m(.22),L+m(.4),6).rotateZ(Math.PI/2),GRA,mx+nx*m(.1),YT-m(.1),mz+nz*m(.1),ry)}
  // tapa del recinto: césped con paseos de sauló
  await tzCede();const INT=CS.map(p=>p.slice());await tzCede();tapa(INT,YT+.0005,CES,m(6));await tzCede();huella(crece(CS,.02));
  const paseo=(a,b,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),vx=-dz/L*w/2,vz=dx/L*w/2;tapa([[a[0]+vx,a[1]+vz],[b[0]+vx,b[1]+vz],[b[0]-vx,b[1]-vz],[a[0]-vx,a[1]-vz]],YT+.0012,SAU,m(4))};
  const CC=[85.62,19.62];await tzCede();paseo([85.16,19.50],[86.12,19.66],m(3.2));await tzCede();paseo([85.33,19.2],[85.92,20.08],m(3));await tzCede();paseo([85.62,19.16],CC,m(2.6));
  await tzCede();{const s=new THREE.CircleGeometry(m(5),20);await tzCede();s.rotateX(-Math.PI/2);await tzCede();add(s,SAU,CC[0],YT+.0016,CC[1])}
  await tzCede();cruceiro(CC[0],CC[1],YT,.3);
  await tzCede();for(const[x,z,a]of[[85.55,19.55,.6],[85.70,19.70,.6],[85.50,19.72,-.9],[85.74,19.52,-.9],[85.30,19.35,.2],[85.95,19.85,.2]])banco(x,z,a,YT);
  await tzCede();for(const[x,z]of[[85.40,19.45],[85.85,19.62],[85.45,19.83],[85.75,19.30],[86.0,19.4]])farolaC(x,z,YT);
  await tzCede();for(const[x,z,s]of[[85.30,19.62,.8],[85.92,19.32,.9],[85.30,19.92,.75],[85.98,19.98,.85],[85.55,19.25,.7]])arbol(x,z,s,YT);
  await tzCede();{const y=YT;await tzCede();add(cub(m(.12),m(1.1)*VM/K,m(.12)),NEG,85.25,y+m(.55)*VM/K,19.52);await tzCede();add(new THREE.PlaneGeometry(m(1.3),m(.8)*VM/K),PAN,85.25,y+m(1.4)*VM/K,19.52+m(.07));await tzCede();add(cub(m(1.4),m(.9)*VM/K,m(.05)),NEG,85.25,y+m(1.4)*VM/K,19.52)}
  // garitas en las puntas de los baluartes: cilindro de sillería sobre ménsula, cupulín y saeteras
  await tzCede();const garita=(i)=>{const p=P[i],a=P[(i-1+N)%N],b=P[(i+1)%N],d1=[p[0]-a[0],p[1]-a[1]],d2=[p[0]-b[0],p[1]-b[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2);let ox=d1[0]/l1+d2[0]/l2,oz=d1[1]/l1+d2[1]/l2;const lo=Math.hypot(ox,oz);ox/=lo;oz/=lo;
   const x=p[0]-ox*m(.4),z=p[1]-oz*m(.4),R=m(1.05),H=m(2.4)*VM/K;add(new THREE.ConeGeometry(R*1.05,m(1.4)*VM/K,10).rotateX(Math.PI),GRA,x,YT-m(.7)*VM/K,z);
   const g=new THREE.CylinderGeometry(R,R,H,12,1,false);const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2,uv.getY(j)*.6);add(g,SIL,x,YT+H/2,z,0,true);
   add(cil(R*1.1,R*1.1,m(.18),12),GRA,x,YT+H,z);const dm=new THREE.SphereGeometry(R*1.02,12,6,0,Math.PI*2,0,Math.PI/2);dm.scale(1,.8,1);add(dm,GRA2,x,YT+H+m(.09),z);
   add(new THREE.SphereGeometry(m(.16),8,6),GRA,x,YT+H+R*.85+m(.15),z);const ang=Math.atan2(oz,ox);for(const da of[-.9,0,.9]){const aa=ang+da;add(cub(m(.12),m(.7)*VM/K,m(.12)),NEG,x+Math.cos(aa)*R*.98,YT+H*.6,z+Math.sin(aa)*R*.98,-aa)}};
  await tzCede();let ng=0;await tzCede();for(let i=0;i<N;i++){await tzCede();const p=P[i];if((Math.abs(p[0]-85.20)<.01&&Math.abs(p[1]-19.10)<.01)||(Math.abs(p[0]-86.10)<.01&&Math.abs(p[1]-19.06)<.01)||(Math.abs(p[0]-85.04)<.01&&Math.abs(p[1]-19.50)<.01)){garita(i);ng++}}await tzCede();SS.garitas=ng;
  // escaleras: al este (hacia Abeleira Menéndez) y al oeste
  await tzCede();escalera([86.16,19.68],[86.32,19.68],YT,m(2.4));await tzCede();escalera([85.115,19.75],[84.95,19.75],YT,m(2.2));
  // suelo pisable del recinto (invisible): la tapa a la altura del césped
  await tzCede();{const s=new THREE.Shape(CS.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);await tzCede();g.rotateX(Math.PI/2);await tzCede();g.deleteAttribute('uv');const p=g.attributes.position;await tzCede();for(let i=0;i<p.count;i++)p.setY(i,YT+.0005);await tzCede();SUELO.push(g)}}

 // ===================== quitar los árboles sueltos que caían encima =====================
 await tzCede();{const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;let bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;await tzCede();for(const P of zonas){await tzCede();for(const q of P){await tzCede();bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}}
  await tzCede();const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  await tzCede();await tzPara(scene,o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.ss||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});await tzCede();SS.arboles=n}
 // ===================== juntar por material =====================
 await tzCede();const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_concello_solidas':'piezas_concello_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)SS.pendBVH.push(mm)}};await tzCede();SS.pendBVH=[];
 await tzCede();mkRaw(RAW,false);await tzCede();mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_concello_solidas':'piezas_concello';mm.castShadow=!LT&&mat!==LET;mm.receiveShadow=true;G.add(mm);if(solido)SS.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 await tzCede();junta(PARTS,false);await tzCede();junta(SOLID,true);await tzCede();root.add(G);await tzCede();G.updateMatrixWorld(true);await tzCede();for(const mm of SS.pendBVH){await tzCede();try{colaBVH(mm)}catch(e){}}await tzCede();for(const mm of CORTES){await tzCede();try{colaBVH(mm,true)}catch(e){}}
 await tzCede();if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));await tzCede();sg.name='suelo_castelo';await tzCede();sg.visible=false;await tzCede();G.add(sg);await tzCede();sg.updateMatrixWorld(true);await tzCede();try{colaBVH(sg,true)}catch(e){}await tzCede();SS.suelo=sg}
 await tzCede();SS.G=G;await tzCede();SS.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»: el Concello, la Praza do Rei y el castillo
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Castelo de San Sebastián/.test(d[0])))DESTINOS.push(...[["🏛️ Casa do Concello de Vigo",85.65,21.35],["🏰 Castelo de San Sebastián",85.62,19.62],["⛲ Praza do Rei",85.5,21.8]])}catch(e){}},0);
// ---------- fin de sansebastian.js
