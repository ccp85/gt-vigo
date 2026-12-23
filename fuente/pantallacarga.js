// ---------- Pantalla de carga (pantallacarga.js) ----------
// Desde que se pulsa JUGAR (o se elige sitio en el mapa) hasta que el muñeco se puede mover: título, frases de carga alternadas con
// consejos y curiosidades, y porcentaje real. Tapa el juego hasta que de verdad se puede jugar, en cuatro fases:
//  1 zonas: montadas TODAS las que el juego carga alrededor (el mismo radio que gestionarZonas), no solo la de donde estás;
//  2 colas: fachadas y colisiones de esas zonas, vacías del todo;
//  3 montaje: los módulos que se montan solos con temporizador (chalet, plazas, tejados…) han terminado: la escena deja de crecer;
//  4 vuelta: la cámara gira en redondo, tapada, para que la tarjeta gráfica prepare ya todos los materiales, y la imagen va seguida.
// En las fases 1 a 3 casi no se dibuja (PCA.mudo) y las colas trabajan con más tiempo por paso: así carga antes.
// Mientras tapa, las teclas no llegan al juego. Las frases se cambian aquí abajo. Fondo: img/carga.jpg.
// ?pantallacarga=0 (o window.__PCA_OFF) la quita. Estado en window.__PCA.
const PCA={on:false,n:0,off:/[?&]pantallacarga=0/.test(location.search)||!!window.__PCA_OFF||!!window.SOLO_CARRERA,
 carga:['Encendiendo las farolas…','Llenando la ría de agua…','Colocando las Cíes en su sitio…','Aparcando coches en cuesta…','Tensando los cables de Rande…','Despertando a las gaviotas…','Buscando las llaves del coche…','Poniendo en hora los semáforos…','Subiendo al Monte do Castro…'],
 datos:['Tienes coches y una moto en el garaje. Elige bien.','Abre el GPS para encontrar misiones y minijuegos.','Julio Verne trajo el Nautilus a la ría de Vigo en «20.000 leguas de viaje submarino».','En 1702 hubo una gran batalla naval en Rande. Dicen que aún queda oro en el fondo.','A Vigo la llaman la ciudad olívica por el olivo de su escudo.','La ría llega más allá de Rande: cruza el puente y sigue conduciendo.'],
 teclas:['Pulsa C para cambiar de cámara.','Pulsa H para tocar el claxon.','Pulsa M para cambiar de emisora en la radio del coche.'],
 finCasa:'Bienvenido a casa. Vigo te espera.',fin:'Vigo te espera.',
 ATASCO:90000,MAXI:360000};// salidas de emergencia: sin ningún avance en ese tiempo, o tope total
window.__PCA=PCA;
function pcaBaraja(l){l=l.slice();for(let i=l.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]]}return l}
// zonas que el juego va a tener montadas alrededor (las mismas distancias que gestionarZonas); 'fallo' no cuenta, se reintenta jugando
function pcaZonas(){const G=window.LITE&&window.GAMA_BAJA,c=MODO==='heli'?(G?6:11):G?4:9;return ZMETA.zonas.filter(z=>ZEST[z.id]!=='fallo'&&zonaDist(z,P.x,P.y)<c)}
const pcaPiezas=()=>{let n=0;scene.traverse(o=>{if(o.isMesh)n++});return n};
// obras que se hacen a trozos y no cambian la escena hasta el final (tejados y detalles del centro, puerto, Gran Vía)
function pcaObras(){let n=0;for(const f of[()=>CTR.hecha&&!CTR.lista&&!CTR.err,()=>TC.hecha&&!TC.lista&&!TC.err,()=>GVT.hecha&&!GVT.lista&&!GVT.err,()=>PTO.hecha&&!PTO.lista&&!PTO.err,()=>GVE.ini&&!GVE.hecha&&!GVF.car,()=>!window.__ADC_OFF&&ADC.cerca&&!ADC.ok&&!ADC.err])try{if(f())n++}catch(e){}return n}
// imagen por imagen, la cámara mira a 8 lados y arriba/abajo; al final espera a que la tarjeta gráfica acabe
async function pcaVuelta(id){const vive=()=>PCA.on&&id===PCA.n,cu=()=>new Promise(r=>requestAnimationFrame(r)),antes=window.__CAMV,tv=performance.now();try{nadPrepara(pcam.position)}catch(e){console.warn('nadador',e)}try{for(let k=0;k<8&&vive()&&performance.now()-tv<15000;k++){const a=k*Math.PI/4,c=pcam.position;PCA.v=k+1;
  window.__CAMV={p:[c.x,c.y,c.z],l:[c.x+Math.cos(a),c.y+(k%2?-.25:.05),c.z+Math.sin(a)],f:75};const f0=PCA.f;let n=0;while(vive()&&PCA.f<f0+2&&n++<200)await cu()}}finally{window.__CAMV=antes||null;try{nadPreparado()}catch(e){}}
 try{const q=R.backend&&R.backend.device&&R.backend.device.queue;if(q&&q.onSubmittedWorkDone)await Promise.race([q.onSubmittedWorkDone(),new Promise(r=>setTimeout(r,20000))])}catch(e){}}
