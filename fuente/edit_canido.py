# La costa de Canido a Nigrán (canido.js), en las siete páginas; va después de edit_panxon.py. baionanucleo.js levanta las casas de
# canido_nucleo.json y llama a cnpCrea. Repetible: si ya está, solo se cambia el bloque.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'canido.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- La costa de Canido a Nigrán: carretera PO-325, barandillas, roca y carteles (canido.js)'
FIN='// ---------- fin de canido.js\n'
ANT='// ---------- fin de panxon.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s: a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else: assert s.count(ANT)==1,f; s=s.replace(ANT,ANT+JS)
    open(f,'w',encoding='utf8').write(s);print('ok canido',f)
