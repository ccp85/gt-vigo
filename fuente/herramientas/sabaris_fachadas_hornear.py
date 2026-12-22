# Sabarís, urbanización Puente Romano, pasada de fachadas una a una: pone a cada casa de la urbanización
# (sabaris_nucleo.json, casas del IGN) su tipo de fachada y su color, sacados de Street View (junio de 2026), y lo
# guarda en la propia ficha de la casa (9.º campo, 'fa'; el 2.º, la paleta, se cambia por el color de su hilera).
# Las casas de una misma hilera (huellas que se tocan) comparten tipo y color, como en la realidad. Tipos:
#  1 · visera de teja (Rúa de Balcagia, Rúa Ponte Romana y el lado oeste de Erizana): hileras blancas de bajo y planta;
#      en la planta, ventanas de carpintería blanca con cuarterones bajo viseras de teja que las envuelven; en el bajo,
#      porche con la puerta y una ventana, y un tejaroz corrido de teja entre el bajo y la planta.
#  2 · mansarda (Rúa de Abobriga, Rúa de Estuciana, Toronio, Citania y el lado este de Erizana): bajo blanco con la
#      puerta y una ventana, y la planta metida en un faldón de teja muy inclinado que vuela sobre el bajo, con buhardilla.
#  3 · balcones de forja (alguna hilera de Abobriga, Citania y Erizana): beige, melocotón o salmón; en la planta,
#      puertas balconeras con balcón de forja negra; en el bajo, puerta y ventana.
#  4 · bloque de tres o más plantas (Erizana): sillería clara de granito con ventanas blancas y persianas.
# Las demás casas de Sabarís se quedan como las pone baionanucleo.js. Lo dibuja sabPiel (sabaris.js), al que llama
# baionanucleo.js para cada pared de las casas con 'fa'.
# uso: python3 sabaris_fachadas_hornear.py tris.json RAIZ_DEL_REPO   (después de sabaris_nucleo_hornear.py; repetible)
import json, sys, os, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baiona_geo import en
from sabaris_geo import construye
TRIS, RAIZ = sys.argv[1], sys.argv[2]
T = json.load(open(TRIS)); W_, sim, info = construye(RAIZ, T)
G = lambda la, lo: tuple(W_(en(np.array([la]), np.array([lo])))[0])
FN = os.path.join(RAIZ, 'sabaris_nucleo.json'); D = json.load(open(FN))
# la urbanización (de la Rúa Ponte Romana a Xulián Valverde y de la costa al bucle de Erizana), en (lat, lon)
PRR = [(42.11455, -8.81575), (42.11440, -8.81395), (42.11395, -8.81260), (42.11330, -8.81175), (42.11225, -8.81195), (42.11150, -8.81330),
       (42.11145, -8.81490), (42.11185, -8.81600), (42.11300, -8.81620)]
PR = Polygon([G(*p) for p in PRR])
TIPO_CALLE = {'Rúa de Balcagia': 1, 'Rúa Ponte Romana': 1, 'Rúa de Erizana': 0, 'Rúa de Abobriga': 2, 'Rúa de Estuciana': 2, 'Rúa Estuciana': 2,
              'Rúa de Toronio': 2, 'Rúa de Citania': 2}
CALLES = []
for w in json.load(open(os.path.join(RAIZ, 'fuente/herramientas/sabaris_osm.json'))):
    n = w['t'].get('name')
    if 'highway' in w['t'] and n in TIPO_CALLE and len(w['p']) > 1:
        CALLES.append((n, LineString([G(la, lo) for la, lo in w['p']])))
# casas de la urbanización y sus hileras
idx = [i for i, e in enumerate(D['ed']) if e[0] == 1 and PR.contains(Polygon(np.array(e[5]).reshape(-1, 2)).centroid)]
PO = {i: Polygon(np.array(D['ed'][i][5]).reshape(-1, 2)).buffer(0) for i in idx}
grupo = {i: i for i in idx}
def raiz(i):
    while grupo[i] != i: grupo[i] = grupo[grupo[i]]; i = grupo[i]
    return i
B = {i: PO[i].buffer(.0025) for i in idx}
for a_, i in enumerate(idx):
    for j in idx[a_ + 1:]:
        if B[i].intersects(PO[j]): grupo[raiz(i)] = raiz(j)
H = {}
for i in idx: H.setdefault(raiz(i), []).append(i)
rng = np.random.default_rng(23)
from collections import Counter
cnt = Counter(); nfa = 0
# paleta de Sabarís (baionanucleo.js, PAL_SAB): 0 blanco, 1 salmón, 2 melocotón, 3 crema, 4 blanco, 5 rojo teja, 6 gris claro, 7 beige
for r, casas in H.items():
    U = unary_union([PO[i] for i in casas]); c = U.centroid
    best = min(CALLES, key=lambda t: t[1].distance(c)); calle, d = best[0], best[1].distance(c)
    base = TIPO_CALLE[calle]; nfm = max(D['ed'][i][2] for i in casas); u = rng.random()
    am = U.area / len(casas)                     # huella media por casa: un bloque es mucho más grande que un adosado
    if nfm >= 3 and am > .016: fa = 4
    elif base == 1: fa = 1 if u < .9 else 3
    elif base == 2: fa = 2 if u < .72 else 3
    else: fa = 1 if u < .55 else (2 if u < .8 else 3)
    if fa == 3: pal = [7, 2, 1, 7][int(rng.integers(0, 4))]
    elif fa == 4: pal = 6
    else: pal = 0 if rng.random() < .8 else 3
    for i in casas:
        e = D['ed'][i]; e[1] = pal
        if len(e) > 8: e[8] = fa
        else: e.append(fa)
        nfa += 1
    cnt[(calle, fa)] += len(casas)
