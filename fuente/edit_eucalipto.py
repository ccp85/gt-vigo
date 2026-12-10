# Eucalipto con modelo propio (eucalipto.js) para los árboles de *_inst.json con a[6]===2: el eucaliptal de Monteferro (Nigrán),
# copa fina y altura media, mezclado con el pinar (los datos, en baiona_inst.json con herramientas/nigran_hornear.py).
# Va al final de la cadena, en las siete páginas. Repetible: si ya está, solo actualiza el bloque de eucalipto.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'eucalipto.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- eucalipto (eucalipto.js)'
FIN='// ---------- fin de eucalipto.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado eucalipto',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("const aC=j.arboles.filter(a=>a[6]!==1),aR=j.arboles.filter(a=>a[6]===1);",
      "const aC=j.arboles.filter(a=>a[6]!==1&&a[6]!==2),aR=j.arboles.filter(a=>a[6]===1),aE=j.arboles.filter(a=>a[6]===2);if(aE.length)eucaPlantar(aE,trozos,cols);")
    r("// isletas con monumento propio: ahí no se plantan los árboles genéricos",JS+"// isletas con monumento propio: ahí no se plantan los árboles genéricos")
    open(f,'w',encoding='utf8').write(s);print('ok eucalipto',f)
