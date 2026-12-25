# Luces de villancico en las calles principales (lucesvillancico.js), en las siete páginas; va al final de la cadena, después de
# edit_ciesmarket.py. Entran con los adornos de Navidad (navMundo) y participan en la misión «Encendido de luces».
# Repetible: si ya está, solo cambia el bloque. ?villancico=0 las quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'lucesvillancico.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- luces de villancico colgadas de las calles (lucesvillancico.js)'
FIN = '// ---------- fin de lucesvillancico.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    def r(a, b):
        global s
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN); s = s[:a] + JS + s[b:]
    else:
        r('function subePaso(){', JS + 'function subePaso(){')
        r('function navMundo(objs){NAV.on=true;NAV.refl=[];', "function navMundo(objs){NAV.on=true;NAV.refl=[];try{lvnCrea(objs)}catch(e){console.error('villancico',e)}")
        r('try{cmkTick(dt)}catch(e){}', 'try{cmkTick(dt)}catch(e){}try{lvnTick(dt)}catch(e){if(!window.__lvnErr){window.__lvnErr=1;console.error(e)}}')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok lucesvillancico', f)
