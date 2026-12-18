# Baiona, el otro lado del paseo: las casas que dan al paseo y su acera (baiona2.js). Añade a baiona2_detalle.json la
# clave 'frente', sacada de los edificios del catastro de la primera fila y de las pieles ya horneadas:
#  · 'bloques': en la Avenida de Brasil (tramo sureste), una ficha por bloque de la primera fila que mira al mar:
#      [tipo, x0, z0, x1, z1, y_base, plantas, semilla, nx, nz, fondo, y_alto]; tipo 6 = bloque de pisos de los 70-90
#      (6-8 plantas, enlucido crema, blanco o gris con bandas, miradores de aluminio blanco, bajos comerciales, tejado de
#      teja a cuatro aguas como en la ortofoto), tipo 7 = casa baja enlucida en blanco con recercados de granito y galería.
#      Último campo: 1 si el bloque es nuevo (hueco de la primera fila rellenado: en el juego la avenida tenía explanadas
#      de tierra y casas sueltas, y de verdad es una fila seguida de bloques).
#  · 'farolas': farolas fernandinas de hierro de tres brazos en la acera de las casas (Elduayen y Avenida de Brasil);
#  · 'terrazas': sombrillas blancas con mesas delante de los bajos de Elduayen (Street View 2026);
#  · 'arboles': árboles redondos en alcorque en la acera de la Avenida de Brasil;
#  · 'pasarela': la pasarela de madera del paseo al puerto deportivo (sustituye al pantalán ancho del juego);
#  · 'acera': acera de baldosa a cuadros rojos y blancos delante de los bloques de la Avenida de Brasil.
# Referencias: Street View (jun 2026) por la Rúa Elduayen y la Avenida de Brasil, ortofoto del PNOA (IGN).
# uso: python3 baiona_frente_hornear.py tris.json RAIZ_DEL_REPO   (después de baiona_paseo_hornear.py)
import json, sys, os, math
import numpy as np
from scipy import ndimage
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -43.5, -36.0, 175.0, 183.0, 60
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
T = json.load(open(TRIS)); R4 = lambda v: round(float(v), 4)
ED = np.zeros((H, W), bool); CAL = np.zeros((H, W), bool); TOP = np.full((H, W), -9.0, np.float32); SUE = np.full((H, W), np.nan, np.float32)
def rast(t, cb):
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(W - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(H - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        ins = (a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6)
        if ins.any(): cb(j0, j1, i0, i1, ins, (a * tri[0, 1] + b * tri[1, 1] + (1 - a - b) * tri[2, 1]).astype(np.float32))
def sel(nm):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    return t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
def ced(j0, j1, i0, i1, ins, y):
    ED[j0:j1 + 1, i0:i1 + 1] |= ins; b = TOP[j0:j1 + 1, i0:i1 + 1]; m = ins & (y > b); b[m] = y[m]
def csu(j0, j1, i0, i1, ins, y):
    b = SUE[j0:j1 + 1, i0:i1 + 1]; m = ins & (np.isnan(b) | (y > b)); b[m] = y[m]
rast(sel('edificios'), ced)
def cca(j0, j1, i0, i1, ins, y): CAL[j0:j1 + 1, i0:i1 + 1] |= ins
rast(sel('calzada'), cca)
for nm in ('calzada', 'aceras', 'tierra', 'verde', 'verde_paseo'):
    t = sel(nm); nr = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); rast(t[np.abs(nr[:, 1]) > .7 * np.linalg.norm(nr, axis=1) + 1e-12], csu)
def suelo(x, z):
    j, i = int((z - Z0) * RES), int((x - X0) * RES); best = None
    for r in range(0, 8):
        blk = SUE[max(0, j - r):j + r + 1, max(0, i - r):i + r + 1]
        if np.isfinite(blk).any(): return float(np.nanmax(blk))
    return None
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json'))); PB = D2['paseoB']
TR = max(PB['tramos'], key=lambda t: len(t['p'])); P = np.array(TR['p']); lado = TR['mar']
xs = X0 + (np.arange(W) + .5) / RES; zs = Z0 + (np.arange(H) + .5) / RES; XX, ZZ = np.meshgrid(xs, zs)
best = np.full((H, W), 9.0); DD = np.zeros((H, W)); NX = np.zeros((H, W)); NZ = np.zeros((H, W))
for a, b in zip(P[:-1], P[1:]):
    d = b[:2] - a[:2]; l = np.hypot(*d)
    if l < 1e-6: continue
    u = d / l; n = np.array([-u[1], u[0]]) * lado; rx, rz = XX - a[0], ZZ - a[1]; tc = np.clip(rx * u[0] + rz * u[1], 0, l)
    dist = np.hypot(rx - u[0] * tc, rz - u[1] * tc); m = dist < best
    best[m] = dist[m]; DD[m] = -(rx * n[0] + rz * n[1])[m]; NX[m] = n[0]; NZ[m] = n[1]
lab, nl = ndimage.label(ED & (DD > .05) & (DD < .9))
bloques = []; rng = np.random.default_rng(23)
for c in range(1, nl + 1):
    m = lab == c; npx = m.sum()
    if npx < 40: continue
    dmin = DD[m].min()
    if dmin > .5: continue
    fr = m & (DD < dmin + .025); jj, ii = np.nonzero(fr); px, pz = xs[ii], zs[jj]
    nx, nz = float(np.mean(NX[fr])), float(np.mean(NZ[fr])); l = math.hypot(nx, nz); nx /= l; nz /= l
    tx, tz = -nz, nx; s = px * tx + pz * tz; o = px * nx + pz * nz
    s0, s1 = s.min() - .5 / RES, s.max() + .5 / RES; of = o.max() + .5 / RES
    if s1 - s0 < .06: continue
    ax, az = s0 * tx + of * nx, s0 * tz + of * nz; bx, bz = s1 * tx + of * nx, s1 * tz + of * nz
    fondo = min(.3, float(DD[m].max() - dmin) + 1 / RES)
    yb = suelo((ax + bx) / 2 + nx * .03, (az + bz) / 2 + nz * .03); top = float(TOP[m].max())
    if yb is None or top < yb + .1: continue
    pl = int(np.clip(round((top - yb) / .075), 2, 9)); tipo = 6 if pl >= 4 else 7
    bloques.append([tipo, R4(ax), R4(az), R4(bx), R4(bz), R4(yb), pl, round(float(rng.random()), 3), R4(nx), R4(nz), R4(fondo), R4(top)])
# huecos de la primera fila: en el juego la Avenida de Brasil tiene casas sueltas y explanadas de tierra, y de verdad es
# una fila seguida de bloques de 6-8 plantas. Se recorre el tramo: donde no hay edificio en la franja de la primera fila
# y queda fondo libre hasta la calle o la casa de detrás (12-17 m), se levantan bloques nuevos de 16-27 m con su acera, separados por pasos y escaleras.
Ls = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]
def en(d_):
    x = np.interp(d_, Ls, P[:, 0]); z = np.interp(d_, Ls, P[:, 1]); k = min(len(P) - 2, int(np.searchsorted(Ls, d_, side='right') - 1))
    dd = P[k + 1, :2] - P[k, :2]; l = np.hypot(*dd) or 1; return x, z, np.array([-dd[1], dd[0]]) / l * lado
