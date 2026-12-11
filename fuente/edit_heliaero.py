# Helicóptero: sale de la plataforma del aeropuerto de Peinador y sube más (techo relativo al suelo, no fijo)
# Uso: python3 fuente/edit_heliaero.py (las siete páginas y fuente/peinador.js)
import sys
PAGS=['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html']
R=[("P.z+=P.vz*dt;P.z=Math.min(P.z,4.2);",
    "P.z+=P.vz*dt;P.z=Math.min(P.z,Math.max(6,groundY(P.x,P.y)+3.6));   // techo: unos 250 m sobre el suelo (más alto sobre los montes)"),
   ("if(modo==='heli'){const v=APARC.find(v=>v.tipo==='heli'&&cercaIni(v));if(v){APARC.splice(APARC.indexOf(v),1);scene.remove(v.g);Object.assign(P,{x:v.x,y:v.y,a:v.a,v:0,z:v.z+.3,vz:0})}else Object.assign(P,{z:groundY(P.x,P.y)+.3,vz:0});",
    "if(modo==='heli'){// sale de la plataforma de helicópteros del aeropuerto de Peinador (la H amarilla)\n   let ini=null;try{if(typeof PED!=='undefined'&&PED.RC){const D=PED,t=-2.6,s=-4.45;ini={x:D.RC[0]+t*D.D[0]+s*D.E[0],y:D.RC[1]+t*D.D[1]+s*D.E[1],a:-Math.atan2(D.E[1],D.E[0])+Math.PI,z:D.HA+.015}}}catch(e){ini=null}\n   if(ini){window.__HELI_INI=[ini.x,ini.y];const q=APARC.find(v=>v.tipo==='heli'&&Math.hypot(v.x-ini.x,v.y-ini.y)<.2);if(q){APARC.splice(APARC.indexOf(q),1);scene.remove(q.g)}\n    Object.assign(P,{x:ini.x,y:ini.y,a:ini.a,v:0,z:Math.max(ini.z,groundY(ini.x,ini.y))+.05,vz:0});try{gestionarZonas(99)}catch(e){}}\n   else{const v=APARC.find(v=>v.tipo==='heli'&&cercaIni(v));if(v){APARC.splice(APARC.indexOf(v),1);scene.remove(v.g);Object.assign(P,{x:v.x,y:v.y,a:v.a,v:0,z:v.z+.3,vz:0})}else Object.assign(P,{z:groundY(P.x,P.y)+.3,vz:0})}"),
   ("if(!PEI.aparcHecho&&typeof mkHeli==='function'){const g=mkHeli()",
    "if(!PEI.aparcHecho&&typeof mkHeli==='function'&&!(window.__HELI_INI&&Math.hypot(p[0]-__HELI_INI[0],p[1]-__HELI_INI[1])<.2)){const g=mkHeli()")]
def fix(f,reglas):
  s=open(f,encoding='utf8').read()
  for a,b in reglas:
    if b in s: continue
    assert s.count(a)==1,(f,a[:50],s.count(a));s=s.replace(a,b)
  open(f,'w',encoding='utf8').write(s)
for f in PAGS: fix(f,R)
fix('fuente/peinador.js',R[2:])
print('ok')
