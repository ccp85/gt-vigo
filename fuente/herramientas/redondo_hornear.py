# Rúa do Redondo (Navia, Samil) con detalle: hornea los datos de redondo.js (línea "const RDD=") y limpia samil_jardin.json.
# uso: python3 bouzas_raster.py '{"tris":"samil_tris.json","pre":"samil_","rect":[25.2,35.8,68.4,73.4]}'
#      python3 bouzas_hornear.py '{"zona":"samil","tris":"samil_tris.json","pre":"samil_","rect":[25.2,35.8,68.4,73.4],"out":RAIZ,"nave":0.12,"euca":0.3,
#              "prob":0.16,"bosque":0.04,"postes":0.6,"madera":0.55,"parras":0.12,"huerta":0.35,"tiposMuro":[1,1,1,3,3,0,2,2],"fuera":"(XX<25.35)"}'
#      python3 redondo_hornear.py redondo_osm.txt RAIZ samil_cls.npy redondo_datos.json
#   redondo_osm.txt: extracto de OSM (ver su cabecera); se ajusta a las calles del juego (afín por ICP, error mediano ~1 m).
#   RAIZ: carpeta con vigo_calles.json y samil_jardin.json; samil_cls.npy: clases del suelo de bouzas_raster.py con el mismo rect.
#   (samil_tris.json: mallas de la zona samil sacadas con bouzas_glbtris.mjs y recortadas al rect.)
# Referencias: Google Earth (ortofoto) y Street View de la calle (2013, 2022 y 2026); geometría propia.
# 1) Ancho real de la calzada a cada lado del eje (desde la máscara de clases: 7 = calzada).
# 2) Tendido de postes de la luz siguiendo la calle (de madera y de hormigón, cada ~30 m, del lado que tenga sitio),
#    con farola de brazo cada dos postes y los cables entre ellos.
# 3) Tapas de registro en el eje, contenedores en los cruces, hilera de cipreses del tramo de la avenida,
#    espejos convexos en las curvas cerradas, señal de 30, los ramales de hormigón hacia Gran Lar y, de OSM: la pista
#    de tierra, los portales, el ceda el paso del final y el grupo de árboles junto a la avenida.
# 4) samil_jardin.json: se quitan los postes del jardín pegados a la calle (para no duplicar el tendido).
import json, sys, os, numpy as np
OSM, RAIZ, CLS, OUT = sys.argv[1:5]
X0, X1, Z0, Z1 = 25.2, 35.8, 68.4, 73.4; RES = 50
C = np.load(CLS); H, W = C.shape
K = .0139  # 1 m en unidades
def cl(x, z):
    i = int((x - X0) * RES); j = int((z - Z0) * RES)
    return int(C[j, i]) if 0 <= i < W and 0 <= j < H else 0
calles = json.load(open(os.path.join(RAIZ, 'vigo_calles.json')))
PL = [p for n, t, P in calles if n == 'Rúa do Redondo' for p in P]
def dens(p, step):
    pts = [(p[i], p[i + 1]) for i in range(0, len(p), 2)]; out = []
    for a, b in zip(pts, pts[1:]):
        L = np.hypot(b[0] - a[0], b[1] - a[1]); k = max(1, int(L / step))
        out += [(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k) for j in range(k)]
    return out + [pts[-1]]
def suav(v, n=4):
    v = np.array(v, float); k = np.ones(2 * n + 1) / (2 * n + 1)
    return np.convolve(np.pad(v, n, mode='edge'), k, mode='valid')
