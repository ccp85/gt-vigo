# Baiona, la avenida del frente marítimo (Rúa Elduayen, Alférez Barreiro y Avenida de Monterreal, la PO-552). El enlosado
# del paseo se comía la calzada y solo quedaba una rendija de asfalto. Aquí se reparte otra vez el ancho que hay entre el
# muro del mar y las casas (unos 27 m, como el real): paseo, dos carriles, aparcamiento en línea del lado de las casas y
# acera (Street View, jun 2026). Va al final de la cadena de Baiona, sobre lo que dejan baiona_nucleo_hornear.py y
# baiona_paseo_hornear.py, y cambia:
#  · baiona_nucleo.json: 'cap' (asfalto, aceras y granito), 'far', 'ras' y claves nuevas 'lin' (líneas), 'ceb' (pasos de
#    cebra), 'apk' (coches aparcados), 'arc' (árboles de la acera), 'ter' (terrazas con sombrillas);
#  · baiona2_detalle.json: 'paseoB' (enlosado hasta el bordillo nuevo, y lo que tiene encima, a su altura).
# Las cotas del suelo salen del juego ya montado (baiona_avenida_cotas.npz: terreno, enlosado y calles viejas).
# uso: python3 baiona_avenida_hornear.py RAIZ [nucleo_original.json b2_original.json detalle_original.json]   (sobre ficheros sin tocar)
import json, sys, os, math
import numpy as np, cv2
from scipy.ndimage import gaussian_filter, gaussian_filter1d, distance_transform_edt
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union, linemerge
from shapely.prepared import prep
RAIZ = sys.argv[1]; sys.path.insert(0, os.path.join(RAIZ, 'fuente/herramientas'))
from baiona_geo import construye, en
from nucleo_calles import _dens
fN = sys.argv[2] if len(sys.argv) > 2 else os.path.join(RAIZ, 'baiona_nucleo.json')
fB = sys.argv[3] if len(sys.argv) > 3 else os.path.join(RAIZ, 'baiona2_detalle.json')
N = json.load(open(fN)); B = json.load(open(fB)); PB = B['paseoB']
R4 = lambda v: round(float(v), 4); R3 = lambda v: round(float(v), 3)
CARRIL, APARCA = .0385, .026; CALZ = 2 * CARRIL + APARCA         # 3,4 m por carril y 2,3 m de aparcamiento
# ---- cotas
G = np.load(os.path.join(RAIZ, 'fuente/herramientas/baiona_avenida_cotas.npz'))['g'].astype(np.float32) * 1e-4
gx, gz, gr = -49.2, 172.0, 80; T0, L0, C0 = G
base = np.where(C0 > -.5, C0 - .003, np.where(T0 > -.05, T0, np.nan)); mal = np.isnan(base)
ij = distance_transform_edt(mal, return_distances=False, return_indices=True); base = base[ij[0], ij[1]]
def bil(F, x, z):
    u, v = (x - gx) * gr - .5, (z - gz) * gr - .5; i, j = int(np.clip(u, 0, F.shape[1] - 2)), int(np.clip(v, 0, F.shape[0] - 2)); u = min(max(u - i, 0), 1); v = min(max(v - j, 0), 1)
    return float((F[j, i] * (1 - u) + F[j, i + 1] * u) * (1 - v) + (F[j + 1, i] * (1 - u) + F[j + 1, i + 1] * u) * v)
PL = PB['plano']; FP = np.zeros((PL['nz'], PL['nx']), np.float32)
for r in PL['f']: FP[r[0], r[1]:r[1] + len(r) - 2] = np.array(r[2:]) * 1e-4
def plano(x, z):
    fx = (x - PL['x0']) * PL['res'] - .5; fz = (z - PL['z0']) * PL['res'] - .5; i, j = int(math.floor(fx)), int(math.floor(fz))
    if i < 0 or j < 0 or i >= PL['nx'] - 1 or j >= PL['nz'] - 1: return 0.
    u, v = fx - i, fz - j; return float((FP[j, i] * (1 - u) + FP[j, i + 1] * u) * (1 - v) + (FP[j + 1, i] * (1 - u) + FP[j + 1, i + 1] * u) * v)
