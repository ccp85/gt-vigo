// ---------- las cuatro carrozas de serie, versión cartoon (edit_carrozascartoon.py): cada una es un animal con ruedas
// Sleigh GT = reno (Papá Noel), Aurum = león (Melchor), Mirra = elefante (Gaspar), Esmeralda = camello (Baltasar)
// Formas gordas y redondeadas, colores vivos y ojos grandes, sin sombreado especial: los mismos materiales y la misma luz que el resto del juego.
// Eje x hacia delante, y arriba; misma llamada que antes. El color va en los vértices, así que cada carroza son pocas mallas sueltas
// (sin grupos anidados: vestirCoche las copia igual). La pintura (pint) va en 'carroceria' y las ruedas en mallas 'rueda' centradas en su eje.
const _CZ={};const czMat=(k,f)=>_CZ[k]||(_CZ[k]=f());
// matrícula de la carroza (dibujo propio)
function czPlaca(txt){return czMat('placa'+txt,()=>{const c=document.createElement('canvas');c.width=256;c.height=80;const x=c.getContext('2d');x.fillStyle='#f7f4ea';x.fillRect(0,0,256,80);x.fillStyle='#1f58c8';x.fillRect(0,0,34,80);x.fillStyle='#ffd84a';
 for(let k=0;k<8;k++){const a=k/8*6.2832;x.beginPath();x.arc(17+Math.cos(a)*9,28+Math.sin(a)*9,2,0,7);x.fill()}x.fillStyle='#fff';x.font='bold 20px sans-serif';x.textAlign='center';x.fillText('V',17,66);x.fillStyle='#1b1d26';x.font='bold 46px sans-serif';x.textBaseline='middle';x.fillText(txt,145,43,206);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return new THREE.MeshStandardMaterial({map:t,roughness:.5})})}
