# Zona nueva «Peinador: aeropuerto y aeroclub» (fuera del mapa de siempre, al este de Lavadores).
# Hornea: peinador.glb (terreno, verde, calzada, aceras, marcas), peinador_celdas.png (tipos de celda y altura, como
# vigo_mapa pero solo de la zona nueva), peinador_inst.json (árboles y farolas) y peinador_datos.json (lo que monta
# fuente/peinador.js: terminal, torre, aviones, aeroclub, casas, valla, luces).
# uso: python3 peinador_hornear.py CARPETA_DEL_JUEGO este_tris.json SALIDA/
#   este_tris.json: node bouzas_glbtris.mjs este.glb este_tris.json tierra,calzada  (este_glb_1.png desempaquetado)
# Escala del juego: 1 m = 0,0139 u (horizontal y vertical). Sin datos de relieve reales a mano: la meseta de Peinador
# a ~3,6 u (261 m), el resto se rellena de forma suave (laplaciana) desde el borde de Lavadores y con lomas de ruido.
# Posiciones aproximadas por Google Maps: la pista 01/19 (2.385 m, rumbo ~012°) al este de la terminal; el aeroclub en
# el lado oeste, hacia la cabecera 01 (sur). La Avenida do Aeroporto sigue desde donde acaba en la zona 'este' (x=140).
import json, gzip, sys, os, math, numpy as np
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from PIL import Image
import shapely
from shapely.geometry import Polygon, Point, LineString, box as sbox
from shapely.ops import unary_union
import mapbox_earcut as earcut

REPO, ESTE, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
K = .0139
rng = np.random.default_rng(261)

# ------------------------------------------------------------------ mapa de siempre
MJ = json.load(open(os.path.join(REPO, 'vigo_mapa.json')))
MA = np.frombuffer(gzip.open(os.path.join(REPO, 'vigo_mapa.rgba.gz')).read(), np.uint8).reshape(MJ['h'], MJ['w'], 4)
MT = np.round(MA[..., 0] / 40).astype(np.int16); MZ = MA[..., 1] / 255 * MJ['zmax']
def base(x, z):
    i = np.round((np.asarray(x) - MJ['ox']) * MJ['res']).astype(int); j = np.round((np.asarray(z) - MJ['oy']) * MJ['res']).astype(int)
    ok = (i >= 0) & (j >= 0) & (i < MJ['w']) & (j < MJ['h'])
    t = np.full(i.shape, -1, np.int16); zz = np.zeros(i.shape)
    t[ok] = MT[j[ok], i[ok]]; zz[ok] = MZ[j[ok], i[ok]]
    return t, zz

# ------------------------------------------------------------------ marco del aeropuerto
RC = np.array([186.0, 0.0])                     # centro de la pista
ANG = math.radians(12)
D = np.array([math.sin(ANG), -math.cos(ANG)])  # a lo largo de la pista, hacia el norte (cabecera 19)
E = np.array([math.cos(ANG), math.sin(ANG)])   # de través, hacia el este
def P(t, s): return RC + t * D + s * E
def TS(x, z):
    v = np.stack([np.asarray(x) - RC[0], np.asarray(z) - RC[1]], -1)
    return v @ D, v @ E
def rect(t0, t1, s0, s1): return Polygon([P(t0, s0), P(t1, s0), P(t1, s1), P(t0, s1)])
HA = 3.60                                       # meseta (261 m)
RW_L, RW_W = 2385 * K, 45 * K                    # pista
TW_S, TW_W = -2.6, 23 * K                        # calle de rodaje paralela (eje de través y ancho)

# ------------------------------------------------------------------ caja y rejilla
X0, X1, Z0, Z1, S = 139.0, 197.0, -23.0, 24.0, 0.2
NX, NZ = int(round((X1 - X0) / S)) + 1, int(round((Z1 - Z0) / S)) + 1
GX, GZ = np.meshgrid(X0 + np.arange(NX) * S, Z0 + np.arange(NZ) * S)
bt, bz = base(GX + .05, GZ)
MINE = (bt == 6) | (bt == -1)
MINE[:, GX[0] < 140.0 - 1e-6] = False
# borde de Lavadores (x = 140): alturas exactas de la tierra de la zona 'este'
ET = json.load(open(ESTE)); et = np.array(ET['tierra']).reshape(-1, 3)
ee = et[np.abs(et[:, 0] - 140.0) < 1e-3]; ee = ee[np.argsort(ee[:, 2])]
ez, ix = np.unique(ee[:, 2], return_index=True); eh = ee[ix, 1]
i140 = int(round((140.0 - X0) / S)); EDGE = np.zeros(NZ, bool)
for jj in range(NZ):
    z = GZ[jj, 0]
    if ez[0] - .01 <= z <= ez[-1] + .01 and not MINE[jj, i140 - 1] and not MINE[jj, i140]:
        pass
    if ez[0] - .01 <= z <= ez[-1] + .01 and (bt[jj, i140 - 2] not in (6, -1)):
        EDGE[jj] = True
# la avenida en la zona 'este' (plano de su calzada en x≈140, para empalmar sin escalón)
ec = np.array(ET['calzada']).reshape(-1, 3); m = (ec[:, 0] > 139.88) & (ec[:, 2] > 10.25) & (ec[:, 2] < 10.95)
AV_A = np.linalg.lstsq(np.c_[np.ones(m.sum()), ec[m][:, 2]], ec[m][:, 1], rcond=None)[0]
print('avenida en x=140: h = %.3f %+.3f·z' % tuple(AV_A))

# ------------------------------------------------------------------ trazado
def catmull(pts, n=40):
    pts = np.array(pts, float); out = []
    P_ = np.vstack([pts[0] - (pts[1] - pts[0]), pts, pts[-1] + (pts[-1] - pts[-2])])
    for i in range(1, len(P_) - 2):
        p0, p1, p2, p3 = P_[i - 1:i + 3]
        for k in range(n):
            u = k / n; u2, u3 = u * u, u * u * u
            out.append(.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3))
    out.append(pts[-1]); return np.array(out)
