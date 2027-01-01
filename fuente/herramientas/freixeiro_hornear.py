# Freixeiro (freixeiro.js): hornea freixeiro_suelo.png, freixeiro_jardin.json y freixeiro_datos.json.
# uso: python3 freixeiro_hornear.py DIR RAIZ
#  DIR: centro_tris.json (bouzas_glbtris.mjs con todas las mallas), osm.json ([{id,t:{tags},p:[[lon,lat],...]}] de OpenStreetMap,
#       © colaboradores, ODbL; caja -8.740,42.195,-8.700,42.225) y orto_g.jpg (PNOA del IGN llevada al mapa del juego, 160 px/u, origen
#       80.5,43.5; solo para clasificar el suelo, el color de los tejados y las copas de los árboles: no va dentro del juego)
#  RAIZ: carpeta del repositorio. Se puede repetir.
# Encaje: freixeiro_ajuste.json (TPS hecha con los cruces de calles con nombre y un ICP de las calles de OSM contra el eje de la calzada):
# los ejes reales caen a 0,008 u (0,6 m) de los del juego, y las casas de OSM encima de las del catastro.
import sys,os,json,math,subprocess,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from shapely.geometry import Polygon,Point,box,LineString
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely import affinity
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/freixeiro_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
def Wj(ll):
    q=np.asarray(ll,float).reshape(-1,2);return f(np.c_[(q[:,0]-A['lon0'])*111320*math.cos(math.radians(A['lat0'])),-(q[:,1]-A['lat0'])*111195]*.0139)
X0,Z0,X1,Z1,R=80.6,43.6,91.0,52.2,50;OX,OZ,OE=80.5,43.5,160
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
M={}
for n,v in json.load(open(DT+'/centro_tris.json')).items():
    q=np.array(v,np.float32).reshape(-1,9)
    if len(q):
        x,y=q[:,[0,3,6]],q[:,[2,5,8]];M[n]=q[(x.max(1)>X0)&(x.min(1)<X1)&(y.max(1)>Z0)&(y.min(1)<Z1)]
