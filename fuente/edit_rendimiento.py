# Rendimiento en el ordenador (va al final de todo; index, webgl, gpu e indexm). Volver a ejecutarlo no cambia nada.
# Medido conduciendo por el centro y por Samil con el motor nuevo: cada imagen dibujaba la ciudad tres veces (pantalla,
# reflejo del mar y "foto de 6 caras" del reflejo de la pintura y la luz del entorno) y las dos de reflejo costaban más que
# la pantalla, sobre todo por la hierba (2,2 millones de triángulos en cada pasada), la gente y las piezas pequeñas.
# 1) rendimiento.js: en el reflejo del mar y en la foto de 6 caras no se dibujan hierba, peatones, gente de la playa,
#    polvo de arena, charcos ni haz de los faros; en la foto, tampoco las piezas pequeñas (ver allí). ?rend=0 lo quita.
# 2) La foto de 6 caras: una cara por imagen (antes dos, que daban un tirón) y se renueva cada 0,5 s (antes 0,2 s).
# 3) La hierba no se dibuja donde no hay césped cerca (antes se dibujaban sus 90.000 matas aunque fueran invisibles).
# 4) Resolución en el ordenador: como mucho 1,5 (antes 2: en pantallas de alta densidad eran 1,8 veces más píxeles).
# 5) Motor nuevo (index y gpu): buffer de profundidad invertido en vez de logarítmico. El logarítmico escribe la
#    profundidad desde el sombreado de cada píxel y eso apaga el descarte temprano de la tarjeta: cada píxel tapado
#    (fachadas detrás de fachadas, hierba...) se calculaba entero. El invertido (coma flotante) tiene la misma precisión
#    de cerca y de lejos sin ese coste. Los dos efectos del posprocesado que leen la profundidad (oclusión y desenfoque)
#    la convierten con __PROF_VZ. Con ?logz=1 se vuelve al logarítmico para comparar.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
JS = open(os.path.join(D, 'rendimiento.js'), encoding='utf8').read().strip()
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html'] if os.path.exists(f)]
R = [
    ("if(reflejoCaras(2))RCUBO.t=t", "if(reflejoCaras(1))RCUBO.t=t"),
    ("POST.on)?.2:.6))return;", "POST.on)?.5:.8))return;"),
    ("HB.tex.needsUpdate=true;HB.cx=cx;HB.cz=cz;", "HB.tex.needsUpdate=true;HB.cx=cx;HB.cz=cz;HB.ng=0;for(let k=1;k<D.length;k+=4)if(D[k]){HB.ng=1;break}"),
    ("if(!HB.mesh){hierbaInit();if(!HB.mesh)return}HB.mesh.visible=true;", "if(!HB.mesh){hierbaInit();if(!HB.mesh)return}HB.mesh.visible=HB.ng!==0;"),
    (":matchMedia('(pointer:coarse)').matches?Math.min(1.5,devicePixelRatio):Math.min(2,devicePixelRatio);let prAct",
     ":matchMedia('(pointer:coarse)').matches?Math.min(1.5,devicePixelRatio):Math.min(1.5,devicePixelRatio);let prAct"),
]
# profundidad invertida (solo en las páginas del motor nuevo, que crean WebGPURenderer con logarítmico)
VZ = "window.__PROF_VZ=(d,n,f)=>R.reversedDepthBuffer?THREE.TSL.perspectiveDepthToViewZ(THREE.TSL.float(1).sub(d),n,f):THREE.TSL.logarithmicDepthToViewZ(d,n,f);"
PROF = [
    ("logarithmicDepthBuffer:!window.LITE,",
     "reversedDepthBuffer:!window.LITE&&!/[?&]logz=1/.test(location.search),logarithmicDepthBuffer:!window.LITE&&/[?&]logz=1/.test(location.search),"),
    ("await R.init().catch(e=>{console.warn('WebGPU',e);window.gpuClasica&&gpuClasica();throw e});",
     "await R.init().catch(e=>{console.warn('WebGPU',e);window.gpuClasica&&gpuClasica();throw e});" + VZ),
    ("await R.init();{const r0=R.render.bind(R);", "await R.init();" + VZ + "{const r0=R.render.bind(R);"),
]
A = "R.setAnimationLoop(()=>{"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_rendimiento.py' in s:
        print('ya estaba', f); continue
    n = 0
    for a, b in R:
        c = s.count(a)
        if c == 0: continue
        assert c == 1, (f, a, c)
        s = s.replace(a, b); n += 1
    if s.count("WebGPURenderer({canvas:cv,antialias:!window.LITE,alpha:true,logarithmicDepthBuffer:!window.LITE,") == 1:
        for a, b in PROF:
            c = s.count(a)
            if c == 0: continue
            assert c == 1, (f, a, c)
            s = s.replace(a, b); n += 1
        assert s.count('__PROF_VZ=') == 1, (f, 'sin init')
        s = s.replace("T.logarithmicDepthToViewZ(", "window.__PROF_VZ(")
    assert s.count(A) == 1, (f, 'ancla')
    s = s.replace(A, JS + '\n' + A)
    open(f, 'w', encoding='utf8').write(s); print('rendimiento', f, n, 'cambios')
