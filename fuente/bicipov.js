// ---------- La bici en primera persona (bicipov.js) ----------
// 🎥 Cámara (tecla C) llega también a la vista en primera persona en bici: en el mundo abierto (bicimundo.js) y en el minijuego (lagares.js).
// La cámara va en los ojos del ciclista de lagaresbici.js: el cuerpo es el mismo, así que los brazos, las manos, las piernas y la horquilla se
// mueven de verdad. Mientras dura, la cabeza, la mochila y el pecho solo dan sombra, y el manillar y la rueda de delante salen con el detalle
// alto. En el mundo abierto la bici la lleva tu personaje (bcmJinete): de cintura para arriba solo da sombra, y los brazos que se ven son
// los del ciclista, con su camiseta y sus manos (BPV.PJ). En la potencia va un ciclocomputador con la velocidad, el recorrido y la energía del esprint. La cabeza se inclina en las curvas menos
// que la bici, mira a la salida, sigue las cuestas, tiembla con el firme y, en los mortales, da la vuelta entera.
// window.__BICIPOV_OFF=true la quita. Va detrás de bicimundo.js. Estado en window.__BPV.
const BPV={on:false,W:null,sw:[],p:new THREE.Vector3(),ini:false,pit:0,rol:0,mir:0,fov:0,t:0,km:0,
 OJO:[-.2,.12],MIRA:-.55,   // ojo respecto al cuello (adelante, arriba, en metros) y lo que baja la mirada
 PJ:{piel:0xf0bf94,liso:0xf6f5f1,corta:1,fl:0xf6f5f1,gu:0xf0bf94},   // los colores de mkPersona
 nada:new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),v:new THREE.Vector3(),s:new THREE.Vector3(),e:new THREE.Euler(0,0,0,'YZX'),q:new THREE.Quaternion(),ba:new THREE.Quaternion(),co:null};window.__BPV=BPV;
const bpvMundo=()=>!BCM.off&&!window.__BICIPOV_OFF&&driving&&MODO==='bici'&&CAMC===3&&!!BCM.o&&!bcmJuega();
const bpvJuego=()=>!window.__BICIPOV_OFF&&LGR.on&&!!LGR.cam.pov&&!!LGR.yo&&!LGR.acaba;
try{LGR.cam.pov=localStorage.getItem('gtvigo_lagares_pov')==='1'}catch(e){}
{const k0=cabOK;cabOK=function(){return MODO==='bici'&&!bcmJuega()?!BCM.off&&!window.__BICIPOV_OFF:k0()}}
{const p0=proDentro;proDentro=function(){return BPV.on&&!LGR.on||p0()}}
// C en el minijuego: lejos → cerca → primera persona
function bpvCambia(){const C=LGR.cam;if(C.pov){C.pov=false;C.lejos=true}else if(C.lejos)C.lejos=false;else if(!window.__BICIPOV_OFF)C.pov=true;else C.lejos=true;C.ini=false;try{localStorage.setItem('gtvigo_lagares_pov',C.pov?'1':'0')}catch(e){}if(LGR.go)lgrMsg('',C.pov?'🎥 Primera persona':C.lejos?'🎥 Cámara de lejos':'🎥 Cámara de cerca',1)}
// el ciclocomputador, en la potencia (en los ejes de la dirección)
function bpvCompu(){const c=document.createElement('canvas');c.width=192;c.height=256;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
 const G=new THREE.Group(),n=new THREE.MeshStandardMaterial({color:0x15171a,roughness:.45}),caja=new THREE.Mesh(new THREE.BoxGeometry(.062,.084,.014),n),pan=new THREE.Mesh(new THREE.PlaneGeometry(.054,.072),new THREE.MeshBasicMaterial({map:t,color:0xd8d8d8})),sop=new THREE.Mesh(new THREE.BoxGeometry(.02,.03,.03),n);pan.position.z=.0076;sop.position.z=-.02;G.add(caja,pan,sop);
 G.traverse(m=>{m.userData.noLote=true;if(m.isMesh)m.receiveShadow=true});const M=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(.77,.64,0),new THREE.Vector3(-.64,.77,0)).setPosition(.446,1.068,0).premultiply(lbDirQ());M.decompose(G.position,G.quaternion,G.scale);G.scale.setScalar(1.3);return BPV.co={G,c,t,g:c.getContext('2d')}}
