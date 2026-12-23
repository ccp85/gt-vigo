#!/usr/bin/env python3
"""Sin parón al entrar y salir del agua (dic 2026), en las siete páginas. Va al final de todo.
El nadador traía una luz propia: al añadirla o quitarla, three.js rehacía todos los materiales a la vista (unos segundos parado).
Ahora la luz se toma prestada (nadLuz) y el nadador se hace una sola vez (nadHaz), los dos en nadopro.js; necesita además las versiones
de dic 2026 de gpu_noche.js y pantallacarga.js. Repetible.
uso: python3 fuente/edit_nadosinparon.py [paginas]"""
import sys
for f in sys.argv[1:] or ['index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html']:
    s=open(f,encoding='utf8').read()
    assert 'function nadLuz(' in s,(f,'falta edit_nadopro.py')
    if 'const nad=nadHaz();' in s:print('ya estaba',f);continue
    def r(a,b):
        global s
        assert s.count(a)==1,(f,s.count(a),a[:90]);s=s.replace(a,b)
    # nado libre: nadador guardado, sin luz en la escena
    i=s.index("function nadoEntra(x,y){");a=s.index(" const nad=new THREE.Group(),piv=",i);b=s.index("nad.position.set(x,B.WY-.012,y);scene.add(nad);",a);assert 0<b-a<900,(f,b-a)
    s=s[:a]+" const nad=nadHaz();"+s[b:]
    # misión del regalo perdido: su figura es otra, pero tampoco trae luz
    r("const lz=new THREE.PointLight(0xa8ecff,0,.9,1.5);lz.position.set(.05,.02,0);nad.add(lz);nad.userData.luz=lz;","nad.userData.luz={intensity:0};")
    # la luz se coloca cuando ya se sabe si la cámara está bajo el agua, y se devuelve al salir
    r("window.__BAJO=camBajo;","window.__BAJO=camBajo;nadLuz(N_);")
    r("function buceoLimpia(sube){const B=BUC;","function buceoLimpia(sube){const B=BUC;nadLuz(null);")
    open(f,'w',encoding='utf8').write(s);print('ok nado sin parón',f)
