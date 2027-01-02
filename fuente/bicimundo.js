// ---------- La bici en el mundo abierto (bicimundo.js) ----------
// Bicis aparcadas en las entradas de la Senda do Lagares, a lo largo de ella, en Samil y en plazas de la ciudad. Se cogen y se dejan como
// cualquier vehículo (E o el botón Subir) y se va por la senda, las calles, las aceras y los parques, sin tiempo ni rivales:
//  - ▲ / W pedalear · ▼ / S freno (y atrás a pie) · ◀ ▶ girar · Espacio o ⤒ saltar · Mayús o ⤓ esprintar · H timbre · E bajar.
// La senda es firme a pie y en bici: pasarelas y puentes con su barandilla, y los troncos (bcmSitio busca el punto en lagares.json).
// Las rampas, las flechas, las banderolas y los arcos son solo del minijuego (grupo senda_carrera de lagares.js).
// La bici es la del minijuego (lagaresbici.js), pero la lleva tu personaje con su ropa de siempre (bcmJinete). Va detrás de sendafotos.js. ?bicis=0 lo quita; estado en __BCM.
const BCM={off:/[?&]bicis=0/.test(location.search)||LGR.off,G:null,W:null,B:[],HG:[],sen:false,tab:false,o:null,tv:0,cog:0};window.__BCM=BCM;
const BCM_K=.0251/LGR_E;   // tamaño de la bici para que tu personaje mida lo mismo a pie que montado
const BCM_COL=['yo','Brais','Uxía','Iria','Antía','Xoán'];
// sitios: en la senda [s, lado, cuántas] y en la ciudad [x, y, cuántas] (se busca acera libre alrededor)
const BCM_SEN=[[1.35,1,4],[20.0,1,2],[42.75,-1,3],[63.9,-1,2],[86.3,-1,3],[100.4,1,4],[117.2,1,2],[134.9,1,2],[148.5,1,2],[151.2,1,4]];
const BCM_CIU=[[93.72,30.15,2],[90.9,15.05,3],[102,20.8,3],[96.3,25.2,2],[77.84,46.1,2],[69.12,58.45,2],[82.4,50.6,2],[64.2,50.6,2],[47.8,37.2,2],[33.8,44.3,2],[29.9,63.3,3],[24.2,74.2,3],[86,27.4,2],[95,14,2]];
// ---- dónde cae un punto en la senda: {s, d, t} o null. Rejilla de .2 u con los puntos de cada celda
const bcmK=(x,z)=>Math.floor(x/.2)*4096+Math.floor(z/.2),BCM_Q={s:0,d:0,t:0};
function bcmSitio(x,z){const D=LGR.D;if(BCM.off||!D)return null;if(!BCM.R){const R=BCM.R=new Map();for(let i=0;i<D.n;i++){const k=bcmK(D.X[i],D.Z[i]);let c=R.get(k);if(!c)R.set(k,c=[]);c.push(i)}}
 let b=-1,bd=.0324;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const c=BCM.R.get(bcmK(x+a*.2,z+e*.2));if(c)for(const i of c){const d=(D.X[i]-x)**2+(D.Z[i]-z)**2;if(d<bd){bd=d;b=i}}}
 if(b<0)return null;const q=BCM_Q,dx=x-D.X[b],dz=z-D.Z[b];q.s=Math.max(0,Math.min(D.L-1e-4,b*D.p+dx*D.TX[b]+dz*D.TZ[b]));{const p=lgrAt(q.s);q.d=-(x-p.x)*p.tz+(z-p.z)*p.tx}q.t=lgrTipo(q.s);return q}
// suelo firme de la senda (aunque debajo el mapa diga río o casa)
function bcmPisa(x,z){if(!BCM.sen)return false;const q=bcmSitio(x,z);return!!q&&Math.abs(q.d)<(q.t===1?(BCM.tab?.1:.072):.105)}
// altura de la senda en un punto, si se está a su nivel; null si no toca
function bcmAlto(x,z,y0){const q=bcmSitio(x,z);if(!q||q.t>1)return null;const a=Math.abs(q.d);if(a>(q.t===1?.08:.136))return null;let y=lgrAt(q.s).y;if(q.t===1)y+=.0015;else{y+=.0016;if(a>.078){const D=LGR.D,i=Math.max(0,Math.min(D.n-1,Math.round(q.s/D.p))),f=(a-.078)/.062;y+=((q.d<0?D.yl:D.yr)[i]-y)*f}}
 return y0!=null&&Math.abs(y-y0)>.13?null:y}