def pix(x, z):
    j, i = int((z - Z0) * RES), int((x - X0) * RES); return (j, i) if 0 <= j < H and 0 <= i < W else None
est = []
for s_ in np.arange(.05, Ls[-1] - .05, .02):
    x, z, n = en(s_); borde = None; ocup = False; cruce = False
    for d_ in np.arange(.2, .62, .01):
        q = pix(x - n[0] * d_, z - n[1] * d_)
        if q is None: continue
        if CAL[q] and (borde is None or d_ - borde < .03): borde = d_
    borde = .36 if borde is None else max(.3, borde)
    libre = .2                                              # fondo libre hasta la primera calle o casa de detrás
    for d_ in np.arange(borde + .04, borde + .2, .01):
        q = pix(x - n[0] * d_, z - n[1] * d_)
        if q and (ED[q] or (CAL[q] and d_ > borde + .05)): libre = d_ - borde - .04; break
    ocup = libre < .12; cruce = False
    est.append((s_, borde, ocup, cruce, libre))
nuevos = []; run = []
def cierra(run):
    if len(run) < 5: return
    s0, s1 = run[0][0] - .01, run[-1][0] + .01; L = s1 - s0; nb = max(1, int(round(L / .25))); bl = L / nb
    for k in range(nb):
        a_, b_ = s0 + k * bl + .015, s0 + (k + 1) * bl - .015
        if b_ - a_ < .08: continue
        bo = float(np.median([e[1] for e in run if a_ <= e[0] <= b_] or [.36])); fr = bo + .045
        xa, za, na = en(a_); xb, zb, nb_ = en(b_); nm = (na + nb_) / 2; nm /= np.hypot(*nm)
        ax, az = xa - na[0] * fr, za - na[1] * fr; bx, bz = xb - nb_[0] * fr, zb - nb_[1] * fr
        yb = suelo((ax + bx) / 2 + nm[0] * .03, (az + bz) / 2 + nm[1] * .03)
        if yb is None: continue
        fo = min(.17, min(e[4] for e in run if a_ - .01 <= e[0] <= b_ + .01) - .01)
        pl = int(rng.choice([6, 6, 7, 7, 7, 8])); nuevos.append([6, R4(ax), R4(az), R4(bx), R4(bz), R4(yb), pl, round(float(rng.random()), 3), R4(nm[0]), R4(nm[1]), R4(fo), R4(yb + pl * .075), 1])