json.dump({k:np.round(v,4).ravel().tolist() for k,v in M.items()},open(DT+'/fx_tris.json','w'))
subprocess.run([sys.executable,AQ+'/bouzas_raster.py',json.dumps({'tris':DT+'/fx_tris.json','pre':DT+'/fx_','rect':[X0,X1,Z0,Z1]})],check=True)
C=np.load(DT+'/fx_cls.npy');H,W=C.shape
O=json.load(open(DT+'/osm.json'))
# el barrio: del Carme y la Pastora a Antonio Palacios, la Rúa do Conde y As Moreiras; y al otro lado, A Ponte Nova y la hilera del Pontillón
BARRIO=Polygon([(81.76,45.62),(82.5,45.35),(83.2,44.92),(83.62,44.62),(84.0,44.52),(84.75,43.95),(85.6,43.7),(86.02,44.3),(86.15,44.62),(86.5,45.08),(87.15,45.32),(86.9,46.3),(86.3,46.75),(86.1,47.5),(85.9,48.45),(85.0,49.1),(83.7,49.62),(82.6,50.0),(81.6,50.45),(81.35,50.35),(81.6,49.75),(81.35,49.2),(80.95,48.98),(80.95,48.7),(81.6,48.35),(81.95,48.0),(81.88,47.0)])
PONTE=Polygon([(88.95,44.85),(89.6,44.9),(89.55,46.6),(89.75,47.0),(89.85,47.35),(89.4,47.6),(88.6,47.75),(87.95,47.6),(87.6,47.6),(87.5,47.3),(87.9,46.5),(88.35,45.6)])
FILA=Polygon([(82.5,50.85),(82.4,50.45),(83.3,49.95),(83.78,49.85),(83.8,50.35),(83.3,50.75),(82.7,51.05)])
REG=unary_union([BARRIO,PONTE,FILA])
def ras(g):
    m=np.zeros((H,W),np.uint8)
    for p in(g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type=='Polygon':
            cv2.fillPoly(m,[np.int32((np.array(p.exterior.coords)-[X0,Z0])*R*16)],1,8,4)
            for h in p.interiors:cv2.fillPoly(m,[np.int32((np.array(h.coords)-[X0,Z0])*R*16)],0,8,4)
    return m>0
rg=ras(REG)
osm=lambda n:Polygon(Wj(next(o['p'] for o in O if o['t'].get('name')==n and len(o['p'])>3))).buffer(0)
pol=lambda g:[[r3(a) for a in p] for p in list(g.exterior.coords)[:-1]]
OB=[(o,Polygon(Wj(o['p']))) for o in O if o['t'].get('building') and len(o['p'])>3]
def edif(x,z):return min((q for q in OB),key=lambda q:q[1].centroid.distance(Point(x,z)))[1].buffer(0)
SI={'pazo':osm('Pazo da Pastora'),'vella':osm('Igrexa Vella de Santo Tomé de Freixeiro'),'nova':osm('Igrexa Nova de San Tomé de Freixeiro'),'cem':osm('Cemiterio de Freixeiro'),
    'resid':edif(85.2,46.35),'viv':edif(88.11,48.11),'capela':Polygon([(84.205,47.615),(84.285,47.64),(84.262,47.725),(84.182,47.70)])}
FINCA=Polygon([(84.702,46.602),(84.345,46.9),(84.131,47.068),(84.10,47.13),(84.061,47.213),(84.06,47.32),(84.134,47.519),(84.168,47.656),(84.225,47.79),(84.19,47.9),(84.20,47.955),(84.263,48.039),(84.547,48.215),(84.667,48.262),(84.994,48.14),(85.145,48.115),(85.234,48.12),(85.558,48.27),(86.10,47.35),(85.95,47.2),(85.014,46.801)])
APAR=osm('Casaplanta')
J0=cv2.imread(DT+'/orto_g.jpg');J=cv2.resize(J0[int((Z0-OZ)*OE):int(round((Z1-OZ)*OE)),int((X0-OX)*OE):int(round((X1-OX)*OE))],(W,H),interpolation=cv2.INTER_AREA)
b,g,r=[cv2.GaussianBlur(J,(5,5),0)[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
dE=ndi.distance_transform_edt(C!=8)/R;XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
copa=(exg>3)&(br<92);ces=(exg>11)&~copa
pav=~ces&~copa&(((sat<26)&(br>84)&(dE<.30))|((dE<.03)&(exg<8))|((r>b+14)&(br>145)&(dE<.12)))
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
ces=lim(ces,3);pav=lim(pav,3)&~ces;ces&=(dE<.55);pra=~ces&~pav
# fuera: As Travesas (travesas.js), las parcelas de la Gran Vía (granviaeste.js), Castrelos y el borde, deshecho a manchas
GV=LineString([(86.24,41.86),(84.96,42.768),(83.155,44.025),(81.832,44.92),(81.272,45.28),(80.592,45.66)]).buffer(.66)
TR=Polygon([(78.4,46.5),(81.47,45.0),(81.74,45.7),(81.9,47.75),(81.55,48.1),(80.8,48.66),(80.2,49.05),(78,49.6)])
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)),12);nz=(nz-nz.min())/np.ptp(nz)
fu=np.minimum(np.minimum(XX-X0,X1-XX),np.minimum(ZZ-Z0,Z1-ZZ))<nz*.8
fu|=ras(GV)|ras(TR)|((XX>86.15)&(ZZ<45.05)&(XX<88.8))
for m in(ces,pra,pav):m&=~fu
cv2.imwrite(DT+'/fx_clases.png',np.dstack([pav,pra,ces]).astype(np.uint8)*255);np.save(DT+'/fx_reg.npy',~fu&(rg|(XX>83.9)))
base={'zona':'freixeiro','tris':DT+'/fx_tris.json','pre':DT+'/fx_','rect':[X0,X1,Z0,Z1],'clases':DT+'/fx_clases.png','nave':.15,'pav':1,'prob':.04,'pmonte':0,'postes':.6,'madera':.45,'parras':.07,'huerta':.3,'tiposMuro':[0,0,0,0,1,1,2,3]}
subprocess.run([sys.executable,AQ+'/bouzas_hornear.py',json.dumps({**base,'out':RAIZ,'fuera':f"~np.load('{DT}/fx_reg.npy')"})],check=True)
JP=RAIZ+'/freixeiro_jardin.json';JD=json.load(open(JP));D={'v':1}
# ---- alturas del suelo
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','aceras','calzada'):
    for q in M.get(n,np.zeros((0,9))):
        q=q.reshape(3,3);px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
        d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
