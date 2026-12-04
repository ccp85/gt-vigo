# Monte do Castro, zona 1 (castro1.js), en las siete páginas; va al final de la cadena, después de edit_castro4.py.
# Cumbre y fortaleza: murallas en la planta real de OpenStreetMap (recinto alto, recinto bajo, muralla del oeste,
# hornabeque del norte y lienzo del este), puertas con arco, suelo de sauló, estanque con el monumento al Empuxe Vigués,
# Polvoreira, muretes, cruceiro, esculturas, placas, paneles, catalejos y la boca de las galerías. Las anclas de Rande
# se mueven a su sitio real, al norte, fuera del recinto. Datos: herramientas/castro1_hornear.py.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'castro1.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monte do Castro, zona 1 (castro1.js)'
FIN='// ---------- fin de castro1.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado castro1',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # castro.js: murallas extra (CST.X), puertas reales (CST.PU), sin el jardín inventado y las anclas a su sitio
    r("muro(CST.U,true);muro(CST.L,false);","muro(CST.U,true);muro(CST.L,false);for(const P of CST.X||[])muro(P,false);")
    r("const pu=dRu(x,y)<.1;","const pu=dRu(x,y)<.1||(CST.PU||[]).some(q=>Math.hypot(q[0]-x,q[1]-y)<.03);")
    r("for(let i=0;i<Pl.length-1;i++)W.push([Pl[i],Pl[i+1]]);","for(let i=0;i<Pl.length-1;i++)W.push([Pl[i],Pl[i+1]]);for(const Px of CST.X||[])for(let i=0;i<Px.length-1;i++)W.push([Px[i],Px[i+1]]);")
    r("{const J=[86.2,27.7];","if(0){const J=[86.2,27.7];")
    r("{const mx=86.19,my=26.32,z=gy(mx,my);","{const mx=85.82,my=25.31,z=gy(mx,my);")
    r("if(Math.hypot(px-86.2,py-26.3)<.16)continue;","if(Math.hypot(px-85.82,py-25.31)<.16)continue;")
    r("try{c4Chk()}catch(e){console.warn('castro4',e)}","try{c4Chk()}catch(e){console.warn('castro4',e)}try{c1Chk()}catch(e){console.warn('castro1',e)}")
    r("function subePaso(){",JS+"function subePaso(){")
    open(f,'w',encoding='utf8').write(s);print('ok castro1',f)
