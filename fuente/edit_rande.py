# Ponte de Rande con detalle (rande.js), en las siete páginas; va al final de la cadena, después de edit_morrazo.py.
# Cabeceros metálicos de la ampliación con balizas rojas que parpadean, la segunda familia de tirantes hasta los tableros
# laterales, celosía Warren en sus bordes, fustes con juntas de encofrado y pedestal, encepados en el agua y la pila que
# faltaba en el lado de Domaio. Datos: herramientas/rande_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'rande.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Ponte de Rande con detalle (rande.js)'
FIN='// ---------- fin de rande.js\n'
VJ="j.arboles=j.arboles.filter(a=>{const r=(a[6]===1"
NV="j.arboles=j.arboles.filter(a=>{if(a[7]==='R')return true;/*enCalleR*/const r=(a[6]===1"
for f in FILES:
    s=open(f,encoding='utf8').read()
    # los árboles de rande_monte_hornear.py (8.º valor 'R') van sobre lo que el mapa creía calzada: no se filtran
    if 'enCalleR' not in s:
        assert s.count(VJ)==1,(f,s.count(VJ));s=s.replace(VJ,NV);open(f,'w',encoding='utf8').write(s)
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado rande',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{morChk()}catch(e){console.warn('morrazo',e)}","try{morChk()}catch(e){console.warn('morrazo',e)}try{rndChk()}catch(e){console.warn('rande',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok rande',f)
