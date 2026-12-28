# Montajes a trozos (montatrozos.js, dic 2026), en las siete páginas. Además hay que pasar herramientas/trocear.mjs. Se puede repetir.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','gpu.html','webgl.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'montatrozos.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Montajes a trozos (montatrozos.js)';FIN='// ---------- fin de montatrozos.js\n';ANT="const cv=document.getElementById('c');\n"
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:assert s.count(ANT)==1,(f,s.count(ANT));s=s.replace(ANT,JS+ANT)
    open(f,'w',encoding='utf8',newline='').write(s);print('montatrozos',f)
