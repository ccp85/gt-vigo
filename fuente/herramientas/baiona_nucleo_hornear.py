# Baiona: el núcleo urbano rehecho desde datos reales (baionanucleo.js). Sustituye, dentro del recuadro del pueblo, las
# casas y calles del glb (que no se parecen al trazado real: casco con pocas calles, explanadas y casas sueltas) por:
#  · las huellas de los edificios del IGN (vía Overture Maps, con su número de plantas) y de OSM — 'baiona_edificios_overture.json';
#  · las calles, plazas, escaleiras y sendas de OpenStreetMap — 'baiona_osm_calles.json';
# todo pasado al mapa del juego con baiona_geo.py (semejanza + TPS sujeta al muro del paseo y a los monumentos).
# Salida: baiona_nucleo.json con
#  'caja': [x0, z0, x1, z1] recuadro del núcleo (lo viejo de dentro se esconde);
#  'ed': [tipo, paleta, plantas, y_min, y_suelo, [x,z,...] huella, [x,z,...] huella del tejado o [], ancho del faldón, fachada]
#        tipo 0 casa del casco vello, 1 casa/bloque del ensanche, 2 anexo bajo; el tejado es una huella metida hacia
#        dentro (faldones a la misma pendiente) o, si no sale limpia, cubierta plana;
#  'ca': [clase, ancho, acera, [x,z,y,...]] calles (clase 0 asfalto, 1 granito peatonal, 2 escaleiras);
#  'pz': [[x,z,y,...]] plazas peatonales;  'far': [x, z, y] farolas fernandinas;  'ras': ráster del núcleo (1 calle, 2 edificio) para las colisiones del
#        juego, los árboles y los muros de parcela que quedaban dentro de las casas o en mitad de la calle.
# También recoloca en baiona2_detalle.json los edificios singulares (Pazo de Mendoza, Casa da Navegación, Anunciada,
# Santa Liberata, Pavillón, Cova Terreña) sobre su huella real, y repinta dentro del núcleo el suelo de las parcelas
# (baiona_suelo.png de bouzas.js): patios enlosados junto a las casas, jardín de césped y prado en los claros.
# uso: python3 baiona_nucleo_hornear.py tris.json RAIZ_DEL_REPO   (al final de la cadena de Baiona)
import json, sys, os, math
import numpy as np, cv2
from shapely import wkt
from shapely.geometry import Polygon, Point, LineString
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nucleo_calles import superficies
from baiona_geo import construye, en
TRIS, RAIZ = sys.argv[1], sys.argv[2]
W_, sim = construye(RAIZ)
R4 = lambda v: round(float(v), 4)
X0, Z0, X1, Z1 = -52.0, 172.3, -36.3, 184.0                 # recuadro del núcleo
RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
M_ = 1 / 90.0                                                # 1 m en unidades del juego (horizontal, por la semejanza)
FH = .075                                                    # una planta
T = json.load(open(TRIS))
# el aplanado del paseo (baiona2.js) se aplica en el juego vértice a vértice a la malla del suelo: aquí igual, para que las
# alturas horneadas sean las del suelo ya aplanado (con triángulos grandes, no es lo mismo que sumarlo punto a punto)
_D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json')))
PL = _D2['paseoB'].get('plano')
def plano(x, z):
    if not PL: return 0.0
    fx = (x - PL['x0']) * PL['res'] - .5; fz = (z - PL['z0']) * PL['res'] - .5; i, j = int(math.floor(fx)), int(math.floor(fz))
    if not hasattr(plano, 'F'):
        F = np.zeros((PL['nz'], PL['nx']), np.float32)
        for r in PL['f']: F[r[0], r[1]:r[1] + len(r) - 2] = np.array(r[2:]) * 1e-4
        plano.F = F
    F = plano.F
    if i < 0 or j < 0 or i >= PL['nx'] - 1 or j >= PL['nz'] - 1: return 0.0
    u, v = fx - i, fz - j; return float((F[j, i] * (1 - u) + F[j, i + 1] * u) * (1 - v) + (F[j + 1, i] * (1 - u) + F[j + 1, i + 1] * u) * v)
