// ---------- coger y llevar cualquier barco (barcosj.js)
// Antes solo se podían llevar la moto de agua y la lancha (y el ferry, de pasajero). Ahora, a pie desde el muelle o la
// orilla, nadando o desde la moto de agua parada, cualquier barco que esté cerca se puede coger y conducir:
// · veleros, lanchas motoras y lanchas bateeiras que navegan por la ría;
// · gamelas que reman o faenan y las fondeadas en los portos de Baiona, Cangas y Moaña;
// · en Baiona, todo: los veleros y yates amarrados en los pantalanes y en los muelles (baionabarcos.js), los fondeados
//   frente al paseo (gamelas, botes con su lona, planeadoras, yates y veleros) y la réplica de la carabela Pinta;
// · veleros y lanchas amarrados en los pantalanes del Náutico;
// · del puerto: pesqueros de arrastre, planeadoras, remolcadores, barcos de coches (ro-ro), graneleros y
//   portacontenedores, atracados, fondeados o navegando;
// · los dos pesqueros de cerco (el del Berbés y el que navega) y el trasatlántico de la Estación Marítima;
// · el ferry: ya a bordo de pasajero, E coge el timón y lo llevas tú (al dejarlo y alejarte vuelve a su línea).
// Cada barco va a su manera: velocidad, aceleración y giro según el tipo y la eslora (una gamela va a remo y despacio, un
// portacontenedores arranca y gira con mucha calma), el casco choca con la costa en toda su eslora, la cámara se aleja
// con el tamaño del barco y los grandes apenas cabecean. Al bajar a tierra, el barco se queda amarrado donde lo dejas y
// se puede volver a coger. Se lleva con el mismo modo que la moto de agua (MODO 'moto'): la moto se «viste» del barco.
// window.__BARCOSJ: estado (candidatos por fuente, barco que llevas). Con ?barcosj=0 (o window.__BARCOSJ_OFF=true) no se
// ofrece coger barcos nuevos.
var BCJS={off:/[?&]barcosj=0/.test(location.search)||!!window.__BARCOSJ_OFF,g:null,spec:null,x:0,y:0,a:0,gam:null,nau:null,pto:null,cog:0};window.__BARCOSJ=BCJS;window.__BCJS=BCJS;
// tipos: nombre con artículo, velocidad máxima y aceleración (en las unidades del juego; la moto de agua es .95 y 1.1)
const BCJ_T={
 gamela:{n:'la gamela',vmax:.26,acc:.45},
 bote:{n:'el bote',vmax:.62,acc:.8},
 yate:{n:'el yate',vmax:.8,acc:.75},
 carabela:{n:'la carabela Pinta',vmax:.36,acc:.28},
 velero:{n:'el velero',vmax:.5,acc:.45},
 lancha:{n:'la lancha',vmax:.88,acc:1},
 bateeira:{n:'la lancha bateeira',vmax:.55,acc:.7},
 pla:{n:'la planeadora',vmax:.6,acc:.7},
 arr:{n:'el pesquero de arrastre',vmax:.52,acc:.5},
 cerco:{n:'el pesquero de cerco',vmax:.52,acc:.5},
 rem:{n:'el remolcador',vmax:.56,acc:.65},
 ferry:{n:'el ferry',vmax:.62,acc:.4},
 ro:{n:'el barco de coches',vmax:.5,acc:.24},
 gra:{n:'el granelero',vmax:.45,acc:.2},
 con:{n:'el portacontenedores',vmax:.45,acc:.2},
 barco:{n:'el barco',vmax:.52,acc:.5},
 moto:{n:'la moto de agua',vmax:.95,acc:1.1},
 crucero:{n:'el trasatlántico',vmax:.55,acc:.22}};
