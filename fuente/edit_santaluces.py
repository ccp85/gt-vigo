# Papá Noel gigante de luces en Policarpo Sanz (santaluces.js), en las siete páginas; va al final de la cadena, después de
# edit_plazasol.py. Repetible: si ya está, solo cambia el bloque. ?santa=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'santaluces.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Papá Noel gigante de luces en Policarpo Sanz (santaluces.js)'
FIN = '// ---------- fin de santaluces.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        r('try{lvnCrea(objs)}', "try{staCrea(objs)}catch(e){console.error('santaluces',e)}try{lvnCrea(objs)}")
        r('try{lvnTick(dt)}', 'try{staTick(dt)}catch(e){if(!window.__staErr){window.__staErr=1;console.error(e)}}try{lvnTick(dt)}')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok santaluces', f)
