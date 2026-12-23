# De Canido a Nigrán por la costa: preparación de los datos
# Orden: canido_geo.py (encaje mapa real -> juego), canido_preparar.py (cruza todo y deja datos.pkl y W.npz) y canido_hornear.py datos.pkl W.npz orto.jpg <repo>.
# Hacen falta, fuera del repo por tamaño: baiona_t.npz y samil_t.npz (mallas de esas zonas), osm.json (OpenStreetMap, ODbL), ed.geojson (Overture Maps,
# con las huellas del IGN, CC BY 4.0) y orto.jpg (ortofoto PNOA del IGN, solo como referencia de color). No es repetible sobre su propia salida: parte
# siempre de los json y png de antes de esta pasada (commit 3c04c83).
# La costa de Canido a Nigrán (Canido, Cabo Estai, Oia, Fortiñón, Saiáns, Portiño, Prado y Patos) con datos reales: canido_nucleo.json, que
# levantan baionanucleo.js y canido.js. Mismo método que panxon_hornear.py (de donde viene buena parte), pero con el encaje de canido_geo.py:
# las calles y casas de verdad caen a unos 2 m de las del juego en toda la franja.
#  · casas: huellas del IGN y de OpenStreetMap (vía Overture Maps, CC BY 4.0 y ODbL), con sus plantas y el tejado que se ve en la ortofoto;
#  · suelo, arbolado, piscinas, sebes y muros de la ortofoto del PNOA (IGN), clasificada por color; pistas, sendas y nombres, de OSM;
#  · la carretera PO-325 (eje, ancho y lo que lleva a los lados) y la costa de granito (lámina de roca y bolos).
# Cambia también baiona_jardin.json, baiona_suelo.png, coruxo_jardin.json, coruxo_suelo.png, coruxo_detalle.json, nigran_detalle.json y *_inst.json.
# uso: python3 canido_hornear.py datos.pkl W.npz ortofoto.jpg RAIZ     (datos.pkl y W.npz, de canido_geo.py; partir de los ficheros de antes: git show 3c04c83:<fichero>)
import sys, os, json, math, collections, pickle, subprocess
import numpy as np, cv2
from PIL import Image
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union, linemerge
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
from scipy.interpolate import RegularGridInterpolator, LinearNDInterpolator
FD, FW, FI, RAIZ = sys.argv[1:5]
T, TB, OS_, ED = pickle.load(open(FD, 'rb')); OSM = OS_['w']; NOD = OS_['n']; IM = cv2.imread(FI); IH, IW = IM.shape[:2]
LO0, LO1, LA0, LA1 = -8.840, -8.7872, 42.143, 42.19649
R4 = lambda v: round(float(v), 4); R3 = lambda v: round(float(v), 3); rng = np.random.default_rng(11)
_w = np.load(FW); _rg = RegularGridInterpolator((_w['la'], _w['lo']), _w['q'], bounds_error=False, fill_value=None)
def wl(p): return _rg(np.asarray(p, float).reshape(-1, 2))
GE = [e['g'] for e in ED]
X0, Z0, X1, Z1 = -38.0, 88.0, 5.0, 140.0; RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES); M_ = 1 / 92.0; FH = .075
def pts(P, r=RES, x0=X0, z0=Z0): P = np.asarray(P, float); return np.round(np.c_[(P[:, 0] - x0) * r, (P[:, 1] - z0) * r] * 4).astype(np.int32)
# ---- rásteres del juego: altura del suelo y clase
def alturas(nms, x0, z0, nw, nh, r):
    G = np.full((nh, nw), -9., np.float32)
    for nm in nms:
        t = T[nm].astype(float); t = t[(t[:, :, 0].max(1) > x0) & (t[:, :, 0].min(1) < x0 + nw / r) & (t[:, :, 2].max(1) > z0) & (t[:, :, 2].min(1) < z0 + nh / r)]
        nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .5 * np.linalg.norm(nr, axis=1) + 1e-12]
        for q in t:
            px = (q[:, 0] - x0) * r; pz = (q[:, 2] - z0) * r; i0, i1 = max(0, int(px.min())), min(nw - 1, int(math.ceil(px.max()))); j0, j1 = max(0, int(pz.min())), min(nh - 1, int(math.ceil(pz.max())))
            if i1 < i0 or j1 < j0: continue
            ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); a0, a1, a2 = px; b0, b1, b2 = pz; d = (b1 - b2) * (a0 - a2) + (a2 - a1) * (b0 - b2)
            if abs(d) < 1e-9: continue
            a = ((b1 - b2) * (ii - a2) + (a2 - a1) * (jj - b2)) / d; b = ((b2 - b0) * (ii - a2) + (a0 - a2) * (jj - b2)) / d; m = (a > -1e-6) & (b > -1e-6) & (a + b < 1 + 1e-6)
            y = (a * q[0, 1] + b * q[1, 1] + (1 - a - b) * q[2, 1]).astype(np.float32); k = G[j0:j1 + 1, i0:i1 + 1]; m &= y > k; k[m] = y[m]
    return G
