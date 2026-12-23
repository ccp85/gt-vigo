# Sabarís, A Ramallosa y la urbanización Puente Romano: suelo, calles, casas y ría rehechos en una sola malla.
# El suelo del glb y las calles nuevas eran dos capas distintas (picos de terreno asomando por el asfalto, calzadas viejas
# cruzadas en mitad de la Ponte Nova, tierra nueva plana, celdas de agua encima de la carretera = barrera invisible). Aquí
# se hace UNA triangulación plana de todo el recuadro (sin la barra da Ladeira, que se queda como estaba): asfalto, aceras,
# sendas y terreno comparten vértices y altura, así que nada asoma ni se solapa; baionanucleo.js (D.malla) la dibuja,
# recorta lo viejo justo en el borde y pone las celdas del mapa desde el mismo ráster (ninguna calle queda en agua).
#  · calles de OpenStreetMap; las salidas del recuadro se enlazan con las calzadas viejas de fuera por el camino más corto;
#  · la ría do Miñor de verdad (costa de OSM) fundida con la del juego en los bordes; los puentes, donde una calle pisa agua;
#  · casas del IGN (Overture) también en A Ramallosa, sin meterse en la calzada, con el tejado que se ve en la ortofoto;
#  · céspedes, solados y árboles sacados de la ortofoto del PNOA (solo posiciones y clases, no se usa como textura);
#  · pasos de cebra, líneas, farolas, coches aparcados; red de tráfico y nombres de calle.
# Referencias: OSM (© colaboradores, ODbL), IGN/PNOA y Overture (CC BY 4.0), Street View de junio de 2026 (solo consulta).
# uso: python3 ramallosa_hornear.py TRIS.json RAIZ ORTO.npz [red]   (después, sabaris_fachadas_hornear.py y ramallosa_cierres.py)
import json, sys, os, math, base64, subprocess
import numpy as np, cv2, triangle
from scipy import sparse, ndimage
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from shapely import wkt
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union, linemerge, substring
from shapely.strtree import STRtree
from shapely.prepared import prep
import shapely
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baiona_geo import en
from sabaris_geo import construye
TRIS, RAIZ, ORTO = sys.argv[1:4]
HR = os.path.join(RAIZ, 'fuente/herramientas')
T = json.load(open(TRIS)); W_, sim, info = construye(RAIZ, T); r4 = lambda v: round(float(v), 4)
X0, Z0, X1, Z1 = -24.0, 177.5, -8.0, 191.5; RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES); M_ = 1 / 92.0; FH = .075
XX, ZZ = np.meshgrid(X0 + (np.arange(NW) + .5) / RES, Z0 + (np.arange(NH) + .5) / RES)
BARRA = Polygon([(-24.1, 177.4), (-18.6, 177.4), (-18.6, 180.9), (-22.2, 182.55), (-23.0, 182.62), (-23.72, 182.34), (-24.1, 182.12)])   # la barra da Ladeira: no se toca
DOM = box(X0, Z0, X1, Z1).difference(BARRA)
rng = np.random.default_rng(31)
# ---------------------------------------------------------------- ráster
def px(P): return np.round((np.asarray(P, float)[:, :2] - [X0, Z0]) * RES * 16).astype(np.int32)
def polys(g):
    if g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for q in getattr(g, 'geoms', []) for q in polys(q)]
def mask(g):
    m = np.zeros((NH, NW), np.uint8)
    for q in polys(g): cv2.fillPoly(m, [px(r.coords) for r in [q.exterior] + list(q.interiors)], 1, shift=4)
    return m > 0
def raster(nms, flat=.5):
    G = np.full((NH, NW), -9., np.float32)
    for nm in nms:
        t = np.array(T.get(nm, []), float).reshape(-1, 3, 3); t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
        n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(n[:, 1]) > flat * np.linalg.norm(n, axis=1) + 1e-12]
        for q in t:
            a_, b_ = (q[:, 0] - X0) * RES, (q[:, 2] - Z0) * RES; i0, i1 = max(0, int(a_.min())), min(NW - 1, int(a_.max()) + 1); j0, j1 = max(0, int(b_.min())), min(NH - 1, int(b_.max()) + 1)
            if i1 < i0 or j1 < j0: continue
            ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = a_, b_; d = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
            if abs(d) < 1e-9: continue
            a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / d; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / d; m = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6)
            y = (a * q[0, 1] + b * q[1, 1] + (1 - a - b) * q[2, 1]).astype(np.float32); k = G[j0:j1 + 1, i0:i1 + 1]; w = m & (y > k); k[w] = y[w]
    return G
GY = raster(('tierra', 'roca')); GV = raster(('tierra', 'roca', 'verde', 'verde_paseo', 'playa')); GY = np.where(GY > -8, GY, GV); CALY = raster(('calzada',), .7)
TJ = GV > -8
CALZ = ndimage.binary_closing(np.pad(CALY > -8, 6), iterations=3)[6:-6, 6:-6]
DM = mask(DOM)
# ---------------------------------------------------------------- OSM
OSM = json.load(open(os.path.join(HR, 'ramallosa_osm.json')))
def gj(p): p = np.asarray(p, float); return W_(en(p[:, 0], p[:, 1]))
L = np.zeros((NH, NW), np.uint8)
for w in OSM['vias']:
    if w['t'].get('natural') == 'coastline': cv2.polylines(L, [px(gj(w['p']))], False, 1, 2, shift=4)
F = L.copy(); mm = np.zeros((NH + 2, NW + 2), np.uint8)
for lat, lon in ((42.1205, -8.8235), (42.1150, -8.8095), (42.1145, -8.8080), (42.1210, -8.8190)):
    x, z = gj([[lat, lon]])[0]; i, j = int((x - X0) * RES), int((z - Z0) * RES)
    if 0 <= i < NW and 0 <= j < NH and F[j, i] == 0: cv2.floodFill(F, mm, (i, j), 2)
