# Zona hueco1 con detalle (hueco1.js), en las siete páginas; va justo después de edit_lavadores.py.
# Muros de granito, postes de la luz con tendido y farolas, cruceiros y hórreos, sacados de las mallas de la zona (no tiene calles con nombre).
# Datos: herramientas/hueco1_hornear.py (sale hueco1_datos.json, que se mete aquí en la línea "const H1D=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','hueco1_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'hueco1.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__HUECO1_DATOS__',DAT)
INI='// ---------- Zona hueco1 con detalle (hueco1.js)'
FIN='// ---------- fin de hueco1.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado hueco1',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{lvChk()}catch(e){console.warn('lavadores',e)}","try{lvChk()}catch(e){console.warn('lavadores',e)}try{h1Chk()}catch(e){console.warn('hueco1',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok hueco1',f)
