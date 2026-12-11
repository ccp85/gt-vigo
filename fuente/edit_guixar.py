# Muelle de Guixar con detalle (guixar.js), en las siete páginas; va justo después de edit_iglesias_so.py.
# Grúas pórtico STS (en lugar de las de cajas de vigo_extras.json), portacontenedores atracado y pórticos de patio RTG.
# Datos: herramientas/guixar_datos.json (se mete aquí en la línea "const GXD=").
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','guixar_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'guixar.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__GUIXAR_DATOS__',DAT)
INI='// ---------- Muelle de Guixar con detalle (guixar.js)'
FIN='// ---------- fin de guixar.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado guixar',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{igChk()}catch(e){console.warn('iglesias',e)}","try{igChk()}catch(e){console.warn('iglesias',e)}try{gxChk()}catch(e){console.warn('guixar',e)}")
    r("trocear(qm2Filtra(j.cajas)","trocear(gxFiltra(qm2Filtra(j.cajas))")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok guixar',f)
