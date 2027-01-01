// ---------- Nombre de la zona (zonanombre.js)
// Vayas como vayas (a pie, nadando, en coche, moto, barco o helicóptero), al entrar en un barrio, playa, pueblo o tramo de ría
// sale su nombre en el rótulo #calle. En tierra, la calle va además: debajo de la zona al llegar, o arriba con la zona debajo.
// ZNO: [nombre, x, z, radio] en coordenadas del juego. Gana el punto con menor distancia/radio; en el agua, si no hay ninguno
// a menos de un radio, el nombre del mar (ZNO_MAR). ?zonas=0 lo quita. Estado en window.__ZNO.
const ZNO=[
 // Vigo, centro
 ['Casco Vello',86,17,3.2],['Porto de Vigo',88.5,11.5,3.4],['Centro',91.5,18,4.5],['Areal',98,14,4],['O Berbés',81.8,19.6,2.6],['O Castro',86,28.5,5],['Praza de España',94,30,3.2],
 ['Urzáiz',102.5,21,4],['O Calvario',110.8,25,5.5],['Travesía de Vigo',114.5,11.5,5],['As Travesas',76.5,43.5,4.5],['Praza de América',78,46.2,2],['Beiramar',74,33,5],
 // Vigo, oeste
 ['Bouzas',52.5,38,5.5],['Porto de Bouzas',48,30,6],['Coia',61,50.5,5.5],['A Florida',67,57.5,4],['Balaídos',71.5,59,3.6],['Alcabre',36,50,6],['Samil',27.5,64,7],['Navia',46,65,6.5],['Comesaña',44.8,77.3,6],
 ['Matamá',65.2,78,7],['Coruxo',25,90,7.5],['O Vao',9,85.5,4.5],['Illa de Toralla',-4.5,77.5,3.6],['Canido',-.5,88,4.6],['Oia',-7,97,6],['Cabo Estai',-13.5,93,3.2],['Saiáns',-9,107,6],
 // Vigo, sur y este
 ['Castrelos',82.5,56,6],['Freixeiro',85.3,47.9,4.2],['Sárdoma',102.7,49,6],['Valadares',86,77.5,9],['Beade',101.5,62.8,7],['Bembrive',119.5,49.5,6.5],['Zamáns',113,73,7],['Lavadores',119,36,6],
 ['Cabral',134,23,7],['Candeán',137.5,5.5,6],['Aeroporto de Peinador',167,0,19],
 // Teis y Rande
 ['Guixar',109.5,4.5,4.5],['A Guía',117.5,-13,4.5],['Teis',129.5,-9.5,7.5],['Chapela',142,-24,6],['Trasmañó',149,-30,4.5],['Rande',146,-38,5.5],['Cedeira',159.5,-35.5,5.5],['Redondela',170,-36,7],['Cesantes',168,-53,7],
 ['Illa de San Simón',160,-53,2.6],['Vilaboa',142,-65,9],['Domaio',126,-39,8],
 // O Morrazo
 ['Meira',95,-39,8],['Moaña',74.4,-29.5,9],['Tirán',56,-20,6.5],['Punta Borneira',41,-11.5,5],['Coiro',29.5,-27,8],['Rodeira',28.5,-10,4.5],['Cangas',18.5,-10,6.5],['Punta Balea',8.5,3.5,5],['Darbo',4,-10,6],
 ['Praia de Limens',-7.5,-6.5,4],['Hío',-18,-22,7],['Aldán',-10,-34,7],['Praia de Nerga',-21,-7,5],['Praia de Barra',-31,-10,5],['Donón',-37,-22,6.5],['Cabo Home',-43,-1,6],
 // Cíes
 ['Illas Cíes · Monteagudo',-79,18,12],['Illas Cíes · O Faro',-79,43,11],['Illas Cíes · San Martiño',-78,72,12],
 // Val Miñor
 ['Priegue',-9,118,7],['Prado',-11,128,5.5],['Patos',-25,129.5,6],['Monteferro',-41,133.5,7],['Illas Estelas',-55,141,6],['Panxón',-23,143.5,6],['Nigrán',-3,147,8],['Playa América',-17,155,6.5],['Porto do Molle',6,152,5],
 ['Camos',9,138,7],['Chandebrito',23,127,9],['Monte Lourido',-23,171.5,4],['A Ramallosa',-10,178,6],['Sabarís',-19,187,5.5],['A Ladeira',-26,183,4],['Santa Marta',-34.5,181,5],['Baiona',-45,177.5,7],['Monterreal',-48,167,4],
 ['Virxe da Rocha',-57.5,174,4.5],['Baredo',-70,184,10],['Gondomar',23,179,13],['Vincios',107,98,13],['Monte Aloia',72,168,16],['Tui',104.7,186.2,13]];
