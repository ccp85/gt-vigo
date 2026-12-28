// ---------- coger todos los coches, barcos y motos de agua (cogertodo.js)
// Completa lo que ya había (tráfico, coches que dejas, barcosj.js) para que no quede nada con ruedas o quilla que no se pueda llevar:
// · coches aparcados: los de las calles del centro, Samil, campas del puerto y Bouzas, Cangas, Baiona, Coia, Toralla… (aparcados.js). A pie,
//   E coge el más cercano: se quita de su plaza (con su choque) y lo conduces con su modelo y su color. Al bajarte se queda donde lo dejes.
// · nadando y buceando (también desde otro barco o moto de agua parados): las motos de agua y lanchas amarradas, las tres del pontón de
//   las carreras de Samil y todos los barcos; al bucear basta con estar debajo. También los ferris (coges el timón).
// · barcos que faltaban en barcosj.js: los ~200 de Punta Lagoa (Teis), las barcas de Panxón, A Calzoa y O Fechiño, el barco de las Cíes, el
//   portacontenedores de Guixar, los cascos de vigo_extras.json con todo lo que llevan encima y los de la maqueta de cada zona («barcos»).
//   Los que están fundidos en una malla se sacan por sus triángulos (cgtArranca) y dejan el hueco.
// Lo usan barcosj.js (cgtBarcos, cgtSube) y los ganchos de edit_cogertodo.py. ?cogertodo=0 lo quita; estado en window.__CGT.
const CGT={off:/[?&]cogertodo=0/.test(location.search)||!!window.__CGT_OFF,coches:0,barcos:0,vx:new Map(),mb:new Map(),t:0,err:null};window.__CGT=CGT;
const _cgM=new THREE.Matrix4(),_cgV=new THREE.Vector3(),_cgQ=new THREE.Quaternion(),_cgS=new THREE.Vector3(),_cgI=new THREE.Matrix4(),_cg0=new THREE.Matrix4().makeScale(0,0,0);
// al bucear se esconde el mundo de arriba (BUC.oculta): lo que estaba a la vista sigue contando
const cgtVe=o=>!!o&&(o.visible||(typeof BUC!=='undefined'&&!!BUC.oculta&&BUC.oculta.includes(o)));
// ---------------- coches aparcados
function cgtCoche(){if(CGT.off||typeof APC==='undefined'||!APC.on)return null;const px=P.x,py=P.y;let b=null,bd=.12;
 for(const t of APC.T){if(!t.l||Math.abs(t.x-px)>1.7||Math.abs(t.y-py)>1.7)continue;for(const e of t.l){if(e.fuera)continue;const d=Math.hypot(e.x-px,e.z-py);if(d<bd){bd=d;b={x:e.x,z:e.z,y:e.y,a:e.a,tp:t.tp,col:e.col,quita:()=>{e.fuera=1;for(const k in t.ms){const im=t.ms[k];im.setMatrixAt(e.i,_cg0);im.instanceMatrix.needsUpdate=true}}}}}}
 for(const A of APC.AS){if(A.root&&!(A.root.visible&&A.root.parent)||px<A.x0||px>A.x1||py<A.y0||py>A.y1)continue;
  if(!A.rj){A.rj=new Map();for(const o of A.c){const k=Math.floor(o.x/.3)+','+Math.floor(o.z/.3);if(!A.rj.has(k))A.rj.set(k,[]);A.rj.get(k).push(o)}}
  const i0=Math.floor(px/.3),j0=Math.floor(py/.3);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const o of A.rj.get(i+','+j)||[]){if(o.fuera||o.m===9)continue;const d=Math.hypot(o.x-px,o.z-py);if(d<bd){bd=d;b={x:o.x,z:o.z,y:o.M[13],a:Math.atan2(-o.M[2],o.M[0]),tp:o.tp,col:o.col,quita:()=>{o.fuera=1;A.x=null;apcCampaTick(A)}}}}}
 if(!b||Math.abs(b.y-groundY(px,py))>.14)return null;return{k:'apc',c:b,d:bd,txt:'Subir a este coche'}}
