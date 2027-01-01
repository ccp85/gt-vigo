// ---------- nado con física y piscinas (nadopro.js)
// Física: cada brazada empuja y el agua frena más cuanto más deprisa vas (se avanza a impulsos y, al soltar, sigues deslizándote);
// el giro entra y sale con suavidad e inclina el cuerpo, bajo el agua flotas un poco hacia arriba, y al salir a respirar o al tirarte
// el cuerpo se hunde y rebota. En la superficie, Q / Espacio (⤒) nada más rápido.
// A la vista: el nadador va a la altura real del agua que se dibuja (antes iba medio metro por debajo y el mar lo tapaba), con la
// cámara más cerca, y lo que queda bajo la superficie se transparenta teñido del color del agua (npFantasma).
// Piscinas: toda malla que pasa por aguaPisc (aguaviva.js) se apunta sola en __NP.L; la del chalet, aquí. A pie, al llegar al borde
// uno se tira; se nada, se bucea (vaso alicatado con desnivel, cáusticas y la superficie vista desde abajo) y se sale por cualquier borde.
// Medidas de personaje: 1 m = .025. window.__NP_OFF=true quita las piscinas. Lo mete edit_nadopro.py, en las siete páginas.
const NP=window.__NP=window.__NP||{L:[]};NP.mw=.025;
// ---- registro: cada piscina es una lista de triángulos vistos desde arriba, con su caja
function npReg(me){const NP=window.__NP=window.__NP||{L:[]},g=me.geometry,A=g.attributes.aPr;if(!A)return;me.updateMatrix();const p=g.attributes.position,v=new THREE.Vector3(),G=new Map();
 const w=[0,1,2].map(()=>new THREE.Vector3());
 for(let i=0;i<p.count;i+=3){for(let j=0;j<3;j++)w[j].fromBufferAttribute(p,i+j).applyMatrix4(me.matrix);if((w[1].z-w[0].z)*(w[2].x-w[0].x)-(w[1].x-w[0].x)*(w[2].z-w[0].z)<1e-9)continue;   // solo las caras de arriba
  const k=A.getX(i)+'_'+A.getY(i);let q=G.get(k);if(!q)G.set(k,q={me,T:[],y0:0,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,cx:A.getX(i),cz:A.getY(i),hu:A.getZ(i),hv:A.getW(i),co:g.attributes.aPg.getX(i),si:g.attributes.aPg.getY(i)});
  const t=[];for(let j=0;j<3;j++){v.fromBufferAttribute(p,i+j).applyMatrix4(me.matrix);t.push(v.x,v.z);q.y0=v.y;q.x0=Math.min(q.x0,v.x);q.x1=Math.max(q.x1,v.x);q.z0=Math.min(q.z0,v.z);q.z1=Math.max(q.z1,v.z)}q.T.push(t)}
 for(const q of G.values())if(q.hv>.02&&q.hu>.03)NP.L.push(q)}
function npCha(){if(NP.cha||typeof CHA==='undefined'||CHA.off||!CHA.G)return;const[a,b,c,d]=CHA.PO,x0=chaX(a+1.35),x1=chaX(c),z0=chaZ(b),z1=chaZ(d);
 NP.cha={cha:1,me:CHA.G,y0:CHA.Y0-.14*CHA.m,T:[[x0,z0,x1,z0,x1,z1],[x0,z0,x1,z1,x0,z1]],x0,x1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,hu:(x1-x0)/2,hv:(z1-z0)/2,co:1,si:0,h0:.034,h1:.056};NP.L.push(NP.cha)}
