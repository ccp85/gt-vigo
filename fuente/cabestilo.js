// ---------- interior propio de cada coche oficial en la vista interior (cabestilo.js, metido por edit_cabestilo.py después de cabina.js)
// La cabina de cabina.js es una sola; aquí, al subirte a un coche oficial (cocheN), se recolorea (salpicadero, tapicería, pespunte, techo,
// aro del volante) y se le añaden piezas propias: rejillas, relojes, pantalla en su sitio, palanca o selector, molduras y volante con su forma.
// Descapotables (Samil Spider y BMW Z3) sin techo. Los coches que no son oficiales (taxi, policía, tráfico) siguen con la cabina de siempre.
const CABE={k:null,p:null,ex:null,exR:null};
function cabePiezas(){if(CABE.p)return CABE.p;const p={vent:[],rad:[],volOrd:1e9};
 CAB.g.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,t=g.type,a=g.parameters||{};
  if(t==='BoxGeometry'&&a.width===1.5&&a.height===.36)p.sal=o;
  else if(t==='BoxGeometry'&&a.width===1.5&&a.height===.03)p.sal2=o;
  else if(t==='BoxGeometry'&&a.width===1.95&&a.height===.06)p.techo=o;
  else if(t==='BoxGeometry'&&(a.width===.13||a.width===.115)&&a.depth===.02)p.vent.push(o);
  else if(t==='BoxGeometry'&&a.width===.33&&a.height===.215)p.marco=o;
  else if(t==='CylinderGeometry'&&a.openEnded&&a.radiusTop===.22)p.visera=o;
  else if(t==='BoxGeometry'&&a.width===.17&&a.height===.035)p.rad.push(o);
  else if(t==='TorusGeometry'&&a.radius===.19&&a.tube===.024)p.aro=o;
  else if(t==='TorusGeometry'&&a.radius===.19&&a.tube===.026)p.acento=o;
  if(o.material&&o.material.map===CAB.cl.t)p.cuadro=o;
  if(o.material&&o.material.map===CAB.pa.t)p.pant=o});
 CAB.rueda.traverse(o=>{if(o.isMesh)p.volOrd=Math.min(p.volOrd,o.renderOrder)});
 p.base={sal:p.sal.material.color.getHex(),sal2:p.sal2.material.color.getHex(),techo:p.techo.material.color.getHex(),aro:p.aro.material.color.getHex(),
  acento:p.acento.material.color.getHex(),rad:p.rad[0].material.color.getHex(),pantP:p.pant.position.clone(),marcoP:p.marco.position.clone()};
 return CABE.p=p}
