# Cortinas de luz doradas en la fachada de El Corte Inglés (corteluces.js), en las siete páginas; va al final de la cadena, después
# de edit_lucesvillancico.py (usa sus utilidades y las de corteingles.js). Repetible: si ya está, solo cambia el bloque.
# ?corteluces=0 las quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'corteluces.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- cortinas de luz de El Corte Inglés (corteluces.js)'
FIN = '// ---------- fin de corteluces.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        r('try{lvnCrea(objs)}', "try{cliCrea(objs)}catch(e){console.error('corteluces',e)}try{lvnCrea(objs)}")
        r('try{lvnTick(dt)}', 'try{cliTick(dt)}catch(e){if(!window.__cliErr){window.__cliErr=1;console.error(e)}}try{lvnTick(dt)}')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok corteluces', f)
