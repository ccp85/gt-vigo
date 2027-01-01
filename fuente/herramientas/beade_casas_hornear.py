# Beade: las casas que faltaban (beade_casas.json) y su mascara para beade_hornear.py. Hermano de beade_casas_hornear.py.
# Huellas del Instituto Geografico Nacional (CC BY 4.0) y OpenStreetMap ((c) colaboradores, ODbL), via Overture Maps, con sus plantas; el tejado sale del
# color de la ortofoto.  uso: python3 beade_casas_hornear.py DIR RAIZ
#  DIR: lo de beade_hornear.py, mas ov_building.json ([{src,num_floors,height,g:[[[lon,lat],...]]}] de Overture, caja -8.727,42.1685,-8.679,42.212)
#  y orto_real.jpg con orto_b.json (PNOA del IGN sin deformar y su caja lon/lat; solo para el color de cada tejado)
import sys,os,json,math,collections,pickle
import numpy as np,cv2
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Polygon,Point
from scipy import ndimage as ndi
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/beade_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
MX=111320*math.cos(math.radians(A['lat0']));MZ=111195
Wj=lambda ll:f((lambda q:np.c_[(q[:,0]-A['lon0'])*MX,-(q[:,1]-A['lat0'])*MZ]*.0139)(np.asarray(ll,float).reshape(-1,2)))
X0,Z0,X1,Z1=91.5,55.5,111.5,71.5;R=200;W,H=int((X1-X0)*R),int((Z1-Z0)*R);r4=lambda v:round(float(v),4)
T={k:np.array(v).reshape(-1,3,3) for k,v in json.load(open(DT+'/bed_tris.json')).items()}
def masc(ns):
    m=np.zeros((H,W),np.uint8)
    for n in ns:
        for t in T.get(n,[]):cv2.fillPoly(m,[np.int32((t[:,[0,2]]-[X0,Z0])*R*16)],1,8,4)
    return m
