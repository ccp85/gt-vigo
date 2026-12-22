# Barrio de Coia (coiabarrio.js, con los colores y árboles de herramientas/coiabarrio_color.json dentro), en las siete páginas; va
# después de edit_coia.py, edit_balaidos.py y edit_plazaespana.py. Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'coiabarrio.js'), encoding='utf8').read().strip('\n') + '\n'
JS = JS.replace('/*DATOS*/null', open(os.path.join(D, 'herramientas', 'coiabarrio_color.json'), encoding='utf8').read())
INI = '// ---------- Barrio de Coia (coiabarrio.js)'
FIN = '// ---------- fin de coiabarrio.js\n'
CAMBIOS = [
    # color de cada edificio, el primero de la cadena de subeMalla
    ("{const pe=pesColor(gx,gz);if(pe){", "{const cb=cbiColor(gx,gz);if(cb){zc.set(c,cb);continue}}{const pe=pesColor(gx,gz);if(pe){"),
    # césped y árboles al azar de coiaCrea: ahora los reales
    ("for(let i=Math.floor(COIA.X0/st);i<COIA.X1/st;i++)", "if(!CBI.off)cbiVerde(TR);else for(let i=Math.floor(COIA.X0/st);i<COIA.X1/st;i++)"),
]
HOOK = "try{bldChk()}catch(e){console.warn('balaidos',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado coiabarrio', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    s = s.replace(HOOK, HOOK + "try{cbiChk()}catch(e){console.warn('coiabarrio',e)}")
    for a, b in CAMBIOS:
        assert s.count(a) == 1, (f, s.count(a), a[:60])
        s = s.replace(a, b)
    assert s.count('function subePaso(){') == 1, f
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok coiabarrio', f)
