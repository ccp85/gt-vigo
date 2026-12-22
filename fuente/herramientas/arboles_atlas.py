# Atlas de los árboles realistas (arbolreal.js): ramitas con hojas, agujas y cortezas dibujadas aquí (sin fotos ni licencias de terceros).
# Saca arbol_color.jpg (color) y arbol_alfa.png (recorte), 2048x2048. Las siluetas lejanas (y>=1024, x>=768) las pone
# arboles_impostor.py. Uso: python3 arboles_atlas.py CARPETA_DE_SALIDA
import cairocffi as C, numpy as np, cv2, math, random, sys, os
OUT=sys.argv[1]; S=1024
def lienzo():
    s=C.ImageSurface(C.FORMAT_ARGB32,S,S);c=C.Context(s);c.translate(S*.5,S*.88);c.scale(.74,.86);c.translate(-S*.5,-S*.97);return s,c   # con margen: ninguna hoja se corta en el borde
def arr(s):
    return np.frombuffer(bytes(s.get_data()),np.uint8).reshape(S,S,4).copy()  # BGRA premultiplicado
def hsv(h,s,v):
    import colorsys;return colorsys.hsv_to_rgb(h/360,max(0,min(1,s)),max(0,min(1,v)))
class Capa:   # apila hojas de atrás adelante: cada tanda sombrea lo que tiene debajo
    def __init__(s): s.c=np.zeros((S,S,3),np.float32); s.a=np.zeros((S,S),np.float32)
    def mete(s,sup,sombra=.55,d=14):
        L=arr(sup).astype(np.float32)/255; a=L[...,3]
        sh=cv2.GaussianBlur(np.roll(np.roll(a,d,0),d//3,1),(0,0),d*.8)*sombra
        s.c*=(1-sh*(1-a))[...,None]
        s.c=s.c*(1-a[...,None])+L[...,:3]; s.a=s.a+a-s.a*a
def hoja_ancha(c,x,y,ang,L,W,col,rnd,lob):
    c.save();c.translate(x,y);c.rotate(ang);sk=rnd.uniform(.55,1.0);c.scale(1,sk)
    n=26;P=[]
    for sd in(1,-1):
        for i in range(n+1):
            t=i/n if sd>0 else 1-i/n
            w=W*(math.sin(math.pi*t**.8))**.8*(1-.25*t)
            if lob: w*=1+.2*math.sin(t*22)*math.sin(math.pi*t)
            else: w*=1+.045*math.sin(t*60)
            P.append((t*L,sd*w))
    def forma():
        c.move_to(*P[0]);[c.line_to(*p) for p in P[1:]];c.close_path()
    r,g,b=col
    forma();gr=C.LinearGradient(0,-W,0,W)
    f=rnd.uniform(.72,.9)
    gr.add_color_stop_rgb(0,r*1.12,g*1.1,b*1.08);gr.add_color_stop_rgb(.47,r*.98,g*.98,b*.95);gr.add_color_stop_rgb(.53,r*f,g*f,b*f);gr.add_color_stop_rgb(1,r*f*1.08,g*f*1.06,b*f)
    c.set_source(gr);c.fill()
    forma();c.clip()
    # sombra entre nervios y brillo suave
    for i in range(1,9):
        t=i/9;c.set_line_width(L*.007)
        for sd in(1,-1):
            c.move_to(t*L*.92,0);c.curve_to(t*L+L*.05,sd*W*.4,t*L+L*.09,sd*W*.7,t*L+L*.14,sd*W*1.1)
            c.set_source_rgba(min(1,r*1.45),min(1,g*1.35),min(1,b*1.4),.5);c.stroke()
    c.set_line_width(L*.018);c.move_to(0,0);c.line_to(L,0);c.set_source_rgba(min(1,r*1.7),min(1,g*1.5),min(1,b*1.6),.75);c.stroke()
    if rnd.random()<.3:   # manchas de hoja vieja
        for _ in range(3):
            c.arc(rnd.uniform(.2,.9)*L,rnd.uniform(-.6,.6)*W,L*rnd.uniform(.012,.03),0,7);c.set_source_rgba(.42,.33,.12,.5);c.fill()
    c.restore()
def rama(c,p0,p1,w,col=(.27,.21,.15)):
    c.set_line_cap(C.LINE_CAP_ROUND);c.set_line_width(w);c.set_source_rgb(*col);mx=(p0[0]+p1[0])/2+(p1[1]-p0[1])*.08;my=(p0[1]+p1[1])/2;c.move_to(*p0);c.curve_to(mx,my,mx,my,*p1);c.stroke()
def ancha(sem,lob):   # ramita: nace en el centro de abajo y se abre en abanico
    R=random.Random(sem);K=Capa();B=(S*.5,S*.97)
    pts=[]
    s,c=lienzo()
    for k in range(9):
        a=-math.pi/2+(k-4)*.33+R.uniform(-.1,.1);L=S*R.uniform(.5,.76)*(1-.09*abs(k-4));e=(B[0]+math.cos(a)*L,B[1]+math.sin(a)*L)
        rama(c,B,e,9,(.3,.24,.17))
        for i in range(12):
            t=.16+.86*i/11;pts.append((B[0]+(e[0]-B[0])*t,B[1]+(e[1]-B[1])*t,a+(1 if i%2 else -1)*R.uniform(.35,1.1)*(1-.5*t)))
    K.mete(s,0)
    R.shuffle(pts);N=len(pts)
    for q in range(6):
        s,c=lienzo()
        for x,y,a in pts[q*N//6:(q+1)*N//6]:
            t=q/5;v=.27+.22*t+R.uniform(-.04,.05);h=R.uniform(72,98) if R.random()<.9 else R.uniform(55,68)
            L=S*R.uniform(.125,.185);hoja_ancha(c,x,y,a,L,L*R.uniform(.26,.34),hsv(h,R.uniform(.5,.66),v),R,lob)
        K.mete(s,.5)
    return K
def agujas(sem):   # rama de pino: varias escobillas de agujas largas
    R=random.Random(sem);K=Capa();T=[]
    s,c=lienzo();B=(S*.5,S*.98)
    for k in range(8):
        a=-math.pi/2+(k-3.5)*.36+R.uniform(-.1,.1);L=S*R.uniform(.34,.66);e=(B[0]+math.cos(a)*L,B[1]+math.sin(a)*L);rama(c,B,e,15,(.33,.23,.16))
        T+=[(e[0],e[1],a),(B[0]+(e[0]-B[0])*.72,B[1]+(e[1]-B[1])*.72,a)][:2 if k%2 else 1]
    K.mete(s,0);R.shuffle(T)
    for q in range(4):
        s,c=lienzo();c.set_line_cap(C.LINE_CAP_ROUND)
        for x,y,a in T[q::4]:
            for i in range(74):
                b=a+R.gauss(0,.8);L=S*R.uniform(.17,.31)*(1-.12*abs(b-a));o=R.uniform(0,S*.035);x0=x-math.cos(a)*o;y0=y-math.sin(a)*o
                c.set_line_width(R.uniform(5,8));v=.23+.2*q/3+R.uniform(-.06,.1);c.set_source_rgb(*hsv(R.uniform(78,108),R.uniform(.38,.58),v))
                g=R.uniform(-.12,.2);c.move_to(x0,y0);c.curve_to(x0+math.cos(b)*L*.5,y0+math.sin(b)*L*.5,x0+math.cos(b)*L*.8,y0+math.sin(b)*L*.8+g*L*.3,x0+math.cos(b)*L,y0+math.sin(b)*L+g*L*.6);c.stroke()
        K.mete(s,.45,10)
    return K
def euca(sem):   # eucalipto: hojas en hoz, largas y colgantes
    R=random.Random(sem);K=Capa();pts=[];s,c=lienzo();B=(S*.5,S*.86)
    for k in range(9):
        a=-math.pi/2+(k-4)*.34+R.uniform(-.1,.1);L=S*R.uniform(.5,.78)*(1-.07*abs(k-4));e=(B[0]+math.cos(a)*L,B[1]+math.sin(a)*L);rama(c,B,e,7,(.5,.3,.2))
        for i in range(12):
            t=.2+.8*i/11;pts.append((B[0]+(e[0]-B[0])*t,B[1]+(e[1]-B[1])*t))
    K.mete(s,0);R.shuffle(pts);N=len(pts)
    for q in range(5):
        s,c=lienzo()
        for x,y in pts[q*N//5:(q+1)*N//5]:
            a=math.pi/2+R.gauss(0,.75);L=S*R.uniform(.15,.24);W=L*R.uniform(.075,.11);v=.33+.2*q/4+R.uniform(-.05,.06);col=hsv(R.uniform(88,140),R.uniform(.24,.42),v);k=R.choice((-1,1))*L*.16
            c.save();c.translate(x,y);c.rotate(a)
            for m,f in((1,1),(.05,.82)):
                c.move_to(0,0);c.curve_to(L*.3,k-W*1.3,L*.7,k-W,L,0);c.curve_to(L*.7,k+W*m,L*.3,k+W*1.3*m,0,0);c.set_source_rgb(*[min(1,z*f) for z in col]);c.fill()
            c.move_to(0,0);c.curve_to(L*.3,k,L*.7,k,L,0);c.set_line_width(2.4);c.set_source_rgba(.72,.74,.5,.7);c.stroke();c.restore()
        K.mete(s,.45,12)
    return K
def palma(w=1024,h=128):   # hoja de palmera entera, tumbada: raquis y foliolos (nace a la izquierda)
    k=4;W,H=w*k,h*k;R=random.Random(77);ac=np.zeros((H,W,3),np.float32);aa=np.zeros((H,W),np.float32)
    for q in range(4):
        s=C.ImageSurface(C.FORMAT_ARGB32,W,H);c=C.Context(s);c.set_line_cap(C.LINE_CAP_ROUND)
        for i in range(q,132,4):
            t=i/132;x=W*(.05+.93*t)
            for sd in(1,-1):
                L=H*.47*min(1,(.25+t*3.2))*(1-.55*max(0,t-.72)/.28);an=1.12-.62*t+R.uniform(-.1,.1);dx=math.cos(an)*L*1.0/math.sin(an)*.9;dy=sd*L;x1=min(W-6,x+dx)
                v=.26+.17*q/3+R.uniform(-.04,.07);hh=R.uniform(74,96) if R.random()<.93 else 48
                c.move_to(x,H/2);b=H*.016;c.curve_to(x+dx*.3-b*2,H/2+dy*.5,x+dx*.6-b,H/2+dy*.8,x1,H/2+dy*.99);c.curve_to(x+dx*.6+b*2.2,H/2+dy*.7,x+dx*.3+b*2.6,H/2+dy*.35,x+b*2.4,H/2);c.close_path();c.set_source_rgb(*hsv(hh,R.uniform(.42,.6),v));c.fill()
        if q==3:
            c.set_source_rgb(.5,.5,.27);c.set_line_width(H*.04);c.move_to(0,H/2);c.line_to(W*.5,H/2);c.stroke();c.set_line_width(H*.022);c.move_to(W*.5,H/2);c.line_to(W*.97,H/2);c.stroke()
        a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(H,W,4).astype(np.float32)/255;al=a[...,3];sh=cv2.GaussianBlur(np.roll(al,6,1),(0,0),7)*.4
        ac=ac*(1-sh*(1-al))[...,None]*(1-al[...,None])+a[...,:3];aa=aa+al-aa*al
    c=sangra(cv2.resize(ac,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(cv2.resize(aa,(w,h),interpolation=cv2.INTER_AREA),1e-3)[...,None],cv2.resize(aa,(w,h),interpolation=cv2.INTER_AREA));return c,cv2.resize(aa,(w,h),interpolation=cv2.INTER_AREA)
def ruido(h,w,fx,fy,sem):   # ruido suave que casa a los lados (en x)
    r=np.random.default_rng(sem).random((fy+3,fx)).astype(np.float32);r=np.concatenate([r,r[:,:3]],1)
    X,Y=np.meshgrid(np.arange(w)/w*fx,np.arange(h)/h*fy);xi=X.astype(int);yi=Y.astype(int);u=X-xi;v=Y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v)
    return (r[yi,xi]*(1-u)+r[yi,xi+1]*u)*(1-v)+(r[yi+1,xi]*(1-u)+r[yi+1,xi+1]*u)*v
def rampa(t,cols):
    xs=[c[0] for c in cols];return np.stack([np.interp(t,xs,[c[1][i]/255 for c in cols]) for i in range(3)],-1)[...,::-1]
def relieve(H,f): 
    gx=np.roll(H,-1,1)-np.roll(H,1,1);gy=np.roll(H,-1,0)-np.roll(H,1,0);return np.clip(1+f*(-gx*.8-gy*.6),.35,1.6)
def cortezas(w=256,h=1024):
    X=lambda fx,fy,s:ruido(h,w,fx,fy,s)
    # frondosa: surcos verticales retorcidos
    d=X(5,10,1)*.9;xx=np.arange(w)[None]/w;H=np.abs(np.sin(math.pi*(xx*9+d*1.2+X(12,60,21)*.5)))**.6*.45+X(26,90,2)*.38+X(64,200,3)*.2
    a=rampa(np.clip(H,0,1),[(0,(38,31,25)),(.4,(82,70,58)),(.75,(126,113,97)),(1,(150,140,124))])*relieve(H,2.2)[...,None]
    li=np.clip((X(9,26,4)-.62)*5,0,1)[...,None]*.5;a=a*(1-li)+np.array([78,122,116])/255*li*(.6+.6*H[...,None])   # liquen
    # pino: placas rojizas entre grietas negras (celdas)
    rg=np.random.default_rng(5);P=[(rg.random()*w,rg.random()*h) for _ in range(150)];Y,Xx=np.mgrid[0:h,0:w].astype(np.float32);D1=np.full((h,w),1e9,np.float32);D2=D1.copy();I=np.zeros((h,w),int)
    Xw=Xx+(X(10,40,6)-.5)*26;Yw=Y+(X(10,40,7)-.5)*40
    for i,(px,py) in enumerate(P):
        dx=np.abs(Xw-px);dx=np.minimum(dx,np.abs(w-dx));dd=np.hypot(dx,(Yw-py)*.42);m=dd<D1;D2=np.where(m,D1,np.minimum(D2,dd));I=np.where(m,i,I);D1=np.where(m,dd,D1)
    bor=np.clip((D2-D1)/9,0,1);H=bor*.75+X(40,110,8)*.25;ton=rg.random(150)[I]
    b=rampa(np.clip(H,0,1),[(0,(30,20,16)),(.45,(86,56,42)),(.8,(140,96,72)),(1,(166,122,95))])*relieve(H,1.8)[...,None]*(.82+.36*ton[...,None])
    # eucalipto: liso, crema y gris con tiras ocre que se desprenden
    t=X(6,5,9)*.55+X(16,22,10)*.3+X(60,40,11)*.15;e=rampa(t,[(0,(136,112,88)),(.36,(158,140,116)),(.5,(190,181,163)),(.66,(205,199,184)),(1,(160,160,152))])
    tira=np.clip((X(14,5,12)-.68)*9,0,1)[...,None];e=e*(1-tira*.7)+np.array([62,88,122])/255*tira*.7;e*=relieve(t+X(50,8,13)*.12,1.6)[...,None]
    return [np.clip(z,0,1) for z in(a,b,e)]
def sangra(c,a):   # extiende el color de las hojas bajo lo transparente: sin halos en los bordes
    c=c.copy();m=(a>.35).astype(np.float32);acc=c*m[...,None];w=m.copy()
    out=np.where(m[...,None]>0,c,0);hecho=m>0
    for sg in(2,5,12,30,80):
        n=cv2.GaussianBlur(acc,(0,0),sg);d=cv2.GaussianBlur(w,(0,0),sg);ok=(d>.004)&~hecho;out[ok]=(n/np.maximum(d,1e-5)[...,None])[ok];hecho|=ok
    out[~hecho]=acc.sum((0,1))/max(1,w.sum());return out
if __name__=='__main__':
    A=np.zeros((2048,2048,3),np.float32);M=np.zeros((2048,2048),np.float32)
    fich=[ancha(11,0),ancha(23,0),ancha(37,1),agujas(3),agujas(8),agujas(15),euca(4),euca(9)]
    for i,K in enumerate(fich):
        al=np.clip(K.a,0,1);b=6;al[:b]=al[-b:]=0;al[:,:b]=al[:,-b:]=0
        c=sangra(K.c/np.maximum(K.a,1e-3)[...,None],al);x=(i%4)*512;y=(i//4)*512
        A[y:y+512,x:x+512]=cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA);M[y:y+512,x:x+512]=cv2.resize(al,(512,512),interpolation=cv2.INTER_AREA)
    for i,z in enumerate(cortezas()): A[1024:,i*256:i*256+256]=z;M[1024:,i*256:i*256+256]=1
    c,a=palma();A[1920:,768:1792]=c;M[1920:,768:1792]=a
    cv2.imwrite(os.path.join(OUT,'arbol_color.jpg'),np.clip(A*255,0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,90]);cv2.imwrite(os.path.join(OUT,'arbol_alfa.png'),np.clip(M*255,0,255).astype(np.uint8))