MARR = F == 2
print('agua real', MARR.mean().round(3), 'agua juego', (~TJ).mean().round(3))
sdf = lambda land: (cv2.distanceTransform(land.astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform((~land).astype(np.uint8), cv2.DIST_L2, 5)) / RES
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# junto al borde este la orilla norte baja hacia la del juego (allí la carretera de Gondomar vieja va más al sur que la real)
ORN = np.interp(XX, [-11.2, -10.2, -9.4, -8.6, -8.0], [0, 181.75, 182.55, 183.35, 183.95]); NOR = np.interp(XX, [-12.4, -11.5, -10.7, -10.2, -8.0], [179.75, 180.36, 180.95, 181.12, 181.3]); REAL = ~MARR | ((XX > -11.0) & (ZZ < ORN)) | ((XX > -12.4) & (ZZ < NOR))
wr = ss(-16.2, -14.6, XX) * ss(178.4, 179.8, ZZ) * (1 - ss(-9.0, -8.05, XX) * 1.0)
wr = np.where(ZZ > 188.6, 0, wr)
SD = sdf(REAL) * wr + sdf(TJ) * (1 - wr); SD = cv2.GaussianBlur(SD.astype(np.float32), (0, 0), 3); LAND = SD > 0
LAND = ndimage.binary_opening(LAND, iterations=2)
# ---------------------------------------------------------------- vías
ANCHO = {'primary': (9, 2.2, 0), 'primary_link': (6, 1.5, 0), 'secondary': (8.5, 2, 0), 'secondary_link': (6, 1.5, 0), 'tertiary': (8, 2, 0), 'residential': (6.5, 1.8, 0), 'unclassified': (6, 1.4, 0),
         'living_street': (6.5, 1.7, 0), 'service': (4.6, 0, 0), 'pedestrian': (6, 0, 1), 'footway': (2.2, 0, 1), 'steps': (2.2, 0, 1), 'path': (1.8, 0, 1), 'cycleway': (2.2, 0, 1), 'track': (3.4, 0, 1)}
def dens(P, paso=.02):
    out = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(1, int(np.hypot(*(b - a)) / paso)); out += [a + (b - a) * f for f in np.linspace(0, 1, n + 1)[1:]]
    return np.array(out)
VIA = []   # [clase highway, LineString, nombre, oneway, osm nodes]
DOMP = prep(DOM); PN = []
for w in OSM['vias']:
    h = w['t'].get('highway'); t = w['t']
    if h not in ANCHO or len(w['p']) < 2 or t.get('area') == 'yes': continue
    if h == 'service' and t.get('service') in ('parking_aisle', 'driveway'): continue
    if t.get('tunnel') == 'yes' or t.get('indoor') == 'yes': continue
    P = gj(w['p'])
    if P[:, 0].max() < X0 - .3 or P[:, 0].min() > X1 + .3 or P[:, 1].max() < Z0 - .3 or P[:, 1].min() > Z1 + .3: continue
    rom = 'Románica' in (t.get('name') or '')
    if rom: PRO = P; continue
    if h in ('footway', 'path', 'cycleway', 'steps') and (t.get('footway') in ('sidewalk', 'crossing') or t.get('bridge') == 'yes'): continue
    if 'A Ponte Nova' in (t.get('name') or '') and t.get('bridge') == 'yes' and h == 'primary': PN.append(P)
    ow = 1 if (t.get('oneway') == 'yes' or t.get('junction') == 'roundabout') else (-1 if t.get('oneway') == '-1' else 0)
    VIA.append([h, P, t.get('name'), ow, w['n'], t.get('junction') == 'roundabout'])
print('vías', len(VIA), 'Ponte Nova', len(PN), [len(p) for p in PN])
COCHE = ('primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential', 'unclassified', 'living_street', 'service')
# ---------------------------------------------------------------- casas del IGN (antes que los enlaces: los enlaces las esquivan)
CASA = []
for e in json.load(open(os.path.join(HR, 'sabaris_edificios_overture.json'))):
    g = wkt.loads(e['w']); g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area); am = g.area * 82570.69 * 110574.0
    if am < 10: continue
    c = np.array(g.exterior.coords); p = Polygon(gj(c[:, ::-1])).buffer(0)
    if p.is_empty: continue
    p = max(polys(p), key=lambda q: q.area)
    if not DOM.buffer(-.03).contains(p): continue
    CASA.append([e, p, am])
print('casas en el recuadro', len(CASA))
HM = np.zeros((NH, NW), np.uint8)
for e, p, a in CASA: cv2.fillPoly(HM, [px(p.exterior.coords)], 1, shift=4)
# ---------------------------------------------------------------- enlaces con las calzadas de fuera
import heapq
K = 4; ch, cw = NH // K, NW // K
red = lambda m, f=np.max: f(m[:ch * K, :cw * K].reshape(ch, K, cw, K), axis=(1, 3))
RED = np.zeros((NH, NW), np.uint8)
DOMi = DOM.buffer(-.12)
LV = []      # tramos definitivos: [h, coords, nombre, ow, rot]
for h, P, nm, ow, nn, rot in VIA:
    g = LineString(P).intersection(DOM)
    for q in ([g] if g.geom_type == 'LineString' else [q for q in getattr(g, 'geoms', []) if q.geom_type == 'LineString']):
        if q.length > .03: LV.append([h, np.array(q.coords), nm, ow, rot])
BORDE = DOM.exterior if DOM.geom_type == 'Polygon' else DOM.geoms[0].exterior
# cruces viejos: tramos de calzada vieja cortados por el borde
def bordes():
    out = []
    for nm, xs, zs in (('N', np.arange(NW), 1), ('S', np.arange(NW), NH - 2), ('O', 1, np.arange(NH)), ('E', NW - 2, np.arange(NH))):
        hor = nm in 'NS'; col = CALY[zs, :] if hor else CALY[:, xs]; m = ndimage.binary_closing(np.pad(col > -8, 8), iterations=2)[8:-8]; d = np.diff(np.r_[0, m.astype(int), 0])
        for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
            if b - a < 5: continue
            c = (a + b) / 2; v = col[a:b]; v = v[v > -8]; p = (X0 + c / RES, Z0 if nm == 'N' else Z1) if hor else (X0 if nm == 'O' else X1, Z0 + c / RES)
            out.append([nm, p, (b - a) / RES, float(np.median(v))])
    return out
CR = [c for c in bordes() if DOM.buffer(.01).contains(Point(c[1]))]
print('cruces viejos', [(c[0], tuple(np.round(c[1], 2)), round(c[2], 2)) for c in CR])
# los finales de calle nueva en el borde: se recortan y se unen con el cruce viejo más cercano
def cerca_borde(p): return BORDE.distance(Point(p)) < .02 and not (p[0] < -21 and p[1] < 184 and abs(p[0] + 23.8) < .35 and abs(p[1] - 182.45) < .5)
usados = {}; CORT = []
for v in LV:
    if v[0] not in COCHE: continue
    for fin in (0, -1):
        p = v[1][fin]
        if not cerca_borde(p): continue
        k = min(range(len(CR)), key=lambda k: math.hypot(CR[k][1][0] - p[0], CR[k][1][1] - p[1])); d = math.hypot(CR[k][1][0] - p[0], CR[k][1][1] - p[1])
        lado = CR[k][0]; lin = LineString(v[1]); lon = lin.length
        if d < .75 and (k not in usados or usados[k] or True) and v[0] != 'service':
            corte = min(.55 + d * .8, lon * .75); b = lin.interpolate(corte if fin == 0 else lon - corte); X = np.array(CR[k][1])
            res = np.array(substring(lin, corte, lon).coords) if fin == 0 else np.array(substring(lin, 0, lon - corte).coords)
            t = res[1] - res[0] if fin == 0 else res[-2] - res[-1]; t = -t / (np.hypot(*t) + 1e-9); nrm = {'N': (0, 1), 'S': (0, -1), 'O': (1, 0), 'E': (-1, 0)}[lado]
            B = np.array(b.coords[0]); D_ = np.hypot(*(X - B)) * .45; Q = [((1 - s) ** 3) * B + 3 * s * (1 - s) ** 2 * (B + t * D_) + 3 * s * s * (1 - s) * (X + np.array(nrm) * D_) + s ** 3 * X for s in np.linspace(0, 1, 14)]
            v[1] = np.vstack([np.array(Q[::-1]), res[1:]]) if fin == 0 else np.vstack([res[:-1], np.array(Q)]); usados[k] = True
        else:
            CORT.append((v, fin)); corte = min(.16, lon * .3); v[1] = np.array(substring(lin, corte, lon).coords) if fin == 0 else np.array(substring(lin, 0, lon - corte).coords)
RD = np.zeros((NH, NW), np.uint8)
for v in LV:
    if v[0] in COCHE and v[0] != 'service': cv2.polylines(RD, [px(v[1])], False, 1, 1, shift=4)
