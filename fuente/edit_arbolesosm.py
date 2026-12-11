# Árboles de OpenStreetMap en su sitio real (las siete páginas; va al final de todo, después de edit_areal.py).
# Los árboles van en el arbolado de calle de vigo_mobiliario.json (herramientas/arboles_osm_hornear.py) con dos tipos nuevos:
# a[5]=13 conífera (copa cónica, TREE_GEO) y a[5]=14 frondosa (copa redonda, TREE_R). Aquí solo se le enseña al cargador
# del mobiliario a dibujarlos; como son 'arboles' de siempre, se mecen con el viento en WebGPU, se juntan en el móvil, etc.
import sys
FILES = sys.argv[1:] or ['index.html', 'webgl.html', 'indexm.html', 'gpu.html', 'gp.html', 'nav.html', 'navm.html']
A0 = "trocear(j.arboles.filter(a=>a[5]===0&&conif(a)),TREE_GEO,mt,ponT,'arboles',6);"
A1 = "trocear(j.arboles.filter(a=>(a[5]===0&&conif(a))||a[5]===13),TREE_GEO,mt,ponT,'arboles',6);"
B0 = "||a[5]===11||a[5]===12),TREE_R,mt,ponP,'arboles',6);"
B1 = "||a[5]===11||a[5]===12||a[5]===14),TREE_R,mt,ponP,'arboles',6);"
for f in FILES:
    s = open(f, encoding='utf8').read()
    if A1 in s and B1 in s: print('ya estaba arbolesosm', f); continue
    assert s.count(A0) == 1 and s.count(B0) == 1, (f, s.count(A0), s.count(B0))
    s = s.replace(A0, A1).replace(B0, B1)
    open(f, 'w', encoding='utf8').write(s); print('ok arbolesosm', f)
