# Árboles de OpenStreetMap en su sitio real: pasa los árboles sueltos (arboles_osm_latlon.csv) y las filas de árboles
# (arboles_osm_filas.csv) de OSM al juego y los mete en el arbolado de calle de vigo_mobiliario.json, con a[5]=13 (conífera)
# o a[5]=14 (frondosa); los dibuja el cargador del mobiliario (edit_arbolesosm.py añade esos dos tipos).
#
# - Ajuste lat/lon -> juego: afín local con los semáforos de OSM (como cebras_hornear.py) y las calles de OSM emparejadas con
#   las del juego (ajuste_calles_pares.csv, de ajuste_calles.py). Los árboles a más de 1,5 km de un punto de control se dejan fuera.
# - Cada árbol tiene que caer en suelo libre del mapa (celda t=1: acera, plaza, parque); si cae en calzada, edificio o agua
#   se prueba en las celdas de alrededor (~5 m; una celda mide ~3,6 m) y, si no hay ninguna libre, se deja fuera. La altura es la del mapa (como el resto
#   del arbolado de calle).
# - Filas de árboles (tree_row): un árbol cada ~8 m a lo largo de la línea.
# - Para no duplicar: se quitan los árboles de calle genéricos (a[5]=0) a menos de ~4,5 m de uno de OSM y los árboles de
#   las zonas (*_inst.json, solo los genéricos, sin marca a[7]) a menos de ~3 m.
# - Especie: conífera si OSM dice needleleaved o el género es de conífera (Araucaria, Chamaecyparis, Pinus, Cedrus...);
#   tamaño según la especie (olivo y frutales bajos, magnolia media, plátano/tilo/álamo grandes) o la altura de OSM.
#
# Repetible: quita antes lo que añadió la vez anterior (a[5] 13/14 en el mobiliario); los genéricos ya quitados no vuelven
# (para eso, partir de los .json de antes en git). Vuelve a empaquetar los _json.png que cambian.
# Uso, desde la raíz del repo:  python3 fuente/herramientas/arboles_osm_hornear.py      (necesita numpy y scipy)
# Datos: © colaboradores de OpenStreetMap, ODbL. Para actualizarlos, volver a bajar los dos CSV con Overpass:
#   node[natural=tree](42.02,-8.92,42.34,-8.55);  way[natural=tree_row](42.02,-8.92,42.34,-8.55);
import json, os, gzip, math, hashlib, struct, zlib
import numpy as np
from scipy.spatial import cKDTree

H = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(H))
K = .0139                                    # u por metro

# ---------- ajuste lat/lon -> juego (como cebras_hornear.py) ----------
def leer(f, n):
    return np.array([l.strip().split(',')[:n] for l in open(os.path.join(H, f), encoding='utf8')
                     if l.strip() and not l.startswith('#')], float)
g = json.load(open(os.path.join(H, 'castro_osm.json'), encoding='utf8'))['geo']
LAT0, LON0 = g['lat0'], g['lon0']
def metros(ll): return np.c_[(ll[:, 1] - LON0) * 82500, (ll[:, 0] - LAT0) * 111200]
SM = metros(leer('semaforos_osm_latlon.csv', 2)); SG = leer('semaforos_osm.csv', 2); TG = cKDTree(SG)
A, b = np.array(g['A']), np.array(g['b'])
for th in (3, 1, .3):
    d, i = TG.query(SM @ A.T + b); k = d < th
    sol, *_ = np.linalg.lstsq(np.c_[SM[k], np.ones(k.sum())], SG[i[k]], rcond=None); A, b = sol[:2].T, sol[2]
def local(Q, CM, CG, k=12, c=30):
    t = cKDTree(CM); dd, ii = t.query(Q, k=k); out = np.zeros((len(Q), 2))
    for n in range(len(Q)):
        w = 1 / (dd[n] + c)
        sol, *_ = np.linalg.lstsq(np.c_[CM[ii[n]], np.ones(k)] * w[:, None], CG[ii[n]] * w[:, None], rcond=None)
        out[n] = np.r_[Q[n], 1] @ sol
    return out
d, i = TG.query(SM @ A.T + b); k = d < .3; CM, CG = SM[k], SG[i[k]]
for th in (.15, .08, .05, .04):
    d, i = TG.query(local(SM, CM, CG)); k = d < th; CM, CG = SM[k], SG[i[k]]
