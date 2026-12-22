# Hornea los datos de coiabarrio.js: coiabarrio_datos.json y coiabarrio_suelo.png (raíz del repo).
# Entradas (carpeta de trabajo, no van en el repo):
#   osm.json   elementos de la API de OpenStreetMap del recuadro 42.2109..42.2276, -8.7554..-8.7335 (© colaboradores de OSM, ODbL)
#   comp.json  edificios del juego sacados de la escena: [x,z,y0,y1,material,[[ax,az,bx,bz,nx,nz,y0,y1,u0,u1,pl0,pl1],...]]
#   tier.json  triángulos de tierra, verde, aceras y calzada de la zona
#   oj.png     ortofoto PNOA del IGN llevada a coordenadas del juego (100 px/u, desde 53.1,45); solo para medir color, no es textura
#   tr.py      lat/lon -> juego: ajuste_calles_pares.csv y, encima, un campo de corrección que encaja las plantas de OSM con las del juego
import json,numpy as np,cv2,sys,collections
from tr import tr
from shapely.geometry import Polygon,LineString,Point,MultiPoint
from shapely.ops import polygonize,unary_union
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
RAIZ=sys.argv[1] if len(sys.argv)>1 else './';K=.0139
X0,Z0,X1,Z1=53.1,45.0,73.5,60.0;RR=200;W,H=int((X1-X0)*RR),int((Z1-Z0)*RR)
E=json.load(open('osm.json'));Co=json.load(open('comp.json'));T=json.load(open('tier.json'))
nd={q['id']:(q['lat'],q['lon']) for q in E if q['type']=='node'}
ids=list(nd);PT=dict(zip(ids,tr([nd[i] for i in ids])))
way={q['id']:q for q in E if q['type']=='way'}
pol=lambda q:np.array([PT[i] for i in q['nodes'] if i in PT])
px=lambda P:np.int32(np.round((np.asarray(P)-[X0,Z0])*RR*16))
# ---------------------------------------------------------------- suelo
# 0 nada(tierra tal cual) 1 césped 2 césped seco/tierra 3 losa clara 4 asfalto de aparcamiento 5 sauló/arena 6 carril bici
# 7 caucho rojo 8 césped artificial 9 pista azul 10 pista roja 11 ladrillo rosado 12 hormigón de patio 13 raya blanca 14 agua 15 caucho verde
C=np.zeros((H,W),np.uint8)
oj=cv2.imread('oj.png').astype(np.float32);oj=cv2.GaussianBlur(oj,(0,0),1.6)
B,G,R=oj[...,0]+1,oj[...,1]+1,oj[...,2]+1;V=(R+G+B)/3
ver=(G>R*1.03)&(G>B*1.07);seco=(R>B*1.18)&~ver&(V>70);gris=~ver&~seco
c0=np.where(ver,1,np.where(seco,2,12)).astype(np.uint8)
c0=cv2.medianBlur(c0,9)
# en sombra el gris no dice nada: se rellena con lo más votado alrededor
osc=(V<62)&(c0==12);cnt=[ndi.uniform_filter(((c0==k)&~osc).astype(np.float32),41) for k in(1,2,12)]
c0[osc]=np.array([1,2,12],np.uint8)[np.argmax(cnt,0)][osc]
C=cv2.resize(c0,(W,H),interpolation=cv2.INTER_NEAREST);C=cv2.medianBlur(C,11)
def pinta(P,k): cv2.fillPoly(C,[px(P)],k,lineType=cv2.LINE_8,shift=4)
def linea(P,k,m): cv2.polylines(C,[px(P)],False,k,max(1,int(round(m*K*RR))),cv2.LINE_8,4)
AP=[]
for q in way.values():
    t=q.get('tags',{});P=pol(q)
    if len(P)<3 or P[:,0].max()<X0 or P[:,0].min()>X1 or P[:,1].max()<Z0 or P[:,1].min()>Z1: continue
    if t.get('landuse')=='grass' or t.get('leisure')=='garden': pinta(P,1)
    if t.get('amenity')=='parking' and t.get('parking') not in('underground','multi-storey','rooftop') and q['nodes'][0]==q['nodes'][-1]: pinta(P,4);AP.append(P)
