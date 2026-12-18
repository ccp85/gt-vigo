# Baiona, zona B3: Monte Sansón y la carretera de Oia (PO-552) (baiona2.js). Añade a baiona2_detalle.json:
#  · 'subida': el camino enlosado de granito de la carretera a la Virxe da Rocha (por donde menos pendiente hay), con
#    bancos, farolas de farol y mesas de merendero del parque Mercedes Ruiz de la Escalera junto a la plataforma.
#  · 'oia': la carretera de Baiona a Oia por la costa: pretil de granito con albardilla del lado del mar donde la orilla
#    queda cerca, bionda (quitamiedos) en las curvas que dan al monte, hitos blancos con reflectante y los mojones.
# Referencias: Street View de la PO-552 y de la subida a la Virxe, y OpenStreetMap. Toda la geometría es propia.
# uso: python3 baiona_sanson_hornear.py tris.json RAIZ_DEL_REPO   (después de baiona2_hornear.py)
import json, sys, math, os
import numpy as np
from scipy import ndimage
from skimage.graph import route_through_array
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -82.0, -49.0, 166.0, 204.0, 40
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
ORDER = ['agua', 'tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muro_costa', 'muelles', 'zocalo', 'aceras', 'calzada', 'edificios']
CID = {n: i + 1 for i, n in enumerate(ORDER)}
T = json.load(open(TRIS))
Y = np.full((H, W), -9.0, np.float32); C = np.zeros((H, W), np.uint8)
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
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def ok(j, i): return 0 <= j < H and 0 <= i < W
MAR = (C == 0) | (C == CID['agua']); ED = C == CID['edificios']; CAL = C == CID['calzada']
dmar = ndimage.distance_transform_edt(~MAR) / RES; ded = ndimage.distance_transform_edt(~ED) / RES
R4 = lambda v: round(float(v), 4)
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json')))
OUT = {}
# ---------- 1) subida a la Virxe: de la escalinata de la plataforma a la carretera más cercana ----------
vx, vz, vy, va = D2['virxe']
sx, sz = vx - math.cos(va) * .11, vz - math.sin(va) * .11          # pie de la escalinata (va por detrás de la Virxe)
gy, gx = np.gradient(Y, 1 / RES); pend = np.hypot(gx, gy)
coste = 1 + 25 * np.clip(pend, 0, 3) ** 2
coste[MAR | ED] = 1e6; coste[np.hypot(XX - vx, ZZ - vz) < .05] = 1e6
js, is_ = pix(sx, sz)
d_s = np.hypot(XX - sx, ZZ - sz); cand = CAL & (d_s < 4)
k = np.argmin(np.where(cand, d_s * (1 + .1 * coste.clip(0, 50)), 1e9)); jt, it = np.unravel_index(k, C.shape)
path, cost = route_through_array(coste, (js, is_), (jt, it), fully_connected=True, geometric=True)
P = np.array([[XX[j, i], ZZ[j, i]] for j, i in path])
# suaviza y remuestrea cada ~0,02
for _ in range(6): P[1:-1] = (P[:-2] + 2 * P[1:-1] + P[2:]) / 4
s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; ss = np.arange(0, s[-1], .02)
P = np.c_[np.interp(ss, s, P[:, 0]), np.interp(ss, s, P[:, 1])]
def ysu(x, z):
    j, i = pix(x, z); sl = (slice(max(0, j - 1), j + 2), slice(max(0, i - 1), i + 2)); v = Y[sl][~MAR[sl] & (Y[sl] > -5)]
    return float(np.median(v)) if v.size else 0.
