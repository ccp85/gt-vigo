# Casa do Concello, Praza do Rei y Castelo de San Sebastián (sansebastian.js), en las siete páginas; va al final de la
# cadena, después de edit_camelias.py. Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'sansebastian.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Casa do Concello, Praza do Rei y Castelo de San Sebastián (sansebastian.js)'
FIN = '// ---------- fin de sansebastian.js\n'
HOOK = "try{cmlChk()}catch(e){console.warn('camelias',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado sansebastian', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{ssChk()}catch(e){console.warn('sansebastian',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok sansebastian', f)
