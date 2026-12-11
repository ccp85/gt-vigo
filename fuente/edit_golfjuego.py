import sys,os
# ================= Minijuego de golf en el Real Aero Club de Vigo (golfjuego.js) =================
# Misión nueva en el GPS: «⛳ Golf en Peinador». Se juega en el campo de peinador.js (peiGolf, datos GOLF): 9 hoyos, 3 hoyos o la cancha
# de prácticas. Mientras juegas, el minijuego lleva la cámara (el vehículo se queda aparcado). Ver golfjuego.js.
# Solo el mundo abierto (index.html e indexm.html), como el basket. Va después de edit_basket.py y de edit_peinador.py.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'golfjuego.js'),encoding='utf8').read().strip('\n')
INI='// ================= Minijuego: Golf en el Real Aero Club de Vigo (Peinador)'
FIN='// ---------- fin de golfjuego.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    assert 'function bkUpdate(' in s and 'const GOLF=' in s,(f,'faltan edit_basket.py o edit_peinador.py')
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+'\n'+FIN+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado golf',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # mientras juegas, el minijuego lleva la cámara y la bola
    r("function updateCar(dt){if(BK.on){bkUpdate(dt);return}","function updateCar(dt){if(GJ.on){gjUpdate(dt);return}if(BK.on){bkUpdate(dt);return}")
    r("pcam.far=BK.on?200:","pcam.far=GJ.on?240:BK.on?200:")
    r("UCUT.uCut.value=MODO==='heli'||window.__CAM||BK.on?0:1;","UCUT.uCut.value=MODO==='heli'||window.__CAM||BK.on||GJ.on?0:1;")
    # salir del modo conducción termina la vuelta
    r("if(!on&&window.basketSalir)window.basketSalir();","if(!on&&window.basketSalir)window.basketSalir();if(!on&&window.golfSalir)window.golfSalir();")
    # cada fotograma: marcador de la misión y llegada
    r("try{basketTick(dt)}catch(e){if(!window.__bkErr){window.__bkErr=1;console.error(e)}}","try{basketTick(dt)}catch(e){if(!window.__bkErr){window.__bkErr=1;console.error(e)}}try{golfTick(dt)}catch(e){if(!window.__gjErr){window.__gjErr=1;console.error(e)}}")
    # mando: la ficha se maneja como los menús; en el campo manda el minijuego
    r("'gpsMenu','sgFicha','bkFicha',","'gpsMenu','sgFicha','bkFicha','gjFicha',")
    r("if(BK.on){bkPad(b,ax,dn);return}","if(GJ.on){gjPad(b,ax,dn);return}\n if(BK.on){bkPad(b,ax,dn);return}")
    # el código, antes del minimapa (después del basket)
    r("// ---------- minimapa ----------\n","\n"+JS+"\n"+FIN+"// ---------- minimapa ----------\n")
    open(f,'w',encoding='utf8').write(s);print('ok golf',f)
