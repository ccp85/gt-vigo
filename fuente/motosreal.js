// ---------- Motos realistas (motosreal.js)
// Las seis motos oficiales y las del tráfico, modeladas en metros con geometría propia: neumáticos con dibujo, llantas de radios o de
// cables, discos taladrados y pinzas, horquilla, basculante, muelle, cadena, motor con aletas y tapas, colectores, radiador, chasis
// a la vista, manetas, retrovisores, cuadro, matrícula, calcas y un motorista con casco integral, cazadora con protecciones, guantes y botas.
// 0 Castro 600 (naked) · 1 Toralla RR (superdeportiva) · 2 Arenal 125 (scooter) · 3 Castrelos 1800 (custom) · 4 Galiñeiro 1250 (trail) · 5 Atlántica 1800 (turismo)
// x adelante, y arriba, z derecha. Cada pieza va a un grupo que se mueve: '' (chasis), 'di' (dirección), 'rd' y 'rt' (ruedas), 'pi' (piloto).
// Materiales: P pintura · L lacado · M metal · N mate (los tres con color por vértice) · V cristal · F faro · R piloto · B freno · A calcas (matrícula, cuadro, nombre)
window.GTV_MOTOS=(()=>{
const NOM=['CASTRO 600','TORALLA RR','ARENAL','CASTRELOS','GALIÑEIRO','ATLÁNTICA'],COLP=[0x0f8fb8,0xc4123f,0xe9b92c,0x101218,0xe9ecef,0x5a0f1e],CACHE=new Map(),TEX=new Map();
const PI=Math.PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,sg=Math.sign;
// ---- taller: junta las piezas por grupo y material
function taller(THREE,q){
 const G=new Map(),seg=(n,min=5)=>Math.max(min,Math.round(n*q)),fino=q>.7,c_=new THREE.Color();
 const K={THREE,G,seg,fino,q};
 function mete(geo,mat,col,part,m4){
  let g=geo.index?geo.toNonIndexed():geo;if(m4)g=g.clone().applyMatrix4(m4);if(!g.attributes.normal)g.computeVertexNormals();
  const n=g.attributes.position.count,P=g.attributes.position.array,N=g.attributes.normal.array,tn=g.attributes.tono&&g.attributes.tono.array,C=new Float32Array(n*3),U=new Float32Array(n*2);
  c_.set(col??0xffffff);const r=c_.r,gg=c_.g,b=c_.b;for(let i=0;i<n;i++){const k=tn?tn[i]:1;C[i*3]=r*k;C[i*3+1]=gg*k;C[i*3+2]=b*k}
  if(g.attributes.uv)U.set(g.attributes.uv.array);
  const key=(part||'')+'|'+mat;let e=G.get(key);if(!e)G.set(key,e={part:part||'',mat,L:[]});e.L.push([Float32Array.from(P),Float32Array.from(N),C,U])}
 function refleja(geo){const g=(geo.index?geo.toNonIndexed():geo.clone());for(const k of ['position','normal','uv']){const a=g.attributes[k];if(!a)continue;const s=a.itemSize,A=a.array;
   if(k!=='uv')for(let i=2;i<A.length;i+=3)A[i]=-A[i];for(let t=0;t<a.count;t+=3)for(let c=0;c<s;c++){const x=A[(t+1)*s+c];A[(t+1)*s+c]=A[(t+2)*s+c];A[(t+2)*s+c]=x}}
  g.userData=geo.userData;return g}
 // pon(geo,'M',color,{p:'di',m:Matrix4,dos:true}) — dos:true pone también la simétrica
 K.pon=(geo,mat,col,o={})=>{if(!geo)return;let g=geo;if(o.m){g=geo.clone().applyMatrix4(o.m);g.userData=geo.userData}if(!g.attributes.normal)g.computeVertexNormals();mete(g,mat,col,o.p);if(o.dos)mete(refleja(g),mat,col,o.p)};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 K.pos=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1));
 // malla de rejilla cerrada: se orienta sola hacia fuera por el signo del volumen
 K.malla=(P,I)=>{let v=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c])}
  if(v<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
 // curva suave por puntos de cualquier dimensión
 const cr=(p,t)=>{const n=p.length-1,f=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(f),u=f-i,a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n,i+2)];
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};K.cr=cr;
 // cuerpo por secciones a lo largo de x: [x, y, semiancho, alto arriba, alto abajo, exponente]
 K.punto=(s,a)=>{const e=2/(s[5]||2),c=cos(a),d=sin(a);return[s[0],s[1]+(d>0?s[3]:s[4])*sg(d)*Math.pow(abs(d),e),s[2]*sg(c)*Math.pow(abs(c),e)]};
 K.cuerpo=(S,o={})=>{S=S.map(s=>s.length<6?[...s,2.4]:s);const n=seg((S.length-1)*(o.n||7),6),m=seg(o.m||28,10),P=[],I=[];
  for(let i=0;i<=n;i++){const s=cr(S,i/n);s[2]=Math.max(.0005,s[2]);s[3]=Math.max(.0005,s[3]);s[4]=Math.max(.0005,s[4]);for(let j=0;j<m;j++)P.push(...K.punto(s,j/m*2*PI+.001))}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  for(const i of[0,n]){const s=cr(S,i/n),k=P.length/3;P.push(s[0],s[1],0);for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;i?I.push(k,a,b):I.push(k,b,a)}}
  return K.malla(P,I)};
 // tira pegada a un cuerpo por secciones (franjas y calcas): t0..t1 a lo largo, a0..a1 alrededor
 K.pegado=(S,t0,t1,a0,a1,o={})=>{S=S.map(s=>s.length<6?[...s,2.4]:s);const nu=seg(16,4),nv=seg(8,3),d=o.d??.003,P=[],U=[],I=[],[u0,v0,u1,v1]=o.uv||[0,0,1,1];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const t=t0+(t1-t0)*i/nu,a=a0+(a1-a0)*j/nv,s=cr(S,t),p=K.punto(s,a),L=Math.hypot(p[1]-s[1],p[2])||1;P.push(p[0],p[1]+(p[1]-s[1])/L*d,p[2]+p[2]/L*d);U.push(u0+(u1-u0)*i/nu,v0+(v1-v0)*j/nv)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}
  // hacia fuera
  {const k=I[0]*3,l=I[1]*3,m=I[2]*3,A=V(P[k],P[k+1],P[k+2]),b=V(P[l],P[l+1],P[l+2]).sub(A),c=V(P[m],P[m+1],P[m+2]).sub(A),nn=b.cross(c),s=cr(S,t0);if(nn.y*(A.y-s[1])+nn.z*A.z<0)for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
 // plancha curva entre dos curvas de puntos [x,y,z], con abombado b y grosor g
 K.plancha=(A,B,o={})=>{const nu=seg(o.nu||18,5),nv=seg(o.nv||8,3),b=o.b||0,g=o.g||.006,P=[],I=[],pt=(u,v)=>{const p=cr(A,u),r=cr(B,u),k=b*sin(PI*v)*(o.plano?1:Math.min(1,4*u*(1-u)+.35));return V(p[0]+(r[0]-p[0])*v,p[1]+(r[1]-p[1])*v,p[2]+(r[2]-p[2])*v).add(V(...(o.hacia||[0,0,1])).multiplyScalar(k))};
  const R=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)R.push(pt(i/nu,j/nv));
  const w=nv+1,N=R.map((p,k)=>{const i=k/w|0,j=k%w,a=R[Math.min(nu,i+1)*w+j].clone().sub(R[Math.max(0,i-1)*w+j]),c=R[i*w+Math.min(nv,j+1)].clone().sub(R[i*w+Math.max(0,j-1)]);return a.cross(c).normalize()});
  // caras de fuera y de dentro con vértices propios y el canto aparte
  const T=R.length;for(const p of R)P.push(p.x,p.y,p.z);R.forEach((p,k)=>P.push(p.x-N[k].x*g,p.y-N[k].y*g,p.z-N[k].z*g));
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*w+j;I.push(a,a+w,a+1,a+1,a+w,a+w+1,T+a,T+a+1,T+a+w,T+a+1,T+a+w+1,T+a+w)}
  const bor=[];for(let i=0;i<nu;i++)bor.push(i*w);for(let j=0;j<nv;j++)bor.push(nu*w+j);for(let i=nu;i>0;i--)bor.push(i*w+nv);for(let j=nv;j>0;j--)bor.push(j);
  const z=P.length/3;for(const k of bor){const p=R[k],n=N[k];P.push(p.x,p.y,p.z,p.x-n.x*g,p.y-n.y*g,p.z-n.z*g)}
  for(let k=0;k<bor.length;k++){const a=z+k*2,c=z+((k+1)%bor.length)*2;I.push(a,c,a+1,c,c+1,a+1)}
  // canto orientado como el resto; uv = lugar en la plancha (lo usan los cristales en primera persona)
  const m=K.malla(P,I);{const U=new Float32Array(P.length/3*2),n=(q,k)=>{U[q*2]=(k/w|0)/nu;U[q*2+1]=(k%w)/nv};for(let k=0;k<T;k++){n(k,k);n(T+k,k)}bor.forEach((k,e)=>{n(z+e*2,k);n(z+e*2+1,k)});m.setAttribute('uv',new THREE.BufferAttribute(U,2))}return m};
 // barrido por un camino con radios [ancho z, grueso] en cada punto
 K.barrido=(C,W,o={})=>{const n=seg(o.n||(C.length-1)*6,3),m=seg(o.m||14,6),P=[],I=[],e=2/(o.e||2),Q=[];for(let i=0;i<=n;i++)Q.push(V(...cr(C,i/n)));
  for(let i=0;i<=n;i++){const t=Q[Math.min(n,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize(),b=V(0,0,1).addScaledVector(t,-t.z);if(b.lengthSq()<1e-4)b.set(1,0,0).addScaledVector(t,-t.x);b.normalize();const k=b.clone().cross(t),w=cr(W,i/n);
   for(let j=0;j<m;j++){const a=j/m*2*PI,c=cos(a),s=sin(a);const p=Q[i].clone().addScaledVector(b,w[0]*sg(c)*Math.pow(abs(c),e)).addScaledVector(k,w[1]*sg(s)*Math.pow(abs(s),e));P.push(p.x,p.y,p.z)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  for(const i of[0,n]){const k=P.length/3,p=Q[i];P.push(p.x,p.y,p.z);for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;i?I.push(k,a,b):I.push(k,b,a)}}
  return K.malla(P,I)};
 K.tubo=(C,r,o={})=>K.barrido(C,C.map(()=>[r,r]),{m:10,...o,n:o.n||(C.length>2?(C.length-1)*6:1)});
 K.cil=(a,b,r1,r2=r1,s=16)=>{const A=V(...a),d=V(...b).sub(A),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,seg(s,6));g.applyMatrix4(new THREE.Matrix4().compose(A.addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)));return g};
 // caja de cantos redondeados
 K.caja=(l,h,w,r=.006,m4)=>{const k=fino?4:1,g=new THREE.BoxGeometry(l,h,w,k,k,k);if(fino){const p=g.attributes.position,nn=g.attributes.normal,v=V(0,0,0),i2=V(0,0,0),H=V(l/2-r,h/2-r,w/2-r);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);
   const c=[[v.x,l],[v.y,h],[v.z,w]].map(([x,d],a)=>{const t=x/d*2,b=[H.x,H.y,H.z][a];return abs(t)>.9?sg(t)*(b+r):abs(t)>.4?sg(t)*b:t*b});v.set(...c);i2.set(Math.max(-H.x,Math.min(H.x,v.x)),Math.max(-H.y,Math.min(H.y,v.y)),Math.max(-H.z,Math.min(H.z,v.z)));const d=v.clone().sub(i2);if(d.lengthSq()>0){d.normalize();p.setXYZ(i,i2.x+d.x*r,i2.y+d.y*r,i2.z+d.z*r);nn.setXYZ(i,d.x,d.y,d.z)}}}
  if(m4)g.applyMatrix4(m4);return g};
 // torno alrededor del eje z: perfil [radio, z]
 K.torno=(pf,s=32,m4)=>{const g=new THREE.LatheGeometry(pf.map(p=>new THREE.Vector2(Math.max(1e-5,p[0]),p[1])),seg(s,10));g.rotateX(PI/2);
  // LatheGeometry: hacia fuera si el perfil sube; se corrige con el volumen
  const P=g.attributes.position.array,I=g.index.array;let v=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])-P[a+1]*(P[b]*P[c+2]-P[b+2]*P[c])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c])}
  if(v<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}const N=g.attributes.normal.array;for(let i=0;i<N.length;i++)N[i]=-N[i]}if(m4)g.applyMatrix4(m4);return g};
 // silueta en el plano xy con grueso en z (suave:true redondea la silueta)
 K.recorte=(pts,w,o={})=>{const S=new THREE.Shape();if(o.suave){const c=[...pts,pts[0]].map(p=>new THREE.Vector2(...p));S.setFromPoints(new THREE.SplineCurve(c).getPoints(seg(pts.length*4,pts.length*2)))}else S.setFromPoints(pts.map(p=>new THREE.Vector2(...p)));
  for(const h of o.huecos||[]){const H=new THREE.Path();H.absarc(h[0],h[1],h[2],0,2*PI,true);S.holes.push(H)}const b=fino?(o.b??.006):0;
  const g=new THREE.ExtrudeGeometry(S,{depth:Math.max(.001,w-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:o.cs||5,steps:1});g.translate(0,0,-(w-2*b)/2+(o.z||0));return g};
 K.V=V;return K}
