# Monte do Castro, zona 1 (cumbre y fortaleza): hornea los datos de castro1.js a partir del extracto de OpenStreetMap
# (castro_osm.json, © colaboradores de OSM, ODbL) con el mismo ajuste lat/lon → juego que castro4_hornear.py.
# Comprobado con la ortofoto: las murallas de OSM caen encima de las de verdad (error ~1-2 m).
# uso: python3 castro1_hornear.py castro_osm.json salida.json   (la salida va en "const C1D=" de fuente/castro1.js)
import json, sys, numpy as np
OSM, OUT = sys.argv[1], sys.argv[2]
d = json.load(open(OSM)); G = d['geo']; A = np.array(G['A']); b = np.array(G['b'])
def r2g(y, x):
    lat, lon = 42.23 + y * 1e-5, -8.73 + x * 1e-5
    return [round(float(v), 4) for v in A @ np.array([(lon - G['lon0']) * 82500, (lat - G['lat0']) * 111200]) + b]
def pts(s): return [r2g(*map(int, p.split(','))) for p in s.split() if p != '|']
W = {w[0]: w for w in d['W']}
def way(i): return pts(W[i][2])
def dentro(P, x, y):
    c = False; j = len(P) - 1
    for i in range(len(P)):
        xi, yi = P[i]; xj, yj = P[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        j = i
    return c
U = way(851817610)[:-1]
R = dict(U=U, L=way(403947888), X=[way(i) for i in (403947887, 1557883845, 403947893, 1557883847)],
         muretes=[way(i) for i in (1557883839, 1557883840, 1557883841, 1557883842)],
         estanque=way(563948408)[:-1], polvoreira=way(122633564)[:-1], cesped=[], P={}, info=[], bancos=[], miradores=[])
for wid, t, cc in d['W']:
    if t.get('landuse') == 'grass':
        q = pts(cc); c = np.mean(q, 0)
        if dentro(U, *c): R['cesped'].append(q[:-1] if q[0] == q[-1] else q)
for i, t, y, x in d['P']:
    p = r2g(y, x); nm = t.get('name', '')
    if not (dentro(U, *p) or (85.0 < p[0] < 87.4 and 25.2 < p[1] < 29.8)): continue
    if nm in ('Porta Norte', 'Porta Sur'): R['P'][nm] = p
    elif t.get('barrier') == 'sally_port': R['P']['poterna'] = p
    elif t.get('natural') == 'cave_entrance': R['P']['galerias'] = p
    elif nm == 'Galeóns de Rande': R['P']['anclas'] = p
    elif nm == 'Monumento al Empuje Vigués': R['P']['empuje'] = p
    elif nm == 'Cruceiro da Fortaleza do Castro': R['P']['cruceiro'] = p
    elif nm == 'Muller Pensando': R['P']['muller'] = p
    elif nm == 'Lugar de Memoria': R['P']['memoria'] = p
    elif nm == '1719 Asedio': R['P']['asedio'] = p
    elif t.get('tourism') == 'information' and dentro(U, *p): R['info'].append(p)
    elif t.get('tourism') == 'viewpoint' and dentro(U, *p): R['miradores'].append(p)
    elif t.get('amenity') == 'bench' and dentro(U, *p): R['bancos'].append(p)
    elif t.get('natural') == 'peak' and nm == 'Monte do Castro': R['P']['cumbre'] = p
json.dump(R, open(OUT, 'w'), separators=(',', ':'))
print({k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in R.items()}, R['P'])
