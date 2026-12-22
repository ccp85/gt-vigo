# Panxón y Playa América: paso de (lat, lon) al mapa del juego. Aquí el mapa del juego ya sigue el callejero de verdad (no como en
# Baiona), así que basta una afín por ICP de las carreteras de OSM contra la calzada del juego y una TPS muy suave encima.
# uso: from panxon_geo import construye;  W, info = construye(calzada, vias)   ->  W(en(lat, lon)) en coordenadas del juego
#   calzada: triángulos (n,3,3) de la malla de calzada;  vias: lista de arrays (lat, lon) de highway principales y residenciales
import numpy as np, cv2
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
from baiona_geo import en, FLIP
X0, X1, Z0, Z1, RES = -34.0, -8.0, 134.0, 176.0, 50
# cruces y glorietas vistos en la ortofoto del IGN y en el plano del juego: arranque del ajuste, (lat, lon) -> (x, z)
_O = lambda px, py: (42.150 - py * .032 / 1917, -8.836 + px * .036 / 1600)
INI = [(_O(865, 680), (-17.5, 151.6)), (_O(1062, 955), (-13.58, 157.55)), (_O(1224, 988), (-10.68, 158.4)), (_O(880, 1140), (-16.9, 161.1)), (_O(1175, 1150), (-11.6, 161.7)),
       (_O(700, 1530), (-19.6, 169.2)), (_O(790, 330), (-18.5, 144.7)), (_O(1325, 250), (-8.1, 143.5)), (_O(515, 508), (-24.3, 147.7)), (_O(1195, 510), (-11.05, 148.45)), (_O(500, 325), (-24.2, 144.2))]
def _afin(P, Q): return np.linalg.lstsq(np.c_[P, np.ones(len(P))], Q, rcond=None)[0]
def construye(CAL, VIAS, EDJ=None, EDR=None):
    """EDJ: triángulos de los edificios del juego; EDR: contornos (lat, lon) reales: los grandes, emparejados por sitio y superficie, afinan la TPS"""
    CA = np.zeros((int((Z1 - Z0) * RES), int((X1 - X0) * RES)), np.uint8)
    for t in CAL:
        if t[:, 0].max() < X0 or t[:, 0].min() > X1 or t[:, 2].max() < Z0 or t[:, 2].min() > Z1: continue
        cv2.fillPoly(CA, [np.round(np.c_[(t[:, 0] - X0) * RES, (t[:, 2] - Z0) * RES] * 4).astype(np.int32)], 1, shift=2)
    # eje de la calzada del juego: crestas de la distancia al borde
    D = cv2.distanceTransform(CA, cv2.DIST_L2, 5); cres = (D >= cv2.dilate(D, np.ones((3, 3))) - .35) & (D > 1.2)
    j, i = np.nonzero(cres); G = np.c_[X0 + (i + .5) / RES, Z0 + (j + .5) / RES]; tr = cKDTree(G)
    P = []
    for p in VIAS:
        e = en(p[:, 0], p[:, 1]) @ FLIP.T
        for a, b in zip(e[:-1], e[1:]):
            n = max(1, int(np.hypot(*(b - a)) / 6)); P += [a + (b - a) * f for f in np.linspace(0, 1, n, endpoint=False)]
    P = np.array(P)
    A = np.array([en(*a)[0] for a, _ in INI]) @ FLIP.T / 100; B = np.array([b for _, b in INI]); P = P / 100
    K = _afin(A, B); f = lambda Q: np.c_[Q, np.ones(len(Q))] @ K; res0 = np.hypot(*(f(A) - B).T)
    den = lambda Q: (Q[:, 0] > X0 + .5) & (Q[:, 0] < X1 - .5) & (Q[:, 1] > Z0 + .5) & (Q[:, 1] < Z1 - .5)
    for it in range(60):
        Q = f(P); d, k = tr.query(Q); m = den(Q) & (d < max(.05, .3 * .93 ** it)); K = _afin(P[m], G[k[m]])
    Kf = K.copy(); h = f                                      # y encima, una TPS suave en tres vueltas
    for rad, sm in ((.25, 20), (.15, 5), (.1, 2)):
        Q = h(P); d, k = tr.query(Q); m = den(Q) & (d < rad); S = P[m][::5]; r = RBFInterpolator(S, G[k[m]][::5] - f(S), kernel='thin_plate_spline', smoothing=sm, degree=1)
        h = (lambda r: lambda Q: f(Q) + r(Q))(r)
    pares = 0
    if EDJ is not None:
        M = np.zeros_like(CA)
        for t in EDJ:
            if t[:, 0].max() < X0 or t[:, 0].min() > X1 or t[:, 2].max() < Z0 or t[:, 2].min() > Z1: continue
            cv2.fillPoly(M, [np.round(np.c_[(t[:, 0] - X0) * RES, (t[:, 2] - Z0) * RES] * 4).astype(np.int32)], 1, shift=2)
        n, _, st, ce = cv2.connectedComponentsWithStats(M); BJ = np.c_[X0 + (ce[1:, 0] + .5) / RES, Z0 + (ce[1:, 1] + .5) / RES]; AJ = st[1:, 4] / RES ** 2
        CR, AR = [], []
        for c in EDR:
            q = en(c[:, 0], c[:, 1]) @ FLIP.T / 100; x, z = q[:, 0], q[:, 1]; cr = x[:-1] * z[1:] - x[1:] * z[:-1]; A2 = cr.sum()
            if abs(A2) < 1e-9: continue
            CR.append([((x[:-1] + x[1:]) * cr).sum() / (3 * A2), ((z[:-1] + z[1:]) * cr).sum() / (3 * A2)]); AR.append(abs(A2) / 2 * abs(np.linalg.det(K[:2])))
        CR, AR = np.array(CR), np.array(AR); big = AR > .018; CR, AR = CR[big], AR[big]; gb = AJ > .015; tb = cKDTree(BJ[gb]); AB = AJ[gb]
        for rad in (.7, .35, .2, .12):
            Q = h(CR); S, V = [], []
            for q, c, a_ in zip(Q, CR, AR):
                k = [i for i in tb.query_ball_point(q, rad) if .72 < AB[i] / a_ < 1.38]
                if len(k) == 1: S.append(c); V.append(BJ[gb][k[0]] - q)
            S, V = np.array(S), np.array(V); tt = cKDTree(S); ok = []                       # fuera los que no van con sus vecinos
            for i in range(len(S)):
                v = V[tt.query(S[i], min(9, len(S)))[1]]; ok.append(np.hypot(*(V[i] - np.median(v, 0))) < .12)
            ok = np.array(ok); S, V = S[ok], V[ok]; pares = len(S)
            r2 = RBFInterpolator(S, V, kernel='thin_plate_spline', smoothing=3, degree=1); h = (lambda h0, r2: lambda Q: h0(Q) + r2(Q))(h, r2)
    W = lambda E: h(np.asarray(E, float) @ FLIP.T / 100); da = tr.query(f(P))[0]; dt = tr.query(h(P))[0]; m = den(f(P))
    return W, {'afin': Kf.round(4).tolist(), 'ini': res0.round(2).tolist(), 'mediana_afin': float(np.median(da[m])), 'mediana': float(np.median(dt[m])), 'p90': float(np.percentile(dt[m], 90)), 'pares': pares, 'marcas': np.hypot(*(h(A) - B).T).round(2).tolist()}
