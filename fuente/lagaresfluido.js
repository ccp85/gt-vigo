// ---------- Senda do Lagares fluida · lagaresfluido.js (lo mete edit_lagaresfluido.py) ----------
// Medido en un PC con NVIDIA (WebGPU), pedaleando a velocidad real: 20-30 fps y hasta 33 parones de más de 0,1 s en los primeros 27 s. La
// gráfica iba sobrada; lo que no llegaba era el procesador: 28-37 ms por imagen (para 60 fps hacen falta menos de 16). Mientras se juega:
//  1) El mar no se refleja (volvía a dibujar la ciudad, 10-25 ms cada dos imágenes, aunque el río fuera lo único a la vista).
//  2) La foto de 6 caras (luz y reflejos del entorno) se hace despacio y solo con lo grande.
//  3) Se paran el tráfico, los peatones de la ciudad, los choques de coche, las huellas y el minimapa, que aquí no se ven o no hacen falta.
//  4) No se dibuja lo que la niebla ya tapa del todo ni lo que de lejos mide unos pocos píxeles, y los barrios enteros que quedan así
//     tampoco recalculan la posición de sus piezas.
//  5) Los barrios que quedan a más de ~400 m de la senda (Gran Vía, el centro, el puerto, Coia...) no se montan hasta acabar: al pasar por Castrelos
//     se ponían a construirse todos a la vez, tapados por las casas, con parones de hasta 0,7 s.
//  6) Lo que aparece por primera vez se prepara poco a poco (LGF.CUPO piezas por segundo, antes lo que se ve grande; la senda y las bicis no esperan), y los barrios que se van
//     montando por el camino trabajan a ratos más cortos. Antes, un barrio nuevo entraba entero en una sola imagen: ese era el parón.
// Al terminar todo vuelve a como estaba. ?lagfluido=0 lo quita para comparar; estado en __LGF.
const LGF={off:/[?&]lagfluido=0/.test(location.search),on:false,L:[],R:[],hv:[],hc:[],rf:new Set(),k:0,tL:0,cupo:-1,visto:new WeakSet(),vistoC:new WeakSet(),cc:0,CUPO:480,gra:0,tR:0,dt:.016,px:1e9,pz:0,v:new THREE.Vector3(),tc:0,nL:0,nP:0,cola:[],pv:[],sg:null,ar:new WeakMap()};window.__LGF=LGF;
const lgfSi=()=>!LGF.off&&LGR.on,lgfJuega=()=>LGF.on&&LGR.go;
const lgfNada=function(){};
// lista de piezas que se dibujan, con la rama de la escena a la que pertenecen
function lgfLista(){const L=[],Rs=[],an=new Map(LGF.R.map(r=>[r.g,r]));for(const g of scene.children){if(g.isLight||g.isCamera)continue;const r=an.get(g)||{g,x:0,y:0,z:0};r.n=0;r.t=0;r.fijo=true;Rs.push(r);const i0=L.length,mia=g===LGR.G;
  g.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;if(!o.isMesh||o.frustumCulled===false||o.children.length||!o.geometry||!o.geometry.attributes.position||(mia&&o.isInstancedMesh)){r.fijo=false;return}if(o.layers.mask!==1)return;r.n++;L.push({o,r,v:false,c:false,f:0})});
  if(mia||r.n<8)r.fijo=false;r.i0=i0}
 for(const r of LGF.rf)if(!Rs.includes(r))lgfSuelta(r);LGF.L=L;LGF.R=Rs;LGF.k=0;for(const r of Rs)r.t=0}
// ¿sobra? v: en la pantalla; c: en la foto de 6 caras. Con algo de margen para volver, para que nada parpadee en el límite
function lgfMide(e){const o=e.o;let s;if(o.isInstancedMesh){if(!o.count){e.v=e.c=true;return}if(!o.boundingSphere)o.computeBoundingSphere();s=o.boundingSphere}else{const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();s=g.boundingSphere}
 if(!s||!(s.radius>=0)){e.v=e.c=false;return}const m=o.matrixWorld.elements,a=s.center,x=m[0]*a.x+m[4]*a.y+m[8]*a.z+m[12],y=m[1]*a.x+m[5]*a.y+m[9]*a.z+m[13],z=m[2]*a.x+m[6]*a.y+m[10]*a.z+m[14];
 const r=s.radius*Math.sqrt(Math.max(m[0]*m[0]+m[1]*m[1]+m[2]*m[2],m[4]*m[4]+m[5]*m[5]+m[6]*m[6],m[8]*m[8]+m[9]*m[9]+m[10]*m[10])),c=pcam.position,d=Math.hypot(x-c.x,y-c.y,z-c.z),q=e.v?1.12:1;
 const mt=o.material,nie=mt&&mt.fog!==false&&!mt.isShaderMaterial,lim=d<6?.0055:d<12?.009:.0125;
 e.v=(r<lim*q*d&&d>1.5)||(nie&&r<8&&d-r>FOG.far*(e.v?1:1.04));e.c=e.v||r<.16*d||r<.2}
