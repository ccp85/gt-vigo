# Baiona con detalle, zonas 3 a 5 (baiona2.js): Monte Sansón y la Virxe da Rocha, Ensanche y Cruceiro da Trindade,
# Santa Marta y la praia da Ladeira. Hornea baiona2_detalle.json y limpia baiona_jardin.json donde van los monumentos.
# Referencias: Street View, OpenStreetMap (© colaboradores de OSM, ODbL) y la ortofoto del IGN (solo como referencia;
# todo lo que sale en el juego es geometría propia).
# uso (como baiona_hornear.py):
#   1) glb de la zona a partir de baiona_glb_*.png (ver nigran_hornear.py)
#   2) node bouzas_glbtris.mjs baiona.glb tris.json tierra,verde,verde_paseo,playa,roca,calzada,aceras,edificios,muro_costa,muelles,agua,zocalo,barcos,piezas
#   3) parcelas: bouzas_raster.py y bouzas_hornear.py con los ajustes de Baiona (ver su cabecera) -> baiona_jardin.json
#   4) python3 baiona2_hornear.py tris.json RAIZ_DEL_REPO
import json, sys, math, os
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -64.0, -20.0, 160.0, 190.0, 40
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
ORDER = ['agua', 'tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muro_costa', 'muelles', 'zocalo', 'aceras', 'calzada', 'edificios', 'barcos', 'piezas']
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
MAR = (C == 0) | (C == CID['agua']) | (C == CID['barcos'])
SUELO = np.isin(C, [CID[n] for n in ('tierra', 'verde', 'verde_paseo', 'roca')])
ED = C == CID['edificios']; CAL = C == CID['calzada']; PLA = C == CID['playa']
dmar = ndimage.distance_transform_edt(~MAR) / RES
ded = ndimage.distance_transform_edt(~ED) / RES
dcal = ndimage.distance_transform_edt(~CAL) / RES
dnopla = ndimage.distance_transform_edt(PLA) / RES                 # dentro de la playa: distancia a lo que no es playa
R4 = lambda v: round(float(v), 4)
def media(x, z, r=.02):
    j, i = pix(x, z); k = max(1, int(r * RES)); sl = (slice(max(0, j - k), j + k + 1), slice(max(0, i - k), i + k + 1))
    s = Y[sl][~MAR[sl] & (Y[sl] > -5)]
    return float(np.median(s)) if s.size else 0.0
def haciamar(x, z, r=.6):
    # dirección (ángulo en x,z) hacia el mar más cercano
    j, i = pix(x, z); k = int(r * RES); sl = (slice(max(0, j - k), j + k + 1), slice(max(0, i - k), i + k + 1))
    m = MAR[sl]; ys, xs = np.nonzero(m)
    if not len(xs): return 0.0
    dx = XX[sl][ys, xs] - x; dz = ZZ[sl][ys, xs] - z; d = np.hypot(dx, dz); o = np.argsort(d)[:60]
    return float(math.atan2(dz[o].mean(), dx[o].mean()))
