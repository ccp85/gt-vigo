# Playa de Patos
# Se trabaja en una carpeta aparte (la actual) con h/: tris.json y ras.npz (bouzas_glbtris.mjs y monteferro_ras.py sobre baiona.glb, ver nigran_hornear.py),
# las capturas de la ortofoto PNOA del IGN que lee monteferro_geo.py (solo como referencia de manchas y sitios) y los ficheros de antes de esta pasada
# (git show 1b61ad2:<fichero>): inst0.json=baiona_inst, extras0.json=vigo_extras, nigran0.json=nigran_detalle, canido0.json=canido_nucleo, jardin0.json=baiona_jardin.
# gg.npy: alturas del suelo de Patos medidas en el juego con __dbg.s cada 0,025 desde (-32.5, 128.5), 521 x 261.
# Orden: monteferro_hornear.py y después patos_hornear.py (completa monteferro_detalle.json). Rutas de trabajo: cambiar RAIZ.
# Praia de Patos: paseo ensanchado, vegetación de duna, aparcamientos, casetas y lajas. Coordenadas leídas sobre la ortofoto del IGN encajada en el mapa.
import json,math,numpy as np
RAIZ='/home/claude/gt-vigo/';g=np.load('gg.npy');rng=np.random.default_rng(5)
def y(x,z):
    i=min(519,max(0,int((x+32.5)/.025)));j=min(259,max(0,int((z-128.5)/.025)));q=g[j:j+2,i:i+2];q=q[q>-9];return float(q.mean()) if len(q) else -.05
r=lambda v:round(float(v),4)
N=json.load(open('h/nigran0.json'));D=json.load(open(RAIZ+'monteferro_detalle.json'))
# borde de dentro del paseo: el muro viejo, de O Druída a la curva de la Areosa
P=np.array([q for t in N['muro'] for q in np.array(t).reshape(-1,3)]);P=P[(P[:,0]>-25.75)&(P[:,0]<-23.85)];P=P[np.argsort(P[:,0])]
u=np.arange(-25.68,-23.9,.03);from_z=np.interp(u,P[:,0],P[:,1]);k=np.ones(15)/15;zz=np.convolve(np.pad(from_z,7,mode='edge'),k,'valid')
Yp=np.interp(u,P[:,0],P[:,2]);Yp=np.convolve(np.pad(Yp,10,mode='edge'),np.ones(21)/21,'valid')
A=np.c_[u,zz];T=np.gradient(A,axis=0);T/=np.hypot(*T.T)[:,None];n=np.c_[T[:,1],-T[:,0]]              # hacia el mar
s=lambda t:t*t*(3-2*t);L=np.r_[0,np.cumsum(np.hypot(*np.diff(A,axis=0).T))];an=.012+.085*s(np.clip(np.minimum(L/.3,(L[-1]-L)/.25),0,1))
B=A+n*an[:,None];In=A-n*.035
sea=max;hy=np.array([max(Yp[i],y(*In[i])+.002,y(*A[i])+.002) for i in range(len(u))]);hy=np.convolve(np.pad(hy,4,mode='edge'),np.ones(9)/9,'valid')+.002
D['paseo']=[[r(v) for v in(*In[i],y(*In[i])+.003 if False else hy[i],*B[i],hy[i],y(*B[i]))] for i in range(len(u))]
# muro y farolas del módulo nigran: fuera los de este tramo (van con el paseo nuevo)
en=lambda x,z:(-25.7<x<-23.88 and 131.7<z<133.4) or (-23.95<x<-22.85 and 131<z<132.2)
M2=[]
for t in N['muro']:
    q=np.array(t).reshape(-1,3);run=[]
    for p in q:
        if en(p[0],p[1]):
            if len(run)>1:M2.append([r(v) for w in run for v in w])
            run=[]
        else:run.append(p)
    if len(run)>1:M2.append([r(v) for w in run for v in w])
