# Illas Cíes con detalle: hornea cies_detalle.json y reparte el arbolado de cies_inst.json.
# Referencias: guías del Parque Nacional das Illas Atlánticas (rutas do Faro, Faro da Porta, Alto do Príncipe y Monteagudo),
# fotos y satélite, solo como referencia; toda la geometría que sale en el juego es propia.
# La planta real de las islas no cuadra punto por punto con la maqueta (está acercada a la ría y simplificada), así que
# cada sitio se coloca en su lugar relativo dentro de la maqueta: vertiente este suave con pinar y playas mirando a la
# ría, cara oeste de acantilados con toxo, xesta y granito, el arenal de Rodas uniendo Monteagudo y O Faro, etc.
# uso:
#   1) glb de la zona:  python3 -c "import json,numpy as np;from PIL import Image;pj=json.load(open('cies_partes.json'));o=b''
#      for i in range(pj['partes']): r=np.array(Image.open(f'cies_glb_{i+1}.png').convert('RGB')).tobytes();n=int.from_bytes(r[:4],'little');o+=r[4:4+n]
#      open('cies.glb','wb').write(o)"
#   2) node bouzas_glbtris.mjs cies.glb tris.json agua,tierra,verde,roca,playa,muro_costa,calzada,aceras,muelle_0158
#   3) python3 cies_hornear.py tris.json RAIZ_DEL_REPO   (necesita numpy y scipy)
# Repetible: la primera vez guarda el arbolado original en herramientas/cies_inst_orig.json y parte siempre de él.
import json, sys, math, os
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -89.0, -67.0, 5.0, 84.0, 40          # 40 px por unidad (1 u ≈ 78 m → píxel ≈ 2 m)
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
ORDER = ['agua', 'tierra', 'verde', 'roca', 'playa', 'muro_costa', 'muelle_0158', 'aceras', 'calzada']
CID = {n: i + 1 for i, n in enumerate(ORDER)}
T = json.load(open(TRIS))
Y = np.full((H, W), -9.0, np.float32); C = np.zeros((H, W), np.uint8)
for nm in ORDER:
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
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
xs = X0 + (np.arange(W) + .5) / RES; zs = Z0 + (np.arange(H) + .5) / RES
XX, ZZ = np.meshgrid(xs, zs)
def pix(x, z): return int((z - Z0) * RES), int((x - X0) * RES)
def hy(x, z):
    j, i = pix(x, z); s = Y[max(0, j - 1):j + 2, max(0, i - 1):i + 2]; s = s[s > -5]; return float(s.mean()) if len(s) else 0.0
TIERRA = (C >= CID['tierra']) & (C != CID['agua'])
MAR = ~TIERRA
dmar = ndimage.distance_transform_edt(TIERRA) / RES
def tierra(x, z):
    j, i = pix(x, z); return 0 <= j < H and 0 <= i < W and TIERRA[j, i]
# cara oeste / este: distancia al mar mirando hacia el oeste y hacia el este por cada fila
dW = np.zeros((H, W), np.float32); dE = np.zeros((H, W), np.float32)
for j in range(H):
    r = TIERRA[j]; c = 0
    for i in range(W):
        c = c + 1 if r[i] else 0; dW[j, i] = c
    c = 0
    for i in range(W - 1, -1, -1):
        c = c + 1 if r[i] else 0; dE[j, i] = c
oeste = dW / np.maximum(dW + dE, 1)           # 0 junto a la costa oeste … 1 junto a la este (al revés: cerca de 0 = oeste)
gz, gx = np.gradient(np.where(TIERRA, Y, 0), 1 / RES)
pend = np.hypot(gx, gz)
rs = 7
def rn():
    global rs; rs = (rs * 16807) % 2147483647; return rs / 2147483647