function cgtSubeCoche(o){const c=o.c,g=mkVehiculo(c.tp,c.col);c.quita();CGT.coches++;
 // fuera también su choque: la caja de apnChoca y, en Peinador, la caja invisible
 if(typeof APN!=='undefined'&&APN.K){const i0=Math.floor(c.x/.3),j0=Math.floor(c.z/.3);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const l=APN.K.get(i+','+j);if(!l)continue;for(let q=l.length-1;q>=0;q--)if(Math.hypot(l[q][0]-c.x,l[q][1]-c.z)<.012)l.splice(q,1)}}
 if(typeof PEI!=='undefined'&&PEI.G)try{PEI.G.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material&&m.material.visible===false)cgtSaca(m,c.x,c.z,c.a,.09,.05,c.y-.05,c.y+.12,false)})}catch(e){}
 vestirCoche(g,c.tp);P.vestidoMoto=false;Object.assign(P,{x:c.x,y:c.z,a:c.a,v:0});cambiarModo('coche');
 const n=VNOM[c.tp]||'coche';mostrar('¡'+n[0].toUpperCase()+n.slice(1)+' nuevo!')}
// ---------------- sacar un barco de una malla con más cosas
// triángulos de m con los tres vértices dentro del rectángulo L×B (centro x,z; proa hacia (cos a, -sin a)) y entre y0 e y1: los devuelve
// como malla suelta (proa a +x, flotación en 0) y los borra de m con geometría nueva, para que los lotes y los choques se rehagan
function cgtSaca(m,x,z,a,L,B,y0,y1,saca=true){const g=m.geometry,p=g.attributes.position;if(!p)return null;m.updateWorldMatrix(true,false);if(!g.boundingBox)g.computeBoundingBox();const bb=new THREE.Box3().copy(g.boundingBox).applyMatrix4(m.matrixWorld),R=Math.hypot(L,B)/2;
 if(bb.max.x<x-R||bb.min.x>x+R||bb.max.z<z-R||bb.min.z>z+R)return null;
 const ix=g.index,N=ix?ix.count:p.count,I=j=>ix?ix.getX(j):j,ca=Math.cos(a),sa=Math.sin(a),T=[],den=new Uint8Array(p.count);
 for(let i=0;i<p.count;i++){_cgV.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const dx=_cgV.x-x,dz=_cgV.z-z,u=dx*ca-dz*sa,v=dx*sa+dz*ca;if(Math.abs(u)<=L/2&&Math.abs(v)<=B/2&&_cgV.y>y0&&_cgV.y<y1)den[i]=1}
 for(let i=0;i+2<N;i+=3){const A=I(i),b=I(i+1),c=I(i+2);if(den[A]&&den[b]&&den[c]&&A!==b&&b!==c)T.push(i)}
 if(!T.length)return null;let r=null;
 if(saca){_cgI.makeRotationY(a).setPosition(x,-.03,z).invert().multiply(m.matrixWorld);const h=new THREE.BufferGeometry();
  for(const k in g.attributes){const q=g.attributes[k],n=q.itemSize,o=new Float32Array(T.length*3*n);let w=0;for(const i of T)for(let j=0;j<3;j++){const v=I(i+j);for(let c=0;c<n;c++)o[w++]=c===0?q.getX(v):c===1?q.getY(v):c===2?q.getZ(v):q.getW(v)}h.setAttribute(k,new THREE.BufferAttribute(o,n))}
  h.applyMatrix4(_cgI);if(!h.attributes.normal)h.computeVertexNormals();r=new THREE.Mesh(h,m.material)}
 const h=g.clone(),hx=h.index,hp=h.attributes.position;for(const i of T){if(hx){const v=hx.getX(i);hx.setX(i+1,v);hx.setX(i+2,v)}else for(const j of[i+1,i+2])hp.setXYZ(j,hp.getX(i),hp.getY(i),hp.getZ(i))}
 if(g.boundsTree)try{h.computeBoundsTree()}catch(e){}m.geometry=h;return r}