# ---- casas, muro y polígonos de calle de antes
CASAS = [Polygon(np.array(e[5]).reshape(-1, 2)).buffer(0) for e in N['ed']]; UC = unary_union([c for c in CASAS if c.bounds[1] < 181.5])
MURO = [(np.array(t['p']), t['mar']) for t in PB['tramos']]; UM = unary_union([LineString(p[:, :2]) for p, _ in MURO if len(p) > 5])
def pol(lst): return unary_union([Polygon(np.array(a[0]).reshape(-1, 3)[:, :2], [np.array(h).reshape(-1, 3)[:, :2] for h in a[1:]]).buffer(0) for a in lst])
ASF, ACE, GRA = pol(N['cap']['asf']), pol(N['cap']['ace']), pol(N['cap']['gra'])
# ---- eje de la PO-552 (OSM) y su encaje entre el muro y las casas
Wf, _ = construye(RAIZ); osm = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/baiona_osm_calles.json')))
ln = [LineString(Wf(en(np.array(w['p'])[:, 0], np.array(w['p'])[:, 1]))) for w in osm if w['t'].get('highway') == 'primary' and w['t'].get('name', '')[:4] in ('Rúa ', 'Aven')]
VIEJO = unary_union(ln).buffer(.058)
def remuestra(P, d=.03):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; q = np.linspace(0, s[-1], max(3, int(s[-1] / d) + 1)); return np.c_[np.interp(q, s, P[:, 0]), np.interp(q, s, P[:, 1])]
def nodo(nombres, rec, corta=None):
    Q = []
    for w in osm:
        if w['t'].get('highway') == 'primary' and any(k in w['t'].get('name', '') for k in nombres):
            p = np.array(w['p']); Q.append(Wf(en(p[:, 0], p[:, 1])))
    Q = np.concatenate(Q); Q = Q[(Q[:, 0] > rec[0]) & (Q[:, 0] < rec[1])]; Q = Q[np.argsort(Q[:, 0])]
    K = [Q[0]]
    for q in Q[1:]:
        if np.hypot(*(q - K[-1])) > .02: K.append(q)
    P = remuestra(np.array(K)); return P if corta is None else P[P[:, 0] > corta]
TR = {'elduayen': nodo(['Elduayen', 'Alférez'], (-48.6, -45.42), -47.74), 'monterreal': nodo(['Alférez', 'Monterreal'], (-44.9, -36.6))}
ejes = {}
for k, P in TR.items():
    for it in range(4):
        T = np.gradient(P, axis=0); T /= np.hypot(*T.T)[:, None]; Nn = np.c_[-T[:, 1], T[:, 0]]             # normal hacia las casas (x crece, z crece)
        if Nn[:, 1].mean() < 0: Nn = -Nn
        def rayo(o, d, U, L=.45):
            r = LineString([o, o + d * L]).intersection(U); return Point(o).distance(r) if not r.is_empty else np.nan
        dc = np.array([rayo(p - n * .1, n, UC) - .1 for p, n in zip(P, Nn)]); dm = np.array([rayo(p + n * .1, -n, UM) - .1 for p, n in zip(P, Nn)])
        obj = np.full(len(P), np.nan)
        for i in range(len(P)):
            if np.isfinite(dm[i]) and np.isfinite(dc[i]): D = dm[i] + dc[i]; pas = np.clip(D - CALZ - .06, .085, .17); obj[i] = pas + CALZ / 2 - dm[i]
            elif np.isfinite(dm[i]): obj[i] = .115 + CALZ / 2 - dm[i]
            elif np.isfinite(dc[i]) and dc[i] < .25: obj[i] = dc[i] - .055 - CALZ / 2
        ok = np.isfinite(obj); obj = np.interp(np.arange(len(P)), np.flatnonzero(ok), obj[ok]); obj = gaussian_filter1d(np.clip(obj, -.09, .09), 12 if it < 3 else 5, mode='nearest')
        P = P + Nn * obj[:, None] * .8; P = np.c_[gaussian_filter1d(P[:, 0], 2, mode='nearest'), gaussian_filter1d(P[:, 1], 2, mode='nearest')]; P = remuestra(P)
    ejes[k] = P; print(k, len(P), 'casas', np.nanpercentile(dc, [5, 50, 95]).round(3), 'muro', np.nanpercentile(dm, [5, 50, 95]).round(3))