EDT = ndimage.distance_transform_edt(LAND) / RES
def camino(p):
    """del cruce viejo a la red nueva por donde menos estorba: calzada vieja barata, casas y agua caras"""
    cost = np.where(red(CALZ.astype(np.uint8)) > 0, 1., 2.2) + red(HM) * 9 + (~(red(LAND.astype(np.uint8), np.min) > 0)) * 60 + (~(red(DM.astype(np.uint8), np.min) > 0)) * 400
    cdt = ndimage.distance_transform_edt(red(CALZ.astype(np.uint8)) > 0); cost = cost + np.where(cdt > 0, 1.2 / np.maximum(cdt, .5), 0); met = red(RD) > 0
    s = (min(ch - 1, max(0, int((p[1] - Z0) * RES / K))), min(cw - 1, max(0, int((p[0] - X0) * RES / K)))); D = {s: 0}; Pq = [(0, s)]; pr = {}
    while Pq:
        d, u = heapq.heappop(Pq)
        if d > D.get(u, 1e9): continue
        if met[u]: break
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                v = (u[0] + a, u[1] + b)
                if (a or b) and 0 <= v[0] < ch and 0 <= v[1] < cw:
                    n = d + cost[v] * math.hypot(a, b)
                    if n < D.get(v, 1e9): D[v] = n; pr[v] = u; heapq.heappush(Pq, (n, v))
    C = [u]
    while u in pr: u = pr[u]; C.append(u)
    C = np.array(C[::-1], float); Q = np.c_[X0 + (C[:, 1] + .5) * K / RES, Z0 + (C[:, 0] + .5) * K / RES]; Q[0] = p
    if len(Q) < 3: return None
    fin = Q[-1].copy()
    for _ in range(12): Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
    lin = LineString(Q).simplify(.008); Q = np.array(lin.coords); b = min((LineString(v[1]) for v in LV if v[0] in COCHE and v[0] != 'service'), key=lambda g: g.distance(Point(fin))); q = b.interpolate(b.project(Point(fin))); Q[-1] = q.coords[0]
    return Q
for k, c in sorted(enumerate(CR), key=lambda t: -t[1][2]):
    if k in usados: continue
    Q = camino(c[1])
    if Q is None or LineString(Q).length < .05: continue
    lon = LineString(Q).length; h = 'tertiary' if c[2] > .2 else 'residential'
    LV.append([h, Q, None, 0, False]); cv2.polylines(RD, [px(Q)], False, 1, 1, shift=4); print('  enlace', c[0], np.round(c[1], 2), 'largo', round(lon, 2))
# finales recortados en el borde que quedaron junto a otra calle: se unen a ella
for v, fin in CORT:
    p = Point(v[1][fin]); o_ = [LineString(q[1]) for q in LV if q is not v and q[0] in COCHE and q[0] != 'service']; g = min(o_, key=lambda g: g.distance(p)); d = g.distance(p)
    if v[0] != 'service' and .001 < d < .3: q = np.array(g.interpolate(g.project(p)).coords[0]); v[1] = np.vstack([q, v[1]]) if fin == 0 else np.vstack([v[1], q])
# ---------------------------------------------------------------- superficies de calle
URB = Polygon(gj([(42.11455, -8.81575), (42.11440, -8.81395), (42.11395, -8.81260), (42.11330, -8.81175), (42.11225, -8.81195), (42.11150, -8.81330), (42.11145, -8.81490), (42.11185, -8.81600), (42.11300, -8.81620)]))
PNc = None
if PN:   # la Ponte Nova: un solo tablero entre los dos sentidos
    a = LineString(max(PN, key=lambda p: LineString(p).length)); otros = [LineString(p) for p in PN if LineString(p).distance(a) < .3]
    s = np.linspace(0, 1, 21); U = unary_union(otros)
    PNc = np.array([np.mean([np.array(g.interpolate(g.project(a.interpolate(f, normalized=True))).coords[0]) for g in otros], axis=0) for f in s]); PNW = .2
    sep = max(g.distance(a) for g in otros); print('Ponte Nova', len(otros), 'separación', round(sep, 3), 'largo', round(LineString(PNc).length, 2), np.round(PNc[[0, -1]], 2))
asf, ace, gra = [], [], []
def ancho(v):
    an, ac, cl = ANCHO[v[0]]
    if v[4]: an, ac = max(an, 8), 1.5
    if v[3] and v[0] == 'primary' and not v[4]: an = 7.5
    return an * M_, ac * M_, cl
for v in LV:
    an, ac, cl = ancho(v); g = LineString(v[1])
    if cl == 0:
        asf.append(g.buffer(an / 2, quad_segs=5))
        if ac: ace.append(g.buffer(an / 2 + ac, quad_segs=5))
    else: gra.append(g.buffer(an / 2, quad_segs=3))
plano = lambda g, e=.0016: unary_union(g).simplify(e) if g else Polygon()
A_ = unary_union(asf).buffer(.012, quad_segs=3).buffer(-.012, quad_segs=3).buffer(-.004).buffer(.004).simplify(.002).intersection(DOM)
ABO = []
if PNc is not None:           # abocinado: de los 8,5 m de la carretera al ancho del tablero, sin escalón de acera
    for a, b in ((PNc[0], PNc[1]), (PNc[-1], PNc[-2])):
        t = (a - b) / np.hypot(*(a - b)); n = np.array([-t[1], t[0]]); c = a + t * .14; vv = [LineString(v[1]) for v in LV if v[0] == 'primary']; f = c + t * .2; fs = [np.array(g.interpolate(g.project(Point(f))).coords[0]) for g in vv if g.distance(Point(f)) < .12]
        P_ = [c + n * PNW / 2, c - n * PNW / 2, a + n * PNW / 2, a - n * PNW / 2] + [q + n * o for q in fs for o in (-.05, .05)]; ABO.append(shapely.MultiPoint(P_).convex_hull); A_ = A_.union(ABO[-1]).buffer(.001)
    A_ = A_.simplify(.0014).intersection(DOM)
S_ = unary_union(ace + [g.buffer(.022) for g in ABO]).buffer(.008).buffer(-.008).simplify(.0014).intersection(DOM).difference(A_).buffer(-.003).buffer(.003).difference(A_)
G_ = plano(gra).intersection(DOM).difference(unary_union([A_, S_])).buffer(-.002).buffer(.002)
quita = lambda g, a: MultiPolygon([Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > a]) for q in polys(g) if q.area > a])
A_ = quita(A_, 2e-4); S_ = quita(S_.difference(A_), 1.5e-4); G_ = quita(G_.difference(A_).difference(S_), 1.5e-4)
# ---- tierra firme bajo las calles de la orilla; puentes donde una calle cruza agua de verdad
MA = mask(A_); ANG = ndimage.distance_transform_edt(~LAND) / RES
TIE = LAND.copy()
for v in LV:                  # si la calle va por la orilla (a menos de 0,1 del agua) se gana tierra; si cruza la ría, puente
    if v[0] not in COCHE: continue
    Q = dens(v[1]); i = np.clip(((Q[:, 0] - X0) * RES).astype(int), 0, NW - 1); j = np.clip(((Q[:, 1] - Z0) * RES).astype(int), 0, NH - 1); ag = ~LAND[j, i]; d = np.diff(np.r_[0, ag.astype(int), 0])
    seg = [(a, b) for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1))]; v.append(seg if v[0] != 'x' else [])
