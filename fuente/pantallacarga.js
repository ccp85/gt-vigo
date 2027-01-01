// ---------- Pantalla de carga (pantallacarga.js) ----------
// Desde que se pulsa JUGAR (o se elige sitio en el mapa) hasta que el muñeco se puede mover: título, consejos y curiosidades
// que van rotando cada 6 s, y porcentaje real. Tapa el juego hasta que de verdad se puede jugar, en cuatro fases:
//  1 zonas: montadas TODAS las que el juego carga alrededor (el mismo radio que gestionarZonas), no solo la de donde estás;
//  2 colas: fachadas y colisiones de esas zonas, vacías del todo;
//  3 montaje: los módulos que se montan solos con temporizador (chalet, plazas, tejados…) han terminado: la escena deja de crecer;
//  4 vuelta: la cámara gira en redondo, tapada, para que la tarjeta gráfica prepare ya todos los materiales, y la imagen va seguida.
// Se entra en cuanto acaba lo pesado (dic 2026): quedan piezas sueltas que se montan de una en una, una por segundo, con el ordenador casi
// parado; antes se esperaba a la última (medio minuto) y ahora terminan mientras se anda por la casa. Lo pesado ha acabado cuando no hay
// zonas ni obras a medias, quedan 3 piezas o menos en las colas y la página lleva 2,5 s sin apenas trabajo (PCA.oc, de 0 a 1).
// En las fases 1 a 3 casi no se dibuja (PCA.mudo) y las colas trabajan con más tiempo por paso: así carga antes.
// Empezada la vuelta ya no se vuelve a ese modo aunque llegue alguna pieza (se quedaba a 2 imágenes por segundo hasta el final).
// Mientras tapa, las teclas no llegan al juego. Las frases se cambian aquí abajo. Fondo: img/carga.jpg.
// Con JUGAR se entra antes todavía (ene 2027, entradarapida.js): en cuanto están el terreno y la casa, con una vuelta de cámara corta; la
// ciudad se monta mientras se anda por ella. Las cuatro fases quedan para Continuar, los minijuegos y el mapa.
// Navidad (PCA.rep): la abre empezarReparto con pcaAbre(true). Todo se prepara con la carroza quieta en Porta do Sol; después sale el
// trineo a la ría, se prepara también esa vista y, al quitarse la pantalla, empieza a volar. Mientras tapa, el minijuego está parado.
// ?pantallacarga=0 (o window.__PCA_OFF) la quita. Estado en window.__PCA.
const PCA={on:false,n:0,off:/[?&]pantallacarga=0/.test(location.search)||!!window.__PCA_OFF||(!!window.SOLO_CARRERA&&!window.SOLO_NAVIDAD),
 carga:['Encendiendo las farolas…','Llenando la ría de agua…','Colocando las Cíes en su sitio…','Aparcando coches en cuesta…','Tensando los cables de Rande…','Despertando a las gaviotas…','Buscando las llaves del coche…','Poniendo en hora los semáforos…','Subiendo al Monte do Castro…'],
 // cada frase dura SEG segundos; se alternan consejo y curiosidad. Las curiosidades están comprobadas (dic 2026): no añadir sin mirar la fuente.
 SEG:6,
 consejos:['Abre el GPS para ver el mapa de la ría, con todos los minijuegos y los sitios.','En el GPS puedes ir por carretera, siguiendo la línea azul, o directo.','Toca cualquier punto del mapa del GPS y pones allí tu destino.',
  'Tu Ría GT 300 te espera en el garaje, al bajar las escaleras.','En casa tienes piscina. Date un baño antes de salir.','Si te bajas del coche en la playa, puedes meterte a nadar.',
  'En Patos hay olas. Prueba el minijuego de surf.','En las canchas de Samil se juega al basket: uno contra uno, tres contra tres o cinco contra cinco.','Frente a Samil hay carreras de motos de agua, con rampas y turbos.','En Peinador te espera un campo de golf.','Bucea hasta los galeones hundidos y busca el tesoro.',
  'Hazte taxista desde el GPS y lleva clientes por la ciudad.','¿Las rotondas se te resisten? Pásate por la autoescuela.','Los coches se eligen en el modo Carrera. Pruébalos todos.',
  'Al salir, tu partida se guarda sola. Pulsa Continuar y sigues donde estabas.','¿Va a tirones? Baja la calidad gráfica o pon 30 fps.','En el botón del clima eliges la hora y el tiempo: sol, lluvia o niebla.','Si no quieres abollar la chapa, desactiva los choques.','Acércate a otro coche, a una moto o a una lancha y súbete.','El helicóptero es la mejor forma de ver la ría entera.'],
 teclas:['Pulsa Tab para abrir el mapa.','Pulsa C para cambiar de cámara.','Pulsa H para tocar el claxon.','Pulsa E para subir y bajar del coche.','Pulsa Espacio para tirar del freno de mano.','Pulsa M para pasar de canción y N para ver las emisoras.','Pulsa O para activar o quitar los choques.'],
 carrera:['Diez monedas te dan un turbo.','Pulsa Espacio o E para gastar un turbo.','Derrapa en las curvas: al soltar, ganas un mini-turbo.','Si te sales de la pista, pulsa R para volver.','Pulsa C para cambiar de cámara en plena carrera.','Cada coche corre distinto: mira su velocidad, su aceleración y su manejo.'],
 datos:['A Vigo la llaman la ciudad olívica por el olivo de su escudo.','En 1702 hubo una gran batalla naval en Rande. Dicen que aún queda oro en el fondo.','En «20.000 leguas de viaje submarino», el Nautilus viene a la ría a por el oro de los galeones.',
  'Julio Verne visitó Vigo dos veces, en 1878 y en 1884. La primera, huyendo del mal tiempo.','Cuando Verne escribió sobre la ría de Vigo todavía no la conocía.','En su segunda visita, a Verne lo trajo una avería de su barco, el Saint Michel III.',
  'El 28 de marzo de 1809 los vigueses echaron a las tropas de Napoleón. Es la Reconquista, y se celebra cada año.','Gracias a la Reconquista, Vigo consiguió el título de ciudad.',
  'La primera piedra del puente de Rande se puso en 1973. El tráfico no llegó hasta 1981.','El tramo central del puente de Rande mide 400 metros, sin un solo pilar en medio.','Las torres del puente de Rande se alzan 128 metros sobre el mar.','Rande fue el primer puente atirantado del mundo que se ensanchó con carriles nuevos.',
  'En 2007, The Guardian eligió la playa de Rodas, en las Cíes, como la mejor del mundo.','Las Cíes comparten parque nacional con Ons, Sálvora y Cortegada.','En las Cíes no hay coches. Allí toca caminar.',
  'El Celta nació en 1923, al unirse el Vigo Sporting y el Fortuna.','Balaídos se estrenó el 30 de diciembre de 1928, con victoria del Celta.','El Sireno llegó a la Porta do Sol en 1991. Es obra de Francisco Leiro.',
  'En el Monte do Castro hubo un poblado antes de que llegaran los romanos.','Martín Códax, trovador medieval, le cantó al mar de Vigo. Tiene un monumento en O Castro.','Las anclas de O Castro recuerdan la batalla de Rande.','En el parque de Castrelos hay un pazo del siglo XVII que hoy es museo.'],
 nav:['Enganchando los renos…','Envolviendo los últimos regalos…','Desenredando las luces de Navidad…','Poniendo la estrella al árbol de Porta do Sol…'],
 navCon:['Recoge los regalos que flotan sobre la ría antes de llegar al árbol.','Sigue la línea azul: te lleva a cada entrega.','Cuanto antes entregues, más puntos te llevas.','En el encendido de luces, pasa por debajo de los arcos apagados.','Bajando en skate, pégate a la valla para hacer grind.','En la misión de la casa, deja el regalo sin que te vean.','Si chocas, pierdes segundos de bonus.'],
 finNav:'Vigo te espera. ¡A repartir!',finCasa:'Bienvenido a casa. Vigo te espera.',fin:'Vigo te espera.',
 ATASCO:90000,MAXI:360000};// salidas de emergencia: sin ningún avance en ese tiempo, o tope total