ij=lambda x,z:(min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R))))
at=lambda x,z:float(G[ij(x,z)]);cl=lambda x,z:int(C[ij(x,z)])
# ---- edificios del catastro, pieza a pieza (triángulos que comparten vértice)
T=M['edificios'].reshape(-1,3,3);key=np.round(T*2000).astype(np.int64).reshape(-1,3);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1,3)
nv=inv.max()+1;_,lab=connected_components(coo_matrix((np.ones(len(inv)*2),(np.r_[inv[:,0],inv[:,1]],np.r_[inv[:,1],inv[:,2]])),shape=(nv,nv)),directed=False)
gr=collections.defaultdict(list)
for i,l in enumerate(lab[inv[:,0]]):gr[l].append(i)
ED=[]
for ix in gr.values():
    t=T[ix];y0,y1=t[:,:,1].min(),t[:,:,1].max();n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);up=np.abs(n[:,1])>.7*np.linalg.norm(n,axis=1)
    P=[Polygon(q[:,[0,2]]).buffer(.0006) for q in t[up] if Polygon(q[:,[0,2]]).area>5e-9]
    if not P:continue
    u=unary_union(P).buffer(-.0004)
    if u.is_empty or u.area<.0004:continue
    ED.append((u,float(y0),float(y1)))
print('piezas del catastro',len(ED))
def rect(u):
    m=u.minimum_rotated_rectangle;P=list(m.exterior.coords)[:4];e0=math.dist(P[0],P[1]);e1=math.dist(P[1],P[2]);return m.centroid.x,m.centroid.y,math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]),e0,e1,m.area
def parte(u,n=0):
    cx,cz,a,w,l,A_=rect(u)
    if u.area/A_>.84 or n>=3 or u.area<.005:return[(cx,cz,a,w,l,u.area)]
    L=affinity.rotate(u,-math.degrees(a),origin=(cx,cz));best=None
    pts=[p for q in(L.geoms if hasattr(L,'geoms') else [L]) for p in q.exterior.coords]
    for k in(0,1):
        for v in sorted({round(p[k],3) for p in pts}):
            c=(box(-1e3,-1e3,v,1e3),box(v,-1e3,1e3,1e3)) if k==0 else (box(-1e3,-1e3,1e3,v),box(-1e3,v,1e3,1e3));q=[L.intersection(s) for s in c]
            if min(s.area for s in q)<.12*u.area:continue
            fa=sum(s.envelope.area for s in q)
            if best is None or fa<best[0]:best=(fa,q)
    if best is None or best[0]>.93*A_:return[(cx,cz,a,w,l,u.area)]
    r=[]
    for q in best[1]:
        q=affinity.rotate(q,math.degrees(a),origin=(cx,cz))
        for s in(q.geoms if hasattr(q,'geoms') else [q]):
            if s.geom_type=='Polygon' and s.area>.0008:r+=parte(s,n+1)
    return r
