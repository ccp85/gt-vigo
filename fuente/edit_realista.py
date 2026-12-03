# Personajes más realistas (las siete páginas; va al final de todo).
#  - Protagonista (persona_real.js): proporciones de adulto (unas 7,5 cabezas, mide lo mismo que antes, .083 = 1,80 m),
#    cabeza esculpida de una pieza (cráneo, mandíbula, cuencas, cejas, pómulos, nariz, boca y barbilla) con ojos de verdad
#    (blanco, iris y pupila), párpados, cejas, labios y orejas, pelo corto con volumen y línea del pelo, cuello, camiseta con
#    hombros y mangas, vaqueros rectos con el bajo vuelto, zapatillas y manos con dedos y pulgar. Misma articulación y mismos
#    colores (taxi, skate y basket lo siguen recoloreando) y userData.piernas/brazos/tronco/cabeza como antes.
#  - Gente de la calle, del paseo y de la playa (gente_real.js, en crearGente): mismas proporciones, cabeza esculpida con ojos,
#    cejas, labios y orejas, pelo corto o melena (dos de cada cinco), camiseta de manga corta con antebrazos y manos de piel,
#    pantalón y zapatos. Los peatones llevan la versión con más detalle (en el móvil LITE, la ligera); la gente de la playa
#    y del paseo, que puede ser mucha, siempre la ligera.
#  - Ajustes por la cadera más alta (mkPersona.CAD): piloto de la moto de agua y surfista sentado en la tabla.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
PJS=open(os.path.join(D,'persona_real.js'),encoding='utf8').read().strip('\n')+'\n'
GJS=open(os.path.join(D,'gente_real.js'),encoding='utf8').read().strip('\n')+'\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    a=s.index('function mkPersona(){');b=s.index('function mkMoto(')
    s=s[:a]+PJS+s[b:]
    a=s.find('function mkGeoGente(');a=a if a>=0 else s.index('const GEO_G=');b=s.index('const PEA=[];window.PEA')
    s=s[:a]+GJS+s[b:]
    n=0
    for x,y in [("p.userData.piernas.scale.y=.55;p.userData.piernas.position.y=.026;","p.userData.piernas.scale.y=.55;p.userData.piernas.position.y=mkPersona.CAD*.87;"),   # moto de agua
                ("new THREE.BoxGeometry(.018,.02,.03),MS(0xf2c230));ch.position.set(0,.046,0)","new THREE.BoxGeometry(.013,.019,.02),MS(0xf2c230));ch.position.set(.0005,.056,0)"),   # chaleco
                ("p.position.set(-.004,.0022-.0215+Math.sin","p.position.set(-.004,.0022-.0215*mkPersona.CAD/.03+Math.sin")]:   # surf: sentado en la tabla
        c=s.count(x)
        if c==1:s=s.replace(x,y);n+=1
        elif c>1:raise SystemExit(f'{f}: {c} veces {x[:60]}')
    open(f,'w',encoding='utf8').write(s);print('ok realista',f,'ajustes',n)
