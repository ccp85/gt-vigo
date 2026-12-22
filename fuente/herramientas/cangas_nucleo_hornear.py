# Cangas: el casco vello y el frente marítimo rehechos desde datos reales (baionanucleo.js, con la paleta 'cangas').
# En el juego no había casas al sur de z = -14: faltaban casi todo el casco vello, el frente del porto, San Roque y la franja
# de Rodeira (solo explanada). Aquí se levantan con:
#  · las huellas de los edificios del IGN (vía Overture Maps, con sus plantas) y de OSM — cangas_datos.json, 'ed';
#  · las calles, prazas, parques y aparcamientos de OpenStreetMap (© colaboradores, ODbL) — cangas_datos.json, 'vias';
#  · el color de cada tejado, muestreado de la ortofoto del IGN (PNOA) — cangas_datos.json, campo 't' de cada edificio;
#  · Street View como referencia de las fachadas (granito y galerías en el casco, bloques grises con toldos en el porto).
# Todo pasado al mapa del juego con el encaje de cangas_datos.json ('encaje'): placa delgada sujeta a los ejes de las calles,
# a la línea de costa y a las esquinas de los muelles (error mediano en el pueblo, 0,014 u ≈ 1 m).
# Salida: cangas_nucleo.json (mismo formato que baiona_nucleo.json, con 'zona': 'mascara' y códigos de ráster 1 calle,
# 2 casa, 7 calle nueva en el borde y 9 «esconder lo viejo, menos los árboles»). También mueve la Colexiata y su fuente a su
# sitio real en cangas_detalle.json, quita de allí los hórreos que caen en el pueblo y repinta cangas_suelo.png.
# uso: python3 cangas_nucleo_hornear.py tris.json RAIZ_DEL_REPO   (tris como en morrazo_hornear.py; después de morrazo_hornear.py)
import json, sys, os, math
import numpy as np, cv2
from shapely import wkt
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
from shapely.prepared import prep
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nucleo_calles import superficies
TRIS, RAIZ = sys.argv[1], sys.argv[2]
AQUI = os.path.dirname(os.path.abspath(__file__))
R4 = lambda v: round(float(v), 4)
DAT = json.load(open(os.path.join(AQUI, 'cangas_datos.json')))
E_ = np.array(DAT['encaje'])
_f = RBFInterpolator(E_[:, :2], E_[:, 2:4], smoothing=E_[:, 4] * .02, kernel='thin_plate_spline', degree=1)
def juego(la, lo):
    return _f(np.c_[(np.asarray(lo, float) + 8.7826) * 823.90, (np.asarray(la, float) - 42.2636) * 1110.70])
X0, Z0, X1, Z1 = 6.0, -16.4, 38.0, 1.0                       # caja del ráster
RES = 80; NW, NH = int(round((X1 - X0) * RES)), int(round((Z1 - Z0) * RES))
M_ = .0117; FH = .075                                        # 1 m en horizontal y una planta
# lo que se rehace entero (casas y calles); fuera de aquí solo se añaden las casas que faltaban
REG = Polygon([(13.45, -15.75), (16.0, -15.95), (18.7, -15.95), (18.7, -14.95), (22.6, -14.95), (22.6, -15.35), (26.4, -15.35), (27.6, -15.05),
               (32.6, -14.95), (32.6, -12.4), (26.0, -13.6), (21.95, -13.2), (21.95, -12.6), (19.6, -12.6), (19.6, -6.0), (13.45, -6.0)])
