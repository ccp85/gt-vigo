# Texturas del fondo marino realista (fondoreal.js): se dibujan por cálculo (nada de fotos), repiten sin costura y llevan su relieve.
#   realista/mar_arena_{c,n}.webp   arena con granos, conchas rotas, gravilla y hoyitos
#   realista/mar_roca_{c,n}.webp    granito: feldespato, cuarzo y mica, con grietas y diaclasas
#   realista/mar_vida_{c,n}.webp    lo que crece encima: coralina rosa, esponjas, césped de algas, anémonas joya y balanos
#   realista/mar_caus.webp          cáusticas: R = nítidas, G = desenfocadas (para los rayos de luz), B = ruido suave
# En las _n: R,G = normal, B = altura/oclusión.   Uso: python3 fuente/herramientas/fondoreal_hornear.py
import os,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
N=1024;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','realista')
rg=np.random.default_rng(36);yy,xx=np.mgrid[0:N,0:N]/N
def perlin(f,ox=0,oy=0):
    f=int(f);a=rg.random((f,f))*2*np.pi;gx,gy=np.cos(a),np.sin(a);x=(xx+ox)*f;y=(yy+oy)*f;i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j
    d=lambda a_,b_:gx[(j+b_)%f,(i+a_)%f]*(u-a_)+gy[(j+b_)%f,(i+a_)%f]*(v-b_)
    s=lambda t:t*t*t*(t*(t*6-15)+10);U,V=s(u),s(v);p=d(0,0)*(1-U)+d(1,0)*U;q=d(0,1)*(1-U)+d(1,1)*U;return (p*(1-V)+q*V)*1.5
def fbm(f,o=5,g=.5,ox=0,oy=0):
    s=0;a=1;n=0
    for k in range(o):
        if f*2**k>N/2:break
        s=s+a*perlin(f*2**k,ox,oy);n+=a;a*=g
    return s/n
def puntos(n):return rg.random((n,2))
def worley(P,k=2,ox=0,oy=0):
    q=np.stack([(xx+ox)%1,(yy+oy)%1],-1).reshape(-1,2);d,i=cKDTree(P,boxsize=1).query(q,k=k,workers=-1);return d.reshape(N,N,k),i.reshape(N,N,k)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
C=lambda *c:np.array(c,float)
def guarda(n,col,h,rel,ao=6):
    blur=lambda s:gaussian_filter(h,s,mode='wrap');dx=(np.roll(h,-1,1)-np.roll(h,1,1))*rel*N/2;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*rel*N/2
    l=np.sqrt(dx*dx+dy*dy+1);oc=np.clip(.62+(h-blur(ao))*9+(h-blur(ao*4))*4,0,1)
    im=np.stack([-dx/l*.5+.5,-dy/l*.5+.5,oc],-1)
    Image.fromarray((np.clip(im,0,1)*255+.5).astype('uint8')).save(f'{OUT}/mar_{n}_n.webp',quality=88,method=6)
    col=col*(.55+.45*oc/.62)[...,None];Image.fromarray((np.clip(col,0,1)*255+.5).astype('uint8')).save(f'{OUT}/mar_{n}_c.webp',quality=84,method=6)
    print(n,'media lineal',[round(float((np.clip(col[...,k],0,1)**2.2).mean()),4) for k in range(3)])
