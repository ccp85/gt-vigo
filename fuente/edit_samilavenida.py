# Avenida de Samil: edificios y coches aparcados (samilavenida.js), en las siete páginas; va después de edit_samilnuevo.py. Repetible: si ya
# está, solo se cambia el bloque. ?samilavenida=0 deja los edificios del catastro y los coches de cajas.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'samilavenida.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Avenida de Samil: edificios y coches aparcados (samilavenida.js)'
FIN='// ---------- fin de samilavenida.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count('function subePaso(){')==1
        s=s.replace('function subePaso(){',JS+'function subePaso(){')
    open(f,'w',encoding='utf8').write(s);print('ok samilavenida',f)