function cgtArranca(ms,x,z,a,L,B,y0=-.12,y1=.4){const G=new THREE.Group();for(const m of ms){const r=cgtSaca(m,x,z,a,L,B,y0,y1);if(r)G.add(r)}return G}
const cgtMallas=G=>{const l=[];G.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&o.material.visible!==false&&o.name!=='lote')l.push(o)});return l};
// barcos sueltos dentro de una malla: grupos de triángulos que se tocan; los que caen dentro de otro (cabina, palo) van con él.
// La proa es la punta más estrecha
function cgtTrozos(m){m.updateWorldMatrix(true,false);const g=m.geometry,p=g.attributes.position,ix=g.index,n=p.count,K=new Map(),id=new Int32Array(n),Q=[],pa=[],f=a=>{while(pa[a]!==a)a=pa[a]=pa[pa[a]];return a};
 for(let i=0;i<n;i++){_cgV.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);const k=Math.round(_cgV.x*2e3)+','+Math.round(_cgV.y*2e3)+','+Math.round(_cgV.z*2e3);let j=K.get(k);if(j===undefined){j=Q.length;K.set(k,j);Q.push([_cgV.x,_cgV.y,_cgV.z]);pa.push(j)}id[i]=j}
 const N=ix?ix.count:n;for(let i=0;i+2<N;i+=3){const a=id[ix?ix.getX(i):i];for(const k of[1,2]){const b=id[ix?ix.getX(i+k):i+k];pa[f(b)]=f(a)}}
 const C=new Map();Q.forEach((q,i)=>{const k=f(i);if(!C.has(k))C.set(k,[]);C.get(k).push(q)});const L=[];
 for(const c of C.values()){if(c.length<4)continue;let b=null,h0=1e9,h1=-1e9;for(const q of c){h0=Math.min(h0,q[1]);h1=Math.max(h1,q[1])}
  for(let k=0;k<60;k++){const t=k*Math.PI/120,cs=Math.cos(t),sn=Math.sin(t);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of c){const u=q[0]*cs+q[2]*sn,w=q[2]*cs-q[0]*sn;a0=Math.min(a0,u);a1=Math.max(a1,u);b0=Math.min(b0,w);b1=Math.max(b1,w)}const A=(a1-a0)*(b1-b0);if(!b||A<b.A-1e-9)b={A,t,a0,a1,b0,b1}}
  let t=b.t,l=b.a1-b.a0,w=b.b1-b.b0;const u=(b.a0+b.a1)/2,v=(b.b0+b.b1)/2,x=u*Math.cos(b.t)-v*Math.sin(b.t),z=u*Math.sin(b.t)+v*Math.cos(b.t);if(w>l){t+=Math.PI/2;[l,w]=[w,l]}
  let e0=0,e1=0;const cs=Math.cos(t),sn=Math.sin(t);for(const q of c){const U=(q[0]-x)*cs+(q[2]-z)*sn,W=Math.abs((q[2]-z)*cs-(q[0]-x)*sn);if(U>l*.3)e1=Math.max(e1,W);else if(U<-l*.3)e0=Math.max(e0,W)}
  if(e1>e0)t+=Math.PI;L.push({x,y:z,a:-t,L:l,B:w,h0,h1,A:l*w})}
 L.sort((a,b)=>b.A-a.A);const S=[];for(const c of L){const d=S.find(s=>{const dx=c.x-s.x,dz=c.y-s.y;return Math.abs(dx*Math.cos(s.a)-dz*Math.sin(s.a))<s.L*.5&&Math.abs(dx*Math.sin(s.a)+dz*Math.cos(s.a))<s.B*.5});if(d){d.h1=Math.max(d.h1,c.h1);continue}if(c.L>.035&&c.B>.01&&c.h0<.03)S.push(c)}return S}