const bcjAl=n=>n.startsWith('el ')?'al '+n.slice(3):'a '+n;
const _bcjE=new THREE.Euler(),_bcjQ=new THREE.Quaternion(),_bcjV=new THREE.Vector3(),_bcjS=new THREE.Vector3(),_bcjM=new THREE.Matrix4(),_bcjZ=new THREE.Matrix4().makeScale(0,0,0);
const bcjEst=o=>!!(o.userData&&o.userData.est)||!!(o.material&&o.material.isMeshBasicMaterial&&o.material.transparent);
// medidas del casco (eslora en x, manga en z) del objeto ya suelto, sin estelas
function bcjMide(obj){obj.updateMatrixWorld(true);const box=new THREE.Box3(),b=new THREE.Box3();let n=0;
 obj.traverse(o=>{if(!o.isMesh||bcjEst(o)||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(isFinite(b.min.x)){box.union(b);n++}});
 if(!n)return{L:.2,B:.07,cx:0};return{L:Math.max(.05,box.max.x-box.min.x),B:Math.max(.025,box.max.z-box.min.z),cx:(box.max.x+box.min.x)/2}}
// física y cámara del barco según su tipo y sus medidas
function bcjSpec(tipo,L,B,extra){const T=BCJ_T[tipo]||BCJ_T.lancha,r=Math.max(.026,B*.48),h=Math.max(0,L/2-r*.9);
 const offs=[];if(h<r*.6)offs.push(h,-h);else{const n=Math.ceil(2*h/r);for(let i=0;i<=n;i++)offs.push(-h+2*h*i/n)}
 return Object.assign({tipo,n:T.n,vmax:T.vmax,acc:T.acc,giro:Math.min(2.9,Math.max(.32,2.6*Math.sqrt(.2/L)*(tipo==='gamela'?.8:1))),L,B,r,offs,cam:Math.max(1,Math.pow(L/.26,.8)),bal:Math.min(1,.3/L),lim:L/2+.1},extra||{})}
// distancia del punto (px,py) al casco (rectángulo L×B centrado en x,y con rumbo a: proa hacia (cos a, -sin a))
function bcjDist(px,py,x,y,a,L,B){const dx=px-x,dy=py-y,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a);return Math.hypot(Math.max(0,Math.abs(u)-L/2),Math.max(0,Math.abs(v)-B/2))}
function bcjYaw(o){o.updateMatrixWorld(true);o.getWorldQuaternion(_bcjQ);_bcjE.setFromQuaternion(_bcjQ,'YXZ');return _bcjE.y}
// ---- fuentes fijas: se preparan una vez cuando ya existen ----
function bcjPrepara(){
 // puerto: barcos instanciados (atracados y fondeados) y los que navegan dando vueltas
 const PT=window.__PTO;if(!BCJS.pto&&PT&&PT.lista&&PT.G){const por={},lista=[],mov=[];
  for(const o of PT.G.children){const m=/^barcos_(\w+)/.exec(o.name||'');if(!m||!o.isInstancedMesh)continue;const k=m[1];(por[k]||(por[k]={fx:null,hu:null}))[o.instanceColor?'hu':'fx']=o}
  for(const k in por){const F=por[k],ref=F.hu||F.fx;if(!ref)continue;const g=new THREE.Group();if(F.fx)g.add(new THREE.Mesh(F.fx.geometry,F.fx.material));if(F.hu)g.add(new THREE.Mesh(F.hu.geometry,F.hu.material));const D=bcjMide(g);F.L=D.L;F.B=D.B;
   for(let i=0;i<ref.count;i++){ref.getMatrixAt(i,_bcjM);_bcjM.decompose(_bcjV,_bcjQ,_bcjS);if(_bcjS.x<1e-6)continue;_bcjE.setFromQuaternion(_bcjQ,'YXZ');lista.push({k,i,F,x:_bcjV.x,y:_bcjV.z,wy:_bcjV.y,a:_bcjE.y,L:D.L,B:D.B})}}
  for(const o of PT.G.children){if(o.isInstancedMesh||!o.isGroup)continue;let k=null;for(const c of o.children)if(c.isMesh)for(const kk in por)if(por[kk].fx&&por[kk].fx.geometry===c.geometry)k=kk;if(k)mov.push({k,g:o,L:por[k].L,B:por[k].B})}
  BCJS.pto={por,lista,mov}}
 // Náutico: veleros y lanchas amarrados en los pantalanes (instanciados)
 if(!BCJS.nau&&window.__NAU&&__NAU.veleros!=null){const G=scene.getObjectByName('nautico');if(G){const ims=[],vel=new Set(),todos=new Map(),kk=(x,y)=>Math.round(x*200)+','+Math.round(y*200);
  G.traverse(o=>{if(!o.isInstancedMesh)return;ims.push(o);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const mastil=o.geometry.boundingBox.max.y>.12;
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,_bcjM);_bcjM.decompose(_bcjV,_bcjQ,_bcjS);if(_bcjS.x<1e-6)continue;const key=kk(_bcjV.x,_bcjV.z);if(mastil)vel.add(key);if(!todos.has(key)){_bcjE.setFromQuaternion(_bcjQ,'YXZ');todos.set(key,{x:_bcjV.x,y:_bcjV.z,wy:_bcjV.y,a:_bcjE.y})}}});
  const lista=[];for(const[key,p]of todos){const v=vel.has(key);lista.push(Object.assign(p,{k:v?'velero':'lancha',L:v?.12:.108,B:v?.036:.04}))}
  // los toldos de las velas comparten centro con su velero: no salen como barco aparte
  BCJS.nau={ims,lista:lista.filter(p=>p.k==='velero'||!lista.some(q=>q!==p&&q.k==='velero'&&Math.hypot(q.x-p.x,q.y-p.y)<.03))}}}
 // gamelas fondeadas en los portos de Baiona, Cangas y Moaña (mallas juntadas: se aplasta la que coges)
 if(!BCJS.gam){BCJS.gam={lista:[],cargando:1};const LT=!!window.LITE;
  for(const f of['baiona_detalle.json','cangas_detalle.json','moana_detalle.json'])fetch(f).then(r=>r.json()).then(D=>{const L=D&&D.gamelas;if(!L)return;(LT?L.filter((b,i)=>i%2===0):L).forEach(([x,y,tipo,ci,a])=>BCJS.gam.lista.push({x,y,a:-a,ci,L:.1,B:.036}))}).catch(()=>{})}}