setTimeout(()=>{const c0=window.CAPISO;window.CAPISO=(x,y)=>{const z=c0?c0(x,y):null;if(z!=null||!BCM.sen)return z;return bcmAlto(x,y,BCM.y)}},0);   // al final: otro módulo lo define más abajo
const bcmJuega=()=>LGR.on||MR.on||GJ.on||BK.on||SG.on||RACE.on;
// ---- bicis aparcadas: una malla por color, sacada de la bici del minijuego sin el ciclista
function bcmGeo(n){const C=BCM.geo||(BCM.geo={});if(C[n])return C[n];const W=lgrBici(0,n==='yo'?{yo:!window.LITE,sola:1}:{n,sola:1}),U=W.userData,L=[];W.updateMatrixWorld(true);const no=new Set([U.B.g]);for(const g of[...U.pies,U.cab,U.mo])g&&g.traverse(m=>{if(m.isMesh)no.add(m.geometry)});let M=null;
 W.traverse(m=>{if(!m.isMesh||no.has(m.geometry))return;M=m.material;let g=m.geometry.clone();if(g.index)g=g.toNonIndexed();for(const a of Object.keys(g.attributes))if(!/^(position|normal|uv|color)$/.test(a))g.deleteAttribute(a);g.morphAttributes={};g.applyMatrix4(m.matrixWorld);L.push(g)});
 const ok=Object.keys(L[0].attributes).filter(a=>L.every(g=>g.attributes[a]));for(const g of L)for(const a of Object.keys(g.attributes))if(!ok.includes(a))g.deleteAttribute(a);const g=mergeGeometries(L);U.B.g.dispose();return C[n]={g,M}}
function bcmMalla(n){const q=bcmGeo(n),G=new THREE.Group(),m=new THREE.Mesh(q.g,q.M);m.castShadow=true;m.receiveShadow=true;m.userData.noLote=true;m.rotation.x=.1;G.add(m);G.name='bici_aparcada';scene.add(G);return G}
function bcmPon(x,y,a,n,h){const v={x,y,a,n,h,g:null,z:null};BCM.B.push(v);return v}
// horquillas de acero y cartel de cada sitio
function bcmAparca(S){const L=[],M=BCM.mA||(BCM.mA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.5})),G=new THREE.Group(),pal=(a,b,r,c)=>{const g=lgrPalo(a,b,r,6);g.deleteAttribute('uv');L.push(sfoTinte(g,c))};
 for(const v of S.v){const c=Math.cos(v.a),s=-Math.sin(v.a),nx=-s,nz=c,y=v.z,o=.0105*__PRO.h,l=.011,p=(u,h)=>[v.x+c*u+nx*o,y+h,v.y+s*u+nz*o];pal(p(-l,-.006),p(-l,.021),.0011,0x9aa3aa);pal(p(l,-.006),p(l,.021),.0011,0x9aa3aa);pal(p(-l,.021),p(l,.021),.0011,0xb4bcc2)}
 const v=S.v[0],w=S.v[S.v.length-1],l=Math.hypot(w.x-v.x,w.y-v.y)||1,x=v.x-(w.x-v.x)/l*.04,z=v.y-(w.y-v.y)/l*.04;pal([x,v.z-.01,z],[x,v.z+.064,z],.0012,0x8b9297);const m=new THREE.Mesh(mergeGeometries(L),M);m.castShadow=true;m.userData.noLote=true;G.add(m);
 const T=BCM.mT||(BCM.mT=new THREE.MeshStandardMaterial({roughness:.6,side:THREE.DoubleSide,map:lgrTex(128,128,(x,w,h)=>{x.fillStyle='#1d6fb8';x.beginPath();x.roundRect(0,0,w,h,10);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(7,7,w-14,h-14);x.lineWidth=7;for(const q of[38,90]){x.beginPath();x.arc(q,70,19,0,7);x.stroke()}x.beginPath();x.moveTo(38,70);x.lineTo(54,42);x.lineTo(82,42);x.lineTo(64,70);x.closePath();x.moveTo(90,70);x.lineTo(79,32);x.lineTo(90,30);x.moveTo(54,42);x.lineTo(50,33);x.moveTo(43,33);x.lineTo(58,33);x.stroke()})})),k=.019,g=new THREE.PlaneGeometry(k*__PRO.h,k),t=new THREE.Mesh(g,T);t.position.set(x+Math.sin(S.ry)*.0016,v.z+.056,z+Math.cos(S.ry)*.0016);t.rotation.y=S.ry;t.userData.noLote=true;G.add(t);G.name='aparcabicis';scene.add(G);return G}
