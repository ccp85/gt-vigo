// ================= Misión: Galeones hundidos (buceo) · galeones.js (lo mete edit_galeones.py) =================
// En el GPS: «🤿 Galeones hundidos». Eliges uno de los tres pecios de fondoreal.js (Rande, Samil o Cíes), una lancha te deja encima y
// bajas a por el tesoro: 10 doblones esparcidos y un cofre dentro del casco. Con el cofre abierto, sube a la superficie. Da 🪙 (las del
// taxi) y guarda el mejor tiempo. Al salir vuelves donde estabas. Solo donde está el fondo realista (ordenador).
const GAL={on:false,ficha:false,sel:0,prev:null,O:null};window.__GAL=GAL;let GALD={};try{GALD=JSON.parse(localStorage.getItem('gtvigo_galeones')||'{}')||{}}catch(e){}
const GAL_S=[
 {id:'rande',n:'Rande',ico:'⚔️',te:'Reales de a ocho de la Flota de la Plata',tx:'El 23 de octubre de 1702, una flota anglo-holandesa atacó aquí a los galeones que volvían de América cargados de plata. Julio Verne mandó al capitán Nemo a por ese tesoro.'},
 {id:'samil',n:'Samil',ico:'🏖️',te:'Vajilla de plata y copas de un capitán',tx:'Un galeón imaginado, perdido frente a la playa mientras buscaba el abrigo de la ría.'},
 {id:'cies',n:'Cíes',ico:'🏝️',te:'Un puñado de esmeraldas',tx:'Un pecio imaginado, inspirado en los barcos apresados en Rande que no llegaron a salir de la ría.'}];
