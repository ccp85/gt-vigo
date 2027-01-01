# Fábrica de Citroën, Zona Franca y polígono de O Caramuxo (citroen.js): naves, cierre de la avenida, muro pintado de la senda, campas y autobuses.
# uso, desde la raíz del repo y DESPUÉS de ribeira_hornear.py DIR N:  python3 fuente/herramientas/citroen_hornear.py DIR [previa.jpg]
#  DIR: el de ribeira_hornear.py (rbN_tris.json, rbN_cls.npy, oj_N.jpg, ov.json)
# Cada nave lleva la planta del bloque que ya tenía el mapa (encaja con sus calles) o, donde el mapa estaba mal o vacío, una planta a mano sobre la ortofoto;
# el tipo de pared y la altura son de Street View (mayo y junio de 2026). La cubierta se parte aquí en franjas (dientes de sierra, dos aguas, arco).
# Salida: citroen.json; además quita de ribeira_n.json lo que pisa y pinta de solado las campas en ribeira_n_suelo.png
import sys,json,math,collections
import numpy as np,cv2
from scipy import ndimage as ndi
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import affinity
DT=sys.argv[1];X0,Z0,X1,Z1=28.,53.5,81.,82.;R2=200;WW,HH=int((X1-X0)*R2),int((Z1-Z0)*R2);r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
T={k:np.array(v,np.float32).reshape(-1,3,3) for k,v in json.load(open(DT+'/rbN_tris.json')).items()}
def masc(ns):
    m=np.zeros((HH,WW),np.uint8)
    for n in ns:
        for t in T.get(n,[]):cv2.fillPoly(m,[np.int32((t[:,[0,2]]-[X0,Z0])*R2*16)],1,8,4)
    return m
VIE=masc(['edificios']);CAL=masc(['calzada','puentes']);ACE=masc(['aceras']);nc,LAB,ST,_=cv2.connectedComponentsWithStats(VIE)
R=50;H,W=int((Z1-Z0)*R),int((X1-X0)*R);G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde','verde_paseo','aceras','calzada'):
    for q in T.get(n,[]):
        px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d;m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))];at=lambda x,z:float(G[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))])
A_=lambda L:[(56+x/85,59+z/85) for x,z in L]          # puntos leídos en la vista de la fábrica
B_=lambda L:[(40.8+x/85,66.8+z/85) for x,z in L]      # ídem, en la del polígono
def comp(x,z,eps=2.2):
    i,j=int((x-X0)*R2),int((z-Z0)*R2);s=LAB[max(0,j-12):j+13,max(0,i-12):i+13];k=s[s>0]
    if not len(k):return None,0
    k=int(np.bincount(k).argmax());x_,y_,w,h,a=ST[k];m=(LAB[y_:y_+h,x_:x_+w]==k).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    c=max(cs,key=cv2.contourArea);c=cv2.approxPolyDP(c,eps,True).reshape(-1,2);return Polygon([(X0+(x_+p[0]+.5)/R2,Z0+(y_+p[1]+.5)/R2) for p in c]).buffer(0),k
