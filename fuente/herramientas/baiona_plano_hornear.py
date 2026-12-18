# Baiona: el paseo marítimo y su calle, planos (baiona2.js). La malla de la zona baja en rampa desde las casas hasta el
# muro del mar (hasta 2 m en la Ribeira y hasta 12 m al principio de la Avenida de Brasil, junto al puerto), y en Baiona la calle del paseo y el enlosado son
# llanos. Se hornea un campo de desplazamientos verticales (rejilla de 1/40 de unidad) que baiona2.js aplica a todo lo
# de la zona al cargar: en la franja de la calle (del muro hasta pasada la primera fila de casas) el suelo queda casi
# llano, un poco por encima del muro, y detrás vuelve poco a poco a la altura de siempre. Los edificios bajan con su
# calle, así que no flotan ni se entierran. Va en baiona2_detalle.json, clave paseoB.plano.
# uso: python3 baiona_plano_hornear.py tris.json RAIZ_DEL_REPO   (después de baiona_paseo_hornear.py)
import json, sys, os, math
import numpy as np, cv2
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -50.0, -35.0, 170.5, 183.0, 40
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
T = json.load(open(TRIS))
YG = np.full((H, W), np.nan, np.float32); SEA = np.ones((H, W), bool)
for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muelles', 'aceras', 'calzada', 'edificios', 'muro_costa'):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
    nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); top = np.abs(nr[:, 1]) > .7 * np.linalg.norm(nr, axis=1) + 1e-12
    alt = nm in ('calzada', 'aceras', 'verde', 'verde_paseo', 'tierra', 'muelles')
    for tri, tp in zip(t, top):
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(W - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(H - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6)
        SEA[j0:j1 + 1, i0:i1 + 1] &= ~ins
        if alt and tp:
            y = (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32); blk = YG[j0:j1 + 1, i0:i1 + 1]
            m = ins & (np.isnan(blk) | (y > blk)); blk[m] = y[m]
# huecos (bajo los edificios): se rellenan con la media ponderada de alrededor, y se suaviza
ok = ~np.isnan(YG); v = np.where(ok, YG, 0).astype(np.float32); w = ok.astype(np.float32)
for s in (3, 6, 12, 24):
    vb = cv2.GaussianBlur(v, (0, 0), s); wb = cv2.GaussianBlur(w, (0, 0), s); f = ~ok & (wb > 1e-4) & (w == 0)
    v[f] = vb[f] / wb[f]; w[f] = 1
ok2 = w > 0; vs = cv2.GaussianBlur(np.where(ok2, v, 0), (0, 0), 1.2); ws = cv2.GaussianBlur(ok2.astype(np.float32), (0, 0), 1.2)
YS = np.where(ws > 1e-4, vs / np.maximum(ws, 1e-4), np.nan)
# distancia al muro del paseo, lado de tierra, y altura del muro
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json'))); TR = D2['paseoB']['tramos']
xs = X0 + (np.arange(W) + .5) / RES; zs = Z0 + (np.arange(H) + .5) / RES; XX, ZZ = np.meshgrid(xs, zs)
best = np.full((H, W), 9.0); DD = np.zeros((H, W)); YM = np.zeros((H, W)); FIN = np.zeros((H, W)); SE_ = np.zeros((H, W), bool)
for t in TR:
    P = np.array(t['p']); lado = t['mar']; L = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
    if L[-1] < .3: continue
    se = P[:, 0].mean() > -42.5
    for k in range(len(P) - 1):
        a, b = P[k], P[k + 1]; d = b[:2] - a[:2]; l = np.hypot(*d)
        if l < 1e-6: continue
        u = d / l; n = np.array([-u[1], u[0]]) * lado
        rx, rz = XX - a[0], ZZ - a[1]; tt = rx * u[0] + rz * u[1]; tc = np.clip(tt, 0, l)
        dist = np.hypot(rx - u[0] * tc, rz - u[1] * tc); m = dist < best
        if not m.any(): continue
        best[m] = dist[m]; DD[m] = -(rx * n[0] + rz * n[1])[m]; YM[m] = (a[2] + (b[2] - a[2]) * tc / l)[m]; SE_[m] = se
        fuera = np.zeros_like(tt)
        if k == 0: fuera = np.maximum(fuera, -tt)
        if k == len(P) - 2: fuera = np.maximum(fuera, tt - l)
        FIN[m] = fuera[m]
ss = lambda x: x * x * (3 - 2 * x)
D1 = np.where(SE_, .6, .42); DE = np.where(SE_, .6, .45)   # en el sureste las casas de la primera fila quedan a 45-55 m del muro
wv = np.where(DD < -.02, 0, np.where(DD < 0, (DD + .02) / .02, np.where(DD < D1, 1, 1 - ss(np.clip((DD - D1) / DE, 0, 1)))))
wv *= 1 - ss(np.clip(FIN / .3, 0, 1)); wv[best > 1.2] = 0
YF = YM + .004 + .014 * np.clip(DD / .45, 0, 1)
DEL = np.where(np.isnan(YS) | SEA & (DD < .05), 0, (YF - YS) * wv); DEL = np.clip(np.nan_to_num(DEL), -.34, .02).astype(np.float32)
DEL = cv2.GaussianBlur(DEL, (0, 0), 1.0)
print('campo', W, H, 'min', DEL.min(), 'celdas', int((np.abs(DEL) > .0005).sum()))
Q = np.round(DEL * 1e4).astype(int); filas = []
for j in range(H):
    nz = np.nonzero(np.abs(Q[j]) > 4)[0]
    if len(nz): i0, i1 = nz[0], nz[-1]; filas.append([j, int(i0)] + Q[j, i0:i1 + 1].tolist())
D2['paseoB']['plano'] = {'x0': X0, 'z0': Z0, 'res': RES, 'nx': W, 'nz': H, 'f': filas}
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
im = np.clip(-DEL / .12 * 255, 0, 255).astype(np.uint8); cv2.imwrite('/home/claude/w/pl/plano.png', im)
