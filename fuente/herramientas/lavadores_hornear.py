# Lavadores y Bembrive con detalle: hornea los datos de lavadores.js (línea "const LVD=").
# uso: python3 lavadores_hornear.py este_tris.json RAIZ lavadores_datos.json
#   este_tris.json: mallas de la zona 'este' sacadas del glb (este_glb_1.png desempaquetado) con
#     node bouzas_glbtris.mjs este.glb este_tris.json tierra,verde,verde_paseo,aceras,calzada,edificios
#   RAIZ: carpeta del juego (vigo_calles.json).
# Referencias: direcciones y descripciones del Concello de Vigo / Turismo de Vigo / Turismo Rías Baixas
# (Igrexa de Santiago de Bembrive, Rúa da Igrexa 22, románico de transición; Igrexa de Santa Cristina de Lavadores,
# Rúa de Santa Cristina, reconstruida a finales del s. XIX con portada de triple arcada y el Cristo do Calvario;
# Senda da Auga, que sale de Lavadores). Las posiciones se anclan a las calles de vigo_calles.json y a los bloques del
# catastro de la zona; son aproximadas (sin OpenStreetMap a mano: ajuste por nombre de calle, no por coordenadas).
import json, sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
TRIS, RAIZ, OUT = sys.argv[1:4]
X0, X1, Z0, Z1 = 118.0, 140.0, -8.0, 62.0; RES = 50
K = .0139
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
T = json.load(open(TRIS))
cls = Image.new('L', (W, H), 0); d = ImageDraw.Draw(cls)
for nm, k in [('tierra', 1), ('verde', 2), ('verde_paseo', 2), ('aceras', 6), ('calzada', 7)]:
    t = T.get(nm, [])
    for i in range(0, len(t), 9):
        d.polygon([((t[i + j * 3] - X0) * RES, (t[i + j * 3 + 2] - Z0) * RES) for j in range(3)], fill=k)
t = T['edificios']
for i in range(0, len(t), 9):
    v = np.array(t[i:i + 9]).reshape(3, 3); n = np.cross(v[1] - v[0], v[2] - v[0])
    if np.linalg.norm(n) < 1e-12 or abs(n[1]) / np.linalg.norm(n) < .7: continue
    d.polygon([((q[0] - X0) * RES, (q[2] - Z0) * RES) for q in v], fill=8)
