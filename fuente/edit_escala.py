# Escala de coches y personajes respecto a las casas (las siete páginas; va al final de todo).
# En la maqueta una planta de edificio mide .075 de alto, pero el protagonista medía .066 (casi una planta entera) y los
# peatones hasta .09: al lado de una casa de dos plantas parecían gigantes. Ahora:
#  - personas (protagonista, peatones, gente de la playa y del paseo, clientes del taxi y de la autoescuela, nadador):
#    x0,68 -> unas .045, más o menos 1,8 m sobre plantas de 3 m. Los peatones, que iban a escala 1, se igualan al protagonista.
#  - vehículos del mundo abierto (el tuyo, el tráfico, los aparcados y las carrozas): x0,8 (VSC .78 -> .624).
#    La carrera (gp) sigue con su escala de siempre.
# Se puede comparar con la escala de antes con ?escala=antes en la dirección.
import sys
FILES=sys.argv[1:] or ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html']
DEF=("<script>/* edit_escala.py */(function(){var a=/[?&]escala=antes/.test(location.search);"
     "window.ESC_PJ=a?1:.68;window.ESC_VEH=a?1:.8;window.ESC_GENTE=a?1:.8*.68})();</script>\n")
REQ=[("car.scale.setScalar(.6);const VSC=.78;","car.scale.setScalar(.6);const VSC=.78*window.ESC_VEH;"),
     ("const persona=mkPersona();persona.scale.setScalar(.8);","const persona=mkPersona();persona.scale.setScalar(.8*window.ESC_PJ);"),
     ("MB.compose(V.set(x,z,y),q,S1.set(esc,esc,esc))","esc*=window.ESC_GENTE;MB.compose(V.set(x,z,y),q,S1.set(esc,esc,esc))")]
OPT=[("function txPersona(){const p=mkPersona(),R=a=>a[(Math.random()*a.length)|0];p.scale.setScalar(.8);",
      "function txPersona(){const p=mkPersona(),R=a=>a[(Math.random()*a.length)|0];p.scale.setScalar(.8*window.ESC_PJ);"),
     ("f=mkPersona();f.scale.setScalar(.8);f.position.y=-.026;","f=mkPersona();f.scale.setScalar(.8*window.ESC_PJ);f.position.y=-.026;"),
     ("ligero:1,esc:.78,tumbada:!sent}","ligero:1,esc:.78*window.ESC_PJ,tumbada:!sent}")]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if 'edit_escala.py' in s:print('ya',f);continue
    for x,y in REQ:
        c=s.count(x)
        if c!=1:raise SystemExit(f'{f}: {c} veces {x[:60]}')
        s=s.replace(x,y)
    n=0
    for x,y in OPT:
        c=s.count(x)
        if c>1:raise SystemExit(f'{f}: {c} veces {x[:60]}')
        if c:s=s.replace(x,y);n+=1
    i=s.index('<script');s=s[:i]+DEF+s[i:]
    open(f,'w',encoding='utf8').write(s);print('ok escala',f,'opcionales',n)
