# Monte do Castro, calles del monte: hornea castro_paseo.json para castro5.js (c5Paseo).
# uso: python3 castro5_paseo.py medidas.json carpeta_salida
#   medidas.json: {"calle|ancho": [[[x,z, e+,o0+,o1+, e-,o0-,o1-]..]..]} medido en el juego con rayos cada 0,04 u a lo largo de los ejes de
#   vigo_calles.json: borde de la calzada (e) y principio y fin de la acera (o0, o1) a cada lado (+ es la izquierda-exterior (-dz,dx)).
# sale: [{t:calle, p:[x,z,w+,w-, ..]}] con w = fin de la acera en milésimas de u, o 0 donde no hay acera corrida (cruces, plazas).
import json, sys, math, os
d = json.load(open(sys.argv[1])); S = []; ya = []
CAL = [('Paseo de Rosalía', 'r'), ('Paseo dos Cedros', 'c'), ('Paseo do Cronista', 'k'), ('Rúa Marqués', 'a')]
def ok(a, b): return round((b + .005 if b < .2 else .134) * 1000) if .05 <= a <= .08 and b >= .070 else 0   # el sondeo va de .004 en .004
for nom, t in CAL:
    R = [q for k, v in d.items() if k.startswith(nom) for q in v]
    for q in sorted(R, key=lambda q: -len(q)):
        tr = []
        def cierra():
            global tr
            if len(tr) > 3: S.append(dict(t=t2, p=[c for r in tr for c in r]))
            tr = []
        t2 = t if t != 'r' or len(q) > 150 else 'q'      # q: tramo de dos sentidos, con castaños a los dos lados
        nue = []
        for r in q:
            x, z = r[0], r[1]
            dentro = 84.15 < x < 89.75 and 24.35 < z < 31.05 and not (t == 'k' and z < 30.1) and not (t == 'a' and z < 25.95)
            if not dentro or any(math.hypot(x - a, z - b) < .06 for a, b in ya): cierra(); continue
            tr.append([x, z, ok(r[3], r[4]), ok(r[6], r[7])]); nue.append((x, z))
        cierra(); ya += nue
json.dump(S, open(os.path.join(sys.argv[2], 'castro_paseo.json'), 'w'), separators=(',', ':'))
for s in S: print(s['t'], len(s['p']) // 4, s['p'][:2], s['p'][-4:-2], sum(1 for v in s['p'][2::4] if v), sum(1 for v in s['p'][3::4] if v))
