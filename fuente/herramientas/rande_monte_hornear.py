# Hornea el entorno del Ponte de Rande (rande_monte.json) y su arbolado (rande_inst.json y teis_inst.json). Lo lee fuente/rande.js.
# uso, desde la carpeta del juego: python3 fuente/herramientas/rande_monte_hornear.py /tmp      (carpeta con rande.json y teis.json,
# que vuelca rande_glbdump.mjs; los saca rande_hornear.py). Se puede repetir: los árboles que añade llevan un 8.º valor, 'R'.
# · campo "m": dónde hay monte (tapa las explanadas de asfalto que rodeaban los enlaces y la tierra pelada), en rejilla de P u.
# · campo "f": distancia firmada al borde de la calzada de verdad (ejes de vigo_trafico.json y la AP-9 nueva), para la línea blanca.
# · campo "l": dónde se quitan las marcas viales viejas (las explanadas); "eje": líneas discontinuas de los ramales de doble sentido.
# · "rocas": bolos de granito de la orilla. · "est": secciones del tablero (centro, normal, bordes y altura) de punta a punta.
import json,os,sys,base64,math,random,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
TMP=sys.argv[1] if len(sys.argv)>1 else '/tmp'
R0=.02;P=.06;X0,Z0,X1,Z1=137.,-50.,149.6,-30.5
W=round((X1-X0)/R0);H=round((Z1-Z0)/R0)
Zs={z:json.load(open(f'{TMP}/{z}.json')) for z in('rande','teis')}
def tris(n,mat=None):
    for z in Zs:
        for k,v in Zs[z].items():
            q=k.split('#',2)
            if q[0]!=n or(mat and q[2]!=mat):continue
            p=np.array(v['pos']).reshape(-1,3);ix=np.array(v['idx']).reshape(-1,3) if v['idx'] else np.arange(len(p)).reshape(-1,3);yield p[ix]
def caja(t):return t[(t[:,:,0].max(1)>X0)&(t[:,:,0].min(1)<X1)&(t[:,:,2].max(1)>Z0)&(t[:,:,2].min(1)<Z1)]
def masc(*ns):
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for n in ns:
        for t in tris(n):
            for a in caja(t):d.polygon([((x-X0)/R0,(z-Z0)/R0) for x,_,z in a],fill=255)
    return np.array(im)>0
cal,ace,tie,ver,pla,edi=masc('calzada'),masc('aceras'),masc('tierra'),masc('verde','verde_paseo'),masc('playa'),masc('edificios')
suelo=cal|ace|tie|ver|pla|masc('muelles')
# ---- secciones del tablero: se avanza por el eje de punta a punta cortando el tablero en perpendicular
TB=np.vstack(list(tris('puente_tablero','#b9bcc2'))+list(tris('puente_tablero','#56566a')))
def corte(c,n):
    d=np.array([n[1],-n[0]]);s=(TB[:,:,[0,2]]-c)@d;o=(TB[:,:,[0,2]]-c)@n;os_=[];ys=[]
    for a,b in((0,1),(1,2),(2,0)):
        q=(s[:,a]*s[:,b]<=0)&(s[:,a]!=s[:,b]);t=s[q,a]/(s[q,a]-s[q,b]);os_.append(o[q,a]+(o[q,b]-o[q,a])*t);ys.append(TB[q,a,1]+(TB[q,b,1]-TB[q,a,1])*t)
    o=np.concatenate(os_);y=np.concatenate(ys);q=abs(o)<.42;return o[q],y[q]
def marcha(c,d,paso):
    r=[]
    for _ in range(400):
        n=np.array([-d[1],d[0]]);o,y=corte(c,n)
        if len(o)<4 or o.max()-o.min()<.3:break
        c2=c+n*(o.min()+o.max())/2
        r.append([*c2,*n,(o.max()-o.min())/2,y.max()])
        if len(r)>1:
            v=np.array(r[-1][:2])-np.array(r[-2][:2]);v/=np.hypot(*v);d=d*.6+v*.4;d/=np.hypot(*d)
        c=c2+d*paso
    return r
A=np.array([145.579,-40.2]);d=np.array([.09734,.99525])
a=marcha(A,d,.06);b=marcha(A-d*.06,-d,.06)
est=[[q[0],q[1],-q[2],-q[3],q[4],q[5]] for q in b[::-1]]+a
EST=np.array(est)
print('secciones',len(est),est[0][:2],est[-1][:2],'ancho',min(q[4] for q in est),max(q[4] for q in est))
# ---- calzada de verdad
def lineas(pred,skip=lambda *a:False):
    im=Image.new('L',(W,H),255);d=ImageDraw.Draw(im)
    for r in json.load(open('vigo_trafico.json')):
        if not pred(r):continue
        p=r['p']
        for a,b in zip(p,p[1:]):
            if skip((a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],b[1]-a[1]):continue
            d.line([((q[0]-X0)/R0,(q[1]-Z0)/R0) for q in(a,b)],fill=0)
    return nd.distance_transform_edt(np.array(im)>0)*R0