function lgfAcaba(){const hv=[],hc=[];for(const r of LGF.R)r.o=0;for(const e of LGF.L)if(e.v)e.r.o++;for(const r of LGF.R){const p=r.g.position,mov=p.x!==r.x||p.y!==r.y||p.z!==r.z;r.x=p.x;r.y=p.y;r.z=p.z;const f=r.fijo&&r.n>0&&r.o===r.n&&!mov;if(f){if(!LGF.rf.has(r)){LGF.rf.add(r);r.g.updateMatrixWorld=lgfNada}}else if(LGF.rf.has(r))lgfSuelta(r)}
 for(const e of LGF.L){const f=LGF.rf.has(e.r);if(e.v&&!f)hv.push(e.o);else if(e.c&&!e.v)hc.push(e.o)}for(const r of LGF.rf)hv.push(r.g);LGF.hv=hv;LGF.hc=hc;LGF.nP++}
function lgfSuelta(r){LGF.rf.delete(r);if(Object.prototype.hasOwnProperty.call(r.g,'updateMatrixWorld'))delete r.g.updateMatrixWorld}
// una parte de la lista en cada imagen; entera si la cámara ha dado un salto
function lgfRepasa(){const n=performance.now(),dt=LGF.dt=Math.min(1,Math.max(.004,(n-LGF.tR)/1000));LGF.tR=n;const c=pcam.position,salto=Math.hypot(c.x-LGF.px,c.z-LGF.pz)>1;LGF.px=c.x;LGF.pz=c.z;
 if(salto||!LGF.L.length||(LGF.k===0&&n-LGF.tL>2500)){LGF.tL=n;
  // los barrios parados ponen al día sus piezas de vez en cuando, por si algo se mueve en ellos
  for(const r of LGF.rf){delete r.g.updateMatrixWorld;r.g.updateMatrixWorld();r.g.updateMatrixWorld=lgfNada}lgfLista()}
 const L=LGF.L,fin=salto?L.length:Math.min(L.length,LGF.k+Math.max(300,Math.ceil(L.length*Math.min(1,dt*4.2))));for(;LGF.k<fin;LGF.k++){lgfMide(L[LGF.k]);if(!salto&&LGF.k%64===0&&performance.now()-n>Math.max(2.5,dt*120))break}if(LGF.k>=L.length){LGF.k=0;lgfAcaba()}}
function lgfEmpieza(){LGF.on=true;LGF.L=[];LGF.R=[];LGF.hv=[];LGF.hc=[];LGF.px=1e9;LGF.k=0;if(typeof CMG!=='undefined'){LGF.cmg=CMG.MAX;CMG.MAX=2}
 try{if(PEA_G)PEA_G.vis(false)}catch(e){}for(const c of TRAF)if(c.g.visible){c.g.visible=false;c.inact=true}LGF.aparta()}
function lgfFin(){LGF.on=false;for(const r of[...LGF.rf])lgfSuelta(r);LGF.L=[];LGF.R=[];LGF.hv=[];LGF.hc=[];LGF.cupo=-1;if(LGF.cmg!=null){CMG.MAX=LGF.cmg;LGF.cmg=null}
 if(LGF.cola.length){TRZ.L.push(...LGF.cola);LGF.cola=[];tzSigue()}{const d=[...LGF.desp];LGF.desp.clear();d.forEach((f,i)=>setTimeout(f,900+i*300))}const pv=LGF.pv;LGF.pv=[];pv.forEach((e,i)=>setTimeout(()=>{if(e.root.parent)try{pvRocas(e)}catch(x){console.warn('rocas',x)}},1500+i*600))}
