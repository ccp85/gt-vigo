# Alameda da Praza de Compostela: suelo del parque a partir de OSM, pasado al mapa del juego. Escribe alameda.json.
# python3 alameda_hornear.py borde.json alameda.json calle.json rellenos.json   (medidas con alameda_medir.js; borde.json: bordillos del parque medidos en el juego, [x,[z norte,y],[z sur,y],...])
# Sale, en milésimas de unidad: H la rasante (x, z norte, y norte, z sur, y sur) y, por capa, v vértices x,z, t triángulos y b bordes.
import json, sys, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles, set_precision
B = json.load(open(sys.argv[1])); B = json.loads(B) if isinstance(B, str) else B
U = lambda A: unary_union([a for a in A if not a.is_empty])
# ---- caminos de OSM, ya en unidades del juego pero en su sitio real (sin el ajuste al solar del juego)
W = dict(x=(88.864, 92.69), n=((88.864, 15.582), (92.686, 14.682)), s=((88.864, 16.153), (92.697, 15.090)), g=(88.87, 92.875))
E = dict(x=(92.94, 94.125), n=((92.94, 14.60), (94.10, 14.322)), s=((92.94, 15.008), (94.125, 14.722)), g=(93.175, 94.395))
en = lambda L, x: L[0][1] + (L[1][1] - L[0][1]) * (x - L[0][0]) / (L[1][0] - L[0][0])
BX = [b for b in B if b[1] and b[2] and b[1][1] > 0 and b[2][1] > 0]
def rasante(P):
    L = [b for b in BX if P['g'][0] - .03 <= b[0] <= P['g'][1] + .03]
    x = np.array([b[0] for b in L]); c = [np.array(v, float) for v in zip(*[(b[1][0], b[1][1], b[2][0], b[2][1]) for b in L])]
    su = lambda a: np.convolve(np.pad(a, 2, 'edge'), np.ones(5) / 5, 'valid')
    return x, c[0], su(c[1]), c[2], su(c[3])
def capa(P, T, dx=.05):
    x, zn, yn, zs, ys = P['H']; o = dict(v=[], t=[], b=[]); idx = {}
    def vert(p):
        k = (round(p[0] * 1000), round(p[1] * 1000))
        if k not in idx: idx[k] = len(idx); o['v'] += k
        return idx[k]
    if T.is_empty: return o
    a, _, c, _ = T.bounds
    for i in range(int(math.floor(a / dx)), int(math.ceil(c / dx))):
        q = T.intersection(box(i * dx, 0, (i + 1) * dx, 40))
        for g in getattr(q, 'geoms', [q]):
            if g.geom_type != 'Polygon' or g.area < 1e-6: continue
            for t in constrained_delaunay_triangles(g).geoms:
                r = list(t.exterior.coords)[:3]
                if t.exterior.is_ccw: r = r[::-1]
                i3 = [vert(p) for p in r]
                if len(set(i3)) == 3: o['t'] += i3
    for g in getattr(T, 'geoms', [T]):
        for ring in [g.exterior, *g.interiors]:
            # vértices también en cada corte de la rejilla, para que el borde siga la rasante
            cc = list(ring.coords)
            if ring is g.exterior and not ring.is_ccw or ring is not g.exterior and ring.is_ccw: cc = cc[::-1]
            pr = []
            for p, q in zip(cc, cc[1:]):
                n = max(1, math.ceil(abs(q[0] - p[0]) / dx)); pr += [(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n) for k in range(n)]
            r = [vert(p) for p in pr]; r = [a for a, b in zip(r, r[1:] + r[:1]) if a != b]
            for a, b in zip(r, r[1:] + r[:1]): o['b'] += [a, b]
    return o
