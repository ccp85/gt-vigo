// ---------- detalles de fachada juntos (edit_fachjunta.py) ----------
// Los detalles de fachada (ventanas, persianas, balcones, toldos, galerías...) van en "trozos" de ~250 m, cada uno con una
// malla repetida por tipo de pieza. Pero cada vez que se preparaban edificios nuevos se creaba otro juego de trozos encima
// de los anteriores (y con su propia caja), así que en el mismo sitio había decenas de trozos: medido en el centro, 947
// trozos con 9.500 mallas y ~1.200 dibujos por imagen solo en esto. Ahora, al poco de cada tanda, los trozos de la misma
// cuadrícula se juntan en uno, con una malla repetida por pieza y material (de 9.000 a 1.500 mallas; en el centro, de
// ~2.500 a ~1.550 dibujos por imagen). Se ven igual. Con ?fachjunta=0 no se juntan.
{const fi0=fachadasInit;let tJ=0;const gk=g=>g.parameters?g.type+JSON.stringify(g.parameters):g.uuid;
 function fachJunta(){if(!FACH.trozos||/[?&]fachjunta=0/.test(location.search))return;const K=new Map();
  for(const t of FACH.trozos){const k=Math.floor(t.x/4)+','+Math.floor(t.y/4);(K.get(k)||K.set(k,[]).get(k)).push(t)}
  const nuevos=[],W=new THREE.Color(1,1,1),cc=new THREE.Color();
  for(const L of K.values()){const por=new Map();let x=0,y=0,sub=true,vis=false,n=0;
   for(const t of L){x+=t.x;y+=t.y;if(!t.sub)sub=false;if(t.g.visible)vis=true;for(const im of t.g.children){n++;const k=gk(im.geometry)+'|'+im.material.uuid+'|'+im.castShadow+'|'+im.receiveShadow;(por.get(k)||por.set(k,[]).get(k)).push(im)}}
   if(por.size===n){nuevos.push(...L);continue}
   const grp=new THREE.Group();
   for(const ims of por.values()){const tot=ims.reduce((a,im)=>a+im.count,0),f=ims[0],nim=new THREE.InstancedMesh(f.geometry,f.material,tot),col=ims.some(im=>im.instanceColor),A=[];let o=0;
    for(const im of ims){nim.instanceMatrix.array.set(im.instanceMatrix.array.subarray(0,im.count*16),o*16);
     if(col)for(let i=0;i<im.count;i++)nim.setColorAt(o+i,im.instanceColor?cc.fromArray(im.instanceColor.array,i*3):W);
     const a=im.userData.A||[];for(let i=0;i<im.count;i++)A.push(a[i]);o+=im.count}
    nim.castShadow=f.castShadow;nim.receiveShadow=f.receiveShadow;nim.userData.A=A;nim.computeBoundingSphere();grp.add(nim)}
   grp.visible=vis;scene.add(grp);for(const t of L){t.g.removeFromParent();for(const im of t.g.children)im.dispose()}
   nuevos.push({g:grp,x:x/L.length,y:y/L.length,sub})}
  FACH.trozos.length=0;FACH.trozos.push(...nuevos)}
 fachadasInit=function(L){const r=fi0(L);clearTimeout(tJ);tJ=setTimeout(()=>{try{fachJunta()}catch(e){console.warn('fachjunta',e)}},1500);return r};
 window.__fachJunta=fachJunta}
// ---------- fin de fachjunta.js
