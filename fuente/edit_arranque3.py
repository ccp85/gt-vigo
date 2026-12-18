# Tejados del centro y de la Gran Vía (tcCrea, gvTejados) se montan "a pasos", pero cada paso duraba la cuarta parte del
# tiempo entre pasos, hasta 80 ms: con la imagen ya lenta al arrancar, los pasos crecían y la frenaban más (medido en un PC
# con NVIDIA: 4 s de bloqueos en los primeros 30 s de conducir). Conduciendo en el ordenador, cada paso dura como mucho
# 6 ms (en la maqueta y en el móvil sigue como antes). Va al final de todo, en las siete páginas; volver a ejecutarlo no
# cambia nada.
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
A = "const bud=Math.min(80,Math.max(8,gap*.25));"
B = "const bud=driving&&!window.LITE?6:Math.min(80,Math.max(8,gap*.25));/*edit_arranque3.py*/"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_arranque3.py' in s:
        print('ya estaba', f); continue
    n = s.count(A)
    s = s.replace(A, B)
    open(f, 'w', encoding='utf8').write(s); print('arranque3', f, n)