OUT = {}
# ---------- 1) Monte Sansón: la Virxe da Rocha en la cima, mirando al mar ----------
# como la de verdad (ortofoto del IGN y OpenStreetMap): en la ladera norte del Monte Sansón, a unos 140 m de la orilla
# (la PO-552 pasa abajo, entre ella y el mar) y mirando al mar; en lo más alto de esa franja
cand = SUELO & ~ED & (np.hypot(XX - (-57.8), ZZ - 174.4) < 3.5) & (ded > .08) & (dcal > .06) & (dmar > 1.6) & (dmar < 1.95) & (ZZ < 174.5)
k = np.argmax(np.where(cand, Y, -9)); vx, vz = XX.flat[k], ZZ.flat[k]
OUT['virxe'] = [R4(vx), R4(vz), R4(media(vx, vz, .03)), R4(haciamar(vx, vz, 4.0))]
# ---------- 2) Santa Marta: la capela en la península, con su cruceiro ----------
cand = SUELO & ~ED & (XX > -36.4) & (XX < -33.0) & (ZZ > 177.6) & (ZZ < 180.25) & (dcal > .03)   # la punta de la península, al norte de la vía
k = np.argmax(np.where(cand, dmar * 1.0 + np.minimum(ded, .1) * .5 + np.minimum(dcal, .08), -9)); mx, mz = XX.flat[k], ZZ.flat[k]
# la puerta mira a tierra (al contrario que el mar)
OUT['marta'] = [R4(mx), R4(mz), R4(media(mx, mz, .02)), R4(haciamar(mx, mz, .8) + math.pi), R4(min(.14, float(dmar.flat[k]) * 1.6))]
# ---------- 3) Cruceiro da Santísima Trindade: posición relativa a la Colexiata (Street View/OSM) ----------
D1 = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json')))
cx, cz = D1['colexiata']['x'], D1['colexiata']['z']
e, n = 436.0, -150.0                                             # metros al este y al norte de la Colexiata
tx, tz = cx + .01116 * e - .0011 * n, cz - .0013 * e - .0109 * n
cand = (SUELO | (C == CID['aceras'])) & ~ED & (dcal > .035) & (dcal < .14) & (ded > .06)
k = np.argmin(np.where(cand, np.hypot(XX - tx, ZZ - tz), 9)); kx, kz = XX.flat[k], ZZ.flat[k]
j, i = pix(kx, kz); rr = int(.15 * RES); sl = (slice(j - rr, j + rr + 1), slice(i - rr, i + rr + 1)); ys, xs = np.nonzero(CAL[sl])
a_cal = math.atan2((ZZ[sl][ys, xs] - kz).mean(), (XX[sl][ys, xs] - kx).mean()) if len(xs) else 0.0
OUT['trindade'] = [R4(kx), R4(kz), R4(media(kx, kz, .02)), R4(a_cal)]
# ---------- 4) praias: pasarelas de madera, torres de socorrista y barrón en la duna ----------
lab, nl = ndimage.label(PLA)
praias = []
for li in range(1, nl + 1):
    m = lab == li; area = m.sum() / RES / RES
    if area < .4: continue
    P = np.c_[XX[m], ZZ[m]]; cen = P.mean(0)
    if cen[0] > -24: continue                                      # Playa América ya va en nigran.js
    _, s_, vt = np.linalg.svd(P - cen, full_matrices=False); d = vt[0]
    if d[0] < 0: d = -d
    nrm = np.array([-d[1], d[0]])
    jx, ix = pix(*(cen + nrm * .3))
    if 0 <= jx < H and 0 <= ix < W and MAR[jx, ix]: nrm = -nrm          # nrm: hacia tierra
    s = (P - cen) @ d; L = s.max() - s.min()
    pas, tor, bar = [], [], []
    # pasarelas: cada ~0,5 u, desde el borde de tierra hasta un 55 % del ancho de la arena
    for t in np.arange(s.min() + .25, s.max() - .2, .55 if L > 3 else max(.4, L / 2.5)):
        q = cen + d * t
        # recorre la normal: busca el borde de tierra y el del mar
        ks = np.arange(-1.2, 1.2, .01); pts = q + np.outer(ks, nrm); inb = []
        for p in pts:
            jj, ii = pix(*p); inb.append(0 <= jj < H and 0 <= ii < W and PLA[jj, ii])
        inb = np.array(inb)
        if inb.sum() < 4: continue
        kk = np.nonzero(inb)[0]; a_, b_ = ks[kk.min()], ks[kk.max()]     # a_: lado del mar, b_: lado de tierra
        w = b_ - a_
        if w < .06: continue
        p1 = q + nrm * (b_ + .02); p0 = q + nrm * (b_ - w * .55)
        pas.append([R4(p1[0]), R4(p1[1]), R4(media(*p1, .01)), R4(p0[0]), R4(p0[1]), R4(media(*p0, .01))])
    # torres de socorrista: a un tercio del ancho desde el mar, una cada ~3 u
    nt = max(1, int(L / 3.2)) if area > .8 else 0
    for kq in range(nt):
        t = s.min() + L * (kq + .5) / nt; q = cen + d * t
        ks = np.arange(-1.2, 1.2, .01); pts = q + np.outer(ks, nrm)
        inb = np.array([(lambda jj, ii: 0 <= jj < H and 0 <= ii < W and PLA[jj, ii])(*pix(*p)) for p in pts])
        if inb.sum() < 4: continue
        kk = np.nonzero(inb)[0]; a_, b_ = ks[kk.min()], ks[kk.max()]
        p = q + nrm * (a_ + (b_ - a_) * .45)
        tor.append([R4(p[0]), R4(p[1]), R4(media(*p, .01)), R4(math.atan2(-nrm[1], -nrm[0]))])
    # barrón y carriola en la parte de atrás de la arena (la duna), solo en playas anchas
    if area > 1.5:
        rng = np.random.default_rng(li)
        back = m & (ndimage.distance_transform_edt(~(~PLA & ~MAR)) / RES < .09)
        ys, xs = np.nonzero(back)
        for o in rng.choice(len(xs), min(len(xs), int(area * 160)), replace=False):
            x, z = XX[ys[o], xs[o]], ZZ[ys[o], xs[o]]
            bar.append([R4(x), R4(z), R4(Y[ys[o], xs[o]]), round(float(rng.random()), 2)])
    praias.append({'cen': [R4(cen[0]), R4(cen[1])], 'area': round(area, 2), 'pasarelas': pas, 'torres': tor, 'barron': bar})
    print('praia', np.round(cen, 2), round(area, 2), len(pas), len(tor), len(bar))
