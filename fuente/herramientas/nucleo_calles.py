# Superficies de calle limpias para los núcleos rehechos (baiona_nucleo_hornear.py, sabaris_nucleo_hornear.py).
# En vez de una cinta por cada vía de OSM (que en los cruces y glorietas se solapan y hacen picos con los tramos cortos),
# se juntan todas las vías de cada capa en un único polígono (unión de los ejes engordados a su ancho, con juntas y
# remates redondeados) y se guarda su contorno con huecos; baionanucleo.js lo triangula. Capas: 'asf' calzada de asfalto,
# 'ace' aceras (debajo del asfalto, más anchas), 'gra' granito peatonal (rúas, sendas y prazas) y 'esc' escaleiras.
# Cada vértice lleva su altura (hfun), con el contorno densificado cada 0,03 para que siga el terreno.
import numpy as np
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
R4 = lambda v: round(float(v), 4)
def _dens(coords, paso=.03):
    out = []
    for a, b in zip(coords[:-1], coords[1:]):
        a, b = np.array(a), np.array(b); n = max(1, int(np.hypot(*(b - a)) / paso)); out += [a + (b - a) * f for f in np.linspace(0, 1, n, endpoint=False)]
    return out
def superficies(calles, plazas, hfun, cierra=0):
    """cierra > 0: rellena de asfalto las rendijas entre calzadas paralelas y quita las astillas de acera más finas que eso
    calles: [clase, ancho, acera, [x,z,y,...]]; plazas: [[x,z,y,...]]; hfun(x,z) -> altura del suelo"""
    asf, ace, gra, esc = [], [], [], []
    for cl, an, ac, P in calles:
        L = np.array(P).reshape(-1, 3)[:, :2]
        if len(L) < 2: continue
        ln = LineString(L)
        if cl == 0:
            asf.append(ln.buffer(an / 2, cap_style=1, join_style=1, quad_segs=4))
            if ac > 0: ace.append(ln.buffer(an / 2 + ac, cap_style=1, join_style=1, quad_segs=4))
        elif cl == 2: esc.append(ln.buffer(an / 2, cap_style=2, join_style=2))
        else: gra.append(ln.buffer(an / 2, cap_style=1, join_style=1, quad_segs=4))
    for P in plazas:
        pg = Polygon(np.array(P).reshape(-1, 3)[:, :2]).buffer(0)
        if not pg.is_empty: gra.append(pg)
    if cierra and asf: asf = [unary_union(asf).buffer(cierra, quad_segs=3).buffer(-cierra, quad_segs=3)]
    out = {}
    for k, lst in (('asf', asf), ('ace', ace), ('gra', gra), ('esc', esc)):
        if not lst: out[k] = []; continue
        U = unary_union(lst).simplify(.0015)
        if k in ('gra', 'ace') and asf: U = U.difference(unary_union(asf)).buffer(0)     # ni el granito ni la acera se meten bajo el asfalto
        if cierra and k == 'ace': U = U.buffer(-.006, quad_segs=2).buffer(.006, quad_segs=2)
        geoms = [U] if U.geom_type == 'Polygon' else [g for g in getattr(U, 'geoms', []) if g.geom_type == 'Polygon']
        polys = []
        for g in geoms:
            if g.area < 2e-5: continue
            anillos = []
            for ring in [g.exterior] + list(g.interiors):
                C = _dens(list(ring.coords))
                if len(C) < 3: continue
                anillos.append([v for x, z in C for v in (round(float(x), 3), round(float(z), 3), R4(hfun(x, z)))])
            if anillos: polys.append(anillos)
        out[k] = polys
    return out