UE = unary_union([LineString(P) for P in ejes.values()]); CALLE = unary_union([LineString(P).buffer(CALZ / 2, cap_style=2, join_style=1) for P in ejes.values()])
# ---- enlosado del paseo hasta el bordillo nuevo
filas = {}; PASEO = []
for t, (P, mar) in enumerate(MURO):
    ltr = LineString(P[:, :2])
    if ltr.length < .3: continue
    n = int(ltr.length / .03) + 1; F = []; an = []
    for d in np.linspace(0, ltr.length, n):
        p = np.array(ltr.interpolate(d).coords[0]); q = np.array(ltr.interpolate(min(ltr.length, d + .02)).coords[0]) - np.array(ltr.interpolate(max(0, d - .02)).coords[0]); q /= np.hypot(*q); nn = np.array([q[1], -q[0]]) * mar
        r = LineString([p, p + nn * .32]).intersection(CALLE); c = Point(p).distance(r) if not r.is_empty else np.nan; F.append((p, nn, np.interp(d, [ltr.project(Point(x)) for x in P[:, :2]], P[:, 2]))); an.append(c)
    an = np.array(an); viejo = .14 if P[:, 0].mean() < -42.5 else .19; an[~np.isfinite(an)] = np.nan
    ok = np.isfinite(an); an = np.where(ok, an, viejo * .8) if ok.any() else np.full(n, viejo * .8); an = np.clip(an, .05, .24)
    filas[t] = (F, an, ok)
    a = [f[0] + f[1] * .004 for f in F]; b = [f[0] + f[1] * w for f, w in zip(F, an)]; PASEO.append(Polygon(a + b[::-1]).buffer(0)); print('tramo', t, 'ancho', an.min().round(3), np.median(an).round(3), an.max().round(3), 'con calle', ok.mean().round(2))
PAS = unary_union(PASEO).difference(CALLE)
# ---- superficies
VIEJO = VIEJO.intersection(UE.buffer(.2, cap_style=2)); LAT = ASF.difference(VIEJO); JUNTO = CALLE.buffer(.16)
A1 = unary_union([LAT, CALLE]); rell = A1.buffer(.035, join_style=1).buffer(-.035, join_style=1).intersection(JUNTO)
ROT = ASF.intersection(box(-45.62, 174.95, -44.72, 175.95)); ROT2 = unary_union([ASF.intersection(box(-48.6, 172.5, -47.55, 173.5)), ASF.intersection(box(-38.95, 180.7, -38.2, 181.4))])
asf = unary_union([A1, rell, ROT, ROT2]).difference(UC).difference(PAS.difference(ROT.buffer(.001))).buffer(.0015).buffer(-.0015)
ZG = box(-45.75, 174.8, -44.3, 176.35); isla = unary_union([Polygon(h) for g in getattr(ROT, 'geoms', [ROT]) for h in g.interiors if Polygon(h).area > .0008])
cie = asf.intersection(ZG.buffer(.1)).buffer(.075, join_style=1).buffer(-.075, join_style=1).intersection(ZG).difference(UC.buffer(.042)).difference(isla.buffer(.004)).difference(PAS)
asf = unary_union([asf, cie]).buffer(.002).buffer(-.002); PAS2 = PAS.difference(ROT)
# hueco del paseo a la altura de la pasarela del puerto
hueco = PAS.buffer(.09, join_style=1).buffer(-.09, join_style=1).difference(PAS).intersection(box(-46.9, 173.8, -46.3, 174.4)).difference(asf)
banda = unary_union([CALLE.buffer(.085, cap_style=2)]).difference(UC.buffer(.0005))
manz = unary_union([UC.buffer(.09)]).intersection(banda); orilla = CALLE.buffer(.04, cap_style=2)
ace = unary_union([ACE, manz, orilla, hueco]).difference(asf).difference(PAS2).difference(UC).buffer(-.004).buffer(.004)
gra = GRA.difference(unary_union([manz, orilla, asf, PAS2])).buffer(-.001).buffer(.001)
# ---- altura: la de siempre, suavizada, y en la avenida a lo largo del eje
sm = gaussian_filter(base, 2.0)
YE = {k: gaussian_filter1d(np.array([bil(sm, *p) for p in P]), 6, mode='nearest') for k, P in ejes.items()}
EL = {k: LineString(P) for k, P in ejes.items()}
from scipy.spatial import cKDTree
_V = np.concatenate([np.array(r).reshape(-1, 3) for c in ('asf', 'ace', 'gra') for a in N['cap'][c] for r in a]); _K = cKDTree(_V[:, :2])
def t0(x, z):
    j, i = int((z - gz) * gr), int((x - gx) * gr); return T0[j, i] if 0 <= j < T0.shape[0] and 0 <= i < T0.shape[1] else -1
