// ---------- Casa do Concello, Praza do Rei y Castelo de San Sebastián (sansebastian.js) ----------
// Con OpenStreetMap, Google Earth, Street View y fotos como referencia (toda la geometría es propia). Zona 'puerto'.
// · Casa do Concello de Vigo (1972-1976): cuerpo bajo de tres plantas con bandas de ventanas corridas y antepechos de
//   granito, la torre de oficinas con aletas verticales de granito y remate macizo, y el cuerpo sur hacia la plaza
//   (Auditorio Municipal y entrada principal con marquesina, letrero y las cuatro banderas). Sustituye a los bloques del
//   catastro, con la misma huella y alturas.
// · Praza do Rei: la gran plaza dura delante del Concello, de losas de granito con bandas oscuras, jardineras de granito
//   con árboles, bancos, farolas altas y el monolito con el nombre.
// · Castelo de San Sebastián (s. XVII): lo que queda al norte del Concello. Recinto de muralla de sillería en talud con
//   cordón y parapeto, baluartes en punta con sus garitas (las dos del norte), y arriba el jardín: césped, paseos de
//   sauló, el cruceiro, bancos y farolas; escaleras de granito con pasamanos a los lados este y oeste.
// La huella del Concello y la plaza salen de los bloques del catastro y las calles de OpenStreetMap del juego; el castillo
// de la posición real (42.23689, -8.72663) pasada al mapa con el mismo ajuste que el Monte do Castro.
const SS={hecha:0};window.__SS=SS;
// foto de prueba desde un punto cualquiera (consola: __SS.foto([x,y,z],[tx,ty,tz]))
SS.foto=(p,t,f=50)=>{const R=window.__R;const c=new THREE.PerspectiveCamera(f,R.domElement.width/R.domElement.height,.003,60);c.position.set(...p);c.lookAt(...t);R.render(scene,c);return R.domElement.toDataURL('image/jpeg',.85)};
function ssChk(){if(SS.hecha||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='puerto'&&q.root.parent);if(!z)return;
 if(sueloRap(85.6,20.6)==null||sueloRap(85.6,21.8)==null||sueloRap(85.6,19.6)==null)return;
 let n=0,nb=0;z.root.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;n++;if(o.geometry.boundsTree)nb++});if(!n||nb<n*.8&&(SS.esp=(SS.esp||0)+1)<40)return;
 SS.hecha=1;const r=z.root;setTimeout(()=>{if(!r.parent){SS.hecha=0;return}try{ssCrea(r)}catch(e){console.warn('sansebastian',e);SS.err=String(e)+' '+String(e.stack).slice(0,600)}},2500)}
