# Illas Cíes, segunda pasada: suelo dibujado (cies_suelo.jpg), grano de cerca (cies_grano.jpg), playas con orilla suave,
# bolos, islotes, matorral y pinar (cies2_detalle.json y cies_inst.json), y fuera los cubos de escollera de vigo_extras.json.
# Referencia de colores y manchas: ortofoto PNOA del IGN (solo se mira; nada de ella entra en el juego).
# uso, después de cies_hornear.py y con el mismo tris.json:  python3 cies2_hornear.py tris.json RAIZ_DEL_REPO
# Rehace también cies_inst_json.png y vigo_extras_json.png, que son los que lee el juego (JPNG): si no se rehacen, los cambios del .json no se ven. Repetible.
import sys, os, json, math
import numpy as np, cv2
AQUI = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(AQUI, 'cies_hornear.py')).read().split('# ---------- 2) sitios')[0])   # Y, C, K, dmar, oeste, pend, TIERRA…
G = np.random.default_rng(41)
D1 = json.load(open(os.path.join(RAIZ, 'cies_detalle.json')))
def suave(n, w, h, g):                                 # ruido suave 0..1, con celdas de n píxeles
    a = g.random((max(2, int(h / n) + 3), max(2, int(w / n) + 3)), np.float32)
    return cv2.resize(a, (w + int(2 * n), h + int(2 * n)), interpolation=cv2.INTER_CUBIC)[:h, :w]
def fbm(n, w, h, g, o=4):
    s = np.zeros((h, w), np.float32); t = 0
    for k in range(o):
        if n / 2 ** k < 1: break
        s += suave(n / 2 ** k, w, h, g) * .55 ** k; t += .55 ** k
    s /= t; return np.clip((s - .5) * 1.9 + .5, 0, 1)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# ---------- campos a la resolución de la lámina ----------