# ---- OSM a coordenadas del juego
R,PO=[],[]
for l in open(OSM,encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    t=l.rstrip('\n').split('|')
    pt=lambda s:[tuple(map(float,q.split(','))) for q in s.split()]
    if t[0]=='R': R.append((t[1],t[2],pt(t[3])))
    else: PO.append((t[1],pt(t[2])[0]))
lat0,lon0=42.2063,-8.7725
ll=lambda p:((p[1]-lon0)*82500.,-(p[0]-lat0)*111200.)  # metros (x este, z sur)
def densP(pts,step):
    out=[]
    for a,b in zip(pts,pts[1:]):
        L=np.hypot(b[0]-a[0],b[1]-a[1]);k=max(1,int(L/step))
        out+=[(a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k) for j in range(k)]
    return out+[pts[-1]]
GS={}
for n,t,PP in calles:
    for p in PP:
        q=[(p[i],p[i+1]) for i in range(0,len(p),2)]
        if any(23<x<37 and 64<z<76 for x,z in q): GS.setdefault(n,[]).append(np.array(densP(q,.02)))
src,nm=[],[]
for n,ty,pts in R:
    if ty=='track': continue
    for p in densP([ll(q) for q in pts],5): src.append(p);nm.append(n)
src=np.array(src)
g=np.vstack(GS['Rúa do Redondo']);s_=np.array([p for p,n in zip(src,nm) if n=='Rúa do Redondo'])
A=np.array([[K,0,0],[0,K,0]]);A[:,2]=g.mean(0)-(s_*K).mean(0)
for it in range(40):
    X=src@A[:,:2].T+A[:,2];Y=[];D=[]
    for n,x in zip(nm,X):
        bd,bp=9e9,None
        for S in GS.get(n,[]):
            d=np.hypot(S[:,0]-x[0],S[:,1]-x[1]);j=d.argmin()
            if d[j]<bd: bd,bp=d[j],S[j]
        Y.append(bp if bp is not None else x);D.append(bd if bp is not None else 9)
    D=np.array(D);Y=np.array(Y);m=D<(max(.1,np.percentile(D,80)) if it>3 else 99)
    A=np.linalg.lstsq(np.c_[src[m],np.ones(m.sum())],Y[m],rcond=None)[0].T
print('ajuste OSM: error mediano %.3f u (%.1f m)'%(np.median(D),np.median(D)/K))
tf=lambda p:[round(float(v),4) for v in (A[:,:2]@np.array(ll(p))+A[:,2])]
rng = np.random.default_rng(1928)
CALLES, POSTES, CABLES, TAPAS, CONT, CIPR, ESP, SENAL, HORM = [], [], [], [], [], [], [], [], []
for ip, p in enumerate(PL):
    pts = dens(p, .02); n = len(pts)
    if n < 4: continue
    P = np.array(pts); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
    N = np.c_[-d[:, 1], d[:, 0]]  # normal izquierda
    # 1) ancho a cada lado: hasta que deja de ser calzada (máx. 6 m)
    wl, wr = [], []
    for q, nn in zip(P, N):
        r = []
        for s in (1, -1):
            w = .012
            for k in range(1, 60):
                t = k * .002
                if cl(q[0] + nn[0] * s * t, q[1] + nn[1] * s * t) != 7: w = max(.012, t - .002); break
            else: w = .03
            r.append(min(w, 6 * K))
        wl.append(r[0]); wr.append(r[1])
    wl, wr = suav(wl), suav(wr)
    CALLES.append([round(float(v), 4) for q, a, b in zip(P, wl, wr) for v in (q[0], q[1], a, b)])
    # 2) postes cada ~30 m (.42 u) por el lado con tierra o verde junto al borde; farola cada dos
    L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    lado = 1 if ip % 2 == 0 else -1; prev = None; k = 0
    for s0 in np.arange(.12, L[-1] - .05, .42):
        i = int(np.searchsorted(L, s0)); i = min(i, n - 1); q, nn = P[i], N[i]
        ok = None
        for s in (lado, -lado):
            w = (wl[i] if s > 0 else wr[i]) + .9 * K
            x, z = q[0] + nn[0] * s * w, q[1] + nn[1] * s * w
            if cl(x, z) in (1, 2, 6): ok = (x, z, s); break
        if ok is None: prev = None; continue
        x, z, s = ok; ang = float(np.arctan2(-nn[1] * s, -nn[0] * s))  # el brazo mira a la calle
        tipo = 0 if rng.random() < .65 else 1  # 0 madera, 1 hormigón
        POSTES.append([round(x, 4), round(z, 4), round(ang, 3), tipo, 1 if k % 2 == 0 else 0]); k += 1
        if prev is not None: CABLES.append([prev, len(POSTES) - 1])
        prev = len(POSTES) - 1
    # 3) tapas en el eje cada ~45 m
    for s0 in np.arange(.2, L[-1], .65):
        i = min(int(np.searchsorted(L, s0)), n - 1); q = P[i]
        if cl(q[0], q[1]) == 7: TAPAS.append([round(q[0], 4), round(q[1], 4), round(float(np.arctan2(d[i, 1], d[i, 0])), 3), int(rng.random() < .5)])
    # curvas cerradas: espejo convexo por fuera de la curva
    ang = np.unwrap(np.arctan2(d[:, 1], d[:, 0]))
    for i in range(12, n - 12, 6):
        da = ang[i + 10] - ang[i - 10]
        if abs(da) > 1.0 and not any(np.hypot(e[0] - P[i][0], e[1] - P[i][1]) < .5 for e in ESP):
            s = -1 if da > 0 else 1; w = (wl[i] if s > 0 else wr[i]) + .7 * K
            x, z = P[i][0] + N[i][0] * s * w, P[i][1] + N[i][1] * s * w
            if cl(x, z) in (1, 2, 6): ESP.append([round(x, 4), round(z, 4), round(float(np.arctan2(-N[i][1] * s, -N[i][0] * s)), 3)])
    # ramal estrecho de hormigón (el corto que sube hacia Gran Lar)
    # señal de 30 al entrar desde la avenida (el extremo más al oeste)
    if P[:, 0].min() < 25.8:
        i = int(np.argmin(P[:, 0])); j = min(n - 1, i + 8 if i == 0 else i - 8); q = P[j]; s = -1; w = wr[j] + .8 * K
        SENAL.append([round(q[0] + N[j][0] * s * w, 4), round(q[1] + N[j][1] * s * w, 4), round(float(np.arctan2(d[j, 1], d[j, 0])) + (np.pi if i == 0 else 0), 3)])
        # cipreses: hilera tras el muro de las primeras casas (Street View, n.º 97), ~120 m desde la avenida
        for s0 in np.arange(.05, 1.7, .045):
            ii = min(int(np.searchsorted(L, s0 if i == 0 else L[-1] - s0)), n - 1); q = P[ii]
            for s in (1, -1):
                w = (wl[ii] if s > 0 else wr[ii]) + 5.6 * K
                x, z = q[0] + N[ii][0] * s * w, q[1] + N[ii][1] * s * w
                if cl(x, z) in (1, 2) and rng.random() < .55: CIPR.append([round(x, 4), round(z, 4), round(float(.8 + rng.random() * .45), 2)])
# contenedores: en los dos cruces más anchos (donde se juntan tramos de Redondo o con Baixada a Samil)
ends = [(p[0], p[1]) for p in PL] + [(p[-2], p[-1]) for p in PL]
otros = [(pp[i], pp[i + 1]) for n_, t, P in calles if n_ != 'Rúa do Redondo' for pp in P for i in range(0, len(pp), 2)]
cand = []
for e in ends:
    dd = min(np.hypot(o[0] - e[0], o[1] - e[1]) for o in otros) if otros else 9
    cand.append((dd, e))
for dd, e in sorted(cand)[:2]:
    for a in np.linspace(0, 6.283, 24, endpoint=False):
        x, z = e[0] + np.cos(a) * .09, e[1] + np.sin(a) * .09
        if cl(x, z) in (1, 2, 6):
            ang = float(np.arctan2(e[1] - z, e[0] - x)); CONT.append([round(x, 4), round(z, 4), round(ang, 3)]); break
PISTA = [[tf(q) for q in pts] for n, ty, pts in R if ty == 'track']
PORT, CEDA, ARB = [], [], []
for k, p in PO:
    x, z = tf(p)
    if not (X0 < x < X1 and Z0 < z < Z1): continue
    if k == 'tree': ARB.append([x, z, round(float(.85 + rng.random() * .4), 2)])
    elif k == 'give_way': CEDA.append([x, z])
    elif k == 'gate':
        best = min(((np.hypot(a - x, b - z), a, b) for c in CALLES for a, b in zip(c[0::4], c[1::4])))
        PORT.append([x, z, round(float(np.arctan2(best[2] - z, best[1] - x)), 3)])
HORM = [i for i, c in enumerate(CALLES) if min(c[0::4]) > 29.5]
# piscinas (Q| en redondo_osm.txt, medidas en la ortofoto): al juego, y si la calle del juego (más ancha que la real) o una
# casa pisa la piscina con su borde, se aparta lo justo hacia el jardín
PISC = []
for l in open(OSM, encoding='utf8'):
    if not l.startswith('Q|'): continue
    _, forma, p, Lm, Wm, rot, extra = l.rstrip('\n').split('|')
    c = tf(tuple(map(float, p.split(',')))); r = np.radians(float(rot))
    dv = A[:, :2] @ np.array([np.cos(r), np.sin(r)]); ang = float(np.arctan2(dv[1], dv[0]))
    L, Wd = float(Lm) * K, float(Wm) * K; m2 = 2.2 * K; u = np.array([np.cos(ang), np.sin(ang)]); v = np.array([-u[1], u[0]])
    def malos(cx, cz):
        n = 0
        for a in np.linspace(-.5, .5, 9):
            for b in np.linspace(-.5, .5, 7):
                q = np.array([cx, cz]) + u * a * (L + m2) + v * b * (Wd + m2)
                if cl(q[0], q[1]) in (0, 6, 7, 8): n += 1
        return n
    best = (malos(*c), 0, c)
    for rr in np.arange(.01, .13, .01):
        for t in np.linspace(0, 6.283, 24, endpoint=False):
            q = (c[0] + np.cos(t) * rr, c[1] + np.sin(t) * rr); n = malos(*q)
            if (n, rr) < best[:2]: best = (n, rr, q)
        if best[0] == 0: break
    n, rr, q = best
    print('piscina', forma, 'movida %.1f m' % (rr / K), 'quedan', n, 'puntos fuera de jardín')
    PISC.append([forma, round(float(q[0]), 4), round(float(q[1]), 4), round(ang, 3), round(L, 4), round(Wd, 4), extra])
out = dict(calles=CALLES, postes=POSTES, cables=CABLES, tapas=TAPAS, cont=CONT, cipreses=CIPR, espejos=ESP, senal=SENAL, hormigon=HORM, pista=PISTA, portales=PORT, ceda=CEDA, arboles=ARB, piscinas=PISC)
open(OUT, 'w').write(json.dumps(out, separators=(',', ':')))
print({k: len(v) for k, v in out.items()})
# 4) postes del jardín pegados a la calle: fuera (y sus cables)
jf = os.path.join(RAIZ, 'samil_jardin.json'); J = json.load(open(jf))
seg = np.array([(a[0], a[1]) for c in CALLES for a in zip(c[0::4], c[1::4])])
keep = [i for i, p in enumerate(J['postes']) if np.hypot(seg[:, 0] - p[0], seg[:, 1] - p[1]).min() > .09]
mp = {o: i for i, o in enumerate(keep)}
n0 = len(J['postes']); J['postes'] = [J['postes'][i] for i in keep]
J['cables'] = [[mp[a], mp[b]] for a, b in J['cables'] if a in mp and b in mp]
# árboles y arbustos del jardín que caen en la pista de tierra, junto a los árboles de OSM o en los portales
pis = np.array([q for t in PISTA for q in densP([tuple(v) for v in t], .01)]) if PISTA else np.zeros((0, 2))
def enPisc(x, z):
    for f_, px, pz, a_, L_, W_, e_ in PISC:
        u_ = (np.cos(a_), np.sin(a_)); dx, dz = x - px, z - pz
        if abs(dx * u_[0] + dz * u_[1]) < L_ / 2 + 3.5 * K and abs(-dx * u_[1] + dz * u_[0]) < W_ / 2 + 3.5 * K: return True
    return False
lib = lambda x, z: not enPisc(x, z) and (not len(pis) or np.hypot(pis[:, 0] - x, pis[:, 1] - z).min() > .035) and all(np.hypot(a[0] - x, a[1] - z) > .05 for a in ARB + PORT + CIPR)
# muros y sebes entre parcelas que cruzan una piscina: se cortan
for k in ('muros', 'lindes'):
    nuevo = []
    for w in J[k]:
        t0 = w[0]; pts = [w[i:i + 3] for i in range(1, len(w), 3)]
        if not any(enPisc(p[0], p[1]) for p in pts) and not any(enPisc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(pts, pts[1:])):
            nuevo.append(w); continue
        d_ = []
        for a, b in zip(pts, pts[1:]):
            n_ = max(1, int(np.hypot(b[0] - a[0], b[1] - a[1]) / .01))
            d_ += [[a[j] + (b[j] - a[j]) * i / n_ for j in range(3)] for i in range(n_)]
        d_.append(pts[-1]); run = []
        for p in d_ + [None]:
            if p is not None and not enPisc(p[0], p[1]): run.append([round(v, 4) for v in p]); continue
            if len(run) >= 2: nuevo.append([t0] + [v for q in run for v in q])
            run = []
    print(k, len(J[k]), '->', len(nuevo)); J[k] = nuevo
for k in ('arboles', 'palmeras', 'arbustos', 'parras'):
    n1 = len(J[k]); J[k] = [a for a in J[k] if lib(a[0], a[1])]; print(k, n1, '->', len(J[k]))
open(jf, 'w').write(json.dumps(J, separators=(',', ':')))
print('postes del jardín', n0, '->', len(J['postes']))
