# Baiona, zona B2 (Monterreal): el interior de la fortaleza deja la explanada beige. Pinta en baiona_suelo.png césped
# (y solado de granito junto al Parador) dentro de la muralla y añade a baiona_jardin.json el pinar de Monterreal
# (pino marítimo, copa oscura y algún pino manso de copa redonda), lejos de los edificios, los caminos y la muralla.
# Referencias: ortofoto del IGN y fotos de la fortaleza. Va después de bouzas_hornear.py (Baiona) y antes de baiona2_hornear.py.
# uso: python3 baiona_monterreal_verde.py by_cls.npy tris.json RAIZ_DEL_REPO   (by_cls.npy: el de bouzas_raster.py con el rect de Baiona)
import json, sys, os
import numpy as np
from PIL import Image
from scipy import ndimage
CLS, TRIS, RAIZ = sys.argv[1], sys.argv[2], sys.argv[3]
J = json.load(open(os.path.join(RAIZ, 'baiona_jardin.json'))); X0, Z0 = J['mascara'][0], J['mascara'][1]; RES = 50
C = np.load(CLS); H, W = C.shape
XX, ZZ = np.meshgrid(X0 + (np.arange(W) + .5) / RES, Z0 + (np.arange(H) + .5) / RES)
F = (ZZ < 171.2) & (XX > -52.5) & (XX < -43.0)
TIE = (C == 1) & F
dB = ndimage.distance_transform_edt(C != 8) / RES
dS = ndimage.distance_transform_edt(~np.isin(C, [5, 6, 7])) / RES
dW = ndimage.distance_transform_edt(~np.isin(C, [0, 4])) / RES
hs = lambda a, b: (np.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1
# ruido suave para repartir césped y prado
rng = np.random.default_rng(5); n0 = ndimage.gaussian_filter(rng.random((H // 8 + 1, W // 8 + 1)), 1.5); n0 = (n0 - n0.min()) / (n0.max() - n0.min() + 1e-9)
N = np.kron(n0, np.ones((8, 8)))[:H, :W]
solado = TIE & (dB < .05)
cesped = TIE & ~solado                                              # todo césped: el prado de bouzas.js lleva huertas al azar, y dentro de la fortaleza no hay
prado = np.zeros_like(TIE)
m = np.array(Image.open(os.path.join(RAIZ, 'baiona_suelo.png')).convert('RGB')).astype(np.float32) / 255
h2, w2 = m.shape[:2]
def baja(a):
    f = ndimage.gaussian_filter(a.astype(np.float32), .8); f = f[:h2 * 2, :w2 * 2]
    return f.reshape(h2, 2, w2, 2).mean((1, 3))
Fb = baja(F) > .5
# cada píxel con un solo canal (dos a la vez se leen como huerta)
ces2 = ndimage.binary_dilation(cesped, iterations=2) & ~np.isin(C, [0, 4]); pra2 = prado & ~ces2
for k, a in enumerate((ces2, pra2, solado)):
    v = baja(a)
    m[..., k] = np.where(Fb, np.maximum(v, 0), m[..., k])
s_ = m[..., 0] + m[..., 1] + m[..., 2]; q = Fb & (s_ > 1)
m[q] = m[q] / s_[q][:, None]
Image.fromarray(np.clip(m * 255 + .5, 0, 255).astype(np.uint8)).save(os.path.join(RAIZ, 'baiona_suelo.png'))
# pinar: rejilla con jitter, lejos de edificios, caminos, muralla y agua
Hs = None
T = []
J['arboles'] = [a for a in J['arboles'] if not (a[1] < 171.2 and -52.5 < a[0] < -43.0)]
ok = TIE & (dB > .06) & (dS > .035) & (dW > .14)
paso = .075
for z in np.arange(164.0, 171.2, paso):
    for x in np.arange(-52.5, -43.0, paso):
        xj, zj = x + rng.normal(0, .015), z + rng.normal(0, .015)
        j, i = int((zj - Z0) * RES), int((xj - X0) * RES)
        if not (0 <= j < H and 0 <= i < W) or not ok[j, i]: continue
        if rng.random() > .3 + .35 * N[j, i]: continue
        # altura del suelo: la de la tierra de alrededor (del jardín más cercano ya horneado)
        T.append((xj, zj))
# altura del suelo en la fortaleza: de los triángulos de tierra y verde
Tt = json.load(open(TRIS)); Yf = np.full((H, W), np.nan, np.float32)
for nm in ('tierra', 'verde', 'verde_paseo'):
    t = np.array(Tt.get(nm, []), np.float64).reshape(-1, 3, 3)
    t = t[(t[:, :, 2].min(1) < 171.5) & (t[:, :, 0].max(1) > -53) & (t[:, :, 0].min(1) < -42.5) & (t[:, :, 2].max(1) > 163)]
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(W - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(H - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        aa = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; bb = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den; cc = 1 - aa - bb
        ins = (aa >= -1e-6) & (bb >= -1e-6) & (cc >= -1e-6); y = aa * tri[0, 1] + bb * tri[1, 1] + cc * tri[2, 1]
        sub = Yf[j0:j1 + 1, i0:i1 + 1]; u = ins & ~(sub > y); sub[u] = y[u]
for xj, zj in T:
    y = float(Yf[int((zj - Z0) * RES), int((xj - X0) * RES)])
    if not np.isfinite(y): continue
    manso = rng.random() < .25
    J['arboles'].append([round(xj, 3), round(zj, 3), round(y, 4), round(.04 + rng.random() * .02, 3) if not manso else round(.055 + rng.random() * .02, 3),
                         round(.2 + rng.random() * .08, 3) if not manso else round(.15 + rng.random() * .04, 3), [1, 6, 4][int(rng.integers(0, 3))], 1 if manso else 0])
print('monterreal: césped', round(cesped.sum() / RES / RES, 2), 'prado', round(prado.sum() / RES / RES, 2), 'solado', round(solado.sum() / RES / RES, 2), 'pinos', len(T))
open(os.path.join(RAIZ, 'baiona_jardin.json'), 'w').write(json.dumps(J, separators=(',', ':')))
