# Sabarís y la urbanización Puente Romano rehechos desde datos reales (baionanucleo.js, como el núcleo de Baiona).
# El mapa del juego aquí no se parece al real: la ría del Miñor se mete tierra adentro y se come el borde este de la
# urbanización, y las casas del catastro del juego no siguen las hileras de adosados. Se levanta de nuevo:
#  · las huellas de los edificios del IGN (vía Overture Maps) con su número de plantas — 'sabaris_edificios_overture.json';
#  · las calles de OpenStreetMap con su ancho — 'sabaris_osm.json' (también la costa, la ría y las zonas verdes);
#  · tierra nueva donde el juego tenía agua y de verdad hay tierra (entre la orilla de la ría de OSM y la del juego),
#    con su ribazo hasta el agua;
#  · la pradera central de la urbanización con sus árboles, en el jardín real de OSM;
# todo pasado al mapa del juego con sabaris_geo.py (semejanza + TPS sujeta a la costa, la ría y las carreteras).
# Salida: sabaris_nucleo.json, con el mismo formato que baiona_nucleo.json más 'zona': 'mascara' (solo se esconde lo viejo
# cerca de lo nuevo, nunca la otra orilla, que es Nigrán; en el ráster, 3 = zona, 4 = tierra nueva, 5 = río, que no se
# toca para que se queden los tableros de los puentes, 6 = borde de la zona 7 = calle
# nueva en el borde, donde la calzada vieja de debajo se queda para empalmar, y 8 = alrededor de un puente nuevo); 'pu' son los
# puentes reales de OSM (la Ponte Nova de la PO-552 y los del Groba): tablero recto entre estribos, con pretil, 'tierra' (polígonos
# de tierra nueva, a la altura 'yt') y 'arb' (árboles: x, z, y, tipo, escala).
# También mueve el club social de sabaris_detalle.json (piscinas, pistas y edificio) a su sitio real, junto a las
# piscinas de OSM, y repinta el suelo de las parcelas (baiona_suelo.png) dentro de la zona.
# uso: python3 sabaris_nucleo_hornear.py tris.json RAIZ_DEL_REPO   (después de baiona_nucleo_hornear.py)
import json, sys, os, math
import numpy as np, cv2
from shapely import wkt
from shapely.geometry import Polygon, Point
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nucleo_calles import superficies
from baiona_geo import en
from sabaris_geo import construye
TRIS, RAIZ = sys.argv[1], sys.argv[2]
T = json.load(open(TRIS))
W_, sim, info = construye(RAIZ, T); print('encaje', {k: round(float(v), 3) for k, v in info.items()})
R4 = lambda v: round(float(v), 4)
X0, Z0, X1, Z1 = -24.0, 177.5, -8.0, 191.5
RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
M_ = 1 / 92.0; FH = .075
def sel(nm, pad=.3):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    return t[(t[:, :, 0].max(1) > X0 - pad) & (t[:, :, 0].min(1) < X1 + pad) & (t[:, :, 2].max(1) > Z0 - pad) & (t[:, :, 2].min(1) < Z1 + pad)]
def pts(P): return np.round(np.c_[(P[:, 0] - X0) * RES, (P[:, 1] - Z0) * RES] * 4).astype(np.int32)
GY = np.full((NH, NW), -9.0, np.float32); TIERRA = np.zeros((NH, NW), np.uint8)
for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'playa'):
    t = sel(nm); nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .5 * np.linalg.norm(nr, axis=1) + 1e-12]
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(NW - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(NH - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6); y = (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32)
        blk = GY[j0:j1 + 1, i0:i1 + 1]; m = ins & (y > blk); blk[m] = y[m]
        if nm != 'playa': TIERRA[j0:j1 + 1, i0:i1 + 1] |= ins.astype(np.uint8)
TJUEGO = TIERRA.copy()
# ---- la ría de verdad: costa de OSM (que en la ría del Miñor es la orilla) y relleno desde puntos de mar
# altura de las calzadas y aceras viejas (para empalmar las calles nuevas con las de fuera sin escalón)
CALY = np.full((NH, NW), -9.0, np.float32)
for nm in ('calzada', 'aceras'):
    t = sel(nm); nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .7 * np.linalg.norm(nr, axis=1) + 1e-12]
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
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
OSM = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/sabaris_osm.json')))
L = np.zeros((NH, NW), np.uint8)
for w in OSM:
    if w['t'].get('natural') == 'coastline':
        p = np.array(w['p']); cv2.polylines(L, [np.round(np.c_[(W_(en(p[:, 0], p[:, 1])) - [X0, Z0]) * RES]).astype(np.int32)], False, 1, 3)
