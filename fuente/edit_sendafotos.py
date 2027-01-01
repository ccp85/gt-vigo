import sys,os
# ================= Senda do Lagares como en las fotos (sendafotos.js) =================
# Suelo, galería de árboles, barandillas e hitos de la ruta real. Va justo detrás de lagares.js, en las mismas cuatro páginas. Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'sendafotos.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Senda do Lagares como en las fotos (sendafotos.js) ----------';FIN='// ---------- fin de sendafotos.js\n';Q='// ---------- fin de lagares.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count(Q)==1,f;s=s.replace(Q,Q+JS)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok sendafotos',f)
