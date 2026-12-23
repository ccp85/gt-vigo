// ================= Minijuego: Salvamento Marítimo · salvamento.js (lo mete edit_salvamento.py) =================
// Rescates en helicóptero por la ría. Empieza en el Monte do Castro, junto al helicóptero rojo aparcado. En el menú principal, «Minijuegos» →
// «Salvamento Marítimo»; en el GPS (mapa), 🚁 Salvamento Marítimo.
//  - Guardia completa: cinco avisos seguidos (o uno suelto, a elegir en la ficha):
//    1 barco volcado en medio de la ría · 2 mujer arrastrada por las olas en la playa de Patos · 3 senderista herida en los acantilados de las Cíes ·
//    4 velero en llamas frente a Moaña · 5 piragüista perdido de noche en la ensenada de San Simón, tras el puente de Rande (se busca con el foco).
//  - La línea azul del GPS te lleva volando a cada aviso. Al llegar, ponte encima, entre 10 y 35 m de altura y casi quieto: la grúa baja sola, el
//    rescatador engancha a la víctima y la suben. Luego la línea lleva al sitio donde espera la ambulancia: aterriza en la H.
//  - La línea azul en vuelo (gpsVuelo) sirve para cualquier destino del GPS cuando vas en helicóptero o avión, no solo aquí.
// Récords en el navegador (gtvigo_salvamento). En la consola, __SV.
const SV={on:false,ficha:false,ruta:false,cerca:false,fase:'',i:0,L:[],m:null,V:[],G:null,E:null,EV:null,grua:null,len:0,kc:0,t:0,lim:0,pts:0,vidas:0,perdidas:0,mon:0,res:[],vel:1.9,aire:0,hudT:0,msgT:0};window.__SV=SV;
const SV_BASE=[86.6,28.6,2.0];   // el helicóptero rojo del Castro
const SV_R=.2,SV_ALT=[.14,.5];   // radio para bajar la grúa y altura sobre la víctima (unidades del juego: 1 = 70 m)
let SVD=null;try{SVD=JSON.parse(localStorage.getItem('gtvigo_salvamento')||'null')}catch(e){}
SVD=Object.assign({sel:'todo',vidas:0,guardias:0,pts:0,hechas:{}},SVD||{});
function svGuardar(){try{localStorage.setItem('gtvigo_salvamento',JSON.stringify(SVD))}catch(e){}}
// ---- los avisos: dónde (p), quién (gente), dónde se entrega (e) y qué se cuenta por la radio
const SV_MIS=[
 {id:'volcado',ico:'🚤',n:'Barco volcado',sub:'En medio de la ría',p:()=>[55,5],e:()=>[97.7,12.8],en:'muelle del Areal',aviso:'Barco volcado en medio de la ría: tres tripulantes en el agua',cerca:'Hay tres personas: una sobre el casco y dos en el agua',crea:svVolcado},
 {id:'patos',ico:'🌊',n:'Mujer en apuros en Patos',sub:'Playa de Patos, Nigrán',p:()=>{const s=sgSpot();return s?[s.S[0]-s.n[0]*1.5,s.S[1]-s.n[1]*1.5]:[-25.4,129.6]},e:()=>{const s=sgSpot();return s?[s.B[0]+s.n[0]*.1,s.B[1]+s.n[1]*.1]:[-23.27,131.64]},en:'playa de Patos',
  aviso:'Una mujer se está ahogando en la playa de Patos: las olas no la dejan volver',cerca:'¡Ahí está! Las olas la cubren, date prisa',prisa:.85,crea:svPatos},
 {id:'cies',ico:'⛰️',n:'Senderista herida en las Cíes',sub:'Acantilados del Monte Faro',p:()=>[-82.3,47],e:()=>[-76.4,44.3],en:'playa de Rodas',aviso:'Senderista con la pierna rota en los acantilados de las Cíes',cerca:'Cuidado con el monte: baja despacio sobre la bengala naranja',crea:svCies},
 {id:'velero',ico:'🔥',n:'Velero en llamas',sub:'Frente a Moaña',p:()=>[66,-14],e:()=>[75.2,-30.3],en:'puerto de Moaña',aviso:'Velero ardiendo frente a Moaña con dos personas a bordo',cerca:'Sácalos de la proa antes de que llegue el fuego',prisa:.9,crea:svVelero},
 {id:'noche',ico:'🔦',n:'Perdido en la noche',sub:'Ensenada de San Simón, tras el puente de Rande',p:()=>[153,-50],e:()=>[SV_BASE[0]+.02,SV_BASE[1]],en:'base del Castro',aviso:'Un piragüista no ha vuelto y se ha hecho de noche: búscalo tras el puente de Rande',cerca:'Enciende el foco y busca su luz en el agua',noche:true,busca:2.6,crea:svNoche}];
MISIONES.push({id:'salvamento',ico:'🚁',n:'Salvamento Marítimo',d:'Rescates en helicóptero: un barco volcado, una mujer en apuros en Patos, las Cíes, un velero en llamas y una búsqueda de noche',ir:()=>salvamentoIr(),on:()=>SV.on||SV.ruta,fin:()=>salvamentoCancelar()});

// ---------- línea azul del GPS en vuelo: recta hasta el destino, flotando por encima del terreno y a la altura del helicóptero ----------
const GPS_MATV=new THREE.MeshBasicMaterial({color:0x2f8cff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,fog:false});
const enVuelo=()=>MODO==='heli'&&!REP.on;
function gpsVuelo(d,taxi){GPS.vuelo=true;const Q=linea([[P.x,P.y],[d[1],d[2]]]);
 // altura de la línea: 30 m por encima del suelo y del agua y 65 m sobre las casas, sin escalones (sube antes del monte y baja después)
 const n=Q.length,hz=new Float32Array(n);for(let i=0;i<n;i++){const c=cell(Q[i][0],Q[i][1]);hz[i]=Math.max(0,c.z)+(c.t===3?.95:.42)}
 for(let i=1;i<n;i++)hz[i]=Math.max(hz[i],hz[i-1]-.05);for(let i=n-2;i>=0;i--)hz[i]=Math.max(hz[i],hz[i+1]-.05);
 GPS.hz=hz;gpsSet(d,Q);GPS.taxi=!!taxi;GPS.turns=[];
 if(!taxi){GPS_DEST.position.set(d[1],groundY(d[1],d[2]),d[2]);GPS_DEST.visible=true}document.getElementById('gps').hidden=false;gpsPanelV()}
function gpsMallaV(){const Q=GPS.pts,A=GPS.acc,hz=GPS.hz;if(!hz||hz.length!==Q.length)return;const i0=GPS.idx,i1=Math.min(Q.length,i0+420),fin=A[A.length-1],pos=[],w=.026,s0=A[i0];
 const yf=groundY(Q[Q.length-1][0],Q[Q.length-1][1])+.05,pz=(P.z||0)-.075;
 const H=i=>{const s=A[i]-s0;let y=Math.max(hz[i],Math.min(pz,hz[i]+1.6));const k=Math.min(1,s/1.6);y=pz+(y-pz)*k*k*(3-2*k);const q=Math.min(1,(fin-A[i])/2.2);return yf+(y-yf)*q*q*(3-2*q)};
 const dx=Q[Q.length-1][0]-Q[0][0],dy=Q[Q.length-1][1]-Q[0][1],l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;
 for(let i=i0;i<i1-1;i++){const[ax,ay]=Q[i],[bx,by]=Q[i+1],za=H(i),zb=H(i+1);pos.push(ax+nx,za,ay+ny,bx+nx,zb,by+ny,bx-nx,zb,by-ny,ax+nx,za,ay+ny,bx-nx,zb,by-ny,ax-nx,za,ay-ny)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));GPS.mesh=new THREE.Mesh(g,GPS_MATV);GPS.mesh.renderOrder=3;GPS.mesh.frustumCulled=false;scene.add(GPS.mesh)}