def aplana(tri):
    tri = tri.copy()
    for v in tri: v[1] += plano(v[0], v[2])
    return tri
def sel(nm, pad=.3):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    return t[(t[:, :, 0].max(1) > X0 - pad) & (t[:, :, 0].min(1) < X1 + pad) & (t[:, :, 2].max(1) > Z0 - pad) & (t[:, :, 2].min(1) < Z1 + pad)]
def pts(P): return np.round(np.c_[(P[:, 0] - X0) * RES, (P[:, 1] - Z0) * RES] * 4).astype(np.int32)
# ---- suelo: cara de arriba del terreno (sin calzadas, aceras ni casas, que se esconden), con el aplanado del paseo
GY = np.full((NH, NW), -9.0, np.float32); TIERRA = np.zeros((NH, NW), np.uint8); MAR = np.zeros((NH, NW), np.uint8)
for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muelles'):
    t = sel(nm); nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .5 * np.linalg.norm(nr, axis=1) + 1e-12]
    for tri in t:
        tri = aplana(tri); px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(NW - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(NH - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6); y = (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32)
        blk = GY[j0:j1 + 1, i0:i1 + 1]; m = ins & (y > blk); blk[m] = y[m]
        if nm in ('tierra', 'verde', 'verde_paseo', 'roca'): TIERRA[j0:j1 + 1, i0:i1 + 1] |= ins.astype(np.uint8)
        if nm in ('playa', 'muelles'): MAR[j0:j1 + 1, i0:i1 + 1] |= ins.astype(np.uint8)
TIERRA &= (1 - MAR)
# altura de las calzadas y aceras viejas (para empalmar las calles nuevas con las de fuera sin escalón)
CALY = np.full((NH, NW), -9.0, np.float32)
for nm in ('calzada', 'aceras'):
    t = sel(nm); nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .7 * np.linalg.norm(nr, axis=1) + 1e-12]
    for tri in t:
        tri = aplana(tri); px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(NW - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(NH - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6); y = (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32)
        blk = CALY[j0:j1 + 1, i0:i1 + 1]; m = ins & (y > blk); blk[m] = y[m]
def alt_emp(x, z, d, extra=lambda x, z: 0.0):
    """altura de la superficie de calle en (x, z): el suelo y, a menos de 0,2 del borde (d), subiendo a la calzada vieja"""
    y = suelo(x, z)
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    blk = CALY[max(0, j - 2):j + 3, max(0, i - 2):i + 3] if (0 <= i < NW and 0 <= j < NH) else np.zeros((0,))
    yv = float(blk.max()) + extra(x, z) - .003 if blk.size and blk.max() > -8 else None
    if y is None: return yv if yv is not None else 0.0
    if d < .2 and yv is not None and yv > y:
        w = 1 - max(0.0, d) / .2; w = w * w * (3 - 2 * w); y = y + (yv - y) * w
    return y
def empalme(calles, dborde, extra=lambda x, z: 0.0):
    """las calles nuevas suben a la altura de la calzada vieja al llegar al borde (dentro de 0,2), sin escalón"""
    n = 0
    for c in calles:
        P = c[3]
        for k in range(0, len(P), 3):
            x, z = P[k], P[k + 1]; d = dborde(x, z)
            if d >= .2: continue
            i, j = int((x - X0) * RES), int((z - Z0) * RES)
            if not (0 <= i < NW and 0 <= j < NH): continue
            blk = CALY[max(0, j - 2):j + 3, max(0, i - 2):i + 3]
            if blk.max() < -8: continue
            yv = float(blk.max()) + extra(x, z) - .003; w = 1 - max(0.0, d) / .2; w = w * w * (3 - 2 * w)
            if yv > P[k + 2]: P[k + 2] = R4(P[k + 2] + (yv - P[k + 2]) * w); n += 1
    return n
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json')))
def suelo(x, z):
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    for r in range(0, 6):
        blk = GY[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if blk.size and blk.max() > -8: return float(blk.max())
    return None
# ---- lo que no se toca: el paseo (muro y su enlosado), los monumentos con modelo propio, el puerto
TR = [np.array(t['p'])[:, :2] for t in D2['paseoB']['tramos'] if len(t['p']) > 1]
from scipy.spatial import cKDTree
TRK = cKDTree(np.concatenate([np.array([a + (b - a) * f for f in np.linspace(0, 1, 6)]) for P in TR for a, b in zip(P[:-1], P[1:])]))
LOSAS = []
for L in D2['paseoB'].get('losas', []):
    F = np.array(L['f']); A = F[:, 0:2]; B = F[:, -3:-1]; LOSAS.append(Polygon(np.r_[A, B[::-1]]).buffer(.012))
D1 = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json')))
def rect(q): return Polygon(np.array(q).reshape(-1, 2))
# singulares: a su huella real
SING = {'mendoza': 'Concello de Baiona', 'navegacion': 'Casa da Navegación', 'anunciada': 'Igrexa da Anunciación', 'liberata': 'Capela de Santa Liberata de Baiona',
        'pabellon': 'Pavillón Municipal de Baiona', 'covaterrena': 'CPI de Cova Terreña'}
ED = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/baiona_edificios_overture.json')))
def a_juego(poly):
    c = np.array(poly.exterior.coords)[:-1]; P = W_(en(c[:, 1], c[:, 0])); return Polygon(P)
def eje(p):                                                  # ángulo del lado largo del rectángulo mínimo
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)[:4]; e1, e2 = r[1] - r[0], r[2] - r[1]
    e = e1 if np.hypot(*e1) >= np.hypot(*e2) else e2; return math.atan2(e[1], e[0])
nom = {}
for e in ED:
    if e['n']:
        g = wkt.loads(e['w']); g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area); nom.setdefault(e['n'], []).append(g)
