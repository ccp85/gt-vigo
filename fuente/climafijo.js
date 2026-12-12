// ---------- ⛅ Tiempo y clima: variable (como siempre) o fijo (hora y clima elegidos, no cambian nunca) · edit_climafijo.py ----------
// Se guarda en localStorage gtvigo_clima = {fijo:true|false, h:hora (0-24), t:'despejado'|'nubes'|'bretema'|'lluvia'|'dorado'|'neboa'}.
// Fijo: CIELO.modo='fijo' (el reloj no avanza) y TIEMPO.modo=<clima> (el tiempo no cambia solo). Los minijuegos que ponen
// su propia hora o clima guardan y devuelven estos valores al terminar, así que al volver sigue igual.
const CFIJO=(()=>{let c=null;try{c=JSON.parse(localStorage.getItem('gtvigo_clima')||'null')}catch(e){}
 c=c&&typeof c==='object'?c:{};const T=['despejado','nubes','bretema','lluvia','dorado','neboa'];
 return{fijo:!!c.fijo,h:(typeof c.h==='number'&&c.h>=0&&c.h<24)?c.h:13.5,t:T.includes(c.t)?c.t:'despejado'}})();
const CF_HORAS=[['🌄','Amanecer',7.25],['🌤️','Mañana',10],['☀️','Mediodía',13.5],['🌇','Tarde',17.5],['🌅','Atardecer',20.75],['🌆','Anochecer',21.75],['🌙','Noche',23.5],['🌌','Madrugada',3]];
const CF_CLIMAS=['despejado','nubes','bretema','lluvia','dorado','neboa'];
const cfHora=h=>{const hh=Math.floor(h),mm=Math.round((h-hh)*60);return String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')};
function cfGuardar(){try{localStorage.setItem('gtvigo_clima',JSON.stringify(CFIJO))}catch(e){}}
function cfAplicar(inm){
 if(CFIJO.fijo){CIELO.modo='fijo';CIELO.h=CFIJO.h;CIELO.txt='';window.tiempoPreset(CFIJO.t,inm!==false);if(inm!==false)TIEMPO.moj=CFIJO.t==='lluvia'?1:0;TIEMPO.txt=''}
 else{CIELO.modo='auto';CIELO.txt='';TIEMPO.modo='auto';TIEMPO.txt=''}
 cfBoton()}
function cfBoton(){const b=document.getElementById('bClima');if(!b)return;
 b.textContent=CFIJO.fijo?'📌 '+cfHora(CFIJO.h)+' '+(TICO[CFIJO.t]||''):'⛅ Clima';
 b.setAttribute('aria-pressed',CFIJO.fijo?'true':'false');
 b.title=CFIJO.fijo?'Tiempo y clima fijos: '+cfHora(CFIJO.h)+', '+TNOM[CFIJO.t]:'Tiempo y clima: variable (cambian solos)'}
// al empezar: si estaba fijo, se pone ya (sin transición)
if(CFIJO.fijo){CIELO.modo='fijo';CIELO.h=CFIJO.h;TIEMPO.modo=CFIJO.t;TIEMPO.act=CFIJO.t;Object.assign(TIEMPO.W,TOBJ[CFIJO.t]);TIEMPO.moj=CFIJO.t==='lluvia'?1:0}
function cfCierra(){const m=document.getElementById('climaMenu');if(m)m.remove()}
function cfMenu(){
 cfCierra();const m=document.createElement('div');m.id='climaMenu';m.setAttribute('role','dialog');m.setAttribute('aria-label','Tiempo y clima');
 const pinta=()=>{
  const F=CFIJO.fijo;
  m.innerHTML='<b>⛅ Tiempo y clima <button class="x" data-a="cerrar" aria-label="Cerrar">✕</button></b>'+
   '<div class="modo"><button data-a="var" class="'+(F?'':'on')+'" aria-pressed="'+!F+'"><span>🔄 Variable</span><small>La hora pasa y el tiempo cambia solo</small></button>'+
   '<button data-a="fijo" class="'+(F?'on':'')+'" aria-pressed="'+F+'"><span>📌 Fijo</span><small>Tú eliges y se queda siempre así</small></button></div>'+
   (F?'<div class="t">🕒 Hora · <output>'+cfHora(CFIJO.h)+'</output></div>'+
    '<input type="range" min="0" max="23.75" step="0.25" value="'+CFIJO.h+'" aria-label="Hora del día">'+
    '<div class="rej">'+CF_HORAS.map(o=>'<button data-h="'+o[2]+'" class="'+(Math.abs(CFIJO.h-o[2])<.01?'on':'')+'"><i>'+o[0]+'</i>'+o[1]+'<small>'+cfHora(o[2])+'</small></button>').join('')+'</div>'+
    '<div class="t">🌦️ Clima</div><div class="rej">'+CF_CLIMAS.map(k=>'<button data-t="'+k+'" class="'+(CFIJO.t===k?'on':'')+'"><i>'+TICO[k]+'</i>'+TNOM[k]+'</button>').join('')+'</div>'
   :'<i class="nota">Elige «Fijo» para escoger la hora y el clima con los que quieres jugar.</i>');
  const r=m.querySelector('input[type=range]');
  if(r)r.addEventListener('input',()=>{CFIJO.h=+r.value;m.querySelector('output').textContent=cfHora(CFIJO.h);
   m.querySelectorAll('[data-h]').forEach(b=>b.classList.toggle('on',Math.abs(+b.dataset.h-CFIJO.h)<.01));cfGuardar();cfAplicar(true)})};
 m.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('button');if(!b)return;b.blur();
  const a=b.dataset.a;
  if(a==='cerrar'){cfCierra();return}
  if(a==='var'||a==='fijo'){const f=a==='fijo';if(f&&!CFIJO.fijo){CFIJO.h=Math.round(CIELO.h*4)/4%24;CFIJO.t=CF_CLIMAS.includes(TIEMPO.act)?TIEMPO.act:'despejado'}
   CFIJO.fijo=f;try{gtvEv('ajustes/clima',f?'Clima fijo':'Clima variable')}catch(e){}}
  else if(b.dataset.h)CFIJO.h=+b.dataset.h;
  else if(b.dataset.t)CFIJO.t=b.dataset.t;
  else return;
  cfGuardar();cfAplicar(true);pinta()});
 // con el menú abierto las teclas no mueven el vehículo
 for(const ty of['keydown','keyup'])m.addEventListener(ty,ev=>{if(ev.key==='Escape'){cfCierra();return}ev.stopPropagation()});
 pinta();document.body.appendChild(m)}
{const b=document.getElementById('bClima');if(b){b.addEventListener('click',e=>{e.stopPropagation();b.blur();if(document.getElementById('climaMenu'))cfCierra();else cfMenu()});cfBoton()}}
addEventListener('click',e=>{const m=document.getElementById('climaMenu');if(m&&!m.contains(e.target)&&e.target.id!=='bClima')cfCierra()});
addEventListener('keydown',e=>{if(e.key==='Escape')cfCierra()});
// los botones 🌗 y 🌦️ de la maqueta también cuentan: si los tocas, el botón ⛅ refleja lo que quede
for(const id of['bNoche','bTiempo']){const b=document.getElementById(id);if(b)b.addEventListener('click',()=>{
 if(CIELO.modo!=='auto'&&TIEMPO.modo!=='auto'){CFIJO.fijo=true;CFIJO.h=Math.round(CIELO.h*4)/4%24;CFIJO.t=TIEMPO.modo;CIELO.modo='fijo'}else CFIJO.fijo=false;cfGuardar();cfBoton()})}