const npViva=q=>{let o=q.me;while(o.parent)o=o.parent;return o===scene};
function npDentro(q,x,z){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)return false;for(const[a,b,c,d,e,f]of q.T){const s=(c-a)*(z-b)-(d-b)*(x-a),t=(e-c)*(z-d)-(f-d)*(x-c),u=(a-e)*(z-f)-(b-f)*(x-e);if(s>=0&&t>=0&&u>=0||s<=0&&t<=0&&u<=0)return true}return false}
function npEn(x,z){for(const q of NP.L)if(x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1&&npDentro(q,x,z)&&npViva(q))return q;return null}
// la piscina grande de Samil (la del islote) venía pintada en la zona: aquí se le pone agua de verdad, con el hueco del islote, y el suelo del andén
function npSamil(){const n=performance.now();if(NP.sam&&npViva({me:NP.sam})||n-(NP.tS||0)<1500||Math.hypot(P.x-27.7,P.y-62)>7)return;NP.tS=n;const rc=new THREE.Raycaster(new THREE.Vector3(27.62,.4,61.86),new THREE.Vector3(0,-1,0),0,1),L=[];
 scene.traverse(o=>{if(o.isMesh&&/^piezas_\d/.test(o.name))L.push(o)});const h=rc.intersectObjects(L,false).find(h=>Math.abs(h.point.y-.128)<.002);if(!h)return;
 const W=new THREE.Group(),pa=h.object.parent;pa.updateWorldMatrix(true,false);W.matrixAutoUpdate=false;W.matrix.copy(pa.matrixWorld).invert();pa.add(W);W.updateMatrixWorld(true);   // en coordenadas del mundo
 const V=(x,z)=>new THREE.Vector2(x,-z),sh=new THREE.Shape([V(27.59,62.18),V(27.81,62.16),V(27.79,61.8),V(27.57,61.82)]);sh.holes.push(new THREE.Path([V(27.65,61.94),V(27.72,61.93),V(27.73,62.04),V(27.66,62.05)]));
 const pon=(g,m,y)=>{g.rotateX(-Math.PI/2);g.translate(0,y,0);const e=new THREE.Mesh(g,m);W.add(e);e.updateMatrixWorld(true);return e};
 const a=NP.sam=pon(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0x4eaae1}),.1287);a.name='agua_piscina_samil';if(!window.__AGV.off)aguaPisc(a);
 const s2=pon(new THREE.ShapeGeometry(new THREE.Shape([V(27.54,62.24),V(27.88,62.22),V(27.84,61.74),V(27.5,61.76)])),new THREE.MeshBasicMaterial({visible:false}),.1242);s2.name='anden_piscina_samil';s2.userData.noLote=1;for(let i=GROUND.length-1;i>=0;i--)if(GROUND[i].name===s2.name)GROUND.splice(i,1);GROUND.push(s2)}
// ¿hay algo encima del agua en ese punto (losas, plataformas)? Se mira una vez por cada palmo
function npTapa(q,x,z){const k=Math.round(x*100)+'_'+Math.round(z*100);q.K=q.K||new Map();if(q.K.has(k))return q.K.get(k);
 if(!q.O){q.O=[];const bq=new THREE.Box3(new THREE.Vector3(q.x0,q.y0+.001,q.z0),new THREE.Vector3(q.x1,q.y0+.02,q.z1)),b=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o===q.me||!o.visible||!o.geometry||WATERS.includes(o.material)||!/^piezas/.test(o.name))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();if(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).intersectsBox(bq))q.O.push(o)});NP.rt=NP.rt||new THREE.Raycaster()}
 NP.rt.set(new THREE.Vector3(x,q.y0+.02,z),new THREE.Vector3(0,-1,0));NP.rt.far=.0185;const t=NP.rt.intersectObjects(q.O,false).length>0;q.K.set(k,t);return t}
