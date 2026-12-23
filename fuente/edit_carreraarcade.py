#!/usr/bin/env python3
"""Carrera arcade (carreraarcade.js): conducción, rivales, marcador, pausa y final de la carrera de coches.
La primera vez quita las funciones antiguas y pone el módulo; después solo cambia el módulo. Va al final de todo, en las siete páginas.
uso (desde la raíz): python3 fuente/edit_carreraarcade.py [paginas]"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));JS=open(D+'/carreraarcade.js',encoding='utf8').read()
INI='// ---------- Carrera arcade: conducción, rivales';FIN='// ---------- fin de carreraarcade.js\n'
def avenidas(s,f):
    # circuito solo por avenidas: piso liso del enlace con Bouzas, textos y récord aparte (la vuelta es más corta)
    v='function sueloOk(x,y){'   # las vallas
    if v in s and v+'{const z_' not in s:s=s.replace(v,'function sueloOk(x,y){{const z_=window.CAPISO&&window.CAPISO(x,y);if(z_!=null)return z_}')
    if 'pz:j.pz' in s:return s
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r("K,d:j.L/n,L:j.L,grid,gk};return CIR}","K,d:j.L/n,L:j.L,grid,gk,pz:j.pz};return CIR}")
    P="{const z_=window.CAPISO&&window.CAPISO(x,y);if(z_!=null)return z_}"
    r("function sueloOk2(x,y){","function sueloOk2(x,y){"+P)
    r("function sueloVeh(x,y,prev){","function sueloVeh(x,y,prev){"+P)
    r("const groundY=(x,y)=>{","const groundY=(x,y)=>{"+P)
    r("s.traz===1?'_f':''","s.traz===1?'_av':''")
    r("🛣️ Avenidas (fácil)","🛣️ Avenidas")
    r('data-t="0">🏁 Original<','data-t="0">🌊 Costa (largo)<')
    r('<p class="sub">Gran Vía · Coia · Avenida de Europa · Samil · Bouzas · Beiramar</p>','<p class="sub">Avenidas: Gran Vía · Castelao · Bouzas · Beiramar · Rúa da Coruña<br>Costa: también Avenida de Europa y Samil</p>')
    return s
def selector(s,f):
    # pantalla de elegir coche: el visor 3D se quedaba en blanco la segunda vez que se abría (se reutilizaba un lienzo ya cerrado)
    if 'function prevLoop' in s:return s
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    r("PREV.r.forceContextLoss?.();PREV=null}","PREV.r.forceContextLoss?.();PREV=null;const v=document.getElementById('carPrev'),n=v.cloneNode(false);n.width=360;n.height=220;v.replaceWith(n)}   // lienzo nuevo para la próxima vez")
    # el motor WebGPU necesita arrancar antes de dibujar, y un fallo al dibujar no puede dejar la pantalla sin coche
    r("const loop=()=>{PREV.raf=requestAnimationFrame(loop);","const yo=PREV;const loop=function prevLoop(){if(PREV!==yo)return;PREV.raf=requestAnimationFrame(loop);")
    r("r.render(sc,cm)};loop();previa()}","try{r.render(sc,cm)}catch(e){if(!yo.err){yo.err=1;console.warn('visor de coches',e)}}};previa();if(r.init)r.init().then(loop,e=>{console.warn('visor de coches',e);loop()});else loop()}")
    # el tamaño se mide solo con lo que se ve (los haces de los faros hacían pequeños a unos coches y otros salían cortados)
    r("const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new THREE.Vector3());const k=.17/Math.max(sz.x,sz.z);","g.updateMatrixWorld(true);const b=new THREE.Box3(),b1=new THREE.Box3();(function mide(o){if(!o.visible||/haz|sombra/.test(o.name))return;if(o.isMesh&&o.geometry){o.geometry.computeBoundingBox();b.union(b1.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}o.children.forEach(mide)})(g);const sz=b.getSize(new THREE.Vector3());const k=Math.min(.132/Math.max(sz.x,sz.z),.075/sz.y);")
    r(";sw.appendChild(b)});",";sw.appendChild(b)});sw.style.display=spec.col.length<2?'none':'';")
    r("'Gran Vía · Coia · Avenida de Europa · Samil · Bouzas · Beiramar'","s.traz===1?'Gran Vía · Castelao · Bouzas · Beiramar · Rúa da Coruña':'Gran Vía · Castelao · Avenida de Europa · Samil · Bouzas · Beiramar'")
    return s
for f in sys.argv[1:] or [p+'.html' for p in('index','webgl','gpu','indexm','gp','nav','navm')]:
    s=open(f,encoding='utf8').read()
    if INI in s:
        i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+JS+s[j:];s=selector(avenidas(s,f),f);open(f,'w',encoding='utf8').write(s);print('actualizado',f);continue
    def r(a,b,n=1):
        global s
        assert s.count(a)==n,(f,s.count(a),a[:90]);s=s.replace(a,b)
    def quita(a,b,pone=''):   # de «a» (incluido) hasta «b» (sin incluir)
        global s
        assert s.count(a)==1,(f,s.count(a),a);i=s.index(a);j=s.index(b,i);s=s[:i]+pone+s[j:]
    quita('function reaparecer(){','function carreraTick(dt){','//@@CARRERA@@\n')
    quita('function posicion(){','function aviso(txt,')
    quita('function terminar(){','// ---------- minimapa de carrera')
    quita('function publicoTick(dt){','function sueloOk2(')
    # la posición lateral se mide con la dirección del punto exacto, no con la del índice (antes saltaba en las curvas cerradas)
    r(" const i=wrapI(bi);const tx=CIR.TX[i],ty=CIR.TY[i];const ax=CIR.X[i],ay=CIR.Y[i];const lat=(x-ax)*(-ty)+(y-ay)*tx;"," const i=wrapI(bi),j_=wrapI(bi+1);let tx=CIR.TX[i]+(CIR.TX[j_]-CIR.TX[i])*bt,ty=CIR.TY[i]+(CIR.TY[j_]-CIR.TY[i])*bt;const l_=Math.hypot(tx,ty)||1;tx/=l_;ty/=l_;const ax=CIR.X[i]+(CIR.X[j_]-CIR.X[i])*bt,ay=CIR.Y[i]+(CIR.Y[j_]-CIR.Y[i])*bt;const lat=(x-ax)*(-ty)+(y-ay)*tx;")
    # público: en la salida, la meta y cada cierto trecho de cualquier circuito (antes, índices fijos del trazado original)
    r("const tramos=[[0,70],[95,150],[265,305],[630,770],[1080,1150],[1690,1761]];","const tramos=n<900?[[0,60],[n-50,n]]:[[0,75],[n-65,n],...[.075,.165,.27,.38,.47,.6,.72,.84].map((v,k)=>[Math.floor(v*n),Math.floor(v*n)+(k%2?45:70)])];")
    # flechas de turbo: ninguna justo antes de una horquilla
    r("if(i-ult<48||!rect(i))continue;","if(i-ult<48||!rect(i)||horq(i))continue;")
    r("RACE.pads=[];const tf=","const horq=i=>{for(let k=0;k<42;k++)if(Math.abs(CIR.K[wrapI(i+k)])>3)return true;return false};\n RACE.pads=[];const tf=")
    # rivales: su velocidad ya no depende solo de tu coche (elegir coche cuenta)
    r("vmax:(LISTA()[RACE.sel.c].vmax*(RACE.nav?1:RACE.sel.traz===1?1.03:.97)+k*.025)*dif","vmax:((RACE.nav?LISTA()[RACE.sel.c].vmax:.65*1.53+.35*LISTA()[RACE.sel.c].vmax)+.03+k*.022)*dif")
    r("RACE.vueltaT=[];RACE.ultVuelta=0}","RACE.vueltaT=[];RACE.ultVuelta=0;RACE.derrape=0;RACE.derrDir=0;RACE.derrN=0;RACE.reb=0;RACE.calado=0;RACE.posA=0;RACE.latYo=pj[1];RACE.shk=0;RACE.yawD=0;for(const q of RACE.rivales)q.z=q.zs=null}")
    # salida
    r("function salirCarrera(menu=true){if(!RACE.on)return;","function salirCarrera(menu=true){if(!RACE.on)return;alSalirCarrera();")
    r(" if(RACE.fase==='cuenta'){const c0=Math.ceil(RACE.cuenta);"," if(RACE.pausa)return;\n if(RACE.fase==='cuenta'){const c0=Math.ceil(RACE.cuenta);")
    r("if(keys.up&&RACE.pulsado==null)RACE.pulsado=RACE.cuenta;","if(!keys.up)RACE.pulsado=null;else if(RACE.pulsado==null)RACE.pulsado=RACE.cuenta;")
    r("{P.v=-.05;setTimeout(()=>aviso('¡Te has pasado de revoluciones!',1.4,'peq'),700)}","{RACE.calado=.7;setTimeout(()=>aviso('¡Te has pasado de revoluciones!',1.4,'peq'),700)}")
    r("aviso(RACE.vuelta===V-1?'¡Última vuelta!':'Vuelta '+(RACE.vuelta+1),1.6,'peq')","vueltaAviso()")
    # con el límite de 30 fps puesto, los gráficos bajaban solos a los 4 s
    r("RACE.lento=fps<38?","RACE.lento=fps<(typeof FPSLIM!=='undefined'&&FPSLIM.on?22:38)?")
    r("if(e.code==='Space'){e.preventDefault();if(!e.repeat)usarTurbo()}if(e.code==='KeyR'&&RACE.fase==='carrera'){reaparecer()}if(e.code==='Escape'){salirCarrera(true)}","if(RACE.pausa){if(e.code==='Escape'&&!e.repeat)escCarrera();return}if(e.code==='Space'){e.preventDefault();if(!e.repeat)usarTurbo()}if(e.code==='KeyR'&&!e.repeat&&RACE.fase==='carrera'){reaparecer()}if(e.code==='Escape'&&!e.repeat)escCarrera()")
    r("function usarTurbo(){if(!RACE.on||","function usarTurbo(){if(!RACE.on||RACE.pausa||")
    r("if(RACE.on){salirCarrera(true);return}setDrive(!driving)","if(RACE.on){escCarrera();return}setDrive(!driving)")
    r("fin.querySelector('.otra').onclick=()=>{fin.hidden=true;salirCarrera(false);empezarCarrera()};","fin.querySelector('.otra').onclick=()=>reiniciarCarrera();")
    r("if(RACE.on&&RACE.fase==='carrera')reaparecer()};","if(RACE.on&&!RACE.pausa&&RACE.fase==='carrera')reaparecer()};")
    # mando: LB derrapa; la pausa y la tabla se manejan con la cruceta
    r("'nFin','rFin','selCar','selz']){const el","'nFin','rPausa','rFin','selCar','selz']){const el")
    r("if(dn(5)&&!heli&&RACE.on)usarTurbo();","RACE.padDer=RACE.on&&P_(4);if(dn(5)&&!heli&&RACE.on)usarTurbo();")
    # humo y goma también en carrera
    r("const vis=driving&&!RACE.on;HU.pts.visible=vis;","const vis=driving&&!RACE.on;HU.pts.visible=driving;")
    if 'e=.0011;' in s:r("e=.0011;","e=.0011+(RACE.on?.0095:0);")
    # ayuda
    r("▼ + giro a fondo: derrape con mini-turbo","Mayús (o ▼) + giro: derrape con mini-turbo")
    r("R: volver a la pista</p>","R: volver a la pista · P: pausa</p>")
    # reflejos en webgl: esa versión de three.js solo tiene el nombre antiguo
    if 'three@0.160' in s:s=s.replace('new THREE.CubeRenderTarget(','new (THREE.CubeRenderTarget||THREE.WebGLCubeRenderTarget)(')
    r('//@@CARRERA@@\n',JS)
    s=selector(avenidas(s,f),f);open(f,'w',encoding='utf8').write(s);print('ok carrera arcade',f)
