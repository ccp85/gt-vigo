// ---------- Camelios en la Avenida das Camelias (camelias.js) ----------
// Camelios (Camellia japonica) de unos 2,5 m en la zona peatonal de toda la Avenida das Camelias, a los dos lados:
// árbol formado de tronco corto (1 m libre para pasar por debajo), copa ovalada de hoja perenne verde oscuro y brillante,
// y en flor (en Vigo florecen en invierno): rosa, rojo, blanco o rosa claro según el árbol, con algunos pétalos caídos en
// el alcorque de granito. Uno cada ~7 m, a 0,8 m del bordillo y solo donde la acera es ancha y está libre.
// Las posiciones van horneadas en camelias.json (herramientas/camelias_hornear.py, que abre webgl.html?camelias=calcular y
// busca con rayos desde el eje de la calle el bordillo y la acera libre). Sin el archivo se buscan con rayos al cargar.
// La calle se trata por tramos: cada tramo se pone cuando su suelo está cargado y se oculta si la zona se descarga.
// Con ?camelias=0 no se ponen. En la consola, __CML.
const CML={on:true,hecha:0,t:0,tramos:null,lista:[],n:0,err:null};window.__CML=CML;
try{const v=new URLSearchParams(location.search).get('camelias');if(v==='0')CML.on=false;CML.calcular=v==='calcular'}catch(e){}
const CML_K=.0139;// u por metro
setInterval(()=>{if(CML.on&&!CML.hecha)try{cmlChk()}catch(e){}},1500);// además de subeZonas, que no siempre se llama
const cmlHash=(x,z,k)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
function cmlChk(){if(!CML.on)return;const ahora=performance.now();if(ahora-CML.t<900)return;CML.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA)return;
 if(!CML.tramos){if(CML.cargando)return;CML.cargando=1;cmlPrepara().catch(e=>{console.warn('camelias',e);CML.err=String(e)});return}
 if(CML.ocupado)return;
 for(const T of CML.tramos){const cargado=T.pts.every(p=>sueloRap(p[0],p[1])!=null);
  if(T.G){if(T.G.visible!==cargado)T.G.visible=cargado;continue}if(!cargado||T.malo){T.tf=0;continue}
  if(!T.tf){T.tf=ahora;continue}if(ahora-T.tf<2500)continue;// que termine de subir la zona
  CML.ocupado=1;cmlTramo(T).catch(e=>{console.warn('camelias',e);CML.err=String(e)+' '+String(e.stack).slice(0,500);T.malo=1}).finally(()=>{CML.ocupado=0});return}
 if(CML.tramos.every(T=>T.G||T.malo))CML.hecha=1}
async function cmlPrepara(){let calles=[];try{calles=await (await fetch('vigo_calles.json')).json()}catch(e){}
 let horno=null;if(!CML.calcular)try{const r=await fetch('camelias.json');if(r.ok){const j=await r.json();if(j&&Array.isArray(j.piezas))horno=j.piezas}}catch(e){}
 CML.horneado=!!horno;const LT=1.1,TR=[];
 for(const[nom,,segs]of calles){if(!/Camelias/.test(nom))continue;
  for(const s of segs){const pts=[];for(let i=0;i+1<s.length;i+=2)pts.push([s[i],s[i+1]]);
   // trocear la polilínea en tramos de ~LT u
   let cur=[pts[0]],acc=0;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=0;
    while(acc+(L-u)>LT){const du=LT-acc;u+=du;const p=[a[0]+(b[0]-a[0])*u/L,a[1]+(b[1]-a[1])*u/L];cur.push(p);TR.push(cur);cur=[p];acc=0}
    acc+=L-u;cur.push(b)}
   if(cur.length>1)TR.push(cur)}}
 CML.tramos=TR.map(pts=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}return{pts,bb:[x0,x1,z0,z1]}});
 // con horno: cada árbol a su tramo (el de eje más cercano)
 if(horno){for(const T of CML.tramos)T.horno=[];for(const a of horno){let best=null,bd=1e9;for(const T of CML.tramos)for(let i=0;i+1<T.pts.length;i++){const d=cmlDistSeg(a[0],a[2],T.pts[i],T.pts[i+1]);if(d<bd){bd=d;best=T}}if(best)best.horno.push(a)}}}
function cmlDistSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1e-9;let t=((x-a[0])*dx+(z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
async function cmlTramo(T){const K=CML_K,LT=!!window.LITE;let lista=T.horno;
 if(!lista){lista=await cmlBusca(T)}
 // ---- piezas en metros, juntadas por material ----
 const PART={piedra:[],tierra:[],tronco:[],copa:[],flor:[]};
 const col=(g,hex,v=0)=>{const c=new THREE.Color(hex);if(v){const h={};c.getHSL(h);c.setHSL(h.h,h.s,Math.max(0,Math.min(1,h.l*(1+v))))}const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const lim=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')g.deleteAttribute(k);return g};
 const pone=(l,g,x,y,z,rot,hex,v)=>{g=lim(g);g.rotateY(rot);g.scale(K,K,K);g.translate(x,y,z);g.computeVertexNormals();l.push(col(g,hex,v))};
 const caja=(w,h,d,dx,dy,dz)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(dx||0,(dy||0)+h/2,dz||0);return g};
 const cil=(r0,r1,h,s,dx,dy,dz)=>{const g=new THREE.CylinderGeometry(r1,r0,h,s);g.translate(dx||0,(dy||0)+h/2,dz||0);return g};
 const FLORES=[[0xd8406a,0xe0628a],[0xb8182e,0xcc2a3c],[0xf3eee9,0xfaf6f2],[0xeb93b1,0xf2b0c6],[0xd8406a,0xf3eee9]];// rosa, rojo, blanco, rosa claro, jaspeada
 const VERDES=[0x2a5229,0x2f5a2c,0x274b28,0x335f2f];
 for(const[x,y,z,r]of lista){const h1=cmlHash(x,z,1),h2=cmlHash(x,z,2),h3=cmlHash(x,z,3),e=.93+.14*h1;// e: 2,3-2,7 m
  // alcorque de granito con tierra
  pone(PART.piedra,caja(1.2,.06,.1,0,0,.55),x,y,z,r,0x9a958b);pone(PART.piedra,caja(1.2,.06,.1,0,0,-.55),x,y,z,r,0x9a958b);
  pone(PART.piedra,caja(.1,.06,1.0,.55,0,0),x,y,z,r,0x9a958b);pone(PART.piedra,caja(.1,.06,1.0,-.55,0,0),x,y,z,r,0x9a958b);
  pone(PART.tierra,caja(1.0,.035,1.0),x,y,z,r,0x46372a);
  // tronco corto y dos ramas que abren la copa
  const ht=1.0*e;pone(PART.tronco,cil(.075,.055,ht+.15,6),x,y,z,h2*6,0x6b5a4a);
  for(const s of[1,-1]){const g=cil(.04,.025,.55,5);g.rotateZ(s*.5);g.translate(0,ht-.05,0);pone(PART.tronco,g,x,y,z,h3*6,0x6b5a4a)}
  // copa ovalada: masa principal y lóbulos (hoja perenne brillante)
  const cv=VERDES[(h2*4)|0],cy=ht+.8*e,rx=.7*e,ry=.78*e;// copa de ~1,0 a ~2,5 m
  const real_=arbPon(x,y+(cy-ry*1.02)*K,z,rx*1.12*K,ry*2.08*K,'ma',cv);if(!real_){const c0=new THREE.IcosahedronGeometry(1,1);c0.scale(rx,ry,rx);c0.translate(0,cy,0);pone(PART.copa,c0,x,y,z,h1*6,cv,(h1-.5)*.15);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+h3*3,l=new THREE.IcosahedronGeometry(.4*e*(.85+.3*cmlHash(x,z,10+k)),0);l.translate(Math.cos(a)*.48*e,cy+(cmlHash(x,z,20+k)-.45)*.7*e,Math.sin(a)*.48*e);pone(PART.copa,l,x,y,z,0,cv,(cmlHash(x,z,30+k)-.5)*.2)}
  const tp=new THREE.IcosahedronGeometry(.36*e,0);tp.translate(.05,cy+ry*.72,-.04);pone(PART.copa,tp,x,y,z,h1*5,cv,.08);}
  // flores sobre la superficie de la copa
  const fc=FLORES[(h3*FLORES.length)|0],nf=LT?14:34;
  for(let k=0;k<nf;k++){const u=cmlHash(x,z,100+k)*2-1,ph=cmlHash(x,z,200+k)*Math.PI*2,sq=Math.sqrt(1-u*u),dx=sq*Math.cos(ph),dy=u*.85,dz=sq*Math.sin(ph);
   if(dy<-.75)continue;const f=new THREE.OctahedronGeometry(.075*(.8+.5*cmlHash(x,z,300+k)),0);f.scale(1,.6,1);
   f.translate(dx*rx*1.03,cy+dy*ry*1.03,dz*rx*1.03);pone(PART.flor,f,x,y,z,0,fc[k%2],(cmlHash(x,z,400+k)-.5)*.15)}
  // pétalos caídos en el alcorque
  if(!LT)for(let k=0;k<5;k++){const p=caja(.06,.008,.05,(cmlHash(x,z,500+k)-.5)*.8,.035,(cmlHash(x,z,600+k)-.5)*.8);p.rotateY(cmlHash(x,z,700+k)*3);pone(PART.flor,p,x,y,z,r,fc[0],-.05)}
  CML.n++}
 const G=new THREE.Group();G.name='camelias';
 const MS=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85,flatShading:true},o));
 const MAT=CML.MAT||(CML.MAT={piedra:MS({roughness:.95}),tierra:MS({roughness:1}),tronco:MS({roughness:.95}),copa:MS({roughness:.5}),flor:MS({roughness:.6})});
 for(const k in PART){const gs=PART[k];if(!gs.length)continue;const ms=new THREE.Mesh(mergeGeometries(gs),MAT[k]);ms.name='cml_'+k;ms.castShadow=!LT&&k!=='tierra'&&k!=='piedra';ms.receiveShadow=true;ms.matrixAutoUpdate=false;ms.updateMatrix();G.add(ms)}
 scene.add(G);T.G=G;T.lista=lista;for(const a of lista)CML.lista.push(a)}