function bpvPinta(d){const{g,t}=BPV.co,F='system-ui,sans-serif';g.fillStyle='#0c1512';g.fillRect(0,0,192,256);g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#f3fff6';g.font='900 112px '+F;g.fillText(d.kmh,96,112);g.fillStyle='#8fb8a0';g.font='700 24px '+F;g.fillText('km/h',96,138);g.fillStyle='#f3fff6';g.font='800 46px '+F;g.fillText(d.km.toFixed(d.km<10?2:1).replace('.',','),96,190);
 g.fillStyle='#23332b';g.fillRect(16,212,160,24);g.fillStyle=d.ago?'#e0523e':d.spr?'#ff8a2f':'#ffc21a';g.fillRect(16,212,160*Math.max(0,Math.min(1,d.en)),24);t.needsUpdate=true}
function bpvPon(o,k,v){BPV.sw.push([o,k,o[k]]);o[k]=v}
function bpvEntra(W){bpvSale();if(BPV.ult!==W){BPV.ult=W;BPV.km=0}const U=W.userData,L=U.B.L,q=!window.LITE,key=Object.keys(LB).find(k=>LB[k]===L)||'f',ma=g=>g.children.find(m=>m.isMesh);
 const oc=g=>g&&g.traverse(m=>{if(m.isMesh)bpvPon(m,'material',BPV.nada)}),so=!!U.solo;
 if(so)bpvPersonaje(U,ma,oc);else{oc(U.cab);oc(U.mo)}
 // el cuerpo: brazos y piernas se ven; pecho y cuello, solo en la sombra
 const B=U.B,m=!so&&U.g.children.find(x=>x.geometry===B.g),c=o=>(o.n-1)*o.m*6;if(m){if(!B.g.groups.length){let i=0;for(const k in B.p){const o=B.p[k],n=c(o);B.g.addGroup(i,n,/torso|cuello|pelvis/.test(k)?1:0);i+=n}}bpvPon(m,'material',[m.material,BPV.nada])}
 // los demás ciclistas van con menos detalle: de cerca, manillar, manos, horquilla y rueda finos
 if(q&&key!=='yo'){const K=key+'pv';bpvPon(ma(U.dir),'geometry',lbDir(K,L,true,so?1:0));bpvPon(ma(U.bo),'geometry',lbBote(K,L,true));bpvPon(ma(U.rd),'geometry',lbRueda(K,L,false,true))}
 if(!BPV.co)bpvCompu();U.dir.add(BPV.co.G);U.pov=true;document.body.classList.add('bpv');Object.assign(BPV,{on:true,W,ini:false,t:0});lgrPosturaBici(W,{dt:0})}
// tu personaje: cabeza, tronco y brazos pasan a ser solo sombra; en su lugar, las mangas, los antebrazos y las manos finos
function bpvPersonaje(U,ma,oc){const u=BCM.pj&&BCM.pj.userData;if(u){oc(u.tronco);oc(u.cabeza)}const q=!window.LITE,L=BPV.PJ,M=ma(U.dir).material;let E=BPV.br;
 if(!E){const B=lbCuerpo(L,q);for(const k in B.p){const n=k.replace(/\d/,'');lbReparte(B.p[k],LB_PF[n==='manga'?'mangaC':n])}let i=0;for(const k in B.p){const o=B.p[k],n=(o.n-1)*o.m*6;B.g.addGroup(i,n,/manga|antebrazo/.test(k)?0:1);i+=n}
  E=BPV.br={B,a:new THREE.Mesh(B.g,[M,BPV.nada]),m:new THREE.Mesh(lbDir('pj',L,q,'m'),M)};for(const m of[E.a,E.m]){m.userData.noLote=true;m.receiveShadow=true}}
 E.a.material=[M,BPV.nada];E.m.material=M;bpvPon(U,'B',E.B);U.g.add(E.a);U.dir.add(E.m)}