function gpsPanelV(){const el=document.getElementById('gps'),e=GPS.pts[GPS.pts.length-1],dx=e[0]-P.x,dy=e[1]-P.y,d=Math.hypot(dx,dy);let da=Math.atan2(-dy,dx)-P.a;da=Math.atan2(Math.sin(da),Math.cos(da));
 const g=Math.abs(da),t=g<.25||d<.6?'Sigue recto':g>2.4?'Da la vuelta':da>0?'Gira a la izquierda':'Gira a la derecha',f=g<.25||d<.6?'⬆':g>2.4?'⤵':da>0?'⬅':'➡',seg=d/(1.6*(SV.on?SV.vel:1));
 el.innerHTML=`<b>${f}</b><div><span class="d">${fmtD(d)}</span> · ${t}<small>volando hasta ${GPS.dest[0]}</small></div><div style="margin-left:auto;text-align:right;font:500 12px var(--body)">${seg<60?Math.max(1,Math.round(seg))+' s':Math.round(seg/60)+' min'}</div>`}
// cada cuarto de segundo; devuelve true si se encarga él de la ruta. Al subir o bajar del helicóptero, la ruta cambia sola de volar a carretera
function gpsTickV(dt){if(REP.on)return false;
 if(enVuelo()&&!GPS.vuelo){if(GPS.taxi||GPS.libre)return false;gpsVuelo(GPS.dest);return true}
 if(!GPS.vuelo)return false;
 if(!enVuelo()){if(SV.on)return true;const d=GPS.dest;gpsParar();if(MODO==='coche'||MODO==='pie')gpsIniciar(d);return true}
 GPS.t-=dt;if(GPS.t>0)return true;GPS.t=.2;const Q=GPS.pts,e=Q[Q.length-1];let bi=GPS.idx,bd=1e9;
 for(let i=GPS.idx;i<Math.min(Q.length,GPS.idx+60);i++){const d=Math.hypot(Q[i][0]-P.x,Q[i][1]-P.y);if(d<bd){bd=d;bi=i}}
 if(!GPS.taxi&&Math.hypot(e[0]-P.x,e[1]-P.y)<.5){mostrar('🏁 Has llegado a '+GPS.dest[0]+' · puedes aterrizar');gpsParar();return true}
 if(bd>.45){gpsVuelo(GPS.dest,GPS.taxi);return true}
 GPS.idx=bi;gpsMalla();gpsPanelV();return true}

// ---------- ir a la base y ficha ----------
function svHeli(){let v=APARC.find(v=>v.tipo==='heli'&&Math.hypot(v.x-SV_BASE[0],v.y-SV_BASE[1])<.6);
 if(!v){const g=mkHeli(3);g.visible=true;scene.add(g);v={tipo:'heli',g,x:SV_BASE[0],y:SV_BASE[1],a:SV_BASE[2],z:groundY(SV_BASE[0],SV_BASE[1])};APARC.push(v)}else v.z=groundY(v.x,v.y);return v}
// te deja de pie junto al helicóptero, mirándolo
function svAlPie(){const v=svHeli();let q=null;for(let k=0;k<16&&!q;k++){const a=v.a+Math.PI/2+k*Math.PI/8,x=v.x+Math.cos(a)*.24,y=v.y-Math.sin(a)*.24;if(pieOK(cell(x,y).t)&&Math.abs(groundY(x,y)-v.z)<.08)q=[x,y]}
 q=q||[v.x+.2,v.y];Object.assign(P,{x:q[0],y:q[1],a:Math.atan2(-(v.y-q[1]),v.x-q[0]),v:0,z:groundY(q[0],q[1])});if(MODO!=='pie')cambiarModo('pie');camInit=false}
function salvamentoIr(){if(REP.on||RACE.on||SV.on)return;const d=SV_BASE,dd=Math.hypot(d[0]-P.x,d[1]-P.y);
 if(driving&&dd<1.2&&(MODO==='pie'||MODO==='coche'||MODO==='heli')){SV.cerca=true;svFicha('intro');return}
 if(TAXI.on)taxiFin('otro');if(window.aeActivo&&window.aeActivo())aeFin('otro');
 if(!driving)setDrive(true,'coche');
 else if(MODO!=='coche'&&MODO!=='heli'){const G=gpsGrafo(),i=G?gpsNodo(P.x,P.y):-1;if(i>=0){const A=G.ADJ[i];let a=P.a;if(A&&A.length){const j=A[0];a=Math.atan2(-(G.Y[j]-G.Y[i]),G.X[j]-G.X[i])}Object.assign(P,{x:G.X[i],y:G.Y[i],a,v:0});P.z=groundY(P.x,P.y)}cambiarModo('coche');camInit=false}
 gpsIniciar(['🚁 Salvamento Marítimo (O Castro)',d[0],d[1]]);
 if(GPS.on){SV.ruta=true;setTimeout(()=>{if(SV.ruta)mostrar('🚁 Sigue la línea azul hasta el helicóptero rojo del Castro ('+fmtD(GPS.on?GPS.acc[GPS.acc.length-1]:dd)+')')},400)}}
function salvamentoCancelar(){if(SV.on){svTerminar('menu');return}if(SV.ruta&&GPS.on&&/Salvamento/.test(GPS.dest[0]))gpsParar();SV.ruta=false;mostrar('🚁 Salvamento Marítimo cancelado')}

