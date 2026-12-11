# Muelles del Areal y del Transversal con detalle (areal.js), en las siete páginas; va justo después de edit_vilaboa.py.
# Cantiles con norays y defensas, vía del puerto, grúas móviles, dos buques atracados, carga general y torres de luz.
# Datos: herramientas/areal_hornear.py (sale areal_datos.json, que se mete aquí en la línea "const ARD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','areal_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'areal.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__AREAL_DATOS__',DAT)
INI='// ---------- Muelles del Areal y del Transversal con detalle (areal.js)'
FIN='// ---------- fin de areal.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado areal',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{vbChk()}catch(e){console.warn('vilaboa',e)}","try{vbChk()}catch(e){console.warn('vilaboa',e)}try{arChk()}catch(e){console.warn('areal',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok areal',f)
