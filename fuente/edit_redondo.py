# Rúa do Redondo con detalle (redondo.js), en las siete páginas; va al final de la cadena, justo después de edit_bouzas.py.
# Tendido de postes con farolas y cables, ramales de hormigón hacia Gran Lar y pista de tierra, tapas, espejos, contenedores,
# señales, portales y cipreses. Las parcelas de la calle van con bouzas.js (zona 'samil', samil_jardin.json y samil_suelo.png).
# Datos: herramientas/redondo_hornear.py (sale redondo_datos.json, que se mete aquí en la línea "const RDD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','redondo_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'redondo.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__REDONDO_DATOS__',DAT)
INI='// ---------- Rúa do Redondo con detalle (redondo.js)'
FIN='// ---------- fin de redondo.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado redondo',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{bzChk()}catch(e){console.warn('bouzas',e)}","try{bzChk()}catch(e){console.warn('bouzas',e)}try{rdChk()}catch(e){console.warn('redondo',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok redondo',f)
