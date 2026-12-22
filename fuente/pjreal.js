// ---------- Personas reales (pjreal.js)
// Modelos de Microsoft Rocketbox (licencia MIT, gente/LICENCIA.txt): personas escaneadas con su ropa, su piel y su pelo.
// fuente/herramientas/gente/ los deja de pie en la postura de reposo del muñeco del juego, así que se mueven con las MISMAS
// articulaciones de siempre (userData.piernas/brazos/tronco/cabeza): la malla con piel usa esos grupos como huesos y todo lo que ya
// los movía (andar, nadar, moto, surf, skate, palas, basket, misiones) sirve tal cual. Mientras cargan se ve el muñeco anterior.
//  - protagonista: hombre o mujer (selector de la pantalla de inicio; localStorage gtvigo_pj = 'h' | 'm')
//  - gente de la calle, terrazas, paseos y playas: la cercana a la cámara, con modelo real; la lejana, con las instancias de
//    siempre pintadas con los colores de su modelo. En el móvil (LITE), solo el protagonista.
// ?pj=0 lo quita; estado en window.__PJ
var PJ;
function pjIni(){if(PJ)return PJ;let s='h';try{s=localStorage.getItem('gtvigo_pj')==='m'?'m':'h'}catch(e){}
 PJ={on:!/[?&]pj=0/.test(location.search),LT:!!window.LITE,sexo:s,M:{},heroes:[],G:[],libres:{},act:new Map(),t:0,n:{cerca:0},IND:/*IND*/{}/*FIN*/,
  P:['p01','p02','p03','p04','p05','p06','p07','p08','p09','p10','p11','p12','p13','p14'],MAX:26,R:1.7,
  VM:new THREE.Vector3(),MM:new THREE.Matrix4(),M2:new THREE.Matrix4(),C1:new THREE.Color()};window.__PJ=PJ;
 if(PJ.on&&!PJ.LT){const f=()=>{requestAnimationFrame(f);try{pjTick()}catch(e){if(!PJ.err){PJ.err=String(e);console.warn('pjreal',e)}}};requestAnimationFrame(f)}
 window.GTV_ponPJ=pjCambia;return PJ}
// ---- carga: geometría en metros (pies en y=0, mirando a +x) y textura
function pjCarga(k,cb){pjIni();let m=PJ.M[k];if(m){if(m.ok)cb&&cb(m);else if(cb)m.cb.push(cb);return m}
 m=PJ.M[k]={k,ok:false,cb:cb?[cb]:[]};const H=PJ.IND[k];if(!H)return m;m.F=H.F;m.c=H.c;
 const TL=new THREE.TextureLoader(),tx=(u,col)=>new Promise((ok,no)=>TL.load(u,t=>{if(col)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=PJ.LT?2:8;ok(t)},undefined,no)),tk=k.replace('pla_','ban_');
 Promise.all([fetch('gente/'+k+'.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}),tx('gente/'+tk+'.webp',true),H.nm&&!PJ.LT?tx('gente/'+k+'_n.webp'):null]).then(([b,t,n])=>{
  const N=H.n,g=new THREE.BufferGeometry();let o=0;const pi=new Int16Array(b,o,N*3);o+=N*6;const nb=new Int8Array(b,o,N*3);o+=N*3;
  const uv=new DataView(b,o,N*4);o+=N*4;const si=new Uint8Array(b,o,N*4);o+=N*4;const sw=new Uint8Array(b,o,N*4);o+=N*4;const ix=new Uint16Array(b.slice(o,o+H.t*6));
  const P=new Float32Array(N*3),Q=new Float32Array(N*3),U=new Float32Array(N*2),W=new Float32Array(N*4);
  for(let i=0;i<N*3;i++){P[i]=pi[i]/16000;Q[i]=nb[i]/127}for(let i=0;i<N*2;i++)U[i]=uv.getUint16(i*2,true)/65535;for(let i=0;i<N*4;i++)W[i]=sw[i]/255;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(si),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));g.setIndex(new THREE.BufferAttribute(ix,1));
  if(H.g.length>1)for(const[s,c,i]of H.g)g.addGroup(s,c,i);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.4);
  m.geo=g;m.t=t;m.tn=n;m.mat=H.g.length>1?H.g.map(()=>pjMat(m)):pjMat(m);m.ok=true;for(const f of m.cb.splice(0))try{f(m)}catch(e){console.warn('pjreal',k,e)}}).catch(e=>{m.err=String(e);console.warn('pjreal: no carga',k,e)});
 return m}
