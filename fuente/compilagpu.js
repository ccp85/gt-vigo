// ---------- Materiales preparados sin bloquear la gráfica (compilagpu.js) ----------
// Al empezar, la vuelta de cámara de la pantalla de carga pedía de golpe más de cien materiales a la tarjeta. Con el motor de siempre cada
// uno se prepara en el acto y la gráfica no atiende a nada más; si tarda unos segundos, el navegador la da por colgada y la reinicia
// (pantalla en blanco o vuelta a empezar; pasaba sobre todo tras publicar cambios, con la caché de sombreadores vacía).
// Ahora, mientras carga, los del mundo se preparan aparte, en varios hilos, y cada pieza se dibuja cuando el suyo está listo. Jugando,
// los primeros de cada imagen van como siempre y, si son muchos de golpe, el resto también va aparte. Solo la escena del juego: lo que
// se dibuja una sola vez en otra escena (nubes, reflejos, fotos de árboles) y el acabado de la imagen siguen al momento.
// Recién entrado en casa, mientras se monta la ciudad (entradarapida.js), van todos aparte.
// Solo index y gpu con WebGPU. ?compila=0 lo quita. Estado en window.__CMG (pend: en marcha; n: hechos).
const CMG={on:!!(R.backend&&R.backend.isWebGPUBackend)&&!/[?&]compila=0/.test(location.search),pend:0,n:0,f:0,MAX:10};window.__CMG=CMG;
if(CMG.on){const B=R.backend,f=B.createRenderPipeline;B.createRenderPipeline=function(o,p=null){
 if(p||o.scene!==scene||o.object.isQuadMesh||!(PCA.on||window.__RAP&&__RAP.on||CMG.f>=CMG.MAX)){if(!p)CMG.f++;return f.call(this,o,p)}
 const q=[];f.call(this,o,q);for(const x of q){CMG.pend++;x.finally(()=>{CMG.pend--;CMG.n++})}}}
// Y los que se sueltan se guardan un rato (CMG.GUARDA). Hay piezas que en cada imagen se dibujan con dos variantes del mismo material (una cara
// y las dos): el motor tiraba una al pasar a la otra y la volvía a crear igual, unas 20 veces por imagen; preparadas aparte, no llegaban a
// estar listas y no se dibujaban. Al seguir en la memoria del motor, la siguiente vez se reutiliza la que ya hay.
CMG.GUARDA=90000;CMG.sueltos=new Map();
if(CMG.on){const Q=R._pipelines,M=CMG.sueltos;for(const k of['_releasePipeline','_releaseProgram']){const f=Q[k];if(f)Q[k]=p=>{M.set(p,{t:performance.now(),f})}}
 setInterval(()=>{const n=performance.now();for(const[p,d]of M)if(p.usedTimes>0)M.delete(p);else if(n-d.t>CMG.GUARDA){M.delete(p);try{d.f.call(Q,p)}catch(e){console.warn('compilagpu',e)}}},5000)}
// espera a que no quede ninguno en marcha (o a que pase el tope de tiempo)
CMG.espera=async(tope=30000)=>{const t=performance.now();while(CMG.pend>0&&performance.now()-t<tope)await new Promise(r=>setTimeout(r,40))};
// ---------- fin de compilagpu.js
