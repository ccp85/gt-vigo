# Casco Vello de Vigo, segunda pasada (casco.js), en las siete páginas; va al final de la cadena, después de edit_pesquero.py.
# Enlosado de granito, fachadas vestidas a pie de calle (portales, tiendas con toldo y letrero, balcones con geranios,
# galerías, farolas de pared, murales y ropa tendida), casas torre de Ceta y Pazos Figueroa en la Praza de Almeida y la
# escalera de la Baixada á Fonte. Datos: herramientas/casco_hornear.py. Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'casco.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Casco Vello de Vigo, segunda pasada (casco.js)'
FIN = '// ---------- fin de casco.js\n'
HOOK = "try{ciesChk()}catch(e){console.warn('cies',e)}"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado casco', f); continue
    assert s.count(HOOK) == 1, (f, s.count(HOOK))
    assert s.count('function subePaso(){') == 1, f
    s = s.replace(HOOK, HOOK + "try{cvChk()}catch(e){console.warn('casco',e)}")
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok casco', f)