// caja de herramientas de modelado: las piezas se guardan por material y junta(g) las convierte en mallas
// pintura de juguete: color vivo, brillo suave y un poco de luz propia para que no se apague de noche
const czPinta=p=>{p.metalness=.12;p.roughness=.3;p.clearcoat=.8;p.clearcoatRoughness=.12;if(p.emissive){p.emissive.copy(p.color);p.emissiveIntensity=.24-.2*(p.color.r*.3+p.color.g*.59+p.color.b*.11)}return p};
function czTaller(pint){
 const V2=THREE.Vector2,V3=THREE.Vector3,PI=Math.PI,T={},QL=window.LITE?.62:1,sg=(n,k=5)=>Math.max(k,Math.round(n*QL));   // en el móvil, menos segmentos
 const vc=(k,o)=>czMat(k,()=>{const m=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,emissive:0xffe8d0,emissiveIntensity:.02},o));if(o.metalness>.4){m.envMapIntensity=1.2;try{REFLEJAN.add(m)}catch(e){}}return m});
 const MATE=vc('mate',{roughness:.85}),SAT=vc('sat',{roughness:.32}),MET=vc('met',{roughness:.27,metalness:.5,emissive:0xffb838,emissiveIntensity:.075}),LUZ=czMat('luz',()=>new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
 const VIDRIO=czMat('vidrio',()=>new THREE.MeshStandardMaterial({color:0xa8dcff,roughness:.05,metalness:.1,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false}));
 const FARO=MV(0xfff6dc,.2),PILO=MV(0xc83a2a,.3);
 // tonos: [material, color]
 const mt=c=>[MATE,c],st=c=>[SAT,c],me=c=>[MET,c],lz=c=>[LUZ,c],PI_=[pint,null];
 const ORO=me(0xffc02e),ORO2=me(0xe0921c),CROMO=me(0xe4e8f0),NEGRO=st(0x17181f),NIEVE=[vc('nieve',{roughness:.9,emissive:0xdfe9ff,emissiveIntensity:.16}),0xffffff],GOMA=mt(0x20222b);
 let B=new Map();const _c=new THREE.Color();
 const put=(ge,[m,c])=>{if(!ge.index){const n=ge.attributes.position.count,I=new Array(n);for(let i=0;i<n;i++)I[i]=i;ge.setIndex(I)}
  if(m.vertexColors){if(!ge.attributes.color){_c.set(c);const n=ge.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=_c.r;a[i*3+1]=_c.g;a[i*3+2]=_c.b}ge.setAttribute('color',new THREE.BufferAttribute(a,3))}}
  for(const k of Object.keys(ge.attributes))if(!(k==='position'||k==='normal'||(k==='color'&&m.vertexColors)||(k==='uv'&&m.map)))ge.deleteAttribute(k);
  ge.morphAttributes={};ge.clearGroups();if(!B.has(m))B.set(m,[]);B.get(m).push(ge);return ge};
 const O=new THREE.Object3D();
 const P=(ge,t,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.set(sx,sy,sz);O.updateMatrix();ge.applyMatrix4(O.matrix);return put(ge,t)};
 const bola=(r,t,x,y,z,sx=1,sy=1,sz=1,n=14,rx=0,ry=0,rz=0)=>P(new THREE.SphereGeometry(r,sg(n,6),Math.max(5,sg(n)*.7|0)),t,x,y,z,rx,ry,rz,sx,sy,sz);
 const cil=(r1,r2,h,t,x,y,z,rx=0,ry=0,rz=0,n=16)=>P(new THREE.CylinderGeometry(r1,r2,h,n),t,x,y,z,rx,ry,rz);
 const cono=(r,h,t,x,y,z,rx=0,ry=0,rz=0,n=12)=>P(new THREE.ConeGeometry(r,h,n),t,x,y,z,rx,ry,rz);
 const aro=(R,r,t,x,y,z,rx=0,ry=0,rz=0,arc=2*PI,n=26,sx=1,sy=1,sz=1)=>P(new THREE.TorusGeometry(R,r,sg(8),sg(n,8),arc),t,x,y,z,rx,ry,rz,sx,sy,sz);
 const torno=(pts,t,x,y,z,n=20,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>P(new THREE.LatheGeometry(pts.map(p=>new V2(p[0],p[1])),n),t,x,y,z,rx,ry,rz,sx,sy,sz);
 // caja de cantos redondos
 const caja=(l,h,w,r,t,x,y,z,rx=0,ry=0,rz=0,s=2)=>{r=Math.min(r,l/2,h/2,w/2);const N=2*s+1,ge=new THREE.BoxGeometry(2,2,2,N,N,N),Q=ge.attributes.position,K=ge.attributes.normal,H=[l/2-r,h/2-r,w/2-r],d=[0,0,0],b=[0,0,0];
  for(let i=0;i<Q.count;i++){for(let a=0;a<3;a++){const k=Math.round((Q.getComponent(i,a)+1)/2*N);if(k<=s){d[a]=-Math.tan((1-k/s)*PI/4);b[a]=-H[a]}else{d[a]=Math.tan((k-s-1)/s*PI/4);b[a]=H[a]}}
   const L=Math.hypot(d[0],d[1],d[2])||1;Q.setXYZ(i,b[0]+d[0]/L*r,b[1]+d[1]/L*r,b[2]+d[2]/L*r);K.setXYZ(i,d[0]/L,d[1]/L,d[2]/L)}return P(ge,t,x,y,z,rx,ry,rz)};
 // malla de anillos: A[i][j]=[x,y,z]; col(i,j) opcional; tapa los extremos
 const anillos=(A,t,col)=>{const n=A[0].length,V=[],C=[],I=[];_c.set(t[1]??0xffffff);const c0=[_c.r,_c.g,_c.b];
  A.forEach((R,i)=>{for(let j=0;j<=n;j++){V.push(...R[j%n]);if(col){_c.set(col(i,j));C.push(_c.r,_c.g,_c.b)}else C.push(...c0)}});const w=n+1;
  for(let i=0;i<A.length-1;i++)for(let j=0;j<n;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;I.push(a,b,c,b,d,c)}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(V,3));ge.setAttribute('color',new THREE.Float32BufferAttribute(C,3));ge.setIndex(I);ge.computeVertexNormals();
  const N=ge.attributes.normal;for(let i=0;i<A.length;i++){const a=i*w,b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),L=Math.hypot(x,y,z)||1;for(const q of[a,b])N.setXYZ(q,x/L,y/L,z/L)}return ge};
 // tubo de grosor variable con puntas redondas; o.rayas=[c1,c2]: bastón de caramelo
 const tubo=(pts,r,t,o={})=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),!!o.cerrado,'catmullrom',.5),n=o.rayas?o.n:sg(o.n||Math.max(6,pts.length*5),2),m=o.rayas?o.m||8:sg(o.m||8,4),F=cu.computeFrenetFrames(n,!!o.cerrado),rf=typeof r==='function'?r:()=>r,L=cu.getLength(),A=[],K=[];
  const an=(p,i,R,d,q)=>{const g=[];for(let j=0;j<m;j++){const a=j/m*2*PI+(o.rayas?q*L*(o.vuelta||260):0),c=Math.cos(a)*R,s=Math.sin(a)*R,N=F.normals[i],Bn=F.binormals[i],Tn=F.tangents[i];g.push([p.x+N.x*c+Bn.x*s+Tn.x*d,p.y+N.y*c+Bn.y*s+Tn.y*d,p.z+N.z*c+Bn.z*s+Tn.z*d])}A.push(g)};
  const pu=!o.cerrado;if(pu){const p=cu.getPointAt(0),R=rf(0);an(p,0,R*.02,-R*.8,0);an(p,0,R*.7,-R*.55,0)}
  for(let i=0;i<=n;i++)an(cu.getPointAt(o.cerrado&&i===n?0:i/n),i,rf(i/n),0,i/n);
  if(pu){const p=cu.getPointAt(1),R=rf(1);an(p,n,R*.7,R*.55,1);an(p,n,R*.02,R*.8,1)}
  return put(anillos(A,t,o.rayas?(i,j)=>o.rayas[Math.floor((j%m)/(m/4))%2]:null),t)};
 // casco: secciones [x, centro y, semiancho, semialto, exponente] suavizadas (superelipses)
 const casco=(E,t,o={})=>{const n=sg(o.n||30),m=sg(o.m||24),z0=o.z||0,I=(k,u)=>{const f=u*(E.length-1),i=Math.min(E.length-2,Math.floor(f)),q=f-i,g=j=>E[Math.max(0,Math.min(E.length-1,j))][k]??2.6,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q)};
  const A=[];for(let i=0;i<=n;i++){const u=i/n,x=I(0,u),y=I(1,u),w=Math.max(.0002,I(2,u)),h=Math.max(.0002,I(3,u)),e=2/Math.max(1.6,I(4,u)),g=[];
   for(let j=0;j<m;j++){const a=-j/m*2*PI,c=Math.cos(a),s=Math.sin(a);g.push([x,y+Math.sign(s)*Math.pow(Math.abs(s),e)*h,z0+Math.sign(c)*Math.pow(Math.abs(c),e)*w])}A.push(g)}
  const c0=[E[0][0],E[0][1],z0],c1=[E[E.length-1][0],E[E.length-1][1],z0];A.unshift(A[0].map(()=>c0));A.push(A[0].map(()=>c1));return put(anillos(A,t),t)};
 // silueta lateral gordita: contorno cerrado y suave [x,y], extruido a lo ancho con canto muy redondo
 const silueta=(pts,ancho,bev,t,z=0,o={})=>{const cu=new THREE.SplineCurve(pts.map(p=>new V2(p[0],p[1]))),s=new THREE.Shape(cu.getPoints(o.n||pts.length*4)),ge=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0001,ancho-2*bev),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.9,bevelOffset:-bev*.9,bevelSegments:o.s||4,curveSegments:4});ge.translate(0,0,z-(ancho-2*bev)/2);
  // normales suaves en el canto
  const q=ge.attributes.position,M=new Map(),N=ge.attributes.normal,k=i=>(q.getX(i)*1e5|0)+','+(q.getY(i)*1e5|0)+','+(q.getZ(i)*1e5|0);for(let i=0;i<q.count;i++){const a=k(i);let v=M.get(a);if(!v)M.set(a,v=new V3());v.x+=N.getX(i);v.y+=N.getY(i);v.z+=N.getZ(i)}
  for(let i=0;i<q.count;i++){const v=M.get(k(i)),L=v.length()||1;N.setXYZ(i,v.x/L,v.y/L,v.z/L)}return P(ge,t)};
 const lado=f=>{for(const s of[1,-1])f(s)};
 const az=k=>{const v=Math.sin(k*127.1+3.7)*43758.5;return v-Math.floor(v)};
 // piel o nieve: ristra de copos gordos a lo largo de un camino
 const copos=(pts,r,t=NIEVE,paso=1.05,o={})=>{const cu=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),!!o.cerrado),n=Math.max(2,Math.round(cu.getLength()/(r*paso)));
  for(let k=0;k<(o.cerrado?n:n+1);k++){const p=cu.getPointAt(k/n),q=r*(.88+.3*az(k+n));P(new THREE.IcosahedronGeometry(q,1),t,p.x+(az(k*3)-.5)*r*.3,p.y+(az(k*5)-.5)*r*.35,p.z+(az(k*7)-.5)*r*.3,az(k)*3,az(k+9)*3,0)}};
 // ojo de dibujos: globo blanco, pupila y brillo, mirando hacia dir (radianes en planta); párpado opcional
 const ojo=(x,y,z,r,dir=0,o={})=>{const c=Math.cos(dir),s=-Math.sin(dir),e=o.alto||1.2;bola(r,o.faro?[FARO,null]:st(0xffffff),x,y,z,.8,e,1,16,0,dir,0);
  const f=(k,dy,dz)=>[x+c*r*k-s*dz,y+dy,z+s*r*k+c*dz],d=o.junta||0,a=f(.52,-r*.05,d*r),b=f(.8,r*.3,(d+.22)*r);
  bola(r*(o.pup||.58),st(o.col||0x1a1210),a[0],a[1],a[2],.62,e,1,12,0,dir,0);bola(r*.19,lz(0xffffff),b[0],b[1],b[2],1,1,1,8);
  if(o.parp)P(new THREE.SphereGeometry(r*1.1,16,6,0,2*PI,0,PI*(o.cierra||.34)),o.parp,x,y,z,0,dir,-.22,.86,e,1.04);
  if(o.pest)for(let k=-1;k<=1;k++){const q=f(.62,r*.95,k*r*.55),w=f(1.15,r*1.45,k*r*.95);tubo([q,[(q[0]+w[0])/2,(q[1]+w[1])/2-r*.1,(q[2]+w[2])/2],w],u=>r*.11*(1-u*.7),NEGRO,{n:4,m:5})}};
 // estrella gordita mirando a +x
 const estrella=(R,t,x,y,z,ry=PI/2,g=.0016,rz=0)=>{const p=[];for(let k=0;k<10;k++){const a=PI/2+k/10*2*PI,q=k%2?R*.52:R;p.push(new V2(Math.cos(a)*q,Math.sin(a)*q))}const ge=new THREE.ExtrudeGeometry(new THREE.Shape(p),{depth:g,bevelEnabled:true,bevelThickness:g*.7,bevelSize:R*.14,bevelOffset:-R*.06,bevelSegments:2});ge.translate(0,0,-g/2);return P(ge,t,x,y,z,0,ry,rz)};
 const espiral=(cx,cy,z,r0,r1,v,d,a0,r,t=ORO)=>{const p=[];for(let k=0;k<=16;k++){const u=k/16,a=a0+d*u*v*2*PI,q=r0+(r1-r0)*u;p.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q,z])}tubo(p,u=>r*(1.05-.35*u),t,{n:34,m:6});bola(r*1.5,t,p[16][0],p[16][1],z,1,1,1,8)};
 // lazo con dos orejas y dos cintas; mira hacia +x si ry=0
 const lazo=(R,t,x,y,z,ry=0,cintas=1)=>{const c=Math.cos(ry),s=-Math.sin(ry),W=(a,b,d)=>[x+c*a-s*d,y+b,z+s*a+c*d];
  lado(k=>{tubo([W(0,0,0),W(R*.12,R*.62,k*R*.75),W(R*.05,R*.5,k*R*1.3),W(R*.02,-R*.18,k*R*1.15),W(0,0,0)],u=>R*(.17+.12*Math.sin(u*PI)),t,{n:16,m:7});
   if(cintas)tubo([W(0,0,0),W(R*.08,-R*.6,k*R*.35),W(0,-R*1.35,k*R*.62)],u=>R*(.13+.1*u),t,{n:6,m:6})});bola(R*.32,t,x+c*R*.1,y,z+s*R*.1,1,1,1,10)};
 // regalo de cantos redondos con cinta y lazo
 const regalo=(s,c,x,y,z,ry=0,o={})=>{const h=s*(o.alto||1),t=st(c),q=o.cinta?st(o.cinta):ORO,cy=y+h/2;caja(s,h,s,s*.12,t,x,cy,z,0,ry,0);caja(s*1.05,h*1.03,s*.2,s*.05,q,x,cy,z,0,ry,0,1);caja(s*.2,h*1.03,s*1.05,s*.05,q,x,cy,z,0,ry,0,1);
  if(!o.sinLazo){caja(s*1.1,h*.26,s*1.1,s*.1,t,x,y+h*.87,z,0,ry,0,1);caja(s*1.13,h*.27,s*.21,s*.05,q,x,y+h*.875,z,0,ry,0,1);caja(s*.21,h*.27,s*1.13,s*.05,q,x,y+h*.875,z,0,ry,0,1);lazo(s*.36,q,x,y+h*1.12,z,ry+.6,0)}};
 // guirnalda de bombillas colgando entre puntos
 const LEDS=[0xff3b30,0xffd02e,0x35d65a,0x3aa0ff,0xff5fd0];
 const guirnalda=(N,cae,porTramo,r=.0013,cols=LEDS)=>{let q=0;for(let i=0;i<N.length-1;i++){const a=N[i],b=N[i+1],W=u=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*PI)*cae,a[2]+(b[2]-a[2])*u];tubo([W(0),W(.25),W(.5),W(.75),W(1)],.0004,mt(0x1c5a2c),{n:8,m:4});
  for(let k=0;k<porTramo;k++){const p=W((k+.5)/porTramo);cil(r*.45,r*.55,r*.8,ORO,p[0],p[1]-r*.2,p[2],0,0,0,6);bola(r,lz(cols[q++%cols.length]),p[0],p[1]-r*1.4,p[2],1,1.35,1,8)}}};
 // rueda gorda: goma con tacos, banda blanca y tapacubos. tipo: menta, radios, estrella, flor
 const rueda=(x,z,r,a,tipo,c1=0xe8202a,c2=0xffffff)=>{const s=Math.sign(z),B0=B;B=new Map();const h=a/2,R=(R_,t_)=>P(R_,t_,0,0,0,s*PI/2,0,0),cara=s*h;
  R(new THREE.LatheGeometry([[r*.5,-h*.7],[r*.62,-h*.98],[r*.84,-h],[r*.97,-h*.68],[r,-h*.25],[r,h*.25],[r*.97,h*.68],[r*.84,h],[r*.62,h*.98],[r*.5,h*.7]].map(p=>new V2(p[0],p[1])),28),GOMA);
  for(let k=0;k<16;k++){const q=k/16*2*PI;lado(u=>P(new THREE.BoxGeometry(r*.13,r*.2,a*.36),GOMA,Math.cos(q+u*.1)*r*.985,Math.sin(q+u*.1)*r*.985,u*a*.2,0,0,q+u*.1))}
  aro(r*.755,r*.075,st(0xfbf7ee),0,0,cara*.93,0,0,0,2*PI,28,1,1,.6);aro(r*.62,r*.075,tipo==='estrella'?CROMO:ORO,0,0,cara*.92,0,0,0,2*PI,26);
  if(tipo==='menta'){const A=[],n=24;for(let i=0;i<=6;i++){const q=i/6,g=[];for(let j=0;j<n;j++){const w=s*(j/n*2*PI+q*1.1);g.push([Math.cos(w)*r*.6*q,Math.sin(w)*r*.6*q,cara*.86+s*r*.2*(1-q*q)])}A.unshift(g)}R(new THREE.CylinderGeometry(r*.6,r*.6,a*.6,sg(20)),st(c1));const t=st(c1);put(anillos(A,t,(i,j)=>[c1,c2][Math.floor((j%n)/3)%2]),t)}
  else{R(new THREE.CylinderGeometry(r*.6,r*.6,a*.7,24),tipo==='radios'?mt(0x3a1420):st(c2));
   if(tipo==='radios'){for(let k=0;k<8;k++){const q=k/8*2*PI;P(new THREE.CapsuleGeometry(r*.07,r*.42,3,8),st(c1),Math.cos(q)*r*.36,Math.sin(q)*r*.36,cara*.86,0,0,q-PI/2);bola(r*.075,ORO,Math.cos(q)*r*.52,Math.sin(q)*r*.52,cara*.95,1,1,1,8)}bola(r*.2,ORO,0,0,cara*.92,1,1,.8,14);bola(r*.1,st(c2),0,0,cara*.92+s*r*.14,1,1,.6,10)}
   else if(tipo==='estrella'){estrella(r*.5,ORO,0,0,cara*.9,0,r*.14);bola(r*.12,lz(0x8fd4ff),0,0,cara*.95+s*r*.1,1,1,.6,10)}
   else{for(let k=0;k<8;k++){const q=k/8*2*PI;bola(r*.17,st(k%2?c1:0xffc02e),Math.cos(q)*r*.36,Math.sin(q)*r*.36,cara*.84,1.35,.75,.5,10,0,0,q)}bola(r*.19,lz(c1),0,0,cara*.9,1,1,.7,12)}}
  const M=B;B=B0;T.sueltas.push({M,x,y:r,z,n:'rueda'})};
 // guardabarros gordo sobre una rueda
 const guarda=(x,z,r,t,g=.0032,w=1.5,o={})=>aro(r,g,t,x,o.y??r*.86,z,0,0,o.giro??-.08,PI*1.05,20,1,1,w);
 const faro=(x,y,z,r,aroT=ORO)=>{bola(r,[FARO,null],x,y,z,.62,1,1,16);aro(r*1.02,r*.2,aroT,x,y,z,0,PI/2,0,2*PI,22)};
 const pilo=(x,y,z,r,aroT=ORO)=>{bola(r,[PILO,null],x,y,z,.6,1,1,16);aro(r*1.04,r*.2,aroT,x+r*.05,y,z,0,PI/2,0,2*PI,22);bola(r*.22,st(0xffc8c0),x-r*.52,y+r*.4,z-r*.3,.5,1,1,8)};
 const placa=(txt,x,y,z,w=.018)=>{caja(.0016,w*.4,w*1.12,.0007,ORO,x+.0009,y,z,0,0,0,1);P(new THREE.PlaneGeometry(w,w*.3125),[czPlaca(txt),null],x-.0002,y,z,0,-PI/2,0)};
 const asta=(x,y,z,s,H,t=mt(0x8a5a30),tx=0)=>{const g=u=>H*.085*(1.15-u*.55),W=(a,b,c)=>[x+a*H+tx*b*H,y+b*H,z+s*c*H];tubo([W(0,0,0),W(-.06,.3,.12),W(-.12,.62,.34),W(-.02,1,.42)],g,t,{n:16,m:8});tubo([W(-.05,.28,.11),W(.12,.42,.16),W(.22,.62,.14)],u=>H*.075*(1-u*.35),t,{n:8,m:7});tubo([W(-.12,.6,.33),W(-.2,.72,.52),W(-.18,.9,.64)],u=>H*.07*(1-u*.35),t,{n:8,m:7})};
 // humo gordito
 const nube=(L,c)=>{for(const[x,y,z,r]of L)P(new THREE.IcosahedronGeometry(r,2),mt(c),x,y,z)};
 // conductor de dibujos sentado en (x,y): cabeza grande, nariz gorda, barba esponjosa
 const figura=(x,y,o)=>{const Tu=mt(o.tun),PIEL=st(o.piel),BAR=o.barba!=null?mt(o.barba):null,R=.0094,cx=x+.0016,cy=y+.0372;
  torno([[0,0],[.0112,0],[.0136,.005],[.0134,.012],[.0108,.0195],[.0072,.0255],[.004,.028],[0,.0285]],Tu,x,y,0,22,1,1,.96);
  if(o.capa!=null){const C=[],n=18;for(let i=0;i<=7;i++){const q=i/7,g=[];for(let j=0;j<n;j++){const a=PI*.5+(j/(n/2-1))*PI,k=j<n/2,w=k?a:PI*.5+((n-1-j)/(n/2-1))*PI,rr=.0082+q*.0078+Math.cos(w*7)*.0006*q-(k?0:.0011);g.push([x-.0012+Math.cos(w)*rr*(1+q*.12),y+.0268-q*.029,Math.sin(w)*rr*1.1])}C.push(g)}const t=mt(o.capa);put(anillos(C,t),t);
   copos([0,1,2,3,4,5,6,7,8,9].map(k=>{const a=k/10*2*PI;return[x+.0004+Math.cos(a)*.0084,y+.0272,Math.sin(a)*.0092]}),.0026,NIEVE,1,{cerrado:1});for(let k=0;k<6;k++){const a=k/6*2*PI+.3;bola(.0007,NEGRO,x+.0004+Math.cos(a)*.0106,y+.0276,Math.sin(a)*.0114,1,1,1,6)}}
  if(o.abrigo){tubo([[x+.0136,y+.004,0],[x+.0137,y+.012,0],[x+.0112,y+.0195,0],[x+.0078,y+.0258,0]],.0021,NIEVE,{n:10,m:8});cil(.0142,.0142,.0036,NEGRO,x,y+.0102,0,0,0,0,24);caja(.0026,.0056,.007,.0009,ORO,x+.0142,y+.0102,0,0,0,0,1);caja(.003,.0028,.0038,.0006,NEGRO,x+.0145,y+.0102,0,0,0,0,1)}
  else{torno([[0,0],[.0138,0],[.0142,.0016],[.0138,.0032],[0,.0032]],ORO,x,y+.0075,0,22,1,1,.96);bola(.0021,lz(o.gema),x+.0142,y+.0092,0,.7,1,1,10);tubo([[x+.0118,y+.018,0],[x+.0088,y+.0245,0]],.0016,ORO,{n:4,m:7})}
  // cuello, cabeza, orejas, mofletes
  bola(R,PIEL,cx,cy,0,1,1.02,1.03,22);lado(s=>{bola(.0025,PIEL,cx-.0004,cy-.0004,s*R*1.02,.7,1.15,.6,10);bola(.0022,st(o.moflete),cx+R*.79,cy-.0026,s*.0052,.5,.8,1,10)});
  // ojos blancos con pupila y cejas
  lado(s=>{ojo(cx+R*.8,cy+.0016,s*.0033,.0026,0,{junta:-s*.12,col:o.iris||0x2a1a12,pup:.62});tubo([[cx+R*.96,cy+.0064,s*.0015],[cx+R*.94,cy+.0073,s*.0038],[cx+R*.78,cy+.0056,s*.0065]],.0012,o.ceja!=null?mt(o.ceja):BAR,{n:6,m:6})});
  bola(.0029,st(o.nariz),cx+R*1.13,cy-.0014,0,1,.92,1.08,14);
  if(BAR){// barba: masa principal y rizos; bigote de puntas curvas
   const L=o.barbaL?1:0;bola(.0085,BAR,cx+.0026,cy-.0066,0,.92,.88+.32*L,1.02,16);for(let k=0;k<9;k++){const a=(k/8-.5)*PI*.98;bola(.0032,BAR,cx+.0012+Math.cos(a)*.0076,cy-.0058-Math.cos(a)*(.0035+.0045*L),Math.sin(a)*.0086,1,1,1,10)}
   if(L){bola(.0044,BAR,cx+.0066,cy-.0145,0,1,1.2,1.1,12);bola(.0026,BAR,cx+.0082,cy-.0192,0,1,1.2,1,10)}
   lado(s=>tubo([[cx+R*1.05,cy-.0042,s*.0003],[cx+R*1.08,cy-.0052,s*.0034],[cx+R*.88,cy-.0046,s*.0066],[cx+R*.7,cy-.0024,s*.0082]],u=>.0021*(1-u*.62),BAR,{n:10,m:7}));bola(.0013,st(0xc2473e),cx+R*1.06,cy-.0066,0,.5,.8,1.4,8)}
  if(o.pelo!=null){const H=mt(o.pelo);bola(R*1.06,H,cx-.0016,cy+.0008,0,.95,1.02,1.03,16);for(let k=0;k<7;k++){const a=PI*.62+k/6*PI*.76;bola(.0034,H,cx-.0006+Math.cos(a)*R*.92,cy-.0062,Math.sin(a)*R*.95,1,1.2,1,10)}}
  // brazos al volante con manoplas
  const vx=x+.0225,vy=y+.0172;lado(s=>{tubo([[x+.0004,y+.0222,s*.0092],[x+.0062,y+.0168,s*.0142],[x+.0142,y+.0158,s*.0118],[vx-.0035,vy,s*.0074]],u=>.0039-.0008*u,Tu,{n:12,m:9});
   aro(.0032,.0016,o.puno!=null?mt(o.puno):ORO,vx-.0046,vy-.0002,s*.0082,0,PI/2-s*.5,0,2*PI,12);bola(.0036,st(o.guante),vx-.0008,vy+.0004,s*.0068,1,.95,.95,12);bola(.0014,st(o.guante),vx-.0002,vy+.0032,s*.0052,1,1,1,8)});
  if(o.volante)tubo([0,1,2,3,4,5,6,7].map(k=>{const a=k/8*2*PI;return[vx+Math.cos(a)*.0074*.42,vy+Math.cos(a)*.0074*.9,Math.sin(a)*.0074]}),.0014,st(0xffffff),{cerrado:1,n:32,m:8,rayas:o.volante,vuelta:130});
  if(o.volante){caja(.002,.002,.013,.0008,ORO,vx,vy,0,0,0,0,1);tubo([[vx,vy,0],[vx+.007,vy-.006,0]],.0013,NEGRO,{n:3,m:7})}
  // gorro, corona o turbante
  const hy=cy+R*.62;
  if(o.gorro==='noel'){const RO=mt(o.tun);torno([[R*.98,0],[R*.92,.004],[R*.7,.0085],[R*.42,.0118],[0,.013]],RO,cx-.0008,hy,0,20);tubo([[cx-.001,hy+.0092,0],[cx-.0055,hy+.0132,.001],[cx-.0118,hy+.0118,.0028],[cx-.0148,hy+.0052,.0042]],u=>.0056*(1-u*.62),RO,{n:14,m:10});
   copos([0,1,2,3,4,5,6,7,8,9,10,11].map(k=>{const a=k/12*2*PI;return[cx-.0006+Math.cos(a)*R*1.0,hy+.0002+Math.cos(a)*.0008,Math.sin(a)*R*1.0]}),.0029,NIEVE,.95,{cerrado:1});P(new THREE.IcosahedronGeometry(.0042,2),NIEVE,cx-.0152,hy+.0022,.0045)}
  else{let by=hy+.0006,cr=R*.86;
   if(o.gorro==='turbante'){const TU=mt(o.turb);bola(R*1.02,TU,cx-.0006,hy+.003,0,1.04,.78,1.06,18);for(let k=0;k<5;k++)aro(R*(.98-.13*k),.0026,k%2?mt(o.turb2):TU,cx-.0006,hy+.0004+k*.0021,0,PI/2+.16*(k%2?1:-1),.1*k,0,2*PI,22);
    bola(.0026,lz(o.gema),cx+R*.98,hy+.005,0,.7,1.25,1,12);aro(.0029,.0008,ORO,cx+R*.98,hy+.005,0,0,PI/2,0,2*PI,16,1,1.2,1);tubo([[cx+R*.8,hy+.007,0],[cx+R*.72,hy+.0135,.0004],[cx+R*.2,hy+.0195,.0012],[cx-R*.35,hy+.0195,.002]],u=>.0008+.0026*Math.sin(u*PI*.85),st(o.pluma),{n:12,m:8});by=hy+.0088;cr=R*.52}
   // corona abierta de cinco puntas con bolas, gemas y forro de terciopelo
   const n=5,A=[];for(let i=0;i<=3;i++){const g=[];for(let j=0;j<40;j++){const a=j/40*2*PI,pk=Math.pow(Math.abs(Math.cos(a*n/2)),1.6),in_=i>1,h=(i===0||i===3)?0:cr*(.42+.62*pk),q=cr*(1+(h/cr)*.2)-(in_?cr*.13:0);g.push([cx-.0006+Math.cos(a)*q,by+h,Math.sin(a)*q])}A.push(g)}put(anillos(A.reverse(),ORO),ORO);
   aro(cr*1.01,cr*.12,ORO,cx-.0006,by+cr*.08,0,PI/2,0,0,2*PI,26);for(let k=0;k<n;k++){const a=k/n*2*PI,b=a+PI/n;bola(cr*.15,ORO,cx-.0006+Math.cos(a)*cr*1.18,by+cr*1.12,Math.sin(a)*cr*1.18,1,1,1,10);bola(cr*.15,lz([o.gema,0xffffff][k%2]),cx-.0006+Math.cos(b)*cr*1.07,by+cr*.26,Math.sin(b)*cr*1.07,1,1,1,8)}bola(cr*.19,lz(o.gema),cx-.0006+cr*1.1,by+cr*.38,0,.7,1.2,1,10);
   if(o.forro!=null)bola(cr*.92,mt(o.forro),cx-.0006,by+cr*.12,0,1,.72,1,16)}};
 // asiento de botones, gordito
 const asiento=(x,y,c,w=.04,h=.026)=>{const t=mt(c);caja(.026,.008,w,.0035,t,x+.011,y+.002,0,0,0,0,3);caja(.0095,h,w,.004,t,x-.0055,y+h/2,0,0,0,.2,3);for(let i=0;i<2;i++)for(let k=0;k<4;k++)bola(.0011,ORO,x-.0002-i*.0018,y+.0095+i*.009,(k-1.5)*w*.23,.6,1,1,8);aro(w*.42,.0018,ORO,x-.0088,y+h*.86,0,0,PI/2,0,PI,20,1,.45,1)};
 T.sueltas=[];
 // montar: una malla por material (la pintura se llama 'carroceria') y las ruedas sueltas
 T.junta=g=>{const monta=(M,q)=>{for(const[m,L]of M){const ge=mergeGeometries(L,false);if(!ge)continue;ge.computeBoundingSphere();const o=new THREE.Mesh(ge,m);if(q){ge.type='CylinderGeometry';o.name=q.n;o.position.set(q.x,q.y,q.z)}else if(m===pint)o.name='carroceria';if(m.transparent)o.renderOrder=3;o.castShadow=!m.transparent&&m!==LUZ;g.add(o)}};
  monta(B);for(const q of T.sueltas)monta(q.M,q);B=new Map();T.sueltas=[];return g};
 return Object.assign(T,{put,P,bola,cil,cono,aro,torno,caja,tubo,casco,silueta,lado,copos,ojo,estrella,espiral,lazo,regalo,guirnalda,rueda,guarda,faro,pilo,placa,asta,nube,figura,asiento,az,mt,st,me,lz,PINT:PI_,ORO,ORO2,CROMO,NEGRO,NIEVE,GOMA,VIDRIO:[VIDRIO,null],FARO:[FARO,null],PILO:[PILO,null],LEDS})}