const GOMA=0x151517,NEGRO=0x17181b,GRAF=0x34373d,ALU=0xb4b9c0,CROMO=0xeef1f5,ORO=0xc79a3a,ACERO=0x9a9da3;
// ================= piezas comunes =================
const alita=(K,y)=>K.plancha([[.64,y+.008,.17],[.60,y,.235],[.555,y-.008,.285]],[[.53,y+.022,.19],[.515,y+.014,.24],[.505,y+.004,.285]],{hacia:[0,1,0],b:.006,g:.008,nu:8,nv:5});
// ---- rueda: neumático con dibujo, aro, radios y discos. Centro en el eje (el grupo la coloca y la gira)
function rueda(K,p,R,w,rr,o){const {THREE,seg,fino}=K,o0={p};
 {const N=o.surcos||13,nu=fino?N*12:seg(48,16),nv=fino?18:6,P=[],I=[],C=[],rm=rr+(R-rr)*.4;
  for(let i=0;i<nu;i++)for(let j=0;j<=nv;j++){const a=-.28*PI+j/nv*1.56*PI,th=i/nu*2*PI;let z,r;if(a<0||a>PI){const t=a<0?-a:a-PI;z=(a<0?1:-1)*w/2*(1-.16*sin(t*1.8));r=rm-(rm-rr)*Math.min(1,t/(.28*PI))}else{z=w/2*cos(a);r=rm+(R-rm)*Math.pow(sin(a),.8)}
   let c=1;if(fino&&a>.12*PI&&a<.88*PI){const u=abs(z)/w*2,f=((i/12+u*(o.taco?0:.85)*(z>0?1:-1)*.7+(o.taco&&z>0?.5:0))%1+1)%1;const s=o.taco?(f<.3||u<.09):(f<.17&&u>.12&&u<.86);if(s){r-=o.taco?.009:.006;c=.3}}else if(a<0||a>PI)c=.85;
   P.push(r*cos(th),r*sin(th),z);C.push(c)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=((i+1)%nu)*(nv+1)+j;I.push(a,b,a+1,a+1,b,b+1)}
  const g=K.malla(P,I);g.setAttribute('tono',new THREE.Float32BufferAttribute(C,1));K.pon(g,'N',0x1c1c1f,o0)}
 if(o.banda)for(const s of[1,-1])K.pon(new THREE.TorusGeometry(rr+(R-rr)*.36,.014,6,seg(44,16)),'N',0xe9e6da,{p,m:K.pos(0,0,s*w*.455)});
 const zl=w*.40;
 K.pon(K.torno([[rr+.006,-zl],[rr+.008,-zl+.008],[rr-.012,-zl+.02],[rr-.022,-zl*.4],[rr-.022,zl*.4],[rr-.012,zl-.02],[rr+.008,zl-.008],[rr+.006,zl],[rr-.004,zl],[rr-.03,zl*.45],[rr-.03,-zl*.45],[rr-.004,-zl],[rr+.006,-zl]],48),'M',o.col,o0);
 if(o.filo)for(const s of[1,-1])K.pon(new THREE.TorusGeometry(rr+.004,.0028,5,seg(56,20)),'L',o.filo,{p,m:K.pos(0,0,s*(zl+.001))});
 // buje
 K.pon(K.torno([[.012,-.07],[.03,-.07],[.034,-.05],[.045,-.045],[.045,.045],[.034,.05],[.03,.07],[.012,.07]],24),'M',o.buje||GRAF,o0);
 K.pon(K.cil([0,0,-.09],[0,0,.09],.011,.011,12),'M',ACERO,o0);
 if(o.cables){const n=fino?o.cables:Math.round(o.cables/2);for(let k=0;k<n;k++){const s=k%2?1:-1,a=k/n*2*PI,b=a+(k%4<2?.42:-.42);K.pon(K.cil([.043*cos(a),.043*sin(a),s*.04],[(rr-.02)*cos(b),(rr-.02)*sin(b),s*.008],.0022,.0022,5),'M',o.colR||CROMO,o0)}}
 else{const n=o.radios||5;for(let k=0;k<n;k++){const a=k/n*2*PI,f=(r,d,z)=>[r*cos(a+d),r*sin(a+d),z],e=2.6;
   if(o.y){for(const s of[1,-1])K.pon(K.barrido([f(.035,s*.25,.0),f(rr*.5,s*.085,.0),f(rr-.02,s*.24,0)],[[.026,.011],[.016,.0085],[.02,.0085]],{e,m:10,n:6}),'M',o.col,o0)}
   else K.pon(K.barrido([f(.035,0,0),f(rr*.55,.06,0),f(rr-.02,0,0)],[[.03,.024],[.018,.014],[.024,.02]],{e,m:10,n:6}),'M',o.col,o0)}}
 // discos: ondulados, con taladros y araña
 for(const[z,rd]of o.discos||[]){const n=72,pts=[];for(let i=0;i<n;i++){const a=i/n*2*PI,r=rd+(o.onda===false?0:.0032*cos(a*9));pts.push([r*cos(a),r*sin(a)])}
  const H=[];if(fino)for(let k=0;k<18;k++)for(let j=0;j<3;j++){const a=(k+j*.33)/18*2*PI,r=rd-.012-j*.012;H.push([r*cos(a),r*sin(a),.0034])}H.push([0,0,rd-.048]);
  K.pon(K.recorte(pts,.0048,{huecos:H,b:0,cs:3}),'M',0xa7a9ad,{p,m:K.pos(0,0,z)});
  for(let k=0;k<6;k++){const a=k/6*2*PI;K.pon(K.barrido([[.035*cos(a),.035*sin(a),z],[(rd-.043)*cos(a+.18),(rd-.043)*sin(a+.18),z]],[[.004,.012],[.004,.009]],{n:1,m:6}),'M',o.arana||NEGRO,o0);K.pon(K.cil([(rd-.046)*cos(a+.18),(rd-.046)*sin(a+.18),z-.005],[(rd-.046)*cos(a+.18),(rd-.046)*sin(a+.18),z+.005],.0065,.0065,8),'M',CROMO,o0)}}
 // corona dentada
 if(o.corona){const[z,rc]=o.corona,n=fino?40:14,pts=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*2*PI,r=rc+(i%2?.005:-.003);pts.push([r*cos(a),r*sin(a)])}const H=[[0,0,.04]];for(let k=0;k<6;k++)H.push([(rc-.028)*cos(k*PI/3),(rc-.028)*sin(k*PI/3),.013]);K.pon(K.recorte(pts,.006,{huecos:H,b:0,cs:4}),'M',o.colC||ACERO,{p,m:K.pos(0,0,z)})}
 // válvula
 K.pon(K.cil([rr-.03,.004,0],[rr-.055,.004,0],.004,.003,6),'M',NEGRO,o0)}
// ---- pinza de freno con pistones y latiguillo
function pinza(K,x,y,z,ang,col,p,s=1){const m=K.pos(x,y,z,0,0,ang),q=(g,mt,c,m2)=>K.pon(g.applyMatrix4(m2||K.pos(0,0,0)).applyMatrix4(m),mt,c,{p});
 q(K.caja(.125,.058,.05,.013),'L',col);q(K.caja(.045,.022,.054,.005),'M',GRAF);for(const d of[-.027,.027])q(K.cil([d*1.35,0,-.02*s],[d*1.35,0,.029*s],.014,.012,14),'M',ALU);}
// ---- guardabarros curvo alrededor de una rueda
function guarda(K,x,y,R,w,a0,a1,mat,col,p,o={}){const n=7,A=[],B=[],cx=[];for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1),k=1-(o.punta||.25)*Math.pow(abs(i/(n-1)*2-1),3);A.push([x+R*cos(a),y+R*sin(a),w*k]);B.push([x+R*cos(a),y+R*sin(a),-w*k])}
 // el lomo sube en arco y los lados bajan
 const {seg}=K,nu=seg(26,8),nv=seg(12,5),P=[],I=[],W=nv+1,g=.004;
 for(const e of[0,g])for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv*2-1,a=a0+(a1-a0)*u,k=1-(o.punta??.25)*Math.pow(abs(u*2-1),3),f=(o.caida??.35)*w,r=R+f*(1-Math.pow(abs(v),2.6))-(o.falda||0)*Math.pow(abs(v),8)-e;P.push(x+r*cos(a),y+r*sin(a),v*(w-e)*k)}
 const T=(nu+1)*W;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*W+j;I.push(a,a+W,a+1,a+1,a+W,a+W+1,T+a,T+a+1,T+a+W,T+a+1,T+a+W+1,T+a+W)}
 for(let i=0;i<nu;i++){for(const j of[0,nv]){const a=i*W+j,b=a+W;j?I.push(a,b,T+a,b,T+b,T+a):I.push(a,T+a,b,b,T+a,T+b)}}for(let j=0;j<nv;j++)for(const i of[0,nu]){const a=i*W+j,b=a+1;i?I.push(a,T+a,b,b,T+a,T+b):I.push(a,b,T+a,b,T+b,T+a)}
 K.pon(K.malla(P,I),mat,col,{p})}
// ---- horquilla: botellas, barras, tijas y pinzas radiales. Devuelve el eje de dirección
function horquilla(K,xF,R,xT,yT,z,o){const ax=[xF-xT,R-yT],L=Math.hypot(...ax),u=[ax[0]/L,ax[1]/L],n=[-u[1],u[0]],av=o.avance??.035,e=(t,d=0)=>[xT+u[0]*t+n[0]*d,yT+u[1]*t+n[1]*d];
 // las barras van por delante del eje de dirección lo justo para el avance; la rueda queda en su sitio
 const P=(t,s)=>[...e(t),s*z];
 for(const s of[1,-1]){const c=o.inv!==false;
  K.pon(K.cil(P(-.02,s),P(L*.56,s),c?.029:.021,c?.029:.021,20),'M',o.col,{p:'di'});if(c)K.pon(K.cil(P(L*.56,s),P(L*.6,s),.031,.026,20),'M',NEGRO,{p:'di'});
  K.pon(K.cil(P(L*.5,s),P(L*.9,s),c?.0205:.03,c?.0205:.03,18),'M',c?0xd9dde2:o.col2||ALU,{p:'di'});
  K.pon(K.cil(P(-.045,s),P(-.02,s),.014,.02,14),'M',o.tapa||ORO,{p:'di'});
  K.pon(K.recorte([e(L*.84,-.026),e(L*.84,.026),e(L+.02,.032),e(L+.036,0),e(L+.02,-.03)],.036,{b:.007}),'M',o.pie||GRAF,{p:'di',m:K.pos(0,0,s*z)});
  K.pon(K.cil([xF,R,s*z],[xF,R,s*(z+.026)],.017,.015,8),'M',CROMO,{p:'di'});
  if(o.pinzas!=null&&(s>0||!o.una)){const a=o.ang??2.45,rp=o.rd-.02;pinza(K,xF+rp*cos(a),R+rp*sin(a),s*(o.zd),a+PI/2,o.pinzas,'di',s);
   if(K.fino)K.pon(K.tubo([[xF+rp*cos(a)-.02,R+rp*sin(a)+.03,s*(z-.01)],[...e(L*.45,.05),s*(z-.02)],[...e(.02,.03),s*.03]],.0042,{m:6,n:12}),'N',0x222327,{p:'di'})}}
 for(const t of[.0,.17]){const a=e(t,0),b=e(t,.052);K.pon(K.caja(.06,.026,z*2+.074,.01,K.pos((a[0]*.7+b[0]*.3),(a[1]*.7+b[1]*.3),0,0,0,Math.atan2(u[1],u[0])+PI/2)),'M',t?NEGRO:(o.tija||GRAF),{p:'di'})}
 K.pon(K.cil([...e(-.02,.045),0],[...e(.21,.045),0],.026,.026,16),'M',GRAF,{});
 K.eje={x:e(.1,.045)[0],y:e(.1,.045)[1],a:Math.atan2(-u[0],-u[1])};return e}
// ---- cuerpo de mandos: manillar, puños, manetas, bombín, retrovisores, piñas de botones
function mandos(K,H,o={}){const {fino}=K,D={p:'di'};
 // H: camino de medio manillar desde el centro hasta la punta [x,y,z]
 const n=H.length,a=H[n-2],b=H[n-1],t=(k,dx=0,dy=0)=>[a[0]+(b[0]-a[0])*k+dx,a[1]+(b[1]-a[1])*k+dy,a[2]+(b[2]-a[2])*k];
 K.pon(K.tubo(H,o.r||.0125,{m:12}),'M',o.col||NEGRO,{...D,dos:1});
 // en primera persona (motopov.js) los puños, manetas, piñas y manos van aparte, con más detalle y movimiento
 K.man={a,b,r:o.r||.0125,col:o.col||NEGRO,maneta:o.maneta,contra:o.contra||ALU};const pv=K.pov;
 if(!pv)K.pon(K.barrido([t(.12),t(.2),t(.9),t(.97)],[[.0175,.0175],[.0165,.0165],[.0165,.0165],[.019,.019]],{n:9,m:14}),'N',0x1b1b1d,{...D,dos:1});
 K.pon(K.cil(t(.97),t(1.09),.016,.013,14),'M',o.contra||ALU,{...D,dos:1});
 if(!pv)K.pon(K.caja(.034,.04,.05,.01).applyMatrix4(K.pos(...t(-.02,.004,.002))),'N',0x202124,{...D,dos:1});
 if(fino&&!pv){K.pon(K.caja(.006,.008,.012,.002).applyMatrix4(K.pos(...t(-.02,-.016,.01))),'L',0xc42a1c,{...D});K.pon(K.caja(.006,.008,.012,.002).applyMatrix4(K.pos(...t(-.02,-.016,-.006))),'L',0xd8d8d2,{...D,dos:1})}
 if(!pv)K.pon(K.barrido([t(-.02,.04,.004),t(.3,.062,-.004),t(.75,.058,-.012),t(.98,.045,-.016)],[[.004,.008],[.004,.009],[.004,.007],[.006,.006]],{m:8,n:10}),'M',o.maneta||0x2a2c31,{...D,dos:1});
 if(!pv)K.pon(K.cil(t(-.1,.035,.0),t(-.1,.035,.045),.016,.016,14),'N',0x33343a,D);if(!pv)K.pon(K.cil(t(-.1,.035,.045),t(-.1,.035,.052),.017,.017,14),'M',NEGRO,D);
 if(o.espejo){const[x,y,z]=o.espejo,s=t(-.12);K.esp={x,y,z,ry:.18,rz:.06,dx:o.redondo?-.0105:-.0075,w:o.redondo?.047:.061,h:o.redondo?.047:.032,p:'di'};K.pon(K.tubo([s,[s[0]*.6+x*.4+.02,s[1]*.4+y*.6,s[2]*.6+z*.4],[x+.012,y-.02,z-.03],[x+.012,y,z]],.0055,{m:7,n:10}),'M',o.colE||NEGRO,{...D,dos:1});
  const E=o.redondo?K.torno([[.001,-.02],[.03,-.016],[.05,-.004],[.053,.006],[.05,.008]],26):K.cuerpo([[-.004,0,.066,.036,.034,3],[.006,0,.07,.04,.036,3],[.022,0,.045,.024,.022,2.5],[.03,0,.01,.006,.006]],{n:3,m:24});
  if(o.redondo){E.rotateY(PI/2);E.rotateY(PI)}K.pon(E,o.redondo?'M':'N',o.redondo?CROMO:0x1b1c1f,{...D,m:K.pos(x,y,z,0,.18,.06),dos:1});
  const c=o.redondo?new K.THREE.CircleGeometry(.048,K.seg(24,10)):new K.THREE.CircleGeometry(1,K.seg(24,10));if(!o.redondo)c.scale(.062,.033,1);c.rotateY(-PI/2);K.pon(c,'M',0xffffff,{...D,m:K.pos(x-(o.redondo?.009:.006),y,z,0,.18,.06),dos:1})}
 if(fino)for(const s of[1,-1])K.pon(K.tubo([[t(-.12)[0]+.03,t(-.12)[1],s*t(-.12)[2]],[b[0]+.11,b[1]-.04,s*.13],[b[0]+.05,b[1]-.2,s*.05]],.0045,{m:6,n:10}),'N',0x1c1c1f,D)}
// ---- intermitente afilado
const inter=(K,x,y,z,p,rot=0)=>{K.pon(K.barrido([[x,y,z-.05],[x-.004,y,z-.02]],[[.005,.005],[.007,.006]],{n:1,m:7}),'N',NEGRO,{p,dos:1});K.pon(K.cuerpo([[-.034,0,.004,.004,.004],[-.012,0,.012,.011,.011],[.014,0,.013,.012,.012],[.026,0,.004,.004,.004]],{n:3,m:12}),'L',0xe8760f,{p,m:K.pos(x,y,z-.008,0,rot,0),dos:1})};
// ---- calca plana: [x,y,z], ancho, alto, giros y trozo de la textura
const UV={nom:[0,.75,1,1],mat:[0,.5,.5,.75],cua:[.5,.5,1,.75],num:[0,0,.5,.5],gt:[.5,.25,1,.5]};
function calca(K,w,h,m,uv,p){const g=new K.THREE.PlaneGeometry(w,h),U=g.attributes.uv.array,[a,b,c,d]=UV[uv];for(let i=0;i<U.length;i+=2){U[i]=a+U[i]*(c-a);U[i+1]=b+U[i+1]*(d-b)}g.applyMatrix4(m);K.pon(g,'A',0xffffff,{p})}
function calcaEn(K,S,t0,t1,a0,a1,uv,p){const[a,b,c,d]=UV[uv];
 // a la derecha se lee hacia delante; a la izquierda, hacia atrás
 K.pon(K.pegado(S,t0,t1,a0,a1,{uv:S[0][0]>S[S.length-1][0]?[a,b,c,d]:[c,b,a,d]}),'A',0xffffff,{p});
 K.pon(K.pegado(S,t0,t1,PI-a0,PI-a1,{uv:S[0][0]>S[S.length-1][0]?[c,b,a,d]:[a,b,c,d]}),'A',0xffffff,{p})}
