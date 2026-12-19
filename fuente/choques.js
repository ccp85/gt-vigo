// ---------- Choques con otros coches: sí / no (choques.js)
// Botón 💥 en la barra de conducción (y tecla O): con "no", tu coche o moto atraviesa el tráfico sin chocar.
// Se guarda en localStorage (gtvigo_choques). Interruptor: window.__CHOQUE_OFF.
(function(){let off=false;try{off=localStorage.getItem('gtvigo_choques')==='0'}catch(e){}window.__CHOQUE_OFF=off;
 const b=document.getElementById('bChoque');
 const pinta=()=>{if(!b)return;b.textContent=window.__CHOQUE_OFF?'👻 Choques: no':'💥 Choques: sí';b.setAttribute('aria-pressed',String(!window.__CHOQUE_OFF))};
 const cambia=()=>{window.__CHOQUE_OFF=!window.__CHOQUE_OFF;try{localStorage.setItem('gtvigo_choques',window.__CHOQUE_OFF?'0':'1')}catch(e){}pinta()};
 pinta();if(b)b.addEventListener('click',e=>{e.preventDefault();cambia();b.blur()});
 addEventListener('keydown',e=>{if(driving&&e.code==='KeyO'&&!e.repeat&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))cambia()});
 window.__CHOQUES={cambia}})();
// ---------- fin de choques.js
