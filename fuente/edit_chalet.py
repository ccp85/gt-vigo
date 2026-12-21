# Chalet de O Castro (chalet.js), en las siete páginas; va al final de la cadena. La casa del protagonista: con JUGAR la partida
# empieza en el dormitorio, se bajan las escaleras y el coche y la moto esperan en el garaje. Se puede repetir.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'chalet.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Chalet de O Castro (chalet.js)'
FIN='// ---------- fin de chalet.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado chalet',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # JUGAR (sin elegir sitio en el mapa) sale del chalet
    r("START=PZA_ESP.slice();START_A=PZA_ESP_A}","START=PZA_ESP.slice();START_A=PZA_ESP_A;try{chaIni()}catch(e){console.warn('chalet',e)}}")
    r("function subePaso(){",JS+"function subePaso(){")
    # los modelos del menú, también sin conductor (los que esperan en el garaje)
    for a,b in [("const coche=(i=0)=>{","const coche=(i=0,pil=true)=>{"),("m0=F.coche(i,{piloto:true})","m0=F.coche(i,{piloto:pil})"),("const moto=(i=0)=>{const h=hazFaros","const moto=(i=0,pil=true)=>{const h=hazFaros"),("plano(F.moto(i,{piloto:true})","plano(F.moto(i,{piloto:pil})")]:
        if a in s:r(a,b)
    open(f,'w',encoding='utf8').write(s);print('ok chalet',f)
