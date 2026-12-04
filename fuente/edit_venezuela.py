# Fachadas reales de la Rúa de Venezuela (venezuela.js), en las siete páginas; va al final de la cadena.
# Colores sacados de Street View edificio a edificio; se cuelgan del mismo sitio que los de Gran Vía (subeMalla), antes que ellos.
# Repetible: si ya está, solo cambia el bloque de venezuela.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'venezuela.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Fachadas reales de la Rúa de Venezuela (venezuela.js)'
FIN='// ---------- fin de venezuela.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado venezuela',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("if(gvCorr(gx,gz)){const rv=gvColor(gx,gz);if(rv){zc.set(c,rv);continue}}",
      "{const vz=vzColor(gx,gz);if(vz){zc.set(c,vz);continue}}if(gvCorr(gx,gz)){const rv=gvColor(gx,gz);if(rv){zc.set(c,rv);continue}}")
    r("// ---------- fin de granvia.js\n","// ---------- fin de granvia.js\n"+JS)
    open(f,'w',encoding='utf8').write(s);print('ok venezuela',f)
