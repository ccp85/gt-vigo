# Monterreal (Baiona, zona B2): costa de rocas, césped y mar bravo (monterrealroca.js), en las siete páginas;
# va después de edit_baionabarcos.py (usa lo que pone baiona.js: la muralla, la senda y los miradores de Monterreal).
# Además pone rompientes (las olas de edit_olas.py) en la cara al océano de Monterreal, más fuertes que en Patos,
# y hace que la malla de las olas se vea cerca de cualquier sitio con olas (antes solo cerca del primero).
# Repetible: si ya está, solo se cambia el bloque de monterrealroca.js.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'monterrealroca.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monterreal: costa de rocas, césped y mar bravo (monterrealroca.js)'
FIN='// ---------- fin de monterrealroca.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado monterrealroca',f);continue
    def r(a,b,opc=False):
        global s
        if opc and s.count(a)==0: return
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("try{bbaChk()}catch(e){console.warn('baionabarcos',e)}","try{bbaChk()}catch(e){console.warn('baionabarcos',e)}try{mrrChk()}catch(e){console.warn('monterrealroca',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    # olas: Monterreal como segundo sitio con rompiente (cara oeste y norte), y la malla visible cerca de cualquiera
    r("const SURF={spots:[[-25,127,12,1]]","const SURF={spots:[[-25,127,12,1],[-50.4,166.0,3.4,.65]]",True)
    r("const[cx,cz,R]=SURF.spots[0];const cerca=Math.hypot(fx-cx,fz-cz)<R+40;","const cerca=SURF.spots.some(([cx,cz,R])=>Math.hypot(fx-cx,fz-cz)<R+40);",True)
    open(f,'w',encoding='utf8').write(s);print('ok monterrealroca',f)
