import sys,os
# ================= Los menús del mundo abierto en surf, basket, golf y motos de agua (menusmini.js) =================
# Las cuatro páginas del mundo abierto. Va justo delante de surf.js (para mirar las teclas antes que los minijuegos) y usa funciones de
# lagares.js: antes, edit_surf.py, edit_basket.py, edit_golfjuego.py, edit_motosria.py y edit_lagares.py. Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'menusmini.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- Los menús del mundo abierto en los minijuegos (menusmini.js) ----------';FIN='// ---------- fin de menusmini.js\n'
SURF='// ================= Minijuego: Surf en la playa de Patos'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    assert 'function lgrAjOn(F=LGRF)' in s,(f,'falta edit_lagares.py')
    if INI in s:a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:]
    else:
        assert s.count(SURF)==1,f;s=s.replace(SURF,JS+SURF)
    open(f,'w',encoding='utf8',newline='').write(s);print('ok menusmini',f)