// todos los barcos que se pueden coger ahora mismo: {x,y,a,L,B,tipo,tomar()}
function bcjCandidatos(px,py,R){const out=[],cerca=(x,y)=>Math.abs(x-px)<R&&Math.abs(y-py)<R;
 if(window.VELAS&&VELAS.ok)for(const b of VELAS.lista){if(!b.g||!cerca(b.x,b.y))continue;const k=b.k==='vela'?'velero':b.k==='motora'?'lancha':'bateeira',s=b.g.scale.x||1;
  out.push({x:b.x,y:b.y,a:-b.a,L:(k==='velero'?.17:.2)*s,B:(k==='velero'?.052:.074)*s,tipo:k,tomar:()=>{const i=VELAS.lista.indexOf(b);if(i>=0)VELAS.lista.splice(i,1);return{obj:b.g,wy:b.g.position.y}}})}
 if(window.GAM&&GAM.ok)for(const b of GAM.lista){if(!b.g||!cerca(b.x,b.y))continue;
  out.push({x:b.x,y:b.y,a:-b.a,L:.1,B:.036,tipo:'gamela',tomar:()=>{const i=GAM.lista.indexOf(b);if(i>=0)GAM.lista.splice(i,1);if(b.boya&&b.boya.parent)b.boya.parent.remove(b.boya);return{obj:b.g,wy:b.g.position.y}}})}
 if(BCJS.gam)for(const p of BCJS.gam.lista){if(p.fuera||!cerca(p.x,p.y))continue;
  out.push({x:p.x,y:p.y,a:p.a,L:p.L,B:p.B,tipo:'gamela',tomar:()=>{p.fuera=1;bcjAplasta(p);const C=BARC.colores[(p.ci||0)%BARC.colores.length],g=mkGamela(C[0],C[1],BARC.camisas[(p.ci||0)%BARC.camisas.length],true);return{obj:g,wy:-.03}}})}
 if(BCJS.nau)for(const p of BCJS.nau.lista){if(p.fuera||!cerca(p.x,p.y))continue;
  out.push({x:p.x,y:p.y,a:p.a,L:p.L,B:p.B,tipo:p.k,tomar:()=>{p.fuera=1;for(const im of BCJS.nau.ims){let ch=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,_bcjM);_bcjV.setFromMatrixPosition(_bcjM);if(Math.hypot(_bcjV.x-p.x,_bcjV.z-p.y)<.025){im.setMatrixAt(i,_bcjZ);ch=1}}if(ch)im.instanceMatrix.needsUpdate=true}
   const g=p.k==='velero'?mkVelero(0xf6f6f2,0xfbfaf4):mkLanchaM(true,false);g.scale.setScalar(p.k==='velero'?.75:.6);return{obj:g,wy:p.wy}}})}
 if(BCJS.pto){for(const p of BCJS.pto.lista){if(p.fuera||!cerca(p.x,p.y))continue;
   out.push({x:p.x,y:p.y,a:p.a,L:p.L,B:p.B,tipo:p.k,tomar:()=>{p.fuera=1;const g=new THREE.Group();for(const im of[p.F.fx,p.F.hu]){if(!im)continue;im.setMatrixAt(p.i,_bcjZ);im.instanceMatrix.needsUpdate=true;let mat=im.material;
     if(im.instanceColor){mat=im.material.clone();im.getColorAt(p.i,mat.color)}const m=new THREE.Mesh(im.geometry,mat);m.castShadow=!window.LITE;m.receiveShadow=true;g.add(m)}return{obj:g,wy:p.wy}}})}
  for(const b of BCJS.pto.mov){if(b.fuera||!b.g.visible||!b.g.parent||!cerca(b.g.position.x,b.g.position.z))continue;
   out.push({x:b.g.position.x,y:b.g.position.z,a:bcjYaw(b.g),L:b.L,B:b.B,tipo:b.k,tomar:()=>{b.fuera=1;const g=b.g.clone(true);b.g.visible=false;return{obj:g,wy:b.g.position.y}}})}}
 const PQ=window.__PESQ;if(PQ&&PQ.G)for(const o of PQ.G.children){if(o.userData.bcjFuera||!o.visible||!cerca(o.position.x,o.position.z))continue;const D=o.userData.bcjD||(o.userData.bcjD={L:.26,B:.078});
  out.push({x:o.position.x,y:o.position.z,a:bcjYaw(o),L:D.L,B:D.B,tipo:'cerco',tomar:()=>{o.userData.bcjFuera=1;const g=o.clone(true);o.visible=false;return{obj:g,wy:o.position.y}}})}
 // Baiona (baionabarcos.js): amarrados en pantalanes y muelles (instanciados) y fondeados frente al paseo (tandas juntadas)
 const BA=window.__BBA;if(BA&&BA.G&&BA.G.parent){
  if(BA.lista)for(const p of BA.lista){if(p.fuera||!cerca(p.x,p.y))continue;
   out.push({x:p.x,y:p.y,a:p.a,L:p.L,B:p.B,tipo:p.tipo,tomar:()=>{p.fuera=1;const g=new THREE.Group();for(const im of p.ims){im.setMatrixAt(p.i,_bcjZ);im.instanceMatrix.needsUpdate=true;let mat=im.material;
     if(im.instanceColor){mat=im.material.clone();im.getColorAt(p.i,mat.color)}const m=new THREE.Mesh(im.geometry,mat);m.castShadow=!window.LITE;m.receiveShadow=true;g.add(m)}g.scale.setScalar(p.s);return{obj:g,wy:-.03}}})}
  if(BA.fond)for(const p of BA.fond){if(p.fuera||!cerca(p.x,p.y))continue;
   out.push({x:p.x,y:p.y,a:p.a,L:p.L,B:p.B,tipo:p.tipo,tomar:()=>{p.fuera=1;const pos=p.m.geometry.attributes.position;for(let i=p.v0;i<p.v1;i++)pos.setXYZ(i,0,-.5,0);pos.needsUpdate=true;
     bcjQuitaBoya(BA.G,p.x,p.y,p.a,p.L);return{obj:p.mk(),wy:-.03}}})}}
 // la réplica de la carabela Pinta (baiona.js): deja de chocar al cogerla
 const BY=window.__BYN||window.BYN,CA=BY&&BY.carabela;if(CA&&CA.parent&&!CA.userData.bcjFuera&&cerca(CA.position.x,CA.position.z))
  out.push({x:CA.position.x,y:CA.position.z,a:CA.rotation.y,L:.27,B:.08,tipo:'carabela',tomar:()=>{CA.userData.bcjFuera=1;
   if(BY.carINV)scene.traverse(m=>{if(!m.isMesh||m.material!==BY.carINV||!m.geometry)return;const pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setXYZ(i,0,-50,0);pos.needsUpdate=true;
    m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();if(m.geometry.boundsTree&&m.geometry.computeBoundsTree)try{m.geometry.computeBoundsTree()}catch(e){}});
   return{obj:CA,wy:-.03}}});
 const QM=window.__QM2;if(QM&&QM.G&&(QM.G.visible||(typeof BUC!=='undefined'&&BUC.oculta&&BUC.oculta.includes(QM.G)))&&!QM.G.userData.bcjFuera&&cerca(QM.cx,QM.cy))
  out.push({x:QM.cx,y:QM.cy,a:bcjYaw(QM.G),L:QM.L,B:.36,tipo:'crucero',tomar:()=>{QM.G.userData.bcjFuera=1;const g=QM.G.clone(true);QM.G.visible=false;return{obj:g,wy:QM.G.position.y}}});
 // los que ya has llevado y dejaste amarrados
 for(const v of APARC){if(v.tipo!=='moto'||!v.barco||!cerca(v.x,v.y))continue;
  out.push({x:v.x,y:v.y,a:v.a,L:v.barco.L,B:v.barco.B,tipo:v.barco.tipo,spec:v.barco,tomar:()=>{const i=APARC.indexOf(v);if(i>=0)APARC.splice(i,1);return{obj:v.g,wy:-.03}}})}
 // motos de agua, ferris y los barcos de las demás zonas (cogertodo.js)
 if(typeof cgtBarcos==='function')try{for(const c of cgtBarcos(px,py,R))out.push(c)}catch(e){if(!CGT.err){CGT.err=String(e)+' '+String(e.stack).slice(0,300);console.warn('cogertodo',e)}}
 return out}