// ---- basculante, cadena y amortiguador
function basculante(K,xR,R,xP,yP,o){const col=o.col||ALU,z=o.z||.105;
 K.pon(K.barrido([[xP+.03,yP,z-.02],[xP-.12,yP-.005,z],[(xP+xR)/2-.05,(yP+R)/2+.01,z+.004],[xR+.04,R,z+.004],[xR-.05,R,z+.004]],[[.016,.045],[.017,.042],[.015,.034],[.014,.028],[.012,.02]],{e:3.4,m:16,n:16}),'M',col,{dos:!o.mono});
 K.pon(K.caja(.09,.07,z*2-.02,.016,K.pos(xP-.12,yP-.004,0)),'M',col);
 for(const s of o.mono?[1]:[1,-1]){K.pon(K.cil([xR,R,s*(z+.012)],[xR,R,s*(z+.03)],.02,.017,8),'M',CROMO);K.pon(K.caja(.03,.03,.01,.003,K.pos(xR-.052,R,s*(z+.01))),'M',ALU)}
 K.pon(K.cil([xP,yP,-z-.02],[xP,yP,z+.02],.017,.017,12),'M',CROMO)}
function cadena(K,xR,R,rc,xS,yS,rs,z,col=0x8c7a4a){const d=Math.hypot(xR-xS,R-yS),b=Math.atan2(R-yS,xR-xS),L=[];
 const f=Math.acos((rs-rc)/d),A=[[xS+rs*cos(b-f),yS+rs*sin(b-f)],[xR+rc*cos(b-f),R+rc*sin(b-f)]],B=[[xR+rc*cos(b+f),R+rc*sin(b+f)],[xS+rs*cos(b+f),yS+rs*sin(b+f)]];
 const linea=(P,Q)=>{const n=K.fino?Math.round(Math.hypot(Q[0]-P[0],Q[1]-P[1])/.017):1,a=Math.atan2(Q[1]-P[1],Q[0]-P[0]),l=Math.hypot(Q[0]-P[0],Q[1]-P[1])/n;for(let i=0;i<n;i++){const t=(i+.5)/n;L.push([P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t,a,l,i])}};linea(...A);linea(...B);
 for(const[c,r,a0,a1]of[[[xR,R],rc,b-f,b+f],[[xS,yS],rs,b+f,b-f+2*PI]]){const n=K.fino?Math.max(3,Math.round(abs(a1-a0)*r/.017)):4;for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+.5)/n;L.push([c[0]+r*cos(a),c[1]+r*sin(a),a+PI/2,abs(a1-a0)*r/n,i])}}
 for(const[x,y,a,l,i]of L)K.pon(new K.THREE.BoxGeometry(l*(i%2?1.05:.8),.0105,i%2?.013:.009),'M',i%2?col:0x55504a,{m:K.pos(x,y,z,0,0,a)})}
function muelle(K,a,b,r,col,o={}){const A=K.V(...a),D=K.V(...b).sub(A),L=D.length(),q=new K.THREE.Quaternion().setFromUnitVectors(K.V(0,1,0),D.clone().normalize()),n=o.vueltas||7,pts=[],m=K.fino?n*10:n*5;
 for(let i=0;i<=m;i++){const t=i/m,w=t*n*2*PI;const v=K.V(r*cos(w),L*(.2+.62*t),r*sin(w)).applyQuaternion(q).add(A);pts.push(v)}
 K.pon(new K.THREE.TubeGeometry(new K.THREE.CatmullRomCurve3(pts),m,o.g||.0062,K.fino?6:4),'L',col);const P=t=>A.clone().addScaledVector(D,t).toArray();
 K.pon(K.cil(P(0),P(1),.01,.01,10),'M',CROMO);K.pon(K.cil(P(.5),P(.98),r*.55,r*.55,14),'M',o.cuerpo||GRAF);for(const t of[.17,.83])K.pon(K.cil(P(t),P(t+.025),r*1.2,r*1.2,18),'M',NEGRO)}
// ---- tapa redonda de motor con tornillos
function tapa(K,x,y,z,r,g,col,o={}){const s=sg(z);K.pon(K.torno([[.001,g],[r*.55,g],[r*.72,g*.86],[r*.8,g*.5],[r*.97,g*.38],[r,0],[r,-.03]],o.n||32,K.pos(x,y,z,s>0?0:PI)),o.mat||'M',col);
 if(K.fino)for(let k=0;k<(o.t||8);k++){const a=(k+.5)/(o.t||8)*2*PI;K.pon(K.cil([x+r*.9*cos(a),y+r*.9*sin(a),z],[x+r*.9*cos(a),y+r*.9*sin(a),z+s*(g*.45+.006)],.0055,.0055,6),'M',CROMO)}
 if(o.centro)K.pon(K.torno([[.001,.004],[r*.36,.004],[r*.4,0]],20,K.pos(x,y,z+s*g,s>0?0:PI)),'L',o.centro)}
// ---- motor de cuatro cilindros en línea: cárter, bloque con aletas, culata, tapas, colectores y silenciador
function motor4(K,o={}){const c=o.col||0x2d3036,c2=o.tapa||0x3f434a;
 K.pon(K.recorte([[.2,.32],[.27,.40],[.25,.50],[.05,.56],[-.14,.55],[-.21,.47],[-.18,.34],[-.05,.27],[.12,.27]],.30,{b:.014}),'M',c);
 K.pon(K.recorte([[-.1,.235],[.16,.235],[.13,.3],[-.08,.3]],.2,{b:.012}),'M',c);
 const inc=-.36,B=(t,g,w,col,mt='M')=>K.pon(K.caja(g[0],g[1],w,.008,K.pos(.155+sin(-inc)*t,.5+cos(inc)*t,0,0,0,inc)),mt,col);
 B(.075,[.15,.15],.34,c);if(K.fino)for(let k=0;k<7;k++)B(.022+k*.018,[.178,.006],.365,ACERO);
 B(.185,[.17,.08],.38,c2);B(.24,[.15,.05],.36,o.culata||c);
 if(K.fino)for(const z of[-.13,-.045,.045,.13])K.pon(K.cil([.24,.735,z],[.25,.765,z],.012,.01,8),'N',0x15161a);
 tapa(K,.12,.43,.148,.09,.035,c2,{centro:o.vivo});tapa(K,-.03,.41,.148,.105,.045,c2,{t:10});tapa(K,.13,.43,-.148,.088,.04,c2,{centro:o.vivo});tapa(K,-.11,.43,-.148,.055,.03,c2,{t:5});
 // palanca de cambio, freno y estriberas
 estribos(K,-.2,.36,.19,o);
 // colectores: cuatro tubos que bajan y se juntan
 if(o.escape!==false){const ce=o.colector||0xa58b6a;[-.13,-.045,.045,.13].forEach((z,k)=>K.pon(K.tubo([[.275,.61,z],[.335,.585,z],[.355,.48,z*.98],[.33,.34,z*.85],[.24,.22,z*.55+.01],[.08,.185,z*.35+.02],[-.08,.185,.03+z*.15]],.0185,{m:12,n:20}),'M',ce));
  K.pon(K.cuerpo([[-.05,.185,.05,.03,.03,2.4],[-.12,.185,.085,.045,.04,3],[-.26,.19,.085,.045,.04,3],[-.33,.2,.04,.03,.03,2.4]],{n:4}),'M',0x4a4b50)}
 // radiador con marco, aletas y ventiladores
 if(o.radiador!==false){const rx=o.rx||.405,m=(x,y=0)=>K.pos(rx+x,.585+y,0,0,0,.16);K.pon(K.caja(.03,.29,.33,.008,m(0)),'M',0x1e2024);if(K.fino)for(let k=0;k<24;k++)K.pon(new K.THREE.BoxGeometry(.004,.0035,.29),'M',0x6b7078,{m:m(.0155,-.125+k*.0109)});for(const s of[1,-1])K.pon(K.caja(.034,.28,.022,.006,K.pos(rx,.585,s*.17,0,0,.16)),'N',0x24262a)}}
function estribos(K,x,y,z,o={}){K.pon(K.recorte([[x+.05,y+.13],[x+.08,y+.1],[x+.02,y-.01],[x-.03,y-.01],[x-.02,y+.06],[x+.01,y+.13]],.012,{b:.003}),'M',o.est||ALU,{m:K.pos(0,0,z-.045),dos:1});
 K.pon(K.cil([x,y,z-.04],[x-.005,y,z+.06],.0095,.0085,10),'M',GRAF,{dos:1});K.pon(K.recorte([[x-.05,y+.1],[x+.01,y+.1],[x+.0,y+.03],[x-.04,y+.02]],.005,{b:.001}),'M',0x26282c,{m:K.pos(0,0,z-.05),dos:1});
 K.pon(K.tubo([[x+.01,y-.004,z-.03],[x+.08,y-.02,z-.02],[x+.15,y-.012,z-.01],[x+.155,y-.012,z+.03]],.006,{m:7,n:8}),'M',ALU,{dos:1})}
function silencioso(K,C,W,o={}){// camino con radios: cuerpo del silenciador con boca y abrazadera
 K.pon(K.barrido(C,W,{e:o.e||2.6,m:22,n:14}),o.mat||'M',o.col||0x54575d);const n=C.length,a=C[n-2],b=C[n-1],d=K.V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),w=W[n-1],P=t=>[b[0]+d.x*t,b[1]+d.y*t,b[2]+d.z*t];
 const r=o.boca||Math.min(...w)*.62;K.pon(K.cil(P(-.02),P(.012),r*1.18,r*1.12,20),'M',o.colB||CROMO);K.pon(K.cil(P(-.01),P(.0145),r*.88,r*.88,18),'N',0x050506)}
// ---- soporte de matrícula con luz y aletín
function matricula(K,x,y,o={}){K.pon(K.barrido([o.de||[x+.17,y+.16,0],[x+.09,y+.13,0],[x+.015,y+.05,0]],[[.03,.012],[.022,.008],[.05,.006]],{e:3,m:10,n:8}),'N',0x191a1d);K.pon(K.caja(.005,.125,.175,.002,K.pos(x,y,0,0,0,-.3)),'N',0x191a1d);
 calca(K,.165,.115,K.pos(x-.005,y,0,0,-PI/2,0).premultiply(K.pos(0,0,0)).multiply(new K.THREE.Matrix4().makeRotationX(.3)),'mat','');K.pon(K.caja(.012,.012,.05,.003,K.pos(x+.014,y+.07,0)),'N',0x111214);if(o.inter!==false)inter(K,x+.06,y+.085,.14,'',PI)}
// ---- cuadro digital: caja, pantalla y visera
function cuadro(K,x,y,inc,w=.15,h=.085,p='di'){const m=K.pos(x,y,0,0,0,inc);K.cua={m,w,h,p};if(K.pov)return;K.pon(K.caja(h+.018,.024,w+.018,.008).applyMatrix4(m),'N',0x141518,{p});const g=new K.THREE.PlaneGeometry(w,h),U=g.attributes.uv.array,[a,b,c,d]=UV.cua;for(let i=0;i<U.length;i+=2){U[i]=a+U[i]*(c-a);U[i+1]=b+U[i+1]*(d-b)}
 g.rotateX(-PI/2);g.rotateY(-PI/2);g.translate(0,.0132,0);g.applyMatrix4(m);K.pon(g,'A',0xffffff,{p})}
