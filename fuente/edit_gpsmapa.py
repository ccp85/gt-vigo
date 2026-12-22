# GPS con mapa (index, webgl, indexm y gpu; va justo después de edit_menunuevo.py; se puede repetir). Lee gpsmapa.js.
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html'] if os.path.exists(f)]
J=open(os.path.join(D,'gpsmapa.js'),encoding='utf8').read().strip('\n')+'\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    s=re.sub(r'// ---------- GPS con mapa \(gpsmapa\.js\) ----------\n.*?// ---------- fin de gpsmapa\.js\n','',s,flags=re.S)
    # al final del módulo del juego: necesita misiones, destinos y minijuegos ya montados
    a=s.index('function gpsMisiones(L)');i=s.index('</script>',a);s=s[:i].rstrip('\n')+'\n'+J+s[i:]
    b="{sel:['#bGPS']";assert s.count(b)==1,(f,'tutorial');k=s.index(b);e=s.index('\n',k)
    s=s[:k]+"{sel:['#bGPS'],t:'🧭 GPS',x:'El mapa de la ría, con los sitios y los minijuegos. Elige uno y ve por carretera, siguiendo la línea azul, o directo.'+(TACTIL?'':' Teclado: <b>Tab</b>.')},"+s[e:]
    open(f,'w',encoding='utf8').write(s);print('ok gpsmapa',f)
