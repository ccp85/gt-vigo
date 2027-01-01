#!/usr/bin/env python3
# Senda do Lagares, pasada con fotos: dónde van los árboles de ribera, las matas y los hitos (sendafotos.json).
#   python3 fuente/herramientas/sendafotos_hornear.py DIR      (se ejecuta en la raíz del repo)
# DIR lleva, por trozo NN de 6 u de senda, la planta del juego de 7x7 u sacada del propio juego: plNN.npz (c: color visto desde arriba, o: centro)
# y alNN.npz (h: altura de lo más alto en rejilla de .02 u, o: centro). Así nada cae encima de una casa, de la calzada o del río.
import numpy as np,json,sys,math,random
from scipy.spatial import cKDTree
import scipy.ndimage as ndi
DIR=sys.argv[1];random.seed(5);J=json.load(open('lagares.json'));X,Z,Y=(np.array(J[q]) for q in'xzy');k=np.array([int(c) for c in J['k']]);n=len(X);P=np.stack([X,Z],1)
T=np.gradient(ndi.gaussian_filter1d(P,2,axis=0),axis=0);T/=np.hypot(*T.T)[:,None];N=np.stack([-T[:,1],T[:,0]],1);TK=cKDTree(P)
PL=[]
for c in range(26):
    q=np.load(f'{DIR}/pl{c:02d}.npz');C=q['c'][...,:3].astype(float);w=np.load(f'{DIR}/al{c:02d}.npz');h=w['h']
    r,g,b=C.transpose(2,0,1);br=C.mean(2);agua=(((b>r*1.12)&(b>g*.86))|((b>r*.9)&(b>g*.8)&(g>r*1.07)))&(br<150);verde=(g>b*1.28)&(r<g*1.32)&(br<190)&~agua;verde=ndi.binary_closing(verde,iterations=2)&~agua
    PL.append((q['o'],ndi.binary_opening(agua,iterations=2),verde,h,w['o']))
