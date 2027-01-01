# Sárdoma: las casas que faltaban (sardoma_casas.json) y su máscara para sardoma_hornear.py. Va antes que sardoma_hornear.py.
# El mapa del juego solo traía unas 1.000 casas del catastro en la parroquia; aquí se añaden las demás con las huellas del Instituto Geográfico
# Nacional (CC BY 4.0) y OpenStreetMap (© colaboradores, ODbL), vía Overture Maps, con sus plantas; el tejado sale del color de la ortofoto.
# uso: python3 sardoma_casas_hornear.py DIR RAIZ
#  DIR: lo de sardoma_hornear.py, más ov_building.json ([{src,num_floors,height,g:[[[lon,lat],...]]}] de Overture, caja -8.742,42.200,-8.688,42.235)
#  y orto_real.jpg con orto_b.json (PNOA del IGN sin deformar y su caja lon/lat; solo para mirar el color de cada tejado)
import sys,os,json,math,collections,pickle
import numpy as np,cv2
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Polygon,Point
from scipy import ndimage as ndi
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/sardoma_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
MX=111320*math.cos(math.radians(A['lat0']));MZ=111195
Wj=lambda ll:f((lambda q:np.c_[(q[:,0]-A['lon0'])*MX,-(q[:,1]-A['lat0'])*MZ]*.0139)(np.asarray(ll,float).reshape(-1,2)))
X0,Z0,X1,Z1=90,35,113.5,56.5;R=200;W,H=int((X1-X0)*R),int((Z1-Z0)*R);r4=lambda v:round(float(v),4)
T={k:np.array(v).reshape(-1,3,3) for k,v in json.load(open(DT+'/srd_tris.json')).items()}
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
D=json.load(open(os.path.join(RAIZ,'sardoma_detalle.json')));SOL=[Polygon(np.array(q).reshape(-1,2)) for q in D['sol']+[D['atrio'],D['cem'],D['cam']]]
s=D['s']['pav'];en=lambda s,Q:Polygon([[s[0]+u*s[2]+v*s[4],s[1]+u*s[3]+v*s[5]] for u,v in Q]);SOL.append(en(s,[(-62,-38),(34,-38),(34,21),(-62,21)]));s=D['s']['paz'];SOL+=[en(s,[(-50,-8),(-36,-8),(-36,11),(-50,11)])]
s=D['s']['gas'];SOL.append(en(s,[(-15,-13),(15,-13),(15,13),(-15,13)]))
SOL+=[Polygon(np.array(q).reshape(-1,2)) for q in D['pis']+D['pil']]
SOL.append(Point(93.85,44.66).buffer(.07))        # terraza de la piscina
SOL=[q.buffer(0) for q in SOL]
# ---- corredor de la Estrada de Miraflores y su praza: allí los bloques viejos (torcidos y a medias) se quitan y van todas las casas de verdad
O={o['id']:o for o in json.load(open(DT+'/osm.json'))}
from shapely.geometry import LineString
COR=LineString(Wj(O['w38964616']['p'])).buffer(.30).union(Polygon(Wj(O['w97875167']['p'])).buffer(.42)).union(LineString(Wj(O['w97875182']['p'][:9])).buffer(.25))
# la Finca dos Aires (adosados de colores en media luna) venía en tiras de una pieza: también casa a casa
AIR=Polygon(Wj(O['w495619655']['p'])).buffer(.12).difference(Polygon(Wj([O['w38848426']['p'][0]])[0]+np.array([[9,9],[9.1,9],[9.1,9.1]])))
AIR=AIR.union(Polygon([(91.9,46.0),(93.3,46.0),(93.5,46.7),(92.9,47.1),(92.9,47.75),(91.5,48.2),(91.55,47.7)]));SIN=Polygon([(92.62,39.95),(92.8,39.72),(93.75,39.58),(93.78,40.0),(93.62,41.0),(92.5,40.98)]);COR=COR.union(AIR).union(SIN)      # SIN: bloques del Grupo Sindical da Salgueira
# los bloques del juego que ocupan el sitio de los edificios de la avenida
import shapely
SING=shapely.union_all([Polygon([[s_[0]+u*s_[2]+v*s_[4],s_[1]+u*s_[3]+v*s_[5]] for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))]) for s_,u0,u1,v0,v1 in [(D['s'][k],*q) for k,L in D['rec'].items() for q in L]])
sm_=np.zeros((H,W),np.uint8)
for g_ in getattr(SING,'geoms',[SING]):cv2.fillPoly(sm_,[np.int32((np.array(g_.exterior.coords)-[X0,Z0])*R)],1)
nc,lab,st,ce=cv2.connectedComponentsWithStats(VIE);VQ=np.zeros((H,W),bool);VPOL=[]
for k in range(1,nc):
    if st[k][4]<20:continue
    av=sm_[lab==k].mean()>.3
    if av or COR.contains(Point(X0+ce[k][0]/R,Z0+ce[k][1]/R)) and not any(q.contains(Point(X0+ce[k][0]/R,Z0+ce[k][1]/R)) for q in SOL):
        m=(lab==k).astype(np.uint8);VQ|=m>0;cs,_=cv2.findContours(cv2.dilate(m,np.ones((7,7),np.uint8)),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        for c in cs:
            c=cv2.approxPolyDP(c,1.2,True).reshape(-1,2)
            if len(c)>2:VPOL.append([r4(v) for q in c for v in(X0+(q[0]+.5)/R,Z0+(q[1]+.5)/R)])
VIE[VQ]=0;print('bloques viejos que se quitan en el corredor',len(VPOL))
# fichas de la calle (SRD_FI en sardoma.js), por el punto de la casa: [ficha, lon, lat] sacado de Street View (mayo y julio de 2026)
m1=lambda x,y:(-8.7156+x/1758*.0028,42.2178-y/1526*.0018);m2=lambda x,y:(-8.7134+x/1481*.0016,42.2182-y/1498*.0012);m3=lambda x,y:(-8.7112+x/1672*.0022,42.2192-y/1329*.0013)
FIC=[['verde',*m1(480,1185)],['verde',*m1(515,1150)],['branca',*m1(440,985)],['faixa',*m1(490,905)],['faixa',*m1(515,880)],['balcons',*m1(535,830)],['tellaverde',*m1(570,785)],['tellaverde',*m1(650,705)],
 ['tres',*m1(835,510)],['praciña',*m1(805,695)],['coios',*m1(1235,555)],['coios1',*m1(1172,640)],['crema',*m1(1545,345)],['gris',*m1(1615,330)],['caleada',*m1(1690,300)],['caleada',*m1(1650,290)],['rosa',*m2(580,830)],
 ['granito3',*m2(700,650)],['granito3',*m2(665,760)],['reitoral',*m2(1060,800)],['esquina',*m3(590,870)],['esquina',*m3(540,920)],['amarela',*m3(670,803)],['garaxe',*m3(655,740)],['garaxe',*m3(712,760)],['rosaverde',*m3(735,690)],
 ['tenda',*m3(795,640)],['farmacia',*m3(790,560)],['laranxa',*m3(845,505)],['abandonada',*m3(905,420)],['beis',*m3(975,365)],['azulexo',*m3(1020,700)],['carballo',*m3(1040,805)],['brancas',*m3(1070,930)],['brancas',*m3(1125,1000)],['rosa2',*m3(1150,1060)],['crema',*m3(1190,1110)],
 ['ocre',*m3(660,1095)],['ocre',*m3(610,1050)]]
# ---- color del tejado en la ortofoto
OR=cv2.imread(DT+'/orto_real.jpg');bb=json.load(open(DT+'/orto_b.json'));OH,OW=OR.shape[:2]
def color(ll):
    q=np.array(ll,float);c=np.c_[(q[:,0]-bb[0])/(bb[2]-bb[0])*OW,(bb[3]-q[:,1])/(bb[3]-bb[1])*OH];g=Polygon(c).buffer(0);e=g.buffer(-3);g=g if e.is_empty else e;g=max(getattr(g,'geoms',[g]),key=lambda p:p.area)
    c=np.array(g.exterior.coords);i0,j0=np.floor(c.min(0)).astype(int);i1,j1=np.ceil(c.max(0)).astype(int)+1
    if i0<0 or j0<0 or i1>OW or j1>OH:return None
    m=np.zeros((j1-j0,i1-i0),np.uint8);cv2.fillPoly(m,[np.int32(c-[i0,j0])],1);q=OR[j0:j1,i0:i1][m>0].astype(float)
    if len(q)<6:return None
    q=q[q.sum(1)>=np.percentile(q.sum(1),40)];return np.median(q,0)[::-1]
def aire(ll,am):        # color de cada adosado por el de su tejado: azul, verde, amarillo, naranja o piedra blanca
    q=color(ll);q=q if q is not None else np.array([200,180,160.]);h,sa,v=[int(a) for a in cv2.cvtColor(np.uint8([[q[::-1]]]),cv2.COLOR_BGR2HSV)[0,0]];B='bloque' if am>300 else 'aires'
    if 96<=h<=118 and sa>=18 and v>=158:return B+'A'
    if 24<=h<=37 and v>=196:return B+'M'
    if 30<h<=118 and sa>=6 or v<160:return B+'V'
    return B+('L' if int(round(ll[0][0]*-1e6))%5<2 else 'P')
ED=json.load(open(DT+'/ov_building.json'));OCU=np.zeros((H,W),np.uint8);OUT=[];qu=collections.Counter();rng=np.random.default_rng(1917);IDS=[];FHE=set()
pr={'Insti':0,'OpenS':1,'Micro':2};L=[(e,r) for e in ED for r in e['g']]
def area(r):q=np.array(r);return Polygon(np.c_[q[:,0]*MX,q[:,1]*MZ]).buffer(0).area
# tres hileras de adosados vienen en una sola huella: se cortan a casas de unos 6,3 m
def corta(r_):
    c=Wj(r_).mean(0)
    if not any(math.hypot(c[0]-a,c[1]-b_)<.16 for a,b_ in((91.87,45.1),(92.26,45.24),(92.33,47.13))) or area(r_)<500:return[r_]
    q=np.array(r_)*[MX,MZ];g=Polygon(q).buffer(0);m_=np.array(g.minimum_rotated_rectangle.exterior.coords);k=int(np.argmax(np.hypot(*np.diff(m_[:3],axis=0).T)));d=m_[k+1]-m_[k];l=np.hypot(*d);d/=l;n_=np.array([-d[1],d[0]]);N=max(2,round(l/6.3));o=[]
    for i in range(N):
        a,b_=m_[k]+d*l*i/N,m_[k]+d*l*(i+1)/N;h=g.intersection(Polygon([a-n_*99,b_-n_*99,b_+n_*99,a+n_*99]))
        if h.is_empty:continue
        h=max(getattr(h,'geoms',[h]),key=lambda t:t.area).simplify(.6);o.append((np.array(h.exterior.coords)/[MX,MZ]).tolist())
    print('hilera cortada en',len(o));return o
L=[(e,q) for e,r in L for q in corta(r)]
L=sorted(((e,r,area(r)) for e,r in L),key=lambda t:(pr.get(t[0]['src'][:5],2),-t[2]))
for e,r,am in L:
    if not 16<am<9000:qu['tamaño']+=1;continue
    P=Wj(r);c=P.mean(0)
    if not(X0+.35<c[0]<X1-.35 and Z0+.35<c[1]<Z1-.35):continue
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
    if am>90 and SIN.contains(Point(*c)):fi='sindical';nf=3;tj=1
    if am>45 and AIR.contains(Point(*c)):            # adosados: el color del tejado manda (y el de la fachada es el mismo)
        fi=aire(r,am);nf=3 if am>300 else 2;tj=1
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
np.save(DT+'/srd_casas.npy',OCU);np.save(DT+'/srd_viejas.npy',cv2.dilate(VQ.astype(np.uint8),np.ones((7,7),np.uint8)));pickle.dump(IDS,open(DT+'/srd_casas.pkl','wb'))
s=json.dumps({'v':1,'ed':OUT,'vie':VPOL},separators=(',',':'),ensure_ascii=False);open(os.path.join(RAIZ,'sardoma_casas.json'),'w').write(s);print(len(s)//1024,'KB')
