# Sabarís y A Ramallosa: red de tráfico (vigo_trafico.json), nombres de calle (vigo_calles.json) y cierres de parcela de las
# calles de fuera de la urbanización, a partir de lo que deja ramallosa_hornear.py en /tmp/ramallosa.pkl.
# Los tramos viejos de dentro del recuadro se quedan en su sitio de la lista pero sin longitud (vitrasa.json guarda índices);
# los que cruzan el borde se cortan y se llevan suavemente al enlace; los nuevos van al final. Se parte siempre de la red
# de antes (git show REV:...), así que se puede repetir.
# uso: python3 ramallosa_red.py RAIZ [REV]   (después de ramallosa_hornear.py y sabaris_fachadas_hornear.py)
import json, sys, os, math, pickle, subprocess
import numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union, substring
from shapely.strtree import STRtree
RAIZ = sys.argv[1]; REV = sys.argv[2] if len(sys.argv) > 2 else 'HEAD'
D = pickle.load(open('/tmp/ramallosa.pkl', 'rb')); LV, DOM, CR = D['LV'], D['DOM'], D['CR']; r3 = lambda v: round(float(v), 3)
viejo = lambda f: json.loads(subprocess.check_output(['git', '-C', RAIZ, 'show', f'{REV}:{f}']))
def png(b, f): open('/tmp/_b', 'wb').write(b); subprocess.check_call([sys.executable, os.path.join(RAIZ, 'fuente/herramientas/png_empaqueta.py'), '/tmp/_b', os.path.join(RAIZ, f)])
# ---- red vieja, cortada en el borde
J = viejo('vigo_trafico.json'); n0 = len(J); extra = []; nc = nq = 0; shapely.prepare(DOM)
def al_enlace(P):            # P acaba en el borde: el último tramo se desvía hasta el cruce del enlace
    k = min(CR, key=lambda c: math.hypot(c[1][0] - P[-1][0], c[1][1] - P[-1][1])); X = np.array(k[1])
    if np.hypot(*(X - P[-1])) > .45: return P
    g = LineString(P); L = g.length; m = min(.5, L * .8); n = 6; d = X - np.array(P[-1]); base = [list(p) for p in substring(g, 0, L - m).coords]
    return base + [list(np.array(g.interpolate(L - m + m * f).coords[0]) + d * (f * f * (3 - 2 * f))) for f in np.linspace(0, 1, n + 1)[1:]]
for r in J:
    P = r['p']
    if not any(-24.1 < x < -7.9 and 177.4 < z < 191.6 for x, z in P): continue
    g = LineString(P) if len(P) > 1 else None
    if g is None or not DOM.intersects(g): continue
    f = g.difference(DOM); L_ = [q for q in ([f] if f.geom_type == 'LineString' else getattr(f, 'geoms', [])) if q.length > .08]; tr = []
    for q in L_:
        c = [list(p) for p in q.coords]
        if DOM.distance(Point(c[-1])) < 1e-6: c = al_enlace(c)
        if DOM.distance(Point(c[0])) < 1e-6 and len(c) > 1: c = al_enlace(c[::-1])[::-1]
        tr.append([[r3(a), r3(b)] for a, b in c])
    if not tr: r['p'] = [P[0], P[0]]; nq += 1; continue
    r['p'] = tr[0]; nc += 1
    for q in tr[1:]: extra.append({**r, 'p': q})
# ---- red nueva: cada vía, partida en los cruces
CL = {'primary': 'P', 'primary_link': 'S', 'secondary': 'S', 'secondary_link': 'S', 'tertiary': 'E', 'residential': 'm', 'unclassified': 'm', 'living_street': 'm'}
V = [v for v in LV if v[0] in CL]; G = [LineString(v[1]) for v in V]; tree = STRtree(G); fin = [Point(p) for v in V for p in (v[1][0], v[1][-1])]; TF = STRtree(fin); ver = {}
for i, v in enumerate(V):
    for p in v[1]: ver.setdefault((round(p[0], 4), round(p[1], 4)), set()).add(i)
trozos = []; EX = []
for i, v in enumerate(V):
    g = G[i]; cor = {0.0, g.length}
    for p in v[1][1:-1]:
        if len(ver[(round(p[0], 4), round(p[1], 4))]) > 1: cor.add(g.project(Point(p)))
    for k in TF.query(g.buffer(.015)):
        if fin[int(k)].distance(g) < .015: cor.add(g.project(fin[int(k)]))
    for k in tree.query(g):      # y donde dos calles se cruzan sin nudo de OSM (las salidas llevadas a la calzada vieja)
        if int(k) != i:
            x = g.intersection(G[int(k)])
            for q in ([x] if x.geom_type == 'Point' else getattr(x, 'geoms', [])):
                if q.geom_type == 'Point': cor.add(g.project(q))
    c = sorted(cor)
    for a, b in zip(c[:-1], c[1:]):
        if b - a < 1e-4: continue
        q = [list(p) for p in substring(g, a, b).simplify(.002).coords]
        if len(q) > 1: trozos.append((i, q)); EX += [q[0], q[-1]]
