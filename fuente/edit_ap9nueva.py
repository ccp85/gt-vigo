import sys,os,json
# ================= AP-9 NUEVA: CALZADA PROPIA, CONTINUA Y SIN NADA ATRAVESADO EN LOS CARRILES =================
# Lee ap9nueva.js y herramientas/ap9nueva_datos.json (los hornea herramientas/ap9nueva_hornear.py, con
# vigo_ap9nueva.json/.bin/.png). Va al final de todo, después de edit_ap9liso.py, en las siete páginas. Se puede repetir.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
AQ=os.path.dirname(os.path.abspath(__file__));JS=open(AQ+'/ap9nueva.js',encoding='utf8').read();DAT=open(AQ+'/herramientas/ap9nueva_datos.json',encoding='utf8').read().strip()
INI='// ---------- AP-9 nueva (ap9nueva.js)';FIN='// ---------- fin de ap9nueva.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    def r(a,b):
        global s
        if b in s:return
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    if INI in s:i=s.index(INI);j=s.index(FIN)+len(FIN);s=s[:i]+JS+s[j:]
    else:r("function cargaZona(id,NP,k,N){",JS+"function cargaZona(id,NP,k,N){")
    # la calzada nueva en lugar del alisado (que queda de reserva si faltan los datos)
    r("try{await ap9lAlisa(root)}catch(e){console.warn('ap9liso',e)}mk('ap9liso');","try{if(!await ap9vZona(root))await ap9lAlisa(root)}catch(e){console.warn('ap9',e)}mk('ap9liso');")
    # las barreras, taludes y pórticos viejos de Teis a Vialia seguían el borde del mapa: fuera (queda el monolito)
    r("if(nm!=='Autoestrada do Atlántico')continue;for(const l of ls){const P=[];","if(nm!=='Autoestrada do Atlántico'||AP9V)continue;for(const l of ls){const P=[];")
    # adornos de Teis a O Morrazo recolocados fuera de los carriles
    i=s.index('const AP9N={D:')+len('const AP9N={D:');_,n=json.JSONDecoder().raw_decode(s[i:]);s=s[:i]+DAT+s[i+n:]
    open(f,'w',encoding='utf8').write(s);print('ok',f)