const npPisa=(x,y)=>{const t=cell(x,y).t,q=CPS.en(x,y);return!(t===0||t===-1||t===6||(q===undefined?t===3&&edifReal(x,y):q))};
// a pie: al llegar al borde andando, al agua
function npPie(){if(window.__NP_OFF||MODO!=='pie'||!driving||BUC.on||REP.on||RACE.on||P.tun||P.ferry||P.v<.03)return false;npCha();
 const x=P.x+Math.cos(P.a)*.012,z=P.y-Math.sin(P.a)*.012,q=npEn(x,z);if(!q||!q.cha&&npTapa(q,x,z))return false;if(!q.cha&&Math.abs(persona.position.y-q.y0)>.05)return false;npEntra(q,x,z);return true}
{const t0=tunel;tunel=function(dt){try{npSamil();if(npPie())return true}catch(e){if(!NP.err){NP.err=String(e);console.warn('nadopro',e)}}return t0(dt)}}
function npEntra(q,x,z){nadoEntra(x,z);const B=BUC;B.pisc=q;B.WY=q.y0;B.sy=q.y0;P.z=q.y0-.012;P.v=Math.min(P.v,.1);if(NP.v){NP.v.b=.004;NP.v.bv=-.16}
 mostrar(document.body.classList.contains('pad')?'🏊 ¡Al agua! · ⤓ bucea · ⤒ nada más rápido · nada hasta el borde para salir':'🏊 ¡Al agua! · Z bucea · Q o Espacio, más rápido · nada hasta el borde para salir')}
function npSale(){const B=BUC,q=B.pisc;let best=null,bs=1e9;for(let k=0;k<32;k++){const t=k/32*6.2832,c=Math.cos(t),s=Math.sin(t);for(let r=.006;r<.3;r+=.006){const x=P.x+c*r,z=P.y+s*r;if(npDentro(q,x,z))continue;
   const X=x+c*.012,Z=z+s*.012;if(npEn(X,Z)||!npPisa(X,Z)||(q.cha&&chaChoca(0,chaU(X),chaV(Z),.26)))break;const g=Math.abs(naAng(-t-P.a)),w=r+g*.02;if(w<bs){bs=w;best=[X,Z]}break}}
 if(!best)return false;nadoSale(best[0],best[1]);P.gy=q.cha?null:q.y0+.004;return true}
// ---- luz del buceador, sin parones. three.js rehace TODOS los materiales a la vista cuando cambia qué luces hay en la escena, y el nadador
// traía la suya: unos segundos parado al entrar y otra vez al salir. Ahora userData.luz es solo un número y la luz se toma prestada: la cuarta
// farola de noche (siempre está en la escena, y bajo el agua no hace falta) o, donde no hay farolas, una propia que solo se enciende con el
// mundo de la superficie ya escondido (así solo la ven los pocos materiales del fondo).
function nadLuz(N_){const v=N_&&window.__BAJO?N_.userData.luz.intensity:0;let l=NP.lz;
 if(!(v>0)){if(l){if(NP.lzF){l.intensity=0;l.color.copy(NP.lzF.c);l.distance=NP.lzF.d;l.decay=NP.lzF.k;l.position.set(0,-50,0)}else l.visible=false;NP.lz=null}return}
 if(!l){const F=typeof NOCHE!=='undefined'&&NOCHE.pl[3];if(F){NP.lzF={c:F.color.clone(),d:F.distance,k:F.decay};F.color.setHex(0xa8ecff);F.distance=.9;F.decay=1.5;l=F}
  else{NP.lzF=null;l=NP.lzP;if(!l){l=NP.lzP=new THREE.PointLight(0xa8ecff,0,.9,1.5);scene.add(l)}l.visible=true}NP.lz=l}
 l.intensity=v;N_.localToWorld(l.position.set(.05,.02,0))}
// el nadador se hace una sola vez y se guarda: cada uno nuevo eran una treintena de materiales por preparar
function nadHaz(){if(NVI.k===2)NVI.k=0;let n=NP.nad;if(n){n.userData.na=null;n.userData.f.rotation.set(0,0,-1.2);n.visible=true;return n}
 n=new THREE.Group();const piv=new THREE.Group(),f=mkPersona();f.scale.setScalar(.8*window.ESC_PJ);f.position.y=-.026;piv.add(f);piv.rotation.z=-1.2;n.add(piv);
 piv.userData.br=f.userData.brazos?f.userData.brazos.children:[];piv.userData.pi=f.userData.piernas?f.userData.piernas.children:[];n.userData.luz={intensity:0};n.userData.f=piv;n.traverse(o=>{if(o.isMesh)o.userData.noLote=1});return NP.nad=n}   // noLote: lotes_pc no le quita piezas mientras está quieto
