# GT Vigo con WebGPU (fase 1, de prueba): genera gpu.html a partir de index.html ya compilado (va al final de la cadena).
# index.html no se toca. gpu.html usa three.js 0.187 con WebGPURenderer: en navegadores con WebGPU dibuja con WebGPU
# y si no lo hay, el propio three.js vuelve solo a WebGL2. Arriba a la izquierda sale qué motor está usando y los fps.
# Lo que aún no está pasado al sistema nuevo de shaders (TSL) se apaga en esta página:
#  - los efectos hechos con onBeforeCompile (agua realista, asfalto, césped, arena...) no se aplican: se ve el material base;
#  - los ShaderMaterial (GLSL) pasan a un material básico invisible;
#  - fase 2: el cielo y el mar están pasados a TSL (gpu_tsl.js);
#  - fase 3: reflejo de la ciudad en el mar, olas de Patos, asfalto, marcas, charcos, césped, fachadas, tejados y escaparates;
#  - coches del tráfico con las piezas juntadas por material: muchas menos llamadas de dibujo (gpu_coches.js);
#  - algas del fondo que se mecen con el mar de fondo y se apartan al nadar (gpu_algas.js);
#  - granos de arena de verdad con compute shaders, que se apilan y se derrumban (gpu_arena.js);
#  - árboles que se mecen con el viento y se apartan al pasar (gpu_arboles.js);
#  - sin posprocesado (bloom, color, suavizado SMAA) ni reflejo de la ciudad en coches y charcos (los charcos reflejan el cielo).
# Con ?webgl=1 se fuerza el motor nuevo sobre WebGL2 (para comparar en el mismo aparato).
# Sirve para medir el rendimiento en cada dispositivo antes de ir pasando efectos uno a uno.
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
SRC=sys.argv[1] if len(sys.argv)>1 else 'index.html'
DST=sys.argv[2] if len(sys.argv)>2 else 'gpu.html'
PRINCIPAL='--principal' in sys.argv[3:]   # index.html con WebGPU: sin marcador, con salto al móvil y versión clásica (webgl.html) de reserva
s=open(SRC,encoding='utf8').read()
def r(a,b,n=None):
    global s
    c=s.count(a)
    assert c>=1 and (n is None or c==n),(c,a[:90]); s=s.replace(a,b)
V='0.187.0'
# 1) three.js nuevo con WebGPU (el mismo módulo para el juego y los addons)
s=re.sub(r'<script type="importmap">.*?</script>',
  '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@%s/build/three.webgpu.js","three/webgpu":"https://cdn.jsdelivr.net/npm/three@%s/build/three.webgpu.js","three/tsl":"https://cdn.jsdelivr.net/npm/three@%s/build/three.tsl.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@%s/examples/jsm/","three-mesh-bvh":"https://cdn.jsdelivr.net/npm/three-mesh-bvh@0.9.18/build/index.module.js","fflate":"https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js"}}</script>'%(V,V,V,V),s,count=1,flags=re.S)
# 1b) el posprocesado viejo (WebGL) no carga con el módulo de WebGPU: clases vacías (está apagado en esta página)
for n in ['EffectComposer','RenderPass','UnrealBloomPass','ShaderPass','OutputPass','SMAAPass']:
    a="import {%s} from 'three/addons/postprocessing/%s.js';"%(n,n)
    assert s.count(a)==1,n
    s=s.replace(a,"class %s{constructor(){throw new Error('sin posprocesado en WebGPU (fase 1)')}}"%n)
