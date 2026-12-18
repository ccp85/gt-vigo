# Baiona, zona B1 (Casco Vello y frente marítimo), pasada de fachadas una a una y edificios singulares (baiona2.js).
# Añade a baiona2_detalle.json:
#  · 'pieles': una ficha por fachada que da a la calle (tramo, plantas y tipo), sacada de los muros del catastro de la zona:
#      tipo 1 = frente marítimo con galerías blancas (Avenida Elduayen / Joaquín Nogueira), 2 = frente marítimo de granito
#      con balcón corrido, 3 = casco de granito con balcones de forja (Ventura Misa, Laureano Salgado...), 4 = casco encalado
#      con recercados de granito, 5 = el Parador de Monterreal (pazo de granito, balcones y almenas en las torres). Ficha: [tipo, x0, z0, x1, z1, y_base, plantas, semilla, nx, nz] (n: hacia la calle).
#  · 'parador': la torre de recepción almenada, la piscina, la pista de tenis y la balaustrada de la explanada del Parador
#      (fotos del Parador y de Monterreal enviadas por el usuario, vista aérea);
#  · 'singulares': Pazo de Mendoza, Casa da Navegación, Igrexa e convento da Anunciada y, en el Ensanche (B4), la capela de
#      Santa Liberata, el Pavillón Municipal y el CPI de Cova Terreña, cada uno en el bloque del catastro
#      que cae donde están de verdad (posición relativa a la Colexiata, de OpenStreetMap), con el polígono que se esconde.
# Referencias: Street View (2017-2026) y OpenStreetMap; todo lo que sale en el juego es geometría propia.
# uso: python3 baiona_fachadas_hornear.py tris.json RAIZ_DEL_REPO   (después de baiona2_hornear.py)
import json, sys, math, os
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -52.0, -38.0, 163.5, 181.0, 50
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
T = json.load(open(TRIS))
ORDER = ['agua', 'tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muro_costa', 'muelles', 'zocalo', 'aceras', 'calzada', 'edificios']
CID = {n: i + 1 for i, n in enumerate(ORDER)}
C = np.zeros((H, W), np.uint8); Y = np.full((H, W), -9.0, np.float32)
for nm in ORDER:
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    if not len(t): continue
    xs, zs = t[:, :, 0], t[:, :, 2]
    t = t[(xs.max(1) > X0) & (xs.min(1) < X1) & (zs.max(1) > Z0) & (zs.min(1) < Z1)]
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
R4 = lambda v: round(float(v), 4)
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def cls(x, z):
    j, i = int((z - Z0) * RES), int((x - X0) * RES)
    return C[j, i] if 0 <= j < H and 0 <= i < W else 0
CALLE = (C == CID['calzada']) | (C == CID['aceras']) | (C == CID['verde_paseo'])
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json')))
EJE = np.array(D2['eje'])
def deje(x, z):
    m = 1e9; q = np.array([x, z])
    for a, b in zip(EJE[:-1], EJE[1:]):
        d = b - a; t = np.clip(((q - a) @ d) / (d @ d), 0, 1); m = min(m, np.hypot(*(q - a - t * d)))
    return m
D1 = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json')))
cx, cz = D1['colexiata']['x'], D1['colexiata']['z']
def rel(la, lo):   # lat/lon -> juego, relativo a la Colexiata (42.11803, -8.85055) con el ajuste local a OSM
    n = (la - 42.11803) * 110574; e = (lo + 8.85055) * 82570
    return cx + .01116 * e - .0011 * n, cz - .0013 * e - .0109 * n
# ---------- 1) singulares: el bloque del catastro más cercano a su sitio real ----------
ED = C == CID['edificios']; lab, nl = ndimage.label(ED)
sizes = ndimage.sum(ED, lab, range(nl + 1)) / RES / RES
SING = {'mendoza': (42.11912, -8.84831, .008, .06), 'navegacion': (42.11891, -8.84821, .006, .05), 'anunciada': (42.12006, -8.84976, .012, .12),
        'liberata': (42.11784, -8.85166, .002, .03), 'pabellon': (42.11728, -8.85236, .02, .35), 'covaterrena': (42.11671, -8.85273, .015, .35)}