// en la pantalla de carga: el nadador y su espuma se dibujan delante de la cámara, tapados, para que estén listos en el primer baño
function nadPrepara(c){if(BUC.on||NP.pre)return;NP.pre=1;const n=nadHaz();npFantasma(n);for(const q of n.userData.fan)q.visible=true;naPool().visible=true;n.position.set(c.x+.12,c.y-.01,c.z);scene.add(n)}
function nadPreparado(){if(NP.pre!==1)return;NP.pre=2;if(BUC.on)return;scene.remove(NP.nad);nadoAnimFin()}
// ---- física, igual en el mar y en la piscina (k = tamaño del sitio: 1 mar, .5 piscina)
function npFis(dt,B,bajo,sup,k){const S=NP.v||(NP.v={g:0,b:0,bv:0,bj:bajo}),na=B.nad&&B.nad.userData.na,vz0=P.vz||0;
 const spr=!bajo&&(keys.alt_up||(PAD.ry||0)<-.3),vm=(bajo?.19:spr?.235:.155)*k,K=5/k,K1=.7;
 // brazada: dos tirones por ciclo a crol; a braza, patada y deslizamiento
 const f=na?(bajo?Math.max(0,Math.sin((na.ub-.6)*6.2832/.42*.5))*(na.ub>.6?1:0)*1.7+.42:1+.5*Math.sin(na.uc*12.566-1.1)):1;
 let a=0;if(keys.up)a=(K*vm*vm+K1*vm)*f;else if(keys.down)a=-(K*.0036*k*k+K1*.06*k)*1.4;
 P.v+=(a-K*P.v*Math.abs(P.v)-K1*P.v)*dt;S.spr=spr&&keys.up?1:0;
 // giro con inercia: entra despacio y cuesta más a toda velocidad
 const st=((keys.left?1:0)-(keys.right?1:0))*(JOY.act?JOY.k:1);S.g+=(st-S.g)*Math.min(1,dt*(st?5:3.5));P.a+=S.g*(bajo?1.9:2.3)*(1-.25*Math.min(1,Math.abs(P.v)/.24))*dt;P.giro=S.g;
 // vertical: aletear hacia abajo o hacia arriba contra el agua, y flotar un poco si no haces nada
 const kz=Math.sqrt(k),az=PAD.ry?-PAD.ry*.75*kz:keys.alt_dn?-.6*kz:bajo&&keys.alt_up?.62*kz:P.z<sup-.002?(bajo?.05:.16):0;P.vz=vz0+(az-2.7*vz0)*dt;
 // cabeceo del cuerpo al romper la superficie o al caer al agua
 if(S.bj&&!bajo)S.bv+=Math.min(.1,Math.abs(vz0)*.6);S.bj=bajo;S.bv+=(-70*S.b-5.5*S.bv)*dt;S.b=Math.max(-.018,Math.min(.007,S.b+S.bv*dt))}
// ---- altura del agua que se ve de verdad donde está el nadador
function npAgua(B){if(B.pisc){B.sy=B.pisc.y0;return}const n=performance.now();if(NP.tA&&n-NP.tA<350&&B.sy!=null)return;NP.tA=n;
 if(!NP.W||n-NP.tW>6000){NP.tW=n;NP.W=[];scene.traverse(o=>{if(o.isMesh&&o.name!=='olas_mar'&&o.name!=='olas_patos'&&WATERS.includes(o.material))NP.W.push(o)});NP.rc=NP.rc||new THREE.Raycaster()}
 let y=MARG?MARG.position.y:-.036;NP.rc.set(new THREE.Vector3(P.x,.4,P.y),new THREE.Vector3(0,-1,0));NP.rc.far=1;for(const h of NP.rc.intersectObjects(NP.W,false))if(h.point.y<.02){y=Math.max(y,h.point.y);break}
 if(MAR3.m&&MAR3.m.visible&&mvK(P.x,P.y)>=.012)y=Math.max(y,MAR3.BY);B.sy=B.sy==null?y:B.sy+(y-B.sy)*.6}