window.__PCA=PCA;
function pcaBaraja(l){l=l.slice();for(let i=l.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]]}return l}
// frases que van rotando solas: todas puestas a la vez, una encima de otra, y cada una con su turno en una animación CSS de opacidad.
// La lleva el navegador aparte, así que siguen cambiando aunque el juego esté ocupado cargando (con temporizadores se quedaba una fija).
function pcaGira(cons,dat,uno){const A=pcaBaraja(cons),B=pcaBaraja(dat),L=uno?[['',uno]]:[],tope=window.LITE?14:44;
 for(let i=0;L.length<tope&&(i<A.length||i<B.length);i++){if(A[i])L.push(['Consejo',A[i]]);if(B[i])L.push(['¿Sabías que…?',B[i]])}
 const n=L.length,T=PCA.SEG,id='pcaG'+n;if(!document.getElementById(id)){const s=document.createElement('style'),q=x=>(x/(n*T)*100).toFixed(4)+'%';s.id=id;
  s.textContent=`@keyframes ${id}{0%{opacity:0}${q(.45)}{opacity:1}${q(T-.45)}{opacity:1}${q(T)}{opacity:0}100%{opacity:0}}`;document.head.appendChild(s)}
 if(!document.getElementById('pcaGCss')){const s=document.createElement('style');s.id='pcaGCss';s.textContent='.pcaG{position:relative;min-height:4.2em}.pcaG>span{position:absolute;left:0;right:0;top:0;opacity:0;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:backwards}.pcaG small{display:block;font-size:.66em;font-weight:600;color:#ffb27a;margin-bottom:.15em}@media (orientation:portrait){.pcaG{min-height:5.6em}}#rPrep .pcaG{margin-top:16px;font:600 15px/1.4 var(--body);min-height:5.4em}#rPrep .pcaG small{color:inherit;opacity:.7;font-size:13px}';document.head.appendChild(s)}
 const d=document.createElement('div');d.className='pcaG';d.setAttribute('aria-hidden','true');L.forEach((l,i)=>{const e=document.createElement('span');e.style.animationName=id;e.style.animationDuration=n*T+'s';e.style.animationDelay=i*T+'s';
  if(l[0]){const m=document.createElement('small');m.textContent=l[0];e.appendChild(m)}e.appendChild(document.createTextNode(l[1]));d.appendChild(e)});return d}
