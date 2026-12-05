# Navia con detalle: hornea los datos de navia.js (línea "const NVD=") a partir del mapa de celdas del juego.
# uso: python3 navia_hornear.py RAIZ navia_datos.json [vista.png]
#   RAIZ: carpeta del juego (vigo_mapa.png, vigo_mapa.json, vigo_zonas.json, vigo_calles.json).
# Las manzanas de la ampliación de San Paio de Navia (polígonos 1, 2 y 3 del Plan Parcial, urbanizados por la Xunta desde
# 2023; el 1 se terminó en junio de 2025) están en las calles de OpenStreetMap pero el catastro aún no tiene sus edificios,
# así que en el juego eran solares beis vacíos. Aquí se buscan esas manzanas (zonas cerradas por calzada, sin edificios)
# y a cada una se le da un uso según cómo está el barrio a finales de 2026: bloques nuevos de vivienda protegida ya
# terminados, bloques en obra con su grúa, solares a la espera, el parque central con las carballeiras que se conservan,
# el parque infantil del faro y el campo de fútbol de Navia junto a la rotonda de Pedra Seixa.
# Por cada manzana sale: polígono interior (a ~5 m del bordillo), rectángulo orientado (centro, eje, largo, ancho),
# área, zona del juego ('oeste' o 'sur') y uso. Ningún dato sale de fuera: la forma es la de las calles del juego.
import json, sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage import measure
Image.MAX_IMAGE_PIXELS = None
RAIZ, OUT = sys.argv[1], sys.argv[2]
VISTA = sys.argv[3] if len(sys.argv) > 3 else None
MJ = json.load(open(os.path.join(RAIZ, 'vigo_mapa.json')))
OX, OY, RES = MJ['ox'], MJ['oy'], MJ['res']
X0, X1, Z0, Z1 = 38.0, 56.0, 52.0, 74.0          # recorte con todo el polígono de Navia
im = np.array(Image.open(os.path.join(RAIZ, 'vigo_mapa.png')))
i0, i1, j0, j1 = int((X0 - OX) * RES), int((X1 - OX) * RES), int((Z0 - OY) * RES), int((Z1 - OY) * RES)
T = np.round(im[j0:j1, i0:i1, 0] / 40).astype(int)          # 0 agua, 1 suelo, 2 calzada, 3 edificio
Hm = im[j0:j1, i0:i1, 1] / 255 * MJ['zmax']
# zona del juego de cada celda de 2 u
ZN = {}
for q in json.load(open(os.path.join(RAIZ, 'vigo_zonas.json')))['zonas']:
    c = q['celdas']
    for k in range(0, len(c), 2): ZN[(c[k], c[k + 1])] = q['id']
zona = lambda x, z: ZN.get((int(np.floor(x / 2)), int(np.floor(z / 2))))
w2g = lambda i, j: (X0 + (i + .5) / RES, Z0 + (j + .5) / RES)
lab, n = ndi.label(T != 2)
dCal = ndi.distance_transform_edt(T != 2) / RES
B = []
for k in range(1, n + 1):
    mk = lab == k
    a = mk.sum() / RES / RES
    if a < .3 or a > 3.2: continue
    ys, xs = np.nonzero(mk)
    if xs.min() == 0 or ys.min() == 0 or xs.max() == T.shape[1] - 1 or ys.max() == T.shape[0] - 1: continue
    cx, cz = w2g(xs.mean(), ys.mean())
    if not (41.5 < cx < 53.5 and 53.5 < cz < 72.5): continue
    if (T[mk] == 3).mean() > .025: continue                       # ya tiene edificios del catastro
    # polígono interior: a 0,07 u (~5 m) de la calzada
    inn = mk & (dCal > .07)
    if inn.sum() < 40: continue
    inn = ndi.binary_opening(inn, iterations=2)
    if inn.sum() < 40: continue
    lb2, n2 = ndi.label(inn)
    if n2 > 1:
        sz = ndi.sum(inn, lb2, range(1, n2 + 1)); inn = lb2 == (1 + int(np.argmax(sz)))
    cs = measure.find_contours(np.pad(inn, 1).astype(float), .5)
    c = max(cs, key=len) - 1
    c = measure.approximate_polygon(c, tolerance=1.2)
    P = [[round(X0 + (p[1] + .5) / RES, 3), round(Z0 + (p[0] + .5) / RES, 3)] for p in c[:-1]]
    # polígono del suelo: hasta la acera (a ~3 m de la calzada), para el césped, la tierra o la hojarasca
    so = ndi.binary_opening(mk & (dCal > .04), iterations=1)
    lb3, n3 = ndi.label(so)
    if n3 > 1:
        sz = ndi.sum(so, lb3, range(1, n3 + 1)); so = lb3 == (1 + int(np.argmax(sz)))
    c3 = max(measure.find_contours(np.pad(so, 1).astype(float), .5), key=len) - 1
    c3 = measure.approximate_polygon(c3, tolerance=.8)
    PS = [[round(X0 + (p[1] + .5) / RES, 3), round(Z0 + (p[0] + .5) / RES, 3)] for p in c3[:-1]]
    # rectángulo orientado del interior
    yy, xx = np.nonzero(inn)
    Q = np.c_[X0 + (xx + .5) / RES, Z0 + (yy + .5) / RES]
    cq = Q.mean(0); u, s, vt = np.linalg.svd(Q - cq, full_matrices=False); ax = vt[0]; nx = np.array([-ax[1], ax[0]])
    a_ = (Q - cq) @ ax; b_ = (Q - cq) @ nx
    cen = cq + ax * (a_.max() + a_.min()) / 2 + nx * (b_.max() + b_.min()) / 2
    L, W = float(np.ptp(a_)), float(np.ptp(b_))
    rectit = inn.sum() / RES / RES / max(1e-6, L * W)          # 1 = rectángulo perfecto
    h = Hm[mk]
    B.append(dict(id=len(B), c=[round(float(cen[0]), 3), round(float(cen[1]), 3)], ax=[round(float(ax[0]), 4), round(float(ax[1]), 4)],
                  L=round(L, 3), W=round(W, 3), a=round(float(a), 3), ai=round(float(inn.sum() / RES / RES), 3), r=round(float(rectit), 2),
                  y=round(float(np.median(h)), 3), dy=round(float(np.ptp(h)), 3), z=zona(*cen), P=P, S=PS, k=int(k)))
