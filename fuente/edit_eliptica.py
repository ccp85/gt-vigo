# Praza Elíptica / Praza Fernández del Riego reformada en 2023 (eliptica.js), en las siete páginas; va al final de la cadena.
# Pavimento policromado, lucernario del centro comercial, dos pérgolas con placas solares y vegetación, gradas, busto,
# farolas, fuentes, aparcabicis y árboles. Al cargar la zona "centro" vacía las piezas genéricas que había dentro de la elipse.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'eliptica.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Praza Elíptica / Praza Fernández del Riego (eliptica.js)'
FIN='// ---------- fin de eliptica.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado eliptica',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function subeZonas(){","function subeZonas(){try{eliChk()}catch(e){console.warn('eliptica',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok eliptica',f)
