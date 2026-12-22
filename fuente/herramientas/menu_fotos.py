# Fotos del menú (img/menu): recorte, etalonaje y JPG a partir de capturas del juego (webgl.html con window.__CAMV y la interfaz oculta).
# python3 menu_fotos.py CARPETA_CAPTURAS
import cv2,numpy as np,sys,os
E=sys.argv[1];S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../img/menu');os.makedirs(S,exist_ok=True)
def lee(n):return cv2.imread(os.path.join(E,n))
def tono(im,k):
    x=im.astype(np.float32)/255;l=x.mean(2,keepdims=True);x=x*(1-k*.16*(1-l))+np.array([.30,.16,.14],np.float32)*k*.06*(1-l)
    x=x+(x-.5)*k*.14-k*.035;return np.clip(x*255,0,255).astype(np.uint8)
def corta(im,cx,cy,w,W,H):
    h,a=im.shape[:2];cw=int(a*w);ch=int(cw*H/W)
    if ch>h:ch=h;cw=int(ch*W/H)
    x=int(np.clip(a*cx-cw/2,0,a-cw));y=int(np.clip(h*cy-ch/2,0,h-ch));return cv2.resize(im[y:y+ch,x:x+cw],(W,H),interpolation=cv2.INTER_AREA if cw>W else cv2.INTER_CUBIC)
def pon(n,im,q):cv2.imwrite(os.path.join(S,n+'.jpg'),im,[1,q,2,1,3,1]);print(n,os.path.getsize(os.path.join(S,n+'.jpg'))//1024,'KB')
r=lee('c1.png');m=np.zeros(r.shape[:2],np.uint8);cv2.fillPoly(m,[np.array([[1015,222],[1015,196],[1125,138],[1150,138],[1150,158],[1050,222]])],255);r=cv2.inpaint(r,m,7,cv2.INPAINT_TELEA)
for n,im in(('fondo1',lee('fondo3.png')),('fondo2',r),('fondo3',lee('fondo1.png'))):pon(n,tono(corta(im,.5,.5,1,1600,900),1),84)
for n,f,cx,cy,w in(('surf','mj_surf_3.png',.5,.55,.62),('basket','mj_basket_3.png',.6,.55,.75),('motos','mj_motos_3.png',.5,.5,.74),('golf','mj_golf_4.png',.42,.45,.74),
  ('galeones','gl0.png',.52,.5,.8),('taxi','tx1.png',.56,.5,.62),('autoescuela','mj_autoescuela_3.png',.5,.62,.7),('navidad','../../home/claude/gt-vigo/portada_navidad.jpg',.5,.45,.9)):pon(n,tono(corta(lee(f),cx,cy,w,640,480),.5),82)
