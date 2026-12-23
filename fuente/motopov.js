// ---------- Moto en primera persona (motopov.js)
// 🎥 Cámara (tecla C) también llega a la vista en primera persona cuando conduces la moto: la cámara va en los ojos del motorista, dentro
// de la propia moto (depósito, manillar, horquilla y cúpula de verdad, los de motosreal.js), con el plano cercano pequeño mientras dura.
// El casco y el tronco dejan de pintarse (siguen dando sombra); se ven las piernas y los brazos, que siguen al manillar cuando gira.
// El cuadro funciona (velocidad, vueltas, marcha, hora) y los dos retrovisores enseñan la calle de atrás (el espejo de cabina.js).
// La cabeza se inclina en las curvas menos que la moto, mira hacia donde giras, sigue las cuestas y vibra un poco con la velocidad.
// window.__MOTOPOV_OFF=true la quita. Va después de cabina.js, cabestilo.js y motosreal_juego.js. Estado en window.__MPV.
const MPV={on:false,i:-1,ck:null,A:null,D:null,ch:null,di:null,near0:.01,st:0,pit:0,ro:0,bob:0,t:0,y:null,sw:[],oc:[],
 // por moto: ojo respecto al casco (adelante, arriba, en metros) e inclinación de la mirada
 OJO:[[-.28,-.08,-.24],[-.30,0,-.25],[-.04,-.04,-.26],[.02,-.03,-.24],[-.16,-.06,-.23],[-.20,-.08,-.22]],
 nada:new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),eye:new THREE.Vector3(),q:new THREE.Quaternion(),e:new THREE.Euler(0,0,0,'YXZ'),m:new THREE.Matrix4(),v:new THREE.Vector3(),T:new THREE.Vector3()};window.__MPV=MPV;
const mpvMoto=()=>!!(MODO==='coche'&&car.userData.tipo==='moto'&&!window.__MOTOPOV_OFF&&motoHay());
{const k0=cabOK;cabOK=function(){return mpvMoto()?!(REP&&REP.on)&&!(RACE&&RACE.on&&RACE.nav):k0()}}
// qué moto es: las mallas llevan la geometría de partes(); se reconoce por el eje de la dirección y las ruedas
function mpvCual(){const X=window.GTV_MOTOS,f=motosM()/.6;let rd=null,rt=null;for(const m of car.children){const d=m.userData&&m.userData.mp;if(d&&d.k==='rd')rd=d.b;if(d&&d.k==='rt')rt=d.b}
 if(!rd||!rt)return 0;let b=0,bd=1e9;for(let i=0;i<X.n;i++){const c=X.partes(THREE,i,window.LITE?.45:.8,'pov'),d=Math.hypot(c.rd[0]*f-rd[0],c.rd[1]*f-rd[1],c.rt[0]*f-rt[0],c.rt[1]*f-rt[1]);if(d<bd){bd=d;b=i}}return b}
