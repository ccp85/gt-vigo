# Coruxo: hornea coruxo_detalle.json, coruxo_suelo.png y (una vez) los tramos nuevos de vigo_trafico.json.
# uso: python3 coruxo_hornear.py tris.json osm.json ortofoto_en_juego.png RAIZ
#  tris.json: triángulos de las mallas de samil, baiona, sur, vincios, hueco1 y oeste alrededor de Coruxo (bouzas_glbtris.mjs)
#  osm.json: [{id,t:{tags},p:[[lat,lon],...]}] de OpenStreetMap (© colaboradores, ODbL)
#  ortofoto: PNOA del IGN llevada al mapa del juego, 80 px/u, origen (-10,73); solo para clasificar suelo, copas y color de cubiertas
import json,sys,os,math
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Polygon,LineString,box,Point,MultiPolygon
from shapely.ops import unary_union
# después: python3 vitrasa_hornear.py (las líneas de autobús guardan el tamaño de la red)
TR,OS,OR,RAIZ=sys.argv[1:5];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/coruxo_ajuste.json'));S=np.array(A['S']);KX=111320*math.cos(math.radians(A['lat0']));KZ=111070.
f=RBFInterpolator(np.array(A['src'])/100,np.array(A['dis']),kernel='thin_plate_spline',smoothing=.3,degree=1)
def Wj(ll):
    q=np.asarray(ll,float).reshape(-1,2);p=np.c_[(q[:,1]-A['lon0'])*KX,(q[:,0]-A['lat0'])*KZ];return np.c_[p,np.ones(len(p))]@S+f(p/100)
T=json.load(open(TR));O=json.load(open(OS));J=cv2.imread(OR);X0,Z0,X1,Z1,R=-10,73,42,100,80;H,WW=J.shape[:2]
def tri(n):
    t=np.array(T.get(n,[])).reshape(-1,3,3);return t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)]
def capa(ns):
    G=np.full((H,WW),-9.,np.float32)
    for n in ns:
        for q in tri(n):
            px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(WW-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
            if i1<i0 or j1<j0:continue
            d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
            if abs(d)<1e-9:continue
            I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
            m=(u>=-1e-3)&(v>=-1e-3)&(1-u-v>=-1e-3);y=(u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1]).astype(np.float32);b=G[j0:j1+1,i0:i1+1];m&=y>b;b[m]=y[m]
    return G
def mask(ns):
    m=np.zeros((H,WW),np.uint8)
    for n in ns:
        for q in tri(n):cv2.fillPoly(m,[np.int32(np.c_[(q[:,0]-X0)*R,(q[:,2]-Z0)*R]*16)],1,8,4)
    return m
def rel(G):
    i=ndi.distance_transform_edt(G<-8,return_distances=False,return_indices=True);return G[tuple(i)]
S0=capa(['tierra','verde','verde_paseo','playa']);SU=rel(S0);CAR=capa(['calzada'])
ED,CA,AC,AG=mask(['edificios']),mask(['calzada']),mask(['aceras']),mask(['agua'])
def at(G,x,z):
    i=min(WW-1,max(0,int((x-X0)*R)));j=min(H-1,max(0,int((z-Z0)*R)));return float(G[j,i])
r4=lambda v:round(float(v),4)
def ras(pol,g=0):
    m=np.zeros((H,WW),np.uint8)
    for p in(pol.geoms if hasattr(pol,'geoms') else[pol]):
        if p.is_empty:continue
        cv2.fillPoly(m,[np.int32((np.array(c.coords)-[X0,Z0])*R*16) for c in[p.exterior,*p.interiors]],1,8,4)
    return m
OW={w['id']:w for w in O}
def linea(i,a=None,b=None):
    p=Wj(OW[str(i)]['p']);return p
# ---------------- calles que faltan: [puntos, ancho, aceras]
def union(L):
    P=[tuple(L[0][0])]
    for l in L:
        for q in l:
            if math.hypot(q[0]-P[-1][0],q[1]-P[-1][1])>.01:P.append((float(q[0]),float(q[1])))
    return P
def corta(P,a,b):
    """trozo de la polilínea entre los puntos a y b, con esos extremos exactos"""
    l=LineString(P);s0,s1=l.project(Point(a)),l.project(Point(b))
    if s0>s1:l=LineString(P[::-1]);s0,s1=l.project(Point(a)),l.project(Point(b))
    n=max(2,int((s1-s0)/.06));Q=[l.interpolate(s0+(s1-s0)*k/n) for k in range(n+1)];Q=[[q.x,q.y] for q in Q]
    da=np.array(a)-Q[0];db=np.array(b)-Q[-1]           # se reparte el desajuste de las puntas
    for k,q in enumerate(Q):
        u=k/n;wa=max(0,1-u*n*.06/.6);wb=max(0,1-(1-u)*n*.06/.6);q[0]+=da[0]*wa+db[0]*wb;q[1]+=da[1]*wa+db[1]*wb
    return Q
