# Rúa Padre Don Rúa (padredonrua.js), en las siete páginas; va al final de la cadena, después de edit_berbes.py.
# Calzada de un carril con aparcamiento, aceras de granito, fotinias, farolas, pilonas, contenedores y jardineras;
# fachadas de la calle según Street View (pieles delante de los bloques del catastro). Ver el comentario de padredonrua.js.
# Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'padredonrua.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Rúa Padre Don Rúa (padredonrua.js)'
FIN = '// ---------- fin de padredonrua.js\n'
HOOK = "try{bbChk()}catch(e){console.warn('berbes',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado padredonrua', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{pdrChk()}catch(e){console.warn('padredonrua',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok padredonrua', f)
