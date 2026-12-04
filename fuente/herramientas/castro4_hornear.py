# Monte do Castro, zona 4 (ladera este y sur: Paseo dos Cedros, parque Charlie Rivel, parque de tráfico, skate):
# hornea los datos de castro4.js a partir de un extracto de OpenStreetMap (castro_osm.json, © colaboradores de OSM, ODbL)
# y del ajuste lat/lon → coordenadas del juego hecho con las calles de vigo_calles.json (ajuste afín local, error ~1,5 m).
# uso: python3 castro4_hornear.py castro_osm.json salida.json   (y la salida va en la línea "const C4D=" de fuente/castro4.js)
# El extracto se bajó de la API de OSM (map?bbox=-8.7330,42.2275,-8.7200,42.2350) y el ajuste está en su campo "geo".
import json, sys, numpy as np
OSM, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(OSM))
G = d['geo']; A = np.array(G['A']); b = np.array(G['b'])
def r2g(y, x):  # y,x = (lat-42.23)*1e5, (lon+8.73)*1e5
    lat, lon = 42.23 + y * 1e-5, -8.73 + x * 1e-5
    return A @ np.array([(lon - G['lon0']) * 82500, (lat - G['lat0']) * 111200]) + b
def pts(s):
    out = [[]]
    for p in s.split():
        if p == '|': out.append([]); continue
        y, x = map(int, p.split(',')); out[-1].append([round(float(v), 4) for v in r2g(y, x)])
    return [o for o in out if o]
U = [[86.18,25.97],[86.4,26.17],[86.37,26.36],[86.37,27.1],[86.45,27.2],[86.6,27.5],[86.86,27.71],[86.68,27.84],[86.52,27.87],[86.28,28.26],[86.15,28.54],[86.0,28.41],[85.77,28.38],[85.53,27.84],[85.7,27.32],[85.86,27.15],[85.92,26.95],[85.86,26.82],[85.95,26.6],[85.97,26.3],[86.03,26.18]]
L = [[85.53,27.84],[85.0,28.63],[85.2,28.68],[85.74,29.58],[85.97,29.57],[86.25,28.97],[86.88,28.92],[87.28,28.72],[86.68,27.84]]
def dentro(P, x, y):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        xi, yi = P[i]; xj, yj = P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
def zona4(x, z):
    if not (86.2 < x < 90.4 and 25.6 < z < 31.4): return False
    if not (x > 86.7 or z > 28.95): return False
    return not (dentro(U, x, z) or dentro(L, x, z))
def recorta(L_):  # tramos dentro de la zona
    out = []
    for poly in L_:
        cur = []
        for p in poly:
            if zona4(*p): cur.append(p)
            else:
                if len(cur) > 1: out.append(cur)
                cur = []
        if len(cur) > 1: out.append(cur)
    return out
R = dict(circ=[], sendas=[], escaleras=[], aparca=[], juegos=[], skate=None, cedros=[], semaforos=[], senales=[], pasos=[],
         fuentes=[], bancos=[], papeleras=[], aseos=[], bicis=[], parada=None, canon=None, descanso=None, arboles=[])
for wid, t, cc in d['W']:
    P = pts(cc); hw = t.get('highway')
    if hw == 'cycleway': R['circ'] += recorta(P)
    elif hw in ('footway', 'path', 'pedestrian') and t.get('footway') not in ('sidewalk', 'crossing') and t.get('area') != 'yes':
        R['sendas'] += [[q, t.get('surface', '')] for q in recorta(P)]
    elif hw == 'steps': R['escaleras'] += recorta(P)
    elif t.get('amenity') == 'parking':
        q = P[0]
        if all(zona4(*p) for p in q): R['aparca'].append(q)
    elif t.get('leisure') == 'playground':
        q = P[0]
        if zona4(sum(p[0] for p in q) / len(q), sum(p[1] for p in q) / len(q)): R['juegos'].append(q)
    elif t.get('sport') == 'skateboard': R['skate'] = P[0]
    elif t.get('name') == 'Paseo dos Cedros': R['cedros'] += P
    elif t.get('natural') == 'tree_row' and wid == 1030039587: R['cedros_fila'] = P[0]
for i, t, y, x in d['P']:
    p = [round(float(v), 4) for v in r2g(y, x)]
    if not zona4(*p): continue
    hw = t.get('highway'); am = t.get('amenity')
    if hw == 'traffic_signals': R['semaforos'].append(p + [0 if t.get('traffic_signals') == 'traffic_lights' else 1])
    elif hw in ('stop', 'give_way'): R['senales'].append(p + [1 if hw == 'stop' else 0, 1 if t.get('direction') == 'forward' else -1, 1 if t.get('side') == 'right' else -1])
    elif hw == 'crossing': R['pasos'].append(p)
    elif hw == 'rest_area': R['descanso'] = p
    elif hw == 'bus_stop': R['parada'] = p
    elif am == 'drinking_water': R['fuentes'].append(p)
    elif am == 'bench': R['bancos'].append(p)
    elif am == 'waste_basket': R['papeleras'].append(p)
    elif am == 'toilets': R['aseos'].append(p)
    elif am == 'bicycle_parking': R['bicis'].append(p)
    elif t.get('historic') == 'cannon': R['canon'] = p
    elif t.get('natural') == 'tree': R['arboles'].append(p)
def dseg(p, a, c):
    a = np.array(a); c = np.array(c); p = np.array(p); v = c - a; l = v @ v or 1; u = max(0, min(1, (p - a) @ v / l)); return float(np.hypot(*(a + v * u - p)))
def dcirc(p): return min(dseg(p, L_[i], L_[i + 1]) for L_ in R['circ'] for i in range(len(L_) - 1))
R['pasos'] = [p for p in R['pasos'] if dcirc(p) < .01]
R['senales'] = [s for s in R['senales'] if dcirc(s[:2]) < .01]
R['semaforos'] = [s for s in R['semaforos'] if dcirc(s[:2]) < .015]
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
print({k: (len(v) if isinstance(v, list) else v) for k, v in R.items()})
