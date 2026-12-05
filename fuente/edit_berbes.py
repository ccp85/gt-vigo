# O Berbés (berbes.js), en las siete páginas; va al final de la cadena, después de edit_casco.py.
# Soportais de la Ribeira do Berbés con piso volado y tejado, ribeira enlosada con farolas, bancos y árboles,
# dornas varadas, redes, cajas y terrazas; Praza do Berbés con el cruceiro y el monumento ao pescador.
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'berbes.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- O Berbés (berbes.js)'
FIN = '// ---------- fin de berbes.js\n'
HOOK = "try{cvChk()}catch(e){console.warn('casco',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado berbes', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{bbChk()}catch(e){console.warn('berbes',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok berbes', f)
