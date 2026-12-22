#!/usr/bin/env python3
"""Sonido real (sonidoreal.js) y conducción con peso (conducreal.js), y choques con el tráfico encendidos de fábrica (choques.js).
Páginas del mundo abierto: index, webgl, gpu, indexm. Va al final de todo (después de edit_cochesmejor.py). Repetible: si ya está, solo cambia los bloques.
uso: python3 fuente/edit_sonidoconduc.py [paginas]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));lee=lambda n:open(D+'/'+n,encoding='utf8').read()
MOD=[('sonidoreal.js','// ---------- Sonido real (sonidoreal.js)','// ---------- fin de sonidoreal.js\n'),('conducreal.js','// ---------- Conducción con peso (conducreal.js)','// ---------- fin de conducreal.js\n')]
CH=('// ---------- Choques con otros coches: sí / no (choques.js)','// ---------- fin de choques.js\n')
for f in sys.argv[1:] or ['index.html','webgl.html','gpu.html','indexm.html']:
    s=open(f,encoding='utf8').read()
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    i=s.index(CH[0]);j=s.index(CH[1],i)+len(CH[1]);s=s[:i]+lee('choques.js').strip('\n')+'\n'+s[j:]
    if MOD[0][1] in s:
        for n,a,b in MOD:i=s.index(a);j=s.index(b,i)+len(b);s=s[:i]+lee(n)+s[j:]
        open(f,'w',encoding='utf8').write(s);print('actualizado',f);continue
    r('function subePaso(){',''.join(lee(n) for n,_,_ in MOD)+'function subePaso(){')
    # conducción
    r(" else{if(keys.up)P.v+=(P.v<.5?1.1:.55)*(MOTO?"," else if(crlOn())crlPedal(dt,vmax);\n else{if(keys.up)P.v+=(P.v<.5?1.1:.55)*(MOTO?")
    r(" let dx_=Math.cos(P.a)*P.v*dt,dy_=-Math.sin(P.a)*P.v*dt;"," let dx_=Math.cos(P.a)*P.v*dt,dy_=-Math.sin(P.a)*P.v*dt;if(!PIE&&!MOTO&&crlOn())[dx_,dy_]=crlDeriva(dt,dx_,dy_,a0);")
    r("*Math.min(1,dt*6);car.rotation.x=car.userData.lean;cmYoTick(dt)}\n if(MOTO)","*Math.min(1,dt*6);car.rotation.x=car.userData.lean;cmYoTick(dt)}\n crlCuerpo(dt);\n if(MOTO)")
    r("if(Math.abs(P.v)>.35&&MODO!=='pie')golpe();","if(MODO!=='pie'){const fz_=-vn/Math.max(dt,1e-3);if(crlOn()?fz_>.1:Math.abs(P.v)>.35){crlGolpe(fz_*1.1,-n[0],-n[1]);golpe()}}")
    r("P.x+=dx2/d2*(lim-d2);P.y+=dy2/d2*(lim-d2);P.v*=.9}}","P.x+=dx2/d2*(lim-d2);P.y+=dy2/d2*(lim-d2);if(!PIE&&crlOn()&&Math.abs(P.v)>.12){crlGolpe(Math.abs(P.v)*.8,-dx2/d2,-dy2/d2);golpe();P.v*=.6}P.v*=.9}}")
    r("if(imp>.06){golpe();","if(imp>.06){crlGolpe(imp,-nx,-ny);golpe();")
    # sonido
    r("lastThud=t0;const s=","lastThud=t0;if(SR.golpe())return;const s=")
    r("?.8*(window.SOLO_NAVIDAD?NAV_SFX:1):0,ct,.15);if(!soundOn||!driving)return;","?.8*(window.SOLO_NAVIDAD?NAV_SFX:1):0,ct,.15);if(!soundOn||!driving)return;try{srTick(t,dt)}catch(e){if(!SR.err++)console.warn('sonido real',e)}")
    r("waveG.gain.setTargetAtTime((","waveG.gain.setTargetAtTime((SR.L.olas?0:1)*(")
    r("cityG.gain.setTargetAtTime(","cityG.gain.setTargetAtTime((SR.L.ciudad||SR.L.trafico?0:1)*")
    r("engG.gain.setTargetAtTime(veh&&","engG.gain.setTargetAtTime(!SR.ok&&veh&&")
    r("stepT=.36;paso()","stepT=.36;if(!SR.paso())paso()")
    r("&&!night)gull(","&&!night&&!SR.B.gaviota1)gull(")
    r("if(mar<.6)carPass()","if(mar<.6&&!SR.ok)carPass()")
    r("if(vol<.008)return;\n","if(vol<.008)return;if(tipo==='jug'&&SR.uno('claxon',.7,1,null,1))return;\n")
    r("con <b>👻 no</b> los atraviesas; con <b>💥 sí</b> chocas con ellos.'+(TACTIL?'':' Teclado: <b>O</b>.')","con <b>👻 no</b> los atraviesas; con <b>💥 sí</b> chocas con ellos y se abolla la chapa.'+(TACTIL?'':' Teclado: <b>O</b>. Freno de mano: <b>Espacio</b>.')")
    open(f,'w',encoding='utf8').write(s);print('ok sonido y conducción',f)
