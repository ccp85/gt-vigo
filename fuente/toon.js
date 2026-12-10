// ---------- Look cartoon de prueba (toon.js) ----------
// Prueba de estilo «toon» (cel shading) en una sola zona, para decidir si se pasa a todo el juego.
// Solo se activa con la dirección: ?toon=1 (zona de prueba del puerto: O Berbés, Cánovas del Castillo, Estación
// Marítima y A Laxe) o ?toon=todo (todo lo que se cargue). Sin el parámetro el juego queda exactamente igual.
// · Materiales: las piezas fijas de la zona pasan a 3 tonos de luz (luz, media y sombra, sin degradado suave), sombra
//   algo fría y colores con color un poco más vivos. Se conservan sus sombreados (ventanas, luces de noche…).
// · Contorno de tinta en el posprocesado (calidad Máxima, WebGPU): al final de cada imagen se mira la profundidad de
//   cada píxel y donde cambia de golpe (siluetas, esquinas, aristas) se pinta una línea oscura. No duplica ninguna pieza
//   y el coste no depende de cuántas haya. Solo dentro de la zona, ni en el agua (por debajo del nivel del muelle) ni en
//   el cielo, y se va apagando con la distancia. En las versiones WebGL no hay contorno, solo los 3 tonos.
// No toca el mar, el cielo, los efectos de luz ni lo que se mueve (coches, gente, barcos navegando).
// Pruebas: &tx=..&tz=..&tr=.. mueven y agrandan la zona (en u); &tk=.. cambia el umbral de la tinta (más bajo, más líneas);
// en la consola, __TOON.n (piezas pasadas) y __TOON.err.
const TOON={n:0,nb:0,nl:0,err:null,cache:new Map(),tex:new Map(),t:0,modo:null};window.__TOON=TOON;
try{const q=new URLSearchParams(location.search);const v=q.get('toon');if(v!=null&&v!=='0'){TOON.modo=v==='todo'?'todo':'barrio';
 TOON.C=[+(q.get('tx')||84.8),+(q.get('tz')||16.8)];TOON.R=+(q.get('tr')||2.6);TOON.tk=+(q.get('tk')||1);TOON.presu=+(q.get('tp')||22);TOON.clima=q.get('tclima')}}catch(e){}