def zona(P, caminos, plazas, losas, flores_eje, extra):
    x, zn, yn, zs, ys = P['H'] = rasante(P); m = lambda p: _m(P, p)
    def _m(P, p):
        u = (p[0] - P['x'][0]) / (P['x'][1] - P['x'][0]); X = P['g'][0] + u * (P['g'][1] - P['g'][0])
        v = (p[1] - en(P['n'], p[0])) / (en(P['s'], p[0]) - en(P['n'], p[0]))
        a, b = np.interp(X, x, zn), np.interp(X, x, zs); return (X, a + v * (b - a))
    P['m'] = m
    X = np.arange(P['g'][0], P['g'][1] + .001, .05); X[-1] = P['g'][1]
    todo = Polygon([(a, np.interp(a, x, zn)) for a in X] + [(a, np.interp(a, x, zs)) for a in X[::-1]])
    ca = U([LineString([m(p) for p in L]).buffer(w, cap_style='flat' if f else 'round') for L, w, f in caminos] + [Polygon([m(p) for p in L]) for L in plazas])
    lo = U([LineString([m(p) for p in L]).buffer(w, cap_style='flat') for L, w in losas]).intersection(todo) if losas else Polygon()
    ces = todo.buffer(-.011).difference(U([ca, lo.buffer(.003)])).buffer(-.017).buffer(.017)
    ces = U([g for g in getattr(ces, 'geoms', [ces]) if g.area > .0009] + [Polygon([m(p) for p in L]) for L in extra])
    # setos de hiedra en la orilla de las calles y arriates de begonias a lo largo de los caminos de tierra
    n = LineString([(a, np.interp(a, x, zn)) for a in X]); s = LineString([(a, np.interp(a, x, zs)) for a in X])
    ori = U([n.buffer(.031), s.buffer(.031)]); seto = ces.buffer(-.0035).intersection(ori).buffer(-.003).buffer(.003)
    eje = LineString([m(p) for p in flores_eje]); fl = ces.buffer(-.012).intersection(eje.buffer(.088)).difference(ces.buffer(-.027))
    cor = U([box(a, 14, a + .1, 17) for a in np.arange(P['g'][0] + .03, P['g'][1], .19)]); fl = fl.intersection(cor).difference(seto.buffer(.006)).buffer(-.0035).buffer(.0035)
    fl = U([g for g in getattr(fl, 'geoms', [fl]) if g.area > .0003])
    R = dict(gra=todo.difference(U([lo, ces])), los=lo, ces=ces.difference(U([fl, seto])), bor=ces.buffer(.0032).difference(ces).intersection(todo), flo=fl, set=seto)
    return R, m, ces, U([ca, lo])
circ = lambda c, r, n=20: [(c[0] + r * math.cos(i / n * 2 * math.pi), c[1] + r * math.sin(i / n * 2 * math.pi)) for i in range(n + 1)]
R1, m1, ces1, cam1 = zona(W, [
    ([(89.476, 15.738), (89.796, 15.651), (90.253, 15.513), (90.613, 15.405)], .052, 0), ([(90.986, 15.323), (91.331, 15.246), (91.833, 15.124), (92.107, 15.057)], .046, 0),
    ([(92.271, 15.023), (92.511, 14.96), (92.72, 14.905)], .034, 0), (circ((89.393, 15.757), .083), .026, 0), (circ((92.188, 15.036), .082), .026, 0),
    ([(89.388, 15.676), (89.365, 15.40)], .024, 1), ([(89.16, 15.837), (89.09, 16.15)], .024, 1), ([(89.31, 15.80), (89.259, 15.807), (89.37, 16.09)], .024, 1), ([(89.161, 15.837), (89.31, 15.792)], .024, 0),
    ([(90.24, 15.20), (90.253, 15.513), (90.275, 15.9)], .036, 1), ([(92.198, 15.116), (92.21, 15.3)], .026, 1), ([(92.18, 14.76), (92.186, 14.954)], .026, 1), ([(92.50, 14.68), (92.511, 14.96), (92.53, 15.2)], .026, 1)],
    [[(89.50, 15.40), (89.76, 15.34), (89.76, 15.80), (89.56, 15.80), (89.50, 15.74)], [(90.56, 15.12), (90.96, 15.03), (90.985, 15.62), (90.575, 15.72)]],
    [([(89.782, 15.30), (89.796, 15.651), (89.822, 16.0)], .041), ([(91.322, 14.93), (91.331, 15.246), (91.336, 15.56)], .036), ([(91.815, 14.82), (91.833, 15.124), (91.848, 15.42)], .024)],
    [(89.45, 15.745), (89.796, 15.651), (90.253, 15.513), (90.773, 15.37), (91.331, 15.246), (91.833, 15.124), (92.73, 14.9)], [])