// zonas que el juego va a tener montadas alrededor (las mismas distancias que gestionarZonas); 'fallo' no cuenta, se reintenta jugando
function pcaZonas(){const G=window.LITE&&window.GAMA_BAJA;if(INTRO.on)return ZMETA.zonas.filter(z=>ZEST[z.id]!=='fallo'&&zonaDist(z,88,18)<(G?4:9));const c=MODO==='heli'?(G?6:11):G?4:9;return ZMETA.zonas.filter(z=>ZEST[z.id]!=='fallo'&&zonaDist(z,P.x,P.y)<c)}
const pcaPiezas=()=>{let n=0;scene.traverse(o=>{if(o.isMesh)n++});return n};
// obras que se hacen a trozos y no cambian la escena hasta el final (tejados y detalles del centro, puerto, Gran Vía)
function pcaObras(){let n=TRZ.n;for(const f of[()=>CTR.hecha&&!CTR.lista&&!CTR.err,()=>TC.hecha&&!TC.lista&&!TC.err,()=>GVT.hecha&&!GVT.lista&&!GVT.err,()=>PTO.hecha&&!PTO.lista&&!PTO.err,()=>GVE.ini&&!GVE.hecha&&!GVF.car,()=>!window.__ADC_OFF&&ADC.cerca&&!ADC.ok&&!ADC.err])try{if(f())n++}catch(e){}return n}
// imagen por imagen, la cámara mira a todos los lados: primero solo lo de cerca, luego más lejos y al final todo. Tras cada
// lado espera a que la tarjeta gráfica acabe: si se le pide todo de golpe se queda bloqueada, y Chrome la reinicia (pantalla azul)
const pcaGpu=async()=>{try{const q=R.backend&&R.backend.device&&R.backend.device.queue;if(q&&q.onSubmittedWorkDone)await Promise.race([q.onSubmittedWorkDone(),new Promise(r=>setTimeout(r,20000))])}catch(e){}};
async function pcaVuelta(id,casa){const vive=()=>PCA.on&&id===PCA.n,cu=()=>new Promise(r=>requestAnimationFrame(r)),antes=window.__CAMV;await nvfPrepara();const tv=performance.now();try{nadPrepara(pcam.position)}catch(e){console.warn('nadador',e)}try{const L_=casa?[.6,.6]:R.backend&&R.backend.device?[1.2,3.5,10,0]:[0],hf=2*Math.atan(Math.tan(110*Math.PI/360)*Math.max(.4,(cv.clientWidth||1)/(cv.clientHeight||1))),nl=Math.max(3,Math.min(8,Math.ceil(2*Math.PI/(hf*.9)))),V_=[];
  // con la vista muy abierta (110 grados), los lados justos para dar la vuelta entera
  for(const r of L_)for(let k=0;k<nl;k++)V_.push([r,k*2*Math.PI/nl]);for(let j=0;j<V_.length&&vive()&&performance.now()-tv<(casa?6000:L_.length>1?90000:15000);j++){const[r_,a]=V_[j],c=pcam.position;PCA.v=(j+1)/V_.length*8;
  window.__CAMV={p:[c.x,c.y,c.z],l:[c.x+Math.cos(a),c.y-(casa&&j>=nl?1:.1),c.z+Math.sin(a)],f:110,r:r_};const f0=PCA.f;let n=0;while(vive()&&PCA.f<f0+2&&n++<200)await cu();if(L_.length>1){if(window.__CMG)await __CMG.espera(casa?2500:30000);await pcaGpu()}}}finally{window.__CAMV=antes||null;try{nadPreparado()}catch(e){}}
 // las sombras fijas se hicieron cuando aún faltaban piezas por preparar: otra vez
 if(window.__CMG&&__CMG.n&&R.shadowMap.enabled){R.shadowMap.needsUpdate=true;if(window.__SUNF)__SUNF.shadow.needsUpdate=true}
 if(casa&&window.__CMG)await __CMG.espera(8000);await pcaGpu()}