T = json.load(open(TRIS)); PREG = prep(REG)
def pts(P): P = np.asarray(P); return np.round(np.c_[(P[:, 0] - X0) * RES, (P[:, 1] - Z0) * RES] * 4).astype(np.int32)
GY = np.full((NH, NW), -9.0, np.float32); TIERRA = np.zeros((NH, NW), np.uint8); PLAYA = TIERRA.copy(); CALV = TIERRA.copy(); EDV = TIERRA.copy(); CALY = GY.copy()
BAJA = .0125                                                 # los céspedes del glb están a la cota de las calzadas viejas: dentro bajan esto
def pinta(nm, Yd=None, M=None, nmin=.5):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    if not len(t): return
    t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(n[:, 1]) > nmin * np.linalg.norm(n, axis=1) + 1e-12]
    for tri in t:
        if nm in ('verde', 'verde_paseo'): tri = tri.copy(); tri[:, 1] -= [BAJA if PREG.contains(Point(q[0], q[2])) else 0 for q in tri]
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(NW - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(NH - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        jj, ii = np.mgrid[j0:j1 + 1, i0:i1 + 1] + .5; (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6); y = (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32)
        if Yd is not None: blk = Yd[j0:j1 + 1, i0:i1 + 1]; m = ins & (y > blk); blk[m] = y[m]
        if M is not None: M[j0:j1 + 1, i0:i1 + 1] |= ins.astype(np.uint8)
for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'muelles'): pinta(nm, GY, TIERRA)
pinta('playa', GY, PLAYA)
for nm in ('calzada', 'aceras'): pinta(nm, CALY, CALV, .7)
for nm in ('edificios', 'piezas'): pinta(nm, None, EDV, .2)
TIERRA &= 1 - PLAYA
def suelo(x, z):
    i, j = int((x - X0) * RES), int((z - Z0) * RES)
    for r in range(0, 6):
        blk = GY[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if blk.size and blk.max() > -8: return float(blk.max())
    return None
def pix(x, z): return min(NH - 1, max(0, int((z - Z0) * RES))), min(NW - 1, max(0, int((x - X0) * RES)))
def masc(pg):
    m = np.zeros((NH, NW), np.uint8)
    for g in ([pg] if pg.geom_type == 'Polygon' else getattr(pg, 'geoms', [])):
        if g.geom_type == 'Polygon': cv2.fillPoly(m, [pts(g.exterior.coords)] + [pts(h.coords) for h in g.interiors], 1, shift=2)
    return m
REGM = masc(REG); PREGI = prep(REG.buffer(-.02))
def eje(p):
    r = np.array(p.minimum_rotated_rectangle.exterior.coords)[:4]; e1, e2 = r[1] - r[0], r[2] - r[1]
    e, o = (e1, e2) if np.hypot(*e1) >= np.hypot(*e2) else (e2, e1); return math.atan2(e[1], e[0]), np.hypot(*e), np.hypot(*o)
# ---- calles y prazas de OSM
ANCHO = {'primary': (9, 2.6, 0), 'secondary': (8.5, 2.4, 0), 'tertiary': (7.5, 2, 0), 'residential': (6, 1.7, 0), 'unclassified': (5.5, 1.2, 0),
         'living_street': (4.6, 0, 1), 'service': (4.5, 0, 0), 'pedestrian': (4.6, 0, 1), 'footway': (2.4, 0, 1), 'steps': (2.6, 0, 2)}
calles, plazas, parques, aparc = [], [], [], []
arboles = [tuple(juego([a], [b])[0]) for a, b in DAT['arboles']]
for w in DAT['vias']:
    t = w['t']; p = np.array(w['p'])
    if len(p) < 2: continue
    P = juego(p[:, 0], p[:, 1]); cerr = len(p) > 3 and np.allclose(p[0], p[-1])
    if cerr and (t.get('leisure') == 'park' or t.get('amenity') == 'parking' or t.get('area') == 'yes' or t.get('place') == 'square'):
        g = Polygon(P).buffer(0)
        if g.geom_type != 'Polygon' or not PREG.contains(g.centroid): continue
        if t.get('leisure') == 'park': parques.append(g); continue
        if t.get('amenity') == 'parking':
            if t.get('parking') != 'underground': aparc.append(g)
            continue
        if t.get('man_made') == 'pier' or not PREGI.contains(g): continue
        Q = np.array(g.simplify(.002).exterior.coords)[:-1]; ys = [suelo(x, z) for x, z in Q]
        if None not in ys: plazas.append([v for (x, z), y in zip(Q, ys) for v in (R4(x), R4(z), R4(y))])
        continue
    h = t.get('highway')
    if h not in ANCHO or t.get('tunnel') == 'yes' or (h == 'service' and t.get('service') in ('parking_aisle', 'driveway')): continue
    Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]):
        n = max(1, int(np.hypot(*(b - a)) / .02)); Q += [a + (b - a) * f for f in np.linspace(0, 1, n + 1)[1:]]
    an, ac, cl = ANCHO[h]
    if h in ('primary', 'secondary', 'tertiary', 'residential') and t.get('oneway') == 'yes': an *= .72
    seg = []
    def corta():
        if len(seg) > 2: calles.append([cl, R4(an * M_), R4(ac * M_), [R4(v) for q in seg for v in q]])
        seg.clear()
    for x, z in Q:
        ok = PREG.contains(Point(x, z)) and X0 < x < X1 and Z0 < z < Z1
        if ok: j, i = pix(x, z); ok = TIERRA[j, i] and not PLAYA[j, i]
        y = suelo(x, z) if ok else None
        if y is None: corta()
        else: seg.append((x, z, y))
    corta()