def arena():
    w=fbm(4,3);base=fbm(6,6);gr=rg.random((N,N));gr=gaussian_filter(gr,.7,mode='wrap');gr=(gr-gr.mean())/gr.std()
    h=.010*base+.0011*gr;col=mix(np.broadcast_to(C(.66,.60,.48),(N,N,3)),C(.52,.46,.36),ss(base,-.35,.45))
    col=col*(1+.075*gr)[...,None]
    # gravilla y conchas rotas
    for n,rmin,rmax,alto in((2600,.0012,.003,.0016),(420,.003,.0065,.003),(60,.007,.013,.0055)):
        P=puntos(n);d,i=worley(P,1);d=d[...,0];i=i[...,0];r=(rmin+(rmax-rmin)*rg.random(n)**2)[i];an=rg.random(n)[i]*np.pi;el=(.5+.5*rg.random(n))[i]
        vx=(xx-P[i,0]+.5)%1-.5;vy=(yy-P[i,1]+.5)%1-.5;a=vx*np.cos(an)+vy*np.sin(an);b=(-vx*np.sin(an)+vy*np.cos(an))/el;t=np.sqrt(a*a+b*b)/r
        si=rg.random(n)[i]<ss(w,-.5,.5)*.8+.15;m=ss(1-t,0,.25)*si;h=h+m*alto*np.sqrt(np.clip(1-t*t*.8,0,1))
        pal=np.array([[.86,.82,.74],[.80,.70,.62],[.45,.42,.38],[.30,.28,.27],[.72,.55,.47],[.90,.88,.84],[.58,.50,.62]])[rg.integers(0,7,n)][i]
        an2=.88+.12*np.sin(t*14+an*3);col=col*(1-m[...,None])+pal*(an2*m)[...,None]
    # hoyitos y montoncitos de gusanos
    P=puntos(34);d,i=worley(P,1);d=d[...,0]/(.012+.016*rg.random(34)[i[...,0]]);sg=np.where(rg.random(34)[i[...,0]]<.5,1,-1)
    h=h+sg*.006*np.exp(-d*d*2.2)*(1+.25*np.sin(np.arctan2(yy,xx)*9));guarda('arena',col,h,1.0)
def roca():
    wx,wy=fbm(3,6,.6)*.13,fbm(3,6,.6)*.13;P=puntos(14);q=np.stack([(xx+wx)%1,(yy+wy)%1],-1).reshape(-1,2);d,i=cKDTree(P,boxsize=1).query(q,k=2,workers=-1);e=(d[:,1]-d[:,0]).reshape(N,N);blo=rg.random(14)[i[:,0]].reshape(N,N)
    big=fbm(4,7,.55);fin=fbm(40,4,.6);gri=(1-ss(e+.004*fin,.0,.012))*ss(fbm(4,3),-.35,.2)
    h=.05*big+.012*fin+.02*blo-.035*gri;rug=1-np.abs(fbm(9,4));h=h+.012*rug
    P2=puntos(26000);d2,i2=worley(P2,1);k=rg.random(26000)[i2[...,0]]
    col=np.where((k<.52)[...,None],C(.62,.58,.53),np.where((k<.82)[...,None],C(.72,.69,.66),np.where((k<.93)[...,None],C(.50,.44,.41),C(.16,.15,.15))))
    col=np.stack([gaussian_filter(col[...,c],.6,mode='wrap') for c in range(3)],-1);h=h+(k-.5)*.0012
    col=col*(.82+.30*ss(big,-.5,.5))[...,None];col=mix(col,C(.30,.27,.22),gri*.8);col=mix(col,C(.44,.40,.28),ss(fbm(5,4),.05,.5)*.55);guarda('roca',col,h,.55,8)
