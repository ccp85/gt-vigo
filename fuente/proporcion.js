// ---------- Proporción de la ciudad (proporcion.js)
// PRUEBA. El plano va a 0,0139 u por metro y las alturas (edificios, personas, coches) a 0,025: todo está estirado 1,8 veces hacia arriba y las
// calles parecen estrechas. En vez de rehacer alturas, se corrige al dibujar: la cámara ve el mundo con la altura multiplicada por k. El mapa,
// los choques, los rayos y los módulos siguen con sus medidas de siempre.
//  1) VISTA: matrixWorld de pcam = S⁻¹·T(S·p)·R, con S = escala (1, k, 1). Se acerca k veces en horizontal al jugador, así el coche y la persona
//     se ven igual de grandes en pantalla y es la calle la que se ensancha. La inversa es exacta: valen el TAA, los rótulos y los rayos.
//  2) COCHES Y PERSONAS: k veces más estrechos y cortos en el mundo; con la altura ya corregida salen k veces más pequeños, sin deformarse.
//  3) CÁMARA CERCANA (tipo GTA): baja y pegada a la espalda, en coche, moto y a pie; se acerca sola si hay un edificio detrás. Con la C se
//     pasa a la cámara alta de siempre y, en coche, a la vista interior.
// Solo con ?proporcion=1 (k = 0,72) o ?proporcion=0.65 (otro valor, de 0,5 a 1). La tecla K o el botón cambian entre antes y ahora sin recargar.
// En carrera, reparto, surf y demás minijuegos con cámara propia no actúa. Estado en window.__PRO (lo crea edit_proporcion.py en la cabecera).
const PRO=window.__PRO,_proI=new THREE.Matrix4();
function proAct(){try{return PRO.on&&driving&&!RACE.on&&!REP.on&&!window.__TRAILER&&!(typeof SG!=='undefined'&&SG.on)&&!/\b(surfg|basket|golf|carrera)\b/.test(document.body.className)}catch(e){return false}}
function proMatriz(c){if(!PRO.act)return;const k=PRO.k,W=c.matrixWorld,e=W.elements;let x=e[12],y=e[13],z=e[14];
 // vista interior: los ojos salen del coche ya estrechado, así que no se acercan otra vez
 if(!proDentro()){const d=Math.hypot(x-P.x,z-P.y);if(d<4){x=P.x+(x-P.x)*k;z=P.y+(z-P.y)*k}}
 e[12]=x;e[13]=y*k;e[14]=z;W.premultiply(_proI.makeScale(1,1/k,1));c.matrixWorldInverse.copy(W).invert()}
function proCamara(){const c=pcam;if(c.userData.pro)return;c.userData.pro=1;const u=c.updateMatrixWorld,w=c.updateWorldMatrix;
 c.updateMatrixWorld=function(...a){u.apply(this,a);proMatriz(this)};c.updateWorldMatrix=function(...a){w.apply(this,a);proMatriz(this)}}
// el vehículo del jugador y la persona, en cada fotograma (el juego les pone su escala justo antes)
function proJugador(){if(!PRO.pide)return;for(const o of[car,persona,moto,heli])if(o)o.scale.x=o.scale.z=o.scale.y*PRO.h;if(sombraPie.visible)sombraPie.scale.setScalar(PRO.h)}
function proCabina(g){if(PRO.pide)g.scale.y=g.scale.x/PRO.h}
function proDentro(){return CAMC===3&&(CAB.on||typeof MPV!=='undefined'&&!!MPV.on)}
// reflejo del mar: la misma corrección para la cámara reflejada (la llama aguaReflejo)
function proEspejo(c){if(!c.userData.pro){c.userData.pro=1;const u=c.updateMatrixWorld;c.updateMatrixWorld=function(...a){u.apply(this,a);if(PRO.act){this.matrixWorld.premultiply(_proI.makeScale(1,1/PRO.k,1));this.matrixWorldInverse.copy(this.matrixWorld).invert()}}}}
// CÁMARA CERCANA. d: detrás, h: alto, l: al hombro, m: alto al que mira, f: ángulo; en coche se aleja al correr
const _proV=new THREE.Vector3(),_proO=new THREE.Vector3();
// sitio libre entre la cabeza y la cámara: huellas de los edificios (CPS) o celdas, y las paredes de verdad (OBST) con un rayo
function proLibre(gy,dx,dy,dz){const L=Math.hypot(dx,dz)||1e-6;let r=1;for(let q=1;q<=12;q++){const s=q/12*(L+.03)/L,x=P.x+dx*s,y=P.y+dz*s,qf=CPS.en(x,y),t=qf===undefined?cell(x,y).t:0;if(qf||t===3||t===6||t===-1){r=Math.min(r,(s*L-.035)/L);break}}
 if(window.OBST){_proO.set(P.x,gy+.045,P.y);_proV.set(dx,dy-.045,dz);const l=_proV.length();_proV.divideScalar(l);RC.set(_proO,_proV);RC.far=l+.02;const h=RC.intersectObjects(window.OBST,false)[0];if(h)r=Math.min(r,(h.distance-.02)/l)}
 return Math.max(.12,r)}
