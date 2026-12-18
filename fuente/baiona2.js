// ---------- Baiona: zonas 3 a 5 (baiona2.js) ----------
// Baiona con detalle, zonas 3, 4 y 5, con Street View, OpenStreetMap y la ortofoto del IGN como referencia (toda la geometría es propia).
// Datos en baiona2_detalle.json (fuente/herramientas/baiona2_hornear.py); las parcelas de las casas van en bouzas.js (baiona_jardin.json).
// · Pasada 1, colores de las fachadas en toda la villa (byn2Color, desde subeMalla): en el Casco Vello, granito a la vista
//   (sillería) en casi la mitad de las casas y el resto encaladas de blanco o crema, alguna ocre; en el frente marítimo
//   (Avenida Elduayen y Joaquín Nogueira) bloques blancos y crema con galerías y bajos de granito; en el resto, chalés y
//   bloques blancos, crema y gris claro con algo de granito; el Parador, todo de granito.
// · Zona 3, Monte Sansón: la Virxe da Rocha (Antonio Palacios, 1910-1930) en la cima, sobre su peñasco de granito: la
//   Virxe coronada con el manto, mirando al mar, con la barca de piedra en la mano derecha; plataforma con baranda de
//   hierro alrededor y escalinata. Se quitan los pinos que le caían encima.
// · Zona 4, Ensanche: el Cruceiro da Santísima Trindade (s. XIV, gótico): plataforma de escalones, cuatro columnas y
//   el tejadillo de piedra con cruz, y dentro el cruceiro.
// · Zona 5, Santa Marta y praia da Ladeira: la capela de Santa Marta en la península (granito, tejado de teja, puerta
//   de madera en arco, espadaña de dos campanas con su cruz, cabecera más baja), el cruceiro delante y el pretil de
//   postes de granito; en las playas (Ladeira, Santa Marta, Ribeira), pasarelas de madera hasta la arena, torres de
//   socorrista con bandera y barrón en la duna.
// En el GPS, en «📍 Direcciones frecuentes»: la Virxe da Rocha, Santa Marta, el Cruceiro da Trindade y la Ladeira.
// Con ?baiona2=0 no se pone nada (ni los colores); estado en window.__BYN2.
const BYN2={root:null,datos:null,carga:null,off:/[?&]baiona2=0/.test(location.search)||!!window.__BYN2_OFF};window.__BYN2=BYN2;
// ---------- pasada 1: color de cada fachada (lo llama subeMalla con el centro del edificio) ----------
const BYN2_EJE=[[-47.69,173.19],[-47.27,173.59],[-46.83,174.01],[-46.38,174.41],[-45.95,174.83],[-45.48,175.21],[-45.01,175.39],[-44.59,176.03],[-44.07,176.33],[-43.6,176.58],[-42.75,176.97],[-42.45,177.19],[-41.98,177.56],[-41.56,177.98],[-41.13,178.41],[-40.73,178.81],[-40.4,178.98]];
const BYN2_PAL={// [prob. acumulada, r,g,b, tipo] · tipo 2 = enlucido, 3 = granito (sillería)
 casco:[[.30,.81,.78,.72,3],[.44,.72,.70,.66,3],[.74,.95,.94,.90,2],[.86,.95,.90,.78,2],[.93,.93,.82,.6,2],[1.01,.84,.87,.88,2]],
 frente:[[.44,.96,.95,.92,2],[.64,.94,.9,.8,2],[.88,.8,.77,.71,3],[1.01,.87,.87,.85,2]],
 resto:[[.44,.95,.94,.91,2],[.62,.95,.9,.79,2],[.76,.78,.75,.69,3],[.84,.95,.88,.68,2],[.89,.93,.79,.69,2],[1.01,.86,.86,.84,2]],
 parador:[[1.01,.74,.71,.65,3]]};