TM = cv2.dilate(T0, np.ones((3, 3), np.uint8))
def t0m(x, z):
    j, i = int((z - gz) * gr), int((x - gx) * gr); return TM[j, i] if 0 <= j < T0.shape[0] and 0 <= i < T0.shape[1] else -1
TG = gaussian_filter(cv2.dilate(T0, np.ones((9, 9), np.uint8)), 1.5)
def tmg(x, z):
    j, i = int((z - gz) * gr), int((x - gx) * gr); return TG[j, i] if 0 <= j < T0.shape[0] and 0 <= i < T0.shape[1] else -1
def altura(x, z):                                               # en la glorieta, por encima de lo más alto del terreno en 9 m
    y = altura_(x, z); m = tmg(x, z); return max(y, m + .001) if ZG.buffer(.05).contains(Point(x, z)) and m < y + .02 else y
def altura_(x, z):
    q = Point(x, z); dd, ii = _K.query([x, z], k=3)                # lejos de la avenida, la cota que ya tenían las calles
    y0 = float((_V[ii, 2] / (dd + 1e-5)).sum() / (1 / (dd + 1e-5)).sum()) if dd[0] < .06 or not (gx < x < gx + 13.1 and gz < z < gz + 8.9) else bil(base, x, z)
    k = min(EL, key=lambda k: EL[k].distance(q)); d = EL[k].distance(q)
    if d > .3: return max(y0, t0m(x, z) + .0005) if d < .9 and t0m(x, z) < y0 + .015 else y0
    s = EL[k].project(q); f = s / EL[k].length * (len(YE[k]) - 1); i = min(int(f), len(YE[k]) - 2); ye = YE[k][i] * (1 - f + i) + YE[k][i + 1] * (f - i)
    fin = min(s, EL[k].length - s); w = np.clip((d - .055) / .07, 0, 1) if fin > .12 else max(np.clip((d - .055) / .07, 0, 1), 1 - fin / .12); w = w * w * (3 - 2 * w)
    y = ye * (1 - w) + y0 * w; return max(y, t0m(x, z) + .0005 if t0m(x, z) < y + (.045 if CALLE.distance(q) < .7 else .02) else -1)
def anillos(U, minimo=2e-5):
    out = []
    for g in ([U] if U.geom_type == 'Polygon' else [g for g in U.geoms if g.geom_type == 'Polygon']):
        g = g.simplify(.0012)
        if g.is_empty or g.geom_type != 'Polygon' or g.area < minimo: continue
        A = []
        for r in [g.exterior] + list(g.interiors):
            C = _dens(list(r.coords))
            if len(C) < 3 or Polygon(r).area < 1e-5: continue
            A.append([v for x, z in C for v in (R3(x), R3(z), R4(altura(x, z)))])
        if A: out.append(A)
    return out
# solo se cambian los trozos que tocan la avenida; el resto se queda como estaba
# la triangulación con agujeros de polígonos largos da astillas: la calzada y las aceras se parten por una rejilla de 0,5
def parte(U, z=CALLE.buffer(.2)):
    x0, y0, x1, y1 = z.bounds; o = [U.difference(z)]
    c = U.intersection(z)
    pz = prep(c)                                                    # y en cuadros pequeños: si no, el terreno asoma por el medio
    for i in range(int((x1 - x0) / .12) + 1):
        for j in range(int((y1 - y0) / .12) + 1):
            b = box(x0 + i * .12, y0 + j * .12, x0 + (i + 1) * .12, y0 + (j + 1) * .12)
            if pz.intersects(b): o.append(c.intersection(b))
    r = []
    for q in o:
        r += [q] if q.geom_type == 'Polygon' else [g for g in getattr(q, 'geoms', []) if g.geom_type == 'Polygon']
    return r
