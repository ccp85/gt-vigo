# Samil, las calles de detrás (samildetras.js; datos en samil_detras.json), en las siete páginas; va después de edit_samilavenida.py. Repetible: si ya
# está, solo se cambia el bloque. ?samildetras=0 deja las casas del catastro.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'samildetras.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Samil, las calles de detrás (samildetras.js)'
FIN='// ---------- fin de samildetras.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1
        s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8').write(s);print('ok samildetras',f)
