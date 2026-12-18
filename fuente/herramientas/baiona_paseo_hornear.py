# Baiona, paseo marítimo según las fotos (baiona2.js). Añade a baiona2_detalle.json la clave 'paseoB', sacada del muro del
# paseo de baiona_detalle.json: por cada tramo, de qué lado queda el mar; y las posiciones de la barandilla de hierro con
# celosía en aspa, las farolas de columna oscura con el tubo de luz blanco sobre peana de granito, la fila de mástiles
# blancos con banderas del Paseo da Ribeira, los árboles podados en bola en jardineras de granito y los bancos largos de
# madera mirando al mar del tramo de Joaquín Nogueira. Y el enlosado peatonal: el paseo no es carretera, es una franja de
# granito de 10-14 m desde el muro hacia dentro, con bordillo; la calzada queda del lado de las casas.
# uso: python3 baiona_paseo_hornear.py tris.json RAIZ_DEL_REPO
import json, sys, math, os
import numpy as np
TRIS, RAIZ = sys.argv[1], sys.argv[2]
X0, X1, Z0, Z1, RES = -49.0, -36.0, 171.5, 182.0, 40
W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
T = json.load(open(TRIS)); MAR = np.ones((H, W), bool)
for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'muelles', 'aceras', 'calzada', 'edificios', 'muro_costa'):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
    for tri in t:
        px = (tri[:, 0] - X0) * RES; pz = (tri[:, 2] - Z0) * RES
        i0, i1 = max(0, int(np.floor(px.min()))), min(W - 1, int(np.ceil(px.max()))); j0, j1 = max(0, int(np.floor(pz.min()))), min(H - 1, int(np.ceil(pz.max())))
        if i1 < i0 or j1 < j0: continue
        ii, jj = np.meshgrid(np.arange(i0, i1 + 1) + .5, np.arange(j0, j1 + 1) + .5); (x0, x1, x2), (z0, z1, z2) = px, pz
        den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-9: continue
        a = ((z1 - z2) * (ii - x2) + (x2 - x1) * (jj - z2)) / den; b = ((z2 - z0) * (ii - x2) + (x0 - x2) * (jj - z2)) / den
        MAR[j0:j1 + 1, i0:i1 + 1] &= ~((a >= -1e-6) & (b >= -1e-6) & (1 - a - b >= -1e-6))
def mar(x, z):
    j, i = int((z - Z0) * RES), int((x - X0) * RES)
    return 0 <= j < H and 0 <= i < W and MAR[j, i]
R4 = lambda v: round(float(v), 4)
# alturas del suelo (caras de arriba de calzada, aceras, tierra...) para apoyar el enlosado del paseo
SU = []
for nm in ('calzada', 'aceras', 'tierra', 'muelles', 'verde_paseo', 'verde'):
    t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
    t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
    if len(t): SU.append(t)
SU = np.concatenate(SU)
nrm = np.cross(SU[:, 1] - SU[:, 0], SU[:, 2] - SU[:, 0]); SU = SU[np.abs(nrm[:, 1]) > .7 * np.linalg.norm(nrm, axis=1) + 1e-12]
def suelo(x, z, y0):
    c = SU[(SU[:, :, 0].min(1) <= x) & (SU[:, :, 0].max(1) >= x) & (SU[:, :, 2].min(1) <= z) & (SU[:, :, 2].max(1) >= z)]
    best = None
    for tri in c:
        (x0, y0_, z0), (x1, y1, z1), (x2, y2, z2) = tri; den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2)
        if abs(den) < 1e-12: continue
        a = ((z1 - z2) * (x - x2) + (x2 - x1) * (z - z2)) / den; b = ((z2 - z0) * (x - x2) + (x0 - x2) * (z - z2)) / den
        if a < -1e-6 or b < -1e-6 or 1 - a - b < -1e-6: continue
        y = a * y0_ + b * y1 + (1 - a - b) * y2
        if best is None or y > best: best = y
    return y0 if best is None or best - y0 > .08 or best < y0 - .03 else max(best, y0)