movidos = {}
for k, n in SING.items():
    S = D2['singulares'].get(k)
    if not S or n not in nom: continue
    pj = a_juego(max(nom[n], key=lambda q: q.area)); c = pj.centroid
    q = np.array(S['quita']).reshape(-1, 2); e1 = q[1] - q[0]; e2 = q[2] - q[1]; ev = e1 if np.hypot(*e1) >= np.hypot(*e2) else e2
    viejo = math.atan2(ev[1], ev[0]); nuevo = eje(pj); dA = (nuevo - viejo + math.pi / 2) % math.pi - math.pi / 2
    ca, sa = math.cos(dA), math.sin(dA); qc = q - [S['x'], S['z']]; qn = np.c_[qc[:, 0] * ca - qc[:, 1] * sa, qc[:, 0] * sa + qc[:, 1] * ca] + [c.x, c.y]
    # en three.js el giro 'a' es alrededor de Y: x' = x cos a + z sin a, z' = -x sin a + z cos a -> girar dA en el plano (x,z) es a - dA
    y = suelo(c.x, c.y); movidos[k] = round(math.hypot(c.x - S['x'], c.y - S['z']), 3)
    S.update({'x': R4(c.x), 'z': R4(c.y), 'a': R4(S['a'] - dA), 'quita': [R4(v) for v in qn.ravel()], 'y': R4(y if y is not None else S['y'])})
print('singulares movidos (unidades):', movidos)
RESERVA = [rect(S['quita']).buffer(.01) for S in D2['singulares'].values()] + [rect(D1['colexiata']['quita']).buffer(.01)]
for nm, r in (('lonxa', .16), ('carabela', .3)):
    v = D1[nm]; RESERVA.append(Point(v[0], v[1]).buffer(r))
for v in (D2.get('trindade'), D2.get('marta')):
    if v: RESERVA.append(Point(v[0], v[1]).buffer(.07))
