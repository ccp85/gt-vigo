# Xunqueira do Lagares (xunqueira.js), en las siete páginas; va al final de la cadena, después de edit_ribeira.py, edit_citroen.py y edit_sendafotos.py.
# Lee xunqueira.json y xunqueira_suelo.png (herramientas/xunqueira_hornear.py). En coruxo.js ya está el hueco para ella (xqDen). Repetible. ?xunqueira=0 compara.
import sys,os,json
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'xunqueira.js'),encoding='utf8').read().strip('\n')+'\n';M='/*__XQ_C__*/[]';assert JS.count(M)==1
JS=JS.replace(M,json.dumps(json.load(open('xunqueira.json'))['c'],separators=(',',':')))
INI='// ---------- Xunqueira do Lagares: marisma, canales, juncos y aves (xunqueira.js)';FIN='// ---------- fin de xunqueira.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);e=s.index(FIN)+len(FIN);s=s[:a]+JS+s[e:]
    else:
        assert s.count('function subePaso(){')==1,f;s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8',newline='').write(s);print('ok xunqueira',f)
