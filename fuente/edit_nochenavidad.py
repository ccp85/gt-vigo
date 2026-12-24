# Minijuego de Navidad siempre de noche (las siete páginas; va después de edit_misionesnav.py; se puede repetir).
# Empieza en la hora azul, anochece en 30 s mientras el trineo llega por la ría y ya no amanece. Al salir vuelve la hora que tenías.
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    # el skate (bajada del Castro y tejados), también de noche
    T="CIELO.modo='tarde';CIELO.h=19.1;"
    if T in s:
        assert s.count(T)==2,(f,s.count(T));s=s.replace(T,"CIELO.modo='navidad';CIELO.h=NAV_H1;")
        if 'function navNoche(' in s: open(f,'w',encoding='utf8',newline='').write(s);print('skate de noche',f)
    # algo más de luz de luna mientras vas en skate: hay que ver las monedas y los obstáculos
    L="hemi.intensity=Math.max(hemi.intensity,1.05);R.toneMappingExposure=Math.max(R.toneMappingExposure,1.15);"
    if L in s:
        assert s.count(L)==1,f;s=s.replace(L,"const sk=MODO==='skate';hemi.intensity=Math.max(hemi.intensity,sk?2.3:1.05);R.toneMappingExposure=Math.max(R.toneMappingExposure,sk?1.45:1.15);")
        if 'function navNoche(' in s: open(f,'w',encoding='utf8',newline='').write(s);print('luz del skate',f)
    if 'function navNoche(' in s: print('ya estaba',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r("CIELO.modo='auto';CIELO.h=17.6;TIEMPO.modo='despejado';","CIELO.modo='navidad';CIELO.h=NAV_H0;TIEMPO.modo='despejado';")
    r("shake:0});CIELO.h=17.6;repCircuito()","shake:0});CIELO.h=NAV_H0;repCircuito()")
    r("function repLuz(){","""// noche fija del minijuego (edit_nochenavidad.py): de la hora azul a la noche cerrada en 30 s, y ahí se queda
const NAV_H0=20.9,NAV_H1=22.3;function navNoche(dt){if(CIELO.modo==='navidad'&&CIELO.h<NAV_H1)CIELO.h=Math.min(NAV_H1,Math.max(CIELO.h,NAV_H0)+dt*(NAV_H1-NAV_H0)/30)}
function repLuz(){""")
    r("function repTick(dt){if(!REP.on)return;navTick(dt);","function repTick(dt){if(!REP.on)return;navNoche(dt);navTick(dt);")
    open(f,'w',encoding='utf8',newline='').write(s);print('ok nochenavidad',f)