function mpvTira(){for(const g of[MPV.A,MPV.D])if(g){scene.remove(g);g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map&&o.material.map===(MPV.cu&&MPV.cu.t))o.material.map.dispose();o.material.dispose()}})}MPV.A=MPV.D=MPV.cu=null}
// piezas propias de la vista, en metros: A va con el chasis y D con el manillar
function mpvCrea(){mpvTira();const X=window.GTV_MOTOS,i=MPV.i=mpvCual(),c=X.partes(THREE,i,window.LITE?.45:.8,'pov'),S=c.pose,A=MPV.A=new THREE.Group(),D=MPV.D=new THREE.Group();MPV.c=c;
 for(const g of[A,D]){g.matrixAutoUpdate=false;g.name='motopov';scene.add(g)}
 const pon=(geo,mat,g=A)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=false;m.frustumCulled=false;m.renderOrder=2;g.add(m);return m},tela=(h,r=.8)=>motoT('moto',h,{roughness:r,metalness:.02});
 // piernas y botas
 for(const r of c.R)if(r.part==='pb')pon(X.geoDe(THREE,r,1),motoT('moto',0xffffff,{vertexColors:true,metalness:r.mat==='M'?.88:.02,roughness:r.mat==='M'?.27:.74}));
 // brazos: manga con arrugas junto al codo, codera, puño y costura; se colocan en cada imagen
 const manga=(R,a0,a1)=>{const P=[],n=26;for(let k=0;k<=n;k++){const t=k/n,j=t*(R.length-1),q=Math.min(R.length-2,Math.floor(j)),u=j-q,s=u*u*(3-2*u),ar=t>a0&&t<a1?Math.sin((t-a0)/(a1-a0)*Math.PI*6)*.0016*Math.sin((t-a0)/(a1-a0)*Math.PI):0;P.push(new THREE.Vector2(R[q]+(R[q+1]-R[q])*s+ar,t))}return new THREE.LatheGeometry(P,20)};
 const mc=tela(S.ch),mo=tela(S.ch2,.7),mn=tela(0x141416,.6);MPV.br=[1,-1].map(z=>{const g=new THREE.CylinderGeometry(1,1,1,20,1,true);
  return{z,H:new THREE.Vector3(S.H[0]+Math.min(0,MPV.OJO[i][0])-.05,S.H[1]-.10,z*(S.H[2]+.02)),C:new THREE.Vector3(S.co[0],S.co[1],z*S.co[2]),M:new THREE.Vector3(S.mano[0],S.mano[1],z*S.mano[2]),L1:Math.hypot(S.co[0]-S.H[0],S.co[1]-S.H[1],S.co[2]-S.H[2]),L2:Math.hypot(S.mano[0]-S.co[0],S.mano[1]-S.co[1],S.mano[2]-S.co[2]),
   a:pon(manga([.064,.069,.060,.051],.62,1),mc),b:pon(manga([.050,.055,.051,.042],0,.35),mc),k:pon(new THREE.SphereGeometry(.0515,18,14),mc),p:pon(new THREE.SphereGeometry(.05,18,14),mo),u:pon(g,mo),w:pon(g.clone(),mn)}});
 // cuadro: una pantalla viva encima de la de la moto; la custom, que no lleva, estrena reloj cromado en el manillar
 let q=c.cua;const red=i===2||i===3;if(!q)q={m:new THREE.Matrix4().makeTranslation(.40,1.135,0).multiply(new THREE.Matrix4().makeRotationZ(.75)),w:.09,h:.09,p:'di',nuevo:1};
 MPV.red=red;MPV.cu=cabCanvas(red?320:512,red?320:Math.round(512*q.h/q.w));const gq=q.p==='di'?D:A;
 {const w=red?Math.min(q.w,.09):q.w,h=red?w:q.h,g=red?new THREE.CircleGeometry(w/2,36):new THREE.PlaneGeometry(w,h);g.rotateX(-Math.PI/2);g.rotateY(-Math.PI/2);g.translate(0,red?.0165:.0142,0);g.applyMatrix4(q.m);pon(g,new THREE.MeshBasicMaterial({map:MPV.cu.t}),gq);
  if(red){const cr=motoT('moto',0xeef1f5,{roughness:.2,metalness:.9}),t=new THREE.TorusGeometry(w/2,.0045,10,36);t.rotateX(Math.PI/2);t.translate(0,.0165,0);t.applyMatrix4(q.m);pon(t,cr,gq);const k=new THREE.CylinderGeometry(w/2,w/2*.7,.045,30);k.translate(0,-.008,0);k.applyMatrix4(q.m);pon(k,cr.clone(),gq)}}
 // retrovisores
 const E=c.esp;MPV.me=[];if(E)for(const z of[1,-1]){const g=new THREE.CircleGeometry(1,28),U=g.attributes.uv,ru=.86*E.w/E.h/(320/96),vy=!!R.isWebGPURenderer;
  for(let k=0;k<U.count;k++){const v=.01+.82*U.getY(k);U.setXY(k,.5-z*.15-(U.getX(k)-.5)*ru,vy?1-v:v)}
  g.scale(E.w,E.h,1);g.rotateY(-Math.PI/2);g.translate(E.dx,0,0);g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(E.x,E.y,z*E.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,z*E.ry,E.rz)),new THREE.Vector3(1,1,1)));
  const m=pon(g,new THREE.MeshBasicMaterial({color:0xdde3ea}),E.p==='di'?D:A);m.layers.set(5);MPV.me.push(m)}}
