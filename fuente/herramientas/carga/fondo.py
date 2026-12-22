import cv2,numpy as np,json,cairocffi as C
R='../../../'
W,H,HZ=1920,1080,400
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def grad(st,h):
    y=np.linspace(0,1,h);return np.stack([np.interp(y,[s[0] for s in st],[s[1][i] for s in st]) for i in (2,1,0)],1)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
SX,SY=655,HZ-26
# cielo
im=np.zeros((H,W,3),np.float32)
im[:HZ]=grad([(0,(38,40,92)),(.35,(104,66,122)),(.62,(206,96,104)),(.85,(255,150,84)),(1,(255,190,112))],HZ)[:,None]
# nubes reales del juego, teñidas por debajo
ci=cv2.imread('cies.png').astype(np.float32)[:330];hsv=ci.min(2)-0
b=ci[...,2]-ci[...,0]*.72;cl=np.clip((b-60)/45,0,1);cl[300:]=0
cl=cv2.resize(cl,(W,HZ),interpolation=cv2.INTER_CUBIC);cl=cv2.GaussianBlur(cl,(0,0),2)*(1-ss(HZ*.8,HZ,Y[:HZ]))
im[:HZ]=im[:HZ]*(1-.55*cl[...,None])+np.array([120,150,255],np.float32)*.55*cl[...,None]
d=np.hypot(X-SX,(Y-SY)*1.15)
sol=np.exp(-(d/330)**1.3);im+=sol[...,None]*np.array([40,95,150],np.float32)
im+=ss(50,46,d)[...,None]*np.array([140,190,120],np.float32)
# mar
s=grad([(0,(255,176,112)),(.18,(170,96,120)),(1,(44,40,84))],H-HZ);im[HZ:]=s[:,None]
rng=np.random.default_rng(4);n=cv2.resize(rng.random((190,150),np.float32),(W,H-HZ),interpolation=cv2.INTER_CUBIC)
yy=Y[HZ:]-HZ;ref=np.exp(-((X[HZ:]-SX)/(40+yy*.8))**2)*ss(.45,.8,n)*np.exp(-yy/190)
im[HZ:]+=ref[...,None]*np.array([90,170,230],np.float32);im[HZ:]*=(.9+.2*n)[...,None]
# Cies: perfil sacado del juego
g=cv2.imread('cies.png').astype(np.float32);m=((g[...,1]-g[...,0]>14)&(g[...,1]>g[...,2]-3)).astype(np.uint8);m[:300]=0;m[386:]=0
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)));alt=np.zeros(1280)
for x in range(1280):
    q=np.where(m[:,x])[0]
    if len(q)>4:alt[x]=382-q[0]
print('alt',alt[::80])
k=1.95;x0=60;wC=1500
pr=cv2.GaussianBlur(np.interp(np.arange(wC),np.arange(1280)*wC/1280,alt)[None].astype(np.float32),(0,0),2)[0]*1.5
mk=np.zeros((H,W),np.float32)
for i in range(wC):
    h=pr[i]
    if h>1 and x0+i<W:mk[int(HZ+3-h):HZ+3,x0+i]=1