D1 = json.load(open(os.path.join(RAIZ, 'baiona_detalle.json'))); PS = D1['paseo']
tramos = []; losas = []; farolas = []; mastiles = []; bolas = []; bancos = []
for ti, t in enumerate(PS['muro']):
    P = np.array(t).reshape(-1, 3)
    if len(P) < 2: continue
    # lado del mar: se prueba a ambos lados del tramo
    votos = 0
    for a, b in zip(P[:-1], P[1:]):
        d = b[:2] - a[:2]; l = np.hypot(*d)
        if l < 1e-5: continue
        n = np.array([-d[1], d[0]]) / l; m = (a[:2] + b[:2]) / 2
        votos += (1 if mar(*(m + n * .04)) else 0) - (1 if mar(*(m - n * .04)) else 0)
    lado = 1 if votos >= 0 else -1
    tramos.append({'p': [[R4(x), R4(z), R4(y)] for x, z, y in P], 'mar': lado})
    # puntos cada cierta distancia a lo largo del tramo
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P[:, :2], axis=0).T))]; Lt = s[-1]
    def en(d_):
        x = np.interp(d_, s, P[:, 0]); z = np.interp(d_, s, P[:, 1]); y = np.interp(d_, s, P[:, 2])
        k = min(len(P) - 2, int(np.searchsorted(s, d_, side='right') - 1)); dd = P[k + 1, :2] - P[k, :2]; l = np.hypot(*dd) or 1
        n = np.array([-dd[1], dd[0]]) / l * lado; return x, z, y, n, math.atan2(dd[1], dd[0])
    cx, cz = P[:, 0].mean(), P[:, 1].mean()
    # enlosado peatonal del paseo: franja de granito desde el muro hacia la calle (la calzada queda del lado de las casas)
    if Lt > .3:
        an = .14 if cx < -42.5 else .19; F = []
        for d_ in np.r_[np.arange(0, Lt, .025), Lt]:
            x, z, y, n, a = en(min(d_, Lt - 1e-6)); fila = []
            for c in np.linspace(.004, an, 6):                      # 6 columnas a lo ancho, cada una a la altura del suelo
                xc, zc = x - n[0] * c, z - n[1] * c
                h = max(suelo(xc + dx, zc + dz, y) for dx, dz in ((0, 0), (.006, 0), (-.006, 0), (0, .006), (0, -.006)))
                fila += [R4(xc), R4(zc), R4(h)]
            F.append(fila)
        losas.append({'f': F, 'tipo': 0 if cx < -42.5 else 1})
    for d_ in np.arange(.06, Lt - .03, .15):
        x, z, y, n, a = en(d_); farolas.append([R4(x - n[0] * .004), R4(z - n[1] * .004), R4(y)])
    if cx < -45.5 and Lt > .5:                                     # Paseo da Ribeira: mástiles con banderas junto a la playa
        for d_ in np.arange(.05, Lt - .03, .065):
            x, z, y, n, a = en(d_); mastiles.append([R4(x - n[0] * .03), R4(z - n[1] * .03), R4(y)])
    if -46.8 < cx < -42.0 and Lt > .5:                             # árboles en bola en jardineras, en el enlosado
        for d_ in np.arange(.08, Lt - .05, .1):
            x, z, y, n, a = en(d_); bolas.append([R4(x - n[0] * .1), R4(z - n[1] * .1), R4(y)])
    if cx > -42.5 and Lt > 2:                                       # tramo ancho: dos filas de árboles en el enlosado
        for d_ in np.arange(.05, Lt - .05, .11):
            for o in (.075, .155):
                x, z, y, n, a = en(d_ + (o > .1) * .055); bolas.append([R4(x - n[0] * o), R4(z - n[1] * o), R4(y)])
    if cx > -42.5 and Lt > 2:                                       # Joaquín Nogueira: bancos largos de madera mirando al mar
        for d_ in np.arange(.1, Lt - .05, .13):
            x, z, y, n, a = en(d_); bancos.append([R4(x - n[0] * .016), R4(z - n[1] * .016), R4(y), R4(math.atan2(n[1], n[0]))])
OUT = {'tramos': tramos, 'losas': losas, 'farolas': farolas, 'mastiles': mastiles, 'bolas': bolas, 'bancos': bancos}
print({k: len(v) for k, v in OUT.items()}, [t['mar'] for t in tramos])
D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json'))); D2['paseoB'] = OUT
open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w').write(json.dumps(D2, separators=(',', ':')))
