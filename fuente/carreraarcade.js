// ---------- Carrera arcade: conducción, rivales, marcador, pausa y final (carreraarcade.js)
// Sustituye a las funciones de la carrera de antes (reaparecer, cocheCarrera, iaRivales, posicion, rHud, publicoTick y terminar).
//  - derrape con Mayús (o ▼, o LB en el mando) + giro: tres niveles de mini-turbo, contravolante, humo, goma y chirrido
//  - rebufo detrás de un rival, sacudida al chocar, líneas de velocidad y cámara que acompaña
//  - rivales que buscan los turbos, adelantan, no se atraviesan entre ellos y no se paran en la horquilla
//  - marcador con distancias al de delante y al de detrás, vuelta actual y barra de turbo y derrape
//  - pausa (P o Esc, botón Salir, Menú en el mando, o al cambiar de pestaña) y reinicio sin volver a cargar
const CA={M:new THREE.Matrix4(),Q:new THREE.Quaternion(),V:new THREE.Vector3(),S:new THREE.Vector3(),UP:new THREE.Vector3(0,1,0),D:new THREE.Vector3(),H:new THREE.Vector3(),W:new THREE.Vector3(),NIV:[.7,1.5,2.5],TUR:[.7,1.15,1.7],COL:[0xfff2c0,0x3fb8ff,0xff7a1a,0xc65bff]};
const caAng=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const caNivel=t=>t>=CA.NIV[2]?3:t>=CA.NIV[1]?2:t>=CA.NIV[0]?1:0;
{const st=document.createElement('style');st.textContent=`
body.carrera .bar #bChoque{display:none!important}
body.carrera #vel{color:#fff;font-size:44px;text-shadow:0 2px 8px rgba(0,0,0,.65)}body.carrera #vel small{color:#fff;opacity:.9}
#rHud .pos.uno{color:#ffd23f}#rHud .pos.sube{animation:rSube .7s ease-out}#rHud .pos.baja{animation:rBaja .5s ease-out}
@keyframes rSube{0%{transform:scale(1.55);color:#6bff8f}100%{transform:scale(1)}}@keyframes rBaja{0%{transform:scale(.7);color:#ff6b5a}100%{transform:scale(1)}}#rHud .pos{transform-origin:left center}
#rHud .gap{font:600 13px/1.35 var(--body);font-variant-numeric:tabular-nums;min-height:35px}#rHud .gap b{font-weight:800}#rHud .vt{font:600 13px var(--body);font-variant-numeric:tabular-nums;opacity:.9}
#rBar{position:fixed;left:50%;bottom:calc(104px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:6;width:min(230px,46vw);pointer-events:none;color:#fff;font:800 13px var(--body);text-align:center;text-shadow:0 1px 5px rgba(0,0,0,.8);opacity:0;transition:opacity .15s}#rBar.on{opacity:1}
#rBar i{display:block;height:9px;margin-top:4px;border-radius:9px;background:rgba(15,15,30,.55);overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.35)}#rBar i u{display:block;height:100%;width:0;border-radius:9px;background:#ffd23f}
#rVelo{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 46%,rgba(255,255,255,0) 0 3.1deg,rgba(255,255,255,.5) 3.5deg 3.7deg,rgba(255,255,255,0) 4.1deg 7.3deg);-webkit-mask:radial-gradient(ellipse 60% 62% at 50% 46%,transparent 62%,#000 125%);mask:radial-gradient(ellipse 60% 62% at 50% 46%,transparent 62%,#000 125%)}
@media (prefers-reduced-motion:reduce){#rVelo{display:none}}
#rPausa{position:fixed;inset:0;z-index:31;background:rgba(18,18,40,.66);display:flex;align-items:center;justify-content:center;padding:16px}#rPausa[hidden]{display:none}
#rPausa .c{background:var(--panel);color:var(--ink);border-radius:22px;padding:22px;width:min(100%,320px);text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}#rPausa h3{margin:0 0 14px;font:800 26px/1.1 var(--display)}
#rPausa button{display:block;width:100%;margin-top:9px;border:1px solid var(--rule);background:var(--panel);color:var(--ink);border-radius:999px;padding:12px 18px;font:700 16px var(--body);cursor:pointer}#rPausa .seguir{background:var(--accent);color:#fff;border:none}#rPausa p{margin:14px 0 0;font:500 12px/1.5 var(--body);color:var(--ink2)}
#rFin td small{display:block;font-weight:500;font-size:12px;color:var(--ink2)}
@media (max-width:700px){#rHud .gap{font-size:12px;min-height:32px}body.carrera #vel{font-size:32px}}`;document.head.appendChild(st);
 const mk=(id,h)=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;document.body.appendChild(e);return e};
 mk('rVelo','');mk('rBar','<span></span><i><u></u></i>');
 const p=mk('rPausa','<div class="c"><h3>⏸ Pausa</h3><button class="seguir">▶ Continuar</button><button class="otra">↻ Empezar de nuevo</button><button class="salir">✕ Salir de la carrera</button><p>Espacio o E: turbo · Mayús + giro: derrape<br>R: volver a la pista · C: cámara · P: pausa</p></div>');p.hidden=true;
 p.querySelector('.seguir').onclick=()=>pausaCarrera(false);p.querySelector('.otra').onclick=()=>reiniciarCarrera();p.querySelector('.salir').onclick=()=>{pausaCarrera(false);salirCarrera(true)};
 const h=document.getElementById('rHud');h.querySelector('.ti').insertAdjacentHTML('afterend','<div class="vt"></div><div class="gap"></div>');
 addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&RACE.on&&(RACE.fase==='carrera'||RACE.fase==='cuenta'))pausaCarrera(!RACE.pausa)});
 addEventListener('blur',()=>{if(RACE.on)caSuelta()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&RACE.on&&!RACE.auto&&!window.__TRAILER&&(RACE.fase==='carrera'||RACE.fase==='cuenta'))pausaCarrera(true)})}
