# Cíes Market en la Alameda (ciesmarket.js), en las siete páginas; va al final de la cadena, después de edit_alameda.py (parque, alaY y
# utilidades alaB, alaC...). Entra con los adornos de Navidad (navMundo) en lugar de las casetas sencillas de antes.
# Repetible: si ya está, solo cambia el bloque. ?ciesmarket=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'ciesmarket.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Cíes Market en la Alameda (ciesmarket.js)'
FIN = '// ---------- fin de ciesmarket.js\n'
for f in FILES:
    s = open(f, encoding='utf8').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        m = '// mercado de la Alameda (Praza de Compostela)\n'
        assert s.count(m) == 1, f
        i = s.index(m) + len(m); j = s.index('\n', i); assert 'let n_=0;for(' in s[i:j], f
        s = s[:i] + '  cmkMonta(pon);' + s[j:]
        r('if(NAV.noria){NAV.noria.rueda.rotation.z+=dt*.16', 'try{cmkTick(dt)}catch(e){}if(NAV.noria){NAV.noria.rueda.rotation.z+=dt*.16')
    open(f, 'w', encoding='utf8').write(s); print('ok ciesmarket', f)