function byn2DEje(x,z){let m=1e9;for(let i=1;i<BYN2_EJE.length;i++){const[ax,az]=BYN2_EJE[i-1],[bx,bz]=BYN2_EJE[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-ax-t*dx,z-az-t*dz))}return m}
function byn2Color(gx,gz){if(BYN2.off||gx<-62||gx>-24||gz<166||gz>192)return null;BYN2.col=(BYN2.col||0)+1;
 let p;if(gz<171.2&&gx>-52.5&&gx<-43)p=BYN2_PAL.parador;
 else if(byn2DEje(gx,gz)<.3&&gx>-48.6&&gx<-40)p=BYN2_PAL.frente;
 else if(gx>-50.6&&gx<-44.2&&gz>172.4&&gz<178.4)p=BYN2_PAL.casco;else p=BYN2_PAL.resto;
 const h=Math.abs(Math.sin(gx*127.1+gz*311.7)*43758.5453)%1,r=p.find(q=>h<q[0]),v=.97+.06*(Math.abs(Math.sin(gx*91.3+gz*37.1)*1e4)%1);
 return[0,Math.min(1,r[1]*v),Math.min(1,r[2]*v),Math.min(1,r[3]*v),r[4]]}
// ---------- zonas 3 a 5: monumentos y playas ----------
function byn2Chk(){if(BYN2.off||!MAPA||!MI)return;const z=ZROOTS.find(q=>q.root&&q.root.name==='baiona'&&q.root.parent);if(!z||BYN2.root===z.root)return;
 const r=z.root;BYN2.root=r;
 (BYN2.carga||(BYN2.carga=fetch('baiona2_detalle.json').then(x=>{if(!x.ok)throw new Error('HTTP '+x.status);return x.json()}))).then(d=>{BYN2.datos=d;if(BYN2.root!==r||!r.parent)return;
  setTimeout(()=>{if(!r.parent)return;try{byn2Crea(r,d)}catch(e){console.warn('baiona2',e);BYN2.err=String(e)+' '+String(e.stack).slice(0,600)}},2600)}).catch(e=>{BYN2.carga=null;BYN2.root=null;console.warn('baiona2 json',e)})}