// ---- lo que va bajo el agua se transparenta: copia de cada pieza que solo se pinta donde el agua la tapa y por debajo de la superficie
const NPU={y:{value:0}};
function npFanMat(m){const c=m.color.clone().lerp(new THREE.Color(0x2f8f9c),.42),o={color:c,map:m.map||null,transparent:true,depthWrite:false,depthFunc:THREE.GreaterDepth};let r;
 if(typeof TSL!=='undefined'&&typeof GT!=='undefined'){r=new THREE.MeshBasicNodeMaterial(o);const d=GT.U(NPU.y).sub(TSL.positionWorld.y);r.opacityNode=TSL.exp(d.max(0).mul(-38)).mul(.62).mul(TSL.smoothstep(-.0006,.0004,d))}
 else{r=new THREE.MeshBasicMaterial(o);r.onBeforeCompile=s=>{s.uniforms.uNp=NPU.y;s.vertexShader='varying float vNp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvNp=(modelMatrix*vec4(position,1.)).y;');
  s.fragmentShader='uniform float uNp;varying float vNp;\n'+s.fragmentShader.replace('#include <opaque_fragment>','{float d=uNp-vNp;diffuseColor.a*=exp(-max(d,0.)*38.)*.62*smoothstep(-.0006,.0004,d);}\n#include <opaque_fragment>')};r.customProgramCacheKey=()=>'npfan'}
 r.name='nadador_bajo_agua';r.userData.noMate=true;return r}
function npFantasma(N_){if(N_.userData.fan)return;const L=[],M=new Map(),F=N_.userData.fan=[];N_.traverse(o=>{if(o.isMesh)L.push(o)});
 for(const o of L){const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||!m.color||m.transparent)continue;if(!M.has(m))M.set(m,npFanMat(m));const q=new THREE.Mesh(o.geometry,M.get(m));q.renderOrder=4;q.castShadow=q.receiveShadow=false;q.raycast=()=>{};o.add(q);F.push(q)}}
// coloca al nadador en el agua: lo llama nadoAnim. Devuelve cuánto subirlo
function npAltura(B,N_,sup){if(B.sy==null)return 0;try{npFantasma(N_)}catch(e){N_.userData.fan=N_.userData.fan||[];if(!NP.err){NP.err=String(e);console.warn('nadopro',e)}}
 NPU.y.value=B.sy+(B.pisc?0:mvH(P.x,P.y));const v=!window.__BAJO&&NVI.k!==2&&!(!B.pisc&&window.__ACL&&__ACL.on);for(const q of N_.userData.fan)q.visible=v;
 const c=Math.max(0,Math.min(1,1-(sup-P.z)/.03));return(B.sy-sup+(NP.v?NP.v.b:0))*c*c*(3-2*c)}
