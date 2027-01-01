// ---------- Entrar enseguida: primero la casa, luego la ciudad (entradarapida.js, ene 2027) ----------
// La partida empieza en el dormitorio del chalet, así que no hace falta esperar a que esté montado todo el centro. Con JUGAR, la pantalla
// de carga se quita en cuanto están el terreno y la casa, y el resto se monta mientras se anda por ella:
//  · las colas de montaje trabajan lo que sobra de cada imagen (RAP.ms), no un tiempo fijo cada una;
//  · las obras de tzMonta() van de la más cercana a la más lejana (RAP_P: dónde está cada una), no por orden de llegada;
//  · las piezas que se dibujan por primera vez entran poco a poco (RAP.LIM ms por imagen) y sus materiales se preparan aparte: la ciudad
//    va apareciendo, en vez de parar la imagen;
//  · el portalón de la parcela no se abre hasta que el barrio está montado (RAP.cerrada), como mucho RAP.TOPE ms. Por la casa, el jardín y
//    el garaje se anda desde el principio.
// Solo con JUGAR y el motor WebGPU (index y gpu). Continuar, los minijuegos, el mapa y Navidad cargan como siempre.
// ?entrada=0 deja la carga de antes. Estado en window.__RAP.
const RAP={puede:!window.LITE&&!window.SOLO_CARRERA&&!PCA.off&&!CHA.off&&!!(R.backend&&R.backend.isWebGPUBackend)&&!/[?&]entrada=0/.test(location.search),
 on:false,vu:false,get act(){return this.on||this.vu&&PCA.on},gob:false,cerrada:false,tf:0,t0:0,LIM:5,TOPE:60000,nuevas:0,salt:0,quieto:0};window.__RAP=RAP;
// dónde está cada obra de tzMonta (por el principio de su función). Una obra nueva que no esté aquí cuenta como a 9 u (~570 m).
const RAP_P={cst:[87,27.9],c1:[86,27.7],c2:[86,25.2],c3:[84.5,28.2],c4:[88.5,28.7],eli:[92.1,26.7],eint:[92.1,26.7],pze:[93.7,30.1],ecu:[92.4,23.6],vzf:[90,24.5],pdr:[90,26],gvf:[91.5,31],gve:[89,38],gvs:[94.7,27.5],gvT:[95.9,25.4],
 rampaGV:[93.5,28],gven:[96.5,23.5],gvno:[96.7,23.4],gvu:[97,22.6],cin:[96.7,25.6],xus:[96.6,29],pan:[84.5,22],ss:[85.6,20.9],bb:[82.2,19.9],psol:[87.1,17.9],pgb:[89.7,17.9],casaArtes:[90.3,17.8],cv:[86.5,15.5],ccv:[86.5,15.8],
 ctr:[90.1,19.6],tc:[90.1,19.6],cnv:[88.3,12.4],nau:[90.6,12.9],pam:[78,46.2],'bmrCrea(CTD)':[78.5,31],'bmrCrea(BNV)':[77.3,31.4],'bmrCrea()':[76,27],'bmrCrea(TRV)':[78.4,47.9],'bmrCrea(TLZ)':[66,41],'bmrCrea(BMO)':[63,39],fx:[85.3,47.9],srd:[102.7,49],cas:[82.5,52.4],paz:[83,55],bld:[69.6,59.6],hal:[102,18.6],pto:[95,17],pesq:[78,17],coia:[64,52],cbi:[61,50.5]};