const lgfErr=e=>{LGF.off=true;LGF.err=String(e)+' '+String(e.stack).slice(0,300);console.warn('lagares fluida',e);lgfFin()};
// ---- el dibujo
{const r0=R.render,sin=[],tapa=H=>{for(const o of H)if(o.visible){o.visible=false;sin.push(o)}};
 R.render=function(sc,c){if(sc!==scene||!c||!(LGF.on||lgfSi()))return r0.apply(this,arguments);
  const cubo=!!(c.parent&&c.parent.type==='CubeCamera'),mia=c===pcam;
  if(mia)try{if(lgfSi()!==LGF.on)LGF.on?lgfFin():lgfEmpieza();if(LGF.on)lgfRepasa()}catch(e){lgfErr(e)}
  if(!LGF.on||sin.length)return r0.apply(this,arguments);
  tapa(LGF.hv);if(cubo)tapa(LGF.hc);const t=performance.now(),q=LGR.go?Math.max(3,Math.ceil(LGF.CUPO*LGF.dt)):1e9;LGF.cupo=mia?q:cubo?-2:-1;LGF.gra=q;LGF.cc=LGR.go?4:1e9;
  try{return r0.apply(this,arguments)}finally{LGF.cupo=-1;if(mia)LGF.CUPO=performance.now()-t>18?Math.max(300,LGF.CUPO-60):Math.min(600,LGF.CUPO+20);for(const o of sin)o.visible=true;sin.length=0}}}
// piezas nuevas a la vista: unas pocas cada vez (por tiempo, no por imagen: en un equipo lento tardarían mucho en salir todas). Dos cupos: lo que se
// ve grande y lo pequeño. La senda, las bicis y los paseantes, siempre
const lgfMia=o=>{while(o&&o!==scene){if(o===LGR.G||o.name==='senda_lagares')return true;o=o.parent}return false};
{const F=THREE.Frustum.prototype,f0=F.intersectsObject;F.intersectsObject=function(o){
 if(LGF.cupo===-2){if(LGF.vistoC.has(o))return f0.call(this,o);if(LGF.cc<=0||!LGF.visto.has(o)||!f0.call(this,o))return false;LGF.cc--;LGF.vistoC.add(o);return true}
 if(LGF.cupo<0||LGF.visto.has(o))return f0.call(this,o);
 if(lgfMia(o)){LGF.visto.add(o);return f0.call(this,o)}
 const g=o.geometry;if(!g)return f0.call(this,o);
 let s=o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh?o.boundingSphere:g.boundingSphere;if(!s&&LGR.go)return false;   // recién llegada: la mide antes lgfRepasa, a ratos
 if(!f0.call(this,o))return false;s=s||g.boundingSphere;
 const gr=s&&s.radius*o.matrixWorld.getMaxScaleOnAxis()>.12*LGF.v.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(pcam.position);
 if(gr?LGF.gra>0:LGF.cupo>0){if(gr)LGF.gra--;else LGF.cupo--;LGF.visto.add(o);return true}LGF.nL++;return false}}
// ---- lo que no hace falta mientras se pedalea
{const f=aguaReflejo;aguaReflejo=function(){if(LGF.on){URF.uRfOn.value=0;return}return f.apply(this,arguments)}}
{const f=reflejosCoches;reflejosCoches=function(){if(lgfJuega()&&RCUBO.out){const n=performance.now();if(n-LGF.tc<400)return;LGF.tc=n}return f.apply(this,arguments)}}
{const f=updateTraffic;updateTraffic=function(dt){if(LGF.on){frameN++;return}return f.apply(this,arguments)}}
{const f=chqTick;chqTick=function(){if(LGF.on)return;return f.apply(this,arguments)}}
{const f=huellasTick;huellasTick=function(){if(LGF.on)return;return f.apply(this,arguments)}}
{const f=drawMini;drawMini=function(){if(LGF.on)return;return f.apply(this,arguments)}}
// ---- los barrios que se montan por el camino, a ratos más cortos (en «Preparando la senda…», a ratos largos)
const lgfCarga=()=>LGF.on&&LGR.fase==='carga';
{const f=tzTope;tzTope=function(){const t=f.apply(this,arguments);return lgfJuega()?Math.min(4,t):lgfCarga()?Math.max(40,t):t}}
// la altura de las fachadas (subeMallaG) se puede dejar a medias y seguir en la imagen siguiente: un edificio grande tardaba hasta 0,7 s
{const f=subePaso;subePaso=function(){if(!LGF.on&&!LGF.sg)return f();const t=performance.now(),q=lgfJuega()?3:25;try{while(performance.now()-t<q){if(!LGF.sg){if(!SUBE.cola.length)break;LGF.sg=lgfSube()}if(LGF.sg.next().done)LGF.sg=null}}catch(e){LGF.sg=null;console.warn('sube',e)}
 if(!LGF.sg&&!SUBE.cola.length){SUBE.on=false;return}setTimeout(subePaso,16)}}
