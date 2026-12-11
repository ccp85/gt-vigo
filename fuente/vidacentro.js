// ===== Vida en las calles del centro (edit_vidacentro.py) =====
// Más gente en el centro de Vigo (de Praza de España al puerto y del Casco Vello a Urzaiz):
//  - peatones más juntos alrededor del jugador cuando está en el centro (más gente a la vista, no más lejos)
//  - gente sentada en las terrazas de bar y en los bancos de las calles peatonales (terrazas y bancos a escala real)
//  - corrillos de gente charlando de pie en las calles anchas y gente esperando en las paradas de bus
//  Todo según la hora (terrazas llenas a mediodía y por la tarde, vacías de madrugada) y el tiempo (con lluvia se vacían).
//  Se dibuja con instancias, solo lo cercano. window.__VC guarda el estado; con window.__VC_OFF=true no se pone nada;
//  con window.__VC.forzar=1 (o 0) se llena (o vacía) todo sin mirar la hora, para probar.
window.VCU=.066/1.78*window.ESC_GENTE;   // un metro en unidades del juego, a la escala de la gente
window.__VC={B:[84.5,10.5,101.5,30],en:false,fo:1,asientos:[],corros:[],hecho:0,t:0,rain:0,n:{sent:0,pie:0}};
function vcEnCentro(x,y){const V=window.__VC;return x>V.B[0]&&x<V.B[2]&&y>V.B[1]&&y<V.B[3]}
// radio de los peatones: en el centro, más cerca del jugador (la misma gente se ve mucho más junta)
function vcRp(r){const V=window.__VC;V.en=driving&&!window.__VC_OFF&&vcEnCentro(F.x,F.y);return V.en?Math.min(r,MODO==='pie'?1.7:2.5):r}
// ocupación según la hora (0-24) para terrazas, bancos y corrillos
const VC_TAB={ter:[[0,.35],[1.5,.05],[3,0],[8.5,0],[9.5,.25],[11,.35],[13,.8],[16,.55],[18,.6],[20,.85],[23,.6],[24,.35]],
 ban:[[0,.05],[2,0],[8,0],[9,.3],[12,.55],[15,.45],[18,.6],[21,.3],[22.5,.05],[24,.05]],
 cor:[[0,.3],[2,.05],[7,.05],[9,.5],[13,.8],[17,.7],[20,.9],[23,.5],[24,.3]],
 bus:[[0,.2],[1,0],[6,0],[7,.6],[9,.8],[14,.6],[20,.5],[23,.25],[24,.2]]};
function vcOcu(k){if(window.__VC.forzar!=null)return window.__VC.forzar;const T=VC_TAB[k],h=(((CIELO.h||0)%24)+24)%24;
 for(let i=1;i<T.length;i++)if(h<=T[i][0]){const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(h-a[0])/((b[0]-a[0])||1)}return T[0][1]}
