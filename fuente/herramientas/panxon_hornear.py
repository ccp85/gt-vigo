# Panxón y Playa América rehechos con datos reales (los usan baionanucleo.js, bouzas.js, nigran.js y panxon.js).
#  · casas: huellas del IGN y de OpenStreetMap (vía Overture Maps) con sus plantas; el tejado (teja, pizarra o azotea) sale de la ortofoto;
#  · suelo de las parcelas, arbolado, piscinas y pistas: de la ortofoto del PNOA (IGN), clasificada por color;
#  · sebes y muros: lindes entre casas vecinas (reparto del suelo libre por cercanía) y cierre a la calle;
#  · calles: se quedan las del juego, que aquí ya son las reales.
# Salida: panxon_nucleo.json; añade a baiona_jardin.json y baiona_suelo.png la franja z 134..166 y la zona; mueve el Templo Votivo do Mar a su
# sitio en nigran_detalle.json y le pone a la playa de Panxón su paseo (muro, farolas y pasarelas).
# uso: python3 panxon_hornear.py tris.npz osm.json ed.json ortofoto.jpg RAIZ   (sobre baiona_jardin.json, baiona_suelo.png y nigran_detalle.json
#      de antes de esta pasada: git show 95a57f84:<fichero>). La ortofoto cubre lon -8.836..-8.808, lat 42.118..42.150
import sys, os, json, math, collections
import numpy as np, cv2
from PIL import Image
from shapely import wkt
from shapely.geometry import Polygon, Point
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baiona_geo import en
from panxon_geo import construye
FT, FO, FE, FI, RAIZ = sys.argv[1:6]
T = np.load(FT); OSM = json.load(open(FO))['w']; ED = json.load(open(FE)); IM = cv2.imread(FI); IH, IW = IM.shape[:2]
LO0, LO1, LA0, LA1 = -8.836, -8.808, 42.118, 42.150
R4 = lambda v: round(float(v), 4); rng = np.random.default_rng(7)
def geom(e):
    g = wkt.loads(e['w']); return g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda q: q.area)
