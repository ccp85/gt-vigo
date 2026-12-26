// ---------- Orden de las misiones de Navidad y teclas del helicóptero (navtandas.js, lo mete edit_navtandas.py)
// El reparto va por tandas y la ciudad se abre un poco más en cada una:
//   1 encendido de luces · 4 en carroza · 4 en helicóptero · bajada en skate (solo esta vez)
//   2 8 en carroza · 8 en helicóptero · la casa (solo esta vez)
//   3 16 en carroza · 16 en helicóptero, y esta tanda se repite ya con todo Vigo abierto
// Cada misión lleva: rad (radio abierto desde Policarpo Sanz), d0 y d1 (distancia mínima y máxima en línea recta hasta la entrega
// siguiente; 1 = 70 m) y et (qué calles entran: 0 centro, 1 avenidas medianas, 2 todas las avenidas).
const NVT=[
 {n:4, c:j=>({rad:8+2*(j>>1),d0:2+.4*j,d1:4.5+.8*j,et:0}),h:j=>({rad:13,d0:2.5+.4*j,d1:5+.6*j})},
 {n:8, c:j=>({rad:14+(j>>1),d0:3.5+.25*j,d1:8+.45*j,et:1}),h:j=>({rad:18,d0:4+.25*j,d1:7.5+.4*j})},
 {n:16,c:j=>({rad:19+1.5*(j>>2),d0:5.5+.18*j,d1:11.5+.4*j,et:2}),h:j=>({rad:24,d0:5.5+.18*j,d1:10+.35*j})}];
function campMision(k){if(k===0)return{v:'coche',luces:true,centro:true,n:10,et:0,txt:'✨ Encendido de luces'};
 k--;for(let t=0;;t++){const u=Math.min(t,2),T=NVT[u],n=T.n,rep=t>2;   // rep: la tercera tanda otra vez, sin volver a las rutas cortas
  if(k<n)return{v:'coche',ini:k===0,abre:t===0&&k===0,...T.c(rep?n-1:k),txt:'🎁 Carroza · entrega '+(k+1)+'/'+n};k-=n;
  if(k<n)return{v:'heli',ini:k===0,...T.h(rep?n-1:k),txt:'🚁 Helicóptero · entrega '+(k+1)+'/'+n};k-=n;
  if(t===0&&k--===0)return{v:'coche',skate:true,rad:13,et:0,txt:'🛹 Bajada en skate: Castro → Puerto'};
  if(t===1&&k--===0)return{v:'coche',casa:true,rad:18,et:1,txt:'🏠 Misión sigilo · el regalo bajo el árbol'}}}
// ---- cartel con las teclas del helicóptero, siempre a la vista mientras vuelas en el reparto (la tecla que pulsas se ilumina)
const HTEC={el:null,k:''};
{const st=document.createElement('style');st.textContent=`#hTec{display:none;position:fixed;right:max(12px,env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);z-index:12;pointer-events:none;background:rgba(20,14,44,.78);color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 0 0 1.5px #ffd24a inset,0 4px 12px rgba(0,0,0,.3);font:600 14px var(--body)}
body.rep.heli #hTec{display:grid;gap:8px}body.cine #hTec{display:none!important}
#hTec div{display:flex;align-items:center;gap:10px;white-space:nowrap}#hTec .g{font-size:19px;font-weight:800;color:#ffd98a}
#hTec kbd{display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 5px;box-sizing:border-box;border-radius:7px;background:#fff;color:#1a1238;font:800 14px var(--body);box-shadow:0 3px 0 #a9a3c4}
#hTec .g kbd{min-width:38px;height:38px;font-size:21px}#hTec .on kbd{background:#ffd24a;transform:translateY(2px);box-shadow:0 1px 0 #a87f10}
#hTec .t{display:none}body.pad #hTec .q,body.pad #hTec .p{display:none}body.pad #hTec .m{display:flex}#hTec .m{display:none}
@media (pointer:coarse){#hTec{padding:7px 10px;top:38%}#hTec .q,#hTec .p{display:none}#hTec .t{display:flex}#hTec .g{font-size:14px}#hTec .g kbd{min-width:28px;height:28px;font-size:17px}}`;document.head.appendChild(st);
 const el=document.createElement('div');el.id='hTec';el.setAttribute('aria-label','Controles del helicóptero');
 el.innerHTML=`<div class="g q" data-k="alt_up"><kbd>Q</kbd>Subir</div><div class="g q" data-k="alt_dn"><kbd>Z</kbd>Bajar</div><div class="p" data-k="up"><kbd>W</kbd>Avanzar</div><div class="p" data-k="down"><kbd>S</kbd>Frenar</div><div class="p" data-k="giro"><kbd>A</kbd><kbd>D</kbd>Girar</div>
<div class="g m" data-k="alt_up"><kbd>RB</kbd>Subir</div><div class="g m" data-k="alt_dn"><kbd>LB</kbd>Bajar</div><div class="g t" data-k="alt_up"><kbd>⤒</kbd>Subir</div><div class="g t" data-k="alt_dn"><kbd>⤓</kbd>Bajar</div>`;
 document.body.appendChild(el);HTEC.el=[...el.children]}
function hTecTick(){if(MODO!=='heli')return;const k=''+!!keys.alt_up+!!keys.alt_dn+!!keys.up+!!keys.down+!!(keys.left||keys.right);if(k===HTEC.k)return;HTEC.k=k;
 for(const d of HTEC.el){const n=d.dataset.k;d.classList.toggle('on',!!(n==='giro'?keys.left||keys.right:keys[n]))}}
// ---------- fin de navtandas.js
