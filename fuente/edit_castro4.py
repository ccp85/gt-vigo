# Monte do Castro, zona 4 (castro4.js), en las siete páginas; va al final de la cadena, después de edit_rande.py.
# Ladera este y sur del Castro: parque infantil de tráfico con semáforos que cambian, STOP y ceda el paso; pista de skate;
# los dos parques infantiles Charlie Rivel; cedros del Paseo dos Cedros; sendas, escaleras, aparcamientos, farolas,
# bancos, fuentes, aparcabicis, parada de bus y el cañón de la portada sur. Datos: herramientas/castro4_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'castro4.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monte do Castro, zona 4 (castro4.js)'
FIN='// ---------- fin de castro4.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado castro4',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{rndChk()}catch(e){console.warn('rande',e)}","try{rndChk()}catch(e){console.warn('rande',e)}try{c4Chk()}catch(e){console.warn('castro4',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok castro4',f)
