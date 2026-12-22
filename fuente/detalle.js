// ---------- Look sencillo pero detallado, prueba (detalle.js) ----------
// Prueba de estilo en la zona del puerto (la misma de la prueba toon: O Berbés, Cánovas del Castillo, Estación Marítima
// y A Laxe). Ya va siempre en el juego; con ?detalle=0 en la dirección se quita para comparar. Mantiene el look de siempre (colores planos, sin texturas fotográficas) y añade detalle:
// · Edificios: cada manzana con un tono algo distinto (más cálido o más frío, más claro u oscuro) y las fachadas un poco
//   más oscuras abajo que arriba. Va en un atributo por vértice (detC) en una copia del material, así que el sombreado
//   de siempre (ventanas, luces de noche…) sigue igual y fuera de la zona no cambia nada.
// · Avenidas (Beiramar, Cánovas del Castillo): farolas de brazo (se encienden de noche), árboles en alcorque con copa
//   facetada, bancos y papeleras en las aceras anchas. Se colocan con rayos desde el eje de cada avenida buscando el
//   bordillo, y solo donde hay acera libre (no encima de nada que ya esté).
// · Muelles: norays (bolardos de amarre) a lo largo del cantil, postes con aro salvavidas y bancos mirando al mar.
// Todo son piezas de pocos polígonos juntadas por material (unas pocas llamadas de dibujo en total).
// Las posiciones del mobiliario van horneadas en puerto_detalle.json (se cargan al instante, sin rayos); se hace con
// herramientas/detalle_hornear.py, que abre el juego con ?detalle=calcular (busca con rayos) y guarda __DET.lista.
// Sin el archivo, o con &dx=..&dz=..&dr=.. (mueven y agrandan la zona, en u), se vuelve a buscar con rayos.
// En la consola, __DET (cuántas piezas, si van horneadas y cuánto tardó).
const DET={on:false,hecha:0,n:{},err:null,t:0};window.__DET=DET;
try{const q=new URLSearchParams(location.search);const v=q.get('detalle');if(v!=='0'){DET.on=true;
 DET.C=[+(q.get('dx')||84.8),+(q.get('dz')||16.8)];DET.R=+(q.get('dr')||2.6);DET.porDefecto=!q.get('dx')&&!q.get('dz')&&!q.get('dr');DET.calcular=v==='calcular'}}catch(e){}
const DET_K=.0139;// u por metro (como berbes.js)
function detChk(){if(!DET.on||DET.hecha)return;const ahora=performance.now();if(ahora-DET.t<700)return;DET.t=ahora;
 if(typeof MAPA==='undefined'||!MAPA)return;const C=DET.C,R=DET.R;
 DET.paso=1;if(sueloRap(C[0],C[1])==null)return;DET.paso=2;
 let n=0,nb=0;scene.traverse(o=>{if(!o.isMesh||!/^edificios/.test(o.name))return;const bb=detBB(o);if(bb.max.x>C[0]-R&&bb.min.x<C[0]+R&&bb.max.z>C[1]-R&&bb.min.z<C[1]+R){n++;if(o.geometry.boundsTree)nb++}});
 DET.nEd=n;DET.nbEd=nb;if(n<10)return;DET.paso=3;if(nb<n*.8&&(DET.esp=(DET.esp||0)+1)<40)return;
 if(DET.firma!==n){DET.firma=n;DET.tf=ahora;return}if(ahora-DET.tf<3000)return;
 DET.hecha=1;setTimeout(()=>{detCrea().catch(e=>{console.warn('detalle',e);DET.err=String(e)+' '+String(e.stack).slice(0,600)})},600)}
