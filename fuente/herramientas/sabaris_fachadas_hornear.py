# Sabarís, urbanización Puente Romano, pasada de fachadas una a una: pone a cada casa de la urbanización
# (sabaris_nucleo.json, casas del IGN) su tipo de fachada y su color, sacados de Street View (junio de 2026), y lo
# guarda en la propia ficha de la casa (9.º campo, 'fa'; el 2.º, la paleta, se cambia por el color de su hilera).
# Las casas de una misma hilera (huellas que se tocan) comparten tipo y color, como en la realidad. Tipos:
#  1 · visera de teja (Rúa de Balcagia, Rúa Ponte Romana y el lado oeste de Erizana): hileras blancas de bajo y planta;
#      en la planta, ventanas de carpintería blanca con cuarterones bajo viseras de teja que las envuelven; en el bajo,
#      porche con la puerta y una ventana, y un tejaroz corrido de teja entre el bajo y la planta.
#  2 · mansarda (Rúa de Abobriga, Rúa de Estuciana, Toronio, Citania y el lado este de Erizana): bajo blanco con la
#      puerta y una ventana, y la planta metida en un faldón de teja muy inclinado que vuela sobre el bajo, con buhardilla.
#  3 · balcones de forja (alguna hilera de Abobriga, Citania y Erizana): beige, melocotón o salmón; en la planta,
#      puertas balconeras con balcón de forja negra; en el bajo, puerta y ventana.
#  4 · bloque de tres o más plantas (Erizana): sillería clara de granito con ventanas blancas y persianas.
# Las demás casas de Sabarís se quedan como las pone baionanucleo.js. Lo dibuja sabPiel (sabaris.js), al que llama
# baionanucleo.js para cada pared de las casas con 'fa'.
# uso: python3 sabaris_fachadas_hornear.py tris.json RAIZ_DEL_REPO   (después de sabaris_nucleo_hornear.py; repetible)
import json, sys, os, math
import numpy as np
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baiona_geo import en
from sabaris_geo import construye
TRIS, RAIZ = sys.argv[1], sys.argv[2]
T = json.load(open(TRIS)); W_, sim, info = construye(RAIZ, T)
G = lambda la, lo: tuple(W_(en(np.array([la]), np.array([lo])))[0])
FN = os.path.join(RAIZ, 'sabaris_nucleo.json'); D = json.load(open(FN))
# la urbanización (de la Rúa Ponte Romana a Xulián Valverde y de la costa al bucle de Erizana), en (lat, lon)
PRR = [(42.11455, -8.81575), (42.11440, -8.81395), (42.11395, -8.81260), (42.11330, -8.81175), (42.11225, -8.81195), (42.11150, -8.81330),
       (42.11145, -8.81490), (42.11185, -8.81600), (42.11300, -8.81620)]
PR = Polygon([G(*p) for p in PRR])
TIPO_CALLE = {'Rúa de Balcagia': 1, 'Rúa Ponte Romana': 1, 'Rúa de Erizana': 0, 'Rúa de Abobriga': 2, 'Rúa de Estuciana': 2, 'Rúa Estuciana': 2,
              'Rúa de Toronio': 2, 'Rúa de Citania': 2}
CALLES = []
for w in json.load(open(os.path.join(RAIZ, 'fuente/herramientas/sabaris_osm.json'))):
    n = w['t'].get('name')
    if 'highway' in w['t'] and n in TIPO_CALLE and len(w['p']) > 1:
        CALLES.append((n, LineString([G(la, lo) for la, lo in w['p']])))
# casas de la urbanización y sus hileras
idx = [i for i, e in enumerate(D['ed']) if e[0] == 1 and PR.contains(Polygon(np.array(e[5]).reshape(-1, 2)).centroid)]
PO = {i: Polygon(np.array(D['ed'][i][5]).reshape(-1, 2)).buffer(0) for i in idx}
grupo = {i: i for i in idx}
def raiz(i):
    while grupo[i] != i: grupo[i] = grupo[grupo[i]]; i = grupo[i]
    return i
B = {i: PO[i].buffer(.0025) for i in idx}
for a_, i in enumerate(idx):
    for j in idx[a_ + 1:]:
        if B[i].intersects(PO[j]): grupo[raiz(i)] = raiz(j)
H = {}
for i in idx: H.setdefault(raiz(i), []).append(i)
rng = np.random.default_rng(23)
from collections import Counter
cnt = Counter(); nfa = 0
# paleta de Sabarís (baionanucleo.js, PAL_SAB): 0 blanco, 1 salmón, 2 melocotón, 3 crema, 4 blanco, 5 rojo teja, 6 gris claro, 7 beige
for r, casas in H.items():
    U = unary_union([PO[i] for i in casas]); c = U.centroid
    best = min(CALLES, key=lambda t: t[1].distance(c)); calle, d = best[0], best[1].distance(c)
    base = TIPO_CALLE[calle]; nfm = max(D['ed'][i][2] for i in casas); u = rng.random()
    am = U.area / len(casas)                     # huella media por casa: un bloque es mucho más grande que un adosado
    if nfm >= 3 and am > .016: fa = 4
    elif base == 1: fa = 1 if u < .9 else 3
    elif base == 2: fa = 2 if u < .72 else 3
    else: fa = 1 if u < .55 else (2 if u < .8 else 3)
    if fa == 3: pal = [7, 2, 1, 7][int(rng.integers(0, 4))]
    elif fa == 4: pal = 6
    else: pal = 0 if rng.random() < .8 else 3
    for i in casas:
        e = D['ed'][i]; e[1] = pal
        if len(e) > 8: e[8] = fa
        else: e.append(fa)
        nfa += 1
    cnt[(calle, fa)] += len(casas)
# fuera las huellas del IGN que caen en las pistas, las piscinas o el edificio social del club (los pone sabaris.js)
CL = json.load(open(os.path.join(RAIZ, 'sabaris_detalle.json'))).get('club', {})
def enclub(e):
    c = Polygon(np.array(e[5]).reshape(-1, 2)).centroid
    return any(r[0] - .01 < c.x < r[2] + .01 and r[1] - .01 < c.y < r[3] + .01 for r in CL.values())
n0 = len(D['ed']); D['ed'] = [e for e in D['ed'] if not enclub(e)]; print('huellas quitadas en el club', n0 - len(D['ed']))
# las que no son de la urbanización, sin 'fa' (por si se repite)
for e in D['ed']:
    if len(e) > 8 and not PR.contains(Polygon(np.array(e[5]).reshape(-1, 2)).centroid): del e[8:]
print('casas con fachada', nfa, 'hileras', len(H)); print(sorted(cnt.items()))
open(FN, 'w').write(json.dumps(D, separators=(',', ':')))
