# Illas Cíes con detalle (cies.js + cies_detalle.json), en las siete páginas; va al final de la cadena, después de edit_matama.py (o de edit_castro3.py).
# Suelo de monte (pinar al este; toxo, xesta y granito al oeste), playas de la cara este con el arenal y las dunas de
# Rodas, O Paredón, Faro de Cíes con su haz de noche, faros de A Porta, O Peito y Bicos, Pedra da Campá, observatorio de
# aves, Silla da Raíña, las cuatro rutas en sauló, camping, bolos, toxo y gaviotas. El arbolado nuevo va en
# cies_inst.json. Segunda pasada: suelo dibujado, playas, bolos, pinar y edificios (cies2_detalle.json, cies_suelo.jpg y
# cies_grano.jpg). Datos: herramientas/cies_hornear.py y después herramientas/cies2_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'cies.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Illas Cíes con detalle (cies.js)'
FIN='// ---------- fin de cies.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado cies',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    H="try{mtChk()}catch(e){console.warn('matama',e)}" if "try{mtChk()}catch(e){console.warn('matama',e)}" in s else "try{c3Chk()}catch(e){console.warn('castro3',e)}"
    r(H,H+"try{ciesChk()}catch(e){console.warn('cies',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok cies',f)