// ---- vaso para bucear: paredes y fondo alicatados, cáusticas, focos y la superficie desde abajo
function npVaso(q){const G=new THREE.Group();G.name='vaso_piscina';const h0=q.h0||.046,h1=q.h1||.075,Y=q.y0,al=(x,z)=>{const u=((x-q.cx)*q.co+(z-q.cz)*q.si)/q.hu;const t=Math.max(0,Math.min(1,(u+.55)/1.1));return h0+(h1-h0)*t*t*(3-2*t)};
 const lz=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
 if(!NP.tx){NP.tx=lz(256,256,(x)=>{x.fillStyle='#d3ecee';x.fillRect(0,0,256,256);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const l=62+Math.random()*13;x.fillStyle=`hsl(${190+Math.random()*9},${42+Math.random()*16}%,${l}%)`;x.fillRect(i*16+1,j*16+1,14,14)}});
  NP.tc=lz(256,256,(x,w)=>{const d=x.createImageData(w,w),S=[];for(let i=0;i<26;i++)S.push([Math.random()*w,Math.random()*w]);for(let j=0;j<w;j++)for(let i=0;i<w;i++){let a=1e9,b=1e9;for(const[p,r]of S){let dx=Math.abs(i-p),dy=Math.abs(j-r);if(dx>w/2)dx=w-dx;if(dy>w/2)dy=w-dy;const e=Math.hypot(dx,dy);if(e<a){b=a;a=e}else if(e<b)b=e}const v=Math.pow(Math.max(0,1-(b-a)/15),3)*235,n=(j*w+i)*4;d.data[n]=v*.86;d.data[n+1]=v;d.data[n+2]=v*.97;d.data[n+3]=255}x.putImageData(d,0,0)})}
 // celdas del fondo recortadas al contorno: se subdividen los triángulos para el desnivel
 const pf=[],uf=[],cf=[],pw=[],uw=[],cw=[],ps=[],us=[],ES=.05,sub=(t,n)=>{if(!n){for(const[x,z]of t){const h=al(x,z);pf.push(x,Y-h,z);uf.push(x/ES,z/ES);const s=1-.28*(h-h0)/(h1-h0+1e-6);cf.push(s,s,s);ps.push(x,Y,z);us.push(x/.075,z/.075)}return}
   const[a,b,c]=t,m=(p,r)=>[(p[0]+r[0])/2,(p[1]+r[1])/2],d=m(a,b),e=m(b,c),f=m(c,a);sub([a,d,f],n-1);sub([d,b,e],n-1);sub([f,e,c],n-1);sub([d,e,f],n-1)};
 const nd=q.T.length>12?1:4;for(const t of q.T)sub([[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]],nd);
 // contorno: lados que solo pertenecen a un triángulo
 const E=new Map(),k1=(x,z)=>Math.round(x*2e4)+','+Math.round(z*2e4);for(const t of q.T)for(let i=0;i<3;i++){const a=[t[i*2],t[i*2+1]],b=[t[(i*2+2)%6],t[(i*2+3)%6]],A=k1(...a),B_=k1(...b),k=A<B_?A+'|'+B_:B_+'|'+A;if(A===B_)continue;if(E.has(k))E.set(k,null);else E.set(k,[a,b])}
 let l0=0;for(const s of E.values()){if(!s)continue;const[a,b]=s,l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/.02));for(let i=0;i<n;i++){const P_=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],c=P_(i),d=P_(i+1);
   for(const[y0,y1,az]of[[0,.0075,1],[.0075,1,0]]){const f=(p,t)=>{const h=al(...p);return[p[0],Y-(t<1?t:h),p[1]]},u0=(l0+l*i/n)/ES,u1=(l0+l*(i+1)/n)/ES,V=[[f(c,y0),u0],[f(d,y0),u1],[f(d,y1),u1],[f(c,y0),u0],[f(d,y1),u1],[f(c,y1),u0]];
    for(const[p,u]of V){pw.push(...p);uw.push(u,p[1]/ES);const s=.86-.3*Math.min(1,(Y-p[1])/.075);az?cw.push(.16,.34,.62):cw.push(s*.93,s,s)}}}l0+=l}
 const ge=(p,u,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
 const mt=new THREE.MeshBasicMaterial({map:NP.tx,vertexColors:true,side:THREE.DoubleSide}),add=(g,m,o=0)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=o;e.userData.noLote=1;G.add(e);return e},gf=ge(pf,uf,cf);add(gf,mt);add(ge(pw,uw,cw),mt);
 G.ca=[1,2].map(i=>{const g=gf.clone(),u=g.attributes.uv,s=i===1?.42:.31;for(let n=0;n<u.count;n++)u.setXY(n,u.getX(n)*s+i*.37,u.getY(n)*s);const t=NP.tc.clone();t.needsUpdate=true;const e=add(g,new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),1);e.position.y=.0004*i;return e});
 // superficie desde abajo: clara y con brillos que se mueven
 const gs=ge(ps,us);add(gs,G.ms=new THREE.MeshBasicMaterial({color:0x8fdde6,side:THREE.DoubleSide}));const ts=NP.tc.clone();ts.needsUpdate=true;const e=add(gs,new THREE.MeshBasicMaterial({map:ts,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),1);e.position.y=-.0004;G.ca.push(e);
 G.mt=mt;G.al=al;G.visible=false;scene.add(G);return G}
