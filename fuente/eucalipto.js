// ---------- eucalipto (eucalipto.js)
// Eucalipto low-poly para los árboles de *_inst.json con a[6]===2 (de momento, el eucaliptal de Monteferro en baiona_inst.json).
// Tronco claro y liso con parches ocre y gris y la base parda donde se desprende la corteza; ramas que suben casi en vertical
// y copa fina, alta y abierta de racimos facetados verde azulado (más plateados arriba). El color va en el modelo: la
// instancia lleva un tono casi blanco. Tres variantes con su giro al azar y tres niveles de detalle como las frondosas
// (cerca ~560 triángulos, medio ~250, lejos ~50), registrados en LOD_ARB/LOD_MID. El tronco lleva hoja=.7 para que hojas()
// y gpuArbol() no lo pinten pardo y le den el moteado de la corteza. Unidad: alto 1 y radio de copa 1 (la instancia escala r,h,r).
const _EUCA=[];
function _eucaGeo(sem,niv){let s=sem;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
 const up=new THREE.Vector3(0,1,0),C=new THREE.Color(),parts=[];
 const tinte=(g,ho,f)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.deleteAttribute('normal');const p=g.attributes.position.array,n=p.length/3,c=new Float32Array(n*3);
  for(let i=0;i<p.length;i+=9){const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,nl=Math.hypot(nx,ny,nz)||1;f(C,(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3,ny/nl);
   for(let v=0;v<9;v+=3){c[i+v]=C.r;c[i+v+1]=C.g;c[i+v+2]=C.b}}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('hoja',new THREE.BufferAttribute(new Float32Array(n).fill(ho),1));parts.push(g)};
 const corteza=(c,x,y,z)=>{const n=Math.sin(x*190+y*17)*Math.cos(z*170-y*23)+Math.sin(y*51+x*60)*.5;
  if(y<.3&&n>.2-y)c.setHex(n>.75?0x6f5643:0x8b745c);else if(n>.8)c.setHex(0xc9a97f);else if(n<-.85)c.setHex(0xb7b6ad);else c.setHex(y>.6?0xe6dfd0:0xdad2c2)};
 const tubo=(a,b,r0,r1,ld)=>{const d=new THREE.Vector3().subVectors(b,a),L=d.length();const g=new THREE.CylinderGeometry(r1,r0,L,ld,1,true);
  g.applyMatrix4(new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(up,d.clone().normalize()),new THREE.Vector3(1,1,1)));tinte(g,.7,corteza)};
 const pal=[0x4d7556,0x5f8a66,0x557d5f,0x6b8f72];
 const racimo=(cx,cy,cz,sz,sy)=>{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position,base=pal[Math.floor(R()*pal.length)],ry=R()*6.28,cs=Math.cos(ry),sn=Math.sin(ry);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.28*(Math.sin(x*5.1+y*3.7+sem)*.5+Math.sin(z*4.3-x*2.9)*.5);
   p.setXYZ(i,cx+(x*cs-z*sn)*sz*k,cy+y*sy*k,cz+(x*sn+z*cs)*sz*k)}
  tinte(g,1,(col,x,y,z,ny)=>{col.setHex(base);if(ny>.45)col.lerp(C.setHex(0x9db59c),.35);else if(ny<-.3)col.multiplyScalar(.72)})};
 // esqueleto (el mismo en los tres niveles: mismo azar)
 const R0=.014,N=6,ph=R()*6.28,ang=R()*6.28,curva=.016,tr=[];
 for(let i=0;i<=N;i++){const t=i/N,b=curva*Math.sin(t*2.2+ph)*t;tr.push(new THREE.Vector3(Math.cos(ang)*b,t*.9,Math.sin(ang)*b))}
 const rT=t=>R0*(1-t*.8)*(1+.6*Math.max(0,.1-t)/.1);
 if(niv===2)tubo(tr[0],tr[N],rT(0),rT(1),4);else{const st=niv?2:1;for(let i=0;i<N;i+=st)tubo(tr[i],tr[i+st],rT(i/N),rT((i+st)/N),niv?4:5)}
 const T=.085,ramas=[];
 for(let i=0;i<5;i++){const t=.48+i*.085+R()*.04,o=tr[Math.min(N-1,Math.floor(t*N))],a=i*2.4+R()*.8,el=.8+R()*.45,L=.11+R()*.06;
  const d=new THREE.Vector3(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)),e=o.clone().addScaledVector(d,L),a2=a+(R()<.5?.9:-.9);
  const mid=o.clone().addScaledVector(d,L*.55),e2=mid.clone().addScaledVector(new THREE.Vector3(Math.cos(a2)*.5,.85,Math.sin(a2)*.5).normalize(),L*.45);
  ramas.push([o,e,mid,e2,rT(t)*.5,T*(.8+R()*.4),T*(.6+R()*.3),R(),R(),R(),R()])}
 if(niv===2){// lejos: dos racimos alargados en la copa
  racimo(0,.82,0,.13,.15);racimo(.03,.64,-.02,.12,.13)}
 else for(const[o,e,mid,e2,rb,t1,t2,u1,u2,u3,u4]of ramas){tubo(o,e,rb,rb*.35,4);
  if(!niv)tubo(mid,e2,rb*.45,rb*.2,4);
  const n1=niv?1:1+(u1<.5),n2=niv?0:1+(u2<.4);
  for(let k=0;k<n1;k++)racimo(e.x+(u3-.5)*t1*1.2*k,e.y-u4*t1*.6*k,e.z+(u4-.5)*t1*1.2*k,t1*(.65+.25*(1-k)),t1*(.75+.3*(1-k)));
  if(!niv)racimo(mid.x,mid.y-t2*.2,mid.z,t2*.6,t2*.7);
  for(let k=0;k<n2;k++)racimo(e2.x+(u4-.5)*t2*k,e2.y-u3*t2*.5*k,e2.z+(u3-.5)*t2*k,t2*.7,t2*.85);
  if(niv===1)racimo(e2.x,e2.y,e2.z,t2*.65,t2*.8)}
 if(niv<2){racimo(tr[N].x,tr[N].y+T*.2,tr[N].z,T*.75,T*.85);racimo(tr[N-1].x+.01,tr[N-1].y,tr[N-1].z,T*.5,T*.6)}
 const g=mergeGeometries(parts);g.computeVertexNormals();return g}