R4 = lambda v: round(float(v), 4)
# ---------- 1) suelo: tipo por celda ----------
# 1 monte del este (pinocha, helecho, musgo) · 2 granito · 3 toxo, xesta y jara · 4 arena · 5 duna con barrón
# 6 roca mojada junto al agua · 7 tierra pisada (sendas anchas, camping, explanadas)
K = np.zeros((H, W), np.uint8)
K[TIERRA] = 1
# matorral: cara oeste, cumbres y laderas fuertes
mat = TIERRA & ((oeste < .45) | (Y > 1.55) | (pend > 1.6))
K[mat] = 3
gra = TIERRA & (((oeste < .3) & (dmar < .55)) | (pend > 2.4) | (C == CID['roca']) | (C == CID['muro_costa']) | ((Y > 2.0) & (pend > 1.1)))
K[gra] = 2
K[TIERRA & (C == CID['playa'])] = 2           # las calas de arena de la cara oeste no existen: acantilado y bolos
# playas de verdad, todas en la cara este, mirando a la ría
PLAYAS = [  # nombre, z0, z1, x mínima
    ('Praia de Figueiras', 30.7, 32.9, -80), ('Area do Muxieiro', 34.4, 35.6, -80),
    ('Praia de Nosa Señora', 43.9, 45.3, -78), ('Praia dos Viños', 46.0, 46.8, -78), ('Praia de San Martiño', 70.4, 72.3, -76.5)]
SAND = np.zeros((H, W), bool)
for nom, za, zb, xm in PLAYAS:
    zona = TIERRA & (ZZ > za) & (ZZ < zb) & (XX > xm) & (oeste > .6)
    # la arena va de la orilla hacia dentro, más ancha en el centro de la playa
    fz = 1 - np.abs((ZZ - (za + zb) / 2) / ((zb - za) / 2))
    SAND |= zona & (dmar < .1 + .22 * np.clip(fz, 0, 1)) & (Y < .8)
# Rodas: todo el istmo; al este del camino, arena; al oeste, la duna con barrón y camariña hasta el lago
ROD = TIERRA & (ZZ > 36.0) & (ZZ < 43.2) & (XX > -78.3) & (XX < -75.8) & (Y < .35)
camX = {}
for j in np.where((zs > 36.0) & (zs < 43.2))[0]:
    ii = np.where((C[j] == CID['calzada']) & (xs > -78.3) & (xs < -75.8))[0]
    if len(ii): camX[j] = xs[ii].mean()
jj_ = sorted(camX); cx_ = np.interp(np.arange(H), jj_, [camX[j] for j in jj_])
ESTE = XX > cx_[:, None] + .03
K[ROD & ~ESTE] = 5; K[ROD & ESTE] = 4
K[ROD & ESTE & (XX < cx_[:, None] + .16)] = 5     # cordón de dunas entre el camino y la arena
K[SAND] = 4
# detrás de las playas del este, un poco de duna
dun = ndimage.binary_dilation(SAND, iterations=int(.18 * RES)) & TIERRA & ~SAND & (Y < .6) & (K == 1)
K[dun] = 5
# roca mojada en la orilla de la cara oeste y de las puntas
K[TIERRA & (dmar < .05) & (K == 2)] = 6
# ---------- 2) sitios ----------
def mejor(x, z, r, f):
    best = None
    for _ in range(4000):
        a = rn() * 6.283; d = r * math.sqrt(rn()); px, pz = x + math.cos(a) * d, z + math.sin(a) * d
        if not tierra(px, pz): continue
        v = f(px, pz)
        if best is None or v > best[0]: best = (v, px, pz)
    return best[1], best[2]
def hacia_mar(x, z):  # ángulo (cos,sin en x,z) hacia el mar más cercano
    best = None
    for k in range(72):
        a = k / 72 * 6.283
        for d in np.arange(.02, 3, .02):
            if not tierra(x + math.cos(a) * d, z + math.sin(a) * d):
                if best is None or d < best[0]: best = (d, a)
                break
    return best[1]