const GAL_N=10,galSegs=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),galHechos=()=>GAL_S.filter(g=>GALD[g.id]&&GALD[g.id].n).length;
if(FR.on)MISIONES.push({id:'galeones',ico:'🤿',n:'Galeones hundidos',d:'Bucea hasta tres pecios de la ría y encuentra su tesoro',da:'Toca para volver a donde estabas',enTxt:' · buceando',ir:()=>galIr(),on:()=>GAL.on,fin:()=>galVolver()});
{const st=document.createElement('style');st.textContent=`
#galFicha{position:fixed;inset:0;z-index:40;background:rgba(3,20,32,.6);display:flex;align-items:center;justify-content:center;padding:14px}#galFicha[hidden],#galHud[hidden]{display:none!important}
#galFicha .c{background:#f7fbfb;color:#0c2230;border-radius:20px;max-width:500px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5);font:500 13px/1.4 var(--body)}
#galFicha .cab{position:relative;height:112px;border-radius:20px 20px 0 0;overflow:hidden;background:radial-gradient(120% 130% at 62% -20%,#c9fff2 0,#46b7bd 26%,#0f6076 58%,#04222f 100%)}
#galFicha .cab i{position:absolute;top:-20px;width:26px;height:150px;background:linear-gradient(180deg,rgba(220,255,245,.5),transparent);transform:rotate(16deg)}#galFicha .cab b{position:absolute;right:26px;bottom:12px;font:400 48px/1 system-ui}
#galFicha .cab span{position:absolute;left:16px;bottom:14px;color:#fff;font:800 22px var(--display,var(--body));text-shadow:0 2px 8px rgba(0,20,30,.6)}
#galFicha .in{padding:14px 16px 16px}#galFicha p{margin:0 0 10px}#galFicha .s{display:flex;gap:6px;margin:10px 0}
#galFicha .s button{flex:1;min-width:0;border:2px solid #cfe0e4;background:#fff;color:#0c2230;border-radius:12px;padding:9px 6px;font:800 14px var(--body);cursor:pointer}#galFicha .s button small{display:block;font:600 11px var(--body);opacity:.7;margin-top:2px}
#galFicha .s button.on{border-color:#0f7f8f;background:#dcf5f3}#galFicha button:focus-visible{outline:3px solid #ffb21a;outline-offset:2px}
#galFicha .res{background:#fff4d2;border-radius:12px;padding:10px 12px;font:800 17px var(--body);text-align:center;margin-bottom:10px}#galFicha .res small{display:block;font:600 12px var(--body);opacity:.8}
#galFicha .acc{display:flex;gap:8px;margin-top:12px}#galFicha .acc button{flex:1;border:0;border-radius:12px;padding:12px;font:800 14px var(--body);cursor:pointer}#galFicha .acc .go{background:#0f7f8f;color:#fff}#galFicha .acc .no{flex:.7;background:#e1ebed;color:#0c2230}
#galHud{position:fixed;left:50%;transform:translateX(-50%);top:calc(84px + env(safe-area-inset-top,0px));z-index:31;display:flex;align-items:center;gap:12px;background:rgba(4,30,42,.78);color:#e6fbf8;border-radius:14px;padding:8px 14px;font:700 14px var(--body);white-space:nowrap;font-variant-numeric:tabular-nums}
#galHud .fl{display:inline-block;font-size:18px;line-height:1;color:#ffcf4a}#galHud small{font:600 12px var(--body);opacity:.8}
#galTel{position:fixed;inset:0;z-index:39;background:#04222f;color:#e6fbf8;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;font:800 20px var(--body);opacity:0;pointer-events:none;transition:opacity .35s}#galTel.on{opacity:1}`;document.head.appendChild(st)}
const galEl=(id,h)=>{const e=document.createElement('div');e.id=id;if(h)e.hidden=true;document.body.appendChild(e);return e},GALF=galEl('galFicha',1),GALH=galEl('galHud',1),GALT=galEl('galTel');
function galIr(){if(REP.on||RACE.on||GAL.on)return;if((window.__AVI&&__AVI.on)||(typeof CASM!=='undefined'&&CASM.on)||MODO==='skate'||P.tun||P.ferry){mostrar('Termina primero lo que estás haciendo');return}galFicha()}
function galFicha(fin){GAL.ficha=true;P.v=0;const pinta=()=>{const g=GAL_S[GAL.sel],d=GALD[g.id];
  GALF.innerHTML=`<div class="c"><div class="cab"><i style="left:44%"></i><i style="left:58%;width:14px"></i><i style="left:70%"></i><b>${fin?'💰':'🤿'}</b><span>${fin?'¡Tesoro a salvo!':'Galeones hundidos'}</span></div><div class="in">${fin?`<div class="res">${fin.te}<small>${fin.dob} de ${GAL_N} doblones · ${galSegs(fin.t)}${fin.rec?' · tu mejor tiempo':''}</small><small>+${fin.mon} 🪙${fin.todo?' · ¡los tres galeones encontrados!':''}</small></div>`:''}
   <div class="s">${GAL_S.map((q,i)=>`<button data-i="${i}" class="${i===GAL.sel?'on':''}">${q.ico} ${q.n}<small>${GALD[q.id]&&GALD[q.id].n?'✔ '+galSegs(GALD[q.id].t)+' · '+GALD[q.id].dob+'/'+GAL_N:'Sin descubrir'}</small></button>`).join('')}</div>
   <p>${g.tx}</p><p>Recoge los doblones, abre el cofre que hay dentro del casco y sube con el tesoro. Vigila el aire: se recupera en la superficie.</p>
   <p style="opacity:.7;font-size:12px">${matchMedia('(pointer:coarse)').matches?'Joystick derecho: baja y sube':'Z baja · Q sube · W nada · A y D giran · C cambia la vista'}</p>
   <div class="acc"><button class="no">${GAL.prev?'Volver':'Ahora no'}</button><button class="go">🤿 ${d&&d.n?'Bucear otra vez':'¡Al agua!'}</button></div></div></div>`;
  GALF.querySelectorAll('.s button').forEach(b=>b.onclick=()=>{GAL.sel=+b.dataset.i;pinta();const q=GALF.querySelector('.s .on');q&&q.focus({preventScroll:true})});
  GALF.querySelector('.go').onclick=()=>{GALF.hidden=true;GAL.ficha=false;galEmpezar(GAL.sel)};GALF.querySelector('.no').onclick=()=>{GALF.hidden=true;GAL.ficha=false;if(GAL.prev)galVolver()}};
 pinta();GALF.hidden=false;setTimeout(()=>{const b=GALF.querySelector('.go');b&&b.focus({preventScroll:true})},50)}
addEventListener('keydown',e=>{if(!GAL.ficha)return;const c=e.code;if(c==='Tab')return;if(c==='Escape')GALF.querySelector('.no').click();else if((c==='Enter'||c==='Space')&&!e.repeat){const a=document.activeElement;(a&&GALF.contains(a)&&a.tagName==='BUTTON'?a:GALF.querySelector('.go')).click()}
 else if(c==='ArrowLeft'||c==='ArrowRight'){GAL.sel=(GAL.sel+(c==='ArrowLeft'?2:1))%3;GALF.querySelector(`.s button[data-i="${GAL.sel}"]`).click()}e.preventDefault();e.stopImmediatePropagation()},true);