TW, TH = 1140, 4096
up = lambda a, m=cv2.INTER_LINEAR: cv2.resize(a.astype(np.float32), (TW, TH), interpolation=m)
u = TW / (X1 - X0)                                     # píxeles por unidad
idx = ndimage.distance_transform_edt(~TIERRA, return_distances=False, return_indices=True)
ext = lambda a: a[idx[0], idx[1]]                      # lo de la orilla sigue un poco mar adentro (muros y faldones)
yy = up(ext(np.where(TIERRA, Y, 0))); pe = up(ndimage.gaussian_filter(ext(pend), 2)); dm = up(dmar); oe = up(ndimage.gaussian_filter(ext(oeste), 5))
n1 = fbm(60, TW, TH, G); n2 = fbm(18, TW, TH, G); n3 = fbm(6, TW, TH, G, 3); n4 = fbm(120, TW, TH, G)
fino = G.random((TH, TW), np.float32)
are = up(ndimage.gaussian_filter(ext(ndimage.binary_dilation(K == 4, iterations=4) * 1.), 2))   # un poco más allá de la lámina de la playa, para que su borde caiga en arena
dun = up(ndimage.gaussian_filter(ext((K == 5) * 1.), 3))
# pinar en manchas: la vertiente este, con bordes rotos; en la ortofoto son masas oscuras con claros de prado
PIN = ss(.42, .62, oe + (n4 - .5) * .5) * ss(.34, .5, n1 * .6 + n4 * .4) * (1 - ss(1.45, 1.95, yy + (n2 - .5) * .5)) * ss(.1, .22, dm + (n2 - .5) * .12) * (1 - ss(.15, .5, are + dun))
# granito: una franja en toda la costa (ancha al oeste), los cantiles y afloramientos sueltos
ancho = .13 + .62 * (1 - ss(.2, .6, oe))
ROCA = np.maximum(1 - ss(.55, 1.15, dm / ancho + (n1 - .5) * 1.1 + (n3 - .5) * .5), ss(1.5, 2.6, pe + (n2 - .5) * 1.6))
ROCA = np.maximum(ROCA, ss(.66, .76, n2 * .6 + n3 * .4 + (1 - oe) * .1) * .9); ROCA *= 1 - ss(.25, .6, are) ; ROCA *= 1 - .8 * PIN
S = lambda r, g, b: np.array([r, g, b], np.float32)
mez = lambda a, b, t: a + (b - a) * t[..., None]
base = np.empty((TH, TW, 3), np.float32)
mon = mez(mez(np.broadcast_to(S(104, 110, 68), base.shape), S(134, 132, 88), n1), S(80, 92, 54), ss(.45, .8, n2))     # toxo, xesta y prado seco
mon = mez(mon, S(150, 134, 72), ss(.7, .9, n3 * .5 + n1 * .5) * .55)                                                   # toxo en flor, apagado
bos = mez(np.broadcast_to(S(62, 72, 40), base.shape), S(96, 82, 54), ss(.3, .8, n2))                                    # pinocha y helecho a la sombra
pra = mez(np.broadcast_to(S(98, 116, 58), base.shape), S(126, 132, 74), n2)
sue = mez(mon, pra, ss(.5, .7, oe) * (1 - ss(.7, 1.3, yy)) * .7); sue = mez(sue, bos, PIN)
gra = mez(mez(np.broadcast_to(S(150, 140, 122), base.shape), S(184, 174, 152), n2), S(116, 107, 92), ss(.5, .8, n3))
gra = mez(gra, S(150, 146, 98), ss(.62, .85, n1 * .4 + n3 * .6) * .45 * ss(.12, .3, dm))                               # líquenes, lejos del agua
sue = mez(sue, gra, ROCA)
duc = mez(mez(np.broadcast_to(S(205, 193, 158), base.shape), S(146, 146, 98), ss(.35, .65, n2 * .5 + n3 * .5)), S(118, 124, 80), ss(.62, .8, n3))   # duna con barrón
sue = mez(sue, duc, ss(.3, .6, dun + (n3 - .5) * .3)); sue = mez(sue, mez(np.broadcast_to(S(232, 223, 202), base.shape), S(243, 237, 220), n2), ss(.35, .6, are + (n3 - .5) * .25))
moj = (1 - ss(.015, .05, dm + (n3 - .5) * .03)) * (1 - ss(.2, .5, are)); sue = mez(sue, S(122, 112, 95), moj * .6)          # roca mojada
# sendas y pista: tierra clara con los bordes comidos por la hierba
tr = np.zeros((TH, TW), np.uint8); pt = lambda x, z: (int((x - X0) * u * 16), int((z - Z0) * TH / (Z1 - Z0) * 16))
for k, v in D1['sendas'].items(): cv2.polylines(tr, [np.array([pt(p[0], p[1]) for p in v], np.int32)], False, 255, 4, cv2.LINE_AA, 4)
tra = cv2.GaussianBlur(tr, (0, 0), 1.3).astype(np.float32) / 255
pis = up(ndimage.gaussian_filter(((C == CID['calzada']) | (C == CID['aceras'])) * 1., 1.6))
sue = mez(sue, mez(np.broadcast_to(S(186, 170, 136), base.shape), S(160, 142, 110), n3), ss(.25, .6, np.maximum(tra, pis * 1.4) + (n3 - .5) * .35) * (1 - .8 * ss(.4, .7, are)))
sue *= (.93 + .14 * fino)[..., None]; sue *= (1 - .1 * PIN)[..., None]
cv2.imwrite(os.path.join(RAIZ, 'cies_suelo.jpg'), np.clip(sue, 0, 255).astype(np.uint8)[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 88])
# ---------- grano que se repite: rojo = hierba y matorral, verde = granito con grietas, azul = arena ----------
N = 512
def per(n, g):                                         # ruido periódico
    a = g.random((n, n), np.float32); a = np.pad(a, 2, mode='wrap'); k = N // n
    return cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)[2 * k:2 * k + N, 2 * k:2 * k + N]
def pf(ns, g):
    s = sum(per(n, g) * .6 ** i for i, n in enumerate(ns)); s = (s - s.mean()) / s.std(); return s