function pcaAbre(rep){if(PCA.off||PCA.on||RACE.on||REP.on)return false;if(window.__RAP)__RAP.fin();PCA.rep=!!rep;PCA.intro=false;PCA.v=0;PCA.ob=0;PCA.on=true;PCA.mudo=true;PCA.f=0;PCA.d=null;const id=++PCA.n,t0=performance.now();
 if(!document.getElementById('pcaCss')){const s=document.createElement('style');s.id='pcaCss';s.textContent=`
#pca{position:fixed;inset:0;z-index:99990;overflow:hidden;background:#0b1020;color:#fff;opacity:1;transition:opacity .9s ease;touch-action:none;user-select:none;cursor:default}
#pca.fuera{opacity:0;pointer-events:none}
#pca .f{position:absolute;inset:0;background:url(img/carga.jpg?3) 62% 50%/cover no-repeat;transform-origin:60% 45%;animation:pcaZ 60s ease-out both}
#pca .v{position:absolute;inset:0;background:linear-gradient(75deg,rgba(12,8,24,.72) 0,rgba(12,8,24,.25) 38%,transparent 55%),linear-gradient(0deg,rgba(12,8,24,.85) 0,rgba(12,8,24,.35) 22%,transparent 42%)}
@media (orientation:portrait){#pca .f{background-position:69% 50%}#pca .v{background:linear-gradient(0deg,rgba(12,8,24,.95) 0,rgba(12,8,24,.75) 24%,transparent 48%)}}
#pca .c{position:absolute;left:0;right:0;bottom:0;padding:0 max(6vw,env(safe-area-inset-right)) max(7vh,env(safe-area-inset-bottom)) max(6vw,env(safe-area-inset-left))}
#pca .t{font:400 clamp(44px,8.2vw,112px)/.95 "Russo One","Arial Black",Impact,system-ui,sans-serif;text-shadow:0 4px 30px rgba(0,0,0,.5)}
#pca .x{min-height:2.7em;margin:clamp(8px,2vh,20px) 0;max-width:34em;font:600 clamp(17px,2.1vw,27px)/1.35 "IBM Plex Sans",system-ui,sans-serif;text-shadow:0 2px 12px rgba(0,0,0,.7);transition:opacity .3s}
#pca .b{display:flex;align-items:center;gap:16px;transition:opacity .3s}
#pca .b div{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden}
#pca .b i{display:block;height:100%;width:100%;background:#ff6a3d;transform:scaleX(0);transform-origin:0 50%;transition:transform .4s}
#pca .b b{font:600 17px "IBM Plex Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;min-width:3em;text-align:right}
#pca.fin .b{opacity:0}
body.pca #iGo{z-index:99991!important}
#pca .c{animation:pcaC .5s 1.35s both}/* cuando se va el «¡ARRANCA!» */
@keyframes pcaC{from{opacity:0}to{opacity:1}}
@keyframes pcaZ{from{transform:scale(1)}to{transform:scale(1.07)}}
@media (prefers-reduced-motion:reduce){#pca .f{animation:none}}`;document.head.appendChild(s)}
 const el=document.createElement('div');el.id='pca';el.innerHTML='<div class="f"'+(rep?' style="background-image:url(portada_navidad.jpg);background-position:46% 100%"':'')+'></div><div class="v"></div><div class="c"><div class="t">'+(rep?'NAVIDAD EN VIGO':'GT VIGO')+'</div><div class="x" role="status"></div><div class="b"><div><i></i></div><b>0%</b></div></div>';
 document.body.appendChild(el);document.body.classList.add('pca');
 const X=el.querySelector('.x'),barra=el.querySelector('i'),num=el.querySelector('.b b');
 const pon=(t,f)=>{X.style.opacity=0;setTimeout(()=>{if(el.isConnected){X.textContent=t;X.style.opacity=1;if(f)requestAnimationFrame(()=>requestAnimationFrame(f))}},300)};
 // una frase de carga y después, por turnos, consejos y curiosidades
 let tF=0;const frase=()=>{if(PCA.acaba||id!==PCA.n)return;X.replaceChildren(rep?pcaGira(PCA.navCon,PCA.datos,pcaBaraja(PCA.nav)[0]):pcaGira(matchMedia('(pointer:coarse)').matches?PCA.consejos:PCA.consejos.concat(PCA.teclas),PCA.datos,pcaBaraja(PCA.carga)[0]))};PCA.acaba=false;frase();
 // imagen seguida: tiempo desde el último parón
 let tp=t0,ult=t0,med=0;const cuadro=()=>{if(!PCA.on||id!==PCA.n)return;const n=performance.now(),d=n-ult;ult=n;med=med?med*.9+d*.1:d;if(d>Math.max(120,med*2.2))tp=n;requestAnimationFrame(cuadro)};requestAnimationFrame(cuadro);
 let p=0,qM=1,tM=0,tD=0,nZ=0,fase=1,nP=-1,tP=0,tE=0,vuelta=0,av='',tA=t0,tv2=0,ps=0,oc=[];
 const acaba=ya=>{PCA.mudo=false;PCA.acaba=true;clearTimeout(tF);barra.style.transform='scaleX(1)';num.textContent='100%';el.classList.add('fin');
  const casa=!rep&&!!CHA.S;PCA.ms=Math.round(performance.now()-t0);
  pon(rep?PCA.finNav:casa?PCA.finCasa:PCA.fin,()=>setTimeout(()=>{PCA.on=false;if(ya)__RAP.empieza();document.body.classList.remove('pca');el.classList.add('fuera');setTimeout(()=>el.remove(),1000);
   if(rep){REP.pcaHecha=true;if(INTRO.on){aviso((REP.spec&&REP.spec.t!=='sleigh'?'👑 '+REP.spec.corto:'🎅 Papá Noel')+' llega a Vigo',2.4,'cuenta');setTimeout(()=>{if(INTRO.on&&!INTRO.anim)mostrar('◀ ▶ guía a los renos · ⤒ Q / ⤓ Z altura · recoge los regalos que flotan sobre la ría')},2500)}}
   // el aviso de los controles, que salía mientras cargaba
   if(casa)setTimeout(()=>{if(CHA.S&&CHA.S.f===1)chaDi((document.body.classList.contains('pad')?'Joystick':matchMedia('(pointer:coarse)').matches?'▲ ▼ ◀ ▶':'Flechas o WASD')+' para andar · baja las escaleras: el coche está en el garaje',5)},900)},rep?2000:ya?500:900))};
 const paso=()=>{if(id!==PCA.n||!PCA.on)return;const n=performance.now();
  if(ps)oc.push([n,Math.max(0,n-ps-210)]);ps=n;while(oc.length&&n-oc[0][0]>2500)oc.shift();PCA.oc=n-t0<4000?1:Math.min(1,oc.reduce((q,o)=>q+o[1],0)/2500);
  // si se abre una carrera o se vuelve al menú, fuera
  if(RACE.on||(rep?!REP.on&&!REP.cargando:REP.on||(n-t0>1000&&!document.getElementById('selz').hidden))){PCA.on=false;PCA.acaba=true;clearTimeout(tF);document.body.classList.remove('pca');el.remove();return}
  const lo=document.getElementById('load'),mont=!primera&&lo.hidden;let q;
  if(!mont){const z=Object.keys(ZEST).find(i=>typeof ZEST[i]==='string'),d=z?dlPct(z):null;q=d==null?.03:d/100*.5;
   if(d===100)q=.5+.1*(1-Math.exp(-(n-(tD=tD||n))/9000));
   if(/^(No se pudo|Error)/.test(lo.textContent)&&!lo.hidden){clearTimeout(tF);X.textContent=lo.textContent;tF=setTimeout(frase,4000)}}
  // empezando en la casa: dentro en cuanto se puede andar por ella (si en 20 s no se puede, como siempre)
  else if(!rep&&window.__RAP&&__RAP.casa()&&(vuelta||n-(tM=tM||n)<20000)){if(!vuelta&&__RAP.lista()){vuelta=1;__RAP.vu=true;PCA.tl=Math.round(n-t0);PCA.mudo=false;pcaVuelta(id,true).catch(e=>console.warn('vuelta',e)).then(()=>{vuelta=2})}
   PCA.d={fase:vuelta?4:1,casa:1,ms:Math.round(n-tM)};if(vuelta===2){acaba(true);return}q=vuelta?.8+.19*(PCA.v||0)/8:.6+.2*(1-Math.exp(-(n-tM)/2500))}
  else{tM=tM||n;const juega=rep?REP.on&&!REP.cargando:driving||(n-tM>8000);try{gestionarZonas(9)}catch(e){}
   const Z=pcaZonas(),falta=Z.filter(z=>!ZEST[z.id]||typeof ZEST[z.id]==='string').length,col_=SUBE.cola.length+BVHQ.length,cola=!rep&&col_<4?0:col_;nZ=Math.max(nZ,falta);qM=Math.max(qM,cola);
   const quieto=n-ult>120?0:n-tp;
   if(!juega||falta||cola){fase=falta?1:2;nP=-1;tE=0;if(vuelta<(rep?2:1))PCA.mudo=true}
   else if(!vuelta){fase=3;tE=tE||n;if(n-tP>700){tP=n;const c=pcaPiezas();if(c!==nP){nP=c;PCA.tq=n}}
    const ob=pcaObras();if(ob)PCA.tq=n;PCA.ob=ob;if((n-PCA.tq>4200)||n-tE>60000||(!rep&&!ob&&n-tE>2500&&PCA.oc<.2)){vuelta=1;PCA.mudo=false;pcaVuelta(id).then(async()=>{if(rep&&PCA.intro&&id===PCA.n){PCA.intro=false;introInicio();const f0=PCA.f,tq=performance.now();while(PCA.on&&PCA.f<f0+3&&performance.now()-tq<8000)await new Promise(r=>setTimeout(r,30));await pcaVuelta(id)}vuelta=2;tv2=tp=performance.now()})}}
   else fase=4;
   const ac=(PCA.ob||0)+'|'+(TC.quedan||0)+'|'+falta+'|'+cola+'|'+fase+'|'+nP+'|'+(PCA.v||0)+'|'+(window.__CMG?__CMG.n:0)+'|'+Object.values(ZEST).filter(v=>v==='cargando').length;if(ac!==av){av=ac;tA=n}
   // hueco de cada zona: avanza poco a poco mientras se monta
   const zq=nZ?(nZ-falta+(falta?.8*(1-Math.exp(-(n-tA)/12000)):0))/nZ:1;
   q=fase===1?.45+.35*zq:fase===2?.8+.08*(1-cola/qM):fase===3?.88+.05*Math.min(1,(n-tE)/6000):.93+.06*(vuelta<2?(PCA.v||0)/9:1);
   PCA.d={fase,falta,cola,obras:PCA.ob||0,piezas:nP,quieto:Math.round(quieto),ms:Math.round(n-tM)};
   if((fase===4&&vuelta===2&&(quieto>(rep?1200:500)||(!rep&&n-tv2>2500)))||(vuelta===2&&n-tA>12000)||n-tA>PCA.ATASCO||n-tM>PCA.MAXI){acaba();return}}
  p=Math.max(p,Math.min(.99,q));barra.style.transform='scaleX('+p+')';num.textContent=Math.round(p*100)+'%';setTimeout(paso,200)};paso();return true}