# fuera las huellas del IGN que caen en las pistas, las piscinas o el edificio social del club (los pone sabaris.js)
CL = json.load(open(os.path.join(RAIZ, 'sabaris_detalle.json'))).get('club', {})
def enclub(e):
    c = Polygon(np.array(e[5]).reshape(-1, 2)).centroid
    return any(r[0] - .01 < c.x < r[2] + .01 and r[1] - .01 < c.y < r[3] + .01 for r in CL.values())
n0 = len(D['ed']); D['ed'] = [e for e in D['ed'] if not enclub(e)]; print('huellas quitadas en el club', n0 - len(D['ed']))
# las que no son de la urbanización, sin 'fa' (por si se repite)
for e in D['ed']:
    if len(e) > 8 and not PR.contains(Polygon(np.array(e[5]).reshape(-1, 2)).centroid): e[8] = 0   # (el 9.º, el tejado, se queda)
print('casas con fachada', nfa, 'hileras', len(H)); print(sorted(cnt.items()))
# ---------- remate: cierres de parcela (Street View: cada casa tiene su jardín delantero cerrado a la calle) ----------
#  fa 1 (visera de teja): muro blanco macizo de ~1,4 m con albardilla y una cancela blanca por casa
#  fa 2 (mansarda): murete de mampostería de ~0,7 m con sebe recortada encima y una cancelilla blanca
#  fa 3 (forja): murete blanco bajo con barandilla y sebe detrás
# entre jardines delanteros, sebe baja; al fondo de los jardines (entre hileras espalda con espalda), sebe alta a media
# distancia. Cada tramo: [x0,z0,y0,x1,z1,y1,tipo,cancela(0/1)]; tipo 1-3 frente, 4 sebe baja de separación, 5 sebe del fondo.
# Y el césped de cada jardín (delantero y trasero), cuatro esquinas [x,z]*4 y sus alturas [y]*4: el suelo viejo de debajo salía gris.
from shapely.geometry import MultiLineString
from shapely.strtree import STRtree
if D.get('malla'):   # malla única (ramallosa_hornear.py): la calle es la unión de asfalto y aceras, con la altura del suelo
    import pickle
    K_ = pickle.load(open('/tmp/ramallosa.pkl', 'rb')); CPOL = unary_union([K_['A'], K_['S'], K_['G']]); H_ = K_['H']
    jj, ii = np.nonzero(K_['RAS'] == 1); CAX = [np.c_[-24 + (ii + .5) / 80, 177.5 + (jj + .5) / 80, H_[jj, ii]]]
elif D.get('ca'):   # formato viejo: una cinta por vía [clase, ancho, acera, [x,z,y,...]]
    calles = [c for c in D['ca'] if c[0] in (0, 1)]   # 0: calle con aceras; 1: las calles de la urba (sin acera)
    CPOL = unary_union([LineString(np.array(c[3]).reshape(-1, 3)[:, [0, 1]]).buffer(c[1] / 2 + c[2], cap_style=2) for c in calles])   # puntos (x, z, y)
    CAX = [(np.array(c[3]).reshape(-1, 3)) for c in calles]
else:             # formato de nucleo_calles.py: contornos con huecos por capa (asfalto, aceras, granito), vértices (x, z, y)
    PL, CAX = [], []
    for capa in ('asf', 'ace', 'gra'):
        for A in D['cap'].get(capa, []):
            R_ = [np.array(r).reshape(-1, 3) for r in A]
            if len(R_[0]) < 3: continue
            PL.append(Polygon(R_[0][:, :2], [r[:, :2] for r in R_[1:] if len(r) >= 3]).buffer(0)); CAX += R_
    CPOL = unary_union(PL)
CPOL = CPOL.intersection(PR.buffer(.4))   # solo lo de cerca de la urbanización (más rápido)
from scipy.spatial import cKDTree
_CV = np.vstack(CAX); _KD = cKDTree(_CV[:, :2])
def ycalle(x, z): return float(_CV[_KD.query([x, z])[1], 2])
from shapely.prepared import prep as _prep
_CPB = _prep(CPOL.buffer(-.003))
CASAS = [Polygon(np.array(e[5]).reshape(-1, 2)).buffer(0) for e in D['ed']]
TREE = STRtree(CASAS)
clu = [Polygon([(r[0] - .02, r[1] - .02), (r[2] + .02, r[1] - .02), (r[2] + .02, r[3] + .02), (r[0] - .02, r[3] + .02)]) for r in CL.values()]
CLU = unary_union(clu) if clu else Polygon()
def choca(seg, propia):
    for q in TREE.query(seg):
        P_ = CASAS[int(q)]
        if P_ is propia: continue
        if seg.intersects(P_.buffer(-.002)): return True
    return seg.intersects(CLU) or _CPB.intersects(seg)