function detBB(o){let b=o.userData.detBB;if(!b){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b=o.userData.detBB=g.boundingBox.clone().applyMatrix4(o.matrixWorld)}return b}
const detHash=(x,z,k)=>{const s=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
async function detCrea(){const t0=performance.now();
 if(DET.porDefecto&&!DET.calcular)try{const r=await fetch('puerto_detalle.json');if(r.ok){const j=await r.json();if(j&&Array.isArray(j.piezas)&&j.piezas.length)DET.horno=j.piezas}}catch(e){}DET.horneado=!!DET.horno;
const t1=performance.now();DET.edif=await detEdificios();DET.msEdif=Math.round(performance.now()-t1);await detPiezas();DET.ms=Math.round(performance.now()-t0)}

// ---------- edificios: tono por manzana y degradado de abajo a arriba ----------
async function detEdificios(){const C=DET.C,R=DET.R,cache=new Map();let n=0,tp=performance.now();const L=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&/^edificios/.test(o.name)&&!o.userData.det)L.push(o)});
 // por tandas de ~12 ms para no dar tirones
 for(const o of L){if(performance.now()-tp>12){await new Promise(r=>setTimeout(r,0));tp=performance.now()}if(o.userData.det||!o.parent)continue;const bb=detBB(o);
  if(bb.max.x<C[0]-R||bb.min.x>C[0]+R||bb.max.z<C[1]-R||bb.min.z>C[1]+R)continue;
  const g=o.geometry,P=g.attributes.position;if(!P||g.attributes.detC)continue;o.userData.det=1;
  const N=P.count,ix=g.index,mw=o.matrixWorld,v=new THREE.Vector3(),W=new Float32Array(N*3);
  for(let i=0;i<N;i++){v.fromBufferAttribute(P,i).applyMatrix4(mw);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z}
  // manzanas: vértices unidos por triángulos o en la misma posición (soldadura a ~10 cm)
  const par=new Int32Array(N);for(let i=0;i<N;i++)par[i]=i;const f=i=>{while(par[i]!==i){par[i]=par[par[i]];i=par[i]}return i},u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
  const sold=new Map(),q=.0014;for(let i=0;i<N;i++){const k=Math.round(W[i*3]/q)+','+Math.round(W[i*3+1]/q)+','+Math.round(W[i*3+2]/q);const j=sold.get(k);if(j===undefined)sold.set(k,i);else u(i,j)}
  const T=ix?ix.count:N;for(let t=0;t+2<T;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;u(a,b);u(b,c)}
  const comp=new Map();for(let i=0;i<N;i++){const r=f(i);let c=comp.get(r);if(!c){c={x:0,z:0,n:0,y0:1e9,y1:-1e9};comp.set(r,c)}c.x+=W[i*3];c.z+=W[i*3+2];c.n++;c.y0=Math.min(c.y0,W[i*3+1]);c.y1=Math.max(c.y1,W[i*3+1])}
  const NO=g.attributes.normal,A=new Float32Array(N*3),nm=new THREE.Vector3(),m3=new THREE.Matrix3().getNormalMatrix(mw);
  for(let i=0;i<N;i++){const c=comp.get(f(i)),cx=c.x/c.n,cz=c.z/c.n,h1=detHash(cx,cz,1),h2=detHash(cx,cz,2);
   const d=Math.hypot(cx-C[0],cz-C[1]),zona=d<R*.93?1:d>R?0:(R-d)/(R*.07);
   let tr=1.08,tg=1.0,tb=.89;const fr=h1;tr+=(.93-1.08)*fr;tg+=(.985-1)*fr;tb+=(1.07-.89)*fr;const br=.88+.24*h2;
   let ny=0;if(NO){nm.fromBufferAttribute(NO,i).applyMatrix3(m3).normalize();ny=Math.abs(nm.y)}
   const pared=ny<.6,alt=c.y1-c.y0,sube=pared&&alt>.02?Math.min(1,(W[i*3+1]-c.y0)/Math.min(alt,.25)):1,base=pared?.8+.2*sube:1;
   const k=pared?1:.45;A[i*3]=1+(tr*br*base-1)*k*zona;A[i*3+1]=1+(tg*br*base-1)*k*zona;A[i*3+2]=1+(tb*br*base-1)*k*zona}
  g.setAttribute('detC',new THREE.BufferAttribute(A,3));
  o.userData.detAntes=o.material;o.material=Array.isArray(o.material)?o.material.map(m=>detMat(m,cache)):detMat(o.material,cache);n++}
 return n}
function detMat(m,cache){if(!m)return m;let t=cache.get(m);if(t)return t;t=m.clone();t.name='det_'+(m.name||'');t.userData=m.userData;
 if(typeof TSL!=='undefined'&&typeof GT!=='undefined'){const at=TSL.attribute('detC','vec3');
  const prev=m.userData.gpuCol;if(prev){t.userData=Object.assign({},m.userData,{gpuCol:b=>prev(b).mul(at)});t.colorNode=t.userData.gpuCol(TSL.materialColor)}
  else t.colorNode=(m.colorNode||TSL.materialColor).mul(at);
  for(const k of['normalNode','emissiveNode','opacityNode','positionNode','aoNode','roughnessNode','metalnessNode'])if(m[k])t[k]=m[k]}
 else{const ob=m.onBeforeCompile,kk=m.customProgramCacheKey;
  t.onBeforeCompile=function(sh,r){if(ob)ob.call(m,sh,r);
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 detC;varying vec3 vDetC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvDetC=detC;');
   const fs0=sh.fragmentShader;sh.fragmentShader=fs0.replace('#include <common>','#include <common>\nvarying vec3 vDetC;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vDetC;');DET.sh=(DET.sh||0)+1};
  t.customProgramCacheKey=function(){return(kk?kk.call(m):'')+'|det'}}
 t.needsUpdate=true;cache.set(m,t);return t}

