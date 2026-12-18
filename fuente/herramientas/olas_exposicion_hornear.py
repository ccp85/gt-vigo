# Hornea vigo_olas.png: exposición al mar de fondo del Atlántico en cada punto del mar (0 = abrigado, 1 = mar abierto).
# Desde cada celda (rejilla del mapa cada 8 celdas, ~0,4 u) se lanzan rayos hacia el océano (del NW al SW, con más peso
# al W/NW, de donde entra el mar de fondo en Galicia) y se mira si llegan al borde del mapa sin tocar tierra
# (las Cíes, el Morrazo y la costa de Vigo hacen sombra). Luego se suaviza para que no haya cortes.
# Uso (desde la raíz del repo): python3 fuente/herramientas/olas_exposicion_hornear.py
import gzip,json,numpy as np
from PIL import Image
M=json.load(open('vigo_mapa.json'));W,H=M['w'],M['h']
a=np.frombuffer(gzip.open('vigo_mapa.rgba.gz').read(),dtype=np.uint8).reshape(H,W,4)
K=8;t=np.round(a[::K,::K,0]/40).astype(np.int16);h,w=t.shape
tierra=(t>=1)&(t<=5)&(t!=4)
agua=~tierra
R=320                                    # alcance en celdas (~9 km)
dirs=[];pesos=[]
for g in range(-70,71,10):               # grados desde el W; negativo = hacia el N (NW), positivo = hacia el S (SW)
  r=np.radians(g);dirs.append((-np.cos(r),np.sin(r)));pesos.append(np.cos(np.radians(g-(-15)))**2)   # centrado en el WNW
pesos=np.array(pesos);pesos/=pesos.sum()
jj,ii=np.nonzero(agua);E=np.zeros(len(ii))
for (dx,dz),p in zip(dirs,pesos):
  x=ii.astype(np.float32)+.5;z=jj.astype(np.float32)+.5;vivo=np.ones(len(ii),bool);abierto=np.zeros(len(ii),bool)
  for s in range(R):
    x+=dx;z+=dz;xi=x.astype(np.int32);zi=z.astype(np.int32)
    fuera=(xi<0)|(zi<0)|(xi>=w)|(zi>=h)
    abierto|=vivo&fuera;vivo&=~fuera
    xs=np.clip(xi,0,w-1);zs=np.clip(zi,0,h-1)
    vivo&=~tierra[zs,xs]
    abierto|=vivo&(t[zs,xs]==6)&(xs<w*.25);vivo&=~((t[zs,xs]==6)&(xs<w*.25))   # el vacío del oeste es océano
    if not vivo.any():break
  abierto|=vivo&(s>=R-1)   # sin tocar tierra en ~9 km: abierto
  E+=p*abierto
img=np.zeros((h,w),np.float32);img[jj,ii]=E
# suavizado (caja x3 ≈ gaussiana), sin que la tierra (0) oscurezca la orilla: se promedia solo el agua
def caja(A,r):
  c=np.cumsum(np.pad(A,((0,0),(r+1,r)),mode='edge'),1);A=(c[:,2*r+1:]-c[:,:-2*r-1])/(2*r+1)
  c=np.cumsum(np.pad(A,((r+1,r),(0,0)),mode='edge'),0);return (c[2*r+1:]-c[:-2*r-1])/(2*r+1)
m=agua.astype(np.float32);num=img*m;den=m.copy()
for _ in range(3):num=caja(num,7);den=caja(den,7)
S=np.where(den>1e-3,num/np.maximum(den,1e-3),0)
# el mar de fondo también se cuela por las bocas y se abre detrás de las islas (difracción): decae con la distancia
# recorrida por el agua desde el mar abierto (distancia geodésica, en celdas)
INF=1e6;D=np.where(agua&(S>.6),0.,INF).astype(np.float32);bloq=~agua
for it in range(700):
  D0=D
  for dz,dx,c in((0,1,1),(0,-1,1),(1,0,1),(-1,0,1),(1,1,1.41),(1,-1,1.41),(-1,1,1.41),(-1,-1,1.41)):
    D=np.minimum(D,np.roll(np.roll(D0,dz,0),dx,1)+c)
  D[bloq]=INF
  if it%50==49 and np.array_equal(D,D0):break
dif=.55*np.exp(-np.minimum(D,INF)/110.)
S=np.where(agua,np.maximum(S,dif),0)
Image.fromarray(np.clip(S*255+.5,0,255).astype(np.uint8)).save('vigo_olas.png',optimize=False)
print('vigo_olas.png',w,h,'media',float(S[agua].mean()))
