// ---------- Rúa Padre Don Rúa (padredonrua.js) ----------
// Con fotos de Street View y vistas de Google Earth del jugador como referencia (toda la geometría es propia):
// la calle que sube desde la Rúa de Venezuela hasta la Rúa de Bolivia. Un solo carril de bajada con aparcamiento en
// batería a la derecha (rayas azules) y carga y descarga a la izquierda (rayas amarillas), pasos de cebra arriba y abajo,
// aceras de losa de granito con bordillo, alcorques con rejilla y fotinias de copa redonda, farolas altas de brazo con
// luminaria de disco, pilonas granates, papeleras y contenedores en la esquina de Venezuela, jardineras de granito con
// boj en la placita de arriba y señales de dirección prohibida.
// Fachadas (pieles delante de los bloques del catastro, buscando las paredes con rayos):
// · lado oeste, subiendo a la derecha: el edificio de esquina gris con ventanas corridas y la banda de rótulos azul de la
//   primera planta y la peluquería de franja roja abajo; luego los bloques de chapado beis con balcones volados de
//   barandilla de cristal, galerías blancas y balcones de forja negra, y bajos con tiendas, portales y garajes.
// · lado este: el edificio moderno de esquina (bajos de piedra oscura y cristal, balcones con jardineras), la casa antigua
//   de sillería de cuatro plantas (puerta de arco verde, ventanas de arco arriba, alero y tejado, bar con terraza y
//   floristería) y los bloques beis de forja negra.
// OJO: el tramo donde se montó esto es en realidad la Rúa Simón Bolívar (OpenStreetMap y Street View). Desde dic 2026 sus fachadas las pone
// simonbolivar.js, que quita estas pieles; de aquí quedan la calzada, las aceras, los árboles y las farolas. Padre Don Rúa está en su sitio real.
const PDR={hecha:0,GUIA:[[93.25,25.21],[93.15,25.42],[93.05,25.64],[92.88,25.95],[92.72,26.27],[92.62,26.38]]};window.__PDR=PDR;
function pdrChk(){if(PDR.hecha||!MAPA||!MI)return;for(const[x,z]of PDR.GUIA)if(sueloRap(x,z)==null)return;
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=o.userData.bbpd||(o.userData.bbpd=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>92.2&&bb.min.x<93.7&&bb.max.z>25&&bb.min.z<26.6){n++;if(g.boundsTree)nb++}});
 if(n<2)return;if(nb<n*.8&&(PDR.esp=(PDR.esp||0)+1)<40)return;const ahora=performance.now();if(PDR.firma!==n){PDR.firma=n;PDR.tf=ahora;return}if(ahora-PDR.tf<3000)return;
 PDR.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>pdrCrea())}catch(e){console.warn('padredonrua',e);PDR.err=String(e)+' '+String(e.stack).slice(0,600)}},800)}
