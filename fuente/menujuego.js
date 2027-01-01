// ---------- Menú: entrada directa y partida guardada (menujuego.js) ----------
// GTV_JUEGO.minijuego(id): carga la zona del minijuego, te deja allí y abre su ficha (sin pasar por el GPS).
// GTV_JUEGO.continuar(p): vuelve al último sitio. La partida se guarda sola cada 4 s en localStorage gtvigo_partida {x,y,a,veh,lugar,t}.
const MJD={
 surf:{p:()=>[-25,128],ya:()=>!!sgSpot(),abre:()=>{SG.cerca=true;sgFicha('intro')}},
 basket:{p:()=>[27.25,64.2],ya:()=>!!BKC.G,abre:()=>{BK.cerca=true;bkFicha('intro')}},
 golf:{p:()=>gjDestino(),ya:()=>!!(PEI.golf&&PEI.root&&PEI.root.parent),abre:()=>{GJ.cerca=true;gjFicha('intro')}},
 motos:{p:()=>MR_ENT.slice(),ya:()=>true,abre:()=>{MR.cerca=true;mrFicha('intro')}},
 lagares:{p:()=>LGR_SAL.slice(),ya:()=>{lgrCarga();return !!LGR.D&&GROUND.length>0},abre:()=>{LGR.cerca=true;LGRD.tramo='todo';lgrFicha('intro')}},
 salvamento:{p:()=>[SV_BASE[0]+.25,SV_BASE[1]],ya:()=>GROUND.length>0,abre:()=>{SV.cerca=true;svAlPie();svFicha('intro')}},
 galeones:{p:()=>[89.5,10.83],ya:()=>true,abre:()=>galIr()},
 taxi:{p:()=>[93.72,30.15],ya:()=>true,abre:()=>taxiEmpezar()},
 autoescuela:{p:()=>[93.72,30.15],ya:()=>!!aeSede(),abre:()=>aeElegir()}};
const MJE={n:0,id:null,t:0};window.__MJE=MJE;
const mjSelz=()=>!document.getElementById('selz').hidden;
// arranca por el mismo camino que JUGAR, pero en el sitio pedido
function mjArranca(x,y,a,veh){const j=document.getElementById('selzJugar'),I=window.GTV_INICIO,K=['coche','moto','heli'];if(j.disabled||!I)return false;
 const antes=I.vehiculo;if(veh!==antes)I.sel(K.indexOf(veh),true);
 window.__VOLVER={x,y,a};const o=j.onclick;j.onclick=()=>window.__volverEmpezar(x,y);try{j.click()}finally{j.onclick=o}
 if(veh!==antes)setTimeout(()=>I.sel(K.indexOf(antes),true),60);return true}
function mjEntra(id){const m=MJD[id];if(!m)return;const n=++MJE.n;MJE.id=id;MJE.abierto=false;const[x,y]=m.p();window.__SIN_TUT=true;
 if(!mjArranca(x,y,null,'coche')){window.__SIN_TUT=false;return}
 let t0=0,av=0;const paso=()=>{if(n!==MJE.n)return;
  if(mjSelz()||RACE.on||REP.on){if(performance.now()-tI>1500){MJE.id=null;window.__SIN_TUT=false;return}setTimeout(paso,200);return}
  if(!driving||PCA.on||document.body.classList.contains('cine')){setTimeout(paso,200);return}
  t0=t0||performance.now();const dt=performance.now()-t0;let ok=false;try{ok=dt>600&&m.ya()}catch(e){}
  if(ok){MJE.abierto=true;MJE.id=null;P.v=0;try{m.abre()}catch(e){console.warn('minijuego',id,e);const q=MISIONES.find(q=>q.id===id);q&&q.ir()}return}
  if(dt>60000){MJE.id=null;window.__SIN_TUT=false;const q=MISIONES.find(q=>q.id===id);q&&q.ir();return}
  if(dt>av){av=dt+2500;mostrar('⏳ Preparando el minijuego…')}setTimeout(paso,200)};const tI=performance.now();setTimeout(paso,300)}
function mjLugar(x,y){let b=null,bd=1e9;for(const d of DESTINOS){const q=Math.hypot(d[1]-x,d[2]-y);if(q<bd){bd=q;b=d}}
 if(b&&bd<7)return b[0].replace(/^[^\p{L}]+/u,'').replace(/\s*\(.*\)/,'');let z=null;bd=1e9;for(const q of ZMETA.zonas){const d=zonaDist(q,x,y);if(d<bd){bd=d;z=q}}return z?(z.nombre||z.n||''):''}
setInterval(()=>{try{if(!driving||mjSelz()||RACE.on||REP.on||PCA.on||MJE.id||SG.on||BK.on||GJ.on||MR.on||LGR.on||SV.on||GAL.on||CASM.on||BUC.on||CHA.S||P.tun||P.ferry||NVMIS.on)return;
  if(MODO!=='coche'&&MODO!=='heli'&&MODO!=='pie')return;
  localStorage.setItem('gtvigo_partida',JSON.stringify({x:+P.x.toFixed(3),y:+P.y.toFixed(3),a:+P.a.toFixed(3),veh:MODO==='heli'?'heli':P.vestidoMoto?'moto':'coche',lugar:mjLugar(P.x,P.y),t:Date.now()}))}catch(e){}},4000);
// sonido del juego apagado desde Ajustes: el juego lo enciende solo al empezar, así que se apaga justo después
{const quiere=()=>{try{return localStorage.getItem('gtvigo_sonido')!=='0'}catch(e){return true}};let antes=false;
 setInterval(()=>{if(driving&&!antes&&!quiere()&&soundOn)setSnd(false);antes=driving},400);
 setTimeout(()=>document.getElementById('bSnd').addEventListener('click',()=>{try{localStorage.setItem('gtvigo_sonido',soundOn?'1':'0')}catch(e){}}),0)}
document.getElementById('selzJugar').addEventListener('click',()=>{if(!MJE.id)window.__SIN_TUT=false});   // el tutorial espera a que se juegue en el mundo
window.GTV_JUEGO={minijuego:mjEntra,continuar:p=>mjArranca(p.x,p.y,p.a,['coche','moto','heli'].includes(p.veh)?p.veh:'coche'),mapa:()=>MAPA&&{ox:MAPA.ox,oy:MAPA.oy},sonido:on=>{if(AC)setSnd(on)}};
// ---------- fin de menujuego.js