// busca acera libre cerca de un punto de la ciudad: cuatro puntos firmes, sin edificio y con calzada no muy lejos
function bcmHueco(x0,y0,n){const ok=(x,y)=>cell(x,y).t===1&&!CPS.en(x,y);for(let r=.05;r<1.6;r+=.05)for(let k=0;k<24;k++){const t=k/24*6.2832,x=x0+Math.cos(t)*r,y=y0+Math.sin(t)*r;if(!ok(x,y))continue;for(let q=0;q<8;q++){const a=q/8*3.1416,c=Math.cos(a),s=Math.sin(a);let b=true;for(let i=-2;b&&i<=n*2+1;i++)for(const j of[-.05,0,.05])if(!ok(x+c*i*.022-s*j,y+s*i*.022+c*j)){b=false;break}if(!b)continue;let cal=false;for(let g=0;g<12&&!cal;g++)if(cell(x+Math.cos(g*.52)*.22,y+Math.sin(g*.52)*.22).t===2)cal=true;if(cal||r>1)return{x,y,a}}}return null}
function bcmSitios(){if(BCM.S||!LGR.D||!MAPA)return;const D=LGR.D;BCM.S=[];for(const[s,l,n]of BCM_SEN){const p=lgrAt(s,{});BCM.S.push({s,l,n,x:p.x,y:p.z})}for(const[x,y,n]of BCM_CIU)BCM.S.push({x,y,n})
 for(const[t,s]of[['Senda do Lagares (Lavadores)',1.35],['Senda do Lagares (Avda. de Madrid)',42.75],['Senda do Lagares (Samil)',151.2]]){const p=lgrAt(s,{});if(!DESTINOS.some(q=>q[0]===t))DESTINOS.push([t,+p.x.toFixed(2),+p.z.toFixed(2)])}}
function bcmMonta(S){S.v=[];if(S.s!=null){const D=LGR.D,cal=l=>{let n=0;for(let i=0;i<S.n;i++){const p=lgrAt(S.s+i*.045,{});for(const d of[.1,.135,.16])if(cell(p.x-p.tz*d*l,p.z+p.tx*d*l).t!==1)n++}return n};if(cal(-S.l)<cal(S.l))S.l=-S.l;let s0=S.s;for(let q=0;q<30;q++){let b=true;for(let u=-.06;u<S.n*.045+.04;u+=.05)if(lgrTipo(s0+u)!==0||D.va.some(v=>v[2]===S.l&&s0+u>v[0]-.05&&s0+u<v[1]+.05)||lgrRampa(s0+u,0,.1))b=false;if(b)break;s0+=.1}
  for(let i=0;i<S.n;i++){const s=s0+i*.045,p=lgrAt(s,{}),d=S.l*.118,i_=Math.round(s/D.p),y=p.y+((S.l<0?D.yl:D.yr)[i_]-p.y)*.6;S.v.push({x:p.x-p.tz*d,y:p.z+p.tx*d,a:-Math.atan2(p.tx*S.l,-p.tz*S.l)+.25,z:y})}const p=lgrAt(s0,{});S.ry=Math.atan2(-p.tx,-p.tz)}
 else{const h=bcmHueco(S.x,S.y,S.n);if(!h)return false;const c=Math.cos(h.a),s=Math.sin(h.a);for(let i=0;i<S.n;i++){const x=h.x+c*i*.044,y=h.y+s*i*.044;S.v.push({x,y,a:-Math.atan2(c,-s)+.25,z:groundY(x,y)})}S.ry=-h.a}
 S.v.forEach((q,i)=>{S.v[i]=Object.assign(bcmPon(q.x,q.y,q.a,BCM_COL[(i+BCM.S.indexOf(S))%BCM_COL.length],S),{z:q.z})});S.G=bcmAparca(S);return true}
function bcmQuita(v){const i=BCM.B.indexOf(v);if(i>=0)BCM.B.splice(i,1);if(v.g){scene.remove(v.g);v.g=null}}
// dos veces por segundo: se ponen los sitios cercanos, se repone lo que te has llevado cuando te alejas y se ajusta la altura
function bcmRonda(){try{if(BCM.off||!driving||!LGR.D)return;bcmSitios();if(!BCM.S)return;const ve=!bcmJuega()&&MODO!=='heli'||LGR.on;
  for(const S of BCM.S){const d=Math.hypot(S.x-P.x,S.y-P.y);if(!S.v&&!S.mal&&d<(window.LITE?5:8)&&GROUND.length&&ve){if(S.s!=null&&!LGR.TR.some(T=>T.G&&S.s>=T.a&&S.s<T.b))continue;if(S.s==null&&d>4.5)continue;if(!bcmMonta(S))S.mal=1;return}
   if(S.v&&d>14){for(const v of S.v)if(v.h===S)bcmQuita(v);scene.remove(S.G);S.G.traverse(m=>m.isMesh&&m.geometry.dispose());S.v=S.G=null}}
  for(const v of[...BCM.B]){const d=Math.hypot(v.x-P.x,v.y-P.y);if(d>16&&!v.h){bcmQuita(v);continue}if(!v.g&&d<7&&ve){v.g=bcmMalla(v.n);bcmColoca(v);return}if(v.g)v.g.visible=d<6.5&&ve}
  for(const S of BCM.S)if(S.G)S.G.visible=ve&&Math.hypot(S.x-P.x,S.y-P.y)<7}catch(e){if(!BCM.err){BCM.err=String(e&&e.stack||e);console.warn('bicis',e)}}}