GE = [geom(e) for e in ED]
VIAS = [np.array(w['p']) for w in OSM if w['t'].get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified') and len(w['p']) > 1]
W, info = construye(T['calzada'], VIAS, T['edificios'], [np.array(g.exterior.coords)[:, ::-1] for g in GE]); print({k: v for k, v in info.items() if k != 'afin'})
def wl(p): p = np.asarray(p, float); return W(en(p[:, 0], p[:, 1]))
X0, Z0, X1, Z1 = -30.0, 138.0, -11.0, 171.0; RES = 80; NW, NH = int((X1 - X0) * RES), int((Z1 - Z0) * RES); M_ = 1 / 92.0; FH = .075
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
ZONA = Polygon([(-26.6, 139.6), (-24.6, 138.6), (-20.8, 138.6), (-12.0, 141.0), (-11.7, 147.6), (-10.9, 149.5), (-10.95, 158), (-11.9, 163), (-12.0, 169.6), (-16, 170.4), (-20.0, 170.4), (-24.2, 168.6), (-26, 160), (-26.6, 150)])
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
TEMPLO = next(w for w in OSM if w['t'].get('name') == 'Templo Votivo do Mar'); PT = Polygon(wl(TEMPLO['p'])).buffer(0)
RAS = np.zeros((NH, NW), np.uint8); OCU = np.zeros((NH, NW), np.uint8); edif = []; quita = collections.Counter(); DAT = []
ncmp, lab, _, ce = cv2.connectedComponentsWithStats(EDJ)
fuera = np.zeros(ncmp, bool)                                       # bloques viejos cuyo centro está en la zona: fuera
for k in range(1, ncmp): fuera[k] = ZONA.contains(Point(X0 + ce[k][0] / RES, Z0 + ce[k][1] / RES))
VIEJO_Q = fuera[lab]; VIEJO_S = (lab > 0) & ~VIEJO_Q; NOCASA = (CAL | PLA | AGU | (GY < -8)) > 0
prio = {'I': 0, 'O': 1, 'M': 2}
def mk(P):
    m = np.zeros((NH, NW), np.uint8); cv2.fillPoly(m, [pts(P)], 1, shift=2); return m
for e, g in sorted(zip(ED, GE), key=lambda q: (prio[q[0]['f'][0]], -q[1].area)):
    am = g.area * 82570.69 * 110574.0
    if am < 14 or am > 9000: quita['tamaño'] += 1; continue
    pj = Polygon(wl(np.array(g.exterior.coords)[:-1, ::-1])).buffer(0)
    if pj.geom_type != 'Polygon': pj = max(pj.geoms, key=lambda q: q.area)
    if pj.is_empty or not ZONA.contains(pj.centroid): quita['fuera'] += 1; continue
    if pj.intersection(PT).area > .2 * pj.area: quita['templo'] += 1; continue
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
    cen = pj.centroid; col = color(g); casco = cen.y < 146.2 and cen.x < -20.7 and cen.y > 141.8
    nf = e['nf'] or (max(1, round(e['h'] / 3)) if e['h'] else 0)
    if not nf: nf = 1 if am < 45 else 2 if am < 260 else 3 if casco else 2 if am > 1300 else 4 if (cen.x < -15 and 155 < cen.y < 166) else 3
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
    if am > 1300 and tj == 1 and 145.5 < cen.y < 147.6 and cen.x > -21: tj = 3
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
cv2.fillPoly(RAS, [pts(np.array(PT.buffer(.03).exterior.coords))], 2, shift=2); OCT = (RAS == 2)
# aceras del mapa que flotan (en las cuestas iban a la cota de la casa vieja): sus vértices bajan al suelo, menos los pegados a la calzada
GC = alturas(('calzada',), X0, Z0, NW, NH, RES); GC = cv2.dilate(GC, np.ones((9, 9), np.uint8)); REF = np.maximum(GY, GC); baja = {}
for v in T['aceras'].reshape(-1, 3):
    if not (X0 + .1 < v[0] < X1 - .1 and Z0 + .1 < v[2] < Z1 - .1): continue
    j, i = int((v[2] - Z0) * RES), int((v[0] - X0) * RES)
    if RAS[j, i] and GY[j, i] > -8 and v[1] - REF[j, i] > .01: baja[(round(float(v[0]), 3), round(float(v[2]), 3))] = round(float(GY[j, i]) + .004, 3)
print('vértices de acera que bajan', len(baja))
# ---- la ortofoto pasada al juego (25 px por unidad, como baiona_suelo.png)
J = json.load(open(os.path.join(RAIZ, 'baiona_jardin.json'))); S0 = Image.open(os.path.join(RAIZ, 'baiona_suelo.png')).convert('RGB'); S0 = np.array(S0)
mx0, mz0, mw, mh = J['mascara']; assert mz0 == 166.0, 'baiona_jardin.json ya lleva la franja: parte del de antes'
RP = 25; MZ = 134.0; PW_, PH_ = S0.shape[1], S0.shape[0] + int((mz0 - MZ) * RP); SUE = np.zeros((PH_, PW_, 3), np.uint8); SUE[int((mz0 - MZ) * RP):] = S0
GX0, GX1, GZ0, GZ1 = -32.0, -10.4, MZ, 172.0; RG = 100; gw, gh = int((GX1 - GX0) * RG), int((GZ1 - GZ0) * RG)
la = np.linspace(LA0, LA1, 90); lo = np.linspace(LO0, LO1, 70); LA, LO = np.meshgrid(la, lo, indexing='ij'); Q = wl(np.c_[LA.ravel(), LO.ravel()])
from scipy.interpolate import LinearNDInterpolator
inv = LinearNDInterpolator(Q, np.c_[LA.ravel(), LO.ravel()]); gx, gz = np.meshgrid(np.arange(GX0, GX1 + .5, .2), np.arange(GZ0, GZ1 + .5, .2)); q = inv(np.c_[gx.ravel(), gz.ravel()]); q[np.isnan(q)] = -999
o = np.c_[(q[:, 1] - LO0) / (LO1 - LO0) * IW, (LA1 - q[:, 0]) / (LA1 - LA0) * IH].reshape(gx.shape + (2,)).astype(np.float32)
mapx = cv2.resize(o[..., 0], None, fx=.2 * RG, fy=.2 * RG, interpolation=cv2.INTER_LINEAR); off = int(.1 * RG)
mapy = cv2.resize(o[..., 1], None, fx=.2 * RG, fy=.2 * RG, interpolation=cv2.INTER_LINEAR); mapx, mapy = mapx[off:off + gh, off:off + gw], mapy[off:off + gh, off:off + gw]
OR = cv2.remap(IM, mapx, mapy, cv2.INTER_LINEAR, borderValue=(0, 0, 0)); cv2.imwrite('/tmp/orto_juego.jpg', OR)
def gm(nm): return masc(nm, GX0, GZ0, gw, gh, RG)
gCAL, gACE, gPLA, gAGU = [gm(n) for n in ('calzada', 'aceras', 'playa', 'agua')]; gTIE = (gm('tierra') | gm('verde') | gm('verde_paseo')) > 0
hay = OR.sum(2) > 0; B, G, R = [cv2.GaussianBlur(OR, (0, 0), 1.2)[..., k].astype(int) for k in range(3)]; LUM = (R + G + B) / 3; EXG = 2 * G - R - B
VEG = (EXG > 14) & (G >= R - 4); ARB = VEG & (LUM < 93) & (EXG > 13); ARB = cv2.morphologyEx(ARB.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
ARENA = (R - B > 14) & (LUM > 150)
gz_ras = cv2.resize(RAS, (int(NW * RG / RES), int(NH * RG / RES)), interpolation=cv2.INTER_NEAREST); gR = np.zeros((gh, gw), np.uint8)
oi, oj = int((X0 - GX0) * RG), int((Z0 - GZ0) * RG); hh, ww = min(gh - oj, gz_ras.shape[0]), min(gw - oi, gz_ras.shape[1]); gR[oj:oj + hh, oi:oi + ww] = gz_ras[:hh, :ww]
libre = gTIE & (gCAL == 0) & (gACE == 0) & (gPLA == 0) & (gAGU == 0) & (gR != 2)
dcasa = cv2.distanceTransform((gR != 2).astype(np.uint8), cv2.DIST_L2, 5) / RG; dplaya = cv2.distanceTransform((gPLA == 0).astype(np.uint8), cv2.DIST_L2, 5) / RG
dcal = cv2.distanceTransform((gCAL == 0).astype(np.uint8), cv2.DIST_L2, 5) / RG
# ---- suelo: césped (R) junto a las casas, prado (G) lejos, pavimento (B) en patios grises; la arena y la duna pelada se quedan
XXg, ZZg = np.meshgrid(GX0 + (np.arange(gw) + .5) / RG, GZ0 + (np.arange(gh) + .5) / RG)
enz = cv2.dilate((gR > 0).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
DUNA = libre & (dplaya < 1.05) & (ZZg > 149.4) & (ZZg < 167.6) & (XXg < -17.3) & (gR != 2) & (dcasa > .07)
# al oeste de la carretera de la playa: solo lo unido a la playa sin cruzar calzada
nl, lb = cv2.connectedComponents((((gCAL == 0) & ((gPLA > 0) | DUNA)).astype(np.uint8))); kp = np.bincount(lb[(gPLA > 0) & (ZZg > 150) & (ZZg < 166)], minlength=nl); kp[0] = 0; DUNA &= kp[lb] > 1500
cod = np.zeros((gh, gw), np.uint8)                                 # 1 césped 2 prado 3 pavimento 0 arena
cod[libre] = np.where(VEG, np.where(dcasa < .22, 1, 2), np.where(ARENA & (dcasa > .1), 0, np.where(dcasa < .12, 3, 2)))[libre]
cod[libre & ~hay] = np.where(dcasa < .15, 1, 2)[libre & ~hay]
VEGD = (EXG > -6) & (LUM < 168); cod[DUNA] = np.where(VEGD, 2, 0)[DUNA]
cod[libre & (ZZg > 145.3) & (ZZg < 148.2) & (XXg > -25.12) & (XXg < -23)] = 3                 # el muelle, de hormigón
for k in (1, 2, 3): cod_k = cv2.medianBlur((cod == k).astype(np.uint8) * 255, 9); cod[(cod_k > 127) & libre] = k
c4 = np.stack([(cod == k).astype(np.float32) for k in (1, 2, 3)], -1); f = RG // RP; c4 = cv2.resize(c4, (gw // f, gh // f), interpolation=cv2.INTER_AREA)
tierraP = cv2.resize((gTIE).astype(np.float32), (gw // f, gh // f), interpolation=cv2.INTER_AREA) > .02
ij = int((GZ0 - MZ) * RP); ii_ = int((GX0 - mx0) * RP); n4, w4 = c4.shape[:2]
# franja nueva, por defecto prado; dentro de lo que cubre la ortofoto, lo clasificado
SUE[:int((mz0 - MZ) * RP), :, 1] = 235
XP, ZP = np.meshgrid(GX0 + (np.arange(w4) + .5) / RP, GZ0 + (np.arange(n4) + .5) / RP); usa = (ZP < 166) | (cv2.resize(enz.astype(np.uint8), (w4, n4), interpolation=cv2.INTER_NEAREST) > 0)
blk = SUE[ij:ij + n4, ii_:ii_ + w4]; blk[usa] = np.clip(c4[usa] * 255, 0, 255).astype(np.uint8)
# ---- piscinas (cian de la ortofoto)
HSV = cv2.cvtColor(OR, cv2.COLOR_BGR2HSV); PIS = ((HSV[..., 0] > 88) & (HSV[..., 0] < 108) & (HSV[..., 1] > 62) & (HSV[..., 2] > 135)).astype(np.uint8); PIS[~(libre & (gR == 3))] = 0
n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(PIS, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))); pisc = []; pistas = []
ys = lambda x, z: (lambda v: 0. if v is None else v)(suelo(x, z))
for k in range(1, n):
    a = st[k, 4] / RG ** 2
    if not (.0014 < a < .035) or st[k, 4] < .5 * st[k, 2] * st[k, 3] * .6: continue
    j, i = np.nonzero(l == k); (cx, cy), (w, h), an = cv2.minAreaRect(np.c_[i, j].astype(np.float32)); x, z = GX0 + (cx + .5) / RG, GZ0 + (cy + .5) / RG; w, h = (w + 1) / RG, (h + 1) / RG
    if min(w, h) < .025 or st[k, 4] / RG ** 2 < .55 * w * h or max(w, h) > .3: continue
    if dcasa[int(cy), int(cx)] > .4 or any(math.hypot(x - q[0], z - q[1]) < .12 for q in pisc): continue
    pisc.append([R4(x), R4(z), R4(max(ys(x + u * w * .4, z + v * h * .4) for u in (-1, 1) for v in (-1, 1))), R4(math.radians(an)), R4(w), R4(h)])
print('piscinas', len(pisc))
# ---- pistas de OSM y el club de tenis (pistas azules de la ortofoto)
def rect(P):
    (cx, cy), (w, h), an = cv2.minAreaRect((np.asarray(P) * 100).astype(np.float32)); x, z = cx / 100, cy / 100; c, s = math.cos(math.radians(an)), math.sin(math.radians(an)); yy = [ys(x + (u * w * c - v * h * s) / 100, z + (u * w * s + v * h * c) / 100) for u in (-.48, 0, .48) for v in (-.48, 0, .48)]; return [R4(x), R4(z), R4(max(yy)), R4(math.radians(an)), R4(w / 100), R4(h / 100)]
for w in OSM:
    if w['t'].get('leisure') != 'pitch': continue
    P = wl(w['p']); c = P.mean(0)
    if ZONA.contains(Point(*c)): pistas.append(rect(P) + [w['t'].get('sport', 'multi'), 0])
AZ = ((HSV[..., 0] > 98) & (HSV[..., 0] < 118) & (HSV[..., 1] > 45) & (HSV[..., 2] > 95)).astype(np.uint8); cz = wl([[42.13921, -8.81738]])[0]; AZ[(np.hypot(XXg - cz[0], ZZg - cz[1]) > .9)] = 0; AZ[(gCAL > 0) | ~gTIE] = 0
n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(cv2.morphologyEx(AZ, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)))
for k in range(1, n):
    if st[k, 4] / RG ** 2 < .04: continue
    j, i = np.nonzero(l == k); r = rect(np.c_[GX0 + i / RG, GZ0 + j / RG]); pistas = [q for q in pistas if math.hypot(q[0] - r[0], q[1] - r[1]) > max(r[4], r[5]) * .5 or q[6] == 'soccer']; pistas.append(r + ['tennis', max(1, round(max(r[4], r[5]) / .27))])
print('pistas', [(p[0], p[1], p[4], p[5], p[6], p[7]) for p in pistas])
parq = [rect(wl(w['p'])) + [w['t'].get('name', '')] for w in OSM if w['t'].get('leisure') == 'playground' and ZONA.contains(Point(*wl(w['p']).mean(0)))]
NOPLANTA = np.zeros((gh, gw), np.uint8)
for q in pisc + pistas + parq:
    c, s = math.cos(q[3]), math.sin(q[3]); a, b = q[4] / 2 + .03, q[5] / 2 + .03; cv2.fillPoly(NOPLANTA, [pts([[q[0] + u * a * c - v * b * s, q[1] + u * a * s + v * b * c] for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))], RG, GX0, GZ0)], 1, shift=2)