// ---- estilos y HTML
{const st=document.createElement('style');st.textContent=`
#svFicha{position:fixed;inset:0;z-index:40;background:rgba(6,16,32,.6);display:flex;align-items:center;justify-content:center;padding:14px}#svFicha[hidden],#svHud[hidden]{display:none!important}
#svFicha .c{background:#0f1a2b;color:#fff;border-radius:16px;max-width:600px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5);font:400 15px/1.45 var(--body)}
#svFicha img{display:block;width:100%;height:170px;object-fit:cover;object-position:50% 7%;border-radius:16px 16px 0 0}
#svFicha .in{padding:18px 20px 0}#svFicha h2{margin:0;font:400 26px/1.15 "Russo One",var(--display,var(--body))}#svFicha p{margin:6px 0 14px;color:rgba(255,255,255,.82)}
#svFicha .sel{display:grid;grid-template-columns:1fr 1fr;gap:8px}#svFicha .sel button{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid rgba(255,255,255,.25);background:none;color:#fff;border-radius:10px;padding:9px 11px;cursor:pointer;font:600 14px/1.25 var(--body)}
#svFicha .sel button i{font:400 21px/1 system-ui;flex:none}#svFicha .sel small{display:block;font:400 12.5px/1.3 var(--body);color:rgba(255,255,255,.72)}#svFicha .sel button.on{background:#fff;color:#0f1a2b;border-color:#fff}#svFicha .sel button.on small{color:#40506a}
#svFicha .rec{margin:14px 0 0;font-size:14px;color:rgba(255,255,255,.75)}#svFicha .ctl{margin:12px 0 0;font-size:14px;color:rgba(255,255,255,.75)}
#svFicha .acc{display:flex;gap:10px;margin:14px -20px 0;padding:12px 20px 18px;position:sticky;bottom:0;background:#0f1a2b}#svFicha .acc button{flex:1;border-radius:10px;padding:13px;font:700 16px var(--body);cursor:pointer}
#svFicha .go{border:0;background:#ff5a36;color:#160a06}#svFicha .no{flex:.55;border:1px solid rgba(255,255,255,.4);background:none;color:#fff}
#svFicha table{width:100%;border-collapse:collapse;margin:4px 0 12px}#svFicha td{padding:8px 0;border-bottom:1px solid rgba(255,255,255,.14)}#svFicha td:last-child{text-align:right;font-weight:700;white-space:nowrap;padding-left:10px}
#svFicha .tot{display:flex;gap:26px;margin:12px 0}#svFicha .tot b{display:block;font:400 30px/1 "Russo One",var(--display,var(--body))}#svFicha .tot span{font-size:13px;color:rgba(255,255,255,.75)}
#svHud{position:fixed;inset:0;z-index:20;pointer-events:none;font:600 14px/1.35 var(--body);color:#fff;user-select:none;-webkit-user-select:none}
#svHud .av{position:absolute;left:50%;transform:translateX(-50%);top:calc(86px + env(safe-area-inset-top,0px));width:min(430px,calc(100vw - 24px));box-sizing:border-box;background:rgba(9,17,30,.84);border-radius:12px;padding:10px 46px 11px 14px}
#svHud .av .h{display:flex;justify-content:space-between;gap:10px}#svHud .av b{font:700 15px/1.3 var(--body)}#svHud .av .n{font-weight:500;color:rgba(255,255,255,.75);white-space:nowrap}
#svHud .av .q{margin-top:3px;font-weight:500}#svHud .ba{height:7px;border-radius:4px;background:rgba(255,255,255,.2);margin-top:8px;overflow:hidden}#svHud .ba i{display:block;height:100%;background:#3ddc84}
#svHud .x{position:absolute;right:8px;top:8px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font:700 14px var(--body);cursor:pointer;pointer-events:auto}
#svHud .al{position:absolute;right:calc(18px + env(safe-area-inset-right,0px));top:50%;transform:translateY(-50%);width:92px;height:200px}
#svHud .al .r{position:absolute;right:0;top:0;bottom:0;width:14px;border-radius:7px;background:rgba(9,17,30,.7)}#svHud .al .z{position:absolute;left:0;right:0;background:#3ddc84;border-radius:7px}
#svHud .al .a{position:absolute;right:20px;transform:translateY(50%);background:rgba(9,17,30,.84);border-radius:8px;padding:3px 8px;white-space:nowrap}#svHud .al.ok .a{background:#1f9d57}
#svHud .msg{position:absolute;top:36%;left:50%;transform:translate(-50%,-50%);text-align:center;font:400 34px/1.15 "Russo One",var(--display,var(--body));text-shadow:0 2px 12px rgba(0,0,0,.65);opacity:0;transition:opacity .25s;width:min(94vw,900px)}#svHud .msg.on{opacity:1}#svHud .msg small{display:block;font:600 17px/1.35 var(--body);margin-top:4px}
@media (max-width:700px){#svFicha .sel{grid-template-columns:1fr}#svFicha img{height:110px}#svHud .msg{font-size:24px}#svHud .msg small{font-size:14px}#svHud .av{font-size:13px}#svHud .al{height:140px}}
@media (max-height:480px){#svHud .av{left:calc(12px + env(safe-area-inset-left,0px));transform:none;width:300px}#svFicha img{height:70px}#svHud .al{height:120px;top:42%}}`;document.head.appendChild(st)}
const SVF=document.createElement('div');SVF.id='svFicha';SVF.hidden=true;document.body.appendChild(SVF);
const SVH=document.createElement('div');SVH.id='svHud';SVH.hidden=true;SVH.innerHTML='<div class="av"><div class="h"><b></b><span class="n"></span></div><div class="q"></div><div class="ba"><i></i></div><button class="x" aria-label="Terminar la guardia" title="Terminar la guardia">✕</button></div><div class="al" hidden><div class="r"><div class="z"></div></div><div class="a"></div></div><div class="msg"></div>';document.body.appendChild(SVH);
SVH.querySelector('.x').onclick=()=>svTerminar('menu');
addEventListener('keydown',e=>{if(!SV.ficha)return;const c=e.code;if(c==='Tab')return;
 if(c==='Escape'){const b=SVF.querySelector('.no');b&&b.click()}else if((c==='Enter'||c==='Space')&&document.activeElement&&SVF.contains(document.activeElement)){e.stopImmediatePropagation();return}else if(c==='Enter'&&!e.repeat){const b=SVF.querySelector('.go');b&&b.click()}
 e.preventDefault();e.stopImmediatePropagation()},true);
function svFicha(modo){SV.ficha=true;for(const k in keys)keys[k]=false;const fin=modo==='fin',R=SV.fin,tactil=matchMedia('(pointer:coarse)').matches;
 const sel=`<div class="sel"><button data-m="todo"><i>🚁</i><span>Guardia completa<small>Los cinco avisos seguidos</small></span></button>${SV_MIS.map(m=>`<button data-m="${m.id}"><i>${m.ico}</i><span>${m.n}<small>${m.sub}</small></span></button>`).join('')}</div>`;
 const rec=SVD.vidas?`<div class="rec">Has rescatado a ${SVD.vidas} ${SVD.vidas===1?'persona':'personas'}${SVD.pts?`. Mejor guardia completa: ${SVD.pts} puntos`:''}.</div>`:'';
 const cuerpo=fin?`<h2>${R.tit}</h2><div class="tot"><div><b>${R.vidas}</b><span>${R.vidas===1?'persona a salvo':'personas a salvo'}</span></div><div><b>${R.pts}</b><span>puntos</span></div><div><b>${R.mon}</b><span>monedas</span></div></div>
   ${R.res.length?`<table>${R.res.map(r=>`<tr><td>${r.ico} ${r.n}</td><td>${r.txt}</td></tr>`).join('')}</table>`:''}${R.rec?'<p>Es tu mejor guardia hasta ahora.</p>':''}${sel}`
  :`<h2>Salvamento Marítimo</h2><p>Estás de guardia en el Castro con el helicóptero rojo. Vuela hasta cada aviso siguiendo la línea azul, sube a la gente con la grúa y llévala a la ambulancia.</p>${sel}${rec}
   <div class="ctl">${tactil?'▲ avanzar, ◀ ▶ girar, ⤒ ⤓ subir y bajar. Sobre la víctima, quédate quieto: la grúa baja sola.':'▲ avanzar, ◀ ▶ girar, Q o Espacio subir, Z o Mayús bajar. Sobre la víctima, quédate quieto: la grúa baja sola.'}</div>`;
 SVF.innerHTML=`<div class="c"><img src="img/menu/salvamento.jpg" alt=""><div class="in">${cuerpo}<div class="acc"><button class="no">${fin?'Seguir volando':'Ahora no'}</button><button class="go">${fin?'Otra guardia':'Empezar'}</button></div></div></div>`;
 const pinta=()=>SVF.querySelectorAll('.sel button').forEach(b=>{const s=b.dataset.m===SVD.sel;b.classList.toggle('on',s);b.setAttribute('aria-pressed',s)});pinta();
 SVF.querySelectorAll('.sel button').forEach(b=>b.onclick=()=>{SVD.sel=b.dataset.m;svGuardar();pinta()});
 const cierra=()=>{SVF.hidden=true;SV.ficha=false};
 SVF.querySelector('.go').onclick=()=>{cierra();svEmpezar(SVD.sel)};
 SVF.querySelector('.no').onclick=()=>{cierra();if(fin&&MODO!=='heli')mostrar('Sigues en el mundo abierto')};if(fin&&MODO!=='heli')SVF.querySelector('.no').textContent='Salir';
 SVF.hidden=false;setTimeout(()=>{const b=SVF.querySelector('.go');b&&b.focus({preventScroll:true})},50);if(!fin)try{gtvEv('minijuego/salvamento-ficha','Salvamento · ficha')}catch(e){}}

// ---------- piezas: gente, rescatador, ambulancia, humo y fuego ----------
const svM=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o)),svBx=(w,h,d,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return o};
const svMar=()=>-.034+Math.sin(performance.now()/900)*.0022;
function svPersona(o={},chaleco=true){const g=new THREE.Group(),p=mkPersonaR(o);g.add(p);if(chaleco){const m=svM(0xff6a13,{emissive:0x5a1c00}),r=svM(0xf2f4f5,{emissive:0x555555});
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.0088,.0092,.02,12),m);c.scale.set(.86,1,1.12);c.position.y=.0555;g.add(c);const b=new THREE.Mesh(new THREE.CylinderGeometry(.0093,.0094,.0028,12),r);b.scale.copy(c.scale);b.position.y=.055;g.add(b)}
 g.scale.setScalar(.66);g.userData.p=p;return g}