const ZNO_MAR=[['Enseada de San Simón',153,-55,10],['Baía de Baiona',-36,163,14]];
const ZN={t:0,cand:'',ct:0,x:null,z:null,vista:-1e9,off:/[?&]zonas=0/.test(location.search)};window.__ZNO=ZN;
let zonaAct='';
// calles con nombre de Baiona (fuente/herramientas/baiona_calles_nombres.py): se suman a las de vigo_calles.json en cuanto estas llegan
if(!ZN.off)fetch('baiona_calles.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(L=>{let v=0;const mete=()=>{if(!CALLES){if(v++<240)setTimeout(mete,500);return}
 for(const c of L){const k=CALLES.push(c)-1;for(const p of c[2])for(let i=0;i+3<p.length;i+=2){const ax=p[i],ay=p[i+1],bx=p[i+2],by=p[i+3];
  for(let x=Math.floor(Math.min(ax,bx)-.15);x<=Math.floor(Math.max(ax,bx)+.15);x++)for(let y=Math.floor(Math.min(ay,by)-.15);y<=Math.floor(Math.max(ay,by)+.15);y++){const g=x+','+y;if(!CGRID.has(g))CGRID.set(g,[]);CGRID.get(g).push([ax,ay,bx,by,k])}}}ZN.calles=L.length};mete()}).catch(e=>console.warn('calles de Baiona',e));
// nombre de la zona en un punto; act: la zona en la que ya estás, con un poco de ventaja para que no baile en el límite
function zonaEn(x,z,act){let n='',b=1e9;const c=cell(x,z).t,agua=(c===0||(c===-1&&x<-20))&&!(x>139&&z>-24);   // -1: fuera del mapa (al oeste, mar; en Peinador, tierra)

 const mira=L=>{for(const q of L){let k=Math.hypot(x-q[1],z-q[2])/q[3];if(q[0]===act)k*=.9;if(k<b){b=k;n=q[0]}}};
 mira(ZNO);if(agua){mira(ZNO_MAR);if(b>1)n=x<-60?'Océano Atlántico':z>143&&x<-20?'Baía de Baiona':'Ría de Vigo'}
 return n}
function zonaFuera(){return (typeof RACE!=='undefined'&&RACE.on)||(typeof MR!=='undefined'&&MR.on)||(typeof GJ!=='undefined'&&GJ.on)||(typeof SG!=='undefined'&&SG.on)||(typeof BK!=='undefined'&&BK.on)}
function zonaTick(dt){if(ZN.off||!MAPA||!MI)return;ZN.t-=dt;if(ZN.t>0)return;ZN.t=.25;
 if(zonaFuera()){zonaAct=ZN.cand='';return}
 if(typeof PCA!=='undefined'&&PCA.on)return;   // pantalla de carga: el primer rótulo sale al verse el juego
 const salto=ZN.x!==null&&Math.hypot(P.x-ZN.x,P.y-ZN.z)>6;ZN.x=P.x;ZN.z=P.y;if(salto)zonaAct='';   // cambio de sitio de golpe
 const n=zonaEn(P.x,P.y,zonaAct);if(n===ZN.cand)ZN.ct+=.25;else{ZN.cand=n;ZN.ct=0}
 if(n&&ZN.ct>=.5&&n!==zonaAct){zonaAct=n;ZN.vista=performance.now();zonaPinta(MODO==='heli'?'':calleAct)}}
// rótulo de llegada: la zona en grande y, si vas por una calle con nombre, la calle debajo
function zonaPinta(calle){const el=document.getElementById('calle');el.innerHTML='';el.appendChild(document.createTextNode(zonaAct));
 if(calle)zonaLinea(el,calle);el.classList.add('on');clearTimeout(calleOff);calleOff=setTimeout(()=>el.classList.remove('on'),3400)}
function zonaLinea(el,t){const s=document.createElement('span');s.className='zn';s.textContent=t;el.appendChild(s)}
// al cambiar de calle: true si el rótulo de la zona acaba de salir y la calle se le añade debajo
function zonaConCalle(n){if(!zonaAct||performance.now()-ZN.vista>3000)return false;zonaPinta(n);return true}
// ---------- fin de zonanombre.js