# 1c) los trozos de shader GLSL de three.js no existen en WebGPU (solo los usa el reparto de sombras en cascada)
r("{const CH=THREE.ShaderChunk,","{const CH={lights_fragment_begin:''},",1)
# 1d) posprocesado en TSL (calidad alta, tecla G): bloom, gradación de color según la hora y SMAA (gpu_post.js)
a=s.index('function postInit(){');b=s.index('\n\n// ---------- estilo cómic',a)
s=s[:a]+open(os.path.join(D,'gpu_post.js'),encoding='utf8').read().rstrip('\n')+s[b:]
# 2) motor de dibujo
r('new THREE.WebGLRenderer(','new THREE.WebGPURenderer(')
r("powerPreference:'high-performance'});","powerPreference:'high-performance',forceWebGL:/[?&]webgl=1/.test(location.search)});await R.init();",1)
# la pantalla de inicio tiene su propio motor 3D: se espera a que arranque antes de preparar la luz y dibujar
r("try{rd=new THREE.WebGPURenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power'})}","try{rd=new THREE.WebGPURenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'low-power',forceWebGL:true})}/* menú: siempre WebGL2 (con WebGPU las tarjetas salían vacías) */",1)
r("env=new THREE.PMREMGenerator(rd).fromScene(new RoomEnvironment(),.04).texture;","env=null;rd.__ok=false;rd.init().then(()=>{try{env=new THREE.PMREMGenerator(rd).fromScene(new RoomEnvironment(),.04).texture;for(const v of views||[])v.sc.environment=env}catch(e){console.warn('inicio env',e)}rd.__ok=true}).catch(e=>{console.warn('inicio',e);emojis()});",1)
r(" requestAnimationFrame(frame);\n const dt=Math.min(.05,(now-last)/1000||0)"," requestAnimationFrame(frame);if(!rd||!rd.__ok||!views)return;\n const dt=Math.min(.05,(now-last)/1000||0)",1)
r('THREE.WebGLCubeRenderTarget','THREE.CubeRenderTarget')
# 3) materiales GLSL → sustituto (se conservan los uniforms para que el código que los actualiza siga funcionando)
r('new THREE.ShaderMaterial(','window.GPUMAT(THREE,')
s=s.replace('new THREE.RawShaderMaterial(','window.GPUMAT(THREE,')
SHIM=r"""<script>
// gpu.html: sustituto de los ShaderMaterial (GLSL) mientras no estén pasados a TSL
window.GPUMAT=(T,p={})=>{{const t=window.GPU_TSLMAT&&window.GPU_TSLMAT(p);if(t)return t}const u=p.uniforms||{},cielo=/topColor|uTop|uZenit|cielo|sky/i.test(Object.keys(u).join(' '));
 const m=new T.MeshBasicMaterial({color:cielo?0x9cc8ec:0xffffff,transparent:true,opacity:cielo?1:0,depthWrite:false,side:p.side??T.FrontSide,fog:false});
 if(!cielo){m.colorWrite=false}m.uniforms=u;m.defines=p.defines||{};m.isGpuSustituto=true;m.vertexShader=p.vertexShader||'';m.fragmentShader=p.fragmentShader||'';return m};
window.GPU_INFO={motor:'…',fps:0};
</script>
"""
r('<script type="importmap">',SHIM+'<script type="importmap">',1)
# 4) sin posprocesado ni reflejos por ahora
r("if(window.LITE)POST.on=false;","POST.on=false;",1)
# 5) cosas del motor viejo que no existen en el nuevo
r("aa:R.getContext().getContextAttributes().antialias","aa:true",1)
s=s.replace("R.info.render.calls","(R.info.render.drawCalls??R.info.render.calls)")
# 6) marcador: motor en uso y fps (arriba a la izquierda)
r("R.setAnimationLoop(()=>{",r"""{const d=document.createElement('div');d.id='gpuInfo';if(window.GPU_PRINCIPAL&&!/[?&]fps=1/.test(location.search))d.hidden=true;d.style.cssText='position:fixed;left:8px;top:calc(56px + env(safe-area-inset-top,0px));z-index:99;background:rgba(10,12,30,.72);color:#9fe;font:600 12px monospace;padding:4px 7px;border-radius:6px;pointer-events:none';document.body.appendChild(d);
 let n=0,t0=performance.now();const tic=()=>{n++;const t=performance.now();if(t-t0>1000){GPU_INFO.fps=Math.round(n*1000/(t-t0));n=0;t0=t;const b=R.backend;GPU_INFO.motor=b&&b.isWebGPUBackend?'WebGPU':'WebGL2 (sin WebGPU en este navegador)';d.textContent='Motor: '+GPU_INFO.motor+' · '+GPU_INFO.fps+' fps'}requestAnimationFrame(tic)};requestAnimationFrame(tic)}
R.setAnimationLoop(()=>{""",1)
# 7) en el móvil no salta a indexm.html: esta página es la prueba también en móvil (en la principal sí salta)
if not PRINCIPAL: s=s.replace("location.replace('indexm.html'+location.search+location.hash)","void 0")
# 7b) fase 4: nubes de puntos como sprites (WebGPU solo dibuja puntos de 1 píxel) y foto de 6 caras para reflejos
s=s.replace('new THREE.Points(','gpuPoints(')
r("RCUBO.rt=new THREE.CubeRenderTarget(128,","RCUBO.rt=RCUBO.rt||new THREE.CubeRenderTarget(128,",1)
# 7c) fondo marino (fondomar.js): arena, rocas, algas, peces y pulpos con sus texturas, cáusticas y color bajo el agua
r("m.customProgramCacheKey=()=>'fm_'+kind;return m}","m.customProgramCacheKey=()=>'fm_'+kind;gpuFondo(B,kind,m);return m}",1)
# 8) fase 2: cielo y agua en TSL (gpu_tsl.js)
TSLJS=open(os.path.join(D,'gpu_tsl.js'),encoding='utf8').read().strip('\n')+'\n'
r("import * as THREE from 'three';","import * as THREE from 'three';\nconst TSL=THREE.TSL;   // TSL del mismo módulo que el motor (three/tsl trae otra copia de los nudos)",1)
r("function aguaSamil(m){",TSLJS+open(os.path.join(D,'gpu_hierba.js'),encoding='utf8').read().strip('\n')+'\n'+open(os.path.join(D,'gpu_arboles.js'),encoding='utf8').read().strip('\n')+'\n'+open(os.path.join(D,'gpu_arena.js'),encoding='utf8').read().strip('\n')+'\n'+open(os.path.join(D,'gpu_algas.js'),encoding='utf8').read().strip('\n')+'\n'+open(os.path.join(D,'gpu_coches.js'),encoding='utf8').read().strip('\n')+'\n'+"function aguaSamil(m){",1)
r("let dt=Math.min(.25,clock.getDelta());","let dt=Math.min(.25,clock.getDelta());try{hierbaTick(dt)}catch(e){if(!window.__hbE){window.__hbE=1;console.warn('hierba',e)}}try{arbolesTick(dt)}catch(e){if(!window.__avE){window.__avE=1;console.warn('árboles',e)}}try{granoTick(dt)}catch(e){if(!window.__grE){window.__grE=1;console.warn('granos',e)}}try{algasTick()}catch(e){if(!window.__alE){window.__alE=1;console.warn('algas',e)}}",1)
# árboles que se mecen con el viento y se apartan al pasar (gpu_arboles.js): se engancha al material de hojas()
# granos de arena de verdad en la tarjeta gráfica (gpu_arena.js): los granos de huellas.js pasan a la simulación
r("function huEmite(k,x,y,z,vx,vy,vz,vida,t0,t1,a0,suelo){","function huEmite(k,x,y,z,vx,vy,vz,vida,t0,t1,a0,suelo){if(k===1&&GRA.on&&granoEmite(x,y,z,vx,vy,vz,suelo))return;",1)
# coches del tráfico más ligeros (gpu_coches.js): sus piezas se juntan por material; al subirte vuelven las de siempre
r("g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.scale.multiplyScalar(VSC);g.userData.vsc=1;g.visible=false;scene.add(g);","g.traverse(o=>{if(o.isMesh)o.castShadow=true});aplanaVeh(g);g.scale.multiplyScalar(VSC);g.userData.vsc=1;g.visible=false;scene.add(g);",1)
r("if(objetivo.k==='traf'){const c=objetivo.c;TRAF.splice(TRAF.indexOf(c),1);scene.remove(c.g);","if(objetivo.k==='traf'){const c=objetivo.c;TRAF.splice(TRAF.indexOf(c),1);scene.remove(c.g);desaplanaVeh(c.g);",1)
r("m.customProgramCacheKey=()=>(pk?pk():'')+'|hj';m.needsUpdate=true}","m.customProgramCacheKey=()=>(pk?pk():'')+'|hj';m.needsUpdate=true;gpuArbol(m)}",1)
r("window.CIELO=CIELO;sky.renderOrder=-10;","window.CIELO=CIELO;try{sky.material=gpuCielo()}catch(e){console.warn('cielo TSL',e)}sky.renderOrder=-10;",1)
r("aguaSamil(m);WATERS.push(m);water=m;","aguaSamil(m);WATERS.push(m);water=m;try{o.material=gpuAgua(false);WATERS.push(o.material)}catch(e){console.warn('agua TSL',e)}",1)
r("MARG=new THREE.Mesh(g,m);MARG.name='mar_global';","let mg=m;try{mg=gpuAgua(true);WATERS.push(mg)}catch(e){console.warn('mar TSL',e)}MARG=new THREE.Mesh(g,mg);MARG.name='mar_global';",1)
r("const me=new THREE.Mesh(g,m);me.name='olas_patos';","let ms=m;try{ms=gpuAgua(false,true);WATERS.push(ms)}catch(e){console.warn('olas TSL',e);m.visible=false}const me=new THREE.Mesh(g,ms);me.name='olas_patos';",1)
# fase 3: reflejo de la ciudad en el mar (aguaReflejo dibuja con la cámara reflejada; aquí no depende del posprocesado)
r("if(window.LITE||ARF.mal||!driving||!(typeof POST!=='undefined'&&POST.on)||","if(window.LITE||ARF.mal||!driving||",1)
# fase 3: suelos, fachadas, tejados y escaparates (cada función añade su versión TSL al material)
for a,b in [("'|asf';m.needsUpdate=true;return m}","'|asf';m.needsUpdate=true;gpuFx('asf',m);return m}"),
            ("'|mv';m.needsUpdate=true;return m}","'|mv';m.needsUpdate=true;gpuFx('mv',m);return m}"),
            ("'|ces';m.needsUpdate=true;return m}","'|ces';m.needsUpdate=true;gpuFx('ces',m);return m}"),
            ("'|mo';m.needsUpdate=true}","'|mo';m.needsUpdate=true;gpuFx('mo',m,k)}"),
            ("m.customProgramCacheKey=()=>'fr'+k;m.needsUpdate=true}","m.customProgramCacheKey=()=>'fr'+k;m.needsUpdate=true;gpuFx('fr',m,k)}"),
            ("'|tj';m.needsUpdate=true}","'|tj';m.needsUpdate=true;gpuFx('tj',m)}"),
            ("m.customProgramCacheKey=()=>'vit';m.needsUpdate=true}","m.customProgramCacheKey=()=>'vit';m.needsUpdate=true;gpuFx('vit',m)}"),
            ("m.needsUpdate=true}\n// edit_olas.py","m.needsUpdate=true;gpuFx('fv',m)}\n// edit_olas.py")]:
    r(a,b,1)