for e in est:
    if not e[2] and not e[3]: run.append(e)
    else: cierra(run); run = []
cierra(run)
print('bloques nuevos', len(nuevos), 'largo', round(sum(math.hypot(b[3] - b[1], b[4] - b[2]) for b in nuevos), 2))
bloques = [b + [0] for b in bloques] + nuevos
# farolas fernandinas, terrazas y árboles de la acera de las casas
farolas = []; terrazas = []; arboles = []; acera = []
for b in bloques:
    _, ax, az, bx, bz, yb, pl, sd, nx, nz = b[:10]; L = math.hypot(bx - ax, bz - az)
    for f in np.arange(.08, L - .02, .22):
        x, z = ax + (bx - ax) * f / L + nx * .045, az + (bz - az) * f / L + nz * .045; farolas.append([R4(x), R4(z), R4(yb)])
    for f in np.arange(.15, L - .05, .22):
        x, z = ax + (bx - ax) * f / L + nx * .05, az + (bz - az) * f / L + nz * .05; arboles.append([R4(x), R4(z), R4(yb)])
    acera.append([ax, az, bx, bz, yb, nx, nz])
for p in D2['pieles']:                                     # Rúa Elduayen y Ribeira: fachadas del frente marítimo
    tipo, ax, az, bx, bz, yb, pl, sd, nx, nz = p
    if tipo not in (1, 2): continue
    L = math.hypot(bx - ax, bz - az)
    if sd < .55:
        x, z = (ax + bx) / 2 + nx * .045, (az + bz) / 2 + nz * .045; farolas.append([R4(x), R4(z), R4(yb)])
    if sd > .45 and L > .06:
        x, z = (ax + bx) / 2 + nx * .026, (az + bz) / 2 + nz * .026; terrazas.append([R4(x), R4(z), R4(yb), R4(math.atan2(bz - az, bx - ax)), min(4, max(1, int(L / .035)))])
# pasarela del paseo al puerto deportivo: en el juego era un pantalán ancho más, pegado al muro junto a la playa; de verdad
# es una pasarela de madera estrecha, fija sobre pilotes y con barandilla blanca (fotos del usuario, Street View 2016)
Tm = np.array(T['muelles'], np.float64).reshape(-1, 3, 3); A0 = np.array([-46.63, 173.97]); B0 = np.array([-44.83, 172.4])
u = (B0 - A0) / np.linalg.norm(B0 - A0); nn = np.array([-u[1], u[0]]); c = Tm.mean(1)[:, [0, 2]] - A0
m = (np.abs(c @ nn) < .03) & (c @ u > -.1) & (c @ u < np.linalg.norm(B0 - A0) + .1); Q = Tm[m].reshape(-1, 3)[:, [0, 2]]
mu = Q.mean(0); _, _, Vt = np.linalg.svd(Q - mu); ss = (Q - mu) @ Vt[0]; pa, pb = mu + Vt[0] * ss.min(), mu + Vt[0] * ss.max()
if np.hypot(*(pa - A0)) > np.hypot(*(pb - A0)): pa, pb = pb, pa
pasarela = {'a': [R4(pa[0]), R4(pa[1])], 'b': [R4(pb[0]), R4(pb[1])], 'medio': R4(float(np.abs((Q - mu) @ Vt[1]).max()))}
D2['frente'] = {'pasarela': pasarela, 'bloques': bloques, 'farolas': farolas, 'terrazas': terrazas, 'arboles': arboles, 'acera': acera}
print({k: len(v) for k, v in D2['frente'].items()}, 'plantas', sorted(b[6] for b in bloques))
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
