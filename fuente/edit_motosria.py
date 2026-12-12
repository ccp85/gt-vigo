import sys,os
# ================= Minijuego «🌊 Motos de agua» en Samil (motosria.js) =================
# Carreras de motos de agua en un circuito de boyas sobre la ría frente a la praia de Samil, siempre en el mundo (se monta al acercarte), con
# pantalán desde la arena y pontón de salida. Misión en el GPS: «🌊 Motos de agua». Carrera (3 vueltas contra 5 rivales), Contrarreloj y
# Acrobacias: rampas flotantes, plataforma, olas, turbos, monedas y trucos en el aire. Mientras juegas, el minijuego lleva la cámara (tu vehículo se queda en el pantalán). Ver motosria.js.
# Las cuatro páginas del mundo abierto (index, indexm, webgl y gpu). Va después de edit_basket.py (y de edit_golfjuego.py donde esté). Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'motosria.js'),encoding='utf8').read().strip('\n')
INI='// ================= Minijuego: Motos d'   # «Motos da Ría» (la primera versión, de carretera) o «Motos de agua»
FIN='// ---------- fin de motosria.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    assert 'function bkUpdate(' in s and 'const MISIONES=' in s,(f,'falta edit_basket.py o edit_taxi.py')
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+'\n'+FIN+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado motos',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # mientras juegas, el minijuego lleva la cámara y las motos
    r("function updateCar(dt){if(","function updateCar(dt){if(MR.on){mrUpdate(dt);return}if(")
    r("BK.on?200:","MR.on?260:BK.on?200:")
    r("window.__CAM||BK.on","window.__CAM||MR.on||BK.on")
    # el motor del coche calla durante la carrera (suena el de la moto)
    r("engG.gain.setTargetAtTime(veh?","engG.gain.setTargetAtTime(veh&&!window.MR_ON?")
    # salir del modo conducción termina la carrera
    r("if(!on&&window.basketSalir)window.basketSalir();","if(!on&&window.basketSalir)window.basketSalir();if(!on&&window.motosSalir)window.motosSalir();")
    # cada fotograma: pista, marcador de la misión y llegada
    r("try{basketTick(dt)}catch(e){if(!window.__bkErr){window.__bkErr=1;console.error(e)}}","try{basketTick(dt)}catch(e){if(!window.__bkErr){window.__bkErr=1;console.error(e)}}try{motosTick(dt)}catch(e){if(!window.__mrErr){window.__mrErr=1;console.error(e)}}")
    # mando: la ficha se maneja como los menús; en la pista manda el minijuego
    r("'bkFicha',","'bkFicha','mrFicha',")
    r("if(BK.on){bkPad(b,ax,dn);return}","if(MR.on){mrPad(b,ax,dn);return}\n if(BK.on){bkPad(b,ax,dn);return}")
    # el código, antes del minimapa
    r("// ---------- minimapa ----------\n","\n"+JS+"\n"+FIN+"// ---------- minimapa ----------\n")
    open(f,'w',encoding='utf8').write(s);print('ok motos',f)
