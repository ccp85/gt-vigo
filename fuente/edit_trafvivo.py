# Tráfico vivo (lee trafvivo.js). Las siete páginas; va al final de todo. Se puede repetir:
# si ya está, solo se cambia el bloque entre "// ---------- Tráfico vivo (trafvivo.js)" y "// ---------- fin de trafvivo.js".
#  - IDM: aceleran y frenan según la distancia y la velocidad del de delante (colas reales, sin frenazos en seco ni atravesarse)
#  - personalidad de cada conductor (paciencia, agresividad, velocidad preferida, distancia de seguridad)
#  - cortesía en los cruces sin semáforo (vía principal, prioridad a la derecha, giro a la izquierda cede; desempata la paciencia)
#  - frenan antes de curvas y giros (eligen la calle siguiente antes de llegar) y trazan la curva; ámbar con sentido
# ?trafvivo=0 o window.__TV_OFF=true lo quitan; estado en window.__TV
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'trafvivo.js'),encoding='utf8').read().rstrip('\n')+'\n'
A='// ---------- Tráfico vivo (trafvivo.js)';B='// ---------- fin de trafvivo.js\n'
HOOKS=[
 ("c.v=(c.r.c==='m'?.24:c.r.c==='T'?.62:.45)*c.k*(c.cede>0?.45:1);",
  "c.v=(TV.on?tvV0(c):(c.r.c==='m'?.24:c.r.c==='T'?.62:.45)*c.k)*(c.cede>0?.45:1);"),
 ("let delante=false;if(c.libre>0)c.libre-=dt;else for(const o of TRAF){",
  "let delante=false;if(TV.on)delante=tvLider(c,fx,fy,dt);else if(c.libre>0)c.libre-=dt;else for(const o of TRAF){"),
 ("let peaton=false;for(const q of PEA){if(!(q.cruza||q.caido>0||q.esq>0)||q.x>1e4)continue;",
  "let peaton=false;if(TV.on)tvPeaton(c,fx,fy);else for(const q of PEA){if(!(q.cruza||q.caido>0||q.esq>0)||q.x>1e4)continue;"),
 ("c.vv=(c.vv??c.v)+((para?0:c.v)-(c.vv??c.v))*Math.min(1,dt*(c.esq>0?6:3));",
  "c.vv=TV.on?tvIDM(c,dt,fx,fy,ahead,lat,blockedBy&&!(c.pasa>0)&&!(c.adel>0)&&!(c.cede>0),pvx,pvy):(c.vv??c.v)+((para?0:c.v)-(c.vv??c.v))*Math.min(1,dt*(c.esq>0?6:3));"),
 ("if(c.s>c.r.L||c.s<0){siguiente(c,false);c.latT=0}",
  "if(c.s>c.r.L||c.s<0){if(TV.on)tvSiguiente(c);else siguiente(c,false);c.latT=0}"),
 ("const off=(c.r.c==='m'?.02:.04)+(c.lat||0);const ang=a+(c.dir<0?Math.PI:0);",
  "const off=(c.r.c==='m'?.02:.04)+(c.lat||0);const ang=TV.on?tvAng(c,a+(c.dir<0?Math.PI:0),dt,x,y):a+(c.dir<0?Math.PI:0);"),
]
for f in FILES:
    s=open(f,encoding='utf8').read()
    if A in s:
        i=s.index(A);j=s.index(B,i)+len(B);s=s[:i]+JS+s[j:]
    else:
        assert s.count('function updateTraffic(dt){')==1,(f,'updateTraffic')
        s=s.replace('function updateTraffic(dt){',JS+'function updateTraffic(dt){')
    for a,b in HOOKS:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s);print('ok tráfico vivo',f)
