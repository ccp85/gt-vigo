# Semáforos en su sitio real: cambia los "semaforos" de vigo_mobiliario.json por los de OpenStreetMap y vuelve a empaquetar
# vigo_mobiliario_json.png (lo que carga el juego: JSON en bytes RGB de 2048 px de ancho con el largo, little-endian, en los 4 primeros bytes).
# Datos: herramientas/semaforos_osm.csv (node[highway=traffic_signals] de OSM, © colaboradores de OpenStreetMap, ODbL), ya pasados a
# coordenadas del juego con un ajuste afín local a las calles de vigo_calles.json (error típico ~2 m).
# Cada semáforo de OSM está en el eje de la calle; aquí se pega a la calzada del mapa (vigo_mapa.rgba.gz, celdas t=2) y a la
# ruta de coches más cercana (vigo_trafico.json, todas las rutas), y se pone una luz en el bordillo de la derecha por cada sentido que regula
# (uno en las calles de sentido único o con traffic_signals:direction, dos en las de doble sentido).
# Formato de cada luz: [x, z, altura, dx, dz, cruce, zona] (dx,dz: sentido de los coches que regula; zona: índice en "zonas").
# uso, desde la raíz del repo:  python3 fuente/herramientas/semaforos_hornear.py
import json, gzip, math, sys, os
import numpy as np
from PIL import Image

R = sys.argv[1] if len(sys.argv) > 1 else '.'
H = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(R, 'vigo_mapa.json')))
W_, H_ = M['w'], M['h']
A = np.frombuffer(gzip.open(os.path.join(R, 'vigo_mapa.rgba.gz')).read(), np.uint8).reshape(H_, W_, 4)

def celda(x, z):
    i = round((x - M['ox']) * M['res']); j = round((z - M['oy']) * M['res'])
    if i < 0 or j < 0 or i >= W_ or j >= H_: return -1, 0.0
    t = round(A[j, i, 0] / 40)
    return t, A[j, i, 1] / 255 * M['zmax']

def suelo(x, z):  # igual que groundMap del juego
    t, h = celda(x, z)
    return .1 if t == 4 else .02 if t == 5 else h + (.025 if t == 2 else 0)

CALZ = 2
# rutas de coches, troceadas en una rejilla para buscar rápido
SEG = {}
for r in json.load(open(os.path.join(R, 'vigo_trafico.json'))):
    p = r['p']
    for k in range(len(p) - 1):
        (ax, az), (bx, bz) = p[k], p[k + 1]
        for gx in range(int(min(ax, bx) // .5) - 1, int(max(ax, bx) // .5) + 2):
            for gz in range(int(min(az, bz) // .5) - 1, int(max(az, bz) // .5) + 2):
                SEG.setdefault((gx, gz), []).append((ax, az, bx, bz))

def ruta(x, z, rmax=.2):
    best = None
    for s in SEG.get((int(x // .5), int(z // .5)), []):
        ax, az, bx, bz = s; dx, dz = bx - ax, bz - az; L = dx * dx + dz * dz
        if L < 1e-9: continue
        t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / L)); px, pz = ax + t * dx, az + t * dz
        d = math.hypot(px - x, pz - z)
        if d < rmax and (best is None or d < best[0]):
            l = math.sqrt(L); best = (d, px, pz, dx / l, dz / l)
    return best

Z = json.load(open(os.path.join(R, 'vigo_zonas.json'))); G = Z['g']
ZC = {}
for zz in Z['zonas']:
    c = zz['celdas']
    for k in range(0, len(c), 2): ZC[(c[k], c[k + 1])] = zz['id']

MOB = os.path.join(R, 'vigo_mobiliario.json')
txt = open(MOB, encoding='utf8').read()
mob = json.loads(txt)
ZN = mob['zonas']

luces = []; cruces = 0; fuera = 0; sincalle = 0
for l in open(os.path.join(H, 'semaforos_osm.csv'), encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    x, z, dx, dz, ow, dt, aj = l.strip().split(',')
    x, z, dx, dz, ow = float(x), float(z), float(dx), float(dz), int(ow)
    r = ruta(x, z, .2 if aj == 'L' else .35)
    if not r: sincalle += 1; continue
    _, cx, cz, rx, rz = r
    if abs(rx * dx + rz * dz) > .5:  # la ruta va por la misma calle: su sentido manda (más fiel al dibujo del juego)
        s = 1 if rx * dx + rz * dz > 0 else -1; dx, dz = rx * s, rz * s
    if ow == 1 or dt == 'f': dirs = [(dx, dz)]
    elif ow == -1 or dt == 'b': dirs = [(-dx, -dz)]
    else: dirs = [(dx, dz), (-dx, -dz)]
    zid = ZC.get((int(cx // G), int(cz // G)))
    if zid not in ZN: fuera += 1; continue
    zi = ZN.index(zid)
    puestas = 0
    for vx, vz in dirs:
        px, pz = -vz, vx  # derecha del conductor (x al este, z al sur)
        # desde la ruta, hacia la derecha hasta el bordillo
        e = None; k = 0
        while k <= 70:
            t, _ = celda(cx + px * k * .005, cz + pz * k * .005)
            if t != CALZ and k > 0: e = k * .005; break
            k += 1
        if e is None: e, o = .1, 0  # plaza o calzada muy ancha: sin bordillo cerca
        else:
            o = -.004  # sin acera (edificio, muro, agua): en el borde de la calzada
            for k in range(2, 9):
                if celda(cx + px * (e + k * .005), cz + pz * (e + k * .005))[0] == 1: o = k * .005; break
        lx, lz = cx + px * (e + o), cz + pz * (e + o)
        if any(abs(q[0] - lx) < .03 and abs(q[1] - lz) < .03 and q[3] * vx + q[4] * vz > .7 for q in luces): continue
        luces.append([round(lx, 3), round(lz, 3), round(suelo(lx, lz) + .065, 3), round(vx, 3), round(vz, 3), cruces, zi]); puestas += 1
    if puestas: cruces += 1

print(f'{len(luces)} luces en {cruces} semáforos de OSM; sin calle cerca: {sincalle}; fuera de las zonas: {fuera}')
mob['semaforos'] = luces
out = json.dumps(mob, ensure_ascii=False, separators=(',', ':'))
open(MOB, 'w', encoding='utf8').write(out)
b = out.encode('utf8'); raw = len(b).to_bytes(4, 'little') + b
w = 2048; h = math.ceil(len(raw) / 3 / w); raw += bytes(w * h * 3 - len(raw))
Image.frombytes('RGB', (w, h), raw).save(os.path.join(R, 'vigo_mobiliario_json.png'))
print('vigo_mobiliario.json y vigo_mobiliario_json.png listos')