// piso liso del circuito (CIR.pz: altura de los dos bordes en cada punto): tapa la mediana hundida de la doble calzada de Bouzas.
// Lo consultan sueloOk2, sueloVeh y groundY antes de mirar el terreno; fuera de la pista, o sin carrera, devuelve null
window.CAPISO=(x,y)=>{const z=RACE.on&&!RACE.nav&&CIR&&CIR.pz;if(!z)return null;const b=z.b;if(x<b[0]||x>b[1]||y<b[2]||y>b[3])return null;
 let bi=-1,bd=.64;const n=z.H.length;for(let k=0;k<n;k++){const dx=CIR.X[z.a+k]-x,dy=CIR.Y[z.a+k]-y,d=dx*dx+dy*dy;if(d<bd){bd=d;bi=k}}if(bi<0)return null;
 const q=cirProy(x,y,z.a+bi,2),f=q.s-z.a;if(f<0||f>n-1||q.lat>anchoI(q.s,1)+.03||q.lat<-anchoI(q.s,-1)-.03)return null;
 const i=Math.min(n-2,Math.floor(f)),t=f-i,A=z.H[i],B=z.H[i+1],u=Math.max(0,Math.min(1,(q.lat+anchoI(q.s,-1))/(anchoI(q.s,1)+anchoI(q.s,-1))));
 const hd=A[1]+(B[1]-A[1])*t,hi=A[0]+(B[0]-A[0])*t;return hd+(hi-hd)*u};
// despejar la pista: árboles, farolas y demás piezas repetidas que caen dentro de las vallas se hunden mientras dura la carrera
// (50 u hacia abajo) y vuelven a su sitio al salir. Se mira malla a malla, unos 3 ms por imagen, y otra vez cuando carga una zona
const CAD={L:new Set(),cola:[],t:0,m:null,f:null};
function caMascara(){const n=CIR.n,R=20;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,CIR.X[i]);x1=Math.max(x1,CIR.X[i]);y0=Math.min(y0,CIR.Y[i]);y1=Math.max(y1,CIR.Y[i])}x0--;y0--;x1++;y1++;
 const w=Math.ceil((x1-x0)*R),h=Math.ceil((y1-y0)*R),B=new Uint8Array(w*h);for(let i=0;i<n;i+=.5){const a=anchoI(i,-1)-.01,b=anchoI(i,1)-.01;for(let l=-a;l<=b;l+=.035){const c=cirPos(i,l);B[((c[1]-y0)*R|0)*w+((c[0]-x0)*R|0)]=1}}CAD.m={x0,y0,w,h,R,B};CAD.f=CIR.f}
function caDespeja(dt){if(RACE.nav||!CIR)return;if(CAD.f!==CIR.f)caMascara();CAD.t-=dt;
 if(CAD.t<=0&&!CAD.cola.length){CAD.t=1;const no=new Set();for(const a of[...RACE.objs,RACE.monIM,RACE.vallas,...(RACE.pub?RACE.pub.ims:[]),...(RACE.ban?RACE.ban.ims:[]),...RACE.rivales.map(r=>r.g),car])if(a&&a.traverse)a.traverse(o=>no.add(o));   // lo de la carrera no se toca
  scene.traverse(o=>{if(o.isInstancedMesh&&!CAD.L.has(o)&&!no.has(o)&&!/gente|peaton|playa|copas_cerca|coche|traf|apar/i.test(o.name))CAD.cola.push(o)})}
 const t0=performance.now(),{x0,y0,w,h,R,B}=CAD.m;while(CAD.cola.length&&performance.now()-t0<3){const o=CAD.cola.pop();CAD.L.add(o);if(o.instanceMatrix.usage===THREE.DynamicDrawUsage)continue;let p=o,vivo=false;while(p){if(p===scene)vivo=true;p=p.parent}if(!vivo){CAD.L.delete(o);continue}
  const a=o.instanceMatrix.array,e=o.matrixWorld.elements,q=[],n=o.userData.n0||o.count;for(let i=0;i<n;i++){const k=i*16,X=a[k+12],Y=a[k+13],Z=a[k+14],x=X*e[0]+Y*e[4]+Z*e[8]+e[12],z=X*e[2]+Y*e[6]+Z*e[10]+e[14],u=(x-x0)*R|0,v=(z-y0)*R|0;if(u<0||v<0||u>=w||v>=h||!B[v*w+u]||x<x0||z<y0)continue;
   const y=X*e[1]+Y*e[5]+Z*e[9]+e[13];if(y<-5||Math.abs(y-groundMap(x,z))>.4)continue;a[k+13]-=50;q.push(i)}
  if(q.length){o.instanceMatrix.needsUpdate=true;(CAD.q=CAD.q||new Map()).set(o,q);caCerca(o,q,-50)}}}
// la copia detallada de los árboles próximos guarda su propia posición
function caCerca(o,q,d){if(typeof ARR==='undefined'||!ARR.cerca)return;const s=new Set(q);for(const e in ARR.cerca)for(const c of ARR.cerca[e].S.values())if(c.m===o&&s.has(c.i)&&c.M)c.M[13]+=d}
function caRepone(){if(CAD.q)for(const[o,q]of CAD.q){const a=o.instanceMatrix.array;for(const i of q)if(a[i*16+13]<-20)a[i*16+13]+=50;o.instanceMatrix.needsUpdate=true;caCerca(o,q,50)}CAD.q=null;CAD.L.clear();CAD.cola.length=0;CAD.t=0}
function caSuelta(){for(const k in keys)keys[k]=false}
// ---------- pausa, reinicio y salida
function pausaCarrera(on){if(!RACE.on||!!RACE.pausa===on)return;RACE.pausa=on;caSuelta();const el=document.getElementById('rPausa');el.hidden=!on;if(on)el.querySelector('.seguir').focus({preventScroll:true});else if(document.activeElement)document.activeElement.blur();
 try{if(AC){if(on)AC.suspend();else if(soundOn)AC.resume()}}catch(e){}}