// cómo viste cada conductor
const CZ_FIG={sleigh:{tun:0xe01f2b,piel:0xffc9a3,barba:0xffffff,barbaL:1,abrigo:1,puno:0xffffff,guante:0x1c1d24,nariz:0xff8f7a,moflete:0xff8d7d,gorro:'noel',volante:[0xffffff,0xe8202a]},
 aurum:{tun:0xb3203a,capa:0xf0a81e,piel:0xffcfa8,barba:0xf4f2ec,barbaL:1,pelo:0xf4f2ec,guante:0xffffff,nariz:0xff9a80,moflete:0xff9b88,gorro:'corona',gema:0xff2e3a,forro:0xb3203a,volante:[0xffc02e,0xb3203a]},
 mirra:{tun:0x2f5fe0,capa:0x7d4be0,piel:0xf6bd92,barba:0xb4551c,pelo:0xb4551c,guante:0xffffff,nariz:0xf08a66,moflete:0xf08a70,gorro:'corona',gema:0x4ab0ff,forro:0x2347b0,volante:[0xffffff,0x3a78ff]},
 esmeralda:{tun:0x8a35c8,capa:0x12a35a,piel:0x7a4a30,barba:0x1f1714,ceja:0x1f1714,guante:0xffc02e,nariz:0x8f5838,moflete:0x9a5640,gorro:'turbante',turb:0xfff3dc,turb2:0xffc02e,gema:0x2fe88a,pluma:0x18b868,volante:[0xffc02e,0x12a35a]}};