VGs=corta(linea(139108121),(36.972,81.152),(39.372,83.212));VGn=corta(linea(83501071),(39.64,83.16),(37.432,81.152))
RM=union([linea(991813861),linea(991813862),linea(991813863)[::-1][:0] if 0 else linea(991813862),linea(1006256154),linea(1006256153),linea(1217540089),linea(1217540078),linea(1217540084)])
RMc=corta(RM,(31.088,81.152),(28.96,84.88))
ROM=linea(38807316);ROMc=corta(ROM,(35.22,81.152),(36.06,83.812))
PER=union([linea(39380871)[::-1],linea(39380872)[::-1],linea(39354720)[::-1]]);PERc=corta(PER,(36.04,81.47),(38.412,80.88))
CPc=corta(union([linea(128223190),linea(1006296482),linea(568524246)]),(39.952,81.96),(37.78,83.512))
calles=[('VG',VGs,.235,0),('VG',VGn,.235,0),('RM',RMc,.17,.03),('ROM',ROMc,.1,.022),('CP',CPc,.15,.03),('PER',PERc,.09,.02)]
usa={'139108121','83501071','991813861','991813862','1006256154','1006256153','1217540089','1217540078','1217540084','38807316','39380871','39380872','39354720','128223190','1006296482','568524246'}
for a,b in((26375779,.11),(134892628,.11)):
    p=Wj(OW[str(a)]['p']);l=LineString(p).intersection(box(36,81.1,40,84))
    if not l.is_empty:
        for g in(l.geoms if hasattr(l,'geoms') else[l]):calles.append(('VG',[list(q) for q in g.coords],b,0))
    usa.add(str(a))
fal=(CA==0)
for w in O:
    h=w['t'].get('highway')
    if w['id'] in usa or h not in('residential','unclassified','service','living_street','secondary','tertiary') or len(w['p'])<2:continue
    p=Wj(w['p'])
    if p[:,0].max()<8 or p[:,0].min()>41 or p[:,1].max()<77.5 or p[:,1].min()>99:continue
    l=LineString(p);n=max(2,int(l.length/.03));Q=[l.interpolate(k/n,normalized=True) for k in range(n+1)]
    ok=[X0<q.x<X1-.1 and Z0+1<q.y<Z1-.1 and at(CA,q.x,q.y)==0 and at(ED,q.x,q.y)==0 and at(AG,q.x,q.y)==0 for q in Q];k=0
    while k<=n:
        if not ok[k]:k+=1;continue
        j=k
        while j<n and ok[j+1]:j+=1
        if (j-k)*l.length/n>.2:
            seg=Q[max(0,k-1):min(n,j+1)+1];calles.append(('S' if h=='service' else 'R',[[q.x,q.y] for q in seg],.065 if h=='service' else .08,0 if h=='service' else .016))
        k=j+1