# ---- naves: (nombre, planta o punto del bloque, alto en metros, pared, cubierta, paso de los dientes, color de la cubierta)
#  paredes: 0 chapa blanca, 1 blanca con friso de lunas, 2 lamas negras, 3 hormigón en bandas, 4 oficina parda, 5 Consorcio, 6 blanca con ribete rojo, 7 friso verde,
#           8 hormigón viejo con ventanal, 9 crema con zócalo azul, 10 tres plantas blancas, 11 chapa gris azulada, 12 blanca con lunas rojas, 13 bloque con pintadas, 14 Vitrasa, 15 tienda verde
#  cubiertas: s dientes de sierra (paralelos al lado largo), S (al corto), d a dos aguas, D varias a dos aguas, a arco, p plana con peto
B='#e6e8e8';GR='#9b9ea0'
N=[('ceva',(71.2,60.5),8,2,'p',0,'#5d6264'),('n689',(72.8,60.1),9,0,'d',0,B),('oficina',[(69.04,61.42),(69.62,61.30),(69.66,61.76),(69.08,61.88)],13,3,'p',0,'#a8a49a'),
 ('a685',(70.2,63.),12,0,'s',.2,B),('n386',A_([(640,402),(838,352),(1016,327),(1000,512),(606,580),(614,505),(636,500)]),12.5,1,'s',.2,B),('w386',(62.95,64.9),10,0,'D',.33,B),('v386',(62.6,65.),10,0,'D',.3,B),
 ('n505',A_([(440,513),(523,513),(521,590),(455,631),(359,656),(376,600),(420,525)]),10,0,'p',0,B),('b462',A_([(360,660),(483,632),(775,568),(765,768),(475,830),(347,864)]),12,0,'s',.2,GR),('n568',A_([(357,662),(327,715),(320,742),(272,776),(343,762)]),8,0,'p',0,B),('s567',A_([(256,787),(343,768),(343,862),(236,868)]),11,0,'p',0,'#4a5258'),
 ('n392',A_([(790,587),(1078,522),(1110,517),(1112,585),(792,650)]),14,0,'p',0,B),('r392',A_([(792,652),(1112,587),(1114,643),(794,704)]),12,0,'p',0,'#8c4a48'),('n696',A_([(1126,524),(1560,442),(1560,528),(1124,630)]),11,0,'s',.2,GR),
 ('ne',(73.9,63.7),10,0,'D',.5,B),('n461',(62.8,69.1),10,0,'p',0,B),('n569',(60.,69.8),8,0,'p',0,B),('n459',(62.,70.3),9,0,'D',.4,B),('of391',(67.4,62.6),14,4,'p',0,'#b9b3a6'),('n504',(61.7,64.7),5,2,'p',0,'#3c4042'),('n674',(73.6,62.5),8,11,'s',.2,GR),
 ('consorcio',(57.2,69.4),9,5,'a',0,B),('gkn',(57.,71.),10,0,'s',.22,'#dcdccb'),('n538',(58.7,72.2),9,11,'s',.2,GR),('n544',(57.4,73.3),10,0,'s',.25,B),('n194',(55.35,72.1),7,0,'p',0,B),('n199',(55.95,71.4),7,11,'p',0,B),
 ('e214',(54.8,69.3),8,10,'p',0,'#c9c3b4'),('e234',(54.4,69.7),8,7,'d',0,B),('e230',(54.05,70.1),8,0,'d',0,B),('e229',(53.6,70.45),8,11,'p',0,'#b9c2c8'),('e231',(53.85,70.9),7,15,'p',0,B),('e176',(53.5,71.3),7,15,'p',0,'#bcc4c6'),
 ('e171',(52.6,71.3),8,6,'D',.35,'#a86a62'),('e170',(52.27,71.74),9,8,'d',0,'#cfd0cc'),('e164',(51.85,72.4),7,11,'p',0,'#b9b9b4'),('e169',(52.4,72.7),8,15,'d',0,'#a9c4bb'),
 ('vitrasa',(50.9,73.3),10,14,'p',0,B),('e331',(48.2,74.),8,11,'d',0,'#7f9bb4'),('e333',(48.6,74.9),8,0,'s',.25,B),('e49',(49.5,74.5),7,15,'p',0,'#b5b5b0'),('e317',(48.9,75.6),7,13,'d',0,'#a1605a'),
 ('c175',(53.6,67.95),8,11,'s',.22,'#7f9a92'),('c236',(54.4,67.8),8,6,'d',0,'#9a6a66'),('c173',(52.6,68.4),9,10,'p',0,'#b9c4c2'),('c174',(52.85,68.1),8,7,'p',0,'#a9b9b4'),
 ('c160',(51.35,69.1),9,11,'s',.25,'#8fa9c4'),('c310',(50.5,70.),9,13,'D',.45,'#a5a7a6'),('c338',(49.4,69.95),8,6,'d',0,'#a5625a'),('c316',B_([(696,433),(773,398),(790,413),(714,463)]),9,7,'s',.22,B),('c313',(50.,71.1),9,6,'D',.5,B),
 ('c329',(48.3,72.2),12,12,'D',.55,'#d9dcdc'),('c347',(47.3,72.7),9,8,'D',.4,'#8d8e8a'),('c346',(46.9,73.5),9,13,'D',.4,'#a1716a'),('c357',(46.1,73.2),8,9,'d',0,B),('c356',(45.4,74.4),10.5,9,'s',.28,B),
 ('c136',(43.5,74.45),11,10,'p',0,B),('c125',(44.6,73.1),9,11,'s',.3,'#8d9fb4'),('c344',(47.15,71.2),9,0,'D',.3,'#d5d2cc'),('c341',(48.5,70.6),9,7,'s',.25,'#a9bdb4'),('c360',(46.5,71.7),8,8,'d',0,'#9fa39f'),('c359',(46.3,72.3),7,13,'p',0,'#a3a5a2'),('c45',(45.6,72.3),9,0,'s',.25,B),('c138',(42.25,74.75),8,0,'d',0,B),('c141',(41.5,74.75),9,0,'D',.4,B),('c311',(49.8,68.4),9,0,'p',0,'#c2c4c4')]
