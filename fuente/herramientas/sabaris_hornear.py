# Sabarís (Baiona), zona B5: urbanización Puente Romano, junto a la Ponte da Ramallosa. Hornea sabaris_detalle.json y quita
# de baiona_jardin.json los muros de cierre de la urbanización (los rehace sabaris.js como murete blanco con sebe alta) y lo
# que cae dentro del club social.
# Referencias: Street View (junio de 2026), satélite de Google Maps y OpenStreetMap (© colaboradores de OSM, ODbL) solo como
# referencia; toda la geometría es propia. El mapa del juego no está georreferenciado aquí: la urbanización se reconoce por
# su trazado (la pradera central alargada con las hileras de adosados a los lados, las calles cortas en peine al este y el
# bucle de la Rúa Erizana al sur), entre la Ponte Nova (x -14.1, z 180.4) y la marisma del Miñor.
# uso:
#   1) glb de la zona a partir de baiona_glb_*.png (ver nigran_hornear.py)
#   2) node bouzas_glbtris.mjs baiona.glb tris.json tierra,verde,verde_paseo,playa,roca,calzada,aceras,edificios,muro_costa,muelles,agua,zocalo
#   3) python3 sabaris_hornear.py tris.json RAIZ_DEL_REPO   (necesita numpy, scipy y opencv; después de bouzas_hornear.py)
import json, sys, math, os
import numpy as np, cv2
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -17.0, -13.0, 181.0, 186.0, 200
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
SUELO = ['agua', 'tierra', 'verde', 'verde_paseo', 'aceras', 'calzada']
CID = {n: i + 1 for i, n in enumerate(SUELO)}
T = json.load(open(TRIS))
def tris(nm):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    if not len(t): return t
    xs, zs = t[:, :, 0], t[:, :, 2]
    return t[(xs.max(1) > X0) & (xs.min(1) < X1) & (zs.max(1) > Z0) & (zs.min(1) < Z1)]
def raster(t, Y, C=None, cid=0, solo_arriba=False):
    for tri in t:
        if solo_arriba:
            n = np.cross(tri[1] - tri[0], tri[2] - tri[0]); nn = np.linalg.norm(n)
            if nn < 1e-12 or abs(n[1]) / nn < .9: continue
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
        sub = Y[j0:j1 + 1, i0:i1 + 1]; u = ins & (y >= sub - .002); sub[u] = y[u]
        if C is not None: C[j0:j1 + 1, i0:i1 + 1][u] = cid
Y = np.full((H, W), -9.0, np.float32); C = np.zeros((H, W), np.uint8)
for nm in SUELO: raster(tris(nm), Y, C, CID[nm])
TOP = np.full((H, W), -9.0, np.float32); raster(tris('edificios'), TOP, solo_arriba=True)
ED = TOP > -5
XX, ZZ = np.meshgrid(X0 + (np.arange(W) + .5) / RES, Z0 + (np.arange(H) + .5) / RES)
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def suelo(x, z, r=.01):
    j, i = pix(x, z); k = max(1, int(r * RES)); sl = (slice(max(0, j - k), j + k + 1), slice(max(0, i - k), i + k + 1)); v = Y[sl][Y[sl] > -5]
    return float(np.median(v)) if v.size else 0.
