# Vista interior con más detalle (cabina.js, 2.ª pasada), en las siete páginas; va después de edit_cabestilo.py.
# Cambia el bloque de cabina.js que ya está en cada página (desde su cabecera hasta el bloque de cabestilo.js) por el de ahora:
# salpicadero con piel granulada, ranuras de la luneta, tapa del airbag, botones de arranque y de emergencia, limpiaparabrisas,
# viseras con espejo, plafón, altavoces de los pilares, mandos en el volante, luz ambiente de noche, combustible, temperatura y
# cuentakilómetros en el cuadro, y colores propios de los coches del tráfico (taxi, policía, deportivo, furgoneta, pickup...).
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'cabina.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- vista interior del coche (edit_cabina.py)'
SIG = '// ---------- interior propio de cada coche oficial'
assert JS.startswith(INI) and '</script' not in JS
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI not in s: print('sin vista interior', f); continue
    a = s.index(INI); b = s.find(SIG, a)
    if b < 0: b = s.index('\nfunction camCambia(', a) + 1
    s = s[:a] + JS + s[b:]
    open(f, 'w', encoding='utf8').write(s); print('ok cabina2', f)
