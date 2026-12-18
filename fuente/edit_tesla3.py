# Tesla Model 3 nuevo (tesla3.js y tesla_juego.js), en las siete páginas; va al final de la cadena, después de edit_cochescalle.py.
#  - tesla3.js va al principio del script de los vehículos oficiales (gtvOficiales): window.GTV_TESLA(THREE) con crearTeslaModel3,
#    actualizarTeslaModel3, disposeTeslaModel3, setDetailLOD y teslaFov. coches_calle.js lo usa como sexto coche (teslaM3).
#  - en las páginas con juego (index, indexm, webgl y gpu): el Tesla no se aplana; tesla_juego.js lo mueve cada fotograma
#    y le da su propia vista interior.
# Volver a ejecutarlo actualiza los bloques.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
def bloque(n, ini, fin):
    js = open(os.path.join(D, n), encoding='utf8').read().strip('\n') + '\n'
    assert js.startswith(ini) and js.endswith(fin) and '</script' not in js, n
    return js
T_INI = '// ---------- Tesla Model 3 de GT Vigo (tesla3.js'; T_FIN = '// ---------- fin de tesla3.js\n'
J_INI = '// ---------- Tesla Model 3 vivo en el juego (tesla_juego.js'; J_FIN = '// ---------- fin de tesla_juego.js\n'
TJS = bloque('tesla3.js', T_INI, T_FIN); JJS = bloque('tesla_juego.js', J_INI, J_FIN)
OFJ_A = "const g=plano(F.coche(i,{piloto:true}),.038,0,[i===1?.1:.09,.18],h);"
OFJ_B = "const m0=F.coche(i,{piloto:true});if(m0.userData.tesla)return teslaJuego(m0,i);const g=plano(m0,.038,0,[i===1?.1:.09,.18],h);"
def pon(s, ini, fin, js, ancla, f):
    if ini in s:
        a = s.index(ini); b = s.index(fin, a) + len(fin); return s[:a] + js + s[b:]
    assert s.count(ancla) == 1, (f, ancla[:40]); return s.replace(ancla, ancla + js, 1)
for f in FILES:
    s = open(f, encoding='utf8').read()
    if '<script id="gtvOficiales">' not in s: print('sin vehículos oficiales', f); continue
    s = pon(s, T_INI, T_FIN, TJS, '<script id="gtvOficiales">\n', f)
    if 'const OFJ=(()=>{' in s:
        if OFJ_B not in s:
            assert s.count(OFJ_A) == 1, f; s = s.replace(OFJ_A, OFJ_B)
        s = pon(s, J_INI, J_FIN, JJS, '// fin vehiculos oficiales\n', f)
    open(f, 'w', encoding='utf8').write(s); print('ok tesla3', f)
