// ---------- Navidad fluida · navidadfluida.js (lo mete edit_navidadfluida.py) ----------
// Regla: durante una partida no puede cambiar el número de luces de la escena. Al cambiar, three.js rehace TODOS los sombreadores
// a la vista (medido: 95 de golpe al empezar el encendido de luces). Por eso aquí hay dos luces fijas que se crean al empezar,
// tapadas por la pantalla de carga, y se prestan: a los dos arcos encendidos más cercanos, al árbol y a la casa. Sin uso, intensidad 0.
// En el móvil no hay luces de más: los arcos tiñen el suelo con las láminas de luzsuelo.js.
const NVF={L:null,ok:false};window.__NVF=NVF;
function nvfLuces(on){if(window.LITE)return;if(!NVF.L){if(!on)return;NVF.L=[0,1].map(()=>{const l=new THREE.PointLight(0xffd690,0,1.6,1.4);l.position.set(0,-50,0);scene.add(l);return l})}
 for(const l of NVF.L){l.visible=on;l.intensity=0}if(!on)nvfLejos(true)}
function nvfLuz(l,c,d,k){l.color.setHex(c);l.distance=d;l.decay=k;l.intensity=0}
function nvfTick(){if(!window.LITE)try{nvfLejos()}catch(e){NVF.err=String(e)}if(NVF.L&&!LUZ.noche&&!CASM.on)for(const l of NVF.L)l.intensity=0}
// con la pantalla de carga puesta: la red de calles del GPS y los sombreadores de toda la ciudad (no solo los de la primera vista),
// para que no se preparen por el camino. Solo con el motor WebGL; el nuevo prepara los suyos en pcaVuelta.
async function nvfPrepara(){if(NVF.ok||!PCA.rep)return;NVF.ok=true;try{gpsGrafo();repPool()}catch(e){console.warn('navidad red',e)}
 if(window.LITE||!R.isWebGLRenderer||!R.compileAsync)return;const rt=R.getRenderTarget();let p=null;
 try{if(POST.on){postInit();R.setRenderTarget(POST.comp.renderTarget1)}p=R.compileAsync(scene,pcam)}catch(e){console.warn('navidad sombreadores',e)}finally{R.setRenderTarget(rt)}
 if(p)await Promise.race([p.catch(()=>{}),new Promise(r=>setTimeout(r,25000))])}
// altura del suelo de la línea azul: se mide una vez por punto (antes, hasta 520 rayos cada vez que se rehacía la línea)
function nvfAlt(Q,i){let c=GPS.hc;if(!c||c.Q!==Q||c.n!==GROUND.length)c=GPS.hc={Q,n:GROUND.length,h:new Float64Array(Q.length).fill(NaN)};const v=c.h[i];return v===v?v:(c.h[i]=groundY(Q[i][0],Q[i][1]))}
// conduciendo la carroza: ¿se ve el mar desde la calle o lo tapan los edificios? Si no se ve, no se dibuja su reflejo
// (era volver a dibujar la ciudad entera). Abanico de rayos sobre el mapa: casilla 3 = edificio, 0 = agua.
function nvfTapaMar(){if(!REP.on||REP.heli||MODO!=='coche'||INTRO.on||CINE.on||!MAPA)return false;const d=pcam.getWorldDirection(NVF.d||(NVF.d=new THREE.Vector3())),a0=Math.atan2(d.z,d.x),ab=Math.atan(Math.tan(pcam.fov*Math.PI/360)*pcam.aspect)+.1;
 for(let k=-12;k<=12;k++){const a=a0+ab*k/12,cx=Math.cos(a)*.08,cy=Math.sin(a)*.08;let x=pcam.position.x,y=pcam.position.z,e=0;for(let q=0;q<150;q++){x+=cx;y+=cy;const t=cell(x,y).t;if(t===3){if(++e>1)break}else if(t===0)return false}}
 return true}
// piezas repetidas miles de veces que de lejos no se distinguen (barcos del Náutico: 700.000 triángulos; género de los puestos del
// Cíes Market: 340.000): fuera cuando tu vehículo está lejos. 'cuan' = distancia (1 = 70 m) a la caja de la pieza
const NVF_LEJOS=[[/^nautico$/,()=>true,5],[/^cies_market$/,o=>o.name==='cmk_genero',2.5]];
function nvfLejos(todo){const n=performance.now();if(todo){for(const q of NVF.lj||[])if(q.oc){q.o.visible=true;q.oc=false}NVF.lj=null;return}
 if(n-(NVF.tj||0)<400)return;NVF.tj=n;
 if(!NVF.lj||n-NVF.tb>8000){NVF.tb=n;const an=new Map((NVF.lj||[]).map(q=>[q.o,q])),L=[];for(const g of scene.children)for(const[re,f,cuan]of NVF_LEJOS)if(re.test(g.name))g.traverse(o=>{if(!o.isInstancedMesh||!f(o))return;const v=an.get(o);if(v){L.push(v);return}
   if(!o.visible||!o.count)return;if(!o.boundingBox)o.computeBoundingBox();L.push({o,b:o.boundingBox.clone().applyMatrix4(o.matrixWorld),cuan,oc:false})});NVF.lj=L}
 const H=CINE.on?99:MODO==='coche'?1:2;for(const q of NVF.lj){const d=Math.hypot(Math.max(q.b.min.x-P.x,0,P.x-q.b.max.x),Math.max(q.b.min.z-P.y,0,P.y-q.b.max.z)),l=q.cuan*H;if(!q.oc&&d>l&&q.o.visible){q.o.visible=false;q.oc=true}else if(q.oc&&d<l-.4){q.o.visible=true;q.oc=false}}}
// ---------- fin de navidadfluida.js
