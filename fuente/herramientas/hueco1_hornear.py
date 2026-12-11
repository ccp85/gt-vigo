# Zona 'hueco1' con detalle: hornea los datos de hueco1.js (línea "const H1D=").
# uso: python3 hueco1_hornear.py hueco1_tris.json hueco1_datos.json
#   hueco1_tris.json: mallas de la zona (hueco1_glb_1.png desempaquetado) sacadas con
#     node bouzas_glbtris.mjs hueco1.glb hueco1_tris.json tierra,verde,verde_paseo,aceras,calzada,edificios
# Esta zona no tiene calles con nombre en vigo_calles.json, así que los bordes de las calles salen de las propias mallas:
# contornos de calzada+acera (muros y postes por el lado de tierra), cruces del esqueleto de la calzada (cruceiros) y
# bloques del catastro (hórreos junto a las casas). Sirve para cualquier zona: cambiar RECT y PRE.
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from skimage import measure, morphology
TRIS, OUT = sys.argv[1:3]
CFG = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}  # {"rect":[x0,x1,z0,z1],"anchoMax":u,"fuera":[[x0,x1,z0,z1],...]}
T = json.load(open(TRIS))
xs = T['tierra'][0::3]; zs = T['tierra'][2::3]
X0, X1, Z0, Z1 = CFG.get('rect') or (min(xs), max(xs), min(zs), max(zs)); RES = 50; K = .0139
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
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
C = np.array(cls); print('clases', np.bincount(C.ravel(), minlength=9))
def cl(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return int(C[j, i]) if 0 <= i < W and 0 <= j < H else 0
pix = lambda p: [round(float(X0 + p[1] / RES), 4), round(float(Z0 + p[0] / RES), 4)]
rng = np.random.default_rng(1957)
densb = ndimage.uniform_filter((C == 8).astype(np.float32), size=int(.8 * RES))
FUERA = CFG.get('fuera', [])
def rural(x, z):
    if not (0 <= int((x - X0) * RES) < W and 0 <= int((z - Z0) * RES) < H) or densb[int((z - Z0) * RES), int((x - X0) * RES)] >= .16: return False
    return not any(a <= x <= b and c <= z <= d_ for a, b, c, d_ in FUERA)
# ancho del viario (para no poner muros ni postes junto a la autopista): distancia al borde por dentro, x2
VIA = np.isin(C, (6, 7)); dvia = ndimage.distance_transform_edt(VIA) / RES
ANCHO = CFG.get('anchoMax', 9)
def ancha(x, z, nn):
    for k in range(1, 40):
        t_ = k * .006; i = int((x - nn[0] * t_ - X0) * RES); j = int((z - nn[1] * t_ - Z0) * RES)
        if 0 <= i < W and 0 <= j < H and VIA[j, i]: continue
        break
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    zona = dvia[max(0, j - 15):j + 15, max(0, i - 15):i + 15]
    return zona.size and zona.max() * 2 > ANCHO
# ---- bordes de calle: contorno de (calzada|acera), un poco hacia fuera
viario = ndimage.binary_closing(np.isin(C, (6, 7)), iterations=2)
viario = morphology.remove_small_objects(viario, max_size=400)
MUROS, POSTES, CABLES = [], [], []
for cnt in measure.find_contours(viario.astype(float), .5):
    if len(cnt) < 40: continue
    cnt = cnt[::3]; P = np.array([[X0 + c[1] / RES, Z0 + c[0] / RES] for c in cnt])
    dd = np.gradient(P, axis=0); dd /= np.linalg.norm(dd, axis=1)[:, None] + 1e-9; N = np.c_[-dd[:, 1], dd[:, 0]]
    # lado de fuera: el que no es viario
    out = []
    for p, nn in zip(P, N):
        a = cl(p[0] + nn[0] * .02, p[1] + nn[1] * .02); b = cl(p[0] - nn[0] * .02, p[1] - nn[1] * .02)
        s = 1 if a in (1, 2) else -1 if b in (1, 2) else 0
        if s and ancha(p[0], p[1], nn): s = 0
        out.append((p + nn * s * .008, s, nn))
    cur = []
    for q, s, nn in out:
        if s == 0 or not rural(*q):
            if len(cur) > 4: MUROS.append(cur)
            cur = []; continue
        cur.append([round(float(q[0]), 3), round(float(q[1]), 3)])
    if len(cur) > 4: MUROS.append(cur)
    # postes cada ~32 m por el borde, de un solo lado (contornos de un lado de la calle)
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; prev = None; kk = 0
    if L[-1] < 1.5 or rng.random() < .5: continue
    for s0 in np.arange(.2, L[-1] - .1, .46):
        i = min(int(np.searchsorted(L, s0)), len(P) - 1); q, s, nn = out[i]
        if s == 0 or not rural(*q): prev = None; continue
        x, z = q + nn * s * .006
        if cl(x, z) not in (1, 2): prev = None; continue
        POSTES.append([round(float(x), 4), round(float(z), 4), round(float(np.arctan2(-nn[1] * s, -nn[0] * s)), 3), 0 if rng.random() < .6 else 1, 1 if kk % 3 == 0 else 0]); kk += 1
        if prev is not None: CABLES.append([prev, len(POSTES) - 1])
        prev = len(POSTES) - 1
M2 = []
for P in MUROS:
    i = 0
    while i < len(P) - 2:
        n_ = int(rng.integers(8, 20)); seg = P[i:i + n_]
        if len(seg) > 2: M2.append(seg)
        i += n_ + int(rng.integers(1, 3))
MUROS = [P for P in M2 if rng.random() < .55]
# ---- cruces: puntos de ramificación del esqueleto de la calzada
sk = morphology.skeletonize(ndimage.binary_opening(C == 7, iterations=1))
nb = ndimage.convolve(sk.astype(int), np.ones((3, 3), int), mode='constant') - 1
J = np.argwhere(sk & (nb >= 3)); CRUZ = []; used = []
for j in J[rng.permutation(len(J))]:
    if len(CRUZ) >= 10: break
    x, z = pix(j)
    if not rural(x, z) or any(np.hypot(x - u[0], z - u[1]) < 2.2 for u in used): continue
    for r_ in (.08, .11, .14):
        ok = None
        for a in np.linspace(0, 6.283, 16, endpoint=False):
            px, pz = x + np.cos(a) * r_, z + np.sin(a) * r_
            if all(cl(px + dx, pz + dz) in (1, 2) for dx, dz in ((0, 0), (.025, 0), (-.025, 0), (0, .025), (0, -.025))): ok = (px, pz, a); break
        if ok: CRUZ.append([round(ok[0], 4), round(ok[1], 4), round(float(ok[2] + np.pi), 3)]); used.append((x, z)); break
# ---- hórreos junto a las casas (como el catalogado en la rúa San Paio de Navia)
LB, NB = ndimage.label(C == 8); OBJ = ndimage.find_objects(LB); HOR = []
for k in rng.permutation(np.arange(1, NB + 1)):
    if len(HOR) >= 45: break
    sl = OBJ[k - 1]; ys, xs_ = np.nonzero(LB[sl] == k)
    if len(xs_) < 6: continue
    Pp = np.c_[xs_ + sl[1].start, ys + sl[0].start] / RES + [X0, Z0]; area = len(xs_) / RES / RES / K / K
    if not (55 < area < 260) or not rural(*Pp.mean(0)) or rng.random() > .4: continue
    m = Pp.mean(0); u, s_, vt = np.linalg.svd(Pp - m, full_matrices=False); pr = (Pp - m) @ vt.T
    ax = vt[0]; nv = np.array([-ax[1], ax[0]]); Wb = np.ptp(pr[:, 1]); Lb = np.ptp(pr[:, 0])
    for s in (1, -1):
        p = m + nv * s * (Wb / 2 + 4.5 * K) + ax * (rng.random() - .5) * Lb * .5; ok = True
        for uu in np.linspace(-3 * K - .01, 3 * K + .01, 5):
            for vv in np.linspace(-1.3 * K - .01, 1.3 * K + .01, 3):
                if cl(*(p + ax * uu + nv * vv)) not in (1, 2): ok = False
        if ok and all(np.hypot(*(p - np.array(h[:2]))) > .25 for h in HOR):
            HOR.append([round(float(p[0]), 4), round(float(p[1]), 4), round(float(np.arctan2(ax[1], ax[0])), 3), int(rng.random() < .3)]); break
# punto de control (para saber si el suelo de la zona ya está cargado): el centro de la tierra más grande
ys, xs_ = np.nonzero(C == 1); i = len(xs_) // 2
OUTD = dict(ref=[round(float(X0 + xs_[i] / RES), 3), round(float(Z0 + ys[i] / RES), 3)], muros=MUROS, postes=POSTES, cables=CABLES, cruceiros=CRUZ, horreos=HOR)
print({k: len(v) for k, v in OUTD.items()})
json.dump(OUTD, open(OUT, 'w'), separators=(',', ':'))