borde = REG.exterior
def dborde(x, z): return borde.distance(Point(x, z)) if CALY[pix(x, z)] > -8 else 9
def alt(x, z):
    y = suelo(x, z) or 0.0; d = dborde(x, z)
    if d < .2:
        j, i = pix(x, z); blk = CALY[max(0, j - 2):j + 3, max(0, i - 2):i + 3]
        if blk.max() > y: k = 1 - d / .2; k = k * k * (3 - 2 * k); y += (float(blk.max()) - .003 - y) * k
    return y
cap = superficies(calles, plazas, alt, .022)
CALM = np.zeros((NH, NW), np.uint8)
for v in cap.values():
    for anillos in v: cv2.fillPoly(CALM, [pts(np.array(r).reshape(-1, 3)[:, :2]) for r in anillos], 1, shift=2)
ASF = np.zeros((NH, NW), np.uint8)
for anillos in cap['asf']: cv2.fillPoly(ASF, [pts(np.array(r).reshape(-1, 3)[:, :2]) for r in anillos], 1, shift=2)
# ---- Colexiata: a su huella real; la fachada mira al oeste
D1p = os.path.join(RAIZ, 'cangas_detalle.json'); D1 = json.load(open(D1p))
hu = [w for w in DAT['vias'] if w['t'].get('name') == 'Colexiata de Santiago de Cangas'][0]; hp = np.array(hu['p']); IGL = Polygon(juego(hp[:, 0], hp[:, 1])).buffer(0)
ai, li, wi = eje(IGL); ai = ai if math.cos(ai) < 0 else ai + math.pi
r_ = np.array(IGL.minimum_rotated_rectangle.exterior.coords)[:4]; ci = r_.mean(0); qi = np.array(IGL.minimum_rotated_rectangle.buffer(.012, join_style=2).exterior.coords)[:-1]
D1['iglesia'].update(x=R4(ci[0]), z=R4(ci[1]), a=R4(ai), l=R4(li), w=R4(wi), y=R4(max(v for v in (suelo(x, z) for x, z in r_) if v is not None)), quita=[R4(v) for v in qi.ravel()], alto=1.75)
for d in D1['destinos']:
    if 'Colexiata' in d[0]: d[1], d[2] = R4(ci[0] + math.cos(ai) * (li / 2 + .06)), R4(ci[1] + math.sin(ai) * (li / 2 + .06))
print('Colexiata', D1['iglesia']['x'], D1['iglesia']['z'], 'giro', ai, 'largo', li, 'ancho', wi)
# ---- casas
rng = np.random.default_rng(36940)
MAR_L = LineString([(16.2, -6.0), (16.15, -11.9), (16.7, -13.1), (18.4, -13.75), (21.5, -14.1)])
def sector(x, z):
    if x < 16.35 and -10.9 < z < -6 and x > 15.35: return 'porto'        # Méndez Núñez, frente ao porto
    if 14.5 < x < 17.6 and -14.6 < z <= -10.9: return 'casco'
    if 16.0 < x < 21.2 and -15.3 < z < -13.4: return 'casco'
    if 21.2 <= x < 28.5: return 'ensanche'
    if x >= 28.5 and z > -14.6: return 'playa'
    return 'rural' if not PREG.contains(Point(x, z)) else 'ensanche'