ANCHO={'service':4.6,'residential':6,'unclassified':6,'living_street':5,'pedestrian':4}
for q in way.values():
    t=q.get('tags',{});h=t.get('highway')
    if not h or t.get('tunnel') or t.get('indoor')=='yes': continue
    P=pol(q);
    if len(P)<2: continue
    if h=='pedestrian' and t.get('area')=='yes': pinta(P,3)
    elif h in('service',): linea(P,4,ANCHO[h])
for q in way.values():
    t=q.get('tags',{});h=t.get('highway');P=pol(q)
    if h in('footway','path','steps') and len(P)>1 and t.get('footway') not in('crossing',) : linea(P,5 if t.get('surface') in('unpaved','ground','dirt','fine_gravel','gravel','compacted') else 3,2.4)
    elif h=='pedestrian' and t.get('area')!='yes' and len(P)>1: linea(P,3,4.2)
for q in way.values():
    if q.get('tags',{}).get('highway')=='cycleway': linea(pol(q),6,2.2)
# Praza da Miñoca: paseos de ladrillo rosado dentro de la plaza
MI=Polygon([(67.1,51.0),(68.45,50.75),(69.75,52.05),(68.1,53.7),(66.2,52.3)])
for q in way.values():
    t=q.get('tags',{});h=t.get('highway');P=pol(q)
    if h in('footway','pedestrian','path') and len(P)>1 and MI.contains(Point(*P.mean(0))):
        (pinta if t.get('area')=='yes' else (lambda P,k:linea(P,k,3.4)))(P,11)
_m=np.zeros((H,W),np.uint8);cv2.fillPoly(_m,[px([(67.2,51.2),(68.4,50.95),(69.6,52.05),(68.1,53.5),(66.4,52.3)])],1,shift=4);C[(_m>0)&(C==12)]=5
def lados(P):
    r=cv2.minAreaRect(np.float32(P));b=cv2.boxPoints(r);a,b_=b[1]-b[0],b[2]-b[1]
    c=np.array(r[0]);l1,l2=np.hypot(*a),np.hypot(*b_)
    return (c,a/l1,l1,b_/l2,l2) if l1>=l2 else (c,b_/l2,l2,a/l1,l1)
PISTAS=[]
def raya(c,u,v,pts,m=.12): linea([c+u*a+v*b for a,b in pts],13,m)
def arco(c,u,v,x,y,r,a0,a1,m=.12): linea([c+u*(x+r*np.cos(a))+v*(y+r*np.sin(a)) for a in np.linspace(a0,a1,24)],13,m)
for q in way.values():
    t=q.get('tags',{});L=t.get('leisure')
    if L not in('pitch','playground'): continue
    P=pol(q)
    if len(P)<4: continue
    m=P.mean(0)
    if not(X0<m[0]<X1 and Z0<m[1]<Z1): continue
    if L=='playground': pinta(P,7 if q['id']%2 else 15);PISTAS.append(['xogos',*map(float,m)]);continue
    c,u,l,v,w=lados(P);lm,wm=l/K,w/K;sp=t.get('sport','')
    if 'boules' in sp or 'Petanca' in t.get('description',''): pinta(P,5);continue
    if lm>70: k=8
    else: k={0:9,1:10,2:12}[q['id']%3] if sp!='basketball' else 10
    pinta(P,k)
    if lm>70: # campo de fútbol
        a,b=l/2-.035,w/2-.035;s=K
        raya(c,u,v,[(-a,-b),(a,-b),(a,b),(-a,b),(-a,-b)],.35);raya(c,u,v,[(0,-b),(0,b)],.35);arco(c,u,v,0,0,9.15*s,0,6.29,.35)
        for g in(-1,1):
            for d,e in((16.5,20.16),(5.5,9.16)): raya(c,u,v,[(g*a,-e*s),(g*(a-d*s),-e*s),(g*(a-d*s),e*s),(g*a,e*s)],.35)
        PISTAS.append(['futbol',float(c[0]),float(c[1]),float(np.arctan2(u[1],u[0])),float(l),float(w)])
    elif lm>16:
        a,b=l/2-.8*K,w/2-.8*K
        raya(c,u,v,[(-a,-b),(a,-b),(a,b),(-a,b),(-a,-b)],.3);raya(c,u,v,[(0,-b),(0,b)],.3);arco(c,u,v,0,0,1.8*K,0,6.29,.3)
        for g in(-1,1): arco(c,u,v,g*a,0,min(6.2*K,b*.9),np.pi/2 if g>0 else -np.pi/2,1.5*np.pi if g>0 else np.pi/2,.3)
        PISTAS.append(['pista',float(c[0]),float(c[1]),float(np.arctan2(u[1],u[0])),float(l),float(w)])