mk=cv2.GaussianBlur(mk,(0,0),.9)[...,None]
t=np.clip((HZ-Y)/90,0,1)[...,None];col=np.array([120,92,150],np.float32)*(1-t)+np.array([92,52,86],np.float32)*t
col=col+np.exp(-(np.abs(X-SX)/330)**2)[...,None]*np.array([20,60,105],np.float32)
im=im*(1-mk)+col*mk
hz=np.exp(-((Y-HZ)/16)**2)[...,None]*.35;im=im*(1-hz)+np.array([130,180,255],np.float32)*hz
# ciudad: captura del juego (Castro, chalet, torres) como franja media
c=cv2.imread('ciudad.png');c=cv2.resize(c,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
# mascara: todo lo que no es cielo ni monte lejano
sat=c.max(2)-c.min(2);lum=c.mean(2)
# cada columna se recorta por su primer pixel de ciudad
sk=np.zeros((H,W),np.uint8);e=((lum<178)|(sat>62)).astype(np.uint8);e[:255]=0
e=cv2.morphologyEx(e,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
top=np.full(W,430)
for x in range(W):
    q=np.where(e[:470,x])[0]
    if len(q):top[x]=q[0]
top=cv2.erode(top.astype(np.float32)[None],np.ones((1,5)))[0]
mc=(Y>=top[None]).astype(np.float32);mc=cv2.GaussianBlur(mc,(0,0),1)
cc=c/255;L=cc.mean(2,keepdims=True);cc=L+(cc-L)*.8
gr=grad([(0,(255,150,110)),(.4,(226,132,112)),(.62,(120,78,118)),(1,(60,46,92))],H)[:,None]/255
cc=np.power(cc,1.35)*gr*255*.95
hz=(ss(560,330,Y)*.45)[...,None];cc=cc*(1-hz)+np.array([122,138,226],np.float32)*hz
dy=60;M=np.float32([[1,0,0],[0,1,dy]])
cc=cv2.warpAffine(cc.astype(np.float32),M,(W,H),borderMode=cv2.BORDER_REPLICATE);mc=cv2.warpAffine(mc,M,(W,H))
mc=mc*(1-ss(690,880,Y));im2=im*(1-mc[...,None])+cc*mc[...,None]
cv2.imwrite('fondo.png',np.clip(im2,0,255).astype(np.uint8))
# ---- callejero para el suelo
N=5600;U=70.;cx,cy=87.,7.;sf=C.ImageSurface(C.FORMAT_ARGB32,N,N);x=C.Context(sf)
import gzip
mj=json.load(open(R+'vigo_mapa.json'));mp=np.frombuffer(gzip.open(R+'vigo_mapa.rgba.gz').read(),np.uint8).reshape(mj['h'],mj['w'],4)
r=mj['res'];a=int((cx-U/2-mj['ox'])*r);b_=int((cy-U/2-mj['oy'])*r);n=int(U*r);T=np.round(mp[b_:b_+n,a:a+n,0]/40.).astype(int);print('tipos',np.bincount(T.ravel()))
cv2.imwrite('tipos.png',cv2.resize((T*40).astype(np.uint8),(800,800),interpolation=cv2.INTER_NEAREST))
np.save('T.npy',T)
base=np.zeros((N,N,3),np.float32);base[:]=(44,26,30)
def capa(f):
    s=C.ImageSurface(C.FORMAT_A8,N,N);x=C.Context(s);x.scale(N/U);x.translate(-(cx-U/2),-(cy-U/2));x.set_line_cap(1);x.set_line_join(1);f(x);s.flush()
    return np.frombuffer(s.get_data(),np.uint8).reshape(N,s.get_stride())[:,:N].copy()
J=json.load(open(R+'vigo_calles.json'));from collections import Counter;print(Counter(q[1] for q in J))
def tr(anch):
    def f(x):
        for nm,cl,ls in J:
            w=anch(cl)
            if not w:continue
            x.set_line_width(w)
            for l in ls:
                x.move_to(l[0],l[1])
                for i in range(2,len(l),2):x.line_to(l[i],l[i+1])
            x.stroke()
    return f
np.save('peq.npy',capa(tr(lambda c:.05 if c>=4 else .09 if c==3 else 0)));np.save('gra.npy',capa(tr(lambda c:.2 if c<=2 else 0)))
G=cv2.resize(T.astype(np.uint8),(N,N),interpolation=cv2.INTER_NEAREST)
pal=np.array([(118,66,30),(50,60,34),(40,28,34),(74,52,62),(74,52,62),(118,66,30)],np.float32)# BGR agua, verde, calle, manzana
col=cv2.GaussianBlur(pal[G],(0,0),2.5)
p=np.load('peq.npy').astype(np.float32)/255;g=np.load('gra.npy').astype(np.float32)/255
cal=cv2.GaussianBlur((G==2).astype(np.float32),(0,0),2)
def bl(a,s):return cv2.resize(cv2.GaussianBlur(cv2.resize(a,(N//4,N//4),interpolation=cv2.INTER_AREA),(0,0),s/4),(N,N))
em=(cal*.16+p*.55+bl(p,14)*.5)[...,None]*np.array([90,150,255],np.float32)+(g*.95+bl(g,16)*.75+bl(g,40)*.35)[...,None]*np.array([50,140,255],np.float32)
cv2.imwrite('suelo.jpg',np.clip(col,0,255).astype(np.uint8),[1,92]);cv2.imwrite('luz.jpg',np.clip(em,0,255).astype(np.uint8),[1,92])