def capa(U): return [a for q in parte(U) for a in anillos(q)]
N['cap']['asf'], N['cap']['ace'], N['cap']['gra'] = capa(asf), capa(ace), capa(gra)
N['pz'] = [p for p in N['pz']]
# ---- enlosado y lo que va encima
losas = []
def ypaseo(t, x, z):
    F, an, ok = filas[t]; d = [np.hypot(*(np.array([x, z]) - f[0])) for f in F]; i = int(np.argmin(d)); p, nn, yw = F[i]; c = float(np.dot(np.array([x, z]) - p, nn)); return alt_l(t, i, c)
def alt_l(t, i, c):
    F, an, ok = filas[t]; p, nn, yw = F[i]; yw = yw + plano(*p); b = p + nn * an[i]; yb = altura(*b) + .0045; w = np.clip(c / an[i], 0, 1); q = p + nn * c
    y = (max(yw, yb - .02)) * (1 - w) + yb * w; jx, jz = int((q[1] - gz) * gr), int((q[0] - gx) * gr); tt = T0[jx, jz] if 0 <= jx < T0.shape[0] and 0 <= jz < T0.shape[1] else -1
    return max(y, tt + .002) if tt > -.05 and tt < y + .03 else y
Lv = {}
for t, (F, an, ok) in filas.items():
    H = np.array([[alt_l(t, i, c * an[i]) for c in np.linspace(.03, 1, 7)] for i in range(len(F))]); H = gaussian_filter1d(H, 2, axis=0, mode='nearest'); fs = []
    for i, (p, nn, yw) in enumerate(F):
        fila = []
        for j, c in enumerate(np.linspace(.03, 1, 7)):
            x, z = p + nn * an[i] * c; fila += [R4(x), R4(z), R4(H[i, j] - plano(x, z) - .0015)]
        fs.append(fila)
    losas.append({'f': fs, 'tipo': 0 if np.mean([f[0][0] for f in F]) < -42.5 else 1}); Lv[t] = H
PB['losas'] = losas
def cerca(x, z):
    b = min(filas, key=lambda t: min(np.hypot(x - f[0][0], z - f[0][1]) for f in filas[t][0])); F, an, ok = filas[b]; d = [np.hypot(x - f[0][0], z - f[0][1]) for f in F]; i = int(np.argmin(d)); return b, i, d[i]
pCA = prep(asf.buffer(.006)); nq = {}
for k in ('farolas', 'mastiles', 'bolas', 'bancos'):
    o = []; q0 = len(PB[k])
    for v in PB[k]:
        x, z = v[:2]; t, i, d = cerca(x, z)
        if d < .25:
            p, nn, yw = filas[t][0][i]; an = filas[t][1][i]; c = float(np.dot(np.array([x, z]) - p, nn))
            if k == 'bolas':
                if c < .09 and an < .15: continue                    # la segunda fila solo donde el paseo es ancho
                c = an - .016 if c > .09 else c; x, z = p + nn * c
            y = alt_l(t, i, c); v = [R4(x), R4(z), R4(y - plano(x, z))] + v[3:]
        if pCA.contains(Point(x, z)): continue
        if k == 'bolas': v = v[:3] + [R4(v[2] + plano(x, z))]
        o.append(v)
    PB[k] = o; nq[k] = (q0, len(o))
print('encima del paseo', nq)
# lo de baiona_detalle.json (árboles, farolas y bancos del paseo de la primera pasada) que caía en la calzada nueva, fuera
fD = sys.argv[4] if len(sys.argv) > 4 else os.path.join(RAIZ, 'baiona_detalle.json'); D1 = json.load(open(fD)); pq = prep(asf.buffer(.007))
for k in ('arboles', 'farolas', 'bancos'):
    q0 = len(D1['paseo'][k]); D1['paseo'][k] = [v for v in D1['paseo'][k] if not pq.contains(Point(v[0], v[1]))]
    if k == 'arboles': D1['paseo'][k] = [v[:4] + [R4(v[2] + plano(v[0], v[1]))] for v in D1['paseo'][k]]
    print(k, q0, len(D1['paseo'][k]))