function escCarrera(){const f=document.getElementById('rFin');if(!f.hidden){f.querySelector('.menu').click();return}if(RACE.fase==='fin'){salirCarrera(true);return}pausaCarrera(!RACE.pausa)}
function alSalirCarrera(){try{caRepone()}catch(e){console.warn(e)}clearTimeout(RACE.finT);pausaCarrera(false);document.getElementById('rPausa').hidden=true;document.getElementById('rFin').hidden=true;document.getElementById('rVelo').style.opacity=0;document.getElementById('rBar').className='';if(typeof CRL!=='undefined'){CRL.sk=0;CRL.r=null}}
// otra carrera con lo mismo: si la zona de salida sigue cargada, vuelve a la parrilla sin cargar nada
function reiniciarCarrera(){clearTimeout(RACE.finT);document.getElementById('rFin').hidden=true;pausaCarrera(false);
 let zs=null,zd=1e9;for(const z of ZMETA.zonas){const d=zonaDist(z,CIR.X[0],CIR.Y[0]);if(d<zd){zd=d;zs=z}}
 if(!zs||!ZEST[zs.id]||typeof ZEST[zs.id]!=='object'){salirCarrera(false);empezarCarrera();return}
 musPara(false);parrilla();for(const m of RACE.monedas)m.t=0;for(const c of RACE.cajas){c.t=0;c.m.visible=true}
 for(const r of RACE.rivales){r.z=null;r.usaT=2+Math.random()*6}
 RACE.fase='cuenta';RACE.cuenta=4.2;RACE.pulsado=null;camInit=false;window.CD=undefined;aviso('Preparados…',1,'peq');document.getElementById('rHud').hidden=false;rHud()}
// ---------- público: sube y baja a la altura real de la calle (y lo vuelve a mirar cuando carga la zona)
function publicoTick(dt){UPUB.uT.value+=dt;UPUB.uP.value.set(P.x,0,P.y);const pb=RACE.pub;if(!pb||!GROUND.length)return;
 if(pb.gl!==GROUND.length){pb.gl=GROUND.length;for(let k=0;k<pb.ok.length;k++)if(pb.ok[k]===2)pb.ok[k]=0}
 let n=0;for(let k=0;k<pb.P.length&&n<6;k++){if(pb.ok[k])continue;const p=pb.P[k];if(Math.abs(p.x-P.x)>7||Math.abs(p.y-P.y)>7)continue;n++;const y=sueloOk2(p.x,p.y);if(y===null){pb.ok[k]=2;continue}pb.ok[k]=1;
  for(const im of pb.ims){im.instanceMatrix.array[k*16+13]=y;im.instanceMatrix.needsUpdate=true}}
 const bn=RACE.ban;if(bn&&!bn.L){bn.L=[];const c=[0,0,0,0];bn.S.forEach((s,k)=>bn.L.push({x:s[0],y:s[1],k,b:k%4,j:c[k%4]++,gl:-1,ok:false}))}
 if(bn){let m=0;for(const s of bn.L){if(m>=2)break;if(s.ok||s.gl===GROUND.length||Math.abs(s.x-P.x)>7||Math.abs(s.y-P.y)>7)continue;m++;s.gl=GROUND.length;const y=sueloOk2(s.x,s.y);if(y===null)continue;s.ok=true;
  const a=bn.ims[0],b=bn.ims[1+s.b];a.instanceMatrix.array[s.k*16+13]=y;b.instanceMatrix.array[s.j*16+13]=y;a.instanceMatrix.needsUpdate=b.instanceMatrix.needsUpdate=true}}}
// ---------- marcador
function posicion(){const yo=RACE.fin!=null?1e9-RACE.fin:RACE.prog;let p=1;for(const r of RACE.rivales){const o=r.fin!=null?1e9-r.fin:r.s;if(o>yo)p++}return p}
function rHud(){const el=document.getElementById('rHud');if(el.hidden)return;const V=RACE.sel.vueltas,q=s=>el.querySelector(s),pon=(s,t)=>{const e=q(s);if(e&&e.textContent!==t)e.textContent=t};
 const p=posicion(),ps=q('.pos');pon('.pos b',String(p));pon('.pos small','/'+(RACE.rivales.length+1));
 if(RACE.fase==='carrera'&&RACE.posA&&RACE.posA!==p){ps.classList.remove('sube','baja');void ps.offsetWidth;ps.classList.add(p<RACE.posA?'sube':'baja')}RACE.posA=p;ps.classList.toggle('uno',p===1);
 pon('.vu','Vuelta '+Math.max(1,Math.min(V,RACE.vuelta+1))+'/'+V);pon('.ti',fmtT(RACE.fin??RACE.t));pon('.tu',(RACE.cargas?'⚡'.repeat(RACE.cargas):'—')+'  🪙 '+(RACE.mon||0));
 const T=RACE.vueltaT,ini=T.length?T[T.length-1]:0;pon('.vt',V>1&&RACE.fase==='carrera'?'Esta vuelta '+fmtT(RACE.t-ini):'');
 // tiempo que te saca el de delante y que le sacas al de detrás
 let a=null,b=null;for(const r of RACE.rivales){if(r.fin!=null)continue;if(r.s>RACE.prog){if(!a||r.s<a.s)a=r}else if(!b||r.s>b.s)b=r}
 const g=q('.gap');if(g){const f=(r,sg)=>r?`${sg>0?'▲':'▼'} ${r.n} <b>${sg>0?'−':'+'}${(Math.abs(r.s-RACE.prog)*CIR.d/Math.max(1.2,Math.abs(sg>0?P.v:r.v))).toFixed(1)} s</b>`:'';const h=RACE.fase==='carrera'?f(a,1)+(a&&b?'<br>':'')+f(b,-1):'';if(g._h!==h){g._h=h;g.innerHTML=h}}
 const bA=document.getElementById('bAcc');bA.textContent=RACE.cargas?'🔥 Turbo ×'+RACE.cargas:'🔥 Turbo';bA.classList.toggle('off',!RACE.cargas)}
