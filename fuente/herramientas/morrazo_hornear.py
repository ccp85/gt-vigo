# Cangas y Moaña con detalle (O Morrazo): hornea cangas_detalle.json y moana_detalle.json para morrazo.js.
# Referencias: Google Earth, Street View y fotos (solo como referencia; todo lo que sale en el juego es geometría propia).
#  · Cangas: la Colexiata de Santiago (s. XVI, en lugar del bloque del catastro) con la Fonte do Cabalo delante,
#    el paseo de Rodeira (muro sobre la arena, farolas, bancos y palmeras), norays y gamelas en el porto.
#  · Moaña: la igrexa románica de San Martiño (s. XII) en un hueco libre al oeste del centro, el paseo de O Con y el
#    de A Xunqueira, norays y gamelas en el porto.
#  · En las dos: hórreos junto a las casas del rural y cruceiros en los cruces de camino.
# uso:
#   1) glb de cada zona a partir de <zona>_glb_*.png (ver nigran_hornear.py)
#   2) node bouzas_glbtris.mjs cangas.glb cangas_tris.json tierra,verde,verde_paseo,playa,roca,calzada,aceras,edificios,muro_costa,muelles,agua,zocalo,barcos,piezas
#      node bouzas_glbtris.mjs moana.glb moana_tris.json tierra,verde,verde_paseo,playa,roca,calzada,aceras,edificios,muro_costa,muelles,agua_0001,zocalo,barcos,piezas
#   3) python3 morrazo_hornear.py cangas cangas_tris.json RAIZ_DEL_REPO   (y lo mismo con moana; necesita numpy, scipy y shapely)
#      Lee <zona>_jardin.json del repo para no poner hórreos encima de los árboles de las parcelas.
import json, sys, math, os
import numpy as np
from scipy import ndimage
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
ZONA, TRIS, RAIZ = sys.argv[1], sys.argv[2], sys.argv[3]
CFGS = {
    'cangas': dict(rect=(-9.5, 63.5, -38.0, 8.5),
                   iglesia=dict(tipo='colexiata', p=(17.27, -15.77)),
                   paseos=[dict(rect=(24.4, 36.6, -14.2, -11.5), borde='playa')],
                   porto=(14.6, 25.0, -13.6, -4.5), gamelas=26,
                   horreos=120, cruceiros=16,
                   destinos=[('⛪ Colexiata de Santiago (Cangas)', 'iglesia'), ('🏖️ Praia de Rodeira (Cangas)', 'paseo0'), ('⚓ Porto de Cangas', 'porto')]),
    'moana': dict(rect=(63.5, 132.0, -64.0, -23.4),
                  iglesia=dict(tipo='romanica', p=(64.9, -29.4)),
                  paseos=[dict(rect=(65.6, 71.6, -25.6, -23.6), borde='playa'), dict(rect=(74.6, 77.4, -38.4, -32.6), borde='mar')],
                  porto=(69.5, 79.0, -33.0, -24.0), gamelas=22,
                  horreos=90, cruceiros=12,
                  destinos=[('⛪ Igrexa de San Martiño (Moaña)', 'iglesia'), ('🏖️ Praia de O Con (Moaña)', 'paseo0'), ('⚓ Porto de Moaña', 'porto')]),
}
CF = CFGS[ZONA]
X0, X1, Z0, Z1 = CF['rect']; RES = 25                           # 25 px por unidad (1 u ≈ 78 m → píxel ≈ 3 m)
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
ORDER = ['agua', 'tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muro_costa', 'muelles', 'zocalo', 'aceras', 'calzada', 'edificios', 'barcos', 'piezas']
CID = {n: i + 1 for i, n in enumerate(ORDER)}
T = json.load(open(TRIS))
if 'agua_0001' in T: T['agua'] = T.pop('agua_0001')
Y = np.full((H, W), -9.0, np.float32); C = np.zeros((H, W), np.uint8)
for nm in ORDER:
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    if not len(t): continue
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(W - 1, int(np.ceil(px.max())))
        j0, j1 = max(0, int(np.floor(pz.min()))), min(H - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5)
        (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den; c = 1 - a - b
        ins = (a >= -1e-6) & (b >= -1e-6) & (c >= -1e-6)
        if not ins.any(): continue
        y = a * tri[0, 1] + b * tri[1, 1] + c * tri[2, 1]
        sub = Y[j0:j1 + 1, i0:i1 + 1]; sc = C[j0:j1 + 1, i0:i1 + 1]
        u = ins & (y >= sub - .002); sub[u] = y[u]; sc[u] = CID[nm]
XX, ZZ = np.meshgrid(X0 + (np.arange(W) + .5) / RES, Z0 + (np.arange(H) + .5) / RES)
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def dentro(j, i): return 0 <= j < H and 0 <= i < W
MAR = (C == 0) | (C == CID['agua']) | (C == CID['barcos'])
TIERRA = ~MAR
PLAYA = C == CID['playa']
CAL = C == CID['calzada']
ED = C == CID['edificios']
OCU = CAL | ED | (C == CID['aceras']) | MAR | PLAYA | (C == CID['muelles']) | (C == CID['muro_costa'])
dcal = ndimage.distance_transform_edt(~CAL) / RES
docu = ndimage.distance_transform_edt(~OCU) / RES
DED = ndimage.distance_transform_edt(~ED) / RES
BAR = (C == CID['barcos']) | (C == CID['piezas']); dbar = ndimage.distance_transform_edt(~BAR) / RES
dtie = ndimage.distance_transform_edt(MAR) / RES
gz2, gx2 = np.gradient(np.where(Y > -5, Y, 0), 1 / RES); PEND = np.hypot(gx2, gz2)
rs = [5151]
def rn():
    rs[0] = (rs[0] * 16807) % 2147483647; return rs[0] / 2147483647
R4 = lambda v: round(float(v), 4)
def media(x, z, r=.02):
    j, i = pix(x, z); k = max(1, int(r * RES)); sl = (slice(max(0, j - k), j + k + 1), slice(max(0, i - k), i + k + 1))
    s = Y[sl][~MAR[sl] & (Y[sl] > -5)]
    return float(np.median(s)) if s.size else 0.0
OUT = {}
usados = []
# árboles de las parcelas (para no poner nada encima)
try:
    J = json.load(open(os.path.join(RAIZ, ZONA + '_jardin.json')))
    ARBP = np.array([[a[0], a[1]] for a in J['arboles']] + [[a[0], a[1]] for a in J['palmeras']])
except Exception as e:
    print('sin jardin', e); ARBP = np.zeros((0, 2)); J = None
from scipy.spatial import cKDTree
KT = cKDTree(ARBP) if len(ARBP) else None
def libre_arb(x, z, r):
    return KT is None or not KT.query_ball_point([x, z], r)
# ---------- 1) la iglesia ----------
IG = CF['iglesia']; px, pz = IG['p']
if IG['tipo'] == 'colexiata':
    # el bloque del catastro: unión de los triángulos de edificio que tocan el punto (y sus vecinos)
    t = np.array(T['edificios']).reshape(-1, 3, 3)
    cx, cz = t[:, :, 0].mean(1), t[:, :, 2].mean(1)
    near = t[np.hypot(cx - px, cz - pz) < .7]
    polys = [Polygon(q[:, [0, 2]]).buffer(.002) for q in near if Polygon(q[:, [0, 2]]).area > 1e-9]
    U = unary_union(polys)
    geoms = list(U.geoms) if hasattr(U, 'geoms') else [U]
    P = min(geoms, key=lambda g: g.distance(Point(px, pz)))
    R = P.minimum_rotated_rectangle; co = np.array(R.exterior.coords)[:4]
    e1, e2 = co[1] - co[0], co[2] - co[1]
    if np.hypot(*e1) < np.hypot(*e2): e1, e2 = e2, e1
    L_, W_ = np.hypot(*e1), np.hypot(*e2); cen = np.array(R.centroid.coords[0]); d = e1 / L_
    # fachada en el extremo del eje largo con más sitio libre delante (la plaza)
    def libre(p): j, i = pix(*p); return dentro(j, i) and not OCU[j, i]
    sc = []
    for s in (1, -1):
        n = sum(libre(cen + d * s * (L_ / 2 + .02 + k * .02) + np.array([-d[1], d[0]]) * v) for k in range(8) for v in (-.08, 0, .08))
        sc.append((n, s))
    s = max(sc)[1]; d = d * s
    ang = math.atan2(d[1], d[0])
    m_ = ndimage.binary_dilation(np.zeros_like(ED), iterations=0)
    yb = []
    for k in range(40):
        q = cen + d * (L_ / 2 + .03) + np.array([-d[1], d[0]]) * (rn() - .5) * W_
        j, i = pix(*q)
        if dentro(j, i) and not MAR[j, i] and Y[j, i] > -5 and not ED[j, i]: yb.append(Y[j, i])
    y0 = float(np.median(yb)) if yb else media(*cen)
    quita = [R4(v) for p in np.array(P.buffer(.004, join_style=2).simplify(.002).exterior.coords)[:-1] for v in p]
    OUT['iglesia'] = {'tipo': 'colexiata', 'x': R4(cen[0]), 'z': R4(cen[1]), 'y': R4(y0), 'a': R4(ang), 'l': R4(L_), 'w': R4(W_), 'quita': quita}
    # la Fonte do Cabalo en la plaza, delante de la fachada
    fx, fz = cen + d * (L_ / 2 + .09)
    OUT['fonte'] = [R4(fx), R4(fz), R4(media(fx, fz, .02)), R4(ang)]
    usados.append((cen[0], cen[1], max(L_, W_)))
    print('colexiata', OUT['iglesia']['x'], OUT['iglesia']['z'], 'l', R4(L_ * 78), 'm  w', R4(W_ * 78), 'm  y', R4(y0))
else:
    # románica en un hueco libre (ni calle ni casa, poco inclinado y con una calle cerca), mirando a la calle
    best = None; r = .2
    j0, i0 = pix(px, pz); k = int(2.5 * RES)
    for j in range(max(0, j0 - k), min(H, j0 + k + 1)):
        for i in range(max(0, i0 - k), min(W, i0 + k + 1)):
            if docu[j, i] < r or dcal[j, i] > r + .3 or PEND[j, i] > .5: continue
            dd = math.hypot(XX[j, i] - px, ZZ[j, i] - pz) + PEND[j, i] * .5
            if best is None or dd < best[0]: best = (dd, j, i)
    _, j, i = best; x, z = XX[j, i], ZZ[j, i]
    jj, ii = np.unravel_index(np.argmin(np.where(CAL, np.hypot(XX - x, ZZ - z), 1e9)), CAL.shape)
    ang = math.atan2(ZZ[jj, ii] - z, XX[jj, ii] - x)
    m_ = (np.hypot(XX - x, ZZ - z) < r * 1.2) & ~OCU
    y0 = float(np.median(Y[m_])) if m_.any() else float(Y[j, i])
    OUT['iglesia'] = {'tipo': 'romanica', 'x': R4(x), 'z': R4(z), 'y': R4(y0), 'a': R4(ang)}
    usados.append((x, z, r + .1))
    print('romanica', R4(x), R4(z), 'y', R4(y0), 'a', R4(ang))
    # la iglesia y su atrio ocupan un hueco donde las parcelas ya habían puesto árboles, muros o parras: se quitan de
    # <zona>_jardin.json (repetible: si se vuelve a hornear el jardín, hay que volver a pasar este script)
    if J is not None:
        RQ = .32; lejos = lambda p: math.hypot(p[0] - x, p[1] - z) > RQ
        antes = {k: len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'parras', 'muros', 'lindes')}
        for k in ('arboles', 'palmeras', 'arbustos', 'parras'): J[k] = [a for a in J.get(k, []) if lejos(a)]
        J['muros'] = [mu for mu in J['muros'] if all(lejos(mu[i:i + 2]) for i in range(1, len(mu), 3))]
        J['lindes'] = [l for l in J['lindes'] if lejos(l[1:3]) and lejos(l[4:6])]
        idx = [i for i, p in enumerate(J.get('postes', [])) if lejos(p)]; nuevo = {o: n for n, o in enumerate(idx)}
        if 'postes' in J:
            J['cables'] = [[nuevo[a], nuevo[b]] for a, b in J['cables'] if a in nuevo and b in nuevo]; J['postes'] = [J['postes'][i] for i in idx]
        print('quitado del jardín alrededor de la iglesia', {k: antes[k] - len(J.get(k, [])) for k in antes})
        open(os.path.join(RAIZ, ZONA + '_jardin.json'), 'w').write(json.dumps(J, separators=(',', ':')))