function ssCrea(root){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();G.name='concello_sansebastian';
 const K=.0139,m=v=>v*K,VM=.025;// horizontal: 1 m = .0139; en vertical las plantas del juego miden .072 (3 m ≈ .075)
 const T=(x,z)=>cell(x,z).t,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.88},o));
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 let s2=1719;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 const ruido=(x,W,H,n,a=.3,c1=255,c0=0)=>{for(let i=0;i<n;i++){const g=r2()<.5?c0:c1;x.fillStyle=`rgba(${g},${g},${g},${r2()*a})`;x.fillRect(r2()*W,r2()*H,1+r2()*2,1+r2()*2)}};
 // ---- texturas
 // sillería de la muralla: hiladas irregulares de granito con musgo y manchas de humedad abajo
 const tSIL=lienzo(256,256,(x,W,H)=>{x.fillStyle='#5e5a52';x.fillRect(0,0,W,H);let y=0;while(y<H){const hf=18+r2()*16|0;let i=-r2()*40;while(i<W){const w=30+r2()*46,v=(r2()-.5)*30;x.fillStyle=`rgb(${150+v|0},${144+v|0},${130+v|0})`;x.fillRect(i+1.5,y+1.5,w-3,hf-3);if(i+w>W)x.fillRect(i+1.5-W,y+1.5,w-3,hf-3);i+=w}y+=hf}
  ruido(x,W,H,6000,.22,250,20);for(let i=0;i<60;i++){x.fillStyle=`rgba(${60+r2()*30|0},${80+r2()*30|0},50,${.08+r2()*.14})`;x.beginPath();x.arc(r2()*W,r2()*H,3+r2()*16,0,7);x.fill()}
  for(let i=0;i<14;i++){x.fillStyle=`rgba(30,28,24,${.05+r2()*.08})`;x.fillRect(r2()*W,0,2+r2()*6,H)}});
 // fachada del cuerpo bajo: antepecho de granito y ventana corrida con montantes (una planta, un módulo de ~4 m)
 const tFAC=lienzo(256,128,(x,W,H)=>{x.fillStyle='#b9b3a6';x.fillRect(0,0,W,H);ruido(x,W,H,2500,.18,255,40);x.fillStyle='rgba(60,55,48,.5)';x.fillRect(0,0,W,2);x.fillRect(0,46,W,2);x.fillRect(W/2-1,0,2,48);
  const g=x.createLinearGradient(0,52,0,120);g.addColorStop(0,'#3c4650');g.addColorStop(.55,'#24303a');g.addColorStop(1,'#1a2229');x.fillStyle=g;x.fillRect(0,52,W,66);
  x.fillStyle='rgba(170,195,215,.22)';x.fillRect(0,52,W,10);x.fillStyle='#2b2620';for(let i=0;i<=4;i++)x.fillRect(i*W/4-3,52,6,66);x.fillRect(0,84,W,3);x.fillStyle='#8d877b';x.fillRect(0,118,W,10)});
 // fachada de la torre: ventana vertical entre aletas (las aletas son piezas aparte)
 const tTOR=lienzo(128,128,(x,W,H)=>{x.fillStyle='#b4aea1';x.fillRect(0,0,W,H);ruido(x,W,H,1500,.18,255,40);
  const g=x.createLinearGradient(0,18,0,110);g.addColorStop(0,'#46525c');g.addColorStop(1,'#1c252c');x.fillStyle=g;x.fillRect(14,18,W-28,92);x.fillStyle='rgba(170,195,215,.25)';x.fillRect(14,18,W-28,8);
  x.fillStyle='#2b2620';x.fillRect(W/2-2,18,4,92);x.fillRect(14,66,W-28,3);x.fillStyle='rgba(50,45,40,.45)';x.fillRect(0,H-3,W,3)});
 // muro ciego del Auditorio: placas de granito
 const tPLA=lienzo(256,256,(x,W,H)=>{x.fillStyle='#a9a396';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=(r2()-.5)*18;x.fillStyle=`rgb(${174+v|0},${168+v|0},${156+v|0})`;x.fillRect(i*128+2,j*64+2,124,60)}ruido(x,W,H,5000,.16,255,30)});
 // losas de la plaza: cuadrados grandes de granito claro con bandas de granito oscuro cada ~6 m
 const tPZA=lienzo(256,256,(x,W,H)=>{x.fillStyle='#8d887e';x.fillRect(0,0,W,H);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=(r2()-.5)*16;x.fillStyle=`rgb(${190+v|0},${185+v|0},${174+v|0})`;x.fillRect(i*64+1,j*64+1,62,62)}
  x.fillStyle='#6f6a62';x.fillRect(0,0,W,10);x.fillRect(0,0,10,H);ruido(x,W,H,9000,.2,255,20);for(let i=0;i<30;i++){x.fillStyle=`rgba(40,38,34,${r2()*.08})`;x.beginPath();x.arc(r2()*W,r2()*H,4+r2()*12,0,7);x.fill()}});
 const tCES=lienzo(256,256,(x,W,H)=>{x.fillStyle='#4f7a37';x.fillRect(0,0,W,H);for(let i=0;i<9000;i++){const v=r2();x.fillStyle=v<.5?`rgba(30,60,20,${r2()*.35})`:`rgba(150,190,90,${r2()*.3})`;x.fillRect(r2()*W,r2()*H,1,2+r2()*3)}
  for(let i=0;i<25;i++){x.fillStyle=`rgba(120,110,60,${r2()*.15})`;x.beginPath();x.arc(r2()*W,r2()*H,5+r2()*14,0,7);x.fill()}});
 const tSAU=lienzo(256,256,(x,W,H)=>{x.fillStyle='#b9a886';x.fillRect(0,0,W,H);ruido(x,W,H,14000,.35,255,60)});
 const tGRV=lienzo(128,128,(x,W,H)=>{x.fillStyle='#8a8780';x.fillRect(0,0,W,H);ruido(x,W,H,6000,.4,240,30)});
 const tLET=lienzo(1024,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#e9e4d6';x.font='bold 86px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('CONCELLO DE VIGO',W/2,H/2+4)});tLET.wrapS=tLET.wrapT=THREE.ClampToEdgeWrapping;
 const tMON=lienzo(256,128,(x,W,H)=>{x.fillStyle='#8f8a7f';x.fillRect(0,0,W,H);ruido(x,W,H,3000,.2,255,30);x.fillStyle='#2a2722';x.font='bold 34px Georgia,serif';x.textAlign='center';x.fillText('PRAZA',W/2,52);x.fillText('DO REI',W/2,96)});
 const tPAN=lienzo(256,160,(x,W,H)=>{x.fillStyle='#4a3a28';x.fillRect(0,0,W,H);x.fillStyle='#efe6cf';x.fillRect(8,8,W-16,H-16);x.fillStyle='#3a2d1e';x.font='bold 22px Georgia,serif';x.textAlign='center';x.fillText('CASTELO DE',W/2,38);x.fillText('SAN SEBASTIÁN',W/2,64);
  x.font='15px Georgia,serif';x.fillText('Século XVII · BIC',W/2,90);x.fillStyle='#7a6a50';for(let i=0;i<3;i++)x.fillRect(30,104+i*12,W-60-r2()*50,4)});
 const bandera=k=>lienzo(192,128,(x,W,H)=>{if(k===0){x.fillStyle='#c60b1e';x.fillRect(0,0,W,H);x.fillStyle='#ffc400';x.fillRect(0,H/4,W,H/2)}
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
 const PARTS=new Map(),SOLID=new Map();
 const prep=(g,keepUV)=>{g=g.index?g.toNonIndexed():g.clone();if(!keepUV&&g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo,!!mat.map);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),RAWS=new Map(),raw=(mat,arr,uv,solid=false)=>{const MP=solid?RAWS:RAW;if(!MP.has(mat))MP.set(mat,{p:[],u:[]});const R=MP.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // cuadrilátero A-B-C-D; con no=[nx,nz] (hacia fuera) se da la vuelta si hace falta para que mire hacia fuera
 const quad=(mat,A,B,C,D,uv,solid,no)=>{if(no){const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],nx=e1[1]*e2[2]-e1[2]*e2[1],nz=e1[0]*e2[1]-e1[1]*e2[0];
   if(nx*no[0]+nz*no[1]<0){raw(mat,[...A,...C,...B,...A,...D,...C],[uv[0],uv[1],uv[4],uv[5],uv[2],uv[3],uv[0],uv[1],uv[6],uv[7],uv[4],uv[5]],solid);return}}
  raw(mat,[...A,...B,...C,...A,...C,...D],[uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[0],uv[1],uv[4],uv[5],uv[6],uv[7]],solid)};
 const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]-P[i][0])*(P[j][1]+P[i][1]);return a/2};
 const ccw=P=>area(P)>0?P.slice():P.slice().reverse();
 // normal horizontal del lado a-b que mira hacia fuera del polígono P
 const outN=(P,a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;let n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(dentroP(P,(a[0]+b[0])/2+n[0]*.003,(a[1]+b[1])/2+n[1]*.003))n=[-n[0],-n[1]];return n};
 const zonas=[],huella=P=>zonas.push(P);
 // plano horizontal de un polígono (ShapeGeometry) a la altura y, UV en unidades/esc
 const tapa=(P,y,mat,esc,solid=false,abajo=false)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);if(!abajo){const ix=g.index;for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}}
  g.computeVertexNormals();const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)/esc,p.getZ(i)/esc);p.setY(i,y)}const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(prep(g,true));return g};
 // paredes de un polígono entre y0(x,z) e y1, UV: u en metros/escU, v por plantas (alto hv)
 const paredes=(P,y0f,y1,mat,escU,hv,solid=true,y0v=null)=>{P=ccw(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-5)continue;const n=Math.max(1,Math.round(L/m(4)));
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
 // ---- piezas sueltas
 const arbol=(x,z,s=1,y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.14)*s,m(.2)*s,m(3)*s,6),TRO,x,yy+m(1.5)*s,z);if(arbPon(x,yy,z,m(2.5)*s,m(6.9)*s,'fr'))return;const h=new THREE.IcosahedronGeometry(m(2.1)*s,1);h.scale(1,1.15,1);add(h,r2()<.5?HOJ:HOJ2,x,yy+m(4.4)*s,z);
  const h2=new THREE.IcosahedronGeometry(m(1.3)*s,0);add(h2,HOJ2,x+m(.9)*s,yy+m(5.4)*s,z-m(.5)*s)};
 const banco=(x,z,ry,y=null)=>{const yy=y==null?gy(x,z):y;add(cub(m(1.9),m(.42),m(.55)),GRA,x,yy+m(.21),z,ry,true);add(cub(m(1.8),m(.06),m(.5)),MAD,x,yy+m(.45),z,ry)};
 const farola=(x,z,H=m(7),y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.09),m(.13),H,8),NEG,x,yy+H/2,z,0,true);add(cub(m(.9),m(.08),m(.3)),NEG,x,yy+H,z);add(cub(m(.6),m(.05),m(.22)),LUZ,x,yy+H-m(.06),z)};
 const farolaC=(x,z,y=null)=>{const yy=y==null?gy(x,z):y;add(cil(m(.07),m(.1),m(3.2),8),NEG,x,yy+m(1.6),z,0,true);add(cil(m(.22),m(.12),m(.55),6),LUZ,x,yy+m(3.45),z);add(new THREE.ConeGeometry(m(.3),m(.25),6),NEG,x,yy+m(3.85),z)};
 const cruceiro=(x,z,y,a=0)=>{for(let k=0;k<3;k++){const s=m(2.4-k*.6);add(cub(s,m(.3),s),GRA2,x,y+m(.15+k*.3),z,a,k===0)}add(cub(m(.6),m(.55),m(.6)),GRA,x,y+m(1.17),z,a);
  const H=m(4.4);add(cil(m(.14),m(.17),H,8),GRA,x,y+m(1.45)+H/2,z,0,true);add(cub(m(.45),m(.3),m(.45)),GRA,x,y+m(1.45)+H+m(.15),z,a);const yc=y+m(1.45)+H+m(.3);
  add(cub(m(.17),m(1.05),m(.17)),GRA,x,yc+m(.52),z,a);add(cub(m(.75),m(.17),m(.17)),GRA,x,yc+m(.68),z,a);add(cub(m(.22),m(.4),m(.13)),GRA2,x,yc+m(.55),z,a)};
 const barra=(A,B,r,mat,s=6,solid=false)=>{const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],L=Math.hypot(dx,dy,dz);if(L<1e-6)return;const g=cil(r,r,L,s);g.translate(0,L/2,0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L)));add(g,mat,A[0],A[1],A[2],0,solid)};
 const SUELO=[];// rampas invisibles de las escaleras (entran como suelo)
 // escalera recta de granito: de a (arriba, ya) a b (abajo, terreno), ancho w, con pasamanos
 const escalera=(a,b,ya,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,vx=-uz,vz=ux,yb=gy(b[0],b[1]),dh=ya-yb;if(dh<=0)return;const n=Math.max(2,Math.round(dh/(m(.17)*VM/K))),ry=-Math.atan2(uz,ux);
  for(let i=0;i<n;i++){const t=(i+.5)/n,y1=ya-dh*i/n,cx=a[0]+dx*t,cz=a[1]+dz*t;const hh=y1-yb+.002;add(cub(L/n+.0005,hh,w),GRA,cx,yb-.002+hh/2,cz,ry,true)}
  for(const s of[-1,1]){const ox=vx*s*w/2,oz=vz*s*w/2;barra([a[0]+ox,ya+m(.9)*VM/K,a[1]+oz],[b[0]+ox,yb+m(.9)*VM/K,b[1]+oz],m(.035),INOX,6);
   for(let k=0;k<=4;k++){const t=k/4,x=a[0]+dx*t+ox,z=a[1]+dz*t+oz,yy=ya-dh*t;barra([x,yy,z],[x,yy+m(.9)*VM/K,z],m(.03),INOX,5)}}
  const g=new THREE.BufferGeometry(),p=[a[0]+vx*w/2,ya,a[1]+vz*w/2, a[0]-vx*w/2,ya,a[1]-vz*w/2, b[0]-vx*w/2,yb,b[1]-vz*w/2, b[0]+vx*w/2,yb,b[1]+vz*w/2];
  g.setAttribute('position',new THREE.Float32BufferAttribute([...p.slice(0,3),...p.slice(3,6),...p.slice(6,9),...p.slice(0,3),...p.slice(6,9),...p.slice(9,12)],3));g.computeVertexNormals();SUELO.push(g)};

 // ======================= CASA DO CONCELLO =======================
 const PD=[[85.02,20.69],[85.095,20.19],[85.455,20.12],[85.825,20.13],[86.13,20.235],[86.065,20.975],[85.0,20.975]];// cuerpo bajo (3 plantas)
 const AN=[[84.92,21.235],[84.945,20.975],[86.065,20.975],[86.02,21.285],[85.775,21.27],[85.775,21.18],[85.515,21.18],[85.515,21.26]];// cuerpo sur: Auditorio y entrada
 const TW=[[85.08,20.45],[85.28,20.45],[85.28,20.75],[85.08,20.75]];// torre
 const crece=(Q,r)=>{let cx=0,cz=0;for(const q of Q){cx+=q[0];cz+=q[1]}cx/=Q.length;cz/=Q.length;return Q.map(q=>{const d=Math.hypot(q[0]-cx,q[1]-cz)||1;return[cx+(q[0]-cx)*(1+r/d),cz+(q[1]-cz)*(1+r/d)]})};
 SS.oc=quitaBloque(crece(PD,.02))+quitaBloque(crece(AN,.02));huella(crece(PD,.03));huella(crece(AN,.03));
 const gmin=P=>{let v=9;for(const[x,z]of P)v=Math.min(v,gy(x,z));return v};
 const FH=.072,yPD=1.141,yAN=1.105,yTW=1.70,y0=gmin(crece(PD,.01))-.01;
 const base=(x,z)=>gy(x,z)-.006;
 // cuerpo bajo: tres bandas de ventanas corridas sobre un zócalo de granito oscuro; azotea de grava con peto
 paredes(PD,base,yPD-.018,FAC,m(8),FH,true,yPD-.018);
 paredes(crece(PD,.0015),(x,z)=>yPD-.02,yPD,GRA,m(3),FH,true);tapa(PD,yPD-.002,GRV,m(3));
 // impostas: una losa saliente de granito en cada forjado (dan sombra a las bandas)
 {const P=ccw(PD);for(let f=1;f<=3;f++){const y=yPD-.018-f*FH+.006;if(y<y0+.01)continue;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]),[nx,nz]=outN(P,a,b);
   add(cub(L+m(.6),.005,m(.6)),GRA,(a[0]+b[0])/2+nx*m(.2),y,(a[1]+b[1])/2+nz*m(.2),ry)}}}
 // cuerpo sur: Auditorio (muro ciego de placas) con la entrada en el entrante central
 paredes(AN,base,yAN,PLA,m(6),FH*2,true);tapa(AN,yAN-.001,GRV,m(3));paredes(crece(AN,.0015),(x,z)=>yAN-.016,yAN+.006,GRA,m(3),FH,true);
 {// entrada: vidrio en el fondo del entrante, marquesina, pilares y el letrero CONCELLO DE VIGO
  const x0=85.515,x1=85.775,zf=21.18,yb=gy(85.645,21.2);add(cub(x1-x0-.004,yAN-yb-.03,.002),VID,(x0+x1)/2,yb+(yAN-yb-.03)/2,zf+.002);
  for(let k=0;k<=6;k++)add(cub(.003,yAN-yb-.03,.004),NEG,x0+.002+(x1-x0-.004)*k/6,yb+(yAN-yb-.03)/2,zf+.003);
  const ym=yb+m(4.2)*VM/K;add(cub(x1-x0+m(3),.006,m(5)),GRA,(x0+x1)/2,ym,zf+m(2.2));for(const x of[x0+m(.6),x1-m(.6)])add(cub(m(.5),ym-yb,m(.5)),GRA,x,yb+(ym-yb)/2,zf+m(4.3),0,true);
  const L=new THREE.PlaneGeometry(x1-x0+m(2),(x1-x0+m(2))/8);add(L,LET,(x0+x1)/2,ym+.02,zf+m(4.75));
  // las cuatro banderas: España, Galicia, Europa y Vigo
  for(let k=0;k<4;k++){const x=x0-m(6)+k*m(3.2),z=21.33,y=gy(x,z),H=m(9)*VM/K;add(cil(m(.06),m(.08),H,6),INOX,x,y+H/2,z,0,true);add(new THREE.PlaneGeometry(m(2.4),m(1.6)*VM/K),BAN[k],x+m(1.25),y+H-m(1)*VM/K,z)}}
 // torre: de arriba a abajo, con aletas verticales de granito, remate macizo y casetones en la azotea
 {const P=ccw(TW),yb=gmin(TW)-.01,yt=yTW;paredes(TW,(x,z)=>yb,yt-.05,TOR,m(1.9),FH,true,yt-.05);paredes(TW,(x,z)=>yt-.05,yt,GRA,m(3),FH,true);tapa(TW,yt,GRV,m(3));
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),[nx,nz]=outN(P,a,b),n=Math.round(L/m(1.9)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t+nx*m(.35),z=a[1]+(b[1]-a[1])*t+nz*m(.35);add(cub(m(.35),yt-yPD+.01,m(.7)),GRA,x,(yt+yPD)/2,z,ry)}}
  const c=[(TW[0][0]+TW[2][0])/2,(TW[0][1]+TW[2][1])/2];add(cub(m(6),.05,m(9)),HOR,c[0],yt+.025,c[1]);add(cub(m(6.3),.006,m(9.3)),GRA,c[0],yt+.053,c[1]);
  for(const[dx,dz]of[[-m(4.5),-m(7)],[m(4.5),m(7)]])barra([c[0]+dx,yt,c[1]+dz],[c[0]+dx,yt+.12,c[1]+dz],m(.05),INOX,5)}

 // ======================= PRAZA DO REI =======================
 {const PZ=[[84.74,21.29],[86.17,21.30],[86.17,22.24],[84.74,22.24]],paso=.008,yd=.0025;
  const fuera=(x,z)=>T(x,z)!==1||dentroP(AN,x,z)||dentroP(PD,x,z);let x0=84.74,z0=21.29;const nx=Math.ceil((86.17-x0)/paso),nz=Math.ceil((22.24-z0)/paso),H=[];
  for(let j=0;j<=nz;j++){H[j]=[];for(let i=0;i<=nx;i++)H[j][i]=gy(x0+i*paso,z0+j*paso)+yd}const uk=1/m(12);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*paso,z=z0+j*paso;if(fuera(x+paso/2,z+paso/2))continue;
   const A=[x,H[j][i],z],B=[x+paso,H[j][i+1],z],C=[x+paso,H[j+1][i+1],z+paso],D=[x,H[j+1][i],z+paso];raw(PZA,[...A,...D,...C,...A,...C,...B],[x*uk,z*uk,x*uk,(z+paso)*uk,(x+paso)*uk,(z+paso)*uk,x*uk,z*uk,(x+paso)*uk,(z+paso)*uk,(x+paso)*uk,z*uk])}
  huella(PZ.map(p=>p.slice()));
  // jardineras de granito con árboles, en dos filas; bancos entre ellas y farolas altas
  const libre=(x,z,r=m(2.2))=>[[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>!fuera(x+a,z+b));let nA=0,nB=0,nF=0;
  for(const z of[21.55,21.95])for(let x=84.86;x<86.12;x+=.16){if(!libre(x,z))continue;const y=gy(x,z);add(cub(m(3.2),m(.55)*VM/K,m(3.2)),GRA,x,y+m(.27)*VM/K,z,0,true);add(cub(m(2.8),.003,m(2.8)),SET,x,y+m(.55)*VM/K+.001,z);arbol(x,z,.9,y+m(.5)*VM/K);nA++;
   if(libre(x+.08,z)&&x+.16<86.12){banco(x+.08,z+m(1.2),0);nB++}}
  for(const z of[21.4,21.75,22.12])for(let x=84.95;x<86.12;x+=.27){if(!libre(x,z,m(1)))continue;farola(x,z,m(8));nF++}
  if(libre(85.25,22.15,m(1.5))){const y=gy(85.25,22.15);add(cub(m(1.4),m(2.2)*VM/K,m(.5)),GRA2,85.25,y+m(1.1)*VM/K,22.15,0,true);add(new THREE.PlaneGeometry(m(1.2),m(.6)*VM/K*2),MON,85.25,y+m(1.4)*VM/K,22.15+m(.26))}
  SS.plaza={jardineras:nA,bancos:nB,farolas:nF}}

 // ======================= CASTELO DE SAN SEBASTIÁN =======================
 // recinto: lo que queda al norte del Concello; baluartes en punta al NO, N-NE y O. El lado sur es la fachada del Concello.
 const CS=[[85.10,20.19],[85.12,19.60],[85.04,19.50],[85.13,19.38],[85.20,19.10],[85.47,19.14],[85.72,19.13],[86.10,19.06],[86.15,19.30],[86.12,19.52],[86.20,19.62],[86.11,19.76],[86.13,20.235],[85.825,20.13],[85.455,20.12]];
 const YT=1.045,PAR=m(.8),HPAR=m(1.1)*VM/K;
 {// muralla en talud con cordón y parapeto; abajo llega al terreno de fuera
  const P=ccw(CS),N=P.length,nor=i=>outN(P,P[i],P[(i+1)%N]);const ESC=[[86.16,19.68],[85.115,19.75]];// arranques de las escaleras: ahí el parapeto se abre
  // ¿el tramo da a la fachada del Concello? (lado sur): no lleva muralla
  const sur=i=>{const a=P[i],b=P[(i+1)%N];return a[1]>20.05&&b[1]>20.05};
  for(let i=0;i<N;i++){if(sur(i))continue;const a=P[i],b=P[(i+1)%N],[nx,nz]=nor(i),L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/m(2.5))),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,p=[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],q=[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1];
    const yo=v=>Math.min(gy(v[0]+nx*.012,v[1]+nz*.012),gy(v[0]+nx*.03,v[1]+nz*.03),YT-.02)-.008,ya=yo(p),yb=yo(q),ba=(YT-ya)*.18,bb=(YT-yb)*.18;// talud ~10°
    const A=[p[0]+nx*ba,ya,p[1]+nz*ba],B=[q[0]+nx*bb,yb,q[1]+nz*bb],C=[q[0],YT,q[1]],D=[p[0],YT,p[1]],u0=L*t0/m(3.5),u1=L*t1/m(3.5),hv=m(3.5)*VM/K;
    quad(SIL,A,B,C,D,[u0,(ya-YT)/hv,u1,(yb-YT)/hv,u1,0,u0,0],true,[nx,nz]);
    // parapeto con su albardilla, por trozos (se abre donde llega una escalera)
    const mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,l=L/n;if(ESC.some(e=>Math.hypot(e[0]-mx,e[1]-mz)<m(2.2)))continue;
    const g=cub(l+.0008,HPAR,PAR);const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*l/m(3.5),uv.getY(j)*.4);add(g,SIL,mx-nx*PAR/2,YT+HPAR/2,mz-nz*PAR/2,ry,true);
    add(cub(l+.0008,m(.12),PAR+m(.12)),GRA,mx-nx*PAR/2,YT+HPAR+m(.06),mz-nz*PAR/2,ry)}
   // cordón de granito y parapeto (con su albardilla)
   // cordón de granito a lo largo de todo el lado
   const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;add(cil(m(.22),m(.22),L+m(.4),6).rotateZ(Math.PI/2),GRA,mx+nx*m(.1),YT-m(.1),mz+nz*m(.1),ry)}
  // tapa del recinto: césped con paseos de sauló
  const INT=CS.map(p=>p.slice());tapa(INT,YT+.0005,CES,m(6));huella(crece(CS,.02));
  const paseo=(a,b,w)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),vx=-dz/L*w/2,vz=dx/L*w/2;tapa([[a[0]+vx,a[1]+vz],[b[0]+vx,b[1]+vz],[b[0]-vx,b[1]-vz],[a[0]-vx,a[1]-vz]],YT+.0012,SAU,m(4))};
  const CC=[85.62,19.62];paseo([85.16,19.50],[86.12,19.66],m(3.2));paseo([85.33,19.2],[85.92,20.08],m(3));paseo([85.62,19.16],CC,m(2.6));
  {const s=new THREE.CircleGeometry(m(5),20);s.rotateX(-Math.PI/2);add(s,SAU,CC[0],YT+.0016,CC[1])}
  cruceiro(CC[0],CC[1],YT,.3);
  for(const[x,z,a]of[[85.55,19.55,.6],[85.70,19.70,.6],[85.50,19.72,-.9],[85.74,19.52,-.9],[85.30,19.35,.2],[85.95,19.85,.2]])banco(x,z,a,YT);
  for(const[x,z]of[[85.40,19.45],[85.85,19.62],[85.45,19.83],[85.75,19.30],[86.0,19.4]])farolaC(x,z,YT);
  for(const[x,z,s]of[[85.30,19.62,.8],[85.92,19.32,.9],[85.30,19.92,.75],[85.98,19.98,.85],[85.55,19.25,.7]])arbol(x,z,s,YT);
  {const y=YT;add(cub(m(.12),m(1.1)*VM/K,m(.12)),NEG,85.25,y+m(.55)*VM/K,19.52);add(new THREE.PlaneGeometry(m(1.3),m(.8)*VM/K),PAN,85.25,y+m(1.4)*VM/K,19.52+m(.07));add(cub(m(1.4),m(.9)*VM/K,m(.05)),NEG,85.25,y+m(1.4)*VM/K,19.52)}
  // garitas en las puntas de los baluartes: cilindro de sillería sobre ménsula, cupulín y saeteras
  const garita=(i)=>{const p=P[i],a=P[(i-1+N)%N],b=P[(i+1)%N],d1=[p[0]-a[0],p[1]-a[1]],d2=[p[0]-b[0],p[1]-b[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2);let ox=d1[0]/l1+d2[0]/l2,oz=d1[1]/l1+d2[1]/l2;const lo=Math.hypot(ox,oz);ox/=lo;oz/=lo;
   const x=p[0]-ox*m(.4),z=p[1]-oz*m(.4),R=m(1.05),H=m(2.4)*VM/K;add(new THREE.ConeGeometry(R*1.05,m(1.4)*VM/K,10).rotateX(Math.PI),GRA,x,YT-m(.7)*VM/K,z);
   const g=new THREE.CylinderGeometry(R,R,H,12,1,false);const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2,uv.getY(j)*.6);add(g,SIL,x,YT+H/2,z,0,true);
   add(cil(R*1.1,R*1.1,m(.18),12),GRA,x,YT+H,z);const dm=new THREE.SphereGeometry(R*1.02,12,6,0,Math.PI*2,0,Math.PI/2);dm.scale(1,.8,1);add(dm,GRA2,x,YT+H+m(.09),z);
   add(new THREE.SphereGeometry(m(.16),8,6),GRA,x,YT+H+R*.85+m(.15),z);const ang=Math.atan2(oz,ox);for(const da of[-.9,0,.9]){const aa=ang+da;add(cub(m(.12),m(.7)*VM/K,m(.12)),NEG,x+Math.cos(aa)*R*.98,YT+H*.6,z+Math.sin(aa)*R*.98,-aa)}};
  let ng=0;for(let i=0;i<N;i++){const p=P[i];if((Math.abs(p[0]-85.20)<.01&&Math.abs(p[1]-19.10)<.01)||(Math.abs(p[0]-86.10)<.01&&Math.abs(p[1]-19.06)<.01)||(Math.abs(p[0]-85.04)<.01&&Math.abs(p[1]-19.50)<.01)){garita(i);ng++}}SS.garitas=ng;
  // escaleras: al este (hacia Abeleira Menéndez) y al oeste
  escalera([86.16,19.68],[86.32,19.68],YT,m(2.4));escalera([85.115,19.75],[84.95,19.75],YT,m(2.2));
  // suelo pisable del recinto (invisible): la tapa a la altura del césped
  {const s=new THREE.Shape(CS.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);g.deleteAttribute('uv');const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,YT+.0005);SUELO.push(g)}}

 // ===================== quitar los árboles sueltos que caían encima =====================
 {const mm=new THREE.Matrix4(),pp=new THREE.Vector3(),qq=new THREE.Quaternion(),sc=new THREE.Vector3();let n=0;let bx0=9e9,bx1=-9e9,bz0=9e9,bz1=-9e9;for(const P of zonas)for(const q of P){bx0=Math.min(bx0,q[0]);bx1=Math.max(bx1,q[0]);bz0=Math.min(bz0,q[1]);bz1=Math.max(bz1,q[1])}
  const enZ=(x,z)=>{for(const P of zonas)if(dentroP(P,x,z))return true;return false};
  scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.userData.ss||o.count>20000)return;let ch=false;for(let k=0;k<o.count;k++){o.getMatrixAt(k,mm);mm.decompose(pp,qq,sc);if(sc.x<=0)continue;const w=pp.clone().applyMatrix4(o.matrixWorld);if(w.x<bx0||w.x>bx1||w.z<bz0||w.z>bz1)continue;if(enZ(w.x,w.z)){sc.setScalar(0);mm.compose(pp,qq,sc);o.setMatrixAt(k,mm);ch=true;n++}}if(ch)o.instanceMatrix.needsUpdate=true});SS.arboles=n}
 // ===================== juntar por material =====================
 const mkRaw=(MP,solido)=>{for(const[mat,R]of MP){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();
  const mm=new THREE.Mesh(g,mat);mm.name=solido?'piezas_concello_solidas':'piezas_concello_suelo';mm.castShadow=!LT&&solido;mm.receiveShadow=true;G.add(mm);if(solido)SS.pendBVH.push(mm)}};SS.pendBVH=[];
 mkRaw(RAW,false);mkRaw(RAWS,true);
 const junta=(P_,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=solido?'piezas_concello_solidas':'piezas_concello';mm.castShadow=!LT&&mat!==LET;mm.receiveShadow=true;G.add(mm);if(solido)SS.pendBVH.push(mm);
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.2}}};
 junta(PARTS,false);junta(SOLID,true);root.add(G);G.updateMatrixWorld(true);for(const mm of SS.pendBVH)try{colaBVH(mm)}catch(e){}
 if(SUELO.length){const sg=new THREE.Mesh(mergeGeometries(SUELO.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshBasicMaterial({color:0xff00ff,side:THREE.DoubleSide}));sg.name='suelo_castelo';sg.visible=false;G.add(sg);sg.updateMatrixWorld(true);try{colaBVH(sg,true)}catch(e){}SS.suelo=sg}
 SS.G=G;SS.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»: el Concello, la Praza do Rei y el castillo
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Castelo de San Sebastián/.test(d[0])))DESTINOS.push(...[["🏛️ Casa do Concello de Vigo",85.65,21.35],["🏰 Castelo de San Sebastián",85.62,19.62],["⛲ Praza do Rei",85.5,21.8]])}catch(e){}},0);
// ---------- fin de sansebastian.js