CAL=masc(['calzada']);AGU=masc(['agua_0001']);SUE=masc(['tierra','verde','verde_paseo','aceras','calzada']);AGU=(AGU>0)&(SUE==0);VIE=masc(['edificios'])
# alturas del suelo
G=np.full((H//2,W//2),np.nan,np.float32);r2=R/2
for n in('tierra','verde','verde_paseo','aceras'):
    for q in T.get(n,[]):
        px=(q[:,0]-X0)*r2;pz=(q[:,2]-Z0)*r2;i0,i1=max(0,int(px.min())),min(W//2-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H//2-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
at=lambda x,z:float(G[min(H//2-1,max(0,int((z-Z0)*r2))),min(W//2-1,max(0,int((x-X0)*r2)))])
# solares de los singulares (sardoma.js): sin casas
D=json.load(open(os.path.join(RAIZ,'beade_detalle.json')));SOL=[Polygon(np.array(q).reshape(-1,2)) for q in D['sol']+[D['atrio'],D['cem'],D['praza']]]
SOL+=[Polygon(Wj(o['p'])) for o in json.load(open(DT+'/osm.json')) if o['id'] in('w240806130','w240806131')]+[Point(103.47,62.31).buffer(.10),Point(103.37,62.33).buffer(.12),Point(103.20,62.36).buffer(.08),Point(103.07,62.14).buffer(.05)]
SOL=[q.buffer(0) for q in SOL]
# ---- corredor de la Estrada de Miraflores y su praza: allí los bloques viejos (torcidos y a medias) se quitan y van todas las casas de verdad
O={o['id']:o for o in json.load(open(DT+'/osm.json'))}
from shapely.geometry import LineString
# la calle principal: Estrada da Venda, Ramiro Pascual y Coutada; ahi los bloques viejos (torcidos) se quitan y van las casas de verdad
from shapely.ops import unary_union
CO_=[w for w in O.values() if w['id'][0]=='w' and w['t'].get('highway') in('tertiary','secondary','residential','unclassified') and w['t'].get('name') in('Rúa de Ramiro Pascual','Estrada A Coutada-Beade') and len(w['p'])>1]
COR=unary_union([LineString(Wj(w['p'])).buffer(.27) for w in CO_])
nc,lab,st,ce=cv2.connectedComponentsWithStats(VIE);VQ=np.zeros((H,W),bool);VPOL=[]
for k in range(1,nc):
    if st[k][4]<20:continue
    if COR.contains(Point(X0+ce[k][0]/R,Z0+ce[k][1]/R)) and not any(q.contains(Point(X0+ce[k][0]/R,Z0+ce[k][1]/R)) for q in SOL):
        m=(lab==k).astype(np.uint8);VQ|=m>0;cs,_=cv2.findContours(cv2.dilate(m,np.ones((7,7),np.uint8)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        for c in cs:
            c=cv2.approxPolyDP(c,1.2,True).reshape(-1,2)
            if len(c)>2:VPOL.append([r4(v) for q in c for v in(X0+(q[0]+.5)/R,Z0+(q[1]+.5)/R)])
VIE[VQ]=0;print('bloques viejos que se quitan en el corredor',len(VPOL))
# fichas de la calle (SRD_FI en sardoma.js), por el punto de la casa: [ficha, lon, lat] sacado de Street View (mayo y julio de 2026)
FIC=json.load(open(AQ+'/beade_fichas.json'))
# ---- color del tejado en la ortofoto
OR=cv2.imread(DT+'/orto_real.jpg');bb=json.load(open(DT+'/orto_b.json'));OH,OW=OR.shape[:2]
def color(ll):
    q=np.array(ll,float);c=np.c_[(q[:,0]-bb[0])/(bb[2]-bb[0])*OW,(bb[3]-q[:,1])/(bb[3]-bb[1])*OH];g=Polygon(c).buffer(0);e=g.buffer(-3);g=g if e.is_empty else e;g=max(getattr(g,'geoms',[g]),key=lambda p:p.area)
    c=np.array(g.exterior.coords);i0,j0=np.floor(c.min(0)).astype(int);i1,j1=np.ceil(c.max(0)).astype(int)+1
    if i0<0 or j0<0 or i1>OW or j1>OH:return None
    m=np.zeros((j1-j0,i1-i0),np.uint8);cv2.fillPoly(m,[np.int32(c-[i0,j0])],1);q=OR[j0:j1,i0:i1][m>0].astype(float)
    if len(q)<6:return None
    q=q[q.sum(1)>=np.percentile(q.sum(1),40)];return np.median(q,0)[::-1]
ED=json.load(open(DT+'/ov_building.json'));OCU=np.zeros((H,W),np.uint8);OUT=[];qu=collections.Counter();rng=np.random.default_rng(1917);IDS=[];FHE=set()
pr={'Insti':0,'OpenS':1,'Micro':2};L=[(e,r) for e in ED for r in e['g']]
def area(r):q=np.array(r);return Polygon(np.c_[q[:,0]*MX,q[:,1]*MZ]).buffer(0).area
L=sorted(((e,r,area(r)) for e,r in L),key=lambda t:(pr.get(t[0]['src'][:5],2),-t[2]))
for e,r,am in L:
    if not 16<am<9000:qu['tamaño']+=1;continue
    P=Wj(r);c=P.mean(0)
    if not(X0+.35<c[0]<X1-.35 and 56.14<c[1]<Z1-.35):continue
    g=Polygon(P).buffer(0)
    if g.geom_type!='Polygon':g=max(g.geoms,key=lambda q:q.area)
    g=g.simplify(.0035);P=np.array(g.exterior.coords)[:-1]
    if g.is_empty or len(P)<3:continue
    if any(q.intersects(g) and q.intersection(g).area>.15*g.area for q in SOL):qu['singular']+=1;continue
    def mide(P):
        m=np.zeros((H,W),np.uint8) if 0 else None;a=np.floor((P.min(0)-[X0,Z0])*R).astype(int)-1;b=np.ceil((P.max(0)-[X0,Z0])*R).astype(int)+2
        if (a<0).any() or b[0]>W or b[1]>H:return 1,1,1,1,None
        m=np.zeros((b[1]-a[1],b[0]-a[0]),np.uint8);cv2.fillPoly(m,[np.int32(((P-[X0,Z0])*R-a)*16)],1,8,4);m=m>0;n=max(1,m.sum());s=(slice(a[1],b[1]),slice(a[0],b[0]))
        return (CAL[s]>0)[m].mean(),(OCU[s]>0)[m].mean(),(VIE[s]>0)[m].mean(),AGU[s][m].mean(),(s,m)
    ca,oc,vi,ag,sm=mide(P)
    if (c[0]>106.2 and c[1]>66.9) or (c[0]>109.6 and c[1]>64.6) or (c[0]>102.6 and c[1]>69.3) or (c[0]<94.7 and c[1]>69.8):qu['esquina']+=1;continue
    if oc>.25:qu['repetida']+=1;continue
    if vi>.30:qu['ya está']+=1;continue
    if ag>.35:qu['río']+=1;continue
    d=0
    if ca>.0 or vi>.03 or ag>.02:            # se arrima hacia dentro si pisa la calzada, otra casa o el río
        best=(ca*3+oc+vi+ag,0,0)
        for rr in(.01,.02,.03,.045,.06,.075,.09)+((.11,.13) if COR.contains(Point(*c)) else ()):
            for q in np.arange(0,6.28,.52):
                v=[rr*math.cos(q),rr*math.sin(q)];a=mide(P+v);s_=a[0]*3+a[1]+a[2]+a[3]+rr*1.5
                if s_<best[0]-1e-6:best=(s_,*v)
        P=P+best[1:];ca,oc,vi,ag,sm=mide(P);d=math.hypot(*best[1:])
    if (ca>.10 or oc+vi>.30) and COR.contains(Point(*c)):     # en la calle, si no cabe entera (la calzada del juego es más ancha), se encoge un poco
        ba=None;c0=P.mean(0)
        for es in(.92,.84,.76,.68):
            for rr in(0,.02,.04,.06,.08,.10,.12):
                for q in np.arange(0,6.28,.52) if rr else (0,):
                    P2=c0+(P-c0)*es+[rr*math.cos(q),rr*math.sin(q)];a=mide(P2)
                    if a[4] is not None and a[0]<.05 and a[1]+a[2]<.2 and a[3]<.1:
                        k_=(a[0]*3+a[1]+a[2]+rr)
                        if ba is None or k_<ba[0]:ba=(k_,P2)
            if ba:break
        if ba:P=ba[1];ca,oc,vi,ag,sm=mide(P);qu['encogida']+=1
    if ca>(.10 if COR.contains(Point(*c)) else .06) or oc+vi>.30 or sm is None:qu['no cabe']+=1;continue
    col=color(r);nf=e.get('num_floors') or (max(1,round(e['height']/3)) if e.get('height') else 0);sup=0 if nf else 1
    if not nf:nf=1 if am<48 or am>600 else 2
    if nf==1 and 70<am<380 and e['src'][:5]=='Insti' and rng.random()<.45:nf=2     # muchas del IGN no cuentan el bajo cubierta
    nf=min(int(nf),11);R_,G_,B_=col if col is not None else (170,120,100)
    teja=(R_-B_>11 and R_-G_>4) or (45<am<420 and R_-B_>3 and (R_+G_+B_)/3<188);piz=not teja and B_>=R_-2 and (R_+G_+B_)/3<128 and am>45
    tj=(3 if am>700 else 1) if teja else 2 if piz else 0 if (am<500 or nf>3) else 3       # 0 azotea, 1 teja, 2 pizarra, 3 chapa
    if Polygon(P).exterior.is_ccw:P=P[::-1]
    ys=[at(*q) for q in P];s,m=sm;OCU[s][m]=1;cg=Polygon(P).centroid
    fi='';mll=np.mean(r,0);gr_=Polygon(r).buffer(0)
    for k_,lo,la in FIC:
        if gr_.contains(Point(lo,la)):fi=k_;FHE.add((k_,round(lo,7)));break
    # tejado a faldones: la cubierta metida hacia dentro (si la planta es un cuadrilátero, la cumbrera la pone sardoma.js)
    tej=[];w_=0
    if tj in(1,2) and len(P)!=4:
        q=Polygon(P).minimum_rotated_rectangle.exterior.coords;mx=min(.055,.45*min(np.hypot(*(np.array(q[1])-q[0])),np.hypot(*(np.array(q[2])-q[1]))))
        for k_ in(1,.75,.5,.32):
            w_=mx*k_
            if w_<.006:break
            ins=Polygon(P).buffer(-w_,join_style=2,mitre_limit=3.)
            if ins.is_empty or ins.geom_type!='Polygon' or len(ins.exterior.coords)-1!=len(P):continue
            Q=np.array(ins.exterior.coords)[:-1]
            if Polygon(Q).exterior.is_ccw:Q=Q[::-1]
            Q=np.roll(Q,-int(np.argmin(np.hypot(*(Q-P[0]).T))),axis=0)
            if np.hypot(*(Q-P).T).max()<3*w_:tej=[r4(v) for v in Q.ravel()];break
    OUT.append([int(nf),tj,r4(min(ys)),r4(max(ys)),int(R_),int(G_),int(B_),round(am),[r4(v) for v in P.ravel()],tej,r4(w_),fi]);IDS.append([cg.x,cg.y,np.mean(r,0).tolist(),d])
print('casas nuevas',len(OUT),dict(qu),'plantas',collections.Counter(o[0] for o in OUT),'tejados',collections.Counter(o[1] for o in OUT),'movidas',sum(i[3]>0 for i in IDS),'vértices',sum(len(o[8])//2 for o in OUT))
print('fichas puestas',len(FHE),'de',len(FIC),'faltan',[k[0] for k in FIC if (k[0],round(k[1],7)) not in FHE])
np.save(DT+'/bed_casas.npy',OCU);np.save(DT+'/bed_viejas.npy',cv2.dilate(VQ.astype(np.uint8),np.ones((7,7),np.uint8)));pickle.dump(IDS,open(DT+'/bed_casas.pkl','wb'))
s=json.dumps({'v':1,'ed':OUT,'vie':VPOL},separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'beade_casas.json'),'w').write(s);print(len(s)//1024,'KB')
