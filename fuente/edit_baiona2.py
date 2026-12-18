# Baiona, zonas 3 a 5 (baiona2.js + baiona2_detalle.json), en las siete páginas; va justo después de edit_baiona.py.
# Pasada 1 de colores de fachada en toda la villa (gancho byn2Color en subeMalla), parcelas de las casas con el sistema
# de bouzas.js (añade 'baiona' a sus zonas: baiona_jardin.json y baiona_suelo.png), la Virxe da Rocha en el Monte Sansón,
# el Cruceiro da Trindade, la capela de Santa Marta y las playas (pasarelas, socorristas y barrón).
# Datos: herramientas/baiona2_hornear.py. Repetible: si ya está, solo se cambia el bloque de baiona2.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'baiona2.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Baiona: zonas 3 a 5 (baiona2.js)'
FIN='// ---------- fin de baiona2.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado baiona2',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{bynChk()}catch(e){console.warn('baiona',e)}","try{bynChk()}catch(e){console.warn('baiona',e)}try{byn2Chk()}catch(e){console.warn('baiona2',e)}")
    r("// ---------- fin de baiona.js\n","// ---------- fin de baiona.js\n"+JS)
    r("{const pg=pgbColor(gx,gz,","{const b2=byn2Color(gx,gz);if(b2){zc.set(c,b2);continue}}{const pg=pgbColor(gx,gz,")
    r("for(const id of['bouzas','teis','cangas','moana','sur','samil'])","for(const id of['bouzas','teis','cangas','moana','sur','samil','baiona'])")
    open(f,'w',encoding='utf8').write(s);print('ok baiona2',f)