function toonIni(){if(TOON.ini)return;TOON.ini=1;TOON.GPU=!!THREE.MeshToonNodeMaterial;
 const gd=new Uint8Array([95,95,95,255,170,170,170,255,255,255,255,255]);
 const G=new THREE.DataTexture(gd,3,1,THREE.RGBAFormat);G.minFilter=G.magFilter=THREE.NearestFilter;G.generateMipmaps=false;G.needsUpdate=true;TOON.GRAD=G;
}
// nombres de piezas que no se tocan (agua, cielo, luces, efectos)
const TOON_NO=/mar|agua|ola|cielo|sky|nube|luna|estrell|niebla|bretema|halo|haz|faro(?!la)|luz|led|sombra|reflej|charco|lluvia|nieve|copo|toon|espum|particul|chispa|humo|fondo|relieve|cabina|cab_/i;
// textura simplificada: desenfoca un poco, junta los colores en pocos niveles y los aviva
function toonTex(t){if(!t||!t.image)return t;let r=TOON.tex.get(t);if(r)return r;const im=t.image,w=im.width||im.videoWidth,h=im.height||im.videoHeight;
 if(!w||!h||w*h>2048*2048||t.isDataTexture||t.isCompressedTexture||t.isVideoTexture){TOON.tex.set(t,t);return t}
 try{const W=Math.min(w,512),H=Math.max(1,Math.round(h*W/w)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
  x.filter='blur('+Math.max(.5,W/400)+'px) saturate(1.25)';x.drawImage(im,0,0,W,H);x.filter='none';const d=x.getImageData(0,0,W,H),p=d.data,L=9;
  for(let i=0;i<p.length;i+=4){for(let k=0;k<3;k++){const v=p[i+k]/255;p[i+k]=Math.round(Math.round(v*L)/L*255)}}x.putImageData(d,0,0);
  r=new THREE.CanvasTexture(c);for(const k of['wrapS','wrapT','colorSpace','flipY','repeat','offset','center','rotation','anisotropy','channel'])if(t[k]!==undefined){if(t[k]&&t[k].isVector2)r[k].copy(t[k]);else r[k]=t[k]}
  r.needsUpdate=true}catch(e){r=t}TOON.tex.set(t,r);return r}
const TOON_TIPOS=/^Mesh(Standard|Physical|Lambert|Phong)(Node)?Material$/;
// color algo más vivo (solo si ya tiene color: los blancos, grises y cremas se quedan como están)
const toonViva=c=>{const h={};c.getHSL(h);if(h.s>.18)c.setHSL(h.h,Math.min(1,h.s*1.25),h.l);return c};
// Motor WebGL (three r160): se clona el material original (con sus retoques de sombreado: ventanas, asfalto, luces de noche…)
// y al final del cálculo de luz se cambia la luz directa por 3 escalones (sombra, media y luz) y se apaga casi todo el brillo.
const TOON_GLSL=`
#if NUM_DIR_LIGHTS>0
{vec3 tDc=max(diffuseColor.rgb,vec3(.03)),tLc=vec3(0.);for(int i=0;i<NUM_DIR_LIGHTS;i++)tLc+=directionalLights[i].color;
 float tRef=max(dot(tLc,vec3(.299,.587,.114))*RECIPROCAL_PI,1e-5),tR=dot(reflectedLight.directDiffuse/tDc,vec3(.299,.587,.114))/tRef;
 float tQ=.40*smoothstep(.03,.06,tR)+.33*smoothstep(.36,.40,tR)+.27*smoothstep(.72,.76,tR);
 reflectedLight.directDiffuse=diffuseColor.rgb*tLc*RECIPROCAL_PI*tQ;
 float tS=dot(reflectedLight.directSpecular,vec3(.299,.587,.114))/tRef;reflectedLight.directSpecular=tLc*RECIPROCAL_PI*.18*smoothstep(.55,.6,tS);
 reflectedLight.indirectSpecular*=.45;reflectedLight.indirectDiffuse*=vec3(.86,.9,1.08);}
#endif
`;
// Motor WebGPU (three r187): MeshToonMaterial con 3 tonos que se queda con los nudos TSL del original (colorNode,
// normalNode, emissiveNode…), así las fachadas, el asfalto o las luces de noche siguen saliendo.
const TOON_NUDOS=['colorNode','normalNode','emissiveNode','opacityNode','alphaTestNode','positionNode','aoNode','maskNode','castShadowNode','receivedShadowNode','shadowPositionNode','depthNode','mrtNode','fragmentNode','vertexNode','outputNode','lightsNode','envNode'];
function toonMat(m){if(!m||!TOON_TIPOS.test(m.type)||m.visible===false||m.wireframe)return m;let t=TOON.cache.get(m);if(t)return t;
 if(!TOON.GPU){t=m.clone();t.name='toon_'+(m.name||'');t.userData=m.userData;const ob=m.onBeforeCompile,kk=m.customProgramCacheKey;
  t.onBeforeCompile=function(sh,r){if(ob)ob.call(m,sh,r);if(sh.fragmentShader.includes('#include <lights_fragment_end>'))sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+TOON_GLSL)};
  t.customProgramCacheKey=function(){return(kk?kk.call(m):'')+'|toon'};
  if(m.map&&!m.onBeforeCompile.toString().includes('map'))t.map=toonTex(m.map)}
 else{t=new THREE.MeshToonMaterial({gradientMap:TOON.GRAD});
  for(const k of['alphaMap','emissiveMap','vertexColors','transparent','opacity','alphaTest','side','depthWrite','depthTest','polygonOffset','polygonOffsetFactor','polygonOffsetUnits','fog','visible','flatShading','blending','normalMap','normalScale','aoMap','aoMapIntensity'])if(m[k]!==undefined)t[k]=m[k];
  for(const k of TOON_NUDOS)if(m[k])t[k]=m[k];t.name='toon_'+(m.name||'');t.userData=m.userData;if(m.map)t.map=m.colorNode?m.map:toonTex(m.map);
  if(m.emissive){t.emissive.copy(m.emissive);t.emissiveIntensity=m.emissiveIntensity}t.color.copy(m.color||new THREE.Color(1,1,1))}
 toonViva(t.color);if((m.metalness||0)>.4&&TOON.GPU){const h={};t.color.getHSL(h);t.color.setHSL(h.h,h.s,Math.max(h.l,.45))}// el metal sin entorno se vería negro
 TOON.cache.set(m,t);return t}
const toonNada=()=>{};
function toonPieza(o){const ms=Array.isArray(o.material)?o.material:[o.material];if(!ms.some(m=>m&&TOON_TIPOS.test(m.type)))return 0;
 o.userData.toonAntes=o.material;o.material=Array.isArray(o.material)?o.material.map(toonMat):toonMat(o.material);TOON.n++;return 1}
