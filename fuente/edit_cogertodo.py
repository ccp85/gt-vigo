# Coger todos los coches (también los aparcados), barcos y motos de agua (cogertodo.js), en las siete páginas; va al final de todo.
# Antes hay que pasar edit_aparcados.py, edit_barcosj.py, edit_calzoa.py, edit_guixar.py y edit_motosria.py (sus módulos llevan
# lo que este necesita). Volver a ejecutarlo actualiza el bloque y no repite los cambios.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'indexm.html', 'webgl.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
JS = open(os.path.join(D, 'cogertodo.js'), encoding='utf8').read().strip('\n') + '\n'
INI = '// ---------- coger todos los coches, barcos y motos de agua (cogertodo.js)'
FIN = '// ---------- fin de cogertodo.js\n'
o_ = "  {const o_=typeof bcjBusca==='function'?bcjBusca():null;if(o_&&(!objetivo||o_.d<bd))objetivo=o_}"
CAMBIOS = [
 # a pie: el coche aparcado más cercano compite con los demás vehículos
 (o_, "  {const q_=typeof cgtCoche==='function'?cgtCoche():null;if(q_&&(!objetivo||q_.d<bd)){bd=q_.d;objetivo=q_}}\n" + o_),
 (" if(objetivo.k==='traf'){", " if(objetivo.k==='apc'){cgtSubeCoche(objetivo);return}\n if(objetivo.k==='traf'){"),
 # nadando o en el agua: el aviso se puede tocar y el botón dice «Subir»
 ("MODO==='pie'&&(objetivo||palasCerca())", "(MODO==='pie'||(objetivo&&objetivo.k==='barco'))&&(objetivo||palasCerca())"),
 ("MODO==='pie'?(objetivo?'Subir':'—'):'Bajar'", "MODO==='pie'?(objetivo?'Subir':'—'):objetivo&&objetivo.k==='barco'?'Subir':'Bajar'"),
 # cascos de vigo_extras.json
 ("trocear(qm2Filtra(j.cascos),HULL", "trocear(window.__CASCOS=qm2Filtra(j.cascos),HULL"),
 # portacontenedores de Guixar: dónde está y cuánto mide
 ("   GX.barco=1}}", "   GX.barco={x:q0[0],y:q0[1],a:ryS,L:Lh,B:Bh,h:yA+m(44)}}}"),
 # motos del pontón de las carreras (solo en las páginas con motosria.js)
 ("m.rotation.y=-Math.PI/2;if(i)m.traverse", "m.rotation.y=-Math.PI/2;m.name='moto_ponton';m.traverse(q=>{q.userData.noLote=true});if(i)m.traverse"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    for a, b in CAMBIOS:
        if b in s:
            continue
        if 'moto_ponton' in b and 'fin de motosria.js' not in s and a not in s:
            continue
        assert s.count(a) == 1, (f, s.count(a), a[:80])
        s = s.replace(a, b)
    if INI in s:
        i = s.index(INI); j = s.index(FIN) + len(FIN); s = s[:i] + JS + s[j:]
    else:
        assert s.count('function subePaso(){') == 1, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok cogertodo', f)