json.dump(D1, open(os.path.join(RAIZ, 'baiona_detalle.json'), 'w'), separators=(',', ':'))
# ---- farolas del núcleo, pintura, pasos de cebra, coches, árboles y terrazas
corr = prep(unary_union([asf, PAS2, orilla])); N['far'] = [f for f in N['far'] if not corr.contains(Point(f[0], f[1])) and not CALLE.buffer(.03).contains(Point(f[0], f[1]))]
pLA = prep(LAT.buffer(.012)); pROT = prep(unary_union([ROT, ROT2])); pAce = prep(ace.buffer(-.004)); pUC = prep(UC)
lin, ceb, apk, arc, ter = [], [], [], [], []; rg = np.random.default_rng(552); COL = [0xf2f2ef, 0x2b2f36, 0x9aa2ab, 0xb52d2a, 0x2e5da3, 0xd8d4c8, 0x5b6570, 0x15171a, 0xc9ccd0, 0xf2f2ef]
for k, P in ejes.items():
    Pl = LineString(P); T = np.gradient(P, axis=0); T /= np.hypot(*T.T)[:, None]; Nn = np.c_[-T[:, 1], T[:, 0]]; Nn = Nn if Nn[:, 1].mean() > 0 else -Nn; Lt = Pl.length
    s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    def pt(s, o):
        i = int(np.clip(np.searchsorted(s_, s) - 1, 0, len(P) - 2)); f = np.clip((s - s_[i]) / (s_[i + 1] - s_[i]), 0, 1); p = P[i] * (1 - f) + P[i + 1] * f; n = Nn[i] * (1 - f) + Nn[i + 1] * f; n /= np.hypot(*n); return p + n * o, math.atan2(T[i][1], T[i][0]), n
    oc = -APARCA / 2                                                # la línea del centro: entre los dos carriles
    def libre(s, o): return not pROT.contains(Point(pt(s, o)[0]))
    zc = [z for z in np.arange(.45, Lt - .3, .95) if libre(z, 0)]
    for z in zc: p, a, n = pt(z, 0); ceb.append([R4(p[0]), R4(p[1]), R4(altura(*p)), R4(a), R4(CALZ - .004)])
    lejos = lambda s, m=.05: all(abs(s - z) > m for z in zc)
    for s in np.arange(.05, Lt - .05, .075):                        # discontinua del centro: 3 m de trazo y 3,5 de hueco
        if libre(s, oc) and lejos(s + .017, .04): q = [pt(s + d, oc)[0] for d in (0, .017, .034)]; lin.append([.0014, [v for x, z in q for v in (R4(x), R4(z), R4(altura(x, z)))]])
    for o_, corta in ((-CALZ / 2 + .004, 0), (CALZ / 2 - APARCA, 1)): # línea de borde del paseo y la del aparcamiento
        act = []
        for s in np.arange(.02, Lt - .02, .02):
            p, a, n = pt(s, o_); lat = pLA.contains(Point(pt(s, CALZ / 2 + .02)[0])) if corta else False
            if libre(s, o_) and lejos(s, .028) and not lat: act += [R4(p[0]), R4(p[1]), R4(altura(*p))]
            else:
                if len(act) >= 6: lin.append([.0011, act])
                act = []
        if len(act) >= 6: lin.append([.0011, act])
    for s in np.arange(.07, Lt - .06, .078):
        p, a, n = pt(s, CALZ / 2 - APARCA / 2)
        if rg.random() < .8 and libre(s, CALZ / 2) and lejos(s, .075) and not any(pLA.contains(Point(pt(s + d, CALZ / 2 + .022)[0])) for d in (-.045, 0, .045)): apk.append([R4(p[0]), R4(p[1]), R4(altura(*p) + .003), R4(a), int(COL[rg.integers(len(COL))])])
    ult = -1
    for i, s in enumerate(np.arange(.1, Lt - .08, .13)):              # acera de las casas: farola, árbol y árbol
        p, a, n = pt(s, CALZ / 2 + .011)
        if not pAce.contains(Point(p)) or pLA.contains(Point(p)): continue
        y = altura(*p) + .0055
        if i % 3 == 0: N['far'].append([R4(p[0]), R4(p[1]), R4(y)])
        elif lejos(s, .04): arc.append([R4(p[0]), R4(p[1]), R4(y)])
    for s in np.arange(.13, Lt - .1, .13):                         # terrazas: donde la acera deja sitio y sin cortar el paso
        if (k == 'elduayen' and rg.random() < .7) or (k != 'elduayen' and rg.random() < .28):
            p, a, n = pt(s + .065, CALZ / 2 + .031)
            if s + .065 < Lt and all(pAce.contains(Point(pt(s + .065 + d, CALZ / 2 + .031 + e)[0])) for d in (-.035, 0, .035) for e in (-.008, .011)) and lejos(s + .065, .05): ter.append([R4(p[0]), R4(p[1]), R4(altura(*p) + .0055), R4(a), 3])