# ---------- 2) paseos marítimos: muro sobre la arena (o el mar), farolas, bancos y palmeras ----------
OUT['paseos'] = []
for ps in CF['paseos']:
    ax0, ax1, az0, az1 = ps['rect']
    BOR = PLAYA if ps['borde'] == 'playa' else MAR
    orilla = TIERRA & ~PLAYA & ndimage.binary_dilation(BOR, iterations=1) & (XX > ax0) & (XX < ax1) & (ZZ > az0) & (ZZ < az1)
    P = np.c_[XX[orilla], ZZ[orilla]]
    if len(P) < 10: print('paseo sin orilla', ps); continue
    cen = P.mean(0); _, _, vt = np.linalg.svd(P - cen); d = vt[0]
    if d[0] < 0: d = -d
    s = (P - cen) @ d; o = np.argsort(s); P, s = P[o], s[o]
    TR = []
    for k in np.arange(s.min(), s.max(), .02):
        m = (s >= k) & (s < k + .02)
        if m.sum(): TR.append(P[m].mean(0))
    TR = np.array(TR)
    tramos = [[TR[0]]]
    for p in TR[1:]:
        if np.hypot(*(p - tramos[-1][-1])) > .07: tramos.append([p])
        else: tramos[-1].append(p)
    MURO, FAR, BAN, PAL = [], [], [], []
    acum = 0
    for t in tramos:
        t = np.array(t)
        if len(t) < 4: continue
        t2 = t.copy()
        for _ in range(3): t2[1:-1] = (t2[:-2] + t2[1:-1] * 2 + t2[2:]) / 4
        # hacia tierra en cada punto: el lado sin arena ni mar
        def nrm_en(k):
            a, b = t2[max(0, k - 1)], t2[min(len(t2) - 1, k + 1)]; dd = (b - a) / max(1e-6, np.hypot(*(b - a))); n = np.array([-dd[1], dd[0]])
            jx, ix = pix(*(t2[k] + n * .04))
            if dentro(jx, ix) and (BOR[jx, ix] or MAR[jx, ix]): n = -n
            return dd, n
        lin = []
        for k, (x, z) in enumerate(t2):
            _, n = nrm_en(k); x, z = x + n[0] * .004, z + n[1] * .004
            lin += [R4(x), R4(z), R4(media(x, z, .012))]
        MURO.append(lin)
        for k in range(1, len(t2)):
            acum += np.hypot(*(t2[k] - t2[k - 1]))
            if acum > .26:
                acum = 0; x, z = t2[k]; dd, n = nrm_en(k)
                fx, fz = x + n[0] * .028, z + n[1] * .028; j, i = pix(fx, fz)
                if dentro(j, i) and not MAR[j, i] and not CAL[j, i] and not PLAYA[j, i]:
                    FAR.append([R4(fx), R4(fz), R4(media(fx, fz, .01))])
                    bx, bz = x - dd[0] * .13 + n[0] * .024, z - dd[1] * .13 + n[1] * .024; j, i = pix(bx, bz)
                    if dentro(j, i) and not MAR[j, i] and not CAL[j, i] and not PLAYA[j, i]:
                        BAN.append([R4(bx), R4(bz), R4(media(bx, bz, .01)), R4(math.atan2(-n[1], -n[0]))])
                    qx, qz = x - dd[0] * .065 + n[0] * .045, z - dd[1] * .065 + n[1] * .045; j, i = pix(qx, qz)
                    if dentro(j, i) and not MAR[j, i] and not CAL[j, i] and not PLAYA[j, i] and dcal[j, i] > .01:
                        PAL.append([R4(qx), R4(qz), R4(media(qx, qz, .01)), round(rn(), 2)])
    OUT['paseos'].append({'muro': MURO, 'farolas': FAR, 'bancos': BAN, 'palmeras': PAL})
    print('paseo', ps['rect'], 'tramos', len(MURO), 'farolas', len(FAR), 'bancos', len(BAN), 'palmeras', len(PAL))
