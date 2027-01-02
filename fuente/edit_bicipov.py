import sys,os
# ================= La bici en primera persona (bicipov.js) =================
# Las cuatro páginas del mundo abierto, detrás de bicimundo.js. Antes: edit_lagares.py y edit_bicimundo.py, que la llaman. Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'bicipov.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- La bici en primera persona (bicipov.js) ----------';FIN='// ---------- fin de bicipov.js\n';Q='// ---------- fin de bicimundo.js\n'
# el aviso al cambiar de cámara
A,B="CAMC===3?(mpvMoto()?","CAMC===3?(mpvMoto()||MODO==='bici'?"
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if B not in s:
        assert s.count(A)==1,(f,s.count(A));s=s.replace(A,B)
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count(Q)==1,f;s=s.replace(Q,Q+JS)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok bicipov',f)