// ================= motorista =================
// cadera, hombro, mano, rodilla y tobillo en metros (z derecha); casco del color de la moto
function piloto(K,o){const p='pi',{hip,hom,mano,rod,tob}=o,D={p,dos:1},DP=K.pov?{p:'pb',dos:1}:D,ch=o.chaq??0xa32a1e,ch2=o.chaq2??0x1d1e22,pa=o.pant??0x27395a,bota=0x1b1a1a,sc=K.fino;
 const mez=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),sum=(a,...d)=>a.map((v,i)=>v+(d[i]||0));
 // tronco: de la pelvis al cuello siguiendo la espalda
 const v=[hom[0]-hip[0],hom[1]-hip[1]],L=Math.hypot(...v),t=[v[0]/L,v[1]/L],n=[-t[1],t[0]],E=(k,d=0)=>[hip[0]+v[0]*k+n[0]*d,hip[1]+v[1]*k+n[1]*d,0],j=o.joroba??.035;
 K.pon(K.barrido([E(-.2),E(-.08,.005),E(.12,.0),E(.3,j*.6),E(.55,j),E(.8,j*.8),E(1,j*.35),E(1.1,.01),E(1.18,0)],[[.07,.05],[.155,.115],[.165,.118],[.155,.108],[.178,.118],[.202,.122],[.185,.1],[.10,.075],[.06,.055]],{m:26,n:30,e:2.3}),'N',ch,{p});
 // pantalón en la cadera
 K.pon(K.barrido([E(-.23,.0),E(-.1,.004),E(.06,0)],[[.09,.07],[.168,.125],[.168,.122]],{m:24,n:8,e:2.3}),'N',pa,{p});
 K.pon(K.barrido([E(.05,0),E(.095,0)],[[.171,.125],[.171,.125]],{m:24,n:2,e:2.3}),'N',0x121214,{p});
 // paneles de la espalda, franja del pecho y protector
 if(sc){K.pon(K.barrido([E(.3,.105+j*.6),E(.6,.122+j*.95),E(.9,.09+j*.6)],[[.05,.012],[.065,.014],[.035,.01]],{m:12,n:10,e:3}),'N',ch2,{p});
  K.pon(K.barrido([E(.62,j),E(.7,j*.9)],[[.194,.124],[.2,.1255]],{m:26,n:3,e:2.3}),'N',0xd9d6cd,{p})}
 // cuello
 K.pon(K.barrido([E(1.06,.01),E(1.2,.0)],[[.074,.07],[.066,.064]],{m:18,n:2}),'N',ch2,{p});
 // brazos
 const H=[...hom.slice(0,2),.185],co=o.codo||sum(mez(H,mano,.5),-.035,-.075,.075);K.pose={H,co,mano,hip,rod,ch,ch2,cab:o.cabeza||[hom[0]+t[0]*.13+.035,hom[1]+t[1]*.13+.045]};
 {const g=new K.THREE.SphereGeometry(.072,K.seg(16,8),K.seg(12,6));g.scale(1,.92,1);K.pon(g,'N',ch,{...D,m:K.pos(H[0]+n[0]*j*.3,H[1]-.02,H[2]-.012)})}
 const hs=sum(H,-.02*t[0]+n[0]*j*.4,-.03*t[1]+n[1]*j*.4,-.03);
 K.pon(K.barrido([hs,mez(H,co,.2),mez(H,co,.6),co],[[.062,.066],[.066,.07],[.056,.058],[.05,.052]],{m:16,n:12}),'N',ch,D);
 K.pon(K.barrido([mez(H,co,.93),mez(co,mano,.05),mez(co,mano,.35),mez(co,mano,.72)],[[.046,.048],[.052,.054],[.05,.052],[.038,.04]],{m:16,n:10}),'N',ch,D);
 {const g=new K.THREE.SphereGeometry(.052,K.seg(14,7),K.seg(10,5));g.scale(1,1.02,1);K.pon(g,'N',ch,{...D,m:K.pos(...co)})}
 if(sc){const g=new K.THREE.SphereGeometry(.062,16,10,0,2*PI,0,PI*.42);g.scale(1.1,1.02,1);K.pon(g,'N',ch2,{...D,m:K.pos(H[0]+n[0]*.012,H[1]+.002,H[2]+.016,.75,0,0)});K.pon(K.barrido([mez(co,mano,.3),mez(co,mano,.36)],[[.053,.055],[.052,.054]],{m:16,n:2}),'N',ch2,D)}
 // guantes cerrados en el puño: manguito, dorso, dedos y nudillera (giran con el manillar)
 const G={p:'pm',dos:1},w0=mez(co,mano,.68),dir=K.V(mano[0]-co[0],mano[1]-co[1],mano[2]-co[2]).normalize();
 K.pon(K.barrido([w0,mez(co,mano,.8),mez(co,mano,.93)],[[.046,.047],[.041,.042],[.036,.034]],{m:16,n:6}),'N',0x1c1c1f,G);
 K.pon(K.cuerpo([[-.045,0,.034,.02,.02],[-.01,.004,.046,.024,.022],[.03,.0,.045,.022,.022],[.046,-.008,.036,.014,.016]],{n:3,m:16}),'N',0x222225,{...G,m:K.pos(mano[0]-.006,mano[1]+.018,mano[2],0,0,Math.atan2(dir.y,dir.x)*.55)});
 if(sc)for(let k=0;k<4;k++){const z=mano[2]-.033+k*.022;K.pon(K.tubo([[mano[0]+.026,mano[1]+.022,z],[mano[0]+.043,mano[1]+.004,z],[mano[0]+.03,mano[1]-.022,z],[mano[0]+.004,mano[1]-.024,z]],.0105,{m:8,n:8}),'N',0x1a1a1d,G);
  K.pon(K.caja(.018,.01,.017,.004,K.pos(mano[0]+.02,mano[1]+.036,z,0,0,-.4)),'N',0x45464c,G)}
 // piernas
 const C=[hip[0]+.015,hip[1]-.015,.085];
 K.pon(K.barrido([sum(C,-.04,0,-.01),mez(C,rod,.15),mez(C,rod,.5),mez(C,rod,.88),rod],[[.085,.09],[.09,.1],[.078,.088],[.06,.066],[.055,.06]],{m:18,n:16}),'N',pa,DP);
 K.pon(K.barrido([sum(rod,.004,.012,0),mez(rod,tob,.12),mez(rod,tob,.4),mez(rod,tob,.75)],[[.054,.056],[.06,.064],[.058,.066],[.046,.05]],{m:18,n:12}),'N',pa,DP);
 {const g=new K.THREE.SphereGeometry(.06,K.seg(14,7),K.seg(10,5));K.pon(g,'N',pa,{...DP,m:K.pos(...rod)});if(sc){const q=new K.THREE.SphereGeometry(.05,14,10);q.scale(.8,1.2,.95);K.pon(q,'N',0x1d2633,{...DP,m:K.pos(rod[0]+.024,rod[1]-.004,rod[2]+.006,0,0,.3)})}}
 // botas: caña, empeine, suela y hebillas
 const pie=o.pie??-.12,b=(x,y)=>[tob[0]+x*cos(pie)-y*sin(pie),tob[1]+x*sin(pie)+y*cos(pie),tob[2]];
 K.pon(K.barrido([mez(rod,tob,.5),mez(rod,tob,.75),mez(rod,tob,.97)],[[.056,.062],[.053,.057],[.045,.05]],{m:18,n:7}),'N',bota,DP);
 K.pon(K.barrido([b(-.055,-.02),b(-.02,-.025),b(.06,-.03),b(.13,-.045),b(.185,-.055)],[[.03,.03],[.043,.047],[.045,.038],[.045,.028],[.024,.014]],{m:18,n:14,e:2.4}),'N',bota,DP);
 K.pon(K.barrido([b(-.07,-.072),b(0,-.074),b(.1,-.074),b(.19,-.066)],[[.032,.01],[.04,.011],[.047,.01],[.028,.008]],{m:12,n:8,e:4}),'N',0x0c0c0d,DP);
 if(sc)for(const k of[.62,.8]){const q=mez(rod,tob,k);K.pon(K.caja(.03,.014,.008,.003,K.pos(q[0]+.01,q[1],q[2]+.054)),'M',ACERO,DP)}
 // casco integral: calota, mentonera, visera ahumada con marco, tomas de aire y alerón
 const cab=o.cabeza||[hom[0]+t[0]*.13+.035,hom[1]+t[1]*.13+.045],ci=o.mira??0,M=K.pos(cab[0],cab[1],0,0,0,ci),cas=(g,mt,c)=>K.pon(g,mt,c,{p,m:M});
 {const nu=K.seg(40,14),nv=K.seg(30,10),forma=(a,e,k=0)=>{const x=cos(e)*cos(a),y=sin(e),z=cos(e)*sin(a);let X=.138*x,Y=.137*y,Z=.122*z;if(x>0&&y<.15){const m=Math.pow(x,1.4)*Math.min(1,(.15-y)*1.9);X+=.034*m;Z*=1-.1*m}if(x<0){X*=1.07;Y+=.004}if(y<-.62)Y=-.137*(.62+(-y-.62)*.35);const l=Math.hypot(X,Y,Z)||1;return[X+X/l*k,Y+Y/l*k,Z+Z/l*k]};
  const parche=(a0,a1,e0,e1,k,nn=nu,mm=nv,f=null)=>{const P=[],I=[];for(let i=0;i<=nn;i++)for(let q=0;q<=mm;q++){const a=a0+(a1-a0)*i/nn;let e_=e0+(e1-e0)*q/mm;if(f)e_=f(a,q/mm);P.push(...forma(a,e_,k))}
   for(let i=0;i<nn;i++)for(let q=0;q<mm;q++){const a=i*(mm+1)+q;I.push(a,a+1,a+mm+1,a+1,a+mm+2,a+mm+1)}const g=new K.THREE.BufferGeometry();g.setAttribute('position',new K.THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
  // esfera completa: a de -π a π, normales suaves en la costura
  {const g=parche(-PI,PI,-PI/2,PI/2,0);const N=g.attributes.normal,W=nv+1;for(let q=0;q<W;q++){const a=q,b=nu*W+q,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}for(let i=0;i<=nu;i++){N.setXYZ(i*W,0,-1,0);N.setXYZ(i*W+nv,0,1,0)}volteaSiHace(g);cas(g,'P')}
  const VI=(ab,aw)=>(a,q)=>{const u=abs(a)/aw,b0=-.16+.16*Math.pow(u,2.5),b1=.47-.3*Math.pow(u,2.2);return b0-ab+(b1-b0+2*ab)*q};
  const vm=parche(-1.24,1.24,0,1,.0022,K.seg(34,12),K.seg(12,5),VI(.05,1.24));volteaSiHace(vm);cas(vm,'N',0x0d0d0f);const vi=parche(-1.16,1.16,0,1,.0046,K.seg(34,12),K.seg(12,5),VI(0,1.16));volteaSiHace(vi);cas(vi,'L',0x0a0f16);
  if(sc){for(const s of[1,-1]){const f=parche(s*1.5,s*2.75,0,1,.0014,16,5,(a,q)=>{const u=(abs(a)-1.5)/1.25;return .18+.22*u+(q-.5)*(.34-.3*u)});volteaSiHace(f);cas(f,'L',0xf2f2ee);const f2=parche(s*.35,s*1.25,0,1,.0016,12,4,(a,q)=>{const u=(abs(a)-.35)/.9;return -.42+.05*u+(q-.5)*(.05+.13*u)});volteaSiHace(f2);cas(f2,'L',0xf2f2ee);cas(K.cil([.0,.012,s*.119],[.0,.012,s*.127],.017,.014,16),'N',0x17181a);cas(K.caja(.04,.009,.016,.004,K.pos(.075,.108,s*.028,0,0,-.55)),'N',0x111214)}
   cas(K.caja(.012,.013,.05,.004,K.pos(.171,-.058,0)),'N',0x0d0e10);cas(K.plancha([[-.075,.098,-.06],[-.075,.116,0],[-.075,.098,.06]],[[-.150,.050,-.045],[-.162,.062,0],[-.150,.050,.045]],{hacia:[0,1,0],b:.006,nu:12,nv:5}),'N',0x141518)}
  cas(K.torno([[.07,-.02],[.082,-.012],[.085,0],[.07,.004]],24).rotateX(PI/2).translate(-.006,-.098,0),'N',0x101012)}}
function volteaSiHace(g){// parches de un sólido alrededor del origen: las caras miran hacia fuera
 const P=g.attributes.position,I=g.index.array,N=g.attributes.normal;let s=0;for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],ux=P.getX(b)-P.getX(a),uy=P.getY(b)-P.getY(a),uz=P.getZ(b)-P.getZ(a),vx=P.getX(c)-P.getX(a),vy=P.getY(c)-P.getY(a),vz=P.getZ(c)-P.getZ(a);s+=(uy*vz-uz*vy)*P.getX(a)+(uz*vx-ux*vz)*P.getY(a)+(ux*vy-uy*vx)*P.getZ(a)}
 if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}s=0;for(let i=0;i<P.count;i++)s+=N.getX(i)*P.getX(i)+N.getY(i)*P.getY(i)+N.getZ(i)*P.getZ(i);if(s<0)for(let i=0;i<N.array.length;i++)N.array[i]=-N.array[i]}