// ---- ida y vuelta (con un fundido, para que no se vea cargar)
function galTelon(txt,f){GAL.telon=true;GALT.textContent=txt;GALT.classList.add('on');setTimeout(async()=>{for(let i=0;i<40&&FR.TX.some(n=>{const t=FR.tex(n);return!t.image||!t.image.width});i++)await new Promise(r=>setTimeout(r,100));
  try{f()}catch(e){console.error(e)}setTimeout(()=>{GALT.classList.remove('on');GAL.telon=false},250)},400)}
function galEmpezar(i){const S=GAL_S[i],p=FR.pecios[i];if(typeof TAXI!=='undefined'&&TAXI.on)taxiFin('otro');if(typeof AE!=='undefined'&&AE.on)aeFin('otro');if(GPS.on)gpsParar();if(!driving)setDrive(true);
 if(!GAL.prev)GAL.prev={x:P.x,y:P.y,a:P.a,z:P.z,m:MODO,po:HELI.posado};
 galTelon('🚤 Una lancha te lleva hasta '+S.n+'…',()=>{galQuita();GAL.on=false;if(BUC.on&&BUC.libre)nadoFin();let x=p[0]+.42,y=p[1];for(let k=0;k<16;k++){const a=k*.3927,X=p[0]+Math.cos(a)*.42,Y=p[1]+Math.sin(a)*.42;if(cell(X,Y).t===0){x=X;y=Y;break}}
  P.x=x;P.y=y;P.v=0;nadoEntra(x,y);nadoMundo();
  // se entra por el lado más despejado: el pasillo (del galeón a detrás de la cámara) que pasa más lejos de las rocas y sus algas
  {const R=[];for(const T of BUC.tiles.values())for(const o of T.roc||[])R.push(o);let mj=-9;for(let k=0;k<24;k++){const a=k*.2618,C=Math.cos(a),D=Math.sin(a),X=p[0]+C*.42,Y=p[1]+D*.42;if(cell(X,Y).t!==0)continue;let m=.3;
    for(const o of R)for(let q=.36;q<=.76;q+=.05)m=Math.min(m,Math.hypot(p[0]+C*q-o.x,p[1]+D*q-o.y)-o.r);if(m>mj){mj=m;x=X;y=Y}}}
  P.x=x;P.y=y;P.a=Math.atan2(-(p[1]-y),p[0]-x);P.v=0;camInit=false;Object.assign(GAL,{on:true,i,t:0,dob:0,fase:'bucea',O:null});GALH.hidden=false;
  mostrar('🤿 El galeón está justo debajo: '+(matchMedia('(pointer:coarse)').matches?'baja con el joystick derecho':'baja con Z'));try{gtvEv('mision/galeon-'+S.id,'Galeón de '+S.n)}catch(e){}})}