OUT['praias'] = praias
# borde de la arena con el mar (para no poner sillería en el faldón de las playas): un punto cada ~0,03
borde = PLA & ndimage.binary_dilation(MAR, iterations=2); ys, xs = np.nonzero(borde)
q = np.round(np.c_[XX[ys, xs], ZZ[ys, xs]] / .03).astype(int); _, iu = np.unique(q, axis=0, return_index=True)
OUT['arena'] = [[R4(XX[ys[i], xs[i]]), R4(ZZ[ys[i], xs[i]])] for i in sorted(iu)]
print('borde de arena', len(OUT['arena']))
# ---------- 5) frente marítimo: eje de la avenida del porto para los colores de las fachadas (se copia en baiona2.js) ----------
ancho = ndimage.distance_transform_edt(CAL) / RES
VIA = ndimage.binary_dilation(ancho > .07, iterations=int(.1 * RES)) & CAL & (XX > -49) & (XX < -37) & (ZZ > 171) & (ZZ < 179) & (dmar < .35)
P = np.c_[XX[VIA], ZZ[VIA]]
if len(P):
    cen = P.mean(0); _, _, vt = np.linalg.svd(P - cen, full_matrices=False); d = vt[0]; s = (P - cen) @ d
    eje = [P[(s >= t) & (s < t + .6)].mean(0).round(2).tolist() for t in np.arange(s.min(), s.max(), .6) if ((s >= t) & (s < t + .6)).sum()]
    print('eje avenida', eje)
OUT['eje'] = eje
print(json.dumps({k: OUT[k] for k in ('virxe', 'marta', 'trindade')}))
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(OUT, separators=(',', ':')))
# ---------- 6) fuera del jardín lo que cae donde van los monumentos ----------
fj = os.path.join(RAIZ, 'baiona_jardin.json')
if os.path.exists(fj):
    J = json.load(open(fj))
    libres = [(OUT['virxe'][0], OUT['virxe'][1], .32), (OUT['marta'][0], OUT['marta'][1], .2), (OUT['trindade'][0], OUT['trindade'][1], .07)]
    fuera = lambda x, z: any(math.hypot(x - a, z - b) < r for a, b, r in libres)
    n0 = sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'))
    for kk in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'):
        if kk in J: J[kk] = [p for p in J[kk] if not fuera(p[0], p[1])]
    for kk in ('muros',):
        J[kk] = [m for m in J[kk] if not any(fuera(m[i], m[i + 1]) for i in range(1, len(m) - 2, 3))]
    for kk in ('lindes',):
        J[kk] = [m for m in J[kk] if not (fuera(m[1], m[2]) or fuera(m[4], m[5]))]
    if 'cables' in J:
        J['cables'] = [c for c in J['cables'] if not (fuera(c[0], c[1]) or fuera(c[3], c[4]))] if J['cables'] and len(J['cables'][0]) >= 6 else J['cables']
    print('jardín: quitados', n0 - sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras')))
    open(fj, 'w').write(json.dumps(J, separators=(',', ':')))
