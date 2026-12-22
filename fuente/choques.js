// ---------- Choques con otros coches: sí / no (choques.js)
// Botón en la barra de conducción (y tecla O). Por defecto "sí" (dic 2026; antes atravesabas el tráfico);
// con "sí", tu coche o moto choca con los coches del tráfico (choqueTrafico de edit_vida: empujas, frenas y protestan).
// Se guarda en localStorage (gtvigo_choques2 = '1' / '0'). Interruptor: window.__CHOQUE_ON.
(function(){let on=true;try{on=localStorage.getItem('gtvigo_choques2')!=='0'}catch(e){}window.__CHOQUE_ON=on;
 const b=document.getElementById('bChoque');
 const pinta=()=>{if(!b)return;b.textContent=window.__CHOQUE_ON?'💥 Choques: sí':'👻 Choques: no';b.setAttribute('aria-pressed',String(!!window.__CHOQUE_ON))};
 const cambia=()=>{window.__CHOQUE_ON=!window.__CHOQUE_ON;try{localStorage.setItem('gtvigo_choques2',window.__CHOQUE_ON?'1':'0')}catch(e){}pinta()};
 pinta();if(b)b.addEventListener('click',e=>{e.preventDefault();cambia();b.blur()});
 addEventListener('keydown',e=>{if(driving&&e.code==='KeyO'&&!e.repeat&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))cambia()});
 window.__CHOQUES={cambia}})();
// ---------- fin de choques.js
