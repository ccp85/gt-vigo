# Líneas de Vitrasa sobre la red de tráfico del juego -> vitrasa.json
# Uso, desde la raíz:  python3 fuente/herramientas/vitrasa_hornear.py   (repetir si cambia vigo_trafico.json: guarda índices de tramos)
# Lee herramientas/vitrasa_osm.json: recorridos reales (© colaboradores de OpenStreetMap, ODbL, dic 2026; lista de líneas de vitrasa.es).
#  - líneas con vías en OSM: cada vía se sigue por la red del juego; líneas que solo tienen paradas: camino más corto de parada a parada
#  - límites (pedido del usuario): solo la ciudad, hasta Canido por el oeste y hasta Chapela por el este
import json, os, heapq
import numpy as np
from scipy.spatial import cKDTree
H = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(H))
YMAX, YCHAP, XMAX = 100, -29.6, 175          # sur (Hospital Álvaro Cunqueiro), final de Chapela, aeropuerto
def dentro(x, y): return YCHAP < y < YMAX and x < XMAX and not (x < 30 and y > 94)   # Canido acaba en y=94
C = np.array([l.split(',') for l in open(os.path.join(H, 'ajuste_calles_pares.csv'), encoding='utf8') if l[0] not in '#\n'], float)
g = json.load(open(os.path.join(H, 'castro_osm.json'), encoding='utf8'))['geo']
met = lambda ll: np.c_[(ll[:, 1] - g['lon0']) * 82500, (ll[:, 0] - g['lat0']) * 111200]
CM, CG = met(C[:, :2]), C[:, 2:4]; KT = cKDTree(CM)
def juego(ll):
    Q = met(np.array(ll, float)); dd, ii = KT.query(Q, k=16); o = np.zeros((len(Q), 2))
    for n in range(len(Q)):
        w = 1 / (dd[n] + 30); s, *_ = np.linalg.lstsq(np.c_[CM[ii[n]], np.ones(16)] * w[:, None], CG[ii[n]] * w[:, None], rcond=None)
        o[n] = np.r_[Q[n], 1] @ s
    return o
def densa(P, paso=.06):
    o = []
    for a, b in zip(P[:-1], P[1:]):
        m = max(1, int(np.hypot(*(b - a)) / paso)); o += [a + (b - a) * t / m for t in range(m)]
    return np.array(o + [P[-1]])