# además de los semáforos, las calles de OSM emparejadas con las del juego (ajuste_calles.py): sin ellas, donde hay pocos
# semáforos (Teis, Chapela...) el ajuste se iba cientos de metros
PC = leer('ajuste_calles_pares.csv', 4); CM = np.r_[CM, metros(PC[:, :2])]; CG = np.r_[CG, PC[:, 2:]]
_local = local; local = lambda Q, CM, CG: _local(Q, CM, CG, k=24, c=15)
print('puntos de control', len(CM))

# ---------- árboles de OSM ----------
CONIF = ('araucaria', 'chamaecyparis', 'pinus', 'pino', 'cedrus', 'cedro', 'cupressus', 'ciprés', 'cipres', 'abies', 'abeto',
         'picea', 'taxus', 'tejo', 'thuja', 'sequoia', 'cryptomeria', 'juniperus', 'larix')
def tipo(esp, leaf, alto):
    e = esp.lower(); h = None
    try: h = float(alto) if alto else None
    except ValueError: h = None
    con = leaf == 'needleleaved' or any(c in e for c in CONIF)
    if con:        hm, rm = 13, 2.6
    elif 'olea' in e or 'olivo' in e or 'oliveira' in e: hm, rm = 6, 2.4
    elif 'malus' in e or 'manzano' in e or 'maceira' in e or 'prunus' in e: hm, rm = 5, 2.2
    elif 'ilex' in e or 'acebo' in e: hm, rm = 6, 2
    elif 'magnolia' in e: hm, rm = 9, 3.2
    elif 'palmera' in e or 'phoenix' in e or 'washingtonia' in e: hm, rm = 9, 2.4
    elif 'eucalyptus' in e: hm, rm = 20, 3.5
    else:          hm, rm = 11, 3.5         # plátano, tilo, carballo, álamo...: arbolado de calle grande
    if h and 3 <= h <= 40: rm *= (h / hm) ** .6; hm = h
    return (13 if con else 14), hm, rm
ARB = []                                     # lat, lon, especie, leaf
for l in open(os.path.join(H, 'arboles_osm_latlon.csv'), encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    la, lo, esp, leaf, cyc, alto = (l.rstrip('\n').split(',') + [''] * 6)[:6]
    ARB.append((float(la), float(lo), esp, leaf, alto))
n_suelto = len(ARB)
FILAS = []
for l in open(os.path.join(H, 'arboles_osm_filas.csv'), encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    esp, leaf, pts = l.rstrip('\n').split(',', 2)
    FILAS.append((esp, leaf, np.array([[float(v) for v in p.split()] for p in pts.split(';')])))

# filas: puntos cada ~8 m (en metros locales, antes del ajuste)
for esp, leaf, ll in FILAS:
    P = metros(ll); seg = np.hypot(*np.diff(P, axis=0).T); L = seg.sum()
    if L < 1: continue
    n = max(2, int(round(L / 8)) + 1); s = np.linspace(0, L, n); cum = np.r_[0, np.cumsum(seg)]
    for v in s:
        j = min(len(seg) - 1, np.searchsorted(cum, v, 'right') - 1); f = (v - cum[j]) / (seg[j] or 1)
        m = P[j] + (P[j + 1] - P[j]) * f
        ARB.append((LAT0 + m[1] / 111200, LON0 + m[0] / 82500, esp, leaf, ''))
print('árboles OSM', n_suelto, '+ de filas', len(ARB) - n_suelto)

LL = np.array([[a[0], a[1]] for a in ARB]); QM = metros(LL)
dc, _ = cKDTree(CM).query(QM); dentro = dc < 1500
PG = np.full((len(ARB), 2), np.nan); PG[dentro] = local(QM[dentro], CM, CG)

# ---------- mapa de celdas (tipo y altura) ----------
MJ = json.load(open(os.path.join(RAIZ, 'vigo_mapa.json')))
RAW = np.frombuffer(gzip.open(os.path.join(RAIZ, 'vigo_mapa.rgba.gz')).read(), np.uint8).reshape(MJ['h'], MJ['w'], 4)
T = np.rint(RAW[..., 0] / 40).astype(np.int8); Z = RAW[..., 1]
def ij(x, y): return int(round((x - MJ['ox']) * MJ['res'])), int(round((y - MJ['oy']) * MJ['res']))
# una celda del mapa mide ~3,6 m: se prueba la del punto y, si no vale, las 8 de alrededor (hasta ~5 m)
OFF = sorted([(di, dj) for di in (-1, 0, 1) for dj in (-1, 0, 1)], key=lambda o: o[0] ** 2 + o[1] ** 2)
def libre(x, y, r):                          # el pie en suelo libre (t=1) y sin agua pegada
    i, j = ij(x, y)
    if not (1 <= i < MJ['w'] - 1 and 1 <= j < MJ['h'] - 1) or T[j, i] != 1: return False
    return not any(T[j + dj, i + di] == 0 for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)))

