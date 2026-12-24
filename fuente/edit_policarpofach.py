# Policarpo Sanz, fachadas una a una (policarpofach.js), en las siete páginas; va al final de la cadena, después de edit_urzaizcolon.py
# (usa su tramo PS) y edit_edificios.py (EDF.mHueco). Repetible: si ya está, solo cambia el bloque. ?policarpofach=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'policarpofach.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Policarpo Sanz, fachadas una a una (policarpofach.js)'
FIN = '// ---------- fin de policarpofach.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
    # recorte de lo que tapa el coche: más estrecho, para que no se borren los árboles de la acera al pasar (motor clásico)
    v = 'if(t<.96&&d<.07+.16*t)discard;'
    if v in s: r(v, 'if(t<.96&&d<.04+.045*t)discard;')
    # luces de los arcos del encendido de Navidad: quemaban la imagen al pasar por debajo (paredes a 15 m)
    v = 'l.intensity=(1.1+2.2*Math.max(0,1-a.t*.7))'
    if v in s: r(v, 'l.intensity=(.24+.62*Math.max(0,1-a.t*.7))')
    open(f, 'w', encoding='utf8').write(s); print('ok policarpofach', f)