sing = {}; usados = set()
for k, (la, lo, amin, amax) in SING.items():
    tx, tz = rel(la, lo)
    best = None

    for li in range(1, nl + 1):
        if li in usados or not (amin <= sizes[li] <= amax): continue
        ys, xs = np.nonzero(lab == li); px, pz = XX[ys, xs].mean(), ZZ[ys, xs].mean()
        d = math.hypot(px - tx, pz - tz)
        if k in ('mendoza', 'navegacion') and deje(px, pz) > .45: continue          # los dos pazos dan al paseo
        if best is None or d < best[0]: best = (d, li)
    if k == 'navegacion' and 'mendoza' in sing:                     # la Casa da Navegación está pegada al Pazo de Mendoza
        best = None
        for li in range(1, nl + 1):
            if li in usados or not (.003 <= sizes[li] <= .09): continue
            ys, xs = np.nonzero(lab == li); px, pz = XX[ys, xs].mean(), ZZ[ys, xs].mean()
            dm = math.hypot(px - sing['mendoza']['x'], pz - sing['mendoza']['z'])
            if dm < .08 or deje(px, pz) > .45: continue
            if best is None or dm < best[0]: best = (dm, li)
    if best is None: print('sin bloque', k); continue
    li = best[1]; usados.add(li)
    ys, xs = np.nonzero(lab == li); P = np.c_[XX[ys, xs], ZZ[ys, xs]]; cen = P.mean(0)
    _, _, vt = np.linalg.svd(P - cen, full_matrices=False); d = vt[0]; nrm = np.array([-d[1], d[0]])
    s, t = (P - cen) @ d, (P - cen) @ nrm
    L, Wd = s.max() - s.min(), t.max() - t.min(); cen = cen + d * (s.max() + s.min()) / 2 + nrm * (t.max() + t.min()) / 2
    # la fachada: el lado largo que da a la calle (para los pazos, el del paseo)
    best_side = None
    for sg in (1, -1):
        q = cen + nrm * sg * (Wd / 2 + .03)
        sc = (2 if CALLE[int((q[1] - Z0) * RES), int((q[0] - X0) * RES)] else 0) - (deje(*q) if k in ('mendoza', 'navegacion') else 0)
        if best_side is None or sc > best_side[0]: best_side = (sc, sg)
    fa = nrm * best_side[1]; ang = math.atan2(fa[1], fa[0])
    j, i = int((cen[1] - Z0) * RES), int((cen[0] - X0) * RES)
    yb = float(np.percentile(Y[ndimage.binary_dilation(lab == li, iterations=4) & ~ED & (Y > -5)], 30))
    corners = [cen + d * a + nrm * b for a, b in ((-L / 2 - .01, -Wd / 2 - .01), (L / 2 + .01, -Wd / 2 - .01), (L / 2 + .01, Wd / 2 + .01), (-L / 2 - .01, Wd / 2 + .01))]
    sing[k] = {'x': round(float(cen[0]), 4), 'z': round(float(cen[1]), 4), 'y': round(yb, 4), 'a': round(ang, 4), 'l': round(float(L), 4), 'w': round(float(Wd), 4),
               'quita': [round(float(v), 4) for c_ in corners for v in c_], 'dist': round(best[0], 3)}
    print(k, sing[k])
def en_sing(x, z):
    for s_ in sing.values():
        dx, dz = x - s_['x'], z - s_['z']; ca, sa = math.cos(s_['a']), math.sin(s_['a'])
        u, v = dx * ca + dz * sa, -dx * sa + dz * ca
        if abs(u) < s_['w'] / 2 + .02 and abs(v) < s_['l'] / 2 + .02: return True
    return False
