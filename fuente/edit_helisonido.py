# Sonido del helicóptero: el rotor se oye mucho más fuerte (y algo menos sordo) y la radio baja mientras vuelas con él.
# El resto de vehículos sigue igual (radio a .42). Uso, desde la raíz: python3 fuente/edit_helisonido.py (las siete páginas; se puede repetir)
import sys
PAGS=sys.argv[1:] or ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html']
# (antes, después, veces)
R=[("rotG.gain.setTargetAtTime(hel?(HELI.posado&&!keys.alt_up?.06:.22):0,ct,.2)",
    "rotG.gain.setTargetAtTime(hel?(HELI.posado&&!keys.alt_up?.5:1.3):0,ct,.2)",1),
   ("rf.type='lowpass';rf.frequency.value=320;rotG=","rf.type='lowpass';rf.frequency.value=520;rotG=",1),
   ("g.gain.setTargetAtTime(MODO==='heli'?.3:.42,ct,.3)","g.gain.setTargetAtTime(MODO==='heli'?.12:.42,ct,.3)",2)]   # canciones mp3 y sintetizadas
for f in PAGS:
  s=open(f,encoding='utf8',newline='').read()
  for a,b,n in R:
    if s.count(b)==n and a not in s: continue
    assert s.count(a)==n,(f,a[:50],s.count(a));s=s.replace(a,b)
  open(f,'w',encoding='utf8',newline='').write(s);print('ok',f)