// aplasta la gamela fondeada que coges dentro de la malla de su porto (todas las gamelas de una tanda son una sola malla)
function bcjAplasta(p){const ca=Math.cos(p.a),sa=Math.sin(p.a),inv=new THREE.Matrix4();
 scene.traverse(m=>{if(!m.isMesh||!/^gamelas_/.test(m.name||''))return;m.updateMatrixWorld(true);const pos=m.geometry.attributes.position;let ch=0;
  for(let i=0;i<pos.count;i++){_bcjV.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);const dx=_bcjV.x-p.x,dy=_bcjV.z-p.y,u=dx*ca-dy*sa,v=dx*sa+dy*ca;
   if(Math.abs(u)<.062&&Math.abs(v)<.026&&_bcjV.y>-.06&&_bcjV.y<.05){if(!ch){inv.copy(m.matrixWorld).invert();ch=1}_bcjV.set(p.x,-.2,p.y).applyMatrix4(inv);pos.setXYZ(i,_bcjV.x,_bcjV.y,_bcjV.z)}}
  if(ch){pos.needsUpdate=true;m.geometry.computeBoundingSphere()}})}
// quita la boya (y su cabo) del barco fondeado que coges en Baiona: vértices de las mallas de boyas entre la proa y la boya
function bcjQuitaBoya(G,x,y,a,L){const ca=Math.cos(-a),sa=Math.sin(-a),bl=L/2+.03,bx=x+ca*bl,by=y+sa*bl,px=x+ca*L*.48,py=y+sa*L*.48,dx=bx-px,dy=by-py,l2=dx*dx+dy*dy||1e-9;
 G.traverse(m=>{if(!m.isMesh||m.name!=='boyas_baiona')return;const pos=m.geometry.attributes.position;let ch=0;
  for(let i=0;i<pos.count;i++){const vx=pos.getX(i),vz=pos.getZ(i),t=Math.max(0,Math.min(1,((vx-px)*dx+(vz-py)*dy)/l2));if(Math.hypot(vx-(px+dx*t),vz-(py+dy*t))<.0065){pos.setXYZ(i,bx,-.5,by);ch=1}}
  if(ch)pos.needsUpdate=true})}
