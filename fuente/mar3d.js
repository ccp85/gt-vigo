// ---------- mar con volumen: olas de verdad y barcos que las suben y bajan (mar3d.js)
// Una malla de mar sigue al jugador (hasta unos 1.100 m; celdas de 3,5 m cerca y más grandes lejos, cosidas sin rendijas y
// ancladas al mundo, para que no bailen al moverse) y sube con seis trenes de olas que entran por la ría. Las mismas olas, con la
// misma tabla MAR3.O, se calculan aquí (mvH) para que la moto de agua, la lancha, los barcos, las gamelas, los veleros, el nadador
// y la espuma floten justo encima, con su cabeceo. Solo donde hay fondo: se apagan hacia la costa, entre las bateas, en Patos (que
// tiene su rompiente) y en el circuito de motos de agua de Samil (sus rampas y boyas van a ras del agua). Con lluvia hay más mar.
// La altura se pone justo antes de dibujar y se quita después: la física, las misiones y las cámaras siguen como estaban.
// En el móvil (LITE) no hay malla. ?mar3d=0 lo quita. En la consola: __MAR3.h(x,z) da la altura de la ola y __MAR3.fza la fuerza.
var MAR3=window.__MAR3={off:!!window.LITE||!!window.__MAR3_OFF||/[?&]mar3d=0/.test(location.search),m:null,uA:{value:1},uC:{value:null},fza:null,BY:-.0282,L:[],tL:-1e9,yB:0,yC:0,mk:0};
// ángulo, longitud (1 = 100 m), altura y dos números para los grupos de olas
var MAR3_O=[[-.20,1.55,.0240,.9,.31],[.30,1.02,.0175,2.3,-.47],[-.62,.72,.0118,4.1,.63],[.12,.50,.0078,.4,-.83],[-.95,.36,.0046,5.2,1.1],[.78,.27,.0028,3.3,1.37]].map(([a,L,A,f,g])=>{const k=6.2832/L;return{x:Math.cos(a),z:Math.sin(a),k,w:Math.sqrt(.098*k)*1.1,A,f,gx:g,gz:.9-g*.6,L}});
var MAR3_S=MAR3_O.reduce((s,o)=>s+o.A,0);
// x = altura relativa (0..1), yz = pendiente; las olas pequeñas se apagan de lejos (fw = tamaño del píxel)
function mvGLSL(){const f=v=>{const s=v.toFixed(5);return s};return 'uniform float uMv;\nvec3 mvO(vec2 p,float t,float fw){vec3 r=vec3(0.);float a,e,f;\n'+MAR3_O.map(o=>` a=dot(p,vec2(${f(o.x*o.k)},${f(o.z*o.k)}))-t*${f(o.w)}+${f(o.f)};e=${f(o.A)}*(.62+.38*sin(dot(p,vec2(${f(o.gx)},${f(o.gz)}))+t*.05+${f(o.f*2)}))*exp(sin(a)-1.);f=smoothstep(1.5,5.,${f(o.L)}/fw);r.x+=e;e*=cos(a)*f*${f(o.k)};r.yz+=e*vec2(${f(o.x)},${f(o.z)});\n`).join('')+` r.x/=${f(MAR3_S)};return r;}\n`+
 // para el vértice: altura en el mundo, con la distancia al centro de la malla
 'float mvV(vec2 p,float t,float d){float r=0.,a;\n'+MAR3_O.map(o=>` a=dot(p,vec2(${f(o.x*o.k)},${f(o.z*o.k)}))-t*${f(o.w)}+${f(o.f)};r+=${f(o.A)}*(.62+.38*sin(dot(p,vec2(${f(o.gx)},${f(o.gz)}))+t*.05+${f(o.f*2)}))*exp(sin(a)-1.)*(1.-smoothstep(${f(o.L*3.6)},${f(o.L*7.2)},d));\n`).join('')+' return r*(1.-smoothstep(7.5,10.5,d));}\n'}
function mvTSL(p,t,fw){const{vec2,vec3,float,sin,cos,exp,dot,smoothstep}=TSL;let h=float(0),g=vec2(0,0);for(const o of MAR3_O){const a=dot(p,vec2(o.x*o.k,o.z*o.k)).sub(t.mul(o.w)).add(o.f).toVar(),e=sin(dot(p,vec2(o.gx,o.gz)).add(t.mul(.05)).add(o.f*2)).mul(.38).add(.62).mul(o.A).mul(exp(sin(a).sub(1))).toVar();
  h=h.add(e);g=g.add(vec2(o.x,o.z).mul(e.mul(cos(a)).mul(o.k).mul(smoothstep(1.5,5,float(o.L).div(fw)))))}return vec3(h.div(MAR3_S),g).toVar()}
