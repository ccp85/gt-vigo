// ---------- O Berbés (berbes.js) ----------
// Con Google Earth, Street View y fotos como referencia (toda la geometría es propia):
// · Ribeira do Berbés: los soportais de granito delante de la fila de casas que mira al porto pesqueiro, con sus arcos de
//   medio punto, el piso volado encima (enfoscado de colores, ventanas, algún balcón de madera) y el tejado de teja.
// · La ribeira enlosada de granito entre las casas y la Avenida de Beiramar, con farolas, bancos y árboles; debajo y
//   delante de los soportais, dornas y gamelas varadas sobre calzos, redes, cajas de pescado y terrazas.
// · Praza do Berbés: el cruceiro sobre sus gradas y el monumento ao pescador en piedra, entre árboles.
// Las paredes se buscan con rayos desde una guía trazada por la ribeira (coordenadas del juego).
const BB={hecha:0,GUIA:[[82.97,18.28],[82.8,18.62],[82.64,18.98],[82.52,19.32],[82.38,19.66],[82.24,19.92]],PRAZA:[82.1,20.16]};window.__BB=BB;
function bbChk(){if(BB.hecha||!MAPA||!MI)return;for(const[x,z]of BB.GUIA)if(sueloRap(x,z)==null)return;if(sueloRap(BB.PRAZA[0],BB.PRAZA[1])==null)return;
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const bb=o.userData.bbbb||(o.userData.bbbb=g.boundingBox.clone().applyMatrix4(o.matrixWorld));if(bb.max.x>82.3&&bb.min.x<83.4&&bb.max.z>18.1&&bb.min.z<20.1){n++;if(g.boundsTree)nb++}});
 if(n<3)return;if(nb<n*.8&&(BB.esp=(BB.esp||0)+1)<40)return;
 const ahora=performance.now();if(BB.firma!==n){BB.firma=n;BB.tf=ahora;return}if(ahora-BB.tf<3000)return;
 BB.hecha=1;setTimeout(async ()=>{try{await tzMonta(()=>bbCrea())}catch(e){console.warn('berbes',e);BB.err=String(e)+' '+String(e.stack).slice(0,600)}},900)}
