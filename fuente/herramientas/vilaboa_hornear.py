# Vilaboa (orilla oeste de la ensenada de San Simón, zona 'rande') con detalle: hornea vilaboa_datos.json para vilaboa.js.
# uso: python3 vilaboa_hornear.py rande_tris.json vilaboa_parcelas.json vilaboa_datos.json
#   rande_tris.json: mallas de la zona 'rande' (rande_glb_1.png desempaquetado) con bouzas_glbtris.mjs
#     (tierra,verde,verde_paseo,aceras,calzada,edificios).
#   vilaboa_parcelas.json: salida de hueco1_hornear.py con '{"rect":[128,155,-74,-38],"anchoMax":0.2,"fuera":[[140,152,-47,-36]]}'
#     (muros, postes, cruceiros y hórreos de la orilla de Vilaboa, sin la autopista ni la cabeza del puente).
# Iglesias: coordenadas reales (Wikidata y fichas de turismo) pasadas al mapa con un ajuste afín por tres puntos de la propia
# zona: el centro del Ponte de Rande, el porto de Santo Adrán de Cobres (sus pantaláns) y la illa de San Simón. En esta zona el
# mapa está más apretado que en Vigo (~0,006 u/m), así que el ajuste se hace aquí y no con el de Vigo. Cada iglesia se encaja en
# el hueco de tierra libre más cercano a su punto, con la fachada hacia la calle más próxima.
import json, sys, numpy as np
from PIL import Image, ImageDraw
TRIS, PARC, OUT = sys.argv[1:4]
G = [((42.28808, -8.66051), (145.68, -39.18)), ((42.30192, -8.65581), (146.7, -49.4)), ((42.30792, -8.62875), (159.96, -52.67))]
A = np.array([[lo, la, 1] for (la, lo), _ in G]); gx = np.linalg.solve(A, [p[0] for _, p in G]); gz = np.linalg.solve(A, [p[1] for _, p in G])
geo = lambda la, lo: np.array([gx @ [lo, la, 1], gz @ [lo, la, 1]])
X0, X1, Z0, Z1, RES, K = 128, 156, -76, -36, 50, .0139
T = json.load(open(TRIS)); W, H = int((X1 - X0) * RES), int((Z1 - Z0) * RES)
cls = Image.new('L', (W, H), 0); d = ImageDraw.Draw(cls)
for nm, k in [('tierra', 1), ('verde', 2), ('verde_paseo', 2), ('aceras', 6), ('calzada', 7)]:
    t = T.get(nm, [])
    for i in range(0, len(t), 9):
        q = [((t[i + j * 3] - X0) * RES, (t[i + j * 3 + 2] - Z0) * RES) for j in range(3)]
        if all(-9 < a < W + 9 and -9 < b < H + 9 for a, b in q): d.polygon(q, fill=k)
t = T['edificios']
for i in range(0, len(t), 9):
    v = np.array(t[i:i + 9]).reshape(3, 3); n = np.cross(v[1] - v[0], v[2] - v[0])
    if np.linalg.norm(n) < 1e-12 or abs(n[1]) / np.linalg.norm(n) < .7: continue
    q = [((p[0] - X0) * RES, (p[2] - Z0) * RES) for p in v]
    if all(-9 < a < W + 9 and -9 < b < H + 9 for a, b in q): d.polygon(q, fill=8)
C = np.array(cls)
def cl(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return int(C[j, i]) if 0 <= i < W and 0 <= j < H else 0
def sitio(p0, L, Wd, marg):
    best = None
    for r in np.arange(0, 2.4, .03):
        for a in np.linspace(0, 6.283, max(1, int(r / .03) * 4 + 1), endpoint=False):
            c = p0 + r * np.array([np.cos(a), np.sin(a)])
            for ang in np.radians(np.arange(0, 180, 15)):
                ax = np.array([np.cos(ang), np.sin(ang)]); nv = np.array([-ax[1], ax[0]]); ok = True
                for u in np.linspace(-L / 2 - marg, L / 2 + marg, 9):
                    for v in np.linspace(-Wd / 2 - marg, Wd / 2 + marg, 5):
                        if cl(*(c + ax * u + nv * v)) not in (1, 2): ok = False; break
                    if not ok: break
                if ok:
                    # calle más cercana: la fachada mira hacia ella
                    best_r = None
                    for rr in np.arange(.02, .8, .01):
                        for s in (1, -1):
                            if cl(*(c + ax * s * (L / 2 + rr))) == 7: best_r = s; break
                        if best_r: break
                    ax = ax * (best_r or 1)
                    return dict(c=[round(float(c[0]), 4), round(float(c[1]), 4)], ax=[round(float(ax[0]), 4), round(float(ax[1]), 4)], L=round(L, 4), W=round(Wd, 4), dist=round(float(r), 3))
    return None
OUTD = json.load(open(PARC))
IG = {}
for clave, (la, lo), L, Wd in [('santoadran', (42.30349, -8.65810), 19 * K, 10 * K), ('santacristina', (42.330652, -8.646996), 22 * K, 11 * K)]:
    p = geo(la, lo); s = sitio(p, L, Wd, 7 * K) or sitio(p, L, Wd, 3 * K); print(clave, np.round(p, 2), s); IG[clave] = s
OUTD['iglesias'] = IG
json.dump(OUTD, open(OUT, 'w'), separators=(',', ':'))
