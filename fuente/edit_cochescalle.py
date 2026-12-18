# Coches de calle y motos grandes (coches_calle.js), en las siete páginas; va al final de la cadena, después de edit_mercedes.py.
#  - coches_calle.js va dentro de GTV_OF, justo antes de C3: Toyota Yaris, BMW Z3, Tesla Model 3, BYD Atto 3, SEAT Ibiza y Fiat 500
#    (coches oficiales 5 a 10) y las motos Castrelos 1800 (custom), Galiñeiro 1250 (maxitrail) y Atlántica 1800 (gran turismo).
#  - el Bouzas 4x4 y el Samil Spider se cambian por bouzas2 y spider2 (carrocería por secciones e interior con conductor).
#  - pantalla de inicio: más modelos en las tarjetas del coche y de la moto (‹ › o ▲ ▼); en el juego se conducen como los demás.
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'coches_calle.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---- Coches de calle y motos grandes (coches_calle.js'
FIN = '// ---- fin de coches_calle.js\n'
assert JS.startswith(INI) and JS.endswith(FIN) and '</script' not in JS
COCHES = ("{n:'Toyota Yaris',k:'Utilitario híbrido',s:[55,50,84]},{n:'BMW Z3',k:'Roadster',s:[74,68,82]},"
          "{n:'Tesla Model 3',k:'Berlina eléctrica',s:[84,96,78]},{n:'BYD Atto 3',k:'SUV eléctrico',s:[64,78,70]},"
          "{n:'SEAT Ibiza',k:'Utilitario',s:[62,60,86]},{n:'Fiat 500',k:'Urbano',s:[48,46,92]}")
MOTOS = ("{n:'Castrelos 1800',k:'Custom',s:[78,72,58]},{n:'Galiñeiro 1250',k:'Maxitrail',s:[82,80,80]},"
         "{n:'Atlántica 1800',k:'Gran turismo',s:[84,74,62]}")
CAMBIOS = [
    ("const C3=[coche,bouzas,spider,amg],M3=[moto,toralla,arenal],",
     "const C3=[coche,bouzas,spider,amg,yaris,z3,tesla,atto3,ibiza,fiat500],M3=[moto,toralla,arenal,custom,trail,tourer],"),
    # Bouzas 4x4 y Samil Spider rehechos por secciones con interior (bouzas2 y spider2, en coches_calle.js)
    ("const C3=[coche,bouzas,spider,amg,yaris,", "const C3=[coche,bouzas2,spider2,amg,yaris,"),
    # Tesla Model 3 nuevo (teslaM3, con tesla3.js)
    ("const C3=[coche,bouzas2,spider2,amg,yaris,z3,tesla,atto3,", "const C3=[coche,bouzas2,spider2,amg,yaris,z3,teslaM3,atto3,"),
    ("{n:'Mercedes-AMG GT',k:'Gran Turismo',s:[94,80,74]}],", "{n:'Mercedes-AMG GT',k:'Gran Turismo',s:[94,80,74]}," + COCHES + "],"),
    ("{n:'Arenal 125',k:'Scooter',s:[46,58,96]}],", "{n:'Arenal 125',k:'Scooter',s:[46,58,96]}," + MOTOS + "],"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'window.GTV_OF=function' not in s:
        print('sin vehículos oficiales', f); continue
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        assert s.count('\nconst C3=[coche,bouzas,spider') == 1, f
        s = s.replace('\nconst C3=[coche,bouzas,spider', '\n' + JS + 'const C3=[coche,bouzas,spider', 1)
    for a, b in CAMBIOS:
        if b in s or a not in s: continue      # ya aplicado (o superado por un cambio posterior)
        assert s.count(a) == 1, (f, a[:60], s.count(a))
        s = s.replace(a, b)
    open(f, 'w', encoding='utf8').write(s); print('ok cochescalle', f)