// ================= las motos =================
const MOTOS=[
// ---- 0 · Castro 600: naked deportiva. Chasis multitubular, motor a la vista, horquilla invertida dorada y colín corto
(K,pil)=>{const xF=.725,xR=-.695,RF=.298,RR=.312,AC=0xe8edf0,c={};
 rueda(K,'rd',RF,.12,.218,{col:0x1d1f23,y:1,radios:5,filo:0x18b7df,discos:[[.062,.155],[-.062,.155]],arana:0x26282c});
 rueda(K,'rt',RR,.185,.218,{col:0x1d1f23,y:1,radios:5,filo:0x18b7df,discos:[[-.085,.112]],corona:[.098,.108]});
 horquilla(K,xF,RF,.44,.93,.102,{col:ORO,tapa:0x18b7df,pinzas:0xc62a1e,rd:.155,zd:.066});
 guarda(K,xF,RF,RF+.022,.064,.98,2.5,'P',0xffffff,'di');
 motor4(K,{col:0x26282d,tapa:0x4a4e56,vivo:0x18b7df});
 basculante(K,xR,RR,-.17,.43,{col:0x2b2d32});cadena(K,xR,RR,.108,-.12,.43,.038,.098);muelle(K,[-.2,.44,0],[-.17,.72,0],.042,0xd8b21c);
 K.pon(K.barrido([[-.42,.5,.11],[-.55,.47,.11],[xR+.06,.4,.11]],[[.028,.004],[.028,.004],[.022,.004]],{m:8,n:8}),'N',NEGRO);
 // chasis multitubular
 const ct=0x18b7df,T=(...a)=>K.pon(K.tubo(a,.0145,{m:10}),'L',ct,{dos:1});
 T([.40,.90,.035],[.16,.80,.135],[-.14,.69,.135]);T([.385,.76,.035],[.14,.64,.155],[-.16,.50,.13]);T([.27,.845,.085],[.255,.695,.1]);T([.255,.695,.1],[.12,.785,.14]);T([.12,.785,.14],[.06,.61,.155]);T([.06,.61,.155],[-.12,.695,.137]);T([-.14,.69,.135],[-.18,.42,.125]);
 K.pon(K.cil([.405,.75,0],[.375,.94,0],.036,.036,18),'M',0x2b2d32);T([-.14,.69,.12],[-.45,.80,.08],[-.66,.9,.05]);T([-.17,.55,.12],[-.4,.75,.085]);
 // depósito musculoso con hombros, centro negro y tapón
 const D=[[.42,.905,.03,.03,.04],[.37,.915,.115,.085,.07],[.24,.925,.165,.115,.11,2.8],[.10,.905,.158,.115,.12,2.8],[-.02,.865,.115,.09,.09,2.5],[-.11,.83,.085,.05,.05]];
 K.pon(K.cuerpo(D,{n:9,m:40}),'P',0xffffff);K.pon(K.pegado(D,.1,.93,PI*.36,PI*.64,{d:.004}),'N',0x17181b);
 calcaEn(K,D,.62,.2,-.12,.42,'nom');
 K.pon(K.torno([[.001,.012],[.03,.012],[.036,.008],[.038,0]],26,K.pos(.21,1.043,0,-PI/2)),'M',ALU);if(K.fino)for(let k=0;k<6;k++)K.pon(K.cil([.21+.031*cos(k*1.047),1.05,.031*sin(k*1.047)],[.21+.031*cos(k*1.047),1.058,.031*sin(k*1.047)],.003,.003,6),'M',GRAF);
 // aletines laterales hacia el radiador
 K.pon(K.plancha([[.05,.90,.15],[.28,.94,.172],[.47,.90,.17],[.555,.845,.15]],[[.14,.80,.158],[.28,.73,.2],[.42,.69,.205],[.50,.72,.185]],{b:.01,g:.007}),'P',0xffffff,{dos:1});
 K.pon(K.plancha([[.2,.76,.178],[.34,.715,.205],[.46,.70,.198]],[[.25,.66,.19],[.35,.6,.2],[.43,.6,.19]],{b:.012}),'L',0x1a1b1f,{dos:1});
 // asiento, colín y sub-colín
 K.pon(K.cuerpo([[-.06,.845,.07,.02,.03,3],[-.16,.82,.115,.035,.035,3],[-.3,.815,.14,.035,.035,3],[-.42,.845,.12,.05,.04,3],[-.47,.885,.095,.035,.05,3],[-.6,.915,.085,.03,.04,3],[-.72,.935,.05,.015,.03,3]],{n:6}),'N',0x1b1b1d);
 if(K.fino)for(const s of[1,-1])K.pon(K.tubo([[-.1,.853,s*.055],[-.25,.852,s*.115],[-.38,.875,s*.108],[-.46,.915,s*.07]],.0022,{m:5,n:12}),'L',0x18b7df);
 const S=[[-.2,.785,.1,.03,.05],[-.36,.80,.118,.045,.055],[-.55,.865,.095,.045,.05],[-.72,.92,.055,.028,.03],[-.80,.945,.02,.012,.012]];K.pon(K.cuerpo(S),'P',0xffffff);
 K.pon(K.caja(.03,.02,.085,.006,K.pos(-.79,.94,0,0,0,-.2)),'R');K.pon(K.caja(.014,.01,.065,.004,K.pos(-.803,.945,0)),'B');
 matricula(K,-.88,.66,{de:[-.62,.86,0]});guarda(K,xR,RR,RR+.02,.09,1.5,2.5,'N',NEGRO,'');
 // careta corta y facetada: óptica negra inclinada, dos proyectores y ceja de luz
 const F={p:'di'};K.pon(K.cuerpo([[.47,.92,.07,.07,.10,3],[.53,.925,.125,.095,.12,3.2],[.585,.915,.128,.085,.115,3.4],[.60,.905,.118,.072,.10,3.4]],{n:6,m:36}),'P',0xffffff,F);
 K.pon(K.cuerpo([[.585,.895,.112,.065,.085,3.4],[.618,.885,.10,.052,.072,3.2],[.632,.878,.06,.03,.04,2.8],[.636,.876,.01,.006,.008]],{n:5,m:34}),'L',0x08090c,F);
 for(const s of[1,-1]){K.pon(K.torno([[.001,.012],[.016,.009],[.024,0]],20,K.pos(.622,.866,s*.036,0,PI/2)),'F',0xffffff,F);K.pon(new K.THREE.TorusGeometry(.027,.0035,7,K.seg(22,9)),'M',CROMO,{...F,m:K.pos(.622,.866,s*.036,0,PI/2)})}
 K.pon(K.tubo([[.632,.912,.012],[.625,.925,.055],[.602,.945,.10],[.585,.905,.122]],.0055,{m:8,n:12}),'F',0xffffff,{...F,dos:1});
 K.pon(K.plancha([[.60,.985,-.085],[.615,1.0,0],[.60,.985,.085]],[[.49,1.10,-.065],[.495,1.125,0],[.49,1.10,.065]],{hacia:[1,.4,0],b:.018,g:.003,nu:14,nv:7}),'V',0xffffff,F);
 cuadro(K,.50,1.045,.55,.12,.07);
 mandos(K,[[.40,1.0,0],[.41,1.01,.08],[.395,1.06,.17],[.355,1.075,.27],[.315,1.065,.385]],{espejo:[.42,1.215,.36],contra:0x18b7df});K.pon(K.caja(.05,.035,.1,.01,K.pos(.405,1.0,0)),'M',GRAF,F);
 for(const s of[1,-1])inter(K,.52,.86,s>0?.16:.16,'di');
 // silenciador corto bajo
 silencioso(K,[[-.28,.2,.06],[-.36,.225,.12],[-.45,.27,.165],[-.68,.37,.185]],[[.03,.03],[.035,.035],[.056,.06],[.05,.056]],{col:0x3c3e44});K.pon(K.recorte([[-.42,.31],[-.6,.39],[-.62,.35],[-.45,.265]],.004,{b:.001}),'N',0x101113,{m:K.pos(0,0,.236)});
 if(pil)piloto(K,{hip:[-.23,.925],hom:[.10,1.37],mano:[.345,1.09,.31],rod:[.17,.80,.235],tob:[-.19,.44,.205],mira:-.06})},

// ---- 1 · Toralla RR: superdeportiva carenada, semimanillares, alerones, colín alto con tomas de aire y piloto tumbado
(K,pil)=>{const xF=.72,xR=-.70,RF=.30,RR=.318;
 rueda(K,'rd',RF,.122,.218,{col:0xb98a2c,y:1,radios:5,discos:[[.062,.162],[-.062,.162]]});rueda(K,'rt',RR,.2,.218,{col:0xb98a2c,y:1,radios:5,discos:[[-.09,.11]],corona:[.106,.105],colC:ORO});
 horquilla(K,xF,RF,.455,.86,.102,{col:ORO,tapa:0x2c6fd0,pinzas:0xb98a2c,rd:.162,zd:.066});
 guarda(K,xF,RF,RF+.018,.067,.85,2.55,'P',0xffffff,'di',{falda:.02});
 motor4(K,{col:0x232529,tapa:0x3a3d44,radiador:true,rx:.38,colector:0x9a8468});
 basculante(K,xR,RR,-.16,.44,{col:0xa9aeb5,z:.115});cadena(K,xR,RR,.105,-.11,.44,.036,.106,ORO);muelle(K,[-.21,.46,0],[-.14,.74,0],.042,ORO);
 // chasis de doble viga de aluminio
 K.pon(K.barrido([[.42,.86,.05],[.28,.83,.135],[.05,.74,.16],[-.13,.6,.145],[-.17,.43,.13]],[[.014,.045],[.016,.06],[.016,.055],[.016,.05],[.018,.055]],{e:4,m:16,n:20}),'M',0xa9aeb5,{dos:1});
 const D=[[.36,.92,.05,.04,.05],[.29,.935,.13,.085,.07,2.8],[.14,.93,.165,.105,.1,2.8],[-.0,.89,.14,.09,.1,2.6],[-.10,.85,.085,.05,.06]];K.pon(K.cuerpo(D,{n:9,m:36}),'P',0xffffff);K.pon(K.pegado(D,.05,.97,PI*.4,PI*.6,{d:.003}),'L',0x141519);
 K.pon(K.torno([[.001,.01],[.03,.01],[.036,.006],[.038,0]],26,K.pos(.17,1.034,0,-PI/2)),'M',0x2a2c30);
 // carenado: morro, costado alto, costado bajo y quilla
 const W={dos:1};
 K.pon(K.cuerpo([[.40,.90,.17,.06,.05,3],[.55,.885,.185,.075,.07,2.8],[.68,.845,.165,.075,.075,2.6],[.79,.79,.115,.055,.055,2.4],[.86,.75,.05,.025,.03,2.2],[.878,.742,.012,.008,.01]],{n:7,m:36}),'P',0xffffff);
 const A=[[.80,.80,.10],[.66,.87,.175],[.46,.88,.222],[.24,.83,.232],[.06,.76,.215]],B=[[.76,.71,.105],[.62,.645,.185],[.46,.6,.232],[.28,.60,.238],[.13,.64,.222]];K.pon(K.plancha(A,B,{b:.02,g:.006,nu:26,nv:10}),'P',0xffffff,W);
 K.pon(K.plancha([[.47,.605,.225],[.32,.575,.24],[.14,.56,.232],[-.03,.50,.20],[-.13,.42,.165]],[[.40,.33,.15],[.28,.21,.135],[.1,.165,.12],[-.08,.165,.11],[-.2,.24,.12]],{b:.028,g:.006,nu:26,nv:12}),'P',0xffffff,W);
 K.pon(K.plancha([[.40,.335,.15],[.28,.212,.137],[.1,.167,.122],[-.08,.167,.112],[-.2,.242,.122]],[[.39,.32,0],[.27,.17,0],[.1,.135,0],[-.08,.14,0],[-.2,.2,0]],{hacia:[0,-1,0],b:.012,g:.006,nu:22,nv:7}),'N',0x18191c,W);
 // branquias y franja blanca
 for(let k=0;k<3;k++)K.pon(K.plancha([[.36-k*.075,.555-k*.012,.262-k*.004],[.31-k*.075,.54-k*.012,.264-k*.004]],[[.31-k*.075,.44-k*.01,.262-k*.004],[.265-k*.075,.44-k*.01,.258-k*.006]],{b:0,g:.004,nu:3,nv:4}),'N',0x0c0d0f,W);
 K.pon(K.plancha([[.70,.79,.17],[.50,.80,.237],[.28,.77,.25],[.12,.725,.234]],[[.69,.765,.172],[.50,.755,.24],[.28,.73,.251],[.15,.70,.233]],{b:0,g:.003,nu:20,nv:3}),'L',0xf2f2ee,W);
 {const g=new K.THREE.PlaneGeometry(.30,.075,8,1),g2=g.clone();const U=g.attributes.uv.array,U2=g2.attributes.uv.array,uv=UV.nom;for(const u of[U,U2])for(let i=0;i<u.length;i+=2){u[i]=uv[0]+u[i]*(uv[2]-uv[0]);u[i+1]=uv[1]+u[i+1]*(uv[3]-uv[1])}K.pon(g,'A',0xffffff,{m:K.pos(.10,.33,.2045,.30,-.05,.06)});g2.rotateY(PI);K.pon(g2,'A',0xffffff,{m:K.pos(.10,.33,-.2045,-.30,.05,.06)})}
 // alerones
 for(const y of[.70,.62])K.pon(alita(K,y),'L',0x17181c,W);
 // faros rasgados, toma de aire central
 K.pon(K.plancha([[.852,.782,.03],[.80,.805,.09],[.735,.835,.135]],[[.866,.750,.038],[.82,.757,.10],[.755,.775,.15]],{b:.004,g:.004,nu:12,nv:4,hacia:[1,0,.3]}),'F',0xffffff,W);
 K.pon(K.plancha([[.864,.748,.04],[.82,.755,.104],[.76,.772,.15]],[[.845,.735,.045],[.80,.725,.104],[.75,.735,.142]],{b:.003,g:.004,nu:10,nv:4,hacia:[1,0,.3]}),'N',0x0a0a0c,W);K.pon(K.cuerpo([[.80,.725,.055,.024,.03,3],[.868,.725,.045,.018,.02,3],[.872,.725,.03,.01,.01,3]],{n:3}),'N',0x08080a);
 // cúpula burbuja
 K.pon(K.plancha([[.70,.905,-.14],[.755,.90,-.07],[.765,.90,0],[.755,.90,.07],[.70,.905,.14]],[[.46,1.03,-.115],[.475,1.09,-.065],[.48,1.105,0],[.475,1.09,.065],[.46,1.03,.115]],{hacia:[.5,1,0],b:.05,g:.003,nu:20,nv:12}),'V',0xffffff);
 cuadro(K,.55,.985,.75,.13,.075);
 // semimanillares y espejos en el carenado
 K.esp={x:.59,y:1.0,z:.32,ry:.15,rz:.06,dx:-.0065,w:.068,h:.028,p:''};
 for(const s of[1,-1])K.pon(K.cil([.45,.90,s*.10],[.457,.94,s*.10],.034,.034,18),'M',GRAF,{p:'di'});
 mandos(K,[[.45,.925,.10],[.435,.922,.15],[.395,.912,.22],[.355,.90,.345]],{contra:ORO,r:.0115});
 K.pon(K.barrido([[.62,.915,.16],[.61,.96,.23],[.60,.985,.29]],[[.02,.007],[.013,.007],[.012,.008]],{e:3,m:10,n:8}),'N',NEGRO,W);K.pon(K.cuerpo([[-.004,0,.075,.034,.03,3],[.01,0,.077,.036,.032,3],[.035,0,.04,.018,.016],[.045,0,.01,.005,.005]],{n:3,m:22}),'P',0xffffff,{m:K.pos(.59,1.0,.32,0,.15,.06),dos:1});
 // asiento y colín afilado con hueco
 K.pon(K.cuerpo([[-.05,.85,.07,.02,.03,3],[-.15,.825,.115,.03,.03,3],[-.30,.835,.13,.035,.03,3],[-.38,.87,.11,.045,.03,3]],{n:7}),'N',0x1a1a1c);
 const S=[[-.24,.80,.10,.03,.05],[-.38,.86,.125,.05,.055,2.6],[-.52,.93,.115,.055,.05,2.6],[-.68,.99,.08,.03,.035,2.6],[-.84,1.03,.03,.012,.016]];K.pon(K.cuerpo(S,{n:8}),'P',0xffffff);K.pon(K.pegado(S,.38,.92,PI*.25,PI*.75,{d:.003}),'N',0x17181b);
 calcaEn(K,S,.62,.34,-.3,.35,'num');
 K.pon(K.plancha([[-.845,1.03,.004],[-.80,1.02,.04],[-.74,1.005,.066]],[[-.838,1.018,.004],[-.79,1.0,.043],[-.73,.985,.07]],{b:.001,g:.006,nu:8,nv:3,hacia:[-1,0,.4]}),'R',0xffffff,W);K.pon(K.caja(.01,.012,.05,.003,K.pos(-.846,1.022,0)),'B');
 K.pon(K.tubo([[-.12,.66,.12],[-.4,.80,.08],[-.66,.95,.05]],.013),'M',GRAF,W);
 matricula(K,-.93,.74,{de:[-.66,.94,0]});guarda(K,xR,RR,RR+.016,.1,1.35,2.45,'L',0x17181b,'');
 silencioso(K,[[-.25,.2,.06],[-.32,.25,.14],[-.40,.33,.185],[-.66,.55,.205]],[[.03,.03],[.036,.036],[.055,.062],[.044,.05]],{col:0xb39a78});K.pon(K.cil([-.63,.527,.204],[-.68,.565,.206],.045,.038,20),'N',0x1b1c1f);
 if(pil)piloto(K,{hip:[-.27,.94],hom:[.15,1.215],mano:[.37,.925,.285],rod:[.13,.83,.235],tob:[-.20,.46,.205],codo:[.17,.98,.30],mira:-.02,joroba:.06,cabeza:[.29,1.29],chaq:0xb01733,chaq2:0x141418,pant:0x18181c})},

// ---- 2 · Arenal 125: scooter clásico de chapa, escudo, cofres laterales, asiento en dos tonos y cromados
(K,pil)=>{const xF=.665,xR=-.60,R=.232,P0=0xffffff;
 rueda(K,'rd',R,.105,.152,{col:0xd9dce0,radios:5,banda:1,surcos:17,discos:[[-.052,.1]],onda:false});rueda(K,'rt',R,.11,.152,{col:0xd9dce0,radios:5,banda:1,surcos:17});
 K.eje={x:.52,y:.75,a:.44};
 // horquilla oculta, brazo y amortiguador delantero
 K.pon(K.cil([.60,.50,0],[.47,.88,0],.028,.028,16),'M',ALU,{p:'di'});K.pon(K.barrido([[.60,.50,.0],[.60,.46,.06],[.60,.34,.082],[xF,R,.082]],[[.026,.022],[.016,.022],[.012,.026],[.012,.022]],{e:3,m:12,n:14}),'M',ALU,{p:'di'});muelle(K,[xF-.01,R+.01,.10],[.60,.50,.085],.02,CROMO,{p:'di',g:.004});K.pon(K.cil([xF,R,.06],[xF,R,.11],.018,.018,10),'M',CROMO,{p:'di'});
 guarda(K,xF-.005,R+.01,R+.035,.085,.42,2.6,'P',P0,'di',{caida:.55,falda:.05,punta:.35});K.pon(K.barrido([[xF+.03,R+.312,0],[xF+.11,R+.285,0],[xF+.17,R+.24,0]],[[.006,.007],[.009,.012],[.005,.005]],{m:10,n:8}),'M',CROMO,{p:'di'});
 // escudo delantero curvo con vivo cromado, claxon y guantera
 const E1=[[.35,.34,-.20],[.44,.52,-.225],[.50,.70,-.20],[.52,.85,-.12],[.525,.90,0],[.52,.85,.12],[.50,.70,.20],[.44,.52,.225],[.35,.34,.20]],esc=[],izq=[],der=[];
 {const pe=[[.30,.315,.17],[.40,.42,.205],[.44,.55,.215],[.45,.68,.20],[.435,.80,.155],[.42,.865,.07]];K.pon(K.plancha(pe.map(p=>[p[0],p[1],-p[2]]),pe,{hacia:[1,.12,0],b:.085,g:.012,nu:26,nv:22,plano:1}),'P',P0);for(const s of[1,-1])K.pon(K.tubo(pe.map(p=>[p[0]-.004,p[1],p[2]*s]),.0065,{m:8,n:24}),'M',CROMO);K.pon(K.tubo([[.42,.865,.07],[.445,.885,0],[.42,.865,-.07]],.0065,{m:8,n:8}),'M',CROMO);
  K.pon(K.cuerpo([[.505,.70,.045,.10,.14,2.6],[.55,.70,.032,.075,.11,2.4],[.565,.70,.006,.01,.03]],{n:4}),'P',P0);K.pon(K.caja(.006,.085,.03,.003,K.pos(.566,.70,0,0,0,.05)),'M',CROMO);if(K.fino)for(let k=0;k<5;k++)K.pon(K.caja(.007,.004,.036,.001,K.pos(.568,.67+k*.015,0)),'N',NEGRO)}
 K.pon(K.cuerpo([[.27,.62,.15,.1,.1,4],[.35,.63,.165,.115,.12,4],[.42,.65,.14,.10,.10,3]],{n:4}),'P',P0);
 // plataforma con gomas
 K.pon(K.cuerpo([[.40,.33,.165,.02,.03,4],[.2,.285,.195,.018,.04,4],[-.05,.285,.195,.018,.04,4],[-.18,.30,.18,.03,.05,4]],{n:6}),'P',P0);for(const z of[.045,.09,.135])K.pon(K.barrido([[.33,.332,z],[.2,.306,z],[-.08,.306,z]],[[.010,.006],[.010,.006],[.010,.006]],{e:4,m:8,n:10}),'N',0x1a1a1b,{dos:1});K.pon(K.tubo([[.36,.31,.19],[.2,.275,.205],[-.12,.275,.205]],.006,{m:8,n:10}),'M',CROMO,{dos:1});
 // cuerpo trasero y cofres abombados con lamas
 K.pon(K.cuerpo([[-.10,.36,.12,.02,.06,3],[-.15,.5,.135,.22,.17,3],[-.28,.55,.14,.2,.16,3],[-.55,.57,.13,.17,.10,3],[-.78,.56,.10,.12,.07,2.6],[-.87,.53,.05,.05,.05]],{n:7,m:32}),'P',P0);
 {const C=[[-.17,.45,.02,.06,.06],[-.26,.47,.085,.14,.12,2.3],[-.45,.485,.115,.155,.135,2.2],[-.65,.485,.095,.13,.115,2.2],[-.82,.47,.02,.04,.04]],g=K.cuerpo(C,{n:9,m:32});K.pon(g,'P',P0,{m:K.pos(0,0,.115),dos:1});K.pon(K.tubo([[-.19,.36,.17],[-.40,.335,.205],[-.62,.355,.2],[-.79,.42,.15]],.005,{m:7,n:16}),'M',CROMO,{dos:1});
  if(K.fino)for(let k=0;k<5;k++)K.pon(K.caja(.05,.006,.004,.002,K.pos(-.31-k*.0,.44+k*.019,.216+(k<3?k*.003:(4-k)*.002+.002),0,.12,0)),'N',0x151517,{dos:1})}
 // asiento en dos tonos con ribete
 K.pon(K.cuerpo([[-.10,.735,.07,.03,.03,3],[-.18,.745,.125,.045,.045,3],[-.34,.745,.145,.05,.045,3],[-.46,.765,.14,.055,.05,3],[-.62,.775,.13,.05,.05,3],[-.74,.765,.08,.03,.04,3]],{n:7}),'N',0x5e3018);K.pon(K.cuerpo([[-.095,.705,.07,.02,.012,3],[-.18,.707,.13,.022,.012,3],[-.46,.722,.146,.022,.014,3],[-.75,.735,.085,.02,.012,3]],{n:7}),'N',0xe4d6bd);
 if(K.fino)for(const x of[-.25,-.33,-.41,-.52,-.6])K.pon(K.barrido([[x,.779+(x<-.42?.027:0),-.10],[x,.7935+(x<-.42?.0265:0),0],[x,.779+(x<-.42?.027:0),.10]],[[.004,.003],[.004,.004],[.004,.003]],{m:6,n:6}),'N',0x3f1f10);
 // portabultos, piloto y colín
 for(const s of[1,-1])K.pon(K.tubo([[-.68,.70,s*.07],[-.80,.75,s*.075],[-.93,.755,s*.07],[-.955,.755,0]],.007,{m:8,n:12}),'M',CROMO);for(const z of[-.04,0,.04])K.pon(K.tubo([[-.76,.742,z],[-.945,.757,z]],.0055),'M',CROMO);
 K.pon(K.cuerpo([[-.84,.60,.045,.035,.035,3],[-.885,.60,.04,.03,.03,3],[-.895,.60,.03,.02,.02,3]],{n:3}),'R');K.pon(K.caja(.008,.014,.05,.003,K.pos(-.897,.605,0)),'B');K.pon(K.caja(.03,.012,.10,.004,K.pos(-.868,.645,0)),'M',CROMO);inter(K,-.80,.55,.16,'',PI);
 guarda(K,xR,R,R+.05,.075,1.9,3.3,'P',P0,'',{caida:.4});K.pon(K.caja(.005,.125,.175,.002,K.pos(-.90,.44,0,0,0,-.2)),'N',0x191a1d);calca(K,.165,.115,K.pos(-.904,.44,0,0,-PI/2,0).multiply(new K.THREE.Matrix4().makeRotationX(.2)),'mat','');
 // grupo motor, variador con aletas y silenciador
 K.pon(K.recorte([[-.18,.33],[-.1,.27],[-.3,.17],[-.62,.16],[-.68,.22],[-.62,.30],[-.35,.35]],.05,{b:.01,suave:1}),'M',0x8d9299,{m:K.pos(0,0,-.115)});tapa(K,-.24,.25,-.14,.075,.02,ALU,{t:6});tapa(K,-.60,.232,-.14,.062,.02,ALU,{t:6});K.pon(K.caja(.2,.16,.14,.02,K.pos(-.3,.29,0)),'M',GRAF);
 silencioso(K,[[-.22,.24,.08],[-.34,.2,.13],[-.48,.22,.165],[-.80,.27,.17]],[[.018,.018],[.024,.024],[.05,.05],[.046,.046]],{e:2,col:CROMO,boca:.02});K.pon(K.recorte([[-.52,.30],[-.74,.33],[-.74,.27],[-.52,.24]],.006,{b:.002}),'M',ACERO,{m:K.pos(0,0,.222)});
 // manillar carenado con faro redondo, velocímetro y espejos redondos
 const F={p:'di'};K.pon(K.cuerpo([[.36,1.0,.05,.03,.03],[.41,1.0,.115,.05,.055,2.4],[.49,.985,.10,.062,.07,2.2],[.54,.975,.075,.062,.066,2.1]],{n:6,m:30}),'P',P0,F);K.pon(K.barrido([[.44,1.005,.06],[.42,1.015,.13],[.385,1.02,.20]],[[.034,.034],[.026,.026],[.02,.02]],{m:16,n:8}),'P',P0,{...F,dos:1});
 K.pon(new K.THREE.TorusGeometry(.066,.009,10,K.seg(34,12)),'M',CROMO,{...F,m:K.pos(.545,.974,0,0,PI/2-.06,0)});K.pon(K.torno([[.001,.02],[.03,.016],[.052,.007],[.062,0]],30,K.pos(.545,.974,0,0,PI/2)),'F',0xffffff,F);
 cuadro(K,.415,1.052,.35,.075,.05);K.pon(new K.THREE.TorusGeometry(.045,.005,8,K.seg(26,10)),'M',CROMO,{...F,m:K.pos(.415,1.06,0,PI/2,0,0).multiply(K.pos(0,0,0,0,0,0))});
 mandos(K,[[.40,1.015,.10],[.39,1.018,.18],[.345,1.02,.325]],{col:CROMO,maneta:CROMO,contra:CROMO,espejo:[.40,1.22,.30],redondo:1,colE:CROMO});inter(K,.50,.60,.20,'',0);
 if(pil)piloto(K,{hip:[-.28,.89],hom:[-.16,1.385],mano:[.365,1.045,.27],rod:[.16,.72,.15],tob:[.13,.37,.135],pie:.06,mira:-.05,chaq:0x2f4738,chaq2:0x4a3524,joroba:.02})},

// ---- 3 · Castrelos 1800: custom americana, V2 con aletas, depósito en gota, horquilla lanzada, radios y escapes largos cromados
(K,pil)=>{const xF=.93,xR=-.74,RF=.335,RR=.325,P0=0xffffff;
 rueda(K,'rd',RF,.115,.232,{col:CROMO,cables:48,discos:[[.066,.15]],onda:false,surcos:15});rueda(K,'rt',RR,.185,.21,{col:CROMO,cables:48,discos:[[-.095,.145]],onda:false,surcos:14,corona:[.105,.12],colC:NEGRO});
 horquilla(K,xF,RF,.505,.99,.112,{inv:false,col:CROMO,col2:CROMO,tapa:CROMO,pie:CROMO,tija:CROMO,pinzas:0x2a2c30,rd:.15,zd:.07,una:1,avance:.05,ang:2.7});
 guarda(K,xF,RF,RF+.028,.08,.72,2.85,'P',P0,'di',{caida:.5,falda:.05,punta:.2});for(const s of[1,-1])K.pon(K.tubo([[xF,RF,s*.10],[xF-.12,RF+.34,s*.09]],.008),'M',CROMO,{p:'di'});
 guarda(K,xR,RR,RR+.035,.115,.35,3.0,'P',P0,'',{caida:.45,falda:.07,punta:.15});K.pon(K.barrido([[xR+.12,RR+.33,.122],[xR,RR+.35,.126],[xR-.2,RR+.26,.125]],[[.006,.022],[.006,.026],[.006,.016]],{m:10,n:10}),'M',CROMO,{dos:1});
 // cuna doble y tubo central
 const T=(r,...a)=>K.pon(K.tubo(a,r,{m:12}),'L',0x101114,{dos:1});T(.018,[.44,.86,.03],[.36,.55,.10],[.30,.24,.12],[.1,.175,.12],[-.3,.18,.12],[-.36,.3,.12],[-.34,.55,.12]);T(.017,[.42,.95,.02],[.1,.80,.07],[-.2,.62,.11],[-.34,.55,.12]);T(.016,[-.34,.55,.12],[-.55,.60,.13],[xR,.58,.13]);K.pon(K.cil([.455,.82,0],[.405,1.0,0],.036,.036,18),'L',0x101114);
 basculante(K,xR,RR,-.36,.33,{col:0x16171a,z:.125});cadena(K,xR,RR,.12,-.27,.36,.05,.106,0x3a3a3c);for(const s of[1,-1])muelle(K,[xR+.05,.36,s*.155],[xR+.16,.60,s*.15],.028,CROMO,{cuerpo:CROMO});
 // motor en V a 45°: cárter, cilindros con aletas, tapas de balancines, varillas, filtro y primaria
 K.pon(K.recorte([[-.24,.24],[-.27,.36],[-.2,.44],[.0,.47],[.2,.45],[.27,.34],[.24,.24],[.1,.2],[-.1,.2]],.21,{b:.02,suave:1}),'M',0x33363c);
 for(const a of[-.42,.36]){const M=K.pos(.03,.36,0,0,0,a),q=(g,mt,c)=>K.pon(g.applyMatrix4(M),mt,c);q(K.cil([0,.06,0],[0,.30,0],.062,.062,20),'M',0x24262a);const n=K.fino?13:5;for(let k=0;k<n;k++)q(K.cil([0,.095+k*.17/n,0],[0,.095+k*.17/n+.0055,0],.092,.092,28),'M',k%2?ACERO:ALU);
  q(K.caja(.165,.055,.16,.016,K.pos(0,.295,0)),'M',ACERO);if(K.fino)for(let k=0;k<4;k++)q(K.caja(.18,.006,.172,.002,K.pos(0,.278+k*.012,0)),'M',ALU);q(K.cuerpo([[-.095,.345,.02,.015,.02,3],[-.075,.345,.075,.035,.025,3],[.075,.345,.075,.035,.025,3],[.095,.345,.02,.015,.02,3]],{n:4,m:24}),'M',CROMO);
  for(const d of[-.022,.022])q(K.cil([d,.05,.088],[d*.8,.31,.075],.0085,.0085,10),'M',CROMO);q(K.cil([0,.38,.0],[0,.395,0],.012,.01,8),'M',CROMO)}
 K.pon(K.torno([[.001,.05],[.04,.05],[.048,.044],[.05,.03],[.095,.03],[.104,.02],[.106,-.02],[.09,-.03]],36,K.pos(.04,.62,.125)),'M',CROMO);K.pon(K.torno([[.05,.028],[.052,.034],[.092,.034],[.094,.028]],36,K.pos(.04,.62,.125)),'N',0x111214);
 tapa(K,.13,.33,.108,.095,.05,CROMO,{t:5});K.pon(K.recorte([[-.33,.29],[-.33,.43],[-.2,.47],[.12,.44],[.22,.37],[.2,.27],[.1,.23],[-.2,.24]],.055,{b:.014,suave:1}),'M',CROMO,{m:K.pos(0,0,-.135)});tapa(K,.10,.335,-.16,.075,.022,CROMO,{t:6});tapa(K,-.24,.355,-.16,.075,.022,CROMO,{t:6});
 // escapes dobles largos con protectores
 silencioso(K,[[.20,.60,.09],[.27,.52,.15],[.235,.36,.175],[.08,.27,.185],[-.25,.255,.195],[-1.02,.265,.2]],[[.024,.024],[.026,.026],[.028,.028],[.032,.032],[.043,.043],[.045,.045]],{e:2,col:CROMO,boca:.032});silencioso(K,[[-.11,.60,.09],[-.10,.52,.155],[-.14,.42,.185],[-.28,.36,.195],[-.95,.36,.2]],[[.024,.024],[.026,.026],[.03,.03],[.04,.04],[.043,.043]],{e:2,col:CROMO,boca:.03});
 // depósito en gota con consola, filetes y tapones
 const D=[[.44,.90,.03,.03,.04],[.37,.905,.105,.07,.08,2.3],[.22,.895,.158,.095,.10,2.3],[.05,.855,.14,.09,.085,2.3],[-.09,.80,.08,.055,.05,2.3],[-.16,.77,.02,.02,.02]];K.pon(K.cuerpo(D,{n:9,m:40}),'P',P0);K.pon(K.pegado(D,.14,.9,PI*.41,PI*.59,{d:.007}),'M',CROMO);
 for(const s of[0,1]){const a=s?PI:0,k=s?-1:1;K.pon(K.pegado(D,.12,.88,a+k*.55,a+k*.60),'L',0xc79a3a);K.pon(K.pegado(D,.12,.88,a-k*.38,a-k*.33),'L',0xc79a3a)}calcaEn(K,D,.72,.24,-.22,.42,'nom');
 K.pon(K.torno([[.001,.03],[.045,.028],[.058,.018],[.062,0]],30,K.pos(.21,.992,0,-PI/2,0,0)),'M',CROMO);K.pon(K.torno([[.001,.0315],[.044,.0295]],26,K.pos(.21,.9925,0,-PI/2,0,0)),'N',0x0d0e10);
 // asiento bajo de cuero cosido y pasajero
 K.pon(K.cuerpo([[-.06,.755,.06,.02,.03,3],[-.16,.70,.14,.04,.04,3],[-.30,.675,.175,.05,.05,3],[-.42,.70,.17,.075,.06,3],[-.47,.75,.12,.05,.06,3]],{n:8}),'N',0x2a1a12);K.pon(K.cuerpo([[-.45,.745,.09,.035,.03,3],[-.58,.745,.12,.045,.04,3],[-.74,.735,.105,.035,.04,3],[-.80,.725,.05,.015,.02,3]],{n:7}),'N',0x2a1a12);
 if(K.fino)for(const x of[-.2,-.26,-.32,-.38])K.pon(K.barrido([[x,.70,-.13],[x,.735+(-x-.2)*.12,-.05],[x,.735+(-x-.2)*.12,.05],[x,.70,.13]],[[.003,.003],[.004,.004],[.004,.004],[.003,.003]],{m:6,n:8}),'N',0x120a06);
 K.pon(K.cuerpo([[-.30,.53,.02,.07,.08,3],[-.16,.55,.03,.085,.09,3],[-.08,.56,.02,.05,.06,3]],{n:4}),'L',0x101216,{m:K.pos(-.12,-.02,.135),dos:1});
 // faro grande cromado, antinieblas, manillar ancho y espejos
 const F={p:'di'};K.pon(K.cuerpo([[.52,.90,.03,.03,.03],[.57,.90,.085,.085,.085,2],[.64,.90,.105,.105,.105,2],[.665,.90,.108,.108,.108,2]],{n:6,m:34}),'M',CROMO,F);K.pon(K.torno([[.001,.026],[.05,.021],[.085,.008],[.097,0]],34,K.pos(.665,.90,0,0,PI/2)),'F',0xffffff,F);
 for(const s of[1,-1]){K.pon(K.cuerpo([[.57,.75,.03,.03,.03],[.61,.75,.055,.055,.055,2],[.64,.75,.056,.056,.056,2]],{n:4,m:22}),'M',CROMO,{...F,m:K.pos(0,0,s*.175)});K.pon(K.torno([[.001,.014],[.03,.01],[.049,0]],22,K.pos(.64,.75,s*.175,0,PI/2)),'F',0xffffff,F)}K.pon(K.tubo([[.58,.77,-.175],[.58,.79,0],[.58,.77,.175]],.012,{m:8,n:8}),'M',CROMO,F);
 for(const s of[1,-1])K.pon(K.cil([.49,1.0,s*.05],[.46,1.07,s*.05],.015,.015,12),'M',CROMO,F);mandos(K,[[.46,1.075,0],[.46,1.08,.08],[.43,1.13,.20],[.34,1.13,.33],[.22,1.09,.44]],{r:.0145,col:CROMO,maneta:CROMO,contra:CROMO,espejo:[.33,1.27,.37],redondo:1,colE:CROMO});
 estribos(K,.34,.29,.20,{est:CROMO});K.pon(K.cuerpo([[xR-.20,RR+.315,.03,.02,.02],[xR-.25,RR+.30,.045,.03,.03,2.6],[xR-.29,RR+.285,.038,.024,.024,2.4]],{n:4}),'R');K.pon(K.caja(.008,.02,.045,.004,K.pos(xR-.292,RR+.285,0)),'B');
 K.pon(K.caja(.005,.125,.175,.002,K.pos(-1.09,.46,0,0,0,-.15)),'N',0x191a1d);calca(K,.165,.115,K.pos(-1.094,.46,0,0,-PI/2,0).multiply(new K.THREE.Matrix4().makeRotationX(.15)),'mat','');inter(K,-.96,.60,.17,'',PI);inter(K,.50,1.0,.20,'di');
 if(pil)piloto(K,{hip:[-.30,.80],hom:[-.25,1.33],mano:[.265,1.11,.40],rod:[.17,.66,.24],tob:[.35,.36,.21],pie:.35,mira:-.02,chaq:0x17171a,chaq2:0x2a2a2e,joroba:.03})},

// ---- 4 · Galiñeiro 1250: maxitrail bóxer, pico, cúpula alta, defensas, cubrepuños, maletas de aluminio y ruedas de tacos
(K,pil)=>{const xF=.77,xR=-.735,RF=.345,RR=.335,P0=0xffffff,AZ=0x1c4a9c;
 rueda(K,'rd',RF,.125,.262,{col:0xb98a2c,cables:36,colR:ACERO,taco:1,surcos:20,discos:[[.066,.155],[-.066,.155]]});rueda(K,'rt',RR,.17,.24,{col:0xb98a2c,cables:36,colR:ACERO,taco:1,surcos:19,discos:[[-.092,.14]]});
 horquilla(K,xF,RF,.445,1.08,.105,{col:ORO,tapa:AZ,pinzas:0x2b4ea0,rd:.155,zd:.07,ang:2.6});guarda(K,xF,RF,RF+.035,.07,1.0,2.5,'N',0x1a1b1e,'di',{caida:.4});
 // motor bóxer: cárter, cilindros laterales con aletas y tapas de culata
 K.pon(K.recorte([[-.18,.36],[-.2,.55],[-.08,.66],[.16,.66],[.27,.55],[.26,.38],[.14,.30],[-.08,.30]],.25,{b:.02,suave:1}),'M',0x2c2f35);
 for(const s of[1,-1]){const n=K.fino?7:3;K.pon(K.cil([.15,.47,s*.1],[.15,.485,s*.26],.062,.062,20),'M',GRAF);for(let k=0;k<n;k++)K.pon(K.caja(.17,.145,.0065,.02,K.pos(.15,.475,s*(.145+k*.11/n))),'M',ACERO);K.pon(K.caja(.185,.155,.07,.02,K.pos(.15,.482,s*.285)),'M',0x4a4e55);K.pon(K.cuerpo([[.052,.484,.03,.03,.03,3],[.07,.484,.036,.07,.07,3.4],[.23,.484,.036,.07,.07,3.4],[.248,.484,.03,.03,.03,3]],{n:5}),'M',0x24262a,{m:K.pos(0,0,s*.325)});if(K.fino)for(const[a,b]of[[.08,.43],[.22,.43],[.08,.54],[.22,.54]])K.pon(K.cil([a,b,s*.33],[a,b,s*.366],.008,.008,6),'M',CROMO);
  K.pon(K.tubo([[.22,.44,s*.27],[.31,.40,s*.24],[.28,.29,s*.13],[.1,.25,s*.06],[-.1,.25,s*.07]],.021,{m:12,n:18}),'M',0xa58b6a);K.pon(K.tubo([[.05,.52,s*.25],[-.05,.56,s*.18],[-.13,.62,s*.1]],.024,{m:12,n:8}),'N',0x1a1b1e)}
 tapa(K,.03,.47,-.13,.075,.02,0x3f434a,{t:6});
 K.pon(K.plancha([[.38,.44,-.11],[.24,.235,-.13],[-.06,.225,-.12]],[[.38,.44,.11],[.24,.235,.13],[-.06,.225,.12]],{hacia:[.4,-1,0],b:.02,g:.008,nu:16,nv:9}),'M',ALU);
 K.pon(K.cuerpo([[-.05,.25,.05,.04,.03],[-.2,.26,.08,.045,.04,3],[-.3,.28,.05,.04,.03]],{n:4}),'M',GRAF);
 // cardan (monobrazo) y chasis
 K.pon(K.barrido([[-.14,.46,.07],[-.4,.40,.115],[xR+.05,RR+.01,.115],[xR-.045,RR,.11]],[[.045,.055],[.04,.045],[.048,.055],[.03,.035]],{e:2.6,m:18,n:16}),'M',0x32353b);tapa(K,xR,RR,.15,.06,.022,GRAF,{t:6});muelle(K,[-.18,.50,0],[-.16,.80,0],.044,AZ);
 const T=(...a)=>K.pon(K.tubo(a,.015,{m:10}),'L',0x17191d,{dos:1});T([.40,1.02,.03],[.18,.88,.13],[-.15,.78,.13],[-.50,.88,.11],[-.86,.96,.09]);T([.39,.86,.03],[.24,.66,.12]);T([-.15,.78,.13],[-.17,.5,.12]);T([-.17,.56,.12],[-.5,.86,.11]);K.pon(K.cil([.42,.85,0],[.385,1.06,0],.036,.036,18),'L',0x17191d);
 // depósito ancho, flancos y toma de aire
 const D=[[.42,1.0,.05,.03,.05],[.36,1.01,.15,.085,.09,2.8],[.2,1.02,.19,.115,.13,2.8],[.03,.97,.165,.115,.12,2.8],[-.10,.90,.10,.06,.06,2.6]];K.pon(K.cuerpo(D,{n:9,m:38}),'P',P0);K.pon(K.pegado(D,.12,.95,PI*.38,PI*.62,{d:.004}),'N',0x191a1d);calcaEn(K,D,.70,.26,-.1,.34,'nom');K.pon(K.torno([[.001,.012],[.03,.012],[.038,.006],[.04,0]],26,K.pos(.18,1.14,0,-PI/2)),'M',ALU);
 K.pon(K.plancha([[.62,1.05,.10],[.44,1.03,.185],[.22,.98,.215],[.02,.92,.18]],[[.56,.86,.15],[.42,.74,.215],[.28,.72,.215],[.12,.82,.185]],{b:.025,g:.007,nu:24,nv:10}),'L',AZ,{dos:1});K.pon(K.plancha([[.58,.875,.155],[.44,.76,.222],[.30,.735,.222]],[[.50,.76,.16],[.40,.64,.20],[.30,.66,.20]],{b:.01,g:.006,nu:12,nv:6}),'N',0x17181b,{dos:1});
 K.pon(K.caja(.028,.24,.14,.006,K.pos(.42,.72,.11,0,.2,.1)),'M',0x24262a,{dos:1});
 // pico, careta con doble faro, cúpula y parabrisas con soportes
 K.pon(K.plancha([[.50,.985,-.10],[.72,.955,-.075],[.90,.90,-.035],[.965,.87,-.008]],[[.50,.985,.10],[.72,.955,.075],[.90,.90,.035],[.965,.87,.008]],{hacia:[0,1,0],b:.028,g:.008,nu:20,nv:10}),'P',P0);K.pon(K.plancha([[.56,.93,-.075],[.72,.915,-.055],[.86,.885,-.03]],[[.56,.93,.075],[.72,.915,.055],[.86,.885,.03]],{hacia:[0,1,0],b:.02,g:.006,nu:14,nv:7}),'N',0x17181b);
 K.pon(K.cuerpo([[.46,1.10,.14,.09,.11,3],[.56,1.09,.145,.085,.09,3],[.64,1.06,.11,.06,.05,2.8],[.665,1.05,.06,.03,.03]],{n:6,m:32}),'L',0x1b1c20);
 for(const s of[1,-1]){K.pon(K.cuerpo([[.61,1.075,.048,.036,.034,2.8],[.662,1.068,.04,.03,.028,2.6],[.672,1.066,.02,.014,.014]],{n:4,m:22}),'F',0xffffff,{m:K.pos(0,0,s*.056)});K.pon(K.tubo([[.655,1.105,s*.02],[.645,1.112,s*.06],[.615,1.105,s*.11],[.60,1.06,s*.125]],.006,{m:8,n:10}),'F')}
 K.pon(K.plancha([[.56,1.17,-.135],[.605,1.17,-.07],[.615,1.17,0],[.605,1.17,.07],[.56,1.17,.135]],[[.40,1.44,-.12],[.425,1.485,-.065],[.43,1.495,0],[.425,1.485,.065],[.40,1.44,.12]],{hacia:[1,.4,0],b:.03,g:.004,nu:20,nv:12}),'V');
 for(const s of[1,-1])K.pon(K.tubo([[.50,1.15,s*.11],[.49,1.28,s*.115]],.008),'N',NEGRO);cuadro(K,.47,1.22,1.0,.18,.10,'');
 // asiento a dos alturas, colín, parrilla y maletas
 K.pon(K.cuerpo([[-.05,.93,.08,.02,.04,3],[-.14,.89,.13,.035,.04,3],[-.30,.885,.165,.04,.045,3],[-.40,.905,.15,.055,.05,3]],{n:7}),'N',0x1b1b1d);K.pon(K.cuerpo([[-.37,.945,.12,.03,.05,3],[-.48,.955,.15,.04,.05,3],[-.66,.965,.14,.035,.05,3],[-.72,.96,.08,.015,.03,3]],{n:7}),'N',0x1b1b1d);
 K.pon(K.cuerpo([[-.12,.86,.12,.03,.05,3],[-.36,.875,.15,.03,.05,3],[-.68,.915,.13,.03,.045,3],[-.82,.95,.07,.02,.025,3]],{n:6}),'P',P0);
 for(const s of[1,-1])K.pon(K.tubo([[-.58,.96,s*.16],[-.74,1.0,s*.155],[-.96,1.01,s*.12],[-.98,1.01,0]],.009,{m:8,n:12}),'M',0x24262a);for(const x of[-.76,-.83,-.90])K.pon(K.tubo([[x,1.0,-.14],[x,1.0,.14]],.007),'M',0x24262a);
 for(const s of[1,-1]){const m=K.pos(-.67,.77,s*.30);K.pon(K.caja(.40,.30,.17,.02).applyMatrix4(m),'M',0xb9bdc2);K.pon(K.caja(.41,.06,.18,.02,K.pos(0,.15,0)).applyMatrix4(m),'M',0x9da2a8);if(K.fino){for(const a of[-1,1])for(const b of[-1,1])for(const h of[-.13,.115])K.pon(K.caja(.035,.045,.045,.01,K.pos(a*.188,h,b*.075)).applyMatrix4(m),'N',0x1b1c1f);for(const x of[-.12,.12])K.pon(K.caja(.03,.06,.014,.004,K.pos(x,.11,s*.092)).applyMatrix4(m),'N',0x1b1c1f);for(const y of[-.06,0,.06])K.pon(K.caja(.29,.008,.006,.002,K.pos(0,y-.01,s*.0855)).applyMatrix4(m),'M',0x8d9298)}
  K.pon(K.tubo([[-.52,.90,s*.13],[-.52,.90,s*.205],[-.82,.90,s*.205],[-.82,.93,s*.12]],.009,{m:8,n:12}),'M',0x24262a)}
 // defensas tubulares, cubrepuños, manillar alto
 K.pon(K.tubo([[.30,.80,.13],[.37,.72,.26],[.33,.56,.37],[.26,.38,.33],[.24,.30,.13]],.0125,{m:10,n:26}),'M',0x26282c,{dos:1});
 mandos(K,[[.38,1.16,0],[.39,1.17,.08],[.37,1.225,.18],[.315,1.23,.30],[.275,1.215,.425]],{r:.014,espejo:[.40,1.385,.36]});const F={p:'di'};K.pon(K.plancha([[.345,1.275,.46],[.40,1.285,.40],[.415,1.275,.31],[.39,1.255,.23]],[[.31,1.19,.465],[.375,1.17,.40],[.39,1.165,.31],[.385,1.19,.23]],{hacia:[1,0,0],b:.018,g:.006,nu:16,nv:7}),'N',0x1a1b1e,{...F,dos:1});for(const s of[1,-1])K.pon(K.cil([.40,1.08,s*.05],[.385,1.165,s*.05],.016,.016,12),'M',GRAF,F);
 estribos(K,-.17,.38,.19);inter(K,.60,.96,.17,'');K.pon(K.caja(.03,.03,.11,.008,K.pos(-.99,.985,0)),'R');K.pon(K.caja(.01,.012,.08,.003,K.pos(-1.003,.985,0)),'B');matricula(K,-1.03,.74,{de:[-.80,.93,0]});guarda(K,xR,RR,RR+.03,.09,1.3,2.5,'N',NEGRO,'');
 silencioso(K,[[-.28,.27,.05],[-.36,.36,.10],[-.42,.47,-.0],[-.44,.55,-.12]].map(p=>[p[0],p[1],-abs(p[2])]),[[.026,.026],[.026,.026],[.026,.026],[.03,.03]],{col:0x8b9097,e:2,boca:.012});silencioso(K,[[-.42,.52,-.16],[-.50,.53,-.165],[-.78,.56,-.17],[-.86,.57,-.17]],[[.035,.035],[.05,.052],[.048,.052],[.036,.04]],{col:0x9a9fa6});
 if(pil)piloto(K,{hip:[-.24,1.005],hom:[-.06,1.50],mano:[.295,1.245,.36],rod:[.19,.86,.26],tob:[-.15,.46,.205],mira:-.05,chaq:0x8f8b80,chaq2:0x1c4a9c,pant:0x33343a,joroba:.02})},

// ---- 5 · Atlántica 1800: gran turismo, carenado ancho con cúpula, seis cilindros planos, maletas integradas, baúl y respaldo
(K,pil)=>{const xF=.85,xR=-.83,RF=.325,RR=.33,P0=0xffffff;
 rueda(K,'rd',RF,.13,.232,{col:0x3a3d43,radios:7,filo:0xc7ccd2,discos:[[.07,.15],[-.07,.15]],onda:false});rueda(K,'rt',RR,.19,.205,{col:0x3a3d43,radios:7,filo:0xc7ccd2,discos:[[-.095,.14]],onda:false});
 horquilla(K,xF,RF,.56,.93,.112,{inv:false,col:CROMO,col2:0x3a3d43,pinzas:0x9a9da3,rd:.15,zd:.074});guarda(K,xF,RF,RF+.03,.085,.55,2.8,'P',P0,'di',{caida:.5,falda:.06,punta:.2});
 // motor plano de seis cilindros
 K.pon(K.recorte([[-.2,.24],[-.24,.42],[-.1,.52],[.28,.52],[.40,.42],[.38,.26],[.2,.2],[-.05,.2]],.34,{b:.02}),'M',0x2a2d32);for(const s of[1,-1]){K.pon(K.cuerpo([[-.075,.40,.04,.05,.05,4],[-.05,.40,.06,.08,.08,4],[.36,.40,.06,.08,.08,4],[.385,.40,.04,.05,.05,4]],{n:5}),'M',ALU,{m:K.pos(0,0,s*.24)});K.pon(K.caja(.36,.055,.02,.012,K.pos(.155,.42,s*.30)),'M',CROMO);if(K.fino)for(let k=0;k<4;k++)K.pon(K.caja(.36,.005,.012,.002,K.pos(.155,.345+k*.012,s*.302)),'M',GRAF);
  for(const x of[.04,.155,.27])K.pon(K.tubo([[x,.33,s*.25],[x-.02,.25,s*.235],[x-.12,.205,s*.21]],.02,{m:10,n:8}),'M',CROMO);
  silencioso(K,[[.24,.205,s*.21],[-.1,.20,s*.215],[-.4,.215,s*.23],[-1.10,.25,s*.24]],[[.026,.026],[.03,.03],[.05,.046],[.052,.046]],{e:2.4,col:CROMO,boca:.032})}
 basculante(K,xR,RR,-.26,.38,{col:0x2c2f35,z:.12});
 // carenado: morro ancho, costados envolventes y tomas de calor
 K.pon(K.cuerpo([[.30,.86,.25,.13,.16,3.4],[.48,.87,.30,.16,.20,3.2],[.66,.88,.31,.14,.17,3],[.80,.87,.25,.09,.11,2.8],[.88,.85,.14,.04,.05,2.6],[.90,.845,.03,.01,.012]],{n:7,m:44}),'P',P0);
 K.pon(K.plancha([[.66,.76,.30],[.46,.72,.345],[.24,.74,.33],[.05,.80,.25]],[[.60,.50,.24],[.48,.42,.29],[.34,.50,.31],[.12,.60,.27]],{b:.035,g:.008,nu:24,nv:12}),'P',P0,{dos:1});K.pon(K.plancha([[.52,.66,.345],[.36,.67,.36]],[[.49,.53,.325],[.37,.56,.338]],{b:.004,g:.004,nu:4,nv:5}),'N',0x0f1012,{dos:1});if(K.fino)for(let k=0;k<4;k++)K.pon(K.tubo([[.515,.645-k*.028,.352-k*.004],[.368,.655-k*.026,.366-k*.004]],.004,{m:6}),'M',CROMO,{dos:1});
 K.pon(K.tubo([[.62,.80,.318],[.44,.77,.36],[.22,.79,.345],[.06,.83,.262]],.006,{m:8,n:18}),'M',CROMO,{dos:1});K.pon(K.tubo([[.40,.40,.22],[.44,.34,.33],[.36,.29,.375],[.24,.28,.36],[.18,.30,.2]],.014,{m:10,n:18}),'M',CROMO,{dos:1});
 // faros dobles con parrilla cromada
 for(const s of[1,-1]){K.pon(K.plancha([[.885,.875,.035*s],[.845,.90,.13*s],[.745,.915,.235*s]],[[.90,.845,.04*s],[.865,.83,.145*s],[.765,.835,.255*s]],{b:.004,g:.006,nu:12,nv:5,hacia:[1,0,0]}),'F');K.pon(K.tubo([[.897,.835,.03*s],[.862,.815,.15*s],[.76,.82,.26*s]],.006,{m:8,n:10}),'M',CROMO);K.pon(K.cuerpo([[.80,.745,.045,.03,.03,2.6],[.835,.745,.04,.026,.026,2.4],[.843,.745,.015,.01,.01]],{n:4,m:18}),'F',0xffffff,{m:K.pos(-.07,-.0,s*.185)})}
 // cúpula grande, consola y pantallas
 K.pon(K.plancha([[.62,1.0,-.24],[.70,1.0,-.12],[.72,1.0,0],[.70,1.0,.12],[.62,1.0,.24]],[[.36,1.33,-.225],[.42,1.41,-.12],[.435,1.43,0],[.42,1.41,.12],[.36,1.33,.225]],{hacia:[1,.4,0],b:.035,g:.004,nu:22,nv:14}),'V');K.pon(K.cuerpo([[.30,.99,.17,.05,.06,4],[.46,1.03,.21,.05,.06,4],[.58,1.02,.18,.03,.05,3]],{n:5}),'N',0x18191c);cuadro(K,.42,1.10,.95,.24,.09,'');
 // depósito/consola, asientos tipo butaca, respaldo y reposabrazos
 const D=[[.36,.90,.15,.06,.10,3],[.22,.93,.18,.075,.13,3],[.05,.90,.17,.075,.12,3],[-.08,.84,.12,.05,.08,3]];K.pon(K.cuerpo(D,{n:8,m:36}),'P',P0);K.pon(K.pegado(D,.05,.9,PI*.36,PI*.64,{d:.004}),'N',0x18191c);
 K.pon(K.cuerpo([[-.04,.81,.09,.03,.05,3],[-.14,.785,.17,.04,.06,3],[-.32,.785,.21,.05,.07,3],[-.44,.82,.19,.085,.07,3],[-.49,.86,.13,.05,.07,3]],{n:8}),'N',0x1d1a19);K.pon(K.cuerpo([[-.47,.90,.14,.03,.07,3],[-.56,.905,.185,.045,.07,3],[-.74,.915,.18,.05,.07,3],[-.82,.93,.13,.03,.06,3]],{n:8}),'N',0x1d1a19);
 K.pon(K.cuerpo([[-.045,0,.15,.13,.13,3.4],[0,0,.165,.145,.14,3.4],[.04,0,.14,.12,.12,3.2]],{n:5}),'N',0x1d1a19,{m:K.pos(-.83,1.12,0,0,0,.16)});K.pon(K.caja(.24,.045,.06,.018,K.pos(-.71,1.02,.235)),'N',0x1d1a19,{dos:1});
 if(K.fino)for(const x of[-.22,-.3,-.38])K.pon(K.barrido([[x,.80,-.15],[x,.838+(-x-.22)*.12,-.05],[x,.838+(-x-.22)*.12,.05],[x,.80,.15]],[[.003,.003],[.004,.004],[.004,.004],[.003,.003]],{m:6,n:8}),'N',0x0c0a0a);
 // cuerpo trasero, maletas, baúl con franja de luz y antenas
 K.pon(K.cuerpo([[-.10,.68,.15,.10,.10,3],[-.32,.69,.19,.11,.2,3],[-.6,.74,.20,.15,.2,3],[-1.02,.80,.18,.17,.12,3],[-1.10,.80,.12,.06,.06,3]],{n:6}),'P',P0);
 {const M=[[-.50,.62,.02,.06,.06,3],[-.56,.62,.105,.15,.15,3.4],[-.8,.62,.125,.165,.16,3.4],[-1.06,.63,.115,.15,.145,3.2],[-1.13,.63,.05,.07,.07,3]];K.pon(K.cuerpo(M,{n:8,m:36}),'P',P0,{m:K.pos(0,0,.235),dos:1});K.pon(K.tubo([[-.55,.66,.345],[-.8,.665,.366],[-1.07,.67,.352]],.006,{m:8,n:10}),'M',CROMO,{dos:1})}
 const B=[[-.84,1.02,.18,.10,.08,3.6],[-.90,1.03,.25,.17,.12,3.8],[-1.08,1.04,.265,.18,.13,3.8],[-1.2,1.03,.235,.14,.11,3.4],[-1.25,1.02,.15,.07,.06,3]];K.pon(K.cuerpo(B,{n:8,m:44}),'P',P0);K.pon(K.tubo([[-.86,1.06,.235],[-1.06,1.07,.268],[-1.2,1.06,.232],[-1.25,1.05,.12],[-1.262,1.05,0]],.006,{m:8,n:20}),'M',CROMO,{dos:1});calcaEn(K,B,.62,.3,-.25,.02,'nom');
 K.pon(K.plancha([[-1.268,1.02,-.0],[-1.253,1.02,.12],[-1.20,1.02,.21]],[[-1.262,.985,0],[-1.246,.985,.12],[-1.195,.985,.205]],{hacia:[-1,0,0],b:.004,g:.008,nu:12,nv:4}),'R',0xffffff,{dos:1});K.pon(K.caja(.01,.016,.18,.004,K.pos(-1.272,.965,0)),'B');for(const s of[1,-1]){K.pon(K.caja(.02,.10,.10,.012,K.pos(-1.135,.66,s*.24)),'R');K.pon(K.tubo([[-1.02,.95,s*.255],[-1.16,1.52,s*.27]],.0028,{m:5}),'N',NEGRO)}
 K.pon(K.caja(.005,.125,.175,.002,K.pos(-1.13,.74,0,0,0,-.12)),'N',0x191a1d);calca(K,.165,.115,K.pos(-1.134,.74,0,0,-PI/2,0).multiply(new K.THREE.Matrix4().makeRotationX(.12)),'mat','');guarda(K,xR,RR,RR+.03,.1,1.7,3.05,'N',0x17181b,'');
 // manillar, espejos integrados y estriberas de plataforma
 K.esp={x:.56,y:1.03,z:.385,ry:.2,rz:.05,dx:-.0065,w:.076,h:.042,p:''};
 mandos(K,[[.44,1.0,.06],[.40,1.05,.14],[.30,1.07,.25],[.17,1.05,.375]],{r:.014,col:CROMO,contra:CROMO,maneta:CROMO});K.pon(K.cuerpo([[-.004,0,.085,.05,.045,3.2],[.02,0,.09,.055,.05,3],[.06,0,.06,.035,.03,2.6],[.08,0,.02,.01,.01]],{n:4,m:26}),'P',P0,{m:K.pos(.56,1.03,.385,0,.2,.05),dos:1});K.pon(K.barrido([[.58,.97,.28],[.575,1.01,.34]],[[.02,.014],[.02,.014]],{n:2,m:10}),'P',P0,{dos:1});
 K.pon(K.caja(.27,.016,.09,.007,K.pos(.0,.29,.31)),'M',GRAF,{dos:1});K.pon(K.caja(.25,.008,.075,.003,K.pos(.0,.30,.31)),'N',0x141415,{dos:1});
 if(pil)piloto(K,{hip:[-.29,.93],hom:[-.18,1.45],mano:[.215,1.08,.33],rod:[.16,.80,.255],tob:[-.03,.375,.29],pie:.0,mira:-.04,chaq:0x4c1220,chaq2:0x1a1a1d,joroba:.02})}];