// la carga de la carrera también las lleva
{const v=document.getElementById('rPrep'),r=v&&v.firstElementChild;if(r)new MutationObserver(()=>{const g=r.querySelector('.pcaG');if(g)g.remove();
 if(v.hidden)return;const rep=!!REP.cargando,h=r.querySelector('h3'),q=r.querySelector('p');
 if(h&&q){h.textContent=rep?'🎁 Preparando el reparto':'🏁 Preparando el circuito';q.textContent=rep?'Cargando las calles para que el reparto vaya sin tirones':'Cargando las calles de la Gran Vía a Samil para que la carrera vaya sin tirones'}
 r.appendChild(pcaGira(rep?[]:matchMedia('(pointer:coarse)').matches?PCA.carrera.filter(t=>!/pulsa /i.test(t)):PCA.carrera,PCA.datos))}).observe(v,{attributes:true,attributeFilter:['hidden']})}
if(!PCA.off){for(const i of['selzJugar','selzMap']){const b=document.getElementById(i);if(b)b.addEventListener('click',()=>setTimeout(()=>{if(document.getElementById('selz').hidden)pcaAbre()},0))}
 for(const t of['keydown','keypress'])addEventListener(t,e=>{if(PCA.on&&!/^F\d+$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation()}},true)}
// ---------- fin de pantallacarga.js