# ---------- 3) porto: norays en el borde de los muelles y gamelas fondeadas en la dársena ----------
px0, px1, pz0, pz1 = CF['porto']
RP = (XX > px0) & (XX < px1) & (ZZ > pz0) & (ZZ < pz1)
MUE = (C == CID['muelles']) | (C == CID['muro_costa']) | ((C == CID['aceras']) & (dtie < .03)) | (C == CID['tierra'])
borde = MUE & RP & ndimage.binary_dilation(MAR & (dbar > .02), iterations=1)
NOR = []; ii = np.argwhere(borde); oc = []
for k in np.random.default_rng(3).permutation(len(ii)):
    j, i = ii[k]; x, z = XX[j, i], ZZ[j, i]
    if any((x - a) ** 2 + (z - b) ** 2 < .075 ** 2 for a, b in oc): continue
    oc.append((x, z)); NOR.append([R4(x), R4(z), R4(max(Y[j, i], .0))])
    if len(NOR) >= 70: break
OUT['norays'] = NOR
# dársena: agua abrigada cerca de tierra y lejos de los pantalanes con barcos
DAR = MAR & ~BAR & RP & (dtie > .05) & (dtie < .5) & (dbar > .07)
ii = np.argwhere(DAR); GAM = []; oc = []
for k in np.random.default_rng(7).permutation(len(ii)):
    j, i = ii[k]; x, z = XX[j, i], ZZ[j, i]
    if any((x - a) ** 2 + (z - b) ** 2 < .14 ** 2 for a, b in oc): continue
    oc.append((x, z)); GAM.append([R4(x), R4(z), int(rn() < .7 and 0 or 1), int(rn() * 8), R4(rn() * 6.283), round(rn(), 2)])
    if len(GAM) >= CF['gamelas']: break
