# Monte do Castro, zona 3 (ladera oeste: el Castro de Vigo, el miradoiro de Martín Códax y el bosque hacia el
# Paseo do Cronista): hornea los datos de castro3.js desde el extracto de OpenStreetMap (castro_osm.json,
# © colaboradores de OSM, ODbL) con el mismo ajuste lat/lon → juego que castro4_hornear.py.
# uso: python3 castro3_hornear.py castro_osm.json salida.json   (la salida va en "const C3D=" de fuente/castro3.js)
import json, sys, numpy as np
OSM, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(OSM)); G = d['geo']; A = np.array(G['A']); b = np.array(G['b'])
def r2g(y, x):
    lat, lon = 42.23 + y * 1e-5, -8.73 + x * 1e-5
    return [round(float(v), 4) for v in A @ np.array([(lon - G['lon0']) * 82500, (lat - G['lat0']) * 111200]) + b]
def pts(s):
    out = [[]]
    for p in s.split():
        if p == '|': out.append([]); continue
        out[-1].append(r2g(*map(int, p.split(','))))
    return [o for o in out if o]
def dentro(P, x, y):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        xi, yi = P[i]; xj, yj = P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
W = {w[0]: w for w in d['W']}
U = pts(W[851817610][2])[0][:-1]; L = pts(W[403947888][2])[0]
def zona3(x, z): return 83.9 < x < 85.5 and 25.7 < z < 30.6 and not dentro(U, x, z) and not dentro(L, x, z)
def recorta(L_):
    out = []
    for poly in L_:
        cur = []
        for p in poly:
            if zona3(*p): cur.append(p)
            else:
                if len(cur) > 1: out.append(cur)
                cur = []
        if len(cur) > 1: out.append(cur)
    return out
R = dict(sitio=pts(W[122633555][2])[0][:-1], casa=pts(W[1030070802][2])[0][:-1], codax_agua=pts(W[1052822725][2])[0][:-1],
         sendas=[], escaleras=[], P={}, bancos=[], miradores=[])
for wid, t, cc in d['W']:
    P = pts(cc); hw = t.get('highway')
    if hw in ('footway', 'path', 'pedestrian') and t.get('footway') not in ('sidewalk', 'crossing') and t.get('area') != 'yes':
        R['sendas'] += [[q, t.get('surface', '')] for q in recorta(P)]
    elif hw == 'steps': R['escaleras'] += recorta(P)
for i, t, y, x in d['P']:
    p = r2g(y, x); nm = t.get('name', '')
    if not zona3(*p): continue
    if nm == 'Martín Codax': R['P']['codax'] = p
    elif t.get('tourism') == 'viewpoint': R['miradores'].append(p)
    elif t.get('amenity') == 'bench': R['bancos'].append(p)
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
print({k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in R.items()}, R['P'])