const svBrazos=(g,a,b)=>{const B=g.userData.p.userData.brazos;if(B)B.children.forEach((q,i)=>{q.rotation.z=i?b:a})};
const svPiernas=(g,a,b)=>{const B=g.userData.p.userData.piernas;if(B)B.children.forEach((q,i)=>{q.rotation.z=i?b:a})};
function svTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function svTx(){if(SV.tx)return SV.tx;const bola=(a,b,c)=>svTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,64,64)});
 return SV.tx={humo:bola('rgba(255,255,255,.75)','rgba(255,255,255,.35)','rgba(255,255,255,0)'),fuego:bola('rgba(255,250,200,1)','rgba(255,140,30,.75)','rgba(255,60,0,0)'),
  espuma:svTex(256,256,(x)=>{const g=x.createRadialGradient(128,128,40,128,128,126);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.08)');g.addColorStop(.88,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;
   x.lineCap='round';for(let i=0;i<420;i++){const a=r()*6.283,d=62+r()*56,l=3+r()*13,w=1-Math.abs(d-98)/40;x.strokeStyle='rgba(255,255,255,'+(.5*Math.max(.1,w)).toFixed(2)+')';x.lineWidth=.6+r()*1.6;x.beginPath();x.moveTo(128+Math.cos(a)*d,128+Math.sin(a)*d);x.lineTo(128+Math.cos(a+.03)*(d+l*.7),128+Math.sin(a+.03)*(d+l*.7));x.stroke()}}),
  hache:svTex(256,256,(x)=>{x.fillStyle='rgba(20,60,40,.55)';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.fillStyle='#fff';x.font='900 150px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('H',128,138)}),
  rotulo:svTex(512,72,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#fff';x.font='italic 900 50px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('SALVAMENTO',w/2,h/2+3)})}}
// columna de humo o fuego: sprites que suben, crecen y vuelven a empezar
function svHumo(G,x,y,z,o){const L=[],t=svTx();for(let i=0;i<o.n;i++){const m=new THREE.SpriteMaterial({map:o.fuego?t.fuego:t.humo,color:o.col??0xffffff,transparent:true,depthWrite:false,opacity:0,blending:o.fuego?THREE.AdditiveBlending:THREE.NormalBlending,fog:!o.fuego}),s=new THREE.Sprite(m);G.add(s);L.push({s,k:i/o.n,r:(i*37%17)/17-.5,q:(i*53%19)/19-.5})}
 return now=>{for(const q of L){const k=(now*o.v+q.k)%1;q.s.position.set(x+q.r*o.an+k*(o.vx||0),y+k*o.alto,z+q.q*o.an);q.s.scale.setScalar(o.t0+(o.t1-o.t0)*k);q.s.material.opacity=o.op*Math.sin(Math.min(1,k*4)*Math.PI/2)*(1-k)}}}
function svBaliza(col,alto=2.2,r=.05){const g=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,alto,18,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));c.position.y=alto/2;g.add(c);return g}
function svAmbulancia(){const g=new THREE.Group(),bl=svM(0xf7f7f4,{roughness:.35}),am=svM(0xffd400),na=svM(0xe8501c),ng=svM(0x15181d),cr=svM(0x1b2a38,{roughness:.1,metalness:.4}),az=new THREE.MeshBasicMaterial({color:0x2f7bff});
 g.add(svBx(.062,.052,.052,bl,-.016,.04,0),svBx(.034,.036,.05,bl,.033,.031,0),svBx(.012,.018,.046,cr,.036,.045,0),svBx(.0975,.007,.0532,am,.0008,.029,0),svBx(.0625,.005,.0528,na,-.016,.04,0),svBx(.008,.006,.036,az,.006,.069,0),svBx(.004,.016,.005,na,-.0475,.05,0),svBx(.004,.005,.016,na,-.0475,.05,0));
 for(const x of[-.028,.034])for(const z of[-.024,.024]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.0105,.0105,.008,16),ng);w.rotation.x=Math.PI/2;w.position.set(x,.0105,z);g.add(w)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.userData.luz=az;return g}
// ---- escenarios
function svVolcado(G,V,p){const b=new THREE.Group(),c=mkLancha(0xc8202a);c.rotation.x=Math.PI*.94;c.rotation.z=.07;c.position.y=.012;b.add(c);b.scale.setScalar(1.75);G.add(b);
 const caja=svM(0xe8a03a),aro=svM(0xff6a13),cosas=[];for(const[x,z,m]of[[.32,.2,0],[-.36,.12,1],[.1,-.34,0],[-.15,.4,0]]){const o=m?new THREE.Mesh(new THREE.TorusGeometry(.016,.005,8,20),aro):svBx(.026,.016,.02,caja);if(m)o.rotation.x=Math.PI/2;o.position.set(x,0,z);G.add(o);cosas.push(o)}
 V.push(svVictima({c:{ROPA:0x2f6bb0}},p[0]+.02,p[1],'casco'),svVictima({c:{ROPA:0xe2c33a}},p[0]+.5,p[1]+.3,'agua'),svVictima({mujer:true,c:{ROPA:0x3aa06a}},p[0]-.46,p[1]+.42,'agua'));
 return now=>{const y=svMar();b.position.y=y;b.rotation.set(Math.sin(now*.9)*.05,.5,Math.sin(now*.7)*.04);cosas.forEach((o,i)=>{o.position.y=y+.004+Math.sin(now*1.6+i)*.003});V[0].y=y+.078+Math.sin(now*.9)*.002}}
function svPatos(G,V,p){const s=sgSpot(),n=s?s.n:[.62,.78],a=-Math.atan2(n[1],n[0]),t=svTx(),olas=[];
 V.push(svVictima({mujer:true,ropa:'bikini',peinado:'melena',c:{BANO:0xe0245e}},p[0],p[1],'olas',false));
 // olas que vienen del mar, le pasan por encima y rompen hacia la arena
 const L=2.6,N=22,geo=new THREE.PlaneGeometry(.62,L,14,N).rotateX(-Math.PI/2),q=geo.attributes.position,col=new Float32Array(q.count*4);
 for(let i=0;i<q.count;i++){const u=q.getX(i)/.31,z=q.getZ(i)/(L/2),w=Math.pow(Math.max(0,1-z*z),.6),r=Math.sin(i*12.9898)*43758.5453,rn=r-Math.floor(r),h=Math.pow(Math.max(0,Math.cos(u*Math.PI/2)),1.7)*.066*w*(.86+.14*Math.sin(z*9));
  q.setY(i,h);q.setX(i,q.getX(i)+h*.9+.06*Math.sin(z*3.1));const e=Math.min(1,Math.max(0,(h-.036)/.03)*(.35+.9*rn));col[i*4]=.07+.85*e;col[i*4+1]=.27+.68*e;col[i*4+2]=.34+.63*e;col[i*4+3]=Math.min(1,h/.022)*Math.min(1,w*1.6)}
 geo.setAttribute('color',new THREE.BufferAttribute(col,4));geo.computeVertexNormals();
 for(let k=0;k<4;k++){const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,transparent:true,opacity:.92,side:THREE.DoubleSide}));m.rotation.y=a;G.add(m);
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.4,L*.9).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t.espuma,transparent:true,opacity:.4,depthWrite:false}));f.position.set(-.36,.008,0);m.add(f);olas.push(m)}
 return now=>{let tapa=0;olas.forEach((m,k)=>{const u=((now*.17+k/4)%1),d=-1.9+u*3.1;const c=Math.min(1,u*5,(1-u)*4);m.position.set(n[0]*d,-.036,n[1]*d);m.scale.set(1,Math.max(.02,c),1);m.material.opacity=.92*c;m.children[0].material.opacity=.35*c;tapa=Math.max(tapa,c*Math.exp(-Math.pow((d)/.17,2)))});const v=V[0];v.y=-.032+tapa*.05;v.tapa=tapa}}
function svCies(G,V,p){V.push(svVictima({mujer:true,peinado:'coleta',c:{ROPA:0x36b0c9,PANT:0x4a4f58}},p[0],p[1],'tierra',false));
 const mo=svBx(.012,.016,.009,svM(0xd23b2b),.03,.008,.02);G.add(mo);const h=svHumo(G,-.06,.01,-.05,{n:16,v:.22,alto:.75,an:.03,t0:.05,t1:.34,op:.75,col:0xff7a2a,vx:.22});
 return now=>{const y=groundY(p[0],p[1]);if(Math.abs(y-G.position.y)>.004)G.position.y=y;V[0].y=y;h(now)}}