// piezas enormes (una zona entera en una sola malla): solo se pasa a toon el trozo de dentro del círculo. La original se
// queda para choques y rayos pero ya no se dibuja (material invisible, como en trozos.js); dibujan sus dos hijas: el resto
// (comparte los vértices, solo tiene su lista de triángulos) y el trozo de dentro (copia compacta, ya en toon).
const TOON_INV=new Map(),toonInv=m=>{if(!TOON_INV.has(m))TOON_INV.set(m,new THREE.MeshBasicMaterial({visible:false,side:m&&m.side||0}));return TOON_INV.get(m)};
function toonPartir(o){const g=o.geometry,P=g.attributes.position,ix=g.index,N=ix?ix.count:P.count,mw=o.matrixWorld,v=new THREE.Vector3(),C=TOON.C,R2=TOON.R*TOON.R;
 const den=new Uint8Array(P.count);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mw);const a=v.x-C[0],b=v.z-C[1];den[i]=a*a+b*b<R2?1:0}
 const GR=g.groups&&g.groups.length?g.groups:[{start:0,count:N,materialIndex:0}],I=[],O=[],GI=[],GO=[];
 for(const gr of GR){const i0=I.length,o0=O.length,fin=Math.min(N,gr.start+gr.count);for(let t=gr.start;t+2<fin;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;
   if(den[a]+den[b]+den[c]>=2)I.push(a,b,c);else O.push(a,b,c)}
  if(I.length>i0)GI.push([i0,I.length-i0,gr.materialIndex||0]);if(O.length>o0)GO.push([o0,O.length-o0,gr.materialIndex||0])}
 if(!I.length)return 0;const multi=Array.isArray(o.material);
 const og=new THREE.BufferGeometry();for(const k in g.attributes)og.setAttribute(k,g.attributes[k]);og.setIndex(O);if(multi)for(const q of GO)og.addGroup(q[0],q[1],q[2]);og.boundingBox=g.boundingBox;og.boundingSphere=g.boundingSphere;
 // copia compacta del trozo de dentro
 const map=new Int32Array(P.count).fill(-1),uso=[];for(const a of I)if(map[a]<0){map[a]=uso.length;uso.push(a)}
 const ig=new THREE.BufferGeometry(),F=['getX','getY','getZ','getW'];for(const k in g.attributes){const A=g.attributes[k],n=A.itemSize,arr=new Float32Array(uso.length*n);for(let j=0;j<uso.length;j++)for(let q=0;q<n;q++)arr[j*n+q]=A[F[q]](uso[j]);ig.setAttribute(k,new THREE.BufferAttribute(arr,n))}
 ig.setIndex(I.map(a=>map[a]));if(multi)for(const q of GI)ig.addGroup(q[0],q[1],q[2]);ig.computeBoundingBox();ig.computeBoundingSphere();
 const mk=(geo,nm)=>{const m=new THREE.Mesh(geo,o.material);m.name=nm;m.raycast=toonNada;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.matrixAutoUpdate=false;m.userData.toon=2;o.add(m);m.updateMatrixWorld(true);return m};
 const resto=mk(og,'toon_resto'),dentro=mk(ig,'toon_dentro_'+(o.name||''));o.userData.toonReal=o.material;o.material=multi?o.material.map(toonInv):toonInv(o.material);
 dentro.userData.toon=1;toonPieza(dentro);TOON.partidas=(TOON.partidas||0)+1;return 1}
// vehículos y personas (aunque estén parados): su grupo de arriba tiene carrocería, ruedas o pintura con barniz
const toonVeh=o=>{let top=o;while(top.parent&&top.parent!==scene)top=top.parent;const u=top.userData;if(u.toonVeh===undefined){let v=false;
  top.traverse(c=>{if(v)return;if(/carrocer|rueda|llanta|helice|rotor|pierna/i.test(c.name||''))v=true;else if(c.isMesh)for(const m of[].concat(c.material))if(m&&m.isMeshPhysicalMaterial&&m.clearcoat>0)v=true});u.toonVeh=v}
 return u.toonVeh};
// lo que se mueve (vehículos, gente, barcos, animales) no se toca: se reconoce por estar bajo un grupo que cambia de sitio
const toonMovil=o=>{for(let p=o;p&&p!==scene;p=p.parent){if(p.isSkinnedMesh||p.isBone)return true;const u=p.userData||{};if(u.toonMov===1)return true;if(u.toonMov===0)continue;
  const e=p.matrixWorld.elements,k=e[12]+e[13]*7+e[14]*13;if(u.toonK===undefined){u.toonK=k;u.toonT=performance.now();return true}
  if(Math.abs(u.toonK-k)>1e-7){u.toonMov=1;return true}if(performance.now()-u.toonT<5000)return true;u.toonMov=0}
 return false};
