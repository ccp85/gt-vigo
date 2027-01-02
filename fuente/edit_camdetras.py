import sys,os
# ================= Cámara pegada detrás de cualquier vehículo (camdetras.js) =================
# Las cuatro páginas del mundo abierto, detrás de bicipov.js. Antes: edit_proporcion.py, edit_salvamento.py, edit_bicimundo.py y edit_bicipov.py. Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'camdetras.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Cámara pegada detrás (camdetras.js) ----------';FIN='// ---------- fin de camdetras.js\n';Q='// ---------- fin de bicipov.js\n'
# el desenfoque del fondo se mide desde la cámara al vehículo: pegada detrás, como con la cercana (también en gpu_post.js)
A="const f=Math.max(.02,pcam.position.distanceTo(_poV));";B="const f=Math.max(typeof CDT!=='undefined'&&CDT.c?.115:.02,pcam.position.distanceTo(_poV));"
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count(Q)==1,f;s=s.replace(Q,Q+JS)
    s=s.replace(A,B)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok camdetras',f)