// barra de derrape o de turbo y líneas de velocidad (cada imagen)
function caBarra(){const el=CA.bar||(CA.bar=document.getElementById('rBar')),ve=CA.ve||(CA.ve=document.getElementById('rVelo'));let t='',w=0,c='#ffd23f';
 if(RACE.derrape>0){const k=caNivel(RACE.derrape);t=['Derrape','Derrape ★','Derrape ★★','¡Derrape ★★★!'][k];w=Math.min(1,RACE.derrape/CA.NIV[2]);c='#'+CA.COL[k].toString(16).padStart(6,'0')}
 else if(RACE.turboT>0){t='🔥 Turbo';w=Math.min(1,RACE.turboT/1.7);c='#ff7a1a'}
 else if(RACE.reb>.25){t=RACE.reb>=.6?'💨 ¡Rebufo!':'💨 Rebufo';w=Math.min(1,RACE.reb/.6);c='#9fe8ff'}
 if(RACE.fase!=='carrera')t='';el.classList.toggle('on',!!t);if(t){const s=el.firstChild;if(s.textContent!==t)s.textContent=t;const u=el.lastChild.firstChild;u.style.width=(w*100).toFixed(0)+'%';u.style.background=c}
 const o=RACE.fase!=='carrera'?0:RACE.turboT>0?.8:RACE.reb>=.6?.45:0;CA.o=(CA.o||0)+(o-(CA.o||0))*.12;const o_=CA.o<.02?'0':(CA.o*(.8+.2*Math.random())).toFixed(2);if(ve.style.opacity!==o_){ve.style.opacity=o_;if(o_!=='0')ve.style.transform='rotate('+(Math.random()*3).toFixed(1)+'deg) scale(1.08)'}}
function vueltaAviso(){const T=RACE.vueltaT,n=T.length,t=T[n-1]-(n>1?T[n-2]:0);let mej=true;for(let k=0;k<n-1;k++)if(T[k]-(k?T[k-1]:0)<=t)mej=false;
 aviso((RACE.vuelta===RACE.sel.vueltas-1?'¡Última vuelta!':'Vuelta '+(RACE.vuelta+1))+' · '+fmtT(t)+(n>1&&mej?' ⭐':''),2,'peq')}
// ---------- coche del jugador en carrera
function reaparecer(){RACE.nReap=(RACE.nReap||0)+1;const[x,y,tx,ty]=cirPos(RACE.prog,0);Object.assign(P,{x,y,a:Math.atan2(-ty,tx),v:.45,gy:null});RACE.derrape=0;RACE.derrDir=0;RACE.reb=0;camInit=false;aviso('↺',.6,'peq')}
function caRebufo(dt,q){let hay=false;if(P.v>1&&!RACE.derrape)for(const r of RACE.rivales){const ds=(r.s-RACE.prog)*CIR.d;if(ds>.1&&ds<1.1&&Math.abs(r.lat-q.lat)<.055&&r.v>.8){hay=true;break}}
 const a=RACE.reb||0;RACE.reb=hay?Math.min(1.1,a+dt):Math.max(0,a-dt*1.6)}
