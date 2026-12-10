# Barcos mejorados (barcos2.js): pesqueros de arrastre, planeadoras y remolcadores del puerto, la lancha (del jugador,
# motoras, aparcadas y del Náutico), las lanchas de las bateas y los ferris de Cíes, Cangas y Moaña, con cascos por
# cuadernas (BARC.casco de barcas.js) y el equipo de cada barco. Los modelos de antes se quedan como mkLanchaM_v1,
# mkLancha_v1 y barcoLinea_v1 (salen con ?barcas=antes). Va al final de la cadena, en las siete páginas (necesita
# barcas.js y el puerto). Repetible: si ya está, solo actualiza el bloque de barcos2.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'barcos2.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- barcos mejorados: pesqueros del puerto'
FIN='// ---------- fin de barcos2.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado barcos2',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("function mkLanchaM(piloto,estela){","function mkLanchaM_v1(piloto,estela){")
    r("function barcoLinea(L,col){","function barcoLinea_v1(L,col){")
    r("function mkLancha(col){","function mkLancha_v1(col){")
    r("// ---------- fin de barcas.js\n","// ---------- fin de barcas.js\n"+JS)
    r(" const HC={arr:"," try{BARC2.puerto(T)}catch(e){console.warn('barcos2',e)}\n const HC={arr:")
    open(f,'w',encoding='utf8').write(s);print('ok barcos2',f)
