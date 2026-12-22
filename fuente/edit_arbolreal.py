# Árboles realistas (arbolreal.js) en las siete páginas; va al final de todo, después de edit_eucalipto.py. Repetible: si ya está, solo cambia el bloque.
# Necesita arbol_color.jpg y arbol_alfa.png en la raíz (herramientas/arboles_atlas.py y después herramientas/arboles_impostor.py).
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'arbolreal.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- árboles realistas (arbolreal.js)';FIN='// ---------- fin de arbolreal.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado arbolreal',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function lodArb(t){const m=t.m;const hi=m.userData.hi??(m.userData.hi=m.geometry);","function lodArb(t){const m=t.m;const hi=m.userData.hi??(m.userData.hi=m.geometry);if(ARR.ok&&arrLod(t))return;")
    r("// isletas con monumento propio: ahí no se plantan los árboles genéricos",JS+"// isletas con monumento propio: ahí no se plantan los árboles genéricos")
    r("if(recorteT>0&&!forzar)return;recorteT=.25;","if(recorteT>0&&!forzar)return;recorteT=.25;arrIni();queueMicrotask(arrCerca);")
    r("G.add(it,ic)","G.add(it,ic);arrPar(G,it,ic)",7)
    if 'function gpuArbol(m){' in s:
        r(" m.positionNode=p.add(off.mul(uOn));\n"," m.positionNode=p.add(off.mul(uOn));if(m.userData.arr){AV.n++;return}   // los realistas (arbolreal.js) llevan su propio color\n")
    open(f,'w',encoding='utf8').write(s);print('ok arbolreal',f)