# ---- recuadro del núcleo en coordenadas reales (sin Monterreal ni Sabarís)
def en_nucleo(lat, lon): return 42.1105 < lat < 42.1222 and -8.8570 < lon < -8.8360 and not (lat > 42.1212 and lon < -8.8478)
CASCO = en(42.11955, -8.84985)[0]
RAS = np.zeros((NH, NW), np.uint8)
edif = []; quit_ = {'fuera': 0, 'mar': 0, 'paseo': 0, 'reserva': 0, 'chico': 0}
pal_rng = np.random.default_rng(11)
for e in ED:
    g = wkt.loads(e['w']); g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area)
    c = g.centroid
    if not en_nucleo(c.y, c.x): quit_['fuera'] += 1; continue
    area_m = g.area * 82570.69 * 110574.0                     # m²
    if area_m < 10: quit_['chico'] += 1; continue
    pj = a_juego(g).buffer(0)
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    pj = pj.simplify(.0018, preserve_topology=True); cc = pj.centroid
    if not (X0 + .02 < cc.x < X1 - .02 and Z0 + .02 < cc.y < Z1 - .02): quit_['fuera'] += 1; continue
    msk = np.zeros((NH, NW), np.uint8); cv2.fillPoly(msk, [pts(np.array(pj.exterior.coords))], 1, shift=2); n_ = msk.sum()
    if n_ == 0 or (msk & TIERRA).sum() < .7 * n_: quit_['mar'] += 1; continue
    if TRK.query([cc.x, cc.y])[0] < .2 or any(pj.intersects(L) for L in LOSAS): quit_['paseo'] += 1; continue
    if any(pj.intersects(r) and pj.intersection(r).area > .3 * pj.area for r in RESERVA): quit_['reserva'] += 1; continue
    P = np.array(pj.exterior.coords)[:-1]
    if Polygon(P).exterior.is_ccw: P = P[::-1]                # sentido horario en (x,z): normales hacia fuera en three.js
    ys = [suelo(x, z) for x, z in P]; ys = [v for v in ys if v is not None]
    if not ys: quit_['mar'] += 1; continue
    nf = e['nf'] or (max(1, round((e['h'] or 6) / 3)) if e['h'] else (2 if area_m > 40 else 1))
    dcas = math.hypot(*(en(c.y, c.x)[0] - CASCO))
    tipo = 2 if (nf == 1 and area_m < 45) else (0 if dcas < 260 else 1)
    pal = int(pal_rng.integers(0, 8))
    # tejado: huella metida hacia dentro a inglete; si cambia el número de vértices, cubierta plana
    w_ = min(.045, .42 * min(np.ptp((P - P.mean(0)) @ np.array([[math.cos(eje(pj)), -math.sin(eje(pj))], [math.sin(eje(pj)), math.cos(eje(pj))]]), axis=0)))
    ins = Polygon(P).buffer(-w_, join_style=2, mitre_limit=3.0) if w_ > .004 else None
    tej = []
    if ins is not None and not ins.is_empty and ins.geom_type == 'Polygon' and len(ins.exterior.coords) - 1 == len(P):
        Q = np.array(ins.exterior.coords)[:-1]
        # mismo orden que P: el vértice de Q más cercano a P[0] va primero
        if Polygon(Q).exterior.is_ccw: Q = Q[::-1]
        k0 = int(np.argmin(np.hypot(*(Q - P[0]).T))); Q = np.roll(Q, -k0, axis=0)
        if np.hypot(*(Q - P).T).max() < 3 * w_: tej = [R4(v) for v in Q.ravel()]
    edif.append([tipo, pal, int(nf), R4(min(ys) - .006), R4(max(ys)), [R4(v) for v in P.ravel()], tej, R4(w_)])
    RAS[msk > 0] = 2
print('edificios', len(edif), 'descartados', quit_, 'con tejado a faldones', sum(1 for e in edif if e[6]))
# ---- calles
OSMc = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/baiona_osm_calles.json')))
ANCHO = {'primary': (10, 2.2, 0), 'secondary': (9, 2, 0), 'tertiary': (8, 2, 0), 'residential': (6.5, 1.8, 0), 'unclassified': (6, 1.5, 0),
         'living_street': (5.5, 0, 1), 'service': (4.5, 0, 0), 'pedestrian': (6, 0, 1), 'footway': (3, 0, 1), 'steps': (3, 0, 2)}
