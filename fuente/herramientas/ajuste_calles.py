# Ajuste lat/lon -> juego con las calles: empareja las calles con nombre de OpenStreetMap con las del juego (vigo_calles.json)
# del mismo nombre y guarda los pares de puntos en herramientas/ajuste_calles_pares.csv (lat,lon,x,z). Sirven de puntos de
# control, junto a los semáforos, para pasar cosas de OSM al juego donde hay pocos semáforos (Teis, Chapela, Cangas, Baiona...).
# El ajuste solo con semáforos se iba hasta 5 u (~350 m) en Teis; con las calles queda en ~0,1-0,3 u.
#
# Método: de partida el afín local de los semáforos (como cebras_hornear.py); cada punto de las calles de OSM (uno cada ~15 m)
# se empareja con el punto más cercano de la calle del juego con el mismo nombre (sin tildes ni mayúsculas, y sin «de/da/do»),
# se rehace el afín local con esos pares y se repite con un umbral cada vez más estricto (8, 4, 2, 1, .5, .3 u).
#
# Uso, desde la raíz del repo:  python3 fuente/herramientas/ajuste_calles.py calles_osm.json [más .json]
# donde calles_osm.json es la salida de Overpass (out geom) de  way[highway][name](42.02,-8.92,42.34,-8.55);
# (en trozos si el servidor no da para tanto). Datos: © colaboradores de OpenStreetMap, ODbL.
import json, os, sys, re, unicodedata
import numpy as np
from scipy.spatial import cKDTree

H = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(H))

def leer(f, n):
    return np.array([l.strip().split(',')[:n] for l in open(os.path.join(H, f), encoding='utf8')
                     if l.strip() and not l.startswith('#')], float)
g = json.load(open(os.path.join(H, 'castro_osm.json'), encoding='utf8'))['geo']
LAT0, LON0 = g['lat0'], g['lon0']
def metros(ll): return np.c_[(ll[:, 1] - LON0) * 82500, (ll[:, 0] - LAT0) * 111200]

def local(Q, CM, CG, k=12, c=30):
    t = cKDTree(CM); dd, ii = t.query(Q, k=k); out = np.zeros((len(Q), 2))
    for n in range(len(Q)):
        w = 1 / (dd[n] + c)
        sol, *_ = np.linalg.lstsq(np.c_[CM[ii[n]], np.ones(k)] * w[:, None], CG[ii[n]] * w[:, None], rcond=None)
        out[n] = np.r_[Q[n], 1] @ sol
    return out

# semáforos (como cebras_hornear.py)
SM = metros(leer('semaforos_osm_latlon.csv', 2)); SG = leer('semaforos_osm.csv', 2); TG = cKDTree(SG)
A, b = np.array(g['A']), np.array(g['b'])
for th in (3, 1, .3):
    d, i = TG.query(SM @ A.T + b); k = d < th
    sol, *_ = np.linalg.lstsq(np.c_[SM[k], np.ones(k.sum())], SG[i[k]], rcond=None); A, b = sol[:2].T, sol[2]
d, i = TG.query(SM @ A.T + b); k = d < .3; CM, CG = SM[k], SG[i[k]]
for th in (.15, .08, .05, .04):
    d, i = TG.query(local(SM, CM, CG)); k = d < th; CM, CG = SM[k], SG[i[k]]
SCM, SCG = CM.copy(), CG.copy()
print('semáforos', len(SCM))

def nombre(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'\b(de|da|do|das|dos|del|la|el|a|o)\b', ' ', s); return ' '.join(s.replace('.', ' ').split())

# calles del juego, densificadas (un punto cada ~0,05 u)
GN = {}
for nom, _, segs in json.load(open(os.path.join(RAIZ, 'vigo_calles.json'), encoding='utf8')):
    n = nombre(nom)
    for s in segs:
        P = np.array(list(zip(s[0::2], s[1::2])))
        for a, c in zip(P[:-1], P[1:]):
            m = max(1, int(np.hypot(*(c - a)) / .05))
            GN.setdefault(n, []).extend(a + (c - a) * t for t in np.arange(m) / m)
        GN.setdefault(n, []).append(P[-1])
GT = {n: (cKDTree(np.array(v)), np.array(v)) for n, v in GN.items()}

# calles de OSM: un punto cada ~15 m
vistos = set(); QL = []; QN = []
for f in sys.argv[1:]:
    for e in json.load(open(f))['elements']:
        if e['type'] != 'way' or e['id'] in vistos: continue
        vistos.add(e['id']); n = nombre(e['tags'].get('name', ''))
        if n not in GT: continue
        ll = np.array([[p['lat'], p['lon']] for p in e['geometry']]); P = metros(ll)
        for a, c, la, lb in zip(P[:-1], P[1:], ll[:-1], ll[1:]):
            m = max(1, int(np.hypot(*(c - a)) / 15))
            for t in np.arange(m) / m: QL.append(la + (lb - la) * t); QN.append(n)
QL = np.array(QL); QM = metros(QL); QN = np.array(QN)
print('puntos de calles OSM con nombre en el juego', len(QM))

CM, CG = SCM, SCG; par = None
for th in (8, 4, 2, 1, .5, .3):
    P = local(QM, CM, CG, k=12 if par is None else 24, c=30 if par is None else 15)
    ok = np.zeros(len(QM), bool); G = np.zeros_like(P)
    for n in np.unique(QN):
        s = QN == n; t, V = GT[n]; d, i = t.query(P[s]); G[s] = V[i]; ok[s] = d < th
    # uno por cada ~40 m para que ninguna calle pese de más
    sel = np.where(ok)[0]; cl = {}
    for j in sel: cl.setdefault((int(QM[j, 0] // 40), int(QM[j, 1] // 40)), j)
    par = np.array(list(cl.values()))
    CM = np.r_[SCM, QM[par]]; CG = np.r_[SCG, G[par]]
    print('umbral', th, 'pares', len(par), 'error mediano', round(float(np.median(np.hypot(*(G[par] - P[par]).T))), 4))

with open(os.path.join(H, 'ajuste_calles_pares.csv'), 'w', encoding='utf8') as f:
    f.write('# Pares de puntos calles de OSM (© colaboradores de OSM, ODbL, dic 2026) -> calles del juego del mismo nombre (vigo_calles.json),\n'
            '# de herramientas/ajuste_calles.py. Puntos de control del ajuste lat/lon -> juego, junto a los semáforos.\n# lat,lon,x,z\n')
    for j, (x, z) in zip(par, G[par]): f.write(f'{QL[j, 0]:.7f},{QL[j, 1]:.7f},{x:.3f},{z:.3f}\n')
print('ok', len(par))
