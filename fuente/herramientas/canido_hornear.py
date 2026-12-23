# De Canido a Nigrán por la costa: horneado de canido_nucleo.json, parcelas, árboles y roca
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
GY = alturas(('tierra', 'verde', 'verde_paseo', 'roca', 'playa'), X0, Z0, NW, NH, RES)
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
# ---- la ortofoto pasada al juego, a la misma resolución que lo demás
RG = RES; GX0, GX1, GZ0, GZ1 = X0, X1, Z0, Z1; gw, gh = NW, NH; pa = .2; na = int(pa * RG)
_A, _B = np.meshgrid(_w['la'], _w['lo'], indexing='ij'); inv = LinearNDInterpolator(_w['q'].reshape(-1, 2), np.c_[_A.ravel(), _B.ravel()])
gx, gz = np.meshgrid(np.arange(X0, X1 + pa * 1.5, pa), np.arange(Z0, Z1 + pa * 1.5, pa)); q = inv(np.c_[gx.ravel(), gz.ravel()]); q[np.isnan(q)] = -999
o = np.c_[(q[:, 1] - LO0) / (LO1 - LO0) * IW, (LA1 - q[:, 0]) / (LA1 - LA0) * IH].reshape(gx.shape + (2,)).astype(np.float32); off = na // 2
mapx, mapy = [cv2.resize(o[..., k], None, fx=na, fy=na, interpolation=cv2.INTER_LINEAR)[off:off + gh, off:off + gw] for k in (0, 1)]
OR = cv2.remap(IM, mapx, mapy, cv2.INTER_LINEAR, borderValue=(0, 0, 0))
gCAL, gACE, gPLA, gAGU = CAL, ACE, PLA, AGU; gTIE = (masc('tierra') | masc('verde') | masc('verde_paseo')) > 0
hay = OR.sum(2) > 0; B, G, R = [cv2.GaussianBlur(OR, (0, 0), 1.)[..., k].astype(np.int16) for k in range(3)]; LUM = (R + G + B) / 3; EXG = 2 * G - R - B
VEG = (EXG > 14) & (G >= R - 4); ARB = VEG & (LUM < 93) & (EXG > 13); ARB = cv2.morphologyEx(ARB.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
gR = RAS; CASA = (RAS == 2) | ((EDJ > 0) & (RAS == 0)); libre = gTIE & (CAL == 0) & (ACE == 0) & (PLA == 0) & ~CASA
DT = lambda m: cv2.distanceTransform((m == 0).astype(np.uint8), cv2.DIST_L2, 5) / RG
dcasa = DT(CASA); dplaya = DT(PLA > 0); dcal = DT(CAL > 0); XXg, ZZg = np.meshgrid(X0 + (np.arange(gw) + .5) / RG, Z0 + (np.arange(gh) + .5) / RG)
JUEGO = (GY > -8) | (CAL > 0) | (PLA > 0); JUEGO = cv2.morphologyEx(JUEGO.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
nl, lb = cv2.connectedComponents((~JUEGO).astype(np.uint8)); gr_ = np.bincount(lb.ravel()); gr_[0] = 0; MAR = np.isin(lb, np.nonzero(gr_ > 40000)[0]); dmar = DT(MAR); dtierra = DT(~MAR)
# ---- roca de la costa: lo pardo sin verde junto al mar, y las lajas que asoman del agua (el mar brilla en gris: ahí R - B es casi 0)
playas = np.zeros((NH, NW), np.uint8)
for w in OSM:
    if w['t'].get('natural') == 'beach': cv2.fillPoly(playas, [pts(wl(w['p']))], 1, shift=2)
AR_ = cv2.dilate(playas, np.ones((3, 3), np.uint8)) & (LUM > 150) | PLA
pard = (R - B > 7) & (LUM > 48) & (LUM < 200) & (EXG < 12)
laja = (R - B > -9) & (LUM > 60) & (LUM < 178) & (EXG < 12) & (ZZg > 94.6) & (ZZg < 126.6)
RM = (pard | laja) & MAR & (dtierra < 1.7) | pard & ~MAR & (dmar < .34) & gTIE & (dcasa > .05)
oscE = MAR & (dtierra < .13); RM |= oscE                             # siempre algo de pie de roca pegado a tierra: tapa el muro vertical
RM &= (AR_ == 0) & (cv2.dilate(CAL, np.ones((5, 5), np.uint8)) == 0)
PLd = DT(PLA > 0); RM &= ~(MAR & (PLd < .3) & ~pard)                    # delante de la arena, solo la roca que se ve
RM &= (ZZg > 91.2) & ~((XXg > -8.9) & (ZZg < 93.5)) & ~((XXg < -26) & (ZZg > 136)) & ~((XXg < -33.2) & (ZZg < 133.6)) & (XXg < -8)
RM = cv2.morphologyEx(RM.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); RM = cv2.morphologyEx(RM, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n_, l_, st_, _ = cv2.connectedComponentsWithStats(RM); RM = (st_[:, 4] > 60)[l_] & (l_ > 0)
print('roca u²', RM.sum() / RES ** 2)
# ---- suelo: césped (R) junto a las casas, prado (G) lejos, pavimento (B) en patios grises
cod = np.zeros((gh, gw), np.uint8)
cod[libre] = np.where(VEG, np.where(dcasa < .2, 1, 2), np.where(dcasa < .11, 3, 2))[libre]; cod[libre & ~hay] = 2
gris = (np.abs(R - B) < 16) & (LUM > 118) & ~VEG; cod[libre & gris & (dcasa < .3)] = 3
for k in (1, 2, 3): cod_k = cv2.medianBlur((cod == k).astype(np.uint8) * 255, 7); cod[(cod_k > 127) & libre] = k
cod[RM & gTIE] = 0
c4 = np.stack([(cod == k).astype(np.float32) for k in (1, 2, 3)], -1)
def suave(x0, z0, x1, z1, rp):                                       # recorte del suelo clasificado a rp px por unidad
    q = c4[int((z0 - Z0) * RG):int((z1 - Z0) * RG), int((x0 - X0) * RG):int((x1 - X0) * RG)]; return cv2.resize(q, (int(round((x1 - x0) * rp)), int(round((z1 - z0) * rp))), interpolation=cv2.INTER_AREA)
# ---- piscinas (cian de la ortofoto)
HSV = cv2.cvtColor(OR, cv2.COLOR_BGR2HSV); PIS = ((HSV[..., 0] > 88) & (HSV[..., 0] < 108) & (HSV[..., 1] > 52) & (HSV[..., 2] > 130)).astype(np.uint8); PIS[~(libre & (gR == 3))] = 0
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
    if ZONA.contains(Point(*c)): pistas.append(rect(P) + [w['t'].get('sport', 'multi').split(';')[0], 0])
print('pistas', [(p[0], p[1], p[4], p[5], p[6]) for p in pistas])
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
NOP80 = NOPLANTA; duenio[bloq | (dd > .24) | RM] = 0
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
# ---- árboles donde la ortofoto los tiene (en Coruxo, x > -8.6 y z < 99.6, ya están los de coruxo_detalle.json)
yaCx = (XXg > -8.6) & (ZZg < 99.6)
ok = ARB & libre & (NOPLANTA == 0) & (dcasa > .032) & (dcal > .035) & ~yaCx & ~RM; nc, lc, sc, _ = cv2.connectedComponentsWithStats((ARB & libre).astype(np.uint8)); grande = sc[lc, 4] > .9 * RG ** 2; dcopa = cv2.distanceTransform(ARB.astype(np.uint8), cv2.DIST_L2, 5) / RG
jj, ii = np.nonzero(ok); arboles, arbustos = [], []; cel = {}
for k in rng.permutation(len(jj)):
    j, i = jj[k], ii[k]; x, z = GX0 + (i + .5) / RG, GZ0 + (j + .5) / RG; g = bool(grande[j, i]); dentro_ = RAS[j, i] > 0; s = (.1 if g else .066) * (1 if dentro_ else 2.); key = (int(x / .09), int(z / .09)); v = [q for a in (-1, 0, 1) for b in (-1, 0, 1) for q in cel.get((key[0] + a, key[1] + b), ())]
    if any((x - a) ** 2 + (z - b) ** 2 < s * s for a, b in v): continue
    dc = float(dcopa[j, i])
    if dc < .02 and rng.random() < .5: arbustos.append([R4(x), R4(z), R4(ys(x, z)), R4(rng.uniform(.009, .017)), int(rng.choice([0, 1, 1, 2, 3, 4, 5]))]); cel.setdefault(key, []).append((x, z)); continue
    cel.setdefault(key, []).append((x, z)); r = min(.052, max(.022, dc * 1.2)) * rng.uniform(.9, 1.15) if not g else rng.uniform(.036, .056); h = r * rng.uniform(2.6, 3.4) if not g else rng.uniform(.13, .21)
    arboles.append([R4(x), R4(z), R4(ys(x, z)), R4(r), R4(h), int(rng.integers(0, 10)), int(rng.random() < (.45 if g else .75))])
print('árboles', len(arboles), 'arbustos', len(arbustos))
# ---- la carretera de la costa (PO-325: Avenida de Ricardo Mella y Estrada Pola Vía): eje sobre la calzada del juego y lo que lleva a los lados
g_ = linemerge(unary_union([LineString(wl(w['p'])) for w in OSM if w['t'].get('ref') == 'PO-325' and w['t'].get('highway') == 'secondary' and w['t'].get('junction') != 'roundabout' and len(w['p']) > 1]))
G_ = [g for g in (g_.geoms if hasattr(g_, 'geoms') else [g_]) if g.length > .15 and g.centroid.y > 91.5 and g.centroid.y < 140 and g.centroid.x < 1.5]
dc_in = cv2.distanceTransform(CAL, cv2.DIST_L2, 5) / RES; dcal80, dcas80 = dcal, dcasa
FL = json.load(open(os.path.join(RAIZ, 'baiona_inst.json')))['farolas'] + json.load(open(os.path.join(RAIZ, 'samil_inst.json')))['farolas']; tf = cKDTree(np.array(FL)[:, :2])
def en_(m, x, z): j, i = pix(x, z); return m[j, i] if 0 <= j < NH and 0 <= i < NW else 0
def borde(x, z, nx, nz):
    """del eje hacia fuera: ancho de media calzada y final de la acera"""
    a = 0.
    while a < .5 and en_(CAL, x + nx * a, z + nz * a): a += .008
    b = a
    while b < a + .12 and en_(ACE, x + nx * b, z + nz * b): b += .008
    return a, b
vis = np.zeros((NH, NW), bool); bar, bio, far, post, cab, sen, senal = [], [], [], [], [], [], []; muestras = []
NIG = 125.2                                                          # de la glorieta de Prado al sur, concello de Nigrán: barandilla y bionda azules
LIM = float(wl([[42.1648, -8.8126]])[0][1]); print('límite Vigo-Nigrán z', LIM)
for g in G_:
    n = max(2, int(g.length / .05)); P = np.array([[g.interpolate(k / n, normalized=True).x, g.interpolate(k / n, normalized=True).y] for k in range(n + 1)])
    for lado in (1, -1):
        run = []; rb = []; rs = []; uf = .2; up = .1; ant = None; u = 0
        for k in range(1, n):
            t = P[k + 1] - P[k - 1]; t = t / (np.hypot(*t) or 1); nx, nz = -t[1] * lado, t[0] * lado; x, z = P[k]; u += np.hypot(*(P[k] - P[k - 1]))
            if not en_(CAL, x, z): run = run and bar.append(run) or []; continue
            a, b = borde(x, z, nx, nz); mar = nx < 0; ex, ez = x + nx * (b + .012), z + nz * (b + .012); ok = a < .3 and not en_(CAL, ex, ez) and en_(dcas80, ex, ez) > .03 and en_(dcal80, ex, ez) > .004
            y0 = suelo(ex, ez); yc = en_(GY, x + nx * max(0, a - .02), z + nz * max(0, a - .02)); lej = suelo(x + nx * (b + .3), z + nz * (b + .3)); libre_ = en_(dcas80, x + nx * (b + .1), z + nz * (b + .1)) > .06
            ys0 = max(y0 or 0, yc if yc > -8 else 0)
            q = [R4(ex), R4(ez), R4(ys0)]; cae = lej is not None and lej < ys0 - .012
            if lado == 1: muestras.append([x, z, a, b])
            if ok and mar and z > LIM and libre_ and (cae or z > 126.5 and z < 131.5): run.append(q)
            else:
                if len(run) > 7: bar.append([c for q_ in run for c in q_])
                run = []
            if ok and z < LIM and libre_ and cae: rb.append(q)
            else:
                if len(rb) > 9: bio.append([c for q_ in rb for c in q_])
                rb = []
            if ok and mar and z < LIM and en_(dcas80, x + nx * (b + .05), z + nz * (b + .05)) > .03: rs.append([R4(x + nx * (b + .006)), R4(z + nz * (b + .006)), R4(x + nx * (b + .034)), R4(z + nz * (b + .034)), R4(ys(x + nx * (b + .006), z + nz * (b + .006))), R4(ys(x + nx * (b + .034), z + nz * (b + .034)))])
            else:
                if len(rs) > 5: sen.append(rs)
                rs = []
            if mar and ok and u - uf > .42:
                fx, fz = x + nx * (b + .004), z + nz * (b + .004)
                if tf.query([fx, fz])[0] > .2: far.append([R4(fx), R4(fz), R4(ys(fx, fz)), R4(math.atan2(-nz, -nx)), int(z > LIM)])
                uf = u
            if not mar and ok and u - up > .5:
                px, pz = x + nx * (b + .03), z + nz * (b + .03)
                if en_(dcas80, px, pz) > .02 and not en_(CAL, px, pz):
                    post.append([R3(px), R3(pz), R4(ys(px, pz)), round(math.atan2(t[1], t[0]), 2), 1])
                    if ant is not None and math.hypot(post[ant][0] - px, post[ant][1] - pz) < .8: cab.append([ant, len(post) - 1])
                    ant = len(post) - 1; up = u
        for r_, L_, m_ in ((run, bar, 7), (rb, bio, 9)):
            if len(r_) > m_: L_.append([c for q_ in r_ for c in q_])
        if len(rs) > 5: sen.append(rs)
mu = np.array(muestras); print('PO-325', sum(g.length for g in G_), 'media calzada', np.median(mu[:, 2]), 'acera', np.median(mu[:, 3] - mu[:, 2]), 'azul', len(bar), sum(len(q) for q in bar) / 60, 'bionda', len(bio), 'farolas', len(far), 'postes', len(post), 'senda', len(sen))
# firme nuevo de la carretera: cinta centrada en la calzada, por encima de la vieja (que tenía pliegues y picos en los empalmes)
GCr = alturas(('calzada',), X0, Z0, NW, NH, RES); via = []
for g in G_:
    n = max(4, int(g.length / .05)); P = np.array([[g.interpolate(k / n, normalized=True).x, g.interpolate(k / n, normalized=True).y] for k in range(n + 1)]); A = np.full((n + 1, 2), np.nan); t = np.gradient(P, axis=0); t /= np.maximum(np.hypot(*t.T), 1e-9)[:, None]; Nn = np.c_[-t[:, 1], t[:, 0]]
    for k in range(n + 1):
        if en_(CAL, *P[k]): A[k] = [borde(*P[k], *(Nn[k] * s_))[0] for s_ in (1, -1)]
    buenos = np.isfinite(A[:, 0]) & (A.max(1) < .24)
    if buenos.sum() < 4: continue
    ks = np.arange(n + 1); f_ = lambda v: ndi.gaussian_filter1d(ndi.median_filter(np.interp(ks, ks[buenos], v[buenos]), 9, mode='nearest'), 3, mode='nearest')
    P = P + Nn * f_((A[:, 0] - A[:, 1]) / 2)[:, None]; hw = np.clip(f_(A.sum(1) / 2) - .006, .07, .17); Ys = []
    for o_ in (-1, -.5, 0, .5, 1):
        q = P + Nn * (hw * o_ * .97)[:, None]; v = np.array([en_(GCr, *p) for p in q], float); Ys.append(v)
    Ys = np.array(Ys); Ys[Ys < -8] = np.nan; c0 = np.nanmedian(Ys, 0); c0 = np.interp(ks, ks[np.isfinite(c0)], c0[np.isfinite(c0)]); c0 = ndi.median_filter(c0, 11, mode='nearest'); Ys = np.where(np.isfinite(Ys), Ys, c0); Ys = np.where(np.abs(Ys - c0) > .06, c0, Ys); Ys = np.vstack([Ys[0], np.maximum(Ys[2], np.maximum((Ys[1] + Ys[3]) / 2, (Ys[0] + Ys[4]) / 2)), Ys[4]]); m_ = ndi.gaussian_filter1d(ndi.maximum_filter1d(Ys, 5, mode='nearest'), 3, axis=1, mode='nearest'); m_ = ndi.gaussian_filter1d(np.maximum(m_, Ys), 1.5, axis=1, mode='nearest') + .0035
    via.append([c for k in range(n + 1) for c in (R4(P[k, 0]), R4(P[k, 1]), R4(hw[k]), R4(m_[0, k]), R4(m_[1, k]), R4(m_[2, k]))]); print('firme', n, 'ancho', hw.mean().round(3), 'sobra media', (m_ - Ys).mean().round(4), 'máx', (m_ - Ys).max().round(3))
# carteles junto a la carretera, en el borde derecho del que llega
tm = cKDTree(mu[:, :2])
def cartel(lat, lon, haz, *tx):
    """haz: +1 el que va hacia el sur (Nigrán), -1 hacia el norte"""
    p = wl([[lat, lon]])[0]; k = tm.query(p)[1]; k2 = min(len(mu) - 2, max(1, k)); t = mu[k2 + 1, :2] - mu[k2 - 1, :2]; t = t / (np.hypot(*t) or 1); t = t if t[1] * haz > 0 else -t; nx, nz = -t[1], t[0]
    x, z = mu[k, :2]; a, b = borde(x, z, nx, nz); ex, ez = x + nx * (b + .02), z + nz * (b + .02)
    if en_(CAL, ex, ez) or en_(dcas80, ex, ez) < .015: print('cartel sin sitio', tx); return
    senal.append([R4(ex), R4(ez), R4(ys(ex, ez)), R4(math.atan2(-t[1], -t[0])), *tx])
for q in ((42.1872, -8.8060, 1, 'v', 'OIA', 'Vigo'), (42.1722, -8.8122, 1, 'v', 'SAIÁNS', 'Vigo'), (42.1640, -8.8131, 1, 'v', 'NIGRÁN', 'Priegue'), (42.1596, -8.8158, 1, 'v', 'PRADO', 'Nigrán'), (42.1553, -8.8199, 1, 'v', 'PATOS', 'Nigrán'),
          (42.1655, -8.8129, -1, 'v', 'VIGO', 'Saiáns'), (42.1760, -8.8070, -1, 'v', 'OIA', 'Vigo'), (42.1866, -8.8061, -1, 'v', 'CANIDO', 'Vigo'),
          (42.1845, -8.8068, 1, 'p', 'Cabo Estai', 'Campo da Pirucha'), (42.1744, -8.8098, 1, 'p', 'Praia do Fortiñón', ''), (42.1684, -8.8135, 1, 'p', 'Praia do Portiño', ''), (42.1613, -8.8147, 1, 'p', 'Praia de Prado', 'Praia de Patos'),
          (42.1622, -8.8144, 1, 'k', 'PO-325', '8'), (42.1700, -8.8131, 1, 'k', 'PO-325', '7'), (42.1782, -8.8067, 1, 'k', 'PO-325', '6')): cartel(*q)
print('carteles', len(senal))
# ---- glorietas de la carretera: isla con bordillo, arbustos y palmeras, donde el tráfico del juego deja sitio
TV = json.load(open(os.path.join(RAIZ, 'vigo_trafico.json'))); tp = []
for t in TV:
    p = np.array(t['p'], float)
    if p[:, 0].max() < X0 or p[:, 0].min() > X1 or p[:, 1].max() < Z0 or p[:, 1].min() > Z1: continue
    for a, b in zip(p[:-1], p[1:]): n = max(1, int(np.hypot(*(b - a)) / .02)); tp += [a + (b - a) * f for f in np.linspace(0, 1, n + 1)]
tp = cKDTree(np.array(tp)); rot = []; rv = [w for w in OSM if w['t'].get('junction') in ('roundabout', 'circular') and w['t'].get('highway') in ('secondary', 'primary', 'tertiary', 'residential', 'unclassified')]
gl = linemerge([LineString(wl(w['p'])) for w in rv]) if rv else None
for g in (gl.geoms if hasattr(gl, 'geoms') else [gl] if gl is not None else []):
    if not ZONA.contains(g.centroid): continue
    c = np.array(g.envelope.centroid.coords[0]); r = np.median(np.hypot(*(np.array(g.coords) - c).T)); d = tp.query(c)[0]; ri = min(r - .05, d - .045); print('glorieta', c.round(2), 'r', round(r, 3), 'tráfico a', round(d, 3), 'calzada', dc_in[pix(*c)])
    if ri > .035: rot.append([R4(c[0]), R4(c[1]), R4(max([en_(GC, c[0] + u * .03, c[1] + v * .03) for u in (-1, 0, 1) for v in (-1, 0, 1)] + [ys(*c)])), R4(ri)])
print('islas', rot)
# ---- lámina de roca: malla de celdas de 0,036 con relieve de estratos; bajo el agua o bajo la tierra por los bordes
def ruido(e, s): q = ndi.gaussian_filter(np.random.default_rng(s).random((NH // 2, NW // 2)).astype(np.float32), e / 2, mode='wrap'); q = (q - q.min()) / np.ptp(q); return cv2.resize(q, (NW, NH))
ker = np.zeros((51, 51), np.float32); cv2.line(ker, (18, 0), (32, 50), 1, 2); ker /= ker.sum(); N3 = cv2.filter2D(np.random.default_rng(8).random((NH, NW)).astype(np.float32), -1, ker); N3 = (N3 - N3.min()) / np.ptp(N3); N1, N2 = ruido(9, 5), ruido(3., 6)
ej = cv2.GaussianBlur(DT(~RM), (0, 0), 1.5); ram = np.clip(ej / .11, 0, 1); ii_ = ndi.distance_transform_edt(GY < -8, return_distances=False, return_indices=True); SU = cv2.GaussianBlur(GY[tuple(ii_)], (0, 0), 3)
cerca = np.clip(1 - dtierra / .22, 0, 1) ** 1.4                        # pegado a tierra sube hasta el borde del terreno
HM = -.07 + .085 * ram + .10 * (N3 - .42) * ram + .035 * (N2 - .5) * ram + cerca * np.clip(SU, 0, .4) * .92; HT = SU - .014 + .024 * ram + .055 * np.clip(N3 - .42, 0, 1) * ram + .02 * (N2 - .5) * ram
HR = np.where(MAR, HM, HT); HR = cv2.GaussianBlur(HR.astype(np.float32), (0, 0), 1.6); HR = np.where(CAL > 0, np.minimum(HR, SU - .03), HR)
c_ = .036; mx, mz = int((X1 - X0) / c_), int((Z1 - Z0) / c_); cub = cv2.resize(cv2.dilate(RM.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (mx, mz), interpolation=cv2.INTER_AREA) > .15
vid = {}; rv_, ri_ = [], []; jr = np.random.default_rng(4).uniform(-.011, .011, (mz + 1, mx + 1, 2))
def vtx(i, j):
    k = (i, j)
    if k not in vid: x, z = X0 + i * c_ + jr[j, i, 0], Z0 + j * c_ + jr[j, i, 1]; vid[k] = len(vid); a, b = pix(x, z); rv_.extend([R3(x), R3(z), R4(HR[min(NH - 1, max(0, a)), min(NW - 1, max(0, b))])])
    return vid[k]
for j, i in zip(*np.nonzero(cub)):
    a, b, c, d = vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1); ri_.extend([a, d, b, b, d, c] if (i + j) % 2 else [a, d, c, a, c, b])
bol = []; cel = {}; pj, pi_ = np.nonzero(RM | (cv2.dilate(RM.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & MAR); rc = np.random.default_rng(21)
for k in rc.permutation(len(pj))[:60000]:
    x, z = X0 + (pi_[k] + .5) / RES, Z0 + (pj[k] + .5) / RES; s = float(rc.choice([.011, .017, .027, .042, .06], p=[.42, .33, .17, .06, .02])); a, b = int(x // .12), int(z // .12)
    if any(math.hypot(x - u, z - v) < (s + q) * 1.3 for p_ in (-1, 0, 1) for q_ in (-1, 0, 1) for u, v, q in cel.get((a + p_, b + q_), ())): continue
    if en_(CAL, x, z) or en_(ACE, x, z) or en_(dcasa, x, z) < .04 or (not RM[pj[k], pi_[k]] and s < .027): continue
    cel.setdefault((a, b), []).append((x, z, s)); bol.append([R3(x), R3(z), R4(HR[pj[k], pi_[k]] if RM[pj[k], pi_[k]] else -.055), R3(s), round(float(rc.uniform(.45, .95)), 2), round(float(rc.uniform(0, 6.28)), 2)])
    if len(bol) >= 4200: break
print('roca', len(ri_) // 3, 'tri; bolos', len(bol)); RAS[RM & MAR & (HR > -.03) & (RAS != 1) & (RAS != 2)] = 6
# ---- sendas de OSM por la costa y los prados
senda = []; gtrk = np.zeros((NH, NW), np.uint8)
for w in OSM:
    if w['t'].get('highway') not in ('footway', 'path', 'track') or w['t'].get('footway') in ('crossing', 'sidewalk') or len(w['p']) < 2: continue
    P = wl(w['p']); Q = [P[0]]
    for a, b in zip(P[:-1], P[1:]): n = max(1, int(np.hypot(*(b - a)) / .035)); Q += [a + (b - a) * t for t in np.linspace(0, 1, n + 1)[1:]]
    seg = []
    for x, z in Q + [np.array([999., 999.])]:
        v = X0 < x < X1 and Z0 < z < Z1 - .1 and gTIE[pix(x, z)] and not CAL[pix(x, z)] and not PLA[pix(x, z)] and RAS[pix(x, z)] in (1, 3) and dcasa[pix(x, z)] > .015
        if v: seg.append([R4(x), R4(z), R4(max(ys(x, z), HR[pix(x, z)] if RM[pix(x, z)] else -9))]); continue
        if len(seg) > 3: senda.append([1 if w['t'].get('surface') == 'wood' else 0, [c for s in seg for c in s]]); cv2.polylines(gtrk, [pts(np.array(seg)[:, :2])], False, 1, 4, shift=2)
        seg = []
arboles = [q for q in arboles if not en_(gtrk, q[0], q[1])]; arbustos = [q for q in arbustos if not en_(gtrk, q[0], q[1])]; print('sendas', len(senda))
FR = cv2.dilate(gtrk, np.ones((3, 3), np.uint8)); lindes = [q for q in lindes if not en_(FR, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2)]
# ---- salida: los ficheros que se comparten
AB = lambda n: os.path.join(RAIZ, n); jl = lambda n: json.load(open(AB(n))); jd = lambda d, n: json.dump(d, open(AB(n), 'w'), separators=(',', ':'), ensure_ascii=False); emp = lambda n: subprocess.run([sys.executable, AB('fuente/herramientas/png_empaqueta.py'), AB(n + '.json'), AB(n + '_json.png')], check=True)
def dz_(x, z): return en_(RAS, x, z) > 0
def encasa(x, z): j, i = pix(x, z); return 0 <= j < NH and 0 <= i < NW and bool((RAS[max(0, j - 1):j + 2, max(0, i - 1):i + 2] == 2).any())
J = jl('baiona_jardin.json'); assert J['mascara'][1] == 134.0, 'baiona_jardin.json ya lleva esta pasada: parte del de antes'
RP = 25; S0 = np.array(Image.open(AB('baiona_suelo.png')).convert('RGB')); mx0, mz0, mw, mh = J['mascara']; NX1 = 6.0; W2, H2 = int((NX1 - mx0) * RP), int((mz0 - Z0) * RP) + S0.shape[0]
SUE = np.zeros((H2, W2, 3), np.uint8); SUE[int((mz0 - Z0) * RP):, :S0.shape[1]] = S0; q = suave(X0, Z0, X1, 138.6, RP); q = np.clip(q * 255, 0, 255).astype(np.uint8)
des = np.clip((X1 - (X0 + (np.arange(q.shape[1]) + .5) / RP)) / 2.2, 0, 1)[None, :, None] * 1.6 - cv2.resize(ruido(14, 3), (q.shape[1], q.shape[0]))[:, :, None] * .6; q = np.clip(q * np.clip(des, 0, 1), 0, 255).astype(np.uint8)
yy0 = 0; a_ = int((X0 - mx0) * RP); SUE[yy0:yy0 + q.shape[0], a_:a_ + q.shape[1]] = q; v_ = SUE[:int((mz0 - Z0) * RP), :a_]; v_[..., 1] = 235
J['mascara'] = [mx0, Z0, W2 / RP, H2 / RP]; Image.fromarray(SUE).save(AB('baiona_suelo.png'))
np0 = len(J['postes']); J['postes'] += post; J['cables'] += [[a + np0, b + np0] for a, b in cab]
J['muros'] = [m for m in J['muros'] if not dz_(m[1], m[2])] + muros; J['lindes'] = [m for m in J['lindes'] if not dz_(m[1], m[2])] + lindes
for k, v in (('arboles', arboles), ('arbustos', arbustos)): J[k] = [q for q in J[k] if not dz_(q[0], q[1])] + v
for k in ('palmeras', 'parras'): J[k] = [q for q in J[k] if not dz_(q[0], q[1])]
J['palmeras'] += [[R3(x + r * .45 * math.cos(a)), R3(z + r * .45 * math.sin(a)), R4(y + .006), .12] for x, z, y, r in rot for a in (.5, 2.6, 4.7)]
jd(J, 'baiona_jardin.json')
C = jl('coruxo_jardin.json')                                          # Canido: los cierres de las casas viejas, fuera (los postes se quedan: los cables van por índice)
for k in ('muros', 'lindes'): n = len(C[k]); C[k] = [m for m in C[k] if not dz_(m[1], m[2])]; print('coruxo', k, n, '->', len(C[k]))
for k in ('palmeras', 'arbustos', 'parras'): C[k] = [q for q in C[k] if not encasa(q[0], q[1])]
jd(C, 'coruxo_jardin.json'); K = jl('coruxo_detalle.json'); n = len(K['arb']); K['arb'] = [q for q in K['arb'] if not encasa(q[0], q[1])]; print('coruxo árboles', n, '->', len(K['arb']))
SC = np.array(Image.open(AB('coruxo_suelo.png')).convert('RGB')); cx0, cz0, cw, ch = K['mascara']; assert ch < 27.5; ZC = 103.0; S2 = np.zeros((int((ZC - cz0) * 20), SC.shape[1], 3), np.uint8); S2[:SC.shape[0]] = SC
q = np.clip(suave(cx0, 93.0, X1, ZC, 20) * 255, 0, 255).astype(np.uint8); wz = np.clip((93.0 + (np.arange(q.shape[0]) + .5) / 20 - 93.0) / 1.5, 0, 1)[:, None, None]; wx = np.clip((X1 - (cx0 + (np.arange(q.shape[1]) + .5) / 20)) / 1.5, 0, 1)[None, :, None]; w_ = wz * wx
v_ = S2[int((93 - cz0) * 20):int((ZC - cz0) * 20), :q.shape[1]]; v_[:] = (v_ * (1 - w_) + q * w_).astype(np.uint8); K['mascara'] = [cx0, cz0, cw, ZC - cz0]; Image.fromarray(S2).save(AB('coruxo_suelo.png')); jd(K, 'coruxo_detalle.json')
N = jl('nigran_detalle.json'); I = N['interior']
def enz_(x, z): j, i = pix(x, z); return 0 <= j < NH and 0 <= i < NW and bool(np.isin(RAS[max(0, j - 4):j + 5, max(0, i - 4):i + 5], (1, 2)).any())
for k in ('horreos', 'cruceiros', 'vinas'): n = len(I[k]); I[k] = [q for q in I[k] if not enz_(q[0], q[1])]; print(k, n, '->', len(I[k]))
jd(N, 'nigran_detalle.json')
for z_ in ('baiona', 'samil'):
    I_ = jl(z_ + '_inst.json'); n = len(I_['arboles']); I_['arboles'] = [a for a in I_['arboles'] if not (encasa(a[0], a[1]) or (en_(RM, a[0], a[1]) and a[1] < 138) or en_(gtrk, a[0], a[1]))]; print('árboles viejos', z_, n, '->', len(I_['arboles'])); jd(I_, z_ + '_inst.json'); emp(z_ + '_inst')
rle = []
for f_ in RAS.astype(int): ch_ = np.flatnonzero(np.diff(np.r_[-1, f_, -1]) != 0); rle.append([int(v) for a, b in zip(ch_[:-1], ch_[1:]) for v in (f_[a], b - a)])
OUT = {'caja': [X0, Z0, X1, Z1], 'fh': FH, 'zona': 'mascara', 'calles': 'juego', 'paleta': 'panxon', 'yt': .02, 'ed': edif, 'ca': [], 'pz': [], 'pisc': pisc, 'pistas': pistas, 'parq': parq, 'barron': [], 'senda': senda, 'baja': [c for (x, z), y in baja.items() for c in (x, z, y)],
       'costa': {'via': via, 'azul': bar, 'bionda': bio, 'far': far, 'senda': sen, 'senal': senal, 'rot': rot, 'roc': {'v': rv_, 'i': ri_}, 'bol': bol}, 'ras': {'res': RES, 'nx': NW, 'nz': NH, 'rle': rle}}
s = json.dumps(OUT, separators=(',', ':'), ensure_ascii=False); open(AB('canido_nucleo.json'), 'w').write(s); print('canido_nucleo.json', len(s) // 1024, 'KB', {k: len(json.dumps(v)) // 1024 for k, v in OUT.items()})
# plano de comprobación
v = (OR * .55).astype(np.uint8); v[cod == 1] = (70, 170, 80); v[cod == 2] = (60, 130, 90); v[cod == 3] = (150, 150, 150); v[CAL > 0] = (50, 50, 50); v[PLA > 0] = (170, 230, 240); v[RM] = (110, 125, 140)
for d_, e_ in zip(DAT, edif): cv2.fillPoly(v, [pts(np.array(e_[5]).reshape(-1, 2))], [(200, 200, 200), (40, 90, 220), (90, 60, 60), (30, 30, 200)][e_[9]], shift=2)
PP = lambda x, z: (int((x - X0) * RG), int((z - Z0) * RG))
for a in arboles: cv2.circle(v, PP(a[0], a[1]), max(1, int(a[3] * RG)), (20, 90, 20), -1)
for m in muros: cv2.polylines(v, [pts(np.array(m[1:]).reshape(-1, 3)[:, :2])], False, (255, 255, 255), 1, shift=2)
for m in lindes: cv2.line(v, PP(m[1], m[2]), PP(m[4], m[5]), (0, 60, 0) if m[0] else (130, 130, 160), 1)
for q in pisc: cv2.circle(v, PP(q[0], q[1]), 3, (255, 200, 0), -1)
for s_ in senda: cv2.polylines(v, [pts(np.array(s_[1]).reshape(-1, 3)[:, :2])], False, (0, 200, 255), 1, shift=2)
for L_, c in ((bar, (255, 80, 0)), (bio, (230, 230, 230))):
    for b in L_: cv2.polylines(v, [pts(np.array(b).reshape(-1, 3)[:, :2])], False, c, 2, shift=2)
for f in far: cv2.circle(v, PP(f[0], f[1]), 3, (0, 255, 255), -1)
for f in senal: cv2.circle(v, PP(f[0], f[1]), 5, (255, 0, 255), -1)
cv2.imwrite('/tmp/plano.png', v)