const _tb=new THREE.Box3(),_tc=new THREE.Vector3();
function toonChk(){if(!TOON.modo)return;const ahora=performance.now();if(ahora-TOON.t<700)return;TOON.t=ahora;
 try{toonIni();if(!TOON.GPU&&!TOON.comic&&!window.LITE){try{toonComic()}catch(e){TOON.err=String(e);TOON.comic=-1}}if(TOON.clima){try{tiempoPreset(TOON.clima,true)}catch(e){}TOON.clima=null}const LST=[];
  scene.traverse(o=>{if(!(o.isMesh||o.isInstancedMesh)||o.userData.toon||!o.geometry||!o.geometry.attributes.position)return;if(TOON_NO.test(o.name||'')){o.userData.toon=2;return}
   const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();_tb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);if(_tb.isEmpty()||!isFinite(_tb.min.x))return;
   let partir=false;if(TOON.modo==='barrio'){const C=TOON.C,R=TOON.R;if(_tb.max.x<C[0]-R||_tb.min.x>C[0]+R||_tb.max.z<C[1]-R||_tb.min.z>C[1]+R)return;
    if(Math.max(_tb.max.x-_tb.min.x,_tb.max.z-_tb.min.z)>R*1.6){if(o.isInstancedMesh||[].concat(o.material).some(m=>!m||m.visible===false))return;partir=true}
    else{_tb.getCenter(_tc);if(Math.hypot(_tc.x-C[0],_tc.z-C[1])>R)return}}
   if(toonMovil(o)||toonVeh(o))return;o.userData.toonPartir=partir;LST.push(o)});
  for(const o of LST){if(o.userData.toon)continue;if(performance.now()-ahora>(TOON.n<40?Math.max(60,TOON.presu):TOON.presu))break;o.userData.toon=1;try{if(o.userData.toonPartir)toonPartir(o);else toonPieza(o)}catch(e){TOON.err=String(e)+' '+String(e.stack).slice(0,300);o.userData.toon=3}}
 }catch(e){TOON.err=String(e)+' '+String(e.stack).slice(0,400)}}
// tinta del posprocesado (WebGPU): la llama gpu_post con su textura de profundidad. Mide la curvatura de 1/distancia en
// cruz (en una pared plana es cero; en una esquina o una silueta salta) y devuelve el factor que oscurece el píxel.
function toonTintaNodo(T,dep,vz){if(!TOON.modo)return null;const _p=new THREE.Vector2(1,1);
 const uCW=T.uniform(new THREE.Matrix4()).onRenderUpdate(()=>pcam.matrixWorld),uP=T.uniform(_p).onRenderUpdate(()=>_p.set(pcam.projectionMatrix.elements[0],pcam.projectionMatrix.elements[5]));
 const uZ=T.uniform(new THREE.Vector3(TOON.C[0],TOON.R,TOON.C[1])),uTodo=T.uniform(TOON.modo==='todo'?1:0),uK=T.uniform(TOON.tk);TOON.uZ=uZ;
 return T.Fn(()=>{const s0=T.screenUV,px=T.vec2(1).div(T.vec2(T.textureSize(dep))),r0=dep.sample(s0).r,zc=vz(r0),w=z=>T.float(1).div(T.max(z,1e-5));
  const wc=w(zc),wl=w(vz(dep.sample(s0.sub(T.vec2(px.x,0))).r)),wr=w(vz(dep.sample(s0.add(T.vec2(px.x,0))).r)),wu=w(vz(dep.sample(s0.sub(T.vec2(0,px.y))).r)),wd=w(vz(dep.sample(s0.add(T.vec2(0,px.y))).r));
  const lap=T.abs(wl.add(wr).sub(wc.mul(2))).add(T.abs(wu.add(wd).sub(wc.mul(2)))).div(wc);
  const e=T.smoothstep(T.float(.0025).mul(uK),T.float(.006).mul(uK),lap);
  const ndc=T.vec2(s0.x.mul(2).sub(1),T.float(1).sub(s0.y.mul(2))),wp=uCW.mul(T.vec4(ndc.x.mul(zc).div(uP.x),ndc.y.mul(zc).div(uP.y),zc.negate(),1));
  const dZ=T.length(wp.xz.sub(uZ.xz)),dentro=T.max(uTodo,T.smoothstep(uZ.y,uZ.y.mul(.93),dZ));
  const tierra=T.smoothstep(-.026,-.018,wp.y),cielo=T.step(.99995,r0),cerca=T.smoothstep(14,5,zc);
  return T.float(1).sub(e.mul(dentro).mul(tierra).mul(cielo.oneMinus()).mul(cerca).mul(.88))})()}