// el barco más cercano a tu alcance (a pie, nadando o desde la moto de agua)
function bcjBusca(){if(BCJS.off&&!APARC.some(v=>v.barco))return null;try{bcjPrepara()}catch(e){if(!BCJS.err){BCJS.err=String(e);console.warn('barcosj',e)}}
 const alc=MODO==='pie'?.11:MODO==='nado'?.1:.06;let best=null,bd=alc;
 for(const c of bcjCandidatos(P.x,P.y,3.2)){if(BCJS.off&&!c.spec)continue;const d=bcjDist(P.x,P.y,c.x,c.y,c.a,c.L,c.B);if(d<bd){bd=d;best=c}}
 if(!best)return null;const n=(best.spec&&best.spec.n)||(BCJ_T[best.tipo]||BCJ_T.lancha).n;
 return{k:'barco',c:best,d:bd,txt:(MODO==='moto'?'⚓ Cambiar ':'⚓ Subir ')+bcjAl(n)}}
// ---- llevar el barco ----
function bcjQuitaVestido(){const S=window.__BCJS;if(!S||!S.g)return;if(S.g.parent===moto)moto.remove(S.g);const sp=S.spec;S.g=null;S.spec=null;window.__BCJ=null;if(sp&&sp.restaura)try{sp.restaura()}catch(e){}}
function bcjViste(obj,spec,wy){vestirMoto(false);for(const c of MOTO_ORIG)c.visible=false;LANCHA_J.visible=false;P.lancha=false;
 obj.position.set(0,(wy!=null?wy:-.03)+.03,0);obj.rotation.set(0,0,0);obj.visible=true;obj.traverse(o=>{if(o!==obj&&bcjEst(o))o.visible=false;if(o.isMesh)o.castShadow=!window.LITE});
 moto.add(obj);BCJS.g=obj;BCJS.spec=spec;window.__BCJ=spec}