S=json.load(open('lagares.json'));SP=np.c_[S['x'],S['z']];LSE=LineString(SP)
ED=[];QU=[];usados=set();oc=None;hechas=[]
def tira(P,ux,uz,cortes,f):
    # parte la planta en franjas perpendiculares a (ux,uz); f(u): alto por encima del alero
    an=math.atan2(uz,ux);Q=affinity.rotate(P,-an,origin=(0,0),use_radians=True);x0,y0,x1,y1=Q.bounds;o=[];c=[x0]+[q for q in cortes if x0+1e-4<q<x1-1e-4]+[x1]
    for a,b in zip(c[:-1],c[1:]):
        g=Q.intersection(box(a,y0-1,b,y1+1))
        for p in getattr(g,'geoms',[g]):
            if p.geom_type!='Polygon' or p.area<2e-5:continue
            p=affinity.rotate(p,an,origin=(0,0),use_radians=True);o.append((p,a,b))
    return Q,o,an
for nom,pl,al,pa,cu,paso,col in N:
    if isinstance(pl,tuple):
        P,k=comp(*pl)
        if P is None:print('SIN BLOQUE',nom);continue
        if k in usados:print('repetido',nom);continue
        usados.add(k);QU.append(P.buffer(.015))
    else:P=Polygon(pl).buffer(0)
    if P.geom_type!='Polygon':P=max(P.geoms,key=lambda g:g.area)
    for h in hechas:P=P.difference(h.buffer(.004))
    if P.geom_type!='Polygon':P=max(P.geoms,key=lambda g:g.area)
    P=P.difference(LSE.buffer(.16))
    if P.geom_type!='Polygon':P=max(P.geoms,key=lambda g:g.area)
    P=P.simplify(.006);hechas.append(P);m=np.zeros((HH,WW),np.uint8);cv2.fillPoly(m,[np.int32((np.array(P.exterior.coords)-[X0,Z0])*R2)],1);n=m.sum();pc=CAL[m>0].mean();d=LSE.distance(P)
    if pc>.05 or d<.14:print('OJO',nom,'calzada',round(float(pc),3),'senda',round(d,3))
    q=np.array(P.minimum_rotated_rectangle.exterior.coords);a,b=q[1]-q[0],q[2]-q[1];L=a if np.hypot(*a)>=np.hypot(*b) else b;L=L/np.hypot(*L);c_=np.array([-L[1],L[0]])
    ys=[at(*p) for p in P.exterior.coords];y0=float(np.percentile(ys,70));yi=min(ys);yt=y0+al*.025
    # eje de las franjas: perpendicular a la cumbrera
    ej=c_ if cu in'sdDa' else L;u=lambda p:p[0]*ej[0]+p[1]*ej[1];us=[u(p) for p in P.exterior.coords];a0,a1=min(us),max(us);an=a1-a0;fr=[]
    if cu=='s':
        k=max(1,round(an/paso));p_=an/k;h=min(.075,p_*.42);cor=[a0+p_*i for i in range(1,k)];fn=[(a0+p_*i,a0+p_*(i+1),0.,h) for i in range(k)]
    elif cu in'dD':
        k=1 if cu=='d' else max(1,round(an/paso));p_=an/k;h=min(.075,p_*.17);cor=sorted([a0+p_*i/2 for i in range(1,2*k)]);fn=[x for i in range(k) for x in((a0+p_*i,a0+p_*(i+.5),0.,h),(a0+p_*(i+.5),a0+p_*(i+1),h,0.))]
    elif cu=='a':
        k=8;p_=an/k;h=min(.06,an*.12);cor=[a0+p_*i for i in range(1,k)];g=lambda t:h*math.sin(math.pi*t);fn=[(a0+p_*i,a0+p_*(i+1),g(i/k),g((i+1)/k)) for i in range(k)]
    else:cor=[];fn=[(a0,a1,-.012,-.012)]
    _,tr,_=tira(P,ej[0],ej[1],cor,None);PO=[]
    for p,a,b in tr:
        mi=(a+b)/2;f=min(fn,key=lambda q:abs((q[0]+q[1])/2-mi));PO.append([[r4(v) for c in list(p.exterior.coords)[:-1] for v in c],r4(f[0]),r4(f[1]),r4(f[2]),r4(f[3])])
    ED.append(dict(n=nom,y=[r4(yi),r4(y0),r4(yt)],w=pa,c=col,t=cu,e=[r4(ej[0]),r4(ej[1])],k=[r4(v) for v in cor],f=[[r4(v) for v in q] for q in fn],p=[r4(v) for c in list(P.exterior.coords)[:-1] for v in c],o=PO))