def vida():
    wx,wy=fbm(5,7,.62)*.13,fbm(5,7,.62)*.13;n=170;P=puntos(n);q=np.stack([(xx+wx)%1,(yy+wy)%1],-1).reshape(-1,2);d,i=cKDTree(P,boxsize=1).query(q,k=2,workers=-1);e=(d[:,1]-d[:,0]).reshape(N,N);i=i[:,0].reshape(N,N)
    ty=rg.choice(7,n,p=[.32,.10,.26,.07,.09,.07,.09])[i];tono=rg.random(n)[i];bor=ss(e,0,.012)
    f1=fbm(24,5,.6);f2=fbm(70,3,.6);h=.03*fbm(5,5);col=np.zeros((N,N,3))
    # 0 coralina rosa: costra con granos y borde claro
    P1=puntos(9000);d1,_=worley(P1,1);gr=np.clip(1-d1[...,0]*105,0,1);m=ty==0
    c0=mix(np.broadcast_to(C(.60,.34,.40),(N,N,3)),C(.76,.52,.56),gr)*(.8+.35*tono+.25*f1)[...,None];c0=mix(c0,C(.86,.72,.74),(1-ss(e,.004,.014))*.8);h=h+m*(.006+.006*np.sqrt(gr))*bor;col[m]=c0[m]
    # 1 esponja naranja con poros, 3 esponja amarilla
    P3=puntos(2200);d3,_=worley(P3,1);po=1-ss(d3[...,0],.0022,.0045)
    for k,ca,cb in((1,C(.74,.38,.17),C(.56,.25,.11)),(3,C(.72,.61,.30),C(.56,.46,.20))):
        m=ty==k;c1=mix(np.broadcast_to(ca,(N,N,3)),cb,ss(f1,-.3,.5));c1=mix(c1,C(.16,.07,.03),po*.85);h=h+m*(.020*np.sqrt(ss(e,0,.05))+.004*f1-.008*po);col[m]=c1[m]
    # 2 césped de algas verdoso, 4 algas rojas: penachos
    P4=puntos(15000);d4,i4=worley(P4,1);pe=np.clip(1-d4[...,0]*130,0,1);kk=rg.random(15000)[i4[...,0]]
    for k,ca,cb in((2,C(.30,.31,.13),C(.47,.45,.20)),(4,C(.34,.10,.13),C(.56,.20,.22))):
        m=ty==k;c2=mix(np.broadcast_to(ca*.6,(N,N,3)),cb,pe)*(.65+.7*kk)[...,None];h=h+m*bor*(.005+.013*pe*(.4+.6*kk)+.004*f2);col[m]=c2[m]
    # 5 anémonas joya: racimos de botones con la punta clara
    P5=puntos(3000);d5,i5=worley(P5,1);t=d5[...,0]/(.0065+.003*rg.random(3000)[i5[...,0]]);bo=np.clip(1-t,0,1);pal=np.array([[.86,.22,.42],[.92,.45,.22],[.72,.30,.70],[.55,.75,.35]])[(tono*4).astype(int)%4]
    m=ty==5;c5=pal*(.35+.9*np.sqrt(bo))[...,None];c5=mix(c5,C(1,.93,.90),((t>.45)&(t<.72))*(.5+.5*np.sin(np.arctan2(yy-P5[i5[...,0],1],xx-P5[i5[...,0],0])*14))*.75);h=h+m*bor*.018*np.sqrt(bo);col[m]=c5[m]
    # 6 balanos y tubos de gusano sobre piedra
    P6=puntos(1500);d6,_=worley(P6,1);t=d6[...,0]/.0095;an=(t<1);cono=np.where(t<.32,t/.32*.6,np.clip(1-t,0,1)/.68);m=ty==6
    c6=np.where(an[...,None],C(.80,.77,.70)*(.45+.6*cono)[...,None],C(.40,.37,.32)*(1+.4*f1)[...,None]);h=h+m*an*.012*cono;col[m]=c6[m]
    col=col*(.75+.25*bor)[...,None];guarda('vida',col,h,.62,6)
def caus():
    S=3*N;p=(np.arange(S)+.5)/S;Y,X=np.meshgrid(p,p,indexing='ij');gx=np.zeros((S,S),'f4');gy=np.zeros((S,S),'f4')
    for _ in range(46):
        k=np.round(rg.normal(0,1,2)*3.6).astype(int)
        if not k.any():continue
        m=np.hypot(*k);a=.0105/m**.55;ph=rg.random()*6.283;c=np.cos(2*np.pi*(k[0]*X+k[1]*Y)+ph,dtype='f4');gx+=a*k[0]/m*c;gy+=a*k[1]/m*c
    u=((X+gx)%1*N).astype(int)%N;v=((Y+gy)%1*N).astype(int)%N;L=np.bincount((v*N+u).ravel(),minlength=N*N).reshape(N,N)/9.
    a=gaussian_filter(L,1.1,mode='wrap');b=gaussian_filter(L,9,mode='wrap');print('caus',a.mean(),a.max(),b.min(),b.max())
    r=np.clip(a/6,0,1)**.5;g=np.clip((b-.35)/2.2,0,1);z=np.clip(fbm(4,5)*.75+.5,0,1)
    Image.fromarray((np.stack([r,g,z],-1)*255+.5).astype('uint8')).save(f'{OUT}/mar_caus.webp',quality=88,method=6)
arena();roca();vida();caus()