setInterval(bcmRonda,500);
function bcmColoca(v){if(!v.g)return;v.g.scale.set(PRO.h*BCM_K,BCM_K,PRO.h*BCM_K);v.g.position.set(v.x,v.z??(v.z=groundY(v.x,v.y)),v.y);v.g.rotation.y=v.a}
{const r0=proResto;proResto=function(){r0();for(const v of BCM.B)bcmColoca(v)}}
// ---- la bici sin su ciclista, y tu personaje encima. Él se mide en metros dentro de la bici: muslo .44, pierna .43, brazo .31 y antebrazo .26
function bcmBici(n){const W=lgrBici(0,n==='yo'?{yo:true,n,sola:1}:{n,sola:1}),U=W.userData;U.solo=true;W.traverse(m=>{if(m.isMesh&&m.geometry===U.B.g)m.visible=false});for(const g of[...U.pies,U.cab,U.mo])if(g)g.visible=false;
 const M=BCM.mP||(BCM.mP=new THREE.MeshStandardMaterial({color:0x1d1f23,roughness:.5,metalness:.4}));U.pd=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.1,.018,.1),M);m.castShadow=true;m.userData.noLote=true;U.g.add(m);return m});return W}
const BCM_V=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],BCM_MT=new THREE.Matrix4();
// giro de un hueso que cuelga hacia -y: d es hacia dónde va y n, su lado (z)
function bcmGiro(d,n,k,q){const[X,Y,Z]=BCM_V;Y.set(-d[0],-d[1],-d[2]).normalize();Z.set(n[0]*k,n[1]*k,n[2]*k);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);return q.setFromRotationMatrix(BCM_MT.makeBasis(X,Y,Z))}
function bcmJinete(U){let p=BCM.pj;if(!p){p=BCM.pj=mkPersona();p.scale.setScalar(1.8/.083);p.traverse(m=>{if(m.isMesh){m.castShadow=true;m.userData.noLote=true}});p.userData.q=[0,1,2,3].map(()=>new THREE.Quaternion());p.userData.e=new THREE.Euler()}if(p.parent!==U.g)U.g.add(p);
 const u=p.userData,[q1,q2,q3,qt]=u.q,{H,mu,P4}=U.J,se=1-Math.max(U.S.pie,U.S.air);p.position.set(H[0],H[1]-.93,H[2]);
 for(let i=0;i<2;i++){const s=i?1:-1,o=U.pies[i],ph=o.rotation.z,c=Math.cos(ph),n=Math.sin(ph),F=[o.position.x-.085*c-.085*n,o.position.y-.085*n+.085*c,s*.125],A=[H[0],H[1],H[2]+s*.094],C=lbIK(A,F,.44,.43,[1,.3,s*.1]),L=u.piernas.children[i],rod=L.userData.rod,pie=rod.children.find(g=>g.isGroup);
  bcmGiro(C.a,C.n,1,q1);L.quaternion.copy(q1);bcmGiro(C.b,C.n,1,q2);rod.quaternion.copy(q1).invert().multiply(q2);if(pie)pie.quaternion.copy(q2).invert().multiply(q3.setFromEuler(u.e.set(0,-s*.07,ph)));U.pd[i].position.copy(o.position);U.pd[i].rotation.copy(o.rotation)}
 const an=Math.atan2(P4[0]-H[0],P4[1]-H[1]),sa=Math.sin(an),ca=Math.cos(an),T=u.tronco;T.scale.y=1;T.rotation.set(0,0,-an);qt.setFromEuler(T.rotation).invert();
 for(let i=0;i<2;i++){const s=i?1:-1,A=[H[0]+.5*sa,H[1]+.5*ca,H[2]+s*.2],C=lbIK(A,[mu[i][0],mu[i][1]+.012,mu[i][2]],.31,.262,[-.5,-.45+.2*(1-se),s*(.45+.5*(1-se))]),B=u.brazos.children[i];bcmGiro(C.a,C.n,-1,q1);B.quaternion.copy(qt).multiply(q1);bcmGiro(C.b,C.n,-1,q2);B.userData.codo.quaternion.copy(q1).invert().multiply(q2)}
 u.cabeza.rotation.set(-U.S.lat*.4,-U.S.giro*.9,Math.min(.95,an-.06-U.S.pr*.5))}
