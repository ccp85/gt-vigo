# Baiona, playas de Monterreal y sus accesos (baiona2.js). Añade a baiona2_detalle.json la clave 'praiasM':
#  · las cuatro playas al pie de la fortaleza (según OpenStreetMap: Ribeira al sur, Cuncheira al oeste, Barbeira dentro del
#    porto y Os Frades al noroeste), cada una con su recinto (para pintar o no la arena) y sus accesos: escaleiras de
#    granito con pasamanos desde el paseo de Monte Boi o la calle hasta la arena (una rampa en Os Frades), y ducha y
#    letrero junto a cada acceso;
#  · la Cuncheira es de cantos rodados: posiciones de los cantos (granito gris y beige, de puño a bolo).
# Referencias: OpenStreetMap (© colaboradores de OSM, ODbL), el folleto de Turismo de Galicia (paseo de Monte Boi) y la
# ortofoto del IGN. Toda la geometría es propia.
# uso: python3 baiona_praias_hornear.py tris.json RAIZ_DEL_REPO
import json, sys, math, os
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -52.0, -44.0, 165.0, 174.5, 80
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
R4 = lambda v: round(float(v), 4)
PLA = C == CID['playa']; MAR = (C == 0) | (C == CID['agua'])
PASO = np.isin(C, [CID['aceras'], CID['calzada'], CID['verde_paseo'], CID['muelles']])
lab, nl = ndimage.label(PLA)
# semillas: el centro de cada playa en el juego (las cuatro de OSM, en su sitio relativo a la fortaleza)
SEM = {'ribeira': (-47.09, 172.34), 'cuncheira': (-49.56, 171.29), 'barbeira': (-46.42, 169.52), 'frades': (-49.65, 167.49)}
NOM = {'ribeira': 'Praia da Ribeira', 'cuncheira': 'Praia da Cuncheira', 'barbeira': 'Praia da Barbeira', 'frades': 'Praia dos Frades'}
# el paseo de Monte Boi (la senda de baiona.js alrededor de la fortaleza) también es paso
D1 = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json'))); YS = np.full((H, W), np.nan, np.float32)
for sd in D1['monterreal'].get('senda', []):
    for q in range(0, len(sd) - 2, 3):
        j, i = pix(sd[q], sd[q + 1])
        if 0 <= j < H and 0 <= i < W: PASO[max(0, j - 1):j + 2, max(0, i - 1):i + 2] = True; YS[max(0, j - 1):j + 2, max(0, i - 1):i + 2] = sd[q + 2]
