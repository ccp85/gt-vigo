# Monte do Castro, segunda vuelta: hornea castro_monte.json y castro_suelo.png para castro5.js.
# · castro_suelo.png: máscara de clases de suelo (0 césped, 1 sauló, 2 hojarasca bajo el arbolado, 3 adoquín, 4 flores,
#   5 césped seco, 6 no tocar, 7 tierra con hojas, 8 hierba seca), sacada de la ortofoto del IGN (PNOA) por color y rematada con las sendas de OpenStreetMap.
#   La foto solo decide qué es cada cosa: en el juego el suelo se dibuja aparte.
# · castro_monte.json: copas que faltan (posición, radio, alto y especie), hileras de plátanos, setos y escaleras.
# uso: python3 castro5_hornear.py orto.jpg osm.json arboles.json carpeta_salida
#   orto.jpg: ortofoto encajada a coordenadas del juego, [83.8,24.4]-[89.6,31.6] a 200 px por unidad (ajuste «geo» de castro_osm.json)
#   osm.json: {W:[[id,etiquetas,[[x,z]..]]..], P:[[etiquetas,[x,z]]..]} ya en coordenadas del juego (© colaboradores de OSM, ODbL)
#   arboles.json: [[x,z,radio,..]..] los árboles que ya había en el juego
import cv2, numpy as np, json, sys, os
X0, Z0, P = 83.8, 24.4, 200
im = cv2.imread(sys.argv[1]); o = json.load(open(sys.argv[2])); A = json.load(open(sys.argv[3])); OUT = sys.argv[4]
H, W = im.shape[:2]
px = lambda q: np.round((np.array(q, float) - [X0, Z0]) * P).astype(np.int32)
way = {w[0]: w[2] for w in o['W']}; tag = {w[0]: w[1] for w in o['W']}
def pol(q, v=1, m=None):
    m = np.zeros((H, W), np.uint8) if m is None else m; cv2.fillPoly(m, [px(q)], v); return m
# ----- el monte: del Cronista a Marqués Alcedo -----
MONTE = [[84.22, 30.55], [84.17, 27.0], [84.35, 25.2], [84.75, 24.45], [86.95, 24.45], [89.55, 28.65], [89.6, 30.6], [88.9, 30.85], [87.9, 30.75], [86.2, 30.68], [84.8, 30.62]]
monte = pol(MONTE)
b = cv2.GaussianBlur(im, (0, 0), 2.2); B, G, R = [b[..., i].astype(int) for i in range(3)]; lum = (R * 30 + G * 59 + B * 11) // 100
K = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
can = ((lum < 92) & (G >= R - 2) & (G >= B - 6)).astype(np.uint8); can = cv2.morphologyEx(cv2.morphologyEx(can, cv2.MORPH_OPEN, K(5)), cv2.MORPH_CLOSE, K(9))
sau = ((R >= G - 1) & (lum > 128) & (R - B > 6)).astype(np.uint8); sau = cv2.morphologyEx(sau, cv2.MORPH_OPEN, K(5))
seco = ((R >= G - 6) & (lum > 95) & (lum <= 140) & (R - B > 12)).astype(np.uint8); seco = cv2.morphologyEx(seco, cv2.MORPH_OPEN, K(5))
cl = np.zeros((H, W), np.uint8); cl[seco == 1] = 5; cl[cv2.dilate(can, K(13)) == 1] = 2; cl[sau == 1] = 1
def linea(ids, v, w):
    for i in ids: cv2.polylines(cl, [px(way[i])], 0, v, max(1, int(round(w / 72 * P))), cv2.LINE_8)
SEND = [i for i in way if tag[i].get('highway') in ('footway', 'path', 'pedestrian', 'steps', 'track') and tag[i].get('footway') not in ('crossing', 'sidewalk')]
for i in SEND:
    c = np.mean(way[i], 0)
    if not monte[tuple(np.clip(px([c])[0][::-1], 0, [H - 1, W - 1]))]: continue
    s = tag[i].get('surface')
    linea([i], 3 if s in ('sett', 'paving_stones') else 1, 3.4 if i in ('302242177', '403947905', '997124403') else 2.2)
cl = cv2.medianBlur(cl, 5)
# calzadas, edificios, estanque y depósito: no se tocan
for i in way:
    t = tag[i]
    if t.get('highway') in ('residential', 'service'): cv2.polylines(cl, [px(way[i])], 0, 6, int(7 / 72 * P))
    if 'building' in t and t['building'] != 'castle': cv2.fillPoly(cl, [px(way[i])], 6)