for i in(1472322190,556584299): pinta(pol(way[i]),14)
# solo donde el juego tiene tierra o verde
M=np.zeros((H,W),np.uint8)
for nm in('tierra','verde','verde_paseo'):
    t=np.array(T.get(nm,[])).reshape(-1,3,3)
    for q in t: cv2.fillPoly(M,[px(q[:,[0,2]])],1,shift=4)
CZ=np.zeros((H,W),np.uint8)
for nm in('calzada','aceras'):
    for q in np.array(T[nm]).reshape(-1,3,3): cv2.fillPoly(CZ,[px(q[:,[0,2]])],1 if nm=='aceras' else 2,shift=4)
# ---------------------------------------------------------------- edificios
FO=[]
for i,c in enumerate(Co):
    seg=[LineString([(w[0],w[1]),(w[2],w[3])]) for w in c[5]]
    ps=list(polygonize(unary_union(seg))) if len(seg)>2 else []
    if ps: p=unary_union(ps)
    elif len(seg)>1:
        p=MultiPoint([x for s in seg for x in s.coords]).convex_hull
    else: p=None
    if p is not None and p.geom_type=='MultiPolygon': p=max(p.geoms,key=lambda g:g.area)
    FO.append(p if p is not None and p.geom_type=='Polygon' and p.area>1e-4 else None)
ALT=np.full((H,W),-9,np.float32);IDX=np.full((H,W),-1,np.int32)
for i in sorted(range(len(Co)),key=lambda i:Co[i][3]):
    if FO[i] is None: continue
    m=np.zeros((H,W),np.uint8) if False else None
    P=px(np.array(FO[i].exterior.coords));cv2.fillPoly(ALT,[P],Co[i][3],shift=4);cv2.fillPoly(IDX,[P],i,shift=4)
at=lambda A,x,z,d:A[int((z-Z0)*RR),int((x-X0)*RR)] if X0<x<X1-.01 and Z0<z<Z1-.01 else d
# paleta (sRGB 0-1) sacada a ojo de Street View, mayo de 2026. tipo 2 enlucido, 3 piedra o ladrillo
EST={'V':[(.19,.23,.30,2)],'G':[(.86,.80,.62,2)],'B':[(.80,.73,.65,2),(.78,.70,.60,2)],
 'O':[(.72,.45,.37,2),(.86,.67,.38,2),(.75,.50,.40,2)],'S':[(.66,.69,.55,2),(.90,.90,.87,2),(.66,.69,.55,2),(.87,.80,.66,2)],
 'T':[(.77,.71,.66,3),(.79,.75,.69,3)],'N':[(.73,.73,.70,2)],'K':[(.45,.46,.48,2)],'W':[(.92,.92,.90,2)],
 'C':[(.89,.83,.69,2),(.90,.86,.76,2)],'R':[(.66,.37,.28,3)],'M':[(.55,.50,.46,2)],'P':[(.80,.66,.56,2)],'L':[(.76,.77,.77,3),(.80,.79,.76,3)],
 'F':[(.30,.33,.36,2)],'Q':[(.46,.38,.31,3)]}
