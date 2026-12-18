# Baiona: barcos (baionabarcos.js). Hornea baiona_barcos.json con:
# · amarres: huecos en los pantalanes de los dos portos deportivos (Monte Real Club de Yates, junto a Monterreal, y el
#   porto deportivo del paseo) donde cabe un barco amarrado de popa al pantalán, con su tipo (velero o yate a motor),
#   su eslora y su color;
# · fondeo: barcas de pescadores (gamelas y botes con fueraborda), planeadoras y yates (a motor y veleros) fondeados en
#   el mar frente al paseo marítimo, cada uno con su boya, todos aproados más o menos al mismo viento.
# Sale del mapa de tipos del juego (vigo_mapa.rgba.gz: 0 = agua, 5 = pantalán / muelle flotante).
# uso: python3 baiona_barcos_hornear.py RAIZ_DEL_REPO
import gzip, json, math, os, sys
import numpy as np
RAIZ = sys.argv[1] if len(sys.argv) > 1 else '.'
D = json.load(open(os.path.join(RAIZ, 'vigo_mapa.json')))
W, H, OX, OY, R = int(D['w']), int(D['h']), float(D['ox']), float(D['oy']), float(D['res'])
A = np.frombuffer(gzip.open(os.path.join(RAIZ, 'vigo_mapa.rgba.gz')).read(), np.uint8).reshape(H, W, 4)
T = np.round(A[..., 0] / 40).astype(np.int8)
def t(x, y):
    i, j = int(round((x - OX) * R)), int(round((y - OY) * R))
    if i < 0 or j < 0 or i >= W or j >= H: return -1
    return int(T[j, i])
X0, X1, Y0, Y1 = -48.5, -38.5, 169.0, 178.5
rng = np.random.default_rng(7)
DET = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json')))
EVITA = [(DET['carabela'][0], DET['carabela'][1], .32), (DET['lonxa'][0], DET['lonxa'][1], .3)] + [(g[0], g[1], .1) for g in DET['gamelas']]
def evita(x, y, extra=0):
    return any(math.hypot(x - a, y - b) < r + extra for a, b, r in EVITA)
# ---------- pantalanes: celdas de tipo 5 y su dirección local (componente principal de las vecinas) ----------
ii, jj = np.nonzero(T[int((Y0 - OY) * R):int((Y1 - OY) * R), int((X0 - OX) * R):int((X1 - OX) * R)] == 5)
PX = X0 + ii * 0 + jj / R; PY = Y0 + ii / R
PX = X0 + jj / R; PY = Y0 + ii / R
pts = np.stack([PX, PY], 1)
# ocupación fina (para que los barcos no se monten): rejilla de 0,01
OC = {}
def rect(cx, cy, ux, uy, L, B, paso=.012):
    out = []
    for a in np.arange(-L / 2, L / 2 + 1e-9, paso):
        for b in np.arange(-B / 2, B / 2 + 1e-9, paso):
            out.append((cx + ux * a - uy * b, cy + uy * a + ux * b))
    return out
def libre(P, agua=True):
    for x, y in P:
        if agua and t(x, y) != 0: return False
        if (round(x * 80), round(y * 80)) in OC: return False
    return True
def ocupa(P):
    for x, y in P:
        k0, k1 = round(x * 80), round(y * 80)
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1): OC[(k0 + di, k1 + dj)] = 1
AMARRES = []
orden = rng.permutation(len(pts))
cand = []
for k in orden:
    x, y = pts[k]
    d = np.hypot(PX - x, PY - y); nb = pts[d < .14]
    if len(nb) < 5: continue
    c = nb - nb.mean(0); w, v = np.linalg.eigh(c.T @ c)
    if w[1] < 6 * max(w[0], 1e-9): continue                    # solo tramos rectos (no en las esquinas ni en los cruces)
    ux, uy = v[:, 1]; nx, ny = -uy, ux
    for s in (1, -1):
        mx, my = nx * s, ny * s
        if t(x + mx * .05, y + my * .05) != 0 or t(x + mx * .08, y + my * .08) != 0: continue
        cand.append((x + mx * .035, y + my * .035, mx, my))
# se recorren a lo largo de cada pantalán: el orden por proyección deja los huecos seguidos
cand.sort(key=lambda p: (round(p[2], 1), round(p[3], 1), p[0] * p[3] - p[1] * p[2], p[0] * p[2] + p[1] * p[3]))
for x, y, mx, my in cand:
    if evita(x, y): continue
    vel = rng.random() < .66
    L = float(rng.uniform(.125, .17) if vel else rng.uniform(.11, .16))
    B = L * (.33 if vel else .34)
    cx, cy = x + mx * (L / 2 + .004), y + my * (L / 2 + .004)
    P = rect(cx, cy, mx, my, L + .006, B + .014)
    if not libre(P): continue
    ocupa(P)
    col = int(rng.choice(4, p=[.72, .12, .1, .06]))            # casco: blanco, azul marino, gris claro, crema
    AMARRES.append([round(cx, 4), round(cy, 4), round(math.atan2(my, mx), 3), 0 if vel else 1, round(L, 3), col, int(rng.integers(0, 4))])
# ---------- fondeo frente al paseo ----------
from scipy import ndimage
sub = T[int((Y0 - OY) * R):int((Y1 - OY) * R), int((X0 - OX) * R):int((X1 - OX) * R)]
dt_tierra = ndimage.distance_transform_edt(~np.isin(sub, [0, 5])) / R  # distancia a tierra (y muelles) desde el agua
dt_pant = ndimage.distance_transform_edt(sub != 5) / R
tierra = ~np.isin(sub, [0, 5])
dist_tierra = ndimage.distance_transform_edt(~tierra) / R
FOND = []
# viento del noroeste: las proas miran hacia la boca de la ensenada (-x, -y), con algo de variación
A0 = math.atan2(-.75, -.66)
tries = 0
while len(FOND) < 62 and tries < 40000:
    tries += 1
    x = rng.uniform(X0, X1); y = rng.uniform(Y0, Y1)
    i, j = int((y - Y0) * R), int((x - X0) * R)
    if i < 0 or j < 0 or i >= sub.shape[0] or j >= sub.shape[1] or sub[i, j] != 0: continue
    dT, dP = dist_tierra[i, j], dt_pant[i, j]
    if dT < .16 or dT > 1.25 or dP < .22: continue
    if evita(x, y, .05): continue
    # más barcas cerca de la orilla del paseo que lejos
    if rng.random() > 1.15 - dT * .75: continue
    r_ = rng.random()
    tipo = 0 if r_ < .3 else 1 if r_ < .52 else 2 if r_ < .64 else 3 if r_ < .82 else 4   # gamela, bote, planeadora, yate, velero
    L = [.07, .075, .1, rng.uniform(.13, .17), rng.uniform(.13, .17)][tipo]
    a = A0 + rng.normal(0, .22)
    ux, uy = math.cos(a), math.sin(a)
    P = rect(x, y, ux, uy, L + .05, L * .34 + .05, .015)    # con holgura para que bornee
    if not libre(P): continue
    ocupa(P)
    FOND.append([round(x, 4), round(y, 4), round(a, 3), tipo, round(float(L), 3), int(rng.integers(0, 8)), round(float(rng.random()), 3)])
out = {'amarres': AMARRES, 'fondeo': FOND}
json.dump(out, open(os.path.join(RAIZ, 'baiona_barcos.json'), 'w'), separators=(',', ':'))
print('amarres', len(AMARRES), 'veleros', sum(1 for a in AMARRES if a[3] == 0), 'fondeo', len(FOND), [sum(1 for f in FOND if f[3] == k) for k in range(5)])
