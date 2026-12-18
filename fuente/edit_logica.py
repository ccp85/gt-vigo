# Menos trabajo por imagen en la lógica del juego (va al final de todo, en las siete páginas). Volver a ejecutarlo no
# cambia nada. Medido con el perfilador conduciendo por el centro (lógica sin dibujar):
# 1) updateCar: el rayo que acerca la cámara cuando hay un muro detrás (window.OBST) se lanzaba en cada imagen contra
#    todas las piezas de obstáculo: ~1/4 de la lógica. Ahora cada 3 imágenes (la cámara ya se acerca suavizada).
# 2) fachSube: los trozos de detalles de fachada con alguna pared sin suelo encontrado se volvían a colocar enteros cada
#    15 imágenes, para siempre. Ahora se reintentan como mucho 8 veces.
import sys, os
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
R = [
    ("if(window.OBST){const dir=new THREE.Vector3(-dx*wd,hgt-.05,-dz*wd);const L=dir.length();dir.normalize();RC.set(head,dir);RC.far=L;const hit=RC.intersectObjects(window.OBST,false)[0];if(hit)wd*=Math.max(.35,(hit.distance-.04)/L)}",
     "if(window.OBST){const OB=window.__OBC||(window.__OBC={k:0,f:1});if(++OB.k>=3||PIE){OB.k=0;const dir=new THREE.Vector3(-dx*wd,hgt-.05,-dz*wd);const L=dir.length();dir.normalize();RC.set(head,dir);RC.far=L;const hit=RC.intersectObjects(window.OBST,false)[0];OB.f=hit?Math.max(.35,(hit.distance-.04)/L):1}wd*=OB.f}/*edit_logica.py*/"),
    ("im.instanceMatrix.needsUpdate=true}\n t.sub=ok}",
     "im.instanceMatrix.needsUpdate=true}\n t.int=(t.int||0)+1;t.sub=ok||t.int>=8}"),
]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_logica.py' in s:
        print('ya estaba', f); continue
    n = 0
    for a, b in R:
        c = s.count(a)
        if c == 0: print('  sin', f, a[:30]); continue
        assert c == 1, (f, a[:30]); s = s.replace(a, b); n += 1
    open(f, 'w', encoding='utf8').write(s); print('logica', f, n)
