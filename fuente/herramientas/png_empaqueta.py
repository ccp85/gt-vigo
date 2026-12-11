# empaqueta bytes en un PNG RGB (4 bytes de longitud + datos), como los *_glb_N.png y *_json.png del juego
import sys,math,numpy as np
from PIL import Image
b=open(sys.argv[1],'rb').read();L=len(b);d=L.to_bytes(4,'little')+b
W=int(sys.argv[3]) if len(sys.argv)>3 else 2048;px=math.ceil(len(d)/3);H=math.ceil(px/W)
a=np.zeros(W*H*3,np.uint8);a[:len(d)]=np.frombuffer(d,np.uint8)
Image.fromarray(a.reshape(H,W,3),'RGB').save(sys.argv[2],optimize=False,compress_level=9)
print(sys.argv[2],L,W,H)