edif, polis = [], []; quit_ = dict(mar=0, chico=0, reserva=0, calle=0, vieja=0, solapa=0, fuera=0)
OCU = np.zeros((NH, NW), np.uint8); RESM = masc(IGL.buffer(.01)); tot = {}
PARM_ = np.zeros((NH, NW), np.uint8)
for g in parques: PARM_ |= masc(g)
kern = np.ones((3, 3), np.uint8); CALV_ = cv2.erode(CALV, kern)
for e in sorted(DAT['ed'], key=lambda q: -(q['nf'] or 0)):
    g = wkt.loads(e['w']); am = g.area * 82390 * 111070
    if am < 14: quit_['chico'] += 1; continue
    c = np.array(g.exterior.coords); pj = Polygon(juego(c[:, 1], c[:, 0])).buffer(0)
    if pj.is_empty: continue
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    pj = pj.simplify(.0022, preserve_topology=True); cc = pj.centroid
    if not (X0 + .1 < cc.x < X1 - .1 and Z0 + .1 < cc.y < Z1 - .1): quit_['fuera'] += 1; continue
    dentro = PREG.contains(cc)
    if not dentro and (cc.y < -14.0 or REG.distance(cc) < .06): quit_['fuera'] += 1; continue
    m = masc(pj) > 0; n = m.sum()
    if n < 6: quit_['chico'] += 1; continue
    if TIERRA[m].mean() < .8: quit_['mar'] += 1; continue
    if RESM[m].mean() > .15: quit_['reserva'] += 1; continue
    if OCU[m].mean() > .3: quit_['solapa'] += 1; continue
    if dentro:
        if ASF[m].mean() > .22: quit_['calle'] += 1; continue
        if ASF[m].any():                                      # recorta lo poco que pisa la calzada
            asf = unary_union([Polygon(np.array(a[0]).reshape(-1, 3)[:, :2]).buffer(0) for a in cap['asf']]) if 'ASFG' not in globals() else ASFG
            huecos = unary_union([Polygon(np.array(h).reshape(-1, 3)[:, :2]).buffer(0) for a in cap['asf'] for h in a[1:]]) if 'ASFG' not in globals() else None
            if 'ASFG' not in globals(): ASFG = asf.difference(huecos) if huecos is not None and not huecos.is_empty else asf
            pj = pj.difference(ASFG.intersection(pj.buffer(.1)).buffer(.006)).buffer(-.002, join_style=2).buffer(.002, join_style=2)
            if pj.is_empty: quit_['calle'] += 1; continue
            if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
            pj = pj.simplify(.0022); m = masc(pj) > 0
            if m.sum() < 6: quit_['calle'] += 1; continue
    else:
        if CALV_[m].any(): quit_['calle'] += 1; continue
        if EDV[m].any(): quit_['vieja'] += 1; continue
    P = np.array(pj.exterior.coords)[:-1]
    if len(P) < 3: continue
    if Polygon(P).exterior.is_ccw: P = P[::-1]
    ys = [v for v in (suelo(x, z) for x, z in P) if v is not None]
    if not ys: continue
    s = sector(cc.x, cc.y); nf = e['nf'] or (max(1, round(e['h'] / 3)) if e['h'] else 0)
    if not nf or (nf == 1 and s in ('casco', 'porto') and am > 45): nf = {'casco': 2 + int(rng.random() < .45), 'porto': 3 + int(rng.random() * 3), 'ensanche': 3 if am > 90 else 2, 'playa': 2, 'rural': 2 if am > 55 else 1}[s]
    nf = min(8, int(nf), 1 if PARM_[m].mean() > .5 else 2 if am < 32 else 3 if am < 60 else 8); r = rng.random()   # los kioscos de la Alameda, bajos
    # tipo 0 casco, 1 bloque o vivienda, 2 anexo; fa: 0 genérica, 1 galería blanca, 2 granito y forja, 3 color con galería,
    # 4 bloque del porto (balcones, bajo comercial con toldo), 5 granito con galería verde
    nave = am > 420 and nf <= 2 and e['t'] in (2, 3)
    if nf == 1 and am < 45: tipo, pal, fa = 2, 0, 0
    elif nave: tipo, pal, fa = 3, int(rng.integers(0, 3)), 0
    elif s == 'casco' and nf <= 4: tipo = 0; pal = int(rng.integers(0, 2)) if r < .58 else int(rng.integers(2, 8)); fa = (2 if rng.random() < .62 else 5 if rng.random() < .5 else 1) if pal < 2 else (3 if rng.random() < .3 else 0)
    elif s in ('casco', 'porto'): tipo, pal, fa = (1, int(rng.integers(0, 8)), 4) if nf > 3 or r < .3 else (0, 0, 2 if r < .7 else 5)
    elif s == 'ensanche': tipo, pal, fa = 1, int(rng.integers(0, 8)), 4 if nf >= 3 else 0
    else: tipo, pal, fa = 1, int(rng.integers(0, 8)), 0
    if nf < 2: fa = 0
    te = 0 if tipo != 3 and nf <= 4 and rng.random() < .85 else e['t']                    # en sombra, la teja sale gris en la ortofoto
    # tejado a faldones con la huella metida hacia dentro; si no sale limpio, plano con su color
    ae, le, we = eje(pj); w_ = min(.075, .44 * we); tej = []
    for w_ in (w_, w_ * .7, w_ * .45):
        if w_ < .006 or tipo == 3: break
        ins = Polygon(P).buffer(-w_, join_style=2, mitre_limit=4.0)
        if ins.is_empty or ins.geom_type != 'Polygon' or len(ins.exterior.coords) - 1 != len(P): continue
        Q = np.array(ins.exterior.coords)[:-1]
        if Polygon(Q).exterior.is_ccw: Q = Q[::-1]
        k0 = int(np.argmin([np.hypot(*(np.roll(Q, -k, axis=0) - P).T).sum() for k in range(len(Q))])); Q = np.roll(Q, -k0, axis=0)
        if np.hypot(*(Q - P).T).max() < 3 * w_: tej = [R4(v) for v in Q.ravel()]; break
    if e['t'] in (1, 4) and nf >= 4 and am > 130: tej = []                              # azotea en la ortofoto
    edif.append([tipo, pal, nf, R4(min(ys) - .006), R4(max(ys)), [R4(v) for v in P.ravel()], tej, R4(w_), fa, int(te)]); polis.append(pj)
    OCU[m] = 1; tot[s] = tot.get(s, 0) + 1