cl[monte == 0] = 0
# parterres de flores del recinto alto (Street View)
for x, z, r in ((86.10, 28.02, .03), (86.03, 28.13, .026), (85.93, 28.24, .024), (86.13, 28.18, .022)): cv2.ellipse(cl, tuple(px([[x, z]])[0].tolist()), (int(r * P * 1.7), int(r * P * .7)), 25, 0, 360, 4, -1)
# parque infantil de tráfico y su entorno: tierra con hojas secas de los plátanos, no césped (Street View)
tr = pol([[88.0, 28.5], [88.2, 28.12], [88.55, 28.18], [88.8, 28.35], [89.2, 28.7], [89.2, 29.05], [89.05, 29.4], [88.58, 29.06], [88.36, 28.88], [87.98, 28.62]]); cl[(tr == 1) & np.isin(cl, (0, 5))] = 7
# yacimiento del Castro y taludes del mirador norte: hierba seca (Street View)
se = pol([[84.0674, 28.2831], [84.2372, 28.2862], [84.416, 27.9333], [84.4772, 27.7537], [84.4944, 27.5198], [84.5105, 27.3322], [84.5533, 26.9862], [84.2581, 27.019], [84.1706, 26.8946], [84.1252, 26.9021], [84.1106, 27.4747], [84.0937, 27.6932]])
for q in ([[85.45, 24.55], [85.68, 24.55], [85.68, 25.15], [85.45, 25.15]], [[85.93, 24.55], [86.15, 24.55], [86.15, 25.1], [85.93, 25.1]], [[85.6, 24.45], [86.0, 24.45], [86.0, 24.75], [85.6, 24.75]]): pol(q, 1, se)
cl[(se == 1) & np.isin(cl, (0, 2, 5))] = 8
cv2.imwrite(os.path.join(OUT, 'castro_suelo.png'), cl, [cv2.IMWRITE_PNG_COMPRESSION, 9])
# ----- copas que faltan -----
cov = np.zeros((H, W), np.uint8)
for q in A: cv2.circle(cov, tuple(px([q[:2]])[0].tolist()), max(4, int(q[2] * P * 1.15)), 1, -1)
nop = (cv2.dilate(((cl == 1) | (cl == 3) | (cl == 6)).astype(np.uint8), K(5)) == 1)
falta = ((can == 1) & (monte == 1) & ~nop).astype(np.uint8)
dt = cv2.distanceTransform(can, cv2.DIST_L2, 5); rng = np.random.default_rng(1719)
L = []; ocup = cov.copy()
# cedros, coníferas y grandes frondosas de la fortaleza, uno a uno sobre la ortofoto y con Street View: x, z, radio, alto, especie
FIJ = [[85.60, 28.12, 0.14, 0.344, 'ce'], [85.67, 28.60, 0.134, 0.31, 'ce'], [85.30, 28.72, 0.157, 0.361, 'ce'], [85.42, 28.88, 0.146, 0.327, 'ce'], [85.61, 28.79, 0.134, 0.31, 'ce'], [86.40, 28.52, 0.146, 0.344, 'ce'],
       [86.27, 28.77, 0.134, 0.318, 'ce'], [86.42, 28.10, .09, .38, 'ab'], [86.46, 28.27, 0.123, 0.327, 'ce'], [86.86, 28.13, .14, .27, 'fr'], [87.00, 28.56, .13, .25, 'fr'], [86.83, 28.55, .10, .21, 'fr'],
       [85.38, 29.15, .11, .22, 'fr'], [85.52, 29.62, .11, .23, 'fr'], [85.87, 29.17, .055, .24, 'ab'], [85.35, 28.40, .11, .24, 'fr'], [85.25, 28.45, .10, .22, 'fr'], [85.95, 28.58, .05, .10, 'pa'], [86.62, 28.75, .035, .22, 'ab'], [85.45, 29.42, .10, .20, 'fr']]
