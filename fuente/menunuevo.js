// ===== Menú principal nuevo (interfaz): Continuar, Jugar, Minijuegos, Carrera, Navidad y Ajustes =====
// La partida empieza siempre en el chalet; el coche se elige solo en Carrera, y el mapa con nombres sale con el botón «🗺️ Mapa» del juego.
// Va detrás de inicio.js. La parte que entra en el juego (minijuegos directos y partida guardada) está en menujuego.js.
(function(){
const SZ=document.getElementById('selz'),INI=window.GTV_INICIO;if(!SZ||!INI||window.SOLO_CARRERA)return;
const $=id=>document.getElementById(id),lee=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},pon=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const visible=()=>!SZ.hidden&&SZ.getClientRects().length>0,mapa=$('iMapa');
// ---- minijuegos: para añadir otro, una línea aquí (foto en img/menu) y su entrada en MJ de menujuego.js
const MJ=[
 ['lagares','Senda do Lagares','En mountain bike por el río, hasta Samil'],
 ['salvamento','Salvamento Marítimo','Rescates en helicóptero desde el Castro'],
 ['surf','Surf','Playa de Patos, Nigrán'],['basket','Basket','Canchas de Samil · 1x1, 3x3 y 5x5'],['motos','Motos de agua','Carreras en la ría, frente a Samil'],
 ['golf','Golf','Campo de Peinador'],['galeones','Galeones hundidos','Busca el tesoro en el fondo de la ría'],
 ['taxi','Taxi','Lleva clientes por la ciudad'],['autoescuela','Autoescuela','Rotondas y aparcamientos'],['navidad','Reparto de Navidad','Papá Noel o los Reyes Magos']];
const hoy=new Date(),navid=hoy<new Date(2027,0,7);   // hasta Reyes, la Navidad tiene su sitio en el menú
if(navid){MJ.pop();$('iNadB').hidden=false}
$('iMinT').textContent=MJ.length+' juegos en sitios reales de la ría';
$('iMin').querySelector('.g').innerHTML=MJ.map(m=>`<button data-mj="${m[0]}"><img src="img/menu/${m[0]}.jpg" alt="" loading="lazy"><span><b>${m[1]}</b><small>${m[2]}</small></span></button>`).join('');
const juega=id=>{if($('selzJugar').disabled)return;panel(null);
 if(id==='carrera'){$('selzCarrera').click();return}if(id==='navidad'){$('selzNavidad').click();return}
 window.GTV_JUEGO&&window.GTV_JUEGO.minijuego(id)};
$('iMin').addEventListener('click',e=>{const b=e.target.closest('[data-mj]');if(b)juega(b.dataset.mj)});
$('iNadB').onclick=()=>juega('navidad');$('iCarB').onclick=()=>juega('carrera');
// ---- paneles
const PAN=['iMin','iAj'];let vuelve=null;
function panel(id){const a=PAN.some(p=>!$(p).hidden);if(id&&!a)vuelve=document.activeElement;
 PAN.forEach(p=>$(p).hidden=p!==id);SZ.classList.toggle('pan',!!id||!mapa.hidden);window.__MENU_TAPA=!!id;
 if(id){if(id==='iAj')ajustes();const f=$(id).querySelector('.g button,.op button.on,.menu');f&&f.focus({preventScroll:true})}else if(a&&vuelve&&vuelve.isConnected)vuelve.focus({preventScroll:true})}
PAN.forEach(p=>{$(p).querySelector('.menu').onclick=()=>panel(null);$(p).addEventListener('click',e=>{if(e.target===$(p))panel(null)})});
$('iMinB').onclick=()=>panel('iMin');$('iAjB').onclick=()=>panel('iAj');
new MutationObserver(()=>{SZ.classList.toggle('pan',!mapa.hidden||PAN.some(p=>!$(p).hidden));if(!mapa.hidden)pines()}).observe(mapa,{attributes:true,attributeFilter:['hidden']});
// ---- el menú no enseña vehículos; se deja siempre elegido el coche para que JUGAR empiece en el chalet
[...SZ.querySelectorAll('.iCard')].forEach(c=>c.tabIndex=-1);
const enCoche=()=>{let v=null;try{v=sessionStorage.getItem('gtvigo_volver')}catch(e){}if(!v&&INI.vehiculo!=='coche')INI.sel(0,true)};enCoche();
// ---- continuar
function partida(){let p=null;try{p=JSON.parse(lee('gtvigo_partida','null'))}catch(e){}return p&&isFinite(p.x)&&isFinite(p.y)?p:null}
function continuar(){const p=partida(),b=$('iCont');b.hidden=!p;$('selzJugar').classList.toggle('pri',!p);
 if(p)$('iContT').textContent=[p.lugar,{coche:'en coche',moto:'en moto',heli:'en helicóptero'}[p.veh]].filter(Boolean).join(' · ')}
$('iCont').onclick=()=>{const p=partida();if(p&&window.GTV_JUEGO&&!$('selzJugar').disabled)window.GTV_JUEGO.continuar(p)};
const listo=()=>{const d=$('selzJugar').disabled;['iCont','iMinB','iNadB','iCarB'].forEach(i=>$(i).disabled=d);if(d)$('iPct').textContent=$('iPct').textContent||'Cargando Vigo…';else if(/…$/.test($('iPct').textContent))$('iPct').textContent=''};
new MutationObserver(listo).observe($('selzJugar'),{attributes:true,attributeFilter:['disabled']});listo();continuar();
// ---- mapa con nombres
const PINES=[['Cangas',18.56,-9],['Moaña',74.4,-28.6],['Rande',145.7,-37.5,1],['Teis',130,-12],['Centro',90.9,17],['O Castro',86,28.5,1],['Bouzas',47.8,40,1],['Samil',28.5,63.3,1],['Balaídos',69.12,58.45],['Toralla',-2,77.5,1],['Illas Cíes',-76.94,40.92],['Praia de Patos',-25,128,1],['Baiona',-43.95,175.05],['Vincios',111.15,99.56],['Tui',104.68,186.17,1],['Aeropuerto y golf',176,-2.3,1]];
window.GTV_PINES=PINES;
function pines(){const c=$('selzMap'),t=c._t;if(!t||mapa.hidden){if(!mapa.hidden)setTimeout(pines,300);return}
 const o=window.GTV_JUEGO&&window.GTV_JUEGO.mapa();if(!o)return;let m=c.parentElement;
 if(!m.classList.contains('m')){m=document.createElement('div');m.className='m';c.before(m);m.appendChild(c);
  for(const p of PINES){const b=document.createElement('button');b.className='pin'+(p[3]?' iz':'');b.innerHTML='<span>'+p[0]+'</span>';b.setAttribute('aria-label','Empezar en '+p[0]);
   b.style.left=Math.min(99,(((p[1]-o.ox)*t[2]+t[0])/c.width*100))+'%';b.style.top=((p[2]-o.oy)*t[2]+t[1])/c.height*100+'%';
   b.onclick=e=>{e.stopPropagation();const ev=new MouseEvent('click',{bubbles:false});ev.__p=[p[1],p[2]];c.dispatchEvent(ev)};m.appendChild(b)}}}
// ---- ajustes
const CAL=[['auto','Auto','El juego elige según tu aparato'],['baja','Baja','Para móviles antiguos'],['media','Media','Versión móvil normal'],['alta','Alta','Gráficos completos'],['maxima','Máxima','Todos los efectos; necesita un equipo potente']];
$('ajCal').innerHTML=CAL.map(c=>`<button data-v="${c[0]}">${c[1]}</button>`).join('');
const marca=(id,v)=>$(id).querySelectorAll('button').forEach(b=>{const s=b.dataset.v===String(v);b.classList.toggle('on',s);b.setAttribute('aria-pressed',s)});
const clic=(id,f)=>$(id).addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){f(b.dataset.v);ajustes()}});
let ctl='teclado';
function ajustes(){marca('ajCal',window.CALIDAD||'auto');$('ajCalT').textContent=(CAL.find(c=>c[0]===window.CALIDAD)||CAL[0])[2]+'.';
 marca('ajFps',window.FPSLIM?(FPSLIM.on?30:60):lee('gtvigo_fps','60'));marca('ajSon',lee('gtvigo_sonido','1'));marca('ajMus',musOn?1:0);$('ajMusT').textContent=MUS.nom;marca('ajCt',ctl);
 const D=window.GTV_DIB;$('ajDib').innerHTML=(D&&D[ctl]?D[ctl]():'')+(ctl==='teclado'?'<ul><li><b>Flechas / WASD</b> conducir y andar</li><li><b>E</b> subir y bajar</li><li><b>C</b> cámara</li><li><b>H</b> claxon</li><li><b>M · N</b> radio</li><li><b>G</b> efectos gráficos</li><li><b>L</b> límite de velocidad</li><li><b>P</b> 30 / 60 fps</li></ul>':'')}