function npVasoTick(G,t){const n=SKYU.uNight.value;G.ca.forEach((e,i)=>{e.material.map.offset.set(t*(i%2?-.021:.026)+Math.sin(t*.7+i)*.03,t*(i%2?.024:.017)+Math.cos(t*.6+i*2)*.03);e.material.opacity=(i===2?.45:.36)*(1-.55*n)*(.85+.15*Math.sin(t*1.7+i*2))});
 G.mt.color.setRGB(1-.42*n,1-.25*n,1-.15*n);G.ms.color.setRGB(.22-.19*n,.60-.48*n,.72-.50*n)}
// esconde o repone el mundo de la superficie
function npMundo(B,on){for(const w of WATERS)w.visible=!on;if(on){B.oculta=B.oculta||[];for(const o of scene.children)if(o.visible&&!o.isLight&&!o.isCamera&&o!==B.W&&o!==B.nad&&!o.userData.submarino){o.visible=false;if(!B.oculta.includes(o))B.oculta.push(o)}}else if(B.oculta){for(const o of B.oculta)o.visible=true;B.oculta=null}}
// las zonas que se cargan se vuelven a encender en cada fotograma: se apagan otra vez justo antes de dibujar
{const m0=mvPon;mvPon=function(dt){if(window.__BAJO&&BUC.on&&(BUC.pisc||BUC.libre))npMundo(BUC,true);m0(dt)}}
// ---- nadar y bucear en la piscina
function npUpdate(dt){const B=BUC,q=B.pisc;dt=Math.min(dt,.05);if(!npViva(q)){nadoFin();cambiarModo('pie');return}
 persona.visible=false;sombraPie.visible=false;const WY=q.y0,sup=WY-.012,tn=performance.now()/1000;let bajo=P.z<sup-.009;B.t+=dt;
 if(!B.W&&(keys.alt_dn||(PAD.ry||0)>.3)){B.W=npVaso(q);B.hB=(x,z)=>WY-B.W.al(x,z)}
 npFis(dt,B,bajo,sup,.5);
 const nx=P.x+Math.cos(P.a)*P.v*dt,nz=P.y-Math.sin(P.a)*P.v*dt,m=.007,ok=(x,z)=>{for(let k=0;k<8;k++)if(!npDentro(q,x+Math.cos(k*.785)*m,z+Math.sin(k*.785)*m))return false;return true};
 const ta=(x,z)=>!q.cha&&npTapa(q,x,z)&&!npTapa(q,P.x,P.y);
 if((ok(nx,nz)||!ok(P.x,P.y)&&npDentro(q,nx,nz))&&!ta(nx,nz)){P.x=nx;P.y=nz}
 else{if(!bajo&&keys.up&&P.v>.015&&B.t>.7&&!keys.alt_dn&&npSale())return;if(ok(nx,P.y)&&!ta(nx,P.y))P.x=nx;else if(ok(P.x,nz)&&!ta(P.x,nz))P.y=nz;P.v*=Math.max(0,1-dt*6)}
 P.z+=P.vz*dt;const fz=B.W?B.hB(P.x,P.y)+.009:sup;if(P.z<fz){P.z=fz;if(P.vz<0)P.vz=0}if(P.z>sup){P.z=sup;if(P.vz>0)P.vz=0}bajo=P.z<sup-.009;
 if(bajo){B.aire-=dt/26;if(B.aire<=0){B.aire=0;P.vz=.12;if(!B.avA||tn-B.avA>2.5){B.avA=tn;mostrar('¡Sin aire! Sube a la superficie')}}}else B.aire=Math.min(1,B.aire+dt*.5);
 const ai=document.querySelector('#aire i');ai.style.width=(B.aire*100).toFixed(0)+'%';ai.style.background=B.aire<.25?'linear-gradient(90deg,#ff5a3a,#ffb08a)':'linear-gradient(90deg,#3fd0ff,#bff4ff)';
 const N_=B.nad;try{nadoAnim(dt,B,N_,bajo,tn,sup)}catch(e){N_.position.set(P.x,P.z,P.y);N_.rotation.set(0,P.a,0);if(!NP.err){NP.err=String(e);console.warn('nadopro',e)}}N_.userData.luz.intensity=bajo?.5:0;
 // cámara: arriba, detrás y sin meterse en las casas; abajo, siempre dentro del vaso
 const dx=Math.cos(P.a),dz=-Math.sin(P.a);if(B.cs===undefined)B.cs=false;if(B.cs&&P.z>sup-.006)B.cs=false;else if(!B.cs&&B.W&&P.z<sup-.013)B.cs=true;
 const ce=NVI.k===1;let d=B.cs?(ce?.06:.095):(ce?.085:.14),D=d;for(let i=1;i<=14;i++){const s=i/14*(d+.008),x=P.x-dx*s,z=P.y-dz*s;if(B.cs?!npDentro(q,x,z):!npPisa(x,z)&&!npDentro(q,x,z)||q.cha&&CHA.WA.some(w=>w[0]===0&&chaU(x)>w[1]-.2&&chaU(x)<w[3]+.2&&chaV(z)>w[2]-.2&&chaV(z)<w[4]+.2)){D=Math.max(.012,s-.012);break}}
 if(B.csA!==B.cs){B.csA=B.cs;camInit=false}NP.cd=camInit?NP.cd+(D-NP.cd)*Math.min(1,dt*(D<NP.cd?12:3)):D;
 const cx=P.x-dx*NP.cd,cz=P.y-dz*NP.cd,cy=B.cs?Math.max(B.hB(cx,cz)+.006,Math.min(WY-.005,P.z+.013)):WY+(ce?.034:.062)+(d-NP.cd)*.35,want=new THREE.Vector3(cx,cy,cz);if(!camInit){pcam.position.copy(want);camInit=true}else pcam.position.lerp(want,Math.min(1,dt*7));
 if(B.cs){pcam.position.y=Math.max(B.hB(pcam.position.x,pcam.position.z)+.004,Math.min(WY-.004,pcam.position.y))}
 const ojos=nviOjos(dt,B.cs,N_,tn);if(ojos){pcam.position.y=B.cs?Math.min(WY-.003,pcam.position.y):Math.max(WY+.006,pcam.position.y);nviMira(tn)}else{pcam.near=.004;look.set(P.x+dx*.05,B.cs?P.z+.001:WY-.002,P.y+dz*.05);pcam.lookAt(look)}pcam.fov=ojos?74:62;pcam.updateProjectionMatrix();
 const cb=B.cs;window.__BAJO=cb;nadLuz(N_);document.getElementById('bajoAgua').hidden=!cb;npMundo(B,cb);if(B.W)B.W.visible=cb;
 if(cb){npVasoTick(B.W,tn);const n=SKYU.uNight.value;FOG.color.setRGB(.10-.07*n,.50-.30*n,.60-.30*n);FOG.near=.05;FOG.far=.62}else{FOG.near=5;FOG.far=20}
 const v=document.getElementById('vel');v.firstChild.nodeValue=(Math.max(0,sup-P.z)/NP.mw).toFixed(1);v.querySelector('small').textContent='m de profundidad · Z bucea · Q sube · C vista';hudAccion(dt)}
// ---------- fin de nadopro.js