function mvTSLv(p,t,d){const{vec2,float,sin,exp,dot,smoothstep}=TSL;let h=float(0);for(const o of MAR3_O)h=h.add(sin(dot(p,vec2(o.gx,o.gz)).add(t.mul(.05)).add(o.f*2)).mul(.38).add(.62).mul(o.A).mul(exp(sin(dot(p,vec2(o.x*o.k,o.z*o.k)).sub(t.mul(o.w)).add(o.f)).sub(1))).mul(smoothstep(o.L*3.6,o.L*7.2,d).oneMinus()));
 return h.mul(smoothstep(7.5,10.5,d).oneMinus())}
// dónde hay olas: en el azul de la textura de profundidad (aguaprof.js)
function mvMasc(){const t=UPF.uPf.value,A=window.__APF;if(!A||!A.listo||!t.image||t.image.width<2)return false;const W=t.image.width,H=t.image.height,D=t.image.data,R4=UCO.uCoR.value,co=UCO.uCos.value.image;if(!co||!co.data)return false;
 const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const n=(j*W+i)*4,d=D[n]*D[n]/65025*.5;let v=0;if(d>.08){const x=R4.x+(i+.5)/W*R4.z,z=R4.y+(j+.5)/H*R4.w,ci=(Math.min(co.height-1,Math.floor((j+.5)/H*co.height))*co.width+Math.min(co.width-1,Math.floor((i+.5)/W*co.width)))*4;
   v=ss(.08,.30,d)*co.data[ci+1]/255;for(const s of SURF.spots)v*=ss(s[2]*.7,s[2]*1.15,Math.hypot(x-s[0],z-s[1]));v*=ss(1,1.35,Math.hypot((x-20.5)/6.2,(z-60)/9.6))}
  D[n+2]=Math.round(v*255)}
 const B=typeof RIA!=='undefined'&&RIA.bateasL||[],rx=R4.z/W,rz=R4.w/H;MAR3.nb=B.length;
 for(const b of B){const i0=Math.floor((b[0]-R4.x)/rx),j0=Math.floor((b[1]-R4.y)/rz),q=Math.ceil(1/rx);for(let j=j0-q;j<=j0+q;j++)for(let i=i0-q;i<=i0+q;i++){if(i<0||j<0||i>=W||j>=H)continue;const n=(j*W+i)*4+2;D[n]=Math.round(D[n]*ss(.3,.95,Math.hypot(R4.x+(i+.5)*rx-b[0],R4.y+(j+.5)*rz-b[1])))}}
 t.needsUpdate=true;MAR3.D=D;MAR3.W=W;MAR3.H=H;return true}
function mvK(x,z){const D=MAR3.D;if(!D)return 0;const R4=UCO.uCoR.value,u=(x-R4.x)/R4.z*MAR3.W-.5,v=(z-R4.y)/R4.w*MAR3.H-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=MAR3.W-1||j>=MAR3.H-1)return 0;const a=u-i,b=v-j,n=(j*MAR3.W+i)*4+2,s=MAR3.W*4;return((D[n]*(1-a)+D[n+4]*a)*(1-b)+(D[n+s]*(1-a)+D[n+s+4]*a)*b)/255}
function mvH(x,z){if(MAR3.off||!MAR3.m||!MAR3.m.visible)return 0;const k=mvK(x,z);if(k<.004)return 0;const c=MAR3.m.position,d=Math.hypot(x-c.x,z-c.z),t=UW.uT.value,ss=(a,b)=>{const q=Math.max(0,Math.min(1,(d-a)/(b-a)));return 1-q*q*(3-2*q)};let r=0;if(d>10.5)return 0;
 for(const o of MAR3_O)r+=o.A*(.62+.38*Math.sin(x*o.gx+z*o.gz+t*.05+o.f*2))*Math.exp(Math.sin((x*o.x+z*o.z)*o.k-t*o.w+o.f)-1)*ss(o.L*3.6,o.L*7.2);return r*ss(7.5,10.5)*k*MAR3.uA.value}