OUT = {}
# Faro de Cíes: en la cima de O Faro (donde la maqueta ya tenía su torre, que se quita)
fx, fz = mejor(-86.65, 51.55, .25, lambda x, z: hy(x, z) - .3 * math.hypot(x + 86.65, z - 51.55))
OUT['faro'] = [R4(fx), R4(fz), R4(hy(fx, fz)), R4(hacia_mar(fx, fz))]
OUT['faro_viejo'] = [-86.53, 51.6, .34, 2.28]
# Faro da Porta: la punta sur de O Faro, sobre el Freu da Porta
px_, pz_ = mejor(-85.2, 54.4, .9, lambda x, z: z - 4 * abs(hy(x, z) - .38) - 6 * max(0, .07 - dmar[pix(x, z)]))
OUT['porta'] = [R4(px_), R4(pz_), R4(hy(px_, pz_)), R4(hacia_mar(px_, pz_))]
# Faro do Peito: la punta noreste de Monteagudo, la más cercana a la Costa da Vela
ex, ez = mejor(-79.5, 9.0, 2.2, lambda x, z: (x - z) - 4 * abs(hy(x, z) - .3) - 6 * max(0, .06 - dmar[pix(x, z)]))
OUT['peito'] = [R4(ex), R4(ez), R4(hy(ex, ez)), R4(hacia_mar(ex, ez))]
# Faro de Bicos: la punta norte de San Martiño, marcando el Freu da Porta por el sur
bx, bz = mejor(-81.4, 61.4, 1.2, lambda x, z: -z - 3 * abs(hy(x, z) - .3) - 6 * max(0, .06 - dmar[pix(x, z)]))
OUT['bicos'] = [R4(bx), R4(bz), R4(hy(bx, bz)), R4(hacia_mar(bx, bz))]
# Pedra da Campá y observatorio de aves del Alto da Campá: media ladera oeste del Monte Faro
cx2, cz2 = mejor(-83.7, 47.7, .45, lambda x, z: -abs(hy(x, z) - 1.35) - .4 * abs(dmar[pix(x, z)] - .35))
OUT['campa'] = [R4(cx2), R4(cz2), R4(hy(cx2, cz2)), R4(hacia_mar(cx2, cz2))]
ox, oz = mejor(-84.4, 48.5, .5, lambda x, z: hy(x, z) - 3 * max(0, dmar[pix(x, z)] - .3) - 3 * max(0, .12 - dmar[pix(x, z)]))
OUT['observatorio'] = [R4(ox), R4(oz), R4(hy(ox, oz)), R4(hacia_mar(ox, oz))]
# Silla da Raíña (Alto do Príncipe): acantilado oeste de Monteagudo, sobre el lago
sx, sz = mejor(-81.0, 29.0, 1.0, lambda x, z: hy(x, z) - 3 * max(0, dmar[pix(x, z)] - .3) - 6 * max(0, .08 - dmar[pix(x, z)]) - 3 * (oeste[pix(x, z)] > .35))
OUT['silla'] = [R4(sx), R4(sz), R4(hy(sx, sz)), R4(hacia_mar(sx, sz))]
# ---------- 3) sendas (sauló), con su altura cada ~4 m ----------
def senda(pts, paso=.05):
    out = []
    for (ax, az), (bx_, bz_) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(bx_ - ax, bz_ - az) / paso))
        for k in range(n):
            t = k / n; x, z = ax + (bx_ - ax) * t, az + (bz_ - az) * t
            out.append([R4(x), R4(z), R4(hy(x, z))])
    x, z = pts[-1]; out.append([R4(x), R4(z), R4(hy(x, z))]); return out
def acercar(pts, destino):  # que el último punto llegue justo al sitio
    return pts + [destino]
