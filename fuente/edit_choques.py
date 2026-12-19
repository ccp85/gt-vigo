# Botón "💥 Choques: sí / 👻 no" en la barra de conducción (tecla O): activa o desactiva la colisión con el tráfico (choques.js).
# Páginas del mundo abierto: index, webgl, gpu, indexm. Va después de edit_vida.py (choqueTrafico) y de la cámara (bCam).
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'choques.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Choques con otros coches: sí / no (choques.js)'
FIN='// ---------- fin de choques.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado choques',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("body.drive .bar #bGPS,body.drive .bar #bCam,","body.drive .bar #bGPS,body.drive .bar #bCam,body.drive .bar #bChoque,")
    r('<button id="bCam" style="display:none" title="Cambiar cámara (C)">🎥 Cámara</button>',
      '<button id="bCam" style="display:none" title="Cambiar cámara (C)">🎥 Cámara</button>\n  <button id="bChoque" style="display:none" aria-pressed="true" title="Choques con otros coches: sí o no (O)">💥 Choques: sí</button>')
    r("function choqueTrafico(){","function choqueTrafico(){if(window.__CHOQUE_OFF)return;")
    a="document.getElementById('bCam').onclick=camCambia;"
    i=s.index(a);j=s.index('\n',i)+1
    assert s.count(a)==1
    s=s[:j]+JS+s[j:]
    r("{sel:['#bCam'],","{sel:['#bChoque'],t:'💥 Choques',x:'Activa o desactiva los choques con los otros coches: con <b>👻 no</b> los atraviesas.'+(TACTIL?'':' Teclado: <b>O</b>.')},\n {sel:['#bCam'],")
    open(f,'w',encoding='utf8').write(s);print('ok choques',f)
