# Animación del nadador (crol, pedaleo quieto y braza bajo el agua) y espuma al nadar (nadoanim.js), en las siete páginas.
# Va después de edit_nadolibre.py. Re-ejecutable: si ya están los marcadores, sustituye el módulo por la versión nueva.
# window.__NADOANIM_OFF=true vuelve a la animación anterior (se queda en updateNado como reserva).
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'nadoanim.js'),encoding='utf8').read().strip('\n')+'\n'
INI='// ---------- animación del nadador y espuma al nadar (nadoanim.js)'
FIN='// ---------- fin de nadoanim.js\n'
OLD=""" const N_=B.nad,f=N_.userData.f,inc=bajo?-Math.PI/2+Math.max(-.6,Math.min(.6,P.vz*2.5)):-1.2;f.rotation.z+=(inc-f.rotation.z)*Math.min(1,dt*5);
 const vel=Math.min(1,Math.abs(P.v)*4+.25);f.userData.br[0].rotation.z=Math.PI+tnow*5*vel;f.userData.br[1].rotation.z=tnow*5*vel;f.userData.pi[0].rotation.z=Math.sin(tnow*9)*.45*vel;f.userData.pi[1].rotation.z=-Math.sin(tnow*9)*.45*vel;
 N_.position.set(P.x,P.z+(bajo?0:Math.sin(tnow*3)*.003),P.y);N_.rotation.set(0,P.a,0);N_.userData.luz.intensity=bajo?1.3:0;"""
NEW=""" const N_=B.nad;if(!window.__NADOANIM_OFF&&typeof nadoAnim==='function'){try{nadoAnim(dt,B,N_,bajo,tnow,sup)}catch(e){console.warn('nadoanim',e);window.__NADOANIM_OFF=true}}   // edit_nadoanim.py
 else{const f=N_.userData.f,inc=bajo?-Math.PI/2+Math.max(-.6,Math.min(.6,P.vz*2.5)):-1.2;f.rotation.z+=(inc-f.rotation.z)*Math.min(1,dt*5);
 const vel=Math.min(1,Math.abs(P.v)*4+.25);f.userData.br[0].rotation.z=Math.PI+tnow*5*vel;f.userData.br[1].rotation.z=tnow*5*vel;f.userData.pi[0].rotation.z=Math.sin(tnow*9)*.45*vel;f.userData.pi[1].rotation.z=-Math.sin(tnow*9)*.45*vel;
 N_.position.set(P.x,P.z+(bajo?0:Math.sin(tnow*3)*.003),P.y);N_.rotation.set(0,P.a,0)}N_.userData.luz.intensity=bajo?1.3:0;"""
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);b=s.index(FIN)+len(FIN);s=s[:a]+JS+s[b:];open(f,'w',encoding='utf8').write(s);print('actualizado nadoanim',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    r(OLD,NEW)
    r("// ---------- nado libre: meterse al mar",JS+"// ---------- nado libre: meterse al mar")
    r("function buceoLimpia(sube){const B=BUC;","function buceoLimpia(sube){const B=BUC;try{if(typeof nadoAnimFin==='function')nadoAnimFin()}catch(e){}")
    open(f,'w',encoding='utf8').write(s);print('ok nadoanim',f)