function*lgfSube(){let bi=0,bd=1e9;for(let i=0;i<SUBE.cola.length;i++){const o=SUBE.cola[i];if(!o.userData.bc){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();o.updateMatrixWorld(true);o.userData.bc=g.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld)}const c=o.userData.bc,d=Math.hypot(c.x-P.x,c.z-P.y);if(d<bd){bd=d;bi=i}}
 const o=SUBE.cola.splice(bi,1)[0];let a=o;while(a.parent)a=a.parent;if(a===scene)yield*subeMallaG(o)}
// quitar triángulos de una pieza rehacía entero su árbol de búsqueda; como solo se aplastan, basta con reajustarlo
{const B=THREE.BufferGeometry.prototype,f=B.computeBoundsTree;if(f)B.computeBoundsTree=function(){const t=this.boundsTree;if((LGF.on||driving&&!FLU.off)&&t&&!arguments.length&&t.refit&&t.geometry===this&&LGF.ar.get(t)===(this.index||this.attributes.position).array)try{t.refit();return t}catch(e){}const n=f.apply(this,arguments);if(this.boundsTree)LGF.ar.set(this.boundsTree,(this.index||this.attributes.position).array);return n}}
// zonas del mapa que no se ven desde la senda
{const f=pedirZona,g=precargar,si=/^(este|peinador|centro|puerto|sur|oeste|samil|hueco1)$/;pedirZona=function(id){if(LGF.on&&!si.test(id))return;return f.apply(this,arguments)};precargar=function(id){if(LGF.on&&!si.test(id))return Promise.reject(new Error('senda'));return g.apply(this,arguments)}}
// barrios a más de ~400 m de la senda
if(typeof gvtChk==='function'){const f=gvtChk;gvtChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof eliChk==='function'){const f=eliChk;eliChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof halChk==='function'){const f=halChk;halChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof pzeChk==='function'){const f=pzeChk;pzeChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pamChk==='function'){const f=pamChk;pamChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof psolChk==='function'){const f=psolChk;psolChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof ecuChk==='function'){const f=ecuChk;ecuChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof tcChk==='function'){const f=tcChk;tcChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof ctrChk==='function'){const f=ctrChk;ctrChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof ptoChk==='function'){const f=ptoChk;ptoChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof teisChk==='function'){const f=teisChk;teisChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof nauChk==='function'){const f=nauChk;nauChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof cstChk==='function'){const f=cstChk;cstChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof apChk==='function'){const f=apChk;apChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof rdChk==='function'){const f=rdChk;rdChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bzChk==='function'){const f=bzChk;bzChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gxChk==='function'){const f=gxChk;gxChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof vbChk==='function'){const f=vbChk;vbChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof arChk==='function'){const f=arChk;arChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof nigChk==='function'){const f=nigChk;nigChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof bynChk==='function'){const f=bynChk;bynChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof byn2Chk==='function'){const f=byn2Chk;byn2Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof bnuChk==='function'){const f=bnuChk;bnuChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof sabChk==='function'){const f=sabChk;sabChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bbaChk==='function'){const f=bbaChk;bbaChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof mrrChk==='function'){const f=mrrChk;mrrChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof mfrChk==='function'){const f=mfrChk;mfrChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof morChk==='function'){const f=morChk;morChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof rndChk==='function'){const f=rndChk;rndChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof c1Chk==='function'){const f=c1Chk;c1Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof c2Chk==='function'){const f=c2Chk;c2Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof c3Chk==='function'){const f=c3Chk;c3Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof c4Chk==='function'){const f=c4Chk;c4Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof c5Chk==='function'){const f=c5Chk;c5Chk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof ciesChk==='function'){const f=ciesChk;ciesChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof cvChk==='function'){const f=cvChk;cvChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bbChk==='function'){const f=bbChk;bbChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pdrChk==='function'){const f=pdrChk;pdrChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof cmlChk==='function'){const f=cmlChk;cmlChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof ssChk==='function'){const f=ssChk;ssChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof itoChk==='function'){const f=itoChk;itoChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof torChk==='function'){const f=torChk;torChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof xusChk==='function'){const f=xusChk;xusChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof cnvChk==='function'){const f=cnvChk;cnvChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof panChk==='function'){const f=panChk;panChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof ccvChk==='function'){const f=ccvChk;ccvChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof cpsChk==='function'){const f=cpsChk;cpsChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pgbChk==='function'){const f=pgbChk;pgbChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof vblChk==='function'){const f=vblChk;vblChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof detChk==='function'){const f=detChk;detChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof toonChk==='function'){const f=toonChk;toonChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof eintChk==='function'){const f=eintChk;eintChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pesChk==='function'){const f=pesChk;pesChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof vzfChk==='function'){const f=vzfChk;vzfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof cinChk==='function'){const f=cinChk;cinChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof uzcChk==='function'){const f=uzcChk;uzcChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof psfChk==='function'){const f=psfChk;psfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof alaChk==='function'){const f=alaChk;alaChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pzsChk==='function'){const f=pzsChk;pzsChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof ucfChk==='function'){const f=ucfChk;ucfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof lpfChk==='function'){const f=lpfChk;lpfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof vlaChk==='function'){const f=vlaChk;vlaChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof prgChk==='function'){const f=prgChk;prgChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof nicChk==='function'){const f=nicChk;nicChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gvenChk==='function'){const f=gvenChk;gvenChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gvnoChk==='function'){const f=gvnoChk;gvnoChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bmrChk==='function'){const f=bmrChk;bmrChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gvuChk==='function'){const f=gvuChk;gvuChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof bmoChk==='function'){const f=bmoChk;bmoChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bovChk==='function'){const f=bovChk;bovChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof sbvChk==='function'){const f=sbvChk;sbvChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof ctdChk==='function'){const f=ctdChk;ctdChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bnvChk==='function'){const f=bnvChk;bnvChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof tlzChk==='function'){const f=tlzChk;tlzChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof pzfChk==='function'){const f=pzfChk;pzfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof moaChk==='function'){const f=moaChk;moaChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof zmnChk==='function'){const f=zmnChk;zmnChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof glnChk==='function'){const f=glnChk;glnChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof chnChk==='function'){const f=chnChk;chnChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof hioChk==='function'){const f=hioChk;hioChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof albChk==='function'){const f=albChk;albChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof adcChk==='function'){const f=adcChk;adcChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gveChk==='function'){const f=gveChk;gveChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof gvfChk==='function'){const f=gvfChk;gvfChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof gvsChk==='function'){const f=gvsChk;gvsChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof coiaChk==='function'){const f=coiaChk;coiaChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof cbiChk==='function'){const f=cbiChk;cbiChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
if(typeof bedChk==='function'){const f=bedChk;bedChk=function(){if(!LGF.on)return f.apply(this,arguments)}}if(typeof vldChk==='function'){const f=vldChk;vldChk=function(){if(!LGF.on)return f.apply(this,arguments)}}
// y los suyos que ya estaban en la cola de obras, también después
{const re=/^(gvt|eli|eint|hal|pze|pam|psol|ecu|tc|ctr|pto|teis|tei|nau|cst|rd|bz|gx|ar|c[1-5]|cv|bb|pdr|cml|ss|xus|cnv|pan|ccv|cps|pgb|vbl|vzf|cin|uzc|psf|ala|pzs|ucf|lpf|vla|prg|nic|gve|gvu|gvn|gvf|gvs|gvT|rampaGV|casaArtes|coia|cbi|bed|vld|adc|bmrCrea\((?!TRV|BDS))/;
 LGF.aparta=()=>{for(let i=TRZ.L.length-1;i>=0;i--)if(re.test(TRZ.L[i].k))LGF.cola.unshift(...TRZ.L.splice(i,1))};
 const f=tzMonta;tzMonta=function(){const q=f.apply(this,arguments);if(LGF.on)LGF.aparta();return q}}
// repasos del centro con temporizador propio
{const P_=LGF.desp=new Set();if(typeof gveOculta==='function'){const f=gveOculta,g=gveLimpia;gveOculta=function(){if(LGF.on)return P_.add(f);return f()};gveLimpia=function(){if(LGF.on)return P_.add(g);return g()}}}
// rocas de la orilla (playaviva.js): las de una zona nueva, al acabar
{const f=pvRocas;pvRocas=function(e){if(LGF.on){LGF.pv.push(e);return}return f.apply(this,arguments)}}
// ---------- fin de lagaresfluido.js