R4 = lambda v: round(float(v), 4)
# ---------- la urbanización: polígono (de la pradera central a la marisma, del bucle de Erizana a la costa) ----------
PR = [(-15.5, 181.94), (-14.94, 181.38), (-14.13, 181.25), (-13.5, 183.06), (-13.41, 185.06), (-16.0, 185.06), (-16.38, 184.75), (-16.31, 183.38), (-15.75, 182.75)]
mPR = np.zeros((H, W), np.uint8); cv2.fillPoly(mPR, [np.array([[(x - X0) * RES, (z - Z0) * RES] for x, z in PR], np.int32)], 1); mPR = mPR.astype(bool)
# ---------- club social, al sur de la pradera central (como en la realidad, junto al bucle de la Rúa Erizana) ----------
VER = C == CID['verde']; lab, n = ndimage.label(VER); k = lab[pix(-15.45, 184.6)]; PRAD = lab == k
zs_, xs_ = np.nonzero(PRAD); print('pradera x', round(XX[0, xs_.min()], 2), round(XX[0, xs_.max()], 2), 'z', round(ZZ[zs_.min(), 0], 2), round(ZZ[zs_.max(), 0], 2))
def dentro(x0, z0, x1, z1, M=PRAD):
    j0, i0 = pix(x0, z0); j1, i1 = pix(x1, z1); s = M[j0:j1, i0:i1]; return float(s.mean()) if s.size else 0
def bordes_libres(x0, z0, x1, z1):
    j0, i0 = pix(x0, z0); j1, i1 = pix(x1, z1); s = Y[j0:j1, i0:i1]; return float(s[s > -5].min()), float(s[s > -5].max())
# rectángulos [x0,z0,x1,z1] (eje x hacia el este; las pistas, de norte a sur como en la realidad)
CL = {'casa': [-15.77, 184.86, -15.43, 185.06],      # edificio social rojo, mirando a la calle del sur
      'piscina': [-15.74, 184.52, -15.42, 184.69],   # piscina grande (25 x 12,5 m)
      'infantil': [-15.72, 184.40, -15.60, 184.47],  # piscina infantil
      'futbito': [-15.37, 184.30, -15.12, 184.84],   # campo de futbito con malla y focos (18 x 39 m)
      'tenis': [-15.37, 183.72, -15.13, 184.22]}     # pista de tenis con malla y focos (18 x 36 m)
club = {}
for k_, r in CL.items():
    f = dentro(*r); lo, hi = bordes_libres(*r); club[k_] = [R4(v) for v in r] + [R4(lo), R4(hi)]
    print('club', k_, r, 'en la pradera', round(f, 3), 'suelo', round(lo, 3), round(hi, 3))
# ---------- tejados a cuatro aguas de teja sobre cada edificio de la urbanización ----------
tejados = []
vals = np.unique(np.round(TOP[ED & mPR], 3))
QT = np.round(TOP, 3)
zona_club = np.zeros((H, W), bool)
for r in CL.values():
    j0, i0 = pix(r[0] - .03, r[1] - .03); j1, i1 = pix(r[2] + .03, r[3] + .03); zona_club[j0:j1, i0:i1] = True
quita = []
for v in vals:
    L, nl = ndimage.label((QT == v) & ED & mPR)
    for q in range(1, nl + 1):
        m = L == q; area = m.sum() / RES / RES
        if area < .0016: continue                       # < ~8 m²
        jj, ii = np.nonzero(m)
        if zona_club[jj, ii].mean() > .5: continue      # lo que había en el sitio del club se esconde
        pts = np.stack([ii, jj], 1).astype(np.float32)
        (cx, cz), (w, l), ang = cv2.minAreaRect(pts)
        cx, cz = X0 + (cx + .5) / RES, Z0 + (cz + .5) / RES; w, l = (w + 1) / RES, (l + 1) / RES
        fill = area / max(w * l, 1e-9)
        if fill < .72 or min(w, l) < .04: continue
        a = math.radians(ang)
        if w < l: w, l = l, w; a += math.pi / 2           # w: largo (eje u), l: ancho
        tejados.append([R4(cx), R4(cz), R4(v), R4(w), R4(l), R4(a % math.pi)])
