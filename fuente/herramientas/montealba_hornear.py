# Monte Alba e Cepudo (montealba.js): hornea montealba_detalle.json y montealba_suelo.png, y quita de vincios_inst.json los árboles
# sueltos del catastro que caen donde en la ortofoto no hay copas (matorral, penedos, prado).
# uso (partiendo del vincios_inst.json de git): python3 montealba_hornear.py DIR RAIZ      DIR: vincios_tris.json (bouzas_glbtris.mjs), osm.json (ver valadares_hornear.py) y
#      orto_alba.jpg (PNOA del IGN llevada al mapa del juego, 100 px/u, origen X0,Z0; solo para clasificar: no va dentro del juego)
# Encaje: montealba_ajuste.json (TPS: curvas y edificios reconocibles, y luego ICP de las carreteras de OSM contra la calzada).
import sys,os,json,math,struct,zlib
import numpy as np,cv2
from scipy import ndimage as ndi
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
DT,RAIZ=sys.argv[1:3];AQ=os.path.dirname(os.path.abspath(__file__))
A=json.load(open(AQ+'/montealba_ajuste.json'));f=RBFInterpolator(np.array(A['src']),np.array(A['dst']),kernel='thin_plate_spline',smoothing=A['suave'],degree=1)
def Wj(ll):
    q=np.asarray(ll,float).reshape(-1,2);return f(np.c_[(q[:,0]-A['lon0'])*111320*math.cos(math.radians(A['lat0'])),-(q[:,1]-A['lat0'])*111195]*.0139)
X0,Z0,X1,Z1,R=63,86.5,80,97.5,50;W,H=int((X1-X0)*R),int((Z1-Z0)*R)
T={n:np.array(v).reshape(-1,3,3) for n,v in json.load(open(DT+'/vincios_tris.json')).items() if len(v)}
T={n:t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)] for n,t in T.items()}
def mask(ns):
    m=np.zeros((H,W),np.uint8)
    for n in ns:
        for q in T.get(n,[]):cv2.fillPoly(m,[np.int32(np.c_[(q[:,0]-X0)*R,(q[:,2]-Z0)*R]*16)],1,8,4)
    return m>0
CA,ED,AC,AG=mask(['calzada']),mask(['edificios','piezas']),mask(['aceras']),mask(['agua'])
G=np.full((H,W),np.nan,np.float32)
for n in('tierra','verde'):
    for q in T.get(n,[]):
        px=(q[:,0]-X0)*R;pz=(q[:,2]-Z0)*R;i0,i1=max(0,int(px.min())),min(W-1,int(px.max())+1);j0,j1=max(0,int(pz.min())),min(H-1,int(pz.max())+1);d=(pz[1]-pz[2])*(px[0]-px[2])+(px[2]-px[1])*(pz[0]-pz[2])
        if i1<i0 or j1<j0 or abs(d)<1e-9:continue
        I,K=np.meshgrid(np.arange(i0,i1+1)+.5,np.arange(j0,j1+1)+.5);u=((pz[1]-pz[2])*(I-px[2])+(px[2]-px[1])*(K-pz[2]))/d;v=((pz[2]-pz[0])*(I-px[2])+(px[0]-px[2])*(K-pz[2]))/d
        m=(u>=-.02)&(v>=-.02)&(u+v<=1.02);y=u*q[0,1]+v*q[1,1]+(1-u-v)*q[2,1];s=G[j0:j1+1,i0:i1+1];s[m]=np.fmax(s[m],y[m])