const CZ_VUELO={e:1.15,x:-.012};   // tamaño y sitio de la carroza en la llegada volando
const CZ_SITIO={sleigh:[-.016,.034],aurum:[-.008,.035],mirra:[-.012,.0335],esmeralda:[-.004,.034]};
// saco de regalos atado, con parche, osito y regalos asomando; base en (x,y,z)
function czSaco(K,x,y,z,s=1,o={}){const{torno,tubo,bola,regalo,caja,mt,st,ORO,lazo,cil,estrella,ojo,az}=K,SA=mt(o.col||0xa8703a),SA2=mt(0xc98d4e);
 // cuerpo con pliegues
 {const pts=[[0,0],[.013,.0005],[.0182,.006],[.0192,.014],[.0165,.0225],[.0118,.0285],[.0108,.0312],[.0135,.0355],[.0152,.0378],[.0132,.0372],[0,.034]].map(p=>new THREE.Vector2(p[0]*s,p[1]*s)),ge=new THREE.LatheGeometry(pts,30),q=ge.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Z=q.getZ(i),a=Math.atan2(Z,X),h=q.getY(i)/(.038*s),k=1+.05*Math.sin(a*9)*Math.max(0,h-.35)*1.6+.035*Math.sin(a*3+1);q.setX(i,X*k);q.setZ(i,Z*k)}ge.computeVertexNormals();K.P(ge,SA,x,y,z)}
 K.aro(.0116*s,.0016*s,st(0xe8202a),x,y+.0302*s,z,Math.PI/2,0,0,2*Math.PI,24);lazo(.0056*s,st(0xe8202a),x-.0124*s,y+.0302*s,z,Math.PI);
 // parche cosido y estrella
 caja(.0012*s,.0085*s,.0085*s,.0004,SA2,x-.0186*s,y+.0125*s,z+.0052*s,.2,-.28,.06,1);estrella(.0033*s,ORO,x-.0196*s,y+.0125*s,z+.0052*s,Math.PI/2-.28,.0007*s);
 // regalos y bastón asomando
 regalo(.0112*s,0x2fbf5a,x-.0048*s,y+.0325*s,z+.0058*s,.5,{cinta:0xffffff});regalo(.0095*s,0x3a86ff,x+.0056*s,y+.0335*s,z+.0052*s,-.3,{cinta:0xffd02e});regalo(.0088*s,0xffb21f,x+.0062*s,y+.033*s,z-.0062*s,.9,{cinta:0xe8202a,alto:1.25});
 tubo([[x,y+.03*s,z+.0002*s],[x,y+.047*s,z-.0004*s],[x,y+.0545*s,z-.0028*s],[x,y+.0555*s,z-.0076*s],[x,y+.0505*s,z-.01*s]],.0017*s,st(0xffffff),{n:26,m:8,rayas:[0xffffff,0xe8202a],vuelta:420/s});
 // osito
 if(o.oso!==0){const OS=mt(0xc07a3c),X=x-.0052*s,Y=y+.0405*s,Z=z-.0066*s,D=o.osoDir??Math.PI,c=Math.cos(D),r=.0056*s;bola(r,OS,X,Y,Z,1,.95,1.05,14);for(const k of[1,-1]){bola(r*.42,OS,X,Y+r*.82,Z+k*r*.72,.7,1,1,10);bola(r*.24,mt(0xf0c08a),X+c*r*.18,Y+r*.84,Z+k*r*.72,.6,1,1,8);bola(r*.15,K.NEGRO,X+c*r*.93,Y+r*.22,Z+k*r*.36,.6,1.2,1,8)}bola(r*.44,mt(0xf3cf9c),X+c*r*.82,Y-r*.22,Z,.8,.8,1,10);bola(r*.17,K.NEGRO,X+c*r*1.18,Y-r*.06,Z,.7,.8,1.2,8)}}
