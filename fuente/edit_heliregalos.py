#!/usr/bin/env python3
# Navidad, reparto en helicóptero (las siete páginas). Desde la raíz: python3 fuente/edit_heliregalos.py
#  1. el haz dorado del destino se desvanece al acercarse, para ver aterrizar el helicóptero
#  2. en vuelo ya no se recogen (ni se chocan) las cosas de la calle que quedan debajo
import os
M='/* edit_heliregalos.py */'
C=[
("function repArcadeTick(dt){const A=REP.arc;if(!A)return;",
 "function repArcadeTick(dt){"+M+"const A=REP.arc;if(!A)return;const alto=MODO==='heli'&&P.z-groundY(P.x,P.y)>.25;"),
("const dd=Math.hypot(c.x-P.x,c.y-P.y);if(c.on&&dd<.17){const k_=Math.min(1,dt*10)",
 "const dd=alto?9:Math.hypot(c.x-P.x,c.y-P.y);if(c.on&&dd<.17){const k_=Math.min(1,dt*10)"),
("if(c.on&&Math.hypot(c.x-P.x,c.y-P.y)<.1){if((REP.carga||0)<REP.cap)",
 "if(c.on&&!alto&&Math.hypot(c.x-P.x,c.y-P.y)<.1){if((REP.carga||0)<REP.cap)"),
("for(const c of A.T)if(Math.hypot(c.x-P.x,c.y-P.y)<.08&&",
 "for(const c of A.T)if(!alto&&Math.hypot(c.x-P.x,c.y-P.y)<.08&&"),
("for(const o of REP.obst)if(Math.hypot(o.x-P.x,o.y-P.y)<.07&&",
 "for(const o of REP.obst)if(!alto&&Math.hypot(o.x-P.x,o.y-P.y)<.07&&"),
("G.userData={g,aro,flecha};G.visible=false;scene.add(G);return G}",
 "G.userData={g,aro,flecha,col};G.visible=false;scene.add(G);return G}"),
("m.userData.aro.scale.set(s,s,s)}",
 "m.userData.aro.scale.set(s,s,s);\n  const D_=MODO==='heli'?Math.hypot(m.position.x-P.x,m.position.z-P.y):9,k_=Math.max(0,Math.min(1,(D_-.5)/1));m.userData.col.material.opacity=.42*k_;m.userData.col.visible=k_>.01;m.userData.flecha.visible=D_>.7;m.userData.g.visible=D_>.4;m.userData.aro.material.opacity=.35+.45*k_;{const h_=REP.chim&&REP.chim.userData.haz;if(h_){h_.material.opacity=.45*k_;h_.visible=k_>.01}}}"),
("{const g=REP.marca.userData.g.clone();","{const g=REP.marca.userData.g.clone();g.visible=true;"),
]
for p in('index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'):
    if not os.path.exists(p):continue
    s=open(p,encoding='utf8',newline='').read()
    if M in s:print('ya estaba',p);continue
    for a,b in C:
        assert s.count(a)==1,(p,s.count(a),a[:70]);s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='').write(s);print('actualizado',p)
