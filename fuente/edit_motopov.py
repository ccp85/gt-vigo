# Moto en primera persona (motopov.js), en las siete páginas. Va después de edit_motosreal.py, edit_cabina.py, edit_cabina2.py,
# edit_cabestilo.py, los Tesla y edit_sonido*.py. Antes hay que volver a ejecutar edit_motosreal.py (da los puntos de cuadro,
# retrovisores y piloto). 🎥 Cámara (tecla C) pasa por persecución → pegada → primera persona. Se puede repetir.
# window.__MOTOPOV_OFF=true la quita.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'motopov.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Moto en primera persona (motopov.js)';FIN='// ---------- fin de motopov.js\n'
assert JS.startswith(INI) and JS.endswith(FIN) and '</script' not in JS
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
        open(f,'w',encoding='utf8').write(s);print('actualizado motopov',f);continue
    def r(a,b,op=False):
        global s
        if op and not s.count(a):return
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r('// ---------- fin de cabestilo.js\n','// ---------- fin de cabestilo.js\n'+JS)
    r("const t_=CAMC===3?'🎥 Vista interior':","const t_=CAMC===3?(mpvMoto()?'🎥 Primera persona':'🎥 Vista interior'):")
    # dentro del coche el sonido va apagado; en la moto no
    r("cab=enC&&CAMC===3?1:0","cab=enC&&!moto&&CAMC===3?1:0",True)
    open(f,'w',encoding='utf8').write(s);print('ok motopov',f)
