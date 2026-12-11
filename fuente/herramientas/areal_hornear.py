# Muelles del Areal y del Transversal hasta Guixar: hornea areal_datos.json para areal.js.
# uso: python3 areal_hornear.py puerto_tris.json areal_datos.json
#   puerto_tris.json: mallas de la zona 'puerto' (puerto_glb_1.png desempaquetado) con bouzas_glbtris.mjs
#     (tierra,verde,muelles,aceras,calzada,edificios).
# Los cantiles salen del contorno tierra/agua simplificado (tramos rectos de más de 70 m entre el Transversal y el arranque de
# Guixar); para cada tramo se guarda la normal hacia el agua. Las grúas de Guixar ya las pone guixar.js.
import json, sys, numpy as np
from PIL import Image, ImageDraw
from skimage import measure
TRIS, OUT = sys.argv[1:3]
X0, X1, Z0, Z1, R, K = 88, 110, -4, 18, 50, .0139
T = json.load(open(TRIS)); W, H = int((X1 - X0) * R), int((Z1 - Z0) * R)
cls = Image.new('L', (W, H), 0); d = ImageDraw.Draw(cls)
for nm, k in [('tierra', 1), ('verde', 2), ('muelles', 5), ('aceras', 6), ('calzada', 7)]:
    t = T[nm]
    for i in range(0, len(t), 9):
        q = [((t[i + j * 3] - X0) * R, (t[i + j * 3 + 2] - Z0) * R) for j in range(3)]
        if all(-9 < a < W + 9 and -9 < b < H + 9 for a, b in q): d.polygon(q, fill=k)
t = T['edificios']
for i in range(0, len(t), 9):
    v = np.array(t[i:i + 9]).reshape(3, 3); n = np.cross(v[1] - v[0], v[2] - v[0])
    if np.linalg.norm(n) < 1e-12 or abs(n[1]) / np.linalg.norm(n) < .7: continue
    q = [((p[0] - X0) * R, (p[2] - Z0) * R) for p in v]
    if all(-9 < a < W + 9 and -9 < b < H + 9 for a, b in q): d.polygon(q, fill=8)
C = np.array(cls)
def cl(x, z):
    i = int((x - X0) * R); j = int((z - Z0) * R)
    return int(C[j, i]) if 0 <= i < W and 0 <= j < H else 0
c = max(measure.find_contours((C > 0).astype(float), .5), key=len)
P = np.c_[X0 + c[:, 1] / R, Z0 + c[:, 0] / R]; ap = measure.approximate_polygon(P, tolerance=.04)
SEG = []
for a, b in zip(ap, ap[1:]):
    L = np.hypot(*(b - a))
    if L < 70 * K: continue
    mid = (a + b) / 2
    if not (93 < mid[0] < 106.2 and 6.5 < mid[1] < 13): continue  # del Transversal al arranque de Guixar
    dv = (b - a) / L; nv = np.array([-dv[1], dv[0]])
    if cl(*(mid + nv * .05)) != 0: nv = -nv
    SEG.append(dict(a=[round(float(a[0]), 4), round(float(a[1]), 4)], b=[round(float(b[0]), 4), round(float(b[1]), 4)], n=[round(float(nv[0]), 4), round(float(nv[1]), 4)], L=round(float(L), 4)))
print(len(SEG), [round(s['L'] / K) for s in SEG])
# carga general en las explanadas: rectángulos libres (sin edificios ni calles) de ~24 x 10 m a 20-70 m del cantil del Areal
rng = np.random.default_rng(1872); CARGA = []
for s in SEG:
    a, b, nv = np.array(s['a']), np.array(s['b']), np.array(s['n']); dv = (b - a) / s['L']
    for k in range(40):
        if sum(1 for c_ in CARGA if c_[4] == SEG.index(s)) >= 4: break
        u = rng.uniform(.12, s['L'] - .12); w = rng.uniform(22, 60) * K; p = a + dv * u - nv * w
        ok = all(cl(*(p + dv * du + nv * dw)) in (1, 5) for du in np.linspace(-.2, .2, 5) for dw in np.linspace(-.08, .08, 3))
        if ok and all(np.hypot(*(p - np.array(c_[:2]))) > .45 for c_ in CARGA):
            CARGA.append([round(float(p[0]), 4), round(float(p[1]), 4), round(float(np.arctan2(dv[1], dv[0])), 3), int(rng.integers(0, 3)), SEG.index(s)])
print('carga', len(CARGA))
json.dump(dict(segs=SEG, carga=CARGA), open(OUT, 'w'), separators=(',', ':'))
