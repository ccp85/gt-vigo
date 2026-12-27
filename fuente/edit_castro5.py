# Monte do Castro, segunda vuelta (castro5.js), en las siete páginas; va al final de la cadena. Se puede repetir.
# Antes: python3 fuente/edit_arbolreal.py (la especie «ce», cedro). Datos en la raíz: castro_monte.json y castro_suelo.png
# (herramientas/castro5_hornear.py). ?castro5=0 o window.__C5_OFF=true lo quitan; estado en window.__C5.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'castro5.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monte do Castro, segunda vuelta (castro5.js)';FIN='// ---------- fin de castro5.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado castro5',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{c4Chk()}catch(e){console.warn('castro4',e)}","try{c4Chk()}catch(e){console.warn('castro4',e)}try{c5Chk()}catch(e){console.warn('castro5',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok castro5',f)
