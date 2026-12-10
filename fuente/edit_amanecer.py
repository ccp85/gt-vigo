# Amanecer sin parón ni neblina, en las siete páginas; va al final de todo. Volver a ejecutarlo no cambia nada.
# 1) Las sombras del sol ya no se encienden y apagan al amanecer/anochecer: cambiar sun.castShadow obligaba a rehacer
#    los sombreadores de todos los materiales y el juego se quedaba unos segundos "cargando". Ahora quedan encendidas
#    y de noche se funden (intensidad 0) y el mapa de sombras deja de recalcularse, así no cuesta nada.
# 2) Sin brétema automática por la mañana (ni la capa matinal ni el tiempo al azar con niebla al amanecer).
#    Con el botón del tiempo se puede seguir poniendo Brétema o Néboa a mano.
# 3) El crepúsculo de la mañana pasa al doble de rápido, como la noche.
import sys
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html']]
R = [
    ("const want=POST.on&&!COMIC.on&&CIELO.nf<.6;", "const want=POST.on&&!COMIC.on;"),
    ("if(SOMB_F===0)R.shadowMap.needsUpdate=true;", "if(SOMB_F===0&&CIELO.nf<.7)R.shadowMap.needsUpdate=true;"),
    ("S.intensity=1-.5*W.som;", "S.intensity=(1-.5*W.som)*(1-THREE.MathUtils.smoothstep(CIELO.nf,.45,.65));"),
    (",.42*man,", ","),
    ("const man=h>5.5&&h<11,", "const man=false,"),
    ("const noche=CIELO.nf>.6;", "const noche=CIELO.nf>.6||(CIELO.h<12&&CIELO.nf>.15);"),
]
import os
for f in FILES:
    if not os.path.exists(f): continue
    s = open(f, encoding='utf8').read(); n = 0
    for a, b in R:
        c = s.count(a)
        if c == 0: continue
        assert c == 1, (f, a, c)
        s = s.replace(a, b); n += 1
    open(f, 'w', encoding='utf8').write(s); print('amanecer', f, n, 'cambios')