function byn2Crea(root,D){const LT=!!window.LITE,t0=performance.now(),G=new THREE.Group();G.name='baiona2_detalle';
 let rs=29;const rn=()=>(rs=(rs*16807)%2147483647)/2147483647;
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o));
 const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g;if(g.attributes.uv)g.deleteAttribute('uv');if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const pon=(g,mat,x,y,z,ang=0,solido=false)=>{g=prep(g);if(ang)g.rotateY(-ang);g.translate(x,y,z);const P_=solido?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const caja=(w,h,l,mat,x,y,z,ang=0,solido=false)=>pon(new THREE.BoxGeometry(w,h,l),mat,x,y+h/2,z,ang,solido);
 // L(u,v): u hacia delante (dirección a), v a la derecha
 const LOC=(x0,z0,a)=>{const ca=Math.cos(a),sa=Math.sin(a);return(u,v)=>[x0+u*ca-v*sa,z0+u*sa+v*ca]};
 const tejado=(w,l,h)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);g.rotateY(Math.PI/2);return g};
 const GRA=M(0xb3ada1,{roughness:.95}),GRA2=M(0x9a948a,{roughness:.95}),GRAV=M(0xc2bdb2,{roughness:.92}),GRAO=M(0x2c2a27,{roughness:1}),TEJ=M(0xa9512f,{roughness:.85}),
  NEG=M(0x24272b,{roughness:.5,metalness:.55}),MAD=M(0x8a6a48,{roughness:.9}),MADP=M(0xa88a62,{roughness:.95}),MADO=M(0x5a3a22,{roughness:.8}),BLA=M(0xf1efe8,{roughness:.7}),
  ROJ=M(0xc8322c,{roughness:.6}),AMA=M(0xf2c230,{roughness:.6}),BRO=M(0x6d5a2c,{roughness:.45,metalness:.6});
 // granito con liquen: bolos deformados
 const bolo=(x,y,z,r,s,mat=GRA2,sol=true)=>{const g=new THREE.IcosahedronGeometry(1,LT?0:1),p=g.attributes.position,a_=s*12.3;
  for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),k=1+.2*Math.sin(px*3.1+a_)*Math.cos(pz*2.7-a_)+.1*Math.sin(py*5+a_*2);p.setXYZ(i,px*k,py*k,pz*k)}
  g.scale(r*(1.1+s*.4),r*(.6+s*.3),r*(1.15-s*.3));g.rotateY(s*6.28);pon(g,mat,x,y,z,0,sol)};
 const quitarArboles=[];
 // ================= zona 3: Virxe da Rocha en lo alto del Monte Sansón =================
 if(D.virxe){const[x,z,y,a]=D.virxe,L=LOC(x,z,a),V=.0004;     // V: un pelo para que nada asome entre piezas
  quitarArboles.push([x,z,.3]);
  // peñasco de granito: bolos grandes amontonados
  for(let k=0;k<9;k++){const t=k*.7+.3,rr=.028+.016*((k*37)%5)/5,[bx,bz]=L(Math.cos(t)*.03,Math.sin(t)*.03);bolo(bx,y-.004,bz,rr,((k*.37)%1),k%2?GRA2:GRA)}
  bolo(x,y+.014,z,.036,.4,GRA);
  const yb=y+.04;                                                  // arriba del peñasco
  // plataforma con baranda de hierro y la escalinata de bajada, por detrás de la Virxe
  pon(new THREE.CylinderGeometry(.042,.046,.012,24),GRAV,x,yb-.006,z,0,true);
  if(!LT)for(let k=0;k<24;k++){const t=k/24*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(t-a-Math.PI),Math.cos(t-a-Math.PI)))<.3)continue;
   const px=x+Math.cos(t)*.04,pz=z+Math.sin(t)*.04;pon(new THREE.CylinderGeometry(.0006,.0006,.014,4),NEG,px,yb+.007,pz)}
  {const ring=new THREE.TorusGeometry(.04,.0007,4,40);ring.rotateX(Math.PI/2);pon(ring,NEG,x,yb+.014,z)}
  for(let k=0;k<7;k++){const[sx,sz]=L(-.048-k*.008,0);caja(.008,.006,.024,GRAV,sx,yb-.006-k*.006,sz,a,true)}
  // pedestal octogonal escalonado
  pon(new THREE.CylinderGeometry(.026,.03,.012,8),GRA,x,yb+.006,z,a+Math.PI/8,true);
  pon(new THREE.CylinderGeometry(.021,.024,.016,8),GRAV,x,yb+.02,z,a+Math.PI/8,true);
  const y0=yb+.028,S=.024;   // S: tamaño de la figura (1 = una cabeza)
  // túnica y manto: torno con pliegues (más ancho abajo, recogido en la cintura) y un poco abierto por delante
  {const P=[];const pr=[[0,1.7],[.3,1.75],[1.2,1.6],[2.5,1.35],[3.6,1.12],[4.4,1.05],[5.2,1.15],[5.9,1.3],[6.35,1.25],[6.7,.8],[6.85,.5]];for(const[h,r]of pr)P.push(new THREE.Vector2(r*S,h*S));
   const g=new THREE.LatheGeometry(P,LT?14:28),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),an=Math.atan2(pz,px),fo=1+.07*Math.sin(an*9)*Math.min(1,(6.3*S-py)/(3*S));p.setX(i,px*fo);p.setZ(i,pz*fo*.82)}
   g.computeVertexNormals();pon(g,GRAV,x,y0,z,a,true)}
  // manto que cae por la espalda desde la cabeza
  {const g=new THREE.CylinderGeometry(1.15*S,1.85*S,6.6*S,LT?10:18,1,true,Math.PI*.55,Math.PI*.9);g.translate(0,3.3*S,0);const p=g.attributes.position;
   for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*.85);g.computeVertexNormals();const m2=GRA.clone();m2.side=THREE.DoubleSide;pon(g,m2,x,y0,z,a+Math.PI/2)}
  // cabeza con velo y la corona
  const[hx,hz]=L(.05*S,0),hy=y0+7.35*S;
  pon(new THREE.SphereGeometry(.52*S,12,10),GRAV,hx,hy,hz);
  {const g=new THREE.SphereGeometry(.64*S,12,10,0,Math.PI*2,0,Math.PI*.62);g.scale(1,1.12,1);const[vx,vz]=L(-.1*S,0);pon(g,GRA,vx,hy+.04*S,vz,a)}
  pon(new THREE.CylinderGeometry(.5*S,.42*S,.42*S,10,1,true),BRO.clone(),hx,hy+.6*S,hz);
  for(let k=0;k<8;k++){const t=k/8*Math.PI*2;pon(new THREE.ConeGeometry(.09*S,.32*S,4),GRAV,hx+Math.cos(t)*.47*S,hy+.95*S,hz+Math.sin(t)*.47*S)}
  pon(new THREE.BoxGeometry(.05*S,.45*S,.05*S),GRAV,hx,hy+1.2*S,hz);pon(new THREE.BoxGeometry(.28*S,.05*S,.05*S),GRAV,hx,hy+1.3*S,hz,a+Math.PI/2);
  // brazo derecho adelantado con la barca de piedra en la mano
  {const sh=[.25*S,.95*S,y0+6.1*S],ha=[1.55*S,1.15*S,y0+5.6*S];const[sx,sz]=L(sh[0],sh[1]),[mx,mz]=L(ha[0],ha[1]);
   const dx=mx-sx,dy=ha[2]-sh[2],dz=mz-sz,l=Math.hypot(dx,dy,dz);const g=new THREE.CylinderGeometry(.24*S,.32*S,l,8);g.translate(0,l/2,0);
   const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/l,dy/l,dz/l));g.applyQuaternion(q);pon(g,GRAV,sx,sh[2],sz);
   // barca: casco de piedra con la proa alta, borda y el mástil corto con la cruz
   const bs=new THREE.Shape();bs.moveTo(-1.2*S,.25*S);bs.quadraticCurveTo(-1.0*S,-.35*S,0,-.4*S);bs.quadraticCurveTo(1.1*S,-.35*S,1.45*S,.45*S);bs.lineTo(1.1*S,.3*S);bs.lineTo(-1.1*S,.3*S);bs.lineTo(-1.2*S,.25*S);
   const bg=new THREE.ExtrudeGeometry(bs,{depth:.75*S,bevelEnabled:false});bg.translate(0,0,-.375*S);pon(bg,GRA,mx,ha[2]+.3*S,mz,a);
   pon(new THREE.CylinderGeometry(.05*S,.06*S,1.4*S,5),GRAV,mx,ha[2]+1.2*S,mz);pon(new THREE.BoxGeometry(.6*S,.06*S,.06*S),GRAV,mx,ha[2]+1.6*S,mz,a)}
  // brazo izquierdo recogido sobre el pecho
  {const[sx,sz]=L(.3*S,-.9*S),[mx,mz]=L(.8*S,-.2*S);const g=new THREE.CylinderGeometry(.22*S,.28*S,1.3*S,8);g.rotateZ(Math.PI*.42);pon(g,GRAV,(sx+mx)/2,y0+5.55*S,(sz+mz)/2,a+.3)}
  BYN2.virxe=[x,z,y0]}
 // ================= zona 4: Cruceiro da Santísima Trindade =================
 if(D.trindade){const[x,z,y,a]=D.trindade;quitarArboles.push([x,z,.06]);const L=LOC(x,z,a);
  caja(.06,.006,.06,GRA2,x,y-.003,z,a,true);caja(.05,.006,.05,GRA,x,y+.003,z,a,true);
  const yc=y+.009,hc=.075;
  for(const su of[-1,1])for(const sv of[-1,1]){const[px,pz]=L(su*.019,sv*.019);pon(new THREE.CylinderGeometry(.0025,.003,hc,8),GRAV,px,yc+hc/2,pz,0,true);caja(.008,.004,.008,GRA,px,yc+hc,pz,a)}
  caja(.05,.008,.05,GRA,x,yc+hc+.004,z,a,true);            // cornisa
  {const g=new THREE.ConeGeometry(.035,.035,4,1);g.rotateY(Math.PI/4);pon(g,GRA2,x,yc+hc+.012+.0175,z,a)}   // tejadillo de piedra
  caja(.003,.016,.003,GRAV,x,yc+hc+.03,z,a);caja(.01,.003,.003,GRAV,x,yc+hc+.04,z,a);
  // dentro: el cruceiro (varal y cruz)
  pon(new THREE.CylinderGeometry(.0022,.0028,.05,8),GRAV,x,yc+.025,z);caja(.003,.012,.003,GRAV,x,yc+.05,z,a);caja(.011,.003,.003,GRAV,x,yc+.057,z,a);
  BYN2.trindade=1}
 // ================= zona 5: capela de Santa Marta con su cruceiro =================
 if(D.marta){const[x,z,y,a,lm]=D.marta;quitarArboles.push([x,z,.2]);const L=LOC(x,z,a);
  const LL=Math.max(.09,Math.min(.13,lm)),WW=LL*.52,HN=.06;               // nave: u hacia la puerta (+u)
  const B=(w,h,l,mat,u,v,yy,sol=true)=>{const[px,pz]=L(u,v);caja(l,h,w,mat,px,y+yy,pz,a,sol)};
  B(WW+.012,.008,LL+.02,GRA2,0,0,-.006);                                  // zócalo
  B(WW,HN,LL*.72,GRA,LL*.1,0,0);                                          // nave
  B(WW*.78,HN*.8,LL*.3,GRA,-LL*.4,0,0);                                   // capilla mayor, más baja
  {const[px,pz]=L(LL*.1,0);pon(tejado(WW+.008,LL*.72+.006,.022),TEJ,px,y+HN,pz,a,true)}
  {const[px,pz]=L(-LL*.4,0);pon(tejado(WW*.78+.006,LL*.3,.018),TEJ,px,y+HN*.8,pz,a,true)}
  // fachada: piñón de piedra, puerta de madera con arco y espadaña de dos campanas con su cruz
  const uf=LL*.46+.0015;
  {const s=new THREE.Shape();s.moveTo(-WW/2,0);s.lineTo(WW/2,0);s.lineTo(0,.024);s.lineTo(-WW/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:.004,bevelEnabled:false});g.rotateY(Math.PI/2);const[px,pz]=L(uf-.002,0);pon(g,GRA,px,y+HN,pz,a,true)}
  B(.022,.032,.003,MADO,uf,0,0,false);{const g=new THREE.CylinderGeometry(.011,.011,.003,12,1,false,0,Math.PI);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);const[px,pz]=L(uf,0);pon(g,MADO,px,y+.032,pz,a)}
  B(.028,.003,.004,GRAV,uf+.001,0,.046,false);                            // cornisa sobre la puerta
  const ye=y+HN+.02;B(.032,.03,.008,GRA,uf-.002,0,HN+.016);                // espadaña
  for(const s of[-1,1]){B(.008,.013,.01,GRAO,uf-.002,s*.0075,HN+.024,false);const[bx,bz]=L(uf-.002,s*.0075);pon(new THREE.CylinderGeometry(.002,.0035,.006,8),BRO,bx,ye+.012,bz)}
  {const s=new THREE.Shape();s.moveTo(-.017,0);s.lineTo(.017,0);s.lineTo(0,.009);s.lineTo(-.017,0);const g=new THREE.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false});g.translate(0,0,-.004);g.rotateY(Math.PI/2);const[px,pz]=L(uf-.002,0);pon(g,GRA,px,y+HN+.046,pz,a)}
  {const[px,pz]=L(uf-.002,0);caja(.0025,.014,.0025,GRAV,px,y+HN+.054,pz,a);caja(.0025,.0025,.009,GRAV,px,y+HN+.062,pz,a)}
  // cruceiro delante de la puerta
  {const[cx,cz]=L(uf+.05,.02);caja(.018,.004,.018,GRA2,cx,y-.002,cz,a,true);caja(.012,.004,.012,GRA,cx,y+.002,cz,a,true);pon(new THREE.CylinderGeometry(.0018,.0024,.05,8),GRAV,cx,y+.031,cz,0,true);
   caja(.0032,.012,.0032,GRAV,cx,y+.056,cz,a);caja(.0032,.0032,.011,GRAV,cx,y+.062,cz,a)}
  // pretil de postes de granito con dos barras, en el lado de la puerta
  for(let k=-6;k<=6;k++){const[px,pz]=L(uf+.09,k*.017);caja(.004,.02,.004,GRAV,px,y-.004,pz,a,true)}
  for(const hy of[.006,.013]){const[px,pz]=L(uf+.09,0);caja(.0025,.0025,.205,GRA,px,y+hy,pz,a)}
  BYN2.marta=1}
 // ================= playas: pasarelas, torres de socorrista y barrón =================
 const bar=[];
 for(const P of D.praias||[]){
  for(const[x1,z1,y1,x0,z0,y0]of P.pasarelas){const dx=x0-x1,dz=z0-z1,l=Math.hypot(dx,dz),a=Math.atan2(dz,dx),n=Math.max(2,Math.round(l/.012));
   for(let k=0;k<n;k++){const f=(k+.5)/n,px=x1+dx*f,pz=z1+dz*f,py=Math.max(y1+(y0-y1)*f,y0)+.002;caja(l/n*.86,.0016,.02,k%3?MADP:MAD,px,py,pz,a)}
   // tablones apoyados en durmientes cada pocos tramos
   for(let k=0;k<=n;k+=4){const f=k/n,px=x1+dx*f,pz=z1+dz*f,py=Math.max(y1+(y0-y1)*f,y0);caja(.002,.002,.024,MADO,px,py,pz,a)}}
  for(const[x,z,y,a]of P.torres){const L=LOC(x,z,a),h=.05;
   for(const su of[-1,1])for(const sv of[-1,1]){const[px,pz]=L(su*.006,sv*.006);pon(new THREE.CylinderGeometry(.0008,.0011,h,5),BLA,px,y+h/2,pz,0,true)}
   for(const yy of[.014,.03]){const[px,pz]=L(0,0);caja(.014,.0012,.014,ROJ,px,y+yy,pz,a)}
   caja(.018,.002,.018,BLA,x,y+h,z,a,true);{const[px,pz]=L(-.004,0);caja(.006,.012,.012,ROJ,px,y+h+.002,pz,a);caja(.01,.0012,.016,BLA,px,y+h+.014,pz,a)}
   // escalerilla y la bandera
   {const[px,pz]=L(.012,0);for(let k=0;k<6;k++)caja(.0012,.0012,.008,BLA,px,y+k*.0085+.004,pz,a);}
   {const[px,pz]=L(-.008,.008);pon(new THREE.CylinderGeometry(.0005,.0005,.04,4),NEG,px,y+h+.02,pz);caja(.0006,.008,.012,(Math.abs(x*7.3)%1)<.7?ROJ.clone():AMA,px,y+h+.033,pz+.006,a)}}
  for(const b of P.barron)bar.push(b)}
 // barrón: matas de hojas finas y largas, de verde amarillento a pajizo (instanciadas)
 if(bar.length){const g0=new THREE.BufferGeometry(),pp=[];for(let k=0;k<(LT?3:6);k++){const t=k/(LT?3:6)*Math.PI,ca=Math.cos(t),sa=Math.sin(t),w=.0035,h=.012,inc=.004;
   pp.push(-ca*w,0,-sa*w, ca*w,0,sa*w, ca*inc*.3,h,sa*inc*.3, -ca*w,0,-sa*w, ca*inc*.3,h,sa*inc*.3, -ca*inc,h*.85,-sa*inc)}
  g0.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g0.computeVertexNormals();
  const mb=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});const im=new THREE.InstancedMesh(g0,mb,bar.length);im.name='barron_baiona';
  const mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),cc=new THREE.Color();
  bar.forEach(([x,z,y,s],i)=>{e.set(0,s*6.28,0);q.setFromEuler(e);const k=.7+s*.8;sc.set(k,k*(.8+s*.5),k);ps.set(x,y-.001,z);mt.compose(ps,q,sc);im.setMatrixAt(i,mt);
   cc.setRGB(.55+.25*s,.6+.15*s,.3+.08*s);im.setColorAt(i,cc)});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=false;im.receiveShadow=true;G.add(im);BYN2.barron=bar.length}
 // ================= fuera los árboles que caían encima de la Virxe, la capela y el cruceiro =================
 {let k=0;const mt=new THREE.Matrix4(),p=new THREE.Vector3(),Z0=new THREE.Matrix4().makeScale(0,0,0);
  root.traverse(o=>{if(!o.isInstancedMesh||o.parent===G)return;o.updateMatrixWorld(true);const mw=o.matrixWorld;let ch=0;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,mt);p.setFromMatrixPosition(mt).applyMatrix4(mw);for(const[x,z,r]of quitarArboles)if(Math.hypot(p.x-x,p.z-z)<r){o.setMatrixAt(i,Z0);ch++;break}}
   if(ch){o.instanceMatrix.needsUpdate=true;k+=ch;if(o.boundingSphere)o.computeBoundingSphere()}});BYN2.arbolesQuitados=k}
 // ---------- juntar por material ----------
 const junta=(P_,nombre,solido)=>{for(const[mat,gs]of P_){if(!gs.length)continue;const mm=new THREE.Mesh(mergeGeometries(gs),mat);mm.name=nombre;mm.castShadow=!LT&&mat.visible!==false;mm.receiveShadow=true;G.add(mm);if(solido)try{colaBVH(mm)}catch(e){}}};
 junta(PARTS,'piezas_baiona2',false);
 root.add(G);junta(SOLID,'piezas_baiona2_solidas',true);
 BYN2.G=G;BYN2.ms=Math.round(performance.now()-t0)}
// en el GPS, en «📍 Direcciones frecuentes»
setTimeout(()=>{try{if(BYN2.off||typeof DESTINOS==='undefined'||DESTINOS.some(d=>/Virxe da Rocha/.test(d[0])))return;
 const f=()=>{const d=BYN2.datos;if(!d){setTimeout(f,4000);return}const L=[];
  if(d.virxe)L.push(['📸 Virxe da Rocha (Monte Sansón, Baiona)',d.virxe[0],d.virxe[1]]);
  if(d.marta)L.push(['⛪ Capela de Santa Marta (Baiona)',d.marta[0],d.marta[1]]);
  if(d.trindade)L.push(['✝️ Cruceiro da Trindade (Baiona)',d.trindade[0],d.trindade[1]]);
  const la=(d.praias||[]).slice().sort((a,b)=>b.area-a.area)[0];if(la)L.push(['🏖️ Praia da Ladeira (Baiona)',la.cen[0],la.cen[1]]);
  DESTINOS.push(...L)};
 fetch('baiona2_detalle.json').then(x=>x.json()).then(d=>{BYN2.datos=BYN2.datos||d;f()}).catch(()=>{})}catch(e){}},6000);
// ---------- fin de baiona2.js