function pjMat(m){const H=PJ.IND[m.k],q=new THREE.MeshStandardMaterial({map:m.t,roughness:.74,metalness:0});if(m.tn){q.normalMap=m.tn;q.normalScale=new THREE.Vector2(.85,.85)}if(H.op)q.alphaTest=.42;q.name='pj_'+m.k;q.userData.noMate=true;return q}
// ---- esqueleto: los grupos del muñeco, recolocados a la talla del modelo (ella, un 4 % más baja)
function pjTalla(F){return .083/1.8*(F?.96:1)}
function pjHuesos(g){const u=g.userData,L=[g,u.tronco,u.cabeza];for(const pv of u.piernas.children)L.push(pv,pv.userData.rod,pv.userData.rod.userData.pie);for(const b of u.brazos.children)L.push(b,b.userData.codo);return L}
function pjPivota(g,F){const u=g.userData,S=pjTalla(F),HIP=.93;u.piernas.position.set(0,HIP*S,0);
 u.piernas.children.forEach((pv,i)=>{pv.position.set(0,0,(i?1:-1)*(F?.085:.094)*S);const r=pv.userData.rod;r.position.set(0,-.44*S,0);r.userData.pie.position.set(0,-.43*S,0)});
 u.tronco.position.set(0,HIP*S,0);u.brazos.children.forEach((b,i)=>{b.position.set(0,.5*S,(i?1:-1)*(F?.176:.2)*S);b.userData.codo.position.set(0,-.31*S,0)});u.cabeza.position.set(.006*S,(F?.595:.605)*S,0)}
// reposo de cada hueso en metros, desde los pies
function pjReposo(F){const a=F?.085:.094,b=F?.176:.2,H=.93,L=[[0,0,0],[0,H,0],[.006,H+(F?.595:.605),0]];for(const s of[-1,1])L.push([0,H,s*a],[0,H-.44,s*a],[0,H-.87,s*a]);for(const s of[-1,1])L.push([0,H+.5,s*b],[0,H+.19,s*b]);return L}
function pjMalla(g,m,mat){const S=pjTalla(m.F),inv=pjReposo(m.F).map(([x,y,z])=>new THREE.Matrix4().makeTranslation(-x*S,-y*S,-z*S).multiply(new THREE.Matrix4().makeScale(S,S,S)));
 const o=new THREE.SkinnedMesh(m.geo,mat||m.mat);o.bind(new THREE.Skeleton(pjHuesos(g),inv),new THREE.Matrix4());o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9*S,0),1.35*S);
 o.castShadow=true;o.receiveShadow=true;o.name='pj_'+m.k;o.userData.noLote=1;o.userData.pj=1;o.raycast=()=>{};g.add(o);return o}
// solo el esqueleto, sin muñeco (gente del fondo que pasa a modelo real)
function pjArmazon(F){const g=new THREE.Group(),G=p=>{const q=new THREE.Group();p.add(q);return q},u=g.userData;u.piernas=G(g);for(let i=0;i<2;i++){const pv=G(u.piernas);pv.userData.rod=G(pv);pv.userData.rod.userData.pie=G(pv.userData.rod)}
 u.tronco=G(g);u.brazos=G(u.tronco);for(let i=0;i<2;i++){const b=G(u.brazos);b.rotation.x=i?-.07:.07;b.userData.codo=G(b)}u.cabeza=G(u.tronco);pjPivota(g,F);return g}