T = json.load(open(os.path.join(RAIZ, 'vigo_trafico.json')))
P = [np.array(r['p'], float) for r in T]; L = [np.hypot(*np.diff(p, axis=0).T).sum() for p in P]
D = [densa(p) for p in P]
ok = [i for i in range(len(T)) if L[i] > .04 and all(dentro(*q) for q in P[i])]; oks = set(ok)
nid = {}; ady = {}
pts = np.array([P[i][e] for i in ok for e in (0, -1)]); kt = cKDTree(pts); par = list(range(len(pts)))
def f(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for a, b in kt.query_pairs(.03): par[f(a)] = f(b)
for n, i in enumerate(ok):
    a, b = f(2 * n), f(2 * n + 1); nid[i] = (a, b); u = T[i].get('u', 0)
    if u >= 0: ady.setdefault(a, []).append((b, i))
    if u <= 0: ady.setdefault(b, []).append((a, i))
# huecos de la red (extremos que no llegan a tocarse): se pueden saltar pagando, para no cortar la línea ahí
ext = {}
for k in range(len(pts)): ext.setdefault(f(k), pts[k])
kn = list(ext); kx = cKDTree(np.array([ext[k] for k in kn]))
for a, b in kx.query_pairs(.6):
    d = np.hypot(*(ext[kn[a]] - ext[kn[b]])); c = .2 + d * 6
    ady.setdefault(kn[a], []).append((kn[b], (c,))); ady.setdefault(kn[b], []).append((kn[a], (c,)))
MP = np.concatenate([D[i] for i in ok]); MI = np.concatenate([[i] * len(D[i]) for i in ok]); MT = cKDTree(MP)
PES = {'P': 1, 'S': 1, 'T': 1.6, 'E': 1.15, 'm': 1.5}
def camino(q0, q1, cerca=None, rmax=.45):
    """tramos del camino más corto (en sentido legal) entre dos puntos; cerca = árbol del trazado real, que abarata seguirlo"""
    def cand(q):
        r = {}
        for d, k in zip(*MT.query(q, k=24)):
            if d < rmax: r.setdefault(int(MI[k]), d)
        return r
    A, B = cand(q0), cand(q1)
    if not A or not B: return None
    dist = {}; prev = {}; H_ = []
    for i, d in A.items():
        a, b = nid[i]; u = T[i].get('u', 0)
        for n, si in ((b, u >= 0), (a, u <= 0)):
            c = d * 6 + L[i] * .5
            if si and c < dist.get(n, 1e9): dist[n] = c; prev[n] = (None, i); heapq.heappush(H_, (c, n))
    fin = {}
    for i, d in B.items():
        a, b = nid[i]; u = T[i].get('u', 0)
        if u >= 0: fin.setdefault(a, []).append((d * 6 + L[i] * .5, i))
        if u <= 0: fin.setdefault(b, []).append((d * 6 + L[i] * .5, i))
    mej = (1e9, None, None); lim = np.hypot(*(q1 - q0)) * 3.5 + 6
    for i in set(A) & set(B): mej = min(mej, ((A[i] + B[i]) * 6, -1, i))
    vis = set()
    while H_:
        c, n = heapq.heappop(H_)
        if n in vis: continue
        vis.add(n)
        if c > min(lim, mej[0]): break
        for cf, i in fin.get(n, []): mej = min(mej, (c + cf, n, i))
        for m, i in ady.get(n, []):
            hueco = isinstance(i, tuple); co = i[0] if hueco else L[i] * PES.get(T[i]['c'], 1.5)
            if cerca is not None and not hueco: co *= 1 + 5 * min(1, float(np.mean(cerca.query(D[i])[0])) / .3)
            if c + co < dist.get(m, 1e9): dist[m] = c + co; prev[m] = (n, i); heapq.heappush(H_, (c + co, m))
    if mej[2] is None: return None
    R = [mej[2]]; n = mej[1]
    while n is not None and n != -1: n, i = prev[n]; R.append(i)
    return [i for i in R if not isinstance(i, tuple)]
# hacia dónde queda cada cabecera (coordenadas del juego): el letrero enseña la que el bus lleva por delante
CAB = {'BOUZAS-COIA': (53, 50), 'CHAPELA': (143, -27), 'COIA': (54, 56), 'ARAGÓN': (110, 20), 'NAVIA': (46, 68), 'TRAV. VIGO': (112, 15), 'PZA. ESPAÑA': (93.7, 30),
       'BEADE-HOSPITAL': (100, 88), 'GARRIDA': (100, 90), 'P. SANZ': (90, 18), 'RABADEIRA': (125, 8), 'TEIS': (125, -5), 'CANIDO': (0, 90), 'SAN MIGUEL': (3, 90), 'CABRAL': (133, 22),
       'MUÍÑOS': (30, 75), 'H. MEIXOEIRO': (132, 44), 'H. A. CUNQUEIRO': (97, 93), 'TEIXUGUEIRAS': (47, 66), 'GRAN VÍA': (88, 37), 'CHANS': (135, 42), 'SAMIL': (28, 58), 'XESTOSO': (125, 58),
       'GUIXAR': (101, 13), 'AREAL-COLÓN': (95, 15), 'SÁRDOMA': (103, 50), 'URZAIZ': (97, 21), 'POULEIRA': (106, 55), 'COLÓN': (93, 17), 'S. LOURENZO': (110, 8), 'AEROPORTO': (140, 9),
       'G. ESPINO': (106, 33), 'G. BARBÓN': (103, 14)}
O = json.load(open(os.path.join(H, 'vitrasa_osm.json'), encoding='utf8'))
NOM = O['lineas']; LIN = {}
for v in O['variantes']:
    n = v['n']; R = LIN.setdefault(n, set()); fallos = 0
    if v['w']:
        G = [juego(w) for w in v['w']]; tr = cKDTree(np.concatenate([densa(q) for q in G]))
        # orienta cada vía: su principio es el extremo que toca la anterior
        S = []
        for k, q in enumerate(G):
            if k == 0 and len(G) > 1 and min(np.hypot(*(q[0] - G[1][e])) for e in (0, -1)) < min(np.hypot(*(q[-1] - G[1][e])) for e in (0, -1)): q = q[::-1]
            elif S and np.hypot(*(q[-1] - S[-1])) < np.hypot(*(q[0] - S[-1])): q = q[::-1]
            S += list(q)
        W = [S[0]]
        for q in S[1:]:
            if np.hypot(*(q - W[-1])) > .7: W.append(q)
        W.append(S[-1])
        # y además todo tramo pegado al trazado real y paralelo a él
        dz = np.concatenate([densa(q) for q in G]); dt = np.concatenate([np.gradient(densa(q), axis=0) for q in G if len(densa(q)) > 1] or [dz * 0]) if all(len(densa(q)) > 1 for q in G) else None
        if dt is not None:
            for i in ok:
                if T[i]['c'] == 'm' and L[i] < .3: continue
                e, k = tr.query(D[i], distance_upper_bound=.22)
                if np.mean(e < .22) < .85: continue
                u = np.gradient(D[i], axis=0) if len(D[i]) > 1 else None
                if u is None: continue
                k = np.minimum(k, len(dz) - 1); v2 = dt[k]
                co = np.abs((u * v2).sum(1)) / (np.hypot(*u.T) * np.hypot(*v2.T) + 1e-9)
                if np.mean(co) > .85: R.add(i)
    else: tr = None; W = list(juego(v['s']))
    for a, b in zip(W[:-1], W[1:]):
        if not (dentro(*a) and dentro(*b)): continue
        if np.hypot(*(b - a)) > (4 if v['w'] else 14): fallos += 1; continue
        r = camino(a, b, tr)
        if r is None: fallos += 1
        else: R.update(r)
    print(n, 'vías' if v['w'] else 'paradas', len(W), 'fallos', fallos, 'tramos', len(R))
# tapa los huecos de una sola pieza entre tramos de la misma línea (si no, el bus se da la vuelta ahí)
sal = []
for n, R in LIN.items():
    gr = {}
    for i in R:
        for e in nid[i]: gr[e] = gr.get(e, 0) + 1
    for i in ok:
        if i not in R and L[i] < .5 and all(gr.get(e) == 1 for e in nid[i]) and nid[i][0] != nid[i][1]: R.add(i)
    # componentes sueltas pequeñas fuera
    pa = {}
    def h(a):
        pa.setdefault(a, a)
        while pa[a] != a: pa[a] = pa[pa[a]]; a = pa[a]
        return a
    for i in R: pa[h(nid[i][0])] = h(nid[i][1])
    tot = {}
    for i in R: tot[h(nid[i][0])] = tot.get(h(nid[i][0]), 0) + L[i]
    R = sorted(i for i in R if tot[h(nid[i][0])] > .8)
    if len(R) > 20 and sum(L[i] for i in R) > 45: sal.append({'n': n, 'd': NOM[n], 'e': [CAB.get(x) for x in NOM[n]], 'r': R}); print(n, len(R), 'tramos', round(sum(L[i] for i in R), 1), 'u; componentes', len([1 for t in tot.values() if t > .8]))
json.dump({'nota': 'Líneas de Vitrasa (vitrasa.es) con recorridos de OpenStreetMap (© colaboradores, ODbL). r = índices en vigo_trafico.json', 'n': len(T), 'lineas': sal},
          open(os.path.join(RAIZ, 'vitrasa.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
