# Puente y desembocadura del Lagares, y arena de A Calzoa (calzoario.js), en las siete páginas; va después de edit_calzoa.py y
# edit_coruxo.py. Lee calzoario.json (herramientas/calzoario_hornear.py). Repetible. ?calzoario=0 compara.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'calzoario.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- puente y desembocadura del Lagares, y arena de A Calzoa (calzoario.js)';FIN='// ---------- fin de calzoario.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1,f;s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8').write(s);print('ok calzoario',f)