from shapely.strtree import STRtree
AR = STRtree(polis); nk = 0
for k, q in enumerate(edif):                                  # kioscos y casetas sueltas: una planta
    if polis[k].area < 100 * M_ * M_ and q[2] > 1 and polis[k].centroid.x < 21.5 and len(AR.query(polis[k].buffer(.03), predicate='intersects')) < 2: q[2] = 1; q[8] = 0; nk += 1
print('kioscos', nk)
print('casas', len(edif), tot, 'descartadas', quit_, 'con faldones', sum(1 for q in edif if q[6]), 'fachadas', np.bincount([q[8] for q in edif]))
# ---- ráster
PARM = np.zeros((NH, NW), np.uint8)
for g in parques: PARM |= masc(g)
RAS = np.where(REGM > 0, 9, 0).astype(np.uint8); RAS[(REGM > 0) & (TIERRA == 0)] = 0
RAS[CALM > 0] = 1
bm = np.zeros((NH, NW), np.uint8); cv2.polylines(bm, [pts(borde.coords)], True, 1, thickness=int(.4 * RES), shift=2); RAS[(CALM > 0) & (bm > 0) & (CALV > 0)] = 7
RAS[OCU > 0] = 2; RAS[RESM > 0] = np.where(RAS[RESM > 0] == 0, 0, 9)
rle = []
for j in range(NH):
    r = RAS[j].astype(int); ch = np.flatnonzero(np.diff(np.r_[-1, r, -1]) != 0); rle.append([v for a, b in zip(ch[:-1], ch[1:]) for v in (int(r[a]), int(b - a))])
LIBRE = (TIERRA > 0) & (OCU == 0) & (RESM == 0) & (PLAYA == 0)
DOC = cv2.distanceTransform(LIBRE.astype(np.uint8), cv2.DIST_L2, 5) / RES; DAS = cv2.distanceTransform(1 - ASF, cv2.DIST_L2, 5) / RES
# ---- farolas negras de báculo en las aceras y en las rúas del casco
far = []
def lejos(L, x, z, r): return all((x - a[0]) ** 2 + (z - a[1]) ** 2 > r * r for a in L)
def alo(P, paso, ini=.08):
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    for d in np.arange(ini, L[-1] - .04, paso):
        i = min(len(P) - 2, max(0, int(np.searchsorted(L, d)) - 1)); f = (d - L[i]) / max(1e-6, L[i + 1] - L[i]); q = P[i] + (P[i + 1] - P[i]) * f; t = P[i + 1, :2] - P[i, :2]; yield q, t / (np.hypot(*t) or 1)
for k, (cl, an, ac, Pp) in enumerate(calles):
    if cl == 2 or (cl == 0 and ac == 0): continue
    P = np.array(Pp).reshape(-1, 3); off = an / 2 + ac * .35 if cl == 0 else an / 2 - .005
    for n, (q, t) in enumerate(alo(P, .32)):
        s = 1 if (n + k) % 2 else -1; x, z = q[0] - t[1] * s * off, q[1] + t[0] * s * off; j, i = pix(x, z)
        if DOC[j, i] > .004 and DAS[j, i] > .004 and lejos(far, x, z, .2): far.append([R4(x), R4(z), R4(alt(x, z) + .002)])