print('naves',len(ED),'franjas',sum(len(e['o']) for e in ED))
# ---- lo que se quita: los bloques viejos de dentro de la fábrica y los de debajo de cada nave
FAB=Polygon(A_([(345,655),(440,505),(540,420),(840,330),(1060,270),(1065,205),(1455,140),(1565,340),(1562,535),(1118,660),(790,715),(765,830),(725,865),(600,1005),(405,1010),(270,955),(225,880),(262,770)]))
QU=[q for q in QU if not q.within(FAB.buffer(.05))]+[FAB]+[Polygon(e['p'] and np.array(e['p']).reshape(-1,2)).buffer(.01) for e in ED if not Polygon(np.array(e['p']).reshape(-1,2)).within(FAB)]
# lo que queda fuera de la avenida (el ala de CEVA y la 689) va por su bloque
QUI=unary_union(QU);QP=[[r3(v) for c in list(g.simplify(.004).exterior.coords)[:-1] for v in c] for g in getattr(QUI,'geoms',[QUI])]
# ---- cierre de la avenida: por la isleta entre la avenida y la vía de servicio, que hace de explanada de la fábrica, con los huecos de las entradas
lado=lambda i,sx,sz:(lambda d:(lambda n:n if n[0]*(sx-SP[i,0])+n[1]*(sz-SP[i,1])>0 else -n)(np.array([d[1],-d[0]])/np.hypot(*d)))(SP[i+4]-SP[i-4])
CA=[]                      # todas las isletas que se cruzan; después, el camino que menos salta
for i in range(int(100.5/.05),int(117.4/.05),2):
    n=lado(i,66,67);vio=0;t0=None;c=[]
    for t in np.arange(.12,2.2,.005):
        x,z=SP[i]+n*t;a,b=int((z-Z0)*R2),int((x-X0)*R2)
        if CAL[a,b]:
            if t0 is not None and t-t0>.03:c.append(((t0+t)/2,t-t0))
            vio+=.005;t0=None
        elif vio>.34:
            if t0 is None:t0=t
            if t-t0>.34:c.append((t0+.07,.34));break
    if c:CA.append((i,n,c))
co=[[0.]*len(c) for _,_,c in CA];de=[[0]*len(c) for _,_,c in CA]
for q in range(1,len(CA)):
    for a_,(t,_) in enumerate(CA[q][2]):
        o=[co[q-1][b_]+min(.5,abs(t-u)*4)+.0004 for b_,(u,_) in enumerate(CA[q-1][2])];de[q][a_]=int(np.argmin(o));co[q][a_]=min(o)+.004*t
k=int(np.argmin(co[-1]));FE=[]
for q in range(len(CA)-1,-1,-1):
    i,n,c=CA[q];t=c[k][0];FE.append((i,*(SP[i]+n*t),t));k=de[q][k]
FE=[q for q in FE[::-1] if q[1]<67.72]
TR=[[]]
for q in FE:
    if TR[-1] and (abs(q[3]-TR[-1][-1][3])>.09 or q[0]-TR[-1][-1][0]>6 or math.hypot(q[1]-TR[-1][-1][1],q[2]-TR[-1][-1][2])>.3):TR.append([])
    TR[-1].append(q)
VA=[]
for t in TR:
    L=LineString([q[1:3] for q in t]) if len(t)>3 else None
    if L is None or L.length<.35:continue
    L=L.simplify(.012);P=[L.interpolate(v) for v in np.arange(0,L.length,.11)];y_=[at(p.x,p.y) for p in P];VA.append([[r3(p.x),r3(p.y),r4(np.median([max(y_[max(0,w-2):w+3]) for w in range(max(0,v-2),min(len(P),v+3))]))] for v,p in enumerate(P)])
print('cierre',[round(len(v)*.11,1) for v in VA])
# ---- muro pintado de la senda, junto a las cocheras (Street View): bloque, pinturas propias y malla encima
MU=[]
for i in range(int(123.35/.05),int(126.05/.05)):
    n=lado(i,49.6,76.);p=SP[i]+n*.235;MU.append(p)
