# Baiona: paso de coordenadas reales (lat, lon) a coordenadas del juego para el núcleo urbano.
# El mapa del juego no coincide del todo con el real (la costa y el puerto están deformados), así que:
#  1. semejanza (giro, escala y traslado) ajustada por ICP entre la costa de OSM y el muro del paseo del juego
#     (paseoB.tramos de baiona2_detalle.json), sujeta a tres monumentos: Colexiata, CPI Cova Terreña y Santa Marta;
#  2. encima, una TPS suave (thin plate spline) con los pares de costa y los monumentos, y un anillo lejano fijo a la
#     semejanza para que no se desmande fuera del pueblo.
# Resultado: el muro del paseo real cae sobre el del juego (mediana ~1,5 m) y los monumentos en su sitio; la deformación
# local es pequeña (escala 0,8-1,1 y algo de cizalla junto al puerto).
# uso: from baiona_geo import construye, en;  W, sim = construye(RAIZ);  P_juego = W(en(lat, lon))
import json, os
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator

LAT0, LON0, KX, KZ = 42.12, -8.845, 82570.69414127644, 110574.0      # metros por grado en Baiona
K0 = [0.011164809013663592, -0.0010986060139253073, -0.0013014114879620737, -0.010935207575040184, -44.29203764093194, 173.4325688466804]
FLIP = np.array([[1, 0], [0, -1]])
LANDMARKS = {'colexiata': ((42.118023, -8.850475), (-48.0852, 176.6089)), 'covaterrena': ((42.116696, -8.852779), (-49.8733, 178.4394)),
             'marta': ((42.114853, -8.836305), (-34.4625, 180.2375))}


def en(lat, lon):
    """metros al este y al norte de (LAT0, LON0)"""
    return np.c_[(np.asarray(lon, float) - LON0) * KX, (np.asarray(lat, float) - LAT0) * KZ]


def aff0(E):
    k = K0; return np.c_[k[0] * E[:, 0] + k[1] * E[:, 1] + k[4], k[2] * E[:, 0] + k[3] * E[:, 1] + k[5]]


def _umeyama(P, Q, w):
    w = w / w.sum(); mp = (w[:, None] * P).sum(0); mq = (w[:, None] * Q).sum(0); Pc = P - mp; Qc = Q - mq
    C = (w[:, None] * Qc).T @ Pc; U, S, Vt = np.linalg.svd(C); Dm = np.eye(2)
    if np.linalg.det(U @ Vt) < 0: Dm[1, 1] = -1
    R = U @ Dm @ Vt; s = np.trace(np.diag(S) @ Dm) / (w * (Pc ** 2).sum(1)).sum(); return s, R, mq - s * R @ mp


def costa_real(RAIZ):
    calles = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/baiona_osm_calles.json')))
    R = []
    for w in calles:
        if w['t'].get('natural') != 'coastline': continue
        p = np.array(w['p'])
        for a, b in zip(p[:-1], p[1:]):
            n = max(1, int(np.hypot(*(b - a)) * 111000 / 4)); R += [a + (b - a) * t for t in np.linspace(0, 1, n, endpoint=False)]
    R = np.array(R); return en(R[:, 0], R[:, 1])


def construye(RAIZ):
    D2 = json.load(open(os.path.join(RAIZ, 'baiona2_detalle.json')))
    TP = np.concatenate([np.array(t['p'])[:, :2] for t in D2['paseoB']['tramos'] if len(t['p']) > 5])
    E = costa_real(RAIZ); d, _ = cKDTree(TP).query(aff0(E)); Es = E[d < .6] @ FLIP.T
    Pl = np.array([en(*v[0])[0] for v in LANDMARKS.values()]) @ FLIP.T; Ql = np.array([v[1] for v in LANDMARKS.values()])
    tree = cKDTree(TP); s, R, t = _umeyama(Pl, Ql, np.ones(len(Pl)))
    for it in range(40):
        A = (s * (R @ Es.T)).T + t; dd, ii = tree.query(A); m = dd < np.percentile(dd, 80)
        s, R, t = _umeyama(np.r_[Es[m], Pl], np.r_[TP[ii[m]], Ql], np.r_[np.ones(m.sum()), np.full(len(Pl), m.sum() / len(Pl) * .5)])
    sim = lambda P: (s * (R @ (np.asarray(P) @ FLIP.T).T)).T + t
    A = sim(Es @ FLIP.T); dd, ii = tree.query(A); m = dd < .35
    src = [Es[m][::3] @ FLIP.T, Pl @ FLIP.T]; dst = [TP[ii[m]][::3], Ql]
    c0 = en(42.1180, -8.8460); ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
    ring = c0 + 1800 * np.c_[np.cos(ang), np.sin(ang)]; src.append(ring); dst.append(sim(ring))
    S_ = np.concatenate(src); Q_ = np.concatenate(dst); disp = Q_ - sim(S_)
    rbf = RBFInterpolator(S_ / 100, disp, kernel='thin_plate_spline', smoothing=.5, degree=1)
    return (lambda P: sim(P) + rbf(np.asarray(P, float) / 100)), sim