// aparca lo que llevas en el agua donde está (moto de agua, lancha o barco)
function bcjAparcaActual(x,y,a){if(BCJS.g){const g=BCJS.g,sp=BCJS.spec;moto.remove(g);BCJS.g=null;BCJS.spec=null;window.__BCJ=null;g.position.set(x,-.03,y);g.rotation.set(0,a,0);scene.add(g);APARC.push({tipo:'moto',g,x,y,a,barco:sp});vestirMoto(false);return}
 const ln=!!P.lancha,g=ln?mkLanchaM(false,false):mkMoto(false);scene.add(g);g.position.set(x,-.03,y);g.rotation.y=a;APARC.push({tipo:'moto',g,x,y,a,lancha:ln});vestirMoto(false)}
function bcjSube(o){const c=o&&o.c;if(!c)return;
 if(MODO==='nado'&&BUC.libre){nadoFin();camInit=false}   // al bucear el mundo de arriba está escondido: vuelve antes de tocar nada
 if(MODO==='moto'){const ox=P.x,oy=P.y;bcjAparcaActual(ox,oy,P.a)}
 if(typeof cgtSube==='function'&&cgtSube(c))return;
 let r;try{r=c.tomar()}catch(e){console.warn('barcosj tomar',e);r=null}if(!r||!r.obj){mostrar('No se puede coger este barco');if(MODO==='nado')nadoEntra(P.x,P.y);return}
 const obj=r.obj;if(obj.parent)obj.parent.remove(obj);obj.position.set(0,0,0);obj.rotation.set(0,0,0);
 let spec=c.spec;if(!spec){const D=r.L?r:bcjMide(obj);spec=bcjSpec(c.tipo,D.L,D.B)}
 bcjViste(obj,spec,r.wy);Object.assign(P,{x:c.x,y:c.y,a:c.a,v:0});BCJS.x=c.x;BCJS.y=c.y;BCJS.a=c.a;cambiarModo('moto');BCJS.cog++;
 try{gtvEv('barco/'+spec.tipo,'Coger barco '+spec.tipo)}catch(e){}mostrar('⚓ ¡Al timón d'+(spec.n.startsWith('el ')?'el '+spec.n.slice(3):'e '+spec.n)+'!')}