const cgtTipo=(L,h)=>h>L*.75?'velero':L<.1?'bote':L<.3?'lancha':L<1?'barco':'gra';
// los de la maqueta son prismas: al coger uno pequeño sale una gamela o una lancha de verdad de su eslora
function cgtModelo(c){const ch=c.L<.13,k=Math.abs(Math.round(c.x*100)),q=BARC.colores[k%BARC.colores.length],g=ch?mkGamela(q[0],q[1],BARC.camisas[k%BARC.camisas.length],true):mkLanchaM(false,false),G=new THREE.Group();g.scale.setScalar(c.L/(ch?.1:.2));G.add(g);return G}
// ---------------- fuentes de barcos: se miran cada poco y se guardan
function cgtPrepara(){const t=performance.now();if(t-CGT.t<1500)return;CGT.t=t;const mete=(m)=>{if(!m||!m.isMesh||m.userData.bbaFuera||CGT.vx.has(m))return;CGT.vx.set(m,cgtTrozos(m).filter(c=>cell(c.x,c.y).t===0))};
 for(const m of CGT.vx.keys()){let o=m;while(o.parent)o=o.parent;if(o!==scene)CGT.vx.delete(m)}   // zona descargada
 for(const z of ZROOTS)if(z.root&&z.root.parent&&z.root.name!=='baiona')mete(z.root.getObjectByName('barcos'));
 if(typeof NIG!=='undefined'&&NIG.G)NIG.G.traverse(o=>{if(o.name==='barcas_panxon')mete(o)});
 // Punta Lagoa: instancias; el modelo mira a +z
 if(typeof TEI!=='undefined'&&TEI.G&&CGT.tei!==TEI.G){CGT.tei=TEI.G;CGT.lag=[];TEI.G.traverse(o=>{if(!o.isInstancedMesh||o.name!=='barcos_lagoa')return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,ve=b.max.y>.12;o.updateWorldMatrix(true,false);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,_cgM);_cgM.premultiply(o.matrixWorld).decompose(_cgV,_cgQ,_cgS);if(_cgS.x<1e-6)continue;const e=new THREE.Vector3(0,0,1).applyQuaternion(_cgQ),s=_cgS.x;CGT.lag.push({im:o,i,x:_cgV.x,y:_cgV.z,wy:_cgV.y,a:Math.atan2(-e.z,e.x),s,L:(b.max.z-b.min.z)*s,B:.036*s,tipo:ve?'velero':'lancha'})}})}
 // cascos de vigo_extras.json
 if(!CGT.casc&&window.__CASCOS)CGT.casc=window.__CASCOS.map(([x,y,z,L,B,H,a])=>({x,y,a:-a,L,B}))}
// saca un casco de extras con todo lo que lleva encima (cajas instanciadas)
function cgtCasco(c){const G=new THREE.Group(),ca=Math.cos(c.a),sa=Math.sin(c.a);_cgI.makeRotationY(c.a).setPosition(c.x,-.03,c.y).invert();const inv=_cgI.clone(),C=new THREE.Color();
 for(const T of TROZOS){const im=T.m;if(!im||!im.isInstancedMesh||im.name!=='puerto'||Math.abs(T.x-c.x)>9||Math.abs(T.y-c.y)>9)continue;im.updateWorldMatrix(true,false);const l=[];
  for(let i=0;i<im.count;i++){im.getMatrixAt(i,_cgM);_cgM.premultiply(im.matrixWorld);const e=_cgM.elements;if(Math.abs(e[0])+Math.abs(e[2])<1e-6)continue;const dx=e[12]-c.x,dz=e[14]-c.y;if(Math.abs(dx*ca-dz*sa)>c.L*.52||Math.abs(dx*sa+dz*ca)>c.B*.55)continue;l.push([i,_cgM.clone().premultiply(inv)])}
  if(!l.length)continue;const n=new THREE.InstancedMesh(im.geometry,im.material,l.length);l.forEach(([i,m],k)=>{n.setMatrixAt(k,m);if(im.instanceColor){im.getColorAt(i,C);n.setColorAt(k,C)}im.setMatrixAt(i,_cg0)});im.instanceMatrix.needsUpdate=true;n.frustumCulled=false;n.receiveShadow=true;n.userData.noLote=true;G.add(n)}
 return G}