N['muro']=M2;N['farolas']=[f for f in N['farolas'] if not en(f[0],f[1])];N['pasarelas']=[f for f in N['pasarelas'] if not en(f[0],f[1])]
json.dump(N,open(RAIZ+'nigran_detalle.json','w'),separators=(',',':'),ensure_ascii=False)
D['farolas']=[[r(B[i][0]-n[i][0]*.016),r(B[i][1]-n[i][1]*.016),r(hy[i])] for i in range(8,len(u)-4,9)]
D['tamarix']=[]
for i in list(range(6,len(u)-3,5)):
    if rng.random()<.75:D['tamarix'].append([r(B[i][0]+n[i][0]*(.03+.02*rng.random())),r(B[i][1]+n[i][1]*.035),r(y(*(B[i]+n[i]*.04))),r(.03+.022*rng.random()),r(.05+.035*rng.random())])
D['frentes']=[r(math.atan2(n[i][1],n[i][0])) for i in(12,30,44)];D['panel']=[r(v) for v in(*(B[30]-n[30]*.022),hy[30],math.atan2(n[30][1],n[30][0]))]
D['mastil']=[r(v) for v in(*(B[33]-n[33]*.02),hy[33])]
D['bancos2']=[[r(v) for v in(*(B[i]-n[i]*.03),hy[i],math.atan2(n[i][1],n[i][0]))] for i in(10,18,38,47)]
# aparcamientos de tierra: polígono y filas de coches (x0,z0,x1,z1,rumbo del coche)
D['tierra']=[[[-28.55,133.83],[-28.0,133.74],[-27.62,133.62],[-27.3,133.42],[-27.12,133.42],[-27.2,133.75],[-27.32,133.92],[-28.5,133.93]],
             [[-23.98,131.95],[-23.72,131.62],[-23.45,131.4],[-23.1,131.12],[-22.98,131.2],[-23.2,131.52],[-23.42,131.78],[-23.6,132.0],[-23.75,132.1],[-23.9,132.05]]]
def fila(x0,z0,x1,z1,a,paso=.052,p=.8):
    l=math.hypot(x1-x0,z1-z0);o=[];a=-(math.atan2(z1-z0,x1-x0)+math.pi/2)
    for k in range(int(l/paso)):
        if rng.random()<p:t=k*paso/l;o.append([r(x0+(x1-x0)*t),r(z0+(z1-z0)*t),r(a+rng.normal(0,.05)+(math.pi if rng.random()<.4 else 0)),int(rng.integers(12))])
    return o
D['coches']=fila(-28.35,133.84,-27.62,133.67,1.35)+fila(-27.55,133.6,-27.25,133.47,1.1)+fila(-28.2,133.9,-27.45,133.9,1.57,.055,.55)+fila(-23.56,131.74,-23.12,131.24,0,.056,.85)+fila(-23.44,131.76,-23.05,131.3,0,.058,.6)
D['coches']=[q for q in D['coches'] if math.hypot(q[0]+23.337,q[1]-131.562)>.15]      # hueco libre: ahí empieza la misión de surf
D['casetas']=[[-23.745,131.995,-.8,0],[-23.642,131.885,-.8,1]]
# cordón de vegetación en el borde de dentro de la arena (la ortofoto lo enseña de Abra a O Druída)
E=np.array([[-31.1,133.88],[-30.7,133.93],[-30.35,133.95],[-29.8,133.88],[-29.3,133.82],[-28.9,133.77],[-28.5,133.72],[-28.0,133.61],[-27.6,133.46],[-27.2,133.3],[-26.85,133.24],[-26.45,133.18],[-26.15,133.06],[-25.95,133.0]])
D['duna']=[[r(a),r(b)] for a,b in E];D['cana']=[];D['barron']=[]
q=np.r_[0,np.cumsum(np.hypot(*np.diff(E,axis=0).T))]
hueco=[(-30.52,.1),(-29.17,.08),(-27.85,.08),(-26.6,.09)]
for _ in range(1500):
    t=rng.random()*q[-1];x=np.interp(t,q,E[:,0]);z=np.interp(t,q,E[:,1])+rng.normal(0,.035)
    if any(abs(x-a)<b for a,b in hueco):continue
    h=y(x,z)
    if h<.02:continue
    if z<np.interp(x,E[:,0],E[:,1])-.02 or rng.random()<.45:D['barron'].append([r(x),r(z),r(h),r(.006+.006*rng.random()),int(rng.integers(100))])
    elif x>-29.1:D['cana'].append([r(x),r(z),r(h),r(.012+.012*rng.random()),int(rng.integers(100))])
    else:D['cana'].append([r(x),r(z),r(h),r(.009+.007*rng.random()),int(rng.integers(100))])