async function pdrCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='padre_don_rua';
 const K=.0139,m=v=>v*K,VZA=[[86.931,23.017],[87.289,23.052],[87.751,23.216],[88.94,23.689],[91.104,24.507],[92.125,24.866],[92.499,24.971],[94.338,25.555],[98.742,26.832]],
 // lo que cae sobre la calzada de Venezuela (el arranque de esta calle entra en ella): no se pone
 enVZ=(x,z,r=7.5*K)=>{let b=1e9;for(let i=1;i<VZA.length;i++){const a=VZA[i-1],c=VZA[i],dx=c[0]-a[0],dz=c[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));b=Math.min(b,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return b<r},hs=(x,z,k)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 await tzCede();const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=77;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const grano=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${a*(.4+r2())})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}};
 // ---- suelos ----
 const tACE=lienzo(256,256,(x,w,h)=>{x.fillStyle='#8f8d88';x.fillRect(0,0,w,h);for(let r=0;r<4;r++){let xx=-(r%2)*40;while(xx<w){const g=196+r2()*24|0;x.fillStyle=`rgb(${g},${g-2},${g-6})`;x.fillRect(xx+2,r*64+2,78,61);if(xx+80>w)x.fillRect(xx+2-w,r*64+2,78,61);xx+=80}}grano(x,w,h,6000,.08)});
 await tzCede();const tASF=lienzo(256,256,(x,w,h)=>{x.fillStyle='#74757a';x.fillRect(0,0,w,h);grano(x,w,h,14000,.1);for(let i=0;i<6;i++){x.strokeStyle='rgba(20,20,22,.35)';x.lineWidth=1+r2()*2;x.beginPath();let px=r2()*w,py=r2()*h;x.moveTo(px,py);for(let k=0;k<6;k++){px+=r2()*40-20;py+=r2()*40-20;x.lineTo(px,py)}x.stroke()}
  for(let i=0;i<3;i++){x.fillStyle='rgba(30,30,33,.15)';x.fillRect(r2()*w,r2()*h,20+r2()*50,14+r2()*30)}});
 const tADO=lienzo(128,128,(x,w,h)=>{x.fillStyle='#7d7a74';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<8;c++){const g=165+r2()*30|0;x.fillStyle=`rgb(${g},${g-3},${g-8})`;x.fillRect(c*16+1+(r%2)*8,r*16+1,14,14)}});
 // ---- fachadas: una crujía (3 m) por una planta (3 m) ----
 const tex={};
 const ventana=(x,X,Y,W,H,marco,cristal,persiana)=>{x.fillStyle=marco;x.fillRect(X-3,Y-3,W+6,H+6);x.fillStyle=cristal;x.fillRect(X,Y,W,H);if(persiana>0){x.fillStyle='#ece9e2';x.fillRect(X,Y,W,H*persiana);x.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<H*persiana;k+=4)x.fillRect(X,Y+k,W,1)}
  x.fillStyle=marco;x.fillRect(X+W/2-2,Y+H*persiana,4,H*(1-persiana));x.fillStyle='rgba(255,255,255,.25)';x.fillRect(X+4,Y+H*persiana+3,W/2-8,4)};
 await tzCede();const chapa=(x,w,h,base,j)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.strokeStyle=j;x.lineWidth=2;for(let y=0;y<=h;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}for(let y=0;y<h;y+=32)for(let xx=(y/32%2)*40;xx<w;xx+=80){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+32);x.stroke()}grano(x,w,h,3000,.07)};
 await tzCede();tex.A=lienzo(128,128,(x,w,h)=>{chapa(x,w,h,'#9d9c97','#85847f');ventana(x,6,44,116,46,'#c9ccce','#6e8fa8',.15);x.fillStyle='#8a8985';x.fillRect(0,96,w,6)});
 await tzCede();tex.B=lienzo(128,128,(x,w,h)=>{chapa(x,w,h,'#cbbda4','#b3a68e');ventana(x,30,36,66,60,'#f1f0ea','#5d7488',.45);x.fillStyle='#bcae95';x.fillRect(0,0,8,h);x.fillRect(w-8,0,8,h)});
 await tzCede();tex.C=lienzo(128,128,(x,w,h)=>{chapa(x,w,h,'#d2c6b0','#bbae97');ventana(x,34,24,58,78,'#ebe8e0','#55697c',.35)});
 await tzCede();tex.E=lienzo(128,128,(x,w,h)=>{x.fillStyle='#c9c8c4';x.fillRect(0,0,w,h);x.fillStyle='#b5b4b0';x.fillRect(0,92,w,36);ventana(x,8,26,112,58,'#5b5f63','#3f5668',.0);grano(x,w,h,2000,.06)});
 await tzCede();tex.F=lienzo(128,128,(x,w,h)=>{x.fillStyle='#8f8a7e';x.fillRect(0,0,w,h);for(let r=0;r<4;r++){let xx=(r%2)*-20;while(xx<w){const l=36+r2()*24,g=150+r2()*28|0;x.fillStyle=`rgb(${g},${g-4},${g-12})`;x.fillRect(xx+1,r*32+1,l-2,30);xx+=l}}grano(x,w,h,5000,.1)
  x.fillStyle='#b2ab9d';x.fillRect(38,14,52,92);x.fillStyle='#3e3a34';x.fillRect(46,20,36,78);x.fillStyle='#6a5f52';for(let k=0;k<78;k+=5)x.fillRect(46,20+k,36,2);x.fillStyle='#b2ab9d';x.fillRect(32,104,64,8)});
 await tzCede();tex.F2=lienzo(128,128,(x,w,h)=>{x.fillStyle='#8f8a7e';x.fillRect(0,0,w,h);for(let r=0;r<4;r++){let xx=(r%2)*-20;while(xx<w){const l=36+r2()*24,g=150+r2()*28|0;x.fillStyle=`rgb(${g},${g-4},${g-12})`;x.fillRect(xx+1,r*32+1,l-2,30);xx+=l}}grano(x,w,h,5000,.1)
  x.fillStyle='#b2ab9d';x.beginPath();x.moveTo(38,106);x.lineTo(38,40);x.arc(64,40,26,Math.PI,0);x.lineTo(90,106);x.fill();x.fillStyle='#3e3a34';x.beginPath();x.moveTo(46,98);x.lineTo(46,42);x.arc(64,42,18,Math.PI,0);x.lineTo(82,98);x.fill()});
 // bajos: tiendas, portales y garajes
 const BAJ=['tienda','portal','garaje','tienda2'].map((k,i)=>lienzo(128,128,(x,w,h)=>{chapa(x,w,h,i%2?'#b9ab93':'#a9a49a','#958f84');
  if(k==='tienda'||k==='tienda2'){x.fillStyle='#2d3338';x.fillRect(8,40,112,84);x.fillStyle='#55707f';x.fillRect(12,44,104,76);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(16,48,30,68);x.fillStyle=k==='tienda'?'#6b3a2a':'#2a3550';x.fillRect(4,18,120,20)}
  else if(k==='portal'){x.fillStyle='#bfc3c4';x.fillRect(36,30,56,96);x.fillStyle='#46525a';x.fillRect(42,36,44,90);x.fillStyle='#d9dcdc';x.fillRect(62,36,4,90);x.fillStyle='#e8e4da';x.font='bold 18px sans-serif';x.fillText(String(1+(r2()*15|0)),56,26)}
  else{x.fillStyle='#e9e7e2';x.fillRect(14,30,100,96);x.fillStyle='rgba(0,0,0,.08)';for(let y=30;y<126;y+=6)x.fillRect(14,y,100,1);x.strokeStyle='#2c2c2c';x.lineWidth=3;x.beginPath();for(let k=0;k<5;k++){x.moveTo(24+k*18,100+r2()*10);x.bezierCurveTo(30+k*18,60,40+k*18,120,44+k*18,80)}x.stroke()}}));
 await tzCede();const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const MF={};await tzCede();for(const k in tex){await tzCede();MF[k]=new THREE.MeshStandardMaterial({map:tex[k],roughness:.8});}await tzCede();const MB=BAJ.map(t=>new THREE.MeshStandardMaterial({map:t,roughness:.8}));
 const ACE=M(0xffffff,PO({map:tACE,roughness:.9},-4)),ACE2=M(0xf2f0ec,PO({map:tACE,roughness:.9},-4)),ASF=M(0xffffff,PO({map:tASF,roughness:.95},-4)),ADO=M(0xffffff,PO({map:tADO,roughness:.9},-5)),
  BLA=M(0xf4f4f0,PO({roughness:.6},-6)),AZU=M(0x2d6fd6,PO({roughness:.6},-6)),AMA=M(0xf2c418,PO({roughness:.6},-6)),
  GRA=M(0xa8a59e,{roughness:.9}),GRAC=M(0xc3beb2,{roughness:.88,side:THREE.DoubleSide}),FOR=M(0x1d1f22,{metalness:.6,roughness:.5}),GRIS=M(0x8c9196,{metalness:.5,roughness:.4}),
  GRANATE=M(0x5a1e22,{roughness:.6}),VERDEO=M(0x2f4a35,{roughness:.6}),HOJA=M(0x7f9f3e,{roughness:1}),HOJA2=M(0xa0b552,{roughness:1}),ROJO=M(0x9c4a2e,{roughness:1,flatShading:true}),
  BOJ=M(0x2f5a2a,{roughness:1,flatShading:true}),TRON=M(0x5e4a3a,{roughness:1}),VID=M(0x6f8ea3,{metalness:.5,roughness:.15,transparent:true,opacity:.55}),BLAN=M(0xf1efe8,{roughness:.6}),
  CHAPA=M(0xcdbfa6,{roughness:.85}),GRISO=M(0x55585b,{roughness:.8}),AZULR=M(0x2c3570,{roughness:.6}),ROJOR=M(0xc3262b,{roughness:.6}),NEGR=M(0x26292c,{roughness:.6}),
  VERDEC=M(0x2f7a45,{roughness:.7}),AMAC=M(0xe0b62a,{roughness:.7}),LUZ=M(0xfff3d6,{emissive:0xffe0a8,emissiveIntensity:.05}),TEJA=M(0xa5533a,{roughness:.9}),SEN=M(0xd32424,{roughness:.6}),SENB=M(0xffffff,{roughness:.6});
 await tzCede();const barras=n=>lienzo(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#1b1c1e';x.fillRect(0,0,w,10);x.fillRect(0,h-12,w,12);for(let i=0;i<=n;i++)x.fillRect(i*(w-6)/n,0,6,h);x.strokeStyle='#1b1c1e';x.lineWidth=4;for(let i=0;i<n;i++){const c=(i+.5)*(w-6)/n+3;x.beginPath();x.arc(c,h-40,10,0,7);x.stroke();x.beginPath();x.arc(c,36,8,0,7);x.stroke()}});
 const BAR=new THREE.MeshStandardMaterial({map:barras(10),alphaTest:.5,side:THREE.DoubleSide,metalness:.5,roughness:.5});
 const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 await tzCede();const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 // cuadrilátero horizontal A-B-C-D con las caras siempre hacia arriba
 // en la boca de la calle no se dibuja lo que cae sobre la calzada de Venezuela (ya la tiene el juego): así la calle enlaza con ella
 const vzCal=(x,z)=>{try{return typeof vblSuelo==='function'&&enVZ(x,z,.2)&&/^calzada/.test(vblSuelo(x,z)||'')}catch(e){return false}};
 const quad=(mat,A,B,C,D,ua,ub,uc,ud)=>{if(vzCal((A[0]+C[0])/2,(A[2]+C[2])/2))return;const ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]);if(ny>=0)raw(mat,[...A,...B,...C,...A,...C,...D],[...ua,...ub,...uc,...ua,...uc,...ud]);else raw(mat,[...A,...C,...B,...A,...D,...C],[...ua,...uc,...ub,...ua,...ud,...uc])};
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 // alturas: calzada y acera, a partir de las mallas de suelo del juego
 const rcS=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0);await tzCede();const SUE=GROUND.filter(o=>o.parent);
 const hTop=(x,z,re)=>{rcS.set(new THREE.Vector3(x,(sueloRap(x,z)||0)+.2,z),dn);rcS.far=.3;let b=null;for(const q of rcS.intersectObjects(SUE,false)){if(re&&!re.test(q.object.name))continue;if(b==null||q.point.y>b)b=q.point.y}return b==null?(sueloRap(x,z)||groundY(x,z)):b};
 const hCal=(x,z)=>hTop(x,z,/calzada|tierra|asfalto/),hAce=(x,z)=>hTop(x,z,null);
 // ---- paredes a los dos lados ----
 const ED=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbpd;if(bb&&bb.max.x>92&&bb.min.x<93.9&&bb.max.z>24.9&&bb.min.z<26.8)ED.push(o)});
 const rc=new THREE.Raycaster();await tzCede();rc.firstHitOnly=true;const V3=THREE.Vector3,nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();if(n.x*dx+n.z*dz>-.3)return null;return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z}};
 // muestras a lo largo de la guía: eje entre fachadas, ancho y paredes de cada lado (lado 1 = oeste, a la derecha subiendo)
 const MU=[];await tzCede();{const P=PDR.GUIA;let acc=0,s=0;await tzCede();for(let i=0;i<P.length-1;i++){await tzCede();const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
  await tzCede();for(;acc<L;acc+=m(3)){await tzCede();const x=a[0]+tx*acc,z=a[1]+tz*acc,y=hCal(x,z);const rx=-tz,rz=tx;// derecha subiendo
   const R=pared(x,y+m(1.6),z,rx,rz,m(16)),Lf=pared(x,y+m(1.6),z,-rx,-rz,m(16));MU.push({x,z,tx,tz,rx,rz,s:s+acc,R,L:Lf})}await tzCede();s+=L;acc-=L}}
 await tzCede();const LT_=MU.length?MU[MU.length-1].s:0;await tzCede();PDR.largo=Math.round(LT_/K);
 // eje real: punto medio entre las dos fachadas, suavizado
 const EJ=MU.map(u=>{if(u.R&&u.L&&u.R.d+u.L.d<m(24)){const c=(u.L.d-u.R.d)/2;return[u.x+u.rx*c*-1,u.z+u.rz*c*-1,u.R.d+u.L.d]}return[u.x,u.z,null]});
 await tzCede();for(let k=0;k<2;k++){await tzCede();for(let i=1;i<EJ.length-1;i++){await tzCede();EJ[i][0]=(EJ[i-1][0]+EJ[i][0]*2+EJ[i+1][0])/4;EJ[i][1]=(EJ[i-1][1]+EJ[i][1]*2+EJ[i+1][1])/4}}
 // distancias del eje a cada fachada (suavizadas): la acera llega hasta la pared
 await tzCede();const DW=[1,-1].map(sd=>{const v=MU.map((u,i)=>{const w=sd>0?u.R:u.L;if(!w||w.d>m(14))return null;return Math.hypot(w.x-EJ[i][0],w.z-EJ[i][1])});
  for(let i=0;i<v.length;i++)if(v[i]==null){let j=1;while(j<v.length&&v[i-j]==null&&v[i+j]==null)j++;v[i]=v[i-j]??v[i+j]??m(6.5)}
  return v.map((x,i)=>Math.min(m(9),Math.max(m(5),(v[Math.max(0,i-1)]+x+v[Math.min(v.length-1,i+1)])/3)))});
 const CALw=m(7.2);await tzCede();PDR.ancho=Math.round((DW[0].reduce((a,b)=>a+b,0)+DW[1].reduce((a,b)=>a+b,0))/DW[0].length/K*10)/10;
 // ---- calzada, aceras, bordillos ----
 const EJP=EJ.map(e=>[e[0],e[1]]);
 // perpendicular de cada muestra (hacia la derecha subiendo)
 const NR=EJP.map((e,i)=>{const a=EJP[Math.max(0,i-1)],b=EJP[Math.min(EJP.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L]});
 const tiraV=(o0,o1,mat,fy,uvk=1/m(3),h=.0012)=>{let acc=0;for(let i=0;i<EJP.length-1;i++){const p=EJP[i],q=EJP[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<1e-6)continue;
   const P=(c,n,o)=>{const x=c[0]+n[0]*o,z=c[1]+n[1]*o;return[x,fy(x,z,c,n,o)+h,z]};const a0=o0(i),a1=o1(i),b0=o0(i+1),b1=o1(i+1);
   const A=P(p,NR[i],a0),B=P(p,NR[i],a1),C=P(q,NR[i+1],b1),D=P(q,NR[i+1],b0),u0=acc*uvk,u1=(acc+L)*uvk;acc+=L;quad(mat,A,B,C,D,[a0*uvk,u0],[a1*uvk,u0],[b1*uvk,u1],[b0*uvk,u1])}};
 await tzCede();const yAce=(x,z)=>hCal(x,z)+m(.15);
 // junto a la pared no hay calzada debajo y la acera se hundía hasta la tierra: el borde de fuera va a la altura del bordillo
 const yAcF=(x,z,c,n,o)=>{const k=Math.sign(o)*CALw/2;return Math.abs(o)<=CALw/2+1e-6?yAce(x,z):Math.max(yAce(c[0]+n[0]*k,c[1]+n[1]*k),hAce(x,z)+.0012)};
 const tira=(pts,off0,off1,mat,fy,uvk=1/m(3),h=.0012)=>{let acc=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const n=Math.max(1,Math.ceil(L/.006)),rx=-(b[1]-a[1])/L,rz=(b[0]-a[0])/L;
  for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const P=(c,o)=>{const x=c[0]+rx*o,z=c[1]+rz*o;return[x,fy(x,z)+h,z]};
   const A=P(p,off0),B=P(p,off1),C=P(q,off1),D=P(q,off0),u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;quad(mat,A,B,C,D,[off0*uvk,u0],[off1*uvk,u0],[off1*uvk,u1],[off0*uvk,u1])}}};
 await tzCede();tiraV(()=>-CALw/2,()=>CALw/2,ASF,hCal);
 await tzCede();for(const sd of[1,-1]){await tzCede();const D=DW[sd>0?0:1];// (en el lado izquierdo se invierte el orden para que las caras miren arriba)
  if(sd>0)tiraV(()=>CALw/2,i=>D[i]+m(.4),ACE,yAcF,1/m(3),.0013);else tiraV(i=>-(D[i]+m(.4)),()=>-CALw/2,ACE2,yAcF,1/m(3),.0013);
  // bordillo de granito: cara vertical y canto
  await tzCede();for(let i=0;i<EJP.length-1;i++){await tzCede();const o=sd*CALw/2,p=EJP[i],q=EJP[i+1],P=[p[0]+NR[i][0]*o,p[1]+NR[i][1]*o],Q=[q[0]+NR[i+1][0]*o,q[1]+NR[i+1][1]*o];
   const yp=hCal(...P),yq=hCal(...Q);if(sd<0)raw(GRAC,[P[0],yp,P[1],Q[0],yq+m(.15),Q[1],P[0],yp+m(.15),P[1],P[0],yp,P[1],Q[0],yq,Q[1],Q[0],yq+m(.15),Q[1]],[0,0,1,1,0,1,0,0,1,0,1,1]);
   else raw(GRAC,[P[0],yp,P[1],P[0],yp+m(.15),P[1],Q[0],yq+m(.15),Q[1],P[0],yp,P[1],Q[0],yq+m(.15),Q[1],Q[0],yq,Q[1]],[0,0,0,1,1,1,0,0,1,1,1,0])}
  await tzCede();if(sd>0)tiraV(()=>CALw/2,()=>CALw/2+m(.25),GRAC,yAce,1/m(1),.0016);else tiraV(()=>-(CALw/2+m(.25)),()=>-CALw/2,GRAC,yAce,1/m(1),.0016)}
 // las aceras viejas del catastro, que aquí iban altas, se aplastan bajo las nuevas
 await tzCede();{const POL=[];await tzCede();for(const sd of[1,-1]){await tzCede();const D=DW[sd>0?0:1];const L=EJP.map((e,i)=>[e[0]+NR[i][0]*sd*(D[i]+m(1.5)),e[1]+NR[i][1]*sd*(D[i]+m(1.5))]);POL.push(sd>0?L:L.reverse())}
  await tzCede();const poly=POL[0].concat(POL[1]);const dentro=(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
  let nq=0;await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^(aceras|lineas|bordillos?)$/.test(o.name))return;const g=o.geometry,P=g.attributes.position,I=g.index,e=o.matrixWorld.elements;if(!P)return;const cnt=I?I.count:P.count,ix=j=>I?I.getX(j):j;let ch=false;
   for(let t=0;t+2<cnt;t+=3){let cx=0,cz=0;for(let k=0;k<3;k++){const v=ix(t+k),x=P.getX(v),y=P.getY(v),z=P.getZ(v);cx+=e[0]*x+e[4]*y+e[8]*z+e[12];cz+=e[2]*x+e[6]*y+e[10]*z+e[14]}cx/=3;cz/=3;
    if(!dentro(cx,cz))continue;
    // con índice: el triángulo se degenera repitiendo un vértice (los vértices se comparten y no se pueden mover)
    if(I){const v0=I.getX(t);I.setX(t+1,v0);I.setX(t+2,v0)}else{const v0=t;for(let k=1;k<3;k++)P.setXYZ(t+k,P.getX(v0),P.getY(v0),P.getZ(v0))}ch=true;nq++}
   if(ch){if(I)I.needsUpdate=true;P.needsUpdate=true;g.computeBoundingSphere();g.computeBoundingBox();if(g.boundsTree)try{g.computeBoundsTree()}catch(e){}}});await tzCede();PDR.aplastadas=nq}
 // marcas: línea azul del aparcamiento (derecha), amarilla de carga (izquierda), cebras arriba y abajo y flecha de giro
 await tzCede();const marca=(s0,s1,o0,o1,mat)=>{const pts=[];for(let i=0;i<EJP.length;i++){const u=MU[i];if(u.s>=s0&&u.s<=s1)pts.push(EJP[i])}if(pts.length>1)tira(pts,o0,o1,mat,hCal,1/m(3),.0018)};
 const S0=m(6),S1=LT_-m(6);
 // aparcamiento a la derecha subiendo: tramos azules a lo largo del bordillo; carga y descarga a la izquierda: línea amarilla
 await tzCede();for(let k=0;k*m(5)<S1-S0;k++){await tzCede();const a=S0+k*m(5);marca(a,a+m(3.2),CALw/2-m(.35),CALw/2-m(.22),AZU);marca(a,a+m(3.2),CALw/2-m(2.3),CALw/2-m(2.18),AZU)}
 await tzCede();marca(S0,S1,-CALw/2+m(.3),-CALw/2+m(.42),AMA);
 const cebra=sIdx=>{const i=Math.max(0,Math.min(EJP.length-2,sIdx)),a=EJP[i],b=EJP[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L,rx=-tz,rz=tx;
  for(let k=-3;k<=3;k++){const o=k*m(.8),x=a[0]+rx*o,z=a[1]+rz*o;add(cub(m(.5),m(.006),m(3)),BLA,x,hCal(x,z)+m(.03),z,Math.atan2(rx,rz)+Math.PI/2*0+Math.atan2(tx,tz)-Math.atan2(rx,rz))}};
 await tzCede();cebra(0);await tzCede();cebra(EJP.length-2);
 await tzCede();{const a=EJP[1],b=EJP[2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L,x=a[0],z=a[1],y=hCal(x,z)+m(.03),ry=Math.atan2(tx,tz);
  await tzCede();add(cub(m(.15),m(.006),m(2.2)),BLA,x,y,z,ry);await tzCede();add(cub(m(1.2),m(.006),m(.15)),BLA,x-tz*m(.5),y,z+tx*m(.5),ry);const pt=new THREE.Shape();await tzCede();pt.moveTo(0,m(.5));await tzCede();pt.lineTo(m(.35),0);await tzCede();pt.lineTo(-m(.35),0);const g=new THREE.ShapeGeometry(pt);await tzCede();g.rotateX(-Math.PI/2);await tzCede();add(g,BLA,x-tz*m(1.15),y,z+tx*m(1.15),ry+Math.PI/2)}
 // ---- fachadas ----
 // tipo por lado y por tramo (metros desde Venezuela); lado 1 = oeste (derecha subiendo), lado -1 = este
 await tzCede();const tipo=(sd,sM)=>sd>0?(sM<18?'A':sM<46?'B':sM<70?'C':'B'):(sM<20?'E':sM<44?'F':'C');
 const PLA={A:10,B:8,C:8,E:9,F:3};
 const panel=(w,u,ancho,y0,alto,fondo,mat,rep,solid=false)=>{const g=cub(ancho,alto,fondo);if(rep){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep[0],uv.getY(i)*rep[1])}
  const x=w.x+w.nz*u+w.nx*fondo/2,z=w.z-w.nx*u+w.nz*fondo/2;add(g,mat,x,y0+alto/2,z,Math.atan2(w.nx,w.nz),solid)};
 const pos=(w,u,v)=>[w.x+w.nz*u+w.nx*v,w.z-w.nx*u+w.nz*v];
 const caja=(w,a,b,c,mat,u,v,y)=>{const[X,Z]=pos(w,u,v);add(cub(a,b,c),mat,X,y,Z,Math.atan2(w.nx,w.nz))};
 let nF=0,nBal=0,nGal=0;
 await tzCede();for(const sd of[1,-1]){await tzCede();let prev=null;
  await tzCede();for(const u of MU){await tzCede();const w=sd>0?u.R:u.L;if(!w||w.d>m(14))continue;if(Math.abs(w.nx*u.tx+w.nz*u.tz)>.45)continue;/* solo paredes que dan a la calle */const sM=u.s/K,T=tipo(sd,sM),y0=yAce(w.x+w.nx*m(.6),w.z+w.nz*m(.6)),r=k=>hs(w.x,w.z,k);
   const bay=m(3.05),pl=PLA[T],hB=m(T==='F'?3.6:3.4),hP=m(3);
   // bajo
   const bj=T==='F'?(r(1)<.5?MB[0]:MB[1]):MB[(r(1)*4)|0];panel(w,0,bay,y0-m(.3),hB+m(.3),m(.35),T==='A'?MB[3]:bj,null,true);
   // plantas
   const mat=T==='F'?MF.F:MF[T==='C'?'C':T];panel(w,0,bay,y0+hB,hP*(pl-1),m(.35),mat,[1,pl-1]);
   if(T==='F'){panel(w,0,bay,y0+hB+hP*(pl-1),hP,m(.35),MF.F2,[1,1]);// última planta con ventanas de arco, cornisa y tejado
    const yT=y0+hB+hP*pl;caja(w,bay+m(.05),m(.35),m(1.0),GRAC,0,m(.5),yT+m(.1));const te=cub(bay+m(.05),m(.2),m(4.5));te.rotateX(.42);const[X,Z]=pos(w,0,-m(1.2));add(te,TEJA,X,yT+m(1.0),Z,Math.atan2(w.nx,w.nz));
    await tzCede();for(let k=1;k<pl;k++)caja(w,bay+m(.05),m(.18),m(.5),GRAC,0,m(.45),y0+hB+hP*k-m(.05))}
   else{// remate y cubierta, para que de lado se vea el bloque
    const yT=y0+hB+hP*(pl-1);caja(w,bay+m(.05),m(.3),m(.6),T==='A'||T==='E'?GRISO:CHAPA,0,m(.3),yT+m(.15));caja(w,bay+m(.05),m(.2),m(6),T==='A'||T==='E'?GRISO:CHAPA,0,-m(2.8),yT+m(.1))}
   // detalles por tipo
   await tzCede();if(T==='A'){if(sM<16)caja(w,bay+m(.06),m(1.1),m(.4),AZULR,0,m(.55),y0+hB+m(.55));caja(w,bay+m(.06),m(.5),m(.3),ROJOR,0,m(.5),y0+hB-m(.35))}
   if(T==='E'){caja(w,bay,m(.2),m(.9),GRISO,0,m(.8),y0+hB);if(!LT)for(let k=2;k<pl;k+=1)if(r(40+k)<.5){caja(w,bay-m(.2),m(.15),m(1.1),BLAN,0,m(.9),y0+hB+hP*(k-1));caja(w,bay-m(.3),m(.35),m(.3),BOJ,0,m(1.25),y0+hB+hP*(k-1)+m(.25))}}
   if(T==='B'||T==='C'){for(let k=1;k<pl;k++){const yy=y0+hB+hP*(k-1),q=r(60+k);
     if(T==='B'&&q<.35){caja(w,bay-m(.4),m(.18),m(1.15),CHAPA,0,m(.75),yy+m(.05));caja(w,bay-m(.45),m(.95),m(.04),VID,0,m(1.3),yy+m(.6));caja(w,bay-m(.4),m(.05),m(.06),GRIS,0,m(1.32),yy+m(1.08));nBal++}
     else if(T==='C'&&q<.4){caja(w,m(1.9),m(.16),m(.7),GRAC,0,m(.55),yy+m(.05));caja(w,m(1.9),m(.9),m(.03),BAR,0,m(.88),yy+m(.6));for(const s_ of[-1,1])caja(w,m(.03),m(.9),m(.7),BAR,s_*m(.95),m(.55),yy+m(.6));nBal++}
     else if(q>.86&&!LT&&k<pl-1){caja(w,m(2.3),hP-m(.1),m(.8),BLAN,0,m(.75),yy+hP/2);caja(w,m(2.0),hP-m(.6),m(.03),VID,0,m(1.16),yy+hP/2);for(let j=-1;j<=1;j++)caja(w,m(.06),hP-m(.5),m(.05),BLAN,j*m(.66),m(1.18),yy+hP/2);nGal++}}}
   await tzCede();if(T==='F'&&!LT){if(sM<34&&r(70)<.5){// terraza del bar: mesas y una sombrilla cerrada
     const[X,Z]=pos(w,0,m(1.4));add(cil(m(.35),m(.35),m(.04),10),GRIS,X,y0+m(.75),Z);add(cil(m(.03),m(.03),m(.75),5),GRIS,X,y0+m(.37),Z);add(cil(m(.05),m(.3),m(2.2),8),BLAN,X+m(.6),y0+m(1.4),Z)}
    if(sM>=34&&r(71)<.6){for(let k=0;k<4;k++){const[X,Z]=pos(w,-m(.9)+k*m(.6),m(.5));add(new THREE.IcosahedronGeometry(m(.25),0),[ROJO,HOJA,BLAN,ROJO][k],X,y0+m(1.2+((k*7)%3)*.3),Z)}}}
   nF++;prev=w}}
 // ---- árboles, farolas, pilonas, papeleras ----
 await tzCede();const filas=sd=>{const o=sd*(CALw/2+m(.6));return EJP.map((e,i)=>{const u=MU[i],L=i<EJP.length-1?[EJP[i+1][0]-e[0],EJP[i+1][1]-e[1]]:[u.tx,u.tz],l=Math.hypot(...L)||1,rx=-L[1]/l,rz=L[0]/l;return{x:e[0]+rx*o,z:e[1]+rz*o,s:u.s,rx,rz}})};
 let nA=0;await tzCede();for(const sd of[1,-1]){await tzCede();const F=filas(sd);
  F.forEach((p,i)=>{const sM=p.s/K;if(sM<9||sM>LT_/K-7)return;if(enVZ(p.x,p.z))return;const y=yAce(p.x,p.z);
   if(i%2===0){// fotinia en alcorque con rejilla
    add(cub(m(1),m(.02),m(1)),FOR,p.x,y+m(.01),p.z,Math.atan2(p.rx,p.rz));const h=m(2.1+hs(p.x,p.z,1)*.4);add(cil(m(.07),m(.1),h,6),TRON,p.x,y+h/2,p.z,0,true);
    // copa redonda de fotinia: varias bolas de hoja verde clara con algún brote rojizo
    const cl=LT?1:arbPon(p.x,y,p.z,m(1.25),h+m(1.7),'fr',0x6f9a3a)?0:4;for(let k=0;k<cl;k++){const a=k*2.1+hs(p.x,p.z,3)*6,rr=k?m(.55):0,c=new THREE.IcosahedronGeometry(m(k?.7:.95),1);add(c,(k+i)%2?HOJA:HOJA2,p.x+Math.cos(a)*rr,y+h+m(.7)+(k?m(.15):0),p.z+Math.sin(a)*rr)}
    if(!LT&&hs(p.x,p.z,4)<.25){const c2=new THREE.IcosahedronGeometry(m(.35),0);add(c2,ROJO,p.x+m(.5),y+h+m(1.3),p.z-m(.2))}nA++}
   if(i%7===(sd>0?3:6)){// farola alta de brazo con luminaria de disco
    const H=m(8.5),x=p.x+p.rx*sd*m(.3),z=p.z+p.rz*sd*m(.3);add(cil(m(.07),m(.11),H,8),GRIS,x,y+H/2,z,0,true);const ar=cub(m(1.6),m(.07),m(.07));const ang=Math.atan2(p.rz*-sd,p.rx*-sd);add(ar,GRIS,x-p.rx*sd*m(.75),y+H-m(.1),z-p.rz*sd*m(.75),-ang);
    add(cil(m(.38),m(.3),m(.12),12),GRIS,x-p.rx*sd*m(1.5),y+H-m(.2),z-p.rz*sd*m(1.5));add(cil(m(.3),m(.3),m(.03),12),LUZ,x-p.rx*sd*m(1.5),y+H-m(.28),z-p.rz*sd*m(1.5))}
   if(i%5===1&&!LT&&(sM<20||sM>LT_/K-25)){// pilona granate de fundición
    const x=p.x+p.rx*sd*m(.1),z=p.z+p.rz*sd*m(.1);add(cil(m(.09),m(.11),m(.9),8),GRANATE,x,y+m(.45),z,0,true);add(new THREE.SphereGeometry(m(.1),8,6),GRANATE,x,y+m(.95),z)}
   if(i%9===4){const x=p.x+p.rx*sd*m(1.6),z=p.z+p.rz*sd*m(1.6);add(cil(m(.24),m(.22),m(.85),10),VERDEO,x,y+m(.45),z,0,true);add(cil(m(.26),m(.26),m(.08),10),VERDEO,x,y+m(.9),z)}
  })}
 // ---- esquina de Venezuela: contenedores verde y amarillo, motos, señal de dirección prohibida y banco ----
 await tzCede();{const p0=MU[0],e=EJP[0],y=hCal(e[0],e[1]);await tzCede();for(const sd of[1,-1]){await tzCede();const o=sd*(CALw/2+m(.45)),x=e[0]+p0.rx*o+p0.tx*m(1.5),z=e[1]+p0.rz*o+p0.tz*m(1.5),ya=yAce(x,z);if(enVZ(x,z))continue;
   add(cil(m(.04),m(.04),m(2.6),6),GRIS,x,ya+m(1.3),z,0,true);const d=cil(m(.38),m(.38),m(.05),16);d.rotateX(Math.PI/2);add(d,SEN,x,ya+m(2.5),z,Math.atan2(p0.tx,p0.tz));add(cub(m(.5),m(.11),m(.06)),SENB,x-p0.tx*m(.035),ya+m(2.5),z-p0.tz*m(.035),Math.atan2(-p0.tz,p0.tx))}
  await tzCede();if(!LT){const o=-(CALw/2+m(1.2));await tzCede();for(let k=0;k<3;k++){await tzCede();const x=e[0]+p0.rx*o+p0.tx*m(3+k*.9),z=e[1]+p0.rz*o+p0.tz*m(3+k*.9),ya=yAce(x,z),a=Math.atan2(p0.rx,p0.rz)+.3;if(enVZ(x,z))continue;// motos aparcadas
    add(cub(m(.3),m(.55),m(1.6)),k%2?NEGR:GRISO,x,ya+m(.55),z,a);await tzCede();for(const s of[-1,1]){await tzCede();add(cil(m(.3),m(.3),m(.1),10).rotateZ(Math.PI/2),NEGR,x+Math.sin(a)*s*m(.65),ya+m(.3),z+Math.cos(a)*s*m(.65),a)}}
   await tzCede();const o2=-(CALw/2+m(.8));await tzCede();for(let k=0;k<2;k++){await tzCede();const x=e[0]+p0.rx*o2-p0.tx*m(1+k*1.6),z=e[1]+p0.rz*o2-p0.tz*m(1+k*1.6),ya=yAce(x,z);if(enVZ(x,z))continue;add(cub(m(1.4),m(1.4),m(1.1)),k?AMAC:VERDEC,x,ya+m(.7),z,Math.atan2(p0.tx,p0.tz),true);add(cub(m(1.45),m(.12),m(1.15)),k?AMAC:VERDEC,x,ya+m(1.45),z,Math.atan2(p0.tx,p0.tz))}}}
 // ---- placita de arriba (cruce con Bolivia): jardineras de granito con boj y adoquín en bandas ----
 await tzCede();{const n=EJP.length-1,e=EJP[n],u=MU[n];await tzCede();for(const k of[0,1,2]){await tzCede();const o=-(CALw/2+m(2.2)),x=e[0]+u.rx*o-u.tx*m(1+k*2.6),z=e[1]+u.rz*o-u.tz*m(1+k*2.6),ya=yAce(x,z);
   add(cub(m(2),m(.55),m(1)),GRAC,x,ya+m(.27),z,Math.atan2(u.tx,u.tz),true);await tzCede();for(let j=0;j<3;j++){await tzCede();const b=new THREE.IcosahedronGeometry(m(.42),1);b.scale(1,.8,1);add(b,BOJ,x+u.tx*(j-1)*m(.6),ya+m(.8),z+u.tz*(j-1)*m(.6))}}
  await tzCede();tira(EJP.slice(-3),-(CALw/2+m(.2)),-(CALw/2+m(.75)),ADO,yAce,1/m(1.5),.0016)}
 // ---- juntar ----
 await tzCede();for(const[mat,R]of RAW){await tzCede();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='pdr_suelo';mm.receiveShadow=true;G.add(mm);if(mat===ACE||mat===ACE2)try{colaBVH(mm,true)}catch(e){}}
 await tzCede();for(const[P_,sol]of[[PARTS,false],[SOLID,true]]){await tzCede();for(const[mat,gs]of P_){await tzCede();if(!gs.length)continue;const con=gs.filter(g=>g.attributes.uv),sin=gs.filter(g=>!g.attributes.uv);
  await tzCede();for(const L_ of[con,sin]){if(!L_.length)continue;const mm=new THREE.Mesh(mergeGeometries(L_),mat);mm.name='padre_don_rua';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.6}}}}
 await tzCede();scene.add(G);await tzCede();PDR.G=G;await tzCede();PDR.n={tramos_fachada:nF,balcones:nBal,galerias:nGal,arboles:nA,muestras:MU.length};await tzCede();PDR.ms=Math.round(performance.now()-t0)}
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Padre Don Rúa/.test(d[0])))DESTINOS.push(["🌳 Rúa Padre Don Rúa",93.87,26.2],["🌳 Rúa Simón Bolívar",93.05,25.62])}catch(e){}},0);
// ---------- fin de padredonrua.js
