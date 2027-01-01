# Moaña fuera del casco: paseo e Alameda, A Xunqueira, O Con, Abelendo, Quintela, Meira e A Guía, con datos reales: moana_nucleo.json
# (lo levanta baionanucleo.js, paleta 'panxon', con las calles del juego). Mismo método que canido_hornear.py, de donde viene casi todo.
#  · casas: huellas del IGN y de OpenStreetMap (vía Overture Maps, CC BY 4.0 y ODbL), con sus plantas y el tejado que se ve en la ortofoto;
#  · suelo, arbolado, piscinas, sebes y muros de la ortofoto del PNOA (IGN), clasificada por color; pistas y parques, de OSM.
# Cambia también moana_jardin.json, moana_suelo.png, moana_detalle.json y moana_inst.json (parte siempre de los de antes: commit 3f3ebbe).
# uso: python3 moana_hornear.py tris.json orto.jpg RAIZ [plano.png]   (después de moana_casco_hornear.py; tris como en morrazo_hornear.py;
#      orto.jpg: ortofoto de [LO0, LO1] x [LA0, LA1] en EPSG:4326, a 0,5 m)
import sys, os, json, math, collections, subprocess
import numpy as np, cv2
from PIL import Image
from shapely.geometry import Polygon, Point
from scipy.spatial import cKDTree
from scipy.interpolate import RegularGridInterpolator, LinearNDInterpolator
TRIS, FI, RAIZ = sys.argv[1:4]; AQUI = os.path.dirname(os.path.abspath(__file__))
LO0, LO1, LA0, LA1 = -8.762, -8.668, 42.2635, 42.2975
DAT_ = json.load(open(os.path.join(AQUI, 'moana_datos.json'))); OSM = DAT_['vias']; IM = cv2.imread(FI); IH, IW = IM.shape[:2]
T = {k: np.array(v, np.float32).reshape(-1, 3, 3) for k, v in json.load(open(TRIS)).items()}
R4 = lambda v: round(float(v), 4); R3 = lambda v: round(float(v), 3); rng = np.random.default_rng(36950)
_e = DAT_['encaje']; _q = np.array(_e['q']); _rg = RegularGridInterpolator((_e['la'], _e['lo']), _q, bounds_error=False, fill_value=None)
def wl(p): return _rg(np.asarray(p, float).reshape(-1, 2))
X0, Z0, X1, Z1 = 63.5, -50.5, 122.0, -23.0; RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES); FH = .075
def pts(P, r=RES, x0=X0, z0=Z0): P = np.asarray(P, float); return np.round(np.c_[(P[:, 0] - x0) * r, (P[:, 1] - z0) * r] * 4).astype(np.int32)
# ---- rásteres del juego: altura del suelo y clase
def alturas(nms):
    G = np.full((NH, NW), -9., np.float32)
    for nm in nms:
        t = T[nm].astype(float); t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
        nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); t = t[np.abs(nr[:, 1]) > .5 * np.linalg.norm(nr, axis=1) + 1e-12]
        for q in t:
            px = (q[:, 0] - X0) * RES; pz = (q[:, 2] - Z0) * RES; i0, i1 = max(0, int(px.min())), min(NW - 1, int(math.ceil(px.max()))); j0, j1 = max(0, int(pz.min())), min(NH - 1, int(math.ceil(pz.max())))
            if i1 < i0 or j1 < j0: continue
            ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); a0, a1, a2 = px; b0, b1, b2 = pz; d = (b1 - b2) * (a0 - a2) + (a2 - a1) * (b0 - b2)
            if abs(d) < 1e-9: continue
            a = ((b1 - b2) * (ii - a2) + (a2 - a1) * (jj - b2)) / d; b = ((b2 - b0) * (ii - a2) + (a0 - a2) * (jj - b2)) / d; m = (a > -1e-6) & (b > -1e-6) & (a + b < 1 + 1e-6)
            y = (a * q[0, 1] + b * q[1, 1] + (1 - a - b) * q[2, 1]).astype(np.float32); k = G[j0:j1 + 1, i0:i1 + 1]; m &= y > k; k[m] = y[m]
    return G
GY = alturas(('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muelles'))
def masc(nm):
    m = np.zeros((NH, NW), np.uint8)
    for t in T[nm]:
        if t[:, 0].max() < X0 or t[:, 0].min() > X1 or t[:, 2].max() < Z0 or t[:, 2].min() > Z1: continue
        cv2.fillPoly(m, [pts(t[:, [0, 2]])], 1, shift=2)
    return m
