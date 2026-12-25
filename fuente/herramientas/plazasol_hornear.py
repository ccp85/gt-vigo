#!/usr/bin/env python3
"""Hornea el pavimento de la Porta do Sol (plazasol.js): contorno de la plaza, bandas de granito oscuro y gradas, en coordenadas del
juego. Medidas sacadas de la ortofoto PNOA del IGN encajada sobre los edificios del juego (ajuste afín con 11 esquinas).
Uso: python3 fuente/herramientas/plazasol_hornear.py  (necesita shapely); escribe el bloque DATOS de fuente/plazasol.js"""
import os, re, json, math
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union, triangulate
AQ = os.path.dirname(os.path.abspath(__file__)); JS = os.path.join(AQ, '..', 'plazasol.js')
SU = json.load(open(os.path.join(AQ, 'plazasol_suelo.json')))   # alturas ya alisadas, sacadas de la geometría del juego
def alto(x, z):
    n, q = SU['n'], SU['p']; m = len(SU['h']) // n; u = min(max((x - SU['x0']) / q, 0), n - 1.001); v = min(max((z - SU['z0']) / q, 0), m - 1.001); i, j = int(u), int(v); u -= i; v -= j; h = SU['h']
    return (h[j*n+i]*(1-u)*(1-v) + h[j*n+i+1]*u*(1-v) + h[(j+1)*n+i]*(1-u)*v + h[(j+1)*n+i+1]*u*v)
# contorno: se mete un poco bajo las fachadas; al este sigue la curva de la boca de la calle
PL = Polygon([(86.03,17.47),(86.27,17.49),(86.37,17.56),(86.42,17.56),(86.45,17.45),(86.50,17.29),(86.54,17.33),(86.80,17.41),(86.85,17.28),(87.02,17.30),(87.14,17.40),
 (87.09,17.56),(87.26,17.62),(87.45,17.68),(87.66,17.72),(87.725,17.70),(87.79,17.56),(87.97,17.58),(87.93,17.66),(87.95,17.69),(88.12,17.725),(88.12,17.80),
 (88.07,17.805),(88.035,17.83),(88.012,17.88),(88.008,17.95),(88.02,18.01),(88.05,18.06),(88.09,18.09),(88.09,18.14),(88.045,18.15),(88.0,18.19),(88.04,18.25),(88.09,18.29),(88.03,18.43),
 (87.86,18.37),(87.815,18.36),(87.808,18.29),(87.78,18.255),(87.72,18.245),(87.665,18.26),(87.63,18.28),(87.49,18.22),(87.455,18.18),(87.42,18.13),(87.27,18.09),(87.20,18.05),(87.11,18.01),(87.03,17.97),
 (86.90,17.93),(86.78,17.87),(86.735,17.86),(86.66,17.82),(86.45,17.79),(86.28,17.77),(86.03,17.735)])
def suave(P, n=8):  # Catmull-Rom
    Q = [P[0]] + P + [P[-1]]; o = []
    for i in range(1, len(Q) - 2):
        for k in range(n):
            t = k / n; o.append(tuple(.5 * (2*Q[i][d] + (Q[i+1][d]-Q[i-1][d])*t + (2*Q[i-1][d]-5*Q[i][d]+4*Q[i+1][d]-Q[i+2][d])*t*t + (3*Q[i][d]-Q[i-1][d]-3*Q[i+1][d]+Q[i+2][d])*t**3) for d in (0, 1)))
    return o + [P[-1]]
BA = [LineString(P).buffer(w / 2, cap_style=2) for P, w in [([(86.76,17.36),(86.62,17.83)], .034), ([(86.89,17.36),(86.77,17.66)], .010), ([(87.185,17.57),(87.06,17.96)], .036), ([(87.485,17.67),(87.405,18.14)], .030),
 (suave([(87.86,17.60),(87.775,17.76),(87.73,17.85),(87.70,17.96),(87.695,18.07),(87.70,18.22)]), .016), (suave([(88.02,17.69),(87.955,17.79),(87.905,17.92),(87.885,18.03),(87.91,18.17),(87.955,18.28),(88.0,18.36)]), .018)]]
def grada(k):  # media luna que mira a la plaza; k = 0, 1, 2 peldaños
    e = suave([(87.985+.012*k,17.80+.012*k),(87.945+.014*k,17.87),(87.925+.015*k,17.95),(87.930+.015*k,18.03),(87.965+.013*k,18.10-.012*k)])
    return Polygon(e + [(88.03,18.10-.012*k),(88.03,17.80+.012*k)]).intersection(PL)
GR = [grada(k) for k in range(3)]
osc = unary_union(BA).intersection(PL); cla = PL.difference(osc)
P = 1.0 / 32
def malla(G):
    V, ix, I = [], {}, []; x0, y0, x1, y1 = G.bounds
    for i in range(int(x0 / P), int(x1 / P) + 1):
        for j in range(int(y0 / P), int(y1 / P) + 1):
            c = G.intersection(box(i*P, j*P, (i+1)*P, (j+1)*P))
            for g in getattr(c, 'geoms', [c]):
                if g.geom_type != 'Polygon' or g.area < 1e-7: continue
                T = [t for t in triangulate(g) if t.representative_point().within(g)] if len(g.exterior.coords) != 5 or not g.equals(g.envelope) else [Polygon([(i*P,j*P),((i+1)*P,j*P),((i+1)*P,(j+1)*P)]), Polygon([(i*P,j*P),((i+1)*P,(j+1)*P),(i*P,(j+1)*P)])]
                for t in T:
                    q = [(round((a - 86) * 1e4), round((b - 17) * 1e4)) for a, b in t.exterior.coords[:3]]
                    if len(set(q)) < 3: continue
                    if (q[1][0]-q[0][0])*(q[2][1]-q[0][1]) - (q[1][1]-q[0][1])*(q[2][0]-q[0][0]) > 0: q = [q[0], q[2], q[1]]
                    for v in q:
                        if v not in ix: ix[v] = len(V) // 2; V += v
                        I.append(ix[v])
    return [V, I, [round(alto(86 + V[k] / 1e4, 17 + V[k+1] / 1e4)) for k in range(0, len(V), 2)]]
anillo = lambda g: [round((v - o) * 1e4) for p in g.exterior.coords[:-1] for v, o in ((p[0], 86), (p[1], 17))]
D = {'c': malla(cla), 'o': malla(osc), 'p': anillo(PL), 's': [58, 34, [round(alto(85.98 + i * .04, 17.22 + j * .04)) for j in range(34) for i in range(58)]], 'g': [anillo(g.simplify(.0008)) for g in GR]}
s = open(JS, encoding='utf8').read(); s = re.sub(r'/\*DATOS\*/.*?/\*FIN\*/', lambda m: '/*DATOS*/' + json.dumps(D, separators=(',', ':')) + '/*FIN*/', s, flags=re.S)
open(JS, 'w', encoding='utf8').write(s); print('claro', len(D['c'][0])//2, len(D['c'][1])//3, 'oscuro', len(D['o'][0])//2, len(D['o'][1])//3, 'bytes', len(json.dumps(D)))
if os.environ.get('VER'):
    import cv2, numpy as np; o = cv2.imread(os.environ['VER']); K = 450
    for g, c in [(PL,(0,255,255))] + [(b,(255,0,255)) for b in getattr(osc,'geoms',[osc])] + [(b,(0,255,0)) for b in GR]: cv2.polylines(o, [np.int32((np.array(g.exterior.coords) - [86, 17]) * K)], True, c, 1)
    cv2.imwrite('/tmp/pav.png', o)