def resample(L, ds):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; s = np.arange(0, d[-1], ds)
    return np.c_[np.interp(s, d, L[:, 0]), np.interp(s, d, L[:, 1])], s
RB = P(.5, -9.6)                                 # glorieta de la terminal
RB_R, RB_I = .36, .19
u0 = np.array([.6, -.8]); u0 /= np.linalg.norm(u0)
AVP = [[140.0, 10.595], [140.0 + .9 * u0[0], 10.595 + .9 * u0[1]], [144.0, 9.0], [148.5, 8.7], [153.5, 7.6], [158.5, 5.9],
       [163.5, 4.2], [168.2, 2.3], [172.4, .35], [RB[0] - RB_R - .15, RB[1] + .05]]
AV, AVs = resample(catmull(AVP, 60), .05)
AV_W, AC_W = .31, .055                           # calzada (2+2 carriles) y aceras
print('avenida: %.1f u (%.2f km)' % (AVs[-1], AVs[-1] / K / 1000))

# ------------------------------------------------------------------ superficies de la meseta (polígonos)
def rpoly(t0, t1, s0, s1): return rect(t0, t1, s0, s1)
pav = []
pav.append(rpoly(-RW_L / 2, RW_L / 2, -RW_W / 2 - 7.5 * K, RW_W / 2 + 7.5 * K))          # pista y márgenes
for sg in (-1, 1): pav.append(rpoly(sg * RW_L / 2, sg * (RW_L / 2 + 60 * K), -RW_W / 2, RW_W / 2) if sg > 0 else rpoly(-(RW_L / 2 + 60 * K), -RW_L / 2, -RW_W / 2, RW_W / 2))
TW_T = 15.6
pav.append(rpoly(-TW_T, TW_T, TW_S - TW_W / 2, TW_S + TW_W / 2))                     # paralela
CON = [-15.6, -5.2, 5.6, 15.6]
for t in CON: pav.append(rpoly(t - TW_W / 2, t + TW_W / 2, TW_S, 0))                  # salidas a la pista
for t in (-15.6, 15.6):                                                                # ensanche en las esquinas
    pav.append(Point(*P(t, TW_S)).buffer(.3, 16))
AP_T0, AP_T1, AP_S0 = -3.0, 5.6, -4.95
pav.append(rpoly(AP_T0, AP_T1, AP_S0, TW_S - TW_W / 2 + .02))                          # plataforma comercial
GA_T0, GA_T1 = -12.1, -9.1
pav.append(rpoly(GA_T0, GA_T1, -3.98, TW_S - TW_W / 2 + .02))                          # plataforma del aeroclub
pav.append(rpoly(GA_T0 + .9, GA_T0 + 1.45, -4.65, -3.9))                               # delante del hangar del aeroclub
pav.append(rpoly(6.0, 7.1, -4.75, TW_S - TW_W / 2 + .02)); pav.append(rpoly(7.6, 9.3, -4.75, TW_S - TW_W / 2 + .02))      # bomberos (SEI) y hangar de carga
# lado tierra
land = []
land.append(Point(*RB).buffer(RB_R, 48).difference(Point(*RB).buffer(RB_I, 48)))
land.append(rpoly(.5 - .12, .5 + .12, -9.6 + RB_R - .05, -6.1))                         # entrada desde la glorieta
land.append(rpoly(-2.9, 2.9, -6.32, -6.0))                                              # vial de la terminal
land.append(rpoly(.85, 3.2, -9.0, -6.5)); land.append(rpoly(-3.2, .15, -9.0, -6.5))     # aparcamientos P1 y P2
land.append(rpoly(-10.35, -2.6, -6.32, -6.0))                                           # vial de servicio al aeroclub
land.append(rpoly(-10.95, -9.45, -5.95, -5.42))                                         # aparcamiento del aeroclub
land.append(rpoly(-10.35, -9.9, -6.32, -5.9))
land.append(rpoly(2.9, 3.45, -6.32, -5.55))                                             # acceso a la torre
CAL_PLAT = unary_union(pav + land)
ACE_PLAT = unary_union([rpoly(-2.6, 2.6, -6.0, -5.75), rpoly(2.6, 3.45, -6.0, -5.55),
                        rpoly(-10.95, -9.45, -5.42, -5.3)]).difference(CAL_PLAT)
ISLA = Point(*RB).buffer(RB_I, 48)
# meseta: rectángulos con margen
PLAT = unary_union([rpoly(-19.4, 19.4, -6.1, 3.2), rpoly(-13.2, 4.4, -10.4, -6.0)]).buffer(.15)
PLAT_DIR = PLAT.buffer(.25)                     # zona plana fija (Dirichlet) un poco más ancha

# ------------------------------------------------------------------ alturas: laplaciana + lomas
inside = shapely.contains_xy(PLAT_DIR, GX, GZ)
DIRV = np.full(GX.shape, np.nan)
DIRV[~MINE] = bz[~MINE]
for jj in np.where(EDGE)[0]: DIRV[jj, i140] = np.interp(GZ[jj, 0], ez, eh)
DIRV[inside & MINE] = HA
fixed = ~np.isnan(DIRV)
idx = -np.ones(GX.shape, int); free = MINE & ~fixed
idx[free] = np.arange(free.sum()); n = free.sum()
rows, cols, vals, b = [], [], [], np.zeros(n)
for (dj, di) in ((0, 1), (0, -1), (1, 0), (-1, 0)):
    J, I = np.where(free); J2, I2 = J + dj, I + di
    ok = (J2 >= 0) & (J2 < NZ) & (I2 >= 0) & (I2 < NX)
    J, I, J2, I2 = J[ok], I[ok], J2[ok], I2[ok]
    nb_free = free[J2, I2]; nb_fix = fixed[J2, I2] & ~free[J2, I2]
    r = idx[J, I]
    rows += list(r[nb_free | nb_fix]); cols += list(r[nb_free | nb_fix]); vals += [1.0] * int((nb_free | nb_fix).sum())
    rows += list(r[nb_free]); cols += list(idx[J2, I2][nb_free]); vals += [-1.0] * int(nb_free.sum())
    np.add.at(b, r[nb_fix], DIRV[J2, I2][nb_fix])