calles = []; plazas = []
for w in OSMc:
    h = w['t'].get('highway')
    p = np.array(w['p'])
    if len(p) < 2: continue
    cerrado = len(p) > 3 and np.allclose(p[0], p[-1])
    if cerrado and (w['t'].get('area') == 'yes' or w['t'].get('place') == 'square' or w['t'].get('area:highway')):
        P = W_(en(p[:, 0], p[:, 1]))
        if not all(X0 < x < X1 and Z0 < z < Z1 for x, z in P): continue
        if TRK.query(P.mean(0))[0] < .2: continue
        pg = Polygon(P).buffer(0)
        if pg.geom_type != 'Polygon' or pg.area < 1e-4: continue
        Q = np.array(pg.simplify(.002).exterior.coords)[:-1]; ys = [suelo(x, z) for x, z in Q]
        if None in ys: continue
        plazas.append([v for (x, z), y in zip(Q, ys) for v in (R4(x), R4(z), R4(y))]); cv2.fillPoly(RAS, [pts(Q)], 1, shift=2); continue
    if h not in ANCHO or not all(en_nucleo(a, b) for a, b in p[[0, -1]]): continue
    if h == 'service' and w['t'].get('service') in ('parking_aisle', 'driveway'): continue
    P = W_(en(p[:, 0], p[:, 1]))
    # densificar cada 0,02 para que la cinta siga el terreno
    Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(1, int(np.hypot(*(b - a)) / .02)); Q += [a + (b - a) * f for f in np.linspace(0, 1, n + 1)[1:]]
    Q = np.array(Q); dent = (Q[:, 0] > X0) & (Q[:, 0] < X1) & (Q[:, 1] > Z0) & (Q[:, 1] < Z1)
    if dent.sum() < 2: continue
    an, ac, cl = ANCHO[h]
    if h in ('footway', 'pedestrian') and np.median(TRK.query(Q)[0]) < .22: continue     # ya está el enlosado del paseo
    # cortar en tramos dentro del recuadro y sobre tierra
    seg = []
    for (x, z), d_ in zip(Q, dent):
        i, j = int((x - X0) * RES), int((z - Z0) * RES); ok = d_ and 0 <= i < NW and 0 <= j < NH and (TIERRA[j, i] or GY[j, i] > -8)
        y = suelo(x, z) if ok else None
        if ok and y is not None: seg.append((x, z, y))
        else:
            if len(seg) > 1: calles.append([cl, R4(an * M_), R4(ac * M_), [R4(v) for q in seg for v in q]])
            seg = []
    if len(seg) > 1: calles.append([cl, R4(an * M_), R4(ac * M_), [R4(v) for q in seg for v in q]])
print('vértices empalmados con las calles de fuera', empalme(calles, lambda x, z: min(x - X0, X1 - x, z - Z0, Z1 - z)))
for c in calles:
    P = np.array(c[3]).reshape(-1, 3)[:, :2]; w = int(round((c[1] + 2 * c[2]) * RES))
    cv2.polylines(RAS, [pts(P)], False, 1, thickness=max(1, w), shift=2)
for e in edif:                                               # las casas mandan sobre la calle en el ráster
    cv2.fillPoly(RAS, [pts(np.array(e[5]).reshape(-1, 2))], 2, shift=2)
print('calles', len(calles), 'plazas', len(plazas))
# suelo de las parcelas (bouzas.js, baiona_suelo.png: R césped, G prado, B solado): dentro del núcleo se repinta con el
# trazado nuevo; junto a las casas, patio enlosado; más lejos, jardín de césped y, en los claros grandes, prado
from PIL import Image
J = json.load(open(os.path.join(RAIZ, 'baiona_jardin.json'))); mx0, mz0, mw, mh = J['mascara']
im = np.array(Image.open(os.path.join(RAIZ, 'baiona_suelo.png')).convert('RGB')); PH_, PW_ = im.shape[:2]; pr = PW_ / mw
ed_m = (RAS == 2).astype(np.uint8); dist = cv2.distanceTransform((1 - ed_m), cv2.DIST_L2, 3) / RES
for j in range(PH_):
    z = mz0 + (j + .5) / pr
    if not (Z0 < z < Z1): continue
    for i in range(PW_):
        x = mx0 + (i + .5) / pr
        if not (X0 < x < X1): continue
        jj, ii = int((z - Z0) * RES), int((x - X0) * RES)
        if not TIERRA[jj, ii]: continue
        d = dist[jj, ii]
        im[j, i] = (0, 0, 255) if (RAS[jj, ii] or d < .03) else ((255, 0, 0) if d < .12 else (60, 200, 0))