// ---- búsqueda con rayos: desde el eje de la calle, a cada lado, el bordillo y la acera libre ----
async function cmlBusca(T){const K=CML_K,[bx0,bx1,bz0,bz1]=T.bb,M=.5,LST=[];
 const bbw=o=>{let b=o.userData.cmlBB;if(!b){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b=o.userData.cmlBB=g.boundingBox.clone().applyMatrix4(o.matrixWorld)}return b};
 scene.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;if(/cielo|sky|nube|halo|haz|luz|niebla|bretema|lluvia|nieve|particul|humo|toon_|cml_/i.test(o.name||''))return;
  let p=o,vis=true;while(p){if(p.visible===false&&p!==o){vis=false;break}p=p.parent}if(!vis)return;
  const mm=[].concat(o.material);if(mm.every(m=>!m||m.transparent&&m.opacity<.3))return;
  const b=bbw(o);if(!isFinite(b.min.x)||b.max.x<bx0-M||b.min.x>bx1+M||b.max.z<bz0-M||b.min.z>bz1+M)return;
  if(Math.max(b.max.x-b.min.x,b.max.z-b.min.z)>40&&!/agua|mar|plano_base|calzada|acera|tierra|verde|lineas/.test(o.name||''))return;LST.push(o)});
 for(const o of LST){const g=o.geometry;if(!o.isInstancedMesh&&!g.boundsTree&&typeof g.computeBoundsTree==='function'&&g.attributes.position.count>300){try{g.computeBoundsTree()}catch(e){}await new Promise(r=>setTimeout(r,0))}}
 const RC=new THREE.Raycaster();RC.firstHitOnly=true;const o_=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);
 const nom=o=>{let s=o.name||'';if(o.parent&&o.parent!==scene)s+=' '+(o.parent.name||'');return s};
 const mira=(x,z)=>{o_.set(x,9,z);RC.set(o_,dn);RC.far=14;const h=RC.intersectObjects(LST,false);if(!h.length)return['n',0];const a=h[0],s=nom(a.object),y=a.point.y;
  if(/agua|mar_global|plano_base/.test(s))return['w',y];if(/calzada|lineas|asfalto|carril/.test(s))return['r',y];
  if(/verde|cesped|jardin/.test(s))return['v',y];if(/acera|tierra|losa|enlosado|paseo|suelo|labio|zocalo|faldon/.test(s)){if(a.face&&a.face.normal&&a.face.normal.y<.6)return['x',y];return['g',y]}
  return['x',y]};
 const libre=(x,z,r,dx,dz)=>{const c=mira(x,z);if(c[0]!=='g')return null;const P=[[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,-r*.7],[r*.7,-r*.7],[-r*.7,r*.7]];
  for(const[a,b]of P){const m=mira(x+a,z+b);if(m[0]!=='g'||Math.abs(m[1]-c[1])>.004)return null}
  // que la acera siga a lo largo (no una esquina ni la boca de una calle)
  for(const s of[1.8,-1.8]){const m=mira(x+dx*s*K,z+dz*s*K);if(m[0]!=='g'&&m[0]!=='x')return null}return c[1]};
 const pausa=()=>new Promise(r=>setTimeout(r,0));let tp=performance.now();
 const PUES=[];for(const a of CML.lista)PUES.push([a[0],a[2]]);const cerca=(x,z,d)=>PUES.some(p=>(p[0]-x)**2+(p[1]-z)**2<d*d);
 const DF=7*K,DM=.4*K,out=[],pts=T.pts;let acc=DF*.5;
 for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz,nz=dx;
  for(;acc<L;acc+=DF){const cx=a[0]+dx*acc,cz=a[1]+dz*acc;if(performance.now()-tp>12){await pausa();tp=performance.now()}
   for(const sd of[1,-1]){let dc=-1,prev=mira(cx,cz)[0];if(prev!=='r')break;
    for(let d=DM;d<14*K;d+=DM){const m=mira(cx+nx*sd*d,cz+nz*sd*d)[0];if(m==='r')continue;if(m==='g'||m==='v'){dc=d;break}break}
    if(dc<0)continue;let ancho=0;for(let d=dc;d<dc+6*K;d+=DM){const m=mira(cx+nx*sd*d,cz+nz*sd*d)[0];if(m!=='g')break;ancho=d-dc+DM}
    if(ancho<2.6*K)continue;const x=cx+nx*sd*(dc+.8*K),z=cz+nz*sd*(dc+.8*K);if(cerca(x,z,5*K))continue;
    const y=libre(x,z,.65*K,dx,dz);if(y==null)continue;const rot=Math.atan2(nx*sd,nz*sd);out.push([Math.round(x*1e5)/1e5,Math.round(y*1e5)/1e5,Math.round(z*1e5)/1e5,Math.round(rot*1e4)/1e4]);PUES.push([x,z])}}
  acc-=L}
 return out}
// ---------- fin de camelias.js
