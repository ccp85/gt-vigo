# Interior del centro comercial de la Praza Elíptica (elipticaint.js), en las siete páginas; va después de edit_eliptica.py.
# El interior del visor que hizo el usuario, bajo la plaza: planta 1 a la altura de la galería de Simón Bolívar (pasillo hasta
# la puerta de la fachada) y balcón de la planta 2 dentro del pabellón de cristal (su puerta es la del pabellón).
# Se entra andando por cualquiera de las dos puertas; dentro hay un modo propio de caminar (enganchado como el túnel).
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'elipticaint.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Interior del centro comercial de la Praza Elíptica (elipticaint.js)'
FIN='// ---------- fin de elipticaint.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado elipticaint',f);continue
    assert '// ---------- fin de eliptica.js' in s,(f,'falta eliptica.js')
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function subeZonas(){","function subeZonas(){try{eintChk()}catch(e){console.warn('eliptica interior',e)}")
    r("// ---------- fin de eliptica.js\n","// ---------- fin de eliptica.js\n"+JS)
    open(f,'w',encoding='utf8').write(s);print('ok elipticaint',f)