// estilos: sal (salpicadero y puertas), sal2 (parte baja), cuero/pesp (tapicería y pespunte), techo, aro/acento/rad (volante),
// sinTecho, cuadro ('normal'|'retro'|'redondo'|'mini'|'oculto'), pant (null = sin pantalla; {p:[x,y,z],k}), rejillas (false = quita las de serie)
const CAB_EST={
 coche0:{cuadro:'normal',ex:'ria'},
 coche1:{sal:0x3a3d35,sal2:0x24261f,cuero:0x6b5a3c,pesp:0xb59a64,techo:0x8f8670,aro:0x1c1d1a,acento:0x1c1d1a,rad:0x3a3b36,cuadro:'retro',pant:{p:[.43,-.36,-.73],k:.75},ex:'bouzas'},
 coche2:{sal:0xe6dcc4,sal2:0x5a3a20,cuero:0xd9c9a4,pesp:0x8a6a40,sinTecho:1,aro:0x7a4a22,acento:0x7a4a22,rad:0xd8dbe0,cuadro:'retro',pant:null,rejillas:false,ex:'spider'},
 coche3:{sal:0x15171b,sal2:0x0d0e11,cuero:0x23272e,pesp:0xdc2626,techo:0x1b1d22,aro:0x14161a,acento:0xdc2626,rad:0x2a2d33,cuadro:'normal',pant:{p:[.42,-.33,-.735],k:1},rejillas:false,ex:'amg'},
 coche4:{sal:0x2e3034,sal2:0x1d1e21,cuero:0x3d3f45,pesp:0x6a6d74,techo:0x4a4945,aro:0x1d1e21,acento:0x8a8f97,rad:0x3a3d42,cuadro:'normal',pant:{p:[.42,-.21,-.75],k:.92},ex:'yaris'},
 coche5:{sal:0x16171a,sal2:0x0e0f11,cuero:0xc9a27a,pesp:0x8a6a4a,sinTecho:1,aro:0x121315,acento:0x121315,rad:0x2a2c30,cuadro:'retro',pant:null,ex:'z3'},
 coche6:{sal:0x1a1b1d,sal2:0x0f1011,cuero:0xeeeeec,pesp:0xd0d0cc,techo:0x07090d,aro:0x151618,acento:0x151618,rad:0x2a2c2f,cuadro:'oculto',pant:{p:[.37,-.2,-.74],k:1.45},rejillas:false,ex:'tesla'},
 coche7:{sal:0x2b3a48,sal2:0x1b2530,cuero:0x2f6f8f,pesp:0xe8eef2,techo:0xd8d8d4,aro:0x1d2833,acento:0x2f6f8f,rad:0x9aa3ad,cuadro:'mini',pant:{p:[.4,-.2,-.76],k:1.3},rejillas:false,ex:'atto'},
 coche8:{sal:0x222326,sal2:0x161719,cuero:0x2c2d31,pesp:0xe2622b,techo:0x2e2e2e,aro:0x18191b,acento:0xe2622b,rad:0x2e3034,cuadro:'normal',pant:{p:[.43,-.22,-.76],k:.95},ex:'ibiza'},
 coche9:{sal:0xf0ebdf,sal2:0x2a2a2c,cuero:0xb8302a,pesp:0xf0ebdf,techo:0xe8e4da,aro:0xf3efe6,acento:0xf3efe6,rad:0xe0dcd2,cuadro:'redondo',pant:{p:[.45,-.34,-.71],k:.8},ex:'fiat'}};