# ---------- 2) fachadas: muros verticales del catastro que dan a la calle ----------
t = np.array(T['edificios'], np.float64).reshape(-1, 3, 3)
xs, zs = t[:, :, 0], t[:, :, 2]
t = t[(xs.min(1) > -51.5) & (xs.max(1) < -38.5) & (zs.min(1) > 164.5) & (zs.max(1) < 180.5)]
nv = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); nv /= np.linalg.norm(nv, axis=1, keepdims=True) + 1e-12
t = t[np.abs(nv[:, 1]) < .08]
SEG = {}
for tri in t:
    # los dos extremos en planta del triángulo vertical
    p = tri[:, [0, 2]]; dd = [np.hypot(*(p[a] - p[b])) for a, b in ((0, 1), (1, 2), (0, 2))]; a, b = ((0, 1), (1, 2), (0, 2))[int(np.argmax(dd))]
    A, B = p[a], p[b]
    if np.hypot(*(B - A)) < .015: continue
    if (A[0], A[1]) > (B[0], B[1]): A, B = B, A
    key = (round(A[0], 3), round(A[1], 3), round(B[0], 3), round(B[1], 3))
    y0, y1 = tri[:, 1].min(), tri[:, 1].max()
    if key in SEG: SEG[key][0] = min(SEG[key][0], y0); SEG[key][1] = max(SEG[key][1], y1)
    else: SEG[key] = [y0, y1]
pieles = []; rng = np.random.default_rng(7); cuenta = {}
for (ax, az, bx, bz), (y0, y1) in SEG.items():
    A, B = np.array([ax, az]), np.array([bx, bz]); L = np.hypot(*(B - A)); mid = (A + B) / 2; d = (B - A) / L; n = np.array([-d[1], d[0]])
    if cls(*(mid + n * .02)) == CID['edificios'] or cls(*(mid + n * .02)) == 0: n = -n
    q = mid + n * .025; cq = cls(*q)
    if cq not in (CID['calzada'], CID['aceras'], CID['verde_paseo'], CID['tierra'], CID['verde']): continue
    if cls(*(mid - n * .02)) != CID['edificios']: continue                     # detrás tiene que haber edificio
    hgt = y1 - y0; pl = int(round(hgt / .075))
    if pl < 2 or L < .03 or en_sing(*mid): continue
    de = deje(*mid)
    if mid[1] < 171.0 and -52.5 < mid[0] < -43.0: tipo = 5                 # el Parador (pazo de granito) dentro de Monterreal
    elif de < .42 and (n @ (np.array(EJE[np.argmin(np.hypot(*(EJE - mid).T))]) - mid)) > 0: tipo = 1 if rng.random() < .72 else 2     # mira al paseo
    elif -50.6 < mid[0] < -44.2 and 172.4 < mid[1] < 178.4 and cq in (CID['calzada'], CID['aceras']): tipo = 3 if rng.random() < .55 else 4
    else: continue
    pieles.append([tipo, round(ax, 4), round(az, 4), round(bx, 4), round(bz, 4), round(float(y0), 4), pl, round(float(rng.random()), 3), round(float(n[0]), 3), round(float(n[1]), 3)])
    cuenta[tipo] = cuenta.get(tipo, 0) + 1
# junta los tramos seguidos de la misma fachada (el catastro parte los muros en trozos)
def junta(P):
    P = sorted(P, key=lambda r: (r[0], round(math.atan2(r[9], r[8]), 1), r[1], r[2])); out = []
    for r in P:
        hecho = False
        for o in out:
            if o[0] != r[0] or abs(math.atan2(r[9], r[8]) - math.atan2(o[9], o[8])) > .06 or abs(o[5] - r[5]) > .03: continue
            A, B = np.array(o[1:3]), np.array(o[3:5]); d = (B - A) / np.hypot(*(B - A)); nn = np.array([-d[1], d[0]])
            a2, b2 = np.array(r[1:3]), np.array(r[3:5])
            if abs((a2 - A) @ nn) > .006 or abs((b2 - A) @ nn) > .006: continue
            s0, s1 = sorted([(a2 - A) @ d, (b2 - A) @ d]); L = np.hypot(*(B - A))
            if s0 > L + .012 or s1 < -.012: continue
            lo, hi = min(0, s0), max(L, s1); A2, B2 = A + d * lo, A + d * hi
            o[1:5] = [round(float(v), 4) for v in (*A2, *B2)]; o[6] = max(o[6], r[6]); o[5] = min(o[5], r[5]); hecho = True; break
        if not hecho: out.append(list(r))
    return out
