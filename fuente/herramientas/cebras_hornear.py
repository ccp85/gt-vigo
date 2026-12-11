# Pasos de cebra en su sitio real: pasa los pasos de peatones de OpenStreetMap (cebras_osm_latlon.csv) a coordenadas del juego
# y los guarda en herramientas/cebras_juego.json, que lee lineas_hornear.mjs para pintar las cebras de cada zona.
#
# Ajuste lat/lon -> juego: se usan como puntos de control los semáforos de OSM (semaforos_osm_latlon.csv), emparejados con los mismos
# semáforos ya pasados al juego en semaforos_osm.csv. Primero un ajuste afín global (de partida, el del Monte do Castro de
# castro_osm.json) y luego, para cada punto, un ajuste afín local con los 12 semáforos más cercanos (pesados por distancia).
# Error con los semáforos (dejando cada uno fuera): mediana ~0,007 u (~0,4 m) y 90 % por debajo de ~0,04 u (~2 m).
# Los pasos a más de 1,5 km del semáforo más cercano se dejan fuera (ahí el ajuste no es fiable y se quedan las cebras de antes).
#
# Datos: © colaboradores de OpenStreetMap, ODbL. Para actualizar: volver a bajar los dos CSV de lat/lon con Overpass
#   node[highway=traffic_signals](42.02,-8.92,42.34,-8.55);  node[highway=crossing](42.02,-8.92,42.34,-8.55);
# (de los crossing, quitar crossing=unmarked/no, crossing:markings=no/dashes/dots), ejecutar desde la raíz del repo
#   python3 fuente/herramientas/cebras_hornear.py
# (se puede ejecutar desde cualquier carpeta) y volver a hornear las líneas desde la raíz:  node fuente/herramientas/lineas_hornear.mjs
import json, os
import numpy as np
from scipy.spatial import cKDTree

H = os.path.dirname(os.path.abspath(__file__))

def leer(f, n):
    return np.array([l.strip().split(',')[:n] for l in open(os.path.join(H, f), encoding='utf8')
                     if l.strip() and not l.startswith('#')], float)

g = json.load(open(os.path.join(H, 'castro_osm.json'), encoding='utf8'))['geo']
LAT0, LON0 = g['lat0'], g['lon0']
def metros(ll): return np.c_[(ll[:, 1] - LON0) * 82500, (ll[:, 0] - LAT0) * 111200]

SM = metros(leer('semaforos_osm_latlon.csv', 2))      # semáforos de OSM, en metros
SG = leer('semaforos_osm.csv', 2)                     # los mismos, ya en el juego
TG = cKDTree(SG)

# 1) afín global, emparejando por cercanía cada vez más estricta
A, b = np.array(g['A']), np.array(g['b'])
for th in (3, 1, .3):
    d, i = TG.query(SM @ A.T + b); k = d < th
    sol, *_ = np.linalg.lstsq(np.c_[SM[k], np.ones(k.sum())], SG[i[k]], rcond=None); A, b = sol[:2].T, sol[2]

def local(Q, CM, CG, k=12):
    t = cKDTree(CM); dd, ii = t.query(Q, k=k); out = np.zeros((len(Q), 2))
    for n in range(len(Q)):
        w = 1 / (dd[n] + 30)
        sol, *_ = np.linalg.lstsq(np.c_[CM[ii[n]], np.ones(k)] * w[:, None], CG[ii[n]] * w[:, None], rcond=None)
        out[n] = np.r_[Q[n], 1] @ sol
    return out

# 2) afín local: se vuelve a emparejar con el ajuste local hasta quedarse con los pares buenos
d, i = TG.query(SM @ A.T + b); k = d < .3; CM, CG = SM[k], SG[i[k]]
for th in (.15, .08, .05, .04):
    d, i = TG.query(local(SM, CM, CG)); k = d < th; CM, CG = SM[k], SG[i[k]]
print('puntos de control', len(CM))

# 3) pasos de cebra
CL = leer('cebras_osm_latlon.csv', 2); CMt = metros(CL)
dc, _ = cKDTree(CM).query(CMt); ok = dc < 1500
P = local(CMt[ok], CM, CG)
out = {'nota': 'Pasos de peatones pintados de OpenStreetMap (© colaboradores de OpenStreetMap, ODbL), dic 2026, '
               'en coordenadas del juego (fuente/herramientas/cebras_hornear.py). p: x,z seguidos.',
       'p': [round(float(v), 4) for v in P.ravel()]}
json.dump(out, open(os.path.join(H, 'cebras_juego.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('cebras', len(P), 'fuera del ajuste', int((~ok).sum()))