OUT['gamelas'] = GAM
print('norays', len(NOR), 'gamelas', len(GAM))
# ---------- 4) hórreos junto a las casas del rural y cruceiros en los cruces ----------
dens = ndimage.uniform_filter(ED.astype(float), 25)
RUR = ~OCU & (DED > .05) & (DED < .3) & (dcal > .06) & (PEND < .5) & (dens < .12)
ii = np.argwhere(RUR); HOR = []; ocup = []
print('candidatos horreos', len(ii))
for _ in range(80000):
    if len(HOR) >= CF['horreos'] or not len(ii): break
    j, i = ii[int(rn() * len(ii))]; x, z = XX[j, i], ZZ[j, i]
    if any((x - a) ** 2 + (z - b) ** 2 < .8 ** 2 for a, b in ocup): continue
    if any(math.hypot(x - a, z - b) < rr + .2 for a, b, rr in usados): continue
    if not libre_arb(x, z, .06): continue
    ocup.append((x, z))
    gj = DED[min(H - 1, j + 1), i] - DED[max(0, j - 1), i]; gi = DED[j, min(W - 1, i + 1)] - DED[j, max(0, i - 1)]
    HOR.append([R4(x), R4(z), R4(Y[j, i]), R4(math.atan2(gj, gi) + math.pi / 2), round(rn(), 2)])