PUE = []; buf = []
for v in LV:
    if v[0] not in COCHE: continue
    Q = dens(v[1]); an, ac, cl = ancho(v); seg = v[5]; quieto = np.ones(len(Q), bool)
    for a, b in seg:
        lp = (b - a) * .02; prof = ANG[np.clip(((Q[a:b, 1] - Z0) * RES).astype(int), 0, NH - 1), np.clip(((Q[a:b, 0] - X0) * RES).astype(int), 0, NW - 1)].max() if b > a else 0
        en_pn = PNc is not None and LineString(PNc).distance(LineString(Q[max(0, a - 1):b + 1]) if b - a > 0 else Point(Q[a])) < .1
        if en_pn: quieto[a:b] = False; continue
        if not v[4] and v[0] not in ('primary', 'primary_link') and lp > .06 and (prof > .06 or lp < .7) and lp < 1.3 and a > 0 and b < len(Q):
            a2, b2 = max(0, a - 2), min(len(Q) - 1, b + 2); PUE.append([an + 2 * min(ac, .014), Q[a2:b2 + 1]]); quieto[a:b] = False
    k = 0
    while k < len(Q):
        if quieto[k]:
            e = k
            while e + 1 < len(Q) and quieto[e + 1]: e += 1
            buf.append((LineString(Q[k:e + 1]) if e > k else Point(Q[k])).buffer(an / 2 + ac + .035)); k = e
        k += 1
TIE = (LAND | mask(unary_union(buf))) & DM; TIE = ndimage.binary_closing(np.pad(TIE, 6, mode='edge'), iterations=3)[6:-6, 6:-6] & DM
if PNc is not None:           # y el canal bajo la Ponte Nova y la Románica, abierto
    can = LineString(PNc).buffer(.1, cap_style=2); lin = LineString(PNc); i0, i1 = .10, lin.length - .10
    CAN = substring(lin, i0, i1).buffer(.42, cap_style=2); mc = mask(CAN) & ~LAND; TIE &= ~(mc & (ANG > .02))
    TIE |= mask(unary_union(ABO).buffer(.1)) & DM
