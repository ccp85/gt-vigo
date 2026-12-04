# Matamá con detalle (matama.js), en las siete páginas; va al final de la cadena, justo después de edit_castro3.py.
# Centro de la parroquia de San Pedro de Matamá: iglesia con su torre, adro y cruceiro, cementerio con nichos y panteones,
# pistas y parque del colegio, capilla y praza de San Amaro, Camiño Real, marquesinas, fuentes, petróglifo, castro y hórreos.
# Datos: herramientas/matama_hornear.py (sale matama_datos.json, que se mete aquí en la línea "const MTD=").
# Las parcelas de Matamá (muros, sebes, árboles, huertas, parras y postes) van con bouzas.js: zona 'sur' en PARC.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
DAT=open(os.path.join(D,'herramientas','matama_datos.json'),encoding='utf8').read().strip()
JS=open(os.path.join(D,'matama.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__MATAMA_DATOS__',DAT)
INI='// ---------- Matamá con detalle (matama.js)'
FIN='// ---------- fin de matama.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado matama',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{c3Chk()}catch(e){console.warn('castro3',e)}","try{c3Chk()}catch(e){console.warn('castro3',e)}try{mtChk()}catch(e){console.warn('matama',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok matama',f)