ZE=[ # x0,z0,x1,z1,estilo(s),plantas mínimas
 (62.5,47.9,64.25,50.1,'P',5),(62.5,47.9,64.25,50.1,'Q',1),(62.45,52.45,63.5,53.4,'F',1),(68.5,54.0,69.1,54.62,'T',8), # Alcampo, centro de saúde, Hesperia
 (67.45,55.9,68.2,56.7,'C',4),(66.9,56.0,67.45,57.0,'L',4),(68.7,55.0,69.45,55.8,'B',4),(68.3,52.4,70.1,53.95,'L',5),(68.3,54.62,70.2,56.6,'KCW',4),
 (58.7,51.8,62.6,53.0,'V',8),(52.8,50.2,55.0,52.7,'G',6),(55.0,50.0,58.6,51.45,'WKB',5),(56.95,51.1,57.6,52.0,'W',7),(57.6,51.2,58.4,52.0,'K',6),
 (56.7,54.7,57.4,56.0,'B',4),(58.8,53.0,59.7,53.75,'N',6),(59.0,53.5,60.7,55.1,'O',3),(59.6,55.2,60.9,56.5,'W',7),
 (56.2,56.8,57.4,57.9,'CO',3),(57.4,56.7,58.6,57.9,'OV',3),(58.4,57.4,59.4,58.4,'N',6),(59.0,56.9,60.6,58.2,'K',5),
 (54.9,52.8,56.7,54.6,'OC',3),(56.7,53.0,58.7,55.4,'CBO',3),(58.2,46.6,62.3,50.4,'S',3),(59.0,49.8,62.5,51.4,'CKBW',6),
 (62.3,51.2,64.1,52.6,'KNC',6),(65.0,51.0,67.2,55.9,'T',5),(64.4,52.6,66.6,56.3,'CL',5),(65.4,50.3,68.0,51.4,'L',5),(67.7,49.2,70.0,50.9,'LB',5),
 (66.0,50.8,69.9,54.0,'TWCM',5),(69.6,49.0,71.6,52.0,'RTC',5),(66.9,54.5,68.8,56.6,'KT',5),(70.0,52.4,71.0,54.0,'P',4),(68.3,53.0,70.8,55.4,'CPT',5),
 (64.0,46.4,67.8,49.6,'WLB',5),(67.8,46.6,71.8,49.0,'BCLN',5)]
NOM='VGBOSTNKWCRMPLFQ';COL=[];MUR=[];TEJ=[];rng=np.random.default_rng(36209)
OJ=cv2.imread('oj.png');nest=collections.Counter()
# grupos de piezas de un mismo edificio (footprints pegados) para que compartan color
bl=[(q['id'],Polygon(pol(q)).buffer(0)) for q in way.values() if 'building' in q.get('tags',{}) and len(pol(q))>3]
bl=[(i,p) for i,p in bl if p.area>0 and p.geom_type=='Polygon'];btr=cKDTree([p.centroid.coords[0] for _,p in bl])
def edif(x,z):
    d,ii=btr.query([x,z],k=10);b=None
    for k in ii:
        e=bl[k][1].distance(Point(x,z))
        if b is None or e<b[0]: b=(e,bl[k][0])
    return b[1] if b[0]<.12 else None