const rapSitio=k=>RAP_P[k]||RAP_P[(/^(gvTejados|rampaGV|casaArtes)/.exec(k)||[])[1]==='gvTejados'?'gvT':(/^(rampaGV|casaArtes)/.exec(k)||/^([a-z0-9]+?)(?:Crea|Plaza|Bulevar|Calle|Oculta)\b/.exec(k)||[])[1]];
// ¿se va a empezar en la casa?
RAP.casa=()=>RAP.puede&&!PCA.rep&&!!CHA.ini&&START===CHA.ini&&!CHA.err&&!RACE.on&&!REP.on;
// ¿ya se puede? el protagonista en el dormitorio y el terreno de alrededor con sus búsquedas rápidas
RAP.lista=()=>!!(driving&&CHA.G&&CHA.S)&&!BVHQ.some(o=>o.userData.suelo);
// las demás zonas esperan a que se haya entrado: montar una ocupa el ordenador varios segundos
RAP.deja=async id=>{const t=performance.now();while(id!=='centro'&&PCA.on&&RAP.casa()&&!RAP.on&&performance.now()-t<40000)await new Promise(r=>setTimeout(r,100))};
// y las obras también (en la vuelta de cámara solo estorban)
RAP.turno=async()=>{const t=performance.now();while(PCA.on&&RAP.casa()&&!RAP.on&&(RAP.vu||performance.now()-t<20000))await new Promise(r=>setTimeout(r,40))};
// ms que puede trabajar ahora una cola: lo que queda hasta RAP.tf+lim, contando desde que acabó la última imagen
RAP.ms=()=>{if(!RAP.on)return 3;const lim=CHA.S?15:9;return Math.max(2,lim-(performance.now()-RAP.tf))};
{const f=()=>{if(!RAP.on)return;setTimeout(()=>{RAP.tf=performance.now()},0);requestAnimationFrame(f)};RAP.marca=()=>requestAnimationFrame(f)}
// cuál de las obras en espera va ahora: la más cercana (a saltos de 1 u: las del mismo sitio siguen en su orden)
RAP.elige=L=>{let b=0,bd=1e9;L.forEach((q,i)=>{const p=rapSitio(q.k),d=p?Math.floor(Math.hypot(p[0]-P.x,p[1]-P.y)):9;if(d<bd){bd=d;b=i}});return b};
// se ha quitado la pantalla: a montar el resto
RAP.empieza=()=>{RAP.on=RAP.gob=true;RAP.cerrada=true;RAP.t0=RAP.tf=performance.now();RAP.quieto=0;RAP.marca();try{gestionarZonas(99)}catch(e){}RAP.rev=setInterval(rapRevisa,500)};
function rapRevisa(){const t=performance.now()-RAP.t0,cx=chaX(17),cz=chaZ(14);if(!driving||RACE.on||REP.on){rapFin();return}
 if(RAP.cerrada){const z=ZEST.puerto,falta=!z||typeof z==='string',cola=SUBE.cola.some(o=>{const c=o.userData.bc;return c&&Math.hypot(c.x-cx,c.z-cz)<2}),
   barrio=!window.__ADC_OFF&&!ADC.ok&&!ADC.err,monte=TRZ.L.some(q=>{const p=rapSitio(q.k);return p&&Math.hypot(p[0]-cx,p[1]-cz)<2});
  RAP.falta={zona:falta,cola,barrio,monte};if(t>4000&&!falta&&!cola&&!barrio&&!monte||t>RAP.TOPE){RAP.cerrada=false;RAP.msCalle=Math.round(t);if(RAP.avisado)mostrar('El portalón ya se abre')}
  else if(CHA.S&&CHA.S.f===0||MODO==='coche'){const u=chaU(P.x),v=chaV(P.y);if(u>27&&v>1&&v<15&&performance.now()-(RAP.ta||0)>6000){RAP.ta=performance.now();RAP.avisado=true;mostrar('El portalón se abre en un momento…');avisoT=3}}}
 // todo montado: las colas vuelven a su ritmo de siempre
 const libre=!RAP.cerrada&&!TRZ.n&&!SUBE.cola.length&&!BVHQ.length&&!pcaZonas().some(z=>!ZEST[z.id]||typeof ZEST[z.id]==='string')&&!pcaObras();RAP.quieto=libre?RAP.quieto+1:0;if(RAP.quieto>10||t>300000)rapFin()}
function rapFin(){clearInterval(RAP.rev);if(RAP.on)RAP.msTodo=Math.round(performance.now()-RAP.t0);RAP.on=RAP.cerrada=false}RAP.fin=rapFin;
// en coche, el portalón cerrado no se atraviesa (a pie lo hace chaChoca) ni cuenta como atasco (el juego sacaría el coche a la calle)
RAP.frena=(u,v)=>{if(!RAP.cerrada||MODO!=='coche'||u<=30.4||u>34||v<1||v>15)return;P.x=chaX(30.4);P.stuck=P.chkT=0;if(P.v*Math.cos(P.a)>0)P.v=0};
// piezas nuevas: preparar cada una cuesta un rato la primera vez que se dibuja (en la pantalla, en cada sombra y en el reflejo). Pasado el
// tope de la imagen, el resto espera a las siguientes. Las sombras que se guardan se rehacen cuando entra algo que faltaba.
if(RAP.puede){const f=R.renderObject,V=new WeakMap();let g=0,gs=0,n0=-1,ts=0;
 const sombra=()=>{const n=performance.now();if(n-ts<700)return;ts=n;R.shadowMap.needsUpdate=true;if(window.__SUNF)__SUNF.shadow.needsUpdate=true};
 R.renderObject=function(o,sc,c,ge,m,...r){if(!(RAP.gob||RAP.vu)||RACE.on||REP.on||o.isQuadMesh||sc!==scene)return f.call(this,o,sc,c,ge,m,...r);
  const x=this._currentRenderContext;let s=V.get(o);if(!s)V.set(o,s=new Map());const k=x?x.id:0;if(s.get(k)===m||PCA.on){s.set(k,m);return f.call(this,o,sc,c,ge,m,...r)}
  const fr=RAP.nf;if(fr!==n0){n0=fr;g=gs=0;if(RAP.pend){RAP.pend=false;sombra()}}
  if(s.has(k)||Array.isArray(o.material)){s.set(k,m);return f.call(this,o,sc,c,ge,m,...r)}
  // lo que va con el protagonista (él, su coche, la casa) no espera; y las sombras y reflejos tienen su tope aparte, para que no retrasen la pantalla
  const e=o.matrixWorld.elements,pant=c===pcam,mio=o.userData.cha||Math.abs(e[12]-P.x)<.5&&Math.abs(e[14]-P.y)<.5;
  if(!mio&&(pant?g>RAP.LIM:gs>RAP.LIM*.4)){RAP.salt++;if(!pant)RAP.pend=true;return}
  const t=performance.now();try{return f.call(this,o,sc,c,ge,m,...r)}finally{s.set(k,m);RAP.nuevas++;if(pant)g+=performance.now()-t;else gs+=performance.now()-t}};
 RAP.nf=0;const sl=R.setAnimationLoop.bind(R);R.setAnimationLoop=q=>sl(q&&((...a)=>{RAP.nf++;return q(...a)}))}
// ---------- fin de entradarapida.js