function mpvEntra(){mpvSuelta();if(MPV.ck!==car.children[0]||!MPV.A){MPV.ck=car.children[0];mpvCrea()}
 if(!CAB.g)cabCrear();CAB.g.visible=false;MPV.ch=MPV.di=null;
 for(const m of car.children){if(!m.isMesh){if(m.visible){m.visible=false;MPV.oc.push(m)}continue}
  const d=m.userData&&m.userData.mp;if(!d)continue;if(d.k==='di')MPV.di=m;if(d.k===''&&!d.n)MPV.ch=m;
  if(d.n&&d.k===''){MPV.sw.push([m,m.material]);m.material=MPV.nada}   // casco, tronco, brazos y piernas de fuera: solo dan sombra
  if(m.name==='moto_V'){const v=m.material.clone();v.opacity=.16;MPV.sw.push([m,m.material]);m.material=v}}
 if(!MPV.on){MPV.near0=pcam.near||.01;MPV.y=null;MPV.pit=MPV.ro=0}MPV.on=true;CAB.on=true;MPV.A.visible=MPV.D.visible=true}
function mpvSuelta(){for(const[m,x]of MPV.sw){if(m.material!==MPV.nada&&m.material!==x)m.material.dispose();m.material=x}MPV.sw.length=0;for(const m of MPV.oc)m.visible=true;MPV.oc.length=0}
function mpvSale(){mpvSuelta();MPV.on=false;if(MPV.A)MPV.A.visible=MPV.D.visible=false;pcam.near=MPV.near0;pcam.updateProjectionMatrix()}
{const o0=cabOff;cabOff=function(){if(MPV.on)mpvSale();return o0()};window.cabOff=cabOff}
function mpvCuadro(kmh){const{c,g,t}=MPV.cu,W=c.width,H=c.height,m=kmh<1?0:Math.min(6,1+Math.floor(kmh/26)),rpm=kmh<1?1.2+Math.random()*.06:Math.min(11.5,2.6+(m<6?(kmh%26)/26:Math.min(1,(kmh-130)/60))*6.2+m*.25+(keys.up?.6:0)),mar=P.v<-.01?'R':m||'N';
 let h=12;try{h=((CIELO.h%24)+24)%24}catch(e){}const hora=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0');g.textAlign='center';g.textBaseline='middle';
 if(MPV.red){const cr=MPV.i===2,r=W/2,a0=Math.PI*.75,a1=Math.PI*2.25,mx=cr?140:240;g.fillStyle=cr?'#efe7d2':'#0c0d10';g.fillRect(0,0,W,H);const ti=cr?'#23262b':'#f2efe6';
  for(let k=0;k<=mx;k+=10){const a=a0+(a1-a0)*k/mx,L=k%20?10:20;g.strokeStyle=ti;g.lineWidth=k%20?3:5;g.beginPath();g.moveTo(r+Math.cos(a)*(r-14),r+Math.sin(a)*(r-14));g.lineTo(r+Math.cos(a)*(r-14-L),r+Math.sin(a)*(r-14-L));g.stroke();if(!(k%(cr?20:40))){g.fillStyle=ti;g.font='700 25px system-ui,sans-serif';g.fillText(k,r+Math.cos(a)*(r-56),r+Math.sin(a)*(r-56))}}
  g.font='600 18px system-ui,sans-serif';g.fillStyle=ti;g.fillText('km/h',r,r-44);g.fillStyle=cr?'#2b3a2c':'#1b2a33';g.fillRect(r-52,r+52,104,40);g.fillStyle='#d8f2d0';g.font='700 26px ui-monospace,monospace';g.fillText(mar+'  '+hora,r,r+73);
  const a=a0+(a1-a0)*Math.min(1,kmh/mx);g.strokeStyle='#e0301e';g.lineWidth=7;g.beginPath();g.moveTo(r-Math.cos(a)*22,r-Math.sin(a)*22);g.lineTo(r+Math.cos(a)*(r-34),r+Math.sin(a)*(r-34));g.stroke();g.fillStyle='#26282c';g.beginPath();g.arc(r,r,14,0,7);g.fill()}
 else{const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#05080d');b.addColorStop(1,'#101a26');g.fillStyle=b;g.fillRect(0,0,W,H);
  // cuentavueltas de barras, en rojo al final
  const n=36,x0=26,bw=(W-52)/n;for(let k=0;k<n;k++){const t_=k/n,on=t_*12<rpm,al=H*(.10+.12*t_);g.fillStyle=on?(t_>.82?'#ff3b2a':t_>.66?'#ffb52a':'#39d5ff'):'#1d2936';g.fillRect(x0+k*bw,H*.30-al,bw-3,al)}
  g.fillStyle='#8fa6bd';g.font='600 15px system-ui,sans-serif';for(let k=0;k<=12;k+=2)g.fillText(k,x0+k/12*(W-52),H*.37);
  g.fillStyle='#fff';g.font=`800 ${H*.42|0}px system-ui,sans-serif`;g.fillText(Math.round(kmh),W*.44,H*.63);g.fillStyle='#8fa6bd';g.font='600 22px system-ui,sans-serif';g.fillText('km/h',W*.44,H*.89);
  g.fillStyle=mar==='N'?'#4be07a':mar==='R'?'#ffb52a':'#ffd23a';g.font=`800 ${H*.34|0}px system-ui,sans-serif`;g.fillText(mar,W*.80,H*.58);g.fillStyle='#cfe0f0';g.font='600 24px system-ui,sans-serif';g.fillText(hora,W*.80,H*.87);g.fillText(LIM?'≤'+LIM:'GTV',W*.11,H*.87)}
 t.needsUpdate=true}
{const Y=new THREE.Vector3(0,1,0),S=new THREE.Vector3(),W=new THREE.Vector3(),d=new THREE.Vector3(),n=new THREE.Vector3(),C=new THREE.Vector3(),ax=new THREE.Vector3(),iv=new THREE.Matrix4(),es=new THREE.Matrix4(),qy=new THREE.Quaternion();
 const entre=(m,a,b,k0,k1,r=1)=>{d.copy(b).sub(a);m.position.copy(a).addScaledVector(d,k0);m.scale.set(r,d.length()*(k1-k0),r);m.quaternion.setFromUnitVectors(Y,d.normalize())};
 const c0=cabCam;cabCam=function(dt,gy){if(!mpvMoto()){if(MPV.on)mpvSale();return c0(dt,gy)}
  if(!MPV.on||MPV.ck!==car.children[0])mpvEntra();if(!MPV.ch||!MPV.di){return c0(dt,gy)}
  let st=0;try{st=((keys.left?1:0)-(keys.right?1:0))*(typeof JOY!=='undefined'&&JOY.act?JOY.k:1)}catch(e){}
  const v=Math.min(1,Math.abs(P.v)),f=motosM()/.6;MPV.st+=(st*Math.min(1,v*3)-MPV.st)*Math.min(1,dt*5);
  car.updateMatrixWorld(true);es.makeScale(f,f,f);MPV.A.matrix.multiplyMatrices(MPV.ch.matrixWorld,es);MPV.D.matrix.multiplyMatrices(MPV.di.matrixWorld,es);
  const esc=S.setFromMatrixColumn(MPV.A.matrix,0).length();   // unidades del juego por metro
  // brazos: del hombro a la mano, que va con el manillar; el codo cae hacia fuera
  iv.copy(MPV.A.matrix).invert().multiply(MPV.D.matrix);
  for(const b of MPV.br){W.copy(b.M).applyMatrix4(iv);d.copy(b.M).sub(b.H);const re=Math.max(1,d.length()*1.06/(b.L1+b.L2)),a=b.L1*re,e=b.L2*re;d.copy(W).sub(b.H);const L=Math.min(d.length(),(a+e)*.998);d.normalize();const x=(a*a-e*e+L*L)/(2*L),h=Math.sqrt(Math.max(0,a*a-x*x));
   n.copy(b.C).sub(b.H);n.addScaledVector(d,-n.dot(d)).normalize();C.copy(b.H).addScaledVector(d,x).addScaledVector(n,h);
   b.k.position.copy(C);b.p.position.copy(C).addScaledVector(n,.012);b.p.scale.set(.95,1.05,.95);
   const c1=C.clone(),w=W.clone();entre(b.a,b.H,c1,0,1);entre(b.b,c1,w,0,.74);entre(b.u,c1,w,.44,.50,.0535);entre(b.w,c1,w,.70,.745,.0445)}
  for(const g of[MPV.A,MPV.D]){g.matrixWorldNeedsUpdate=true;g.updateMatrixWorld(true)}
  // cabeza
  const cb=MPV.c.pose.cab,o=MPV.OJO[MPV.i];MPV.bob+=dt*(9+v*34);const vi=Math.sin(MPV.bob)*.0022*Math.min(1,v*2)+Math.sin(MPV.bob*.37)*.004*Math.min(1,v*2);
  MPV.eye.set(cb[0]+o[0]-car.rotation.z*.6,cb[1]+o[1]+vi,-MPV.st*.03).applyMatrix4(MPV.A.matrix);
  let pe=0;try{const D=.05,s=P.v<-.01?-1:1;pe=Math.atan((sueloVeh(P.x+Math.cos(P.a)*D*s,P.y-Math.sin(P.a)*D*s,gy)-gy)/D*s)}catch(e){}if(!isFinite(pe)||Math.abs(pe)>.5)pe=0;
  MPV.pit+=(Math.max(-.22,Math.min(.22,pe))*.7-MPV.pit)*Math.min(1,dt*3);MPV.ro+=(-car.rotation.x*.55-MPV.ro)*Math.min(1,dt*9);
  MPV.e.set(o[2]+.06*v+MPV.pit+car.rotation.z*.5,P.a-Math.PI/2+MPV.st*.10,MPV.ro);
  pcam.up.set(0,1,0);pcam.position.copy(MPV.eye);pcam.quaternion.setFromEuler(MPV.e);
  if(typeof CRL!=='undefined'&&CRL.shk>.01){const k=CRL.shk*esc*.12;pcam.position.x+=(Math.random()-.5)*k;pcam.position.y+=(Math.random()-.5)*k}
  const asp=cv.clientWidth/Math.max(1,cv.clientHeight);pcam.near=esc*.16;pcam.fov=Math.min(100,(asp<1?2*Math.atan(Math.tan(.6)/asp)*180/Math.PI:70)+9*v);pcam.updateProjectionMatrix();camInit=false;window.CD=undefined;
  if((MPV.t-=dt)<=0){MPV.t=.08;mpvCuadro(Math.abs(P.v)*125)}
  // retrovisores: la imagen de cabina.js
  if(MPV.me.length){qy.setFromAxisAngle(Y,P.a);cabEspejo(MPV.eye,qy);const E=CAB.espMat;for(const m of MPV.me){if(m.material.map!==E.map){m.material.map=E.map;m.material.needsUpdate=true}m.material.color.copy(E.color)}}}}
// ---------- fin de motopov.js