# arena de las playas, máscara de la orilla (orilla.js) y huellas (huellas.js) en TSL
r("+'|arena2'+(LT?'L':'');m.needsUpdate=true;return m}","+'|arena2'+(LT?'L':'');m.needsUpdate=true;gpuFx('arena',m);return m}",1)
r("+'|oriT';m.needsUpdate=true}","+'|oriT';m.needsUpdate=true;gpuFx('oriT',m,U)}",1)
if not PRINCIPAL:
    s=s.replace('<title>GT Vigo','<title>GT Vigo · WebGPU (prueba)',1)
else:
    # principal: si el navegador no tiene WebGPU (o falla al arrancar) va a la versión clásica webgl.html
    # (en el móvil manda el salto a indexm.html; con ?webgl=1 se queda aquí con el motor nuevo sobre WebGL2)
    r("powerPreference:'high-performance',forceWebGL:/[?&]webgl=1/.test(location.search)});await R.init();",
      "powerPreference:'high-performance',forceWebGL:/[?&]webgl=1/.test(location.search)});await R.init().catch(e=>{console.warn('WebGPU',e);window.gpuClasica&&gpuClasica();throw e});",1)
    SALTO=r"""<script>/* GT Vigo con WebGPU: sin WebGPU en este navegador, a la versión clásica (webgl.html) */
window.GPU_PRINCIPAL=true;
window.gpuClasica=()=>location.replace('webgl.html'+location.search+location.hash);
(()=>{if(/[?&]webgl=1/.test(location.search))return;
 const movil=!/[?&]pc=1/.test(location.search)&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=820;if(movil)return;
 if(!navigator.gpu){gpuClasica();return}
 navigator.gpu.requestAdapter({powerPreference:'high-performance'}).then(a=>{if(!a)gpuClasica()}).catch(gpuClasica)})();
/* si va muy lento jugando (menos de 18 imágenes por segundo durante 12 s, tras 20 s de juego, con la ventana delante)
   ofrece la versión clásica, una vez; en el menú de inicio no cuenta */
(()=>{let malo=0,hecho=false,t0=0;try{hecho=sessionStorage.getItem('gtvGpuAviso')==='1'}catch(e){}
 setInterval(()=>{if(hecho)return;const m=document.getElementById('selz');
  if(document.hidden||!document.hasFocus()||(m&&!m.hidden)){malo=0;t0=0;return}
  if(!t0)t0=performance.now();if(performance.now()-t0<20000)return;
  const g=window.GPU_INFO;if(!g||!g.fps||!document.querySelector('#gpuInfo'))return;
  malo=g.fps<18?malo+2:0;if(malo<12)return;hecho=true;try{sessionStorage.setItem('gtvGpuAviso','1')}catch(e){}
  const d=document.createElement('div');d.id='gpuLento';
  d.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:200;background:rgba(10,12,30,.9);color:#fff;font:600 14px system-ui,sans-serif;padding:10px 14px;border-radius:12px;display:flex;gap:10px;align-items:center;box-shadow:0 4px 18px rgba(0,0,0,.4)';
  d.innerHTML='Va lento en este equipo · <a href="webgl.html'+location.search+'" style="color:#ffd27a">Probar la versión clásica</a> <button style="background:none;border:0;color:#aaa;font-size:16px;cursor:pointer" aria-label="Cerrar">✕</button>';
  d.querySelector('button').onclick=()=>d.remove();document.body.appendChild(d);setTimeout(()=>d.remove(),15000)},2000)})();
</script>
"""
    r('<script type="importmap">',SALTO+'<script type="importmap">',1)
open(DST,'w',encoding='utf8').write(s);print('ok webgpu',DST)