OCULTA={185803401}
for i,c in enumerate(Co):
    x,z,y0,y1,mt,ws=c
    if not(52.85<x<X1-.02 and Z0+.02<z<Z1-.02): continue
    n=(y1-y0)/.0779;e=edif(x,z);sem=e if e else int(x*7)*1000+int(z*7);es=None
    if e in OCULTA: COL.append([round(x,3),round(z,3),-1]);continue
    for a,b,c_,d,s,mn in ZE:
        if a<x<c_ and b<z<d and n>=mn-.6: es=s[(sem*7919>>4)%len(s)];break
    if es is None:
        if n>=4.4: es=('CBKWCB' if x<64.2 and z>50 else 'CBTKLR')[(sem*7919>>4)%6]
        elif x<53.2 or (z<46.6): continue
        else: es='CSOWB'[(sem*7919>>4)%5]
    if n>6.4: es={'O':'B','S':'C'}.get(es,es)
    v=(sem*104729>>5)%len(EST[es]);nest[es]+=1
    COL.append([round(x,3),round(z,3),NOM.index(es)*8+v])
    if n<(1.05 if es=='F' else 2.4) or FO[i] is None: continue
    # paredes a la vista
    for w in ws:
        ax,az,bx,bz,nx,nz,wy0,wy1,u0,u1,p0,p1=w;L=np.hypot(bx-ax,bz-az)
        if L<.045 or wy1-wy0<.14: continue
        tx,tz=(bx-ax)/L,(bz-az)/L;ox,oz=-tz,tx;mx,mz=(ax+bx)/2,(az+bz)/2
        if FO[i].contains(Point(mx+ox*.006,mz+oz*.006)): ox,oz=-ox,-oz
        h=[at(ALT,ax+(bx-ax)*f+ox*.03,az+(bz-az)*f+oz*.03,-9) for f in(.2,.5,.8)];yv=max(sorted(h)[1],wy0)
        if wy1-yv<.14: continue
        pv=p0+(yv-wy0)/(wy1-wy0)*(p1-p0);MUR.append([round(float(v_),4) for v_ in(ax,az,bx,bz,ox,oz,yv,wy1,u0,u1,pv,p1)]+[NOM.index(es)*8+v,round(n)])
# tejados: color medio de la ortofoto dentro de la planta
for i,c in enumerate(Co):
    p=FO[i];x,z,y0,y1=c[:4]
    if p is None or p.area<.004 or (y1-y0)<.14 or not(X0+.1<x<X1-.1 and Z0+.1<z<Z1-.1): continue
    if edif(x,z) in OCULTA: continue
    q=p.representative_point()
    if abs(at(ALT,q.x,q.y,-9)-y1)>.01: continue
    m=np.zeros(OJ.shape[:2],np.uint8);cv2.fillPoly(m,[np.int32((np.array(p.buffer(-.02).exterior.coords if p.buffer(-.02).geom_type=='Polygon' and not p.buffer(-.02).is_empty else p.exterior.coords)-[X0,Z0])*100)],1)
    s=OJ[m>0]
    if len(s)<8: continue
    b,g,r=np.percentile(s,65,axis=0);k=0
    if r>b*1.09 and r>g*1.05: k=1          # teja o tela asfáltica rojiza
    elif min(r,g,b)>165: k=2               # chapa blanca
    elif g>r*1.07 and g>125: k=3                     # chapa verdosa
    elif b>r*1.02 and r<110: k=4           # pizarra
    else: k=5                              # grava gris
    co=[round(v_,3) for a in list(p.simplify(.004).exterior.coords)[:-1] for v_ in a]
    TEJ.append([k,round(y1,4),round(q.x,3),round(q.y,3),co])