clic('ajCal',v=>{if(v===(window.CALIDAD||'auto'))return;if(window.__calidad&&!matchMedia('(pointer:coarse)').matches){window.__calidad(v);return}pon('gtvigo_calidad',v);try{sessionStorage.removeItem('gtvigo_saltos')}catch(e){}
 const pg=location.pathname.split('/').pop()||'index.html',q=location.search.replace(/([?&])(gama=\w+|pc=1)(?=&|$)/g,'$1').replace(/[?&]{2,}/g,'&').replace(/[?&]+$/,'').replace(/^&/,'?');
 location.replace((v==='auto'?'index.html':pg)+q+location.hash)});
clic('ajFps',v=>{if(window.FPSLIM&&(FPSLIM.on?'30':'60')!==v)$('bFps').click()});
clic('ajSon',v=>{pon('gtvigo_sonido',v);window.GTV_JUEGO&&window.GTV_JUEGO.sonido(v==='1')});
clic('ajMus',v=>musica(v==='1'));clic('ajCt',v=>{ctl=v});
// ---- música del menú: en Navidad, uno de los temas de Vigo; el resto del año, el mar (cambia aquí el archivo cuando haya otro tema)
const MUS=navid?{f:'musica/vigo-lights.mp3',nom:'Vigo Lights',v:.38}:{f:'sonidos/olas.mp3',nom:'El mar de Samil',v:.5};
let musOn=lee('gtvigo_menumus','1')==='1',au=null,fT=0;
function musica(on){musOn=on;pon('gtvigo_menumus',on?'1':'0');$('iSnd').textContent=on?'🔊':'🔈';$('iSnd').setAttribute('aria-pressed',on);$('iSnd').setAttribute('aria-label','Música del menú');$('iSnd').title='Música del menú';suena()}
function suena(){const q=musOn&&visible()&&!document.hidden&&(!$('selCar')||$('selCar').hidden);clearInterval(fT);
 if(q){if(!au){au=new Audio(MUS.f);au.loop=true;au.volume=0}const p=au.play();p&&p.catch(()=>{})}else if(!au||au.paused)return;
 fT=setInterval(()=>{const m=q?MUS.v:0,d=m-au.volume;au.volume=Math.max(0,Math.min(1,Math.abs(d)<.03?m:au.volume+Math.sign(d)*.025));if(au.volume===m){clearInterval(fT);if(!q)au.pause()}},50)}
