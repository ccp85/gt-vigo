# Carriles reales de las calles del centro: empareja cada tramo de vigo_trafico.json con su calle de OpenStreetMap y guarda en
# herramientas/carriles_juego.json lo que dice OSM (carriles por sentido, carril bus, giros, aparcamiento, tipo de calle).
# Lo lee lineas_hornear.mjs para pintar las marcas viales con los carriles de verdad en lugar de deducirlos del ancho del asfalto.
#
# Uso, desde la raíz del repo:  python3 fuente/herramientas/carriles_hornear.py osm1.xml [osm2.xml ...]
# (descargas de https://api.openstreetmap.org/api/0.6/map?bbox=...). Después:  node fuente/herramientas/lineas_hornear.mjs centro puerto
# Datos: © colaboradores de OpenStreetMap, ODbL.
import sys, os, json, math, collections, xml.etree.ElementTree as ET
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(os.path.dirname(H))
src = open(os.path.join(H, 'cebras_hornear.py'), encoding='utf8').read().split('# 3) pasos')[0]; exec(src)   # ajuste lat/lon -> juego
N, W = {}, {}
for f in sys.argv[1:]:
    r = ET.parse(f).getroot()
    for n in r.iter('node'): N[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
    for w in r.iter('way'):
        t = {a.get('k'): a.get('v') for a in w.iter('tag')}
        if t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'trunk', 'pedestrian',
                                'primary_link', 'secondary_link', 'tertiary_link') and t.get('tunnel') != 'yes':
            W[w.get('id')] = (t, [n.get('ref') for n in w.iter('nd')])
ks = sorted({n for t, p in W.values() for n in p if n in N})
G = dict(zip(ks, local(metros(np.array([N[k] for k in ks])), CM, CG).tolist()))
seg, own = [], []
for k, (t, p) in W.items():
    q = [G[n] for n in p if n in G]
    for a, b in zip(q, q[1:]): seg.append(a + b); own.append(k)
seg = np.array(seg); A = seg[:, :2]; D = seg[:, 2:] - A; L = np.hypot(*D.T) + 1e-9
CL = {'T': 4, 'P': 3, 'S': 2, 'E': 1, 'm': 0}
OC = np.array([{'trunk': 4, 'primary': 3, 'secondary': 2, 'tertiary': 1, 'pedestrian': -2}.get(W[k][0]['highway'].replace('_link', ''), 0) for k in own])
num = lambda v: int(v) if v and v.isdigit() else None

def ficha(t, inv):
    ow = {'yes': 1, '-1': -1}.get(t.get('oneway'), 1 if t.get('junction') == 'roundabout' else 0)
    n = num(t.get('lanes')); f, b = num(t.get('lanes:forward')), num(t.get('lanes:backward'))
    pf = num(t.get('lanes:psv:forward')) or num(t.get('lanes:bus:forward')) or 0
    pb = num(t.get('lanes:psv:backward')) or num(t.get('lanes:bus:backward')) or 0
    if ow:
        if pb and not b: b = pb                               # carril bus a contramano
        b = b or 0
        if f is None: f = max(1, (n or 1 + b) - b)
        if n is None and not b and not pb: f = 1
    else:
        if f is None and b is not None and n: f = max(1, n - b)
        if b is None and f is not None and n: b = max(1, n - f)
        if f is None:
            n = n or 2; f = b = n // 2
            if n % 2: f += 1
            if n == 1: f = 1; b = 0
        if b is None: b = 1
    if ow < 0: f, b, pf, pb = b, f, pb, pf
    g = (t.get('turn:lanes:forward') or (t.get('turn:lanes') if ow > 0 and t.get('turn:lanes', '').count('|') == f - 1 else None))
    tl = t.get('turn:lanes')
    if not g and tl and tl.count('|') == f + b - 1 and b: g = '|'.join(tl.split('|')[b:])       # los de vuelta van primero
    pk = lambda s: next((t[x] for x in ('parking:' + s, 'parking:both', 'parking:lane:' + s, 'parking:lane:both') if x in t), '')
    pi, pd = pk('left'), pk('right')
    if inv: f, b, pf, pb, pi, pd, g = b, f, pb, pf, pd, pi, None
    x = dict(f=f, b=b, bf=pf, bb=pb, g=g or '', pi=pi, pd=pd, h=t['highway'], n=t.get('name', ''), ow=-ow if inv else ow)
    if t.get('junction') in ('roundabout', 'circular'): x['rb'] = 1
    return x

