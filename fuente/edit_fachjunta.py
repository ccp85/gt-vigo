# Detalles de fachada: juntar los trozos que caen en la misma cuadrícula (ver fachjunta.js). Va al final de todo, en las
# siete páginas. Volver a ejecutarlo no cambia nada.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
JS = open(os.path.join(D, 'fachjunta.js'), encoding='utf8').read().strip()
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
A = "window.__fachG=()=>FACH;"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_fachjunta.py' in s:
        print('ya estaba', f); continue
    assert s.count(A) == 1, f
    s = s.replace(A, A + '\n' + JS)
    open(f, 'w', encoding='utf8').write(s); print('fachjunta', f)