function cocheCarrera(dt){const sp=RACE.spec,boost=RACE.turboT>0,reb=(RACE.reb||0)>=.6;const vmax=sp.vmax+(boost?.75:0)+(reb?.2:0);
 const enCuenta=RACE.fase==='cuenta',acabado=RACE.fase==='fin',auto=acabado||(RACE.auto&&!enCuenta),n=CIR.n;if(RACE.calado>0)RACE.calado-=dt;
 let up=!enCuenta&&(auto||keys.up),down=!enCuenta&&!acabado&&keys.down;
 if(RACE.auto&&!acabado){const vc=2.5/Math.max(.01,Math.abs(curvaDelante(RACE.prog,.95)[0]));if(P.v>vc+.15){up=false;down=true}}
 if(RACE.calado>0&&!enCuenta)up=false;
 const kD=(keys.alt_dn||RACE.padDer||down)&&!enCuenta&&!acabado&&!RACE.auto,stK=(keys.left?1:0)-(keys.right?1:0);
 // derrape: empieza al girar con Mayús o freno; luego el volante lo cierra o lo abre
 let derrapa=RACE.derrDir?kD&&P.v>.55:kD&&stK!==0&&P.v>.75;
 if(derrapa){RACE.derrape=(RACE.derrape||0)+dt;RACE.derrDir=RACE.derrDir||stK;const k=caNivel(RACE.derrape);if(k>(RACE.derrN||0)){RACE.derrN=k;bip([0,520,700,940][k],.07,.05);padVibra(.3,.1,60)}}
 else{const k=caNivel(RACE.derrape||0);if(k&&P.v>.55){RACE.turboT=Math.max(RACE.turboT,CA.TUR[k-1]);sonTurbo()}RACE.derrape=0;RACE.derrDir=0;RACE.derrN=0}
 if(down&&!derrapa&&P.v>0){RACE.turboT=Math.min(RACE.turboT,.05);P.v=Math.max(0,P.v-2.8*dt)}   // el freno corta el turbo
 else if(boost)P.v=Math.min(vmax,P.v+3.2*dt);
 else if(derrapa)P.v-=(down&&!keys.up?.3:P.v>vmax*.86?.22:-.1)*dt;
 else if(up)P.v+=sp.acc*(P.v<.6?1:P.v<1.1?.7:.45)*(reb?1.5:1)*dt;else if(down)P.v-=(P.v>0?2.6:.6)*dt;else P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),.4*dt);
 if(acabado&&P.v>.8)P.v=Math.max(.8,P.v-1.5*dt);P.v=Math.max(-.3,P.v);if(P.v>vmax)P.v=Math.max(vmax,P.v-1.8*dt);
 let steer=stK*(JOY.act?JOY.k:1);if(enCuenta)steer=0;
 if(derrapa)steer=RACE.derrDir*(.58+.44*steer*RACE.derrDir);
 // fácil, tras un golpe: enderezado automático hacia el sentido de la carrera
 if(RACE.endT>0&&!enCuenta&&!acabado){RACE.endT-=dt;const q0=cirProy(P.x,P.y,RACE.idx,8),T=cirPos(q0.s,0);const at=Math.atan2(-T[3],T[2])+Math.max(-.5,Math.min(.5,q0.lat*4));P.a+=caAng(at-P.a)*Math.min(1,dt*7);steer*=.6}
 if(auto){const q=cirProy(P.x,P.y,RACE.idx,8);const[ax,ay]=cirPos(q.s+2+2.2*Math.max(0,P.v),0);steer=Math.max(-1,Math.min(1,caAng(Math.atan2(-(ay-P.y),ax-P.x)-P.a)*4))}
 P.a+=steer*sp.giro*(derrapa?1.35:1)*dt*Math.max(.5,Math.min(1,Math.abs(P.v)/.15))*(1-.25*Math.min(1,Math.abs(P.v)/1.6))*(P.v<-.01?-1:1);
 P.x+=Math.cos(P.a)*P.v*dt;P.y-=Math.sin(P.a)*P.v*dt;
 // límites de la calzada (vallas): roza y resbala; solo frena de verdad si entras de frente. Se busca solo cerca del punto anterior:
 // en la horquilla la ida y la vuelta van pegadas y no se puede saltar de una a otra
 let q=cirProy(P.x,P.y,RACE.idx,4);const T=cirPos(q.s,0),tx=T[2],ty=T[3],m=sp.t==='moto'?.016:.024,wl=anchoI(q.s,1)-m,wr=anchoI(q.s,-1)-m;
 if(q.lat>wl||q.lat<-wr){const lim=q.lat>wl?wl:-wr,dl=lim-q.lat;P.x+=-ty*dl;P.y+=tx*dl;
  const hx=Math.cos(P.a),hy=-Math.sin(P.a),into=Math.abs(hx*(-ty)+hy*tx),haciaV=(hx*(-ty)+hy*tx)*Math.sign(lim)*Math.sign(P.v)>0;
  if(haciaV){if(P.v>.35&&into>.22&&!(RACE.endT>0)){golpe();RACE.shk=Math.min(1,into*P.v*1.2)}if(into>.3){RACE.derrape=0;RACE.derrDir=0;RACE.derrN=0;derrapa=false}
   if(RACE.sel.dif===0)P.v=Math.max(P.v*(1-.18*into*Math.min(1,dt*12)),Math.min(P.v,.55),RACE.fase==='carrera'?.35:0);
   else P.v*=1-Math.min(.85,Math.max(0,into-.07)*(RACE.sel.dif===2?2.5:1.9))*Math.min(1,dt*12);
   if(into>.3&&RACE.sel.dif===0)RACE.endT=Math.max(RACE.endT||0,.35);
   else{const at=Math.atan2(-ty,tx)+(P.v<0||(hx*tx+hy*ty)<-.55?Math.PI:0);P.a+=caAng(at-P.a)*Math.min(1,dt*(2.5+5*into))}}
  P.x+=-ty*Math.sign(dl)*.003;P.y+=tx*Math.sign(dl)*.003;q=cirProy(P.x,P.y,q.i,4)}
 // choques con los rivales
 for(const r of RACE.rivales){const dx=P.x-r.x,dy=P.y-r.y,d=Math.hypot(dx,dy);if(d<.058&&d>1e-5&&!enCuenta){const pen=.058-d,wP=r.masa/(r.masa+sp.masa),nx=dx/d,ny=dy/d;P.x+=nx*pen*wP;P.y+=ny*pen*wP;
   const ex=-nx*pen*(1-wP),ey=-ny*pen*(1-wP),ti=wrapI(Math.floor(r.s));r.lat+=ex*(-CIR.TY[ti])+ey*CIR.TX[ti];r.latT=r.lat;
   const al=Math.cos(P.a)*nx-Math.sin(P.a)*ny,dv=P.v-r.v;if(al<-.3){if(dv>0){P.v-=dv*Math.min(1,dt*9)*wP;r.v=Math.min(r.v+dv*Math.min(1,dt*9)*(1-wP),r.vmax*1.2)}}else if(al>.3&&dv<0)r.v+=dv*Math.min(1,dt*9)*wP;if(Math.abs(dv)>.25){golpe();RACE.shk=Math.max(RACE.shk||0,.35)}}}
 // progreso y vueltas
 const prev=RACE.idx;RACE.idx=q.i;if(prev>n-200&&q.i<200)RACE.vuelta++;else if(prev<200&&q.i>n-200)RACE.vuelta--;
 RACE.prog=RACE.vuelta*n+q.s;RACE.latYo=q.lat;caRebufo(dt,q);try{caDespeja(dt)}catch(e){if(!CA.eD){CA.eD=1;console.warn('despejar',e)}}
 // sentido contrario
 const fw=Math.cos(P.a)*tx-Math.sin(P.a)*ty;if(fw<-.3&&!enCuenta&&!acabado)RACE.contraT+=dt;else RACE.contraT=0;if(RACE.contraT>1.2&&RACE.fase==='carrera'&&RACE.sel.dif===0){RACE.endT=.8;RACE.contraT=0}document.getElementById('contra').hidden=RACE.contraT<.8;
 // atascado contra las vallas o fuera: reaparece en el centro de la calzada
 if(!enCuenta&&!acabado){if(up&&!(RACE.calado>0)&&Math.abs(P.v)<.05)RACE.atascoT+=dt;else RACE.atascoT=0;if(RACE.atascoT>1.6||q.d>.8||!(q.d>=0)){RACE.atascoT=0;reaparecer()}}
 // turbos del suelo, monedas y cajas
 for(const pd of RACE.pads){let di=Math.abs(pd.i-q.i);di=Math.min(di,n-di);if(di<1.6&&Math.abs(q.lat-pd.lat)<.095){if(RACE.turboT<.3)sonTurbo();RACE.turboT=Math.max(RACE.turboT,1.1)}}
 caMonedas(dt,acabado||enCuenta);
 if(!acabado)for(const c of RACE.cajas){if(c.t>0)continue;if(Math.hypot(c.x-P.x,c.y-P.y)<.075){c.t=4;c.m.visible=false;if(RACE.cargas<3){RACE.cargas++;sonCaja();rHud()}}}
 if(RACE.turboT>0)RACE.turboT-=dt;if(RACE.auto&&RACE.cargas&&RACE.turboT<=0&&Math.abs(curvaDelante(q.s,1)[0])<.3)usarTurbo();
 // posición en la maqueta
 if(P._ng!==GROUND.length){P.gy=null;P._ng=GROUND.length}const gy=sueloVeh(P.x,P.y,P.gy)+.009;P.gy=gy-.009;car.position.set(P.x,gy,P.y);car.rotation.order='YXZ';car.rotation.y=P.a;
 const lean=sp.t==='moto'?-steer*.38*Math.min(1,Math.abs(P.v)*1.2):0;car.userData.lean=(car.userData.lean||0)+(lean-(car.userData.lean||0))*Math.min(1,dt*6);car.rotation.x=car.userData.lean;
 RACE.yawD=(RACE.yawD||0)+((derrapa?RACE.derrDir*.42:0)-(RACE.yawD||0))*Math.min(1,dt*8);car.rotation.y=P.a+RACE.yawD;cmYoTick(dt);
 // humo, goma y chirrido
 if(typeof CRL!=='undefined'&&typeof crlGoma==='function'){const s=derrapa?.9:down&&P.v>.8?.45:0;CRL.sk+=(s-CRL.sk)*Math.min(1,dt*12);if(CRL.sk<.02)CRL.sk=0;try{crlGoma(sp.t==='moto')}catch(e){if(!CA.eG){CA.eG=1;console.warn('goma',e)}}}
 const ch=RACE.chispas;ch.visible=derrapa;if(derrapa){ch.position.copy(car.position);ch.rotation.y=car.rotation.y;const k=caNivel(RACE.derrape);ch.children.forEach(o=>{o.material.color.setHex(CA.COL[k]);o.scale.setScalar(.6+k*.25+Math.random()*.8)})}
 const fu=RACE.fuego;fu.visible=RACE.turboT>0;if(fu.visible){fu.position.copy(car.position);fu.rotation.y=car.rotation.y;fu.scale.set(.8+Math.random()*.5,1,1)}
 // cámara: en el derrape se abre un poco hacia la salida de la curva; el campo de visión cambia sin saltos
 const ca=P.a+RACE.yawD*.35,dx=Math.cos(ca),dz=-Math.sin(ca),vv=Math.min(1,Math.abs(P.v)/1.6);
 let wd=.42+.08*vv;if(window.OBST){CA.D.set(-dx*wd,.3,-dz*wd);const L=CA.D.length();CA.D.normalize();RC.set(CA.H.set(P.x,gy+.05,P.y),CA.D);RC.far=L;const hit=RC.intersectObjects(window.OBST,false)[0];if(hit)wd*=Math.max(.4,(hit.distance-.04)/L)}
 window.CD=window.CD??wd;CD+=(wd-CD)*Math.min(1,dt*(wd<CD?10:2));const hgt=.3+(.5-CD)*.5,fq=60+12*vv+(RACE.turboT>0?11:reb?4:0);RACE.fov=camInit&&RACE.fov?RACE.fov+(fq-RACE.fov)*Math.min(1,dt*(fq>RACE.fov?7:3)):fq;
 if(CAMC===3&&cabOK())cabCam(dt,gy);else{cabOff();if(CAMC===2){camCenital(dt,gy,vv,1,RACE.turboT>0?.15:0)}else{pcam.up.set(0,1,0);const w=CAMC?CA.W.set(P.x-dx*.17,gy+.075,P.y-dz*.17):CA.W.set(P.x-dx*CD,gy+hgt,P.y-dz*CD);if(!camInit){pcam.position.copy(w);camInit=true}else pcam.position.lerp(w,1-Math.exp(-dt*(CAMC?16:8)));
 if(CAMC)look.set(P.x+dx*.6,gy+.035,P.y+dz*.6);else look.set(P.x+dx*.32,gy+.01,P.y+dz*.32);
 const sk=(RACE.shk||0)+(RACE.turboT>0?.1:0);if(sk>.02){const k=sk*.012;pcam.position.x+=(Math.random()-.5)*k;pcam.position.y+=(Math.random()-.5)*k;pcam.position.z+=(Math.random()-.5)*k}RACE.shk=(RACE.shk||0)*Math.exp(-dt*7);
 pcam.lookAt(look);pcam.fov=RACE.fov;pcam.updateProjectionMatrix()}}
 FOG.far=22*(.6+.4*QF);FOG.near=6*(.6+.4*QF);caBarra();
 document.getElementById('vel').firstChild.nodeValue=Math.round(Math.abs(P.v)*125)}
