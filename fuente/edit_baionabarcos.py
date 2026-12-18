# Baiona: barcos (baionabarcos.js + baiona_barcos.json), en las siete páginas; va justo después de baiona2.js.
# Veleros y yates amarrados en los pantalanes de los portos deportivos y barcas de pescadores, planeadoras, yates y
# veleros fondeados frente al paseo. Datos: herramientas/baiona_barcos_hornear.py.
# Repetible: si ya está, solo se cambia el bloque de baionabarcos.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'baionabarcos.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Baiona: barcos en los portos y fondeados frente al paseo (baionabarcos.js)'
FIN='// ---------- fin de baionabarcos.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado baionabarcos',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{byn2Chk()}catch(e){console.warn('baiona2',e)}","try{byn2Chk()}catch(e){console.warn('baiona2',e)}try{bbaChk()}catch(e){console.warn('baionabarcos',e)}")
    r("// ---------- fin de baiona2.js\n","// ---------- fin de baiona2.js\n"+JS)
    open(f,'w',encoding='utf8').write(s);print('ok baionabarcos',f)