MAR3.h=(x,z)=>mvH(x,z);
// malla por niveles: 80 celdas de .035, y tres coronas con la celda el doble cada vez; las caras que tocan un nivel más fino llevan su punto medio
function mvMalla(){const pos=[],idx=[],mp=new Map(),id=(x,z)=>{const k=Math.round(x/.0175)+20000+(Math.round(z/.0175)+20000)*50000;let v=mp.get(k);if(v===undefined){v=pos.length/3;pos.push(x,0,z);mp.set(k,v)}return v};
 let s=.035,h=1.4,hi=0;for(let n=0;n<4;n++){const N=Math.round(h/s),I=Math.round(hi/s);for(let j=-N;j<N;j++)for(let i=-N;i<N;i++){if(i>=-I&&i<I&&j>=-I&&j<I)continue;
   const x0=i*s,z0=j*s,x1=x0+s,z1=z0+s,m=s/2,dj=j>=-I&&j<I,di=i>=-I&&i<I,P=[[x0,z0]];if(n&&dj&&i===I)P.push([x0,z0+m]);P.push([x0,z1]);if(n&&di&&j===-I-1)P.push([x0+m,z1]);P.push([x1,z1]);if(n&&dj&&i===-I-1)P.push([x1,z0+m]);P.push([x1,z0]);if(n&&di&&j===I)P.push([x0+m,z0]);
   const V=P.map(p=>id(p[0],p[1]));if(V.length===4)idx.push(V[0],V[1],V[3],V[3],V[1],V[2]);else{const c=id(x0+m,z0+m);V.forEach((a,q)=>idx.push(c,a,V[(q+1)%V.length]))}}
  hi=h;h*=2;s*=2}
 const g=new THREE.BufferGeometry(),nr=new Float32Array(pos.length);for(let i=1;i<nr.length;i+=3)nr[i]=1;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),17);
 let ms;if(typeof gpuAgua==='function'&&typeof TSL!=='undefined')ms=gpuAgua(false,false,true);
 else{ms=new THREE.MeshStandardMaterial({color:0x2a3f9a});aguaSamil(ms);const prev=ms.onBeforeCompile;ms.onBeforeCompile=(sh,r)=>{prev(sh,r);sh.uniforms.uMc=MAR3.uC;
   sh.vertexShader='uniform sampler2D uPf,uCos;uniform vec4 uCoR;uniform float uT;uniform vec3 uMc;\n'+mvGLSL()+sh.vertexShader.replace('vRfUv=uRfM*vec4(vWp,1.0);','vRfUv=uRfM*vec4(vWp,1.0);{vec2 q=(vWp.xz-uCoR.xy)/uCoR.zw;float k=(q.x<0.||q.y<0.||q.x>1.||q.y>1.)?0.:texture2D(uPf,q).b;float h=mvV(vWp.xz,uT,length(vWp.xz-uMc.xz))*k*uMv;transformed.y+=h;vWp.y+=h;}');
   sh.fragmentShader=sh.fragmentShader.replace('vec2 p=vWp.xz;float cs=costa();','vec2 p=vWp.xz;float cs=costa();{vec2 q=(p-uCoR.xy)/uCoR.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||texture2D(uPf,q).b<.012)discard;}')};
  ms.customProgramCacheKey=()=>'mar3d'}
 WATERS.push(ms);const me=new THREE.Mesh(g,ms);me.name='olas_mar';me.renderOrder=-2;me.receiveShadow=false;me.castShadow=false;me.raycast=()=>{};me.visible=false;me.position.y=MAR3.BY;MAR3.uC.value=me.position;scene.add(me);MAR3.m=me}
// lo que flota: [objeto, largo, ancho]
function mvFlota(){const L=[],p=(g,l,b)=>{if(g&&g.isObject3D&&g.visible&&g.parent===scene)L.push([g,l,b])};
 if(typeof RIA!=='undefined')for(const b of RIA.barcos)p(b.g,.34,.1);if(typeof VELAS!=='undefined')for(const b of VELAS.lista)p(b.g,.24,.08);
 if(typeof GAM!=='undefined')for(const b of GAM.lista){p(b.g,.1,.04);p(b.boya,.01,.01)}
 for(const v of APARC)if(v.tipo==='moto')p(v.g,v.barco?(v.barco.L||.2):v.lancha?.2:.1,.06);
 if(typeof BUC!=='undefined'){p(BUC.boya,.05,.05);p(BUC.moto,.1,.05)}
 const Q=window.__PESQ;if(Q&&Q.G&&Q.G.parent===scene)for(const o of Q.G.children)if(o.visible)L.push([o,.26,.08]);return L}