C = np.array(cls)
print('clases', np.bincount(C.ravel(), minlength=9))
def cl(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return int(C[j, i]) if 0 <= i < W and 0 <= j < H else 0
LB, NB = ndimage.label(C == 8)
OBJ = ndimage.find_objects(LB)
def bloque(k):
    sl = OBJ[k - 1]; ys, xs = np.nonzero(LB[sl] == k); xs = xs + sl[1].start; ys = ys + sl[0].start
    if len(xs) < 6: return dict(c=[0, 0], ax=[1, 0], L=0, W=0, area=0)
    P = np.c_[xs, ys].astype(float) / RES + [X0, Z0]; m = P.mean(0); u, s, vt = np.linalg.svd(P - m, full_matrices=False)
    pr = (P - m) @ vt.T; a0, a1 = pr[:, 0].min(), pr[:, 0].max(); b0, b1 = pr[:, 1].min(), pr[:, 1].max()
    c = m + vt[0] * (a0 + a1) / 2 + vt[1] * (b0 + b1) / 2
    return dict(c=[round(float(c[0]), 4), round(float(c[1]), 4)], ax=[round(float(vt[0, 0]), 4), round(float(vt[0, 1]), 4)],
                L=round(float(a1 - a0 + 1 / RES), 4), W=round(float(b1 - b0 + 1 / RES), 4), area=len(xs) / RES / RES / K / K)
def bloqueEn(x, z, r=.12):
    i = int((x - X0) * RES); j = int((z - Z0) * RES); rr = int(r * RES)
    sub = LB[max(0, j - rr):j + rr, max(0, i - rr):i + rr]; v = sub[sub > 0]
    return int(np.bincount(v).argmax()) if len(v) else 0
calles = json.load(open(os.path.join(RAIZ, 'vigo_calles.json')))
def calle(n):
    return [[(p[i], p[i + 1]) for i in range(0, len(p), 2)] for nn, t_, P in calles if nn == n for p in P]
def dens(pts, step):
    out = []
    for a, b in zip(pts, pts[1:]):
        L = np.hypot(b[0] - a[0], b[1] - a[1]); k = max(1, int(L / step))
        out += [(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k) for j in range(k)]
    return out + [pts[-1]]
rng = np.random.default_rng(2141)
OUTD = {}
# ---------------- 1) Igrexa de Santiago de Bembrive: bloque del catastro junto al cruce de Rúa da Igrexa y Camiño do Cemiterio
kb = bloqueEn(120.414, 44.97); B = bloque(kb); print('Bembrive', B)
OUTD['bembrive'] = {k: B[k] for k in ('c', 'ax', 'L', 'W')}
# cemiterio: el bloque largo de nichos al oeste del Camiño do Cemiterio
kc = bloqueEn(120.362, 44.578); Cm = bloque(kc); print('cemiterio', Cm)
OUTD['cemiterio'] = {k: Cm[k] for k in ('c', 'ax', 'L', 'W')}
# campo da festa: la mancha de verde más grande a menos de 120 m de la iglesia
LV, NV = ndimage.label(np.isin(C, (2,)))
bc = np.array(B['c']); best = None
for k, sl in enumerate(ndimage.find_objects(LV), 1):
    ys, xs = np.nonzero(LV[sl] == k)
    if len(xs) < 60: continue
    P = np.c_[xs + sl[1].start, ys + sl[0].start] / RES + [X0, Z0]; m = P.mean(0); dd = np.hypot(*(m - bc))
    u_, s_, vt_ = np.linalg.svd(P - m, full_matrices=False); pr_ = (P - m) @ vt_.T
    if np.percentile(pr_[:, 1], 90) - np.percentile(pr_[:, 1], 10) < .22: continue
    if dd < 1.7 and (best is None or len(xs) > best[0]): best = (len(xs), m, P)
if best:
    m = best[1]; P = best[2]; u, s, vt = np.linalg.svd(P - m, full_matrices=False); pr = (P - m) @ vt.T
    OUTD['campo'] = dict(c=[round(float(m[0]), 4), round(float(m[1]), 4)], ax=[round(float(vt[0, 0]), 4), round(float(vt[0, 1]), 4)],
                         L=round(float(np.percentile(pr[:, 0], 90) - np.percentile(pr[:, 0], 10)), 4), W=round(float(np.percentile(pr[:, 1], 90) - np.percentile(pr[:, 1], 10)), 4))
    print('campo', OUTD['campo'])
# ---------------- 2) Igrexa de Santa Cristina de Lavadores: bloque de 24 x 12 m al final (este) de la Rúa de Santa Cristina
ks = bloqueEn(120.356, 22.912); S = bloque(ks); print('Santa Cristina', S)
OUTD['cristina'] = {k: S[k] for k in ('c', 'ax', 'L', 'W')}
# la fachada mira a la calle: punto de la Rúa de Santa Cristina más cercano
SC = np.array([q for P in calle('Rúa Santa Cristina') for q in dens(P, .02)]); j = np.hypot(*(SC - S['c']).T).argmin()
OUTD['cristina']['calle'] = [round(float(SC[j][0]), 4), round(float(SC[j][1]), 4)]
OUTD['bembrive']['calle'] = (lambda Q: [round(float(v), 4) for v in Q[np.hypot(*(Q - B['c']).T).argmin()]])(np.array([q for P in calle('Rúa da Igrexa') + calle('Camiño do Cemiterio') for q in dens(P, .02)]))
# ---------------- 3) Senda da Auga: arranca en el Camiño da Traída das Augas
SA = calle('Camiño da Traída das Augas'); SA.sort(key=lambda P: -len(P))
senda = []
for P in SA[:2]:
    pts = dens(P, .03); senda.append([[round(x, 4), round(z, 4)] for x, z in pts])
OUTD['senda'] = senda
# ---------------- 4) parroquia rural: muros de granito, postes de la luz, cruceiros y hórreos
dens_b = ndimage.uniform_filter((C == 8).astype(np.float32), size=int(.8 * RES))  # ~58 m
def rural(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return 0 <= i < W and 0 <= j < H and dens_b[j, i] < .13
MUROS, POSTES, CABLES, CRUZ = [], [], [], []
tipos = {n: t_ for n, t_, P in calles}
nombres = sorted({n for n, t_, P in calles if t_ in (3, 4, 5)})
for n in nombres:
    for P in calle(n):
        if not any(X0 + .2 < x < X1 - .2 and Z0 + .2 < z < Z1 - .2 for x, z in P): continue
        Q = np.array(dens(P, .02))
        if len(Q) < 6: continue
        dd = np.gradient(Q, axis=0); dd /= np.linalg.norm(dd, axis=1)[:, None] + 1e-9; N = np.c_[-dd[:, 1], dd[:, 0]]
        for s in (1, -1):
            cur = []
            for q, nn in zip(Q, N):
                if not rural(q[0], q[1]): cur = MUROS.append(cur) or [] if len(cur) > 3 else []; continue
                w = None
                for k in range(1, 40):
                    tt = k * .004; c_ = cl(q[0] + nn[0] * s * tt, q[1] + nn[1] * s * tt)
                    if c_ not in (6, 7): w = tt if c_ in (1, 2) else None; break
                if w is None:
                    if len(cur) > 3: MUROS.append(cur)
                    cur = []; continue
                w += .004; cur.append([round(float(q[0] + nn[0] * s * w), 4), round(float(q[1] + nn[1] * s * w), 4)])
            if len(cur) > 3: MUROS.append(cur)
        # postes de la luz cada ~30 m en las estradas y camiños rurales largos
        if tipos[n] in (3, 5) and len(Q) > 70:
            L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; prev = None; kk = 0; lado = 1 if rng.random() < .5 else -1
            for s0 in np.arange(.15, L[-1] - .05, .5):
                i = min(int(np.searchsorted(L, s0)), len(Q) - 1); q, nn = Q[i], N[i]
                if not rural(q[0], q[1]): prev = None; continue
                ok = None
                for s in (lado, -lado):
                    for k in range(1, 40):
                        tt = k * .004; c_ = cl(q[0] + nn[0] * s * tt, q[1] + nn[1] * s * tt)
                        if c_ not in (6, 7): ok = (q[0] + nn[0] * s * (tt + .01), q[1] + nn[1] * s * (tt + .01), s) if c_ in (1, 2) else None; break
                    if ok: break
                if not ok: prev = None; continue
                x, z, s = ok; ang = float(np.arctan2(-nn[1] * s, -nn[0] * s))
                POSTES.append([round(float(x), 4), round(float(z), 4), round(ang, 3), 0 if rng.random() < .6 else 1, 1 if kk % 3 == 0 else 0]); kk += 1
                if prev is not None: CABLES.append([prev, len(POSTES) - 1])
                prev = len(POSTES) - 1
# trocea los muros en tramos con portales (huecos de 3-4 m cada 20-45 m) y los recorta si cruzan un bloque
M2 = []
for P in MUROS:
    P = np.array(P); i = 0
    while i < len(P) - 2:
        n_ = int(rng.integers(14, 32)); seg = P[i:i + n_]
        if len(seg) > 2 and all(cl(x, z) in (1, 2) for x, z in seg): M2.append([[float(x), float(z)] for x, z in seg])
        i += n_ + int(rng.integers(2, 3))
# un poco de aire: muros solo en ~70 % de los tramos y nunca dos muros a menos de 1 m (los dos lados de una calle estrecha valen)
OUTD['muros'] = [[[round(x, 3), round(z, 3)] for x, z in (P[::2] if len(P) % 2 else P[::2] + [P[-1]])] for P in M2 if rng.random() < .5]
OUTD['postes'] = POSTES; OUTD['cables'] = CABLES
# cruceiros: en los cruces de camiños rurales (bifurcaciones), con sitio libre en tierra
ends = []
for n in nombres:
    for P in calle(n):
        for e in (P[0], P[-1]):
            if X0 + .3 < e[0] < X1 - .3 and Z0 + .3 < e[1] < Z1 - .3 and rural(*e): ends.append(e)
ends = np.array(ends); used = []
for e in ends[rng.permutation(len(ends))]:
    if len(CRUZ) >= 14: break
    if any(np.hypot(e[0] - u[0], e[1] - u[1]) < 2.5 for u in used) or np.hypot(*(e - B['c'])) < 1.2: continue
    hecho = False
    for r_ in (.07, .1, .13):
        for a in np.linspace(0, 6.283, 16, endpoint=False):
            x, z = e[0] + np.cos(a) * r_, e[1] + np.sin(a) * r_
            if all(cl(x + dx, z + dz) in (1, 2) for dx, dz in ((0, 0), (.025, 0), (-.025, 0), (0, .025), (0, -.025))):
                CRUZ.append([round(float(x), 4), round(float(z), 4), round(float(np.arctan2(e[1] - z, e[0] - x)), 3)]); used.append(e); hecho = True; break
        if hecho: break
OUTD['cruceiros'] = CRUZ
# hórreos junto a las casas de las zonas rurales
HOR = []
for k in rng.permutation(np.arange(1, NB + 1)):
    if len(HOR) >= 90: break
    b = bloque(int(k))
    if not (55 < b['area'] < 260) or not rural(*b['c']) or rng.random() > .35: continue
    ax = np.array(b['ax']); nv = np.array([-ax[1], ax[0]]); c = np.array(b['c'])
    for s, ofs in ((1, b['W'] / 2 + 4.5 * K), (-1, b['W'] / 2 + 4.5 * K)):
        p = c + nv * s * ofs + ax * (rng.random() - .5) * b['L'] * .5
        L_, W_ = 6 * K, 2.6 * K; ok = True
        for u in np.linspace(-L_ / 2 - .01, L_ / 2 + .01, 5):
            for v in np.linspace(-W_ / 2 - .01, W_ / 2 + .01, 3):
                q = p + ax * u + nv * v
                if cl(*q) not in (1, 2): ok = False
        if ok and all(np.hypot(*(p - np.array(h[:2]))) > .25 for h in HOR):
            HOR.append([round(float(p[0]), 4), round(float(p[1]), 4), round(float(np.arctan2(ax[1], ax[0])), 3), int(rng.random() < .3)]); break
OUTD['horreos'] = HOR
print({k: (len(v) if isinstance(v, list) else 'ok') for k, v in OUTD.items()})
json.dump(OUTD, open(OUT, 'w'), separators=(',', ':'))
