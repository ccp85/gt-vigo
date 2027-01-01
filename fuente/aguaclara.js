// ---------- agua clara: transparencia de verdad y camino del sol (aguaclara.js)
// Transparencia (solo WebGPU en calidad alta): las láminas del mar se dibujan después de todo lo opaco; justo antes se copian la
// imagen y la profundidad, y el agua enseña esa copia refractada y teñida según los metros de agua que atraviesa la vista
// (Beer-Lambert). Así se ven cascos, pilotes, muros y rocas por debajo de la superficie, con espuma donde la tocan. Donde detrás
// no hay nada modelado (o está más hondo que el fondo del mapa) sigue el fondo pintado de aguaprof.js.
// Brillo del sol (las siete páginas): en lugar de una mancha de tamaño fijo, la probabilidad de que una carita de ola refleje el
// sol hacia la cámara; las olas que ya no caben en un píxel cuentan como rugosidad, y por eso se alarga hacia el horizonte. De
// cerca se rompe en chispas. Va en el sombreado del mar (edit_aguaclara.py), no aquí.
// ?aguaclara=0 quita la transparencia. En la consola: __ACL.uTur.value (turbidez, 1 = normal), __ACL.uEsp.value (espuma, 1 = normal).
var ACL=window.__ACL={off:!!window.LITE||!!window.__ACL_OFF||/[?&]aguaclara=0/.test(location.search),on:false,n:0,err:0,tc:null,td:null,me:null,tO:-1e9,
 uOn:{value:0},uCam:{value:new THREE.Vector3()},uTur:{value:1},uEsp:{value:1}};
function aclTex(){if(ACL.tc)return;ACL.tc=new THREE.FramebufferTexture(1,1);ACL.tc.type=THREE.HalfFloatType;ACL.tc.minFilter=ACL.tc.magFilter=THREE.LinearFilter;ACL.tc.generateMipmaps=false;
 ACL.td=new THREE.DepthTexture(1,1);ACL.td.type=THREE.FloatType;ACL.td.minFilter=ACL.td.magFilter=THREE.NearestFilter;
 ACL.rt=new THREE.RenderTarget(1,1,{depthTexture:ACL.td,samples:0})}   // con destino propio sin multimuestreo: si no, three la declara con el del lienzo y el sombreado no vale
// copia la imagen: la llama el motor justo antes de dibujar la primera lámina de agua
function aclCopia(r,s,c){ACL.uOn.value=0;if(!ACL.on||c!==pcam||window.__BAJO)return;const t=r.getRenderTarget();if(!t||t.samples>1||!t.depthTexture)return;
 try{for(const x of[ACL.tc,ACL.td]){if(x.image.width!==t.width||x.image.height!==t.height){x.image.width=t.width;x.image.height=t.height;x.needsUpdate=true}r.copyFramebufferToTexture(x)}
  ACL.uCam.value.setFromMatrixPosition(c.matrixWorld);ACL.uOn.value=1;ACL.n++}
 catch(e){ACL.off=true;ACL.on=false;ACL.err=String(e);console.warn('aguaclara',e)}}
// en cada imagen: si toca, y el agua siempre detrás de lo opaco
function aclTick(){if(ACL.off||typeof TSL==='undefined'||typeof gpuAgua!=='function')return;
 ACL.on=!!(driving&&POST.on&&POST.comp&&typeof IMF!=='undefined'&&IMF.taa&&R.reversedDepthBuffer&&R.backend&&R.backend.isWebGPUBackend);
 if(!ACL.me){aclTex();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const m=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,fog:false}),q=new THREE.Mesh(g,m);
  q.name='aguaclara_copia';q.frustumCulled=false;q.castShadow=q.receiveShadow=false;q.renderOrder=40;q.raycast=()=>{};q.userData.noLote=1;q.onBeforeRender=aclCopia;scene.add(q);ACL.me=q}
 ACL.me.visible=ACL.on&&(typeof ARF==='undefined'||ARF.vis);if(!ACL.me.visible)ACL.uOn.value=0;
 const t=performance.now();if(t-ACL.tO>2500){ACL.tO=t;scene.traverse(o=>{if(o.isMesh&&o.renderOrder<40&&WATERS.includes(o.material))o.renderOrder+=45})}}
// nudos: color de lo que hay detrás, cuánto vale y espuma de contacto. N = normal de la ola, dP = fondo del mapa, pla = 1 en la
// orilla de las playas: allí la arena modelada acaba a pocos metros y se funde con el fondo pintado para que no se vea su borde
function aclNodos(N,dP,pla){if(ACL.off||!R.reversedDepthBuffer)return null;aclTex();const{vec2,vec3,vec4,float,mix,exp,max,min,clamp,smoothstep,step,select,length,texture,positionWorld,positionView,cameraPosition,cameraNear,cameraFar,cameraViewMatrix,screenUV}=TSL;
 const on=GT.U(ACL.uOn).mul(step(length(cameraPosition.sub(GT.U(ACL.uCam))),.002)).toVar(),zw=positionView.z.negate().toVar(),ray=positionWorld.sub(cameraPosition).toVar();
 const zs=u=>window.__PROF_VZ(texture(ACL.td,u).r,cameraNear,cameraFar).negate(),hondo=z=>ray.y.negate().mul(z.div(zw).sub(1));   // metros (x.01) que baja lo que se ve detrás
 const z0=zs(screenUV).toVar(),h0=hondo(z0).toVar();
 const nv=cameraViewMatrix.mul(vec4(N.x,0,N.z,0)).xy,du=vec2(nv.x,nv.y.negate()).mul(clamp(h0.mul(9),0,.35)).mul(min(float(.35).div(max(zw,.05)),1)).mul(.35);
 const u1=clamp(screenUV.add(du),.001,.999).toVar(),z1=zs(u1).toVar(),bien=z1.greaterThan(zw.add(.0003)),u=select(bien,u1,screenUV).toVar(),z=select(bien,z1,z0).toVar(),h=hondo(z).toVar();
 const L=length(ray).mul(max(z.div(zw).sub(1),0)).toVar(),lejos=smoothstep(3,6,zw).oneMinus();
 const Tr=exp(vec3(.40,.10,.095).mul(-100).mul(GT.U(ACL.uTur)).mul(GT.U(UPF.uPfK)).mul(L.add(h.max(0)).min(4)));
 const k=on.mul(lejos).mul(smoothstep(.0002,.0008,h)).mul(smoothstep(dP.mul(1.02).add(.002),dP.mul(1.25).add(.006),h).oneMinus()).mul(mix(float(1),smoothstep(.0012,.0055,h).oneMinus(),pla)).toVar();
 return{rgb:texture(ACL.tc,u).rgb,T:Tr.mul(k),k,toca:on.mul(lejos).mul(smoothstep(.0001,.0005,h0)).mul(smoothstep(.001,.0075,h0).oneMinus()).mul(GT.U(ACL.uEsp))}}
// ---------- fin de aguaclara.js
