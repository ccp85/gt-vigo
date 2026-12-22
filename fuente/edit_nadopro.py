# Nado con física, nadador bien visible en el mar y piscinas en las que se nada y se bucea (nadopro.js), en las siete páginas.
# Va después de edit_nadoanim.py, edit_mar3d.py, edit_chalet.py y edit_aguaviva.py (necesita sus versiones de dic 2026).
# Re-ejecutable: si ya están los marcadores, solo sustituye el módulo.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'nadopro.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- nado con física y piscinas (nadopro.js)'
FIN='// ---------- fin de nadopro.js\n'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado nadopro',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r("// ---------- nado libre: meterse al mar",JS+"// ---------- nado libre: meterse al mar")
    # updateNado: piscina aparte; en el mar, física nueva y altura real del agua
    r(" const sup=B.WY-.012,bajo=P.z<sup-.015,tnow=performance.now()/1000;"," if(B.pisc){npUpdate(dt);return}\n const sup=B.WY-.012,bajo=P.z<sup-.015,tnow=performance.now()/1000;try{npAgua(B)}catch(e){B.sy=B.WY}")
    a=s.index(" const tgt=keys.up?(bajo?.3:.24):keys.down?-.08:0;");b=s.index(" let nx=P.x+Math.cos(P.a)*P.v*dt,ny=P.y-Math.sin(P.a)*P.v*dt;if(B.libre&&!bajo",a);assert 0<b-a<900,(f,b-a)
    s=s[:a]+" npFis(dt,B,bajo,sup,1);\n"+s[b:]
    # al entrar y al salir
    r("moto:null,reg:null,boya:null,WY:-.03});\n const nad=","moto:null,reg:null,boya:null,WY:-.03,pisc:null,sy:null,cs:undefined,csA:undefined});NP.v=null;\n const nad=")
    r("B.nad=nad;\n cambiarModo('nado');","B.nad=nad;NP.v={g:0,b:.002,bv:-.12,bj:false};\n cambiarModo('nado');")
    r("function buceoLimpia(sube){const B=BUC;","function buceoLimpia(sube){const B=BUC;B.pisc=null;B.sy=null;P.giro=0;")
    r("· Z bucea · Q sube · nada hasta la orilla para salir'","· Z bucea · Q o Espacio, más rápido · nada hasta la orilla para salir'")
    # acción (E): salir de la piscina por el borde más cercano
    r("function buceoObjetivo(){if(BUC.libre){","function buceoObjetivo(){if(BUC.pisc){if(P.z>BUC.WY-.03){objetivo={k:'buceo'};return '🚶 Salir de la piscina'}objetivo=null;return null}if(BUC.libre){")
    r("function buceoAccion(){if(BUC.libre){","function buceoAccion(){if(BUC.pisc){if(P.z>BUC.WY-.03){if(!npSale())mostrar('Por aquí no se puede salir')}else mostrar('Sube a la superficie (Q) para salir del agua');return true}if(BUC.libre){")
    # cámara del nado: más cerca
    r("{d:bajo?.105:.16,h:bajo?.022:.055,k:6}:{d:bajo?.24:.32,h:bajo?.05:.12,k:4}","{d:bajo?.07:.09,h:bajo?.014:.035,k:8}:{d:bajo?.125:.145,h:bajo?.028:.058,k:6}")
    # la cámara sigue mejor la ola al nadar
    r("MAR3.yC+=((hj||0)*.55-MAR3.yC)*Math.min(1,dt*3.5)","MAR3.yC+=((hj||0)*(MODO==='nado'?.92:.55)-MAR3.yC)*Math.min(1,dt*(MODO==='nado'?7:3.5))")
    # nadando no se recorta lo que hay entre la cámara y el coche (agujereaba el agua y el islote)
    r("UCUT.uCut.value=MODO==='heli'||window.__CAM","UCUT.uCut.value=MODO==='heli'||MODO==='nado'||window.__CAM")
    open(f,'w',encoding='utf8').write(s);print('ok nadopro',f)