function pcaAbre(){if(PCA.off||PCA.on||RACE.on||REP.on)return;PCA.on=true;PCA.mudo=true;PCA.f=0;PCA.d=null;const id=++PCA.n,t0=performance.now();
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
 const el=document.createElement('div');el.id='pca';el.innerHTML='<div class="f"></div><div class="v"></div><div class="c"><div class="t">GT VIGO</div><div class="x" role="status"></div><div class="b"><div><i></i></div><b>0%</b></div></div>';
 document.body.appendChild(el);document.body.classList.add('pca');
 const X=el.querySelector('.x'),barra=el.querySelector('i'),num=el.querySelector('.b b');
 const pon=(t,f)=>{X.style.opacity=0;setTimeout(()=>{if(el.isConnected){X.textContent=t;X.style.opacity=1;if(f)requestAnimationFrame(()=>requestAnimationFrame(f))}},300)};
 // frase de carga, consejo o curiosidad, frase de carga…
 const A=pcaBaraja(PCA.carga),B=pcaBaraja(matchMedia('(pointer:coarse)').matches?PCA.datos:PCA.datos.concat(PCA.teclas));let k=0,tF=0;
 const frase=()=>{if(PCA.acaba||id!==PCA.n)return;const d=k%2,l=d?B:A;pon(l[(k>>1)%l.length]);k++;tF=setTimeout(frase,d?5200:2800)};PCA.acaba=false;tF=setTimeout(frase,1100);
 // imagen seguida: tiempo desde el último parón
 let tp=t0,ult=t0,med=0;const cuadro=()=>{if(!PCA.on||id!==PCA.n)return;const n=performance.now(),d=n-ult;ult=n;med=med?med*.9+d*.1:d;if(d>Math.max(120,med*2.2))tp=n;requestAnimationFrame(cuadro)};requestAnimationFrame(cuadro);
 let p=0,qM=1,tM=0,tD=0,nZ=0,fase=1,nP=-1,tP=0,tE=0,vuelta=0,av='',tA=t0;
 const acaba=()=>{PCA.mudo=false;PCA.acaba=true;clearTimeout(tF);barra.style.transform='scaleX(1)';num.textContent='100%';el.classList.add('fin');
  const casa=!!CHA.S;PCA.ms=Math.round(performance.now()-t0);
  pon(casa?PCA.finCasa:PCA.fin,()=>setTimeout(()=>{PCA.on=false;document.body.classList.remove('pca');el.classList.add('fuera');setTimeout(()=>el.remove(),1000);
   // el aviso de los controles, que salía mientras cargaba
   if(casa)setTimeout(()=>{if(CHA.S&&CHA.S.f===1)chaDi((document.body.classList.contains('pad')?'Joystick':matchMedia('(pointer:coarse)').matches?'▲ ▼ ◀ ▶':'Flechas o WASD')+' para andar · baja las escaleras: el coche está en el garaje',5)},900)},2000))};
 const paso=()=>{if(id!==PCA.n||!PCA.on)return;const n=performance.now();
  // si se abre una carrera o se vuelve al menú, fuera
  if(RACE.on||REP.on||(n-t0>1000&&!document.getElementById('selz').hidden)){PCA.on=false;PCA.acaba=true;clearTimeout(tF);document.body.classList.remove('pca');el.remove();return}
  const lo=document.getElementById('load'),mont=!primera&&lo.hidden;let q;
  if(!mont){const z=Object.keys(ZEST).find(i=>typeof ZEST[i]==='string'),d=z?dlPct(z):null;q=d==null?.03:d/100*.5;
   if(d===100)q=.5+.1*(1-Math.exp(-(n-(tD=tD||n))/9000));
   if(/^(No se pudo|Error)/.test(lo.textContent)&&!lo.hidden){clearTimeout(tF);X.textContent=lo.textContent;tF=setTimeout(frase,4000)}}
  else{tM=tM||n;const juega=driving||(n-tM>8000);try{gestionarZonas(9)}catch(e){}
   const Z=pcaZonas(),falta=Z.filter(z=>!ZEST[z.id]||typeof ZEST[z.id]==='string').length,cola=SUBE.cola.length+BVHQ.length;nZ=Math.max(nZ,falta);qM=Math.max(qM,cola);
   const quieto=n-ult>120?0:n-tp;
   if(!juega||falta||cola){fase=falta?1:2;nP=-1;tE=0;if(vuelta<2)PCA.mudo=true}
   else if(!vuelta){fase=3;tE=tE||n;if(n-tP>700){tP=n;const c=pcaPiezas();if(c!==nP){nP=c;PCA.tq=n}}
    const ob=pcaObras();if(ob)PCA.tq=n;PCA.ob=ob;if((n-PCA.tq>4200)||n-tE>60000){vuelta=1;PCA.mudo=false;pcaVuelta(id).then(()=>{vuelta=2;tp=performance.now()})}}
   else fase=4;
   const ac=(PCA.ob||0)+'|'+(TC.quedan||0)+'|'+falta+'|'+cola+'|'+fase+'|'+nP+'|'+(PCA.v||0)+'|'+Object.values(ZEST).filter(v=>v==='cargando').length;if(ac!==av){av=ac;tA=n}
   // hueco de cada zona: avanza poco a poco mientras se monta
   const zq=nZ?(nZ-falta+(falta?.8*(1-Math.exp(-(n-tA)/12000)):0))/nZ:1;
   q=fase===1?.45+.35*zq:fase===2?.8+.08*(1-cola/qM):fase===3?.88+.05*Math.min(1,(n-tE)/6000):.93+.06*(vuelta<2?(PCA.v||0)/9:1);
   PCA.d={fase,falta,cola,obras:PCA.ob||0,piezas:nP,quieto:Math.round(quieto),ms:Math.round(n-tM)};
   if((fase===4&&vuelta===2&&quieto>1200)||(vuelta===2&&n-tA>12000)||n-tA>PCA.ATASCO||n-tM>PCA.MAXI){acaba();return}}
  p=Math.max(p,Math.min(.99,q));barra.style.transform='scaleX('+p+')';num.textContent=Math.round(p*100)+'%';setTimeout(paso,200)};paso()}
if(!PCA.off){for(const i of['selzJugar','selzMap']){const b=document.getElementById(i);if(b)b.addEventListener('click',()=>setTimeout(()=>{if(document.getElementById('selz').hidden)pcaAbre()},0))}
 for(const t of['keydown','keypress'])addEventListener(t,e=>{if(PCA.on&&!/^F\d+$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation()}},true)}
// ---------- fin de pantallacarga.js