# lajas oscuras a costillas que entran en el mar (Abra, As Canas): x,z,largo,ancho,alto,rumbo
LJ=[]
def grupo(cx,z0,z1,an_,k,al,tor=0.):
    for _ in range(k):
        x=cx+rng.normal(0,an_);z=z0+(z1-z0)*rng.random();LJ.append([r(x+tor*(z-z0)),r(z),r(.06+.16*rng.random()),r(.010+.018*rng.random()),r(al*(.4+.8*rng.random())*(1-.55*abs(2*(z-z0)/(z1-z0)-1))),r(math.pi/2-.16+rng.normal(0,.10)),round(float(rng.random()),3)])
grupo(-31.43,133.18,133.86,.055,46,.06,.12);grupo(-31.95,133.45,133.72,.24,44,.045);grupo(-28.83,133.2,133.72,.05,40,.055,.16);grupo(-28.46,133.36,133.68,.035,16,.045)
grupo(-30.32,133.6,133.8,.04,9,.02);grupo(-29.6,133.68,133.76,.2,14,.012);grupo(-27.95,133.3,133.5,.12,10,.018);grupo(-27.45,133.18,133.34,.12,12,.02);grupo(-27.1,133.12,133.24,.06,6,.018)
for l in LJ:l.append(r(max(-.045,y(l[0],l[1]))))
D['lajas']=LJ
D['druida']=[-25.8,133.075,.62];D['lonas']=[[-26.02,132.86,-25.78,132.93],[-24.98,132.38,-24.86,132.6]]
# la Residencia de Tempo Libre y las dos casetas venían como casas del catastro: fuera, van modeladas
C=json.load(open('h/canido0.json'));cen=lambda q:(np.mean(q[5][0::2]),np.mean(q[5][1::2]));fu=[(-23.644,131.889),(-23.741,131.998),(-26.841,133.948),(-26.95,134.122)];n0=len(C['ed'])
C['ed']=[q for q in C['ed'] if not any(math.hypot(cen(q)[0]-a,cen(q)[1]-b)<.004 for a,b in fu)];print('casas fuera',n0-len(C['ed']));json.dump(C,open(RAIZ+'canido_nucleo.json','w'),separators=(',',':'),ensure_ascii=False)
J=json.load(open('h/jardin0.json'))
def den(R,x,z):
    c=False
    for i in range(len(R)):
        (a,b),(d,e)=R[i],R[i-1]
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a:c=not c
    return c
enT=lambda x,z:any(den(R,x,z) for R in D['tierra']) or any(math.hypot(x-a,z-b)<.1 for a,b in fu[:2])
def limpia(k,f):
    n=len(J[k]);J[k]=[q for q in J[k] if not f(q)];print(k,n-len(J[k]))
seg=lambda P:any(enT(P[i][0]+(P[i+1][0]-P[i][0])*t,P[i][1]+(P[i+1][1]-P[i][1])*t) for i in range(len(P)-1) for t in(0,.25,.5,.75,1))
limpia('muros',lambda q:-29<q[1]<-22 and 130.5<q[2]<134.5 and seg([(q[i],q[i+1]) for i in range(1,len(q)-2,3)]))
limpia('lindes',lambda q:-29<q[1]<-22 and 130.5<q[2]<134.5 and seg([(q[1],q[2]),(q[4],q[5])]))
for k in('arboles','arbustos','palmeras'):limpia(k,lambda q:-29<q[0]<-22 and 130.5<q[1]<134.5 and enT(q[0],q[1]))
json.dump(J,open(RAIZ+'baiona_jardin.json','w'),separators=(',',':'),ensure_ascii=False)
D['residencia']=[[-26.841,133.948,.556,.168],[-26.95,134.122,.55,.165]];D['resAng']=r(math.atan2(-133.7495+133.9962,27.0492-26.5507))
json.dump(D,open(RAIZ+'monteferro_detalle.json','w'),separators=(',',':'));print(len(D['coches']))