# los extremos a menos de 0,045 son el mismo nudo (el juego descarta tramos de menos de 0,04)
from scipy.spatial import cKDTree
EX = np.array(EX); pa = list(range(len(EX)))
def ra(i):
    while pa[i] != i: pa[i] = pa[pa[i]]; i = pa[i]
    return i
for a, b in cKDTree(EX).query_pairs(.045): pa[ra(a)] = ra(b)
gr = {}
for i in range(len(EX)): gr.setdefault(ra(i), []).append(i)
cen = {r: EX[k].mean(0) for r, k in gr.items()}; nuevos = []
for t, (i, q) in enumerate(trozos):
    A_, B_ = ra(2 * t), ra(2 * t + 1); q[0], q[-1] = list(cen[A_]), list(cen[B_]); L = sum(math.dist(a, b) for a, b in zip(q[:-1], q[1:]))
    if A_ == B_ and L < .15 or L < .042: continue
    if V[i][0] == 'primary' and V[i][3] and D['PNc'] is not None and LineString(D['PNc']).distance(LineString(q)) < .06:   # en la Ponte Nova, por los carriles y no por el carril bici (el juego lleva los coches 0,03 a su derecha)
        g = LineString(D['PNc']); P2 = []
        for p in [np.array(LineString(q).interpolate(f, normalized=True).coords[0]) for f in np.linspace(0, 1, 25)]:
            s_ = g.project(Point(p)); c = np.array(g.interpolate(s_).coords[0]); u_ = np.array(g.interpolate(min(g.length, s_ + .01)).coords[0]) - np.array(g.interpolate(max(0, s_ - .01)).coords[0]); u_ /= np.hypot(*u_); n_ = np.array([-u_[1], u_[0]]); o_ = float((p - c) @ n_); w = min(1, max(0, min(s_, g.length - s_) / .15)) if g.distance(Point(p)) < .09 else 0
            P2.append(list(p + n_ * ((.027 if o_ > 0 else .015) - o_) * w))
        q = [q[0]] + P2[1:-1] + [q[-1]]
    e = {'c': CL[V[i][0]], 'b': False, 'p': [[r3(x), r3(z)] for x, z in q]}
    if V[i][3]: e['u'] = int(V[i][3])
    nuevos.append(e)
J += extra + nuevos; print('tráfico: quitados', nq, 'cortados', nc, 'trozos', len(extra), 'nuevos', len(nuevos), 'total', len(J))
b = json.dumps(J, separators=(',', ':')).encode(); open(os.path.join(RAIZ, 'vigo_trafico.json'), 'wb').write(b); png(b, 'vigo_trafico_json.png')
t = open(os.path.join(RAIZ, 'vitrasa.json')).read(); vn = json.loads(t)['n']; t = t.replace(f'"n":{vn},', f'"n":{len(J)},', 1).replace(f'"n": {vn},', f'"n": {len(J)},', 1); assert json.loads(t)['n'] == len(J); open(os.path.join(RAIZ, 'vitrasa.json'), 'w').write(t)
# ---- nombres
C = viejo('vigo_calles.json'); N = {}
for v in LV:
    if v[2] and v[0] in CL: N.setdefault((v[2], {'P': 1, 'S': 2, 'E': 3, 'm': 5}[CL[v[0]]]), []).append([r3(t) for p in LineString(v[1]).simplify(.003).coords for t in p])
nv = D.get('nova')
C += [[n, c, L] for (n, c), L in N.items()]; b = json.dumps(C, ensure_ascii=False, separators=(',', ':')).encode(); open(os.path.join(RAIZ, 'vigo_calles.json'), 'wb').write(b); png(b, 'vigo_calles_json.png'); print('calles con nombre', len(N))
# ---- cierres de parcela a lo largo de las aceras (fuera de la urbanización, que ya los tiene)
A, S, Gr, TP, ed, URB, H = D['A'], D['S'], D['G'], D['TP'], D['ed'], D['URB'], D['H']
def alt(x, z):
    u, v = min(max((x + 24) * 80 - .5, 0), H.shape[1] - 1.01), min(max((z - 177.5) * 80 - .5, 0), H.shape[0] - 1.01); i, j = int(u), int(v); a, b = u - i, v - j
    return float((H[j, i] * (1 - a) + H[j, i + 1] * a) * (1 - b) + (H[j + 1, i] * (1 - a) + H[j + 1, i + 1] * a) * b)