rr=lambda cx,cz,a,w,l:[(cx+u*w/2*math.cos(a)-v*l/2*math.sin(a),cz+u*w/2*math.sin(a)+v*l/2*math.cos(a)) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))]
PR=prep(REG);SG=unary_union([p.buffer(.012) for p in SI.values()]);casas=[];quita=[];dC=ndi.distance_transform_edt(C!=7)/R;rng=np.random.default_rng(7)
# color del tejado en la ortofoto: la mitad al sol
def tej(u):
    p=u.buffer(-.012);p=p if not p.is_empty and p.area>.0005 else u;c=p.representative_point();m=np.zeros((150,150),np.uint8);x0,z0=c.x-.45,c.y-.45
    for q in(p.geoms if hasattr(p,'geoms') else [p]):cv2.fillPoly(m,[np.int32((np.array(q.exterior.coords)-[x0,z0])*OE)],1)
    i,j=int((x0-OX)*OE),int((z0-OZ)*OE)
    if i<0 or j<0:return(0,.7,.45,.35)
    s=J0[j:j+150,i:i+150];s=s[m[:s.shape[0],:s.shape[1]]>0]
    if len(s)<8:return(0,.7,.45,.35)
    s=s[np.argsort(s.sum(1))][len(s)//2:];B,Gg,Rr=np.median(s,0)
    return(0 if Rr-B>20 else 1 if (Rr+Gg+B)/3<150 else 2,Rr/255,Gg/255,B/255)
# 0 sillería, 1 sillería con juntas blancas, 2 blanco, 3 crema, 4 granito y paños blancos, 5 ladrillo amarillo, 6 granate, 7 cemento, 8 chalet de As Moreiras, 9 verde y crema, 10 ladrillo marrón
PAL={'casco':[.29,.10,.22,.13,.08,.05,.05,.08],'conde':[.16,.03,.36,.27,.04,.02,.08,.04],'ponte':[.34,.16,.20,.10,.04,.02,.04,.10]}
# casas vistas en Street View, por su sitio
VIS=[(83.62,47.39,6,2),(83.74,46.98,4),(83.28,46.58,4),(83.34,46.72,2),(83.45,46.86,0),(82.06,46.92,5),(82.06,47.05,6),(82.1,48.28,0,3),(82.13,48.5,0),(82.7,48.0,7),(82.93,47.92,7,3),(83.06,47.87,6,3),(83.4,47.9,0),(88.8,46.72,9),(89.05,46.6,1),(89.07,46.75,0),
     (89.1,47.13,0),(88.5,47.3,0),(84.55,46.4,10),(84.62,46.2,6),(83.72,48.68,3),(83.7,48.9,2),(83.98,49.04,3),(82.95,48.45,0),(82.45,48.5,0)]
MOR=Polygon([(85.55,46.4),(85.95,45.35),(86.2,45.15),(87.1,45.4),(86.75,46.35),(86.0,46.85),(85.6,46.75)])
for u,y0,y1 in ED:
    c=u.representative_point()
    if u.intersection(SG).area>.45*u.area:quita.append(u);continue
    if not PR.contains(c) or GV.contains(c):continue
    h=y1-y0
    if h>.345 or u.area>.16:continue
    quita.append(u);t=tej(u);nf=max(1,min(4,round(h/.078)))
    for cx,cz,a,w,l,A_ in parte(u):
        if min(w,l)<.026:continue
        k=math.sqrt(max(.78,min(1,A_/(w*l))));w*=k;l*=k
        Q=rr(cx,cz,a,w+.02,l+.02);yb=min(at(*p) for p in Q);yf=max(at(*p) for p in Q)
        N=[(math.sin(a),-math.cos(a),l),(math.cos(a),math.sin(a),w),(-math.sin(a),math.cos(a),l),(-math.cos(a),-math.sin(a),w)]
        dc=lambda i:dC[ij(cx+N[i][0]*(N[i][2]/2+.08),cz+N[i][1]*(N[i][2]/2+.08))]
        fr=min(range(4),key=dc);an=1 if min(w,l)<.045 or A_<.0045 else 0
        z='ponte' if cx>87.4 else 'conde' if cx>83.9 and cz<46.75 else 'casco'
        hz=abs(math.sin(math.floor(cx*6.1)*127.1+math.floor(cz*6.1)*311.7)*43758.5453)%1;st=int(np.searchsorted(np.cumsum(PAL[z])/sum(PAL[z]),hz));st=min(st,7)
        # el catastro se queda corto en la primera línea: en Street View casi todo son bajo y alto
        h2=abs(math.sin(cx*91.7+cz*47.3)*43758.5453)%1
        if nf==1 and not an and A_>.0085 and (h2<.86 if dc(fr)<.16 else h2<.5):nf=2
        if MOR.contains(Point(cx,cz)):st=8;t=(1,.42,.43,.46);nf=1 if an else 2
        casas.append([r3(cx),r3(cz),r3(a),r3(w),r3(l),r4(yb),r4(min(yf,yb+.06)),nf,fr,an,t[0],st]+[round(float(v),2) for v in t[1:]])
casas.sort(key=lambda q:-q[3]*q[4]*q[7]);S=[];fin=[]
for q in casas:
    p=Polygon(rr(*q[:5]))
    if any(p.intersection(s).area>.45*p.area for s in S if s.distance(p)==0):continue
    S.append(p);fin.append(q)
for x,z,s,*pl in VIS:
    k=min((i for i,q in enumerate(fin) if not q[9]),key=lambda i:math.hypot(fin[i][0]-x,fin[i][1]-z))
    if math.hypot(fin[k][0]-x,fin[k][1]-z)<.2:
        fin[k][11]=s
        if pl:fin[k][7]=pl[0]
D['casas']=fin;print('casas',len(fin),'anexos',sum(q[9] for q in fin),'tejado',collections.Counter(q[10] for q in fin),'plantas',collections.Counter(q[7] for q in fin),'pared',collections.Counter(q[11] for q in fin))
quita+=[p.convex_hull.buffer(.03) for p in SI.values()]   # los faldones de las plantas en L caen fuera de la planta
D['quita']=[[r3(v) for p in s.simplify(.002).exterior.coords[:-1] for v in p] for u in quita for s in(u.geoms if hasattr(u,'geoms') else [u]) if s.geom_type=='Polygon']
D.update({k:pol(v.simplify(.002)) for k,v in SI.items()});D['finca']=pol(FINCA)
D['pis']=[[r3(v) for p in Wj(o['p'])[:-1] for v in p] for o in O if o['t'].get('leisure')=='swimming_pool' and len(o['p'])>3 and REG.contains(Polygon(Wj(o['p'])).centroid)]
# ---- huecos: lo que pone freixeiro.js, sin muros, arbustos ni árboles
LAB=Polygon([(85.006,47.205),(85.29,47.30),(85.11,47.575),(84.82,47.46)])
EXP=Polygon([(84.22,47.25),(84.30,47.18),(84.42,47.09),(84.56,47.06),(84.62,47.02),(84.72,47.0),(85.03,47.17),(85.0,47.22),(84.86,47.43),(84.72,47.46),(84.60,47.62),(84.30,47.55)])
AT=unary_union([SI['vella'],SI['nova'],SI['cem']]).convex_hull.buffer(.03)
HU=unary_union([AT,LAB.buffer(.05),EXP.buffer(.015),SI['resid'].buffer(.03),SI['viv'].buffer(.06),APAR,Point(86.37,47.02).buffer(.22),Point(87.36,47.57).buffer(.2)]);HP=prep(HU);hu=lambda x,z:HP.contains(Point(x,z))
ALR=prep(FINCA.buffer(.05))
for k in('arboles','arbustos','palmeras','parras'):JD[k]=[a for a in JD[k] if not hu(a[0],a[1]) and not (k!='arbustos' and ALR.contains(Point(a[0],a[1])))]
ok=[not hu(a[0],a[1]) for a in JD['postes']];ix={};k=0
for i,o in enumerate(ok):
    if o:ix[i]=k;k+=1
JD['postes']=[a for a,o in zip(JD['postes'],ok) if o];JD['cables']=[[ix[a],ix[c]] for a,c in JD['cables'] if a in ix and c in ix]
# los muros de la finca del pazo van aparte, más altos; los demás, fuera de las casas nuevas
CA_=prep(unary_union([s.buffer(.004) for s in S]))
def corta(L):
    o,c=[],[]
    for i in range(1,len(L),3):
        p=L[i:i+3]
        if hu(p[0],p[1]) or ALR.contains(Point(p[0],p[1])) or CA_.contains(Point(p[0],p[1])):
            if len(c)>=6:o.append([L[0]]+c)
            c=[]
        else:c+=p
    if len(c)>=6:o.append([L[0]]+c)
    return o
JD['muros']=[q for L in JD['muros'] for q in corta(L)];JD['lindes']=[q for L in JD['lindes'] for q in corta(L)]
# ---- árboles donde hay copas en la ortofoto
YA=[q[:2] for q in json.load(open(RAIZ+'/centro_inst.json'))['arboles'] if X0<q[0]<X1 and Z0<q[1]<Z1]
for a in json.load(open(RAIZ+'/vigo_mobiliario.json')).get('arboles',[]):
    if X0<a[0]<X1 and Z0<a[1]<Z1:YA.append(a[:2])
KY=cKDTree(np.array(YA));print('árboles que ya había',len(YA))
casa=ndi.binary_dilation(ras(unary_union(S)),iterations=1);cerca=ras(unary_union([REG,PONTE]).buffer(.25))|((ZZ<50.5)&(XX>83.6))
libre=np.isin(C,[1,2])&~casa&cerca&~fu&~ras(HU)&~((XX<83.9)&(ZZ>50.9))
cop=cv2.morphologyEx((copa&libre).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8));dc_=cv2.distanceTransform(cop,cv2.DIST_L2,5)/R
cd=np.argwhere(dc_>.018);cd=cd[np.argsort(-dc_[cd[:,0],cd[:,1]]+rng.random(len(cd))*.05)];cel={};arb=[]
for j,i in cd:
    x,z=X0+(i+.5)/R,Z0+(j+.5)/R;d=dc_[j,i]
    if KY.query((x,z))[0]<.06:continue
    enf=ALR.contains(Point(x,z));sep=(.105 if d>.12 else .085) if d>.08 else .06+.35*min(d,.08);a,b2=int(x/.13),int(z/.13)
    if any(math.hypot(x-u,z-v)<sep for p in range(a-1,a+2) for q in range(b2-1,b2+2) for u,v in cel.get((p,q),())):continue
    cel.setdefault((a,b2),[]).append((x,z));t=rng.random();gran=d>.08
    e=((2 if t<.62 else 1 if t<.82 else 4) if enf else (2 if t<.8 else 0)) if gran else(2 if t<.66 else 3 if t<.9 else 4)   # en la finca, frondosas, pinos y cipreses; en la ribera, alisos y sauces
    arb.append([r3(x),r3(z),r4(at(x,z)),e,r3(max(.03,min(.07,d+.03))),r3([.36,.34,.27 if gran else .17,.13,.28][e]*rng.uniform(.8,1.2))])
