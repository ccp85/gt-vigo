# El coche no desaparece al bajarse con la vista interior.
# Con la cámara interior (🎥 / C) las piezas del coche se esconden para ver la cabina; al bajarse, el coche aparcado se
# copiaba con esas piezas aún escondidas, y al volver a subir el coche del jugador las heredaba: solo se veía su sombra.
# Ahora, antes de copiar el coche, se sale de la vista interior (vuelven a verse todas sus piezas).
# Va al final de todo, en las siete páginas.
import sys,os
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','gp.html','nav.html','navm.html','webgl.html','gpu.html'] if os.path.exists(f)]
A="function copiaCoche(col){const g=car.clone(true);"
B="function copiaCoche(col){try{if(typeof window.cabOff==='function')window.cabOff()}catch(_){}/* edit_cochevisible.py */const g=car.clone(true);"
for f in FILES:
    s=open(f,encoding='utf8').read()
    if 'edit_cochevisible.py' in s:print('ya estaba',f);continue
    if s.count(A)!=1:print('sin ancla',f);continue
    s=s.replace(A,B)
    open(f,'w',encoding='utf8').write(s);print('ok cochevisible',f)