for _ in range(3): pieles = junta(pieles)
pieles = [p for p in pieles if np.hypot(p[3] - p[1], p[4] - p[2]) >= .035]
cuenta = {}
for p in pieles: cuenta[p[0]] = cuenta.get(p[0], 0) + 1
# ---------- 3) Parador (fotos del usuario y vista aérea): torre de recepción, ala de la galería, explanada, piscina y tenis ----------
FT = (ZZ < 171.0) & (XX > -52.5) & (XX < -43.0)
EDF = ED & FT; labF, nF = ndimage.label(EDF); szF = ndimage.sum(EDF, labF, range(nF + 1))
PB = labF == int(np.argmax(szF))                                       # el bloque del Parador
MRT = D1['monterreal']; px_, pz_ = MRT['puerta'][0], MRT['puerta'][1]
ys, xs = np.nonzero(PB); P = np.c_[XX[ys, xs], ZZ[ys, xs]]; cenP = P.mean(0)
k_ = np.argmin(np.hypot(P[:, 0] - px_, P[:, 1] - pz_)); ex_, ez_ = P[k_]
fa = np.array([px_ - ex_, pz_ - ez_]); fa /= np.hypot(*fa) + 1e-9           # la torre mira a la explanada de la entrada
tw = .2; tx_, tz_ = np.array([ex_, ez_]) - fa * (tw / 2 - .01)
ty_ = float(np.percentile(Y[ndimage.binary_dilation(PB, iterations=5) & ~ED & (Y > -5)], 40))
par = {'torre': [R4(tx_), R4(tz_), R4(ty_), R4(math.atan2(fa[1], fa[0])), tw]}
# piscina y pista de tenis: los dos claros de suelo libre más grandes junto al Parador
LIB = np.isin(C, [CID['tierra'], CID['verde']]) & FT
dl = ndimage.distance_transform_edt(LIB) / RES
cerca = np.hypot(XX - cenP[0], ZZ - cenP[1]) < 1.3
for nm, med in (('tenis', (.24, .12)), ('piscina', (.2, .09))):
    sc_ = np.where(LIB & cerca, dl, 0); k2 = np.argmax(sc_); qx, qz = XX.flat[k2], ZZ.flat[k2]; r_ = float(dl.flat[k2])
    if r_ < .05: continue
    f_ = min(1.0, r_ / (max(med) / 2 + .02)); L_, W_ = med[0] * max(.6, f_), med[1] * max(.6, f_)
    # orientación: la del borde de muralla/edificio más cercano
    j, i = pix(qx, qz); a_ = math.atan2(fa[1], fa[0])
    par[nm] = [R4(qx), R4(qz), R4(Y[j, i]), R4(a_), R4(L_), R4(W_)]
    jj0, ii0 = pix(qx - .2, qz - .2); jj1, ii1 = pix(qx + .2, qz + .2); LIB[max(0, jj0):jj1, max(0, ii0):ii1] = False
# balaustrada con bolas al borde de la explanada, delante de la torre
bx_, bz_ = np.array([tx_, tz_]) + fa * .2; nrm = np.array([-fa[1], fa[0]])
par['balaustrada'] = [R4(bx_ - nrm[0] * .14), R4(bz_ - nrm[1] * .14), R4(bx_ + nrm[0] * .14), R4(bz_ + nrm[1] * .14), R4(ty_)]
D2['parador'] = par; print('parador', par)
print('pieles', len(pieles), cuenta, 'largo medio', np.mean([np.hypot(p[3] - p[1], p[4] - p[2]) for p in pieles]))
D2['pieles'] = pieles; D2['singulares'] = sing
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