function bpvSale(){if(!BPV.on)return;for(const[o,k,v]of BPV.sw.reverse())o[k]=v;BPV.sw=[];if(BPV.co)BPV.co.G.removeFromParent();if(BPV.br){BPV.br.a.removeFromParent();BPV.br.m.removeFromParent()}BPV.W.userData.pov=false;document.body.classList.remove('bpv');BPV.on=false;BPV.W=null;pcam.near=.01;pcam.updateProjectionMatrix();camInit=false;LGR.cam.ini=false}
// d: a rumbo · pit cuesta · gira vuelta del mortal · rx inclinación · giro dirección · v en m/s · vib firme (0 liso, 1 tierra) · fr frenando · cae · h estrechamiento · su suelo · kmh, en, spr, ago · km recorridos, o kk km por metro
function bpvCam(W,dt,d){if(BPV.W!==W)bpvEntra(W);const U=W.userData,f=k=>1-Math.exp(-dt*k),v=BPV.v,vn=Math.min(1,d.v/16);
 W.updateWorldMatrix(true,true);v.set(BPV.OJO[0]+(d.fr?.03:0),BPV.OJO[1],0);v.applyAxisAngle(BPV.s.set(0,0,1),U.cab.rotation.z*.5).add(U.cab.position);U.g.localToWorld(v);W.worldToLocal(v);
 if(!BPV.ini){BPV.p.copy(v);BPV.pit=d.pit;BPV.rol=d.rx*.5;BPV.mir=0;BPV.ini=true}else BPV.p.lerp(v,f(16));
 BPV.pit+=(d.pit*.75-BPV.pit)*f(7);BPV.rol+=(d.rx*(d.cae?.85:.5)-BPV.rol)*f(d.cae?14:9);BPV.mir+=(-d.giro*1.1-BPV.mir)*f(6);BPV.t+=dt;
 const t=BPV.t,tb=d.vib*vn*.0045;v.copy(BPV.p);v.y+=(Math.sin(t*43)+.6*Math.sin(t*71+1))*tb*LGR_E;v.z+=Math.sin(t*31+2)*tb*.5*LGR_E;W.localToWorld(v);if(v.y<d.su+.007)v.y=d.su+.007;
 BPV.e.set(BPV.rol,d.a,BPV.pit+d.gira);BPV.q.setFromEuler(BPV.e).multiply(BPV.ba.setFromEuler(BPV.e2.set(BPV.MIRA+.1*vn+Math.sin(t*37)*tb*.5,BPV.mir-Math.PI/2,0)));
 pcam.up.set(0,1,0);pcam.position.copy(v);pcam.quaternion.copy(BPV.q);const asp=cv.clientWidth/Math.max(1,cv.clientHeight);pcam.near=LGR_E*d.h*.1;pcam.fov=Math.min(104,(asp<1?2*Math.atan(Math.tan(.62)/asp)*180/Math.PI:74)+10*vn+(d.spr?3:0));pcam.updateProjectionMatrix();camInit=false;window.CD=undefined;
 if(d.km!=null)BPV.km=d.km;else BPV.km+=d.v*dt*d.kk;if((BPV.tp=(BPV.tp||0)-dt)<=0){BPV.tp=.15;bpvPinta({...d,km:BPV.km})}}
BPV.e2=new THREE.Euler(0,0,0,'YXZ');
// el marcador de velocidad del minijuego tapaba el manillar: a un lado en el ordenador y solo la energía en táctil
{const st=document.createElement('style');st.textContent='@media (pointer:fine){body.bpv #lgrHud .vel{left:auto;right:16px;transform:none;min-width:150px}}@media (pointer:coarse){body.bpv #lgrHud .vel{background:none;padding:0}body.bpv #lgrHud .vel b,body.bpv #lgrHud .vel small{display:none}}';document.head.appendChild(st)}
// la quita en cuanto deja de tocar: otra cámara, bajarse, empezar o acabar el minijuego
{const u0=updateCar;updateCar=function(dt){u0(dt);if(BPV.on&&!bpvMundo()&&!bpvJuego())bpvSale()}}
{const s0=setDrive;setDrive=function(...a){if(!a[0])bpvSale();return s0(...a)}}
// ---------- fin de bicipov.js