print('puentes', len(PUE), 'tierra', TIE.sum() / RES ** 2)
# contorno de la tierra, suave
cs, hi = cv2.findContours((cv2.resize(cv2.GaussianBlur(TIE.astype(np.float32), (0, 0), 1.6), None, fx=1, fy=1) > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); LP = []
for c, h in zip(cs, hi[0]):
    if h[3] >= 0 or len(c) < 25: continue
    def suav(c):
        q = c[:, 0, :].astype(float) + .5; bd = (q[:, 0] < 1.5) | (q[:, 0] > NW - 1.5) | (q[:, 1] < 1.5) | (q[:, 1] > NH - 1.5)
        for _ in range(4): s = (np.roll(q, 1, 0) + q * 2 + np.roll(q, -1, 0)) / 4; q = np.where(bd[:, None], q, s)
        return np.c_[X0 + q[:, 0] / RES, Z0 + q[:, 1] / RES]
    ho = []; k = h[2]
    while k >= 0:
        if len(cs[k]) > 25: ho.append(suav(cs[k]))
        k = hi[0][k][0]
    LP.append(Polygon(suav(c), ho).buffer(0))
TP = unary_union(LP).simplify(.004)
TP = unary_union([TP, DOM.difference(DOM.buffer(-.02)).intersection(TP.buffer(.03))]).buffer(.0005).intersection(DOM)   # hasta el mismo borde
TP = quita(TP, .03)          # sin charquitos ni islotes sueltos
CUB = unary_union([A_, S_, G_])
A_, S_, G_ = [quita(g.intersection(TP), 1e-4) for g in (A_, S_, G_)]
# ---------------------------------------------------------------- alturas
LAND2 = mask(TP); con = TJ & (GY > -8) & DM
paso = 4; gh, gw = NH // paso, NW // paso
lz = LAND2[:gh * paso, :gw * paso].reshape(gh, paso, gw, paso).mean((1, 3)) > .5; cg = np.where(con, GY, np.nan)[:gh * paso, :gw * paso].reshape(gh, paso, gw, paso)
with np.errstate(all='ignore'):
    import warnings; warnings.simplefilter('ignore'); hv = np.nanmean(cg, axis=(1, 3))
agua_vieja = ~(TJ[:gh * paso, :gw * paso].reshape(gh, paso, gw, paso).mean((1, 3)) > .5); dvie = ndimage.distance_transform_edt(~agua_vieja) * paso / RES; dcos = ndimage.distance_transform_edt(lz) * paso / RES
fijo = np.isfinite(hv) & ((dvie > .55) | (dcos < .3)); YA = .012                                  # lejos de la orilla vieja, la altura del juego
idx = -np.ones((gh, gw), int); lib = lz & ~fijo; idx[lib] = np.arange(lib.sum()); R_, C_, V_ = [], [], []; b = np.zeros(lib.sum())
for (j, i) in np.argwhere(lib):
    k = idx[j, i]; n = 0
    for a, c in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        y, x = j + a, i + c
        if not (0 <= y < gh and 0 <= x < gw): continue
        n += 1
        if idx[y, x] >= 0: R_.append(k); C_.append(idx[y, x]); V_.append(-1.)
        elif fijo[y, x] and lz[y, x]: b[k] += hv[y, x]
        else: b[k] += YA
    R_.append(k); C_.append(k); V_.append(float(n))
hh = np.where(fijo, hv, YA)
if lib.any(): hh[lib] = spsolve(sparse.csr_matrix((V_, (R_, C_)), shape=(lib.sum(),) * 2), b)
hh = np.where(np.isfinite(hh), hh, YA); H = cv2.resize(cv2.GaussianBlur(hh.astype(np.float32), (0, 0), 1.0), (NW, NH), interpolation=cv2.INTER_CUBIC)
dc = ndimage.distance_transform_edt(LAND2) / RES; dbor = np.minimum.reduce([XX - X0, X1 - XX, ZZ - Z0, Z1 - ZZ]); dbor = np.minimum(dbor, ndimage.distance_transform_edt(DM) / RES)
H = np.minimum(H, .010 + .32 * dc); wb = ss(0, .3, dbor); H = np.where(con, GY * (1 - wb) + H * wb, H); H = np.maximum(H, .008); H = np.where(LAND2, H, .008).astype(np.float32)
dif = (H - GY)[con & LAND2]; print('altura nueva-vieja, percentiles', np.percentile(dif, [1, 10, 50, 90, 99]).round(3))
def alt(x, z):
    u = np.clip((np.asarray(x) - X0) * RES - .5, 0, NW - 1.001); v = np.clip((np.asarray(z) - Z0) * RES - .5, 0, NH - 1.001); i = u.astype(int) if hasattr(u, 'astype') else int(u); j = v.astype(int) if hasattr(v, 'astype') else int(v)
    a, b = u - i, v - j; return (H[j, i] * (1 - a) + H[j, i + 1] * a) * (1 - b) + (H[j + 1, i] * (1 - a) + H[j + 1, i + 1] * a) * b
# rampas de las salidas: la calle llega a la cota de la calzada vieja
MC = mask(unary_union([A_, S_])); dcal = ndimage.distance_transform_edt(~MC) / RES; BU = np.zeros_like(H)
for c in CR:
    p = c[1]; dh = c[3] - .003 - float(alt(p[0], p[1])); d = np.hypot(XX - p[0], ZZ - p[1]); w = (1 - ss(.0, .75, d)) * (1 - ss(0, .09, dcal)); cand = dh * w; BU = np.where(np.abs(cand) > np.abs(BU), cand, BU)
print('desnivel de las salidas', [round(c[3] - float(alt(*c[1])), 3) for c in CR]); H = H + BU
# ---------------------------------------------------------------- triangulación única
gr = 5e-4
def anillos(g): return [r for q in polys(g) for r in [q.exterior] + list(q.interiors)]
TABL = LineString(np.vstack([PNc[0] + (PNc[0] - PNc[1]) / np.hypot(*(PNc[0] - PNc[1])) * .155, PNc, PNc[-1] + (PNc[-1] - PNc[-2]) / np.hypot(*(PNc[-1] - PNc[-2])) * .155])).buffer(PNW / 2 - .004, cap_style=2) if PNc is not None else Polygon()
lin = shapely.union_all([shapely.segmentize(LineString(r.coords), .1) for g in (TP, A_, S_, G_, TABL.intersection(TP)) for r in anillos(g)], grid_size=gr)   # todo cosido a la misma rejilla
vid = {}; Vt = []; Sg = []
def vi(p):
    k = (round(p[0] / gr), round(p[1] / gr))
    if k not in vid: vid[k] = len(Vt); Vt.append((k[0] * gr, k[1] * gr))
    return vid[k]
for l in (lin.geoms if hasattr(lin, 'geoms') else [lin]):
    c = [vi(p) for p in l.coords]; Sg += [(a, b) for a, b in zip(c[:-1], c[1:]) if a != b]
Vt = np.array(Vt); Sg = np.array(list({tuple(sorted(s)) for s in Sg}))
print('PSLG', len(Vt), len(Sg)); org = np.array([X0, Z0])
np.savez('/tmp/pslg.npz', v=Vt - org, s=Sg)
R = triangle.triangulate({'vertices': Vt - org, 'segments': Sg}, 'pq12a0.012')
VV = R['vertices'] + org; TR = R['triangles']; cen = VV[TR].mean(1); PT_ = shapely.points(cen)
dentro = lambda g: shapely.contains(g, PT_) if not g.is_empty else np.zeros(len(cen), bool)
for g in (TP, A_, S_, G_): shapely.prepare(g)
cl = np.where(dentro(A_), 0, np.where(dentro(S_), 1, np.where(dentro(G_), 2, np.where(dentro(TP), 3, -1)))); cl = np.where(dentro(TABL), -1, cl); TR = TR[cl >= 0]; cl = cl[cl >= 0]; o = np.argsort(cl, kind='stable'); TR = TR[o]; cl = cl[o]
us = np.unique(TR); nw = -np.ones(len(VV), int); nw[us] = np.arange(len(us)); VV = VV[us]; TR = nw[TR]
u_, v_ = VV[TR[:, 1]] - VV[TR[:, 0]], VV[TR[:, 2]] - VV[TR[:, 0]]; a2 = u_[:, 0] * v_[:, 1] - u_[:, 1] * v_[:, 0]; TR = np.where((a2 > 0)[:, None], TR[:, ::-1], TR); YV = alt(VV[:, 0], VV[:, 1])
print('malla', len(VV), 'vértices', len(TR), 'triángulos', np.bincount(cl))
q16 = lambda a, a0, a1: np.round((a - a0) / (a1 - a0) * 65535).astype('<u2').tobytes(); ymx = float(YV.max()) + .01; b64 = lambda b: base64.b64encode(b).decode()
MALLA = {'n': len(VV), 't': [int((cl == k).sum()) for k in range(4)], 'ymax': r4(ymx), 'x': b64(q16(VV[:, 0], X0, X1)), 'z': b64(q16(VV[:, 1], Z0, Z1)), 'y': b64(q16(np.maximum(YV, 0), 0, ymx)), 'i': b64(TR.astype('<u4' if len(VV) > 65535 else '<u2').tobytes()), 'i32': int(len(VV) > 65535)}
# ---------------------------------------------------------------- puentes
pu = []
def rasante(Q):
    ya, yb = float(alt(*Q[0])), float(alt(*Q[-1])); s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; s /= s[-1] or 1; return ya + (yb - ya) * s + .010 * np.sin(np.pi * s)
for an, Q in PUE: pu.append([r4(an), [r4(v) for (x, z), y in zip(Q, rasante(Q)) for v in (x, z, y)]])
nova = None
if PNc is not None:
    Q = PNc.copy(); a, b = Q[0] - Q[1], Q[-1] - Q[-2]; Q = np.vstack([Q[0] + a / np.hypot(*a) * .17, Q, Q[-1] + b / np.hypot(*b) * .17]); Q = dens(Q, .04); g = LineString(Q); rng_ = []
    for o in (-1, 1):            # aceras y barandillas solo donde el borde del tablero no pisa la calzada de tierra
        ok = []
        for k in range(len(Q)):
            a, b = Q[max(0, k - 1)], Q[min(len(Q) - 1, k + 1)]; t = (b - a) / np.hypot(*(b - a)); p = Q[k] + np.array([-t[1], t[0]]) * o * (PNW / 2 - .01); ok.append(not A_.contains(Point(p)))
        m = len(ok) // 2; i = m; j = m
        while i > 0 and ok[i - 1]: i -= 1
        while j < len(ok) - 1 and ok[j + 1]: j += 1
        rng_ += [i, j]
    print('Ponte Nova, tramos con barandilla', rng_, 'de', len(Q)); nova = {'r': rng_, 'an': PNW, 'p': [r4(v) for (x, z), y in zip(Q, rasante(Q)) for v in (x, z, y)]}
PUP = unary_union([LineString(np.array(p[1]).reshape(-1, 3)[:, :2]).buffer(p[0] / 2, cap_style=2) for p in pu] + ([LineString(Q).buffer(PNW / 2, cap_style=2)] if nova else []))
# ---------------------------------------------------------------- casas
O = np.load(ORTO); oim, olon, olat = O['im'], O['lon'], O['lat']   # ortofoto (BGR) y sus límites
la = np.linspace(olat[0], olat[1], 90); lo = np.linspace(olon[0], olon[1], 90); LO, LA = np.meshgrid(lo, la); Pj = gj(np.c_[LA.ravel(), LO.ravel()])
from scipy.interpolate import LinearNDInterpolator
INV = LinearNDInterpolator(Pj, np.c_[LO.ravel(), LA.ravel()]); g_ = INV(XX, ZZ); mx = ((g_[..., 0] - olon[0]) / (olon[1] - olon[0]) * oim.shape[1]).astype(np.float32); my = ((olat[1] - g_[..., 1]) / (olat[1] - olat[0]) * oim.shape[0]).astype(np.float32)
OJ = cv2.remap(cv2.GaussianBlur(oim, (0, 0), 1.4), np.nan_to_num(mx, nan=-1), np.nan_to_num(my, nan=-1), cv2.INTER_LINEAR); cv2.imwrite('/tmp/orto_juego.png', OJ)
CAL = unary_union([A_, PUP]); shapely.prepare(CAL); SDet = json.load(open(os.path.join(RAIZ, 'sabaris_detalle.json'))); CL = SDet['club']; CLP = [box(r[0] - .012, r[1] - .012, r[2] + .012, r[3] + .012) for r in CL.values()]
ed = []; HMF = np.zeros((NH, NW), np.uint8); q_ = dict(agua=0, calle=0, club=0, rec=0); pr2 = np.random.default_rng(13); Rs = lambda P: np.array(P.exterior.coords)[:-1]
def eje(p):
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)[:4]; e1, e2 = r[1] - r[0], r[2] - r[1]; e = e1 if np.hypot(*e1) >= np.hypot(*e2) else e2; return math.atan2(e[1], e[0])
def faldon(p):
    P = Rs(p); P = P[::-1] if Polygon(P).exterior.is_ccw else P; a = eje(p); rot = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]); w = min(.045, .42 * min(np.ptp((P - P.mean(0)) @ rot, axis=0)))
    if w <= .004: return P, [], w
    ins = Polygon(P).buffer(-w, join_style=2, mitre_limit=3.0)
    if ins.is_empty or ins.geom_type != 'Polygon' or len(ins.exterior.coords) - 1 != len(P): return P, [], w
    Q = Rs(ins); Q = Q[::-1] if Polygon(Q).exterior.is_ccw else Q; Q = np.roll(Q, -int(np.argmin(np.hypot(*(Q - P[0]).T))), axis=0)
    return (P, [r4(v) for v in Q.ravel()], w) if np.hypot(*(Q - P).T).max() < 3 * w else (P, [], w)