// ---- vestir una persona ya hecha por mkPersonaR. k: 'hero' | 'neo' (protagonista, según el sexo elegido) o un modelo concreto
function pjViste(g,k){pjIni();if(!PJ.on||!k)return;const u=g.userData,hero=k==='hero'||k==='neo';
 if(!u.pjV){u.pjV=[];g.traverse(o=>{if(o.isMesh)u.pjV.push(o)});for(const pv of u.piernas.children){const r=pv.userData.rod;r.userData.pie=r.userData.pie||r.children.find(c=>c.isGroup)}
  u.pjTinte=(i,c)=>{(u.pjC=u.pjC||{})[i]=c;pjPinta(g)}}
 u.pjK=k;if(hero&&!PJ.heroes.some(w=>w.deref()===g))PJ.heroes.push(new WeakRef(g));
 const kk=hero?k+'_'+PJ.sexo:k;if(PJ.LT&&!hero)return;u.pjQ=kk;
 pjCarga(kk,m=>{if(u.pjQ!==kk)return;if(u.pjM)g.remove(u.pjM);pjPivota(g,m.F);
  const mat=Array.isArray(m.mat)?m.mat.map(()=>pjMat(m)):m.mat;u.pjM=pjMalla(g,m,mat);for(const o of u.pjV)o.visible=false;pjPinta(g)})}
// tintes por partes (0 piel y resto, 1 traje o camiseta, 2 pantalón corto)
function pjPinta(g){const u=g.userData,o=u.pjM;if(!o||!u.pjC||!Array.isArray(o.material))return;for(const i in u.pjC)o.material[i]&&o.material[i].color.set(u.pjC[i])}
function pjCambia(s){pjIni();s=s==='m'?'m':'h';if(s===PJ.sexo)return;PJ.sexo=s;try{localStorage.setItem('gtvigo_pj',s)}catch(e){}
 PJ.heroes=PJ.heroes.filter(w=>w.deref());for(const w of PJ.heroes){const g=w.deref();pjViste(g,g.userData.pjK)}}
function pjAzar(F){pjIni();const L=PJ.P.filter(k=>F==null||!!PJ.IND[k].F===!!F);return L[(Math.random()*L.length)|0]}
// qué modelo le toca a cada persona según cómo se pide (los disfraces de Navidad y los bañistas horneados siguen con el muñeco)
function pjCual(o){if(o.pj!==undefined)return o.pj;if(o.ligero||o.tunica!=null||o.gorro||o.barba!=null)return null;if(o.ropa==='bikini')return'ban_m';if(o.ropa==='banador')return'ban_h';if(o.nino)return'nino';if(o.mangas)return'neo';return pjAzar(!!o.mujer)}
// ---- pasos: s y c (seno y coseno de la zancada), A amplitud de la pierna y B del brazo
function pjPaso(u,s,c,A,B){const pl=u.piernas.children,ba=u.brazos.children,k=Math.min(1,A/.5);
 for(let i=0;i<2;i++){const g=i?-1:1,si=g*s,ci=g*c,L=pl[i],r=L.userData.rod;L.rotation.z=si*A+.05*k;const fl=Math.max(0,ci);r.rotation.z=-(fl*fl*.35+fl*.62)*k-.09*k-.12*Math.max(0,-ci)*k*Math.max(0,si);
  r.userData.pie.rotation.z=(si>0?.26*si*Math.max(0,.4+ci*.6):.34*si*Math.max(0,.55+ci*.45))*k;
  const b=ba[i];b.rotation.z=-si*B;b.userData.codo.rotation.z=.16+.22*k+Math.max(0,-si)*.32*k}
 u.tronco.rotation.y=s*.08*k;u.tronco.rotation.x=c*.018*k}
