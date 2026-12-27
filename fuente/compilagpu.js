// ---------- Materiales preparados sin bloquear la gráfica (compilagpu.js) ----------
// Al empezar, la vuelta de cámara de la pantalla de carga pedía de golpe más de cien materiales a la tarjeta. Con el motor de siempre cada
// uno se prepara en el acto y la gráfica no atiende a nada más; si tarda unos segundos, el navegador la da por colgada y la reinicia
// (pantalla en blanco o vuelta a empezar; pasaba sobre todo tras publicar cambios, con la caché de sombreadores vacía).
// Ahora, mientras carga, los del mundo se preparan aparte, en varios hilos, y cada pieza se dibuja cuando el suyo está listo. Jugando,
// los primeros de cada imagen van como siempre y, si son muchos de golpe, el resto también va aparte. Solo la escena del juego: lo que
// se dibuja una sola vez en otra escena (nubes, reflejos, fotos de árboles) y el acabado de la imagen siguen al momento.
// Solo index y gpu con WebGPU. ?compila=0 lo quita. Estado en window.__CMG (pend: en marcha; n: hechos).
const CMG={on:!!(R.backend&&R.backend.isWebGPUBackend)&&!/[?&]compila=0/.test(location.search),pend:0,n:0,f:0,MAX:10};window.__CMG=CMG;
if(CMG.on){const B=R.backend,f=B.createRenderPipeline;B.createRenderPipeline=function(o,p=null){
 if(p||o.scene!==scene||o.object.isQuadMesh||!(PCA.on||CMG.f>=CMG.MAX)){if(!p)CMG.f++;return f.call(this,o,p)}
 const q=[];f.call(this,o,q);for(const x of q){CMG.pend++;x.finally(()=>{CMG.pend--;CMG.n++})}}}
// espera a que no quede ninguno en marcha (o a que pase el tope de tiempo)
CMG.espera=async(tope=30000)=>{const t=performance.now();while(CMG.pend>0&&performance.now()-t<tope)await new Promise(r=>setTimeout(r,40))};
// ---------- fin de compilagpu.js