Amat = sparse.csr_matrix((vals, (rows, cols)), shape=(n, n))
sol = spsolve(Amat, b)
H = DIRV.copy(); H[free] = sol; H[np.isnan(H)] = HA
# lomas: ruido fractal que se apaga junto a lo fijo
def vnoise(x, z, f, seed):
    r = np.random.default_rng(seed); g = r.random((256, 256))
    X, Z = x * f, z * f; i0, j0 = np.floor(X).astype(int), np.floor(Z).astype(int); fx, fz = X - i0, Z - j0
    fx, fz = fx * fx * (3 - 2 * fx), fz * fz * (3 - 2 * fz)
    a = g[j0 % 256, i0 % 256]; b_ = g[j0 % 256, (i0 + 1) % 256]; c = g[(j0 + 1) % 256, i0 % 256]; d = g[(j0 + 1) % 256, (i0 + 1) % 256]
    return (a * (1 - fx) + b_ * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz
FB = sum(vnoise(GX, GZ, f, 10 + k) * a for k, (f, a) in enumerate([(.11, 1), (.23, .5), (.5, .25), (1.1, .12)])) / 1.87 - .5
dfix = ndimage.distance_transform_edt(~fixed) * S
TAP = np.clip(dfix / 3.5, 0, 1); TAP = TAP * TAP * (3 - 2 * TAP)
H = H + FB * 1.1 * TAP
# valle hacia el este (Mos): baja algo lejos de la pista
tt, ss = TS(GX, GZ); H -= np.clip((ss - 5.5) / 6, 0, 1) * .5 * TAP

# ------------------------------------------------------------------ avenida: rasante y explanación
tree = cKDTree(AV)
hs = np.array([ndimage.map_coordinates(H, [[(p[1] - Z0) / S], [(p[0] - X0) / S]], order=1)[0] for p in AV])
hs = ndimage.gaussian_filter1d(hs, 40, mode='nearest')
hs[0] = AV_A[0] + AV_A[1] * AV[0, 1] - .015
hs[-25:] = HA
g = .055 * .05
for it in range(3):
    for i in range(1, len(hs) - 25): hs[i] = np.clip(hs[i], hs[i - 1] - g, hs[i - 1] + g)
    for i in range(len(hs) - 26, 0, -1): hs[i] = np.clip(hs[i], hs[i + 1] - g, hs[i + 1] + g)
hs = ndimage.gaussian_filter1d(hs, 6, mode='nearest'); hs[0] = AV_A[0] + AV_A[1] * AV[0, 1] - .015; hs[-25:] = HA
AVH = hs
dd, ii = tree.query(np.c_[GX.ravel(), GZ.ravel()]); dd = dd.reshape(GX.shape); ii = ii.reshape(GX.shape)
half = AV_W / 2 + AC_W + .03
w = np.clip((dd - half) / .9, 0, 1); w = w * w * (3 - 2 * w)
H = np.where(MINE & ~inside, AVH[ii] * (1 - w) + H * w, H)
H[~MINE] = bz[~MINE] - .02                     # vértices de fuera: bajo la otra zona
for jj in np.where(EDGE)[0]: H[jj, i140] = np.interp(GZ[jj, 0], ez, eh)
H[inside & MINE] = HA
def hgt(x, z): return ndimage.map_coordinates(H, [[(z - Z0) / S], [(x - X0) / S]], order=1)[0]

# ------------------------------------------------------------------ clases del suelo de la zona (verde / tierra de labor)
FN = vnoise(GX, GZ, .35, 77) * .7 + vnoise(GX, GZ, 1.3, 78) * .3
LABOR = np.zeros(GX.shape, bool)   # sin parcelas de tierra: en rejilla de 14 m salían manchas escalonadas
# transición con el resto del mapa (Lavadores y Bembrive): junto al borde la zona sigue como la de al lado (tierra clara
# con fincas verdes sueltas y casas) y se va volviendo verde poco a poco, sin una línea recta de corte.
OLD = ~((bt == 6) | (bt == -1))                                    # tierra de las otras zonas (vigo_mapa)
DOLD = ndimage.distance_transform_edt(~OLD) * S                    # distancia hasta ella
BANDA = 7.0
QB = np.clip(DOLD / BANDA, 0, 1); QB = QB * QB * (3 - 2 * QB)      # 0 en el borde, 1 ya dentro
FV = vnoise(GX, GZ, .8, 301) * .6 + vnoise(GX, GZ, 1.9, 302) * .4
RV = np.empty(FV.size); RV[np.argsort(FV, axis=None)] = np.linspace(0, 1, FV.size); RV = RV.reshape(FV.shape)   # ruido igualado (0..1)
UV = 1 - (.15 + .85 * QB)                                          # en el borde poco verde (fincas sueltas), como Lavadores

# ------------------------------------------------------------------ mallas
MESH = {}
def addm(name, V, F, color):
    if name not in MESH: MESH[name] = {'V': [], 'F': [], 'n': 0, 'c': color}
    m_ = MESH[name]; m_['V'].append(np.asarray(V, np.float32)); m_['F'].append(np.asarray(F, np.int64) + m_['n']); m_['n'] += len(V)
# rejilla de terreno, por trozos de 12 x 12 u
quad_on = np.zeros((NZ - 1, NX - 1), bool)
mm = MINE.astype(np.uint8); quad_on = (mm[:-1, :-1] + mm[1:, :-1] + mm[:-1, 1:] + mm[1:, 1:]) > 0
cx_ = (GX[:-1, :-1] + S / 2); cz_ = (GZ[:-1, :-1] + S / 2)
cov = shapely.contains_xy(CAL_PLAT.buffer(-.12), cx_, cz_)
lab_q = (LABOR[:-1, :-1] | LABOR[1:, 1:]) & quad_on
ver_q = quad_on & ~lab_q & ~cov
tie_q = quad_on & ~cov
def grid_mesh(qmask, name, dy, color, tile=12):
    for tz0 in np.arange(Z0, Z1, tile):
        for tx0 in np.arange(X0, X1, tile):
            j0, j1 = int((tz0 - Z0) / S), min(NZ - 1, int((tz0 + tile - Z0) / S)); i0, i1 = int((tx0 - X0) / S), min(NX - 1, int((tx0 + tile - X0) / S))
            q = qmask[j0:j1, i0:i1]
            if not q.any(): continue
            J, I = np.where(q); J += j0; I += i0
            vid = {}; V = []; F = []
            def v(j, i):
                k = (j, i)
                if k not in vid: vid[k] = len(V); V.append((GX[j, i], H[j, i] + dy, GZ[j, i]))
                return vid[k]
            for j, i in zip(J, I):
                a, b_, c, d = v(j, i), v(j, i + 1), v(j + 1, i), v(j + 1, i + 1)
                F += [(a, c, b_), (b_, c, d)]
            addm(name, V, F, color)
grid_mesh(tie_q, 'tierra', 0, '#ddd5c4')                         # mismos colores que la tierra y el verde de la zona 'este'
# verde: triángulo a triángulo (bordes en diagonal, no en escalera) donde el ruido pasa el umbral de la transición
VM = RV - UV
def verde_mesh(name, dy, color, tile=12):
    for tz0 in np.arange(Z0, Z1, tile):
        for tx0 in np.arange(X0, X1, tile):
            j0, j1 = int((tz0 - Z0) / S), min(NZ - 1, int((tz0 + tile - Z0) / S)); i0, i1 = int((tx0 - X0) / S), min(NX - 1, int((tx0 + tile - X0) / S))
            q = ver_q[j0:j1, i0:i1]
            if not q.any(): continue
            J, I = np.where(q); J += j0; I += i0
            vid = {}; V = []; F = []
            def v(j, i):
                k = (j, i)
                if k not in vid: vid[k] = len(V); V.append((GX[j, i], H[j, i] + dy, GZ[j, i]))
                return vid[k]
            for j, i in zip(J, I):
                if VM[j, i] + VM[j + 1, i] + VM[j, i + 1] > 0: F.append((v(j, i), v(j + 1, i), v(j, i + 1)))
                if VM[j, i + 1] + VM[j + 1, i] + VM[j + 1, i + 1] > 0: F.append((v(j, i + 1), v(j + 1, i), v(j + 1, i + 1)))
            if F: addm(name, V, F, color)
verde_mesh('verde', .006, '#9cc58a')
print('terreno: tierra %d triángulos' % (2 * tie_q.sum()))
# polígonos planos de la meseta
def poly_mesh(geom, name, y, color):
    gs = getattr(geom, 'geoms', [geom])
    for pg in gs:
        if pg.is_empty or pg.area < 1e-6: continue
        rings = [np.array(pg.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in pg.interiors]
        V2 = np.vstack(rings); ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
        tri = earcut.triangulate_float64(V2, ends).reshape(-1, 3)
        V = np.c_[V2[:, 0], np.full(len(V2), y), V2[:, 1]]
        addm(name, V, tri[:, [0, 2, 1]], color)
poly_mesh(CAL_PLAT, 'calzada', HA + .015, '#3b3d45')
poly_mesh(ACE_PLAT, 'aceras', HA + .028, '#b7b3aa')
poly_mesh(ISLA, 'verde_glorieta', HA + .02, '#7aa35f')
# avenida: banda con peralte de empalme al principio
def strip(L, hs_, w0, w1, dy, name, color, bank=None):
    t_ = np.gradient(L, axis=0); t_ /= np.linalg.norm(t_, axis=1)[:, None]; nrm = np.c_[-t_[:, 1], t_[:, 0]]
    V = []; F = []
    for k in range(len(L)):
        for wv in (w0, w1):
            p = L[k] + nrm[k] * wv; y = hs_[k] + dy
            if bank is not None and bank[k] > 0: y = y * (1 - bank[k]) + (AV_A[0] + AV_A[1] * p[1] + dy - .015) * bank[k]
            V.append((p[0], y, p[1]))
    for k in range(len(L) - 1):
        a, b_, c, d = 2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 3
        F += [(a, c, b_), (b_, c, d)]
    addm(name, V, F, color)
cut = len(AV) - 1
for k in range(len(AV)):
    if Point(*AV[k]).distance(Point(*RB)) < RB_R - .02: cut = k; break
AVc, AVHc = AV[:cut + 1], AVH[:cut + 1]
bank = np.clip(1 - AVs[:cut + 1] / 1.5, 0, 1); bank = bank * bank * (3 - 2 * bank)
strip(AVc, AVHc, -AV_W / 2, AV_W / 2, .015, 'calzada', '#3b3d45', bank)
for sg in (-1, 1): strip(AVc, AVHc, sg * AV_W / 2, sg * (AV_W / 2 + AC_W), .028, 'aceras', '#b7b3aa', bank)
# marcas viales (blanco) y pintura amarilla
def quad(c, a, along, across, y, name, color):
    a = np.asarray(a, float); a /= np.linalg.norm(a); n_ = np.array([-a[1], a[0]])
    pts = [c - a * along / 2 - n_ * across / 2, c + a * along / 2 - n_ * across / 2, c + a * along / 2 + n_ * across / 2, c - a * along / 2 + n_ * across / 2]
    addm(name, [(p[0], y, p[1]) for p in pts], [(0, 2, 1), (0, 3, 2)], color)
YL = HA + .0165; WH, AM = '#e8e6df', '#e8b923'
def qts(t, s, along, across, name='lineas', color=WH): quad(P(t, s), D, along, across, YL, name, color)
# pista: bordes, eje, umbrales (teclas de piano), números, zona de toma de contacto y punto de visada
for sg in (-1, 1): qts(0, sg * (RW_W / 2 - .45 * K), RW_L, .9 * K)
t = -RW_L / 2 + 120 * K
while t < RW_L / 2 - 120 * K: qts(t + 15 * K, 0, 30 * K, .9 * K); t += 50 * K
for sg in (-1, 1):
    tu = sg * (RW_L / 2 - 6 * K) - sg * 15 * K
    for k in range(6):
        off = (k + .5) * 3.4 * K + 1.5 * K
        for side in (-1, 1): qts(tu, side * off, 30 * K, 1.8 * K)
    for dist, n_, l_ in ((150, 3, 22.5), (300, 0, 45), (450, 2, 22.5), (600, 2, 22.5), (750, 1, 22.5), (900, 1, 22.5)):
        tc = sg * (RW_L / 2 - dist * K)
        if n_ == 0:
            for side in (-1, 1): qts(tc, side * 9 * K, 45 * K, 9 * K)
        else:
            for side in (-1, 1):
                for q in range(n_): qts(tc, side * (6 * K + q * 3 * K), l_ * K, 1.8 * K)
# números 01 y 19 (siete segmentos, 9 m de ancho y 18 m de alto, leídos desde la aproximación)
SEG = {'0': 'abcdef', '1': 'bc', '9': 'abcdfg'}
def digito(ch, tc, sc, dirn):
    h, w_, k_ = 18 * K, 9 * K, 1.8 * K
    segs = {'a': (h / 2, 0, w_, k_), 'g': (0, 0, w_, k_), 'd': (-h / 2, 0, w_, k_), 'f': (h / 4, -w_ / 2, k_, h / 2), 'b': (h / 4, w_ / 2, k_, h / 2), 'e': (-h / 4, -w_ / 2, k_, h / 2), 'c': (-h / 4, w_ / 2, k_, h / 2)}
    for sgm in SEG[ch]:
        dt, ds_, ws, ls = segs[sgm]
        qts(tc + dirn * dt, sc + dirn * ds_, ls, ws)
for sg, txt in ((-1, '01'), (1, '19')):
    dirn = -sg; tc = sg * (RW_L / 2 - 6 * K - 30 * K - 12 * K - 9 * K)
    digito(txt[0], tc, -dirn * 7 * K, dirn); digito(txt[1], tc, dirn * 7 * K, dirn)
# flechas amarillas en las zonas de parada (galones)
for sg in (-1, 1):
    for k in range(4):
        tc = sg * (RW_L / 2 + (10 + k * 13) * K)
        for side in (-1, 1): quad(P(tc + sg * side * 0 * K, side * 8 * K), D * 1 + E * side * sg * .9, 18 * K, 1.5 * K, YL, 'pintura_amarilla', AM)
# rodaje: eje amarillo, salidas y punto de espera
qts(0, TW_S, 2 * TW_T, .3 * K, 'pintura_amarilla', AM)
for tcn in CON:
    quad(P(tcn, TW_S / 2), E, -TW_S, .3 * K, YL, 'pintura_amarilla', AM)
    for q in range(4): quad(P(tcn, -RW_W / 2 - 75 * K + (q - 1.5) * .5 * K), D, TW_W * .95, .3 * K, YL, 'pintura_amarilla', AM)
for sg in (-1, 1): qts(0, TW_S + sg * (TW_W / 2 - .4 * K), 2 * TW_T, .25 * K, 'pintura_amarilla', AM)
# puestos de estacionamiento: líneas de entrada (nariz hacia la terminal)
STANDS = [(-1.15, 'A320'), (0.0, 'A320'), (1.15, 'A321'), (3.15, 'ATR'), (4.45, 'A320')]
for tc, ty in STANDS:
    quad(P(tc, (AP_S0 + TW_S) / 2 + .2), E, (TW_S - AP_S0) - .25, .3 * K, YL, 'pintura_amarilla', AM)
    qts(tc, AP_S0 + .62, 4 * K, 6 * K, 'pintura_amarilla', AM)
    for sg in (-1, 1): quad(P(tc + sg * .37, (AP_S0 + TW_S) / 2), E, (TW_S - AP_S0) - .1, .25 * K, YL + .0001, 'lineas', WH)
# aeroclub: puestos de avionetas
for k in range(6): quad(P(GA_T0 + .5 + k * .42, -3.35), E, .5, .2 * K, YL, 'pintura_amarilla', AM)
# aparcamientos: plazas
for (ta, tb) in ((.85, 3.2), (-3.2, .15)):
    for sr in (-8.9, -8.1, -7.35, -6.6):
        t = ta + .05
        while t < tb - .03:
            qts(t, sr + .035 if sr < -8.5 else sr, .15 * K, 5 * K * .9); t += 2.5 * K
    for sr in (-8.5, -7.0): qts((ta + tb) / 2, sr, tb - ta - .1, .15 * K)
# avenida: eje continuo doble y líneas de carril discontinuas
for k in range(0, cut - 1, 1):
    if AVs[k] < .4: continue
    a = AVc[k + 1] - AVc[k]; c = (AVc[k + 1] + AVc[k]) / 2; nn = np.array([-a[1], a[0]]) / np.linalg.norm(a); y = (AVHc[k] + AVHc[k + 1]) / 2 + .0165
    for off in (-.15 * K * 2, .15 * K * 2): quad(c + nn * off, a, .05, .15 * K, y, 'lineas', WH)
    if (AVs[k] % .7) < .3:
        for off in (-AV_W / 4, AV_W / 4): quad(c + nn * off, a, .05, .12 * K, y, 'lineas', WH)
    for off in (-AV_W / 2 + .3 * K, AV_W / 2 - .3 * K): quad(c + nn * off, a, .05, .15 * K, y, 'lineas', WH)

# ------------------------------------------------------------------ escribir GLB (sin compresión; gltfpack lo comprime después)
def glb(path):
    mats = []; matid = {}; meshes = []; nodes = []; acc = []; bvs = []; blob = bytearray()
    def put(arr, target):
        nonlocal blob
        while len(blob) % 4: blob.append(0)
        off = len(blob); blob += arr.tobytes(); bvs.append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.nbytes, 'target': target}); return len(bvs) - 1
    for name, m_ in MESH.items():
        V = np.vstack(m_['V']).astype(np.float32); F = np.vstack(m_['F']).astype(np.uint32)
        col = m_['c']; mname = name.split('_')[0] if name.split('_')[0] in ('calzada', 'aceras', 'tierra', 'verde', 'lineas') else name
        if mname not in matid:
            r_, g_, b_ = [int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)]; lin = lambda c: (c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4
            matid[mname] = len(mats); mats.append({'name': mname, 'doubleSided': True, 'pbrMetallicRoughness': {'baseColorFactor': [lin(r_), lin(g_), lin(b_), 1], 'roughnessFactor': .9, 'metallicFactor': 0}})
        bv = put(V, 34962); acc.append({'bufferView': bv, 'componentType': 5126, 'count': len(V), 'type': 'VEC3', 'min': V.min(0).tolist(), 'max': V.max(0).tolist()}); pa = len(acc) - 1
        bi = put(F.ravel(), 34963); acc.append({'bufferView': bi, 'componentType': 5125, 'count': F.size, 'type': 'SCALAR'}); ia = len(acc) - 1
        meshes.append({'name': name, 'primitives': [{'attributes': {'POSITION': pa}, 'indices': ia, 'material': matid[mname], 'mode': 4}]})
        nodes.append({'name': name, 'mesh': len(meshes) - 1})
    J = {'asset': {'version': '2.0', 'generator': 'peinador_hornear.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': meshes,
         'materials': mats, 'accessors': acc, 'bufferViews': bvs, 'buffers': [{'byteLength': len(blob)}]}
    js = json.dumps(J, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    while len(blob) % 4: blob.append(0)
    out = b'glTF' + (2).to_bytes(4, 'little') + (12 + 8 + len(js) + 8 + len(blob)).to_bytes(4, 'little')
    out += len(js).to_bytes(4, 'little') + b'JSON' + js + len(blob).to_bytes(4, 'little') + b'BIN\x00' + bytes(blob)
    open(path, 'wb').write(out)
    for name, m_ in MESH.items(): print('  %-18s %7d triángulos' % (name, sum(len(f) for f in m_['F'])))
glb(os.path.join(OUT, 'peinador_crudo.glb'))

# ------------------------------------------------------------------ datos para peinador.js
def pt(p): return [round(float(p[0]), 4), round(float(p[1]), 4)]
houses = []
def libre(x, z, r):
    if PLAT.buffer(.35).contains(Point(x, z)) or Point(x, z).distance(Point(*RB)) < RB_R + .5: return False
    tb_, _ = base(np.array([x + .05]), np.array([z]))
    if tb_[0] not in (6, -1) or x < 140.4 or x > X1 - .6 or z < Z0 + .6 or z > Z1 - .6: return False
    for h_ in houses:
        if math.hypot(h_[0] - x, h_[1] - z) < r + h_[7]: return False
    return True
COLS = ['#efe8da', '#f3f0e8', '#e6dccb', '#ead9b9', '#dcd6cc', '#f0e2c4', '#e9e4dc', '#d9cfbd']
k = 25
while k < cut - 20:
    p = AVc[k]; a = AVc[min(k + 1, cut)] - AVc[max(k - 1, 0)]; a /= np.linalg.norm(a); nn = np.array([-a[1], a[0]])
    for sg in (-1, 1):
        if rng.random() < .25: continue
        off = AV_W / 2 + AC_W + .14 + rng.random() * .35; c = p + nn * sg * off
        wv, dv = (.12 + rng.random() * .1), (.1 + rng.random() * .07); r_ = math.hypot(wv, dv) / 2
        if not libre(c[0], c[1], r_ + .04): continue
        fl = int(rng.choice([1, 2, 2, 2, 3, 3, 4]))
        houses.append([round(float(c[0]), 4), round(float(c[1]), 4), round(float(hgt(*c)), 4), round(wv, 4), round(dv, 4), fl, round(float(math.atan2(a[1], a[0])), 4), round(r_, 4), int(rng.integers(len(COLS))), int(rng.integers(3))])
    k += int(4 + rng.random() * 6)
# aldeas (casas sueltas con sus fincas) por el monte
for cx, cz in [(146.5, 1.5), (151.5, 16.5), (160.5, -6.5), (165.0, 15.5), (156.0, -16.0), (171.0, -12.0), (174.5, 16.0), (193.5, 12.0), (194.0, -9.0), (147.0, -11.5)]:
    for q in range(int(6 + rng.integers(7))):
        x, z = cx + rng.normal(0, .9), cz + rng.normal(0, .9); rot = rng.random() * math.pi
        wv, dv = (.11 + rng.random() * .09), (.09 + rng.random() * .06); r_ = math.hypot(wv, dv) / 2
        if not libre(x, z, r_ + .12) or dd[int((z - Z0) / S), int((x - X0) / S)] < half + .2: continue
        houses.append([round(x, 4), round(z, 4), round(float(hgt(x, z)), 4), round(wv, 4), round(dv, 4), int(rng.choice([1, 2, 2, 3])), round(rot, 4), round(r_, 4), int(rng.integers(len(COLS))), int(rng.integers(3))])
# casas del borde: el barrio de Lavadores no se acaba de golpe, se va aclarando hacia el monte (otro generador, para no
# mover las casas de antes)
rb = np.random.default_rng(140)
ORI = vnoise(GX, GZ, .25, 304)
NB0 = len(houses)
for _ in range(9000):
    x, z = rb.uniform(140.2, 153.0), rb.uniform(Z0 + .6, Z1 - .6)
    j, i = int(round((z - Z0) / S)), int(round((x - X0) / S))
    dl = DOLD[j, i]
    if dl < .3 or dl > 5.5 or MINE[j, i] == False: continue
    if rb.random() > .55 * (1 - dl / 5.5) ** 1.6: continue
    if dd[j, i] < half + .16: continue
    wv, dv = (.12 + rb.random() * .11), (.1 + rb.random() * .08); r_ = math.hypot(wv, dv) / 2
    if not libre(x, z, r_ + .05): continue
    rot = float(ORI[j, i] * 2.4 + (rb.random() - .5) * .25)
    houses.append([round(x, 4), round(z, 4), round(float(hgt(x, z)), 4), round(wv, 4), round(dv, 4), int(rb.choice([1, 2, 2, 2, 3, 3, 4] if dl < 2 else [1, 2, 2, 3])), round(rot, 4), round(r_, 4), int(rb.integers(len(COLS))), int(rb.integers(3))])
print('casas', len(houses), '(del borde %d)' % (len(houses) - NB0))
DAT = {'RC': pt(RC), 'D': [round(float(D[0]), 5), round(float(D[1]), 5)], 'E': [round(float(E[0]), 5), round(float(E[1]), 5)], 'HA': HA, 'K': K,
       'rw': [RW_L, RW_W], 'tw': [TW_S, TW_W, TW_T], 'con': CON, 'ap': [AP_T0, AP_T1, AP_S0], 'ga': [GA_T0, GA_T1],
       'stands': STANDS, 'rb': pt(RB) + [RB_R, RB_I], 'casas': houses, 'cols': COLS,
       'caja': [X0, X1, Z0, Z1], 'av': [pt(p) + [round(float(h_), 4)] for p, h_ in zip(AVc[::8], AVHc[::8])]}
# rutas para el tráfico y el GPS (como vigo_trafico.json): carril exterior de cada sentido y la glorieta (antihoraria
# vista desde arriba). Empalman con las de la zona 'este' en x = 140: (140, 10.8) llega y (140, 10.32) sale.
tg = np.gradient(AVc, axis=0); tg /= np.linalg.norm(tg, axis=1)[:, None]; nr = np.c_[-tg[:, 1], tg[:, 0]]
RR = .29
def ring(th): return [round(float(RB[0] + RR * math.cos(th)), 4), round(float(RB[1] - RR * math.sin(th)), 4)]
idaL = [[140.0, 10.8]] + [pt(AVc[k] + nr[k] * .116) for k in range(4, cut, 4) if np.linalg.norm(AVc[k] - RB) > RR + .14] + [ring(math.pi + .32)]
vueL = [ring(math.pi - .32)] + [pt(AVc[k] - nr[k] * .116) for k in range(cut - 1, 3, -4) if np.linalg.norm(AVc[k] - RB) > RR + .14][::1] + [[140.0, 10.32]]
glo = [ring(math.pi + .32 + k * (2 * math.pi - .64) / 40) for k in range(41)]
DAT['rutas'] = [idaL, glo, vueL]
# valla del perímetro (lado aire): polígono en (t, s)
FEN = [(-19.0, -5.1), (-19.0, 3.0), (19.0, 3.0), (19.0, -5.1), (6.0, -5.1), (6.0, -5.25), (3.6, -5.25), (3.6, -5.1)]
DAT['valla'] = [pt(P(t, s)) for t, s in FEN] + [pt(P(-12.4, -5.1)), pt(P(-19.0, -5.1))]
DAT['vallaHueco'] = [[-1.95, 1.95], [-11.4, -9.3]]

# ------------------------------------------------------------------ celdas (como vigo_mapa: R = tipo*40, G = altura/zmax*255)
res = MJ['res']; ci0 = int(math.floor((X0 - MJ['ox']) * res)); cj0 = int(math.floor((Z0 - MJ['oy']) * res))
cw, ch = int((X1 - X0) * res) + 2, int((Z1 - Z0) * res) + 2
CX = MJ['ox'] + (ci0 + np.arange(cw)) / res; CZ = MJ['oy'] + (cj0 + np.arange(ch)) / res
CGX, CGZ = np.meshgrid(CX, CZ)
cbt, _ = base(CGX, CGZ); cm = (cbt == 6) | (cbt == -1)
CH = ndimage.map_coordinates(H, [(CGZ - Z0) / S, (CGX - X0) / S], order=1, mode='nearest')
T = np.ones(CGX.shape, np.uint8)
road = shapely.contains_xy(CAL_PLAT, CGX, CGZ)
dc, ic = tree.query(np.c_[CGX.ravel(), CGZ.ravel()]); dc = dc.reshape(CGX.shape); ic = ic.reshape(CGX.shape)
roadA = (dc < AV_W / 2) & (ic < cut)
T[road | roadA] = 2
CH[road] = HA; CH[roadA] = AVH[ic[roadA]]
# edificios y aviones: tipo 3
def solid_rect(t0, t1, s0, s1):
    pg = rect(t0, t1, s0, s1); T[shapely.contains_xy(pg, CGX, CGZ)] = 3
for h_ in houses:
    x, z, y, wv, dv, fl, rot = h_[:7]; ca, sa = math.cos(rot), math.sin(rot)
    pg = Polygon([(x + ca * u - sa * v, z + sa * u + ca * v) for u, v in ((-wv / 2, -dv / 2), (wv / 2, -dv / 2), (wv / 2, dv / 2), (-wv / 2, dv / 2))])
    T[shapely.contains_xy(pg, CGX, CGZ)] = 3
BUILD = {'terminal': [-1.85, 1.85, -5.75, -4.95], 'torre': [2.95, 3.25, -5.5, -5.2], 'sei': [6.05, 7.05, -5.3, -4.75], 'carga': [7.65, 9.25, -5.35, -4.75],
         'hangar_ac': [-11.4, -10.6, -4.6, -4.0], 'club': [-10.4, -9.6, -5.3, -5.05], 'combustible': [-7.3, -6.4, -5.6, -5.05]}
for v in BUILD.values(): solid_rect(*v)
DAT['edif'] = BUILD
SPECS = {'A320': (37.6, 35.8), 'A321': (44.5, 35.8), 'ATR': (27.2, 27.1)}
for tc, ty in STANDS:
    L_, Wg = [v * K for v in SPECS[ty]]; sn = AP_S0 + .62 + 1.5 * K
    solid_rect(tc - 2.2 * K, tc + 2.2 * K, sn, sn + L_)                      # fuselaje
    solid_rect(tc - Wg / 2, tc + Wg / 2, sn + L_ * .38, sn + L_ * .55)      # alas
T[~cm] = 0; CH[~cm] = 0
zmax = 6.0
img = np.zeros(CGX.shape + (4,), np.uint8)
img[..., 0] = T * 40; img[..., 1] = np.clip(np.round(CH / zmax * 255), 0, 255); img[..., 3] = 255
img[~cm, 3] = 0
Image.fromarray(img, 'RGBA').save(os.path.join(OUT, 'peinador_celdas.png'))
DAT['celdas'] = {'ox': float(CX[0]), 'oy': float(CZ[0]), 'res': res, 'w': cw, 'h': ch, 'zmax': zmax}
print('celdas', cw, ch, np.bincount(T[cm].ravel(), minlength=4))

# ------------------------------------------------------------------ árboles y farolas
PAL = ['#5d8a55', '#6a9a5a', '#4f8a5b', '#3d6e48', '#466f37', '#2f5a35', '#6f8f5e', '#5a8a44', '#62914b', '#365f37', '#4f7f3c', '#365e30', '#44703a', '#3d6634',
       '#3b6b3c', '#5f7a5c', '#6b8263', '#2a4a2e', '#33532f', '#203d25', '#28462a', '#2e4b26', '#f4f2ea', '#e8ede4', '#eef0e2']
MONTE = vnoise(GX, GZ, .3, 91) * .65 + vnoise(GX, GZ, 1.1, 92) * .35
EUC = vnoise(GX, GZ, .45, 93)
trees = []
noTree = shapely.contains_xy(PLAT.buffer(.5), GX, GZ) | (dd < half + .22) | ~MINE | LABOR
hk = cKDTree(np.array([h_[:2] for h_ in houses[:NB0]])) if houses else None   # solo las de antes (las del borde, abajo)
pts = np.c_[rng.uniform(X0 + .3, X1 - .3, 90000), rng.uniform(Z0 + .3, Z1 - .3, 90000)]
for x, z in pts:
    i, j = int((x - X0) / S), int((z - Z0) / S)
    if noTree[j, i]: continue
    mo = MONTE[j, i]; near = hk.query([x, z])[0] if hk else 9
    if near < .17: continue
    dens = np.clip((mo - .42) / .12, 0, 1) if near > .6 else .12
    if rng.random() > dens: continue
    y = float(H[j, i]); e = EUC[j, i]
    if e > .55 and near > .6:
        trees.append([round(x, 3), round(z, 3), round(y, 3), round(.03 + rng.random() * .012, 4), round(.26 + rng.random() * .09, 4), int(22 + rng.integers(3)), 2, 1])
    elif e < .32:
        trees.append([round(x, 3), round(z, 3), round(y, 3), round(.07 + rng.random() * .03, 4), round(.17 + rng.random() * .08, 4), int(rng.choice([4, 5, 6, 7, 8, 10, 12, 13])), 1])
    else:
        trees.append([round(x, 3), round(z, 3), round(y, 3), round(.06 + rng.random() * .04, 4), round(.18 + rng.random() * .13, 4), int(rng.choice([0, 1, 2, 3, 9, 11, 14, 18])), 0])
# en la franja del borde: pocos árboles en la tierra clara, más en las fincas verdes, y ninguno encima de las casas nuevas
rt = np.random.default_rng(141); hb = cKDTree(np.array([h_[:2] for h_ in houses[NB0:]])) if len(houses) > NB0 else None; t2 = []
for tr in trees:
    j, i = int(round((tr[1] - Z0) / S)), int(round((tr[0] - X0) / S)); q = QB[j, i]
    if q >= 1: t2.append(tr); continue
    if hb is not None and hb.query(tr[:2])[0] < .17: continue
    keep = (.4 + .6 * q) if VM[j, i] > 0 else (.06 + .5 * q * q)
    if rt.random() < keep: t2.append(tr)
print('árboles en el borde: quitados %d' % (len(trees) - len(t2))); trees = t2
far = []
for k in range(0, cut, 22):
    p = AVc[k]; a = AVc[min(k + 1, cut)] - AVc[max(k - 1, 0)]; a /= np.linalg.norm(a); nn = np.array([-a[1], a[0]])
    for sg in (-1, 1):
        q = p + nn * sg * (AV_W / 2 + AC_W * .45); far.append([round(float(q[0]), 3), round(float(q[1]), 3), round(float(AVHc[k] + .028), 4)])
for tc in np.arange(-2.6, 2.7, .55): q = P(tc, -6.0 + .03); far.append([round(float(q[0]), 3), round(float(q[1]), 3), HA + .028])
for tc in np.arange(-10.2, -2.6, .7): q = P(tc, -6.37); far.append([round(float(q[0]), 3), round(float(q[1]), 3), HA + .002])
print('árboles', len(trees), 'farolas', len(far))
json.dump({'arboles': trees, 'colores': PAL, 'farolas': far}, open(os.path.join(OUT, 'peinador_inst.json'), 'w'), separators=(',', ':'))
json.dump(DAT, open(os.path.join(OUT, 'peinador_datos.json'), 'w'), separators=(',', ':'))
# celdas de la cuadrícula de zonas (vigo_zonas.json, g = 2)
cel = set()
for j in range(NZ - 1):
    for i in range(NX - 1):
        if quad_on[j, i]: cel.add((int(math.floor(GX[j, i] / 2)), int(math.floor(GZ[j, i] / 2))))
json.dump(sorted(cel), open(os.path.join(OUT, 'peinador_celdas_zona.json'), 'w'))
np.save(os.path.join(OUT, 'H.npy'), H); json.dump({'av': AVH.tolist()}, open(os.path.join(OUT, 'avh.json'), 'w'))
print('celdas de zona', len(cel))
