# Sabarís: urbanización Puente Romano (sabaris.js + sabaris_detalle.json), en las siete páginas; va justo después de
# edit_baiona2.py. Colores de las hileras de adosados y del resto de Sabarís (gancho sabColor en subeMalla, antes que
# byn2Color), tejados de teja con chimeneas y buhardillas, muretes con sebe alta, el club social (edificio rojo, piscinas,
# tenis y futbito), la pradera con sus árboles y las farolas.
# Datos: herramientas/sabaris_hornear.py. Repetible: si ya está, solo se cambia el bloque de sabaris.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'sabaris.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Sabarís: urbanización Puente Romano (sabaris.js)'
FIN='// ---------- fin de sabaris.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado sabaris',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{byn2Chk()}catch(e){console.warn('baiona2',e)}","try{byn2Chk()}catch(e){console.warn('baiona2',e)}try{sabChk()}catch(e){console.warn('sabaris',e)}")
    r("// ---------- fin de baiona2.js\n","// ---------- fin de baiona2.js\n"+JS)
    r("{const b2=byn2Color(gx,gz);if(b2){zc.set(c,b2);continue}}","{const sb=sabColor(gx,gz);if(sb){zc.set(c,sb);continue}}{const b2=byn2Color(gx,gz);if(b2){zc.set(c,b2);continue}}")
    open(f,'w',encoding='utf8').write(s);print('ok sabaris',f)