print('tejados', len(tejados))
# sebe alta al fondo del jardín de cada casa (del lado que no da a la calle): en la urbanización cada parcela se cierra con
# murete blanco y sebe recortada de 1,5-2 m (Street View)
LIBRE = np.isin(C, [CID['tierra'], CID['verde'], CID['verde_paseo']]) & ~ED & mPR
sebes = []
for cx, cz, y, w, l, a in tejados:
    c, s_ = math.cos(a), math.sin(a)
    for lado in (-1, 1):
        for d in (.05, .04):
            off = lado * (l / 2 + d); px_, pz_ = cx - s_ * off, cz + c * off
            ok = True; P = []
            for f in (-.5, -.25, 0, .25, .5):
                x, z = px_ + c * w * f, pz_ + s_ * w * f; j, i = pix(x, z)
                if not (0 <= j < H and 0 <= i < W) or not LIBRE[j, i] or zona_club[j, i]: ok = False; break
                P.append((x, z))
            if ok:
                (xa, za), (xb, zb) = P[0], P[-1]; sebes.append([R4(xa), R4(za), R4(suelo(xa, za)), R4(xb), R4(zb), R4(suelo(xb, zb))]); break
print('sebes de fondo', len(sebes))
# lo que hay que esconder en el sitio del club (bloques del catastro dentro de la pradera)
jj, ii = np.nonzero(ED & zona_club)
quitaClub = [R4(v) for v in sum(([CL['casa'][0] - .03, CL['casa'][1] - .03], [CL['casa'][2] + .03, CL['casa'][1] - .03], [CL['casa'][2] + .03, CL['casa'][3] + .03], [CL['casa'][0] - .03, CL['casa'][3] + .03]), [])]
ocultar = []
for r in CL.values():
    x0, z0, x1, z1 = r[0] - .03, r[1] - .03, r[2] + .03, r[3] + .03
    ocultar.append([R4(x0), R4(z0), R4(x1), R4(z1), R4(bordes_libres(*r)[0])])
print('bloques en el sitio del club (px)', len(jj))
# ---------- árboles de la pradera (tilos, plátanos, olivos y alguna palmera), fuera del club ----------
rng = np.random.default_rng(7)
arb = []
cand = PRAD & ~ndimage.binary_dilation(zona_club, iterations=6) & (ndimage.distance_transform_edt(PRAD) / RES > .03)
jj, ii = np.nonzero(cand); orden = rng.permutation(len(jj))
for o in orden:
    x, z = XX[jj[o], ii[o]], ZZ[jj[o], ii[o]]
    if any(math.hypot(x - a[0], z - a[1]) < .085 for a in arb): continue
    arb.append([R4(x), R4(z), R4(Y[jj[o], ii[o]]), int(rng.integers(0, 4)), R4(.8 + rng.random() * .5)])
    if len(arb) >= 26: break
# y unos cuantos a lo largo del borde del club
print('árboles', len(arb))
# ---------- muros de cierre de la urbanización: pasan a murete blanco con sebe alta (sabaris.js) ----------
fj = os.path.join(RAIZ, 'baiona_jardin.json'); J = json.load(open(fj))
pip = lambda x, z: cv2.pointPolygonTest(np.array(PR, np.float32), (float(x), float(z)), False) >= 0
setos, resto = [], []
for m in J['muros']:
    P = [(m[i], m[i + 1]) for i in range(1, len(m) - 2, 3)]
    if sum(pip(x, z) for x, z in P) >= len(P) * .6: setos.append(m[1:])
    else: resto.append(m)
print('muros -> setos', len(setos), 'quedan', len(resto))
J['muros'] = resto
enclub = lambda x, z: any(r[0] - .04 < x < r[2] + .04 and r[1] - .04 < z < r[3] + .04 for r in CL.values())
n0 = sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'))
for kk in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras'):
    if kk in J: J[kk] = [p for p in J[kk] if not enclub(p[0], p[1])]
