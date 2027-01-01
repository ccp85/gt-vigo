import sys,os
# ================= Minijuego «🚵 Senda do Lagares» (lagares.js) =================
# En mountain bike por el paseo del río Lagares, de Lavadores a Samil (datos en lagares.json, de herramientas/lagares_hornear.py y herramientas/lagares_samil.py).
# Las cuatro páginas del mundo abierto (index, indexm, webgl y gpu). Va después de edit_motosria.py (usa sus sonidos y su marca) y de
# edit_salvamento.py; después hay que pasar edit_menunuevo.py, edit_gpsmapa.py y edit_graficacaida.py (menú, mapa y recarga). Se puede repetir.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'lagares.js'),encoding='utf8').read().strip('\n')+'\n'
# la bici y el ciclista van aparte, en lagaresbici.js, y entran en su marca
BICI='//@@lagaresbici.js\n';assert JS.count(BICI)==1
JS=JS.replace(BICI,open(os.path.join(D,'lagaresbici.js'),encoding='utf8').read().strip('\n')+'\n')
INI='// ---------- Senda do Lagares en mountain bike (lagares.js) ----------';FIN='// ---------- fin de lagares.js\n'
# en la arena del salto final no se ponen bañistas ni sombrillas (vidaPlaya)
ARENA="let ok=!orilla(p.x,p.z,.05)&&";ARENA2="let ok=!(typeof lgrPlaya==='function'&&lgrPlaya(p.x,p.z))&&!orilla(p.x,p.z,.05)&&"
for f in FILES:
    s=open(f,encoding='utf8',newline='').read();assert s.count(ARENA)+s.count(ARENA2)==1,f
    s=s.replace(ARENA,ARENA2)
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8',newline='').write(s);print('actualizado lagares',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    # mientras juegas, el minijuego lleva la bici y la cámara, y no hay coches en los pasos de calle
    r("function updateCar(dt){if(MR.on)","function updateCar(dt){if(LGR.on){lgrUpdate(dt);return}if(MR.on)")
    r("const nAct=Math.max(","const nAct=LGR.on?0:Math.max(")
    r("window.__CAM||MR.on||","window.__CAM||LGR.on||MR.on||")
    r("(typeof MR!=='undefined'&&MR.on)||(typeof GJ!=='undefined'&&GJ.on)||(typeof SG","(typeof LGR!=='undefined'&&LGR.on)||(typeof MR!=='undefined'&&MR.on)||(typeof GJ!=='undefined'&&GJ.on)||(typeof SG")
    # salir del modo conducción termina la ruta
    r("if(!on&&window.motosSalir)window.motosSalir();","if(!on&&window.motosSalir)window.motosSalir();if(!on&&window.lagaresSalir)window.lagaresSalir();")
    # cada fotograma: la senda por trozos, la marca de salida y la llegada
    q="try{motosTick(dt)}catch(e){if(!window.__mrErr){window.__mrErr=1;console.error(e)}}"
    r(q,q+"try{lagaresTick(dt)}catch(e){if(!window.__lgrErr){window.__lgrErr=1;console.error(e)}}")
    # mando
    k=s.index("'mrFicha',",s.index("function padMenuVis("));s=s[:k]+"'lgrFicha',"+s[k:]
    r("if(MR.on){mrPad(b,ax,dn);return}","if(LGR.on){lgrPad(b,ax,dn);return}if(MR.on){mrPad(b,ax,dn);return}")
    r("// ---------- minimapa ----------\n",JS+"// ---------- minimapa ----------\n")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok lagares',f)