TR = json.load(open(os.path.join(RAIZ, 'vigo_trafico.json'), encoding='utf8'))
x0, z0 = np.percentile(A, 1, axis=0); x1, z1 = np.percentile(A, 99, axis=0)
PASO, MIN = .06, .5
out, nada = {}, 0
for i, w in enumerate(TR):
    P = np.array(w['p'], float); m = P.mean(0)
    if not (x0 < m[0] < x1 and z0 < m[1] < z1): continue
    d = np.diff(P, axis=0); l = np.hypot(*d.T); ac = np.r_[0, np.cumsum(l)]; T = ac[-1]
    if T < 1e-6: continue
    n = max(3, int(T / PASO)); V = []
    for s in (np.arange(n) + .5) * T / n:                          # calle de OSM en cada punto del tramo (la misma dirección y a menos de .26)
        j = min(len(d) - 1, int(np.searchsorted(ac, s, 'right')) - 1); u = d[j] / (l[j] + 1e-12); x, z = P[j] + u * (s - ac[j])
        t = np.clip(((x - A[:, 0]) * D[:, 0] + (z - A[:, 1]) * D[:, 1]) / L ** 2, 0, 1)
        e = np.hypot(A[:, 0] + D[:, 0] * t - x, A[:, 1] + D[:, 1] * t - z); co = (D[:, 0] * u[0] + D[:, 1] * u[1]) / L
        q = e + np.where(abs(co) < .92, 9, 0) + .03 * abs(OC - min(CL[w['c']], 3)); k = int(q.argmin())
        V.append((own[k], co[k] < 0) if q[k] < .26 else None)
    if sum(v is not None for v in V) < .4 * n: nada += 1; continue
    # tramos seguidos de la misma ficha; los de menos de MIN (bocas de cruce, desvíos) se los queda el vecino más largo
    R = []
    for v in V:
        f = ficha(W[v[0]][0], v[1]) if v else None
        if R and (R[-1][1] == f): R[-1][0] += 1
        else: R.append([1, f])
    while len(R) > 1:
        k = min(range(len(R)), key=lambda q: (R[q][1] is not None, R[q][0]))
        if R[k][1] is not None and R[k][0] * T / n >= MIN: break
        ve = [q for q in (k - 1, k + 1) if 0 <= q < len(R)]; q = max(ve, key=lambda a: (R[a][1] is not None, R[a][0])); R[q][0] += R[k][0]; del R[k]
        k = 0
        while k < len(R) - 1:
            if R[k][1] == R[k + 1][1]: R[k][0] += R[k + 1][0]; del R[k + 1]
            else: k += 1
    if R[0][1] is None: nada += 1; continue
    c = 0; o = []
    for q, f in R: c += q; o.append([round(c * T / n, 4), f])
    out[str(i)] = o
# pasos de peatones con la dirección de la calle que cruzan: [x, z, dx, dz]
CR = []
for f in sys.argv[1:]:
    for n in ET.parse(f).getroot().iter('node'):
        t = {a.get('k'): a.get('v') for a in n.iter('tag')}
        if t.get('highway') == 'crossing': CR.append(n.get('id'))
usa = collections.defaultdict(list)
for k, (t, p) in W.items():
    if t['highway'] == 'pedestrian': continue
    for j, n in enumerate(p): usa[n].append((k, j))
pas = {}
for n in CR:
    if n in G and usa.get(n):
        k, j = usa[n][0]; p = [G[q] for q in W[k][1] if q in G]; g = G[n]
        j = p.index(g); a, b = p[max(0, j - 1)], p[min(len(p) - 1, j + 1)]; q = math.hypot(b[0] - a[0], b[1] - a[1])
        if q: pas[n] = [round(v, 4) for v in (*g, (b[0] - a[0]) / q, (b[1] - a[1]) / q)]
json.dump({'nota': 'Carriles de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL) por tramo de vigo_trafico.json (carriles_hornear.py). '
           't: por tramo, [hasta s, ficha]; f/b carriles a favor y en contra, bf/bb de ellos bus, g giros del sentido a favor, pi/pd aparcamiento, '
           'h tipo. c: pasos de peatones [x,z,dx,dz] con la dirección de la calle que cruzan.',
           't': out, 'c': sorted(pas.values())}, open(os.path.join(H, 'carriles_juego.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('tramos con ficha', len(out), 'partidos', sum(len(v) > 1 for v in out.values()), 'sin calle', nada, 'pasos', len(pas))
