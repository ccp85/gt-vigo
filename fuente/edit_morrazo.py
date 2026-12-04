# Cangas y Moaña con detalle (O Morrazo): morrazo.js + cangas_detalle.json y moana_detalle.json, en las siete páginas;
# va al final de la cadena, después de edit_baiona.py. Colexiata de Santiago y Fonte do Cabalo (Cangas), igrexa románica
# de San Martiño (Moaña), paseos de Rodeira, O Con y A Xunqueira, norays y gamelas en los portos, hórreos y cruceiros.
# Datos: herramientas/morrazo_hornear.py. El suelo de las parcelas, muros, árboles, huertas, parras y postes de la luz
# van con bouzas.js (zonas 'cangas' y 'moana' en PARC; cangas_jardin.json, moana_jardin.json y sus _suelo.png).
import sys,os,json
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
RAIZ=os.path.dirname(D)
DES=[]
for z in ('cangas','moana'):
    try: DES+=json.load(open(os.path.join(RAIZ,z+'_detalle.json'),encoding='utf8'))['destinos']
    except Exception as e: print('sin destinos',z,e)
JS=open(os.path.join(D,'morrazo.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('__MORRAZO_DESTINOS__',json.dumps(DES,ensure_ascii=False))
INI='// ---------- Cangas y Moaña: O Morrazo con detalle (morrazo.js)'
FIN='// ---------- fin de morrazo.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado morrazo',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{bynChk()}catch(e){console.warn('baiona',e)}","try{bynChk()}catch(e){console.warn('baiona',e)}try{morChk()}catch(e){console.warn('morrazo',e)}")
    r("// ---------- fin de baiona.js\n","// ---------- fin de baiona.js\n"+JS)
    open(f,'w',encoding='utf8').write(s);print('ok morrazo',f)