// ---- gente de crearGente / vcSentados: apunta dónde está cada uno y con qué modelo
function pjGente(G,tipo){pjIni();G.pjE=[];const base=tipo==='sent'?G.pant:G.cad,set0=G.set,hide0=G.hide,done0=G.done,N=PJ.P.length,sem=PJ.G.length*5;
 if(!PJ.on||PJ.LT)return G;
 const mod=G.pjMod=i=>G.bano?(((i*7+G.sem*13)%97)%2===0?'ban_m':'ban_h'):PJ.P[(i*5+sem)%N];
 G.pjCol=()=>{if(G.bano||tipo==='sent')return;const C=PJ.C1,c=a=>C.setRGB(a[0]/255,a[1]/255,a[2]/255,THREE.SRGBColorSpace);
  for(let i=0;i<G.N;i++){const K=PJ.IND[mod(i)].c;c(K.pant);for(const m of[G.pi,G.pd,G.cad])m.setColorAt(i,C);c(K.ropa);for(const m of[G.to,G.bi,G.bd])m.setColorAt(i,C);c(K.piel);for(const m of[G.mi,G.md,G.ca])m.setColorAt(i,C);c(K.pelo);G.pe.setColorAt(i,C);G.pl.setColorAt(i,C);G.larga[i]=!!PJ.IND[mod(i)].F}
  for(const m of G.all)if(m.instanceColor)m.instanceColor.needsUpdate=true};G.pjCol();
 const E=i=>G.pjE[i]||(G.pjE[i]={G,i,m:new THREE.Matrix4(),v:0,sw:0,p:null,A:0,ps:0,d:1,f:0});
 G.set=(i,...a)=>{set0(i,...a);const e=E(i);base.getMatrixAt(i,e.m);e.v=1;
  if(tipo==='sent'){const s=a[0];e.mesa=!!s.mesa;const k=PJ.P[(s.id*5)%N];if(e.k!==k){e.k=k;if(e.p)pjSuelta(e)}
   const K=PJ.IND[k].c,C=PJ.C1,c=q=>C.setRGB(q[0]/255,q[1]/255,q[2]/255,THREE.SRGBColorSpace);c(K.pant);G.pant.setColorAt(i,C);c(K.ropa);G.ropa.setColorAt(i,C);c(K.piel);G.pielM.setColorAt(i,C);G.pielB.setColorAt(i,C);c(K.pelo);G.pelo.setColorAt(i,C);G.melena.setColorAt(i,C)}
  else{e.sw=a[4]||0;e.k=mod(i)}
  if(e.p)hide0(i)};
 G.hide=i=>{hide0(i);const e=G.pjE[i];if(e){e.v=0;if(e.p)pjSuelta(e)}};
 G.pjVer=(e,on)=>{// deja de dibujar (o vuelve a dibujar) su versión lejana
  if(on){if(!e.v)return;for(const m of G.all){const q=e.rs&&e.rs.get(m);if(q)m.setMatrixAt(e.i,q)}}else{e.rs=new Map();for(const m of G.all){const q=new THREE.Matrix4();m.getMatrixAt(e.i,q);e.rs.set(m,q)}hide0(e.i)}
  for(const m of G.all)m.instanceMatrix.needsUpdate=true};
 G.pjT=tipo;PJ.G.push(G);return G}
function pjSuelta(e){const p=e.p;if(!p)return;e.p=null;p.visible=false;PJ.act.delete(e);(PJ.libres[p.userData.k]=PJ.libres[p.userData.k]||[]).push(p);if(e.v)e.G.pjVer(e,true)}
function pjToma(e){const m=PJ.M[e.k]||pjCarga(e.k);if(!m.ok)return false;let p=(PJ.libres[e.k]||[]).pop();
 if(!p){p=pjArmazon(m.F);p.userData.k=e.k;pjMalla(p,m);p.matrixAutoUpdate=false;p.name='gente_real';p.userData.noLote=1;scene.add(p)}
 e.p=p;p.visible=true;PJ.act.set(e,p);e.G.pjVer(e,false);return true}
