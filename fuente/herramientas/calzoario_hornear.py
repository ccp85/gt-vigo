# Puente y desembocadura del Lagares, y playa de A Calzoa: hornea calzoario.json y pone sus celdas en vigo_mapa.png.
# uso: python3 calzoario_hornear.py tris.json RAIZ     (tris.json: el mismo de coruxo_hornear.py, mallas originales de samil)
# Los contornos están calcados de la ortofoto PNOA llevada al mapa del juego (coruxo_ajuste.json). Repetible.
import sys,json,os,subprocess
import numpy as np,cv2
from scipy import ndimage as ndi
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt
TR,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
T=json.load(open(TR));X0,Z0,X1,Z1,R=17.4,73.0,24.4,79.0,100;W,H=round((X1-X0)*R),round((Z1-Z0)*R)
def tri(n):
    t=np.array(T.get(n,[])).reshape(-1,3,3);return t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)]
def capa(ns):
    G=np.full((H,W),-9.,np.float32)
    for n in ns:
        for q in tri(n):
            px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1)
            d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
            if i1<i0 or j1<j0 or abs(d)<1e-9:continue
            I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
            m=(u>=-1e-3)&(v>=-1e-3)&(1-u-v>=-1e-3);y=(u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1]).astype(np.float32);b=G[j0:j1+1,i0:i1+1];m&=y>b;b[m]=y[m]
    return G
def rel(G):return G[tuple(ndi.distance_transform_edt(G<-8,return_distances=False,return_indices=True))]
def geos(p):return[g for g in(p.geoms if hasattr(p,'geoms') else[p]) if g.geom_type=='Polygon' and g.area>1e-6]
def ras(p):
    m=np.zeros((H,W),np.uint8)
    for g in geos(p):cv2.fillPoly(m,[np.int32((np.array(c.coords)-[X0,Z0])*R*16) for c in[g.exterior,*g.interiors]],1,8,4)
    return m>0
def at(G,x,z):
    u=min(W-1.001,max(0,(x-X0)*R-.5));v=min(H-1.001,max(0,(z-Z0)*R-.5));i,j=int(u),int(v);u-=i;v-=j
    return float((G[j,i]*(1-u)+G[j,i+1]*u)*(1-v)+(G[j+1,i]*(1-u)+G[j+1,i+1]*u)*v)