L=LineString(MU).simplify(.01);MU=[L.interpolate(v) for v in np.arange(0,L.length,.13)];MU=[[r3(p.x),r3(p.y),r4(at(p.x,p.y))] for p in MU];print('muro',len(MU))
i=int(123.1/.05);n=-lado(i,50.6,73.2);d=(SP[i+4]-SP[i-4])/np.hypot(*(SP[i+4]-SP[i-4]));q=SP[i]+n*.21;FU=[r3(q[0]),r3(q[1]),r4(at(*q)),r3(math.atan2(d[1],d[0]))]
# ---- cocheras: solado, autobuses y farolas
PATIO=Polygon(B_([(705,557),(890,428),(925,492),(938,505),(888,512),(793,566),(768,640),(738,664),(700,600)])).difference(LSE.buffer(.25)).buffer(0);PATIO=max(getattr(PATIO,'geoms',[PATIO]),key=lambda g:g.area);NV=unary_union([Polygon(np.array(e['p']).reshape(-1,2)) for e in ED]);BU=[]
def bus(x,z,a):
    b=affinity.translate(affinity.rotate(box(-.12,-.034,.12,.034),a,origin=(0,0),use_radians=True),x,z)
    if b.intersects(NV.buffer(.02)) or not b.within(PATIO) or any(b.intersects(o.buffer(.012)) for o,_ in BU):return
    BU.append((b,[r3(x),r3(z),r4(max(at(*p) for p in b.exterior.coords)),r3(-a)]))
W0=np.array(MU[0][:2]);W1=np.array(MU[-1][:2]);dm=(W1-W0)/np.hypot(*(W1-W0));nm=np.array([dm[1],-dm[0]]);nm=nm if nm@(np.array([50.6,73.2])-W0)>0 else -nm;am=math.atan2(nm[1],nm[0])
for k in range(9):bus(*(W0+dm*(.55+k*.1)+nm*.33),am)
for k in range(7):bus(*(W0+dm*(1.75+k*.1)+nm*.72),am+.12)
for x,z,a in((745,585,am+1.3),(748,600,am+1.3),(752,615,am+1.3),(790,500,am+.9),(850,500,am-.5),(905,480,am+.3)):bus(*B_([(x,z)])[0],a)
print('autobuses',len(BU))
# ---- coches en el aparcamiento de la orilla, en línea a los lados de las medianas de césped (los carriles son estrechos)
CO=[];VER=(masc(['verde','verde_paseo'])>0)&(CAL==0)&(ACE==0);bx=(60.3,62.8,61.75,63.85);s_=(slice(int((bx[1]-Z0)*R2),int((bx[3]-Z0)*R2)),slice(int((bx[0]-X0)*R2),int((bx[2]-X0)*R2)));nl,lb,st,_=cv2.connectedComponentsWithStats(VER[s_].astype(np.uint8),connectivity=4);rn=np.random.default_rng(5)
for k in range(1,nl):
    if st[k][4]<1200:continue
    (cx,cz),(w,h),an=cv2.minAreaRect(np.argwhere(lb==k)[:,::-1].astype(np.float32));c=np.array([bx[0]+cx/R2,bx[1]+cz/R2]);a=math.radians(an)
    if w<h:w,h,a=h,w,a+math.pi/2
    if h/R2>.3:continue
    u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]])
    for sg in(-1,1):
        for t in np.arange(-w/R2/2+.08,w/R2/2-.07,.108):
            if rn.random()<.2:continue
            for of in np.arange(.02,.09,.005):
                p=c+u*t+v*sg*(h/R2/2+of);ba=affinity.translate(affinity.rotate(box(-.044,-.021,.044,.021),a,origin=(0,0),use_radians=True),*p);m=np.zeros((HH,WW),np.uint8);cv2.fillPoly(m,[np.int32((np.array(ba.exterior.coords)-[X0,Z0])*R2)],1);ca=CAL[m>0].mean()
                if ca>.97:break
            if ca>.9 and LSE.distance(ba)>.1:CO.append([r3(p[0]),r3(p[1]),r4(at(*p)),r3(-a)])