F = OUT['faro']; Po = OUT['porta']; Pe = OUT['peito']; Ca = OUT['campa']; Ob = OUT['observatorio']; Si = OUT['silla']
SENDAS = {
    # ruta do Faro: del final de la pista, en zigzag entre el arbolado y el toxo hasta la cima
    'faro': [(-80.6, 46.05), (-81.35, 46.85), (-80.95, 47.55), (-82.0, 48.05), (-82.55, 48.85), (-83.55, 49.05), (-84.25, 49.85),
             (-85.3, 50.15), (-85.85, 50.95), (F[0], F[1])],
    'campa': [(-82.0, 48.05), ((-82.0 + Ca[0]) / 2, (48.05 + Ca[1]) / 2), (Ca[0], Ca[1]), (Ob[0], Ob[1])],
    # ruta do Faro da Porta: la más suave y la más cerca del mar, por la ladera este y el sur
    'porta': [(-79.3, 43.55), (-78.7, 44.6), (-77.9, 45.9), (-77.6, 47.3), (-78.4, 48.8), (-79.6, 50.1), (-81.0, 51.3), (-82.4, 52.4),
              (-83.6, 53.3), (Po[0], Po[1])],
    # ruta do Alto do Príncipe: de la pista de Monteagudo hacia el oeste, hasta la Silla da Raíña
    'principe': [(-77.05, 28.6), (-78.1, 28.75), (-79.2, 28.9), (-80.3, 29.0), (Si[0], Si[1])],
    # ruta de Monteagudo: del final de la pista hacia el norte, por A Valgada, hasta el Faro do Peito
    'peito': [(-77.62, 20.2), (-78.3, 18.6), (-78.6, 16.6), (-78.4, 14.6), (-78.9, 12.6), (Pe[0] - .3, Pe[1] + .5), (Pe[0], Pe[1])],
}
OUT['sendas'] = {k: senda(v) for k, v in SENDAS.items()}
for k, v in OUT['sendas'].items():
    malos = sum(1 for p in v if not tierra(p[0], p[1])); print('senda', k, len(v), 'puntos fuera de tierra:', malos)
# ---------- 4) paredón (escollera entre el lago y el mar) ----------
# la maqueta lo trae como una tira fina de verde del lado de O Faro al de Monteagudo
OUT['paredon'] = [[-79.64, 37.66], [-79.22, 36.98]]
print('paredón sobre', [ORDER[C[pix(-79.64 + .42 * t, 37.66 - .68 * t)] - 1] if C[pix(-79.64 + .42 * t, 37.66 - .68 * t)] else 'mar' for t in np.linspace(0, 1, 9)])
# ---------- 5) Rodas: pasarelas de madera sobre la duna (del camino a la arena) y caseta del socorrista ----------
PAS = []
for z in np.arange(36.8, 42.9, .9):
    j = int((z - Z0) * RES); c0 = cx_[j]; i = int((c0 - X0) * RES)
    # hasta la arena del este
    k = i + 2
    while k < W - 1 and TIERRA[j, k] and K[j, k] != 4: k += 1
    if k - i < 3 or not TIERRA[j, k]: continue
    x1 = X0 + k / RES + .05; PAS.append([R4(c0 + .03), R4(z), R4(x1 + .04), R4(hy((c0 + x1) / 2, z))])
OUT['pasarelas'] = PAS
OUT['socorrista'] = (lambda z: (lambda j: [R4(X0 + (np.where(TIERRA[j])[0].max()) / RES - .1), R4(z), R4(hy(X0 + np.where(TIERRA[j])[0].max() / RES - .1, z))])(int((z - Z0) * RES)))(39.6)
# ---------- 6) camping de O Faro: tiendas entre los pinos, en lo llano detrás de Nosa Señora ----------
TI = []
for _ in range(20000):
    if len(TI) >= 46: break
    x, z = -77.6 + (rn() - .5) * 1.6, 44.4 + (rn() - .5) * 1.6
    j, i = pix(x, z)
    if not (0 <= j < H and 0 <= i < W) or K[j, i] != 1 or pend[j, i] > .55 or dmar[j, i] < .2: continue
    if ((C[max(0, j - 3):j + 4, max(0, i - 3):i + 4] == CID['calzada']) | (C[max(0, j - 3):j + 4, max(0, i - 3):i + 4] == CID['aceras'])).any(): continue
    if any(math.hypot(x - a[0], z - a[1]) < .055 for a in TI): continue
    TI.append([R4(x), R4(z), R4(hy(x, z)), R4(rn() * 6.28), int(rn() * 7), round(rn(), 2)])