// motos de agua y barcos que no salen en barcosj.js; bcjCandidatos los añade a los suyos
function cgtBarcos(px,py,R){if(CGT.off)return[];const out=[],cerca=(x,y)=>Math.abs(x-px)<R&&Math.abs(y-py)<R;cgtPrepara();
 // motos de agua y lanchas amarradas (a pie ya las ofrece buscarObjetivo)
 if(MODO!=='pie')for(const v of APARC)if(v.tipo==='moto'&&!v.barco&&cerca(v.x,v.y))out.push({x:v.x,y:v.y,a:v.a,L:v.lancha?.2:.1,B:v.lancha?.07:.04,tipo:v.lancha?'lancha':'moto',agua:1,lancha:!!v.lancha,quita:()=>{const i=APARC.indexOf(v);if(i>=0)APARC.splice(i,1);scene.remove(v.g)}});
 // las del pontón de las carreras
 if(typeof MR!=='undefined'&&MR.G&&!MR.on&&cgtVe(MR.G))for(const m of MR.G.children)if(m.name==='moto_ponton'&&m.visible&&cerca(m.position.x,m.position.z))out.push({x:m.position.x,y:m.position.z,a:m.rotation.y,L:.1,B:.04,tipo:'moto',agua:1,lancha:false,quita:()=>{m.visible=false}});
 // ferris de línea: nadando o desde el agua se coge el timón (a pie se sube de pasajero)
 if(MODO!=='pie'&&typeof RIA!=='undefined'&&RIA.barcos)for(const b of RIA.barcos)if(b.g&&cerca(b.x,b.y))out.push({x:b.x,y:b.y,a:b.ang||0,L:.34,B:.1,tipo:'ferry',ferry:b});
 for(const[m,l]of CGT.vx)for(const c of l)if(!c.fuera&&cerca(c.x,c.y))out.push({x:c.x,y:c.y,a:c.a,L:c.L,B:c.B,tipo:cgtTipo(c.L,c.h1+.03),tomar:()=>{c.fuera=1;const obj=cgtArranca([m],c.x,c.y,c.a,c.L+.012,c.B+.012,-1,3);return{obj:m.name==='barcos'&&c.L<.35?cgtModelo(c):obj,wy:-.03}}});
 if(CGT.lag&&CGT.tei.parent)for(const c of CGT.lag)if(!c.fuera&&cerca(c.x,c.y))out.push({x:c.x,y:c.y,a:c.a,L:c.L,B:c.B,tipo:c.tipo,tomar:()=>{c.fuera=1;let mat=c.im.material;if(c.im.instanceColor){mat=mat.clone();c.im.getColorAt(c.i,mat.color)}c.im.setMatrixAt(c.i,_cg0);c.im.instanceMatrix.needsUpdate=true;const m=new THREE.Mesh(c.im.geometry.clone().rotateY(Math.PI/2),mat),g=new THREE.Group();g.add(m);g.scale.setScalar(c.s);return{obj:g,wy:c.wy}}});
 // barcas sueltas entre las piezas de una zona: [x, z, giro, eslora]
 const suelta=(o,l)=>{if(!o||!l)return;for(const q of l){if(q.fuera||!cerca(q[0],q[1]))continue;out.push({x:q[0],y:q[1],a:q[2],L:q[3],B:q[3]*.38,tipo:'gamela',tomar:()=>{q.fuera=1;return{obj:cgtArranca(cgtMallas(o),q[0],q[1],q[2],q[3]+.008,q[3]*.42+.004,-.06,.03),wy:-.03}}})}};
 if(typeof CALZ!=='undefined')suelta(CALZ.G,CALZ.fond);
 if(typeof COX!=='undefined'&&COX.G){if(!CGT.cox&&COX.D&&COX.D.costa)CGT.cox=COX.D.costa.bar.map(([x,z,a])=>[x,z,-a,.075]);suelta(COX.G,CGT.cox)}
 if(typeof CIE!=='undefined'&&CIE.barco&&cerca(CIE.barco.position.x,CIE.barco.position.z)){const F=CIE.barco;out.push({x:F.position.x,y:F.position.z,a:F.rotation.y,L:.37,B:.09,tipo:'ferry',tomar:()=>{CIE.barco=null;return{obj:F,wy:-.03}}})}
 if(typeof GX!=='undefined'&&GX.G&&GX.barco&&GX.barco.L&&cerca(GX.barco.x,GX.barco.y)){const c=GX.barco;out.push({x:c.x,y:c.y,a:c.a,L:c.L,B:c.B,tipo:'con',tomar:()=>{GX.barco=1;return{obj:cgtArranca(cgtMallas(GX.G),c.x,c.y,c.a,c.L+.12,c.B*1.16,-.4,c.h),wy:-.03}}})}
 if(CGT.casc)for(const c of CGT.casc)if(!c.fuera&&cerca(c.x,c.y))out.push({x:c.x,y:c.y,a:c.a,L:c.L,B:c.B,tipo:c.L>1?'gra':'barco',tomar:()=>{c.fuera=1;return{obj:cgtCasco(c),wy:-.03,L:c.L,B:c.B}}});
 return out}
// lo que no se lleva como barco: moto de agua, lancha y ferri. Devuelve true si ya está hecho
function cgtSube(c){if(c.ferry){P.ferry=c.ferry;if(!bcjTimon())P.ferry=null;return true}
 if(!c.agua)return false;c.quita();vestirMoto(c.lancha);Object.assign(P,{x:c.x,y:c.y,a:c.a,v:0});cambiarModo('moto');mostrar(c.lancha?'¡A bordo de la lancha!':'🌊 ¡A la moto de agua!');return true}
// ---------- fin de cogertodo.js