N['lin'], N['ceb'], N['apk'], N['arc'], N['ter'] = lin, ceb, apk, arc, ter
print({k: len(N[k]) for k in ('lin', 'ceb', 'apk', 'arc', 'ter', 'far')}, {k: len(v) for k, v in N['cap'].items()})
pg_ = prep(asf.buffer(.03)); R0 = lambda x, z: pg_.contains(Point(x, z))
# ---- tierra adentro: los costados de sillería de las calzadas viejas (sillar_peiraos) sobran ahí; en el puerto se quedan
tie = cv2.morphologyEx((T0 > -.05).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); dm_ = cv2.distanceTransform(tie, cv2.DIST_L2, 5) / gr; X0, Z0, X1, Z1 = N['caja']; sil = []
for j in range(int((Z1 - Z0) * 20)):
    fila = ''
    for i in range(int((X1 - X0) * 20)):
        x, z = X0 + (i + .5) / 20, Z0 + (j + .5) / 20; a, b = int((z - gz) * gr), int((x - gx) * gr)
        fila += '1' if not (0 <= a < T0.shape[0] and 0 <= b < T0.shape[1]) and z > 174 else ('1' if 0 <= a < T0.shape[0] and 0 <= b < T0.shape[1] and dm_[a, b] > .12 else '0')
    if 175.25 < Z0 + (j + .5) / 20 < 176: fila = ''.join('1' if -45.45 < X0 + (i + .5) / 20 < -44.75 and R0(X0 + (i + .5) / 20, Z0 + (j + .5) / 20) else c for i, c in enumerate(fila))
    sil.append(fila)
N['sil'] = sil
# ---- ráster: la avenida y su acera también son calle
RS = N['ras']; R = np.zeros((RS['nz'], RS['nx']), np.uint8); X0, Z0 = N['caja'][:2]
for j, f in enumerate(RS['rle']):
    i = 0
    for q in range(0, len(f), 2): R[j, i:i + f[q + 1]] = f[q]; i += f[q + 1]
M = np.zeros_like(R)
for U in (CALLE, manz, orilla):
    for g in ([U] if U.geom_type == 'Polygon' else U.geoms): cv2.fillPoly(M, [np.int32(np.round((np.array(g.exterior.coords) - [X0, Z0]) * RS['res'] * 8))], 1, shift=3)
R[(M > 0) & (R == 0)] = 1; RS['rle'] = []
for r in R:
    c = np.flatnonzero(np.diff(np.r_[-1, r.astype(int), -1])); RS['rle'].append([int(v) for a, b in zip(c[:-1], c[1:]) for v in (r[a], b - a)])
json.dump(N, open(os.path.join(RAIZ, 'baiona_nucleo.json'), 'w'), separators=(',', ':')); json.dump(B, open(os.path.join(RAIZ, 'baiona2_detalle.json'), 'w'), separators=(',', ':'))

if '-v' in sys.argv:
    for x in np.arange(-45.5, -44.6, .04):
        for z in np.arange(175.1, 176, .04):
            if asf.contains(Point(x, z)) and t0(x, z) > altura(x, z) + .001: print('asoma', round(x, 2), round(z, 2), t0(x, z), altura(x, z))