OUT['tiendas'] = TI
for x, z, *_ in TI: K[pix(x, z)] = 7
print('tiendas', len(TI))
# ---------- 7) bolos de granito en la costa oeste y las puntas, y matas de toxo y xesta ----------
BO = []
cand = np.argwhere(TIERRA & (K == 2) & (dmar < .35))
for _ in range(60000):
    if len(BO) >= 900: break
    j, i = cand[int(rn() * len(cand))]
    x, z = xs[i] + (rn() - .5) / RES, zs[j] + (rn() - .5) / RES; r = .012 + rn() ** 2 * .05
    BO.append([R4(x), R4(z), R4(Y[j, i] - r * .3), R4(r), round(rn(), 3)])
OUT['bolos'] = BO
TO = []
cand = np.argwhere(TIERRA & ((K == 3) | ((K == 2) & (dmar > .15))) & (pend < 2.2))
for _ in range(80000):
    if len(TO) >= 3200: break
    j, i = cand[int(rn() * len(cand))]
    x, z = xs[i] + (rn() - .5) / RES, zs[j] + (rn() - .5) / RES
    TO.append([R4(x), R4(z), R4(Y[j, i]), round(.006 + rn() * .012, 4), int(rn() * 100)])
OUT['toxos'] = TO
# ---------- 8) gaviotas: colonias de gaivota patiamarela sobre los acantilados ----------
OUT['gaviotas'] = [[R4(F[0] - .6), R4(F[1] - .2), 2.2, 16], [-84.8, 47.6, 1.4, 10], [-85.4, 9.2, 2.2, 14], [-82.3, 24.2, 1.4, 10],
                   [-80.2, 76.5, 1.8, 12], [-82.6, 66.5, 1.4, 8], [R4(Pe[0]), R4(Pe[1]), .8, 8]]
# ---------- 9) postes de madera con las flechas de las rutas en los cruces ----------
OUT['postes'] = [[-77.0, 28.6, R4(hy(-77.0, 28.6))], [-77.62, 20.25, R4(hy(-77.62, 20.25))], [-80.65, 46.0, R4(hy(-80.65, 46.0))],
                 [-82.0, 48.05, R4(hy(-82.0, 48.05))], [-79.3, 43.5, R4(hy(-79.3, 43.5))], [-77.2, 40.8, R4(hy(-77.2, 40.8))]]
# ---------- rejilla de suelo (0,1 u por celda) ----------
S = .1; gx0, gz0 = -88.8, 5.2; gw, gh = int((-67.6 - gx0) / S), int((83.4 - gz0) / S)
k = []
for j in range(gh):
    z = gz0 + (j + .5) * S; jj = int((z - Z0) * RES)
    row = ''
    for i in range(gw):
        x = gx0 + (i + .5) * S; ii = int((x - X0) * RES)
        blk = K[max(0, jj - 2):jj + 2, max(0, ii - 2):ii + 2].ravel(); blk = blk[blk > 0]
        row += chr(48 + (int(np.bincount(blk).argmax()) if len(blk) else 0))
    k.append(row)
