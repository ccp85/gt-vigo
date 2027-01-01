// ---------- La tarjeta gráfica se cae: recuperar la partida (graficacaida.js) ----------
// Si el navegador reinicia la gráfica (bloqueo largo, falta de memoria, cambio de controlador…), el lienzo se queda vacío y solo se ve
// el degradado azul de la página, con los botones encima. Aquí se detecta, se recarga sola la página y se vuelve al mismo minijuego
// (o al mismo sitio, si ibas por el mundo). Si pasa otra vez en menos de 10 minutos, sigue en la versión clásica (webgl.html), más ligera.
// Solo index y gpu (WebGPU). Estado en window.__GCA. Para probarlo: __GCA.prueba().
const GCA={k:'gtvigo_grafica',on:false};window.__GCA=GCA;
const gcaLee=()=>{try{return JSON.parse(sessionStorage.getItem(GCA.k)||'null')||{}}catch(e){return{}}};
// el minijuego que está abierto, cargando o con su ficha delante
const gcaJuego=()=>{if(MJE.id)return MJE.id;for(const[id,f]of[['surf',()=>SG],['salvamento',()=>SV],['basket',()=>BK],['golf',()=>GJ],['motos',()=>MR],['lagares',()=>LGR]])try{const o=f();if(o.on||o.ficha)return id}catch(e){}return null};
function gcaCae(info){if(GCA.on)return;GCA.on=true;console.warn('gráfica perdida',info&&info.reason,info&&info.message);
 const a=gcaLee(),t=Date.now(),n=(a.v||[]).filter(q=>t-q<600000).concat(t),d={v:n,t,mj:null,por:info?String(info.reason)+': '+String(info.message||'').slice(0,300):''};
 try{if(!RACE.on&&!REP.on){d.mj=gcaJuego();if(!d.mj&&driving&&isFinite(P.x)&&isFinite(P.y))sessionStorage.setItem('gtvigo_volver',JSON.stringify({x:P.x,y:P.y,a:P.a,t:t+3000}))}}catch(e){}
 let ok=false;try{sessionStorage.setItem(GCA.k,JSON.stringify(d));ok=true}catch(e){}
 const e=document.createElement('div');e.setAttribute('role','alert');e.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:#0b1020;color:#fff;font:600 20px/1.45 "IBM Plex Sans",system-ui,sans-serif;text-align:center';
 e.textContent=!ok||n.length>3?'La tarjeta gráfica se ha parado varias veces. Cierra otras pestañas o programas pesados y recarga la página.':n.length>1?'La tarjeta gráfica se ha vuelto a parar. Seguimos con la versión clásica, más ligera…':'La tarjeta gráfica se ha reiniciado. Volvemos en un momento…';
 document.body.appendChild(e);if(!ok||n.length>3)return;   // sin bucles
 setTimeout(()=>{if(n.length>1&&window.gpuClasica)gpuClasica();else location.reload()},1800)}   // deja que el navegador levante otra vez la gráfica
try{const d=R.backend&&R.backend.device;if(d&&d.lost)d.lost.then(i=>{if(i.reason!=='destroyed'||GCA.pr)gcaCae(i)});else if(cv)cv.addEventListener('webglcontextlost',()=>gcaCae({reason:'webgl'}))}catch(e){console.warn('graficacaida',e)}
GCA.prueba=()=>{GCA.pr=true;R.backend.device.destroy()};
// red de seguridad: si a una pieza se le pide dibujar una cantidad que no es un número, se salta esa pieza y no se pierde la imagen entera
if(typeof GPURenderPassEncoder!=='undefined')for(const n of['draw','drawIndexed']){const Q=GPURenderPassEncoder.prototype,f=Q[n];Q[n]=function(a,b=1,c=0,d=0,e=0){if(!(a>=0&&b>=0&&c>=0&&a+b+c<Infinity)){GCA.malas=(GCA.malas||0)+1;if(GCA.malas<4)console.warn('pieza sin dibujar',n,a,b,c);return}return f.call(this,a,b,c,d,e)}}
// si un error corta un dibujo a medias, el motor se queda apuntando a un lienzo interno y la pantalla se queda en azul para siempre (dic 2026).
// Antes de cada imagen: si la anterior no acabó bien (_callDepth no ha vuelto a -1), se deja el motor como estaba la última vez que iba bien
const gcaBien={};
function gcaSana(e){if(e){GCA.err=e;GCA.roto=true}if(R._callDepth===undefined)return;const K=['_currentRenderObjectFunction','_handleObjectFunction','_currentRenderBundle','_currentRenderContext','toneMapping','outputColorSpace'];
 if(R._callDepth===-1){for(const k of K)gcaBien[k]=R[k];return}
 GCA.roto=true;GCA.sanas=(GCA.sanas||0)+1;if(GCA.sanas<4)console.warn('dibujo cortado a medias: motor restaurado');R._callDepth=-1;R.setRenderTarget(null);for(const k of K)if(k in gcaBien)R[k]=gcaBien[k];try{if(R.lighting&&R.lighting._cache)R.lighting._cache.length=0}catch(e){}}
GCA.sana=gcaSana;{const sl=R.setAnimationLoop.bind(R);R.setAnimationLoop=f=>sl(f&&((...a)=>{gcaSana();gcaMira();if(window.__CMG)__CMG.f=0;try{return f(...a)}catch(e){GCA.err=e;throw e}}))}
// y si no sale ni una imagen entera en 3 s (el dibujo se corta una y otra vez, o la gráfica se perdió sin avisar), no se queda la pantalla en
// blanco con los botones encima: se recupera la partida igual que cuando se cae la gráfica
function gcaMira(){if(GCA.on)return;if(R._isDeviceLost){gcaCae({reason:'perdida'});return}
 const n=performance.now(),c=R.info.calls;if(GCA.roto){GCA.roto=false;GCA.mal=(GCA.mal||0)+1;GCA.tMal=GCA.tMal||n;GCA.c=c;
  if(GCA.mal>20&&n-GCA.tMal>3000)gcaCae({reason:'dibujo',message:GCA.err&&(GCA.err.stack||GCA.err.message)})}
 else if(c!==GCA.c){GCA.c=c;GCA.mal=0;GCA.tMal=0}}
// ---------- fin de graficacaida.js