// ---- subir y bajar
function bcmSube(v){const n=v?v.n:'yo';if(v)bcmQuita(v);if(!BCM.G){BCM.G=new THREE.Group();BCM.G.name='bici_mundo';scene.add(BCM.G);BCM.G.add(BCM.sh=lgrSombra())}
 const C=BCM.cu||(BCM.cu={});if(BCM.W)BCM.W.visible=false;BCM.W=C[n]||(C[n]=bcmBici(n));BCM.W.visible=true;if(!BCM.W.parent)BCM.G.add(BCM.W);BCM.n=n;
 if(v)Object.assign(P,{x:v.x,y:v.y,a:v.a,v:0});BCM.o={y:null,vy:0,air:false,sti:0,pie:0,spr:0,en:1,pitch:0,lean:0,giro:0,bac:0,yaw:0,bo:0,air_t:0,px:P.x,pz:P.y};P.gy=v&&v.z!=null?v.z:P.gy;cambiarModo('bici');camInit=false;
 if(!BCM.cog++)mostrar(matchMedia('(pointer:coarse)').matches?'🚲 ▲ pedalear · ⤒ saltar · 💨 esprintar · 📯 timbre':'🚲 W pedalear · Espacio saltar · Mayús esprintar · H timbre · E bajar')}
function bcmBaja(){const o=BCM.o;if(o&&o.air)return;if(Math.abs(P.v)>.3){mostrar('Frena un poco para bajar');return}const c=Math.cos(P.a),s=-Math.sin(P.a);let b=null;for(const[l,k]of[[.03,0],[-.03,0],[.045,0],[-.045,0],[0,-.05],[0,.05],[0,0]]){const x=P.x-s*l+c*k,y=P.y+c*l+s*k;if(bcmPisa(x,y)||pieOK(cell(x,y).t)&&!CPS.en(x,y)){b=[x,y];break}}
 if(!b){mostrar('Aquí no puedes bajar');return}const v=bcmPon(P.x,P.y,P.a,BCM.n,null);v.z=o&&o.y!=null?o.y:null;v.g=bcmMalla(v.n);bcmColoca(v);Object.assign(P,{x:b[0],y:b[1],v:0});cambiarModo('pie')}
{const c0=cambiarModo;cambiarModo=function(m){c0(m);const b=m==='bici';document.body.classList.toggle('bici',b&&driving);if(BCM.G)BCM.G.visible=b&&driving;if(!b)BCM.sen=false;{const q=document.querySelector('#pad .alt [data-k="alt_dn"]');if(q)q.textContent=b?'💨':'⤓'}if(!b&&LGR.eng&&!LGR.on)lgrSon(false)}}
{const s0=setDrive;setDrive=function(on,modo){if(!on&&MODO==='bici')cambiarModo('pie');s0(on,modo)}}
{const b0=buscarObjetivo;buscarObjetivo=function(){if(MODO==='bici'&&!bcmJuega()){objetivo={k:'bajar'};return'Bajar de la bici'}const t=b0();if(MODO!=='pie'||BCM.off||P.ferry||PTQ.sal||CHA.S||REP.on||BUC.on||CASM.on)return t;let b=null,bd=.1;for(const v of BCM.B){if(!v.g)continue;const d=Math.hypot(v.x-P.x,v.y-P.y);if(d<bd){bd=d;b=v}}if(b&&(!objetivo||bd<.06)){objetivo={k:'bici',v:b,d:bd,txt:'🚲 Subir a la bici'};return objetivo.txt}return t}}
{const a0=accion;accion=function(){if(driving&&!PTQ.sal&&!PAL.on&&!bcmJuega()){if(MODO==='bici'){bcmBaja();return}if(MODO==='pie'){buscarObjetivo();if(objetivo&&objetivo.k==='bici'){bcmSube(objetivo.v);return}}}a0()}}
{const p0=pitar;pitar=function(){if(MODO==='bici'&&driving&&!bcmJuega()){const t=performance.now();if(t-(BCM.tim||0)>350){BCM.tim=t;lgrTin()}return}p0()}}
{const m0=miniCarrera;miniCarrera=function(g){m0(g);if(BCM.off||RACE.on)return;g.fillStyle='#35c46a';for(const v of BCM.B){g.beginPath();g.arc(v.x,v.y,.045*14/miniZoom*1.4,0,7);g.fill()}}}
// ---- pedalear: la misma idea que el minijuego, pero libre por el mapa
function bcmUpdate(dt){const o=BCM.o;dt=Math.min(dt,.05);if(!P.tun){FOG.far=20*(.6+.4*QF);FOG.near=5*(.6+.4*QF)}
 const s1=Math.hypot(P.x-o.px,P.y-o.pz)>.4;if(s1||P._ng!==GROUND.length){P.gy=null;if(s1)o.y=null}P._ng=GROUND.length;BCM.sen=true;BCM.y=o.y??P.gy??undefined;
 const q0=bcmSitio(P.x,P.y),en=!!q0&&Math.abs(q0.d)<.11,tip=en?q0.t:-1,S0=en?q0.s:0,D0=en?q0.d:0,c=cell(P.x,P.y).t,asf=!en&&(c===2||c===4)||tip===2,hier=!asf&&!en&&c===1&&tip<0&&!(CPS.en(P.x,P.y)===false);
 const gas=!!keys.up,fr=!!keys.down,st=((keys.left?1:0)-(keys.right?1:0))*(JOY.act?JOY.k:1),spr=gas&&!o.ago&&o.en>0&&(!!keys.alt_dn||JOY.act&&JOY.y<-.93);if(spr){o.en-=dt*.14;if(o.en<=0)o.ago=true}else{o.en=Math.min(1,o.en+dt*.09);if(o.en>.3)o.ago=false}
 const vm=(spr?.62:.44)*(asf?1.08:1)*(1-Math.max(-.4,Math.min(.45,(o.cu||0)*1.5)));
 if(!o.air){if(gas)P.v+=P.v<0?1.2*dt:(.36*Math.pow(Math.max(0,1-P.v/vm),.6)+.02+(spr?.14:0))*dt;else if(fr)P.v=P.v>0?Math.max(0,P.v-.85*dt):Math.max(-.07,P.v-.2*dt);else P.v-=Math.sign(P.v)*Math.min(Math.abs(P.v),(asf?.05:.08)*dt);if(!fr||P.v>.02)P.v-=LGR_G*.35*Math.max(-.5,Math.min(.5,o.cu||0))*dt*(P.v>.03||gas?1:0);if(P.v>vm)P.v-=(P.v-vm)*1.4*dt}
 o.sti+=(st-o.sti)*(1-Math.exp(-dt*13));const mY=Math.min(3,1.05/Math.max(Math.abs(P.v),.2))*(o.air?.25:1)*Math.min(1,Math.abs(P.v)/.05);o.yaw=o.sti*mY;const a0=P.a;P.a+=o.yaw*dt*(P.v<-.01?-1:1);
 // solo con pedalear, en la senda la bici la sigue suavemente
 if(en&&!st&&P.v>.12){const p=lgrAt(Math.min(LGR.D.L-.01,S0+.1+P.v*.25)),f=Math.cos(P.a)*p.tx-Math.sin(P.a)*p.tz;if(Math.abs(f)>.75){const e=Math.sign(f),r=lgrAt(Math.max(.01,Math.min(LGR.D.L-.01,S0+e*(.14+P.v*.3)))),k=Math.max(-.05,Math.min(.05,D0)),q=Math.atan2(-(r.z+r.tx*k-P.y),r.x-r.tz*k-P.x);let g=Math.atan2(Math.sin(q-P.a),Math.cos(q-P.a));if(Math.abs(g)<.7)P.a+=Math.max(-2.2*dt,Math.min(2.2*dt,g*(o.air?2:5)*dt))}}
 // choques: dos círculos, como los demás vehículos. La senda es firme aunque el mapa diga río
 const bl=(x,y)=>{if(bcmPisa(x,y))return false;const pq=ptqEn(x,y);if(pq!==undefined)return pq;const t=cell(x,y).t,qf=CPS.en(x,y);return t===0||t===-1||t===6||(qf===undefined?t===3&&edifReal(x,y):qf)},R=.009;let dx=Math.cos(P.a)*P.v*dt,dy=-Math.sin(P.a)*P.v*dt,nx=0,ny=0,h=0;
 for(const u of[.014,-.014]){const X=P.x+dx+Math.cos(P.a)*u,Y=P.y+dy-Math.sin(P.a)*u;for(let k=0;k<10;k++){const t=k*.62832,ux=Math.cos(t),uy=Math.sin(t);if(bl(X+ux*R,Y+uy*R)){nx-=ux;ny-=uy;h++}}}
 if(h){const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const vn=dx*nx+dy*ny;if(vn<0){const f=-vn/Math.max(dt,1e-3);if(f>.2&&!(performance.now()-(o.tg||0)<500)){o.tg=performance.now();golpe()}dx-=nx*vn;dy-=ny*vn;P.v*=1-Math.min(.9,f/Math.max(.08,Math.abs(P.v))*8*dt)}dx+=nx*.002;dy+=ny*.002;if(!st&&P.v>.06&&f0(nx,ny))P.a+=turn(nx,ny)*Math.min(1,dt*3)}
 function f0(a,b){return Math.cos(P.a)*a-Math.sin(P.a)*b<-.1}function turn(a,b){const s=-Math.sin(P.a)*a-Math.cos(P.a)*b;return s>=0?1:-1}
 P.x+=dx;P.y+=dy;try{apnChoca()}catch(e){}for(const A of[TRAF,APARC])for(const v of A){const L=A===TRAF?.042:.036,X=P.x-v.x,Y=P.y-v.y,d=Math.hypot(X,Y);if(d<L&&d>1e-4&&!v.barco){P.x+=X/d*(L-d);P.y+=Y/d*(L-d);if(Math.abs(P.v)>.2&&!(performance.now()-(o.tg||0)<500)){o.tg=performance.now();golpe()}P.v*=.8}}
 ptqDentro();{const B=bcmTabla(.056);if(B&&Math.abs(P.v)>.05){P.v*=1-.5*dt;const q=lgrAt(bcmSitio(P.x,P.y).s),e=Math.cos(P.a)*q.tx-Math.sin(P.a)*q.tz<0?-1:1,t=Math.atan2(-q.tz*e,q.tx*e),g=Math.atan2(Math.sin(t-P.a),Math.cos(t-P.a));P.a+=Math.max(-4*dt,Math.min(4*dt,g*6*dt))}}
 // alturas: rueda de delante y de detrás; en el aire, tiro parabólico
 const X=Math.cos(P.a),Z=-Math.sin(P.a),hy=u=>sueloVeh(P.x+X*u,P.y+Z*u,P.gy);if(o.y==null)P.gy=sueloVeh(P.x,P.y,P.gy);const g1=hy(.011),g2=hy(-.011);let gy=(g1+g2)/2,cu=(g1-g2)/.022;if(Math.abs(g1-g2)>.05){gy=sueloVeh(P.x,P.y,P.gy);cu=0}if(o.y==null)o.y=gy;
 const vg=(gy-o.y)/Math.max(dt,1e-3);if(!o.air){if(keys.alt_up&&!o.kS&&P.v>-.01){o.air=true;o.hop=true;o.vy=Math.max(0,Math.min(.25,o.vs||0))+.15;o.air_t=0;mrSnd('aterriza',.25)}
  else if(gy<o.y+(o.vy-LGR_G*dt)*dt-.0025&&o.y-gy>.004&&P.v>.1){o.air=true;o.hop=false;o.vy=Math.min(.34,o.vs||0);o.air_t=0}else{const k=Math.abs(gy-o.y)<.012?1:Math.min(1,dt*22);o.y+=(gy-o.y)*k;o.vs=(o.vs||0)+((Math.abs(vg)<1?vg:0)-(o.vs||0))*Math.min(1,dt*25);o.vy=Math.min(0,o.vs)}}
 if(o.air){o.y+=o.vy*dt;o.vy-=LGR_G*dt;o.air_t+=dt;if(o.y<=gy){if(o.air_t>.3){mrSnd('aterriza',Math.min(1,o.air_t));o.bac=Math.min(.14,o.air_t*.16)}o.y=gy;o.air=false;o.vy=o.vs=0}}o.kS=!!keys.alt_up;o.cu=(o.cu||0)+((o.air?0:Math.max(-.7,Math.min(.7,cu)))-(o.cu||0))*Math.min(1,dt*9);P.gy=gy;BCM.y=o.y;
 // troncos de la senda: se saltan; si no, frenan y levantan la rueda
 if(en){const q=bcmSitio(P.x,P.y);if(q)for(const t of LGR.D.to)if((t[0]-S0)*(t[0]-q.s)<=0&&S0!==q.s&&Math.abs(q.d-t[1])<t[2]/2+.006&&o.y-lgrAt(q.s).y<.0085){P.v*=.4;o.vy=.07;o.air=true;o.hop=true;o.air_t=0;mrSnd('roce',.6);break}}
 o.px=P.x;o.pz=P.y;
 // postura y colocación
 const W=BCM.W,U=W.userData,f=k=>1-Math.exp(-dt*k),vv=Math.abs(P.v);o.pitch+=((o.air?Math.atan2(o.vy,Math.max(.1,vv))*.6:Math.atan(o.cu))-o.pitch)*f(13);o.lean+=((o.air?0:Math.max(-.6,Math.min(.6,-P.v*o.yaw*.55)))-o.lean)*f(8);o.giro+=(Math.max(-.5,Math.min(.5,-o.yaw*.13*(vv<.1?1.6:1)))-o.giro)*f(10);o.bac*=Math.exp(-dt*6);
 const pd=gas&&!o.air&&vv>.01;if(pd)U.ped+=dt*(5+vv*(spr?17:13));else if(o.pie>.4){const q=Math.round(U.ped/Math.PI)*Math.PI;U.ped+=(q-U.ped)*f(7)}U.rt.rotation.z-=P.v/LGR_E/.372*dt;U.rd.rotation.z-=P.v/LGR_E/.372*dt;const frn=fr&&P.v>.1;o.pie+=((o.air||spr||o.bac>.02||frn||o.cu<-.12?1:0)-o.pie)*f(8);o.bo+=((spr&&!o.air?1:0)-o.bo)*f(6);
 const rx=o.lean-o.bo*Math.sin(U.ped)*.13,rz=o.pitch+(o.hop&&o.air&&o.vy>0?.22:0),G=BCM.G,bq=u=>asf||o.air?0:(Math.sin(u*260)+.6*Math.sin(u*611))*.011*Math.min(1,vv*2),km=(BCM.km=(BCM.km||0)+P.v*dt),hu=o.air?0:.03;
 G.visible=true;G.scale.set(PRO.h*BCM_K,BCM_K,PRO.h*BCM_K);G.position.set(P.x,o.y,P.y);G.rotation.y=P.a;W.rotation.set(rx,0,rz);lgrPosturaBici(W,{dt,pie:o.pie,spr:spr&&!o.air?1:0,air:o.air?1:0,baj:o.cu<-.12||frn||o.bac>.02?1:0,giro:o.giro,rx,pit:rz,v:vv/LGR_E,df:Math.max(0,hu+bq(km+.021)+o.bac*.8+(frn?.035:0)),dr:Math.max(0,hu+bq(km-.013)+o.bac*.75-(frn?.015:0))});bcmJinete(U);
 const hh=Math.max(0,o.y-gy);BCM.sh.position.set(0,gy-o.y+.0025,0);BCM.sh.rotation.set(-Math.PI/2,0,0);BCM.sh.scale.set(.026*(1+hh*4),.0085*(1+hh*4),1);BCM.sh.material.opacity=.45/(1+hh*18);
 car.position.set(P.x,o.y,P.y);sombraPie.visible=false;estela.visible=false;espuma(dt,false,P.x,P.y,P.a,0);P.vuelta=0;
 if(!LGR.eng&&soundOn)lgrSon(true);{const D=LGR.D;if(BCM.sA==null&&D){BCM.sA=0;BCM.sT=0;for(let i=0;i<D.n;i++){if(!BCM.sA&&D.k[i]==='2')BCM.sA=i*D.p;if(!BCM.sT&&D.k[i]==='0')BCM.sT=i*D.p+.001}}BCM.sn=Object.assign(BCM.sn||{},{v:vv,air:o.air,caida:null,der:false,s:asf||!hier&&!en?BCM.sA:en?S0:BCM.sT,d:hier?.1:0});lgrSonTick(BCM.sn,dt)}
 // cámara
 const d=.155+.045*vv,w=LGR_V1.set(P.x-X*d,o.y+.085,P.y-Z*d),cs=document.getElementById('vel').firstChild,kmh=Math.round(vv/LGR_E*3.6*LGR_KMH);
 if(CAMC===2){camCenital(dt,o.y,Math.min(1,vv),.6);hudAccion(dt);cs.nodeValue=kmh;return}cabOff();pcam.up.set(0,1,0);if(!camInit){pcam.position.copy(w);camInit=true}else pcam.position.lerp(w,Math.min(1,dt*7));pcam.lookAt(P.x+X*.12,o.y+.035,P.y+Z*.12);pcam.fov=(cv.clientWidth<cv.clientHeight?70:58)+10*vv;pcam.updateProjectionMatrix();hudAccion(dt);if(__PRO.pide)proCam(dt,o.y);cs.nodeValue=kmh}