CAL, ACE, PLA, EDJ = [masc(n) for n in ('calzada', 'aceras', 'playa', 'edificios')]; EDJ |= masc('piezas')
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def en_(m, x, z): j, i = pix(x, z); return m[j, i] if 0 <= j < NH and 0 <= i < NW else 0
def suelo(x, z):
    j, i = pix(x, z)
    for r in range(0, 7):
        b = GY[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if b.size and b.max() > -8: return float(b.max())
    return None
ys = lambda x, z: (lambda v: 0. if v is None else v)(suelo(x, z))
CAS = json.load(open(os.path.join(RAIZ, 'moana_casco.json'))); CASCO = Polygon(np.array(CAS['reg']).reshape(-1, 2))
ZONA = Polygon([(63.52, -50.4), (106, -50.4), (106, -42), (121, -38.6), (121, -33.2), (112, -32.5), (104, -28.5), (80, -24), (63.52, -23.05)]).difference(CASCO.buffer(.03))
PZONA = Polygon(ZONA.exterior, ZONA.interiors) if ZONA.geom_type == 'Polygon' else ZONA
from shapely.prepared import prep
PZ_ = prep(PZONA)
def maspol(g):
    m = np.zeros((NH, NW), np.uint8)
    for p in ([g] if g.geom_type == 'Polygon' else g.geoms): cv2.fillPoly(m, [pts(p.exterior.coords)] + [pts(h.coords) for h in p.interiors], 1, shift=2)
    return m
ZM = maspol(PZONA)
# la igrexa de San Martiño está en Abelendo: su sitio real cae justo en el borde del mapa; va en el hueco libre más cercano
D1p = os.path.join(RAIZ, 'moana_detalle.json'); D1 = json.load(open(D1p)); pr = wl([[42.28542, -8.74903]])[0]; print('San Martiño real', pr.round(2))
oc0 = cv2.dilate(((CAL | ACE) > 0).astype(np.uint8), np.ones((9, 9), np.uint8)); mejor = None
for x in np.arange(63.85, 66.5, .05):
    for z in np.arange(pr[1] - 2.2, pr[1] + 2.2, .05):
        j, i = pix(x, z); a, b = int(.21 * RES), int(.3 * RES); w = (slice(j - a, j + a + 1), slice(i - b, i + b + 1))
        if oc0[w].any() or (GY[w] < -8).any(): continue
        de = np.ptp(GY[w]); d = math.hypot(x - max(pr[0], 63.8), z - pr[1]) + de * 9
        if mejor is None or d < mejor[0]: mejor = (d, x, z, de, float(np.median(GY[w])), float(GY[w].max()))
print('San Martiño en', mejor); IGX, IGZ = mejor[1], mejor[2]; vx, vz = D1['iglesia']['x'], D1['iglesia']['z']
D1['iglesia'].update(x=R4(IGX), z=R4(IGZ), y=R4(mejor[5]))
for d in D1['destinos']:
    if 'San Marti' in d[0]: d[1], d[2] = R4(IGX + .48), R4(IGZ)
IGL = np.zeros((NH, NW), np.uint8); cv2.fillPoly(IGL, [pts([(IGX - .34, IGZ - .24), (IGX + .42, IGZ - .24), (IGX + .42, IGZ + .24), (IGX - .34, IGZ + .24)])], 1, shift=2)
for w in OSM:                                                        # los que llevan modelo propio en moana.js
    if w['t'].get('name') in ('Palco de Música da Alameda', 'Concello de Moaña'): IGL |= cv2.dilate(maspol(Polygon(wl(w['p'])).buffer(0)), np.ones((5, 5), np.uint8))
# ---- casas
RAS = np.zeros((NH, NW), np.uint8); OCU = np.zeros((NH, NW), np.uint8); edif = []; quita = collections.Counter(); DAT = []
ncmp, lab, st_, ce = cv2.connectedComponentsWithStats(EDJ); fuera = np.zeros(ncmp, bool)
for k in range(1, ncmp): fuera[k] = PZ_.contains(Point(X0 + ce[k][0] / RES, Z0 + ce[k][1] / RES)) or (ZM[lab == k].mean() > .5 if st_[k, 4] > 900 else False)
VIEJO_Q = fuera[lab]; VIEJO_S = (lab > 0) & ~VIEJO_Q; NOCASA = (CAL | PLA | IGL | (GY < -8)) > 0
# frente marítimo: Concepción Arenal, del Casco a la glorieta de A Xunqueira
FRE = Polygon([(74.4, -33.6), (75.4, -33.6), (75.0, -36.6), (76.2, -38.6), (78.6, -40.4), (77.6, -41.0), (75.4, -39.4), (74.2, -37.2)])
ENS = Polygon([(73.0, -33.6), (75.4, -33.6), (75.2, -37), (78.7, -40.2), (82.6, -41.3), (80.4, -43.2), (77.4, -43.2), (72.2, -42.6), (72.4, -41.2), (75, -40), (73.6, -37)])   # edificación cerrada o de bloques
prio = {'I': 0, 'O': 0, 'M': 2}
for e in sorted(DAT_['ed'], key=lambda q: (prio[q['f']], -Polygon(q['w']).area)):
    g = Polygon(e['w']).buffer(0); g = g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area); am = g.area * 82390 * 111070
    if am < 20 or am > 14000: quita['tamaño'] += 1; continue
    pj = Polygon(wl(np.array(g.exterior.coords)[:-1, ::-1])).buffer(0)
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    if pj.is_empty or not PZ_.contains(pj.centroid): quita['fuera'] += 1; continue
    pj = pj.simplify(.0024, preserve_topology=True); P = np.array(pj.exterior.coords)[:-1]
    x, y, w, h = cv2.boundingRect(np.round(pts(P) / 4).astype(np.int32)); pad = 10; sl = (slice(max(0, y - pad), y + h + pad), slice(max(0, x - pad), x + w + pad))
    def mal(P):
        o = OCU[sl]; m = np.zeros(o.shape, np.uint8); cv2.fillPoly(m, [pts(P) - np.array([sl[1].start, sl[0].start]) * 4], 1, shift=2); m = m > 0; n = max(1, m.sum())
        return (NOCASA[sl] & m).sum() / n, ((o > 0) & m).sum() / n, (VIEJO_S[sl] & m).sum() / n, (ACE[sl][m]).sum() / n, m
    a, b, c, d_, m = mal(P)
    if b > .25: quita['repetida'] += 1; continue
    if a + d_ > .04:                                                 # se arrima hacia dentro si pisa la calzada o la acera (las calles del juego son más anchas)
        best = (a * 2 + b * 1.5 + d_ * .5, 0, 0)
        for r in (.015, .03, .045, .06, .08, .1, .13):
            for q in np.arange(0, 6.28, .6283):
                aa, bb, cc, dd, _ = mal(P + [r * math.cos(q), r * math.sin(q)]); s = aa * 2 + bb * 1.5 + dd * .5 + r * .9
                if s < best[0]: best = (s, r * math.cos(q), r * math.sin(q))
        P = P + best[1:]; a, b, c, d_, m = mal(P)
    if a > .12: quita['calle o mar'] += 1; continue
    if b > .3: quita['repetida'] += 1; continue
    if c > .15: quita['vieja que se queda'] += 1; continue
    pj = Polygon(P)
    if pj.exterior.is_ccw: P = P[::-1]
    yy = [v for v in (suelo(*q) for q in P) if v is not None]
    if not yy: continue
    cen = pj.centroid; fre, ens = FRE.contains(cen), ENS.contains(cen); nf = e['nf'] or (max(1, round(e['h'] / 3)) if e['h'] else 0); r = rng.random()
    if not nf: nf = 1 if am < 45 else (3 + int(r < .55)) if fre and am > 70 else (2 + int(r < .5) + int(am > 260)) if ens else 2 if am < 1100 else 1
    if nf == 1 and 75 < am < 420 and e['f'] == 'I' and r < .78: nf = 2   # muchas del IGN no cuentan el bajo cubierta
    if fre and nf == 1 and am > 60: nf = 3
    nf = min(int(nf), 7); t = e['t']; nave = am > 600 and nf <= 2 and not ens
    teja = t == 0 or (am < 330 and nf < 4 and t in (1, 2) and rng.random() < .6); pizarra = not teja and t == 4
    w_ = 0; tej = []
    if (teja or pizarra) and not nave:
        r_ = np.array(pj.minimum_rotated_rectangle.exterior.coords); mx = min(.055, .44 * min(np.hypot(*(r_[1] - r_[0])), np.hypot(*(r_[2] - r_[1]))))
        for f in (1, .75, .5, .32):
            w_ = mx * f
            if w_ < .005: break
            ins = Polygon(P).buffer(-w_, join_style=2, mitre_limit=3.)
            if ins.is_empty or ins.geom_type != 'Polygon' or len(ins.exterior.coords) - 1 != len(P): continue
            Q = np.array(ins.exterior.coords)[:-1]
            if Polygon(Q).exterior.is_ccw: Q = Q[::-1]
            Q = np.roll(Q, -int(np.argmin(np.hypot(*(Q - P[0]).T))), axis=0)
            if np.hypot(*(Q - P).T).max() < 3 * w_: tej = [R4(v) for v in Q.ravel()]; break
    tj = 1 if teja else 2 if pizarra else 0; r = rng.random()
    # tipo 0: granito (pal 0-1) o encalado; 1: vivienda o bloque; 2: anexo
    tipo = 2 if (nf == 1 and am < 45) else 0 if (nf <= 3 and not nave and r < (.34 if ens else .2)) else 1; pal = int(rng.integers(0, 2)) if tipo == 0 and rng.random() < .8 else int(rng.integers(0, 8))
    DAT.append([cen.x, cen.y, am, nf, tipo, tj, m, sl, fre, ens]); edif.append([tipo, pal, nf, R4(min(yy) - .006), R4(max(yy)), [R4(v) for v in P.ravel()], tej, R4(w_), 0, tj]); OCU[sl][m] = 1