print('calles nuevas',len(calles),round(sum(LineString(c[1]).length for c in calles)/.0139),'m')
def buf(ks,ex=0):return unary_union([LineString(p).buffer(w/2+(a if ex else 0),cap_style=2 if n in('VG','CP','PER') else 1,join_style=1,quad_segs=5) for n,p,w,a in calles if n in ks])
mediana=Polygon()
UVG=buf(['VG']).buffer(.05).buffer(-.05);UBA=buf(['RM','ROM','S','R']);UAC=unary_union([LineString(p).buffer(w/2+a,cap_style=2,quad_segs=5) for n,p,w,a in calles if n in('RM','ROM','R') and a])
viejas=ras_v=(CA>0)
# ---------------- alturas de calzada: terreno suavizado + .024 y nunca por debajo del suelo
sg=ndi.gaussian_filter(SU,7);HR=np.maximum(sg,ndi.maximum_filter(SU,7)-.012)+.0235
CR=rel(CAR);dc=ndi.distance_transform_edt(CAR<-8)/R;w=np.clip(1-dc/.35,0,1);HR=HR*(1-w)+(CR-.0015)*w      # empalma con las calles viejas
HR=np.maximum(ndi.gaussian_filter(HR,2),SU+.008)
def hR(x,z):return at(HR,x,z)
def trocea(pol,h,c=.06):
    """malla de un polígono: celdas de c, cada trozo en abanico/orejas, altura por vértice"""
    V=[];I=[];K={}
    def v(x,z):
        k=(round(x,3),round(z,3))
        if k not in K:K[k]=len(V)//3;V.extend([k[0],k[1],r4(h(x,z))])
        return K[k]
    from shapely import constrained_delaunay_triangles as cdt
    for p in(pol.geoms if hasattr(pol,'geoms') else[pol]):
        if p.is_empty or p.area<1e-5:continue
        a,b,d,e=p.bounds
        for i in range(int(a//c),int(d//c)+1):
            for j in range(int(b//c),int(e//c)+1):
                q=p.intersection(box(i*c,j*c,i*c+c,j*c+c))
                if q.is_empty or q.area<1e-7:continue
                for g in(q.geoms if hasattr(q,'geoms') else[q]):
                    if g.geom_type!='Polygon':continue
                    for t in cdt(g).geoms:
                        x=np.array(t.exterior.coords)[:3];ii=[v(*u) for u in x]
                        if len(set(ii))==3:
                            s=(x[1][0]-x[0][0])*(x[2][1]-x[0][1])-(x[1][1]-x[0][1])*(x[2][0]-x[0][0]);I.extend(ii if s<0 else ii[::-1])
    return {'v':V,'i':I}
def borde(pol,h,paso=.05):
    out=[]
    for p in(pol.geoms if hasattr(pol,'geoms') else[pol]):
        if p.is_empty:continue
        for c in[p.exterior,*p.interiors]:
            n=max(4,int(c.length/paso));L=[]
            for k in range(n+1):
                q=c.interpolate(k/n,normalized=True);L+=[round(q.x,3),round(q.y,3),r4(h(q.x,q.y)),r4(at(SU,q.x,q.y)-.01)]
            out.append(L)
    return out
def trz(m):
    """máscara -> polígonos con huecos"""
    cs,hi=cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_SIMPLE);o=[]
    for k,c in enumerate(cs):
        if hi[0][k][3]!=-1 or len(c)<4:continue
        hs=[];q=hi[0][k][2]
        while q!=-1:
            if len(cs[q])>8:hs.append((cs[q][:,0,:]+.5)/R+[X0,Z0])
            q=hi[0][q][0]
        o.append(Polygon((c[:,0,:]+.5)/R+[X0,Z0],hs).buffer(0).buffer(.008).simplify(.004))
    return unary_union(o)
D={'v':1}
puente_vg=UVG
# pasos elevados: rasante con rampas y 4 m de gálibo sobre la VG-20
def paso(P,ancho,ac,nom):
    l=LineString(P);n=int(l.length/.03);s=np.linspace(0,l.length,n+1);Q=np.array([[q.x,q.y] for q in(l.interpolate(v) for v in s)])
    base=np.array([hR(*q) for q in Q]);den=np.array([UVG.buffer(.03).contains(Point(q)) for q in Q]);ii=np.nonzero(den)[0];a,b=ii[0],ii[-1]
    yt=max(hR(*q) for q in Q[a:b+1])+.115;y=base.copy()
    suav=lambda u:u*u*(3-2*u)
    for k in range(n+1):
        d=0 if a<=k<=b else(s[a]-s[k] if k<a else s[k]-s[b]);tot=s[a] if k<a else l.length-s[b]
        u=1-min(1,d/max(tot,.01));y[k]=max(base[k],base[k]+(yt-base[k])*suav(u)) if d else yt
    y=ndi.gaussian_filter1d(y,3,mode='nearest');y[0],y[-1]=base[0],base[-1]
    print(nom,'gálibo',round(yt-min(hR(*q) for q in Q[a:b+1]),3),'rampas',round(s[a],2),round(l.length-s[b],2))
    return {'p':[v for q,yy,g in zip(Q,y,den) for v in(r4(q[0]),r4(q[1]),r4(yy),r4(at(SU,*q)-.01),int(g))],'w':ancho,'a':ac}
D['pasos']=[paso(CPc,.15,.03,'Camposancos'),paso(PERc,.09,.02,'Pereiras')]
pas=unary_union([LineString(CPc).buffer(.105,cap_style=2),LineString(PERc).buffer(.065,cap_style=2)])
UBA=UBA.difference(UVG.buffer(.01)).difference(LineString(PERc).buffer(.045,cap_style=2))
UAC=UAC.difference(UBA).difference(UVG.buffer(.02)).difference(pas)
recorte=[]                                                                       # las aceras nuevas no pisan calzadas viejas
mv=ndi.binary_dilation(CA>0,iterations=1).astype(np.uint8);cs,_=cv2.findContours(mv[int(4*R):int(26*R)],cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE,offset=(0,int(4*R)))
VIE=unary_union([Polygon(c[:,0,:]/R+[X0,Z0]).buffer(0) for c in cs if len(c)>3 and cv2.contourArea(c)>30 and box(*UAC.buffer(.3).bounds).intersects(Polygon(c[:,0,:]/R+[X0,Z0]).buffer(0))]) if cs else Polygon()
def fueraviejo(pol):
    out=[]
    for p in(pol.geoms if hasattr(pol,'geoms') else[pol]):
        q=p
        if p.is_empty:continue
        m=ras(p);
        if (m&mv).sum()==0:out.append(p);continue
        m=(m&(1-mv)).astype(np.uint8);c2,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
        for c in c2:
            if len(c)>3 and cv2.contourArea(c)>6:
                g=Polygon((c[:,0,:]+.5)/R+[X0,Z0]).buffer(.006).simplify(.004)
                if not g.is_empty:out.append(g)
    return unary_union(out)
UAC=fueraviejo(UAC)
D['asf']=trocea(unary_union([UBA,UVG]),hR);D['ace']=trocea(UAC,lambda x,z:hR(x,z)+.0035);D['fal']=borde(unary_union([UBA,UVG,UAC]),hR)
# marcas viales: [x,z,x,z,...] ; 0 continua, 1 discontinua
def desp(P,d):
    l=LineString(P).offset_curve(d)
    if l.geom_type!='LineString':l=max(l.geoms,key=lambda g:g.length)
    n=max(2,int(l.length/.04));return[v for q in(l.interpolate(k/n,normalized=True) for k in range(n+1)) for v in(round(q.x,3),round(q.y,3),r4(hR(q.x,q.y)))]
mar=[]
for n,P,w,a in calles:
    if n=='VG' and w>.2:mar+=[[0,desp(P,.095)],[0,desp(P,-.095)],[1,desp(P,.032)],[1,desp(P,-.032)]]
    if n=='RM':mar+=[[0,desp(P,.075)],[0,desp(P,-.075)],[0,desp(P,.002)]]
    if n=='ROM':mar+=[[1,desp(P,0)]]
D['mar']=mar
D['bio']=[]
for g in(UVG.geoms if hasattr(UVG,'geoms') else[UVG]):
    c=g.buffer(-.012).exterior;n=int(c.length/.05);L=[];
    for k in range(n+1):
        q=c.interpolate(k/n,normalized=True)
        if min(abs(q.y-81.14),9)<.06 or abs(q.x-39.3)<.42 and q.y>82.95:
            if len(L)>9:D['bio'].append(L)
            L=[];continue
        L+=[round(q.x,3),round(q.y,3),r4(hR(q.x,q.y))]
    if len(L)>9:D['bio'].append(L)
# ---------------- naves y casas que faltan
LAB=cv2.cvtColor(J,cv2.COLOR_BGR2RGB)
def color(pol):
    m=ras(pol.buffer(-.01) if pol.area>.02 else pol)>0
    if m.sum()<4:m=ras(pol)>0
    c=np.median(LAB[m],0) if m.any() else np.array([150,150,150]);return[int(v) for v in c]
c1=lambda a,b:(a/80+22,b/80+77)                                                   # trazas a mano sobre la ortofoto (px del recorte 22..41,5 / 77..88,5)
extra=[([(612,470),(644,474),(614,546),(586,538)],0),([(574,556),(628,540),(642,590),(580,618)],2),([(498,592),(546,588),(546,618),(500,622)],0),([(446,640),(467,637),(468,690),(451,690)],0),([(497,632),(545,627),(541,655),(500,690)],0),
 ([(1112,389),(1160,386),(1161,415),(1118,418)],0),([(870,782),(1116,705),(1120,717),(875,796)],1),([(876,800),(1122,721),(1128,733),(884,822)],1),([(711,588),(735,585),(737,602),(713,605)],3),([(745,580),(768,575),(771,592),(748,597)],3),([(840,571),(858,569),(860,586),(842,588)],3),
 ([(862,568),(874,567),(875,585),(863,586)],3),([(815,600),(835,597),(837,618),(817,621)],3),([(838,596),(858,594),(859,612),(839,614)],3),([(816,628),(848,625),(849,642),(817,645)],3),([(700,610),(720,607),(722,622),(702,625)],3),([(1350,360),(1372,357),(1374,405),(1352,408)],0)]
PZ=mask(['piezas']);TIE=mask(['tierra','verde','verde_paseo','playa']);FUE={'354356520','167066534','301994771','1011043464'}   # con modelo propio en la costa
cand=[]
for w in O:
    t=w['t']
    if 'building' not in t or len(w['p'])<4:continue
    p=Wj(w['p'])
    if p[:,0].min()<-9 or p[:,0].max()>41.5 or p[:,1].min()<75.5 or p[:,1].max()>99.5:continue
    g=Polygon(p).buffer(0)
    if g.geom_type!='Polygon' or g.area<.0012:continue
    m=ras(g);s=max(m.sum(),1)
    if (m&ED).sum()/s<.12 and (m&CA).sum()/s<.2 and (m&PZ).sum()/s<.25 and (m&TIE).sum()/s>.8 and w['id'] not in FUE:cand.append((g,None,w['id'],t))
for q,tp in extra:
    g=Polygon([c1(*a) for a in q]);m=ras(g)
    if (m&ED).sum()/max(m.sum(),1)<.15:cand.append((g,tp,None,{}))
via=unary_union([UBA,UVG,pas]).buffer(.006)
ed=[];OC=np.zeros((H,WW),np.uint8)
EDAR=box(24.6,82.6,29.1,85.35)
for g,tp,i,t in cand:
    g=g.difference(via)
    if g.geom_type!='Polygon':
        if g.is_empty or not hasattr(g,'geoms'):continue
        g=max(g.geoms,key=lambda a:a.area)
    g=g.simplify(.006);m=ras(g)
    if g.area<.0012 or (m&OC).sum()>.2*max(m.sum(),1):continue
    c=color(g);am=g.area/.0139**2;y=[at(SU,*q) for q in g.exterior.coords]
    if tp is None:
        if EDAR.contains(g.centroid):tp=4
        elif g.centroid.x<22 and am>230:tp=5                                       # en el barrio, edificio moderno de cubierta plana: aquí no hay naves
        elif am>9000:tp=1
        elif am>260:tp=2 if (max(c)-min(c)<14 and min(c)<150 and am<1800) else 0
        else:tp=3
    hh=.075*(2 if am>55 else 1) if tp==3 else(.15 if tp in(4,5) else(.2+.03*(am>1500)))
    if i=='1324649427':tp=1;hh=.24
    rr=np.array(g.minimum_rotated_rectangle.exterior.coords);e=[rr[k+1]-rr[k] for k in range(2)];e=max(e,key=lambda v:np.hypot(*v));an=math.atan2(e[1],e[0])
    if i=='1324649427':an=math.atan2(-.24,1)
    P=np.array(g.exterior.coords)[:-1]
    ed.append([tp,r4(an),r4(min(y)-.015),r4(max(y)+.004),r4(hh),c,[round(float(v),3) for v in P.ravel()]]);OC|=m
print('edificios nuevos',len(ed),{k:sum(1 for e in ed if e[0]==k) for k in range(6)})
D['ed']=ed
D['tanques']=[[round(c1(a,b)[0],3),round(c1(a,b)[1],3),round(r/80,3),r4(at(SU,*c1(a,b))),k] for a,b,r,k in((372,608,12,0),(407,601,13,0),(348,630,9,0),(345,612,6,0),(443,621,11,1),(470,615,11,1))]
ce=[(24.62,82.95),(25.3,82.78),(28.0,82.62),(28.9,82.75),(28.98,83.3),(28.55,84.35),(28.1,84.82),(26.6,85.1),(25.95,85.33),(24.78,85.3)]
D['valla']=[v for a,b in zip(ce,ce[1:]+ce[:1]) for k in range(max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/.09))) for u in[k/max(1,int(math.hypot(b[0]-a[0],b[1]-a[1])/.09))] for x,z in[(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)] for v in(round(x,3),round(z,3),r4(at(SU,x,z)))]
# ---------------- xunqueira do Lagares: canales y charcas por color en la ortofoto
hsv=cv2.cvtColor(cv2.GaussianBlur(J,(5,5),0),cv2.COLOR_BGR2HSV);XU=Polygon([(23.0,78.75),(24.6,78.55),(26.4,78.35),(28.6,78.2),(30.2,78.45),(32.3,78.2),(32.4,78.9),(32.0,79.7),(30.4,80.4),(29.3,81.3),(28.0,82.0),(27.0,82.2),(25.9,82.1),(25.45,81.4),(25.1,80.4),(24.4,79.75),(23.2,79.6),(23.0,79.2)])
xm=ras(XU)>0;b_,g_,r_=[cv2.GaussianBlur(J,(7,7),0)[:,:,k].astype(int) for k in range(3)]
ag=xm&(b_>r_+3)&(g_-r_<26)&(r_<88);ag=cv2.morphologyEx(ag.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5)));ag=cv2.morphologyEx(ag,cv2.MORPH_OPEN,np.ones((3,3)))
lb,n,st,_=(lambda q:(q[1],q[0],q[2],q[3]))(cv2.connectedComponentsWithStats(ag));ag=np.isin(lb,[k for k in range(1,n) if st[k,4]>90]).astype(np.uint8)
cs,hi=cv2.findContours(ag,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);pol=[]
for k,c in enumerate(cs):
    if hi[0][k][3]!=-1 or len(c)<8:continue
    hs=[];q=hi[0][k][2]
    while q!=-1:
        if len(cs[q])>12:hs.append(cs[q][:,0,:])
        q=hi[0][q][0]
    pol.append(Polygon((c[:,0,:]+.5)/R+[X0,Z0],[(h+.5)/R+[X0,Z0] for h in hs]).buffer(0).buffer(.006).simplify(.006))