// ================= montaje =================
// une lo que hay en un taller: una entrada por grupo y material
function junta(K){const R=[];
 for(const e of K.G.values()){let n=0;for(const l of e.L)n+=l[0].length/3;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const l of e.L){P.set(l[0],o*3);N.set(l[1],o*3);C.set(l[2],o*3);U.set(l[3],o*2);o+=l[0].length/3}R.push({part:e.part,mat:e.mat,n,P,N,C,U})}
 return R}
// piezas ya juntas por grupo y material; se guardan para no volver a calcularlas
function partes(THREE,i,q,pil){const k=i+'|'+q+'|'+(pil==='pov'?2:pil?1:0);let c=CACHE.get(k);if(c)return c;const K=taller(THREE,q);K.pov=pil==='pov';MOTOS[i](K,pil);const R=junta(K);
 const EJ=[[.725,.298,-.695,.312],[.72,.30,-.70,.318],[.665,.232,-.60,.232],[.93,.335,-.74,.325],[.77,.345,-.735,.335],[.85,.325,-.83,.33]][i];
 c={R,eje:K.eje||{x:.45,y:.85,a:.42},rd:[EJ[0],EJ[1]],rt:[EJ[2],EJ[3]],pose:K.pose,cua:K.cua,esp:K.esp,man:K.man};CACHE.set(k,c);return c}