// persona sentada (en metros, mirando a +x, pies en el suelo; la cadera a .52 y el asiento a .44), con las piezas de la gente de la calle
function vcGeoSentado(){const S=.066/1.78,HIP=.92,HS=.52,SH=.5,ZL=.09,ZA=.2,GG=GEO_GL||(GEO_GL=mkGeoGente(true));
 const T=(geo,x=0,y=0,z=0,rz=0,sx=1,sy=1,sz=1)=>{if(rz)geo.rotateZ(rz);geo.scale(sx,sy,sz);geo.translate(x,y,z);return geo};
 const vc=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),C=new THREE.Color(c);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const TOR=(pf,seg=6)=>{const p=[new THREE.Vector2(0,pf[pf.length-1][0])];for(let i=pf.length-1;i>=0;i--)p.push(new THREE.Vector2(pf[i][1],pf[i][0]));p.push(new THREE.Vector2(0,pf[0][0]));return new THREE.LatheGeometry(p,seg)};
 const limpia=g=>{g=g.index?g.toNonIndexed():g.clone();for(const k in g.attributes)if(k!=='position'&&k!=='normal'&&k!=='color')g.deleteAttribute(k);return g};
 const J=gs=>mergeGeometries(gs.map(limpia));
 const LEAN=-.07,piv=new THREE.Vector3(0,HS*S,0),inclina=g=>{g.translate(-piv.x,-piv.y,0);g.rotateZ(LEAN);g.translate(piv.x,piv.y,0);return g};   // tronco un poco echado hacia delante
 const D=(HIP-HS)*S,baja=g=>limpia(g).translate(0,-D,0);
 // piernas: muslo hacia delante, rodilla, espinilla hacia abajo y zapato (pantalón tintado, zapato oscuro)
 const pierna=z=>[vc(T(TOR([[.03,.07],[0,.076],[-.44,.058]]),0,HS,z,Math.PI/2),0xffffff),vc(T(new THREE.SphereGeometry(.058,6,4),.44,HS,z),0xffffff),
  vc(T(TOR([[0,.056],[-.44,.048]]),.44,HS,z),0xffffff),vc(T(new THREE.CapsuleGeometry(.045,.13,2,5),.49,HS-.48,z,Math.PI/2,1,.78,1.04),0x24242a)];
 const piernas=mergeGeometries([...pierna(-ZL),...pierna(ZL)]);piernas.scale(S,S,S);
 const pant=J([inclina(baja(GG.cad)),piernas]);   // la cadera se inclina con el tronco (si no, asoma por la espalda)
 // brazo: hombro adelantado, codo doblado (mesa: antebrazos sobre la mesa; banco: manos sobre las piernas)
 const brazo=(z,ho,co)=>{const sup=limpia(GG.brz).rotateZ(ho).translate(0,(HS+SH)*S,z*S);
  const ant=vc(mergeGeometries([TOR([[0,.044],[-.12,.04],[-.27,.028]],5).toNonIndexed(),new THREE.SphereGeometry(.045,6,4).scale(.95,1.2,.5).translate(0,-.32,0).toNonIndexed()].map(g=>{for(const k in g.attributes)if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g})),0xffffff);
  ant.rotateZ(co);ant.translate(0,-.29,0);ant.rotateZ(ho);ant.translate(0,HS+SH,z);ant.scale(S,S,S);return[sup,ant]};
 const brazos=(ho,co)=>{const a=brazo(-ZA,ho,co),b=brazo(ZA,ho,co);return{ropa:[a[0],b[0]],piel:[a[1],b[1]]}};
 const bm=brazos(.32,1.45),bb=brazos(.22,1.05);
 const ropa=inclina(J([baja(GG.torso),...bm.ropa]));   // las mangas casi igual en los dos gestos
 const cab=baja(GG.cabeza);
 const pielM=inclina(J([cab,...bm.piel])),pielB=inclina(J([cab.clone(),...bb.piel]));
 const pelo=inclina(baja(GG.pelo)),melena=inclina(baja(GG.melena));
 return{pant,ropa,pielM,pielB,pelo,melena}}