// barandilla: quien va por una pasarela no se sale de ella hasta que se acaba
function bcmTabla(m){const q=bcmSitio(P.x,P.y);if(!q||q.t!==1||Math.abs(q.d)>.12){BCM.tab=false;return false}if(!BCM.tab){if(Math.abs(q.d)<.07)BCM.tab=true;else return false}if(Math.abs(q.d)<=m)return false;const p=lgrAt(q.s),d=Math.sign(q.d)*m;P.x=p.x-p.tz*d;P.y=p.z+p.tx*d;return true}
{const u0=updateCar;updateCar=function(dt){if(BCM.off)return u0(dt);const j=bcmJuega();if(MODO==='bici'){if(BCM.G)BCM.G.visible=!j;if(!j&&BCM.o){bcmUpdate(dt);return}u0(dt);return}
  if(MODO==='pie'&&!j&&!P.ferry&&!P.tun&&!CHA.S){const q=bcmSitio(P.x,P.y);BCM.sen=!!q;if(q)BCM.y=P.gy??undefined}else BCM.sen=false;const pie=MODO==='pie';u0(dt);if(pie&&MODO==='pie'&&BCM.sen)bcmTabla(.062)}}
// en táctil, los dos botones de la derecha: saltar y esprintar
{const st=document.createElement('style');st.textContent='body.bici #pad .alt [data-k]{display:block}body.bici.heli #pad .alt [data-k],body.bkg #pad .alt [data-k]{display:block}@media (min-width:700px) and (pointer:fine){body.bici #pad .alt [data-k]{display:none}}';document.head.appendChild(st)}
// ---------- fin de bicimundo.js