function svVelero(G,V,p){const b=new THREE.Group(),v=mkVelero(0xf4f3ee,0xf4f3ee);b.add(v);b.scale.setScalar(2.1);G.add(b);b.rotation.y=.6;
 const f=svHumo(b,-.03,.02,0,{fuego:1,n:16,v:.9,alto:.075,an:.034,t0:.045,t1:.012,op:.95}),h=svHumo(b,-.03,.07,0,{n:18,v:.2,alto:.6,an:.03,t0:.05,t1:.3,op:.7,col:0x26262a,vx:-.3});
 const c=Math.cos(.6),s=Math.sin(.6),pr=u=>[p[0]+u*c,p[1]-u*s];const a=pr(.125),q=pr(.42);V.push(svVictima({c:{ROPA:0xf2f2f2}},a[0],a[1],'cubierta'),svVictima({mujer:true,c:{ROPA:0xd2453b}},q[0],q[1]+.12,'agua'));
 return now=>{const y=svMar();b.position.y=y;b.rotation.x=Math.sin(now*1.1)*.05;f(now);h(now);V[0].y=y+.032}}
function svNoche(G,V,p){const a=Math.random()*6.283,r=1+Math.random()*1.3,x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r*.8,k=new THREE.Group(),m=svM(0xf0c419,{roughness:.35,emissive:0x2a2000});
 const c=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),m);c.scale.set(.085,.009,.014);k.add(c);k.position.set(x-p[0]+.07,0,y-p[1]+.02);G.add(k);
 const v=svVictima({c:{ROPA:0x2f8cff}},x,y,'agua');const l=new THREE.Mesh(new THREE.SphereGeometry(.0035,8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}));l.position.y=.062;v.g.add(l);
 const ha=new THREE.Sprite(new THREE.SpriteMaterial({map:svTx().fuego,color:0xffe0a0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));ha.scale.setScalar(.16);ha.position.y=.062;v.g.add(ha);v.luz=[l,ha];V.push(v);
 return now=>{const y_=svMar();k.position.y=y_+.004;k.rotation.set(Math.sin(now)*.12,1.1,0);const on=now%1.1<.22;l.visible=ha.visible=on||v.e!=='espera'&&on}}
function svVictima(o,x,z,donde,chaleco=true){const g=svPersona(o,chaleco);g.traverse(q=>{if(q.isMesh)q.castShadow=true});g.position.set(x,0,z);scene.add(g);return{g,x,z,y:0,donde,e:'espera',a:Math.random()*6.283,f:Math.random()*6}}
function svVictimaTick(v,now){if(v.e!=='espera'&&v.e!=='agarre')return;const g=v.g,w=Math.sin(now*7+v.f);g.rotation.set(0,v.a+Math.sin(now*.5+v.f)*.4,0);
 if(v.donde==='agua'||v.donde==='olas'){if(v.donde==='agua')v.y=svMar()-.031+Math.sin(now*1.7+v.f)*.003;g.position.set(v.x,v.y,v.z);const h=v.donde==='olas'&&v.tapa>.6;svBrazos(g,h?2.9:2.5+w*.45,h?2.7:2.2-w*.5);svPiernas(g,.25+w*.2,-.2-w*.2);g.rotation.z=v.donde==='olas'?Math.sin(now*1.3)*.25:0}
 else if(v.donde==='tierra'){g.position.set(v.x,v.y-.024,v.z);svPiernas(g,1.5,1.35);svBrazos(g,2.6+w*.35,-.3)}
 else{g.position.set(v.x,v.y,v.z);if(v.donde==='casco'){g.position.y-=.024;svPiernas(g,1.4,1.4)}svBrazos(g,2.6+w*.4,2.6-w*.4)}}

// ---- la grúa: brazo, cable, gancho y el rescatador colgado (van aparte del helicóptero, en la escena)
function svGrua(){if(SV.grua)return SV.grua;const g=new THREE.Group(),am=svM(0xffc21a),gr=svM(0x30343a,{metalness:.5});
 const br=svBx(.012,.008,.05,am,.01,.105,.055),mo=svBx(.02,.014,.016,gr,.01,.1,.078);g.add(br,mo);
 const t=svTx().rotulo;for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.PlaneGeometry(.1,.014),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));r.position.set(-.115,.0815,s*.0175);if(s<0)r.rotation.y=Math.PI;g.add(r)}
 const ca=new THREE.Mesh(new THREE.CylinderGeometry(.0011,.0011,1,6),new THREE.MeshBasicMaterial({color:0x23262b}));ca.visible=false;scene.add(ca);
 const re=svPersona({c:{ROPA:0xff5a13,ROPA2:0xd9480a,PANT:0xff5a13,PANT2:0xd9480a,ZAP:0x15181d}},false),cas=new THREE.Mesh(new THREE.SphereGeometry(.0072,14,10),svM(0xf4f4f0,{roughness:.3}));cas.position.y=.0775;re.add(cas);re.visible=false;scene.add(re);svBrazos(re,2.6,2.3);svPiernas(re,.35,-.1);
 const esp=[];for(let i=0;i<3;i++){const e=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:svTx().espuma,transparent:true,depthWrite:false,opacity:0}));e.visible=false;scene.add(e);esp.push(e)}
 const fo=new THREE.Mesh(new THREE.ConeGeometry(1,1,28,1,true).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:0xfff2c8,transparent:true,opacity:.1,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));fo.visible=false;scene.add(fo);
 const di=new THREE.Mesh(new THREE.CircleGeometry(1,36).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:svTx().humo,color:0xfff2c8,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));di.visible=false;scene.add(di);
 SV.grua={g,ca,re,esp,fo,di,x:0,y:0,z:0};return SV.grua}
function svGruaQuita(){const q=SV.grua;if(!q)return;heli.remove(q.g);for(const o of[q.ca,q.re,q.fo,q.di,...q.esp])scene.remove(o);SV.grua=null}
function svGruaTick(dt,now){const q=svGrua();if(q.g.parent!==heli){heli.add(q.g)}
 // el gancho sale del brazo, a la derecha de la cabina
 heli.updateMatrixWorld();const w=SV.v3||(SV.v3=new THREE.Vector3());w.set(.01,.095,.078);heli.localToWorld(w);q.x=w.x;q.y=w.y;q.z=w.z;
 const fuera=SV.len>.004;q.ca.visible=q.re.visible=fuera&&heli.visible;if(fuera){const os=Math.sin(now*1.7)*.02*Math.min(1,SV.len*2),hx=w.x+os,hz=w.z+Math.cos(now*1.3)*.012*Math.min(1,SV.len*2),hy=w.y-SV.len;SV.gan=[hx,hy,hz];
  q.ca.position.set((w.x+hx)/2,(w.y+hy)/2,(w.z+hz)/2);q.ca.scale.set(1,SV.len,1);q.ca.quaternion.setFromUnitVectors(SV.up||(SV.up=new THREE.Vector3(0,1,0)),(SV.v4||(SV.v4=new THREE.Vector3())).set(w.x-hx,w.y-hy,w.z-hz).normalize());
  q.re.position.set(hx,hy-.056,hz);q.re.rotation.y=now*.5}
 // rociones: el aire de las palas levanta espuma en el agua
 const mar=cell(P.x,P.y).t===0,al=P.z+.04;q.esp.forEach((e,i)=>{const k=(now*.8+i/3)%1,v=mar&&al<.95&&heli.visible;e.visible=v;if(v){e.position.set(P.x,-.024+i*.0008,P.y);e.scale.setScalar(.25+k*(.55+al*.5));e.material.opacity=(1-k)*Math.min(1,k*5)*.7*(1-al/.95)}});
 // foco de noche
 const f=SV.foco&&heli.visible;q.fo.visible=q.di.visible=!!f;if(f){const va=SV.visto&&SV.act&&Math.hypot(SV.act.x-P.x,SV.act.z-P.y)<1?SV.act:null,fx=va?va.x:P.x+Math.cos(P.a)*.25,fz=va?va.z:P.y-Math.sin(P.a)*.25,y=Math.max(-.02,groundY(fx,fz)+.012),h=Math.max(.05,P.z-y),L=Math.hypot(h,fx-P.x-Math.cos(P.a)*.07,fz-P.y+Math.sin(P.a)*.07),r=.1+h*.32;
  q.di.position.set(fx,y,fz);q.di.scale.set(r*1.25,1,r*1.25);q.fo.position.set(P.x+Math.cos(P.a)*.07,P.z,P.y-Math.sin(P.a)*.07);q.fo.scale.set(r,L,r);
  q.fo.quaternion.setFromUnitVectors((SV.dn||(SV.dn=new THREE.Vector3(0,-1,0))),SV.v4||(SV.v4=new THREE.Vector3()));SV.v4.set(fx-q.fo.position.x,y-P.z,fz-q.fo.position.z).normalize();q.fo.quaternion.setFromUnitVectors(SV.dn,SV.v4)}}

