# Monteferro y playa de Patos rehechos (monteferro.js), en las siete páginas; va después de edit_canido.py. Repetible: si ya está, solo cambia el bloque.
# Vuelve a meter nigran.js (que deja a este módulo el suelo, los bolos y el monumento de Monteferro) y acorta la zona de olas de Patos, que llegaba
# hasta los cantiles de Monteferro. Datos: herramientas/monteferro_hornear.py y herramientas/patos_hornear.py. ?monteferro=0 compara.
import sys,os,subprocess
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
subprocess.check_call([sys.executable,os.path.join(D,'edit_nigran.py')]+FILES)
JS=open(os.path.join(D,'monteferro.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Monteferro y playa de Patos rehechos (monteferro.js)'
FIN='// ---------- fin de monteferro.js\n'
ANT='// ---------- fin de canido.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s: a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else: assert s.count(ANT)==1,f; s=s.replace(ANT,ANT+JS)
    s=s.replace('spots:[[-25,127,12,1]','spots:[[-23.6,127.6,9.3,1]')
    open(f,'w',encoding='utf8').write(s);print('ok monteferro',f)
