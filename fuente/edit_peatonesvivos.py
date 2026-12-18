# Peatones más vivos (lee peatonesvivos.js). Las siete páginas; va al final de todo. Se puede repetir:
# si ya está, solo se cambia el bloque entre "// ---------- Peatones más vivos (peatonesvivos.js)" y "// ---------- fin de peatonesvivos.js".
#  - se apartan unos de otros al cruzarse y adelantan o frenan detrás de alguien más lento (separación tipo boids)
#  - esperan en rojo antes de cruzar por un paso de cebra con semáforo
#  - formas de andar distintas (normal, prisa, paseo, móvil) con la cadencia acorde a la velocidad
#  - charlas cara a cara entre dos que se cruzan y paradas a mirar un escaparate o el móvil
# ?pvivos=0 o window.__PV_OFF=true lo quitan; estado en window.__PV
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'peatonesvivos.js'),encoding='utf8').read().rstrip('\n')+'\n'
A='// ---------- Peatones más vivos (peatonesvivos.js)';B='// ---------- fin de peatonesvivos.js\n'
HOOKS=[
 ("const ANCH={T:.21,P:.16,S:.14,E:.11,m:.065,s:.035},ACW={T:.03,P:.09,S:.08,E:.06,m:.04,s:.025};",
  "const ANCH={T:.21,P:.16,S:.14,E:.11,m:.065,s:.035},ACW={T:.03,P:.09,S:.08,E:.06,m:.04,s:.025};pvPre(dt);"),
 ("q.s+=q.dir*(huye||q.esq>0||q.caido>0?0:q.v*(q.cruza?2.5:1))*dt;",
  "q.s+=q.dir*(huye||q.esq>0||q.caido>0?0:q.v*(q.cruza?2.5:1)*pvVel(q,dt))*dt;"),
 ("q.x=x+sd*(off+q.oxs);q.y=y+cd*(off+q.oxs);q.a=ang;",
  "{const ls_=pvLat(q,x,y,sd,cd,off,dt);q.x=x+sd*(off+q.oxs+ls_);q.y=y+cd*(off+q.oxs+ls_)}q.a=ang;"),
 ("PEA_G.set(i,q.x,q.z+(q.caido>0?0:bob*.6),q.y,ang,q.caido>0?0:Math.sin(performance.now()/(corre?75:160)+q.ph)*.55*(q.cruza||corre?1.4:1)*(huye&&!corre?.2:1),",
  "PEA_G.set(i,q.x,q.z+(q.caido>0?0:bob*.6*pvBob(q)),q.y,pvAng(q,ang,dt),q.caido>0?0:pvSw(q,corre,huye,dt),"),
 ("q.esc||(q.esc=.92+((i*37)%17)/100),q.tilt||0)}}",
  "q.esc||(q.esc=.92+((i*37)%17)/100),(q.tilt||0)+pvLean(q))}}"),
]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if A in s:
        i=s.index(A);j=s.index(B,i)+len(B);s=s[:i]+JS+s[j:]
    else:
        assert s.count('function subePaso(){')==1,(f,'subePaso')
        s=s.replace('function subePaso(){',JS+'function subePaso(){')
    for a,b in HOOKS:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('ok peatones vivos',f)