R2, m2, ces2, cam2 = zona(E, [(circ((93.558, 14.68), .078), .026, 0), ([(93.56, 14.75), (93.578, 14.95)], .028, 1), ([(93.561, 14.601), (93.553, 14.4)], .028, 1), ([(94.2, 14.36), (93.948, 14.45), (93.831, 14.504), (93.607, 14.609)], .028, 0), ([(93.5, 14.70), (92.9, 14.84)], .024, 1)],
    [], [], [(92.9, 14.85), (93.5, 14.70), (94.1, 14.55)], [])
C = {}
for k in R1: C[k] = [capa(W, R1[k]), capa(E, R2[k])]
# macizo de la fuente grande: ochavado, con cuatro lóbulos
fx, fz = m1((90.757, 15.352))
# ---- árboles: [x, z, radio, alto, especie] (0 castaño de Indias, 1 magnolio, 2 cedro, 3 camelia, 4 frondosa oscura)
rs = np.random.RandomState(7); T = []; OC = [(fx, fz, .14)]
def pon(p, r, h, e, sep, ces, cam, mar=.012):
    q = Point(p)
    if not ces.buffer(-mar).contains(q): return False
    if any(math.hypot(p[0] - a, p[1] - b) < sep for a, b, *_ in T): return False
    T.append((p[0], p[1], r, h, e)); return True
def fila(P, m, ces, cam, xs, v, e, r, h, sep):
    for x in xs:
        z = en(P['n'], x) + v * (en(P['s'], x) - en(P['n'], x)); p = m((x + rs.uniform(-.012, .012), z + rs.uniform(-.008, .008)))
        pon(p, r * rs.uniform(.88, 1.12), h * rs.uniform(.88, 1.1), e, sep, ces, cam)
for v in (.12, .30, .70, .88): fila(W, m1, ces1, cam1, np.arange(89.84 + (.05 if v in (.30, .70) else 0), 91.80, .108), v, 0, .083, .385, .078)
# jardines de los dos extremos: magnolios grandes, cedros, frondosas y camelias
for a, b in ((88.9, 89.76), (91.86, 92.68)):
    for _ in range(420):
        x = rs.uniform(a, b); v = rs.uniform(.05, .95); z = en(W['n'], x) + v * (en(W['s'], x) - en(W['n'], x)); e = rs.choice([1, 2, 3, 4, 4, 0], p=[.2, .1, .3, .2, .1, .1])
        r, h = {0: (.078, .37), 1: (.056, .31), 2: (.05, .56), 3: (.026, .085), 4: (.07, .35)}[int(e)]; pon(m1((x, z)), r * rs.uniform(.85, 1.1), h * rs.uniform(.85, 1.1), int(e), .082 if e != 3 else .06, ces1, cam1, .016)
for _ in range(320):
    x = rs.uniform(92.98, 94.1); v = rs.uniform(.05, .95); z = en(E['n'], x) + v * (en(E['s'], x) - en(E['n'], x)); e = rs.choice([0, 1, 3, 4], p=[.35, .15, .3, .2])
    r, h = {0: (.078, .37), 1: (.056, .31), 3: (.026, .085), 4: (.07, .35)}[int(e)]; pon(m2((x, z)), r * rs.uniform(.85, 1.1), h * rs.uniform(.85, 1.1), int(e), .088 if e != 3 else .06, ces2, cam2, .016)
# camelias y bolas de boj junto al paseo central
BO = []
for P, m, ces in ((W, m1, ces1), (E, m2, ces2)):
    for g in getattr(ces, 'geoms', [ces]):
        a = g.buffer(-.021)
        for h in getattr(a, 'geoms', [a]):
            if h.is_empty: continue
            L = h.exterior.length; n = int(L / .13)
            for i in range(n):
                p = h.exterior.interpolate((i + .5) / n * L); x, zn, yn, zs, ys = P['H']; v = (p.y - np.interp(p.x, x, zn)) / (np.interp(p.x, x, zs) - np.interp(p.x, x, zn))
                if .2 < v < .8: BO.append((p.x, p.y, rs.uniform(.009, .017)))