function carroza(g,tipo,pint,bx,ruedas4,luces,o={}){
 czPinta(pint);
 const K=czTaller(pint),{P,bola,cil,cono,aro,torno,caja,tubo,casco,silueta,lado,copos,ojo,estrella,espiral,lazo,regalo,guirnalda,rueda,guarda,faro,pilo,placa,asta,nube,asiento,mt,st,me,lz,PINT,ORO,ORO2,CROMO,NEGRO,NIEVE}=K,PI=Math.PI;
 const S_=CZ_SITIO[tipo],pilota=()=>{if(!o.sinFig)K.figura(S_[0],S_[1],CZ_FIG[tipo])};

 if(tipo==='sleigh'){const ROJ=st(0xe8202a),TER=0x8f1420;
  // casco y costados de trineo, altos detrás y con la voluta delante
  casco([[-.066,.027,.006,.006],[-.063,.026,.021,.0115],[-.03,.0225,.0238,.0125],[.01,.0215,.0238,.012],[.04,.024,.0225,.0135],[.056,.0285,.0175,.0135],[.065,.03,.007,.008]],PINT);
  lado(s=>{silueta([[.05,.0135],[.063,.022],[.0705,.036],[.0675,.0505],[.0585,.0535],[.052,.0475],[.045,.0425],[.03,.0385],[.01,.0392],[-.015,.0405],[-.035,.045],[-.05,.0555],[-.06,.0665],[-.0695,.0685],[-.0735,.058],[-.07,.04],[-.066,.0225],[-.055,.0135],[0,.0115]],.0094,.0036,PINT,s*.0245);
   copos([[.0465,.0435,s*.0245],[.03,.0395,s*.0245],[.01,.0402,s*.0245],[-.015,.0418,s*.0245],[-.035,.0462,s*.0245],[-.05,.057,s*.0245],[-.06,.068,s*.0245],[-.0695,.0702,s*.0245]],.0037);
   espiral(.0602,.0425,s*.0296,.0072,.0012,1.35,-1,2.6,.0014);
   // medallón con copo de nieve y volutas doradas
   {const X=-.004,Y=.0268,Z=s*.0294;cil(.0078,.0078,.0016,st(0xb3121d),X,Y,Z,PI/2,0,0,24);aro(.0079,.0012,ORO,X,Y,Z+s*.0004);for(let k=0;k<3;k++)caja(.0118,.0012,.001,.0004,st(0xffffff),X,Y,Z+s*.0012,0,0,k/3*PI,1);for(let k=0;k<6;k++){const a=k/6*2*PI;bola(.0009,st(0xffffff),X+Math.cos(a)*.006,Y+Math.sin(a)*.006,Z+s*.0012,1,1,.7,8);bola(.00075,st(0xffffff),X+Math.cos(a+.45)*.0037,Y+Math.sin(a+.45)*.0037,Z+s*.0012,1,1,.7,6)}}
   espiral(.0145,.0275,s*.0293,.0058,.001,1.3,s*s,3.4,.0011);espiral(-.0225,.0275,s*.0293,.0058,.001,1.3,-1,-.3,.0011);espiral(-.058,.0505,s*.0293,.0072,.0012,1.3,1,-1.2,.0012);
   guirnalda([[.044,.0375,s*.0302],[.014,.0372,s*.0302],[-.018,.0385,s*.0302],[-.048,.0465,s*.0302]],.0042,4,.0014);
   // guardabarros con nieve encima y patines enroscados
   for(const[x,r]of[[.04,.0152],[-.0415,.0166]]){guarda(x,s*.0335,r,PINT,.0034,1.35);copos([[x+r*.62,r*1.58+.0012,s*.0338],[x+r*.2,r*1.86+.0022,s*.0338],[x-r*.28,r*1.86+.0016,s*.0338],[x-r*.62,r*1.62,s*.0338]],.0031)}
   tubo([[-.076,.0068,s*.0175],[-.06,.0036,s*.0175],[0,.0034,s*.0175],[.05,.0036,s*.0175],[.07,.0058,s*.0175],[.0805,.0142,s*.0175],[.0785,.0235,s*.0175],[.0715,.0236,s*.0175],[.0708,.0176,s*.0175]],.0023,ORO,{n:46,m:9});bola(.0032,ORO,.0708,.0176,s*.0175,1,1,1,12);
   rueda(.04,s*.0335,.0135,.0088,'menta');rueda(-.0415,s*.0335,.0148,.0094,'menta')});
  // cara de reno: faros con pupila, nariz roja encendida, astas y sonrisa cromada
  lado(s=>{aro(.0068,.0014,ORO,.0605,.0432,s*.0088,0,PI/2-s*.12,0,2*PI,24);ojo(.0605,.0437,s*.0088,.0071,-s*.12,{faro:1,junta:-s*.14,pup:.52,parp:PINT,cierra:.25});asta(.0485,.0462,s*.0128,s,.034);tubo([[.0515,.0452,s*.0135],[.0498,.0475,s*.021],[.0485,.046,s*.0265]],u=>.0036*(1-u*.6),mt(0xb07a48),{n:8,m:8})});
  bola(.0068,lz(0xff2416),.071,.0335,0,1,.95,1.05,18);bola(.0017,lz(0xffffff),.0756,.0368,.0022,.7,1,1,8);
  tubo([[.064,.0262,-.0125],[.0705,.0212,-.0062],[.072,.0198,0],[.0705,.0212,.0062],[.064,.0262,.0125]],.0014,CROMO,{n:18,m:8});lado(s=>bola(.0022,CROMO,.0637,.0266,s*.0127,1,1,1,10));
  casco([[.02,.036,.008,.004],[.028,.0378,.0205,.0062],[.042,.0405,.0205,.0072],[.054,.0408,.0165,.0072],[.0605,.038,.006,.004]],PINT,{n:18});
  // cascabeles, acebo y salpicadero
  for(let k=-2;k<=2;k++)bola(.0021,ORO,.0655,.0248+Math.abs(k)*.0011,k*.0052,1,1,1,10);
  asiento(-.0285,.0345,TER,.04,.021);
  czSaco(K,-.0495,.034,0,.96);
  // trasera: panel, corona de abeto con lazo, pilotos, matrícula y escapes de bastón
  caja(.0085,.036,.045,.004,PINT,-.0665,.0415,0,0,0,.1,3);copos([[-.0695,.061,-.021],[-.0705,.0618,0],[-.0695,.061,.021]],.0036);
  for(let k=0;k<13;k++){const a=k/13*2*PI;bola(.0027,mt(k%2?0x1f8a3c:0x2aa64c),-.0722,.0482+Math.cos(a)*.0074,Math.sin(a)*.0074,.8,1,1,8);if(k%3===0)bola(.0011,lz(0xff3b30),-.0745,.0482+Math.cos(a)*.0074,Math.sin(a)*.0074,1,1,1,6)}lazo(.0042,ROJ,-.0752,.0412,0,PI);
  lado(s=>{pilo(-.0712,.0375,s*.0172,.0048);tubo([[-.058,.0135,s*.0115],[-.072,.0135,s*.0115],[-.0765,.0142,s*.0115]],.0033,st(0xffffff),{n:12,m:12,rayas:[0xffffff,0xe8202a],vuelta:200});aro(.0034,.0011,CROMO,-.0785,.0145,s*.0115,0,PI/2,0,2*PI,18);bola(.0028,NEGRO,-.0782,.0145,s*.0115,.3,1,1,10)});
  placa('NOEL·26',-.0728,.0282,0,.0185);
  if(!o.sinFig)g.add(manchaSombra(.082,.158))}

 else if(tipo==='aurum'){const VEL=0xb3203a,CR=0xfff0c2;
  // carroza real redondeada
  casco([[-.066,.031,.006,.006],[-.062,.03,.021,.013],[-.04,.0265,.0245,.0155],[-.01,.024,.0245,.0135],[.02,.0238,.0238,.0125],[.044,.027,.0195,.013],[.057,.031,.011,.0095],[.061,.032,.004,.004]],PINT);
  lado(s=>{silueta([[.056,.022],[.063,.032],[.0615,.0425],[.0535,.0445],[.045,.0395],[.03,.0375],[.014,.0402],[-.002,.0425],[-.018,.041],[-.032,.0415],[-.045,.049],[-.056,.0565],[-.066,.0545],[-.07,.0445],[-.0675,.03],[-.059,.0185],[-.04,.0135],[0,.0128],[.04,.0148]],.0092,.0036,PINT,s*.0248);
   tubo([[.0625,.036,s*.0285],[.059,.0445,s*.0285],[.0525,.0448,s*.0285],[.044,.04,s*.0285],[.03,.0382,s*.0285],[.014,.0409,s*.0285],[-.002,.0432,s*.0285],[-.018,.0418,s*.0285],[-.032,.0424,s*.0285],[-.045,.0498,s*.0285],[-.056,.0573,s*.0285],[-.066,.0552,s*.0285],[-.0705,.0445,s*.0285]],.0018,ORO,{n:50,m:8});
   // panel de terciopelo acolchado con botones
   {const X=.003,Y=.0268,Z=s*.0296;caja(.041,.0175,.0034,.0016,mt(VEL),X,Y,Z,0,0,0,2);for(let i=0;i<5;i++)for(let j=0;j<2;j++)bola(.0045,mt(i+j&1?VEL:0xc62a48),X-.0155+i*.0078,Y-.0038+j*.0076,Z+s*.0004,1,.92,.42,10);for(let i=0;i<4;i++)bola(.0011,ORO,X-.0116+i*.0078,Y,Z+s*.0024,1,1,.7,8);
    lado(k=>tubo([[X-.0205,Y+k*.0092,Z+s*.001],[X+.0205,Y+k*.0092,Z+s*.001]],.0012,ORO,{n:3,m:7}));lado(k=>tubo([[X+k*.0208,Y-.0092,Z+s*.001],[X+k*.0208,Y+.0092,Z+s*.001]],.0012,ORO,{n:3,m:7}));for(const a of[1,-1])for(const b of[1,-1])bola(.0021,ORO,X+a*.0208,Y+b*.0092,Z+s*.0014,1,1,.8,10)}
   espiral(-.0555,.0445,s*.0296,.0066,.0011,1.3,1,-1.4,.0012);espiral(.0535,.0325,s*.0296,.0062,.0011,1.3,-1,2.2,.0012);
   for(const[x,r]of[[.0405,.0152],[-.0385,.0198]]){guarda(x,s*.0335,r,ORO2,.0028,1.6);guarda(x,s*.0335,r+.002,mt(VEL),.0017,1.9)}
   rueda(.0405,s*.0335,.0135,.0076,'radios',0xe8364f,0xff2e3a);rueda(-.0385,s*.0335,.0178,.0084,'radios',0xe8364f,0xff2e3a);
   // faroles altos con llama
   {const X=.0315,Z=s*.0212;tubo([[X,.036,Z],[X+.0005,.048,Z]],.0015,ORO,{n:4,m:8});torno([[0,0],[.0026,0],[.0046,.0022],[.0046,.003],[0,.003]],ORO,X,.0475,Z,10);cil(.0042,.0034,.0092,lz(0xffd884),X,.0549,Z,0,0,0,8);for(let k=0;k<4;k++){const a=k/4*2*PI+.4;tubo([[X+Math.cos(a)*.0037,.0502,Z+Math.sin(a)*.0037],[X+Math.cos(a)*.0045,.0598,Z+Math.sin(a)*.0045]],.0006,ORO,{n:2,m:5})}torno([[.0058,0],[.0044,.002],[.0018,.0038],[.0012,.0056],[0,.006]],ORO,X,.0593,Z,10);bola(.0013,ORO,X,.0658,Z,1,1,1,8)}});
  // mascarón: león con melena, ojos grandes y corona
  {const X=.0625,Y=.0465,ME=[0xe0761c,0xf08a24],CA=st(0xffc956);tubo([[.052,.036,0],[.059,.0425,0]],.0085,PINT,{n:4,m:12});for(let k=0;k<13;k++){const a=k/13*2*PI;bola(.0056,mt(ME[k%2]),X-.0022,Y+Math.cos(a)*.0106,Math.sin(a)*.0112,.72,1.18,.92,12,a,0,0)}for(let k=0;k<10;k++){const a=k/10*2*PI+.2;bola(.0045,mt(ME[(k+1)%2]),X+.0006,Y+Math.cos(a)*.0082,Math.sin(a)*.0086,.7,1.1,.9,10,a,0,0)}
   bola(.0098,CA,X+.0014,Y,0,.95,.98,1.02,20);lado(s=>{bola(.0036,CA,X-.0004,Y+.0088,s*.0082,.6,1,1,12);bola(.0021,mt(0xe88a6a),X+.0014,Y+.0088,s*.0082,.5,1,1,10);ojo(X+.0086,Y+.0024,s*.0036,.0029,-s*.12,{junta:-s*.15,col:0x3a1c08,pup:.6});bola(.0039,st(0xfff0cf),X+.0096,Y-.0036,s*.0027,.95,.8,1,12);for(let k=0;k<2;k++)bola(.0004,NEGRO,X+.0132,Y-.0032-k*.0014,s*(.0034+k*.0008),1,1,1,6);tubo([[X+.0102,Y+.0075,s*.0018],[X+.0094,Y+.0073,s*.0048]],.0008,mt(0xc2611a),{n:3,m:6})});
   bola(.0022,st(0x9c3b2c),X+.0129,Y-.0006,0,.8,.75,1.25,12);bola(.0024,st(0xd8504a),X+.0096,Y-.0068,0,.8,.7,1,10);
   for(let k=0;k<5;k++){const a=k/5*2*PI;cono(.0016,.0048,ORO,X+Math.cos(a)*.0034,Y+.0148,Math.sin(a)*.0034,0,0,0,8);bola(.0009,lz(0xff2e3a),X+Math.cos(a)*.0034,Y+.0176,Math.sin(a)*.0034,1,1,1,6)}cil(.0046,.004,.0032,ORO,X,Y+.0118,0,0,0,0,16)}
  lado(s=>faro(.0585,.0312,s*.0152,.0044));tubo([[.057,.0225,-.0145],[.0648,.0205,0],[.057,.0225,.0145]],.0015,ORO,{n:14,m:8});
  asiento(-.0235,.0352,VEL,.038,.03);
  // la caja es una corona gigante llena de monedas y joyas
  {const X=-.0455,Y=.0425,R=.0212,n=8,A=[];for(let i=0;i<=5;i++){const g_=[];for(let j=0;j<64;j++){const a=j/64*2*PI,pk=Math.pow(Math.abs(Math.cos(a*n/2)),1.5),h=[0,.5,1,1,.5,0][i]*(.0088+.0098*pk),q=R*(1+h*9)*(i>2?.9:1);g_.push([X+Math.cos(a)*q,Y+h,Math.sin(a)*q])}A.push(g_)}K.put((()=>{const V=[],C=[],I=[],w=65,c=new THREE.Color(0xffc02e);A.reverse().forEach(r=>{for(let j=0;j<=64;j++){V.push(...r[j%64]);C.push(c.r,c.g,c.b)}});for(let i=0;i<5;i++)for(let j=0;j<64;j++){const a=i*w+j;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(V,3));q.setAttribute('color',new THREE.Float32BufferAttribute(C,3));q.setIndex(I);q.computeVertexNormals();return q})(),ORO);
   aro(R*1.02,.0028,ORO2,X,Y+.0012,0,PI/2,0,0,2*PI,40);aro(R*1.05,.0014,ORO,X,Y+.0072,0,PI/2,0,0,2*PI,40);
   for(let k=0;k<n;k++){const a=k/n*2*PI,b=a+PI/n,c=[0xff2e3a,0x2fe88a,0x3a9bff,0xffffff][k%4];bola(.0029,ORO,X+Math.cos(a)*R*1.17,Y+.0202,Math.sin(a)*R*1.17,1,1,1,12);bola(.0024,lz(c),X+Math.cos(b)*R*1.05,Y+.0044,Math.sin(b)*R*1.05,1,1.2,1,10);bola(.0017,lz(0xff2e3a),X+Math.cos(a)*R*1.07,Y+.0105,Math.sin(a)*R*1.07,1,1.3,1,8)}
   torno([[0,.011],[.006,.0105],[.012,.0082],[.017,.0044],[.0196,0]].reverse(),ORO,X,Y+.0068,0,24);for(let k=0;k<34;k++){const a=k*2.4,q=.0032*Math.sqrt(k)*.98,h=.0068+.0112*(1-Math.pow(q/.0196,2));cil(.0031,.0031,.001,me(k%3?0xffd04a:0xffb01e),X+Math.cos(a)*q,Y+h+.0006,Math.sin(a)*q,(K.az(k)-.5)*1.3,0,(K.az(k+5)-.5)*1.3,14)}
   for(const[a,q,c,r]of[[2.7,.009,0x2fe88a,.0032],[3.9,.012,0xff2e3a,.003],[1.4,.012,0x3a9bff,.0029],[5.2,.008,0xff6fe0,.0028],[.2,.006,0xffffff,.0024]])P(new THREE.OctahedronGeometry(r,0),lz(c),X+Math.cos(a)*q,Y+.0195-q*q*32,Math.sin(a)*q,.4,a,.3,1,1.15,1);
   // copa y collar de perlas que cuelga
   torno([[0,0],[.0028,0],[.0026,.0007],[.0007,.0015],[.0007,.0042],[.0024,.0056],[.0036,.0086],[.0036,.0108],[.003,.0108],[0,.0075]],ORO,X-.003,Y+.0182,.0092,16,1.15,1.15,1.15,.35,0,.4);for(let k=0;k<14;k++){const u=k/13;bola(.0012,st(0xfffaf0),X-.0188-Math.sin(u*PI)*.0075,Y+.0142-Math.sin(u*PI)*.016,-.013+u*.017,1,1,1,8)}}
  // trasera
  lado(s=>{pilo(-.0668,.0345,s*.0155,.0045);tubo([[-.05,.0145,s*.012],[-.0675,.0145,s*.012]],.0031,ORO,{n:4,m:12});aro(.0036,.0012,ORO,-.069,.0145,s*.012,0,PI/2,0,2*PI,18);bola(.0028,NEGRO,-.0686,.0145,s*.012,.3,1,1,10)});placa('MELCH·R1',-.0692,.0258,0,.019);
  tubo([[-.066,.041,0],[-.0745,.0405,.0005],[-.0805,.0455,.001],[-.0785,.0535,.0015]],u=>.0018-.0004*u,st(0xffc956),{n:14,m:8});bola(.0039,mt(0xe0761c),-.0782,.0563,.0016,1,1.35,1,12);   // rabo de león
  if(!o.sinFig)g.add(manchaSombra(.08,.152))}

 else if(tipo==='mirra'){const AZ=0x3a78ff,MOR=0x7d4be0,GRI=PINT;
  // cuerpo de elefante redondo, bajo y gordito
  casco([[-.068,.026,.005,.005],[-.064,.0265,.019,.013],[-.045,.026,.0268,.0165],[-.015,.0235,.0275,.0145],[.015,.0235,.027,.014],[.038,.0275,.0255,.0175],[.054,.031,.0205,.0165],[.0645,.0325,.0125,.0115],[.069,.032,.004,.004]],GRI,{n:36,m:28});
  // manta de fiesta: franja azul con flecos dorados y estrellas
  lado(s=>{silueta([[.026,.0385],[.0275,.03],[.025,.0195],[0,.0165],[-.026,.0185],[-.0305,.03],[-.028,.0395],[0,.0365]],.0046,.002,mt(AZ),s*.0278);tubo([[.0268,.03,s*.0302],[.0246,.0198,s*.0302],[0,.0168,s*.0302],[-.0256,.0188,s*.0302],[-.03,.03,s*.0302]],.0015,ORO,{n:26,m:7});
   for(let k=0;k<8;k++){const x=-.0215+k*.006;tubo([[x,.0172,s*.0302],[x,.0122,s*.0306]],u=>.0008+.001*u,k%2?ORO:mt(0xff5fa8),{n:3,m:6})}
   estrella(.0062,ORO,0,.0278,s*.0308,0,.0012);for(const x of[-.0165,.0165])estrella(.0036,st(0xffffff),x,.0285,s*.0304,0,.001);
   for(const[x,r]of[[.0425,.0152],[-.0415,.0156]])guarda(x,s*.0325,r,GRI,.0044,1.25);
   rueda(.0425,s*.0332,.0135,.0088,'estrella',AZ,0x2a55d8);rueda(-.0415,s*.0332,.0138,.0092,'estrella',AZ,0x2a55d8);
   // orejas enormes, como alas
   bola(.0152,GRI,.034,.0455,s*.0315,.3,1.08,.95,22,s*.28,-s*.5,0);bola(.0118,mt(0xffb3cf),.0366,.0452,s*.0318,.26,1.05,.92,20,s*.28,-s*.5,0);
   // ojos grandes con pestañas, colmillos con anilla y mofletes
   aro(.0069,.0012,CROMO,.0585,.0432,s*.0104,0,PI/2-s*.35,0,2*PI,22);ojo(.0592,.0432,s*.0104,.0068,-s*.35,{faro:1,junta:-s*.06,pup:.56,parp:GRI,cierra:.24,pest:1});bola(.0036,mt(0xffa8c4),.0608,.0335,s*.0128,.55,.75,1,12);
   tubo([[.0605,.0265,s*.0085],[.069,.0235,s*.0108],[.0765,.0268,s*.0112]],u=>.0023*(1-u*.6),st(0xfffaf0),{n:10,m:9});aro(.0023,.0007,ORO,.0655,.0244,s*.01,0,PI/2,0,2*PI,14)});
  // trompa levantada con una estrella guía en la punta
  tubo([[.0615,.034,0],[.0725,.0318,0],[.0815,.0355,0],[.0852,.045,0],[.0815,.0535,0],[.0755,.0555,0]],u=>.0068-.0036*u,GRI,{n:30,m:12});for(const[x,y,q,r]of[[.0745,.0318,.25,.0055],[.0806,.0346,.75,.0051],[.0842,.0402,1.3,.0046],[.085,.0462,1.65,.0042]])aro(r*1.0,.0006,mt(0x8c97ab),x,y,0,0,PI/2,0,2*PI,14,1,1,1);
  tubo([[.0762,.053,0],[.0755,.0605,0]],.0008,ORO,{n:3,m:6});estrella(.0085,ORO,.0752,.0672,0,PI/2,.0012);estrella(.0068,lz(0xffe05a),.0752,.0672,0,PI/2,.0034);
  // copete: manta de frente con gema y borla
  silueta([[.054,.0482],[.046,.0525],[.036,.0505],[.036,.0475],[.045,.0475]],.017,.0024,mt(AZ),0);bola(.0024,lz(0x6fd0ff),.0525,.0512,0,1,1,1,10);lado(s=>tubo([[.054,.0488,s*.0082],[.046,.0532,s*.0082],[.036,.0512,s*.0082]],.0011,ORO,{n:10,m:7}));
  tubo([[.0598,.0278,-.0052],[.0632,.0246,0],[.0598,.0278,.0052]],.0009,mt(0x4a5266),{n:8,m:6});
  // parabrisas burbuja y asiento
  P(new THREE.SphereGeometry(.0245,24,10,PI*.68,PI*.64,PI*.14,PI*.34),K.VIDRIO,-.004,.032,0,0,PI,0,1,1.05,.98);
  asiento(-.0275,.0342,0x2347b0,.036,.026);
  // incensario gigante humeante, sobre un cojín
  {const X=-.0485,Y=.0405;torno([[0,0],[.0165,0],[.0178,.0022],[.0165,.0046],[0,.0052]],mt(MOR),X,Y-.0022,0,26);for(let k=0;k<4;k++){const a=k/4*2*PI+PI/4;bola(.0021,ORO,X+Math.cos(a)*.0172,Y+.0002,Math.sin(a)*.0172,1,1,1,10)}
   torno([[0,0],[.0058,0],[.0062,.0014],[.0036,.0028],[.0036,.0038],[.0088,.0062],[.0118,.0108],[.0124,.0148],[.0112,.0164],[0,.0164]],ORO,X,Y+.0024,0,26);aro(.0122,.0014,ORO2,X,Y+.0176,0,PI/2,0,0,2*PI,28);torno([[.0115,0],[.0108,.0034],[.0078,.0072],[.0042,.0094],[.0036,.0112],[0,.0116]],ORO,X,Y+.0184,0,26);
   for(let k=0;k<8;k++){const a=k/8*2*PI;bola(.0019,lz(k%2?0x9fdcff:0xc9a0ff),X+Math.cos(a)*.0116,Y+.0138,Math.sin(a)*.0116,1,1.4,1,8);bola(.0013,lz(0x6fc4ff),X+Math.cos(a)*.0095,Y+.0234,Math.sin(a)*.0095,1,1.3,1,8)}
   lado(s=>aro(.0042,.0012,ORO,X,Y+.0132,s*.0148,0,0,0,2*PI,18,1,1,1));
   nube([[X-.001,Y+.0325,.0006,.0044],[X-.0052,Y+.0372,-.002,.0056],[X-.0118,Y+.0405,.0016,.0064],[X-.0072,Y+.0438,.0046,.0046],[X-.0195,Y+.0432,-.0014,.0052],[X-.0262,Y+.0462,.001,.0036]],0xd6e8ff)}
  // trasera: toberas azules, pilotos, rabito con lazo
  lado(s=>{torno([[.0042,0],[.0058,.0022],[.0062,.0066],[.0054,.0094],[.0046,.0094],[.0046,.004],[0,.004]],CROMO,-.0605,.0165,s*.0132,20,1,1,1,0,0,PI/2);bola(.0043,lz(0x59c4ff),-.0668,.0165,s*.0132,.5,1,1,14);bola(.0024,lz(0xe4f7ff),-.0686,.0165,s*.0132,.5,1,1,10);pilo(-.0642,.0345,s*.0158,.0044,CROMO)});
  tubo([[-.064,.0405,0],[-.0725,.0435,.0004],[-.079,.042,.001],[-.081,.0385,.0014]],u=>.0017-.0006*u,GRI,{n:12,m:8});lazo(.0042,st(0xff5fa8),-.0802,.0418,.001,PI);bola(.0024,mt(0x5c667c),-.0812,.0368,.0015,1.2,1,1,10);placa('GASPAR',-.0699,.0252,0,.0165);
  if(!o.sinFig)g.add(manchaSombra(.08,.16))}

 else{const CAM=0xe0a050,CAC=0xf3cc88,VER=0x12a35a,GRA=0xd8283c;
  // carro verde con costados ondulados
  casco([[-.066,.0275,.006,.006],[-.0625,.027,.021,.0125],[-.035,.024,.0245,.0135],[0,.0232,.0245,.013],[.03,.0238,.0235,.013],[.05,.0265,.018,.0125],[.0595,.029,.007,.007]],PINT);
  lado(s=>{silueta([[.055,.021],[.061,.031],[.0575,.0415],[.0495,.043],[.042,.0385],[.034,.0385],[.025,.0425],[.016,.0385],[.007,.0385],[-.002,.0425],[-.011,.039],[-.02,.0395],[-.029,.0435],[-.038,.0405],[-.047,.0425],[-.057,.049],[-.067,.0465],[-.0695,.037],[-.0675,.023],[-.057,.014],[0,.0122],[.04,.0142]],.0092,.0035,PINT,s*.0246);
   tubo([[.0605,.0355,s*.0283],[.0575,.0424,s*.0283],[.0495,.0438,s*.0283],[.042,.0393,s*.0283],[.034,.0393,s*.0283],[.025,.0433,s*.0283],[.016,.0393,s*.0283],[.007,.0393,s*.0283],[-.002,.0433,s*.0283],[-.011,.0398,s*.0283],[-.02,.0403,s*.0283],[-.029,.0443,s*.0283],[-.038,.0413,s*.0283],[-.047,.0433,s*.0283],[-.057,.0498,s*.0283],[-.067,.0473,s*.0283],[-.0702,.037,s*.0283]],.0017,ORO,{n:70,m:8});
   // alfombra colgando con rombos, flecos y borlas
   {const X=.0,Z=s*.0296;caja(.034,.0195,.0032,.0014,mt(GRA),X,.0285,Z,0,0,0,2);caja(.0345,.0024,.0036,.0008,ORO,X,.0365,Z,0,0,0,1);caja(.0345,.0024,.0036,.0008,ORO,X,.0205,Z,0,0,0,1);for(let k=0;k<3;k++){const x=X-.0108+k*.0108;caja(.0068,.0068,.0012,.0004,mt(k===1?0xffc02e:0x8a35c8),x,.0285,Z+s*.0016,0,0,PI/4,1);bola(.0019,lz(0x2fe88a),x,.0285,Z+s*.0026,1,1,.6,10)}
    for(let k=0;k<9;k++){const x=X-.0152+k*.0038;tubo([[x,.0196,Z],[x,.0152,Z+s*.0004]],u=>.0006+.0009*u,k%2?ORO:mt(0xfff3dc),{n:3,m:6})}}
   for(const x of[.0525,-.0585]){P(new THREE.OctahedronGeometry(.0046,0),lz(0x1fd07a),x,.033,s*.0292,0,0,0,.8,1,.45);aro(.0052,.0011,ORO,x,.033,s*.0292,0,0,0,2*PI,20,.85,1.05,1)}
   for(const[x,r]of[[.0405,.0152],[-.0415,.0162]])guarda(x,s*.0333,r,PINT,.0032,1.35),guarda(x,s*.0333,r+.0026,ORO,.0011,2);
   rueda(.0405,s*.0333,.0135,.0086,'flor',0x18b868,0x0c6a3c);rueda(-.0415,s*.0333,.0145,.0092,'flor',0x18b868,0x0c6a3c)});
  // camello: cuello en S, cabeza con flequillo, ojos con pestañas, morro sonriente, bridas y borlas
  {const C=mt(CAM),C2=mt(CAC);tubo([[.046,.031,0],[.059,.033,0],[.0685,.0405,0],[.0695,.0515,0],[.0665,.061,0]],u=>.0088-.0032*u,C,{n:26,m:14});
   for(let k=0;k<6;k++)bola(.0028,mt(0xb8752c),.0605-.0004*k+(k<2?k*.004:.0035),.0415+k*.0042,0,1,1.1,.8,8);
   bola(.0082,C,.0692,.0665,0,1.08,.95,1,18);casco([[.0665,.064,.0055,.0055],[.074,.0632,.0058,.0054],[.0815,.0612,.0062,.0052],[.0868,.0602,.0052,.0044],[.0888,.0602,.002,.002]],C2,{n:16,m:16});
   lado(s=>{bola(.0009,NEGRO,.0882,.0622,s*.0021,1,.8,1.3,8);ojo(.0738,.0702,s*.0048,.0041,-s*.42,{junta:-s*.08,pup:.6,parp:C,cierra:.4,pest:1,col:0x2a1608});P(new THREE.SphereGeometry(.0032,12,8),C,.0648,.0732,s*.0078,-s*.5,0,.3,.6,1.5,.6);bola(.0018,mt(0xf0a888),.0658,.0732,s*.0084,.5,1.4,.6,8);
    tubo([[.0868,.0578,0],[.083,.0566,s*.0042],[.077,.0588,s*.0062]],.0006,mt(0x7a4a22),{n:8,m:5});
    tubo([[.0785,.0665,0],[.0785,.0642,s*.0058],[.0782,.0592,s*.0058],[.078,.0566,0]],.0009,mt(GRA),{n:12,m:6});tubo([[.0785,.0628,s*.0062],[.0722,.0616,s*.0088],[.0645,.0635,s*.0078]],.0009,mt(GRA),{n:10,m:6});bola(.0016,ORO,.0784,.0626,s*.0064,1,1,.7,10);
    for(const[x,y]of[[.0722,.0588],[.0655,.0596]]){tubo([[x,y+.002,s*.0084],[x,y-.0035,s*.0088]],u=>.0007+.0012*u,mt(x>.07?0x8a35c8:0xffc02e),{n:4,m:7})}});
   for(const[x,y,z]of[[.0655,.0745,0],[.068,.0752,.0024],[.068,.0752,-.0024],[.071,.0748,0],[.0628,.073,.001]])bola(.0026,mt(0xb8752c),x,y,z,1,1.1,1,10);
   aro(.0074,.0019,mt(GRA),.0692,.0468,0,PI/2,.12,0,2*PI,20);for(let k=0;k<7;k++){const a=(k/6-.5)*2.6;bola(.0014,k%2?ORO:lz(0x2fe88a),.0692+Math.cos(a)*.0092,.0458,Math.sin(a)*.0092,1,1,1,8)}bola(.0034,ORO,.0785,.0425,0,1,1.05,1,14);bola(.001,NEGRO,.0806,.0405,0,1,1,1,6)}
  lado(s=>faro(.0572,.0305,s*.0142,.0046));tubo([[.0555,.0215,-.0145],[.0635,.0198,0],[.0555,.0215,.0145]],.0015,ORO,{n:14,m:8});
  // baldaquino con cúpula de cebolla, faroles y montaña de regalos
  {const X=-.0455,Y=.038,H=.0255;for(const a of[1,-1])for(const b of[1,-1]){const x=X+a*.0165,z=b*.0185;tubo([[x,Y,z],[x,Y+H,z]],.0017,st(0xffffff),{n:18,m:8,rayas:[0xffc02e,0x12a35a],vuelta:300});bola(.003,ORO,x,Y+.001,z,1,.8,1,12);bola(.0027,ORO,x,Y+H-.0015,z,1,.8,1,12)}
   caja(.042,.0042,.0455,.0019,ORO,X,Y+H+.0018,0,0,0,0,2);
   for(const s of[1,-1]){for(let k=0;k<5;k++){const x=X-.0164+k*.0082;aro(.0041,.0011,mt(k%2?0xffc02e:0x8a35c8),x,Y+H-.0004,s*.0218,0,0,PI,PI,10);bola(.0011,lz(LE(k)),x,Y+H-.0052,s*.0218,1,1.3,1,8)}for(let k=0;k<5;k++){const z=-.0176+k*.0088;aro(.0044,.0011,mt(k%2?0xffc02e:0x8a35c8),X+s*.0202,Y+H-.0004,z,0,PI/2,PI,PI,10);bola(.0011,lz(LE(k+2)),X+s*.0202,Y+H-.0055,z,1,1.3,1,8)}}
   {const n=40,pr=[[.0168,0],[.0195,.0035],[.0192,.0078],[.0155,.0125],[.0098,.0165],[.0048,.0198],[.0018,.0232],[0,.0245]],ge=new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(p[0],p[1])),n),q=ge.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),k=1+.055*Math.abs(Math.cos(a*5));q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)}ge.computeVertexNormals();P(ge,PINT,X,Y+H+.0038,0,0,0,0,1,.8,1)}
   for(let k=0;k<10;k++){const a=(k+.5)/10*2*PI;P(new THREE.OctahedronGeometry(.0019,0),lz(k%2?0x2fe88a:0xffe07a),X+Math.cos(a)*.0194,Y+H+.0083,Math.sin(a)*.0194,0,-a,0,.6,1.3,1)}aro(.0186,.0014,ORO,X,Y+H+.0042,0,PI/2,0,0,2*PI,36);bola(.0024,ORO,X,Y+H+.0236,0,1,1,1,12);estrella(.0046,lz(0xffe05a),X,Y+H+.0288,0,PI/2,.0016);
   regalo(.0145,0xff3b4e,X-.0062,Y,.0072,.15,{cinta:0xffffff});regalo(.0132,0x3a86ff,X-.0068,Y,-.0085,-.2);regalo(.0115,0x9b4be0,X+.0092,Y,.0085,.5,{cinta:0xffd02e});regalo(.0118,0xffb21f,X+.0088,Y,-.0068,.1,{cinta:0xe8202a});regalo(.0072,0x2fd07a,X-.0062,Y+.0148,.0005,.7,{cinta:0xffffff});regalo(.0068,0xff6fc4,X+.0062,Y+.0125,.0012,-.3)}
  function LE(k){return K.LEDS[k%5]}
  asiento(-.0195,.0345,0x0c7a44,.038,.024);
  // trasera: pilotos, escapes, matrícula y rabo con borla
  lado(s=>{pilo(-.0688,.0355,s*.0155,.0045);tubo([[-.05,.0142,s*.012],[-.068,.0142,s*.012]],.0031,ORO,{n:4,m:12});aro(.0036,.0012,ORO,-.0695,.0142,s*.012,0,PI/2,0,2*PI,18);bola(.0028,NEGRO,-.0691,.0142,s*.012,.3,1,1,10)});placa('BALTA·R3',-.0708,.0258,0,.019);
  tubo([[-.066,.0415,0],[-.0745,.0445,.0004],[-.0805,.0438,.0008],[-.0822,.0405,.001]],u=>.002-.0007*u,mt(CAM),{n:14,m:8});bola(.003,mt(0xb8752c),-.0824,.0378,.001,1,1.5,1,12);aro(.0019,.0008,mt(GRA),-.0821,.0412,.001,PI/2,0,0,2*PI,12);
  if(!o.sinFig)g.add(manchaSombra(.082,.156))}

 pilota();K.junta(g)}