for e, d in zip(edif, DAT):                                          # fachadas: 1 galería, 2 balcones de forja, 3 encalado con galería, 4 terrazas corridas
    r = rng.random()
    if d[4] == 0 and d[3] >= 2 and e[1] < 2: e[8] = 2 if r < (.75 if d[9] else .4) else 1 if r < .85 and d[9] else 0
    elif d[4] == 0 and d[3] >= 2 and d[9]: e[8] = 3 if r < .25 else 0
    elif d[4] == 1 and d[3] >= 3: e[8] = 4 if r < (.8 if d[8] else .6) else 0
print('casas', len(edif), dict(quita), 'tejados', collections.Counter(e[9] for e in edif), 'plantas', collections.Counter(e[2] for e in edif), 'fachadas', collections.Counter(e[8] for e in edif), 'vértices', sum(len(e[5]) // 2 for e in edif))
# ---- ráster: 1 calle del juego (y su acera: por ella se sabe qué pared da a la calle), 2 casa nueva, 3 zona, 0 no se toca
quitar = cv2.dilate(VIEJO_Q.astype(np.uint8), np.ones((5, 5), np.uint8)); guarda = cv2.dilate(VIEJO_S.astype(np.uint8), np.ones((3, 3), np.uint8)); enC = maspol(CASCO)
RAS[((ZM > 0) | (quitar > 0)) & (guarda == 0) & (enC == 0)] = 3; RAS[(RAS == 3) & (CAL > 0)] = 1; RAS[(RAS == 3) & (ACE > 0) & (cv2.distanceTransform(1 - CAL, cv2.DIST_L2, 5) / RES < .09)] = 1; RAS[OCU > 0] = 2
GC = cv2.dilate(alturas(('calzada',)), np.ones((9, 9), np.uint8)); REF = np.maximum(GY, GC); baja = {}
for v in T['aceras'].reshape(-1, 3):
    if not (X0 + .1 < v[0] < X1 - .1 and Z0 + .1 < v[2] < Z1 - .1): continue
    j, i = int((v[2] - Z0) * RES), int((v[0] - X0) * RES)
    if RAS[j, i] and GY[j, i] > -8 and v[1] - REF[j, i] > .01: baja[(round(float(v[0]), 3), round(float(v[2]), 3))] = round(float(GY[j, i]) + .004, 3)
print('vértices de acera que bajan', len(baja))
# ---- la ortofoto pasada al juego
pa = .2; na = int(pa * RES); _A, _B = np.meshgrid(_e['la'], _e['lo'], indexing='ij'); inv = LinearNDInterpolator(_q.reshape(-1, 2), np.c_[_A.ravel(), _B.ravel()])
gx, gz = np.meshgrid(np.arange(X0, X1 + pa * 1.5, pa), np.arange(Z0, Z1 + pa * 1.5, pa)); q = inv(np.c_[gx.ravel(), gz.ravel()]); q[np.isnan(q)] = -999
o = np.c_[(q[:, 1] - LO0) / (LO1 - LO0) * IW, (LA1 - q[:, 0]) / (LA1 - LA0) * IH].reshape(gx.shape + (2,)).astype(np.float32); off = na // 2
mapx, mapy = [cv2.resize(o[..., k], None, fx=na, fy=na, interpolation=cv2.INTER_LINEAR)[off:off + NH, off:off + NW] for k in (0, 1)]
OR = cv2.remap(IM, mapx, mapy, cv2.INTER_LINEAR, borderValue=(0, 0, 0)); del IM
TIE = (masc('tierra') | masc('verde') | masc('verde_paseo')) > 0
hay = OR.sum(2) > 0; B, G, R = [cv2.GaussianBlur(OR, (0, 0), 1.)[..., k].astype(np.int16) for k in range(3)]; LUM = (R + G + B) / 3; EXG = 2 * G - R - B
VEG = (EXG > 14) & (G >= R - 4); ARB = VEG & (LUM < 93) & (EXG > 13); ARB = cv2.morphologyEx(ARB.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
CASA = RAS == 2; libre = TIE & (CAL == 0) & (ACE == 0) & (PLA == 0) & ~CASA & (RAS == 3)
DT = lambda m: cv2.distanceTransform((m == 0).astype(np.uint8), cv2.DIST_L2, 5) / RES
dcasa = DT(CASA); dcal = DT(CAL > 0)
cod = np.zeros((NH, NW), np.uint8); cod[libre] = np.where(VEG, np.where(dcasa < .2, 1, 2), np.where(dcasa < .1, 3, 2))[libre]; cod[libre & ~hay] = 2
cod[libre & (np.abs(R - B) < 16) & (LUM > 118) & ~VEG & (dcasa < .3)] = 3
cod[libre & ~VEG & (GY < .07) & (np.abs(R - B) < 30)] = 3                # peiraos, varadoiros e explanadas
PASEO = maspol(Polygon([(73.6, -33.4), (74.2, -28.9), (70.6, -28.0), (70.4, -27.3), (74, -26.2), (78.6, -26.2), (78.6, -33.6), (77.6, -37), (78.2, -39.9), (76.9, -39.3), (75.2, -36.4), (74.5, -34.4)]))   # del porto á Alameda: lo que no es verde en la ortofoto, losa
cod[libre & (PASEO > 0)] = np.where(VEG, 1, 3)[libre & (PASEO > 0)]
PAR = np.zeros((NH, NW), np.uint8); APA = PAR.copy(); parq, aparc = [], []
for w in OSM:
    t = w['t']
    if len(w['p']) < 4 or w['p'][0] != w['p'][-1]: continue
    P = wl(w['p']); c = P.mean(0)
    if not PZ_.contains(Point(*c)): continue
    if t.get('leisure') in ('park', 'garden'): cv2.fillPoly(PAR, [pts(P)], 1, shift=2)
    if t.get('amenity') == 'parking' and t.get('parking') != 'underground': cv2.fillPoly(APA, [pts(P)], 1, shift=2); aparc.append(Polygon(P).buffer(0))
cod[libre & (PAR > 0) & (cod == 2) & (PASEO == 0)] = 1; cod[libre & (APA > 0)] = 3
for k in (1, 2, 3): ck = cv2.medianBlur((cod == k).astype(np.uint8) * 255, 7); cod[(ck > 127) & libre] = k
# ---- losa del paseo e da Alameda: el césped del glb la tapaba entera; lo que en la ortofoto es pavimento, en piezas de 0,08 con su cota
VP = masc('verde_paseo') | masc('verde'); AL = maspol(Polygon([(74.9, -33.9), (76.6, -33.9), (77.0, -35.8), (77.9, -39.2), (76.9, -39.3), (75.6, -36.6), (75.0, -35.3)])); lz = ((AL > 0) & (VP > 0) & ~VEG & (CAL == 0) & (RAS == 3) & (LUM > 105)).astype(np.uint8)
lz = cv2.morphologyEx(cv2.morphologyEx(lz, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)); cs, hi = cv2.findContours(lz, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); W_ = lambda c: [(X0 + (q[0][0] + .5) / RES, Z0 + (q[0][1] + .5) / RES) for q in cv2.approxPolyDP(c, 1.1, True)]
losa = []; from shapely.geometry import box
for k, c in enumerate(cs):
    if hi[0][k][3] >= 0 or cv2.contourArea(c) < 90: continue
    g = Polygon(W_(c)).buffer(0)
    for q in range(len(cs)):
        if hi[0][q][3] == k and cv2.contourArea(cs[q]) > 40: g = g.difference(Polygon(W_(cs[q])).buffer(0))
    g = g.buffer(.012).buffer(-.006); a0, b0, a1, b1 = g.bounds
    for x in np.arange(a0, a1, .08):
        for z in np.arange(b0, b1, .08):
            t = g.intersection(box(x, z, x + .08, z + .08))
            for p in ([t] if t.geom_type == 'Polygon' else getattr(t, 'geoms', [])):
                if p.geom_type == 'Polygon' and p.area > 2e-5 and not p.interiors: losa.append([v for a, b in list(p.exterior.coords)[:-1] for v in (R4(a), R4(b), R4(ys(a, b)))])
print('losa da Alameda', len(losa), 'pezas')
# ---- piscinas (cian de la ortofoto) y pistas
HSV = cv2.cvtColor(OR, cv2.COLOR_BGR2HSV); PIS = ((HSV[..., 0] > 88) & (HSV[..., 0] < 108) & (HSV[..., 1] > 62) & (HSV[..., 2] > 135)).astype(np.uint8); PIS[~libre] = 0
n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(PIS, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))); pisc = []
for k in range(1, n):
    a = st[k, 4] / RES ** 2
    if not (.0014 < a < .03) or st[k, 4] < .3 * st[k, 2] * st[k, 3]: continue
    j0, i0 = st[k, 1], st[k, 0]; j, i = np.nonzero(l[j0:j0 + st[k, 3], i0:i0 + st[k, 2]] == k); (cx, cy), (w, h), an = cv2.minAreaRect(np.c_[i + i0, j + j0].astype(np.float32)); x, z = X0 + (cx + .5) / RES, Z0 + (cy + .5) / RES; w, h = (w + 1) / RES, (h + 1) / RES
    if min(w, h) < .028 or a < .6 * w * h or max(w, h) > .25 or dcasa[int(cy), int(cx)] > .35 or any(math.hypot(x - q[0], z - q[1]) < .12 for q in pisc): continue
    pisc.append([R4(x), R4(z), R4(max(ys(x + u * w * .4, z + v * h * .4) for u in (-1, 1) for v in (-1, 1))), R4(math.radians(an)), R4(w), R4(h)])
def rect(P):
    (cx, cy), (w, h), an = cv2.minAreaRect((np.asarray(P) * 100).astype(np.float32)); x, z = cx / 100, cy / 100; c, s = math.cos(math.radians(an)), math.sin(math.radians(an)); yy = [ys(x + (u * w * c - v * h * s) / 100, z + (u * w * s + v * h * c) / 100) for u in (-.48, 0, .48) for v in (-.48, 0, .48)]; return [R4(x), R4(z), R4(max(yy)), R4(math.radians(an)), R4(w / 100), R4(h / 100)], float(np.ptp(yy))
pistas = []
for w in OSM:
    if w['t'].get('leisure') not in ('pitch', 'playground'): continue
    P = wl(w['p']); c = P.mean(0)
    if not PZ_.contains(Point(*c)) or en_(RAS, *c) != 3 and w['t']['leisure'] == 'pitch' or en_(CAL, *c): continue
    q, de = rect(P)
    while de > .016 and min(q[4:6]) > .12: P = P.mean(0) + (P - P.mean(0)) * .86; q, de = rect(P)     # en cuesta, más pequeña: sin escalón alrededor
    if w['t']['leisure'] == 'playground': parq.append(q + [w['t'].get('name', '')])
    elif de < .12 or max(q[4:6]) < .5: pistas.append(q + [w['t'].get('sport', 'multi').split(';')[0], 0])
print('piscinas', len(pisc), 'pistas', [(p[0], p[1], p[4], p[5], p[6]) for p in pistas], 'parques', [(p[0], p[1]) for p in parq])
NOPL = IGL.copy()
for q in pisc + pistas + parq:
    c, s = math.cos(q[3]), math.sin(q[3]); a, b = q[4] / 2 + .03, q[5] / 2 + .03; cv2.fillPoly(NOPL, [pts([[q[0] + u * a * c - v * b * s, q[1] + u * a * s + v * b * c] for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))])], 1, shift=2)