# ---- árboles: plátanos de la Alameda (en cuadrícula), los de OSM, los del bulevar y los de los jardines
arb = []
def pon(x, z, t, e, r=.05):
    if not (X0 < x < X1 and Z0 < z < Z1): return
    j, i = pix(x, z)
    if DOC[j, i] > .012 and DAS[j, i] > .012 and lejos(arb, x, z, r): y = suelo(x, z); arb.append([R4(x), R4(z), R4(y), t, R4(e)])
for x, z in arboles:
    if PREG.contains(Point(x, z)): pon(x, z, 1, .85 + .3 * rng.random())
for g in parques:
    a, l, w = eje(g); c = np.array(g.centroid.coords[0]); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); pg = prep(g.buffer(-.015))
    for i in np.arange(-l / 2, l / 2, .1):
        for j in np.arange(-w / 2, w / 2, .1):
            q = c + u * i + v * j + rng.normal(0, .006, 2)
            if pg.contains(Point(*q)) and rng.random() < .8: pon(q[0], q[1], 1 if rng.random() < .8 else 0, .8 + .4 * rng.random(), .07)
for cl, an, ac, Pp in calles:                                # filas en las avenidas
    if cl != 0 or an < .06: continue
    for n, (q, t) in enumerate(alo(np.array(Pp).reshape(-1, 3), .17, .12)):
        s = 1 if n % 2 else -1; off = an / 2 + ac * .5; pon(q[0] - t[1] * s * off, q[1] + t[0] * s * off, 1, .6 + .15 * rng.random(), .13)
# ---- coches de los aparcamientos: filas a lo largo del lado mayor
coches = []; AT = cKDTree(np.array(arb)[:, :2])
for g in aparc:
    a, l, w = eje(g); c = np.array(g.centroid.coords[0]); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); pg = prep(g.buffer(-.022))
    nf_ = max(1, int((w - .02) / .125)); filas = [(k - (nf_ - 1) / 2) * .125 + d for k in range(nf_) for d in (-.028, .028)] if w > .1 else [0]
    for fi in filas:
        for s in np.arange(-l / 2 + .03, l / 2 - .02, .034):
            if rng.random() > .74: continue
            q = c + u * s + v * fi
            if not pg.contains(Point(*q)): continue
            j, i = pix(*q)
            if DOC[j, i] < .03 or ASF[j, i] or AT.query(q)[0] < .02 or not lejos(coches[-400:], q[0], q[1], .03): continue
            coches.append([R4(q[0]), R4(q[1]), R4(-math.atan2(v[1], v[0]) + (math.pi if rng.random() < .3 else 0)), int(rng.integers(0, 10))])
# ---- terrazas: sombrillas blancas delante de los bajos del porto y de la Alameda
ter = []
for q, pj in zip(edif, polis):
    if q[8] not in (2, 4) or rng.random() > .42: continue
    P = np.array(q[5]).reshape(-1, 2)
    if not (sector(*P.mean(0)) in ('porto', 'casco') and MAR_L.distance(Point(*P.mean(0))) < .55): continue
    for k in range(len(P)):
        a, b = P[k], P[(k + 1) % len(P)]; L = np.hypot(*(b - a))
        if L < .05: continue
        nr = np.array([b[1] - a[1], a[0] - b[0]]) / L; md = (a + b) / 2
        if pj.contains(Point(*(md + nr * .01))): nr = -nr
        if np.dot(nr, np.array(MAR_L.interpolate(MAR_L.project(Point(*md))).coords[0]) + [.5, .4] - md) <= 0: continue
        for s in np.arange(.02, L - .01, .036):
            x, z = a + (b - a) * s / L + nr * .032; j, i = pix(x, z)
            if DOC[j, i] > .016 and DAS[j, i] > .012 and lejos(ter, x, z, .03): ter.append([R4(x), R4(z), R4(alt(x, z) + .003), int(rng.integers(0, 4))])