// ---- sonidos
function svSnd(t){try{if(!AC||!master||!soundOn)return;const T=AC.currentTime,ton=(f,d,g,t0=0,ty='sine')=>{const o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.value=f;q.gain.setValueAtTime(0,T);q.gain.setValueAtTime(g,T+t0);q.gain.exponentialRampToValueAtTime(.0005,T+t0+d);o.connect(q);q.connect(master);o.start(T);o.stop(T+t0+d+.02)};
 if(t==='radio'){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=2200;f.Q.value=1.4;g.gain.setValueAtTime(.16,T);g.gain.setValueAtTime(.16,T+.16);g.gain.exponentialRampToValueAtTime(.0005,T+.24);s.connect(f);f.connect(g);g.connect(master);s.start(T);s.stop(T+.3);ton(1150,.09,.13,.26,'square');ton(1150,.09,.13,.4,'square')}
 else if(t==='ok')[523,659,784,1047].forEach((f,i)=>ton(f,.35,.17,i*.09,'triangle'));else if(t==='mal')[330,262,196].forEach((f,i)=>ton(f,.4,.16,i*.16,'triangle'));
 else if(t==='bip')ton(1500,.07,.11,0,'square');else if(t==='gancho'){ton(900,.05,.14,0,'square');ton(620,.09,.12,.06,'square')}else if(t==='torno')ton(210,.09,.09,0,'sawtooth')}catch(e){}}
function svMsg(t,s='',d=2.6){const m=SVH.querySelector('.msg');m.textContent=t;if(s){const x=document.createElement('small');x.textContent=s;m.appendChild(x)}m.classList.add('on');SV.msgT=d}

// ---------- la guardia ----------
function svEmpezar(id){if(!driving||SV.on)return;if(!(MODO==='heli'&&!(window.__AVI&&__AVI.on))){if(Math.hypot(P.x-SV_BASE[0],P.y-SV_BASE[1])>1.6)return;svAlPie()}
 if(TAXI.on)taxiFin('otro');if(GPS.on)gpsParar();SV.ruta=false;const L=id==='todo'?SV_MIS.slice():SV_MIS.filter(m=>m.id===id);if(!L.length)return;
 Object.assign(SV,{on:true,L,todo:id==='todo',i:-1,m:null,V:[],fase:'subir',t:0,lim:0,pts:0,vidas:0,perdidas:0,abordo:0,res:[],len:0,kc:0,foco:false,msgT:0,t0:performance.now(),prevCielo:{modo:CIELO.modo,h:CIELO.h},hora:null});
 SV.prevT=TIEMPO.modo==='auto'?'auto':null;if(SV.prevT)TIEMPO.modo='despejado';   // de guardia no entra la niebla al azar (si has fijado tú el clima, se respeta)
 CIELO.modo='salvamento';if(CIELO.h<8.5||CIELO.h>19.5)CIELO.h=11.5;CIELO.txt='';
 SVH.hidden=false;document.body.classList.add('svg');svSnd('radio');svMsg('🚁 ¡A volar!',MODO==='heli'?'':'Sube al helicóptero rojo');try{gtvEv('minijuego/salvamento','Salvamento '+id)}catch(e){}}
function svLimpia(){if(SV.G){scene.remove(SV.G);SV.G=null}for(const v of SV.V)scene.remove(v.g);SV.V=[];SV.anima=null;if(SV.mk){scene.remove(SV.mk);SV.mk=null}}
function svEntregaQuita(){if(SV.E){scene.remove(SV.E.g);SV.E=null}}
function svMision(){svLimpia();SV.i++;if(SV.i>=SV.L.length){svTerminar('fin');return}
 const m=SV.m=SV.L[SV.i],p=m.p();SV.p=p;SV.G=new THREE.Group();SV.G.position.set(p[0],0,p[1]);scene.add(SV.G);SV.anima=m.crea(SV.G,SV.V,p);
 SV.mk=svBaliza(0xff8a1a,2.4,m.busca?.5:.05);SV.mk.position.set(p[0],m.id==='cies'?groundY(p[0],p[1]):0,p[1]);if(m.busca)SV.mk.children[0].material.opacity=.07;scene.add(SV.mk);
 const d=Math.hypot(p[0]-P.x,p[1]-P.y);SV.lim=Math.round((30+d/2.3+SV.V.length*24+(m.busca?55:0))*(m.prisa||1));SV.t=0;SV.fase='ida';SV.abordo=0;SV.llego=false;SV.visto=!m.busca;SV.hora=m.noche?22.7:null;if(SV.prevT)TIEMPO.modo=m.id==='patos'?'nubes':'despejado';SV.foco=false;
 svRuta([m.ico+' '+m.n,p[0],p[1]]);svSnd('radio');svMsg(m.ico+' '+m.n,m.aviso,5)}
function svRuta(d){if(GPS.on)gpsParar();if(enVuelo())gpsVuelo(d,true);SV.dest=d}
function svEntrega(){svEntregaQuita();const m=SV.m,p=m.e(),g=new THREE.Group(),h=new THREE.Mesh(new THREE.PlaneGeometry(.52,.52).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:svTx().hache,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));h.renderOrder=2;g.add(h);
 // la ambulancia, en el lado con suelo firme y llano; la H, por encima del punto más alto del círculo
 const y0=groundY(p[0],p[1]);let mj=null,mv=1e9,yh=0;for(let k=0;k<16;k++){const a=k*Math.PI/8,q=[p[0]+Math.cos(a)*.44,p[1]+Math.sin(a)*.44],w=[p[0]+Math.cos(a+.3)*.36,p[1]+Math.sin(a+.3)*.36],y=groundY(q[0],q[1]);yh=Math.max(yh,groundY(p[0]+Math.cos(a)*.24,p[1]+Math.sin(a)*.24)-y0);
  const v=Math.abs(y-y0)+Math.abs(groundY(w[0],w[1])-y0)+(cell(q[0],q[1]).t?0:9)+(cell(w[0],w[1]).t?0:9)+Math.max(0,sueloHeli(q[0],q[1])-y-.01)*20;if(v<mv){mv=v;mj={a,y:y-y0}}}
 h.position.y=.012+Math.min(.05,yh);const am=svAmbulancia();am.position.set(Math.cos(mj.a)*.44,mj.y+.004,Math.sin(mj.a)*.44);am.rotation.y=-mj.a+Math.PI/2+.2;g.add(am);const sitio=(o,k)=>{const x=Math.cos(mj.a+k)*.36,z=Math.sin(mj.a+k)*.36;o.position.set(x,groundY(p[0]+x,p[1]+z)-y0+.004,z);o.rotation.set(0,Math.atan2(z,-x),0)};const san=svPersona({mujer:true,c:{ROPA:0xffd400,ROPA2:0xe0b800,PANT:0x1f3f7a}},false);sitio(san,-.3);g.add(san);svBrazos(san,2.4,-.2);
 const b=svBaliza(0x3ddc84,2.4);g.add(b);g.position.set(p[0],groundY(p[0],p[1]),p[1]);scene.add(g);SV.E={g,p,b,am,sitio,gente:[],t:0};SV.fase='entrega';SV.foco=false;if(SV.mk)SV.mk.visible=false;
 svRuta(['🚑 '+m.en[0].toUpperCase()+m.en.slice(1),p[0],p[1]]);svSnd('radio')}