def libre(px, pz, nx, nz, dmax, propia):
    r = LineString([(px + nx * .002, pz + nz * .002), (px + nx * dmax, pz + nz * dmax)]); best = dmax; hit = None
    for G_, tag in ((CPOL, 'c'),):
        x = r.intersection(G_)
        if not x.is_empty: d = Point(px, pz).distance(x); best, hit = (d, 'c') if d < best else (best, hit)
    for q in TREE.query(r):
        P_ = CASAS[int(q)]
        if P_ is propia: continue
        x = r.intersection(P_)
        if not x.is_empty:
            d = Point(px, pz).distance(x)
            if d < best: best, hit = d, 'h'
    return best, hit
cier, vistos, jard = [], set(), []
def pon_(x0, z0, y0, x1, z1, y1, t, c=0):
    k = (round((x0 + x1) / 2, 3), round((z0 + z1) / 2, 3), t)
    if k in vistos or math.hypot(x1 - x0, z1 - z0) < .006: return
    vistos.add(k); cier.append([round(x0, 4), round(z0, 4), round(y0, 4), round(x1, 4), round(z1, 4), round(y1, 4), t, c])
for e in D['ed']:
    if len(e) < 9 or not e[8]: continue
    fa = e[8]; P_ = np.array(e[5]).reshape(-1, 2); PO_ = Polygon(P_).buffer(0); propia = None
    for q in TREE.query(PO_.centroid):
        if CASAS[int(q)].equals(PO_) or CASAS[int(q)].contains(PO_.centroid): propia = CASAS[int(q)]
    ccw = Polygon(P_).exterior.is_ccw; yg = e[3]
    for i in range(len(P_)):
        (ax, az), (bx, bz) = P_[i], P_[(i + 1) % len(P_)]; L = math.hypot(bx - ax, bz - az)
        if L < .03: continue
        tx, tz = (bx - ax) / L, (bz - az) / L; nx, nz = (tz, -tx) if ccw else (-tz, tx)   # normal hacia fuera (x a la derecha, z hacia abajo)
        mx, mz = (ax + bx) / 2, (az + bz) / 2
        if PO_.contains(Point(mx + nx * .004, mz + nz * .004)): nx, nz = -nx, -nz
        d, hit = libre(mx, mz, nx, nz, .16, propia)
        if hit == 'c' and .015 < d < .14:       # jardín delantero: cierre en el borde de la acera
            o = d - .003; s0 = Point(ax + nx * o, az + nz * o); s1 = Point(bx + nx * o, bz + nz * o)
            ext = .004; xa, za = s0.x - tx * ext, s0.y - tz * ext; xb, zb = s1.x + tx * ext, s1.y + tz * ext
            seg = LineString([(xa, za), (xb, zb)])
            if choca(seg, propia): continue
            pon_(xa, za, ycalle(xa, za), xb, zb, ycalle(xb, zb), fa, 1)
            yA, yB = ycalle(ax + nx * o, az + nz * o), ycalle(bx + nx * o, bz + nz * o)
            jard.append([round(v, 4) for v in (ax, az, bx, bz, bx + nx * (o - .002), bz + nz * (o - .002), ax + nx * (o - .002), az + nz * (o - .002), yg, yg, yB, yA)])
            for (px, pz) in ((ax, az), (bx, bz)):     # sebes bajas de separación entre jardines
                sg = LineString([(px + nx * .003, pz + nz * .003), (px + nx * (o - .003), pz + nz * (o - .003))])
                if not choca(sg, propia): pon_(px + nx * .003, pz + nz * .003, yg, px + nx * (o - .003), pz + nz * (o - .003), ycalle(px + nx * o, pz + nz * o), 4)
        elif L > .05 and d > .035:                   # fondo del jardín: sebe a media distancia (o a 7 m)
            o = min(d / 2 if hit else .075, .075)
            xa, za, xb, zb = ax + nx * o, az + nz * o, bx + nx * o, bz + nz * o
            seg = LineString([(xa, za), (xb, zb)])
            if choca(seg, propia) or not PR.buffer(.05).contains(seg): continue
            pon_(xa, za, yg, xb, zb, yg, 5)
            jard.append([round(v, 4) for v in (ax, az, bx, bz, xb, zb, xa, za, yg, yg, yg, yg)])
from collections import Counter as _C
print('cierres', len(cier), _C(c[6] for c in cier))
print('jardines', len(jard))
FD = os.path.join(RAIZ, 'sabaris_detalle.json'); DD = json.load(open(FD)); DD['cierres'] = cier; DD['jardines'] = jard
open(FD, 'w').write(json.dumps(DD, separators=(',', ':')))
open(FN, 'w').write(json.dumps(D, separators=(',', ':')))
