# El río Lagares (riolagares.js): cauce, orillas en talud, hierba de ribera, muros y puentes de granito. En las siete páginas, al final de la cadena (después de
# edit_xunqueira.py y edit_sonsenda.py). Lee riolagares.json (herramientas/riolagares/). Repetible. ?riolagares=0 compara.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'riolagares.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- El río Lagares: cauce, orillas y ribera (riolagares.js) ----------';FIN='// ---------- fin de riolagares.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1,f;s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8',newline='').write(s);print('ok riolagares',f)