// monedas: solo se mueven las que están cerca
function caMonedas(dt,quieto){const L=RACE.monedas,im=RACE.monIM;if(!L||!im)return;const rot=performance.now()/260;CA.Q.setFromAxisAngle(CA.UP,rot);let aj=0,cam=false;
 for(let k=0;k<L.length;k++){const m=L[k];if(m.t>0)m.t-=dt;const cerca=Math.abs(m.x-P.x)<9&&Math.abs(m.y-P.y)<9;
  if(cerca){if(!m.ok&&m.gl!==GROUND.length&&aj<4&&GROUND.length){aj++;m.gl=GROUND.length;const y=sueloOk2(m.x,m.y);if(y!==null){m.z=y+.028;m.ok=true}}
   if(!quieto&&m.t<=0&&Math.hypot(m.x-P.x,m.y-P.y)<.06){m.t=8;RACE.mon=(RACE.mon||0)+1;sonMoneda();if(RACE.mon%10===0){if(RACE.cargas<3){RACE.cargas++;aviso('⚡ +1 turbo',.8,'peq')}else{RACE.turboT=Math.max(RACE.turboT,.8);sonTurbo()}}rHud()}}
  const vis=m.t<=0&&cerca;if(!vis&&m.vis===false)continue;m.vis=vis;CA.V.set(m.x,m.z+Math.sin(rot*1.3+k)*.004,m.y);CA.S.setScalar(vis?1:0);CA.M.compose(CA.V,CA.Q,CA.S);im.setMatrixAt(k,CA.M);cam=true}
 if(cam)im.instanceMatrix.needsUpdate=true}