for x, z, r, h, e in FIJ: L.append([x, z, r, h, e]); cv2.circle(ocup, tuple(px([[x, z]])[0].tolist()), int(r * P), 1, -1)
# árboles grandes sobre toda la copa de la foto; los que ya había (pequeños) quedan debajo como sotobosque
falta = ((can == 1) & (monte == 1) & ~nop).astype(np.uint8); ocup[:] = 0
for x, z, r, h, e in FIJ: cv2.circle(ocup, tuple(px([[x, z]])[0].tolist()), int(r * P), 1, -1)
ys, xs = np.nonzero(falta); k = rng.permutation(len(ys)); ys, xs = ys[k], xs[k]; cand = sorted(range(len(ys)), key=lambda i: -min(dt[ys[i], xs[i]], 22) - rng.random() * 9)
for i in cand:
    y, x = ys[i], xs[i]
    if ocup[y, x]: continue
    r = float(np.clip(dt[y, x] / P * .8 + .03, .05, .105)) * (.85 + .3 * rng.random()); wx, wz = X0 + (x + .5) / P, Z0 + (y + .5) / P; osc = lum[y, x] < 58
    u = rng.random()   # lo más oscuro son coníferas; lo claro, robles, castaños y camelias
    e = ('ce' if u < .22 and r > .07 else 'ab' if u < .42 else 'pi' if u < .78 else 'fr') if osc else ('fr' if u < .7 else 'eu' if u < .78 and wz < 28 else 'ma' if u < .86 else 'pi')
    h = min({'ce': 2.6 * r, 'ab': 3.6 * r, 'pi': 2.8 * r, 'fr': 2.3 * r, 'eu': 3.4 * r, 'ma': 1.5 * r}[e] * (.9 + .25 * rng.random()), .36)
    rc = r * (.62 if e == 'ab' else 1)
    if e == 'ma': rc = min(r, .042); h = min(h, .07)
    L.append([wx, wz, rc, max(h, .06), e]); cv2.circle(ocup, (int(x), int(y)), max(9, int((r + .045) * P * .95)), 1, -1)
# ----- plátanos de las hileras del Paseo de Rosalía de Castro -----
FIL = []
for i in ('1030030282', '1030030283', '1030030284', '1030030289', '1030039591', '1030030287'):
    q = np.array(way[i]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    for d in np.arange(.03, s[-1], .105): FIL.append([float(np.interp(d, s, q[:, 0])), float(np.interp(d, s, q[:, 1]))])
f3 = lambda q: [[round(float(a), 3), round(float(c), 3)] for a, c in q]
ESC = ['406468374', '618356488', '618356545', '618356587', '637785571', '1052824802', '1101713642', '1208617727', '1208617728', '1208617729', '1483655657', '1483655676', '1483655679', '1483655683', '1557883844', '1565676904', '1565676909', '1052821614', '495619198']
SET = [f3(way[i]) for i in way if tag[i].get('barrier') == 'hedge' and monte[tuple(np.clip(px([np.mean(way[i], 0)])[0][::-1], 0, [H - 1, W - 1]))] and np.mean(way[i], 0)[1] > 27]
SEN = ['302242177', '403947905', '997124403', '1208617730', '1483655650', '1483655651', '406468372', '406468373', '403947901', '403947907', '403947912', '403947914', '403947917', '403947921', '403947925', '403947931', '406468371', '406468375', '618356544', '618356694', '637785561', '1046334363', '1046334364', '1228316110', '1483655648', '1483655649', '1483655652', '1483655653', '1483655654', '1483655655', '1483655656', '1483655674', '1483655675', '1483655677', '1483655678', '1483655684', '1483655685', '1483655686', '1494587258', '1557883838', '1557883843', '1565676903', '997124425', '637785557']
sen = [[1 if tag[i].get('surface') == 'sett' else 0, 3.6 if i in ('302242177', '403947905', '997124403') else 2.4, f3(way[i])] for i in SEN if i in way]
esp = ['fr', 'pi', 'ab', 'ce', 'eu', 'ma', 'pa']
J = dict(o=[X0, Z0, W / P, H / P], esp=esp, a=[c for x, z, r, h, e in L for c in (round((x - X0) * 1000), round((z - Z0) * 1000), round(r * 1000), round(h * 1000), esp.index(e))],
         fil=f3(FIL), sen=sen, esc=[f3(way[i]) for i in ESC if i in way], set=SET, dep=f3(way['122633554'][:-1]), monte=MONTE)
json.dump(J, open(os.path.join(OUT, 'castro_monte.json'), 'w'), separators=(',', ':'))
from collections import Counter; print(len(L), Counter(q[4] for q in L), 'plátanos', len(FIL), 'esc', len(J['esc']), 'setos', len(SET), {i: round(float((cl == i).mean()), 3) for i in range(9)})
if len(sys.argv) > 5:
    PAL = np.array([[90, 160, 110], [150, 200, 220], [50, 80, 90], [160, 160, 160], [60, 60, 230], [100, 170, 170], [40, 40, 40], [120, 160, 200], [90, 170, 190]], np.uint8); v = cv2.addWeighted(PAL[cl], .75, im, .25, 0)
    for x, z, r, h, e in L: cv2.circle(v, tuple(px([[x, z]])[0].tolist()), int(r * P), {'ce': (255, 0, 120), 'ab': (255, 120, 0), 'pi': (60, 200, 60), 'fr': (0, 220, 255), 'eu': (200, 200, 0), 'ma': (0, 0, 255), 'pa': (255, 255, 255)}[e], 2)
    for q in FIL: cv2.circle(v, tuple(px([q])[0].tolist()), 6, (0, 140, 255), -1)
    cv2.imwrite(sys.argv[5], v)