GY = alturas(('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muelles'), X0, Z0, NW, NH, RES)
def masc(nm, x0=X0, z0=Z0, nw=NW, nh=NH, r=RES):
    m = np.zeros((nh, nw), np.uint8)
    for t in T[nm]:
        if t[:, 0].max() < x0 or t[:, 0].min() > x0 + nw / r or t[:, 2].max() < z0 or t[:, 2].min() > z0 + nh / r: continue
        cv2.fillPoly(m, [pts(t[:, [0, 2]], r, x0, z0)], 1, shift=2)
    return m
CAL, ACE, PLA, AGU, EDJ, VER = [masc(n) for n in ('calzada', 'aceras', 'playa', 'agua', 'edificios', 'verde')]
TIE = ((GY > -8) & (AGU == 0)).astype(np.uint8)
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def suelo(x, z):
    j, i = pix(x, z)
    for r in range(0, 7):
        b = GY[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if b.size and b.max() > -8: return float(b.max())
    return None
# la zona: de la playa a la PO-552; al norte hasta Patos y al sur hasta la glorieta de Monte Lourido
# la zona: de la playa de Canido a Patos, y unos 250 m tierra adentro de la carretera de la costa (PO-325); al sur sigue la de Panxón
ZONA = Polygon([(-14.9, 91.3), (-9.2, 92.2), (-5.5, 91.5), (-3.3, 89.9), (-2.9, 88.6), (0.1, 88.9), (0.4, 91.6), (2.6, 92.0), (2.6, 94.2), (-1.4, 97.0), (-2.3, 101), (-3.6, 103), (-1.9, 106), (-2.4, 112.4), (-6.2, 114.8), (-9.0, 118),
                (-9.0, 122.5), (-11.2, 127.6), (-15.6, 132), (-18.6, 135), (-17.8, 138.7), (-20.8, 138.6), (-24.6, 138.6), (-26.6, 139.6), (-37.2, 139.9), (-37.2, 131.4), (-33, 131.4), (-31.5, 133.6), (-26, 132.8), (-20, 127.6), (-18.3, 122), (-18.5, 118), (-14.6, 112), (-13.4, 104), (-15.5, 97)])
# ---- ortofoto: color bajo un polígono
def opx(P): P = np.asarray(P, float); return np.c_[(P[:, 1] - LO0) / (LO1 - LO0) * IW, (LA1 - P[:, 0]) / (LA1 - LA0) * IH]
def color(g):
    c = opx(np.array(g.buffer(-8e-6).exterior.coords)[:, ::-1] if g.buffer(-8e-6).geom_type == 'Polygon' and not g.buffer(-8e-6).is_empty else np.array(g.exterior.coords)[:, ::-1])
    i0, j0 = np.floor(c.min(0)).astype(int); i1, j1 = np.ceil(c.max(0)).astype(int) + 1
    if i0 < 0 or j0 < 0 or i1 > IW or j1 > IH: return None
    m = np.zeros((j1 - j0, i1 - i0), np.uint8); cv2.fillPoly(m, [np.round((c - [i0, j0]) * 4).astype(np.int32)], 1, shift=2)
    q = IM[j0:j1, i0:i1][m > 0].astype(float); q = q[q.sum(1) > np.percentile(q.sum(1), 35)] if len(q) > 6 else q       # sin la sombra
    return np.median(q, 0)[::-1] if len(q) else None
# ---- casas nuevas
RAS = np.zeros((NH, NW), np.uint8); OCU = np.zeros((NH, NW), np.uint8); edif = []; quita = collections.Counter(); DAT = []
ncmp, lab, _, ce = cv2.connectedComponentsWithStats(EDJ)
fuera = np.zeros(ncmp, bool)                                       # bloques viejos cuyo centro está en la zona: fuera
for k in range(1, ncmp): fuera[k] = ZONA.contains(Point(X0 + ce[k][0] / RES, Z0 + ce[k][1] / RES))
VIEJO_Q = fuera[lab]; VIEJO_S = (lab > 0) & ~VIEJO_Q; NOCASA = (CAL | PLA | AGU | (GY < -8)) > 0
prio = {'I': 0, 'O': 1, 'M': 2}
def mk(P):
    m = np.zeros((NH, NW), np.uint8); cv2.fillPoly(m, [pts(P)], 1, shift=2); return m
for e, g in sorted(zip(ED, GE), key=lambda q: (prio[q[0]['f'][0]], -q[1].area)):
    am = g.area * 82480.0 * 110574.0
    if am < 14 or am > 9000: quita['tamaño'] += 1; continue
    pj = Polygon(wl(np.array(g.exterior.coords)[:-1, ::-1])).buffer(0)
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    if pj.is_empty or not ZONA.contains(pj.centroid): quita['fuera'] += 1; continue
    pj = pj.simplify(.0022, preserve_topology=True); P = np.array(pj.exterior.coords)[:-1]
    x, y, w, h = cv2.boundingRect(np.round(pts(P) / 4).astype(np.int32)); pad = 6; sl = (slice(max(0, y - pad), y + h + pad), slice(max(0, x - pad), x + w + pad))
    def mal(P):
        m = np.zeros((sl[0].stop - sl[0].start, sl[1].stop - sl[1].start), np.uint8); cv2.fillPoly(m, [pts(P) - np.array([sl[1].start, sl[0].start]) * 4], 1, shift=2); r = (slice(0, OCU[sl].shape[0]), slice(0, OCU[sl].shape[1])); m = m[r] > 0
        n = max(1, m.sum()); return (NOCASA[sl] & m).sum() / n, ((OCU[sl] > 0) & m).sum() / n, (VIEJO_S[sl] & m).sum() / n, m
    a, b, c, m = mal(P)
    if b > .25: quita['repetida'] += 1; continue
    if a > .03:                                                      # se arrima hacia dentro si pisa la calzada
        best = (a + b, 0, 0)
        for r in (.015, .03, .045, .06, .08):
            for q in np.arange(0, 6.28, .785):
                aa, bb, cc, _ = mal(P + [r * math.cos(q), r * math.sin(q)]); s = aa + bb + r * .8
                if s < best[0]: best = (s, r * math.cos(q), r * math.sin(q))
        P = P + best[1:]; a, b, c, m = mal(P)
    if a > .2: quita['calle o mar'] += 1; continue
    if c > .15: quita['vieja que se queda'] += 1; continue
    pj = Polygon(P)
    if pj.exterior.is_ccw: P = P[::-1]
    ys = [v for v in (suelo(*q) for q in P) if v is not None]
    if not ys: continue
    cen = pj.centroid; col = color(g); casco = False
    nf = e['nf'] or (max(1, round(e['h'] / 3)) if e['h'] else 0)
    if not nf: nf = 1 if am < 45 else 2 if am < 260 else 3 if casco else 2 if am > 1300 else 3 if (cen.x < -20 and 131 < cen.y < 135.4) else 2
    if nf == 1 and am > 75 and am < 400 and e['f'][0] == 'I' and rng.random() < .55: nf = 2     # muchas del IGN no cuentan el bajo cubierta
    nf = min(int(nf), 6); teja = pizarra = False
    if col is not None: teja = (col[0] - col[2] > 11 and col[0] - col[1] > 4) or (45 < am < 420 and col[0] - col[2] > 3 and col.mean() < 188); pizarra = not teja and col[2] >= col[0] - 2 and col.mean() < 128 and am > 45
    w_ = 0; tej = []
    if teja or pizarra or (col is None and am < 400):
        ang = pj.minimum_rotated_rectangle.exterior.coords; e1 = np.hypot(*(np.array(ang[1]) - ang[0])); e2 = np.hypot(*(np.array(ang[2]) - ang[1])); mx = min(.05, .44 * min(e1, e2))
        for f in (1, .75, .5, .32):
            w_ = mx * f
            if w_ < .005: break
            ins = Polygon(P).buffer(-w_, join_style=2, mitre_limit=3.)
            if ins.is_empty or ins.geom_type != 'Polygon' or len(ins.exterior.coords) - 1 != len(P): continue
            Q = np.array(ins.exterior.coords)[:-1]
            if Polygon(Q).exterior.is_ccw: Q = Q[::-1]
            Q = np.roll(Q, -int(np.argmin(np.hypot(*(Q - P[0]).T))), axis=0)
            if np.hypot(*(Q - P).T).max() < 3 * w_: tej = [R4(v) for v in Q.ravel()]; break
    # tejado: 0 azotea, 1 teja, 2 pizarra, 3 chapa roja (el pavillón)
    tj = 1 if teja else 2 if pizarra else (1 if col is None else 0)
    tipo = 2 if (nf == 1 and am < 45) else (0 if casco and am < 420 else 1)
    pal = int(rng.integers(0, 8))
    DAT.append([cen.x, cen.y, am, nf, tipo, tj, m, sl]); edif.append([tipo, pal, nf, R4(min(ys) - .006), R4(max(ys)), [R4(v) for v in P.ravel()], tej, R4(w_), 0, tj])
    OCU[sl][m[:OCU[sl].shape[0], :OCU[sl].shape[1]]] = 1
print('casas', len(edif), dict(quita), 'tejados', collections.Counter(e[9] for e in edif), 'plantas', collections.Counter(e[2] for e in edif), 'vértices', sum(len(e[5]) // 2 for e in edif))
# fachadas: frente de playa y calles principales con terrazas (4); casco con galería o balcones (1..3)
dpl = cv2.distanceTransform((PLA == 0).astype(np.uint8), cv2.DIST_L2, 5) / RES
for e, d in zip(edif, DAT):
    j, i = pix(d[0], d[1]); r = rng.random()
    if d[4] == 0 and d[3] >= 2: e[8] = 3 if r < .34 else 2 if r < .6 else 1 if r < .75 else 0
    elif d[3] >= 3 and d[4] == 1: e[8] = 4 if (dpl[j, i] < 1.6 or r < .6) else 0
print('fachadas', collections.Counter(e[8] for e in edif))
# ---- ráster de la zona: 1 calle del juego, 2 casa nueva, 3 zona, 0 no se toca
zm = np.zeros((NH, NW), np.uint8); cv2.fillPoly(zm, [pts(np.array(ZONA.exterior.coords))], 1, shift=2)
quitar = cv2.dilate(VIEJO_Q.astype(np.uint8), np.ones((5, 5), np.uint8)); guarda = cv2.dilate(VIEJO_S.astype(np.uint8), np.ones((5, 5), np.uint8))
RAS[((zm > 0) | (quitar > 0)) & (guarda == 0)] = 3; RAS[(RAS == 3) & (CAL > 0)] = 1; RAS[OCU > 0] = 2
# aceras del mapa que flotan (en las cuestas iban a la cota de la casa vieja): sus vértices bajan al suelo, menos los pegados a la calzada
GC = alturas(('calzada',), X0, Z0, NW, NH, RES); GC = cv2.dilate(GC, np.ones((9, 9), np.uint8)); REF = np.maximum(GY, GC); baja = {}
for v in T['aceras'].reshape(-1, 3):
    if not (X0 + .1 < v[0] < X1 - .1 and Z0 + .1 < v[2] < Z1 - .1): continue
    j, i = int((v[2] - Z0) * RES), int((v[0] - X0) * RES)
    if RAS[j, i] and GY[j, i] > -8 and v[1] - REF[j, i] > .01: baja[(round(float(v[0]), 3), round(float(v[2]), 3))] = round(float(GY[j, i]) + .004, 3)
print('vértices de acera que bajan', len(baja))