for e, p, am in CASA:
    pal = int(pr2.integers(0, 8)); nf = e['nf'] or (max(1, round((e['h'] or 6) / 3)) if e['h'] else (2 if am > 40 else 1))
    c = p.centroid
    if any(k.intersects(p) for k in CLP): q_['club'] += 1; continue
    if not TP.contains(p.buffer(-.006)): q_['agua'] += 1; continue
    if p.intersects(CAL):
        d = p.difference(CAL.buffer(.004)); d = max(polys(d), key=lambda g: g.area) if polys(d) else Polygon()
        if d.area < .55 * p.area: q_['calle'] += 1; continue
        p = d; q_['rec'] += 1
    p = p.simplify(.0018)
    if p.geom_type != 'Polygon' or p.area < 5e-4: continue
    p = Polygon(p.exterior); P, tj, w = faldon(p)
    # tejado según la ortofoto: teja (rojizo), pizarra o chapa oscura, azotea clara
    m = np.zeros((NH, NW), np.uint8); cv2.fillPoly(m, [px(Rs(p))], 1, shift=4); col = OJ[m > 0].astype(float)
    if not len(col): continue
    B_, G__, Rr = np.median(col, axis=0); teja = Rr > B_ * 1.07 and Rr > G__ * 1.005; tt = 4 if teja else 0
    if teja and not tj:
        for s in (.004, .008, .013):
            p2 = p.simplify(s)
            if p2.geom_type == 'Polygon' and p2.area > .85 * p.area and p2.symmetric_difference(p).area < .16 * p.area and not p2.intersects(CAL):
                P2, t2, w2 = faldon(p2)
                if t2: P, tj, w = P2, t2, w2; break
        else:
            mr = p.minimum_rotated_rectangle
            if p.area > .8 * mr.area and not mr.intersects(CAL): P2, t2, w2 = faldon(mr); (P, tj, w) = (P2, t2, w2) if t2 else (P, tj, w)
    if not teja: tj = []
    ys = [float(alt(x, z)) for x, z in P]; tipo = 2 if (nf == 1 and am < 45) else 1
    ed.append([tipo, pal, int(nf), r4(min(ys) - .008), r4(max(ys) + .003), [r4(v) for v in P.ravel()], tj, r4(w), 0, tt]); cv2.fillPoly(HMF, [px(P)], 1, shift=4)
print('casas', len(ed), q_, 'faldones', sum(1 for e in ed if e[6]), 'tipos', np.bincount([e[9] for e in ed]))
# lo de la barra da Ladeira, como estaba
VI = json.load(open(os.path.join(HR, 'sabaris_barra.json'))) if os.path.exists(os.path.join(HR, 'sabaris_barra.json')) else None
if VI is None:
    A = json.load(open(os.path.join(RAIZ, 'sabaris_nucleo.json'))); BD = BARRA.buffer(-.001); VI = {'ed': [], 'cap': {}, 'pu': [], 'ras': None}
    VI['ed'] = [e for e in A['ed'] if BD.contains(Polygon(np.array(e[5]).reshape(-1, 2)).centroid)]
    pts = np.array([v for k in ('asf', 'ace', 'gra', 'esc') for P in A['cap'][k] for r in P for v in np.array(r).reshape(-1, 3)]); kd = cKDTree(pts[:, :2])
    for k in ('asf', 'ace', 'gra', 'esc'):
        out = []
        for P in A['cap'][k]:
            R_ = [np.array(r).reshape(-1, 3)[:, :2] for r in P]; g = Polygon(R_[0], [r for r in R_[1:] if len(r) > 3]).buffer(0).intersection(BARRA)
            for q in polys(g):
                if q.area > 2e-5: out.append([[v for x, z in shapely.segmentize(LineString(r.coords), .03).coords[:-1] for v in (r4(x), r4(z), r4(pts[kd.query([x, z])[1], 2]))] for r in [q.exterior] + list(q.interiors)])
        VI['cap'][k] = out
    VI['pu'] = [p for p in A['pu'] if BARRA.contains(Point(np.array(p[1]).reshape(-1, 3)[:, :2].mean(0)))]
    RA = np.zeros((NH, NW), np.uint8)
    for j, f in enumerate(A['ras']['rle']):
        i = 0
        for k in range(0, len(f), 2): RA[j, i:i + f[k + 1]] = f[k]; i += f[k + 1]
    VI['ras'] = [[int(j), int(i), int(RA[j, i])] for j, i in np.argwhere((RA > 0) & ~DM)]
    json.dump(VI, open(os.path.join(HR, 'sabaris_barra.json'), 'w'), separators=(',', ':'))
# ---------------------------------------------------------------- ráster de uso: 1 calle, 2 casa, 3 tierra, 10 agua, 11 puente sobre agua
RAS = np.zeros((NH, NW), np.uint8); RAS[DM] = 10; RAS[LAND2 & DM] = 3; RAS[HMF > 0] = 2; mr = mask(unary_union([A_, S_, G_])) & (HMF == 0); RAS[mr] = 1; RAS[mask(A_)] = 1; mp = mask(PUP); RAS[mp & (RAS != 10)] = 1; RAS[mp & (RAS == 10)] = 11
if PNc is not None: RAS[mask(LineString(PRO).buffer(.03)) & (RAS == 10)] = 11
for j, i, k in VI['ras']: RAS[j, i] = k
rle = []
for j in range(NH):
    f = RAS[j].astype(int); c = np.flatnonzero(np.diff(np.r_[-1, f, -1]) != 0); rle.append([v for a, b in zip(c[:-1], c[1:]) for v in (int(f[a]), int(b - a))])