// ---------- IA de los rivales
function iaRivales(dt){const n=CIR.n,d=CIR.d,D=RACE.sel.dif,dif=[.94,1,1.06][D],L=RACE.rivales,corre=RACE.fase!=='cuenta',goMas=[.06,.19,.3][D],goMen=[.24,.15,.08][D];
 for(let k=0;k<L.length;k++){const r=L[k],ri=wrapI(Math.floor(r.s));
  if(corre){// velocidad: la curva que viene + goma elástica según la distancia al jugador
   const[km,kavg]=curvaDelante(r.s,.9),rec=Math.abs(km)<.35;let vt=Math.min(r.vmax,Math.max(.62,2.5*dif/Math.max(.01,Math.abs(km))));
   const gap=(RACE.prog-r.s)*d;let goma=1+Math.max(-goMen,Math.min(goMas,gap*(gap<0?.02:.035)));if(RACE.fin!=null)goma=1;if(r.fin!=null)vt=Math.min(vt,.9);
   vt*=rec||goma<1?goma:1;if(r.turboT>0){vt+=rec?.7:.15;r.turboT-=dt}
   r.usaT-=dt;if(r.cargas>0&&r.usaT<0&&rec){r.cargas--;r.turboT=1.4;r.usaT=3+Math.random()*7}
   // trazada: interior de la curva, turbos del suelo que le pillan cerca y adelantar si hay alguien delante
   const wl=anchoI(r.s,1)-.03,wr=anchoI(r.s,-1)-.03;let lt=Math.sign(kavg)*Math.min(1,Math.abs(kavg)*.6)*.5*(kavg>0?wl:wr)+r.off;
   if(rec)for(let p=0;p<RACE.pads.length;p++){const pd=RACE.pads[p];let di=pd.i-wrapI(r.s);if(di<0)di+=n;if(di<18&&(p*7+k*3+RACE.vuelta)%10<[3,6,8][D]){lt=pd.lat+r.off*.4;break}}
   for(let o=0;o<=L.length;o++){if(o===k)continue;const yo=o===L.length,os=yo?RACE.prog:L[o].s,ol=yo?(RACE.latYo||0):L[o].lat,ov=yo?P.v:L[o].v,ds=(os-r.s)*d;
    if(ds>0&&ds<.55&&Math.abs(ol-lt)<.062&&r.v>ov*.97){const li=ol+.078,ld=ol-.078,ci=li<=wl,cd=ld>=-wr;lt=ci&&(!cd||Math.abs(li-r.lat)<Math.abs(ld-r.lat))?li:cd?ld:lt;if(ds<.13&&Math.abs(ol-r.lat)<.05)vt=Math.min(vt,Math.max(.3,ov*.97))}}
   r.v+=(vt>r.v?r.acc*(r.turboT>0?2.5:1):-2.6)*dt;if(r.v>vt&&r.v-vt<2.6*dt)r.v=vt;r.v=Math.max(0,r.v);
   r.latT=Math.max(-wr,Math.min(wl,lt));const vl=.12+.14*Math.min(1.6,r.v);r.lat+=Math.max(-vl*dt,Math.min(vl*dt,r.latT-r.lat));r.lat=Math.max(-wr,Math.min(wl,r.lat));
   r.s+=r.v*dt/d;
   for(const pd of RACE.pads){let di=Math.abs(pd.i-wrapI(r.s));di=Math.min(di,n-di);if(di<1.2&&Math.abs(r.lat-pd.lat)<.055)r.turboT=Math.max(r.turboT,1)}
   for(const c of RACE.cajas){if(c.t>0)continue;let di=Math.abs(c.i-wrapI(r.s));di=Math.min(di,n-di);if(di<.6&&Math.abs(r.lat-c.lat)<.04){c.t=4;c.m.visible=false;r.cargas=Math.min(3,r.cargas+1)}}
   if(r.fin==null&&r.s>=RACE.sel.vueltas*n)r.fin=RACE.t}}
 // entre ellos no se atraviesan: se abren a los lados y, si no caben, el de detrás levanta el pie
 if(corre)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ds=(a.s-b.s)*d,dl=a.lat-b.lat;if(Math.abs(ds)>.1||Math.abs(dl)>.055)continue;
  const s=dl>=0?1:-1,e=(.055-Math.abs(dl))*Math.min(1,dt*7)*.5;for(const[r,g]of[[a,s],[b,-s]])r.lat=Math.max(-(anchoI(r.s,-1)-.03),Math.min(anchoI(r.s,1)-.03,r.lat+g*e));
  if(Math.abs(dl)<.04){const de=ds<0?a:b,al=ds<0?b:a;de.v=Math.min(de.v,Math.max(.25,al.v*.93))}}
 for(const r of L){const ri=wrapI(Math.floor(r.s));
  const[x,y,tx,ty]=cirPos(r.s,r.lat);const yaw=Math.atan2(-ty,tx)+Math.max(-.3,Math.min(.3,(r.lat-r.latT)*3));r.x=x;r.y=y;if(r.z==null)r.a=yaw;else r.a+=caAng(yaw-r.a)*Math.min(1,dt*12);
  const lejos=Math.hypot(x-P.x,y-P.y);if(r.z==null||(frameN+ri)%3===0){const z=lejos<6?groundY(x,y):groundMap(x,y);r.z=z}
  r.zs=r.zs==null||Math.abs(r.zs-r.z)>.05?r.z:r.zs+(r.z-r.zs)*Math.min(1,dt*14);
  r.g.position.set(x,r.zs+.009,y);r.g.rotation.y=r.a;r.g.visible=lejos<9;if(r.g.visible)cm3Rival(r,dt,frameN+ri);r.tag.visible=lejos<3.2&&lejos>.35;r.tag.position.set(x,r.zs+.085,y)}}