// personas sentadas con instancias: 6 mallas para toda la gente (cada persona usa la piel de la mesa o la del banco y pelo corto o melena)
function vcSentados(N){const GS=vcGeoSentado(),LT=!!window.LITE;
 const mk=(g,vcol)=>{const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.7,vertexColors:vcol}),N);m.frustumCulled=false;m.castShadow=!LT;m.receiveShadow=true;m.name='vida_centro_sentados';m.count=N;
  const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<N;i++){m.setMatrixAt(i,z);m.setColorAt(i,new THREE.Color(1,1,1))}return m};
 const G={pant:mk(GS.pant,true),ropa:mk(GS.ropa,true),pielM:mk(GS.pielM,true),pielB:mk(GS.pielB,true),pelo:mk(GS.pelo,false),melena:mk(GS.melena,false),N};
 G.pelo.material.roughness=G.melena.material.roughness=.9;G.melena.material.side=THREE.DoubleSide;
 G.all=[G.pant,G.ropa,G.pielM,G.pielB,G.pelo,G.melena];
 const Z0=new THREE.Matrix4().makeScale(0,0,0),MB=new THREE.Matrix4(),q=new THREE.Quaternion(),V=new THREE.Vector3(),SC=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),C=new THREE.Color();
 G.set=(i,s)=>{const e=window.ESC_GENTE;q.setFromAxisAngle(Y,s.a);MB.compose(V.set(s.x,s.z,s.y),q,SC.set(e,e,e));
  const k=s.id;G.pant.setMatrixAt(i,MB);G.ropa.setMatrixAt(i,MB);
  (s.mesa?G.pielM:G.pielB).setMatrixAt(i,MB);(s.mesa?G.pielB:G.pielM).setMatrixAt(i,Z0);
  const larga=(k*13+5)%5<2;(larga?G.melena:G.pelo).setMatrixAt(i,MB);(larga?G.pelo:G.melena).setMatrixAt(i,Z0);
  G.pant.setColorAt(i,C.setHex(PANT_C[(k*5+1)%PANT_C.length]));G.ropa.setColorAt(i,C.setHex(ROPA_C[(k*7+3)%ROPA_C.length]));
  C.setHex(PIEL_C[(k*3)%PIEL_C.length]);G.pielM.setColorAt(i,C);G.pielB.setColorAt(i,C);
  C.setHex(PELO_C[(k*11+2)%PELO_C.length]);G.pelo.setColorAt(i,C);G.melena.setColorAt(i,C)};
 G.hide=i=>{for(const m of G.all)m.setMatrixAt(i,Z0)};
 G.done=()=>{for(const m of G.all){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}};
 G.vis=on=>{for(const m of G.all)m.visible=on};
 return G}
// sitios de pie junto a las paradas de bus del centro: en la acera más cercana, mirando a la calzada
function vcParadas(){const V=window.__VC,out=[];if(typeof PARAD==='undefined')return out;const anda=(x,y)=>{const t=cell(x,y).t;return t===1||t===5};
 for(const L of PARAD.values())for(const[x,y]of L){if(!vcEnCentro(x,y))continue;if(out.some(p=>Math.abs(p.x-x)<.06&&Math.abs(p.y-y)<.06))continue;
  let best=null;for(let r=0;r<=.06&&!best;r+=.01)for(let k=0;k<12&&!best;k++){const a=k*Math.PI/6,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(anda(px,py))best=[px,py]}
  if(!best)continue;let ca=0,cs=0;for(let k=0;k<12;k++){const a=k*Math.PI/6,t=cell(best[0]+Math.cos(a)*.03,best[1]+Math.sin(a)*.03).t;if(t===2){ca+=Math.cos(a);cs+=Math.sin(a)}}
  if(!ca&&!cs)continue;const fa=Math.atan2(cs,ca),tx=-Math.sin(fa),ty=Math.cos(fa),n=2+((x*97+y*31)|0)%3,m=[];
  for(let j=0;j<n;j++){const o=(j-(n-1)/2)*.016+((j*7)%3-1)*.002,px=best[0]+tx*o-Math.cos(fa)*((j%2)*.008),py=best[1]+ty*o-Math.sin(fa)*((j%2)*.008);if(!anda(px,py))continue;
   m.push({x:px,y:py,a:Math.atan2(-Math.sin(fa),Math.cos(fa))+((j*37)%9-4)*.06,ph:j*1.7+x})}
  if(m.length)out.push({x:best[0],y:best[1],m,bus:1,u:((x*131+y*71)%1+1)%1})}
 return out}