function galQuita(){const O=GAL.O;GAL.O=null;if(!O)return;for(const o of O.t)if(o.parent)o.parent.remove(o);O.g.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose()});if(O.g.parent)O.g.parent.remove(O.g)}
function galPara(){galQuita();GAL.on=false;GALH.hidden=true}
function galVolver(){const v=GAL.prev;galPara();GAL.prev=null;if(!v)return;galTelon('🚤 De vuelta…',()=>{if(BUC.on&&BUC.libre)nadoFin();P.v=0;P.vz=0;P.x=v.x;P.y=v.y;P.a=v.a;if(v.m==='nado')nadoEntra(v.x,v.y);else{if(v.m==='heli'){P.z=v.z;HELI.posado=v.po}cambiarModo(v.m)}camInit=false;window.CD=undefined})}
window.galeonSalir=()=>{if(GAL.on||GAL.prev||GAL.ficha){galPara();GAL.prev=null;GAL.ficha=false;GALF.hidden=true}};
// ---- el tesoro
let GAL_BR=null;function galBrillo(){if(GAL_BR)return GAL_BR;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.25,'rgba(255,205,90,.45)');g.addColorStop(1,'rgba(255,180,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return GAL_BR=new THREE.CanvasTexture(c)}
function galLuz(s){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:galBrillo(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.scale.setScalar(s);return m}
function galMonta(pe){const B=BUC,K=B.K,g=new THREE.Group(),i=GAL.i,p=FR.pecios[i];if(!K.gOro){K.gOro=frMat(B,'vida',{color:0xffc030,metalness:.45,roughness:.3,emissive:0xff7a08,emissiveIntensity:1.5});K.gMad=frMat(B,'vida',{color:0x7a4420,roughness:.8,emissive:0x3a1604,emissiveIntensity:.9});K.gHie=frMat(B,'vida',{color:0xb08a3a,metalness:.4,roughness:.4,emissive:0x6a3a04,emissiveIntensity:.8});K.gGem=frMat(B,'vida',{color:0x18c06a,metalness:.1,roughness:.12,emissive:0x04502a});K.gPla=frMat(B,'vida',{color:0xdfe6ea,metalness:.6,roughness:.25,emissive:0x3a4146})}
 let s=71+i*37;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<4;k++)r();
 // cofre: caja con herrajes, tapa curva con bisagra y el tesoro dentro
 const co=new THREE.Group(),W=.026,H=.012,D=.015,cj=(w,h,d,x,y,z,m,q)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);e.position.set(x,y,z);(q||co).add(e);return e};
 cj(W,.0012,D,0,.0006,0,K.gMad);cj(W,H,.0012,0,H/2,D/2,K.gMad);cj(W,H,.0012,0,H/2,-D/2,K.gMad);cj(.0012,H,D,W/2,H/2,0,K.gMad);cj(.0012,H,D,-W/2,H/2,0,K.gMad);
 const ta=new THREE.Group();ta.position.set(0,H,-D/2);const tg=new THREE.CylinderGeometry(D/2,D/2,W,14,1,false,0,Math.PI);tg.rotateZ(Math.PI/2);tg.rotateX(Math.PI);const tb=tg.attributes.position;let my=0;for(let k=0;k<tb.count;k++)my+=tb.getY(k);if(my<0)tg.rotateX(Math.PI);const tm=new THREE.Mesh(tg,K.gMad);tm.position.set(0,0,D/2);ta.add(tm);co.add(ta);
 for(const x of[-W*.36,0,W*.36]){cj(.0022,H+.0006,.0008,x,H/2,D/2+.0008,K.gHie);const a=new THREE.Mesh(new THREE.TorusGeometry(D/2+.0004,.0007,6,14,Math.PI),K.gHie);a.rotation.y=Math.PI/2;a.position.set(x,0,D/2);ta.add(a)}cj(.0045,.005,.0014,0,H-.001,D/2+.0012,K.gHie);
 const mo=new THREE.SphereGeometry(1,16,8,0,6.2832,0,1.5708);mo.scale(W*.46,.0045,D*.45);const mt=[K.gOro,K.gPla,K.gGem][i],mm=new THREE.Mesh(mo,mt);mm.position.y=H*.62;co.add(mm);for(let k=0;k<26;k++){const ge=i===2?new THREE.OctahedronGeometry(.0013+.0012*r()):new THREE.CylinderGeometry(.0017,.0017,.0004,10),q=new THREE.Mesh(ge,k%4?mt:K.gOro),a=r()*6.28,l=Math.sqrt(r());q.position.set(Math.cos(a)*l*W*.42,H*.62+.0045*Math.sqrt(1-l*l*.9),Math.sin(a)*l*D*.4);q.rotation.set(r()*2,r()*6,r()*2);co.add(q)}
 pe.updateMatrixWorld(true);const c=pe.localToWorld(new THREE.Vector3(-.115,.024,.004));c.y=Math.max(c.y,B.hB(c.x,c.z)+.002);co.position.copy(c);co.rotation.set(.12,p[2]+.5,-.1);g.add(co);const bc=galLuz(.09);bc.material.depthTest=false;bc.position.copy(c);bc.position.y+=.012;g.add(bc);
 const hz=galLuz(1);hz.scale.set(.075,(B.WY-c.y)*1.7,1);hz.position.set(c.x,c.y+(B.WY-c.y)*.42,c.z);g.add(hz);
 // doblones alrededor y por encima del casco
 const ge=new THREE.CylinderGeometry(.0068,.0068,.0014,24);ge.rotateX(Math.PI/2);const M=[];for(let k=0;k<GAL_N;k++){let x=c.x,y=c.z;for(let q=0;q<20;q++){const a=k/GAL_N*6.283+(r()-.5)*.5,d=.13+(k%3)*.11+r()*.05;x=p[0]+Math.cos(a)*d;y=p[1]+Math.sin(a)*d;if(cell(x,y).t===0)break}
  const m=new THREE.Mesh(ge,K.gOro),z=Math.min(B.WY-.06,B.hB(x,y)+.026+(k%4===3?.075:0)+r()*.02);m.position.set(x,z,y);const l=galLuz(.045);l.position.copy(m.position);g.add(m,l);M.push({m,l,x,y,z,ph:r()*6})}
 B.W.add(g);GAL.O={g,co,ta,c,bc,hz,M,ab:0,t:[]}}