OUT['suelo'] = {'x0': gx0, 'z0': gz0, 's': S, 'w': gw, 'h': gh, 'k': ''.join(k)}
json.dump(OUT, open(os.path.join(RAIZ, 'cies_detalle.json'), 'w'), separators=(',', ':'))
print('cies_detalle.json', os.path.getsize(os.path.join(RAIZ, 'cies_detalle.json')), {k: (v if k in ('faro', 'porta', 'peito', 'bicos', 'campa', 'observatorio', 'silla', 'paredon') else len(v)) for k, v in OUT.items() if k != 'suelo'})
# ---------- 10) arbolado: pinar y eucalipto en la vertiente este; fuera los árboles del toxo, el granito y la arena ----------
ORIG = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cies_inst_orig.json')
FI = os.path.join(RAIZ, 'cies_inst.json')
if not os.path.exists(ORIG): open(ORIG, 'w').write(open(FI).read())
I = json.load(open(ORIG))
ncol = len(I['colores']); I['colores'] += ['#2f4f2c', '#3b5a2e', '#476b3a', '#5f7a52']   # pino marítimo y eucalipto (verde azulado)
PINO, EUC = [ncol, ncol + 1, ncol + 2], ncol + 3
def kk(x, z):
    j, i = pix(x, z); return int(K[j, i]) if 0 <= j < H and 0 <= i < W else 0
quedan = []
for a in I['arboles']:
    t = kk(a[0], a[1])
    if t == 1: quedan.append(a)
    elif t == 3 and rn() < .12:   # algún pino suelto y retorcido por el viento en el toxo
        b = list(a); b[3] = R4(b[3] * .8); b[4] = R4(b[4] * .55); b[5] = PINO[0]; b += [1, 1] if len(b) == 6 else []; quedan.append(b)
NUEVOS = []
cand = np.argwhere(TIERRA & (K == 1) & (pend < 1.8) & (dmar > .12))
for _ in range(200000):
    if len(NUEVOS) >= 5200: break
    j, i = cand[int(rn() * len(cand))]
    x, z = xs[i] + (rn() - .5) / RES, zs[j] + (rn() - .5) / RES
    if (C[max(0, j - 3):j + 4, max(0, i - 3):i + 4] == CID['calzada']).any(): continue
    # claros: el ruido deja huecos sin árboles
    n = .5 + .25 * math.sin(x * 3.1 + math.sin(z * 2.3)) + .25 * math.sin(z * 2.7 + math.cos(x * 1.9) * 2)
    if n < .38 or any(abs(x - t[0]) < .012 and abs(z - t[1]) < .012 for t in []): continue
    y = float(Y[j, i]); alt = 1 - min(1, max(0, (y - .9) / .9))      # más bajos cuanto más arriba
    if rn() < .3:
        NUEVOS.append([R4(x), R4(z), R4(y), R4(.035 + rn() * .02), R4((.26 + rn() * .12) * (.7 + .3 * alt)), EUC, 1, 1])
    else:
        NUEVOS.append([R4(x), R4(z), R4(y), R4(.045 + rn() * .025), R4((.14 + rn() * .1) * (.6 + .4 * alt)), PINO[int(rn() * 3)], int(rn() < .55), 1])
I['arboles'] = quedan + NUEVOS
json.dump(I, open(FI, 'w'), separators=(',', ':'))
print('árboles: originales', len(json.load(open(ORIG))['arboles']), 'quedan', len(quedan), 'nuevos', len(NUEVOS))
# vista de control
try:
    from PIL import Image
    PAL = {0: (30, 60, 110), 1: (70, 100, 50), 2: (150, 145, 135), 3: (125, 115, 60), 4: (235, 225, 195), 5: (190, 185, 130), 6: (80, 78, 74), 7: (160, 130, 90)}
    im = np.zeros((H, W, 3), np.uint8)
    for a, c in PAL.items(): im[K == a] = c
    for nm, v in OUT['sendas'].items():
        for x, z, _ in v:
            j, i = pix(x, z)
            if 0 <= j < H and 0 <= i < W: im[max(0, j - 1):j + 2, max(0, i - 1):i + 2] = (255, 60, 0)
    for nm in ('faro', 'porta', 'peito', 'bicos', 'campa', 'observatorio', 'silla'):
        j, i = pix(OUT[nm][0], OUT[nm][1]); im[max(0, j - 5):j + 6, max(0, i - 5):i + 6] = (255, 0, 255)
    Image.fromarray(im).save(os.path.join(os.path.dirname(TRIS) or '.', 'cies_control.png'))
except Exception as e: print('sin vista', e)