r4=lambda v:round(float(v),4)
def trocea(pol,h,c):
    V=[];I=[];K={}
    def v(x,z):
        k=(round(x,3),round(z,3))
        if k not in K:K[k]=len(V)//3;V.extend([k[0],k[1],r4(h(x,z))])
        return K[k]
    for p in geos(pol):
        a,b,d,e=p.bounds
        for i in range(int(a//c),int(d//c)+1):
            for j in range(int(b//c),int(e//c)+1):
                for g in geos(p.intersection(box(i*c,j*c,i*c+c,j*c+c))):
                    for t in cdt(g).geoms:
                        ii=[v(*u) for u in np.array(t.exterior.coords)[:3]]
                        if len(set(ii))==3:I.extend(ii)
    return{'v':V,'i':I}
una=lambda n:unary_union([Polygon(q[:,[0,2]]).buffer(.0005) for q in tri(n) if abs((q[1,0]-q[0,0])*(q[2,2]-q[0,2])-(q[1,2]-q[0,2])*(q[2,0]-q[0,0]))>1e-7])
# ---- el agua: el Lagares desde la xunqueira hasta la boca, y el mar delante de la playa
RIO=Polygon([(22.48,78.03),(22.36,77.86),(22.27,77.66),(22.29,77.45),(22.40,77.25),(22.45,77.1),(22.45,76.95),(22.37,76.8),(22.24,76.6),(22.13,76.4),(22.04,76.15),(21.98,75.92),(21.92,75.8),(21.7,75.7),(21.5,75.57),(21.36,75.38),(21.24,75.2),(21.05,75.07),(20.85,75.0),(20.6,74.98),
 (20.55,74.5),(20.95,74.72),(21.1,74.84),(21.24,74.95),(21.42,75.12),(21.53,75.32),(21.66,75.46),(21.85,75.53),(22.05,75.49),(22.15,75.4),(22.3,75.34),(22.5,75.37),(22.68,75.46),(22.8,75.6),(22.86,75.8),(22.9,76.15),(22.94,76.5),(22.96,76.85),(22.96,77.2),(22.99,77.45),(22.92,77.7),(22.93,77.95),(22.93,78.14),(22.72,78.25)]).buffer(.03).buffer(-.03)
MAR=Polygon([(18.0,77.95),(18.22,77.8),(18.27,77.4),(18.33,77.0),(18.40,76.7),(18.50,76.45),(18.70,76.2),(19.0,75.99),(19.4,75.79),(19.8,75.54),(20.15,75.31),(20.45,75.1),(20.62,75.02),(20.85,75.0),(21.05,74.85),(21.2,74.7),(21.45,74.4),(21.75,74.08),(22.05,73.78),(22.33,73.5),(20,73),(17,73),(17,78.2)]).buffer(.06).buffer(-.06)
ARE=Polygon([(22.05,75.68),(22.2,75.62),(22.4,75.72),(22.55,75.95),(22.64,76.25),(22.62,76.45),(22.52,76.52),(22.38,76.42),(22.22,76.2),(22.1,75.95)]).buffer(.03)   # banco de arena de bajamar
AGUA=unary_union([RIO,MAR]).buffer(.002)
# ---- la zona que se rehace: agua y orillas, sin pisar calzadas, aceras ni casas (el puente sí se abre)
DENTRO=Polygon([(17.9,78.0),(18.16,77.86),(18.33,77.74),(18.5,77.5),(18.62,77.2),(18.75,76.9),(18.95,76.62),(19.2,76.4),(19.6,76.18),(20.0,75.92),(20.4,75.65),(20.75,75.44),(21.1,75.34),(21.3,75.42),(21.42,75.62),(21.7,75.78),(21.86,75.87),(21.96,76.1),(22.2,76.6),(22.4,76.9),(22.4,77.2),(22.24,77.42),(22.2,77.66),(22.3,77.9),(22.44,78.09),(22.72,78.3),
 (22.98,78.16),(22.98,77.9),(22.97,77.7),(23.05,77.46),(23.02,77.2),(23.01,76.85),(22.99,76.5),(22.95,76.1),(22.92,75.8),(22.85,75.56),(22.72,75.39),(22.5,75.27),(22.3,75.22),(22.05,75.3),(21.9,75.36),(21.85,75.15),(21.95,74.8),(22.12,74.4),(22.3,74.0),(22.62,73.52),(21.2,73.5),(20.6,74.0),(20.0,74.6),(19.2,75.2),(18.4,75.75),(18.0,76.4),(17.85,77.2)])
PUE=box(22.36,76.7,23.02,77.26);VIAS=unary_union([una('calzada'),una('aceras')]).buffer(.012)
CMP=Polygon([(19.8,76.75),(19.85,76.3),(20.1,76.05),(20.6,75.6),(21.0,75.4),(21.4,75.45),(21.65,75.7),(21.95,75.8),(22.05,76.0),(21.8,76.03),(21.4,75.9),(21.1,75.95),(20.75,76.12),(20.45,76.36),(20.1,76.7)])
ZON=DENTRO.difference(VIAS.difference(PUE));ZON=max(geos(ZON.buffer(-.004).buffer(.004)),key=lambda g:g.area).simplify(.004)
ZON=Polygon(ZON.exterior)
# ---- alturas: el terreno de siempre, que baja hacia el agua (playa tendida; ribera del río más empinada)
SU=rel(capa(['tierra','verde','verde_paseo','playa','playita']));A=ras(AGUA)
dT=ndi.distance_transform_edt(~A)/R;dA=ndi.distance_transform_edt(A)/R;s=ndi.gaussian_filter(dT-dA,2.2);WY=-.034
gx,gz=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
rib=ndi.gaussian_filter((((gx>21.75)&(gz>75.72)&(gz<76.8)&(gx<22.45))|((gx>22.8)&(gz>75.55))|(gz>76.75)&(gx>22)).astype(np.float32),5)       # riberas
p=WY+np.where(s>0,(.25*s+.5*s*s)*(1-rib)+rib*1.3*s,.22*s);k=.006
hh=np.maximum(k-np.abs(SU-p),0)/k;HN=np.minimum(SU,p)-hh*hh*k*.25;HN=np.where(s<0,np.maximum(p,-.085),HN)
ba=ndi.gaussian_filter(ras(ARE).astype(np.float32),5);HN=np.where(s<0,np.maximum(HN,-.09+.0585*ba),HN)          # el banco queda a ras de agua
di=ndi.distance_transform_edt(ras(ZON))/R;w=np.clip(di/.045,0,1);w=w*w*(3-2*w);w=np.where(s<.0,1,w);HN=SU*(1-w)+HN*w
D={'zon':[r4(v) for q in list(ZON.exterior.coords)[:-1] for v in q]}
D['cor']=[[r4(v) for q in list(t.exterior.coords)[:3] for v in q] for t in cdt(ZON.buffer(-.006).simplify(.003)).geoms]           # triángulos para recortar lo viejo
HV=lambda x,z:at(HN,x,z)-(0 if ZON.exterior.distance(Point(x,z))>.003 else .0004)
LODO=unary_union([box(21.9,76.6,23.2,78.4)]);D['are']=trocea(ZON.difference(LODO),HV,.05);D['lod']=trocea(ZON.intersection(LODO),HV,.05)
# muro de mampostería donde el agua llega al pie de la carretera (el terreno no tiene sitio para bajar en talud)
MU=[];l_=ZON.exterior;n_=int(l_.length/.025);P_=[l_.interpolate(i/n_,normalized=True) for i in range(n_+1)];mx=ndi.maximum_filter(SU,3)
for a,b in zip(P_[:-1],P_[1:]):
    if (22.36<a.x<23.02 and 76.72<a.y<77.3) or a.x<18.4 and a.y<77.7 or a.y<75.2:continue
    t=[at(mx,a.x,a.y),at(mx,b.x,b.y)];h=[at(HN,a.x,a.y),at(HN,b.x,b.y)]
    if max(t[0]-h[0],t[1]-h[1])>.003:MU.append([r4(a.x),r4(a.y),r4(b.x),r4(b.y),r4(h[0]-.02),r4(h[1]-.02),r4(t[0]),r4(t[1])])
D['mur']=MU;print('muro',len(MU))
# ---- tablero del puente: a la altura de la calzada de los dos lados, sin escalón
CAR=capa(['calzada']);cr=rel(CAR);ACE=rel(capa(['aceras']));PR=.0885
ej=lambda z0,z1,xs:np.interp(xs,z0,z1)
XN=[22.35,22.5,22.7,22.95,23.1,23.4,23.62];ZN=[76.862,76.878,76.868,76.852,76.842,76.822,76.810];ZS=[77.172,77.166,77.152,77.132,77.122,77.102,77.088]
xs=np.arange(22.40,23.601,.05);TB=[]
for x in xs:
    n,q=np.interp(x,XN,ZN),np.interp(x,XN,ZS);TB.append([r4(x)]+[r4(v) for f in np.linspace(0,1,7) for v in(n+(q-n)*f,max(PR,at(ndi.maximum_filter(cr,3),x,n+(q-n)*f)+.0022))])
for i in(0,-1):      # los extremos, a ras de la calzada vieja
    for j in range(7):TB[i][2+2*j]=r4(at(cr,TB[i][0],TB[i][1+2*j])+.0006)
D['tab']=TB
AC=[]
for lado,zz,an in((-1,ZN,.078),(1,ZS,.085)):
    L=[]
    for x in np.arange(22.42,23.301,.04):
        z=float(np.interp(x,XN,zz));g=[max(PR+.0045,at(ndi.maximum_filter(np.where(ACE>.2,0,ACE),3),x,z+lado*an*f)+.0012) for f in(.1,.95)];L.append([r4(x),r4(z),r4(g[0]),r4(z+lado*an),r4(g[1]),r4(min(at(SU,x,z+lado*(an+.02)),at(HN,x,z+lado*(an+.02))))])
    AC.append(L)
D['ace']=AC;D['pub']=[22.44,76.70,22.955,77.30]
# ---- escollera al pie de la carretera, del campo de fútbol y de los estribos; y matas y dunas
rc=np.random.default_rng(5);PI=[]
RB=[LineString([(21.93,75.8),(22.0,75.95),(22.06,76.18),(22.15,76.4),(22.27,76.6),(22.38,76.78)]),LineString([(22.84,75.62),(22.89,75.85),(22.925,76.15),(22.965,76.5),(22.98,76.8)]),LineString([(22.45,77.2),(22.41,77.28)]),LineString([(22.98,77.22),(23.0,77.4)])]
for l in RB:
    for d in np.arange(0,l.length,.0085):
        q=l.interpolate(d)
        for _ in range(2):
            x,z=q.x+rc.normal(0,.014),q.y+rc.normal(0,.014)
            if not VIAS.contains(Point(x,z)) or PUE.contains(Point(x,z)):PI.append([r4(x),r4(z),r4(max(at(HN,x,z),-.045)),r4(rc.uniform(.009,.019)),r4(rc.uniform(.6,.9)),r4(rc.uniform(0,6.28))])
D['pie']=PI
# lajas de granito de la playa: las de la foto aérea (en el agua, frente a la plaza y al centro)
LA=[(17.52,75.62,.17,.12,.5),(17.68,75.78,.12,.09,.9),(17.33,75.60,.10,.06,.2),(17.98,75.28,.10,.05,.4),(18.0,75.62,.07,.04,.1),(18.23,75.85,.15,.07,.1),(18.12,75.66,.06,.04,.8),(18.33,76.5,.05,.13,.1),(18.29,77.08,.045,.12,.1),(18.36,77.35,.04,.05,.3)]
B=[]
for cx,cz,a,b,an in LA:
    n=int(26+a*b*3600);c_,s_=np.cos(an),np.sin(an)
    for _ in range(n):
        r=np.sqrt(rc.uniform(0,1));t=rc.uniform(0,6.283);u,v=np.cos(t)*r*a,np.sin(t)*r*b;x,z=cx+u*c_-v*s_,cz+u*s_+v*c_
        q=rc.uniform(.013,.030)*(1.15-.5*r);B.append([r4(x),r4(z),r4(-.022+.014*(1-r*r)-q*.25+rc.uniform(-.004,.002)),r4(q),r4(rc.uniform(.42,.7)),r4(rc.uniform(0,6.28))])
for _ in range(90):                                                                             # bolos sueltos
    cx,cz,a,b,an=LA[rc.integers(len(LA))];t=rc.uniform(0,6.283);r=rc.uniform(1.1,1.9);x,z=cx+np.cos(t)*a*r,cz+np.sin(t)*b*r
    if MAR.contains(Point(x,z)):B.append([r4(x),r4(z),r4(-.030),r4(rc.uniform(.006,.013)),.7,r4(rc.uniform(0,6.28))])
D['laj']=B
DU=[Polygon([(18.93,77.18),(18.88,76.98),(19.0,76.78),(19.18,76.6),(19.5,76.4),(19.8,76.27),(19.86,76.34),(19.8,76.48),(19.55,76.68),(19.3,76.84),(19.12,77.02),(19.03,77.2)]).difference(LineString([(19.2,76.5),(19.38,76.82)]).buffer(.028))]
DU=unary_union(DU).difference(VIAS).buffer(-.004);ed=unary_union([una('edificios')]).buffer(.012);DU=DU.difference(ed)
nz=ndi.gaussian_filter(np.random.default_rng(3).random((H,W)).astype(np.float32),5);nz=(nz-nz.min())/np.ptp(nz)
dd=ndi.distance_transform_edt(ras(DU))/R;capP=capa(['playa']);MX=np.maximum(SU,capP);GA=Polygon([(18.72,77.12),(18.9,76.7),(19.15,76.4),(19.6,76.15),(20.0,75.9),(20.06,76.02),(19.95,76.2),(19.86,76.36),(19.55,76.7),(19.3,76.86),(19.12,77.04),(19.0,77.24),(18.86,77.3)]).difference(VIAS).difference(ed)
GA=unary_union([GA.buffer(.004),DU]).buffer(-.002)   # la arena de detrás tapa también el césped suelto que rodeaba la duna
D['dun']=trocea(GA,lambda x,z:at(MX,x,z)+.0012+min(1,at(dd,x,z)/.07)*(.006+.012*at(nz,x,z)),.04)
# jardines entre la duna y las casas, senda, y lo que hay sobre la arena: sombrillas, algas de la marea, tarima y ducha
SEN=LineString([(18.95,77.36),(19.03,77.24),(19.14,77.06),(19.32,76.88),(19.58,76.71),(19.82,76.52),(19.93,76.33)])
JA=Polygon([(18.98,77.34),(19.10,77.10),(19.3,76.88),(19.58,76.70),(19.84,76.5),(19.93,76.33),(20.02,76.4),(19.97,76.75),(19.84,76.95),(19.62,77.06),(19.45,77.14),(19.3,77.24),(19.12,77.38)]).difference(VIAS).difference(ed)
D['jar']=trocea(JA,lambda x,z:at(MX,x,z)+.0032,.05);D['sen']=trocea(SEN.buffer(.017).difference(VIAS).difference(ed),lambda x,z:at(MX,x,z)+.0052,.05)
AGD=ndi.distance_transform_edt(~ras(AGUA))/R;SO=[]
for _ in range(20000):
    x,z=rc.uniform(18.4,20.9),rc.uniform(75.3,77.5)
    if .13<at(AGD,x,z)<.62 and not GA.buffer(.03).contains(Point(x,z)) and (DENTRO.contains(Point(x,z)) or at(capP,x,z)>0) and all(np.hypot(x-q[0],z-q[1])>.085 for q in SO) and not(18.6<x<19.05 and z>76.75):SO.append([r4(x),r4(z),int(rc.integers(6)),r4(rc.uniform(0,6.28))])
    if len(SO)>=46:break
D['som']=SO;AL=[]
while len(AL)<420:
    x,z=rc.uniform(18.2,20.9),rc.uniform(75.0,77.8)
    if abs(at(AGD,x,z)-.055-.02*at(nz,x,z))<.007 and at(nz,x,z)>.4:AL.append([r4(x),r4(z),r4(rc.uniform(.004,.011)),r4(rc.uniform(0,6.28))])
D['alg']=AL
M=[];bx=DU.bounds
while len(M)<2600:
    x,z=rc.uniform(bx[0],bx[2]),rc.uniform(bx[1],bx[3])
    if at(nz,x,z)>rc.uniform(.3,.62) and DU.contains(Point(x,z)):M.append([r4(x),r4(z),r4(at(MX,x,z)+min(1,at(dd,x,z)/.07)*(.006+.012*at(nz,x,z))),round(float(rc.uniform(.6,1.25)),2)])
D['bar']=M;D['dup']=[[r4(v) for q in list(g.exterior.coords)[:-1] for v in q] for g in geos(DU.simplify(.01))]
# ---- conjunto de apartamentos escalonado (las huellas del catastro): cada planta se retira hacia la carretera
E=tri('edificios');c=E.mean(1);E=E[[CMP.contains(Point(a[0],a[2])) for a in c]];n=np.cross(E[:,1]-E[:,0],E[:,2]-E[:,0]);ny=np.abs(n[:,1])/np.maximum(1e-12,np.linalg.norm(n,axis=1))
HU=unary_union([Polygon(t[:,[0,2]]).buffer(.002) for t in E[ny>.8]]).buffer(-.002).simplify(.006);AP=[]
for g in geos(HU):
    if g.area<.002:continue
    cx,cz=g.centroid.coords[0];y0=at(SU,cx,cz);torre=20.98<cx<21.45 and cz>75.5
    pie=min(at(SU,*q) for q in g.exterior.coords);AP.append([[r4(v) for q in list(g.exterior.coords)[:-1] for v in q],r4(pie),r4(y0),4 if cx>20.98 else 3])
D['apa']=AP;D['cmp']=[r4(v) for q in list(CMP.exterior.coords)[:-1] for v in q]
CE=Polygon([(20.0,76.3),(20.1,76.05),(20.35,75.82),(20.6,75.62),(20.8,75.5),(20.95,75.55),(20.75,75.75),(20.45,76.0),(20.2,76.25)]).difference(HU.buffer(.004)).difference(ZON);D['ces']=trocea(CE,lambda x,z:at(MX,x,z)+.0045,.05)
D['agu']=trocea(RIO.buffer(.03).union(box(22.3,76.72,23.0,77.3)),lambda x,z:-.0352,.25)
D['rio']=[r4(v) for q in list(RIO.simplify(.004).exterior.coords)[:-1] for v in q]
json.dump(D,open(RAIZ+'/calzoario.json','w'),separators=(',',':'))
# ---- mapa: celdas de agua, de arena y de puente
MJ=json.load(open(RAIZ+'/vigo_mapa.json'));F=RAIZ+'/vigo_mapa.png';from PIL import Image;Image.MAX_IMAGE_PIXELS=None;MP=np.array(Image.open(F));an=MP.copy();ty=np.round(MP[:,:,0]/40).astype(int);n=0
for j in range(int((73.5-MJ['oy'])*20),int((78.4-MJ['oy'])*20)):
    for i in range(int((17.8-MJ['ox'])*20),int((23.2-MJ['ox'])*20)):
        x,z=MJ['ox']+i/20,MJ['oy']+j/20;q=Point(x,z);t=ty[j,i];a=np.interp(x,XN,ZN),np.interp(x,XN,ZS)
        if 22.42<x<22.98 and a[0]-.085<z<a[1]+.09:MP[j,i]=[160,2,0]
        elif t in(2,3):continue
        elif ZON.contains(q):
            ag=at(s.astype(np.float32),x,z)<0;MP[j,i]=[0,0,0] if ag else [40,max(1,MP[j,i,1]),0]
print('celdas cambiadas',int((an!=MP).any(2).sum()),'ap',len(AP),'cor',len(D['cor']),'kB',os.path.getsize(RAIZ+'/calzoario.json')//1024)
if (an!=MP).any():Image.fromarray(MP).save(F,compress_level=9);subprocess.run([sys.executable,AQ+'/mapa_rgba.py',RAIZ],check=True)
# ---- árboles y farolas de samil_inst.json que quedarían en el agua o en el puente
G_=RAIZ+'/samil_inst.json';SI=json.load(open(G_));ty=np.round(MP[:,:,0]/40).astype(int);cel=lambda x,z:ty[int(round((z-MJ['oy'])*20)),int(round((x-MJ['ox'])*20))]
moja=lambda q:17<q[0]<26 and 73<q[1]<80 and (cel(q[0],q[1])in(0,4) or ZON.contains(Point(q[0],q[1])));k_=(len(SI['arboles']),len(SI['farolas']))
SI['arboles']=[q for q in SI['arboles'] if not moja(q)];SI['farolas']=[q for q in SI['farolas'] if not moja(q) and not(22.38<q[0]<23.3 and 76.75<q[1]<77.25)]
if k_!=(len(SI['arboles']),len(SI['farolas'])):
    json.dump(SI,open(G_,'w'),separators=(',',':'),ensure_ascii=False);subprocess.run([sys.executable,AQ+'/png_empaqueta.py',G_,G_.replace('.json','_json.png')],check=True)
print('árboles y farolas fuera',k_[0]-len(SI['arboles']),k_[1]-len(SI['farolas']))
# ---- y los de coruxo_detalle.json y los setos y arbustos de coruxo_jardin.json (si se rehornea Coruxo, repetir este)
G_=RAIZ+'/coruxo_detalle.json';C=json.load(open(G_));k_=len(C['arb']);C['arb']=[q for q in C['arb'] if not(moja(q) or DU.contains(Point(q[0],q[1])) or CMP.contains(Point(q[0],q[1])) or(22.3<q[0]<23.3 and 76.72<q[1]<77.3))]
if len(C['arb'])!=k_:json.dump(C,open(G_,'w'),separators=(',',':'))
print('árboles de Coruxo fuera',k_-len(C['arb']))
G_=RAIZ+'/coruxo_jardin.json';C=json.load(open(G_));LIB=unary_union([ZON,DU,CMP,CE]);n_=0
for k,f_ in(('lindes',lambda q:LineString([(q[1],q[2]),(q[4],q[5])]).intersects(LIB)),('arbustos',lambda q:LIB.contains(Point(q[0],q[1])))):
    m_=len(C[k]);C[k]=[q for q in C[k] if not f_(q)];n_+=m_-len(C[k])
if n_:json.dump(C,open(G_,'w'),separators=(',',':'))
print('setos y arbustos fuera',n_)
if os.environ.get('VER'):
    v=np.clip((HN+.09)/.25*255,0,255).astype(np.uint8);v=cv2.applyColorMap(v,cv2.COLORMAP_VIRIDIS);f=lambda P:[np.int32((np.array(P).reshape(-1,2)-[X0,Z0])*R)]
    cv2.polylines(v,f(D['zon']),True,(255,255,255));cv2.polylines(v,f(D['rio']),True,(255,120,0))
    for g in AP:cv2.polylines(v,f(g[0]),True,(80,80,255))
    for g in D['dup']:cv2.polylines(v,f(g),True,(0,255,0))
    for q in PI+B:cv2.circle(v,tuple(np.int32((np.array(q[:2])-[X0,Z0])*R)),1,(0,200,255),-1)
    cv2.imwrite(os.environ['VER'],cv2.resize(v,None,fx=2,fy=2))