# ---------- vigo_mobiliario.json ----------
fm = os.path.join(RAIZ, 'vigo_mobiliario.json')
MOB = json.load(open(fm))
MOB['arboles'] = [a for a in MOB['arboles'] if a[5] not in (13, 14)]
ZN = MOB['zonas']; AM = np.array([[a[0], a[1]] for a in MOB['arboles']]); TM = cKDTree(AM)

NUEVOS = []; fuera = {'ajuste': int((~dentro).sum()), 'suelo': 0, 'repetido': 0, 'zona': 0}
ocup = []
for n, (la, lo, esp, leaf, alto) in enumerate(ARB):
    if not dentro[n]: continue
    x, y = PG[n]; ty, hm, rm = tipo(esp, leaf, alto); r = rm * K
    ok = None; i0, j0 = ij(x, y)
    for di, dj in OFF:                     # en la celda de al lado, el punto de esa celda más cerca del original
        cx, cy = MJ['ox'] + (i0 + di) / MJ['res'], MJ['oy'] + (j0 + dj) / MJ['res']; m = .4 / MJ['res']
        xx, yy = (min(cx + m, max(cx - m, x)), min(cy + m, max(cy - m, y))) if (di or dj) else (x, y)
        if libre(xx, yy, r): ok = (xx, yy); break
    if not ok: fuera['suelo'] += 1; continue
    x, y = ok
    if any((x - a) ** 2 + (y - c) ** 2 < (1.5 * K) ** 2 for a, c in ocup[-400:]): fuera['repetido'] += 1; continue
    dz, iz = TM.query([x, y])
    if dz > 2.5: fuera['zona'] += 1; continue
    ocup.append((x, y)); i, j = ij(x, y); z = float(Z[j, i]) / 255 * MJ['zmax']
    hh = int(hashlib.md5(f'{la:.7f},{lo:.7f}'.encode()).hexdigest()[:8], 16) / 0xffffffff
    e = .88 + .24 * hh
    NUEVOS.append([round(x, 3), round(y, 3), round(z, 3), round(r * e, 4), round(hm * K * e, 4), ty, MOB['arboles'][iz][6]])
P = np.array([[a[0], a[1]] for a in NUEVOS]); TP = cKDTree(P)
d, _ = TP.query(AM)
quitar = (d < 4.5 * K) & np.array([a[5] == 0 for a in MOB['arboles']])
MOB['arboles'] = [a for a, q in zip(MOB['arboles'], quitar) if not q] + NUEVOS
json.dump(MOB, open(fm, 'w'), separators=(',', ':'))
print('nuevos', len(NUEVOS), 'coníferas', sum(a[5] == 13 for a in NUEVOS), 'fuera', fuera, 'genéricos de calle quitados', int(quitar.sum()))

def empaqueta(fj):                          # JSON en bytes RGB, 2048 px de ancho, el largo en los 4 primeros bytes; filas sin filtro
    raw = open(fj, 'rb').read(); dat = len(raw).to_bytes(4, 'little') + raw; W = 2048; st = W * 3
    h = -(-len(dat) // st); dat += b'\0' * (h * st - len(dat))
    ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    idat = zlib.compress(b''.join(b'\0' + dat[y * st:(y + 1) * st] for y in range(h)), 9)
    open(fj.replace('.json', '_json.png'), 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', W, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', idat) + ch(b'IEND', b''))
empaqueta(fm)

# ---------- árboles genéricos de las zonas encima de uno de OSM ----------
for f in sorted(os.listdir(RAIZ)):
    if not f.endswith('_inst.json'): continue
    fi = os.path.join(RAIZ, f)
    I = json.load(open(fi)); A_ = I.get('arboles') or []
    if not A_: continue
    Q = np.array([[a[0], a[1]] for a in A_]); d, _ = TP.query(Q)
    q = (d < 3 * K) & np.array([not (len(a) > 7 and a[7]) for a in A_])
    if not q.any(): continue
    I['arboles'] = [a for a, k in zip(A_, q) if not k]
    json.dump(I, open(fi, 'w'), separators=(',', ':')); empaqueta(fi)
    print(f, 'quitados', int(q.sum()))
