# Matamá con detalle: hornea los datos de matama.js (línea "const MTD=") y limpia sur_jardin.json.
# uso: python3 bouzas_raster.py '{"tris":"sur_tris.json","pre":"sur_","rect":[61.5,83.5,65.5,80.2]}'   (tris: tierra,verde,verde_paseo,aceras,calzada,edificios,piezas,agua)
#      python3 matama_hornear.py --cls matama_osm.txt RAIZ sur_cls.npy        (el cementerio deja de ser un edificio)
#      python3 bouzas_hornear.py '{"zona":"sur","tris":"sur_tris.json","pre":"sur_","rect":[61.5,83.5,65.5,80.2],"out":RAIZ,"nave":0.12,"euca":0.45,
#              "prob":0.15,"bosque":0.05,"postes":0.55,"madera":0.35,"parras":0.12,"huerta":0.4,"tiposMuro":[0,0,0,0,0,1,2,3],"fuera":"(ZZ<68.3)|((XX<66.8)&(ZZ<69.2))"}'
#      python3 matama_hornear.py matama_osm.txt RAIZ sur_cls.npy matama_datos.json
#   matama_osm.txt: extracto de OSM (ver su cabecera); RAIZ: carpeta con vigo_calles.json y sur_jardin.json;
#   sur_cls.npy: clases del suelo de bouzas_raster.py con rect [61.5,83.5,65.5,80.2] (el mismo del jardín de Matamá).
# 1) Ajuste afín de OSM a las calles del juego: las líneas R| son calles con nombre que también están en vigo_calles.json;
#    ICP sobre los puntos de cada calle contra la calle del juego del mismo nombre (error medio ~5 m).
# 2) Iglesia, adro y muros, cementerio, colegio (pistas, parque, aparcamiento), Camiño Real, capilla y praza de San Amaro,
#    sendas, paradas de bus, fuentes, petroglifo y castro: a coordenadas del juego.
# 3) Hórreos: en la tierra de las parcelas, pegados a las casas, lejos de árboles, calles y del centro con monumentos.
# 4) sur_jardin.json: se quitan árboles, muros, arbustos, parras y postes que caen en el adro, el cementerio, el colegio
#    y la praza (repetible: si se vuelve a hornear el jardín hay que volver a pasar este script).
import json, sys, os, numpy as np
from scipy import ndimage as ndi
PARCHE = sys.argv[1] == '--cls'
if PARCHE: sys.argv.pop(1)
OSM, RAIZ, CLS, OUT = (sys.argv[1:5] + [None])[:4]
R, W, P = [], [], []
for l in open(OSM, encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    t = l.rstrip('\n').split('|')
    pt = lambda s: [tuple(map(float, q.split(','))) for q in s.split()]
    if t[0] == 'R': R.append((t[1], pt(t[2])))
    elif t[0] == 'W': W.append((t[1], pt(t[2])))
    elif t[0] == 'P': P.append((t[1], t[2], pt(t[3])[0]))
# ---- 1) ajuste
calles = json.load(open(os.path.join(RAIZ, 'vigo_calles.json')))
def dens(pts, step):
    out = []
    for a, b in zip(pts, pts[1:]):
        L = np.hypot(b[0] - a[0], b[1] - a[1]); k = max(1, int(L / step))
        out += [(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k) for j in range(k)]
    return out + [pts[-1]]
GS = {}
for n, t, PP in calles:
    for p in PP: GS.setdefault(n, []).append(np.array(dens([(p[i], p[i + 1]) for i in range(0, len(p), 2)], .03)))
src, nm = [], []
for n, pts in R:
    for p in dens(pts, .1): src.append(p); nm.append(n)
src = np.array(src); A = np.array([[1, 0, 0], [0, 1, -6.9]], float)
for it in range(30):
    X = src @ A[:, :2].T + A[:, 2]; Y = []; D = []
    for n, x in zip(nm, X):
        bd, bp = 9e9, None
        for S in GS.get(n, []):
            d = np.hypot(S[:, 0] - x[0], S[:, 1] - x[1]); j = d.argmin()
            if d[j] < bd: bd, bp = d[j], S[j]
        Y.append(bp); D.append(bd)
    D = np.array(D); Y = np.array(Y); m = D < (max(.3, np.percentile(D, 80)) if it > 3 else 99)
    A = np.linalg.lstsq(np.c_[src[m], np.ones(m.sum())], Y[m], rcond=None)[0].T
print('ajuste: error mediano %.3f u, medio %.3f u' % (np.median(D), D.mean()))
tf = lambda p: (round(A[0, 0] * p[0] + A[0, 1] * p[1] + A[0, 2], 4), round(A[1, 0] * p[0] + A[1, 1] * p[1] + A[1, 2], 4))
F = {}
for n, pts in W: F.setdefault(n, []).append([tf(p) for p in pts])
def inside(Q, x, z):
    c = False; j = len(Q) - 1
    for i in range(len(Q)):
        xi, zi = Q[i]; xj, zj = Q[j]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: c = not c
        j = i
    return c
# ---- 2) iglesia: rectángulo orientado (nave) y sacristía; la fachada mira al lado del adro con más sitio
ig = np.array(F['iglesia'][0][:-1]); c = ig.mean(0); u, s, vt = np.linalg.svd(ig - c); ax = vt[0]; nx = np.array([-ax[1], ax[0]])
a_ = (ig - c) @ ax; b_ = (ig - c) @ nx
adro = np.array(F['adro'][0]); ad = adro - c
fr = 1 if ((ad @ ax) > a_.max()).sum() >= ((ad @ ax) < a_.min()).sum() else -1   # la fachada mira hacia +ax o -ax
if fr < 0: ax, nx, a_, b_ = -ax, -nx, -a_, -b_
iglesia = dict(c=[round(float(v), 4) for v in c], ax=[round(float(v), 5) for v in ax], a0=round(float(a_.min()), 4), a1=round(float(a_.max()), 4),
               b0=round(float(b_.min()), 4), b1=round(float(b_.max()), 4))
# la sacristía es la esquina del polígono que sobresale: lado (b) con más área cerca del ábside
lado = 1 if (b_[a_ < a_.min() + (a_.max() - a_.min()) * .35] > (b_.max() + b_.min()) / 2).mean() > .5 else -1
iglesia['sac'] = lado
cx = lambda Q: [round(float(np.mean([q[0] for q in Q])), 4), round(float(np.mean([q[1] for q in Q])), 4)]
# capilla de San Amaro: rectángulo orientado; la puerta mira a la praza
ca = np.array(F['capela'][0][:-1]); cc = ca.mean(0); _, _, v2 = np.linalg.svd(ca - cc); ax2 = v2[0]; n2 = np.array([-ax2[1], ax2[0]])
pz = np.array(cx(F['praza'][0]))
if (pz - cc) @ ax2 < 0: ax2, n2 = -ax2, -n2
a2 = (ca - cc) @ ax2; b2 = (ca - cc) @ n2
capela = dict(c=[round(float(v), 4) for v in cc], ax=[round(float(v), 5) for v in ax2], L=round(float(a2.max() - a2.min()), 4), W=round(float(b2.max() - b2.min()), 4))
pistas = []
for k, tipo in (('basket', 'b'), ('futbol', 'f')):
    for Q in F.get(k, []):
        q = np.array(Q[:-1]); cq = q.mean(0); _, _, v3 = np.linalg.svd(q - cq); a3 = v3[0]; n3 = np.array([-a3[1], a3[0]])
        pistas.append(dict(t=tipo, c=[round(float(v), 4) for v in cq], ax=[round(float(v), 5) for v in a3],
                           L=round(float(np.ptp((q - cq) @ a3)), 4), W=round(float(np.ptp((q - cq) @ n3)), 4)))
# sendas: solo las que no van pegadas a una calle (las aceras ya están)
C = np.load(CLS); X0, X1, Z0, Z1, RES = 61.5, 83.5, 65.5, 80.2, 50
Hh, Ww = C.shape
def cls(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return int(C[j, i]) if 0 <= i < Ww and 0 <= j < Hh else 0
dS = ndi.distance_transform_edt(~np.isin(C, [6, 7])) / RES
dB = ndi.distance_transform_edt(C != 8) / RES
def dist(arr, x, z):
    i = int(np.clip((x - X0) * RES, 0, Ww - 1)); j = int(np.clip((z - Z0) * RES, 0, Hh - 1)); return float(arr[j, i])
sendas = []
for Q in F.get('senda', []):
    cur = []
    for p in dens(Q, .01):
        if dist(dS, *p) > .012: cur.append([round(p[0], 4), round(p[1], 4)])
        else:
            if len(cur) > 3: sendas.append(cur[::2] + [cur[-1]])
            cur = []
    if len(cur) > 3: sendas.append(cur[::2] + [cur[-1]])
D = dict(iglesia=iglesia, adro=F['adro'][0], muros=F['muro'], cemiterio=F['cemiterio'][0], colexio=F['colexio'][0], edcol=F['ed_colexio'],
         cesped=F.get('cesped', []), pistas=pistas, xogos=F['xogos'][0], aparca=F['aparca'], camreal=F['camreal'], escaleira=F['escaleira'][0],
         capela=capela, praza=F['praza'][0], sendas=sendas,
         bus=[[*tf(p), n] for k, n, p in P if k == 'bus'], fontes=[list(tf(p)) for k, n, p in P if k == 'fonte'],
         petroglifo=list(tf([p for k, n, p in P if k == 'petroglifo'][0])), castro=list(tf([p for k, n, p in P if k == 'castro'][0])))
# ---- 0) con --cls: el cementerio sale en el catastro como un edificio grande, y el jardín le pondría alrededor un patio
#    solado de nave; antes de bouzas_hornear.py se pasa a tierra (y después se vuelve a correr este script sin --cls)
if PARCHE:
    C0 = np.load(CLS); X0_, Z0_, RES_ = 61.5, 65.5, 50; n = 0
    Q = D['cemiterio']; xs = [q[0] for q in Q]; zs = [q[1] for q in Q]
    for j in range(int((min(zs) - Z0_) * RES_) - 2, int((max(zs) - Z0_) * RES_) + 3):
        for i in range(int((min(xs) - X0_) * RES_) - 2, int((max(xs) - X0_) * RES_) + 3):
            if 0 <= j < C0.shape[0] and 0 <= i < C0.shape[1] and C0[j, i] == 8 and inside(Q, X0_ + (i + .5) / RES_, Z0_ + (j + .5) / RES_): C0[j, i] = 1; n += 1
    np.save(CLS, C0); print('cementerio a tierra:', n, 'px'); sys.exit(0)
# ---- 4) huecos: polígonos donde no puede haber detalle de parcela
def crece(Q, r):
    q = np.array(Q); cq = q.mean(0); return [tuple(cq + (p - cq) * (1 + r / max(1e-6, np.hypot(*(p - cq))))) for p in q]
HUE = [crece(D['adro'], .01), crece(D['cemiterio'], .015), crece(D['colexio'], .01), crece(D['praza'], .01), crece(D['xogos'], .01)] + \
      [crece(Q, .01) for Q in F['aparca']] + [crece(Q, .01) for Q in F['iglesia']]
for p in pistas:
    a = np.array(p['ax']); n = np.array([-a[1], a[0]]); cq = np.array(p['c']); L, Wd = p['L'] / 2 + .012, p['W'] / 2 + .012
    HUE.append([tuple(cq + a * su * L + n * sv * Wd) for su, sv in ((1, 1), (1, -1), (-1, -1), (-1, 1))])
hueco = lambda x, z: any(inside(Q, x, z) for Q in HUE)
# ---- 3) hórreos
J = json.load(open(os.path.join(RAIZ, 'sur_jardin.json')))
ARB = np.array([[a[0], a[1]] for a in J['arboles']] + [[a[0], a[1]] for a in J['arbustos']] + [[a[0], a[1]] for a in J['parras']]) if J['arboles'] else np.zeros((0, 2))
rng = np.random.default_rng(1904)   # 1904: Matamá pasa a Vigo
gy_, gx_ = np.gradient(ndi.gaussian_filter(dB, 1.5))
cand = np.argwhere((C == 1) & (dB > .03) & (dB < .09) & (dS > .045))
rng.shuffle(cand)
hor = []
for j, i in cand:
    x = X0 + (i + .5) / RES; z = Z0 + (j + .5) / RES
    if not (63.5 < x < 81.5 and 69.0 < z < 79.8) or hueco(x, z): continue
    if (z < 69.2 and x < 69): continue
    if hor and min(np.hypot(h[0] - x, h[1] - z) for h in hor) < .45: continue
    if len(ARB) and np.min(np.hypot(ARB[:, 0] - x, ARB[:, 1] - z)) < .025: continue
    if any(cls(x + dx, z + dz) != 1 for dx, dz in ((.02, 0), (-.02, 0), (0, .02), (0, -.02), (.014, .014), (-.014, -.014))): continue
    ang = float(np.arctan2(gy_[j, i], gx_[j, i])) + np.pi / 2   # paralelo a la casa más cercana
    hor.append((round(x, 4), round(z, 4), round(ang, 3), int(rng.integers(0, 3))))
    if len(hor) >= 34: break
D['horreos'] = hor
print('hórreos', len(hor), 'sendas', len(sendas), 'pistas', len(pistas))
# limpia el jardín
n0 = {k: len(J[k]) for k in ('arboles', 'arbustos', 'palmeras', 'parras', 'postes', 'muros', 'lindes')}
J['arboles'] = [a for a in J['arboles'] if not hueco(a[0], a[1])]
J['arbustos'] = [a for a in J['arbustos'] if not hueco(a[0], a[1])]
J['palmeras'] = [a for a in J['palmeras'] if not hueco(a[0], a[1])]
J['parras'] = [a for a in J['parras'] if not hueco(a[0], a[1])]
okp = [not hueco(a[0], a[1]) for a in J['postes']]
idx = {}; k = 0
for i, o in enumerate(okp):
    if o: idx[i] = k; k += 1
J['postes'] = [a for a, o in zip(J['postes'], okp) if o]
J['cables'] = [[idx[a], idx[b]] for a, b in J['cables'] if a in idx and b in idx]
def cortaL(L):   # [tipo, x,z,y, x,z,y, ...] -> tramos fuera de los huecos
    out, cur = [], []
    for i in range(1, len(L), 3):
        p = L[i:i + 3]
        if hueco(p[0], p[1]):
            if len(cur) >= 6: out.append([L[0]] + cur)
            cur = []
        else: cur += p
    if len(cur) >= 6: out.append([L[0]] + cur)
    return out
J['muros'] = [q for L in J['muros'] for q in cortaL(L)]
J['lindes'] = [q for L in J['lindes'] for q in cortaL(L)]
print('jardín:', {k: (n0[k], len(J[k])) for k in n0})
open(os.path.join(RAIZ, 'sur_jardin.json'), 'w').write(json.dumps(J, separators=(',', ':')))
open(OUT, 'w').write(json.dumps(D, separators=(',', ':'), ensure_ascii=False))
print('bytes', os.path.getsize(OUT))