function pjSeVe(o){while(o){if(!o.visible)return false;if(o===scene)return true;o=o.parent}return false}
function pjTick(){if(typeof scene==='undefined'||typeof pcam==='undefined'||typeof driving==='undefined')return;const ahora=performance.now(),dt=Math.min(.1,(ahora-(PJ.ta||ahora))/1000);PJ.ta=ahora;const V=PJ.VM,c=pcam.position;
 PJ.t-=dt;if(PJ.t<=0){PJ.t=.22;const L=[],R2=PJ.R*PJ.R;pcam.getWorldDirection(V);const fx=V.x,fy=V.y,fz=V.z;
  if(driving&&!window.__PJ_OFF)for(const G of PJ.G){const r=G.all[0];if(!pjSeVe(r))continue;const cn=Math.min(G.N,G.all[0].count);r.updateWorldMatrix(true,false);const id=r.matrixWorld;
   for(let i=0;i<cn;i++){const e=G.pjE[i];if(!e||!e.v)continue;V.setFromMatrixPosition(e.m).applyMatrix4(id);const x=V.x-c.x,y=V.y-c.y,z=V.z-c.z,d2=x*x+y*y+z*z;if(d2>R2)continue;const de=(x*fx+y*fy+z*fz)/Math.sqrt(d2||1);if(d2>.12&&de<.3)continue;L.push([d2*(e.p?.75:1),e])}}
  L.sort((a,b)=>a[0]-b[0]);if(L.length>PJ.MAX)L.length=PJ.MAX;const S=new Set(L.map(l=>l[1]));for(const e of[...PJ.act.keys()])if(!S.has(e))pjSuelta(e);
  let nu=0;for(const[,e]of L)if(!e.p&&nu<4&&pjToma(e))nu++;PJ.n.cerca=PJ.act.size}
 for(const[e,p]of PJ.act){const u=p.userData,G=e.G,k=(.066/1.78)/(.083/1.8);
  PJ.M2.makeScale(k,k,k);if(G.pjT==='sent')PJ.M2.setPosition(0,-.41*.066/1.78,0);
  p.matrix.multiplyMatrices(PJ.MM.multiplyMatrices(G.all[0].matrixWorld,e.m),PJ.M2);p.matrixWorldNeedsUpdate=true;
  const t=ahora/1000+e.i*1.7;
  if(G.pjT==='sent'){const h=Math.sin(t*.5),pl=u.piernas.children,ba=u.brazos.children;for(let i=0;i<2;i++){const s=i?1:-1;pl[i].rotation.set(-s*.09,0,1.5);pl[i].userData.rod.rotation.z=-1.47;pl[i].userData.rod.userData.pie.rotation.z=0;
    ba[i].rotation.set(-s*.1,0,e.mesa?.42+(i?Math.max(0,Math.sin(t*1.3))*.12:0):.3);ba[i].userData.codo.rotation.set(s*.25,0,e.mesa?1.3+(i&&h>.3?Math.sin(t*2.1)*.25:0):.95)}
   u.tronco.rotation.set(0,0,-.07+Math.sin(t*1.4)*.008);u.cabeza.rotation.set(0,Math.sin(t*.37)*.4,.04*h);continue}
  // de pie o andando: la fase de la zancada sale del balanceo que ya calcula el juego
  const sw=e.sw,a=Math.abs(sw),ds=sw-e.ps;e.ps=sw;e.A=Math.max(a,e.A*Math.exp(-dt*.8));if(Math.abs(ds)>1e-4)e.d=ds>0?1:-1;
  if(e.A>.2){const s=Math.max(-1,Math.min(1,sw/e.A));pjPaso(u,s,e.d*Math.sqrt(Math.max(0,1-s*s)),Math.min(e.A,.62)*.82,Math.min(e.A,.62)*.6);u.tronco.rotation.z=-.03;u.cabeza.rotation.set(0,Math.sin(t*.5)*.15,.02)}
  else{pjPaso(u,0,0,0,0);const ba=u.brazos.children;for(let i=0;i<2;i++){ba[i].rotation.z=(i?sw:-sw)*.9+.03;ba[i].userData.codo.rotation.z=.2+Math.max(0,Math.sin(t*.8+i*2))*a*5}
   u.tronco.rotation.set(Math.sin(t*.45)*.02,Math.sin(t*.33)*.05,Math.sin(t*1.5)*.008);u.cabeza.rotation.set(0,Math.sin(t*.4)*.35,0)}}}