// ---- piloto suelto (para el helicóptero y la carroza voladora de la llegada)
function czPiloto(tipo){const K=czTaller(MV(0xe8202a,.4)),F=CZ_FIG[tipo]||CZ_FIG.sleigh;K.figura(0,0,F);const g=K.junta(new THREE.Group());g.name='navPiloto';g.position.set(.008,.0465,0);return g}
// ---- helicóptero de juguete de cada personaje: cabina burbuja, cola y aspas de bastón de caramelo, patines de trineo y el saco atado detrás
const _CZH=new Map();
function czHeli(tipo,col){const kk=tipo+col;if(_CZH.has(kk))return _CZH.get(kk);const pint=czPinta(pintura(col));
 const K=czTaller(pint),{P,bola,cil,cono,aro,torno,caja,tubo,casco,silueta,lado,copos,ojo,estrella,lazo,regalo,guirnalda,asta,placa,pilo,mt,st,lz,PINT,ORO,ORO2,CROMO,NEGRO}=K,PI=Math.PI,G=new THREE.Group();G.name='navHeli';
 const RA={sleigh:[0xffffff,0xe8202a],aurum:[0xffe08a,0xb3203a],mirra:[0xffffff,0x3a78ff],esmeralda:[0xffc02e,0x12a35a]}[tipo]||[0xffffff,0xe8202a],SO=st(RA[1]);
 // panza, lomo del motor y techo
 casco([[-.052,.054,.008,.008],[-.046,.054,.024,.02],[-.028,.05,.0345,.0255],[0,.0435,.0375,.022],[.03,.0425,.0345,.0205],[.05,.0435,.024,.0165],[.0605,.0445,.0125,.0095],[.0645,.045,.003,.003]],PINT,{n:34,m:28});
 casco([[-.058,.07,.006,.006],[-.05,.0705,.0185,.0175],[-.034,.074,.0275,.026],[-.02,.078,.03,.029],[-.0085,.08,.0265,.0275],[-.004,.08,.016,.02]],PINT,{n:24,m:26});
 P(new THREE.SphereGeometry(.0425,30,9,0,2*PI,0,PI*.27),PINT,.012,.069,0);copos([...Array(16)].map((_,k)=>{const a=k/16*2*PI;return[.012+Math.cos(a)*.0322,.0975,Math.sin(a)*.0322]}),.0046,K.NIEVE,1,{cerrado:1});
 bola(.026,K.NIEVE,.012,.1,0,1,.5,1,18);
 P(new THREE.SphereGeometry(.0405,30,16,0,2*PI,PI*.2,PI*.42),K.VIDRIO,.013,.0685,0);
 // marco dorado de la burbuja y borde del casco
 for(const a of[0,.95,-.95])tubo([0,1,2,3,4,5].map(k=>{const q=.62-k*.24+.62*0,w=q+k*0,e=1.02-k*.27,R=.0412;return[.013+Math.cos(a)*Math.cos(e)*R,.0685+Math.sin(e)*R,Math.sin(a)*Math.cos(e)*R]}),.0013,ORO,{n:16,m:7});
 tubo([...Array(20)].map((_,k)=>{const a=k/20*2*PI;return[.008+Math.cos(a)*.0415,.0552+.002*Math.cos(a*2),Math.sin(a)*.0385]}),.0024,ORO,{cerrado:1,n:44,m:8});
 caja(.03,.006,.05,.0025,mt(0x3a2430),.006,.0485,0);caja(.01,.03,.036,.0045,mt(tipo==='mirra'?0x2347b0:tipo==='esmeralda'?0x0c7a44:0x8f1420),-.0105,.0625,0,0,0,.16,3);
 lado(s=>{guirnalda([[.047,.0495,s*.0245],[.02,.0525,s*.0385],[-.012,.0535,s*.0395],[-.042,.057,s*.027]],.0045,4,.0016);estrella(.0098,st(0xffffff),-.027,.0785,s*.0288,0,.0014);estrella(.0068,ORO,-.027,.0785,s*.0302,0,.0014);
  // patines de trineo y patas de caramelo
  tubo([[-.062,.0085,s*.041],[-.048,.0036,s*.041],[0,.0034,s*.041],[.045,.0036,s*.041],[.066,.0062,s*.041],[.0765,.0155,s*.041],[.0735,.0255,s*.041],[.066,.0245,s*.041],[.066,.0185,s*.041]],.0031,ORO,{n:46,m:9});bola(.0042,ORO,.066,.0185,s*.041,1,1,1,12);
  for(const x of[.03,-.032])tubo([[x*.86,.031,s*.0265],[x,.018,s*.037],[x,.0045,s*.041]],.0032,st(0xffffff),{n:18,m:12,rayas:RA,vuelta:210});
  // cestas laterales con regalos
  caja(.036,.0032,.015,.0014,ORO2,-.001,.0225,s*.0405,0,0,0,1);tubo([[-.0185,.0295,s*.0335],[-.0185,.0295,s*.0475],[.0165,.0295,s*.0475],[.0165,.0295,s*.0335]],.0011,ORO,{n:24,m:6});for(const x of[-.0185,.0165])cil(.001,.001,.0075,ORO,x,.026,s*.0475,0,0,0,8);
  regalo(.0118,s>0?0x3a86ff:0x2fbf5a,-.0095,.0238,s*.0405,.1*s,{cinta:0xffffff});regalo(.0102,s>0?0xffb21f:0x9b4be0,.0058,.0238,s*.0405,-.25*s,{cinta:s>0?0xe8202a:0xffd02e})});
 // cola a rayas, timón con estrella y aletas
 tubo([[-.045,.07,0],[-.085,.0745,0],[-.13,.081,0],[-.166,.087,0]],u=>.0118-.0062*u,st(0xffffff),{n:44,m:16,rayas:RA,vuelta:75});aro(.0112,.0024,ORO,-.0545,.0708,0,0,PI/2,0,2*PI,26);aro(.0062,.0018,ORO,-.158,.0857,0,0,PI/2,0,2*PI,20);
 silueta([[-.15,.088],[-.158,.105],[-.17,.1175],[-.183,.1155],[-.1835,.1],[-.177,.085],[-.164,.0785]],.0085,.0034,PINT,0);lado(s=>{estrella(.0072,ORO,-.17,.1005,s*.0046,0,.0014);bola(.0165,PINT,-.128,.081,s*.0165,.62,.17,1,14);bola(.0035,ORO,-.128,.081,s*.0325,1,1,1,10)});
 copos([[-.158,.1062,0],[-.1665,.1175,0],[-.1795,.1185,0]],.0036);
 czSaco(K,-.0655,.0765,0,.86);tubo([[-.0655,.0775,.0165],[-.0655,.0885,.0178],[-.0655,.0985,.0115]],.0012,ORO,{n:8,m:6});
 lado(s=>pilo(-.0555,.056,s*.0135,.0046));
 // cara: ojos, nariz y adornos del animal de cada uno
 lado(s=>{const f={sleigh:{},aurum:{},mirra:{pest:1},esmeralda:{pest:1,cierra:.36}}[tipo]||{};ojo(.0555,.0505,s*.0125,.0082,-s*.22,Object.assign({faro:1,junta:-s*.12,pup:.54,parp:PINT,cierra:.24},f));
  if(tipo==='sleigh')asta(.03,.104,s*.013,s,.034);
  if(tipo==='aurum'){bola(.0098,PINT,.0215,.1085,s*.0205,.6,1,1,14);bola(.006,mt(0xe88a6a),.0258,.1088,s*.0208,.5,1,1,12);bola(.0062,st(0xfff0cf),.0635,.0385,s*.0045,.8,.78,1,14)}
  if(tipo==='mirra'){bola(.017,PINT,.02,.064,s*.0475,.3,1.1,.95,22,s*.25,-s*.5,0);bola(.0132,mt(0xffb3cf),.0232,.0637,s*.0478,.26,1.05,.92,18,s*.25,-s*.5,0)}
  if(tipo==='esmeralda'){bola(.0058,PINT,.022,.1105,s*.0185,.7,1.5,.7,14,-s*.45,0,.2);bola(.0034,mt(0xffc58a),.0252,.1112,s*.0192,.5,1.4,.6,10,-s*.45,0,.2)}});
 if(tipo==='sleigh'){bola(.0086,lz(0xff2416),.0665,.0425,0,1,.95,1.05,20);bola(.0021,lz(0xffffff),.0725,.0465,.003,.7,1,1,8)}
 else if(tipo==='mirra'){tubo([[.06,.042,0],[.0725,.037,0],[.083,.0395,0],[.0885,.0485,0],[.0855,.0565,0]],u=>.0086-.0042*u,PINT,{n:26,m:14});estrella(.007,lz(0xffe05a),.0855,.0655,0,PI/2,.002)}
 else if(tipo==='aurum')bola(.0042,st(0x9c3b2c),.0685,.0425,0,.8,.75,1.25,14);
 else{casco([[.056,.041,.0125,.0095],[.066,.04,.0135,.0098],[.0735,.0395,.011,.0082],[.0775,.0395,.004,.004]],st(0xf3cc88),{n:16,m:18});lado(s=>bola(.0016,NEGRO,.0765,.0425,s*.0036,1,.8,1.3,8))}
 tubo([[.0565,.0335,-.0125],[.0635,.0295,0],[.0565,.0335,.0125]],.0016,ORO,{n:14,m:8});
 cil(.0042,.0062,.026,ORO2,0,.1165,0,0,0,0,18);aro(.0062,.0022,ORO,0,.108,0,PI/2,0,0,2*PI,22);
 if(tipo!=='sleigh')for(let k=0;k<6;k++){const a=k/6*2*PI;cono(.0034,.0105,ORO,Math.cos(a)*.0125,.1165,Math.sin(a)*.0125,0,0,0,10);bola(.0019,lz([0xff2e3a,0x4ab0ff,0x2fe88a][k%3]),Math.cos(a)*.0125,.1228,Math.sin(a)*.0125,1,1,1,8)}
 K.junta(G);
 // rotor principal: cuatro bastones aplastados con bola dorada en la punta
 const rotor=new THREE.Group();rotor.position.y=.13;for(let k=0;k<4;k++){const a=k*PI/2,c=Math.cos(a),s=Math.sin(a),ge=tubo([[c*.012,0,s*.012],[c*.07,.001,s*.07],[c*.136,0,s*.136]],u=>.0062+.0022*u,st(0xffffff),{n:36,m:12,rayas:RA,vuelta:80});ge.scale(1,.32,1);bola(.0048,ORO,c*.139,0,s*.139,1,.7,1,12)}
 bola(.0098,ORO,0,.001,0,1,.7,1,18);bola(.0058,SO,0,.0085,0,1,1,1,14);aro(.0075,.0016,ORO2,0,.0045,0,PI/2,0,0,2*PI,20);K.junta(rotor);G.add(rotor);
 const rcola=new THREE.Group();rcola.position.set(-.17,.0885,.0095);for(let k=0;k<3;k++){const a=k/3*2*PI;bola(.0105,st(RA[k%2]),Math.cos(a)*.0125,Math.sin(a)*.0125,0,1,.36,.16,14,0,0,a)}bola(.0036,ORO,0,0,.0004,1,1,1,12);K.junta(rcola);G.add(rcola);
 G.userData={rotor,rcola};_CZH.set(kk,G);return G}