PL=json.load(open('tops.json')) if __import__('os').path.exists('tops.json') else None
if PL: TEJ=[t for t in TEJ if (lambda k:k in PL and abs(PL[k]-t[1])<.006)(f'{t[2]},{t[3]}')]
else: json.dump([t[2:4] for t in TEJ],open('tej_pts.json','w'))
print('estilos',nest,'paredes',len(MUR),'tejados',len(TEJ),collections.Counter(t[0] for t in TEJ))
# ---------------------------------------------------------------- árboles por la ortofoto
g8=cv2.cvtColor(OJ,cv2.COLOR_BGR2GRAY).astype(np.float32);sd=np.sqrt(np.maximum(0,cv2.blur(g8*g8,(9,9))-cv2.blur(g8,(9,9))**2))
cop=(ver&(sd>9)&(V<120)).astype(np.float32);den=cv2.GaussianBlur(cop,(0,0),3)
F=2;lib=(M[::F,::F]>0)&(CZ[::F,::F]==0)&(ALT[::F,::F]<-5)
lib=cv2.erode(lib.astype(np.uint8),np.ones((5,5)))>0
Cs=C[::F,::F];lib&=~np.isin(Cs,[4,7,8,9,10,11,13,14,15,6])
den=np.where(lib,den,0);MOB=json.load(open(RAIZ+'vigo_mobiliario.json'))['arboles'];mk=cKDTree([a[:2] for a in MOB])
cand=np.argwhere(den>.42);rng.shuffle(cand);cand=cand[np.argsort(-den[cand[:,0],cand[:,1]]+rng.random(len(cand))*.35)]
ocu=np.zeros(den.shape,bool);ARB=[];hue=(G/(R+1))
for j,i in cand:
    x,z=X0+i/100,Z0+j/100
    if x<53.4 or z<45.9: continue
    if np.hypot(x-64.6,z-50.83)<.36: continue
    if ocu[j,i] or mk.query([x,z])[0]<.045: continue
    r=int(6+rng.random()*3.5);ocu[max(0,j-r):j+r+1,max(0,i-r):i+r+1]=1
    osc_=V[j,i]<58 and hue[j,i]>1.12
    ARB.append([round(x,3),round(z,3),2 if osc_ and rng.random()<.6 else (0 if rng.random()<.3 else 1),round(.75+rng.random()*.55,2)])
print('árboles',len(ARB))
ARB=ARB[:2300]
# ---------------------------------------------------------------- coches: plazas de los aparcamientos
ASF=(C==4)&(M>0)&(CZ==0)&(ALT<-5);CO=[]
for P in AP:
    c,u,l,v,w=lados(P)
    if not(X0<c[0]<X1 and Z0<c[1]<Z1): continue
    pp=Polygon(P).buffer(0);nf=max(1,int(round(w/(8.2*K))))
    for f in range(nf):
        o=(-w/2+w*(f+.5)/nf) if nf>1 else 0
        for s in np.arange(-l/2+1.6*K,l/2-1.4*K,2.55*K):
            q=c+u*s+v*o
            if rng.random()<.24 or not pp.contains(Point(*q)): continue
            es=[q+u*a*1.0*K+v*b*2.3*K for a in(-1,1) for b in(-1,0,1)]
            if all(at(ASF,e[0],e[1],False) for e in es): CO.append([round(q[0],3),round(q[1],3),round(float(-np.arctan2(v[1],v[0])+(np.pi if rng.random()<.5 else 0)),2),int(rng.integers(0,10))])
            for a in(-1.27,1.27): linea([q+u*a*K-v*2.4*K,q+u*a*K+v*2.4*K],13,.14)
print('coches',len(CO))
C[M==0]=0
C[int((57.95-Z0)*RR):,int((67.7-X0)*RR):int((71.5-X0)*RR)]=0   # el estadio lo lleva balaidos.js
C[(M>0)&(C==0)]=12
pal=np.array([[0,0,0],[106,150,70],[158,140,98],[196,190,178],[86,88,92],[205,186,146],[66,140,92],[176,74,58],[58,128,66],[58,104,150],[170,82,62],[186,132,116],[176,172,163],[238,238,234],[70,120,130],[90,140,84]],np.uint8)
from PIL import Image
im=Image.fromarray(C,'P');im.putpalette(pal.ravel().tolist()+[0]*(768-48));im.save(RAIZ+'coiabarrio_suelo.png',bits=4)
im.convert('RGB').save('suelo_v.png')
def cen(i): return pol(way[i])
# ---------------------------------------------------------------- mobiliario
SEN=[];BAN=[];CONT=[];RUI=lambda x,z:at((M>0)&(CZ==0)&(ALT<-5),x,z,False)
for q in E:
    t=q.get('tags',{})
    if q['type']!='node': continue
    x,z=PT[q['id']]
    if not(X0+.1<x<X1-.1 and Z0+.1<z<Z1-.1): continue
    if t.get('amenity')=='bench': BAN.append([round(x,3),round(z,3),None])
    if t.get('amenity')=='recycling' and (x<67.7 or z<57.9): CONT.append([round(x,3),round(z,3)])