$('iSnd').onclick=()=>musica(!musOn);musica(musOn);
// el navegador no deja sonar nada hasta el primer toque o tecla
const uno=e=>{if(visible()&&!(e.target&&e.target.closest&&e.target.closest('#iSnd'))&&(!au||au.paused))suena()};addEventListener('pointerdown',uno,true);addEventListener('keydown',uno,true);
document.addEventListener('visibilitychange',suena);if($('selCar'))new MutationObserver(suena).observe($('selCar'),{attributes:true,attributeFilter:['hidden']});
// ---- pantalla completa: el mismo botón entra y sale (usa el ⛶ del juego, que recuerda lo elegido); no sale donde el navegador no deja
{const b=$('iFull'),D=document,on=()=>!!(D.fullscreenElement||D.webkitFullscreenElement);
 const pinta=()=>{const o=on(),t=o?'Salir de pantalla completa':'Pantalla completa';b.hidden=!o&&!(D.fullscreenEnabled||D.webkitFullscreenEnabled);b.querySelector('i').textContent=o?'🗗':'⛶';b.querySelector('span').textContent=t;b.title=t;b.setAttribute('aria-label',t)};
 b.onclick=()=>$('bFull').click();D.addEventListener('fullscreenchange',pinta);D.addEventListener('webkitfullscreenchange',pinta);pinta()}
// ---- fondo: Vigo de verdad (fotos sacadas del propio juego), una detrás de otra
const F=[...SZ.querySelectorAll('.iBg i')];let f=0;
const foto=i=>{const e=F[i%F.length];if(!e.style.backgroundImage)e.style.backgroundImage='url('+e.dataset.f+')'};
foto(0);F[0]&&F[0].classList.add('on');addEventListener('load',()=>setTimeout(()=>foto(1),3000));
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!quieto)setInterval(()=>{if(!visible()||document.hidden)return;F[f].classList.remove('on');f=(f+1)%F.length;foto(f);foto(f+1);F[f].classList.add('on');},18000);
// ---- al entrar y salir del menú
new MutationObserver(()=>{suena();if(visible()){enCoche();continuar();listo()}else panel(null)}).observe(SZ,{attributes:true,attributeFilter:['hidden']});
// ---- teclado: ▲ ▼ por el menú, Enter elige, Esc vuelve
const enfoca=()=>[...(PAN.map($).find(p=>!p.hidden)||(!mapa.hidden?mapa:$('iNav'))).querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length);
window.GTV_MENU=true;
addEventListener('keydown',e=>{if(!visible())return;const sc=$('selCar');if(sc&&!sc.hidden)return;
 const k=e.key,tapa=SZ.classList.contains('pan');let d=0;
 if(k==='Escape'){if(!mapa.hidden)mapa.hidden=true;else if(tapa)panel(null);else return}
 else if(/^Arrow/.test(k)){const L=enfoca();let i=L.indexOf(document.activeElement);d=/Down|Right/.test(k)?1:-1;
  if(!$('iMin').hidden&&/Up|Down/.test(k)&&i>=0){const c=getComputedStyle(L[1].parentElement).gridTemplateColumns.split(' ').length;d*=i===0?1:c}
  i=i<0?(d>0?0:L.length-1):Math.max(0,Math.min(L.length-1,i+d));if(!tapa&&i<0)i=0;L[i]&&L[i].focus()}
 else if(k==='Enter'&&document.activeElement===document.body){const b=enfoca().find(b=>b.classList.contains('pri'));if(b)b.click();else return}
 else return;
 e.preventDefault();e.stopImmediatePropagation()},true);
})();