CA = [Polygon(np.array(e[5]).reshape(-1, 2)).buffer(0) for e in ed]; TC = STRtree(CA); VIAL = unary_union([A, S, Gr, D['PUP']]); shapely.prepare(VIAL); F = unary_union([A, S]).buffer(.006, quad_segs=2)
URB2 = URB.buffer(.02); TPi = TP.buffer(-.03); shapely.prepare(TPi); SD = json.load(open(os.path.join(RAIZ, 'sabaris_detalle.json'))); CLU = unary_union([box(r[0] - .03, r[1] - .03, r[2] + .03, r[3] + .03) for r in SD['club'].values()]); rng = np.random.default_rng(77); out = []
for pg in getattr(F, 'geoms', [F]):
    for an in [pg.exterior] + list(pg.interiors):
        L = an.length
        if L < 1.2: continue
        g = LineString(an.coords); s = 0
        while s < L - .1:
            l = float(rng.uniform(.1, .2)); a, b = g.interpolate(s), g.interpolate(min(L, s + l)); s += l; seg = LineString([a, b]); m = seg.interpolate(.5, normalized=True)
            if rng.random() < .16 or not TPi.contains(seg) or URB2.contains(m) or not DOM.buffer(-.05).contains(m) or VIAL.intersects(seg) or CLU.intersects(seg): continue
            c = TC.query(m.buffer(.24)); d = min([CA[int(k)].distance(seg) for k in c], default=9)
            if d < .012 or d > .22 or max(ed[int(k)][2] for k in c if CA[int(k)].distance(seg) <= d + .02) > 3: continue
            t = int(rng.choice([1, 2, 3, 5], p=[.3, .34, .22, .14])); out.append([r3(a.x), r3(a.y), r3(alt(a.x, a.y)), r3(b.x), r3(b.y), r3(alt(b.x, b.y)), t, int(rng.random() < .45)])
SD['cierres'] = [c for c in SD['cierres'] if len(c) == 8 and URB2.contains(Point((c[0] + c[3]) / 2, (c[1] + c[4]) / 2))] + out; print('cierres nuevos', len(out), 'total', len(SD['cierres']))
open(os.path.join(RAIZ, 'sabaris_detalle.json'), 'w').write(json.dumps(SD, separators=(',', ':')))
# ---- la Ponte Románica, a su sitio junto a la Ponte Nova, y fuera la marisma de cuadros de dentro del recuadro
ND = json.load(open(os.path.join(RAIZ, 'nigran_detalle.json'))); P = D['PRO']; g = LineString(P); w = g.intersection(TP); a, b = np.array(P[0]), np.array(P[-1]); t = (b - a) / np.hypot(*(b - a))
for _ in range(40):          # los dos estribos, metidos en tierra
    if not TP.buffer(-.02).contains(Point(a)): a = a - t * .012
    if not TP.buffer(-.02).contains(Point(b)): b = b + t * .012
ND['america']['puente'] = [r3(a[0]), r3(a[1]), r3(alt(*a) + .004), r3(b[0]), r3(b[1]), r3(alt(*b) + .004)]
m = ND['america']['marisma']; k = list(m['k']); q = 0
for j in range(m['h']):
    for i in range(m['w']):
        if k[j * m['w'] + i] != '0' and DOM.contains(Point(m['x0'] + i * m['s'], m['z0'] + j * m['s'])): k[j * m['w'] + i] = '0'; q += 1
m['k'] = ''.join(k); gz = []
for x, z, a_, s_ in ND['america']['garzas']:
    if DOM.contains(Point(x, z)) and TP.distance(Point(x, z)) < .03:
        for _ in range(400):
            x2, z2 = x + rng.uniform(-3, 3), z + rng.uniform(-3, 3)
            if DOM.contains(Point(x2, z2)) and .05 < TP.distance(Point(x2, z2)) < .2: x, z = r3(x2), r3(z2); break
    gz.append([x, z, a_, s_])
ND['america']['garzas'] = gz; print('puente', ND['america']['puente'], 'largo', round(g.length, 2), 'celdas de marisma quitadas', q)
open(os.path.join(RAIZ, 'nigran_detalle.json'), 'w').write(json.dumps(ND, separators=(',', ':')))
