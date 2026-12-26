// ---------- Proporción de la ciudad (proporcion.js)
// PRUEBA. El plano va a 0,0139 u por metro y las alturas (edificios, personas, coches) a 0,025: todo está estirado 1,8 veces hacia arriba y las
// calles parecen estrechas. En vez de rehacer alturas, se corrige al dibujar: la cámara ve el mundo con la altura multiplicada por k. El mapa,
// los choques, los rayos y los módulos siguen con sus medidas de siempre.
//  1) CÁMARA: matrixWorld de pcam = S⁻¹·T(S·p)·R, con S = escala (1, k, 1). Se acerca k veces en horizontal al jugador, así el coche y la persona
//     se ven igual de grandes en pantalla y es la calle la que se ensancha.
//  2) COCHES Y PERSONAS: k veces más estrechos y cortos en el mundo; con la altura ya corregida salen k veces más pequeños, sin deformarse.
// Solo con ?proporcion=1 (k = 0,72) o ?proporcion=0.65 (otro valor, de 0,5 a 1). La tecla K o el botón cambian entre antes y ahora sin recargar.
// En carrera, surf y demás minijuegos con cámara propia no actúa. Estado en window.__PRO (lo crea edit_proporcion.py en la cabecera).
const PRO=window.__PRO,_proI=new THREE.Matrix4();
function proAct(){try{return PRO.on&&driving&&!RACE.on&&!(typeof SG!=='undefined'&&SG.on)&&!/\b(surfg|basket|golf|carrera)\b/.test(document.body.className)}catch(e){return false}}
function proMatriz(c){if(!PRO.act)return;const k=PRO.k,W=c.matrixWorld,e=W.elements;let x=e[12],y=e[13],z=e[14];
 // en la cabina propia (CAB) la cámara no se mueve: el salpicadero se escala alrededor de los ojos
 const cab=typeof CAB!=='undefined'&&CAB.g&&CAB.g.visible;if(!cab){const d=Math.hypot(x-P.x,z-P.y);if(d<4){x=P.x+(x-P.x)*k;z=P.y+(z-P.y)*k}}
 e[12]=x;e[13]=y*k;e[14]=z;W.premultiply(_proI.makeScale(1,1/k,1));c.matrixWorldInverse.copy(W).invert()}
function proCamara(){const c=pcam;if(c.userData.pro)return;c.userData.pro=1;const u=c.updateMatrixWorld,w=c.updateWorldMatrix;
 c.updateMatrixWorld=function(...a){u.apply(this,a);proMatriz(this)};c.updateWorldMatrix=function(...a){w.apply(this,a);proMatriz(this)}}
// el vehículo del jugador y la persona, en cada fotograma (el juego les pone su escala justo antes)
function proJugador(){if(!PRO.pide)return;for(const o of[car,persona,moto,heli])if(o)o.scale.x=o.scale.z=o.scale.y*PRO.h}
function proCabina(g){if(PRO.pide)g.scale.x=g.scale.z=g.scale.y*PRO.h}
// tráfico, vehículos que dejas y coches aparcados
function proResto(){const h=PRO.h;for(const L of[TRAF,APARC])for(const c of L)if(c.g&&c.g.scale.x!==c.g.scale.y*h)c.g.scale.x=c.g.scale.z=c.g.scale.y*h;
 const mu=(A,o,r)=>{for(const i of[0,1,2,8,9,10])A[o+i]*=r};
 for(const o of scene.children){if(!o.isInstancedMesh||!/^(aparcados_|campa_(silueta|mancha))/.test(o.name))continue;const a=o.userData.pro||1;if(a===h)continue;const A=o.instanceMatrix.array;for(let i=0;i<o.count;i++)mu(A,i*16,h/a);o.instanceMatrix.needsUpdate=true;o.userData.pro=h}
 for(const A of APC.AS){const a=A.pro||1;if(a===h)continue;for(const o of A.c)mu(o.M,0,h/a);A.pro=h;A.x=null}}
function proTick(){try{if(typeof pcam==='undefined'||!scene)return;proCamara();const a=proAct();if(a!==PRO.act){PRO.act=a;PRO.h=a?PRO.k:1}proResto()}catch(e){PRO.err=String(e)}}
if(PRO.pide){setInterval(proTick,250);const b=document.createElement('button');b.id='bPro';const pon=PRO.pon=()=>{b.textContent=PRO.on?'📐 Proporción: NUEVA (K)':'📐 Proporción: ANTES (K)';b.style.background=PRO.on?'#1b8a48':'#444a55'};
 b.style.cssText='position:fixed;left:50%;top:60px;transform:translateX(-50%);z-index:60;border:0;border-radius:18px;padding:8px 14px;font:600 13px system-ui,sans-serif;color:#fff;cursor:pointer;opacity:.92';
 const cam_=()=>{PRO.on=!PRO.on;pon();proTick();b.blur()};b.onclick=cam_;addEventListener('keydown',e=>{if(e.code==='KeyK'&&!e.repeat&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))cam_()});pon();document.body.appendChild(b)}
// ---------- fin de proporcion.js