async function bbCrea(){const t0=performance.now(),LT=!!window.LITE,G=new THREE.Group();await tzCede();G.name='berbes';
 const K=.0139,m=v=>v*K,gy=(x,z)=>{const v=sueloRap(x,z);return v==null?groundY(x,z):v};
 const hs=(x,z,k)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
 const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let s2=57;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;
 const tLOS=lienzo(256,256,(x,w,h)=>{x.fillStyle='#5f5a52';x.fillRect(0,0,w,h);for(let r=0;r<6;r++){const y0=r*256/6,y1=(r+1)*256/6;let xx=-r2()*60;while(xx<w){const l=50+r2()*70,g=148+r2()*45|0;x.fillStyle=`rgb(${g},${g-4|0},${g-12|0})`;x.fillRect(xx+2,y0+2,l-3,y1-y0-3);if(xx+l>w)x.fillRect(xx+2-w,y0+2,l-3,y1-y0-3);xx+=l}}
  for(let i=0;i<9000;i++){const g=r2()<.5?0:255;x.fillStyle=`rgba(${g},${g},${g},${.05+r2()*.12})`;x.fillRect(r2()*w,r2()*h,1+r2()*2,1+r2()*2)}});
 await tzCede();const tTEX=lienzo(128,128,(x,w,h)=>{x.fillStyle='#9b4a2c';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<8;c++){const g=r2()*30-15;x.fillStyle=`rgb(${160+g|0},${78+g/2|0},${48|0})`;x.fillRect(c*16+(r%2)*8,r*16,14,13)}});
 const PO=(o,f=-2)=>Object.assign({polygonOffset:true,polygonOffsetFactor:f,polygonOffsetUnits:f},o);
 const LOS=M(0xffffff,PO({map:tLOS,roughness:.9},-3)),GRA=M(0xa39c8e,{roughness:.9}),GRAC=M(0xbdb6a8,{roughness:.88}),GRAO=M(0x7d776c,{roughness:.95}),
  TEJ=M(0xffffff,{map:tTEX,roughness:.9}),MAD=M(0x6b4528,{roughness:.8}),FOR=M(0x1d1f22,{metalness:.6,roughness:.5}),VEN=M(0x26333b,{metalness:.5,roughness:.2}),BLA=M(0xf2efe6,{roughness:.7}),
  LUZ=M(0xfff1cc,{emissive:0xffcf80,emissiveIntensity:.05}),HOJA=M(0x3d7a35,{roughness:1,flatShading:true}),TRON=M(0x6b4a32,{roughness:1}),
  ENF=[M(0xf1ece0),M(0xe8c98a),M(0xd9e2e6),M(0xf3d7c4),M(0xbfd6c3)],CASCO=[0xf4f2ec,0x2e6fb0,0x2f7d4f,0xc23b2e,0xe3b43a].map(c=>M(c,{side:THREE.DoubleSide,roughness:.6})),FRAN=[M(0xc23b2e),M(0x1f3f75),M(0x2f7d4f),M(0xf4f2ec)],
  RED=[M(0x2f6b45,{roughness:1}),M(0xd2662b,{roughness:1}),M(0x2d4f86,{roughness:1})],CAJ=[M(0x2f62b0),M(0xe9e9e4),M(0x3c8a5a)];
 await tzCede();const PARTS=new Map(),SOLID=new Map();
 const prep=g=>{g=g.index?g.toNonIndexed():g.clone();if(g.attributes.uv1)g.deleteAttribute('uv1');if(!g.attributes.normal)g.computeVertexNormals();return g};
 const add=(geo,mat,x,y,z,ry=0,solid=false)=>{const g=prep(geo);if(ry)g.rotateY(ry);g.translate(x,y,z);const P_=solid?SOLID:PARTS;if(!P_.has(mat))P_.set(mat,[]);P_.get(mat).push(g)};
 const cub=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s);
 const RAW=new Map(),raw=(mat,arr,uv)=>{if(!RAW.has(mat))RAW.set(mat,{p:[],u:[]});const R=RAW.get(mat);R.p.push(...arr);R.u.push(...uv)};
 const cinta=(pts,w,mat,h=.0022,uvk=1/m(3))=>{let acc=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const n=Math.max(1,Math.ceil(L/.008)),nx=-(b[1]-a[1])/L*w/2,ny=(b[0]-a[0])/L*w/2;
   for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n];const A=[p[0]+nx,p[1]+ny],B=[p[0]-nx,p[1]-ny],C=[q[0]-nx,q[1]-ny],Dd=[q[0]+nx,q[1]+ny];const u0=acc*uvk,u1=(acc+L/n)*uvk;acc+=L/n;
    const Y=r=>gy(r[0],r[1])+h;raw(mat,[A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1],A[0],Y(A),A[1],Dd[0],Y(Dd),Dd[1],C[0],Y(C),C[1]],[0,u0,w*uvk,u1,w*uvk,u0,0,u0,0,u1,w*uvk,u1])}}};
 await tzCede();const dentroP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 const losa=(P,mat,h=.0024,paso=.006,uvk=1/m(3))=>{let x0=9e9,x1=-9e9,y0=9e9,y1=-9e9;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(let y=y0;y<y1;y+=paso)for(let x=x0;x<x1;x+=paso){if(!dentroP(P,x+paso/2,y+paso/2))continue;const H=(a,b)=>gy(a,b)+h;const a=[x,H(x,y),y],b=[x+paso,H(x+paso,y),y],c=[x+paso,H(x+paso,y+paso),y+paso],d=[x,H(x,y+paso),y+paso];
   {const ys=[a[1],b[1],c[1],d[1]];if(Math.max(...ys)-Math.min(...ys)>m(.6))continue}// sin losas en los muros
   raw(mat,[...a,...d,...c,...a,...c,...b],[x*uvk,y*uvk,x*uvk,(y+paso)*uvk,(x+paso)*uvk,(y+paso)*uvk,x*uvk,y*uvk,(x+paso)*uvk,(y+paso)*uvk,(x+paso)*uvk,y*uvk])}};
 // ===== paredes de la fila de casas: rayos desde la guía, hacia las casas =====
 await tzCede();const ED=[];await tzCede();await tzPara(scene,o=>{if(!o.isMesh||!/^edificios/.test(o.name)||!o.visible)return;const bb=o.userData.bbbb;if(bb&&bb.max.x>81.8&&bb.min.x<83.8&&bb.max.z>17.8&&bb.min.z<20.6)ED.push(o)});
 const rc=new THREE.Raycaster();await tzCede();rc.firstHitOnly=true;const V3=THREE.Vector3,nm=new THREE.Matrix3();
 const pared=(x,y,z,dx,dz,far)=>{rc.set(new V3(x,y,z),new V3(dx,0,dz));rc.far=far;const h=rc.intersectObjects(ED,false);if(!h.length||!h[0].face)return null;const q=h[0];nm.getNormalMatrix(q.object.matrixWorld);const n=q.face.normal.clone().applyMatrix3(nm);n.y=0;if(n.lengthSq()<1e-6)return null;n.normalize();
  if(n.x*dx+n.z*dz>-.3)return null;return{x:q.point.x,z:q.point.z,d:q.distance,nx:n.x,nz:n.z}};
 const S=[];await tzCede();{const P=BB.GUIA;let acc=0;await tzCede();for(let i=0;i<P.length-1;i++){await tzCede();const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;let dx=-tz,dz=tx;if(dx<0){dx=-dx;dz=-dz}// hacia las casas (este)
   await tzCede();for(;acc<L;acc+=m(3.7)){await tzCede();const x=a[0]+tx*acc,z=a[1]+tz*acc,w=pared(x,gy(x,z)+m(1.5),z,dx,dz,m(26));if(!w)continue;w.y=gy(w.x+w.nx*m(.6),w.z+w.nz*m(.6));
    // la pared tiene que dar de frente a la ribeira (no una medianera)
    if(w.nx*-dx+w.nz*-dz<.6)continue;w.gx=x;w.gz=z;S.push(w)}await tzCede();acc-=L}}
 await tzCede();BB.tramos=S.length;
 const DS=m(3.1);// fondo de los soportais
 const piv=w=>[w.x+w.nx*DS,w.z+w.nz*DS];
 // grupos de tramos seguidos (los soportais se cortan donde la fila de casas salta)
 const GR=[];await tzCede();for(const w of S){await tzCede();const g=GR[GR.length-1],p=piv(w);if(g){const q=piv(g[g.length-1]);if(Math.hypot(p[0]-q[0],p[1]-q[1])<m(5.2)&&Math.abs(w.y-g[g.length-1].y)<m(.8)){g.push(w);continue}}GR.push([w])}
 await tzCede();const rotA=(bx,bz)=>Math.atan2(-bz,bx);// eje x local a lo largo de (bx,bz)
 let nArc=0,nBar=0;
 await tzCede();GR.forEach((g,gi)=>{if(g.length<2)return;const env=ENF[(hs(g[0].x,g[0].z,1)*ENF.length)|0];
  for(let i=0;i<g.length;i++){const w=g[i],[px,pz]=piv(w),y=w.y;
   add(cub(m(.62),m(3.25),m(.62)),GRAC,px,y+m(1.62),pz,Math.atan2(w.nx,w.nz),true);add(cub(m(.8),m(.25),m(.8)),GRA,px,y+m(.12),pz,Math.atan2(w.nx,w.nz));add(cub(m(.78),m(.18),m(.78)),GRA,px,y+m(3.0),pz,Math.atan2(w.nx,w.nz));
   if(i===g.length-1)continue;if(w.nx*g[i+1].nx+w.nz*g[i+1].nz<.9)continue;const v=g[i+1],[qx,qz]=piv(v),L=Math.hypot(qx-px,qz-pz),bx=(qx-px)/L,bz=(qz-pz)/L,ry=rotA(bx,bz),cx=(px+qx)/2,cz=(pz+qz)/2,yy=(y+v.y)/2,nx=(w.nx+v.nx)/2,nz=(w.nz+v.nz)/2;
   // arco de medio punto entre los dos piares
   const s=L-m(.62),r=s/2,hs0=m(3.08)-r-m(.18);const sh=new THREE.Shape();sh.moveTo(-s/2,0);sh.lineTo(-s/2,r+m(.18));sh.lineTo(s/2,r+m(.18));sh.lineTo(s/2,0);sh.absarc(0,0,r,0,Math.PI,false);
   const ag=new THREE.ExtrudeGeometry(sh,{depth:m(.55),bevelEnabled:false,curveSegments:10});ag.translate(0,0,-m(.275));add(ag,GRAC,cx,yy+hs0,cz,ry);nArc++;
   // piso volado encima: forjado, fachada enfoscada con su ventana, alero y tejado de teja hasta la pared
   const dep=DS+m(.3),mx=cx-nx*dep/2+nx*m(.3),mz=cz-nz*dep/2+nz*m(.3);
   add(cub(L+m(.05),m(.3),dep),GRA,mx,yy+m(3.35),mz,ry);
   add(cub(L+m(.05),m(2.9),m(.4)),env,cx-nx*m(.05),yy+m(4.95),cz-nz*m(.05),ry);
   add(cub(L+m(.05),m(.22),m(.5)),GRAC,cx,yy+m(3.55),cz,ry);
   const vx=cx+nx*m(.16),vz=cz+nz*m(.16);add(cub(m(1.1),m(1.5),m(.1)),VEN,vx,yy+m(5),vz,ry);add(cub(m(1.35),m(.14),m(.2)),BLA,vx,yy+m(4.2),vz,ry);add(cub(m(1.35),m(.14),m(.2)),BLA,vx,yy+m(5.8),vz,ry);
   if(hs(cx,cz,3)<.4){// balcón de madera
    add(cub(m(1.7),m(.1),m(.55)),MAD,cx+nx*m(.45),yy+m(4.25),cz+nz*m(.45),ry);add(cub(m(1.7),m(.07),m(.06)),MAD,cx+nx*m(.7),yy+m(5.1),cz+nz*m(.7),ry);if(!LT)for(let k=0;k<6;k++){const u=-m(.75)+k*m(.3);add(cub(m(.05),m(.8),m(.05)),MAD,cx+bx*u+nx*m(.7),yy+m(4.7),cz+bz*u+nz*m(.7),ry)};nBar++}
   const te=cub(L+m(.1),m(.16),dep+m(.8));te.rotateX(.3);{const tx_=cx-nx*(dep/2-m(.6)),tz_=cz-nz*(dep/2-m(.6));const g2=te.clone();add(g2,TEJ,tx_,yy+m(6.75),tz_,Math.atan2(nx,nz)+Math.PI/2*0)}
  }});
 // el tejado: la caja inclinada va orientada según la normal (se gira aparte para que caiga hacia la ribeira)
 // ===== suelo: losas bajo los soportais y la ribeira enlosada =====
 await tzCede();{const P=[];await tzCede();for(const w of S){await tzCede();P.push([w.x+w.nx*m(.2),w.z+w.nz*m(.2)]);}await tzCede();for(let i=S.length-1;i>=0;i--){await tzCede();const w=S[i];P.push([w.x+w.nx*m(18),w.z+w.nz*m(18)])}await tzCede();if(P.length>5)losa(P,LOS,.0024,.006)}
 // ===== farolas, bancos y árboles en la ribeira =====
 await tzCede();S.forEach((w,i)=>{const r=k=>hs(w.x,w.z,k),bx=w.x+w.nx*m(12),bz=w.z+w.nz*m(12),y=gy(bx,bz);
  if(i%4===0){const H=m(3.8);add(cil(m(.06),m(.09),H,8),FOR,bx,y+H/2,bz,0,true);add(cub(m(.34),m(.46),m(.34)),LUZ,bx,y+H+m(.2),bz);add(new THREE.ConeGeometry(m(.32),m(.28),4),FOR,bx,y+H+m(.57),bz,Math.PI/4)}
  if(i%4===2&&!LT){const a=Math.atan2(w.nx,w.nz);add(cub(m(1.8),m(.08),m(.45)),MAD,bx,y+m(.45),bz,a);add(cub(m(1.8),m(.4),m(.06)),MAD,bx-w.nx*m(.22),y+m(.72),bz-w.nz*m(.22),a);for(const s of[-1,1])add(cub(m(.08),m(.45),m(.5)),FOR,bx+w.nz*s*m(.75),y+m(.22),bz-w.nx*s*m(.75),a,true)}
  if(i%3===1){const ax=w.x+w.nx*m(16),az=w.z+w.nz*m(16),ya=gy(ax,az),h=m(5+r(4)*2.5);add(cil(m(.14),m(.2),h,6),TRON,ax,ya+h/2,az,0,true);if(!arbPon(ax,ya,az,m(2.7+r(5)),h+m(3.3),'fr')){const c=new THREE.IcosahedronGeometry(m(2.3+r(5)),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.2),az)}}
 });
 // ===== dornas y gamelas varadas, redes, cajas de pescado y terrazas =====
 await tzCede();const dorna=(x,z,a,len,col,fr)=>{const y=gy(x,z);  const h2=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,Math.PI/2,Math.PI/2);h2.scale(len/2,m(.75),len*.17);add(h2,CASCO[col],x,y+m(.95),z,a);
  // borda pintada a los dos lados, bancadas y el interior de madera (la dorna va abierta)
  for(const s of[-1,1])add(cub(len*.86,m(.14),m(.1)),FRAN[fr],x+Math.sin(a)*s*len*.155,y+m(.93),z+Math.cos(a)*s*len*.155,a);
  add(cub(len*.78,m(.04),len*.26),MAD,x,y+m(.62),z,a);for(const u of[-.22,.12])add(cub(m(.22),m(.06),len*.3),MAD,x+Math.cos(a)*u*len,y+m(.82),z-Math.sin(a)*u*len,a);
  for(const s of[-1,1])add(cub(m(.25),m(.35),m(.9)),MAD,x+Math.cos(a)*s*len*.25,y+m(.17),z-Math.sin(a)*s*len*.25,a)};
 let nD=0;await tzCede();S.forEach((w,i)=>{const r=k=>hs(w.x,w.z,k);const a=Math.atan2(-w.nx,w.nz);// eslora a lo largo de la fachada
  if(r(10)<(LT?.25:.45)){const d=m(5.5+r(11)*4);dorna(w.x+w.nx*d,w.z+w.nz*d,a+(r(12)-.5)*.5,m(4.5+r(13)*1.8),(r(14)*CASCO.length)|0,(r(15)*FRAN.length)|0);nD++}
  if(r(20)<.35){// redes amontoadas y cajas de pescado bajo los soportais
   const d=m(1.6),x=w.x+w.nx*d,z=w.z+w.nz*d,y=gy(x,z);const rd=new THREE.IcosahedronGeometry(m(.7),0);rd.scale(1.3,.45,1);add(rd,RED[(r(21)*3)|0],x,y+m(.28),z);
   if(!LT)for(let k=0;k<2+(r(22)*3|0);k++)add(cub(m(.6),m(.28),m(.4)),CAJ[(r(23+k)*3)|0],x+w.nz*m(1.1),y+m(.14)+k*m(.28),z-w.nx*m(1.1),a+(r(30+k)-.5)*.3)}
  else if(r(20)<.55&&!LT){// terraza de bar
   const d=m(4.4),x=w.x+w.nx*d,z=w.z+w.nz*d,y=gy(x,z);for(const s of[-1,1]){const tx=x+w.nz*s*m(1),tz=z-w.nx*s*m(1);add(cil(m(.38),m(.38),m(.05),10),BLA,tx,y+m(.74),tz);add(cil(m(.04),m(.04),m(.72),5),FOR,tx,y+m(.36),tz);
    for(const t of[-1,1])add(cub(m(.4),m(.45),m(.4)),FOR,tx+w.nx*t*m(.55),y+m(.23),tz+w.nz*t*m(.55),a)}}});
 // ===== Praza do Berbés: cruceiro y monumento ao pescador =====
 await tzCede();{const[cx,cz]=BB.PRAZA,y=gy(cx,cz);const C=[];await tzCede();for(let k=0;k<24;k++){await tzCede();const a=k/24*6.283;C.push([cx+Math.cos(a)*m(13),cz+Math.sin(a)*m(10)])}await tzCede();losa(C,LOS,.0024,.006);
  // cruceiro: tres gradas, pedestal, varal octogonal, capitel y cruz con las imágenes
  const x0=cx+m(3),z0=cz+m(1),y0=gy(x0,z0);await tzCede();for(let k=0;k<3;k++){await tzCede();add(cub(m(3.2-k*.9),m(.32),m(3.2-k*.9)),k%2?GRAC:GRA,x0,y0+m(.16+k*.32),z0,.3,true);}
  await tzCede();add(cub(m(.75),m(.9),m(.75)),GRA,x0,y0+m(1.41),z0,.3,true);await tzCede();add(cil(m(.17),m(.2),m(3.4),8),GRAC,x0,y0+m(3.56),z0);await tzCede();add(cub(m(.62),m(.32),m(.62)),GRA,x0,y0+m(5.42),z0,.3);
  await tzCede();add(cub(m(.2),m(1.5),m(.2)),GRAC,x0,y0+m(6.3),z0,.3);await tzCede();add(cub(m(1.05),m(.2),m(.2)),GRAC,x0,y0+m(6.55),z0,.3);
  await tzCede();add(cub(m(.16),m(.55),m(.12)),GRAO,x0+Math.sin(.3)*m(.15),y0+m(6.3),z0+Math.cos(.3)*m(.15),.3);await tzCede();add(cub(m(.16),m(.5),m(.12)),GRAO,x0-Math.sin(.3)*m(.15),y0+m(6.25),z0-Math.cos(.3)*m(.15),.3);
  // monumento ao pescador: figura de piedra tirando de la red, sobre su pedestal
  const okP=(x,z)=>{for(const[a,b]of[[0,0],[m(2),0],[-m(2),0],[0,m(2)],[0,-m(2)]])if(Math.abs(gy(x+a,z+b)-y)>m(.4))return false;return true};
  let x1=cx-m(6),z1=cz-m(2);await tzCede();for(const[a,b]of[[-6,-2],[-5,4],[4,6],[-7,1],[6,-4],[-3,6]]){await tzCede();if(okP(cx+m(a),cz+m(b))){x1=cx+m(a);z1=cz+m(b);break}}
  await tzCede();const y1=gy(x1,z1),a=-.6;await tzCede();add(cub(m(2.6),m(1.1),m(1.8)),GRAO,x1,y1+m(.55),z1,a,true);const yb=y1+m(1.1);
  const F=(geo,dx,dy,dz,rx=0,rz=0)=>{if(rx)geo.rotateX(rx);if(rz)geo.rotateZ(rz);geo.translate(dx,dy,dz);add(geo,GRA,x1,yb,z1,a)};
  await tzCede();F(cub(m(.32),m(1),m(.3)),-m(.25),m(.5),0,0,.25);await tzCede();F(cub(m(.32),m(1),m(.3)),m(.3),m(.5),m(.1),0,-.35);await tzCede();F(cub(m(.8),m(.95),m(.48)),m(.05),m(1.35),0,0,-.25);
  await tzCede();F(new THREE.SphereGeometry(m(.25),8,6),m(.28),m(2.05),0);await tzCede();F(cil(m(.27),m(.3),m(.12),8),m(.28),m(2.25),0);
  await tzCede();F(cub(m(.95),m(.2),m(.2)),-m(.45),m(1.6),m(.2),0,.35);await tzCede();F(cub(m(.95),m(.2),m(.2)),-m(.45),m(1.5),-m(.2),0,.25);
  const red=new THREE.IcosahedronGeometry(m(.6),0);await tzCede();red.scale(1.4,.5,1.1);await tzCede();F(red,-m(1.1),-m(.0),0);await tzCede();F(cil(m(.05),m(.05),m(1.2),5),-m(1),m(1.2),0,0,1.1);
  // árboles de sombra
  await tzCede();for(let k=0;k<6;k++){await tzCede();const a2=k/6*6.283+.4,ax=cx+Math.cos(a2)*m(11),az=cz+Math.sin(a2)*m(8.5),ya=gy(ax,az),h=m(5.5);if(Math.abs(ya-y)>m(.4))continue;add(cil(m(.15),m(.22),h,6),TRON,ax,ya+h/2,az,0,true);if(!arbPon(ax,ya,az,m(3.1),h+m(3.6),'fr')){const c=new THREE.IcosahedronGeometry(m(2.8),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.4),az)}}
  await tzCede();BB.cruceiro=[x0,z0];await tzCede();BB.pescador=[x1,z1]}
 // ===== juntar =====
 await tzCede();for(const[mat,R]of RAW){await tzCede();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(R.u,2));g.computeVertexNormals();const mm=new THREE.Mesh(g,mat);mm.name='berbes_losas';mm.receiveShadow=true;G.add(mm)}
 await tzCede();for(const[P_,sol]of[[PARTS,false],[SOLID,true]]){await tzCede();for(const[mat,gs]of P_){await tzCede();if(!gs.length)continue;const con=gs.filter(g=>g.attributes.uv),sin=gs.filter(g=>!g.attributes.uv);
  await tzCede();for(const L_ of[con,sin]){if(!L_.length)continue;const mm=new THREE.Mesh(mergeGeometries(L_),mat);mm.name='berbes';mm.castShadow=!LT;mm.receiveShadow=true;G.add(mm);if(sol)try{colaBVH(mm)}catch(e){}
   if(mat===LUZ)mm.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;LUZ.emissiveIntensity=.05+nf*2.4}}}}
 await tzCede();scene.add(G);await tzCede();BB.G=G;await tzCede();BB.n={arcos:nArc,balcones:nBar,dornas:nD,grupos:GR.length};await tzCede();BB.ms=Math.round(performance.now()-t0)}
// en el GPS: los soportais do Berbés y la praza con el cruceiro
setTimeout(()=>{try{if(typeof DESTINOS!=='undefined'&&!DESTINOS.some(d=>/Soportais do Berbés/.test(d[0])))DESTINOS.push(...[["⚓ Soportais do Berbés",82.45,19.1],["✝️ Praza do Berbés (cruceiro e monumento ao pescador)",82.1,20.16]])}catch(e){}},0);
// ---------- fin de berbes.js
