# Serra do Galiñeiro (galineiro.js), en las siete páginas; va al final de la cadena, después de edit_zamans.py (usa albSuelo de montealba.js,
# tzMonta/tzCede y arbPon). Datos: galineiro_detalle.json, galineiro_malla.bin, galineiro_suelo.png y vincios_inst.json
# (herramientas/galineiro_hornear.py). Repetible: si ya está, solo cambia el bloque de galineiro.js. ?galineiro=0 compara.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
L = lambda n: open(os.path.join(D, n), encoding='utf8').read()
JS = L('galineiro.js').strip('\n') + '\n'
a = L('montealba.js'); r = a[a.index('function albSuelo(m,D'):a.index('function albChk(')]
for x, y in (('albSuelo', 'glnSuelo'), ('ALB.tx', 'GLN.tx'), ('montealba_suelo.png', 'galineiro_suelo.png'), ('userData.albs', 'userData.glns'), ('uAl', 'uGl'), ('vWal', 'vWgl'), ('hAl', 'hGl'), ('nAl', 'nGl'), ("'|albs'", "'|glns'"), ('g_albs', 'g_glns'), ('montealba gpu', 'galineiro gpu')): r = r.replace(x, y)
# el valle de la autovía (al noroeste) queda fuera
for x, y in (('float bo=min(e.x,e.y);', 'float bo=min(min(e.x,e.y),(q.y-(95.8-.83*(q.x-84.))-.3)*.8);'), ('bo=min(e.x,e.y),mk=texture(', 'bo=min(min(e.x,e.y),q.y.sub(q.x.sub(84).mul(-.83).add(95.8)).sub(.3).mul(.8)),mk=texture(')):
    assert r.count(x) == 1, x; r = r.replace(x, y)
# en la tierra de las aldeas de Chenlo (chenlo.js) manda el suelo de sus parcelas (lu=1.001: el terreno de siempre, no la malla nueva)
for x, y in (('if(bo>0.){vec3 mk=', 'if(uGlL>1.0005&&uGlL<1.01){vec2 k=min(q-vec2(101.5,93.5),vec2(118.6,111.3)-q);bo=min(bo,.3-min(k.x,k.y));}if(bo>0.){vec3 mk='),
             (',mk=texture(tx,a.div(vec2(R[2],R[3])));', ',ka=min(q.sub(vec2(101.5,93.5)),vec2(118.6,111.3).sub(q)),b2=lu===1.001?min(bo,min(ka.x,ka.y).mul(-1).add(.3)):bo,mk=texture(tx,a.div(vec2(R[2],R[3])));'), ('const k=smoothstep(0,.55,bo.sub(', 'const k=smoothstep(0,.55,b2.sub(')):
    assert r.count(x) == 1, x; r = r.replace(x, y)
# de cerca: gran en la roca, más parda, y la flor del toxo en puntos pequeños
for x, y in (('step(.80,nGl(q*95.+3.))', 'step(.86,nGl(q*520.+3.))'), ('mix(vec3(.250,.235,.205),vec3(.430,.410,.370)', 'mix(vec3(.190,.176,.150),vec3(.335,.314,.272)'),
             ('vec3 c=pin;', '{float gr=nGl(q*70.)*.30+nGl(q*165.)*.30+nGl(q*390.)*.22+nGl(q*900.)*.18;roc*=mix(1.,.42+1.16*smoothstep(.12,.88,gr),ce);roc=mix(roc,vec3(.300,.285,.190),smoothstep(.70,.86,nGl(q*230.+5.))*.30*ce);}vec3 c=pin;')):
    assert x in r, x; r = r.replace(x, y)
JS = JS.replace('/*__GLNSUELO__*/', r.rstrip())
INI = '// ---------- Serra do Galiñeiro: relevo, lousas, merendeiro, cume, petróglifos e cabalos (galineiro.js)'
FIN = '// ---------- fin de galineiro.js\n'
for f in FILES:
    s = open(f, encoding='utf8', newline='').read()
    if INI in s:
        i = s.index(INI); e = s.index(FIN) + len(FIN); s = s[:i] + JS + s[e:]
    else:
        assert s.count('function subePaso(){') == 1 and '// ---------- fin de zamans.js' in s, f
        s = s.replace('function subePaso(){', JS + 'function subePaso(){')
    open(f, 'w', encoding='utf8', newline='').write(s); print('ok galineiro', f)