# el tablero no cuenta: la AP-9 va por arriba entre los dos estribos
def pte(x,z,dx=0,dz=1):
    if not(143.6<x<146.8 and -43.75<z<-30.5):return False
    q=np.hypot(EST[:,0]-x,EST[:,1]-z);i=q.argmin();n=math.hypot(dx,dz) or 1
    return q[i]<.26 and abs(EST[i,2]*dx+EST[i,3]*dz)/n<.3
zz,xx=np.mgrid[0:H,0:W];xx=X0+(xx+.5)*R0;zz=Z0+(zz+.5)*R0
m=json.load(open('vigo_ap9nueva.json'));I=np.array(Image.open('vigo_ap9nueva.png').convert('RGB')).astype(int);T=m['px'];re=T/m['tile']
D9=np.full((H,W),9.)
gi=np.floor(xx*re).astype(int);gj=np.floor(zz*re).astype(int)
for key,k in m['idx'].items():
    a,b=map(int,key.split(','));s=(gi//T==a)&(gj//T==b)
    if s.any():D9[s]=I[(k//m['cols'])*T+gj[s]%T,(k%m['cols'])*T+gi[s]%T,2]/255*.8-.1
D9[D9>.69]=9
dT=np.minimum(lineas(lambda r:r['c']!='m' and r.get('u'),pte)-.06,lineas(lambda r:r['c']!='m' and not r.get('u'),pte)-.085)
dM=lineas(lambda r:r['c']=='m',pte)-.115
F=np.minimum(np.minimum(dT,dM),D9-.01)
F=nd.gaussian_filter(F,2)
lb,nl=nd.label(F>-.024);ar=nd.sum(F>-.024,lb,range(1,nl+1))*R0*R0      # las isletas diminutas entre ramales son asfalto, no un ruedo con raya
F[np.isin(lb,[i+1 for i,a in enumerate(ar) if a<.2])]=-.06
# ---- explanadas de asfalto y monte
dc=nd.distance_transform_edt(cal)*R0;expl=nd.distance_transform_edt(~(dc>.14))*R0<.2
dE=nd.distance_transform_edt(~edi)*R0;dA=nd.distance_transform_edt(suelo)*R0
sob=cal&(F>0)&expl
sob|=(ace|cal)&(F>.01)&(nd.distance_transform_edt(~sob)*R0<.12)&(dE>.12)
sob|=tie&~cal&~ace&~ver&~pla&(F>0)&(dE>.2)
sob&=(dA>.05)
sob=nd.binary_opening(sob,iterations=3);sob=nd.binary_closing(sob,iterations=2)&(F>-.005)
sob[:3]=sob[-3:]=0;sob[:,:3]=sob[:,-3:]=0
M=nd.gaussian_filter(sob.astype(float),1.6)
k=round(P/R0);sub=lambda a:a[::k,::k]
b64=lambda a:base64.b64encode(np.clip(a,0,255).astype(np.uint8).tobytes()).decode()
nw,nh=sub(M).shape[1],sub(M).shape[0]
f8=np.where(D9<.12,9,F)          # junto a la AP-9 nueva, que ya trae su línea, no se pinta otra
out={'x0':X0+R0/2,'z0':Z0+R0/2,'p':P,'w':nw,'h':nh,'m':b64(sub(M)*255),'f':b64((sub(f8)/.2+.5)*255),'l':b64(sub(expl)*255.)}
out['est']=[[round(float(v),4) for v in q] for q in est]
ejes=[]
for r in json.load(open('vigo_trafico.json')):
    if r['c']=='m' or r.get('u'):continue
    p=np.array(r['p']);L=[]
    for a,b in zip(p,p[1:]):
        n=max(1,int(np.hypot(*(b-a))/.05))
        for i in range(n):
            x,z=a+(b-a)*i/n;i_,j_=int((x-X0)/R0),int((z-Z0)/R0)
            if 0<=i_<W and 0<=j_<H and expl[j_,i_] and D9[j_,i_]>.1:L.append([round(x,3),round(z,3)])
            else:
                if len(L)>9:ejes.append(L)
                L=[]
    if len(L)>9:ejes.append(L)
out['eje']=ejes
# ---- bolos de granito en la orilla
random.seed(1702);bord=suelo&~nd.binary_erosion(suelo);J,I_=np.nonzero(bord);roc=[];oc=set()
mu=masc('muelles')
for q in random.sample(range(len(J)),len(J)):
    x=X0+(I_[q]+.5)*R0;z=Z0+(J[q]+.5)*R0
    if not(x>140.2 and -46.8<z<-30.8) or I_[q]<3 or I_[q]>W-4:continue
    j,i=J[q],I_[q]
    if pla[max(0,j-8):j+9,max(0,i-8):i+9].any() or mu[max(0,j-6):j+7,max(0,i-6):i+7].any() or dE[j,i]<.25 or F[j,i]<.03:continue
    c=(int(x/.055),int(z/.055))
    if c in oc:continue
    oc.add(c)
    for _ in range(2):roc.append([round(x+random.uniform(-.045,.045),3),round(z+random.uniform(-.045,.045),3),round(.014+.03*random.random()**2,3),round(random.random()*6.28,2)])
out['rocas']=roc
json.dump(out,open('rande_monte.json','w'),separators=(',',':'))
# ---- arbolado: eucalipto y pino marítimo, espeso como en la ortofoto
HT=np.full((H//2+1,W//2+1),-9.)
for n in('tierra','verde','calzada','aceras'):
    for t in tris(n):
        for a in caja(t):
            x=(a[:,0]-X0)/R0/2;z=(a[:,2]-Z0)/R0/2;i0,i1=max(0,int(x.min())),min(W//2,int(x.max())+1);j0,j1=max(0,int(z.min())),min(H//2,int(z.max())+1)
            if i1<i0 or j1<j0:continue
            gz,gx=np.mgrid[j0:j1+1,i0:i1+1];de=(z[1]-z[2])*(x[0]-x[2])+(x[2]-x[1])*(z[0]-z[2])
            if abs(de)<1e-9:continue
            u=((z[1]-z[2])*(gx-x[2])+(x[2]-x[1])*(gz-z[2]))/de;v=((z[2]-z[0])*(gx-x[2])+(x[0]-x[2])*(gz-z[2]))/de;w=1-u-v
            s=(u>-.01)&(v>-.01)&(w>-.01);y=u*a[0,1]+v*a[1,1]+w*a[2,1];S=HT[j0:j1+1,i0:i1+1];S[s]=np.maximum(S[s],y[s])
E3=np.array([[q[0],q[1]] for q in est])
ok=((ver&~cal&~ace)|sob)&(F>.075)&(dE>.16)&(dA>.07)&~pla
rn=np.random.default_rng(7);man=nd.gaussian_filter(rn.standard_normal((H,W)),40);man/=man.std();cla=nd.gaussian_filter(rn.standard_normal((H,W)),18);cla/=cla.std()
sal={'rande':[],'teis':[]};oc={}
viejos=[]
J_={z:json.load(open(f'{z}_inst.json')) for z in sal}
for z in J_:J_[z]['arboles']=[a for a in J_[z]['arboles'] if len(a)<8];viejos+=[(a[0],a[1]) for a in J_[z]['arboles'] if X0<a[0]<X1 and Z0<a[1]<Z1]
def pon(x,z):oc.setdefault((int(x/.2),int(z/.2)),[]).append((x,z))
def cerca(x,z,r):
    a,b=int(x/.2),int(z/.2);return any((x-u)**2+(z-v)**2<r*r for i in(-1,0,1) for j in(-1,0,1) for u,v in oc.get((a+i,b+j),()))
for q in viejos:pon(*q)

for _ in range(90000):
    x=random.uniform(X0+.1,X1-.1);z=random.uniform(Z0+.1,Z1-.1);i,j=int((x-X0)/R0),int((z-Z0)/R0)
    if not ok[j,i] or cla[j,i]>1.35:continue
    dp=np.hypot(E3[:,0]-x,E3[:,1]-z).min()
    if dp<.36 or D9[j,i]<.3:continue
    huerta=z>-37.2 and x>146.3          # lado de Rande y Trasmañó: casas y huertas, árboles sueltos
    if cerca(x,z,.34 if huerta else .08+.045*random.random()):continue
    y=HT[j//2,i//2]
    if y<0:continue
    pon(x,z);u=man[j,i]+random.gauss(0,.45);t=2 if u>-.1 else 1 if u>-1.1 else 0
    if huerta and t==2 and random.random()<.6:t=0
    h={2:random.uniform(.27,.4),1:random.uniform(.2,.29),0:random.uniform(.16,.24)}[t];r={2:random.uniform(.055,.075),1:random.uniform(.08,.105),0:random.uniform(.07,.1)}[t]
    zo='teis' if z>-38 and x<147 else 'rande'
    sal[zo].append([round(x,2),round(z,2),round(float(y),3),round(r,3),round(h,3),random.randrange(4),t,'R'])
for z in sal:
    J_[z]['arboles']+=sal[z];json.dump(J_[z],open(f'{z}_inst.json','w'),separators=(',',':'),ensure_ascii=False);print(z,'árboles nuevos',len(sal[z]))
print('rocas',len(roc),'ejes',len(ejes),'rejilla',nw,nh)
v=np.zeros((H,W,3),np.uint8);v[suelo]=(200,190,170);v[ver]=(110,170,90);v[cal]=(90,90,95);v[edi]=(230,110,60);v[sob]=(40,120,50);v[(F<0)&suelo]=(20,20,30)
im=Image.fromarray(v);d=ImageDraw.Draw(im)
for z in sal:
    for a in sal[z]:d.point(((a[0]-X0)/R0,(a[1]-Z0)/R0),fill=(255,255,0))
for q in roc:d.point(((q[0]-X0)/R0,(q[1]-Z0)/R0),fill=(255,0,0))
im.save(TMP+'/monte.png')
for z in sal:os.system(f"python3 {os.path.join(os.path.dirname(os.path.abspath(__file__)),'png_empaqueta.py')} {z}_inst.json {z}_inst_json.png")   # es lo que lee el juego