# --------- usos: el campo de fútbol en la manzana más rectangular que le cabe (100x64 m = 1,39x0,89 u) y más alta;
# el parque central en la manzana grande más céntrica; carballeiras e infantil a su lado; el resto, por turnos
K = .0139
cand = [b for b in B if b['L'] > 105 * K and b['W'] > 68 * K and b['r'] > .78]
campo = max(cand, key=lambda b: b['y'] + b['r']) if cand else None
if campo: campo['uso'] = 'campo'
resto = [b for b in B if 'uso' not in b]
cx_ = np.mean([b['c'][0] for b in B]); cz_ = np.mean([b['c'][1] for b in B])
grandes = sorted([b for b in resto if b['ai'] > .5], key=lambda b: np.hypot(b['c'][0] - cx_, b['c'][1] - cz_))
if grandes: grandes[0]['uso'] = 'parque'
pc = grandes[0]['c'] if grandes else [cx_, cz_]
cerca = sorted([b for b in B if 'uso' not in b], key=lambda b: np.hypot(b['c'][0] - pc[0], b['c'][1] - pc[1]))
if cerca: cerca[0]['uso'] = 'infantil'
carb = [b for b in cerca[1:] if b['ai'] > .3][:2]
for b in carb: b['uso'] = 'carballeira'
# vivienda: a finales de 2026 hay bloques terminados (polígono 1), otros en obra y solares a la espera (polígonos 2 y 3)
ciclo = ['bloques', 'obra', 'bloques', 'solar', 'obra', 'bloques', 'solar', 'bloques', 'obra']
k = 0
for b in sorted([b for b in B if 'uso' not in b], key=lambda b: (round(b['c'][1] / 3), b['c'][0])):
    b['uso'] = ciclo[k % len(ciclo)]; k += 1
for b in B: b.pop('k')
print('manzanas', len(B), {u: sum(1 for b in B if b['uso'] == u) for u in set(b['uso'] for b in B)})
for b in B: print(b['id'], b['uso'], b['z'], b['c'], 'L%.2f W%.2f a%.2f r%.2f y%.2f dy%.2f' % (b['L'], b['W'], b['ai'], b['r'], b['y'], b['dy']))
open(OUT, 'w').write(json.dumps(dict(m=B), separators=(',', ':'), ensure_ascii=False))
print('bytes', os.path.getsize(OUT))
if VISTA:
    from PIL import ImageDraw
    pal = np.array([[40, 80, 160], [220, 210, 170], [90, 90, 90], [190, 70, 70], [90, 160, 80]], np.uint8)
    S = 2; img = Image.fromarray(pal[np.clip(T, 0, 4)]).resize((T.shape[1] * S, T.shape[0] * S), Image.NEAREST); d = ImageDraw.Draw(img)
    col = dict(campo=(0, 150, 0), parque=(60, 200, 60), infantil=(230, 120, 0), carballeira=(20, 90, 20), bloques=(240, 240, 240), obra=(250, 200, 0), solar=(160, 130, 90))
    G = lambda x, z: ((x - X0) * RES * S, (z - Z0) * RES * S)
    for b in B:
        d.polygon([G(*p) for p in b['P']], outline=(0, 0, 0), fill=col[b['uso']])
        d.text(G(*b['c']), '%d %s' % (b['id'], b['uso'][:3]), fill=(0, 0, 0))
    img.save(VISTA)