const MAR3T={q:null,q0:null,a:null,b:null,R:[]};
// justo antes de dibujar: coloca la malla y sube lo que flota
function mvPon(dt){MAR3T.R.length=0;MAR3.cam=null;if(MAR3.off||!driving||!MAPA||window.__BAJO)return void(MAR3.m&&(MAR3.m.visible=false));
 if(!MAR3.D||(MAR3.nb===0&&typeof RIA!=='undefined'&&RIA.bateasL)){if(!mvMasc())return}
 if(!MAR3.m){mvMalla();MAR3T.q=new THREE.Quaternion();MAR3T.a=new THREE.Vector3(0,1,0);MAR3T.b=new THREE.Vector3()}
 const O=window.__CAMV,cx=O?O.p[0]:P.x,cz=O?O.p[2]:P.y,me=MAR3.m;me.position.x=Math.round(cx/.28)*.28;me.position.z=Math.round(cz/.28)*.28;
 let hay=false;for(let j=-3;j<=3&&!hay;j++)for(let i=-3;i<=3;i++)if(mvK(cx+i*3,cz+j*3)>.01){hay=true;break}
 const juego=(typeof MR!=='undefined'&&MR.on)||(typeof SG!=='undefined'&&SG.on);me.visible=hay&&!juego;if(!me.visible)return;
 const W=(window.TIEMPO&&TIEMPO.W)||{rain:0,cov:0},f=MAR3.fza??(1.1+.75*(W.rain||0)+.25*(W.cov||0));MAR3.uA.value+=(f-MAR3.uA.value)*Math.min(1,dt*.25);
 const sube=(g,L,B,k)=>{const x=g.position.x,z=g.position.z;if(Math.abs(x-me.position.x)>10||Math.abs(z-me.position.z)>10||mvK(x,z)<.004)return 0;
  const e=MAR3T.b.set(1,0,0).applyQuaternion(g.quaternion),n=Math.hypot(e.x,e.z)||1,ux=e.x/n,uz=e.z/n,l=L*.42,b=B*.45,h0=mvH(x,z),hp=mvH(x+ux*l,z+uz*l),hr=mvH(x-ux*l,z-uz*l),he=mvH(x-uz*b,z+ux*b),hb=mvH(x+uz*b,z-ux*b);
  const h=Math.max((h0*2+hp+hr)/4,h0-.004),sx=(hp-hr)/(2*l)*.85,sz=(he-hb)/(2*b)*.6;MAR3T.R.push([g,g.position.y,g.rotation.x,g.rotation.y,g.rotation.z]);
  g.position.y+=h;MAR3T.b.set(-(sx*ux-sz*uz),1,-(sx*uz+sz*ux)).normalize();MAR3T.q.setFromUnitVectors(MAR3T.a,MAR3T.b);g.quaternion.premultiply(MAR3T.q);return h};
 const now=performance.now();if(now-MAR3.tL>500){MAR3.tL=now;MAR3.L=mvFlota()}for(const[g,L,B]of MAR3.L)if(g.visible)sube(g,L,B);
 let hj=null;if(MODO==='moto'){const C=window.__BCJ;hj=sube(moto,C?C.L||.2:P.lancha?.2:.1,C?(C.L||.2)*.3:.06)}
 else if(MODO==='nado'&&BUC.nad&&P.z>BUC.WY-.03)hj=sube(BUC.nad,.08,.03);
 else if(P.ferry){hj=mvH(P.x,P.y);MAR3T.R.push([persona,persona.position.y,persona.rotation.x,persona.rotation.y,persona.rotation.z]);persona.position.y+=hj}
 if(typeof DEL!=='undefined'&&DEL.G&&DEL.G.visible){MAR3T.R.push([DEL.G,DEL.G.position.y,0,DEL.G.rotation.y,0]);DEL.G.position.y+=.011*MAR3.uA.value*mvK(P.x,P.y)}
 // la cámara acompaña a medias (se nota el sube y baja) y nunca se mete dentro de una ola
 MAR3.yC+=((hj||0)*(MODO==='nado'?.92:.55)-MAR3.yC)*Math.min(1,dt*(MODO==='nado'?7:3.5));if(!O&&!window.__CAMO&&(hj!=null||MAR3.yC>1e-4)){const y0=pcam.position.y,piso=me.position.y+mvH(pcam.position.x,pcam.position.z)+.03;MAR3.cam=y0;pcam.position.y=Math.max(y0+MAR3.yC,y0>me.position.y?piso:-9);pcam.updateMatrixWorld()}}
function mvQuita(){const L=MAR3T.R;for(let i=L.length-1;i>=0;i--){const[g,y,a,b,c]=L[i];g.position.y=y;g.rotation.x=a;g.rotation.y=b;g.rotation.z=c}L.length=0;if(MAR3.cam!=null){pcam.position.y=MAR3.cam;MAR3.cam=null}}
// ---------- fin de mar3d.js