# ---------------------------------------------------------------- terreno pintado y árboles, desde la ortofoto
hsv = cv2.cvtColor(OJ, cv2.COLOR_BGR2HSV).astype(int); Bv, Gv, Rv = [OJ[..., k].astype(int) for k in range(3)]; exg = 2 * Gv - Rv - Bv; lum = OJ.mean(2)
verde = (exg > 6); arbol = (exg > 2) & (lum < 86); cesped = verde & (lum >= 78) & (exg > 14); duro = (~verde) & (lum > 95) & (np.abs(Rv - Bv) < 40)
from PIL import Image
J = json.load(open(os.path.join(RAIZ, 'baiona_jardin.json'))); mx0, mz0, mw, mh = J['mascara']; im = np.array(Image.open(os.path.join(RAIZ, 'baiona_suelo.png')).convert('RGB')); PH, PW = im.shape[:2]; pr = PW / mw
cla = np.zeros((NH, NW), np.uint8); cla[...] = 1; cla[cesped] = 2; cla[ndimage.binary_opening(duro, iterations=2)] = 3; dcasa = ndimage.distance_transform_edt(HMF == 0) / RES
cla[(dcasa > .02) & (dcasa < .12) & (cla == 1)] = 2; cla = cv2.medianBlur(cla, 7); cla[(dcasa < .018)] = 3; COL = np.array([[0, 0, 0], [60, 200, 0], [255, 0, 0], [0, 0, 255]], np.uint8)
print('máscara', mx0, mz0, mw, mh, 'px/u', pr)
SM = COL[cla]; PQ = 512
MX = [X0, Z0, X1 - X0, Z1 - Z0]; Image.fromarray(cv2.resize(SM, (int(16 * 40), int(14 * 40)), interpolation=cv2.INTER_AREA)).save(os.path.join(RAIZ, 'ramallosa_suelo.png'), optimize=True)
arb = []; ocu = cv2.dilate((mask(unary_union([A_, S_, G_, PUP])) | (HMF > 0)).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
for r in CL.values(): ocu |= mask(box(r[0] - .03, r[1] - .03, r[2] + .03, r[3] + .03))
dens_a = cv2.GaussianBlur(arbol.astype(np.float32), (0, 0), 2.2); libre = LAND2 & DM & ~ocu & (dc > .03); cand = np.argwhere(libre & (dens_a > .42)); cand = cand[np.argsort(-dens_a[cand[:, 0], cand[:, 1]] + rng.random(len(cand)) * .25)]
oc2 = np.zeros((NH, NW), bool); nmax = 4200
for j, i in cand:
    if oc2[j, i]: continue
    fr = dens_a[j, i]; e = float(rng.uniform(.75, 1.35)); rad = int(3.4 + 2.6 * e * (1 if fr < .85 else 1.15)); y0, y1, x0, x1 = max(0, j - rad), j + rad + 1, max(0, i - rad), i + rad + 1; oc2[y0:y1, x0:x1] = True
    x, z = X0 + (i + .5) / RES, Z0 + (j + .5) / RES; t = 1 if rng.random() < .22 else 0; arb.append([r4(x), r4(z), r4(alt(x, z) + .002), t, round(e, 2)])
    if len(arb) >= nmax: break
print('árboles', len(arb))
# ---------------------------------------------------------------- marcas, pasos, farolas, coches
nod = {}
for v in LV:
    if v[0] in COCHE:
        for p in (v[1][0], v[1][-1]): nod.setdefault((round(p[0], 2), round(p[1], 2)), []).append(v)
VT_ = [v for v in LV if v[0] in COCHE]; tr = STRtree([LineString(v[1]) for v in VT_])
def cruce(p, yo, r=.085):
    pp = Point(p)
    for k in tr.query(pp.buffer(r)):
        v = VT_[int(k)]
        if v is yo: continue
        g = LineString(v[1])
        if g.distance(pp) < r:
            if v[2] and v[2] == yo[2] and min(np.hypot(*(np.array(p) - v[1][0])), np.hypot(*(np.array(p) - v[1][-1]))) < r and v[3] == yo[3]: continue
            return True
    return False
lin_ = []; ceb = []; lam = []; apk = []; MUC = {'Rúa de Manuel Lemos', 'Rúa Manuel Lemos', 'Avenida de Sabarís', 'Avenida de Portugal', 'Rúa da Porta do Sol'}; yy = lambda P: [r4(v) for x, z in P for v in (x, z, alt(x, z))]
MCAS = prep(unary_union([Polygon(np.array(e[5]).reshape(-1, 2)) for e in ed]))
for v in VT_:
    h, P, nm, ow, rot = v[:5]; an, ac, cl_ = ancho(v); g = LineString(P); Lg = g.length; urb = URB.contains(Point(g.centroid)); princ = h in ('primary', 'secondary', 'tertiary')
    if rot: continue
    def pt(s, o):
        s = min(max(s, .002), Lg - .002); a, b = np.array(g.interpolate(s - .002).coords[0]), np.array(g.interpolate(s + .002).coords[0]); t = (b - a) / (np.hypot(*(b - a)) + 1e-12); return (a + b) / 2 + np.array([-t[1], t[0]]) * o, math.atan2(t[1], t[0])
    if princ and Lg > .15:
        s = .04
        while s < Lg - .05:
            m = pt(s + .017, 0)[0]
            if not cruce(m, v) and TP.contains(Point(m)): lin_.append([.0016, yy([pt(s, 0)[0], pt(s + .017, 0)[0], pt(s + .034, 0)[0]])]) if not ow else (lin_.append([.0014, yy([pt(s, 0)[0], pt(s + .03, 0)[0]])]) if h == 'primary' and an > .08 else None)
            s += .085
        if h == 'primary':
            for o in (-an / 2 + .006, an / 2 - .006):
                run = []
                for s in np.arange(.02, Lg - .02, .04):
                    q = pt(s, o)[0]
                    if cruce(q, v, .06) or not TP.contains(Point(q)):
                        if len(run) > 1: lin_.append([.0013, yy(run)])
                        run = []
                    else: run.append(q)
                if len(run) > 1: lin_.append([.0013, yy(run)])
    if (princ or urb or h in ('residential', 'living_street')) and Lg > .2 and h != 'service':
        s = .12; k = 0; paso_ = .3 if princ or urb else .42
        while s < Lg - .05:
            o = (an / 2 + min(ac, .02) * .45) * (1 if k % 2 else -1) if not ow else -(an / 2 + ac * .45); q, a = pt(s, o)
            if S_.contains(Point(q)) and not cruce(pt(s, 0)[0], v, .05) and not MCAS.contains(Point(q)): lam.append([r4(q[0]), r4(q[1]), r4(alt(*q) + .0055), r4(a + (-math.pi / 2 if o > 0 else math.pi / 2))]); k += 1
            s += paso_
    if (urb or nm in MUC) and Lg > .25 and h != 'service':
        for lado in ((1,) if nm in MUC else (1, -1)):
            s = .1 + (0 if lado > 0 else .03)
            while s < Lg - .1:
                q, a = pt(s, lado * (an / 2 - .0125))
                if rng.random() < (.5 if lado > 0 else .22) and not cruce(pt(s, 0)[0], v, .12) and TP.contains(Point(q)): apk.append([r4(q[0]), r4(q[1]), r4(alt(*q) + .0032), r4(a + (0 if lado > 0 else math.pi)), int(rng.choice([0xf2f2ef, 0x2b2f36, 0x9aa2ab, 0xb52d2a, 0x2e5da3, 0xd8d4c8, 0x5b6570, 0xc9ccd0, 0x6d2f36]))])
                s += .062
for la_, lo_ in OSM['pasos']:
    q = gj([[la_, lo_]])[0]
    if not DOM.contains(Point(q)): continue
    k = [int(i) for i in tr.query(Point(q).buffer(.05))]; k = [i for i in k if VT_[i][0] != 'service']
    if not k: continue
    v = VT_[min(k, key=lambda i: LineString(VT_[i][1]).distance(Point(q)))]; g = LineString(v[1]); s = g.project(Point(q)); a, b = np.array(g.interpolate(max(0, s - .01)).coords[0]), np.array(g.interpolate(min(g.length, s + .01)).coords[0]); c = np.array(g.interpolate(s).coords[0])
    if not TP.contains(Point(c)) or any(math.hypot(c[0] - z[0], c[1] - z[1]) < .06 for z in ceb): continue
    ceb.append([r4(c[0]), r4(c[1]), r4(alt(*c)), r4(math.atan2(b[1] - a[1], b[0] - a[0])), r4(ancho(v)[0] - .008)])
apk = [c for c in apk if not any(math.hypot(c[0] - z[0], c[1] - z[1]) < .075 for z in ceb)]
print('líneas', len(lin_), 'pasos', len(ceb), 'farolas', len(lam), 'aparcados', len(apk))
# ---------------------------------------------------------------- marisma de la ría (juncos y lodo en la orilla), contornos suaves
dw = ndimage.distance_transform_edt(~LAND2) / RES; ruido = cv2.GaussianBlur(np.random.default_rng(4).random((NH, NW)).astype(np.float32), (0, 0), 14); ruido = (ruido - ruido.mean()) / ruido.std()
canal = np.zeros((NH, NW), np.uint8)
if PNc is not None: cv2.polylines(canal, [px([(-15.6, 179.4), (-13.6, 180.15), (-12.6, 180.5), (-11.4, 181.3), (-10.2, 182.2), (-8.6, 184.2), (-8.0, 184.9)])], False, 1, 1, shift=4)
dcan = ndimage.distance_transform_edt(canal == 0) / RES; zm = DM & ~LAND2 & (dbor > .05) & ~cv2.dilate(mp.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
jun = zm & (ruido * .16 + .27 - dw > 0) & (dcan > .33) & (((XX > -13) & (ZZ > 181)) | ((XX < -17.2) & (ZZ < 184))); lod = zm & (ruido * .2 + .55 - dw > 0) & (dcan > .3) & ~jun & (((XX > -13) & (ZZ > 181)) | ((XX + ruido * .5 < -17.2) & (ZZ < 184)))
def contornos(m):
    out = []; cs, hi = cv2.findContours((cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2) > .5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    for c, h in zip(cs, hi[0] if hi is not None else []):
        if h[3] >= 0 or len(c) < 30: continue
        q = LineString(np.r_[c[:, 0], c[:1, 0]] / RES + [X0 + .5 / RES, Z0 + .5 / RES]).simplify(.009); out.append([r4(v) for v in np.array(q.coords)[:-1].ravel()])
    return out
mar = {'jun': contornos(jun), 'lod': contornos(lod | jun)}; jc = np.argwhere(jun); jc = jc[rng.permutation(len(jc))[:2600]]; mar['mat'] = [[r4(X0 + (i + rng.random()) / RES), r4(Z0 + (j + rng.random()) / RES), round(float(rng.random()), 2)] for j, i in jc]
print('marisma', len(mar['jun']), len(mar['lod']), len(mar['mat']))
# orilla de la malla: aristas del borde de tierra que dan al agua (ribazo)
ori = []
cnt = {}
for t in TR:
    for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): k = (min(a, b), max(a, b)); cnt[k] = None if k in cnt else (a, b)
for k, ab in cnt.items():
    if ab is None: continue
    a, b = VV[ab[0]], VV[ab[1]]; m = (a + b) / 2
    if BORDE.distance(Point(m)) > .004 and not PUP.buffer(.006).contains(Point(m)): ori += [int(ab[0]), int(ab[1])]
print('ribazo', len(ori) // 2)
ZM = json.load(open(os.path.join(RAIZ, 'vigo_mapa.json')))['zmax']; gx, gz = np.meshgrid(X0 + np.arange(321) * .05, Z0 + np.arange(281) * .05); hc = np.clip(np.round(alt(gx.ravel(), gz.ravel()) / ZM * 255), 0, 255).astype(np.uint8)
far = []
if nova:
    q = np.array(nova['p']).reshape(-1, 3); g = LineString(q[:, :2])
    for k, s in enumerate(np.arange(.12, g.length - .08, .16)):
        a, b = [np.array(g.interpolate(s + d).coords[0]) for d in (-.01, .01)]; t = (b - a) / np.hypot(*(b - a)); n = np.array([-t[1], t[0]]); kk = int(round(s / g.length * (len(q) - 1))); y = float(np.interp(s, np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))], q[:, 2]))
        for o in (-1, 1):
            if not nova['r'][0 if o < 0 else 2] < kk < nova['r'][1 if o < 0 else 3]: continue
            p = (a + b) / 2 + n * o * (PNW / 2 - .0075); far.append([r4(p[0]), r4(p[1]), r4(y + .006)])
