# Iglesias de Coruxo y Saiáns (iglesias_so.js), en las siete páginas; va justo después de edit_hueco1.py.
# San Salvador de Coruxo (zona samil) y San Xurxo de Saiáns (zona baiona), con su atrio.
# Datos: herramientas/iglesias_so_datos.json (se mete aquí en la línea "const IGD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','iglesias_so_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'iglesias_so.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__IGLESIAS_SO_DATOS__',DAT)
INI='// ---------- Iglesias de Coruxo y Saiáns (iglesias_so.js)'
FIN='// ---------- fin de iglesias_so.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado iglesias',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{h1Chk()}catch(e){console.warn('hueco1',e)}","try{h1Chk()}catch(e){console.warn('hueco1',e)}try{igChk()}catch(e){console.warn('iglesias',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok iglesias',f)