print('calles', len(calles), 'prazas', len(plazas), 'farolas', len(far), 'árboles', len(arb), 'coches', len(coches), 'terrazas', len(ter), 'aparcamientos', len(aparc), 'parques', len(parques))
# ---- suelo de las parcelas: R césped, G prado, B solado
from PIL import Image
J = json.load(open(os.path.join(RAIZ, 'cangas_jardin.json'))); mx0, mz0, mw, mh = J['mascara']; ps = os.path.join(RAIZ, 'cangas_suelo.png')
im = np.array(Image.open(ps).convert('RGB')); PH_, PW_ = im.shape[:2]
xs = mx0 + (np.arange(PW_) + .5) * mw / PW_; zs = mz0 + (np.arange(PH_) + .5) * mh / PH_; ii = ((xs - X0) * RES).astype(int); jj = ((zs - Z0) * RES).astype(int)
sx, sz = np.flatnonzero((ii >= 0) & (ii < NW)), np.flatnonzero((jj >= 0) & (jj < NH)); JJ, II = np.meshgrid(jj[sz], ii[sx], indexing='ij')
PORTO = masc(Polygon([(16.2, -5), (16.25, -11.4), (17.1, -12.9), (20.3, -13.0), (20.3, -14.2), (22, -14.2), (22.1, -5)]))
sub = im[np.ix_(sz, sx)]; r_, t_ = REGM[JJ, II] > 0, TIERRA[JJ, II] > 0; d_ = DOC[JJ, II]; ca_ = CALM[JJ, II] > 0; pa_ = PARM[JJ, II] > 0; po_ = PORTO[JJ, II] > 0; oc_ = OCU[JJ, II] > 0
sub[r_ & t_] = (255, 0, 0); sub[r_ & t_ & (d_ > .14)] = (70, 190, 0); sub[r_ & t_ & ((d_ < .06) | ca_ | oc_)] = (0, 0, 255); sub[t_ & po_] = (0, 0, 255); sub[r_ & t_ & pa_ & ~ca_] = (255, 0, 0)
sub[~r_ & oc_] = (0, 0, 255); im[np.ix_(sz, sx)] = sub; Image.fromarray(im).save(ps)
# ---- hórreos, cruceiros y norays del Morrazo que quedaban dentro
def fuera(x, z, tam=.05):
    if not (X0 < x < X1 and Z0 < z < Z1): return True
    j, i = pix(x, z); return not (REGM[j, i] or DOC[j, i] < tam)