const cabeMira=o=>o.lookAt(CAB.g.getWorldPosition(new THREE.Vector3()));
function cabeModelo(){for(const c of car.children){const k=c.userData&&c.userData.oficial;if(typeof k==='string'&&k.startsWith('coche'))return k}return null}
function cabeAplica(k){const p=cabePiezas(),e=CAB_EST[k]||{},B=p.base;
 if(CABE.ex){CABE.ex.removeFromParent();CABE.ex.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});CABE.ex=null}
 if(CABE.exR){CABE.exR.removeFromParent();CABE.exR.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});CABE.exR=null}
 p.sal.material.color.setHex(e.sal??B.sal);p.sal2.material.color.setHex(e.sal2??B.sal2);p.techo.material.color.setHex(e.techo??B.techo);
 p.aro.material.color.setHex(e.aro??B.aro);p.acento.material.color.setHex(e.acento??B.acento);for(const r of p.rad)r.material.color.setHex(e.rad??B.rad);
 if(e.cuero!=null)CAB.mCuero.color.setHex(e.cuero);if(e.pesp!=null)CAB.mPesp.color.setHex(e.pesp);
 p.techo.visible=!e.sinTecho;for(const q of p.rad)q.visible=true;for(const v of p.vent)v.visible=e.rejillas!==false;
 p.visera.visible=e.cuadro==='normal'||!e.cuadro;p.cuadro.visible=e.cuadro!=='oculto'&&e.cuadro!=='redondo';
 p.cuadro.scale.setScalar(e.cuadro==='mini'?.62:1);p.cuadro.position.set(0,e.cuadro==='mini'?-.31:-.345,e.cuadro==='mini'?-.66:-.71);cabeMira(p.cuadro);
 p.pant.visible=p.marco.visible=e.pant!==null;
 if(e.pant){const d=new THREE.Vector3(...e.pant.p).sub(B.pantP);p.pant.position.copy(B.pantP).add(d);p.marco.position.copy(B.marcoP).add(d);p.pant.scale.setScalar(e.pant.k);p.marco.scale.setScalar(e.pant.k)}
 else if(e.pant===undefined){p.pant.position.copy(B.pantP);p.marco.position.copy(B.marcoP);p.pant.scale.setScalar(1);p.marco.scale.setScalar(1)}
 cabeMira(p.pant);cabeMira(p.marco);
 // piezas propias: en el salpicadero (entre el salpicadero y el volante, por orden de pintor) y en el volante (giran con él)
 const ex=new THREE.Group(),exR=new THREE.Group();CAB.g.add(ex);CAB.rueda.add(exR);CAB.g.updateMatrixWorld(true);let o1=p.volOrd-.9,o2=CAB.brazos?(()=>{let m=-1e9;CAB.rueda.traverse(q=>{if(q.isMesh)m=Math.max(m,q.renderOrder)});return m})()+.001:p.volOrd+50;
 const M=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,depthTest:false,depthWrite:true});
 const MB=(c)=>new THREE.MeshBasicMaterial({color:c,depthTest:false,depthWrite:true});
 const A=(geo,mat,pos,rot,par=ex)=>{const m=new THREE.Mesh(geo,mat);m.renderOrder=par===ex?(o1+=.004):(o2+=.004);m.frustumCulled=false;m.layers.set(5);if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);par.add(m);return m};
 const caja=(w,h,d,mat,pos,rot,par)=>A(new THREE.BoxGeometry(w,h,d),mat,pos,rot,par);
 const cil=(r,h,mat,pos,rot,par,seg=20)=>A(new THREE.CylinderGeometry(r,r,h,seg),mat,pos,rot,par);
 const aroT=(r,t,mat,pos,rot,par,arc)=>A(new THREE.TorusGeometry(r,t,8,28,arc),mat,pos,rot,par);
 const CROMO=()=>M(0xc8ccd2,.2,.95),NEGRO=()=>M(0x0c0c0e,.6),PIEL=()=>M(e.cuero??0x6a3a24,.6);
 // reloj redondo con aguja (mirando al conductor)
 const reloj=(x,y,z,r,esfera=0x0b0d12,aro=CROMO())=>{const g=new THREE.Group();g.position.set(x,y,z);ex.add(g);cabeMira(g);
  A(new THREE.CircleGeometry(r,24),MB(esfera),[0,0,0],null,g);aroT(r,r*.12,aro,[0,0,.002],null,g);
  for(let i=0;i<9;i++){const a=Math.PI*1.25-i*Math.PI*1.5/8;caja(r*.06,r*.22,.001,MB(0xe8ecf2),[Math.cos(a)*r*.78,Math.sin(a)*r*.78,.003],[0,0,a-Math.PI/2],g)}
  caja(r*.05,r*.72,.001,MB(0xff5030),[Math.cos(2.2)*r*.3,Math.sin(2.2)*r*.3,.004],[0,0,2.2-Math.PI/2],g);return g};
 // palanca de cambios manual con fuelle
 const palanca=(x,y,z,pomo,cuero=PIEL())=>{A(new THREE.ConeGeometry(.07,.1,12),cuero,[x,y,z]);cil(.012,.16,CROMO(),[x,y+.1,z]);A(new THREE.SphereGeometry(.035,14,10),pomo,[x,y+.19,z])};
 // consola entre los asientos
 const consola=(c,h=.16)=>caja(.26,h,.62,M(c,.75),[.37,-.72+h/2,-.36]);
 // rejilla redonda
 const rejR=(x,y,z,r,c=CROMO())=>{const g=new THREE.Group();g.position.set(x,y,z);ex.add(g);cabeMira(g);aroT(r,r*.18,c,[0,0,0],null,g);A(new THREE.CircleGeometry(r,20),MB(0x08080a),[0,0,-.002],null,g);
  for(let i=0;i<4;i++)caja(r*1.8,r*.12,.002,c,[0,0,.001],[0,0,i*Math.PI/4],g);return g};
 const V=exR;
 switch(e.ex){
  case 'ria':consola(0x161416);caja(.6,.02,.012,M(0x2a2d33,.25,.4),[.37,-.4,-.548]);palanca(.37,-.62,-.32,M(0xc93d18,.4));break;
  case 'bouzas':
   consola(0x2c2e28,.2);aroT(.12,.018,M(0x1a1b17,.6),[.95,-.27,-.6],[0,0,0],ex,Math.PI);
   reloj(.3,-.27,-.78,.04,0x1a1c16);reloj(.44,-.27,-.78,.04,0x1a1c16);
   for(const x of [-.55,1.3])for(const y of [-.36,-.44])cil(.008,.01,CROMO(),[x,y,-.545],[Math.PI/2,0,0]);
   palanca(.33,-.54,-.32,NEGRO(),M(0x2a2b26,.9));palanca(.43,-.56,-.42,M(0xd83a1a,.5),M(0x2a2b26,.9));
   caja(.5,.04,.03,M(0x5a5e52,.9),[.37,-.47,-.548]);break;
  case 'spider':
   caja(1.5,.13,.03,M(0x6e4120,.35,.1),[.37,-.37,-.547]);reloj(-.12,-.37,-.66,.065,0xf2ead6);reloj(.12,-.37,-.66,.065,0xf2ead6);
   reloj(.37,-.38,-.6,.035,0xf2ead6);reloj(.5,-.38,-.6,.035,0xf2ead6);
   caja(.22,.06,.02,M(0x1a1412,.6),[.43,-.48,-.545]);cil(.015,.02,CROMO(),[.36,-.48,-.535],[Math.PI/2,0,0]);cil(.015,.02,CROMO(),[.5,-.48,-.535],[Math.PI/2,0,0]);
   consola(0x5a3a20,.14);palanca(.37,-.6,-.3,M(0x7a4a22,.3));
   for(const a of [0,Math.PI,-Math.PI/2])for(const s of [-1,1])caja(.12,.006,.004,M(0x101010,.5),[Math.cos(a)*.085+Math.sin(a)*.012*s,Math.sin(a)*.085+Math.cos(a)*.012*s,.014],[0,0,a],V);
   break;
  case 'amg':
   for(const x of [-.5,.21,.53,1.24])rejR(x,-.39,-.55,.055,M(0xb8bcc4,.2,.95));
   caja(1.3,.025,.01,M(0x22262d,.25,.4),[.37,-.46,-.547]);caja(.4,.012,.006,M(0xdc2626,.4),[.37,-.47,-.54]);
   consola(0x14161a,.2);caja(.2,.03,.35,M(0x2a2e36,.25,.5),[.37,-.52,-.4]);
   caja(.09,.03,.02,M(0xdc2626,.5),[0,-.188,.012],null,V);caja(.14,.022,.02,M(0x14161a,.6),[0,-.182,.006],null,V);
   cil(.012,.014,CROMO(),[-.05,-.02,.03],[Math.PI/2,0,0],V);cil(.012,.014,CROMO(),[.05,-.02,.03],[Math.PI/2,0,0],V);break;
  case 'yaris':
   caja(.36,.05,.06,M(0x1d1e21,.7),[.42,-.3,-.72]);
   for(const x of [.2,.64]){caja(.1,.06,.02,M(0x8a8f97,.3,.8),[x,-.395,-.546]);}
   caja(1.2,.012,.008,M(0x8a8f97,.3,.8),[.37,-.43,-.546]);consola(0x1d1e21);
   A(new THREE.BoxGeometry(.06,.1,.05),M(0x2e3034,.4,.3),[.37,-.58,-.36]);A(new THREE.SphereGeometry(.03,12,10),M(0x1a4fb8,.4,.2),[.37,-.52,-.36]);
   caja(.06,.014,.02,M(0x8a8f97,.3,.8),[0,-.105,.012],null,V);break;
  case 'z3':
   caja(1.5,.012,.03,CROMO(),[.37,-.3,-.548]);for(const [x,y] of [[.29,-.46],[.37,-.46],[.45,-.46]])reloj(x,y,-.54,.032);
   caja(.22,.05,.02,M(0x0e0f11,.5),[.37,-.53,-.535]);caja(.13,.012,.003,MB(0xffa040),[.37,-.53,-.522]);
   reloj(-.11,-.36,-.68,.06);reloj(.11,-.36,-.68,.06);consola(0x101114);palanca(.37,-.6,-.32,NEGRO());
   aroT(.19,.03,M(0x101113,.65),[0,0,0],[0,0,0],V);break;
  case 'tesla':
   caja(1.5,.035,.04,M(0x8a6a48,.55,.05),[.37,-.36,-.55]);caja(1.45,.008,.02,MB(0x050505),[.37,-.335,-.548]);
   caja(.28,.04,.5,M(0x161718,.3,.2),[.37,-.68,-.36]);for(const z of [-.48,-.38])caja(.1,.005,.08,M(0x050505,.5),[.37,-.658,z]);
   caja(.05,.012,.02,M(0x9aa0a8,.3,.8),[-.09,0,.012],null,V);caja(.05,.012,.02,M(0x9aa0a8,.3,.8),[.09,0,.012],null,V);
   cil(.012,.02,M(0x2a2c2f,.4),[-.1,.03,.02],[0,0,Math.PI/2],V);cil(.012,.02,M(0x2a2c2f,.4),[.1,.03,.02],[0,0,Math.PI/2],V);
   for(const r of p.rad)if(Math.abs(r.rotation.z+Math.PI/2)<.01)r.visible=false;break;
  case 'atto':
   for(const x of [-.5,.18,.56,1.24]){const g=rejR(x,-.4,-.55,.05,M(0x9aa3ad,.3,.7));caja(.012,.11,.01,M(0x2f6f8f,.5),[0,0,.006],null,g)}
   caja(1.5,.05,.03,M(0xe8eef2,.6),[.37,-.47,-.547]);
   for(let i=0;i<3;i++)caja(.006,.006,.9,M(0xd23a3a,.4),[-.645,-.52+i*.03,-.35]);
   consola(0x1b2530,.18);A(new THREE.CylinderGeometry(.04,.05,.06,6),M(0x8fd0f0,.1,.1),[.37,-.52,-.38]);
   for(const r of p.rad)if(Math.abs(r.rotation.z+Math.PI/2)<.01)r.visible=false;
   caja(.14,.02,.02,M(0x2f6f8f,.5),[0,-.06,.012],null,V);break;
  case 'ibiza':
   caja(1.5,.035,.02,M(0xe2622b,.35,.3),[.37,-.42,-.547]);caja(1.5,.004,.003,MB(0xff8a50),[.37,-.4,-.536]);
   for(const x of [-.5,1.24])caja(.1,.06,.02,M(0x9aa0a8,.3,.8),[x,-.38,-.546]);
   consola(0x18191b);palanca(.37,-.6,-.32,M(0x9aa0a8,.25,.9),M(0x1a1a1c,.8));
   caja(.12,.022,.02,M(0x18191b,.6),[0,-.183,.006],null,V);caja(.03,.024,.022,M(0xe2622b,.4),[0,.19,.008],null,V);break;
  case 'fiat':
   caja(1.42,.16,.025,M(0x9fd2c4,.3,.3),[.37,-.4,-.546]);
   {const g=new THREE.Group();g.position.set(0,-.34,-.7);ex.add(g);cabeMira(g);const geo=new THREE.CircleGeometry(.085,32),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++){uv.setX(i,100/512+(uv.getX(i)-.5)*2*.19);uv.setY(i,.5+(uv.getY(i)-.5)*2*.5)}
    A(geo,new THREE.MeshBasicMaterial({map:CAB.cl.t,depthTest:false,depthWrite:true}),[0,0,0],null,g);aroT(.088,.01,CROMO(),[0,0,.002],null,g);
    A(new THREE.CylinderGeometry(.11,.11,.05,28,1,true,-Math.PI/2,Math.PI),M(0xf0ebdf,.7),[0,.02,.02],[Math.PI/2,0,0],g)}
   for(const x of [.27,.47])rejR(x,-.4,-.53,.035);
   A(new THREE.CylinderGeometry(.01,.01,.12,8),CROMO(),[.37,-.47,-.6],[.9,0,0]);A(new THREE.SphereGeometry(.03,12,10),M(0xf3efe6,.3),[.37,-.43,-.55]);
   consola(0x2a2a2c,.12);cil(.035,.012,M(0xf3efe6,.4),[0,0,.03],[Math.PI/2,0,0],V);break}
 CABE.ex=ex;CABE.exR=exR;CABE.k=k}
{const c0=cabColor;cabColor=function(){c0();const k=cabeModelo()||'';if(k!==CABE.k||!CABE.ex)cabeAplica(k);
 const e=CAB_EST[k];if(e){if(e.cuero!=null)CAB.mCuero.color.setHex(e.cuero);if(e.pesp!=null)CAB.mPesp.color.setHex(e.pesp)}}}
