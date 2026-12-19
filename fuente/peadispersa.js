// ---------- Peatones repartidos (peadispersa.js)
// Menos gente y mejor repartida por las aceras, sin corros que parecen una manifestación:
//  - al colocar un peatón se elige el tramo de acera según su longitud (antes, cualquier tramo con la misma probabilidad:
//    las plazas y cruces con muchos tramos cortos se llenaban y las calles largas quedaban vacías) y lejos de los demás
//  - cada ~0,8 s, si alguien tiene demasiada gente alrededor (~15 m) o lleva varios rebotes seguidos en el mismo bordillo,
//    se lleva a otra acera de la zona, solo si no se le ve en pantalla
//  - menos charlas en mitad de la acera y esperas en rojo más cortas
// ?pdisp=0 o window.__PD_OFF=true lo quitan; estado en window.__PD
const PD={on:!/[?&]pdisp=0/.test(location.search),t:0,L:null,W:[],WT:0,lim:4,n:{movidos:0,rebotes:0,corros:0},fr:null,m:null};window.__PD=PD;
function pdOn(){return PD.on&&!window.__PD_OFF}
// tramo de acera al azar, con probabilidad según su longitud
function pdRuta(lista){if(PD.L!==lista){PD.L=lista;PD.W=[];PD.WT=0;for(const r of lista){PD.WT+=(r.dead||r.ring)?0:Math.min(r.L,4);PD.W.push(PD.WT)}}
 if(!(PD.WT>0))return lista[Math.floor(Math.random()*lista.length)];const t=Math.random()*PD.WT;let lo=0,hi=PD.W.length-1;
 while(lo<hi){const m=(lo+hi)>>1;if(PD.W[m]<t)lo=m+1;else hi=m}return lista[lo]}
function pdRebote(q){const now=performance.now();q.rb=(now-(q.rbT||0)<20000?(q.rb||0):0)+1;q.rbT=now;PD.n.rebotes++}
// ¿se ve en pantalla?
function pdVisto(q){try{if(typeof pcam==='undefined')return true;const d=Math.hypot(q.x-pcam.position.x,q.y-pcam.position.z);if(d>1.6)return false;
 if(!PD.fr){PD.fr=new THREE.Frustum();PD.m=new THREE.Matrix4();PD.v=new THREE.Vector3()}return PD.fr.containsPoint(PD.v.set(q.x,(q.z||0)+.02,q.y))}catch(e){return true}}
function pdMover(q,i){if(!recolocar(q,CERCA_P,driving?.9:.5,F.Rp*.9))return false;const[x0,y0]=posRuta(q.r,q.s);q.x=x0;q.y=y0;q.hu=0;q.z=null;q.ox=undefined;q.oxs=undefined;
 q.ex=q.ey=0;q.caido=0;q.esq=0;q.tilt=0;q.nuevo=true;q.vx=null;q.cruza=false;q.mal=0;q.rb=0;q.charla=0;q.espera=0;q.pausa=0;PD.n.movidos++;return true}
function pdTick(dt){if(!pdOn()||!PEA.length)return;PD.t-=dt;if(PD.t>0)return;PD.t=.8;
 try{pcam.updateMatrixWorld();PD.m||(PD.m=new THREE.Matrix4(),PD.fr=new THREE.Frustum(),PD.v=new THREE.Vector3());
  PD.m.multiplyMatrices(pcam.projectionMatrix,pcam.matrixWorldInverse);PD.fr.setFromProjectionMatrix(PD.m)}catch(e){}
 const C=.07,H=new Map();
 for(const q of PEA){if(q.x>1e4||!q.r)continue;const k=Math.floor(q.x/C)+','+Math.floor(q.y/C);H.set(k,(H.get(k)||0)+1)}
 let co=0;
 for(let i=0;i<PEA.length;i++){const q=PEA[i];if(q.x>1e4||!q.r||q.caido>0||q.charla>0)continue;
  const kx=Math.floor(q.x/C),ky=Math.floor(q.y/C);let n=-1;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)n+=H.get((kx+a)+','+(ky+b))||0;
  const muchos=n>PD.lim,rebota=(q.rb||0)>=3&&performance.now()-(q.rbT||0)<20000;if(!muchos&&!rebota)continue;if(muchos)co++;
  if(pdVisto(q))continue;const k0=kx+','+ky;if(pdMover(q,i)){H.set(k0,(H.get(k0)||1)-1);const k1=Math.floor(q.x/C)+','+Math.floor(q.y/C);H.set(k1,(H.get(k1)||0)+1)}}
 PD.n.corros=co}
// ---------- fin de peadispersa.js