# ---- parcelas: reparto del suelo libre por la casa más cercana
base = np.zeros((NH, NW), np.int32); prin = [k for k, d in enumerate(DAT) if d[2] > 48 and not d[8]]
for k in prin: base[DAT[k][7]][DAT[k][6]] = k + 1
_, lbl = cv2.distanceTransformWithLabels((base == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mx_ = np.zeros(lbl.max() + 1, np.int32); mx_[lbl[base > 0]] = base[base > 0]
duenio = mx_[lbl]; dd = DT(base > 0); duenio[((CAL | ACE | PLA | PAR | APA | (GY < -8) | (RAS == 0)) > 0) | (dd > .22)] = 0; del lbl
muros, lindes = [], []; hechos = np.zeros((NH, NW), np.uint8)
for k in prin:
    d = DAT[k]; a, b = pix(d[0], d[1]); r = int(.42 * RES); s0, s1 = max(0, a - r), max(0, b - r); m = (duenio[s0:a + r, s1:b + r] == k + 1).astype(np.uint8)
    if m.sum() / RES ** 2 < .035: continue
    cs, _ = cv2.findContours(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cs: continue
    c = cv2.approxPolyDP(max(cs, key=cv2.contourArea), 2.6, True)[:, 0, :] + [s1, s0]; tm = int(rng.choice([0, 0, 0, 1, 1, 2])); sebe = rng.random() < .55
    for p, q in zip(c, np.roll(c, -1, 0)):
        L = np.hypot(*(q - p)) / RES
        if L < .045: continue
        n = max(2, int(L * RES)); li = np.round(np.linspace(p, q, n)).astype(int); li[:, 0] = li[:, 0].clip(0, NW - 1); li[:, 1] = li[:, 1].clip(0, NH - 1)
        if (hechos[li[:, 1], li[:, 0]] > 0).mean() > .45 or (RAS[li[:, 1], li[:, 0]] == 2).mean() > .15 or NOPL[li[:, 1], li[:, 0]].any(): continue
        (x0, z0), (x1, z1) = [(X0 + (v[0] + .5) / RES, Z0 + (v[1] + .5) / RES) for v in (p, q)]; calle = np.median(dcal[li[:, 1], li[:, 0]]) < .09
        if not calle and rng.random() < .35: continue
        cv2.line(hechos, tuple(int(v) for v in p), tuple(int(v) for v in q), 1, 5); np_ = max(1, int(L / .11)); X = np.linspace(x0, x1, np_ + 1); Zz = np.linspace(z0, z1, np_ + 1)
        if calle: muros.append([tm] + [round(float(v), 3) for x, z in zip(X, Zz) for v in (x, z, ys(x, z))])
        else:
            for i in range(np_): lindes.append([1 if sebe else 0, *[round(float(v), 3) for v in (X[i], Zz[i], ys(X[i], Zz[i]), X[i + 1], Zz[i + 1], ys(X[i + 1], Zz[i + 1]))]])
print('muros', len(muros), 'lindes', len(lindes))
# ---- arbolado: los pinos y eucaliptos del juego se quedan donde la ortofoto tiene monte; los demás, donde se ven
AB = lambda n: os.path.join(RAIZ, n); jl = lambda n: json.load(open(AB(n))); jd = lambda d, n: json.dump(d, open(AB(n), 'w'), separators=(',', ':'), ensure_ascii=False)
I_ = jl('moana_inst.json'); n0 = len(I_['arboles']); ARBd = cv2.dilate(ARB.astype(np.uint8), np.ones((5, 5), np.uint8)); cel = {}; queda = []
def key(x, z): return int(x / .09), int(z / .09)
for a in I_['arboles']:
    x, z = a[0], a[1]; r = en_(RAS, x, z)
    if r == 0 and not en_(enC, x, z) and not en_(OCU, x, z): queda.append(a); continue
    if en_(enC, x, z) or r in (1, 2) or not en_(ARBd, x, z) or en_(NOPL, x, z) or en_(dcasa, x, z) < .035: continue
    queda.append(a); cel.setdefault(key(x, z), []).append((x, z))
I_['arboles'] = queda; print('árboles del glb', n0, '->', len(queda))
ok = ARB & libre & (NOPL == 0) & (dcasa > .03) & (dcal > .035) & (APA == 0); nc, lc, sc, _ = cv2.connectedComponentsWithStats((ARB & libre).astype(np.uint8)); grande = sc[lc, 4] > .9 * RES ** 2; dcopa = cv2.distanceTransform(ARB.astype(np.uint8), cv2.DIST_L2, 5) / RES
jj, ii = np.nonzero(ok); arboles, arbustos = [], []
reales = [wl([n['p']])[0] for n in DAT_['nodos'] if n['t'].get('natural') == 'tree']
def nuevo(x, z, s, r, h, pino):
    kk = key(x, z)
    if any((x - a) ** 2 + (z - b) ** 2 < s * s for p in (-1, 0, 1) for q in (-1, 0, 1) for a, b in cel.get((kk[0] + p, kk[1] + q), ())): return False
    cel.setdefault(kk, []).append((x, z)); arboles.append([R4(x), R4(z), R4(ys(x, z)), R4(r), R4(h), int(rng.integers(0, 10)), pino]); return True
for x, z in reales:                                                  # los de OSM: plátanos, sauces y liquidámbares del paseo
    if en_(RAS, x, z) == 3 and en_(dcasa, x, z) > .02 and en_(dcal, x, z) > .012: nuevo(x, z, .03, rng.uniform(.034, .046), rng.uniform(.10, .14), 1)
nr = len(arboles)
for k in rng.permutation(len(jj)):
    j, i = jj[k], ii[k]; x, z = X0 + (i + .5) / RES, Z0 + (j + .5) / RES; g = bool(grande[j, i]); dc = float(dcopa[j, i])
    if dc < .02 and rng.random() < .5:
        if len(arbustos) < 3500: arbustos.append([R4(x), R4(z), R4(ys(x, z)), R4(rng.uniform(.009, .017)), int(rng.choice([0, 1, 1, 2, 3, 4, 5]))]); cel.setdefault(key(x, z), []).append((x, z))
        continue
    r = min(.052, max(.022, dc * 1.2)) * rng.uniform(.9, 1.15) if not g else rng.uniform(.036, .056); h = r * rng.uniform(2.6, 3.4) if not g else rng.uniform(.13, .21)
    nuevo(x, z, .115 if g else .075, r, h, int(rng.random() < (.45 if g else .75)))
print('árboles', len(arboles), 'de OSM', nr, 'arbustos', len(arbustos))
# ---- coches de los aparcamientos
coches = []
for g in aparc:
    if g.is_empty or g.geom_type != 'Polygon': continue
    r_ = np.array(g.minimum_rotated_rectangle.exterior.coords)[:4]; e1, e2 = r_[1] - r_[0], r_[2] - r_[1]; u, v = (e1, e2) if np.hypot(*e1) > np.hypot(*e2) else (e2, e1); l, w = np.hypot(*u), np.hypot(*v)
    if min(l, w) < .03: continue
    u = u / l; v = v / w; c = r_.mean(0); nf_ = max(1, int((w - .02) / .125)); filas = [(k - (nf_ - 1) / 2) * .125 + d for k in range(nf_) for d in (-.028, .028)] if w > .1 else [0]; pg = prep(g.buffer(-.015))
    for fi in filas:
        for s in np.arange(-l / 2 + .03, l / 2 - .02, .034):
            q = c + u * s + v * fi
            if rng.random() > .72 or not pg.contains(Point(*q)) or en_(dcasa, *q) < .03 or en_(CAL, *q) or en_(RAS, *q) != 3: continue
            kk = key(*q)
            if any((q[0] - a) ** 2 + (q[1] - b) ** 2 < 9e-4 for p in (-1, 0, 1) for q_ in (-1, 0, 1) for a, b in cel.get((kk[0] + p, kk[1] + q_), ())): continue
            coches.append([R4(q[0]), R4(q[1]), R4(-math.atan2(v[1], v[0]) + (math.pi if rng.random() < .3 else 0)), int(rng.integers(0, 10))])
print('coches', len(coches), 'aparcamientos', len(aparc))
# ---- salida: lo compartido
J = jl('moana_jardin.json'); mx0, mz0, mw, mh = J['mascara']; S0 = np.array(Image.open(AB('moana_suelo.png')).convert('RGB')); rpx, rpz = S0.shape[1] / mw, S0.shape[0] / mh
lib = libre.astype(np.float32); c4 = np.stack([(cod == k).astype(np.float32) for k in (1, 2, 3)], -1); tam = (int(round((X1 - X0) * rpx)), int(round((Z1 - Z0) * rpz)))
c4 = np.clip(cv2.resize(c4, tam, interpolation=cv2.INTER_AREA) * 255, 0, 255); pes = cv2.resize(((RAS > 0) & (enC == 0)).astype(np.float32), tam, interpolation=cv2.INTER_AREA)
cp = (TIE & (enC > 0) & (PASEO > 0) & (PLA == 0)); cp3 = np.stack([(cp & VEG).astype(np.float32), 0 * cp.astype(np.float32), (cp & ~VEG).astype(np.float32)], -1); c4 = np.maximum(c4, np.clip(cv2.resize(cv2.medianBlur((cp3 * 255).astype(np.uint8), 7).astype(np.float32) / 255, tam, interpolation=cv2.INTER_AREA) * 255, 0, 255)); pes = np.maximum(pes, cv2.resize(cp.astype(np.float32), tam, interpolation=cv2.INTER_AREA))
oc = cv2.resize(CASA.astype(np.float32), tam, interpolation=cv2.INTER_AREA); c4[..., 2] = np.maximum(c4[..., 2], oc * 255)
a_, b_ = int(round((X0 - mx0) * rpx)), int(round((Z0 - mz0) * rpz)); i0, j0 = max(0, -a_), max(0, -b_); v_ = S0[max(0, b_):b_ + tam[1], max(0, a_):a_ + tam[0]]; c_ = c4[j0:j0 + v_.shape[0], i0:i0 + v_.shape[1]]; p_ = (pes[j0:j0 + v_.shape[0], i0:i0 + v_.shape[1]] > .5)
nz = c_.sum(2) > 40; v_[p_ & nz] = c_[p_ & nz].astype(np.uint8); Image.fromarray(S0).save(AB('moana_suelo.png'))
def dz_(x, z): return en_(RAS, x, z) > 0 or en_(enC, x, z) > 0
J['muros'] = [m for m in J['muros'] if not dz_(m[1], m[2])] + muros; J['lindes'] = [m for m in J['lindes'] if not dz_(m[1], m[2])] + lindes
for k, v in (('arboles', arboles), ('arbustos', arbustos)): J[k] = [q for q in J[k] if not dz_(q[0], q[1])] + v
def libr(q, r=.05): return not en_(enC, q[0], q[1]) and not (en_(RAS, q[0], q[1]) and (en_(dcasa, q[0], q[1]) < r or en_(NOPL, q[0], q[1])))
for k, r in (('palmeras', .04), ('parras', .1)): n = len(J[k]); J[k] = [q for q in J[k] if libr(q, r)]; print(k, n, '->', len(J[k]))
pos = [q for q in range(len(J['postes'])) if libr(J['postes'][q], .008)]; mp = {a: b for b, a in enumerate(pos)}; J['postes'] = [J['postes'][a] for a in pos]; J['cables'] = [[mp[a], mp[b]] for a, b in J['cables'] if a in mp and b in mp]
jd(J, 'moana_jardin.json')
for k, r in (('horreos', .07), ('cruceiros', .05)): n = len(D1[k]); D1[k] = [q for q in D1[k] if libr(q, r)]; print(k, n, '->', len(D1[k]))
jd(D1, 'moana_detalle.json'); jd(I_, 'moana_inst.json'); subprocess.run([sys.executable, AB('fuente/herramientas/png_empaqueta.py'), AB('moana_inst.json'), AB('moana_inst_json.png')], check=True)
rle = []
for f_ in RAS.astype(int): ch_ = np.flatnonzero(np.diff(np.r_[-1, f_, -1]) != 0); rle.append([int(v) for a, b in zip(ch_[:-1], ch_[1:]) for v in (f_[a], b - a)])
OUT = {'caja': [X0, Z0, X1, Z1], 'fh': FH, 'zona': 'mascara', 'calles': 'juego', 'paleta': 'panxon', 'yt': .02, 'ed': edif, 'ca': [], 'pz': [], 'pisc': pisc, 'pistas': pistas, 'parq': parq, 'barron': [], 'senda': [], 'coches': coches, 'losaAl': losa, 'baja': [c for (x, z), y in baja.items() for c in (x, z, y)], 'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
s = json.dumps(OUT, separators=(',', ':'), ensure_ascii=False); open(AB('moana_nucleo.json'), 'w').write(s); print('moana_nucleo.json', len(s) // 1024, 'KB', {k: len(json.dumps(v)) // 1024 for k, v in OUT.items()})
if len(sys.argv) > 4:
    v = (OR * .55).astype(np.uint8); v[cod == 1] = (70, 170, 80); v[cod == 2] = (60, 130, 90); v[cod == 3] = (150, 150, 150); v[CAL > 0] = (50, 50, 50); v[PLA > 0] = (170, 230, 240); v[APA > 0] = (120, 120, 140)
    for e_ in edif: cv2.fillPoly(v, [pts(np.array(e_[5]).reshape(-1, 2))], [(200, 200, 200), (40, 90, 220), (90, 60, 60)][e_[9]], shift=2)
    for a in arboles: cv2.circle(v, pix(a[0], a[1])[::-1], max(1, int(a[3] * RES)), (20, 90, 20), -1)
    for a in coches: cv2.circle(v, pix(a[0], a[1])[::-1], 1, (255, 255, 0), -1)
    for m in muros: cv2.polylines(v, [pts(np.array(m[1:]).reshape(-1, 3)[:, :2])], False, (255, 255, 255), 1, shift=2)
    for q in pisc: cv2.circle(v, pix(q[0], q[1])[::-1], 3, (255, 200, 0), -1)
    cv2.imwrite(sys.argv[4], v)