// normaliza las tres versiones con la misma medida (la de cerca): alto 1 y radio de copa 1
function EUCA_GEOS(){if(_EUCA.length)return _EUCA;
 for(const sem of[4111,9277,15013]){const G=[0,1,2].map(n=>_eucaGeo(sem,n));G[0].computeBoundingBox();const b=G[0].boundingBox;
  const rx=Math.max(-b.min.x,b.max.x,-b.min.z,b.max.z),hy=b.max.y;for(const g of G){g.scale(1/rx,1/hy,1/rx);g.computeVertexNormals()}
  LOD_ARB.set(G[0],G[2]);LOD_MID.set(G[0],G[1]);_EUCA.push(G[0])}
 return _EUCA}
function eucaPlantar(L,trozos,cols){const mt=new THREE.MeshStandardMaterial({roughness:.88,metalness:0,vertexColors:true});recorteVista(mt);hojas(mt);
 const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(),ay=new THREE.Vector3(0,1,0);
 const pon=(im,[x,y,z,r,h,c],i)=>{q.setFromAxisAngle(ay,((x*7.13+y*3.71)%6.283+6.283)%6.283);M4.compose(v.set(x,z,y),q,sc.set(r,h,r));im.setMatrixAt(i,M4);im.setColorAt(i,cols[c])};
 EUCA_GEOS().forEach((g,k)=>{const sub=L.filter((a,i)=>i%3===k);if(sub.length)trozos(sub,g,mt,'arboles',pon)});
 const E=window.__EUCA||(window.__EUCA={n:0,geos:_EUCA});E.n+=L.length}   // en la consola, __EUCA.n = eucaliptos plantados
// ---------- fin de eucalipto.js