function proCam(dt,gy){const pie=MODO==='pie',C=PRO.c;if(!PRO.act||CAMC===1||CAMC===2||!(pie||MODO==='coche'||MODO==='motoc')||P.tun||P.ferry){PRO.c=null;return}
 const v=Math.min(1,Math.abs(P.v)),mo=!pie&&(MODO==='motoc'||car.userData.tipo==='moto'),d0=pie?.095:mo?.1+.04*v:.115+.06*v,h0=pie?.058:mo?.056+.01*v:.052+.018*v,l=pie?.02:0;
 const c=C&&Math.hypot(P.x-C.x,P.y-C.z)<.4?C:PRO.c={a:P.a,r:1,y:gy,n:0,q:1};c.x=P.x;c.z=P.y;
 const da=Math.atan2(Math.sin(P.a-c.a),Math.cos(P.a-c.a));c.a+=da*Math.min(1,dt*(pie?9:6.5));c.y+=(gy-c.y)*Math.min(1,dt*12);if(Math.abs(gy-c.y)>.05)c.y=gy;
 const cx=Math.cos(c.a),cz=-Math.sin(c.a),ox=-cx*d0-cz*l,oz=-cz*d0+cx*l;if(c.n++%2===0)c.q=proLibre(gy,ox,h0,oz);c.r+=(c.q-c.r)*Math.min(1,dt*(c.q<c.r?18:3));
 const r=c.r,j=Math.max(0,1-r*1.15),up=j*(pie?.045:.06),m=.3+(.045-.3)*j;pcam.up.set(0,1,0);pcam.position.set(P.x+ox*r,c.y+h0+up,P.y+oz*r);
 _proV.set(P.x+cx*m-cz*l*r,c.y+(pie?.046:.036)-.018*j,P.y+cz*m+cx*l*r);pcam.lookAt(_proV);const alta=cv.clientWidth<cv.clientHeight?12:0;pcam.fov=(pie?52:55)+alta+9*v;pcam.updateProjectionMatrix()}
// tráfico, vehículos que dejas y coches aparcados
function proResto(){const h=PRO.h;for(const L of[TRAF,APARC])for(const c of L)if(c.g&&c.g.scale.x!==c.g.scale.y*h)c.g.scale.x=c.g.scale.z=c.g.scale.y*h;
 const mu=(A,o,r)=>{for(const i of[0,1,2,8,9,10])A[o+i]*=r};
 for(const o of scene.children){if(!o.isInstancedMesh||!/^(aparcados_|campa_(silueta|mancha))/.test(o.name))continue;const a=o.userData.pro||1;if(a===h)continue;const A=o.instanceMatrix.array;for(let i=0;i<o.count;i++)mu(A,i*16,h/a);o.instanceMatrix.needsUpdate=true;o.userData.pro=h}
 for(const A of APC.AS){const a=A.pro||1;if(a===h)continue;for(const o of A.c)mu(o.M,0,h/a);A.pro=h;A.x=null}}
function proTick(){try{if(typeof pcam==='undefined'||!scene)return;proCamara();const a=proAct();if(a!==PRO.act){PRO.act=a;PRO.h=a?PRO.k:1;camInit=false;PRO.c=null}if(typeof ARF!=='undefined'&&ARF.cam)proEspejo(ARF.cam);proResto()}catch(e){PRO.err=String(e)}}
if(PRO.pide){setInterval(proTick,250);const b=document.createElement('button');b.id='bPro';const pon=PRO.pon=()=>{b.textContent=PRO.on?'📐 Proporción: NUEVA (K)':'📐 Proporción: ANTES (K)';b.style.background=PRO.on?'#1b8a48':'#444a55'};
 b.style.cssText='position:fixed;left:16px;top:216px;z-index:60;border:0;border-radius:18px;padding:8px 14px;font:600 13px system-ui,sans-serif;color:#fff;cursor:pointer;opacity:.92';
 const cam_=()=>{PRO.on=!PRO.on;pon();proTick();b.blur()};b.onclick=cam_;addEventListener('keydown',e=>{if(e.code==='KeyK'&&!e.repeat&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))cam_()});pon();document.body.appendChild(b)}
// ---------- fin de proporcion.js