function vcCrea(){const V=window.__VC;if(V.hecho)return;V.hecho=1;
 try{const LT=!!window.LITE,tactil=matchMedia('(pointer:coarse)').matches;
  V.capS=LT?(window.GAMA_BAJA?0:28):tactil?80:150;V.capP=LT?(window.GAMA_BAJA?0:16):tactil?36:64;
  V.corros.push(...vcParadas());
  if(V.capS){V.GS=vcSentados(V.capS);for(const m of V.GS.all)scene.add(m);V.GS.vis(false)}
  if(V.capP){V.GP=crearGente(V.capP,'vida_centro');for(const m of V.GP.all){m.castShadow=!LT;scene.add(m)}for(let i=0;i<V.capP;i++)V.GP.hide(i);V.GP.done();V.GP.vis(false);V.slP=[]}
  V.n.asientos=V.asientos.length;V.n.corros=V.corros.length}catch(e){console.warn('vida centro',e);V.err=String(e)}}
// cada imagen: visibilidad; cada medio segundo: quién está y dónde (solo lo cercano); cada imagen: los de pie se mueven un poco al hablar
function vcTick(dt){const V=window.__VC;if(!V||!V.hecho||V.err||window.__VC_OFF){if(V&&V.hecho&&window.__VC_OFF){V.GS&&V.GS.vis(false);V.GP&&V.GP.vis(false)}return}
 const vis=F.vida&&!(driving&&MODO==='heli'&&P.z-groundY(P.x,P.y)>.5)&&Math.hypot(F.x-(V.B[0]+V.B[2])/2,F.y-(V.B[1]+V.B[3])/2)<16;
 V.GS&&V.GS.vis(vis);V.GP&&V.GP.vis(vis);if(!vis)return;
 V.t-=dt;const R=driving?(MODO==='pie'?1.6:2.4):Math.min(3,F.R),R2=R*R,llueve=Math.min(1,(window.__VCR||0)*2);
 if(V.t<=0){V.t=.5;
  // sentados: terrazas (con lluvia casi nadie, solo bajo sombrilla) y bancos (con lluvia, nadie)
  if(V.GS){const oT=vcOcu('ter')*(1-llueve*.85),oB=vcOcu('ban')*(1-llueve),L=[];
   for(const s of V.asientos){const dx=s.x-F.x,dy=s.y-F.y,d=dx*dx+dy*dy;if(d>R2)continue;if(s.u<(s.mesa?oT:oB))L.push([d,s])}
   L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,V.capS);for(let i=0;i<n;i++)V.GS.set(i,L[i][1]);for(let i=n;i<V.GS.N;i++)V.GS.hide(i);V.GS.done();V.n.sent=n}
  // de pie: corrillos y paradas
  if(V.GP){const oC=vcOcu('cor')*(1-llueve*.7),oP=vcOcu('bus')*(1-llueve*.3),L=[];
   for(const c of V.corros){const dx=c.x-F.x,dy=c.y-F.y,d=dx*dx+dy*dy;if(d>R2)continue;if(c.u<(c.bus?oP:oC))L.push([d,c])}
   L.sort((a,b)=>a[0]-b[0]);const sl=[];for(const[,c]of L){const k=c.bus?Math.max(1,Math.round(c.m.length*Math.min(1,.4+oP))):c.m.length;for(let j=0;j<k&&sl.length<V.capP;j++)sl.push(c.m[j]);if(sl.length>=V.capP)break}
   V.slP=sl;for(let i=sl.length;i<V.GP.N;i++)V.GP.hide(i);V.n.pie=sl.length;for(const m of sl)m.z=null}}
 if(V.GP&&V.slP){const t=performance.now()/1000;
  for(let i=0;i<V.slP.length;i++){const m=V.slP[i];if(m.z==null)m.z=sueloRap(m.x,m.y)??groundY(m.x,m.y);
   const habla=Math.sin(t*.45+m.ph*2.3)>.2,sw=habla?Math.sin(t*2.6+m.ph)*.11:Math.sin(t*.9+m.ph)*.02;
   V.GP.set(i,m.x,m.z,m.y,m.a+Math.sin(t*.37+m.ph)*.18,sw,m.e||(m.e=.93+((i*37+(m.ph*10|0))%15)/100))}
  V.GP.done()}}
setInterval(()=>{const V=window.__VC;if(!V.hecho&&typeof CTR!=='undefined'&&CTR.lista&&typeof scene!=='undefined')vcCrea()},2000);