const geoDe=(THREE,r,f=1,dx=0,dy=0)=>{const g=new THREE.BufferGeometry(),P=new Float32Array(r.P.length);for(let i=0;i<P.length;i+=3){P[i]=r.P[i]*f+dx;P[i+1]=r.P[i+1]*f+dy;P[i+2]=r.P[i+2]*f}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(r.N,3));if('LMN'.includes(r.mat))g.setAttribute('color',new THREE.BufferAttribute(r.C,3));if(r.mat==='A')g.setAttribute('uv',new THREE.BufferAttribute(r.U,2));return g};
// textura de calcas: nombre, matrícula, cuadro digital y dorsal
function textura(THREE,i){if(TEX.has(i))return TEX.get(i);const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.clearRect(0,0,512,512);x.textAlign='center';x.textBaseline='middle';
 const claro=[1,1,0,0,0,1][i];x.fillStyle=x.strokeStyle=i===3?'#d9b25a':i===5?'#e9d9b0':claro?'#ffffff':'#15161a';x.font=(i===3||i===2?'italic 700 74px Georgia,serif':'italic 900 76px "Arial Black",Arial,sans-serif');x.save();x.translate(256,60);const w=x.measureText(NOM[i]).width;x.scale(Math.min(1,480/w),1);x.fillText(NOM[i],0,0);x.restore();x.fillRect(40,108,432,6);
 // matrícula española inventada
 x.fillStyle='#f4f4f0';x.fillRect(0,128,256,128);x.strokeStyle='#111';x.lineWidth=5;x.strokeRect(5,133,246,118);x.fillStyle='#1f49a8';x.fillRect(8,136,36,112);x.fillStyle='#ffd23a';x.font='700 24px Arial';x.fillText('★',26,164);x.fillStyle='#fff';x.fillText('E',26,218);x.fillStyle='#111';x.font='800 50px Arial';x.fillText('00'+(26+i*11),148,166);x.fillText('GTV',148,220);
 // cuadro digital
 const g=x.createLinearGradient(256,128,512,256);g.addColorStop(0,'#0a1420');g.addColorStop(1,'#12304a');x.fillStyle=g;x.fillRect(256,128,256,128);x.lineWidth=9;x.strokeStyle='#23394b';x.beginPath();x.arc(384,250,92,PI*1.08,PI*1.92);x.stroke();x.strokeStyle='#38d6ff';x.beginPath();x.arc(384,250,92,PI*1.08,PI*1.55);x.stroke();x.strokeStyle='#ff4a3a';x.beginPath();x.arc(384,250,92,PI*1.8,PI*1.92);x.stroke();x.fillStyle='#fff';x.font='800 44px Arial';x.fillText('50',384,216);x.font='600 14px Arial';x.fillText('km/h',384,244);x.fillStyle='#ffd23a';x.font='800 30px Arial';x.fillText('3',476,160);x.fillStyle='#7be08a';x.fillRect(268,238,44,7);x.fillStyle='#ffa52a';x.fillRect(456,238,30,7);
 // dorsal
 x.fillStyle='#fff';x.beginPath();x.ellipse(128,384,118,96,0,0,7);x.fill();x.fillStyle='#15161a';x.font='italic 900 130px "Arial Black",Arial';x.fillText('36',122,392);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;TEX.set(i,t);return t}
