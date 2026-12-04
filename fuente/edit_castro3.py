# Monte do Castro, zona 3 (castro3.js), en las siete páginas; va al final de la cadena, después de edit_castro2.py.
# Ladera oeste: el Castro de Vigo en su recinto real (valla, pasarela, cimientos excavados y las tres construcciones
# reconstruidas), el miradoiro de Martín Códax, sendas, escaleras y el bosque. Quita el poblado de castro.js, que
# estaba al norte de la fortaleza. Datos: herramientas/castro3_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'castro3.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monte do Castro, zona 3 (castro3.js)'
FIN='// ---------- fin de castro3.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado castro3',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("{const C=hueco(85.7,26.55,.6,.17)||hueco(85.3,28.2,.5,.17);","if(0){const C=hueco(85.7,26.55,.6,.17)||hueco(85.3,28.2,.5,.17);")
    r("try{c2Chk()}catch(e){console.warn('castro2',e)}","try{c2Chk()}catch(e){console.warn('castro2',e)}try{c3Chk()}catch(e){console.warn('castro3',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok castro3',f)