G=G[tuple(ndi.distance_transform_edt(np.isnan(G),return_distances=False,return_indices=True))]
def at(M,x,z):return M[min(H-1,max(0,int((z-Z0)*R))),min(W-1,max(0,int((x-X0)*R)))]
r3=lambda v:round(float(v),3);r4=lambda v:round(float(v),4)
J=cv2.resize(cv2.imread(DT+'/orto_alba.jpg'),(W,H),interpolation=cv2.INTER_AREA);J2=cv2.GaussianBlur(J,(5,5),0)
b,g,r=[J2[:,:,k].astype(float) for k in range(3)];exg=2*g-r-b;br=(r+g+b)/3;sat=np.max([r,g,b],0)-np.min([r,g,b],0)
XX,ZZ=np.meshgrid(X0+(np.arange(W)+.5)/R,Z0+(np.arange(H)+.5)/R)
bos=ndi.gaussian_filter((br<62).astype(float),2.2)>.55                       # pinar y eucalipto: masa oscura
roc=~bos&(br>92)&(exg<13);her=~bos&~roc&(exg>24)&(br>72)                     # penedos y claros; prado
lim=lambda m,k:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((k,k),np.uint8)),cv2.MORPH_CLOSE,np.ones((k,k),np.uint8))>0
roc,her=lim(roc,2),lim(her,2);tox=~bos&~roc&~her
va=ndi.binary_erosion(J.max(2)>0,iterations=6,border_value=1)                # donde la ortofoto no llega: prado al noroeste (O Freixo), matorral al sureste
bos&=va;roc&=va;her=(her&va)|(~va&(ZZ<91));tox=~bos&~roc&~her
for a,c,d in((70.95,91.0,.27),(72.80,91.42,.24),(70.33,91.50,.10)):          # el césped de la capela, del miradoiro y de la Casa das Novenas
    k=np.hypot(XX-a,ZZ-c)<d;her|=k;bos&=~k;roc&=~k;tox&=~k
