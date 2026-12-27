# Materiales preparados sin bloquear la gráfica (compilagpu.js, dic 2026). Solo index y gpu. Va después de edit_graficacaida.py. Se puede repetir.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'compilagpu.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Materiales preparados sin bloquear la gráfica (compilagpu.js)';FIN='// ---------- fin de compilagpu.js\n'
ANT='// ---------- La tarjeta gráfica se cae: recuperar la partida (graficacaida.js)'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:assert s.count(ANT)==1,f;s=s.replace(ANT,JS+ANT)
    open(f,'w',encoding='utf8',newline='').write(s);print('actualizado compilagpu',f)
