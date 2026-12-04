# Monte do Castro, zona 2 (castro2.js), en las siete páginas; va al final de la cadena, después de edit_castro1.py.
# Ladera norte: plaza de los Galeones de Rande con las tres anclas, estanque y cañones; escalinata y Miradoiro das
# Áncoras; Cruz do Castro; Curros Enríquez; Encoro da Paisana; setos; sendas, escaleras y el bosque de la ladera.
# Quita el mirador redondo con anclas de castro.js (las anclas van ahora en su plaza). Datos: herramientas/castro2_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'castro2.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monte do Castro, zona 2 (castro2.js)'
FIN='// ---------- fin de castro2.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado castro2',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("{const mx=85.82,my=25.31,z=gy(mx,my);","if(0){const mx=85.82,my=25.31,z=gy(mx,my);")
    r("try{c1Chk()}catch(e){console.warn('castro1',e)}","try{c1Chk()}catch(e){console.warn('castro1',e)}try{c2Chk()}catch(e){console.warn('castro2',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok castro2',f)