function materiales(THREE,T,i){return{P:T('pintura',COLP[i],{metalness:i===4?.15:.55,roughness:.22,envMapIntensity:1.3}),L:T('moto',0xffffff,{vertexColors:true,metalness:.12,roughness:.2}),M:T('moto',0xffffff,{vertexColors:true,metalness:.88,roughness:.27}),N:T('moto',0xffffff,{vertexColors:true,metalness:.02,roughness:.74}),
 V:T('cristal',0x1a2630,{metalness:.6,roughness:.05,transparent:true,opacity:.42,depthWrite:false}),F:T('faro',0xffffff,{emissive:0xf2f8ff,emissiveIntensity:1.6}),R:T('piloto',0xb00a12,{emissive:0xff1420,emissiveIntensity:1.3}),B:T('moto',0x5a0508,{emissive:0xff1010,emissiveIntensity:.05,roughness:.3,metalness:0}),
 A:T('moto',0xffffff,{map:textura(THREE,i),transparent:false,alphaTest:.45,roughness:.35,metalness:.05,side:THREE.DoubleSide})}}
const ESC=1.13;   // de metros a las unidades de los demás vehículos del menú
// grupo para el menú: ruedas sueltas para girarlas
function grupo(THREE,T,i,o={}){const c=partes(THREE,i,o.q??1,!!o.piloto),M=materiales(THREE,T,i),g=new THREE.Group(),W=[];g.userData.ejeMoto=c;
 for(const k of['rd','rt']){const w=new THREE.Group();w.position.set(c[k][0]*ESC,c[k][1]*ESC,0);w.name=k;g.add(w);W.push(w)}
 for(const r of c.R){const m=new THREE.Mesh(geoDe(THREE,r,ESC),M[r.mat]);m.name=r.mat==='P'?'carroceria':'moto_'+r.mat;(r.part==='rd'?W[0]:r.part==='rt'?W[1]:g).add(m)}
 g.userData.wheels=W;return g}
return{n:MOTOS.length,taller,junta,partes,geoDe,materiales,grupo,ESC,COLP}})();
// ---------- fin de motosreal.js
