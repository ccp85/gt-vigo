# Casco Vello paseable (cascopaso.js), en las siete páginas; va después de edit_concatedral.py. Volver a ejecutarlo actualiza el bloque.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'cascopaso.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- Casco Vello paseable (cascopaso.js)'
FIN = '// ---------- fin de cascopaso.js\n'
HOOK = "try{ccvChk()}catch(e){console.warn('concatedral',e)}"
# choque del jugador: dentro de la zona decide la rejilla fina, sea cual sea la celda del mapa
A = "return t===0||(t===3&&edifReal(x,y))||t===-1||t===6||(RR&&REP.cerrado&&!repLibre(x,y))});"
A2 = "const qf=CPS.en(x,y);return t===0||(qf===undefined?t===3&&edifReal(x,y):qf)||t===-1||t===6||(RR&&REP.cerrado&&!repLibre(x,y))});"
# cámara: que no se pegue a la espalda por una celda de edificio que en la calle no existe
B = "if(t_===3||t_===6||t_===-1){dd=Math.max(PIE"
B2 = "const qf=CPS.en(P.x-dx*s_,P.y-dz*s_);if((qf===undefined?t_===3:qf)||t_===6||t_===-1){dd=Math.max(PIE"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if INI in s:
        a = s.index(INI); b = s.index(FIN) + len(FIN)
        s = s[:a] + JS + s[b:]; open(f, 'w', encoding='utf8').write(s); print('actualizado cascopaso', f); continue
    for q in (HOOK, A, B, 'function subePaso(){'):
        assert s.count(q) == 1, (f, s.count(q), q[:60])
    s = s.replace(HOOK, HOOK + "try{cpsChk()}catch(e){console.warn('cascopaso',e)}").replace(A, A2).replace(B, B2)
    s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8').write(s); print('ok cascopaso', f)