Image.fromarray(im).save(os.path.join(RAIZ, 'baiona_suelo.png'))
rle = []
for j in range(NH):
    r = RAS[j].astype(int); ch = np.flatnonzero(np.diff(np.r_[-1, r, -1]) != 0); fila = []
    for a, b in zip(ch[:-1], ch[1:]): fila += [int(r[a]), int(b - a)]
    rle.append(fila)
# ---- fachadas del casco y del frente marítimo (Street View jun 2026): 9.º campo de cada casa, 'fa'
#  1 · frente marítimo (Elduayen, Ventura Misa, Ribeira): bajo de granito con soportal o tienda y galería blanca corrida en
#      las plantas, como las de las fotos del paseo;  2 · granito con balcones de forja (casas de piedra del casco y del
#      frente);  3 · encalado de color con galería blanca solo en la última planta.  Las paredes que no dan a la calle
#      se quedan genéricas (lo decide baionanucleo.js mirando el ráster).
rf = np.random.default_rng(31); nfa = [0, 0, 0, 0]
for e in edif:
    if e[0] != 0 or e[2] < 2: e.append(0); continue
    P = np.array(e[5]).reshape(-1, 2); dpas = TRK.query(P.mean(0))[0]
    if dpas < .55: fa = 1 if rf.random() < .7 else 2
    else: r_ = rf.random(); fa = 3 if r_ < .35 else (2 if r_ < .6 else 0)
    e.append(int(fa)); nfa[fa] += 1
print('fachadas (ninguna, galería, granito, color con galería):', nfa)
# ---- farolas fernandinas de tres brazos: en las aceras de las calles de coches y, en el casco, junto a la fachada
far = []; FT = cKDTree(np.zeros((1, 2)) + 999)
def libre(x, z, r):
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    if not (0 <= i < NW and 0 <= j < NH) or RAS[j, i] == 2: return False
    return all(math.hypot(x - a[0], z - a[1]) > r for a in far[-60:]) and FT.query([x, z])[0] > r
for k_, (cl, an, ac, Pp) in enumerate(calles):
    P = np.array(Pp).reshape(-1, 3)
    if len(P) < 3 or cl == 2: continue
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]; paso = .28 if cl == 0 else .24
    off = (an / 2 + ac * .6) if (cl == 0 and ac > 0) else (an / 2 - .006 if cl == 1 else None)
    if off is None: continue
    for n_, d_ in enumerate(np.arange(.08, L[-1] - .05, paso)):
        i = min(len(P) - 2, int(np.searchsorted(L, d_) - 1)); i = max(i, 0); f_ = (d_ - L[i]) / max(1e-6, L[i + 1] - L[i])
        x, z, y = P[i] + (P[i + 1] - P[i]) * f_; dx, dz = P[i + 1, :2] - P[i, :2]; l = math.hypot(dx, dz) or 1
        lado = 1 if (n_ + k_) % 2 == 0 else -1; nx, nz = -dz / l * lado, dx / l * lado
        fx, fz = x + nx * off, z + nz * off
        if libre(fx, fz, .12): far.append([R4(fx), R4(fz), R4(y + .002)])
    if len(far) % 200 == 0 and far: FT = cKDTree(np.array(far)[:, :2])
FT = cKDTree(np.array(far)[:, :2]) if far else FT
print('farolas', len(far))
cap = superficies(calles, plazas, lambda x, z: alt_emp(x, z, (lambda x, z: min(x - X0, X1 - x, z - Z0, Z1 - z))(x, z)))
print('superficies de calle', {k: (len(v), sum(len(r) // 3 for p in v for r in p)) for k, v in cap.items()})
OUT = {'caja': [X0, Z0, X1, Z1], 'fh': FH, 'ed': edif, 'ca': [], 'nca': len(calles), 'cap': cap, 'far': far, 'pz': plazas, 'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
open(os.path.join(RAIZ, 'baiona_nucleo.json'), 'w').write(json.dumps(OUT, separators=(',', ':')))
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
print('baiona_nucleo.json', os.path.getsize(os.path.join(RAIZ, 'baiona_nucleo.json')) // 1024, 'KB')
cv2.imwrite('/tmp/nucleo_ras.png', RAS * 120)
