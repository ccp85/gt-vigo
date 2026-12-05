# Navia con detalle (navia.js), en las siete páginas; va al final de la cadena, justo después de edit_matama.py.
# Ampliación de San Paio de Navia a finales de 2026: bloques nuevos de vivienda protegida, manzanas en obra con su grúa,
# solares a la espera, parque central y ramblas, parque infantil del faro y carballeiras.
# Datos: herramientas/navia_hornear.py (sale navia_datos.json, que se mete aquí en la línea "const NVD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','navia_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'navia.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__NAVIA_DATOS__',DAT)
INI='// ---------- Navia con detalle (navia.js)'
FIN='// ---------- fin de navia.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado navia',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{mtChk()}catch(e){console.warn('matama',e)}","try{mtChk()}catch(e){console.warn('matama',e)}try{nvChk()}catch(e){console.warn('navia',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok navia',f)