// ---------- final: la tabla se hace al abrirla, con los tiempos reales de los que ya han llegado
function terminar(){const yo=posicion(),V=RACE.sel.vueltas,nR=RACE.rivales.length+1;musPara(yo<=3);if(RACE.nav){sonMotor(0,false);sonCampana(3,.7);setTimeout(()=>sonPublico(1.3),400);setTimeout(sonJoJo,1800)}else setTimeout(()=>{try{sonPublico(1.2)}catch(e){}},200);
 RACE.derrape=0;RACE.derrDir=0;RACE.derrN=0;try{confeti()}catch(e){}aviso(yo===1?'🏆 ¡Ganaste!':'🏁 '+yo+'º',2.2,'cuenta');bip(1320,.5,.2);
 const suf=V+(RACE.nav?'_nav':RACE.sel.traz===1?'_av':''),lee=k=>{try{return +localStorage.getItem(k)||null}catch(e){return null}},pon=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 const rec=lee('gtvigo_record_'+suf),nuevo=!rec||RACE.fin<rec;if(nuevo)pon('gtvigo_record_'+suf,RACE.fin);
 let mv=1e9;RACE.vueltaT.forEach((t,k)=>{mv=Math.min(mv,t-(k?RACE.vueltaT[k-1]:0))});
 clearTimeout(RACE.finT);RACE.finT=setTimeout(()=>{if(!RACE.on||RACE.fase!=='fin')return;const spec=LISTA()[RACE.sel.c],col=spec.col[RACE.sel.col%spec.col.length];
  const lista=[{n:'Tú',t:RACE.fin,yo:true,col}];for(const r of RACE.rivales){const est=r.fin??RACE.t+Math.max(0,V*CIR.n-r.s)*CIR.d/Math.max(1.2,Math.min(1.8,r.vmax));lista.push({n:r.n,t:est,col:r.col,est:r.fin==null})}lista.sort((a,b)=>a.t-b.t);
  const el=document.getElementById('rFin'),tb=el.querySelector('tbody');tb.innerHTML='';lista.forEach((q,i)=>{const tr=document.createElement('tr');if(q.yo)tr.className='yo';tr.innerHTML=`<td>${['🥇','🥈','🥉'][i]||(i+1)+'º'}</td><td><i style="background:#${q.col.toString(16).padStart(6,'0')}"></i>${q.n}</td><td>${q.est?'≈ ':''}${i?'+'+(q.t-lista[0].t).toFixed(2)+' s':fmtT(q.t)}${q.yo&&i?'<small>'+fmtT(q.t)+'</small>':''}</td>`;tb.appendChild(tr)});
  el.querySelector('h3').textContent=yo===1?(RACE.nav?'🏆 ¡Primero!':'🏆 ¡Primero en el Gran Premio de Vigo!'):yo<=3?(yo===2?'🥈':'🥉')+' ¡Al podio! Quedaste '+yo+'º':'Quedaste '+yo+'º de '+nR;
  el.querySelector('.rec').textContent=(nuevo?'⭐ ¡Nuevo récord! '+fmtT(RACE.fin):'Tu récord: '+fmtT(rec)+' (a '+(RACE.fin-rec).toFixed(2)+' s)')+(V>1?'  ·  Mejor vuelta '+fmtT(mv):'')+'  ·  🪙 '+(RACE.mon||0);
  el.hidden=false;document.getElementById('rHud').hidden=true;document.getElementById('rBar').className=''},2600)}
// ---------- fin de carreraarcade.js