# ---- bancos blancos mirando al paseo, papeleras y farolas verdes de tres brazos: en la orilla de la tierra, junto al césped
BA, FA, PA = [], [], []
for P, m, ces, R in ((W, m1, ces1, R1), (E, m2, ces2, R2)):
    li = ces.buffer(.0125)
    for g in getattr(li, 'geoms', [li]):
        L = g.exterior.length; n = max(1, int(L / .062)); x, zn, yn, zs, ys = P['H']
        for i in range(n):
            t = (i + .5) / n * L; p = g.exterior.interpolate(t); q = g.exterior.interpolate(min(L, t + .004)); v = (p.y - np.interp(p.x, x, zn)) / (np.interp(p.x, x, zs) - np.interp(p.x, x, zn))
            if not (.12 < v < .88) or not R['gra'].buffer(-.006).contains(p): continue
            tx, tz = q.x - p.x, q.y - p.y; l = math.hypot(tx, tz)
            if l < 1e-6: continue
            nx, nz = -tz / l, tx / l
            if ces.contains(Point(p.x + nx * .02, p.y + nz * .02)): nx, nz = -nx, -nz
            ry = math.atan2(nx, nz)   # z local hacia el paseo
            if not R['gra'].contains(Point(p.x + nx * .03, p.y + nz * .03)): continue
            k = i % 4
            if k in (0, 2): BA.append((p.x, p.y, ry))
            elif k == 1:
                if all(math.hypot(p.x - a, p.y - b) > .17 for a, b, _ in FA): FA.append((p.x, p.y, ry))
            elif i % 8 == 3: PA.append((p.x, p.y, ry))
# estatuas: [x, z, tipo] 0 Méndez Núñez, 1 Curros Enríquez, 2 figura de Camilo Nogueira, 3 busto, 4 animal de Medina
ES = [(*m1((89.632, 15.64)), 0), (*m2((93.558, 14.68)), 1)]
for p, t in (((92.624, 14.80), 2), ((92.64, 15.02), 2), ((89.68, 15.50), 2), ((89.677, 15.83), 2), ((89.25, 15.93), 2), ((91.96, 14.99), 3), ((90.06, 15.66), 4), ((90.03, 15.44), 4), ((92.188, 15.036), 5), ((89.393, 15.757), 5)): ES.append((*m1(p), t))
ES.append((*m2((93.30, 14.75)), 2))
r3 = lambda A: [round(float(v) * 1000) for a in A for v in a]
T = [t for t in T if all(math.hypot(t[0] - e[0], t[1] - e[1]) > .05 for e in ES)]
H = [[round(float(v) * 10000) for v in np.stack(P['H'], 1).ravel()] for P in (W, E)]
# CN: bordes de la calle del norte (x, z norte, y, z sur, y; en diezmilésimas), medidos en el juego: argv[3]
CN = json.load(open(sys.argv[3])); CN = json.loads(CN) if isinstance(CN, str) else CN
# RE: rellenos de las aceras del Areal (L losa hasta la casa, V césped hasta el parque): argv[4]
RE = json.load(open(sys.argv[4])); RE = json.loads(RE) if isinstance(RE, str) else RE
json.dump(dict(CN=CN, RE=RE, H=H, C=C, T=r3([(*t[:4], t[4] / 1000) for t in T]), BO=r3(BO), BA=r3(BA), FA=r3(FA), PA=r3(PA), ES=r3([(e[0], e[1], e[2] / 1000) for e in ES]), F=[round(fx * 1000), round(fz * 1000)]), open(sys.argv[2], 'w'), separators=(',', ':'))
print('árboles', len(T), 'bolas', len(BO), 'bancos', len(BA), 'farolas', len(FA), {k: sum(len(c['t']) // 3 for c in v) for k, v in C.items()})
