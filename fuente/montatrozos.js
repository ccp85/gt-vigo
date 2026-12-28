// ---------- Montajes a trozos (montatrozos.js) ----------
// Muchas calles y edificios se montaban de un tirón al acercarse (la Gran Vía sur, tres segundos): el juego se paraba ese rato. Ahora las
// funciones «xxxCrea» sueltan el hilo cada pocos ms (await tzCede()) y siguen donde iban, y tzMonta() las pone en fila: nunca dos a la vez,
// porque algunas comparten datos. Con la pantalla de carga puesta trabajan casi seguido. Las trocea herramientas/trocear.mjs.
// ?montatrozos=0: de un tirón, como antes. Estado en window.__TRZ (n: en la fila; mx: lo más que ha tardado un trozo de cada una).
const TRZ={n:0,t:0,lim:9,cola:Promise.resolve(),mx:{},tot:{},q:'',off:/[?&]montatrozos=0/.test(location.search)};window.__TRZ=TRZ;
function tzTope(){if(TRZ.off)return 1e9;if(window.__PCA&&window.__PCA.on)return 110;const p=document.getElementById('rPrep');return p&&!p.hidden?60:9}
function tzMide(){const d=Math.round(performance.now()-TRZ.t);if(d>(TRZ.mx[TRZ.q]||0))TRZ.mx[TRZ.q]=d}
function tzCede(){if(performance.now()-TRZ.t<TRZ.lim)return;tzMide();return new Promise(r=>setTimeout(()=>{TRZ.lim=tzTope();TRZ.t=performance.now();r()},TRZ.lim>50?0:6))}
function tzMonta(f){TRZ.n++;const q=TRZ.cola.then(async()=>{TRZ.q=String(f).replace(/^\(\)=>/,'').slice(0,24);TRZ.lim=tzTope();const t0=TRZ.t=performance.now();try{return await f()}finally{tzMide();TRZ.tot[TRZ.q]=Math.round(performance.now()-t0);TRZ.n--}});TRZ.cola=q.catch(()=>{});return q}
// recorrer un grupo entero pieza a pieza (como traverse), soltando el hilo entre una y otra
async function tzPara(raiz,f){const L=[];raiz.traverse(o=>{L.push(o)});for(const o of L){const w=tzCede();if(w)await w;f(o)}}
// ---------- fin de montatrozos.js
