# Pazo Quiñones de León (pazo.js), en las siete páginas; va después de edit_sansebastian.py (se engancha justo
# detrás de ssChk). Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'pazo.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Pazo Quiñones de León (pazo.js)'
FIN = '// ---------- fin de pazo.js\n'
HOOK = "try{ssChk()}catch(e){console.warn('sansebastian',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado pazo', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{pazChk()}catch(e){console.warn('pazo',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok pazo', f)