// bajar a tierra desde un barco: se queda amarrado donde lo dejas
function bcjBaja(t){const g=BCJS.g,sp=BCJS.spec;if(!g)return false;moto.remove(g);BCJS.g=null;BCJS.spec=null;window.__BCJ=null;
 g.position.set(P.x,-.03,P.y);g.rotation.set(0,P.a,0);scene.add(g);APARC.push({tipo:'moto',g,x:P.x,y:P.y,a:P.a,barco:sp});vestirMoto(false);
 P.a=Math.atan2(-(t[1]-P.y),t[0]-P.x);Object.assign(P,{x:t[0],y:t[1],v:0});cambiarModo('pie');return true}
// si dejas el modo barco por otro camino (empezar de nuevo, minijuegos…), el barco se queda donde ibas
function bcjSuelta(){if(!BCJS.g)return;bcjAparcaActual(BCJS.x,BCJS.y,BCJS.a)}
// el ferry: ya a bordo de pasajero, coges el timón
function bcjTimon(){const b=P.ferry;if(!b||typeof RIA==='undefined'||!RIA.barcos)return false;const i=RIA.barcos.indexOf(b);if(i<0)return false;
 RIA.barcos.splice(i,1);b.v=b.v0||b.v;P.ferry=null;P.ferryZarpa=false;const x=b.x,y=b.y,a=b.ang,wy=b.g.position.y,obj=b.g;scene.remove(obj);obj.scale.setScalar(1);obj.position.set(0,0,0);obj.rotation.set(0,0,0);
 const D=bcjMide(obj);const spec=bcjSpec('ferry',D.L,D.B,{restaura:()=>{b.s=0;b.dir=1;b.espera=20;scene.add(b.g);b.g.visible=false;if(RIA.barcos.indexOf(b)<0)RIA.barcos.push(b)}});
 bcjViste(obj,spec,wy);Object.assign(P,{x,y,a,v:0});BCJS.x=x;BCJS.y=y;BCJS.a=a;cambiarModo('moto');persona.visible=false;document.getElementById('aviso').hidden=true;mostrar('⚓ ¡Al timón del ferry '+(b.n==='Cíes'?'de las Cíes':'de '+b.n)+'!');return true}
// cada poco: recuerda dónde va el barco; el ferry que dejas amarrado vuelve a su línea cuando te alejas
(function bcjBucle(){let t0=0;const paso=now=>{requestAnimationFrame(paso);if(now-t0<250)return;t0=now;try{
  if(BCJS.g&&MODO==='moto'){BCJS.x=P.x;BCJS.y=P.y;BCJS.a=P.a}
  for(let i=APARC.length-1;i>=0;i--){const v=APARC[i];if(v.barco&&v.barco.restaura&&Math.hypot(v.x-P.x,v.y-P.y)>6){APARC.splice(i,1);if(v.g.parent)v.g.parent.remove(v.g);v.g.rotation.set(0,0,0);try{v.barco.restaura()}catch(e){}}}
 }catch(e){}};requestAnimationFrame(paso)})();
// ---------- fin de barcosj.js