D1['horreos'] = [h for h in D1['horreos'] if fuera(h[0], h[1])]; D1['cruceiros'] = [h for h in D1['cruceiros'] if fuera(h[0], h[1], .02)]
OUT = {'caja': [X0, Z0, X1, Z1], 'zona': 'mascara', 'paleta': 'cangas', 'bajaV': BAJA, 'reg': [R4(v) for q in REG.exterior.coords[:-1] for v in q], 'fh': FH, 'ed': edif, 'ca': [], 'nca': len(calles), 'cap': cap, 'far': far, 'pz': [], 'arb': arb, 'coches': coches, 'ter': ter,
       'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
json.dump(OUT, open(os.path.join(RAIZ, 'cangas_nucleo.json'), 'w'), separators=(',', ':')); json.dump(D1, open(D1p, 'w'), separators=(',', ':'), ensure_ascii=True)
print('cangas_nucleo.json', os.path.getsize(os.path.join(RAIZ, 'cangas_nucleo.json')) // 1024, 'KB')
if len(sys.argv) > 3:                                        # plano de comprobación
    v = np.zeros((NH, NW, 3), np.uint8); v[:] = (150, 110, 60); v[TIERRA > 0] = (150, 190, 205); v[PLAYA > 0] = (170, 220, 240); v[CALV > 0] = (185, 185, 185); v[EDV > 0] = (90, 110, 170)
    v[RAS == 9] = (165, 205, 190); v[(PARM > 0) & (TIERRA > 0)] = (110, 180, 110); v[CALM > 0] = (200, 200, 210); v[ASF > 0] = (80, 80, 80); v[OCU > 0] = (50, 80, 200); v[RESM > 0] = (200, 60, 200)
    for a in arb: cv2.circle(v, pix(a[0], a[1])[::-1], 2, (40, 120, 30), -1)
    for a in coches: cv2.circle(v, pix(a[0], a[1])[::-1], 1, (255, 0, 0), -1)
    for a in ter: cv2.circle(v, pix(a[0], a[1])[::-1], 1, (255, 255, 255), -1)
    cv2.imwrite(sys.argv[3], v)
# ---- tráfico: las rutas viejas se cortan donde empieza lo rehecho y dentro van las calles reales, partidas en los cruces. Los tramos
# nuevos van al final (marca 'cg') para que los índices de vitrasa.json no cambien; solo se actualiza su recuento.
import subprocess
from collections import Counter
F = os.path.join(RAIZ, 'vigo_trafico.json'); TV = [t for t in json.load(open(F)) if not t.get('cg')]
def cod(q): return int(RAS[pix(*q)]) if X0 < q[0] < X1 and Z0 < q[1] < Z1 else 0
CLT = {'primary': 'P', 'secondary': 'S', 'tertiary': 'E', 'residential': 'm', 'unclassified': 'm'}
VI = [w for w in DAT['vias'] if w['t'].get('highway') in CLT]; CN = Counter(tuple(p) for w in VI for p in {tuple(q) for q in w['p']}); nuevas = []
for w in VI:
    P = juego(*np.array(w['p']).T); tr = []; ow = w['t'].get('oneway'); u = {'yes': 1, '-1': -1}.get(ow)
    def cierra():
        global tr
        if len(tr) > 1 and sum(math.dist(a, b) for a, b in zip(tr[:-1], tr[1:])) > .05: nuevas.append({'c': CLT[w['t']['highway']], 'b': False, 'p': [[round(float(v), 3) for v in q] for q in tr], **({'u': u} if u else {}), 'cg': 1})
        tr = []
    for k, q in enumerate(P):
        if not PREG.contains(Point(*q)) or not TIERRA[pix(*q)]:
            cierra(); continue
        tr.append(q)
        if CN[tuple(w['p'][k])] > 1 and len(tr) > 1: fin = tr[-1]; cierra(); tr = [fin]
    cierra()
EX = np.array([e for r in nuevas for e in (r['p'][0], r['p'][-1])]); EXT = cKDTree(EX); ncor = nun = 0; extra = []
def pisa(a, b): return any(cod(np.array(a) + (np.array(b) - a) * f) == 2 for f in np.linspace(0, 1, 30))
for t in TV:
    p = t['p']
    if not any(X0 < x < X1 and Z0 < z < Z1 for x, z in p): continue
    D_ = [np.array(p[0], float)]
    for a, b in zip(p[:-1], p[1:]):
        a, b = np.array(a, float), np.array(b, float); n = max(1, int(np.hypot(*(b - a)) / .05)); D_ += [a + (b - a) * k / n for k in range(1, n + 1)]
    if not any(PREG.contains(Point(*q)) or cod(q) == 2 for q in D_): continue
    ncor += 1; tro = [[]]
    for q in D_:
        if PREG.contains(Point(*q)) or cod(q) == 2: tro.append([]) if tro[-1] else None
        else: tro[-1].append(q)
    tro = [s for s in tro if len(s) > 1 and sum(math.dist(a, b) for a, b in zip(s[:-1], s[1:])) > .12]; sal = []
    for s in tro:
        s = [list(map(float, q)) for q in LineString(s).simplify(.002).coords]
        for e in (0, -1):
            if math.dist(s[e], p[e]) < 1e-3: continue             # extremo original: no es un corte
            d, i = EXT.query(s[e])
            if d < .6 and not pisa(s[e], EX[i]): s.insert(0, list(EX[i])) if e == 0 else s.append(list(EX[i])); nun += 1
        sal.append([[round(v, 3) for v in q] for q in s])
    sal.sort(key=len, reverse=True); t['p'] = sal[0] if sal else [p[0], [p[0][0] + .001, p[0][1]]]                 # sin tramo útil: el juego la descarta (L < 0,04)
    extra += [{**{k: v for k, v in t.items() if k != 'cx'}, 'p': s, 'cg': 1} for s in sal[1:]]
TV += nuevas + extra; open(F, 'w').write(json.dumps(TV, separators=(',', ':')))
subprocess.run([sys.executable, AQUI + '/png_empaqueta.py', F, F.replace('.json', '_json.png')], check=True)
VF = os.path.join(RAIZ, 'vitrasa.json'); VJ = json.load(open(VF)); VJ['n'] = len(TV); json.dump(VJ, open(VF, 'w'), separators=(',', ':'), ensure_ascii=False)
tot_ = mal = 0
for t in TV:
    for a, b in zip(t['p'][:-1], t['p'][1:]):
        for f in np.arange(0, 1, .02 / max(.02, math.dist(a, b))):
            c = cod(np.array(a) + (np.array(b) - a) * f); tot_ += c > 0; mal += c == 2
print('tráfico: rutas cortadas', ncor, 'nuevas', len(nuevas), 'uniones', nun, 'pasos dentro', tot_, 'sobre casas', mal)