def en(p,s):
    o,A,V,H,w=PL[min(25,max(0,int(s//6)))];i=int((p[1]-o[2]+3.5)*100);j=int((p[0]-o[0]+3.5)*100)
    if not(0<=i<700 and 0<=j<700):return True,False,-9
    return A[i,j],V[i,j],float(H[min(349,max(0,int((p[1]-w[1]+3.5)*50+.5))),min(349,max(0,int((p[0]-w[0]+3.5)*50+.5)))])
I=lambda s:max(0,min(n-1,int(round(s/.05))));pt=lambda s,d:P[I(s)]+N[I(s)]*d
def libre(p,s,r,dy=.13):
    L=[en((p[0]+a*r,p[1]+b*r),s) for a,b in((0,0),(1,0),(-1,0),(0,1),(0,-1))];h=[l[2] for l in L];return all(l[1] and not l[0] for l in L) and max(h)-min(h)<r*1.2+.02 and abs(h[0]-Y[I(s)])<dy
# ---- sitio libre para un hito: rectángulo w (a lo largo) x f (fondo), entre s0 y s1, a d0..d1 del eje, lado sd (0: cualquiera)
OC=[]
def sitio(nom,s0,s1,sd,d0,d1,w,f,mx=.05):
    B=None
    for s in np.arange(s0,s1,.05):
        for l in((-1,1) if not sd else(sd,)):
            for d in np.arange(d0,d1,.02):
                c=pt(s,l*(d+f/2));t,m=T[I(s)],N[I(s)];Q=[c+t*a+m*b for a in np.linspace(-w/2,w/2,9) for b in np.linspace(-f/2,f/2,7)]
                if TK.query(Q)[0].min()<d0*.9:continue
                L=[en(q,s) for q in Q];h=np.array([e[2] for e in L]);mal=sum((not e[1]) or e[0] for e in L)
                v=mal*.5+(h.max()-h.min())*12+abs(h.mean()-Y[I(s)])*3+abs(s-(s0+s1)/2)*.15+(d-d0)*.6
                if B is None or v<B[0]:B=(v,s,l,d,c,h.min(),h.max(),mal)
    v,s,l,d,c,a,b,mal=B;m=N[I(s)]*-l      # el frente (+z del modelo) mira a la senda
    print(f'{nom:12s} s={s:.2f} lado={l} d={d:.2f} malos={mal} y={a:.3f}..{b:.3f} senda={Y[I(s)]:.3f}');OC.append((c,math.hypot(w,f)/2))
    return [round(float(c[0]),3),round(float(c[1]),3),round(float(a),3),round(float(b),3),round(math.atan2(m[0],m[1]),3),round(float(s),2)]
# ---- cruce del río: desde la senda, a un lado: primera orilla, segunda orilla y nivel del agua
def rio(s,sd,mx=1.2):
    ds=np.arange(.1,mx,.01);L=[en(pt(s,sd*d),s) for d in ds];a=[bool(l[0]) for l in L]
    if not any(a):return None
    i=a.index(True);j=i
    while j+1<len(a) and any(a[j+1:j+4]):j+=1
    return float(ds[i]),float(ds[j]),float(np.median([l[2] for l in L[i:j+1]])),float(L[max(0,i-3)][2]),float(L[min(len(L)-1,j+4)][2])
if len(sys.argv)>2 and sys.argv[2]=='rio':
    for s in np.arange(1,155,1):
        r=[(sd,[round(v,2) for v in rio(s,sd)]) for sd in(-1,1) if rio(s,sd)];print(f'{s:.0f} y={Y[I(s)]:.2f}',*r)
    sys.exit()

H={}
# ---- hitos, en orden de ruta. Medidas en u (1 m = .0139 en planta)
H['muino']=sitio('muíño',2.6,4.1,0,.17,.3,.14,.10)
H['obra']=sitio('valla de obra',7.6,8.3,0,.17,.3,.12,.02)
H['brug']=sitio('brugmansia',15.45,16.0,0,.15,.22,.14,.05)
H['cristina']=sitio('La Cristina',17.6,20.0,0,.3,.9,.44,.2)
H['barreiro']=sitio('Barreiro',23.6,26.6,-1,.24,.4,.22,.16)
H['poste']=sitio('poste',42.7,43.4,0,.15,.3,.03,.03)
H['porta']=sitio('ruina',56.2,58.2,0,.17,.3,.2,.06)
H['pazo']=sitio('pazo',55.5,59,0,.45,1.0,.5,.22)
H['rufo']=sitio('Rufo Pérez',77.6,79.0,0,.15,.2,.03,.03)
H['caseta']=sitio('caseta',85.5,88.3,0,.25,.5,.12,.1)
H['mmuin']=sitio('muíño Muíños',141.1,142.4,-1,.46,.7,.12,.08)
# puentes: [x0,z0,y0, x1,z1,y1, agua]
def puente(nom,s,sd,m=.05):
    r=rio(s,sd,1.0);a,b=pt(s,sd*max(.135,r[0]-m)),pt(s,sd*(r[1]+m));ya,yb=en(a,s)[2],en(b,s)[2];print(f'{nom:12s} s={s} rio {r[0]:.2f}..{r[1]:.2f} agua {r[2]:.3f} orillas {ya:.3f} {yb:.3f} senda {Y[I(s)]:.3f}');OC.append(((a+b)/2,np.hypot(*(b-a))/2+.02))
    return [round(float(v),3) for v in(a[0],a[1],ya,b[0],b[1],yb,r[2])]+[s]
H['psardoma']=puente('P. Sárdoma',65.95,-1);H['pbalaidos']=puente('P. Balaídos',91.85,1,.04);H['pmuinos']=puente('P. Muíños',141.65,-1,.09)
# Cova da Serpe: la orilla de enfrente, punto a punto [x,z,agua], con la tierra detrás [y]
SE=[]
for s in np.arange(15.55,16.56,.1):
    r=rio(s,-1);q=pt(s,-(r[1]+.012));e=pt(s,-(r[1]+.14));SE.append([round(float(v),3) for v in(q[0],q[1],r[2],e[0],e[1],en(e,s)[2])]);OC.append((q,.13))
H['serpe']=SE;print('serpe',SE[0],SE[-1])
# costuras entre las losetas del mapa: una raya de tierra clara (o hueca) de unos .03 u que se tapa cerca de la senda
CO={};SC=[('x',120.02),('z',62.02)]
for eje,v in SC:
    for c in range(26):
        o=PL[c][0];F=[]
        for w in np.arange(-3.4,3.4,.06):
            p=(v,o[2]+w) if eje=='x' else (o[0]+w,v)
            if abs(v-(o[0] if eje=='x' else o[2]))>3.3 or TK.query(p)[0]>1.5 or int(TK.query(p)[1]*.05//6)!=c:F.append(None);continue
            l=[en((p[0]+(e if eje=='x' else 0),p[1]+(0 if eje=='x' else e)),c*6+3) for e in(-.05,.05)]
            F.append((p[0],p[1],max(q[2] for q in l)+.002,int(any(q[0] for q in l))) if all(q[1] or q[0] for q in l) and abs(l[0][2]-l[1][2])<.03 else None)
        for a_,b_ in zip(F,F[1:]):
            if a_ and b_:CO.setdefault(str(c),[]).append([round(float(q),3) for q in(*a_[:3],*b_[:3])]+[a_[3]&b_[3]])
print('costuras',{q:len(w) for q,w in CO.items()})
if len(sys.argv)>2 and sys.argv[2]=='hitos':
    for s_ in(15.6,15.9,16.2,16.5,16.8,17.1,17.4,64.9,65.2,65.5,65.8,91.2,91.6,91.9,92.2,141.6,142,142.3,142.6):
        r=[(sd,[round(v,3) for v in rio(s_,sd)]) for sd in(-1,1) if rio(s_,sd)];print(s_,round(float(Y[I(s_)]),3),r)
    import cv2
    for a,b in((0,0),(1,7.5),(2,14.5),(2,16.5),(4,25.5),(9,57),(10,63.5),(13,78),(14,86.5),(15,91.5),(23,142)):
        q=np.load(f'{DIR}/pl{a:02d}.npz');im=np.clip(q['c'][...,2::-1].astype(float)*1.6,0,255).astype(np.uint8).copy();im=cv2.resize(im,(2100,2100));o=q['o'];u=lambda p:(int((p[0]-o[0]+3.5)*300),int((p[1]-o[2]+3.5)*300))
        b=b or 3
        for i in range(max(0,I(b)-50),min(n-1,I(b)+50)):cv2.line(im,u(P[i]),u(P[i+1]),(0,255,255),1);i%5==0 and cv2.putText(im,f'{i*.05:.2f}',u(P[i]),0,.35,(255,255,255),1)
        for m,v in H.items():
            if v:cv2.circle(im,u(v[:2]),4,(255,0,255),-1);cv2.putText(im,m,u(v[:2]),0,.5,(255,120,255),1)
        x,y=u(P[I(b)]);cv2.imwrite(f'/tmp/z{b}.png',im[max(0,y-300):y+300,max(0,x-330):x+330])

# ---- árboles de ribera en galería y matas del borde. tramos: [s0, densidad, clases, segunda fila]
TR=[(0,.62,(0,1),.35),(4.2,.9,(0,0,1),.6),(15.4,.5,(0,1),.5),(20.1,.9,(0,1),.55),(32.4,.45,(0,1),.25),(48.8,.9,(0,1,0),.55),(73.1,1,(0,1),.7),(81,.8,(2,),.5),(89.5,.5,(0,1),.3),(107,.95,(1,1,0),.45),(143.4,.12,(1,),.05),(150.4,.25,(0,),.15)]
tram=lambda s:[t for t in TR if t[0]<=s][-1]
AR=[];VI=[(a[0],a[1]) for a in J['ar'] if a[5]%10==0];PT=[]
evita=[(h[0]-.3,h[0]+.3,h[3]) for h in J['hi']]+[(t-.35,t+.35,l) for t in(J['ini'],J['fin']) for l in(-1,1)]
def cabe(p,s,r,dm):
    return libre(p,s,r) and TK.query(p)[0]>=dm and all(math.hypot(p[0]-c[0],p[1]-c[1])>R+r for c,R in OC)
def planta(s,sd,d,c,h,sep,r=.035):
    p=pt(s,sd*d)+T[I(s)]*(random.random()-.5)*.08
    if any(a<s<b and sd==l for a,b,l in evita) or not cabe(p,s,r,.152):return
    if any(math.hypot(p[0]-q[0],p[1]-q[1])<sep for q in PT):return
    q=P[TK.query(p)[1]]-p;PT.append(p);AR.append([int(s//6),p[0],p[1],en(p,s)[2],c,h,math.atan2(-q[1],q[0])+(random.random()-.5)*.5])
for s in np.arange(.4,(n-1)*.05-.4,.105):
    t=tram(s)
    for sd in(-1,1):
        if t[2]==(2,):
            if random.random()<t[1]*.5:planta(s,sd,.2+random.random()*.03,2,.42+random.random()*.12,.34)
            if random.random()<.3:planta(s,sd,.45+random.random()*.25,2,.4+random.random()*.14,.34)
            continue
        ola=.75+.35*math.sin(s*1.3+sd)+.2*math.sin(s*.37)          # claros, para ver el río y el fondo
        if random.random()<t[1]*ola*.85:planta(s,sd,.158+random.random()*.07,random.choice(t[2]),.34+random.random()*.12,.15,.016)
        if random.random()<t[3]*.6:planta(s,sd,.27+random.random()*.25,random.choice(t[2]),.28+random.random()*.16,.17)
MA=[]
for s in np.arange(.3,(n-1)*.05-.3,.05):
    t=tram(s);den=.9 if 4<s<143 and not 81<s<89.5 else .3
    for sd in(-1,1):
        for dd in((.118,.03),(.16,.1)):
            if random.random()>den*(.75 if dd[0]<.12 else .6):continue
            d=dd[0]+random.random()*dd[1];p=pt(s,sd*d)+T[I(s)]*(random.random()-.5)*.05
            if k[I(s)]!=0 or not libre(p,s,.012,.09) or TK.query(p)[0]<.113 or any(math.hypot(p[0]-c[0],p[1]-c[1])<R for c,R in OC):continue
            e=en(p,s)[2];i=I(s);f=min(1,max(0,(d-.14)/.08));bo=(J['yl'] if sd<0 else J['yr'])[i];MA.append([int(s//6),p[0],p[1],max(e,bo*(1-f)+e*f) if d>.14 else bo+(Y[i]-bo)*(.14-d)/.062,random.choice((0,0,1,2)),.024+random.random()*.03])
m=lambda v:int(round(v*1000))
D={'v':1,'ar':[[] for _ in range(27)],'ma':[[] for _ in range(27)],'h':H,'co':CO}
for a in AR:D['ar'][a[0]]+=[m(a[1]),m(a[2]),m(a[3]),a[4],m(a[5]),int(round(a[6]*100))]
for a in MA:D['ma'][a[0]]+=[m(a[1]),m(a[2]),m(a[3]),a[4],m(a[5])]
json.dump(D,open('sendafotos.json','w'),separators=(',',':'));print('árboles',len(AR),'matas',len(MA),[len(a)//6 for a in D['ar']])