def tang(x,z):
    b=(9,0)
    for q in way.values():
        if 'highway' not in q.get('tags',{}): continue
        P=pol(q)
        if len(P)<2 or abs(P[:,0]-x).min()>1.2 or abs(P[:,1]-z).min()>1.2: continue
        for a,c in zip(P,P[1:]):
            d=c-a;l2=d@d
            if l2<1e-9: continue
            u=np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/l2,0,1);e=np.hypot(*(a+d*u-[x,z]))
            if e<b[0]: b=(e,float(np.arctan2(d[1],d[0])))
    return round(b[1],2)
for b in BAN: b[2]=tang(b[0],b[1])
CONT=[c+[tang(*c)] for c in CONT]
nd_=0
for q in way.values():
    t=q.get('tags',{})
    if t.get('highway') not in('footway','path','pedestrian') or t.get('footway') in('crossing','sidewalk') or t.get('area')=='yes': continue
    P=pol(q)
    if len(P)<2: continue
    m=P.mean(0)
    if not(53.3<m[0]<70.2 and 48.4<m[1]<59.9): continue
    acc=.18
    for a,c in zip(P,P[1:]):
        d=c-a;l=np.hypot(*d)
        if l<1e-6: continue
        d=d/l
        while acc<l:
            nd_+=1;sd=1 if nd_%2 else -1;p=a+d*acc+np.array([-d[1],d[0]])*sd*.030
            if RUI(*p) and RUI(p[0]+d[0]*.03,p[1]+d[1]*.03) and not any(np.hypot(o[0]-p[0],o[1]-p[1])<.17 for o in SEN+BAN[-60:]):
                if nd_%3==0: BAN.append([round(float(p[0]),3),round(float(p[1]),3),round(float(np.arctan2(d[1],d[0])),2)])
                else: SEN.append([round(float(p[0]),3),round(float(p[1]),3)])
            acc+=.24
        acc-=l
print('farolas',len(SEN),'bancos',len(BAN),'contenedores',len(CONT))
emb={'col':COL,'arb':ARB};
D={'rect':[X0,Z0,X1,Z1],'nom':NOM,'mur':MUR,'tej':TEJ,'coches':CO,'far':SEN,'ban':BAN,'cont':CONT,'martino':np.round(cen(321379763),4).tolist(),'saude':[62.6,52.5],'colex':[np.round(cen(i),4).tolist() for i in(185803398,185803395)],'pistas':[[p[0]]+[round(v,4) for v in p[1:]] for p in PISTAS],
 'cristo':np.round(cen(185803401),4).tolist(),'rocio':np.round(cen(185813468),4).tolist(),'pavillon':np.round(cen(548687145),4).tolist(),
 'minoca':[np.round(cen(i),4).tolist() for i in(309799510,309799511,309799509)],'estanque':np.round(cen(1472322190),4).tolist(),'alcampo':np.round(cen(31549463),4).tolist()}
emb['est']={NOM.index(k)*8+j:list(v) for k,L in EST.items() for j,v in enumerate(L)}
js=lambda d:json.dumps(d,separators=(',',':'),ensure_ascii=False,default=float)
open(RAIZ+'coiabarrio_datos.json','w').write(js(D));open(RAIZ+'fuente/herramientas/coiabarrio_color.json','w').write(js(emb));print(len(js(D))//1024,len(js(emb))//1024,'KB')
