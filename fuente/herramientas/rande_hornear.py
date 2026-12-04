# Hornea los datos del puente de Rande para fuente/rande.js (constante RND_D) a partir de las zonas "rande" y "teis".
# uso, desde la carpeta del juego:
#   python3 fuente/herramientas/rande_hornear.py      (saca rande.glb y teis.glb de los PNG y los vuelca con rande_glbdump.mjs)
# Escribe rande_datos.json; su contenido es el que va en `const RND_D=` de rande.js.
# Eje y bordes del tablero (corte de los triángulos del asfalto y los tableros laterales cada 0,09 u), perfil de alturas,
# centros de los fustes de cada torre, tirantes originales (abajo: z, borde exterior del tablero a esa z, altura; arriba: altura,
# lado y torre) y la pila nueva al final del vano lateral de Domaio con la altura del suelo bajo cada fuste.
import json,os,subprocess,sys,numpy as np
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__))
def glb(z):
    b=Image.open(f'{z}_glb_1.png').convert('RGB').tobytes();L=int.from_bytes(b[:4],'little');open(f'/tmp/{z}.glb','wb').write(b[4:4+L])
    subprocess.run(['node',os.path.join(H,'rande_glbdump.mjs'),f'/tmp/{z}.glb',f'/tmp/{z}.json'],check=True)
    out=[]
    for k,v in json.load(open(f'/tmp/{z}.json')).items():
        n=k.split('#')[0];mat=k.split('#',2)[2];p=np.array(v['pos']).reshape(-1,3)
        ix=np.array(v['idx']).reshape(-1,3) if v['idx'] else np.arange(len(p)).reshape(-1,3);out.append((n,mat,p,ix))
    return out
R=glb('rande');T=glb('teis')
def partes(n,mat=None):return[(p,ix) for L in(R,T) for nn,c,p,ix in L if nn==n and(mat is None or c==mat)]
A=np.array([145.579,-40.2]);d=np.array([.0978,1.]);d/=np.linalg.norm(d);n=np.array([-d[1],d[0]])   # eje del tramo recto
tab=np.vstack([p for p,ix in partes('puente_tablero','#56566a')]);s=(tab[:,[0,2]]-A)@d;o=(tab[:,[0,2]]-A)@n
S=np.arange(-3.9,5.25,.15);Y=[]
for si in S:
    m=(abs(s-si)<.12)&(abs(o)<.2);Y.append(round(float(tab[m,1].max()),4) if m.sum() else None)
TRI=np.vstack([p[ix] for p,ix in partes('puente_tablero','#b9bcc2')+partes('puente_tablero','#56566a')])
def corte(z):
    xs=[];ys=[]
    for a,b in((0,1),(1,2),(2,0)):
        za,zb=TRI[:,a,2],TRI[:,b,2];m=((za-z)*(zb-z)<=0)&(za!=zb);t=(z-za[m])/(zb[m]-za[m]);q=TRI[m,a]+(TRI[m,b]-TRI[m,a])*t[:,None];xs.append(q[:,0]);ys.append(q[:,1])
    return np.concatenate(xs),np.concatenate(ys)
bordes=[]
for z in np.arange(-43.5,-34.95,.09):
    x,y=corte(z)
    if len(x):bordes.append([round(float(z),3),round(float(x.min()),4),round(float(x.max()),4),round(float(y.max()),4)])
torres=[]
for L,zona in((R,'rande'),(T,'teis')):
    for nn,c,p,ix in L:
        if nn!='piezas' or c!='#cfcac0':continue
        bx=p.reshape(-1,8,3);pil=[(mi+ma)/2 for mi,ma in zip(bx.min(1),bx.max(1)) if ma[1]-mi[1]>1 and mi[1]<0]
        torres.append({'zona':zona,'pil':[[round(float(q[0]),4),round(float(q[2]),4)] for q in pil]})
TW=[np.mean(np.array(t['pil']),0) for t in torres]
for t,c in zip(torres,TW):t['s']=round(float((c-A)@d),3)
grp={}
for p,ix in partes('cables'):
    for b in p.reshape(-1,8,3):
        lo=b[b[:,1].argmin()];hi=b[b[:,1].argmax()];sg=1 if (np.array([hi[0],hi[2]])-A)@n>0 else -1
        ti=int(np.argmin([np.hypot(hi[0]-c[0],hi[2]-c[1]) for c in TW]));x,y=corte(lo[2]);ex=x.min() if sg>0 else x.max()
        grp.setdefault((sg,ti),[]).append([round(float(lo[2]),3),round(float(ex),4),round(float(lo[1]),3),round(float(hi[1]),3),sg,ti])
cab=[]
for k,g in grp.items():                      # los tirantes del modelo van de dos en dos: uno por pareja
    g.sort();c=[]
    for q in g:
        if c and abs(q[0]-c[-1][0])<.045:continue
        c.append(q)
    cab+=c
G=[(p,ix) for nn,c,p,ix in R if nn in('tierra','verde','calzada','aceras')]
def suelo(x,z):
    best=None
    for p,ix in G:
        t=p[ix];den=(t[:,1,2]-t[:,2,2])*(t[:,0,0]-t[:,2,0])+(t[:,2,0]-t[:,1,0])*(t[:,0,2]-t[:,2,2]);ok=abs(den)>1e-12;dd=np.where(ok,den,1)
        l1=((t[:,1,2]-t[:,2,2])*(x-t[:,2,0])+(t[:,2,0]-t[:,1,0])*(z-t[:,2,2]))/dd;l2=((t[:,2,2]-t[:,0,2])*(x-t[:,2,0])+(t[:,0,0]-t[:,2,0])*(z-t[:,2,2]))/dd;l3=1-l1-l2
        m=ok&(l1>=-1e-6)&(l2>=-1e-6)&(l3>=-1e-6)
        if m.sum():y=(l1*t[:,0,1]+l2*t[:,1,1]+l3*t[:,2,1])[m].max();best=y if best is None else max(best,y)
    return best
pilas=[]
for si in(-3.0,):
    row=[si]
    for oi in(-.1,.1):q=A+d*si+n*oi;row.append(round(float(suelo(q[0],q[1])),3))
    pilas.append(row)
D={'A':[round(float(v),4) for v in A],'d':[round(float(v),5) for v in d],'perfil':[float(S[0]),.15,Y],'torres':torres,'cab':cab,'bordes':bordes,'pilas':pilas}
json.dump(D,open('rande_datos.json','w'),separators=(',',':'));print('rande_datos.json',len(cab),'tirantes',len(bordes),'cortes',torres,pilas)
