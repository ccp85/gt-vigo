#!/usr/bin/env python3
"""Hornea las texturas del modo realista (realista/*.webp).
Fotos de partida: Poly Haven (CC0): large_grey_tiles, sandstone_blocks_08, painted_plaster_wall, asphalt_04 (1k, jpg).
Fachadas: se dibujan como campo de alturas en metros y de ahí salen normales, oclusión y relieve para la sombra del sol.
uso: realista_hornear.py CARPETA_CON_LOS_JPG   (escribe en ./realista)"""
import sys,cv2,numpy as np
S=sys.argv[1]+'/';OUT='realista/';rng=np.random.default_rng(4)
def lee(n):return cv2.imread(S+n+'.jpg').astype(np.float32)/255
def webp(n,im,q=88):cv2.imwrite(OUT+n+'.webp',np.clip(im*255+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
# ---- fotos: color; y otra con normal XY + rugosidad
def par(n,nombre,gris=0,q=86):
    c=lee(n+'_diff');g=c.mean(2,keepdims=True)
    if gris:c=c*(1-gris)+g*gris
    m=(c**2.2).reshape(-1,3).mean(0);print(nombre,'media lineal RGB',[round(float(v),4) for v in m[::-1]])
    webp(nombre+'_c',c,q)
    N=lee(n+'_nor_gl');r=lee(n+'_rough')[:,:,:1];ao=lee(n+'_ao')[:,:,:1]
    webp(nombre+'_n',np.dstack([ao*.35+r*.65 if 0 else r,N[:,:,1],N[:,:,2]]),92)   # B=rugosidad G=ny R=nx
par('large_grey_tiles','losa',.45);par('sandstone_blocks_08','sillar',.8);par('painted_plaster_wall','revoco',.9);par('asphalt_04','asfalto',.5)
# ---- fachadas
MW,MH=3.6,3.4        # metros de un módulo (dos huecos) y de una planta
H0,HR=-.40,.90       # altura mínima y recorrido, en metros
class Lienzo:
    def __init__(s,mw,mh,W,Hh):
        s.W,s.Hp,s.mw,s.mh=W,Hh,mw,mh;s.kx,s.ky=W/mw,Hh/mh
        s.h=np.zeros((Hh,W),np.float32);s.c=np.full((Hh,W,3),.6,np.float32);s.r=np.full((Hh,W),.85,np.float32);s.m=np.full((Hh,W),1,np.float32);s.fino=np.zeros((Hh,W),np.float32)
    def px(s,x,y):return x*s.kx,s.Hp-y*s.ky
    def masc(s,x0,y0,x1,y1):
        a,b=s.px(x0,y1);c,d=s.px(x1,y0);M=np.zeros((s.Hp,s.W),np.uint8);cv2.rectangle(M,(round(a),round(b)),(round(c)-1,round(d)-1),255,-1);return M>0
    def pol(s,P):
        M=np.zeros((s.Hp,s.W),np.uint8);cv2.fillPoly(M,[np.array([s.px(*p) for p in P]).round().astype(np.int32)],255,cv2.LINE_AA);return M>127
    def pon(s,M,h=None,c=None,r=None,m=.5):
        if h is not None:s.h[M]=h
        if c is not None:s.c[M]=c
        if r is not None:s.r[M]=r
        s.m[M]=m
def bgr(h):return np.array([int(h[4:6],16),int(h[2:4],16),int(h[0:2],16)],np.float32)/255
PIE,MAD,VER,BLA,HIE=bgr('b9b2a4'),bgr('4a3022'),bgr('24382f'),bgr('d9d6cc'),bgr('1a1b1d')
def cristal(L,x0,y0,x1,y1,h,tipo):
    M=L.masc(x0,y0,x1,y1);L.pon(M,h,bgr('11161b'),.06,0)
    ys,xs=np.where(M);v=(ys-ys.min())/(np.ptp(ys)+1);u=(xs-xs.min())/(np.ptp(xs)+1)
    if tipo==1:                     # visillos claros a los lados
        f=np.clip(1-np.abs(u-.5)*0-np.minimum(u,1-u)*3.2,0,1)*(.75+.25*np.sin(u*95));L.c[ys,xs]=L.c[ys,xs]*(1-f[:,None]*.8)+bgr('b7b2a6')*f[:,None]*.62
    elif tipo==2:                   # estor a media altura
        f=(v<.45).astype(np.float32);L.c[ys,xs]=L.c[ys,xs]*(1-f[:,None])+bgr('a39c8c')*f[:,None]*(.62+.1*np.sin(v*160))[:,None]
    elif tipo==3:                   # interior cálido con algo de luz
        f=np.exp(-((u-.5)**2/.12+(v-.35)**2/.10));L.c[ys,xs]+=bgr('8a6238')*f[:,None]*.35
def carpinteria(L,x0,y0,x1,y1,col,tipo,hojas=2,trav=(.3,)):
    P=-.24;L.pon(L.masc(x0,y0,x1,y1),P-.02,bgr('0d1013'),.6)
    L.pon(L.masc(x0,y0,x1,y1),P+.05,col,.42);w=x1-x0;H=y1-y0;g=.055
    cw=(w-g*(hojas+1))/hojas;cort=[0]+[1-t for t in trav][::-1]+[1]
    for i in range(hojas):
        a=x0+g+i*(cw+g)
        for k in range(len(cort)-1):cristal(L,a,y0+g+cort[k]*(H-g),a+cw,y0+cort[k+1]*(H-g),P+.01,tipo)
def recercado(L,x0,y0,x1,y1,t=.17,h=.05):
    L.pon(L.masc(x0-t,y0,x1+t,y1+t),h,PIE,.8,.5)
    n=max(2,round((y1-y0)/.42))
    for k in range(1,n+1):                      # juntas de las piezas
        y=y0+(y1-y0)*k/n
        for a,b in((x0-t,x0),(x1,x1+t)):L.pon(L.masc(a,y-.006,b,y+.006),h-.02,PIE*.6,.9)
    L.pon(L.masc(x0-t-.05,y1+t,x1+t+.05,y1+t+.07),.15,PIE*1.03,.8);L.pon(L.masc(x0,y0,x1,y1),-.24,PIE*.8,.85)
def barandilla(L,x0,x1,y0,alto=.98):
    F=np.zeros((L.Hp,L.W),np.uint8);k=L.kx
    def v(x,a,b,g):p=L.px(x,b);q=L.px(x,a);cv2.line(F,(round(p[0]),round(p[1])),(round(q[0]),round(q[1])),255,max(1,round(g*k)),cv2.LINE_AA)
    def hz(y,g):p=L.px(x0,y);q=L.px(x1,y);cv2.line(F,(round(p[0]),round(p[1])),(round(q[0]),round(q[1])),255,max(1,round(g*k)),cv2.LINE_AA)
    n=round((x1-x0)/.115)
    for i in range(n+1):v(x0+(x1-x0)*i/n,y0,y0+alto,.018)
    hz(y0+alto,.045);hz(y0+.08,.022);hz(y0+alto-.14,.018)
    for i in range(n):                          # volutas
        p=L.px(x0+(x1-x0)*(i+.5)/n,y0+alto*.52);cv2.ellipse(F,(round(p[0]),round(p[1])),(round(.04*k),round(.075*L.ky)),0,0,360,255,max(1,round(.011*k)),cv2.LINE_AA)
    f=F.astype(np.float32)/255;som=cv2.GaussianBlur(np.roll(f,(round(.10*L.ky),round(.05*k)),(0,1)),(0,0),.018*k)
    L.somb=np.maximum(getattr(L,'somb',0),som*.45);L.fino=np.maximum(L.fino,f)
def planta():
    L=Lienzo(MW*2,MH*2,2048,2048);tipos=[1,0,2,3,0,2,1,1];cols=[BLA,BLA,BLA,BLA];i=0
    for f in range(2):
        y=f*MH;L.pon(L.masc(0,y,MW*2,y+.16),.09,PIE,.82);L.pon(L.masc(0,y+.16,MW*2,y+.20),.045,PIE*.93,.85)     # imposta
        for c in(.28*MW,.72*MW,1.28*MW,1.72*MW):
            x0,x1=c-.50,c+.50
            if f==0:
                y0,y1=y+.30,y+2.62;recercado(L,x0,y0,x1,y1);carpinteria(L,x0,y0,x1,y1,cols[0],tipos[i],2,(.26,))
                L.pon(L.masc(c-.76,y+.16,c+.76,y+.30),.46,PIE*1.02,.8);L.pon(L.masc(c-.72,y+.10,c+.72,y+.16),.36,PIE*.9,.85)
                for s in(-.55,.55):L.pon(L.masc(c+s-.07,y-.0,c+s+.07,y+.12),.26,PIE*.92,.85)
                barandilla(L,c-.73,c+.73,y+.30)
            else:
                y0,y1=y+.92,y+2.62;recercado(L,x0,y0,x1,y1);carpinteria(L,x0,y0,x1,y1,cols[0],tipos[i],2,(.30,));L.pon(L.masc(x0-.22,y0-.10,x1+.22,y0),.15,PIE*1.04,.78)
            i+=1
    return L
def bajo():
    L=Lienzo(MW*2,MH,2048,1024);L.pon(L.masc(0,0,MW*2,.55),.06,PIE*.88,.85)
    for x in np.arange(0,MW*2,.9):L.pon(L.masc(x-.006,0,x+.006,.55),.04,PIE*.5,.9)
    for u in range(2):
        c=(u+.5)*MW;w=1.22;ys=2.05;R=.95                                 # arco carpanel
        def arco(w,R,y0=0,n=60):return [(c-w,y0)]+[(c-w*np.cos(t),ys+R*np.sin(t)) for t in np.linspace(0,np.pi,n)]+[(c+w,y0)]
        L.pon(L.pol(arco(w+.30,R+.27)),.05,PIE*1.0,.8)
        for t in np.linspace(0,np.pi,16)[1:-1]:                          # dovelas
            a=(c-(w)*np.cos(t),ys+R*np.sin(t));b=(c-(w+.30)*np.cos(t),ys+(R+.27)*np.sin(t));M=np.zeros((L.Hp,L.W),np.uint8);p,q=L.px(*a),L.px(*b)
            cv2.line(M,(round(p[0]),round(p[1])),(round(q[0]),round(q[1])),255,3);L.pon(M>0,.028,PIE*.55,.9)
        for y in np.arange(.5,ys,.5):
            for s in(-1,1):L.pon(L.masc(min(c+s*w,c+s*(w+.3)),y-.006,max(c+s*w,c+s*(w+.3)),y+.006),.028,PIE*.55,.9)
        L.pon(L.pol(arco(w,R)),-.38,PIE*.55,.85);D=L.pol(arco(w-.03,R-.03))
        if u==0:                                                          # escaparate con carpintería de madera verde
            T=Lienzo(L.mw,L.mh,L.W,L.Hp);x0,x1=c-w,c+w
            T.pon(T.masc(x0,0,x1,3.2),-.32,VER,.45);T.pon(T.masc(x0,0,x1,.5),-.30,VER*.9,.5)
            for a,b in((x0+.08,c-.48),(c+.48,x1-.08)):cristal(T,a,.58,b,2.05,-.37,3);T.pon(T.masc(a+.06,.1,b-.06,.42),-.335,VER*.8,.5)
            cristal(T,c-.40,.30,c+.40,2.05,-.37,3);cristal(T,x0+.08,2.17,c-.04,3.1,-.37,0);cristal(T,c+.04,2.17,x1-.08,3.1,-.37,0)
        else:                                                             # portón de madera con cuarterones
            T=Lienzo(L.mw,L.mh,L.W,L.Hp);x0,x1=c-w,c+w;T.pon(T.masc(x0,0,x1,3.2),-.32,MAD,.5)
            for a,b in((x0+.10,c-.03),(c+.03,x1-.10)):
                T.pon(T.masc(a-.02,.02,b+.02,2.08),-.30,MAD*1.1,.48)
                for ya,yb in((.15,.75),(.88,1.55),(1.68,1.98)):T.pon(T.masc(a+.12,ya,b-.12,yb),-.335,MAD*.75,.55);T.pon(T.masc(a+.18,ya+.06,b-.18,yb-.06),-.31,MAD*1.05,.5)
            T.pon(T.masc(c-.012,0,c+.012,2.08),-.36,MAD*.3,.7)
            cristal(T,x0+.08,2.2,c-.04,3.1,-.37,0);cristal(T,c+.04,2.2,x1-.08,3.1,-.37,0)
        for k in('h','c','r','m'):getattr(L,k)[D]=getattr(T,k)[D]
    return L
def galeria():
    L=Lienzo(MW,MH,1024,1024);L.pon(L.masc(0,0,MW,MH),.0,BLA,.45);L.pon(L.masc(0,0,MW,.18),.14,PIE*1.02,.8);L.pon(L.masc(0,.18,MW,.24),.08,BLA*.95,.5)
    n=6;w=MW/n
    for i in range(n):
        a=i*w;L.pon(L.masc(a+.05,.32,a+w-.05,.86),-.02,BLA*.95,.5);L.pon(L.masc(a+.09,.37,a+w-.09,.81),.0,BLA,.45)
        for y0,y1 in((.96,1.95),(2.02,3.0)):cristal(L,a+.045,y0,a+w-.045,y1,-.05,[0,1,0,2,1,0][i] if y0>2 else [0,1,0,0,1,0][i])
        L.pon(L.masc(a-.022,.24,a+.022,3.1),.035,BLA,.45)
    L.pon(L.masc(MW-.022,.24,MW,3.1),.035,BLA,.45);L.pon(L.masc(0,3.1,MW,3.22),.06,BLA*.97,.5);L.pon(L.masc(0,3.22,MW,MH),.10,PIE,.8);return L
piedra=cv2.resize(lee('painted_plaster_wall_diff').mean(2),(2048,2048));piedra/=piedra.mean()
def saca(L,n,envy=True):
    k=L.kx;h=cv2.GaussianBlur(L.h,(0,0),.006*k)                       # aristas algo gastadas
    P=lambda im,s:cv2.GaussianBlur(cv2.copyMakeBorder(im,256,256,256,256,cv2.BORDER_WRAP),(0,0),s)[256:-256,256:-256]
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*L.kx;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*L.ky    # pendiente real
    nx,ny=-gx,gy;ins=1/np.sqrt(nx*nx+ny*ny+1);nx*=ins;ny*=ins
    ao=np.ones_like(h)
    for s,a in((.03,.9),(.09,.8),(.25,.6)):ao*=np.exp(-np.maximum(0,P(L.h,s*k)-L.h)/s*a*.55)
    ao=np.clip(ao,.12,1);c=L.c.copy();t=np.tile(piedra,(1,1))[:L.Hp,:L.W]
    no=(L.m>.4);c[no]*=(.45+.55*t[no])[:,None]**1.0
    if hasattr(L,'somb'):c*=(1-L.somb)[:,:,None];
    f=L.fino[:,:,None];c=c*(1-f)+HIE*f;r=L.r*(1-L.fino)+.45*L.fino;m=np.where(L.fino>.35,.5,L.m)
    # la sombra de los barrotes sobre el muro va en la oclusión
    if hasattr(L,'somb'):ao=ao*(1-L.somb*.8);ao=ao*(1-L.fino)+L.fino
    webp(n+'_c',c,90);webp(n+'_n',np.dstack([np.clip((L.h-H0)/HR,0,1),ny*.5+.5,nx*.5+.5]),94);webp(n+'_m',np.dstack([m,r,ao]),92)
saca(planta(),'planta');saca(bajo(),'bajo');saca(galeria(),'galeria')
