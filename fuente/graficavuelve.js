// ---------- Volver al minijuego tras caerse la gráfica (graficavuelve.js; lo apunta graficacaida.js) ----------
{let d=null;try{d=JSON.parse(sessionStorage.getItem('gtvigo_grafica')||'null')}catch(e){}
 if(d&&d.mj&&MJD[d.mj]&&Date.now()-d.t<60000){const id=d.mj,t0=Date.now();d.mj=null;try{sessionStorage.setItem('gtvigo_grafica',JSON.stringify(d))}catch(e){}
  const paso=()=>{if(driving||MJE.id||mjSelz()===false&&Date.now()-t0>5000)return;const j=document.getElementById('selzJugar');if(!j.disabled&&mjSelz()){mjEntra(id);return}if(Date.now()-t0<60000)setTimeout(paso,200)};setTimeout(paso,300)}}
// ---------- fin de graficavuelve.js