// ---- reno de dibujos para la llegada volando (mira a +x): devuelve el grupo y las patas, que se mueven sueltas
function czReno(guia,k=0){const K=czTaller(MV(0x9a5c32,.8)),{bola,cil,aro,caja,tubo,casco,lado,copos,ojo,asta,lazo,mt,st,lz,ORO,NEGRO,NIEVE}=K,PI=Math.PI,R=new THREE.Group(),PE=mt([0x9c5f34,0x8a5230,0xa9693c,0x935832][k%4]),CL=mt(0xf0d6ae),RO=mt(0xe01f2b);
 casco([[-.029,.034,.005,.006],[-.0245,.0335,.0122,.0128],[-.006,.0305,.0138,.0132],[.012,.0318,.0132,.0138],[.0215,.036,.009,.0105],[.025,.038,.003,.004]],PE,{n:22,m:20});bola(.0118,CL,-.002,.0245,0,1.75,.72,.92,16);
 tubo([[.0155,.036,0],[.0225,.044,0],[.0275,.0535,0]],u=>.0092-.0018*u,PE,{n:10,m:14});bola(.0062,CL,.0238,.037,0,.8,1.3,1,12);
 // cabeza
 bola(.0122,PE,.0315,.0625,0,1,.96,.98,20);casco([[.034,.0582,.0085,.0078],[.0425,.0572,.0088,.0074],[.0495,.0568,.0072,.006],[.0525,.0568,.0025,.0025]],CL,{n:14,m:16});
 if(guia){bola(.0056,lz(0xff2416),.0532,.0605,0,1,.95,1.05,16);bola(.0014,lz(0xffffff),.0572,.0632,.002,.7,1,1,8)}else{bola(.0044,NEGRO,.0525,.0605,0,1,.85,1.15,14);bola(.001,st(0xffffff),.0558,.0625,.0014,.7,1,1,6)}
 tubo([[.0478,.053,-.0052],[.0508,.0515,0],[.0478,.053,.0052]],.0007,mt(0x6b3a1c),{n:8,m:5});
 lado(s=>{ojo(.0395,.0668,s*.0056,.0042,-s*.3,{junta:-s*.08,pup:.62,parp:PE,cierra:.22});bola(.0024,mt(0xff9a86),.0408,.0592,s*.0082,.7,.7,.6,10);tubo([[.027,.07,s*.0085],[.0245,.0725,s*.0155],[.0228,.071,s*.0212]],u=>.0038*(1-u*.55),PE,{n:8,m:9});bola(.0026,mt(0xf3b69a),.0262,.0718,s*.0152,.45,.6,1.7,8);asta(.0285,.0722,s*.0052,s,.029)});
 bola(.0032,PE,.0365,.0738,0,1,.8,1,10);bola(.0026,PE,.0392,.0732,.001,1,.8,1,8);
 // bufanda, manta, cincha de cascabeles y rabo
 aro(.0092,.0035,RO,.0232,.0455,0,PI/2,.55,0,2*PI,24);tubo([[.0195,.0455,.0085],[.0125,.0435,.0145],[.0045,.0455,.0155]],u=>.0026+.0012*u,RO,{n:8,m:8});caja(.0035,.003,.0062,.0008,ORO,.0038,.0456,.0155,0,0,0,1);
 casco([[-.0165,.0318,.0142,.0136],[-.0155,.0318,.0147,.0141],[.0035,.0318,.0147,.0141],[.0045,.0318,.0142,.0136]],RO,{n:8,m:22});for(const x of[-.0165,.0045])aro(.0143,.0014,ORO,x,.0318,0,0,PI/2,0,2*PI,28,1,.96,1);
 for(let j=0;j<5;j++){const a=-PI/2+(j-2)*.55;bola(.0021,ORO,.0128,.0318+Math.sin(a)*.0148,Math.cos(a)*.0146,1,1,1,10)}copos([[-.0295,.0395,0],[-.032,.0425,0]],.0036,NIEVE);
 K.junta(R);
 const legs=[];for(const[lx,lz_]of[[.0135,.0068],[.0135,-.0068],[-.0165,.0068],[-.0165,-.0068]]){const pv=new THREE.Group();pv.position.set(lx,.026,lz_);tubo([[0,.002,0],[0,-.008,0],[0,-.0185,0]],u=>.0046-.0018*u,PE,{n:6,m:10});cil(.0034,.0034,.0055,CL,0,-.0185,0,0,0,0,12);torno_(K);K.junta(pv);R.add(pv);legs.push(pv)}
 function torno_(K){K.torno([[0,0],[.0044,0],[.0042,.0022],[.003,.0056],[0,.006]],NEGRO,.0006,-.0262,0,12)}
 return{R,legs}}
// ---- adornos de la moto de agua del reparto: astas, nariz, guirnalda y regalos gordos atados detrás
function czMotoAdorno(extra){const pint=MV(0xe8202a,.35),K=czTaller(pint),{regalo,lado,asta,bola,lz,tubo,ORO,guirnalda}=K;
 regalo(.019,0xff3b4e,-.052,.0285,.0092,.15,{cinta:0xffffff});regalo(.0165,0x2fbf5a,-.0525,.0285,-.0108,-.2,{cinta:0xffd02e});regalo(.0145,0xffb21f,-.0535,.0478,.0004,.5,{cinta:0xe8202a});regalo(.0125,0x3a86ff,-.0665,.0238,.0002,.2,{cinta:0xffffff});if(extra)regalo(.0205,0x9b4be0,-.031,.0505,0,.35,{cinta:0xffd02e});
 lado(s=>asta(.044,.0275,s*.0095,s,.032));bola(.0062,lz(0xff2416),.073,.0215,0,1,.95,1.05,16);bola(.0015,lz(0xffffff),.0775,.0245,.0022,.7,1,1,8);
 const g=K.junta(new THREE.Group());g.name='motoAdorno';return g}
