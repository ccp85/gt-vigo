# Plataforma de Vialia (vialia.js): contorno sin pisar calzadas, triángulos y cota a lo largo de la Vía Norte -> vigo_vialia.json
# Uso, desde la raíz:  node fuente/herramientas/calzadas_volcar.mjs calzadas.json 99 17.5 107 23.5
#                      python3 fuente/herramientas/vialia_hornear.py calzadas.json
import json, sys, os
import numpy as np, mapbox_earcut as ec
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union
H = os.path.dirname(os.path.abspath(__file__)); T = np.array(json.load(open(sys.argv[1]))).reshape(-1, 3, 3)
cr = lambda a, b: a[0] * b[1] - a[1] * b[0]
VN = [(100.298, 22.638), (100.624, 22.431), (103.661, 20.892), (104.746, 20.151), (105.043, 19.996), (105.221, 19.947)]
ax = LineString(VN)
# contorno de la estación (OpenStreetMap) hasta el eje de Vía Norte; la calzada se resta
C = Polygon([(100.36, 22.60), *VN[1:4], (104.86, 19.92), (105.02, 19.25), (105.74, 18.68), (105.86, 18.54), (105.5, 18.0), (103.65, 18.84), (102.38, 19.62), (101.46, 20.30), (100.30, 21.45), (100.22, 22.45)])
cal = unary_union([Polygon(t[:, [0, 2]]).buffer(.0005) for t in T if abs(cr(t[1, [0, 2]] - t[0, [0, 2]], t[2, [0, 2]] - t[0, [0, 2]])) > 1e-7])
P = C.difference(cal.buffer(.012, join_style=2)); P = max(P.geoms, key=lambda g: g.area) if P.geom_type != 'Polygon' else P
P = P.buffer(-.035).buffer(.035, join_style=2).simplify(.006); P = max(P.geoms, key=lambda g: g.area) if P.geom_type != 'Polygon' else P
P = Polygon(P.exterior)
def alt(x, z, r=.05):
    v = []
    for t in T:
        a, b, c = t[:, [0, 2]]; d = cr(b - a, c - a)
        if abs(d) < 1e-9: continue
        p = np.array([x, z]); u = cr(p - a, c - a) / d; w = cr(b - a, p - a) / d
        if u >= -1e-6 and w >= -1e-6 and u + w <= 1.000001: v.append(t[0, 1] + u * (t[1, 1] - t[0, 1]) + w * (t[2, 1] - t[0, 1]))
    return max(v) if v else np.nan
S = np.arange(0, ax.length, .1); Y = []
for s in S:   # cota del borde norte de la calzada, a 0,10 del eje
    p, q = ax.interpolate(max(0, s - .02)), ax.interpolate(min(ax.length, s + .02)); l = np.hypot(q.x - p.x, q.y - p.y); c = ax.interpolate(s); tx, tz = (q.x - p.x) / l, (q.y - p.y) / l
    Y.append(alt(c.x + tz * .1, c.y - tx * .1))
Y = np.array(Y); ok = ~np.isnan(Y); Y = np.interp(S, S[ok], Y[ok])
for _ in range(3): Y[1:-1] = (Y[:-2] + 2 * Y[1:-1] + Y[2:]) / 4
x0, z0, x1, z1 = P.bounds; TR = []
for a in np.arange(np.floor(x0 * 4) / 4, x1, .25):
    for b in np.arange(np.floor(z0 * 4) / 4, z1, .25):
        q = P.intersection(box(a, b, a + .25, b + .25))
        for g in getattr(q, 'geoms', [q]):
            if g.geom_type != 'Polygon' or g.area < 1e-6: continue
            v = np.array(g.exterior.coords)[:-1]; i = ec.triangulate_float64(v, np.array([len(v)], np.uint32)); TR += v[i].tolist()
E = np.array(P.exterior.coords)[:-1]
if Polygon(E).exterior.is_ccw: E = E[::-1]
vn = [int(ax.distance(LineString([E[i], E[(i + 1) % len(E)]])) < .23 and ax.distance(Point((E[i] + E[(i + 1) % len(E)]) / 2)) < .24) for i in range(len(E))]
json.dump({'P': [round(v * 1000) for q in E for v in q], 'N': vn, 'T': [round(v * 1000) for q in TR for v in q], 'Y': [round(v * 1000) for v in Y], 'L': VN}, open(os.path.join(H, '..', '..', 'vigo_vialia.json'), 'w'), separators=(',', ':'))
print('contorno', len(E), 'área', round(P.area, 2), 'triángulos', len(TR) // 3, 'cota', Y[::5].round(3))