cam = [[R4(x), R4(z), R4(ysu(x, z))] for x, z in P]
# bancos y farolas a los lados, cada ~0,16; mesas de merendero en el claro junto a la plataforma
ban, far, mes = [], [], []
for k_ in range(3, len(P) - 2, 5):
    d = P[k_ + 1] - P[k_ - 1]; d /= np.hypot(*d) + 1e-9; n = np.array([-d[1], d[0]]) * (1 if (k_ // 5) % 2 else -1)
    q = P[k_] + n * .022; j, i = pix(*q)
    if ok(j, i) and not ED[j, i] and not CAL[j, i]: (far if (k_ // 5) % 2 else ban).append([R4(q[0]), R4(q[1]), R4(ysu(*q)), R4(math.atan2(-n[1], -n[0]))])
for k_ in range(6):
    t = va + math.pi + (k_ - 2.5) * .45; q = np.array([vx + math.cos(t) * .2, vz + math.sin(t) * .2]); j, i = pix(*q)
    if ok(j, i) and not ED[j, i] and not CAL[j, i] and not MAR[j, i] and pend[j, i] < .6: mes.append([R4(q[0]), R4(q[1]), R4(ysu(*q)), R4(t)])
OUT['subida'] = {'camino': cam, 'bancos': ban, 'farolas': far, 'mesas': mes}
print('subida', len(cam), 'tramos', round(s[-1], 2), 'u', len(ban), len(far), len(mes))
# ---------- 2) carretera de Oia: la vía ancha de la costa al oeste de Baiona ----------
ancho = ndimage.distance_transform_edt(CAL) / RES
VIA = ndimage.binary_dilation(ancho > .05, iterations=int(.08 * RES)) & CAL & (XX < -51.5) & (dmar < 1.6)
lab, nl = ndimage.label(VIA); szs = ndimage.sum(VIA, lab, range(nl + 1)); VIA = lab == int(np.argmax(szs))
# borde de la vía: píxeles de calzada junto a algo que no es calzada
borde = VIA & ndimage.binary_dilation(~CAL, iterations=1)
ys, xs = np.nonzero(borde); E = np.c_[XX[ys, xs], ZZ[ys, xs]]
# ordena el borde en tramos: rejilla de 0,03 y une vecinos
rng = np.random.default_rng(3)
q = np.round(E / .03).astype(int); _, iu = np.unique(q, axis=0, return_index=True); E = E[np.sort(iu)]
# lado: ¿la acera de fuera da al mar o al monte?
pret, bion, hit = [], [], []
_, ind = ndimage.distance_transform_edt(~CAL, return_indices=True)
for x, z in E:
    j, i = pix(x, z)
    # normal hacia fuera de la calzada: del centro de la vía al borde
    w = 4; sl = (slice(max(0, j - w), j + w + 1), slice(max(0, i - w), i + w + 1)); cy, cx_ = np.nonzero(CAL[sl])
    if not len(cx_): continue
    cmx, cmz = XX[sl][cy, cx_].mean(), ZZ[sl][cy, cx_].mean(); n = np.array([x - cmx, z - cmz]); ln = np.hypot(*n)
    if ln < 1e-4: continue
    n /= ln; o = np.array([x, z]) + n * .03; jo, io = pix(*o)
    if not ok(jo, io) or CAL[jo, io] or ED[jo, io]: continue
    yo = ysu(x, z); caida = yo - ysu(*(o + n * .04))                  # cuánto baja el terreno fuera de la vía
    if dmar[jo, io] < .25 or (MAR[jo, io]): pret.append([R4(o[0]), R4(o[1]), R4(yo), R4(math.atan2(n[1], n[0]))])
    elif caida > .012: bion.append([R4(o[0]), R4(o[1]), R4(yo), R4(math.atan2(n[1], n[0]))])
    elif rng.random() < .35: hit.append([R4(o[0]), R4(o[1]), R4(yo), R4(math.atan2(n[1], n[0]))])
# junta puntos seguidos en polilíneas (a menos de 0,045)
def polis(Pt):
    Pt = list(Pt); out = []
    while Pt:
        cur = [Pt.pop(0)]
        for extremo in (0, 1):
            while True:
                e = cur[-1] if extremo else cur[0]; bd, bi = .045, -1
                for k_, p in enumerate(Pt):
                    d = math.hypot(p[0] - e[0], p[1] - e[1])
                    if d < bd: bd, bi = d, k_
                if bi < 0: break
                p = Pt.pop(bi)
                if extremo: cur.append(p)
                else: cur.insert(0, p)
        if len(cur) >= 3: out.append(cur)
    return out
def suave(PL):
    out = []
    for P in PL:
        A = np.array([[p[0], p[1]] for p in P])
        for _ in range(5): A[1:-1] = (A[:-2] + 2 * A[1:-1] + A[2:]) / 4
        s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(A, axis=0).T))]
        if s_[-1] < .06: continue
        ss = np.linspace(0, s_[-1], max(2, int(s_[-1] / .025) + 1)); A = np.c_[np.interp(ss, s_, A[:, 0]), np.interp(ss, s_, A[:, 1])]
        out.append([[R4(x), R4(z), R4(ysu(x, z))] for x, z in A])
    return out
OUT['oia'] = {'pretil': suave(polis(pret)), 'bionda': suave(polis(bion)), 'hitos': hit[::2]}
print('oia: pretil', len(OUT['oia']['pretil']), sum(len(p) for p in OUT['oia']['pretil']), 'bionda', len(OUT['oia']['bionda']), sum(len(p) for p in OUT['oia']['bionda']), 'hitos', len(OUT['oia']['hitos']))
D2.update(OUT)
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
# fuera del jardín lo que cae en el camino
fj = os.path.join(RAIZ, 'baiona_jardin.json')
if os.path.exists(fj):
    J = json.load(open(fj)); CP = np.array([c[:2] for c in cam])
    fuera = lambda x, z: np.min(np.hypot(CP[:, 0] - x, CP[:, 1] - z)) < .025
    n0 = sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes'))
    for kk in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'):
        if kk in J: J[kk] = [p for p in J[kk] if not fuera(p[0], p[1])]
    J['muros'] = [m for m in J['muros'] if not any(fuera(m[i], m[i + 1]) for i in range(1, len(m) - 2, 3))]
    print('jardín: quitados', n0 - sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes')))
    open(fj, 'w').write(json.dumps(J, separators=(',', ':')))