F = L.copy(); mm = np.zeros((NH + 2, NW + 2), np.uint8)
for lat, lon in ((42.1205, -8.8235), (42.1185, -8.8110), (42.1150, -8.8095), (42.1210, -8.8190)):
    x, z = W_(en(lat, lon))[0]; i, j = int((x - X0) * RES), int((z - Z0) * RES)
    if 0 <= i < NW and 0 <= j < NH and F[j, i] == 0: cv2.floodFill(F, mm, (i, j), 2)
MARR = F == 2
# tierra nueva: agua en el juego, tierra de verdad, en la orilla oeste de la ría (al este de la urbanización)
xs = X0 + (np.arange(NW) + .5) / RES; zs = Z0 + (np.arange(NH) + .5) / RES; XX, ZZ = np.meshgrid(xs, zs)
NUEVA = (TJUEGO == 0) & ~MARR & (XX > -15.2) & (ZZ > 179.8) & (ZZ < 188.6)
NUEVA = cv2.morphologyEx(NUEVA.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0
YN = .022
GY[NUEVA] = YN; TIERRA[NUEVA] = 1
tierra = []
cs, _ = cv2.findContours(NUEVA.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
for c in cs:
    if cv2.contourArea(c) < 40: continue
    c = cv2.approxPolyDP(c, 1.5, True)[:, 0, :].astype(float); P = np.c_[X0 + c[:, 0] / RES, Z0 + c[:, 1] / RES]
    tierra.append([R4(v) for v in P.ravel()])
print('tierra nueva', round(NUEVA.sum() / RES / RES, 2), 'u²', len(tierra), 'trozos')
def suelo(x, z):
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    for r in range(0, 6):
        blk = GY[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if blk.size and blk.max() > -8: return float(blk.max())
    return None
def en_region(lat, lon): return 42.1035 < lat < 42.1215 and -8.8335 < lon < -8.8085 and not (lon > -8.8122 and lat > 42.1143)
def a_juego(poly):
    c = np.array(poly.exterior.coords)[:-1]; return Polygon(W_(en(c[:, 1], c[:, 0])))
def eje(p):
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)[:4]; e1, e2 = r[1] - r[0], r[2] - r[1]
    e = e1 if np.hypot(*e1) >= np.hypot(*e2) else e2; return math.atan2(e[1], e[0])
# ---- el club social a su sitio: piscina grande de OSM
SD = json.load(open(os.path.join(RAIZ, 'sabaris_detalle.json'))); CL = SD.get('club', {})
pisc = [Polygon(np.array(w['p'])[:, ::-1]) for w in OSM if w['t'].get('leisure') == 'swimming_pool' and np.allclose(w['p'][0], w['p'][-1])]
pisc = [p for p in pisc if 42.1115 < p.centroid.y < 42.1125 and -8.8150 < p.centroid.x < -8.8138]
RESERVA = []
if CL.get('piscina') and pisc:
    big = max(pisc, key=lambda p: p.area); cj = a_juego(big).centroid; q = CL['piscina']; dx, dz = cj.x - (q[0] + q[2]) / 2, cj.y - (q[1] + q[3]) / 2
    for k, r in CL.items():
        if isinstance(r, list) and len(r) >= 4 and isinstance(r[0], (int, float)):
            r[0] += dx; r[2] += dx; r[1] += dz; r[3] += dz
            y = suelo((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
            if y is not None and len(r) >= 6: r[4] = R4(y); r[5] = R4(y + .004)
            for i in range(4): r[i] = R4(r[i])
            RESERVA.append(Polygon([(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]).buffer(.012))
    SD['ocultar'] = [[R4(r[0] - .02), R4(r[1] - .02), R4(r[2] + .02), R4(r[3] + .02), r[4]] for k, r in CL.items() if isinstance(r, list) and len(r) >= 6 and isinstance(r[0], (int, float))]
    print('club movido', round(dx, 3), round(dz, 3))
# ---- casas
ED = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/sabaris_edificios_overture.json')))
RAS = np.zeros((NH, NW), np.uint8); edif = []; quit_ = {'fuera': 0, 'mar': 0, 'reserva': 0, 'chico': 0}
pal_rng = np.random.default_rng(13)
for e in ED:
    g = wkt.loads(e['w']); g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area); c = g.centroid
    if not en_region(c.y, c.x): quit_['fuera'] += 1; continue
    area_m = g.area * 82570.69 * 110574.0
    if area_m < 10: quit_['chico'] += 1; continue
    pj = a_juego(g).buffer(0)
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    pj = pj.simplify(.0018, preserve_topology=True); cc = pj.centroid
    if not (X0 + .02 < cc.x < X1 - .02 and Z0 + .02 < cc.y < Z1 - .02): quit_['fuera'] += 1; continue
    msk = np.zeros((NH, NW), np.uint8); cv2.fillPoly(msk, [pts(np.array(pj.exterior.coords))], 1, shift=2); n_ = msk.sum()
    if n_ == 0 or (msk & TIERRA).sum() < .7 * n_: quit_['mar'] += 1; continue
    if any(pj.intersects(r) for r in RESERVA): quit_['reserva'] += 1; continue
    P = np.array(pj.exterior.coords)[:-1]
    if Polygon(P).exterior.is_ccw: P = P[::-1]
    ys = [v for v in (suelo(x, z) for x, z in P) if v is not None]
    if not ys: quit_['mar'] += 1; continue
    nf = e['nf'] or (max(1, round((e['h'] or 6) / 3)) if e['h'] else (2 if area_m > 40 else 1))
    tipo = 2 if (nf == 1 and area_m < 45) else 1
    pal = int(pal_rng.integers(0, 8))
    ang = eje(pj); rot = np.array([[math.cos(ang), -math.sin(ang)], [math.sin(ang), math.cos(ang)]])
    w_ = min(.045, .42 * min(np.ptp((P - P.mean(0)) @ rot, axis=0)))
    ins = Polygon(P).buffer(-w_, join_style=2, mitre_limit=3.0) if w_ > .004 else None
    tej = []
    if ins is not None and not ins.is_empty and ins.geom_type == 'Polygon' and len(ins.exterior.coords) - 1 == len(P):
        Q = np.array(ins.exterior.coords)[:-1]
        if Polygon(Q).exterior.is_ccw: Q = Q[::-1]
        Q = np.roll(Q, -int(np.argmin(np.hypot(*(Q - P[0]).T))), axis=0)
        if np.hypot(*(Q - P).T).max() < 3 * w_: tej = [R4(v) for v in Q.ravel()]
    edif.append([tipo, pal, int(nf), R4(min(ys) - .006), R4(max(ys)), [R4(v) for v in P.ravel()], tej, R4(w_)])
    RAS[msk > 0] = 2
print('edificios', len(edif), 'descartados', quit_, 'con tejado a faldones', sum(1 for e in edif if e[6]))
# ---- calles
ANCHO = {'primary': (10, 2.2, 0), 'secondary': (9, 2, 0), 'tertiary': (8, 2, 0), 'residential': (6.5, 1.8, 0), 'unclassified': (6, 1.5, 0),
         'living_street': (5.5, 0, 1), 'service': (4.5, 0, 0), 'pedestrian': (6, 0, 1), 'footway': (2.5, 0, 1), 'steps': (2.5, 0, 2)}
calles = []; plazas = []; puentes = []
for w in OSM:
    h = w['t'].get('highway'); p = np.array(w['p'])
    if h not in ANCHO or len(p) < 2 or not any(en_region(a, b) for a, b in p): continue
    if h == 'service' and w['t'].get('service') in ('parking_aisle', 'driveway'): continue
    if w['t'].get('bridge') == 'yes' and h in ('footway', 'pedestrian', 'steps'): continue   # la Ponte Románica tiene su modelo (nigran.js)
    if w['t'].get('bridge') == 'yes':                             # puentes: tablero recto entre las alturas de sus dos estribos
        P = W_(en(p[:, 0], p[:, 1])); Q = [P[0]]
        for a_, b_ in zip(P[:-1], P[1:]):
            n = max(1, int(np.hypot(*(b_ - a_)) / .02)); Q += [a_ + (b_ - a_) * f for f in np.linspace(0, 1, n + 1)[1:]]
        Q = np.array(Q)
        if not all(X0 < x < X1 and Z0 < z < Z1 for x, z in Q[[0, -1]]): continue
        def ext(x, z):
            i, j = int((x - X0) * RES), int((z - Z0) * RES)
            c = CALY[max(0, j - 3):j + 4, max(0, i - 3):i + 4]
            if c.size and c.max() > -8: return float(c.max())
            return suelo(x, z)
        ya, yb = ext(*Q[0]), ext(*Q[-1])
        if ya is None or yb is None: continue
        an, ac, cl = ANCHO.get(h, (4, 0, 1)); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; L /= L[-1] or 1
        seg = [(x, z, ya + (yb - ya) * f + .004) for (x, z), f in zip(Q, L)]
        calles.append([cl, R4(an * M_), 0.0, [R4(v) for q in seg for v in q]]); puentes.append([R4(an * M_), [R4(v) for q in seg for v in q]]); continue
    P = W_(en(p[:, 0], p[:, 1])); Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(1, int(np.hypot(*(b - a)) / .02)); Q += [a + (b - a) * f for f in np.linspace(0, 1, n + 1)[1:]]
    Q = np.array(Q); an, ac, cl = ANCHO[h]; seg = []
    for x, z in Q:
        i, j = int((x - X0) * RES), int((z - Z0) * RES); den_ = X0 < x < X1 and Z0 < z < Z1 and 0 <= i < NW and 0 <= j < NH
        ok = den_ and bool(TIERRA[j, i]); y = suelo(x, z) if ok else None
        if den_ and not ok and CALY[j, i] > -8: ok, y = True, float(CALY[j, i])        # sobre el agua, por el tablero del puente viejo
        if ok and y is not None: seg.append((x, z, y))
        else:
            if len(seg) > 1: calles.append([cl, R4(an * M_), R4(ac * M_), [R4(v) for q in seg for v in q]])
            seg = []
    if len(seg) > 1: calles.append([cl, R4(an * M_), R4(ac * M_), [R4(v) for q in seg for v in q]])
for c in calles:
    P = np.array(c[3]).reshape(-1, 3)[:, :2]; cv2.polylines(RAS, [pts(P)], False, 1, thickness=max(1, int(round((c[1] + 2 * c[2]) * RES))), shift=2)
for e in edif: cv2.fillPoly(RAS, [pts(np.array(e[5]).reshape(-1, 2))], 2, shift=2)
print('calles', len(calles))
# ---- pradera central de la urbanización (jardín de OSM) con árboles; y zona: cerca de lo nuevo
arb = []; rng = np.random.default_rng(5)
for w in OSM:
    if w['t'].get('leisure') in ('garden', 'park') and np.allclose(w['p'][0], w['p'][-1]):
        p = np.array(w['p']); c = p.mean(0)
        if not (42.1118 < c[0] < 42.1140 and -8.8160 < c[1] < -8.8120): continue
        pg = Polygon(W_(en(p[:, 0], p[:, 1]))).buffer(-.012)
        if pg.is_empty: continue
        minx, minz, maxx, maxz = pg.bounds; n = int(pg.area / .006) + 3
        for _ in range(n * 6):
            x, z = rng.uniform(minx, maxx), rng.uniform(minz, maxz)
            if pg.contains(Point(x, z)) and all(math.hypot(x - a[0], z - a[1]) > .045 for a in arb):
                y = suelo(x, z)
                if y is not None: arb.append([R4(x), R4(z), R4(y), int(rng.integers(0, 4)), round(float(rng.uniform(.8, 1.15)), 3)])
            if len(arb) >= n: break
print('árboles de la pradera', len(arb))
# monte de la orilla de la ría en la tierra nueva (en la ortofoto es bosque de carballos y pinos con alguna casa)
bos = []; ocup = cv2.dilate((RAS > 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0
jj, ii = np.nonzero(NUEVA & ~ocup); rng2 = np.random.default_rng(8); ordn = rng2.permutation(len(jj)); celda = set()
for k in ordn:
    x, z = xs[ii[k]], zs[jj[k]]; key = (int(x / .075), int(z / .075))
    if key in celda: continue
    celda.add(key); bos.append([R4(x + rng2.uniform(-.015, .015)), R4(z + rng2.uniform(-.015, .015)), R4(YN), int(rng2.integers(0, 3)), round(float(rng2.uniform(.85, 1.35)), 3)])
print('árboles del monte', len(bos))
nuevo = ((RAS > 0) | NUEVA).astype(np.uint8)
zona = cv2.dilate(nuevo, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))) > 0      # ~0,25 alrededor de lo nuevo
zona &= (XX < -8.6)                                                                           # nunca la otra orilla (Nigrán)
RAS[(RAS == 0) & zona] = 3
RAS[((RAS == 0) | (RAS == 3)) & NUEVA] = 4                                     # tierra nueva sin casa ni calle
# el río (agua del juego que sigue siendo agua): no se toca, para que se queden los tableros de los puentes viejos
rio = cv2.dilate(((TJUEGO == 0) & ~NUEVA).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
RAS[rio & (RAS != 2)] = 5
corr = np.zeros((NH, NW), np.uint8)
for an_, Pp in puentes:
    P = np.array(Pp).reshape(-1, 3)[:, :2]; cv2.polylines(corr, [pts(P)], False, 1, thickness=max(1, int((an_ + .2) * RES)), shift=2)
RAS[(corr > 0) & ((RAS == 0) | (RAS == 5) | (RAS == 3))] = 8                    # alrededor de los puentes nuevos: lo viejo fuera
DZ = cv2.distanceTransform(((RAS >= 1) & (RAS <= 4)).astype(np.uint8), cv2.DIST_L2, 3) / RES
def dz(x, z):
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    return float(DZ[j, i]) if (0 <= i < NW and 0 <= j < NH) else 0.0
print('vértices empalmados con las calles de fuera', empalme(calles, dz))
RAS[(RAS == 3) & (DZ < .2)] = 6                                                # borde de la zona sin calle nueva
RAS[(RAS == 1) & (DZ < .2) & ~NUEVA] = 7   # borde con calle nueva (fuera de la tierra nueva): la calzada vieja de debajo se queda (empalme)
# ---- suelo de las parcelas
from PIL import Image
J = json.load(open(os.path.join(RAIZ, 'baiona_jardin.json'))); mx0, mz0, mw, mh = J['mascara']
im = np.array(Image.open(os.path.join(RAIZ, 'baiona_suelo.png')).convert('RGB')); PH_, PW_ = im.shape[:2]; pr = PW_ / mw
dist = cv2.distanceTransform((RAS != 2).astype(np.uint8), cv2.DIST_L2, 3) / RES
for j in range(PH_):
    z = mz0 + (j + .5) / pr
    if not (Z0 < z < Z1): continue
    for i in range(PW_):
        x = mx0 + (i + .5) / pr
        if not (X0 < x < X1): continue
        jj, ii = int((z - Z0) * RES), int((x - X0) * RES)
        if RAS[jj, ii] == 0 or not TIERRA[jj, ii]: continue
        if RAS[jj, ii] == 4: im[j, i] = (60, 200, 0) if dist[jj, ii] > .1 else (255, 0, 0); continue
        d = dist[jj, ii]; im[j, i] = (0, 0, 255) if (RAS[jj, ii] in (1, 2) or d < .02) else ((255, 0, 0) if d < .1 else (60, 200, 0))
Image.fromarray(im).save(os.path.join(RAIZ, 'baiona_suelo.png'))
rle = []
for j in range(NH):
    r = RAS[j].astype(int); ch = np.flatnonzero(np.diff(np.r_[-1, r, -1]) != 0); fila = []
    for a, b in zip(ch[:-1], ch[1:]): fila += [int(r[a]), int(b - a)]
    rle.append(fila)
cap = superficies(calles, plazas, lambda x, z: alt_emp(x, z, (dz)(x, z)))
print('superficies de calle', {k: (len(v), sum(len(r) // 3 for p in v for r in p)) for k, v in cap.items()})
OUT = {'caja': [X0, Z0, X1, Z1], 'fh': FH, 'zona': 'mascara', 'paleta': 'sabaris', 'ed': edif, 'ca': [], 'nca': len(calles), 'cap': cap, 'pu': puentes, 'pz': plazas, 'tierra': tierra, 'yt': YN, 'arb': arb, 'bos': bos,
       'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
open(os.path.join(RAIZ, 'sabaris_nucleo.json'), 'w').write(json.dumps(OUT, separators=(',', ':')))
open(os.path.join(RAIZ, 'sabaris_detalle.json'), 'w').write(json.dumps(SD, separators=(',', ':')))
print('sabaris_nucleo.json', os.path.getsize(os.path.join(RAIZ, 'sabaris_nucleo.json')) // 1024, 'KB')
cv2.imwrite('/tmp/sabaris_ras.png', RAS * 80)