J['lindes'] = [m for m in J['lindes'] if not (enclub(m[1], m[2]) or enclub(m[4], m[5]))]
print('jardín: quitados en el club', n0 - sum(len(J.get(k, [])) for k in ('arboles', 'palmeras', 'arbustos', 'postes', 'parras')))
# farolas de báculo fino a lo largo de las calles de la urbanización (cada ~25 m, en el borde de la acera)
ACE = (C == CID['aceras']) & mPR; CAL = (C == CID['calzada'])
dcal = ndimage.distance_transform_edt(~CAL) / RES
borde = ACE & (dcal < .012) & (dcal > .004)
jj, ii = np.nonzero(borde); orden = rng.permutation(len(jj)); far = []
for o in orden:
    x, z = XX[jj[o], ii[o]], ZZ[jj[o], ii[o]]
    if any(math.hypot(x - a[0], z - a[1]) < .34 for a in far): continue
    # mira a la calzada
    j, i = jj[o], ii[o]; sl = (slice(max(0, j - 8), j + 9), slice(max(0, i - 8), i + 9)); cj, ci = np.nonzero(CAL[sl])
    if not len(cj): continue
    k2 = np.argmin((cj - min(8, j)) ** 2 + (ci - min(8, i)) ** 2); cxk, czk = XX[0, max(0, i - 8) + ci[k2]], ZZ[max(0, j - 8) + cj[k2], 0]
    far.append([R4(x), R4(z), R4(Y[j, i]), R4(math.atan2(czk - z, cxk - x))])
print('farolas', len(far))
OUT = {'v': 1, 'pr': [[R4(x), R4(z)] for x, z in PR], 'club': club, 'ocultar': ocultar, 'tejados': tejados, 'arboles': arb, 'setos': setos, 'sebes': sebes, 'farolas': far}
open(os.path.join(RAIZ, 'sabaris_detalle.json'), 'w').write(json.dumps(OUT, separators=(',', ':')))
open(fj, 'w').write(json.dumps(J, separators=(',', ':')))
# imagen de control
im = np.zeros((H, W, 3), np.uint8); pal = np.array([(0, 0, 0), (40, 80, 160), (215, 200, 170), (90, 160, 70), (120, 190, 90), (170, 170, 175), (60, 60, 70)], np.uint8); im[:] = pal[C]
im[ED] = (230, 120, 90)
for t in tejados:
    cx, cz, y, w, l, a = t; c, s = math.cos(a), math.sin(a)
    pts = [(cx + u * c - v * s, cz + u * s + v * c) for u, v in [(-w / 2, -l / 2), (w / 2, -l / 2), (w / 2, l / 2), (-w / 2, l / 2)]]
    cv2.polylines(im, [np.array([[(x - X0) * RES, (z - Z0) * RES] for x, z in pts], np.int32)], True, (255, 255, 255), 1)
for k_, r in CL.items(): cv2.rectangle(im, (int((r[0] - X0) * RES), int((r[1] - Z0) * RES)), (int((r[2] - X0) * RES), int((r[3] - Z0) * RES)), (255, 0, 255), 2)
for a in arb: cv2.circle(im, (int((a[0] - X0) * RES), int((a[1] - Z0) * RES)), 5, (0, 90, 0), -1)
for a in far: cv2.circle(im, (int((a[0] - X0) * RES), int((a[1] - Z0) * RES)), 3, (255, 255, 0), -1)
for s in setos:
    P = [(s[i], s[i + 1]) for i in range(0, len(s), 3)]; cv2.polylines(im, [np.array([[(x - X0) * RES, (z - Z0) * RES] for x, z in P], np.int32)], False, (0, 255, 0), 2)
cv2.polylines(im, [np.array([[(x - X0) * RES, (z - Z0) * RES] for x, z in PR], np.int32)], True, (255, 0, 0), 2)
for sb in sebes: cv2.line(im, (int((sb[0] - X0) * RES), int((sb[1] - Z0) * RES)), (int((sb[3] - X0) * RES), int((sb[4] - Z0) * RES)), (0, 200, 255), 3)
cv2.imwrite(os.environ.get('CTRL', 'sabaris_ctrl.png'), im[:, :, ::-1])