// ---- bañistas de la toalla: se posa el modelo una vez, se hornea la postura y sustituye a las piezas de siempre
function pjBanistas(GPL,MAT){pjIni();if(!PJ.on||PJ.LT||PJ.ban)return;PJ.ban=1;const E=.78*window.ESC_PJ,V=new THREE.Vector3();
 const vacia=new THREE.BufferGeometry();vacia.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));vacia.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(9),3));vacia.setAttribute('color',new THREE.BufferAttribute(new Float32Array(9),3));
 for(const[k,f]of[['pla_h',''],['pla_m','f']])pjCarga(k,m=>{const mat=pjMat(m);
  for(const K of['T','S']){const g=pjArmazon(m.F),u=g.userData,pl=u.piernas.children,ba=u.brazos.children;g.scale.setScalar(E);
   if(K==='S'){for(let i=0;i<2;i++){const s=i?1:-1;pl[i].rotation.set(-s*.1,0,Math.PI/2+(i?.32:0));pl[i].userData.rod.rotation.z=i?-.75:-.1;ba[i].rotation.set(-s*.18,0,-.55);ba[i].userData.codo.rotation.z=.05}u.tronco.rotation.z=.32;u.cabeza.rotation.z=-.2}
   else{for(let i=0;i<2;i++){const s=i?1:-1;pl[i].rotation.x=-s*.07;ba[i].rotation.x=-s*.24;ba[i].userData.codo.rotation.z=.1;pl[i].userData.rod.userData.pie.rotation.z=-.5}
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1)))}
   const o=pjMalla(g,m,mat);g.updateMatrixWorld(true);o.skeleton.update();const q=m.geo.clone(),P=q.attributes.position,n=P.count;q.deleteAttribute('skinIndex');q.deleteAttribute('skinWeight');q.clearGroups();
   const pp=new Float32Array(n*3);let mn=1e9;for(let i=0;i<n;i++){V.fromBufferAttribute(P,i);o.applyBoneTransform(i,V);V.applyMatrix4(o.matrixWorld);V.toArray(pp,i*3);mn=Math.min(mn,V.y)}
   u.tronco.getWorldPosition(V);const dx=(K==='S'?0:-.006)-V.x,dz=-V.z;for(let i=0;i<n;i++){pp[i*3]+=dx;pp[i*3+1]-=mn;pp[i*3+2]+=dz}
   q.setAttribute('position',new THREE.BufferAttribute(pp,3));q.computeVertexNormals();q.boundingSphere=null;q.computeBoundingSphere();
   const cam=new Map([[GPL['piel'+K+f],q]]);GPL['piel'+K+f]=q;MAT['piel'+K+f]=mat;
   for(const t of[(f?'bikini':'short')+K+f,'cara'+K+f,...(f?['peloL'+K,'peloC'+K]:['pelo'+K])])if(GPL[t]){cam.set(GPL[t],vacia);GPL[t]=vacia}
   const W=new THREE.Color();for(const R of PLY.L)for(const[im]of R.ms){const nu=im.isInstancedMesh&&cam.get(im.geometry);if(!nu)continue;im.geometry=nu;if(nu===q){im.material=mat;pjClaro(im,W)}else im.visible=false}}})}
// la textura ya trae la piel: el tono de cada uno solo la aclara u oscurece un poco
function pjClaro(im,W){if(!im.instanceColor)return;for(let i=0;i<im.instanceColor.count;i++){im.getColorAt(i,W);const l=Math.min(1,.45+.62*(W.r*.3+W.g*.6+W.b*.1)/.55);im.setColorAt(i,W.setRGB(l,l*.985,l*.97))}im.instanceColor.needsUpdate=true}
// ---------- fin de pjreal.js
