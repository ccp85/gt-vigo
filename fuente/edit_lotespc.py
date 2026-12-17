# Lotes en el ordenador (va al final de todo; index, webgl y gpu). Volver a ejecutarlo no cambia nada.
# Medido en el PC del autor (NVIDIA, 20 núcleos): ~19-26 fps con la tarjeta gráfica sobrada, porque el procesador tardaba
# 25-33 ms por imagen en mandar unas 1.400-1.600 piezas sueltas (solo la AP-9 eran 411). lotes_pc.js junta las piezas
# quietas que comparten material (lo mismo que ya se hacía en el móvil, sin cambiar ningún material: ver allí).
# Con los lotes: de ~1.600 a ~1.000 dibujos por imagen. ?lotes=0 lo quita para comparar.
# Además, en el ordenador:
#  - el reflejo del mar se rehace una imagen sí y otra no (costaba ~8 ms por imagen, casi como la pantalla); entre medias
#    se sigue viendo el anterior, que está a 1/60 s y con el agua moviéndose no se nota. ?reflejo60=1 lo deja como antes.
#  - las pasadas de reflejo (mar y foto de 6 caras) ya no recalculan la posición de las 15.000 piezas de la escena: se
#    hace una vez por imagen, en la pantalla (2,2 ms cada vez).
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
JS = open(os.path.join(D, 'lotes_pc.js'), encoding='utf8').read().strip()
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html'] if os.path.exists(f)]
A = "\n// botones de arriba solo con su icono"
R = [("function aguaReflejo(){URF.uRfOn.value=0;",
      "function aguaReflejo(){if(!window.LITE&&!/[?&]reflejo60=1/.test(location.search)&&(ARF.k=(ARF.k||0)+1)%2&&URF.uRfOn.value===1&&ARF.rt)return;URF.uRfOn.value=0;")]
for f in FILES:
    s = open(f, encoding='utf8').read()
    if 'edit_lotespc.py' in s:
        print('ya estaba', f); continue
    for a, b in R:
        assert s.count(a) == 1, (f, a); s = s.replace(a, b)
    assert s.count(A) == 1, (f, 'ancla')
    s = s.replace(A, '\n' + JS + A)
    open(f, 'w', encoding='utf8').write(s); print('lotes pc', f)
