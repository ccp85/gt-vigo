# Monte do Castro, zona 2 (ladera norte: las Anclas, el mirador, la Cruz, Curros Enríquez y la bajada al Casco Vello):
# hornea los datos de castro2.js desde el extracto de OpenStreetMap (castro_osm.json, © colaboradores de OSM, ODbL)
# con el mismo ajuste lat/lon → juego que castro4_hornear.py; comprobado con la ortofoto.
# uso: python3 castro2_hornear.py castro_osm.json salida.json   (la salida va en "const C2D=" de fuente/castro2.js)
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
U = pts(W[851817610][2])[0][:-1]
def zona2(x, z): return 84.9 < x < 87.2 and 23.45 < z < 26.6 and not dentro(U, x, z)
def recorta(L_):
    out = []
    for poly in L_:
        cur = []
        for p in poly:
            if zona2(*p): cur.append(p)
            else:
                if len(cur) > 1: out.append(cur)
                cur = []
        if len(cur) > 1: out.append(cur)
    return out
R = dict(sendas=[], escaleras=[], setos=[], P={}, canones=[], miradores=[], fuentes=[], info=[], bancos=[])
for wid, t, cc in d['W']:
    P = pts(cc); hw = t.get('highway')
    if hw in ('footway', 'path', 'pedestrian') and t.get('footway') not in ('sidewalk', 'crossing') and t.get('area') != 'yes':
        R['sendas'] += [[q, t.get('surface', '')] for q in recorta(P)]
    elif hw == 'steps': R['escaleras'] += recorta(P)
    elif t.get('barrier') == 'hedge': R['setos'] += recorta(P)
    elif wid == 1483655687: R['estanque'] = P[0][:-1]
    elif wid == 1557883846: R['paisana'] = P[0][:-1]
for i, t, y, x in d['P']:
    p = r2g(y, x); nm = t.get('name', '')
    if not zona2(*p): continue
    if nm == 'Cruz do Castro': R['P']['cruz'] = p
    elif nm == 'Galeóns de Rande': R['P']['anclas'] = p
    elif nm == 'Miradoiro das Áncoras': R['P']['mirador'] = p
    elif nm == 'Monumento a Curros Enrriquez': R['P']['curros'] = p
    elif nm == 'Curros Enríquez': R['P']['curros_placa'] = p
    elif t.get('historic') == 'cannon': R['canones'].append(p)
    elif t.get('tourism') == 'viewpoint': R['miradores'].append(p)
    elif t.get('amenity') == 'drinking_water': R['fuentes'].append(p)
    elif t.get('tourism') == 'information': R['info'].append(p)
    elif t.get('amenity') == 'bench': R['bancos'].append(p)
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
print({k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in R.items()}, R['P'])
