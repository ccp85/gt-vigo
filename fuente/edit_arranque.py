# Menos parones al cargar una zona y al empezar a conducir (va al final de todo; index, webgl, gpu e indexm; en nav.html la lanza edit_navidadfluida.py).
# Volver a ejecutarlo no cambia nada. Medido con el perfilador al cargar el centro y pulsar Conducir: el juego se quedaba
# bloqueado 11-16 s de los primeros 25 s, casi todo en preparar la ciudad con rayos (no en dibujar):
# 1) centroFachadas: cada 4 s repasaba de golpe todos los edificios nuevos de la zona (bajos, alturas de fachada con
#    rayos...): un solo bloqueo de 1-2 s. Ahora va por tandas de ~6 ms y, mientras quedan, sigue cada 60 ms.
# 2) Fachadas de la Rúa de Venezuela (vzfCrea): quitar lo que el catastro tenía pegado recorría todas las piezas de la
#    ciudad tres veces (al crear, a los 6 s y a los 20 s). Ahora cada pieza se repasa una sola vez.
# 3) Subir los edificios al terreno (subePaso): tandas de 12 ms cada 30 ms; conduciendo, de 5 ms (no se come la imagen).
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html'] if os.path.exists(f)]
R = [
    ("function centroFachadas(rt){const L=[],",
     "/*edit_arranque.py*/const CFP={p:0};window.__CFP=CFP;function centroFachadas(rt){const T0F=performance.now(),L=[],"),
    # páginas donde edit_edificios.py ya había tocado el principio (nav.html)
    ("function centroFachadas(rt){if(EDF.on)return;const L=[],",
     "/*edit_arranque.py*/const CFP={p:0};window.__CFP=CFP;function centroFachadas(rt){if(EDF.on)return;const T0F=performance.now(),L=[],"),
    ("const m=o.material;if(Array.isArray(m)||!m||!m.userData.real)return;const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!ix)return;",
     "const m=o.material;if(Array.isArray(m)||!m||!m.userData.real)return;if(performance.now()-T0F>6){CFP.p=1;return}const g=o.geometry,pos=g.attributes.position,ix=g.index;if(!ix)return;"),
    ("setInterval(()=>{try{for(const z of ZROOTS){const rt=z.root;if(rt.parent)centroFachadas(rt)}}catch(e){console.warn('centroFachadas',e)}},4000);",
     "(function cfBucle(){CFP.p=0;try{for(const z of ZROOTS){const rt=z.root;if(rt.parent)centroFachadas(rt)}}catch(e){console.warn('centroFachadas',e)}setTimeout(cfBucle,CFP.p?60:4000)})();"),
    ("if(!pz&&!/^edificios/.test(o.name))return;\n   const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;",
     "if(!pz&&!/^edificios/.test(o.name))return;\n   const g=o.geometry,P=g.attributes.position,I=g.index;if(!P)return;if(o.userData.vzq===g.id)return;o.userData.vzq=g.id;"),
    ("function subePaso(){const tA=performance.now();while(SUBE.cola.length&&performance.now()-tA<12)subeUno();",
     "function subePaso(){const tA=performance.now(),bud=driving&&!window.LITE?5:12;while(SUBE.cola.length&&performance.now()-tA<bud)subeUno();"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_arranque.py' in s:
        print('ya estaba', f); continue
    n = 0
    for a, b in R:
        c = s.count(a)
        if c == 0: print('  sin', f, a[:40]); continue
        assert c == 1, (f, a, c); s = s.replace(a, b); n += 1
    open(f, 'w', encoding='utf8').write(s); print('arranque', f, n)