function svEntregado(){const m=SV.m,n=SV.abordo,E=SV.E;E.b.visible=false;const s=Math.max(0,1-SV.t/SV.lim),est=SV.perdidasM?1:s>.3?3:s>.12?2:1,pt=n*100+Math.round(s*200);SV.pts+=pt;SV.vidas+=n;SVD.vidas+=n;SVD.hechas[m.id]=Math.max(SVD.hechas[m.id]||0,est);svGuardar();
 SV.res.push({ico:m.ico,n:m.n,txt:'★'.repeat(est)+'☆'.repeat(3-est)+' '+pt});for(let i=0;i<n;i++){const v=SV.V[i];if(!v)break;scene.remove(v.g);const q=v.g;svPiernas(q,0,0);svBrazos(q,2.7,2.7);E.sitio(q,.24+i*.14);q.visible=true;E.g.add(q);E.gente.push(q)}SV.V=[];
 GPS.on&&gpsParar();SV.fase='pausa';SV.pau=3.4;svSnd('ok');svMsg(n===1?'¡A salvo!':'¡Todos a salvo!','+'+pt+' puntos',3.2)}
function svFallo(){SV.perdidasM=true;const quedan=SV.V.filter(v=>v.e!=='dentro');for(const v of quedan){v.g.visible=false;v.e='fuera'}SV.V=SV.V.filter(v=>v.e==='dentro');SV.perdidas+=quedan.length;SV.len=0;svSnd('mal');
 if(SV.abordo){svMsg('⏱️ Se acabó el tiempo','La lancha de Salvamento recoge a los demás. Lleva a los que tienes a bordo',4);svEntrega()}
 else{SV.res.push({ico:SV.m.ico,n:SV.m.n,txt:'Llegó antes la lancha'});svMsg('⏱️ Demasiado tarde','La lancha de Salvamento ha llegado antes que tú',4);GPS.on&&gpsParar();if(SV.mk)SV.mk.visible=false;SV.fase='pausa';SV.pau=4}}
function svTerminar(motivo){if(!SV.on)return;SV.on=false;SVH.hidden=true;document.body.classList.remove('svg');if(GPS.on&&GPS.vuelo&&GPS.taxi)gpsParar();svLimpia();svGruaQuita();const E=SV.E;if(E){E.b.visible=false;if(motivo==='fin')setTimeout(()=>{if(SV.E===E&&!SV.on)svEntregaQuita()},45000);else svEntregaQuita()}
 if(SV.prevT){TIEMPO.modo='auto';SV.prevT=null}SV.foco=false;const C=SV.prevCielo;if(C){CIELO.modo=C.modo;CIELO.h=C.h;CIELO.txt='';SV.prevCielo=null}
 const bien=motivo==='fin';SV.cerca=true;if(motivo==='salir'||!bien&&!SV.vidas){if(motivo!=='salir')mostrar('🚁 Guardia terminada');return}
 const mon=SV.vidas*5+Math.floor(SV.pts/100)+(bien&&SV.todo&&!SV.perdidas?30:0),rec=bien&&SV.todo&&SV.pts>SVD.pts;if(rec)SVD.pts=SV.pts;if(bien&&SV.todo)SVD.guardias++;svGuardar();taxiMon(mon);
 SV.fin={tit:!bien?'Guardia interrumpida':!SV.vidas?'Hoy no ha podido ser':SV.todo?'¡Guardia cumplida!':'¡Rescate conseguido!',vidas:SV.vidas,pts:SV.pts,mon,res:SV.res,rec};svFicha('fin')}
window.salvamentoSalir=()=>{if(SV.on)svTerminar('salir');SV.ruta=false};
// la cámara, al rescatar, se pone de lado y mira entre el helicóptero y la víctima
function svCam(w){if(!SV.on)return;const k=SV.kc;if(k<.01)return;const c=Math.cos(P.a),s=-Math.sin(P.a);SV.vw=SV.vw||new THREE.Vector3();SV.vw.set(P.x-c*.58-s*.5,P.z+.17,P.y-s*.58+c*.5);w.lerp(SV.vw,k)}
function svLook(l){if(!SV.on||SV.kc<.01||SV.obj==null)return;l.lerp((SV.vl||(SV.vl=new THREE.Vector3())).set(P.x,(P.z+SV.obj)/2+.15,P.y),SV.kc)}
function svHud(){const m=SV.m,q=SVH,el=s=>q.querySelector(s),r=Math.max(0,1-SV.t/SV.lim);
 el('.av b').textContent=SV.fase==='subir'||!m?'Salvamento Marítimo':m.n;el('.av .n').textContent=SV.L.length>1&&m?'Aviso '+(SV.i+1)+' de '+SV.L.length:'';
 const f=q.querySelector('.ba');f.hidden=SV.fase!=='ida'&&SV.fase!=='rescate';f.style.display=f.hidden?'none':'';const b=f.firstChild;b.style.width=(r*100).toFixed(1)+'%';b.style.background=r>.4?'#3ddc84':r>.18?'#ffc21a':'#ff4a36';el('.av .q').textContent=SV.txt||'';
 const a=el('.al');a.hidden=SV.altu==null;a.style.display=a.hidden?'none':'';if(SV.altu!=null){const Y=v=>Math.max(0,Math.min(100,v/.9*100));el('.al .z').style.bottom=Y(SV_ALT[0])+'%';el('.al .z').style.height=Y(SV_ALT[1])-Y(SV_ALT[0])+'%';const A=el('.al .a'),ok=SV.altu>=SV_ALT[0]&&SV.altu<=SV_ALT[1];A.style.bottom=Y(SV.altu)+'%';A.textContent=(ok?'':SV.altu<SV_ALT[0]?'Sube · ':'Baja · ')+Math.max(0,Math.round(SV.altu*70))+' m';a.classList.toggle('ok',ok)}}
// acercamiento: al llegar al objetivo la velocidad se limita sola para no pasarse, y con las manos quietas se corrige la posición
function svAsiste(dt,x,y,iman){const dx=x-P.x,dy=y-P.y,d=Math.hypot(dx,dy),v=(Math.cos(P.a)*dx-Math.sin(P.a)*dy);if(d<4.5&&P.v>0&&v>0)P.v=Math.min(P.v,.22+Math.max(0,d-.12)*.85);if(d<.7&&P.v>0&&v<0)P.v*=Math.pow(.04,dt);
 if(iman&&d<.6&&!keys.up&&!keys.down){P.v*=Math.pow(.05,dt);const k=Math.min(1,dt*1.8);P.x+=dx*k;P.y+=dy*k}return d}
