# Vilaboa con detalle (vilaboa.js), en las siete páginas; va justo después de edit_guixar.py. Cuelga de la zona rande.
# Iglesias de Santo Adrán y Santa Cristina de Cobres, paneira de la reitoral, muros, postes, cruceiros y hórreos.
# Datos: herramientas/vilaboa_hornear.py (sale vilaboa_datos.json, que se mete aquí en la línea "const VBD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','vilaboa_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'vilaboa.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__VILABOA_DATOS__',DAT)
INI='// ---------- Vilaboa con detalle (vilaboa.js)'
FIN='// ---------- fin de vilaboa.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado vilaboa',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{gxChk()}catch(e){console.warn('guixar',e)}","try{gxChk()}catch(e){console.warn('guixar',e)}try{vbChk()}catch(e){console.warn('vilaboa',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok vilaboa',f)
