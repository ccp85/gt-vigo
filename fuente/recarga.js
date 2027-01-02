// ---------- Repaso al recargar una zona (recarga.js)
// Cuando el jugador se aleja, las zonas del mapa se descargan; al volver se cargan de nuevo tal como vienen del catastro. Varias pasadas
// (Praza de España, América, Gran Vía, Corte Inglés, Vialia, Nicaragua, Bolivia, Simón Bolívar, plaza de la Elíptica) quitaban lo genérico
// que les estorbaba solo al montarse, así que a la vuelta reaparecían el monumento viejo o casas dentro de las casas. Aquí, cada vez que una
// zona ya vista vuelve con otra raíz, se repiten esos recortes solo en ella. Un módulo nuevo que recorte una sola vez se apunta en RZN.L;
// los que ya miran cada raíz (rampaOculta, eliOcultaRaiz, uzcPiezas…) no: repetirlos abre huecos en la calzada.
// ?recarga=0 lo apaga. Estado en window.__RZN (n: zonas repasadas).
const RZN={off:/[?&]recarga=0/.test(location.search),vis:new Map(),col:[],n:0,err:{}};window.__RZN=RZN;
// [nombre, ¿está montado?, recorte(raíz)]
RZN.L=[
 ['espana',()=>PZE.G,r=>pzeOculta(PZE.C[0],PZE.C[1],PZE.R-.003,PZE.G,r)],
 ['redeiros',()=>PZE.listoR,r=>pzeOculta(PZE.RD[0],PZE.RD[1],.04,PZE.GR,r)],
 ['america',()=>PAM.G,r=>pzeOculta(PAM.C[0],PAM.C[1],PAM.R-.004,PAM.G,r)],
 ['plazaespana',()=>PES.hecha===1,r=>pesOculta(PES_GAS,.03,r)],
 ['granviaeste',()=>GVE.ini,r=>gveOculta(r)],
 ['pergolas',()=>RAMPA.G&&PGV.on,()=>pgvLimpia()],
 ['corteingles',()=>CIN.G,r=>cinOculta(r)],
 ['vialia',()=>VLA.hecha===1,()=>vlaOculta()],
 ['nicaragua',()=>NIC.piezas!=null,r=>r.name==='centro'&&nicPiezas()],
 ['bolivia',()=>BOV.piezas!=null,r=>r.name==='centro'&&bovPiezas()],
 ['simonbolivar',()=>SBV.pdr,r=>r.name==='centro'&&sbvPiezas()],
 ['plazafach',()=>PZF.piezas!=null,r=>r.name==='centro'&&pzfPiezas()],
 ['granviafach',()=>GVF_S.some(S=>S.quita),async r=>{for(const S of GVF_S)if(S.quita)await S.quita(r)}],
 ['gvenfrente',()=>window.__GVENZ,async r=>{for(const Z of window.__GVENZ)await gvenOculta(Z,r)}]];
function rznChk(){if(RZN.off||typeof MAPA==='undefined'||!MAPA)return;const t=performance.now();
 for(const z of ZROOTS){const r=z.root;if(!r||!r.parent||r.userData.rzn)continue;r.userData.rzn=1;if(RZN.vis.has(r.name))RZN.col.push({r,t,k:0});RZN.vis.set(r.name,1)}
 // tres veces: enseguida, con todas las piezas ya preparadas (al prepararlas pueden volver índices de antes) y un rato después
 for(const q of RZN.col.slice()){if(!q.r.parent){RZN.col.splice(RZN.col.indexOf(q),1);continue}if(q.oc||t-q.t<(q.k?15000:1200)||q.k&&(SUBE.cola.length||BVHQ.length))continue;q.t=t;q.oc=1;q.k++;
  (async()=>{for(const[n,hay,f]of RZN.L){if(!q.r.parent)break;try{if(hay())await tzMonta(async()=>{await f(q.r)})}catch(e){RZN.err[n]=String(e)+' '+String(e.stack).slice(0,300)}}
   try{EDR.clear()}catch(e){}RZN.n++;q.oc=0;if(q.k>=3)RZN.col.splice(RZN.col.indexOf(q),1)})()}}
setInterval(()=>{try{rznChk()}catch(e){RZN.err.chk=String(e)}},700);
// ---------- fin de recarga.js