function salvamentoTick(dt){if(typeof MAPA==='undefined'||!MAPA)return;dt=Math.min(dt,.05);const now=performance.now()/1000,B=SV_BASE,db=Math.hypot(B[0]-P.x,B[1]-P.y);
 if(!SV.on){// en el mundo: aro junto al helicóptero del Castro y llegada por la línea azul
  const libre=!RACE.on&&!REP.on&&!SV.ficha&&!SG.on&&!BK.on&&!GJ.on&&!MR.on&&!CASM.on&&!BUC.on&&!AE.on&&!TAXI.on&&!(window.__AVI&&__AVI.on);
  if(!SV.marca){SV.marca=svBaliza(0xff5a36,.9,.04);scene.add(SV.marca)}SV.marca.visible=db<14&&libre&&(MODO==='pie'||MODO==='coche'||MODO==='heli')&&db>.5;if(SV.marca.visible){SV.marca.position.set(B[0],groundY(B[0],B[1]),B[1]);SV.marca.children[0].material.opacity=.18+.1*Math.sin(now*3)}
  if(SV.ruta){if(!GPS.on||!GPS.dest||!/Salvamento/.test(GPS.dest[0])){if(db>1.2)SV.ruta=false}
   const e=GPS.on&&GPS.pts?GPS.pts[GPS.pts.length-1]:B;if(SV.ruta&&libre&&(db<.75||Math.hypot(e[0]-P.x,e[1]-P.y)<.35)){SV.ruta=false;if(GPS.on)gpsParar();P.v=0;SV.cerca=true;svFicha('intro');return}}
  if(db>1.4)SV.cerca=false;return}
 if(SV.msgT>0&&(SV.msgT-=dt)<=0)SVH.querySelector('.msg').classList.remove('on');
 if(SV.hora!=null){const falta=(SV.hora-CIELO.h+24)%24;if(falta>.05&&falta<20)CIELO.h=(CIELO.h+Math.min(falta,dt*.75))%24}
 if(SV.anima)SV.anima(now);for(const v of SV.V)svVictimaTick(v,now);if(SV.E){SV.E.am.userData.luz.color.setHex(now%.5<.25?0x2f7bff:0xcfe2ff);SV.E.b.children[0].material.opacity=.2+.1*Math.sin(now*3);SV.E.gente.forEach((q,i)=>svBrazos(q,2.6+Math.sin(now*8+i)*.4,2.6-Math.sin(now*8+i)*.4))}
 SV.altu=null;SV.obj=null;let kc=0;const vuela=MODO==='heli'&&!(window.__AVI&&__AVI.on);
 if(!vuela){SV.txt=MODO==='pie'?'Sube al helicóptero rojo':'Vuelve al helicóptero rojo';SV.kc=0;if(SV.grua){SV.len=0;SV.grua.ca.visible=SV.grua.re.visible=false;for(const o of[...SV.grua.esp,SV.grua.fo,SV.grua.di])o.visible=false}SV.hudT-=dt;if(SV.hudT<=0){SV.hudT=.1;svHud()}return}
 if(SV.fase==='subir'){svGrua();SV.txt='Despega: mantén Q o ⤒ para subir';if(!HELI.posado&&P.z-groundY(P.x,P.y)>.12){SV.fase='x';svMision();if(!SV.on)return}}
 else if(!GPS.on&&SV.dest&&(SV.fase==='entrega'||SV.fase==='ida'&&SV.visto))gpsVuelo(SV.dest,true);
 if(SV.fase==='ida'||SV.fase==='rescate'){SV.t+=dt;const m=SV.m;SV.foco=!!m.noche&&CIELO.nf>.35;
  const V=SV.V.filter(v=>v.e!=='dentro');let v=SV.act&&V.includes(SV.act)&&SV.act.e!=='espera'?SV.act:V.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.y)-Math.hypot(b.x-P.x,b.z-P.y))[0];SV.act=v;
  const dp=Math.hypot(SV.p[0]-P.x,SV.p[1]-P.y),d=v?Math.hypot(v.x-P.x,v.z-P.y):9;
  if(!SV.llego&&dp<(m.busca||0)+1.8){SV.llego=true;svSnd('radio');svMsg(m.busca?'🔦 Zona de búsqueda':'👀 ¡A la vista!',m.cerca,4);if(m.busca&&GPS.on)gpsParar()}
  if(SV.llego&&SV.mk)SV.mk.visible=!!m.busca&&!SV.visto||d>1.2;
  if(!SV.visto){// búsqueda: la señal sube al acercarse
   if(!SV.llego)SV.txt='Vuela a la zona de búsqueda, detrás del puente de Rande';else{const s=Math.max(0,Math.min(1,1-(d-.6)/3.6));SV.txt='Señal de su baliza: '+Math.round(s*100)+' %. '+(SV.dAnt!=null&&d<SV.dAnt-.001?'Te acercas':SV.dAnt!=null&&d>SV.dAnt+.001?'Te alejas':'Muévete para buscar');SV.dAnt=d;SV.bT=(SV.bT||0)-dt;if(SV.bT<=0){SV.bT=.18+1.3*(1-s);svSnd('bip')}
    if(d<.75){SV.visto=true;svMsg('🔦 ¡Ahí está!','Ponte encima y baja la grúa',3);svSnd('ok')}}}
  else if(v){const w=v.y-(v.donde==='agua'||v.donde==='olas'?-.03:0),al=P.z-w;svAsiste(dt,v.x-Math.sin(P.a)*0,v.z,true);
   if(d<1.6){SV.fase='rescate';SV.altu=al;SV.obj=w}if(d<1)kc=1;
   const alOK=al>=SV_ALT[0]&&al<=SV_ALT[1],ok=d<SV_R&&alOK&&Math.abs(P.v)<.4,hook=SV.gan?SV.gan[1]:P.z;
   if(v.e==='espera'){if(ok){if(SV.len<.005)svSnd('gancho');SV.txt='Bajando la grúa. Quédate quieto';const meta=(SV.grua?SV.grua.y:P.z)-(w+.045);SV.len=Math.min(meta,SV.len+dt*.17);svTorno(dt);if(SV.len>=meta-.002){v.e='agarre';v.t=0;svSnd('gancho')}}
     else{SV.len=Math.max(0,SV.len-dt*.35);SV.txt=d>1.6?(SV.V.length>1?'Quedan '+V.length+' por rescatar. Sigue la línea azul':'Sigue la línea azul'):d>=SV_R?'Ponte justo encima':!alOK?(al<SV_ALT[0]?'Demasiado bajo: sube un poco':'Demasiado alto: baja un poco'):'Para el helicóptero'}}
   else if(v.e==='agarre'){v.t+=dt;SV.txt='Enganchando. Aguanta la posición';SV.len=Math.max(.02,(SV.grua?SV.grua.y:P.z)-(w+.045));if(d>SV_R*2||al>SV_ALT[1]*1.5){v.e='espera';svMsg('¡Se ha soltado!','Aguanta la posición sobre la víctima',2)}else if(v.t>1.3){v.e='sube';svSnd('gancho')}}
   else if(v.e==='sube'){SV.txt='¡Arriba! Subiendo';SV.len=Math.max(0,SV.len-dt*.15);svTorno(dt);const G=SV.gan;if(G){v.g.position.set(G[0]+.013,G[1]-.058,G[2]+.004);v.g.rotation.set(0,(SV.grua?SV.grua.re.rotation.y:0)+Math.PI,0);svBrazos(v.g,1.5,1.3);svPiernas(v.g,.2,-.1)}
     if(SV.len<=.012){SV.len=0;v.e='dentro';v.g.visible=false;SV.abordo++;SV.act=null;svSnd('ok');const q=SV.V.filter(v=>v.e!=='dentro');if(q.length){svMsg('¡Uno a bordo!',q.length===1?'Queda una persona':'Quedan '+q.length+' personas',2.4)}else{svMsg('¡A bordo!','Llévala'.replace('Llévala',SV.abordo>1?'Llévalos':'Vuela')+' a la ambulancia: '+m.en,3.4);SV.t=Math.min(SV.t,SV.lim*.97);svEntrega()}}}
   // la línea azul va a por la siguiente víctima
   if(SV.fase!=='entrega'&&v.e==='espera'){if(d<.45){if(GPS.on)gpsParar();SV.dest=null}else if(!SV.dest||Math.hypot(SV.dest[1]-v.x,SV.dest[2]-v.z)>.3&&SV.llego)svRuta([m.ico+' '+m.n,v.x,v.z])}}
  if((SV.fase==='ida'||SV.fase==='rescate')&&SV.t>=SV.lim&&!(v&&v.e==='sube'))svFallo()}
 else if(SV.fase==='entrega'){SV.len=Math.max(0,SV.len-dt*.4);const E=SV.E,gy=groundY(E.p[0],E.p[1]);if(Math.abs(gy-E.g.position.y)>.004)E.g.position.y=gy;const d=svAsiste(dt,E.p[0],E.p[1],!HELI.posado);SV.txt=d>1.2?'Lleva a '+(SV.abordo>1?'los rescatados':'la persona rescatada')+': '+SV.m.en:'Aterriza en la H';if(d<1.2&&d>.25)kc=.0;
  if(d<.42&&HELI.posado&&Math.abs(P.v)<.15)svEntregado()}
 else if(SV.fase==='pausa'){SV.len=0;SV.txt=SV.i+1<SV.L.length?'Atento a la radio: entra otro aviso':'';SV.pau-=dt;if(SV.pau<=0){SV.perdidasM=false;svMision();if(!SV.on)return}}
 if(keys.up&&(HELI.del||0)>P.z-.01&&SV.fase!=='rescate')SV.txt='Tienes un obstáculo delante: sube';
 SV.kc+=(kc-SV.kc)*Math.min(1,dt*1.6);svGruaTick(dt,now);SV.hudT-=dt;if(SV.hudT<=0){SV.hudT=.1;svHud()}}
function svTorno(dt){SV.tT=(SV.tT||0)-dt;if(SV.tT<=0){SV.tT=.12;svSnd('torno')}}
