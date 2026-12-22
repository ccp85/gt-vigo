// ---------- calidad en vivo (calidadviva.js): cambiar 🎨 sin salir de la partida ----------
// Antes cada calidad era otra página y había que recargar. Ahora cada nivel ajusta el motor que ya está en marcha:
// resolución (pr), distancia de dibujado, árboles y gente (q, con mínimo qm), tráfico y peatones (d), hierba y efectos de
// imagen con sombras (post, lo mismo que la tecla G). La calidad automática sigue dentro de los topes de cada nivel.
const CVIVA={baja:{pr:.75,pm:.55,q:.5,qm:.35,d:.6,hierba:0,post:0},media:{pr:1,pm:.6,q:.75,qm:.45,d:.85,hierba:0,post:0},
 alta:{pr:1,pm:.7,q:.9,qm:.5,d:1,hierba:0,post:1},maxima:{pr:1.5,pm:.7,q:1,qm:.5,d:1,hierba:1,post:1}};
const CVIVA_M={baja:{pr:1,p0:.75,pm:.65,q:.5,q0:.3,qm:.25},media:{pr:1.5,p0:1,pm:.75,q:.8,q0:.5,qm:.35},
 alta:{pr:1.5,p0:1.25,pm:.75,q:.9,q0:.8,qm:.4},maxima:{pr:1.5,p0:1.5,pm:.75,q:1,q0:1,qm:.5}};
let CVN=null;
function calidadNivel(c){const T=window.LITE?CVIVA_M:CVIVA;return T[c]||(window.LITE?T[window.GAMA_BAJA?'baja':'media']:T.maxima)}
function calidadPon(c,inicio){
 if(window.LITE&&!inicio)window.GAMA_BAJA=c==='baja';
 CVN=calidadNivel(c);const dpr=devicePixelRatio;PRmax=Math.min(CVN.pr,dpr);
 if(!window.LITE){
  if(!CVN.hierba){if(!window.__HIERBA_OFF){window.__HIERBA_OFF=true;CVIVA.quite=1}}else if(CVIVA.quite){window.__HIERBA_OFF=false;CVIVA.quite=0}
  if(!CVN.post)POST.on=false;
  else if(!inicio&&!POST.fallo){POST.on=true;POST.fijo=false;try{localStorage.removeItem('gtvigo_post')}catch(e){}}}
 prAct=Math.min(CVN.p0||CVN.pr,PRmax);QF=CVN.q0||CVN.q;ftAcc=ftN=0;
 if(!inicio){if(window.__RA){window.__RA.t=performance.now();window.__RA.bloq=0;window.__RA.ok=0}   // unos segundos sin tocar nada tras el cambio
  R.setPixelRatio(prAct);frame();if(typeof densHora==='function')densHora()}
 else if(R.getPixelRatio()>prAct)R.setPixelRatio(prAct)}
calidadPon(window.CALIDAD,true);
window.__calidad=c=>{calidadPon(c,false);window.CALIDAD=c;try{localStorage.setItem('gtvigo_calidad',c)}catch(e){}
 const n={auto:'Auto',baja:'Baja',media:'Media',alta:'Alta',maxima:'Máxima'}[c],b=document.getElementById('bCal');if(b)b.textContent='🎨 '+n;
 if(driving)mostrar('🎨 Calidad: '+n)};
window.__CVN=()=>({nivel:window.CALIDAD,pr:R.getPixelRatio(),prMax:PRmax,qf:QF,post:POST.on,hierba:!window.__HIERBA_OFF,dens:DENS.t});
// ---------- fin de calidadviva.js