print('bosque %.2f toxo %.2f roca %.2f prado %.2f'%tuple(m.mean() for m in(bos,tox,roc,her)))
baja=lambda m:ndi.gaussian_filter(m.astype(np.float32),.9)[:H//2*2,:W//2*2].reshape(H//2,2,W//2,2).mean((1,3))
cv2.imwrite(os.path.join(RAIZ,'montealba_suelo.png'),np.clip(np.dstack([baja(roc),baja(her),baja(tox)])*255+.5,0,255).astype(np.uint8),[int(cv2.IMWRITE_PNG_COMPRESSION),9])
D={'v':1,'mascara':[X0,Z0,(W//2*2)/R,(H//2*2)/R]}
# ---- pistas y senderos de OSM, a trozos fuera de la calzada
O=json.load(open(DT+'/osm.json'));D['pis']=[];PI=np.zeros((H,W),np.uint8)
for w in O:
    h=w['t'].get('highway')
    if h not in('track','path','footway','steps') or len(w['p'])<2:continue
    P=Wj(w['p'])
    if P[:,0].max()<X0+.6 or P[:,0].min()>X1-.6 or P[:,1].max()<Z0+1 or P[:,1].min()>Z1-.6:continue
    # solo lo del monte: entre la carretera de abajo y la ladera del Cepudo
    q=[P[0]]
    for a,e in zip(P,P[1:]):
        n=max(1,int(np.hypot(*(e-a))/.05));q+=[a+(e-a)*k/n for k in range(1,n+1)]
    an=.030 if h=='track' else .014;cur=[]
    def cierra():
        if len(cur)>=4:
            D['pis'].append([1 if h=='track' else 2 if h=='steps' else 0,[v for p in cur for v in(r3(p[0]),r3(p[1]))]])
            cv2.polylines(PI,[np.int32([[(p[0]-X0)*R,(p[1]-Z0)*R] for p in cur])],False,1,4 if h=='track' else 2)
    for p in q:
        ok=X0+.5<p[0]<X1-.5 and Z0+.9<p[1]<Z1-.5 and not at(CA,*p) and not at(ED,*p) and not at(AG,*p)
        if ok:cur.append(p)
        else:cierra();cur=[]
    cierra()
print('pistas',len(D['pis']),sum(len(p[1])//2 for p in D['pis']))
# ---- solares (los pone montealba.js): capela, Casa das Novenas, miradoiro, restaurante
SOL=[(70.95,91.0,.30),(70.33,91.50,.12),(71.32,92.10,.24),(72.80,91.42,.24),(72.84,92.02,.16)]
libre=lambda x,z,m=0:all(math.hypot(x-a,z-c)>d+m for a,c,d in SOL)
dC=ndi.distance_transform_edt(~(CA|AC))/R;dE=ndi.distance_transform_edt(~ED)/R;dP=ndi.distance_transform_edt(PI==0)/R
borde=np.minimum(np.minimum(XX-X0,X1-XX),np.minimum(ZZ-Z0,Z1-ZZ));rng=np.random.default_rng(502)
def reparte(M,sep,pr,mx):
    cd=np.argwhere(M);rng.shuffle(cd);cel={};o=[]
    for j,i in cd[:400000]:
        if rng.random()>pr:continue
        x,z=X0+(i+rng.random())/R,Z0+(j+rng.random())/R;a,c=int(x/sep),int(z/sep)
        if any(math.hypot(x-u,z-v)<sep for p in(a-1,a,a+1) for q in(c-1,c,c+1) for u,v in cel.get((p,q),())):continue
        cel.setdefault((a,c),[]).append((x,z));o.append((x,z))
        if len(o)>=mx:break
    return o
base=(borde>.35)&(dC>.03)&(dE>.05)&(dP>.022)&~AG
D['roc']=[[r3(x),r3(z),r4(at(G,x,z)),r3(.016+.042*rng.random()**2),int(rng.integers(0,1000))] for x,z in reparte(roc&base,.105,.9,1500) if libre(x,z,-.05)]
D['mat']=[[r3(x),r3(z),r4(at(G,x,z)),r3(.012+.016*rng.random()),int(rng.choice([0,0,0,1,1,2,3]))] for x,z in reparte((tox|(ndi.binary_dilation(tox,iterations=2)&roc))&base,.080,.8,6500) if libre(x,z)]
def emp(b,F):   # como png_empaqueta.py, pero con las filas sin filtrar: pesa la mitad
    d=len(b).to_bytes(4,'little')+b;w=2048;h=math.ceil(math.ceil(len(d)/3)/w);d=d.ljust(w*h*3,b'\0');ch=lambda t,q:struct.pack('>I',len(q))+t+q+struct.pack('>I',zlib.crc32(t+q))
    open(F,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\0'+d[k*w*3:(k+1)*w*3] for k in range(h)),9))+ch(b'IEND',b''))
# ---- árboles: fuera los del catastro donde no hay bosque, y nuevos en las masas oscuras
IP=os.path.join(RAIZ,'vincios_inst.json');IN=json.load(open(IP));n0=len(IN['arboles']);dB=ndi.distance_transform_edt(~bos)/R
def queda(a):
    x,z=a[0],a[1]
    if not(X0+.3<x<X1-.3 and Z0+.3<z<Z1-.3):return True
    return at(bos,x,z) or at(dB,x,z)<.06 and libre(x,z) and at(dP,x,z)>.03
IN['arboles']=[a for a in IN['arboles'] if queda(a) and libre(a[0],a[1])];print('árboles del catastro quitados',n0-len(IN['arboles']))
s=json.dumps(IN,separators=(',',':'));open(IP,'w').write(s);emp(s.encode(),os.path.join(RAIZ,'vincios_inst_json.png'))
KY=cKDTree(np.array([a[:2] for a in IN['arboles']]));D['arb']=[]
for x,z in reparte(bos&base&(dP>.035),.125,.9,3600):
    if KY.query((x,z))[0]<.1 or not libre(x,z,.02):continue
    t=rng.random();e=0 if t<.5 else 1 if t<.86 else 2;D['arb'].append([r3(x),r3(z),r4(at(G,x,z)),e,r3(rng.uniform(.034,.056)),r3([.33,.27,.17][e]*rng.uniform(.75,1.2))])
# pinos y carballos sueltos en el matorral, y la arboleda del merendero del Cepudo
for x,z in reparte((tox|her)&base&(dP>.03),.42,.6,170):
    if libre(x,z,.03):D['arb'].append([r3(x),r3(z),r4(at(G,x,z)),int(rng.choice([1,2,2])),r3(rng.uniform(.024,.040)),r3(rng.uniform(.10,.20))])
print({k:len(v) for k,v in D.items() if isinstance(v,list)});s=json.dumps(D,separators=(',',':'));open(os.path.join(RAIZ,'montealba_detalle.json'),'w').write(s);print(len(s)//1024,'KB')