print('coches',len(CO))
DC=dict(ed=ED,quita=QP,fe=VA,mu=MU,fu=FU,bu=[b for _,b in BU],co=CO,patio=[r3(v) for c in list(PATIO.exterior.coords)[:-1] for v in c])
json.dump(DC,open('citroen.json','w'),separators=(',',':'));print('citroen.json',len(json.dumps(DC))//1024,'KB')
# ---- lo de ribeira.js que queda debajo
Rb=json.load(open('ribeira_n.json'));c=lambda q:Point(np.array(q).reshape(-1,2).mean(0));Z_=unary_union([QUI,NV.buffer(.01),PATIO]);LM=LineString([m[:2] for m in MU]).buffer(.09);n0=[len(Rb[k]) for k in('cub','ed','arb')]
Rb['cub']=[q for q in Rb['cub'] if not(Z_.contains(c(q[5])) or Z_.buffer(.02).contains(Polygon(np.array(q[5]).reshape(-1,2)).representative_point()))];Rb['ed']=[q for q in Rb['ed'] if not Polygon(np.array(q[8]).reshape(-1,2)).intersects(Z_)];Rb['arb']=[q for q in Rb['arb'] if not(Z_.contains(Point(q[0],q[1])) or LM.contains(Point(q[0],q[1])))]
print('ribeira_n: cubiertas, casas y árboles',n0,'->',[len(Rb[k]) for k in('cub','ed','arb')]);json.dump(Rb,open('ribeira_n.json','w'),separators=(',',':'))
J_=json.load(open('ribeira_n_jardin.json'));mx,mz,mw,mh=J_['mascara'];I=cv2.imread('ribeira_n_suelo.png',cv2.IMREAD_UNCHANGED);hi,wi=I.shape[:2];m=np.zeros((hi,wi),np.uint8);px=lambda g:np.int32([[(x-mx)/mw*wi,(z-mz)/mh*hi] for x,z in g.exterior.coords])
SOL=unary_union([PATIO,FAB.buffer(.1).difference(Polygon())]);SOL=SOL.union(NV.buffer(.12))
for g in getattr(SOL,'geoms',[SOL]):cv2.fillPoly(m,[px(g)],255)
ya=np.zeros((hi,wi),bool);zz,xx=np.mgrid[0:hi,0:wi];xx=mx+(xx+.5)/wi*mw;zz=mz+(zz+.5)/hi*mh
for q in((25.2,68.4,35.76,73.4),(61.5,65.5,83.5,80.2),(80.6,43.6,91,52.2),(53,45,73.5,60)):ya|=(xx>q[0])&(xx<q[2])&(zz>q[1])&(zz<q[3])
m[ya]=0;k=m>0;I[...,0][k]=255;I[...,1][k]=0;I[...,2][k]=0;cv2.imwrite('ribeira_n_suelo.png',I)     # BGR: el azul es el solado
if len(sys.argv)>2:
    J=cv2.imread(DT+'/oj_N.jpg');V=np.zeros((HH,WW,3),np.uint8);V[CAL>0]=(95,95,95);V[ACE>0]=(150,150,180);V[VIE>0]=(150,70,70);V=cv2.resize(V,(WW//2,HH//2));V=cv2.addWeighted(V,.62,J[:V.shape[0],:V.shape[1]],.38,0);f=lambda p:(int((p[0]-X0)*100),int((p[1]-Z0)*100))
    for e in ED:
        P=np.array(e['p']).reshape(-1,2);cv2.polylines(V,[np.int32([f(p) for p in P])],True,(0,255,255),2);c=f(P.mean(0));cv2.putText(V,e['n'],(c[0]-20,c[1]),0,.45,(0,0,0),4);cv2.putText(V,e['n'],(c[0]-20,c[1]),0,.45,(255,255,255),1)
        for o in e['o']:cv2.polylines(V,[np.int32([f(p) for p in np.array(o[0]).reshape(-1,2)])],True,(0,160,160),1)
    for t in VA+[MU]:cv2.polylines(V,[np.int32([f(p) for p in t])],False,(0,0,255),3)
    for b,_ in BU:cv2.fillPoly(V,[np.int32([f(p) for p in b.exterior.coords])],(0,220,0))
    for q in CO:cv2.circle(V,f(q),3,(255,255,0),-1)
    cv2.polylines(V,[np.int32([f(p) for p in PATIO.exterior.coords])],True,(255,160,0),1);cv2.circle(V,f(FU),6,(0,120,255),-1)
    cv2.polylines(V,[np.int32([f(p) for p in SP])],False,(255,0,255),2);cv2.imwrite(sys.argv[2],V)