// ---------- mobiliario: farolas, árboles, bancos, papeleras, norays y salvavidas ----------
async function detPiezas(){const C=DET.C,R=DET.R,K=DET_K,LT=!!window.LITE;
 // mallas de la zona contra las que se lanzan los rayos (suelo, edificios, lo que ya hay)
 const HORNO=DET.horno,LST=[];if(!HORNO)scene.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry||!o.geometry.attributes.position)return;if(/cielo|sky|nube|halo|haz|luz|niebla|bretema|lluvia|nieve|particul|humo|toon_|det_/i.test(o.name||''))return;
  const mm=[].concat(o.material);if(mm.every(m=>!m||m.visible!==false&&m.transparent&&m.opacity<.3))return;// las invisibles cuentan: en el móvil el suelo original no se dibuja (lo dibujan sus trozos) pero es el de los rayos

  const bb=detBB(o);if(!isFinite(bb.min.x)||bb.max.x<C[0]-R-.1||bb.min.x>C[0]+R+.1||bb.max.z<C[1]-R-.1||bb.min.z>C[1]+R+.1)return;
  if(Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)>40&&!/agua|mar|plano_base|calzada|acera|tierra|verde|muelle|lineas/.test(o.name||''))return;LST.push(o)});
 // árbol de búsqueda (BVH) a las que no lo tengan: sin él cada rayo recorre todos los triángulos
 let nbvh=0;if(!HORNO)for(const o of LST){const g=o.geometry;if(!o.isInstancedMesh&&!g.boundsTree&&typeof g.computeBoundsTree==='function'&&g.attributes.position.count>300){try{g.computeBoundsTree();nbvh++}catch(e){}await new Promise(r=>setTimeout(r,0))}}DET.bvh=nbvh;DET.lst=LST.length;
 const RC=new THREE.Raycaster();RC.firstHitOnly=true;const o_=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);let nr=0;
 const nom=o=>{let s=o.name||'';if(o.parent&&o.parent!==scene)s+=' '+(o.parent.name||'');return s};
 // qué hay debajo de (x,z): r calzada, g suelo pisable, v césped, w agua, x algo encima (edificio, farola, árbol…), n nada
 const mira=(x,z)=>{o_.set(x,9,z);RC.set(o_,dn);RC.far=14;nr++;const h=RC.intersectObjects(LST,false);if(!h.length)return['n',0];const a=h[0],s=nom(a.object),y=a.point.y;
  if(/agua|mar_global|plano_base/.test(s))return['w',y];if(/calzada|lineas|asfalto|carril/.test(s))return['r',y];
  if(/verde|cesped|jardin/.test(s))return['v',y];if(/acera|tierra|muelle|losa|enlosado|paseo|suelo|labio|zocalo|faldon|muro_costa/.test(s)){if(a.face&&a.face.normal&&a.face.normal.y<.6&&!/muro_costa|labio/.test(s))return['x',y];return['g',y]}
  return['x',y]};
 const libre=(x,z,r,ok='g')=>{const c=mira(x,z);if(!ok.includes(c[0]))return null;for(let k=0;k<4;k++){const a=k*Math.PI/2+.4,m=mira(x+Math.cos(a)*r,z+Math.sin(a)*r);if(!ok.includes(m[0])||Math.abs(m[1]-c[1])>.004)return null}return c[1]};
 const pausa=()=>new Promise(r=>setTimeout(r,0));let tp=performance.now();const respira=async()=>{if(performance.now()-tp>12){await pausa();tp=performance.now()}};
 // lo colocado (para no repetir piezas una encima de otra)
 const PUES=[],cerca=(x,z,d)=>PUES.some(p=>(p[0]-x)**2+(p[1]-z)**2<d*d),pon=(x,z)=>PUES.push([x,z]);
 const dentro=(x,z)=>(x-C[0])**2+(z-C[1])**2<R*R;
 // piezas en metros: cada una añade geometrías a su material
 const PART={metal:[],luz:[],tronco:[],copa:[],madera:[],piedra:[],tierra:[],verde:[],naranja:[],noray:[]};
 const col=(g,hex,v=0)=>{const c=new THREE.Color(hex);if(v){const h={};c.getHSL(h);c.setHSL(h.h,h.s,Math.max(0,Math.min(1,h.l*(1+v))))}const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const lim=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')g.deleteAttribute(k);return g};
 const pone=(lista,g,x,y,z,rot,hex,v)=>{g=lim(g);g.rotateY(rot);g.scale(K,K,K);g.translate(x,y,z);g.computeVertexNormals();lista.push(col(g,hex,v))};
 const caja=(w,h,d,dx,dy,dz)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(dx||0,(dy||0)+h/2,dz||0);return g};
 const cil=(r0,r1,h,s,dx,dy,dz)=>{const g=new THREE.CylinderGeometry(r1,r0,h,s);g.translate(dx||0,(dy||0)+h/2,dz||0);return g};
 const nP={farola:0,arbol:0,banco:0,papelera:0,noray:0,salvavidas:0},LIS=[],r5=v=>Math.round(v*1e5)/1e5,apunta=(t,x,y,z,r)=>LIS.push([t,r5(x),r5(y),r5(z),r5(r||0)]);
 const farola=(x,y,z,rot)=>{apunta('f',x,y,z,rot);// poste de 8 m con brazo hacia la calzada (rot: dirección hacia la calzada)
  pone(PART.metal,cil(.2,.17,.6,8),x,y,z,rot,0x3b4045);pone(PART.metal,cil(.1,.07,8,7,0,.6),x,y,z,rot,0x3b4045);
  pone(PART.metal,caja(1.5,.09,.09,.7,8.25),x,y,z,rot,0x3b4045);pone(PART.metal,caja(.75,.16,.36,1.35,8.05),x,y,z,rot,0x30343a);
  pone(PART.luz,caja(.62,.03,.28,1.35,8.02),x,y,z,rot,0xfff1d0);nP.farola++};
 const arbol=(x,y,z,s)=>{apunta('a',x,y,z,s);const h1=detHash(x,z,7),h2=detHash(x,z,8),e=.85+.35*h1;
  pone(PART.piedra,caja(1.3,.06,.12,0,0,.59),x,y,z,0,0x8f8a80);pone(PART.piedra,caja(1.3,.06,.12,0,0,-.59),x,y,z,0,0x8f8a80);
  pone(PART.piedra,caja(.12,.06,1.06,.59,0,0),x,y,z,0,0x8f8a80);pone(PART.piedra,caja(.12,.06,1.06,-.59,0,0),x,y,z,0,0x8f8a80);
  pone(PART.tierra,caja(1.06,.03,1.06),x,y,z,0,0x4a3a2c);
  pone(PART.tronco,cil(.15,.1,2.6*e,6),x,y,z,h2*6,0x5b4636);
  const verdes=[0x4f7a3a,0x5d8a42,0x47703a,0x6a8f45],cv=verdes[(h2*4)|0];
  if(arbPon(x,y,z,2.15*e*s*K,(2.6*e+3.6*e*s)*K,'fr',cv)){nP.arbol++;return}const c1=new THREE.IcosahedronGeometry(1.9*e*s,0);c1.scale(1,1.12,1);c1.translate(0,2.6*e+1.5*e*s,0);pone(PART.copa,c1,x,y,z,h1*6,cv,(h1-.5)*.2);
  const c2=new THREE.IcosahedronGeometry(1.25*e*s,0);c2.translate(.9*e*s,2.6*e+2.4*e*s,.35);pone(PART.copa,c2,x,y,z,h2*6,cv,.08);
  const c3=new THREE.IcosahedronGeometry(1.1*e*s,0);c3.translate(-.8*e*s,2.6*e+1.1*e*s,-.4);pone(PART.copa,c3,x,y,z,h1*9,cv,-.06);nP.arbol++};
 const banco=(x,y,z,rot)=>{apunta('b',x,y,z,rot);// rot: hacia donde mira el que se sienta
  pone(PART.metal,caja(.08,.45,.5,-.75,0,0),x,y,z,rot,0x2f3236);pone(PART.metal,caja(.08,.45,.5,.75,0,0),x,y,z,rot,0x2f3236);
  pone(PART.metal,caja(.08,.45,.06,-.75,.45,-.24),x,y,z,rot,0x2f3236);pone(PART.metal,caja(.08,.45,.06,.75,.45,-.24),x,y,z,rot,0x2f3236);
  for(let i=0;i<3;i++)pone(PART.madera,caja(1.8,.05,.13,0,.45,-.17+i*.16),x,y,z,rot,0x8a5a34,(i-1)*.05);
  for(let i=0;i<2;i++)pone(PART.madera,caja(1.8,.12,.04,0,.6+i*.17,-.26),x,y,z,rot,0x8a5a34,i*.05);nP.banco++};
 const papelera=(x,y,z)=>{apunta('p',x,y,z,0);pone(PART.metal,cil(.04,.04,.8,6),x,y,z,0,0x2f3236);pone(PART.verde,cil(.2,.22,.6,8,0,.25),x,y,z,0,0x2e5a3e);nP.papelera++};
 const noray=(x,y,z,rot)=>{apunta('n',x,y,z,rot);pone(PART.noray,cil(.2,.17,.42,8),x,y,z,rot,0x2a2c30);pone(PART.noray,cil(.27,.27,.08,8,0,.42),x,y,z,rot,0x2a2c30);
  pone(PART.noray,caja(.5,.06,.12,0,.2,0),x,y,z,rot,0x2a2c30);nP.noray++};
 const salvavidas=(x,y,z,rot)=>{apunta('s',x,y,z,rot);pone(PART.metal,caja(.08,1.4,.08),x,y,z,rot,0x5e6268);pone(PART.metal,caja(.7,.06,.08,0,1.4),x,y,z,rot,0x5e6268);
  const t=new THREE.TorusGeometry(.3,.07,5,10);t.translate(0,1.0,.07);pone(PART.naranja,t,x,y,z,rot,0xe2551f);nP.salvavidas++};
 // posiciones horneadas (puerto_detalle.json): se ponen tal cual, sin lanzar ni un rayo
 if(HORNO){const F={f:farola,a:arbol,b:banco,p:papelera,n:noray,s:salvavidas};for(const[t,x,y,z,r]of HORNO)if(F[t])F[t](x,y,z,r)}else{
 // 1) avenidas: farolas, árboles, bancos y papeleras a lo largo de las aceras
 let calles=[];try{calles=await (await fetch('vigo_calles.json')).json()}catch(e){}
 const AVS=/Beiramar|Cánovas del Castillo|Areal|Montero Ríos|Arenal/;
 const DF=22*K,DM=.5*K;
 for(const[nom_,cat,segs]of calles){if(!(cat<=3||AVS.test(nom_)))continue;
  for(const s of segs){const pts=[];for(let i=0;i+1<s.length;i+=2)pts.push([s[i],s[i+1]]);if(!pts.some(p=>dentro(p[0],p[1])))continue;
   let acc=DF*.5,ia=0;for(let i=0;i+1<pts.length;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=-dz,nz=dx;
    for(;acc<L;acc+=DF/2,ia++){const cx=a[0]+dx*acc,cz=a[1]+dz*acc;if(!dentro(cx,cz))continue;await respira();
     for(const sd of[1,-1]){// buscar el bordillo: de calzada a suelo pisable
      let dc=-1,prev=mira(cx,cz)[0];if(prev!=='r')break;for(let d=DM;d<26*K;d+=DM){const m=mira(cx+nx*sd*d,cz+nz*sd*d)[0];if(m==='r'){prev='r';continue}if((m==='g'||m==='v')&&prev==='r'){dc=d;break}if(m!=='g'&&m!=='v')break}
      if(dc<0)continue;let ancho=0,anchoG=0,soloG=true;for(let d=dc;d<dc+9*K;d+=DM){const m=mira(cx+nx*sd*d,cz+nz*sd*d)[0];if(m!=='g'&&m!=='v')break;if(m!=='g')soloG=false;ancho=d-dc+DM;if(soloG)anchoG=ancho}
      const px=d=>cx+nx*sd*(dc+d),pz=d=>cz+nz*sd*(dc+d);
      if(ia%2===0){if(anchoG<1.6*K)continue;const x=px(.6*K),z=pz(.6*K);if(cerca(x,z,8*K))continue;const y=libre(x,z,.35*K);if(y==null)continue;farola(x,y,z,Math.atan2(sd*nz,-sd*nx));pon(x,z)}
      else{if(ancho>=3.2*K){const x=px(1.3*K),z=pz(1.3*K);if(!cerca(x,z,7*K)){const y=libre(x,z,1*K,'gv');if(y!=null){arbol(x,y,z,1);pon(x,z)}}}
       if(anchoG>=4.6*K&&ia%4===1){const ancho_=anchoG;const x=px(ancho_-.9*K),z=pz(ancho_-.9*K),x2=x+dx*1.4*K,z2=z+dz*1.4*K;if(!cerca(x,z,5*K)){const y=libre(x,z,.9*K);if(y!=null){banco(x,y,z,Math.atan2(-nx*sd,-nz*sd));pon(x,z);
         const y2=libre(x2,z2,.3*K);if(y2!=null&&!cerca(x2,z2,1*K)){papelera(x2,y2,z2);pon(x2,z2)}}}}}}}
    acc-=L}}}
 // 2) muelles: buscar el cantil (suelo pisable junto al agua) con una rejilla de rayos
 const S=3*K,cel=new Map(),clave=(i,j)=>i+','+j,i0=Math.floor((C[0]-R)/S),j0=Math.floor((C[1]-R)/S),nI=Math.ceil(2*R/S);
 const tipo=(i,j)=>{const k=clave(i,j);let v=cel.get(k);if(v===undefined){v=mira((i+.5)*S,(j+.5)*S);cel.set(k,v)}return v};
 const bordes=[];for(let i=i0;i<i0+nI;i++){await respira();for(let j=j0;j<j0+nI;j++){const x=(i+.5)*S,z=(j+.5)*S;if(!dentro(x,z))continue;const t=tipo(i,j);if(t[0]!=='g')continue;
   let vx=0,vz=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=tipo(i+a,j+b);if(u[0]==='w'&&u[1]<t[1]-.002){vx+=a;vz+=b}}if(vx||vz)bordes.push([x,z,vx,vz,t[1]])}}
 DET.bordes=bordes.length;
 // ordenar a lo largo del cantil y poner norays cada ~12 m, un salvavidas cada ~60 m y bancos mirando al mar
 const usados=[];let nn=0;
 for(const[x0,z0,vx,vz]of bordes){await respira();const L=Math.hypot(vx,vz),ux=vx/L,uz=vz/L;
  // afinar el borde: hacia el agua hasta que deja de ser suelo
  let a=0,b=S*1.5;for(let k=0;k<7;k++){const m=(a+b)/2;if(mira(x0+ux*m,z0+uz*m)[0]==='g')a=m;else b=m}const ex=x0+ux*a,ez=z0+uz*a;
  if(usados.some(p=>(p[0]-ex)**2+(p[1]-ez)**2<(11*K)**2))continue;usados.push([ex,ez]);
  const x=ex-ux*.55*K,z=ez-uz*.55*K,y=libre(x,z,.3*K);if(y==null||cerca(x,z,2*K))continue;const rot=Math.atan2(ux,uz);
  if(nn%5===2){salvavidas(x,y,z,rot+Math.PI)}else noray(x,y,z,rot);pon(x,z);
  if(nn%4===1){const bx=ex-ux*3.2*K,bz=ez-uz*3.2*K,by=libre(bx,bz,1*K);if(by!=null&&!cerca(bx,bz,4*K)){banco(bx,by,bz,rot);pon(bx,bz)}}nn++}
 }
 // 3) juntar por material
 const G=new THREE.Group();G.name='detalle';const MS=(o)=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85,flatShading:true},o));
 const MAT={metal:MS({roughness:.55,metalness:.25}),luz:new THREE.MeshStandardMaterial({color:0xfff1d0,emissive:0xffd9a0,emissiveIntensity:.05,roughness:.4}),tronco:MS({roughness:.95}),
  copa:MS({roughness:.9}),madera:MS({roughness:.8}),piedra:MS({roughness:.95}),tierra:MS({roughness:1}),verde:MS({roughness:.6,metalness:.2}),naranja:MS({roughness:.6}),noray:MS({roughness:.7,metalness:.3})};
 for(const k in PART){const gs=PART[k];if(!gs.length)continue;const ms=new THREE.Mesh(mergeGeometries(gs),MAT[k]);ms.name='det_'+k;ms.castShadow=!LT&&k!=='tierra'&&k!=='luz';ms.receiveShadow=true;ms.matrixAutoUpdate=false;ms.updateMatrix();
  if(k==='luz')ms.onBeforeRender=()=>{const nf=(typeof CIELO!=='undefined'&&CIELO.nf)||0;MAT.luz.emissiveIntensity=.05+nf*2.6};G.add(ms)}
 scene.add(G);DET.G=G;DET.n=nP;DET.rayos=nr;DET.lista=LIS}
// ---------- fin de detalle.js