function galTick(dt){const G=GAL;if(!G.on)return;if(MODO!=='nado'||!BUC.on){if(!G.telon){galPara();G.prev=null}return}const B=BUC;if(!B.W)return;
 if(!G.O){const pe=B.fauna&&B.fauna.pec.get(G.i);if(!pe)return;galMonta(pe)}
 const O=G.O,now=performance.now()/1000,z=P.z||0,X=pcam.position,vis=(x,y,z)=>Math.exp(-1.5*Math.hypot(x-X.x,y-X.y,z-X.z));if(!G.ficha&&!G.telon)G.t+=dt;else P.v=0;
 for(const q of O.M)if(q.l.parent){const m=q.m;m.rotation.y=now*2+q.ph;m.position.y=q.l.position.y=q.z+Math.sin(now*1.5+q.ph)*.003;q.l.material.opacity=.75*vis(q.x,m.position.y,q.y);
   if(!G.ficha&&Math.hypot(q.x-P.x,q.y-P.y,m.position.y-z)<.036){O.g.remove(m,q.l);G.dob++;try{sonMoneda()}catch(e){}mostrar('🪙 Doblón '+G.dob+' de '+GAL_N)}}
 const c=O.c,dh=Math.hypot(c.x-P.x,c.z-P.y),abr=G.fase!=='bucea';if(!abr&&!G.ficha&&Math.hypot(dh,c.y+.01-z)<.05){G.fase='sube';mostrar('💰 '+GAL_S[G.i].te);try{sonMoneda();setTimeout(sonMoneda,180);setTimeout(sonMoneda,360)}catch(e){}try{padVibra(.6,.4,300)}catch(e){}}
 O.ab+=((abr?1:0)-O.ab)*Math.min(1,dt*3);O.ta.rotation.x=-1.9*O.ab;O.bc.material.opacity=(.42+.12*Math.sin(now*2.4)+.1*O.ab)*vis(c.x,c.y,c.z);O.bc.scale.setScalar(.08+.03*O.ab);O.hz.material.opacity=(.26+.06*Math.sin(now*1.7))*(1-O.ab)*Math.min(1,dh*6);
 // lo que falta y hacia dónde
 const fx=Math.cos(P.a),fy=-Math.sin(P.a),ex=c.x-P.x,ey=c.z-P.y,an=Math.atan2(-ex*fy+ey*fx,ex*fx+ey*fy),me=v=>Math.round(v*70);
 if((G.h=(G.h||0)-dt)<=0){G.h=.1;GALH.innerHTML=G.fase==='bucea'?`<span class="fl" style="transform:rotate(${an.toFixed(2)}rad)">⬆</span><span>Cofre a ${me(dh)} m${z-c.y>.05?` <small>y ${me(z-c.y)} m más abajo</small>`:''}</span><span>🪙 ${G.dob}/${GAL_N}</span><span>${galSegs(G.t)}</span>`
   :`<span class="fl">⬆</span><span>Sube a la superficie con el tesoro</span><span>🪙 ${G.dob}/${GAL_N}</span><span>${galSegs(G.t)}</span>`}
 if(G.fase==='sube'&&!G.ficha&&!G.telon&&z>B.WY-.02){G.fase='fin';const S=GAL_S[G.i],d=GALD[S.id]||{n:0,t:1e9,dob:0},antes=galHechos(),nuevo=!d.n,rec=G.t<d.t;GALD[S.id]={n:d.n+1,t:Math.min(d.t,G.t),dob:Math.max(d.dob,G.dob)};try{localStorage.setItem('gtvigo_galeones',JSON.stringify(GALD))}catch(e){}
  const todo=antes<3&&galHechos()===3,mon=G.dob*5+(nuevo?100:30)+(todo?300:0);try{taxiMon(mon)}catch(e){}GALH.hidden=true;const pr=GAL_S.findIndex(q=>!(GALD[q.id]&&GALD[q.id].n));if(pr>=0)G.sel=pr;galFicha({te:'💰 '+S.te,dob:G.dob,t:G.t,rec,mon,todo})}}
// ---------- fin de galeones.js
