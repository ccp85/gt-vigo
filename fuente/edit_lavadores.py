# Lavadores y Bembrive con detalle (lavadores.js), en las siete páginas; va al final de la cadena, justo después de edit_redondo.py.
# Igrexa de Santiago de Bembrive con su adro y el cemiterio, Igrexa de Santa Cristina de Lavadores con torre, pórtico de triple
# arcada, el Cristo do Calvario y el atrio, arranque de la Senda da Auga, muros de granito, postes de la luz con tendido,
# cruceiros y hórreos por la parroquia rural.
# Datos: herramientas/lavadores_hornear.py (sale lavadores_datos.json, que se mete aquí en la línea "const LVD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','lavadores_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'lavadores.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__LAVADORES_DATOS__',DAT)
INI='// ---------- Lavadores y Bembrive con detalle (lavadores.js)'
FIN='// ---------- fin de lavadores.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado lavadores',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{rdChk()}catch(e){console.warn('redondo',e)}","try{rdChk()}catch(e){console.warn('redondo',e)}try{lvChk()}catch(e){console.warn('lavadores',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok lavadores',f)