# agua donde el juego no la tenía (la ría de verdad): se triangula aparte, con el material del agua de la zona
AV = json.load(open(TRIS.replace('tris', 'agua'))) if os.path.exists(TRIS.replace('tris', 'agua')) else {'agua': []}; cob = np.zeros((NH, NW), np.uint8)
for t in np.array(AV['agua'], float).reshape(-1, 3, 3):
    if t[:, 0].max() > X0 and t[:, 0].min() < X1 and t[:, 2].max() > Z0 and t[:, 2].min() < Z1 and t[:, 1].max() < -.055: cv2.fillPoly(cob, [px(t[:, [0, 2]])], 1, shift=4)
falta = cv2.dilate(((~LAND2) & DM & ((cob == 0) | ((XX > -13.4) & (ZZ > 179) & (ZZ < 188.6)))).astype(np.uint8), np.ones((5, 5), np.uint8)); agua = []
cs, _ = cv2.findContours(falta, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
for c in cs:
    if cv2.contourArea(c) > 60: q = Polygon(c[:, 0] / RES + [X0 + .5 / RES, Z0 + .5 / RES]).buffer(0).simplify(.012); agua += [[r4(v) for v in np.array(p.exterior.coords)[:-1].ravel()] for p in polys(q)]
print('agua nueva', len(agua), round(float(falta.sum()) / RES ** 2, 1), 'u²')
OUT = {'agua': agua, 'npu': len(pu), 'hc': b64(hc.tobytes()), 'far': far, 'caja': [X0, Z0, X1, Z1], 'fh': FH, 'zona': 'mascara', 'paleta': 'sabaris', 'ed': ed + VI['ed'], 'ca': [], 'nca': len(LV), 'cap': VI['cap'], 'pu': pu + VI['pu'], 'nova': nova, 'pz': [], 'tierra': [], 'yt': YA, 'arb': arb, 'malla': MALLA, 'ori': ori, 'mask': MX,
       'dom': [r4(v) for p in list(BORDE.coords)[:-1] for v in p], 'lin': lin_, 'ceb': ceb, 'lam': lam, 'apk': apk, 'mar': mar, 'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
open(os.path.join(RAIZ, 'sabaris_nucleo.json'), 'w').write(json.dumps(OUT, separators=(',', ':'))); print('sabaris_nucleo.json', os.path.getsize(os.path.join(RAIZ, 'sabaris_nucleo.json')) // 1024, 'KB')
for k, r in CL.items():
    if len(r) >= 6: y = max(float(alt(x, z)) for x in np.linspace(r[0], r[2], 4) for z in np.linspace(r[1], r[3], 4)); r[4], r[5] = r4(y - .02), r4(y + .001)
SDet['ocultar'] = []; open(os.path.join(RAIZ, 'sabaris_detalle.json'), 'w').write(json.dumps(SDet, separators=(',', ':')))
import pickle
pickle.dump(dict(LV=LV, A=A_, S=S_, G=G_, TP=TP, PUP=PUP, CR=CR, H=H, ed=ed, URB=URB, PRO=PRO, DOM=DOM, RAS=RAS, dcasa=dcasa, PNc=PNc), open('/tmp/ramallosa.pkl', 'wb'))