Y = np.where(np.isfinite(YS), YS, Y)
dpaso, ipaso = ndimage.distance_transform_edt(~PASO, return_indices=True)
out = {}; rng = np.random.default_rng(21)
for k, (sx, sz) in SEM.items():
    j, i = pix(sx, sz); li = lab[j, i]
    if not li:
        d = ndimage.distance_transform_edt(lab == 0, return_indices=True)[1]; li = lab[d[0][j, i], d[1][j, i]]
    m = lab == li; area = m.sum() / RES / RES
    ys, xs = np.nonzero(m)
    # borde de tierra de la playa: arena pegada a algo que no es mar ni arena
    tierra = ~MAR & ~PLA
    bt = m & ndimage.binary_dilation(tierra, iterations=2)
    by, bx = np.nonzero(bt)
    acc = []
    if len(bx):
        # candidatos: borde de tierra con un paso (acera, calle, paseo) cerca; se cogen 1-3 separados
        dd = dpaso[by, bx] / RES; o = np.argsort(dd); usados = []
        nmax = 3 if k == 'ribeira' else (2 if area > .25 else 1)
        for q in o:
            if dd[q] > (.6 if k == 'frades' else .35): break
            bxw, bzw = XX[by[q], bx[q]], ZZ[by[q], bx[q]]
            if any(math.hypot(bxw - a, bzw - b) < .35 for a, b in usados): continue
            jp, ip = ipaso[0][by[q], bx[q]], ipaso[1][by[q], bx[q]]
            wx, wz = XX[jp, ip], ZZ[jp, ip]; yw = float(Y[jp, ip])
            # punto en la arena, un poco hacia dentro
            dx, dz = bxw - wx, bzw - wz; L = math.hypot(dx, dz) or 1; ux, uz = dx / L, dz / L
            ax, az = bxw + ux * .03, bzw + uz * .03; ja, ia = pix(ax, az)
            if not (0 <= ja < H and 0 <= ia < W) or not PLA[ja, ia]: ax, az, ja, ia = bxw, bzw, by[q], bx[q]
            yb = float(Y[ja, ia])
            acc.append([R4(wx), R4(wz), R4(yw), R4(ax), R4(az), R4(yb), 1 if k == 'frades' else 0]); usados.append((bxw, bzw))
            if len(acc) >= nmax: break
    rec = [R4(XX[m].min()), R4(ZZ[m].min()), R4(XX[m].max()), R4(ZZ[m].max())]
    P = {'nombre': NOM[k], 'rect': rec, 'area': round(area, 3), 'accesos': acc, 'cen': [R4(XX[m].mean()), R4(ZZ[m].mean())]}
    if k == 'cuncheira':
        # cantos rodados por toda la playa (más grandes arriba, junto al muro; más finos junto al agua)
        dmar = ndimage.distance_transform_edt(~MAR) / RES
        n = int(area * 5200); sel = rng.choice(len(xs), min(n, len(xs)), replace=False); C_ = []
        for q in sel:
            x, z = XX[ys[q], xs[q]] + rng.normal(0, .004), ZZ[ys[q], xs[q]] + rng.normal(0, .004)
            g = min(1.0, float(dmar[ys[q], xs[q]]) / .25)
            C_.append([R4(x), R4(z), R4(Y[ys[q], xs[q]]), round(float((.0025 + .006 * g) * (.6 + .8 * rng.random())), 4), round(float(rng.random()), 2)])
        P['cantos'] = C_
    if k == 'frades':
        # bolos de granito en los extremos de la playa (las rocas que la cierran)
        ed = m & ~ndimage.binary_erosion(m, iterations=3); ey, ex = np.nonzero(ed); B = []
        for q in rng.choice(len(ex), min(40, len(ex)), replace=False):
            B.append([R4(XX[ey[q], ex[q]]), R4(ZZ[ey[q], ex[q]]), R4(Y[ey[q], ex[q]]), round(float(.01 + .02 * rng.random()), 3), round(float(rng.random()), 2)])
        P['bolos'] = B
    out[k] = P
    print(k, 'área', round(area, 3), 'accesos', len(acc), 'cantos', len(P.get('cantos', [])), 'bolos', len(P.get('bolos', [])))
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json'))); D2['praiasM'] = out
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
# explanada del Parador, piscina y tenis sin pinos encima (el pinar queda detrás, como en las fotos)
PR = D2.get('parador', {}); libres = []
if 'torre' in PR: libres.append((PR['torre'][0], PR['torre'][1], .34))
if 'balaustrada' in PR: libres.append(((PR['balaustrada'][0] + PR['balaustrada'][2]) / 2, (PR['balaustrada'][1] + PR['balaustrada'][3]) / 2, .22))
for k in ('piscina', 'tenis'):
    if k in PR: libres.append((PR[k][0], PR[k][1], max(PR[k][4], PR[k][5]) / 2 + .06))
fj = os.path.join(RAIZ, 'baiona_jardin.json'); J = json.load(open(fj)); n0 = len(J['arboles'])
J['arboles'] = [t for t in J['arboles'] if not any(math.hypot(t[0] - a, t[1] - b) < r for a, b, r in libres)]
print('parador: pinos quitados', n0 - len(J['arboles']))
open(fj, 'w').write(json.dumps(J, separators=(',', ':')))
