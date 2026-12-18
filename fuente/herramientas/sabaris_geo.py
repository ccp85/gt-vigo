# Sabarís y A Ramallosa: paso de (lat, lon) al mapa del juego, como baiona_geo.py pero con un ajuste local, porque el mapa
# del juego aquí también está deformado (el río entra más, la urbanización Puente Romano queda más al sur y estrecha).
#  1. semejanza por ICP: la costa de la ensenada y las orillas del río (OSM) contra la orilla del juego, y las carreteras
#     principales (OSM primary/secondary/tertiary) contra la calzada del juego;
#  2. encima, una TPS suave con esos pares y un anillo lejano fijo a la semejanza.
# uso: from sabaris_geo import construye;  W = construye(RAIZ, tris)  ->  W(en(lat, lon)) en coordenadas del juego
import json, os
import numpy as np, cv2
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from baiona_geo import en, _umeyama, FLIP
X0, X1, Z0, Z1, RES = -30.0, -4.0, 175.0, 196.0, 40
SIM0 = (0.011290713366580364, [[0.9995401, 0.0303267], [-0.0303267, 0.9995401]], [-42.61166811068034, 173.93301879505137])   # partida (ICP de casas)
def _mascaras(T):
    W_, H_ = int((X1 - X0) * RES), int((Z1 - Z0) * RES); TI = np.zeros((H_, W_), np.uint8); CA = np.zeros((H_, W_), np.uint8)
    for nm in ('tierra', 'verde', 'verde_paseo', 'roca', 'playa', 'aceras', 'calzada', 'edificios'):
        t = np.array(T.get(nm, []), np.float64).reshape(-1, 3, 3)
        t = t[(t[:, :, 0].max(1) > X0) & (t[:, :, 0].min(1) < X1) & (t[:, :, 2].max(1) > Z0) & (t[:, :, 2].min(1) < Z1)]
        for tri in t:
            q = np.round(np.c_[(tri[:, 0] - X0) * RES, (tri[:, 2] - Z0) * RES] * 4).astype(np.int32)
            cv2.fillPoly(TI, [q], 1, shift=2)
            if nm == 'calzada': cv2.fillPoly(CA, [q], 1, shift=2)
    return TI, CA
def _real(RAIZ):
    O = json.load(open(os.path.join(RAIZ, 'fuente/herramientas/sabaris_osm.json'))); C = []; Rd = []
    for w in O:
        p = np.array(w['p']); t = w['t']
        dst = C if (t.get('natural') in ('coastline', 'water') or t.get('waterway') == 'riverbank') else (Rd if t.get('highway') in ('primary', 'secondary', 'tertiary') else None)
        if dst is None: continue
        for a, b in zip(p[:-1], p[1:]):
            n = max(1, int(np.hypot(*(b - a)) * 111000 / 6)); dst += [a + (b - a) * f for f in np.linspace(0, 1, n, endpoint=False)]
    C = np.array(C); Rd = np.array(Rd); return en(C[:, 0], C[:, 1]) @ FLIP.T, en(Rd[:, 0], Rd[:, 1]) @ FLIP.T
def construye(RAIZ, T):
    TI, CA = _mascaras(T)
    cs, _ = cv2.findContours(cv2.morphologyEx(TI, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    GC = np.concatenate([c[:, 0, :] for c in cs if len(c) > 60]).astype(float); GC = np.c_[X0 + GC[:, 0] / RES, Z0 + GC[:, 1] / RES]
    GC = GC[(GC[:, 0] > X0 + .3) & (GC[:, 0] < X1 - .3) & (GC[:, 1] > Z0 + .3) & (GC[:, 1] < Z1 - .3)]
    jj, ii = np.nonzero(CA); GR = np.c_[X0 + (ii + .5) / RES, Z0 + (jj + .5) / RES][::3]
    PC, PR = _real(RAIZ); tc, tr = cKDTree(GC), cKDTree(GR)
    s, R, t = SIM0[0], np.array(SIM0[1]), np.array(SIM0[2])
    def dentro(A): return (A[:, 0] > X0 + .5) & (A[:, 0] < X1 - .5) & (A[:, 1] > Z0 + .5) & (A[:, 1] < Z1 - .5)
    for it in range(80):
        AC = (s * (R @ PC.T)).T + t; AR = (s * (R @ PR.T)).T + t; dc, ic = tc.query(AC); dr, ir = tr.query(AR)
        mc = dentro(AC) & (dc < max(.08, np.percentile(dc[dentro(AC)], 60))); mr = dentro(AR) & (dr < max(.05, np.percentile(dr[dentro(AR)], 70)))
        s, R, t = _umeyama(np.r_[PC[mc], PR[mr]], np.r_[GC[ic[mc]], GR[ir[mr]]], np.r_[np.full(mc.sum(), 2.0), np.ones(mr.sum())])
    sim = lambda P: (s * (R @ (np.asarray(P) @ FLIP.T).T)).T + t
    AC = sim(PC @ FLIP.T); AR = sim(PR @ FLIP.T); dc, ic = tc.query(AC); dr, ir = tr.query(AR)
    mc = dentro(AC) & (dc < .35); mr = dentro(AR) & (dr < .25)
    src = [PC[mc][::3] @ FLIP.T, PR[mr][::4] @ FLIP.T]; dst = [GC[ic[mc]][::3], GR[ir[mr]][::4]]
    c0 = en(42.1130, -8.8160); ang = np.linspace(0, 2 * np.pi, 24, endpoint=False); ring = c0 + 2200 * np.c_[np.cos(ang), np.sin(ang)]
    src.append(ring); dst.append(sim(ring)); S_ = np.concatenate(src); Q_ = np.concatenate(dst)
    rbf = RBFInterpolator(S_ / 100, Q_ - sim(S_), kernel='thin_plate_spline', smoothing=3.0, degree=1)
    info = {'costa_mediana': float(np.median(dc[dentro(AC)])), 'carretera_mediana': float(np.median(dr[dentro(AR)])), 'escala_m': 1 / s}
    return (lambda P: sim(P) + rbf(np.asarray(P, float) / 100)), sim, info