hie = pf([16, 32, 64, 128, 256], G) + pf([128, 256], G) * .6
a, b = pf([8, 16, 32, 64], G), pf([4, 8, 16, 32], G)
gri = np.exp(-(a / .07) ** 2) * .9 + np.exp(-(b / .05) ** 2) * 1.3               # grietas: líneas de nivel cero
gran = pf([8, 16, 64, 128, 256], G) * .75 - gri * 1.7
arn = pf([32, 64, 256], G) * .5
q = lambda s, k: np.clip(128 + s * k, 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(RAIZ, 'cies_grano.jpg'), np.dstack([q(arn, 24), q(gran, 38), q(hie, 36)]), [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_SAMPLING_FACTOR, cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
OUT = {'suelo': [X0, Z0, X1 - X0, Z1 - Z0]}
# ---------- playas: lámina de arena que baja al agua y tapa el muro de la orilla ----------
ARE = K == 4; dfu = ndimage.distance_transform_edt(~TIERRA) / RES                 # distancia mar adentro
hc = ndimage.gaussian_filter(np.where(TIERRA, Y, 0), 4) / np.maximum(ndimage.gaussian_filter(TIERRA * 1., 4), 1e-3)
arE = ext(ARE) & (XX > -80)
lab, nl = ndimage.label(arE & (dfu < .62) & (dmar < .34)); P, I = [], []
paso = 2                                               # una malla cada 5 cm de maqueta (~4 m)
for L in range(1, nl + 1):
    m = lab == L
    if (m & TIERRA).sum() < 40: continue
    jj, ii = np.where(m); num = {}
    for j in range(jj.min() // paso * paso, min(H - 1, jj.max()) + 1, paso):
        for i in range(ii.min() // paso * paso, min(W - 1, ii.max()) + 1, paso):
            if not m[j, i]: continue
            if TIERRA[j, i]: y = Y[j, i] + .001 + .008 * max(0, 1 - dmar[j, i] / .3)
            else: y = float(np.clip(hc[idx[0][j, i], idx[1][j, i]], .02, .2)) + .012 - dfu[j, i] * .4; y = max(y, -.16)
            num[(j, i)] = len(P); P.append([R4(xs[i]), R4(y), R4(zs[j])])
    for (j, i), a0 in num.items():
        b0, c0, d0 = num.get((j, i + paso)), num.get((j + paso, i)), num.get((j + paso, i + paso))
        if None not in (b0, c0, d0): I += [a0, c0, b0, b0, c0, d0]
        elif None not in (b0, c0): I += [a0, c0, b0]
OUT['playas'] = {'p': [round(v, 3) for p in P for v in p], 'i': I}; print('playas: vértices', len(P), 'triángulos', len(I) // 3)
# ---------- bolos de granito por la costa: más y mayores al oeste ----------
rn = lambda: float(G.random())
BO = []; cand = np.argwhere(((dmar < .12) & TIERRA & ~ARE) | (~TIERRA & (dfu < .13) & ~ext(ARE)))
lago = (XX > -80.6) & (XX < -77.2) & (ZZ > 36.6) & (ZZ < 43.6)
while len(BO) < 4200:
    j, i = cand[int(rn() * len(cand))]; o = float(ext(oeste)[j, i]) if not len(BO) else float(oeste[idx[0][j, i], idx[1][j, i]])
    if rn() > (1 if o < .4 else .3) or (lago[j, i] and rn() < .7): continue
    if abs(zs[j] - 37.3) < .5 and abs(xs[i] + 79.4) < .5: continue
    if -76.5 < xs[i] < -74.4 and 40.3 < zs[j] < 41.3: continue                      # el muelle
    r = (.014 + rn() ** 3 * (.085 if o < .4 else .04)); y = float(Y[j, i]) if TIERRA[j, i] else -.03
    BO.append([R4(xs[i] + (rn() - .5) / RES), R4(zs[j] + (rn() - .5) / RES), round(y - r * .15, 3), round(r, 3), round(rn(), 2)])
OUT['bolos'] = BO
# islotes y agujas mar adentro, en la cara oeste y en las puntas
IS = []; cand = np.argwhere(~TIERRA & (dfu > .22) & (dfu < .75) & ((oeste[idx[0], idx[1]] < .25)) & ~lago)
while len(IS) < 26:
    j, i = cand[int(rn() * len(cand))]
    if any(math.hypot(xs[i] - a[0], zs[j] - a[1]) < .9 for a in IS): continue
    x, z, r = xs[i], zs[j], .09 + rn() * .13; IS.append([R4(x), R4(z), round(r, 3), round(rn(), 2)])
    for _ in range(3): IS.append([R4(x + (rn() - .5) * .5), R4(z + (rn() - .5) * .5), round(r * (.25 + rn() * .35), 3), round(rn(), 2)])
OUT['islotes'] = IS
# ---------- matorral: matas de toxo, xesta y brezo ----------
aR = lambda a: cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
pin, roc, viasR = aR(PIN), aR(ROCA), aR(np.maximum(tra, pis * 1.4))
MA = []; cand = np.argwhere(TIERRA & (pin < .5) & (roc < .55) & ((K == 3) | (K == 1)) & (viasR < .12) & (dmar > .08) & (pend < 2.4))
for j, i in cand[G.permutation(len(cand))[:5200]]:
    MA.append([R4(xs[i] + (rn() - .5) / RES), R4(zs[j] + (rn() - .5) / RES), round(float(Y[j, i]), 3), round(.011 + rn() ** 2 * .022, 3), int(rn() * 100)])
OUT['matas'] = MA
# barrón en la duna
BA = []; cand = np.argwhere(TIERRA & (K == 5) & (viasR < .12))
for j, i in cand[G.permutation(len(cand))[:1100]]: BA.append([R4(xs[i]), R4(zs[j]), round(float(Y[j, i]), 3), round(.006 + rn() * .007, 4), int(rn() * 100)])
OUT['barron'] = BA
# ---------- sitios llanos para los edificios ----------
def llano(x, z, r, sep=.2):
    b = None
    for _ in range(3000):
        a, d = rn() * 6.283, r * math.sqrt(rn()); px, pz = x + math.cos(a) * d, z + math.sin(a) * d; j, i = int((pz - Z0) * RES), int((px - X0) * RES)
        k = int(sep * RES); s = Y[j - k:j + k + 1, i - k:i + k + 1]
        if not TIERRA[j - k:j + k + 1, i - k:i + k + 1].all() or (viasR[j - k:j + k + 1, i - k:i + k + 1] > .2).any(): continue
        if any(math.hypot(px - t[0], pz - t[1]) < sep + .05 for t in D1['tiendas']): continue
        v = float(s.max() - s.min())
        if b is None or v < b[0]: b = (v, px, pz, float(s.max()), float(s.min()))
    print('llano', b); return [R4(v) for v in b[1:]]
OUT['centro'] = llano(-76.7, 45.2, .7, .25)            # antiguo monasterio de San Estevo, hoy centro de visitantes
OUT['restaurante'] = llano(-77.25, 40.1, .5, .17)
OUT['caseta'] = llano(-76.5, 41.35, .25, .07)
E_ = [OUT['centro'][:2] + [.36], OUT['restaurante'][:2] + [.28], OUT['caseta'][:2] + [.13]]
libre = lambda x, z: all(math.hypot(x - a, z - b) > r for a, b, r in E_)
OUT['matas'] = [m for m in MA if libre(m[0], m[1])]; OUT['barron'] = [m for m in BA if libre(m[0], m[1])]
json.dump(OUT, open(os.path.join(RAIZ, 'cies2_detalle.json'), 'w'), separators=(',', ':'))
# ---------- pinar: pino marítimo y eucalipto en masas, con claros ----------
FI = os.path.join(RAIZ, 'cies_inst.json'); inst = json.load(open(FI)); T = []; ocup = {}
cand = np.argwhere(TIERRA & (viasR < .08) & (pend < 2) & ((K == 1) | (K == 3)))
for j, i in cand[G.permutation(len(cand))]:
    if len(T) >= 8600: break
    p = pin[j, i]
    if rn() > (p ** 1.3 if p > .12 else .004): continue
    x, z = xs[i] + (rn() - .5) / RES, zs[j] + (rn() - .5) / RES; c = (int(x / .07), int(z / .07))
    if c in ocup or not libre(x, z) or any(abs(x - t[0]) < .04 and abs(z - t[1]) < .04 for t in D1['tiendas']): continue
    ocup[c] = 1; y = float(Y[j, i]); alt = 1 - .45 * min(1, max(0, (y - .7) / 1)); 
    if p < .12: alt *= .55
    eu = n4[int((z - Z0) / (Z1 - Z0) * TH) % TH, int((x - X0) * u) % TW] > .62 and rn() < .7
    T.append([R4(x), R4(z), R4(y), R4(.05 + rn() * .03), R4((.27 + rn() * .13 if eu else .19 + rn() * .12) * alt), 7 if eu else 4 + int(rn() * 3), 2 if eu else 0, 1])
inst['arboles'] = T; json.dump(inst, open(FI, 'w'), separators=(',', ':')); print('árboles', len(T), 'eucaliptos', sum(t[6] == 2 for t in T))
# ---------- fuera los cubos de escollera genérica de la costa de las islas ----------
FE = os.path.join(RAIZ, 'vigo_extras.json'); E = json.load(open(FE)); n = len(E['cajas'])
E['cajas'] = [c for c in E['cajas'] if not (c[8] == 10 and c[7] in (35, 36, 37, 38, 39))]
json.dump(E, open(FE, 'w'), separators=(',', ':')); print('cubos fuera', n - len(E['cajas']))
# ---------- los mismos datos en PNG, que es lo que carga el juego ----------
import zlib, struct
def empaqueta(nom, ancho=2048):
    b = open(os.path.join(RAIZ, nom + '.json'), 'rb').read(); d = len(b).to_bytes(4, 'little') + b; f = ancho * 3; h = math.ceil(len(d) / f); d = d.ljust(h * f, b'\0')
    tr_ = lambda t, c: struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c))
    z = zlib.compress(b''.join(b'\0' + d[k * f:k * f + f] for k in range(h)), 9)
    open(os.path.join(RAIZ, nom + '_json.png'), 'wb').write(b'\x89PNG\r\n\x1a\n' + tr_(b'IHDR', struct.pack('>IIBBBBB', ancho, h, 8, 2, 0, 0, 0)) + tr_(b'IDAT', z) + tr_(b'IEND', b''))
for n in ('cies_inst', 'vigo_extras'): empaqueta(n)
