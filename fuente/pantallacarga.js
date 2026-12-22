// ---------- Pantalla de carga (pantallacarga.js) ----------
// Desde que se pulsa JUGAR (o se elige sitio en el mapa) hasta que el muñeco se puede mover: título, frases de carga alternadas con
// consejos y curiosidades, y porcentaje real. Tapa el juego hasta que la zona está montada, las colas de preparación están vacías y
// la imagen va seguida; entonces sale la frase final y se abre el fundido. Mientras tapa, las colas trabajan con más tiempo por paso
// y las teclas no llegan al juego. Las frases se cambian aquí abajo. Fondo: img/carga.jpg.
// ?pantallacarga=0 (o window.__PCA_OFF) la quita. Estado en window.__PCA.
const PCA={on:false,n:0,off:/[?&]pantallacarga=0/.test(location.search)||!!window.__PCA_OFF||!!window.SOLO_CARRERA,
 carga:['Encendiendo las farolas…','Llenando la ría de agua…','Colocando las Cíes en su sitio…','Aparcando coches en cuesta…','Tensando los cables de Rande…','Despertando a las gaviotas…','Buscando las llaves del coche…','Poniendo en hora los semáforos…','Subiendo al Monte do Castro…'],
 datos:['Tienes coches y una moto en el garaje. Elige bien.','Abre el GPS para encontrar misiones y minijuegos.','Julio Verne trajo el Nautilus a la ría de Vigo en «20.000 leguas de viaje submarino».','En 1702 hubo una gran batalla naval en Rande. Dicen que aún queda oro en el fondo.','A Vigo la llaman la ciudad olívica por el olivo de su escudo.','La ría llega más allá de Rande: cruza el puente y sigue conduciendo.'],
 teclas:['Pulsa C para cambiar de cámara.','Pulsa H para tocar el claxon.','Pulsa M para cambiar de emisora en la radio del coche.'],
 finCasa:'Bienvenido a casa. Vigo te espera.',fin:'Vigo te espera.',
 MAXI:25000};// tope desde que la zona está montada: en un equipo lento se entra igual
window.__PCA=PCA;
function pcaBaraja(l){l=l.slice();for(let i=l.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[l[i],l[j]]=[l[j],l[i]]}return l}
// piezas en cola cerca del jugador (lo lejano sigue preparándose ya jugando, como siempre)
function pcaCerca(l){let c=0;for(const o of l){let b=o.userData.bc;if(!b){try{const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o.updateWorldMatrix(true,false);b=o.userData.bc=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)}catch(e){continue}}if(Math.abs(b.x-P.x)<4&&Math.abs(b.z-P.y)<4)c++}return c}
function pcaAbre(){if(PCA.off||PCA.on||RACE.on||REP.on)return;PCA.on=true;const id=++PCA.n,t0=performance.now();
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
 let p=0,qM=1,tM=0,tD=0;
 const acaba=()=>{PCA.acaba=true;clearTimeout(tF);barra.style.transform='scaleX(1)';num.textContent='100%';el.classList.add('fin');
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
  else{tM=tM||n;const juega=driving||(n-tM>8000);
   const zp=ZMETA.zonas.filter(z=>(ZEST[z.id]==='cola'||ZEST[z.id]==='cargando')&&zonaDist(z,P.x,P.y)<4).length;
   const cola=pcaCerca(SUBE.cola)+pcaCerca(BVHQ);qM=Math.max(qM,cola);
   const quieto=n-ult>120?0:n-tp;q=.6+(juega?.05:0)+.27*(1-cola/qM)*(zp?.5:1)+.07*Math.min(1,quieto/1500);
   PCA.d={juega,zp,cola,quieto:Math.round(quieto),ms:Math.round(n-tM)};
   if((juega&&!zp&&!cola&&quieto>1500&&n-tM>2500&&n-t0>4500)||n-tM>PCA.MAXI){acaba();return}}
  p=Math.max(p,Math.min(.99,q));barra.style.transform='scaleX('+p+')';num.textContent=Math.round(p*100)+'%';setTimeout(paso,200)};paso()}
if(!PCA.off){for(const i of['selzJugar','selzMap']){const b=document.getElementById(i);if(b)b.addEventListener('click',()=>setTimeout(()=>{if(document.getElementById('selz').hidden)pcaAbre()},0))}
 for(const t of['keydown','keypress'])addEventListener(t,e=>{if(PCA.on&&!/^F\d+$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopImmediatePropagation()}},true)}
// ---------- fin de pantallacarga.js
