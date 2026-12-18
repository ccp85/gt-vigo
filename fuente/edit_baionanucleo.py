# Baiona: el núcleo urbano rehecho desde datos reales (baionanucleo.js + baiona_nucleo.json), en las siete páginas;
# va justo después de baiona2.js (necesita su grupo y el aplanado del paseo). Repetible: si ya está, solo se cambia el bloque.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'baionanucleo.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Baiona: el núcleo urbano rehecho desde datos reales (baionanucleo.js)'
FIN='// ---------- fin de baionanucleo.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado baionanucleo',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{byn2Chk()}catch(e){console.warn('baiona2',e)}","try{byn2Chk()}catch(e){console.warn('baiona2',e)}try{bnuChk()}catch(e){console.warn('baionanucleo',e)}")
    r("// ---------- fin de baiona2.js\n","// ---------- fin de baiona2.js\n"+JS)
    open(f,'w',encoding='utf8').write(s);print('ok baionanucleo',f)
