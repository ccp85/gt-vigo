import cv2,numpy as np,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.on('console',lambda m:print(m.text[:200]))
    g.goto('http://127.0.0.1:8124/fuente/herramientas/carga/m.html');g.wait_for_function('window.LISTO',timeout=200000)
    open('v.png','wb').write(base64.b64decode(g.evaluate('LISTO').split(',')[1]));b.close()
W,H=1920,1080
v=cv2.imread('v.png',-1).astype(np.float32);v[...,:3]*=v[...,3:]/255;v=cv2.resize(v,(W,H),interpolation=cv2.INTER_AREA);A=v[...,3:]/255
im=cv2.imread('fondo.png').astype(np.float32);im=im*(1-A)+v[...,:3]
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
# aire: la misma bruma calida del sol pasa por delante de lo lejano
br=np.exp(-((Y-560)/150)**2)*np.exp(-((X-655)/900)**2)*.16;im=im*(1-br[...,None])+np.array([120,150,255],np.float32)*br[...,None]
# brillo de luces y sol sobre todo por igual
hi=np.clip(im-205,0,255);q=cv2.resize(hi,(W//4,H//4),interpolation=cv2.INTER_AREA)
bl=cv2.GaussianBlur(q,(0,0),4)*.9+cv2.GaussianBlur(q,(0,0),18)*.9;im+=cv2.resize(bl,(W,H))
# tono comun: sombras violeta, luces calidas, contraste y viñeta; grano leve
x=np.clip(im/255,0,1);l=x.mean(2,keepdims=True);x=x*(1-.10*(1-l))+np.array([.36,.18,.24],np.float32)*.10*(1-l);x=x*(1+.04*l*np.array([-1,0,1],np.float32))
x=x+(x-.5)*.06;vg=1-.28*np.clip(np.hypot((X-W/2)/(W/2),(Y-H/2)/(H/2))-.65,0,1)[...,None];x=x*vg+np.random.default_rng(1).normal(0,.008,(H,W,1)).astype(np.float32)
o=np.clip(x*255,0,255).astype(np.uint8);cv2.imwrite('final.png',o);cv2.imwrite('final.jpg',o,[1,88,2,1])