// Motor WebGL: el contorno sale del modo cómic que ya tenía el juego (COMIC: tinta por saltos de profundidad y pliegues,
// paleta más viva), pero limitado a la zona de prueba y sin tocar el agua; fuera de la zona la imagen queda como siempre.
function toonComic(){if(TOON.GPU||typeof COMIC==='undefined'||typeof comicInit!=='function')return;comicInit();const M=COMIC.mat;if(M.userData.toon)return;M.userData.toon=1;
 const _p=new THREE.Vector2(1,1);Object.assign(M.uniforms,{uCW:{value:new THREE.Matrix4()},uP:{value:_p},uZ:{value:new THREE.Vector3(TOON.C[0],TOON.R,TOON.C[1])},uTodo:{value:TOON.modo==='todo'?1:0}});
 let f=M.fragmentShader;const r=(a,b)=>{if(!f.includes(a))throw Error('toon cómic: falta '+a.slice(0,40));f=f.replace(a,b)};
 r('uniform float uFar,uNf,uExp;','uniform float uFar,uNf,uExp,uTodo;uniform mat4 uCW;uniform vec2 uP;uniform vec3 uZ;');
 r('float wc=W(vUv);','float wc=W(vUv);vec3 c0=c;vec4 tWp=uCW*vec4((vUv.x*2.-1.)*wc/uP.x,(vUv.y*2.-1.)*wc/uP.y,-wc,1.);float tZ=max(uTodo,smoothstep(uZ.y,uZ.y*.93,length(tWp.xz-uZ.xz)))*smoothstep(-.026,-.018,tWp.y)*step(wc,uFar*.9);');
 r('gl_FragColor=vec4(srgb(clamp(t,0.,1.)),1.);','t=mix(aces(c0*uExp),t,tZ);gl_FragColor=vec4(srgb(clamp(t,0.,1.)),1.);');
 M.fragmentShader=f;M.needsUpdate=true;
 M.onBeforeRender=()=>{};COMIC.q.onBeforeRender=()=>{M.uniforms.uCW.value.copy(pcam.matrixWorld);_p.set(pcam.projectionMatrix.elements[0],pcam.projectionMatrix.elements[5])};
 COMIC.on=true;TOON.comic=1}
TOON.probe=()=>{const out={};scene.traverse(o=>{if(!o.isMesh)return;if(!o.userData.toon)return;let top=o;while(top.parent&&top.parent!==scene)top=top.parent;const k=(top.name||'?')+(top.userData.toonVeh?'[V]':'')+(top.userData.toonMov?'[M]':'')+' > '+(o.name||'?').replace(/[0-9_]+$/,'')+' '+o.userData.toon+' '+(o.userData.toonAntes?[].concat(o.userData.toonAntes).map(m=>m.type+(m.map?'+map':'')+(m.onBeforeCompile&&String(m.onBeforeCompile).length>30?'+obc':'')+(m.colorNode?'+cn':'')).join(','):'');out[k]=(out[k]||0)+1});return Object.entries(out).sort((a,b)=>b[1]-a[1]).map(e=>e[1]+' '+e[0]).join('\n')};
TOON.probe2=()=>{const out={},b=new THREE.Box3(),c=new THREE.Vector3();scene.traverse(o=>{if(!o.isMesh||!o.geometry||/^toon_/.test(o.name))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
 if(b.max.x<TOON.C[0]-TOON.R||b.min.x>TOON.C[0]+TOON.R||b.max.z<TOON.C[1]-TOON.R||b.min.z>TOON.C[1]+TOON.R)return;b.getCenter(c);let top=o;while(top.parent&&top.parent!==scene)top=top.parent;
 const ms=[].concat(o.userData.toonAntes||o.material);const k=(top.name||'?')+(top.userData.toonVeh?'[V]':'')+(top.userData.toonMov?'[M]':'')+' > '+(o.name||'?').replace(/[0-9_]+$/,'')+' st'+(o.userData.toon||0)+' d'+Math.hypot(c.x-TOON.C[0],c.z-TOON.C[1]).toFixed(1)+' w'+Math.max(b.max.x-b.min.x,b.max.z-b.min.z).toFixed(1)+' '+ms.map(m=>m&&m.type+(m.map?'+map':'')+(m.onBeforeCompile&&String(m.onBeforeCompile).length>30?'+obc':'')).join(',');out[k]=(out[k]||0)+1});
 return Object.entries(out).filter(e=>/ st0 /.test(e[0])).sort((a,b)=>b[1]-a[1]).slice(0,60).map(e=>e[1]+' '+e[0]).join('\n')};
// ---------- fin de toon.js
