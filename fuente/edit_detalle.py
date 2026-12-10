# Look «sencillo pero detallado» de prueba (detalle.js), en las cuatro páginas del mundo abierto (index, webgl, indexm y gpu);
# va al final de todo. Solo actúa con ?detalle=1 en la dirección (zona de prueba del puerto). Ver el comentario de detalle.js.
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'detalle.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Look sencillo pero detallado, prueba (detalle.js)'
FIN = '// ---------- fin de detalle.js\n'
HOOK = "try{pdrChk()}catch(e){console.warn('padredonrua',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado detalle', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{detChk()}catch(e){console.warn('detalle',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok detalle', f)
