# Baiona, zona B5 (Santa Marta – A Ladeira – Sabarís): el Camping Praia de Baiona detrás de la duna de la Ladeira.
# Añade a baiona2_detalle.json la clave 'camping': recinto (rectángulo libre de casas y calles junto a la punta este de la
# playa), parcelas con tiendas de campaña, caravanas y autocaravanas, pinos, la recepción y la entrada con barrera; y quita
# de baiona_jardin.json lo que cae dentro (el recinto lleva lo suyo).
# Referencias: OpenStreetMap (tourism=camp_site, © colaboradores de OSM, ODbL) y la ortofoto del IGN. Geometría propia.
# uso: python3 baiona_sabaris_hornear.py tris.json RAIZ_DEL_REPO   (después de bouzas_hornear.py y baiona2_hornear.py)
import json, sys, math, os
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -34.0, -20.0, 180.0, 190.0, 40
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
LIBRE = np.isin(C, [CID['tierra'], CID['verde']])
dno = ndimage.distance_transform_edt(LIBRE) / RES                          # distancia a lo que no es suelo libre
PLA = C == CID['playa']; dpla = ndimage.distance_transform_edt(~PLA) / RES
# el recinto: el mayor cuadrado libre cerca de la punta este de la playa, detrás de la duna
cand = LIBRE & (dpla < 1.2) & (XX > -31) & (XX < -22)
k = np.argmax(np.where(cand, np.minimum(dno, .45) - .08 * np.abs(XX - (-26)), -9)); cx, cz = XX.flat[k], ZZ.flat[k]; r = float(min(dno.flat[k], .45))
# rectángulo: crece en x y z mientras siga libre
def libre_rect(x0, x1, z0, z1):
    j0, i0 = pix(x0, z0); j1, i1 = pix(x1, z1); sub = LIBRE[max(0, j0):j1, max(0, i0):i1]
    return sub.size and sub.mean() > .93
x0, x1, z0, z1 = cx - r * .7, cx + r * .7, cz - r * .7, cz + r * .7
for _ in range(60):
    g = False
    for d in range(4):
        t = [x0, x1, z0, z1]; t[d] += (-.02 if d % 2 == 0 else .02)
        if (t[1] - t[0]) < 1.1 and (t[3] - t[2]) < .8 and libre_rect(*t): x0, x1, z0, z1 = t; g = True
    if not g: break
print('camping', round(x0, 2), round(x1, 2), round(z0, 2), round(z1, 2), 'tamaño', round(x1 - x0, 2), round(z1 - z0, 2))
def ys(x, z):
    j, i = pix(x, z); sl = (slice(max(0, j - 1), j + 2), slice(max(0, i - 1), i + 2)); v = Y[sl][Y[sl] > -5]
    return round(float(np.median(v)), 4) if v.size else 0.
rng = np.random.default_rng(11)
tiendas, caravanas, pinos = [], [], []
# parcelas en filas a lo largo de calles interiores; pinos entre ellas
for z in np.arange(z0 + .06, z1 - .04, .085):
    for x in np.arange(x0 + .06, x1 - .04, .07):
        xj, zj = x + rng.normal(0, .006), z + rng.normal(0, .006)
        r_ = rng.random()
        if r_ < .4: tiendas.append([round(xj, 4), round(zj, 4), ys(xj, zj), round(float(rng.random() * 6.28), 2), int(rng.integers(0, 6)), int(rng.random() < .35)])
        elif r_ < .72: caravanas.append([round(xj, 4), round(zj, 4), ys(xj, zj), round(float(rng.choice([0, math.pi]) + rng.normal(0, .15)), 2), int(rng.random() < .3)])
        if rng.random() < .6:
            px, pz = x + .035 + rng.normal(0, .008), z + .04 + rng.normal(0, .008); pinos.append([round(px, 4), round(pz, 4), ys(px, pz), round(float(.8 + rng.random() * .5), 2)])
# recepción y entrada en el lado más cercano a una calle
CAL = C == CID['calzada']; dcal = ndimage.distance_transform_edt(~CAL) / RES
lados = [((x0 + x1) / 2, z0, -math.pi / 2), ((x0 + x1) / 2, z1, math.pi / 2), (x0, (z0 + z1) / 2, math.pi), (x1, (z0 + z1) / 2, 0)]
ex, ez, ea = min(lados, key=lambda l: dcal[pix(l[0], l[1])] if 0 <= pix(l[0], l[1])[0] < H and 0 <= pix(l[0], l[1])[1] < W else 9)
camp = {'rect': [round(x0, 4), round(z0, 4), round(x1, 4), round(z1, 4)], 'y': ys((x0 + x1) / 2, (z0 + z1) / 2), 'entrada': [round(ex, 4), round(ez, 4), ys(ex, ez), round(ea, 3)],
        'tiendas': tiendas, 'caravanas': caravanas, 'pinos': pinos}
print('tiendas', len(tiendas), 'caravanas', len(caravanas), 'pinos', len(pinos))
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json'))); D2['camping'] = camp
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
fj = os.path.join(RAIZ, 'baiona_jardin.json'); J = json.load(open(fj))
dentro = lambda x, z: x0 - .03 < x < x1 + .03 and z0 - .03 < z < z1 + .03
n0 = sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'))
for kk in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'):
    if kk in J: J[kk] = [p for p in J[kk] if not dentro(p[0], p[1])]
J['muros'] = [m for m in J['muros'] if not any(dentro(m[i], m[i + 1]) for i in range(1, len(m) - 2, 3))]
J['lindes'] = [m for m in J['lindes'] if not (dentro(m[1], m[2]) or dentro(m[4], m[5]))]
print('jardín: quitados', n0 - sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras')))
open(fj, 'w').write(json.dumps(J, separators=(',', ':')))