# ---- parcelas: reparto del suelo libre por la casa más cercana
base = np.zeros((NH, NW), np.int32); prin = [k for k, d in enumerate(DAT) if d[2] > 48]
for k in prin:
    d = DAT[k]; b = base[d[7]]; b[d[6][:b.shape[0], :b.shape[1]]] = k + 1
_, lbl = cv2.distanceTransformWithLabels((base == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mx = np.zeros(lbl.max() + 1, np.int32); mx[lbl[base > 0]] = base[base > 0]
duenio = mx[lbl]; dd = cv2.distanceTransform((base == 0).astype(np.uint8), cv2.DIST_L2, 5) / RES
bloq = (CAL | ACE | PLA | AGU | (GY < -8) | (RAS == 0)) > 0; du8 = np.zeros((NH, NW), np.uint8)
duna80 = cv2.resize(DUNA[oj:oj + hh, oi:oi + ww].astype(np.uint8), (int(ww * RES / RG), int(hh * RES / RG)), interpolation=cv2.INTER_NEAREST); du8[:duna80.shape[0], :duna80.shape[1]] = duna80[:NH, :NW]
duenio[bloq | (dd > .24) | (cv2.dilate(du8, np.ones((7, 7), np.uint8)) > 0)] = 0
NOP80 = np.zeros((NH, NW), np.uint8); q = cv2.resize(NOPLANTA[oj:oj + hh, oi:oi + ww], (int(ww * RES / RG), int(hh * RES / RG)), interpolation=cv2.INTER_NEAREST); NOP80[:q.shape[0], :q.shape[1]] = q[:NH, :NW]
dcalR = cv2.distanceTransform((CAL == 0).astype(np.uint8), cv2.DIST_L2, 5) / RES; muros, lindes = [], []; hechos = np.zeros((NH, NW), np.uint8)
for k in prin:
    d = DAT[k]; a, b = pix(d[0], d[1]); r = int(.42 * RES); s0, s1 = max(0, a - r), max(0, b - r); m = (duenio[s0:a + r, s1:b + r] == k + 1).astype(np.uint8); area = m.sum() / RES ** 2
    if area < .035: continue                                       # en el casco no hay jardín que cerrar
    cs, _ = cv2.findContours(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    if not cs: continue
    c = cv2.approxPolyDP(max(cs, key=cv2.contourArea), 2.6, True)[:, 0, :] + [s1, s0]; tm = int(rng.choice([0, 0, 1, 1, 1, 2, 2])); sebe = rng.random() < .62
    for p, q in zip(c, np.roll(c, -1, 0)):
        L = np.hypot(*(q - p)) / RES
        if L < .035: continue
        ln = np.zeros((1,)); n = max(2, int(L * RES)); li = np.round(np.linspace(p, q, n)).astype(int); li[:, 0] = li[:, 0].clip(0, NW - 1); li[:, 1] = li[:, 1].clip(0, NH - 1)
        if (hechos[li[:, 1], li[:, 0]] > 0).mean() > .45 or (RAS[li[:, 1], li[:, 0]] == 2).mean() > .15 or NOP80[li[:, 1], li[:, 0]].any(): continue
        (x0, z0), (x1, z1) = [(X0 + (v[0] + .5) / RES, Z0 + (v[1] + .5) / RES) for v in (p, q)]; calle = np.median(dcalR[li[:, 1], li[:, 0]]) < .075
        cv2.line(hechos, tuple(int(v) for v in p), tuple(int(v) for v in q), 1, 5); np_ = max(1, int(L / .09)); X = np.linspace(x0, x1, np_ + 1); Zz = np.linspace(z0, z1, np_ + 1)
        if calle: muros.append([tm] + [round(float(v), 3) for x, z in zip(X, Zz) for v in (x, z, ys(x, z))])
        else:
            for i in range(np_): lindes.append([1 if sebe else 0, *[round(float(v), 3) for v in (X[i], Zz[i], ys(X[i], Zz[i]), X[i + 1], Zz[i + 1], ys(X[i + 1], Zz[i + 1]))]])
print('muros', len(muros), 'lindes', len(lindes))
# ---- árboles donde la ortofoto los tiene
ok = ARB & libre & (NOPLANTA == 0) & (dcasa > .032) & (dcal > .03) & ~DUNA & (gR == 3); nc, lc, sc, _ = cv2.connectedComponentsWithStats((ARB & libre).astype(np.uint8)); grande = sc[lc, 4] > .9 * RG ** 2; dcopa = cv2.distanceTransform(ARB.astype(np.uint8), cv2.DIST_L2, 5) / RG
jj, ii = np.nonzero(ok); arboles, arbustos = [], []; cel = {}
for k in rng.permutation(len(jj)):
    j, i = jj[k], ii[k]; x, z = GX0 + (i + .5) / RG, GZ0 + (j + .5) / RG; g = bool(grande[j, i]); s = .085 if g else .062; key = (int(x / .09), int(z / .09)); v = [q for a in (-1, 0, 1) for b in (-1, 0, 1) for q in cel.get((key[0] + a, key[1] + b), ())]
    if any((x - a) ** 2 + (z - b) ** 2 < s * s for a, b in v): continue
    dc = float(dcopa[j, i])
    if dc < .012 and rng.random() < .5: arbustos.append([R4(x), R4(z), R4(ys(x, z)), R4(rng.uniform(.009, .017)), int(rng.choice([0, 1, 1, 2, 3, 4, 5]))]); cel.setdefault(key, []).append((x, z)); continue
    cel.setdefault(key, []).append((x, z)); r = min(.052, max(.022, dc * 1.2)) * rng.uniform(.9, 1.15) if not g else rng.uniform(.036, .056); h = r * rng.uniform(2.6, 3.4) if not g else rng.uniform(.13, .21)
    arboles.append([R4(x), R4(z), R4(ys(x, z)), R4(r), R4(h), int(rng.integers(0, 10)), int(rng.random() < (.45 if g else .75))])
print('árboles', len(arboles), 'arbustos', len(arbustos))
# ---- dunas: matas de barrón donde la ortofoto tiene vegetación, y el cordón con vallado de cuerda
jj, ii = np.nonzero(DUNA & VEGD & (dcal > .02)); barron = []; cel = set()
for k in rng.permutation(len(jj)):
    x, z = GX0 + (ii[k] + rng.random()) / RG, GZ0 + (jj[k] + rng.random()) / RG; key = (int(x / .022), int(z / .022))
    if key in cel: continue
    cel.add(key); barron.append([R4(x), R4(z), R4(ys(x, z)), round(float(rng.uniform(.6, 1.35)), 2)])
    if len(barron) >= 9000: break
print('duna u²', DUNA.sum() / RG ** 2, 'barrón', len(barron))
# ---- sendas y pasarelas de OSM en la franja de la playa
senda = []
for w in OSM:
    if w['t'].get('highway') not in ('footway', 'path', 'cycleway', 'pedestrian') or w['t'].get('footway') in ('crossing', 'sidewalk') or len(w['p']) < 2: continue
    P = wl(w['p']); Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]): n = max(1, int(np.hypot(*(b - a)) / .03)); Q += [a + (b - a) * t for t in np.linspace(0, 1, n + 1)[1:]]
    seg = []
    for x, z in Q + [np.array([999., 999.])]:
        i, j = int((x - GX0) * RG), int((z - GZ0) * RG); v = 0 <= i < gw and 0 <= j < gh and gR[j, i] in (1, 3) and gCAL[j, i] == 0 and gAGU[j, i] == 0 and dplaya[j, i] < 1.2 and 144 < z < 168.5 and dcasa[j, i] > .03
        if v: seg.append([R4(x), R4(z), R4(ys(x, z))]); continue
        if len(seg) > 3: senda.append([1 if w['t'].get('surface') == 'wood' or w['t']['highway'] == 'path' else 0, [c for s in seg for c in s]])
        seg = []
print('sendas', len(senda), sum(len(s[1]) // 3 for s in senda))
# ---- paseo de Panxón: del dique al pavillón, enlosado, con doble fila de palmeras, muro a la arena, farolas y bancos
N = json.load(open(os.path.join(RAIZ, 'nigran_detalle.json'))); borde = []
Pb = (gPLA > 0) & (ZZg > 144.6) & (ZZg < 150.6) & (XXg < -18.6) & (XXg > -24.6); e = Pb & (cv2.dilate((gTIE & (gPLA == 0)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (cv2.dilate(gAGU | ((~gTIE) & (gPLA == 0)).astype(np.uint8), np.ones((9, 9), np.uint8)) == 0); jj, ii = np.nonzero(e)
bx, bz = GX0 + (ii + .5) / RG, GZ0 + (jj + .5) / RG; C0 = np.array([-24.0, 149.8]); an = np.arctan2(bz - C0[1], bx - C0[0]); lin = []
for t in np.arange(-1.62, .12, .02):
    m = np.abs(an - t) < .012
    if m.sum(): r = np.hypot(bx[m] - C0[0], bz[m] - C0[1]); k = r.argmax(); lin.append((bx[m][k], bz[m][k]))
lin = np.array(lin); print('borde de Panxón', len(lin), lin[0], lin[-1])
for _ in range(6): lin[1:-1] = (lin[:-2] + 2 * lin[1:-1] + lin[2:]) / 4
U = np.r_[0, np.cumsum(np.hypot(*np.diff(lin, axis=0).T))]
def pe(u): x, z = np.interp(u, U, lin[:, 0]), np.interp(u, U, lin[:, 1]); x2, z2 = np.interp(min(U[-1], u + .05), U, lin[:, 0]), np.interp(min(U[-1], u + .05), U, lin[:, 1]); x1, z1 = np.interp(max(0, u - .05), U, lin[:, 0]), np.interp(max(0, u - .05), U, lin[:, 1]); l = math.hypot(x2 - x1, z2 - z1); tx, tz = (x2 - x1) / l, (z2 - z1) / l; nx, nz = tz, -tx; return x, z, tx, tz, nx, nz
def lib(x, z, m=.012): i, j = int((x - GX0) * RG), int((z - GZ0) * RG); return gTIE[j, i] and gPLA[j, i] == 0 and gCAL[j, i] == 0 and dcasa[j, i] > m
muroP, farP, palP, pasP, banP, losa = [], [], [], [], [], []; tr = []; hue = np.arange(.7, U[-1], 1.1)
for u in np.arange(0, U[-1], .03):
    x, z, tx, tz, nx, nz = pe(u); y = max(ys(x + nx * .01, z + nz * .01), ys(x, z)); an_ = 0
    while an_ < .15 and lib(x + nx * (an_ + .012), z + nz * (an_ + .012), .008): an_ += .006
    losa.append([R4(x), R4(z), R4(x + nx * an_), R4(z + nz * an_), R4(y), R4(ys(x + nx * an_, z + nz * an_))])
    if np.abs(hue - u).min() < .035: (len(tr) > 3 and muroP.append(tr)); tr = []; continue
    tr = tr + [R4(x + nx * .004), R4(z + nz * .004), R4(y)]
if len(tr) > 3: muroP.append(tr)
for n, u in enumerate(np.arange(.06, U[-1] - .05, .085)):
    x, z, tx, tz, nx, nz = pe(u)
    for o_ in (.03, .085):
        a, b = x + nx * o_, z + nz * o_
        if lib(a, b, .025): palP.append([R4(a), R4(b), R4(ys(a, b)), round(float(rng.random()), 3)])
    if n % 3 == 1 and lib(x + nx * .057, z + nz * .057): farP.append([R4(x + nx * .057), R4(z + nz * .057), R4(ys(x + nx * .057, z + nz * .057))])
    if n % 3 == 2 and lib(x + nx * .02, z + nz * .02): banP.append([R4(x + nx * .02 + tx * .04), R4(z + nz * .02 + tz * .04), R4(ys(x + nx * .02, z + nz * .02)), R4(math.atan2(tz, tx))])
for h in hue: x, z, tx, tz, nx, nz = pe(h); pasP.append([R4(x), R4(z), R4(ys(x - nx * .01, z - nz * .01)), R4(math.atan2(-nz, -nx)), .08])
print('paseo de Panxón', len(muroP), 'farolas', len(farP), 'palmeras', len(palP), 'bancos', len(banP), 'largo', U[-1])
from shapely.ops import unary_union
PAS = unary_union([Polygon([a[0:2], a[2:4], b[2:4], b[0:2]]).buffer(.012) for a, b in zip(losa[:-1], losa[1:])])       # el paseo, sin sebes, muros ni árboles de parcela
enp = lambda x, z: PAS.contains(Point(x, z)); lindes = [q for q in lindes if not (enp(q[1], q[2]) or enp(q[4], q[5]))]; muros = [m for m in muros if not any(enp(m[k], m[k + 1]) for k in range(1, len(m), 3))]
arboles = [q for q in arboles if not enp(q[0], q[1])]; arbustos = [q for q in arbustos if not enp(q[0], q[1])]
A = N['america']; A['muro'] += muroP; A['farolas'] += farP; A['pasarelas'] += pasP; A['palmeras'] += palP
# ---- el Templo Votivo do Mar, en su sitio, y fuera hórreos, viñas y cruceiros que caen en casas, calles o parcelas nuevas
r = np.array(PT.minimum_rotated_rectangle.exterior.coords); e1, e2 = r[1] - r[0], r[2] - r[1]; ax = e1 if np.hypot(*e1) > np.hypot(*e2) else e2; ax = ax / np.hypot(*ax); pl = np.array([-24.0, 144.9]); c = np.array(PT.centroid.coords[0])
if (pl - c) @ ax < 0: ax = -ax
T_ = N['panxon']['templo']; print('templo de', T_['x'], T_['z'], 'a', c, ax, 'largo m', max(np.hypot(*e1), np.hypot(*e2)) * 92)
yy = [ys(*(c + ax * u + np.array([-ax[1], ax[0]]) * v)) for u in (-.18, 0, .18) for v in (-.09, 0, .09)]
T_.update(x=R4(c[0]), z=R4(c[1]), a=R4(math.atan2(ax[1], ax[0])), y=R4(np.percentile(yy, 65)), quita=[R4(v) for v in np.array(PT.buffer(.03).exterior.coords)[:-1].ravel()])
I = N['interior']
def enz_(x, z): j, i = pix(x, z); return 0 <= j < NH and 0 <= i < NW and bool(np.isin(RAS[max(0, j - 4):j + 5, max(0, i - 4):i + 5], (1, 2)).any())
for k in ('horreos', 'cruceiros', 'vinas'): n = len(I[k]); I[k] = [q for q in I[k] if not enz_(q[0], q[1])]; print(k, n, '->', len(I[k]))
json.dump(N, open(os.path.join(RAIZ, 'nigran_detalle.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
# ---- baiona_jardin.json: fuera lo viejo de dentro de la zona, y lo nuevo
def dz_(x, z): j, i = pix(x, z); return 0 <= j < NH and 0 <= i < NW and RAS[j, i] > 0
J['mascara'] = [mx0, MZ, mw, mh + mz0 - MZ]; J['muros'] = [m for m in J['muros'] if not dz_(m[1], m[2])] + muros; J['lindes'] = [m for m in J['lindes'] if not dz_(m[1], m[2])] + lindes
for k, v in (('arboles', arboles), ('arbustos', arbustos)): J[k] = [q for q in J[k] if not dz_(q[0], q[1])] + v
for k in ('palmeras', 'parras'): J[k] = [q for q in J[k] if not dz_(q[0], q[1])]
json.dump(J, open(os.path.join(RAIZ, 'baiona_jardin.json'), 'w'), separators=(',', ':'), ensure_ascii=False); Image.fromarray(SUE).save(os.path.join(RAIZ, 'baiona_suelo.png'))
# ---- árboles viejos del mapa que caen en las casas nuevas o en la duna: fuera de baiona_inst.json (y su PNG)
I_ = json.load(open(os.path.join(RAIZ, 'baiona_inst.json'))); n = len(I_['arboles'])
def sobra(x, z):
    j, i = pix(x, z)
    if not (0 <= j < NH and 0 <= i < NW): return False
    return bool((RAS[max(0, j - 1):j + 2, max(0, i - 1):i + 2] == 2).any()) or bool(du8[j, i])
I_['arboles'] = [a for a in I_['arboles'] if not sobra(a[0], a[1])]; print('árboles viejos', n, '->', len(I_['arboles']))
json.dump(I_, open(os.path.join(RAIZ, 'baiona_inst.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
os.system(f"python3 {os.path.join(RAIZ, 'fuente/herramientas/png_empaqueta.py')} {os.path.join(RAIZ, 'baiona_inst.json')} {os.path.join(RAIZ, 'baiona_inst_json.png')}")
rle = []
for f_ in RAS.astype(int): ch = np.flatnonzero(np.diff(np.r_[-1, f_, -1]) != 0); rle.append([int(v) for a, b in zip(ch[:-1], ch[1:]) for v in (f_[a], b - a)])
OUT = {'caja': [X0, Z0, X1, Z1], 'fh': FH, 'zona': 'mascara', 'calles': 'juego', 'paleta': 'panxon', 'ed': edif, 'ca': [], 'pz': [], 'pisc': pisc, 'pistas': pistas, 'parq': parq, 'barron': barron, 'senda': senda, 'baja': [c for (x, z), y in baja.items() for c in (x, z, y)], 'losa': losa, 'bancos': banP,
       'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
s = json.dumps(OUT, separators=(',', ':'), ensure_ascii=False); open(os.path.join(RAIZ, 'panxon_nucleo.json'), 'w').write(s); print('panxon_nucleo.json', len(s) // 1024, 'KB')
# plano de comprobación
v = OR.copy(); v[...] = (v * .55).astype(np.uint8); v[cod == 1] = (70, 170, 80); v[cod == 2] = (60, 130, 90); v[cod == 3] = (150, 150, 150); v[gCAL > 0] = (50, 50, 50); v[DUNA & VEGD] = (90, 170, 170)
for d_, e_ in zip(DAT, edif): cv2.fillPoly(v, [pts(np.array(e_[5]).reshape(-1, 2), RG, GX0, GZ0)], [(200, 200, 200), (40, 90, 220), (90, 60, 60), (30, 30, 200)][e_[9]], shift=2)
P = lambda x, z: (int((x - GX0) * RG), int((z - GZ0) * RG))
for a in arboles: cv2.circle(v, P(a[0], a[1]), int(a[3] * RG), (20, 90, 20), -1)
for q in palP: cv2.circle(v, P(q[0], q[1]), 3, (0, 255, 0), -1)
for m in muros: cv2.polylines(v, [pts(np.array(m[1:]).reshape(-1, 3)[:, :2], RG, GX0, GZ0)], False, (255, 255, 255), 1, shift=2)
for m in lindes: cv2.line(v, P(m[1], m[2]), P(m[4], m[5]), (0, 60, 0) if m[0] else (130, 130, 160), 1)
for q in pisc: cv2.circle(v, P(q[0], q[1]), 5, (255, 200, 0), -1)
for s_ in senda: cv2.polylines(v, [pts(np.array(s_[1]).reshape(-1, 3)[:, :2], RG, GX0, GZ0)], False, (0, 200, 255), 2, shift=2)
cv2.fillPoly(v, [pts(np.array(PT.exterior.coords), RG, GX0, GZ0)], (255, 0, 255), shift=2); cv2.imwrite('/tmp/plano.png', v)
