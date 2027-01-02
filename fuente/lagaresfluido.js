// ---------- Senda do Lagares fluida · lagaresfluido.js (lo mete edit_lagaresfluido.py) ----------
// Medido en un PC con NVIDIA (WebGPU), pedaleando a velocidad real: 20-30 fps y hasta 33 parones de más de 0,1 s en los primeros 27 s. La
// gráfica iba sobrada; lo que no llegaba era el procesador: 28-37 ms por imagen (para 60 fps hacen falta menos de 16). Mientras se juega:
//  1) El mar no se refleja (volvía a dibujar la ciudad, 10-25 ms cada dos imágenes, aunque el río fuera lo único a la vista).
//  2) La foto de 6 caras (luz y reflejos del entorno) se hace despacio y solo con lo grande.
//  3) Se paran el tráfico, los peatones de la ciudad, los choques de coche, las huellas y el minimapa, que aquí no se ven o no hacen falta.
//  4) No se dibuja lo que la niebla ya tapa del todo ni lo que de lejos mide unos pocos píxeles, y los barrios enteros que quedan así
//     tampoco recalculan la posición de sus piezas.
//  5) Lo que aparece por primera vez se prepara poco a poco (LGF.CUPO piezas por imagen; lo que se ve grande, siempre), y los barrios que se van
//     montando por el camino trabajan a ratos más cortos. Antes, un barrio nuevo entraba entero en una sola imagen: ese era el parón.
// Al terminar todo vuelve a como estaba. ?lagfluido=0 lo quita para comparar; estado en __LGF.
const LGF={off:/[?&]lagfluido=0/.test(location.search),on:false,L:[],R:[],hv:[],hc:[],rf:new Set(),k:0,tL:0,cupo:-1,visto:new WeakSet(),CUPO:10,px:1e9,pz:0,v:new THREE.Vector3(),tc:0,nL:0,nP:0};window.__LGF=LGF;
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
function lgfRepasa(){const n=performance.now(),c=pcam.position,salto=Math.hypot(c.x-LGF.px,c.z-LGF.pz)>1;LGF.px=c.x;LGF.pz=c.z;
 if(salto||!LGF.L.length||(LGF.k===0&&n-LGF.tL>2500)){LGF.tL=n;
  // los barrios parados ponen al día sus piezas de vez en cuando, por si algo se mueve en ellos
  for(const r of LGF.rf){delete r.g.updateMatrixWorld;r.g.updateMatrixWorld();r.g.updateMatrixWorld=lgfNada}lgfLista()}
 const L=LGF.L,fin=salto?L.length:Math.min(L.length,LGF.k+Math.max(300,Math.ceil(L.length/14)));for(;LGF.k<fin;LGF.k++)lgfMide(L[LGF.k]);if(LGF.k>=L.length){LGF.k=0;lgfAcaba()}}
function lgfEmpieza(){LGF.on=true;LGF.L=[];LGF.R=[];LGF.hv=[];LGF.hc=[];LGF.px=1e9;LGF.k=0;if(typeof CMG!=='undefined'){LGF.cmg=CMG.MAX;CMG.MAX=2}
 try{if(PEA_G)PEA_G.vis(false)}catch(e){}for(const c of TRAF)if(c.g.visible){c.g.visible=false;c.inact=true}}
function lgfFin(){LGF.on=false;for(const r of[...LGF.rf])lgfSuelta(r);LGF.L=[];LGF.R=[];LGF.hv=[];LGF.hc=[];LGF.cupo=-1;if(LGF.cmg!=null){CMG.MAX=LGF.cmg;LGF.cmg=null}}
const lgfErr=e=>{LGF.off=true;LGF.err=String(e)+' '+String(e.stack).slice(0,300);console.warn('lagares fluida',e);lgfFin()};
// ---- el dibujo
{const r0=R.render,sin=[],tapa=H=>{for(const o of H)if(o.visible){o.visible=false;sin.push(o)}};
 R.render=function(sc,c){if(sc!==scene||!c||!(LGF.on||lgfSi()))return r0.apply(this,arguments);
  const cubo=!!(c.parent&&c.parent.type==='CubeCamera'),mia=c===pcam;
  if(mia)try{if(lgfSi()!==LGF.on)LGF.on?lgfFin():lgfEmpieza();if(LGF.on)lgfRepasa()}catch(e){lgfErr(e)}
  if(!LGF.on||sin.length)return r0.apply(this,arguments);
  tapa(LGF.hv);if(cubo)tapa(LGF.hc);LGF.cupo=mia?(LGR.go?LGF.CUPO:1e9):-1;
  try{return r0.apply(this,arguments)}finally{LGF.cupo=-1;for(const o of sin)o.visible=true;sin.length=0}}}
// piezas nuevas a la vista: unas pocas por imagen. Las que se ven grandes no esperan (dejarían un hueco)
{const F=THREE.Frustum.prototype,f0=F.intersectsObject;F.intersectsObject=function(o){const v=f0.call(this,o);if(!v||LGF.cupo<0||LGF.visto.has(o))return v;
 if(LGF.cupo>0){LGF.cupo--;LGF.visto.add(o);return v}
 const g=o.geometry,s=o.isInstancedMesh?o.boundingSphere:g&&g.boundingSphere;if(!s||o.parent===LGR.G)return v;const p=LGF.v.copy(s.center).applyMatrix4(o.matrixWorld);if(s.radius*o.matrixWorld.getMaxScaleOnAxis()>.3*p.distanceTo(pcam.position)){LGF.visto.add(o);return v}LGF.nL++;return false}}
// ---- lo que no hace falta mientras se pedalea
{const f=aguaReflejo;aguaReflejo=function(){if(LGF.on){URF.uRfOn.value=0;return}return f.apply(this,arguments)}}
{const f=reflejosCoches;reflejosCoches=function(){if(lgfJuega()&&RCUBO.out){const n=performance.now();if(n-LGF.tc<400)return;LGF.tc=n}return f.apply(this,arguments)}}
{const f=updateTraffic;updateTraffic=function(dt){if(LGF.on){frameN++;return}return f.apply(this,arguments)}}
{const f=chqTick;chqTick=function(){if(LGF.on)return;return f.apply(this,arguments)}}
{const f=huellasTick;huellasTick=function(){if(LGF.on)return;return f.apply(this,arguments)}}
{const f=drawMini;drawMini=function(){if(LGF.on)return;return f.apply(this,arguments)}}
// ---- los barrios que se montan por el camino, a ratos más cortos
{const f=tzTope;tzTope=function(){const t=f.apply(this,arguments);return lgfJuega()?Math.min(4,t):t}}
{const f=subePaso;subePaso=function(){if(!lgfJuega())return f();const t=performance.now();while(SUBE.cola.length&&performance.now()-t<3)subeUno();if(!SUBE.cola.length){SUBE.on=false;return}setTimeout(subePaso,24)}}
// ---------- fin de lagaresfluido.js