AGU=unary_union(pol);HA=np.maximum(ndi.gaussian_filter(SU,10),ndi.maximum_filter(SU,9))+.0025
D['agua']=trocea(AGU,lambda x,z:at(HA,x,z),.12);D['lodo']=trocea(AGU.buffer(.022,quad_segs=3).difference(AGU).simplify(.004),lambda x,z:at(HA,x,z)-.0008,.12)
print('agua',round(AGU.area,2),'u2',len(D['agua']['i'])//3,'tri')
rng=np.random.default_rng(7);da=ndi.distance_transform_edt(ag==0)/R;jj,ii=np.nonzero(xm&(ag==0));pr=np.clip(.0035+.03*np.exp(-da[jj,ii]/.05),0,1)*1.0
k=rng.random(len(jj))<pr;D['junco']=[[round(X0+(i+rng.random())/R,3),round(Z0+(j+rng.random())/R,3),r4(at(SU,X0+i/R,Z0+j/R)),round(float(rng.uniform(.7,1.35)),2),int(rng.integers(0,4))] for j,i in zip(jj[k],ii[k])];print('juncos',len(D['junco']))
D['garzas']=[]
for j,i in rng.permutation(np.argwhere(ag>0))[:2000]:
    x,z=X0+i/R,Z0+j/R
    if da.max()>=0 and ndi.distance_transform_edt(ag[max(0,j-9):j+10,max(0,i-9):i+10]).max()<9 and all(math.hypot(x-a[0],z-a[1])>.5 for a in D['garzas']):D['garzas'].append([round(x,3),round(z,3),r4(at(HA,x,z)),round(float(rng.uniform(0,6.28)),2)])
    if len(D['garzas'])>=14:break
# sendas peatonales de OSM alrededor de la xunqueira y por la orilla del Lagares
se=[]
for w in O:
    if w['t'].get('highway') in('path','footway','track','cycleway') and len(w['p'])>1:
        l=LineString(Wj(w['p'])).intersection(box(22.6,77.2,33.2,83.0))
        for g in(l.geoms if hasattr(l,'geoms') else[l]):
            if g.geom_type=='LineString' and g.length>.15:se.append(g.buffer(.016,cap_style=1,quad_segs=3))
SEN=unary_union(se).difference(unary_union([UBA,UVG])) if se else Polygon()
SEN=fueraviejo(SEN);HS=np.maximum(ndi.gaussian_filter(SU,4),ndi.maximum_filter(SU,5))+.003
mm=ras(SEN)>0
D['senda']=trocea(SEN,lambda x,z:at(HS,x,z),.08) if (AG[mm].mean() if mm.any() else 0)<.3 else {'v':[],'i':[]}
# ---------------- suelo por color de la ortofoto: R césped y huerta verde, G prado, tojo y campos secos, B asfalto y patios
b,g,r=[cv2.GaussianBlur(J,(9,9),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
TI=(CA==0)&(ED==0)
dE=ndi.distance_transform_edt((ED|OC)==0)/R
ces=(exg>14);pav=(~ces)&(sat<20)&(br>112)&(dE<.3)|((dE<.02)&(exg<6));pra=~ces&~pav
xs=ras(XU)>0;pra|=xs;ces&=~xs;pav&=~xs
are=ras(unary_union([Polygon(Wj(OW[i]['p'])) for i in('246362383','300029453')]))>0;ces&=~are;pav&=~are;pra|=are
pav|=(ras(EDAR)>0)&(exg<10)
def baja(m):
    q=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6);return cv2.resize(q,(WW//4,H//4),interpolation=cv2.INTER_AREA)
im=np.stack([baja(ces),baja(pra),baja(pav)],-1)
# los bordes del recuadro se deshacen a manchas (antes se cortaba en línea recta)
hh_,ww_=im.shape[:2];jj_,ii_=np.mgrid[0:hh_,0:ww_];db=np.minimum.reduce([ii_,ww_-1-ii_,hh_-1-jj_,jj_+60]).astype(float)/20.;nz_=ndi.gaussian_filter(np.random.default_rng(3).random((hh_,ww_)),5);nz_=(nz_-nz_.min())/np.ptp(nz_)
im*=np.clip((db/2.6-nz_*.9)*4+.6,0,1)[:,:,None];cv2.imwrite(os.path.join(RAIZ,'coruxo_suelo.png'),cv2.cvtColor(np.clip(im*255,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_PNG_COMPRESSION,9])
D['mascara']=[X0,Z0,(WW//4*4)/R,(H//4*4)/R];print('suelo césped %.2f prado %.2f pavimento %.2f'%(ces.mean(),pra.mean(),pav.mean()))
# ---------------- árboles: copas oscuras de la ortofoto
_ia=json.load(open(os.path.join(RAIZ,'samil_inst.json')))['arboles'];YA={}
for q in _ia:
    if q[4]>.06:YA.setdefault((int(q[0]//.1),int(q[1]//.1)),[]).append((q[0],q[1]))
cop=(exg>4)&(br<86)&(PZ==0)&(mask(['playa'])==0)&((TIE)>0)&(cv2.GaussianBlur(J,(31,31),0)[:,:,1].astype(float)>0)&(CA==0)&(ED==0)&(OC==0)&(AG==0)&(ag==0)
cop&=(ras(unary_union([UBA,UVG,UAC,pas,SEN]))==0);cop=cv2.morphologyEx(cop.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
dcp=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R;cand=np.argwhere(dcp>.028);cand=cand[np.argsort(-dcp[cand[:,0],cand[:,1]]+rng.random(len(cand))*.05)]
cel={};arb=[]
for j,i in cand:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R
    if not(-8.6<x<41 and 76<z<99.6):continue
    if any(math.hypot(x-u,z-v)<.075 for p in(-1,0,1) for q in(-1,0,1) for u,v in YA.get((int(x//.1)+p,int(z//.1)+q),())):continue
    d=min(dcp[j,i],.09);sep=.105 if dcp[j,i]>.12 else .07+.4*d;a,b2=int(x/.12),int(z/.12)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));bos=dcp[j,i]>.12;t=rng.random()
    esp=('eu' if t<.45 else 'pi' if t<.7 else 'fr') if bos else('fr' if t<.7 else 'ma' if t<.85 else 'ab');hh={'eu':.33,'pi':.27,'fr':.2,'ma':.13,'ab':.2}[esp]*rng.uniform(.8,1.2)
    arb.append([round(x,3),round(z,3),r4(at(SU,x,z)),{'eu':0,'pi':1,'fr':2,'ma':3,'ab':4}[esp],round(float(max(.026,min(.06,d+.02))),3),round(float(hh),3)])
D['arb']=arb;print('árboles',len(arb))
# ---------------- rendijas entre las mallas de dos zonas: una lámina de tierra justo por debajo que las tapa
hay=(S0<-8)&(AG==0);hay=hay&(ndi.uniform_filter((S0>-8).astype(np.float32),31)>.45);lb,nl=ndi.label(hay,np.ones((3,3)));tm=ndi.sum(hay,lb,np.arange(nl+1));hay=(tm>25)[lb]&hay
hay=ndi.binary_dilation(hay,iterations=3)&(AG==0);hay[:int((77.2-Z0)*R)]=False;hay[:,:int((21-X0)*R)]=False;su_=np.zeros((H,WW),np.uint8)                                                     # y las finas: donde se tocan los bordes de dos zonas (<zona>_tris.json junto a tris.json)
for zn in('samil','baiona','sur','vincios','hueco1','oeste'):
    fz=os.path.join(os.path.dirname(os.path.abspath(TR)),zn+'_tris.json')
    if not os.path.exists(fz):continue
    Tz=json.load(open(fz));T_={**T};T.clear();T.update(Tz);mz=mask(['tierra','verde','verde_paseo']);T.clear();T.update(T_);su_+=ndi.binary_dilation(mz>0,iterations=2).astype(np.uint8)
hay|=(su_>=2)&(AG==0)&(CA==0);hay[:int((77.2-Z0)*R)]=False;hay[:,:int((21-X0)*R)]=False
GR=trz(hay);D['ren']=trocea(GR,lambda x,z:at(SU,x,z)-.0025,.1);print('rendijas',round(GR.area,3),'u2')
exec(open(AQ+'/coruxo_costa.py').read())
# ---------------- iglesia y cementerio
for w in O:
    if w['t'].get('name')=='Igrexa de San Salvador de Coruxo':
        g=Polygon(Wj(w['p']));rr=np.array(g.minimum_rotated_rectangle.exterior.coords);e=[rr[k+1]-rr[k] for k in range(2)];e.sort(key=lambda v:np.hypot(*v));u=e[1]/np.hypot(*e[1]);c=g.centroid
        F=AQ+'/iglesias_so_datos.json';I=json.load(open(F));I['coruxo']={'c':[r4(c.x),r4(c.y)],'ax':[r4(u[0]),r4(u[1])],'L':r4(np.hypot(*e[1])),'W':r4(np.hypot(*e[0])),'zona':'baiona'};json.dump(I,open(F,'w'),separators=(',',':'));print('iglesia',I['coruxo'])
    if w['t'].get('name')=='Cemiterio de Coruxo':
        g=Polygon(Wj(w['p']));D['cem']=[round(float(v),3) for q in list(g.exterior.coords)[:-1] for v in(q[0],q[1])]+[];print('cementerio',D['cem'])
D['cemY']=[r4(min(at(SU,D['cem'][k],D['cem'][k+1]) for k in range(0,len(D['cem']),2))),r4(max(at(SU,D['cem'][k],D['cem'][k+1]) for k in range(0,len(D['cem']),2)))]
# ---------------- celdas del mapa (colisiones y minimapa): 1 calle, 2 edificio, 3 roca que sale del mar (se puede andar)
RR=20;nx,nz=int((X1-X0)*RR),int((Z1-Z0)*RR);C=np.zeros((nz,nx),np.uint8);mR=ras(unary_union([UBA,UVG,pas]));mE=OC;mC2=ras(unary_union([rect('167066534'),rect('354356520')]))
for j in range(nz):
    for i in range(nx):
        a,b3=int(i*R/RR),int(j*R/RR)
        if mR[b3,a]:C[j,i]=1
        elif mE[b3,a]:C[j,i]=2
        elif rk[b3,a] and not tier[b3,a] and HRo[b3,a]>-.03:C[j,i]=3
        elif mC2[b3,a]:C[j,i]=2
rle=[]
for j in range(nz):
    q=C[j].astype(int);ch=np.flatnonzero(np.diff(np.r_[-1,q,-1])!=0);rle.append([int(v) for a,b3 in zip(ch[:-1],ch[1:]) for v in(q[a],b3-a)])
D['cel']={'x':X0,'z':Z0,'r':RR,'f':rle}
s=json.dumps(D,separators=(',',':'));open(os.path.join(RAIZ,'coruxo_detalle.json'),'w').write(s);print('coruxo_detalle.json',len(s)//1024,'KB',{k:len(json.dumps(v))//1024 for k,v in D.items()})
# ---------------- tráfico: tramos nuevos al final de la lista (los índices de vitrasa.json no cambian)
F=os.path.join(RAIZ,'vigo_trafico.json');TV=json.load(open(F));n0=len(TV);TV=[t for t in TV if not t.get('cx')]
nu=lambda c,P,u=None:TV.append({'c':c,'b':False,'p':[[round(a,3),round(b,3)] for a,b in P],**({'u':u} if u else {}),'cx':1})
nu('T',VGs,1);nu('T',VGn,1);nu('S',RMc);nu('P',CPc)
k=min(range(len(ROMc)),key=lambda k:math.hypot(ROMc[k][0]-PERc[0][0],ROMc[k][1]-PERc[0][1]));PERt=[ROMc[k]]+PERc[1:]
nu('m',ROMc[:k+1]);nu('m',ROMc[k:]);nu('m',PERt);open(F,'w').write(json.dumps(TV,separators=(',',':')));print('tráfico',n0,'->',len(TV))
# el juego lee estas dos listas de su copia empaquetada en PNG (JPNG en las páginas): hay que rehacerla siempre
import subprocess
for n in('vigo_trafico','samil_inst'):subprocess.run([sys.executable,AQ+'/png_empaqueta.py',os.path.join(RAIZ,n+'.json'),os.path.join(RAIZ,n+'_json.png')],check=True)