OUT['horreos'] = HOR
dens_c = ndimage.uniform_filter(CAL.astype(float), 7)
CR = ~OCU & (dcal > .04) & (dcal < .12) & (dens_c > .22) & (dens < .12)
ii = np.argwhere(CR); CRU = []; oc2 = []
for _ in range(40000):
    if len(CRU) >= CF['cruceiros'] or not len(ii): break
    j, i = ii[int(rn() * len(ii))]; x, z = XX[j, i], ZZ[j, i]
    if any((x - a) ** 2 + (z - b) ** 2 < 2.2 ** 2 for a, b in oc2): continue
    if any(math.hypot(x - a, z - b) < .15 for a, b, *_ in HOR): continue
    if not libre_arb(x, z, .04): continue
    oc2.append((x, z)); CRU.append([R4(x), R4(z), R4(Y[j, i]), R4(rn() * 6.28)])
OUT['cruceiros'] = CRU
print('horreos', len(HOR), 'cruceiros', len(CRU))
# ---------- 5) destinos del GPS ----------
DES = []
for nom, k in CF['destinos']:
    if k == 'iglesia': p = (OUT['iglesia']['x'], OUT['iglesia']['z'])
    elif k.startswith('paseo'):
        f = OUT['paseos'][int(k[5:])]['farolas']; p = tuple(f[len(f) // 2][:2])
    else: p = ((px0 + px1) / 2, (pz0 + pz1) / 2)
    # el punto de llegada en la calle más cercana
    j, i = pix(*p); jj, ii_ = np.unravel_index(np.argmin(np.where(CAL, np.hypot(XX - p[0], ZZ - p[1]), 1e9)), CAL.shape)
    DES.append([nom, R4(XX[jj, ii_]), R4(ZZ[jj, ii_])])
OUT['destinos'] = DES
s = json.dumps(OUT, separators=(',', ':'), ensure_ascii=False)
open(os.path.join(RAIZ, ZONA + '_detalle.json'), 'w', encoding='utf8').write(s)
print('destinos', DES); print('bytes', len(s))