D['arb']=arb;print('árboles nuevos',len(arb),collections.Counter(a[3] for a in arb))
# ---- paradas de Vitrasa, contenedores y papeleras en la acera; barandillas de los dos puentes
R2=200;CA=np.zeros((int((Z1-Z0)*R2),int((X1-X0)*R2)),np.uint8);AC=CA.copy();EE=CA.copy()
for m,n in((CA,'calzada'),(CA,'puentes'),(AC,'aceras'),(EE,'edificios')):
    for q in M.get(n,np.zeros((0,9))):cv2.fillPoly(m,[np.int32((q.reshape(3,3)[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
def en(m,x,z):
    i,j=int((x-X0)*R2),int((z-Z0)*R2);return 0<=i<m.shape[1] and 0<=j<m.shape[0] and m[j,i]>0
def borde(p,n,mx=.45):
    o=0
    while o<mx and en(CA,*(p+n*o)):o+=.004
    return o
VI={'residential','tertiary','secondary','primary','living_street'};VIA=[(w['t'].get('name',''),Wj(w['p'])) for w in O if w['t'].get('highway') in VI and len(w['p'])>1]
D['bus'],D['co'],D['pap']=[],[],[]
for w in O:
    if w['t'].get('highway')!='bus_stop' or len(w['p'])!=1:continue
    c=Wj(w['p'])[0]
    if not(81.7<c[0]<90.3 and 45.2<c[1]<51):continue
    best=None
    for _,P in VIA:
        for a,e in zip(P,P[1:]):
            d=e-a;L=np.hypot(*d)
            if L<1e-6:continue
            u=np.clip(((c-a)@d)/L/L,0,1);m=a+d*u;h=np.hypot(*(m-c))
            if best is None or h<best[0]:best=(h,m,d/L)
    h,m,t=best
    if h>.4:continue
    n=np.array([t[1],-t[0]]);n=n if (c-m)@n>0 else -n;hecho=False
    for s in(1,-1):
        for dd in(0,.06,-.06,.12,-.12,.18,-.18,.25,-.25):
            p=m+t*dd;o=borde(p,n*s);q=p+n*s*(o+.022)
            if o<.44 and not any(en(CA,*(q+t*a+n*s*b)) or en(EE,*(q+t*a+n*s*b)) for a in(-.034,0,.034) for b in(-.012,.012)) and all(math.hypot(q[0]-a[0],q[1]-a[1])>.2 for a in D['bus']):
                D['bus'].append([r4(q[0]),r4(q[1]),r4(at(*q)),r4(math.atan2(n[1]*s,n[0]*s))]);hecho=True;break
        if hecho:break
pu=[]
for nom,P in VIA:
    if nom not in('Rúa do Carmen','Rúa Pastora','Baixada á Igrexa','Baixada ó Pontillón','Camiño do Freixeiro','Rúa do Conde','Rúa das Moreiras','Baixada á Ponte Nova','Camiño ó Freixeiro'):continue
    sg=np.hypot(*np.diff(P,axis=0).T);ac=np.r_[0,np.cumsum(sg)]
    for s in np.arange(.08,ac[-1],.05):
        k=min(len(sg)-1,max(0,np.searchsorted(ac,s)-1))
        if sg[k]<1e-6:continue
        t=(P[k+1]-P[k])/sg[k];p=P[k]+t*(s-ac[k])
        if not(81.5<p[0]<89.9 and 45.4<p[1]<50) or not en(CA,*p):continue
        for lado in(1,-1):
            n=np.array([t[1],-t[0]])*lado;o=borde(p,n);q=p+n*(o+.013)
            if o>=.44 or not en(AC,*q) or en(EE,*q) or HU.distance(Point(*q))<.05 or any(en(CA,*(q+t*d)) for d in(-.03,.03)) or (pu and min(math.hypot(q[0]-a,q[1]-c) for a,c in pu)<.34) or any(math.hypot(q[0]-a[0],q[1]-a[1])<.1 for a in D['bus']):continue
            pu.append(tuple(q));an=math.atan2(-n[1],n[0]);(D['co'] if len(pu)%2 else D['pap']).append([r3(q[0]),r3(q[1]),r4(at(*q)),r3(an)]);break
print('paradas',len(D['bus']),'contenedores',len(D['co']),'papeleras',len(D['pap']))
D['bar']=[]
for a,b in(((83.76,49.98),(83.95,50.5)),((89.70,47.155),(90.10,47.35))):
    a,b=np.array(a),np.array(b);L=np.hypot(*(b-a));t=(b-a)/L;n=np.array([t[1],-t[0]])
    for s in(1,-1):
        o=[]
        for d in np.arange(0,L+.001,.03):
            p=a+t*d;k=0
            while k<.3 and (en(CA,*(p+n*s*k)) or en(AC,*(p+n*s*k))):k+=.004
            o.append(k)
        w=float(np.median(o));q0,q1=a+n*s*(w-.008),b+n*s*(w-.008)
        if .03<w<.28:D['bar'].append([r3(v) for v in(*q0,*q1)]+[r4(at(*q0)),r4(at(*q1))])
print('barandillas',D['bar'])
# muro de la finca del pazo: por el borde de la acera, metido hacia dentro donde pisaría la calzada
ce=np.array([84.9,47.5]);dK=ndi.distance_transform_edt(CA==0)/R2;dk=lambda p:dK[min(CA.shape[0]-1,max(0,int((p[1]-Z0)*R2))),min(CA.shape[1]-1,max(0,int((p[0]-X0)*R2)))]
FV=[np.array(p) for p in D['finca']];D['mf']=[]
for i0,i1,alto in((0,2,.066),(3,17,.078),(17,21,.046)):
    L=[]
    for i in range(i0,i1):
        a,b=FV[i],FV[(i+1)%len(FV)];n=max(1,int(round(np.hypot(*(b-a))/.05)))
        for k in range(n+(i==i1-1)):
            q=a+(b-a)*k/n;c=0
            while dk(q)<.03 and c<60:q=q+(ce-q)/np.hypot(*(ce-q))*.006;c+=1
            L.append(q)
    L=np.array(L);L[1:-1]=(L[:-2]+2*L[1:-1]+L[2:])/4;D['mf'].append([alto]+[r3(v) for v in np.array(LineString(L).simplify(.004).coords).ravel()])
print('muro de la finca',[len(m)//2 for m in D['mf']])
json.dump(JD,open(JP,'w'),separators=(',',':'))
s=json.dumps(D,separators=(',',':'));open(RAIZ+'/freixeiro_datos.json','w').write(s);print('datos',len(s)//1024,'KB; jardín',os.path.getsize(JP)//1024,'KB; suelo',os.path.getsize(RAIZ+'/freixeiro_suelo.png')//1024,'KB',{k:len(v) for k,v in JD.items() if isinstance(v,list)})
# vista previa
V=J0.copy();fx=lambda x,z:(int((x-OX)*OE),int((z-OZ)*OE));TO=[(0,80,255),(255,120,0),(255,255,255)]
for q in fin:cv2.polylines(V,[np.int32([fx(*p) for p in rr(*q[:5])])],True,TO[q[10]],1)
for m in JD['muros']:cv2.polylines(V,[np.int32([fx(m[i],m[i+1]) for i in range(1,len(m),3)])],False,(0,255,255),1)
for a in arb:cv2.circle(V,fx(a[0],a[1]),2,(200,255,0),-1)
for a in D['bus']:cv2.circle(V,fx(a[0],a[1]),5,(0,0,255),-1)
for a in D['co']+D['pap']:cv2.circle(V,fx(a[0],a[1]),3,(255,0,255),-1)
for g in(FINCA,LAB,EXP,REG,*SI.values()):
    for p in(g.geoms if hasattr(g,'geoms') else [g]):cv2.polylines(V,[np.int32([fx(*q) for q in p.exterior.coords])],True,(0,255,0),1)
cv2.imwrite(DT+'/fx_prev.jpg',V,[1,88])
