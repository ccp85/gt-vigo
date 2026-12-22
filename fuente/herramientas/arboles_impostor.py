# Siluetas lejanas de los árboles realistas: fotografía cada modelo de arbolreal.js (de lado y desde arriba) y las mete en el atlas.
# Uso: python3 arboles_impostor.py CARPETA (con arbol_color.jpg y arbol_alfa.png de arboles_atlas.py) THREE_MODULE_JS. Necesita playwright y Chrome.
import sys,os,base64,json,cv2,numpy as np
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1];T=sys.argv[2]
js=open(os.path.join(D,'..','arbolreal.js'),encoding='utf8').read()
H="""<script type=module>import * as THREE from 'http://x.test/three.js';window.THREE=THREE;
const LOADJS=1;"""+js+"""
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});r.setClearColor(0,0);
const L=new THREE.TextureLoader();const [c,a]=await Promise.all([L.loadAsync('http://x.test/c'),L.loadAsync('http://x.test/a')]);c.colorSpace='srgb';
const m=new THREE.MeshBasicMaterial({map:c,alphaMap:a,alphaTest:.4,vertexColors:true,side:2});
window.foto=(e,sup,w,h,alfa)=>{const s=new THREE.Scene(),me=new THREE.Mesh(arrGeo(e,0),m);s.add(me);me.rotation.y=.3;const H={fr:1.38,pi:1,eu:1}[e]*1.02;m.map=alfa?null:c;m.vertexColors=!alfa;m.needsUpdate=true;
 const W=1.08,k=sup?new THREE.OrthographicCamera(-W,W,W,-W,.1,30):new THREE.OrthographicCamera(-W,W,H,0,.1,30);if(sup){k.position.set(0,9,0);k.up.set(0,0,-1);k.lookAt(0,0,0)}else k.position.set(0,0,9);
 r.setSize(w,h,false);r.render(s,k);return r.domElement.toDataURL('image/png')};window.listo=1</script>"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page()
    g.on('console',lambda m:print(m.text[:300]));g.on('pageerror',lambda e:print('ERR',e))
    def ruta(q):
        u=q.request.url;f={'three.js':T,'c':A+'/arbol_color.jpg','a':A+'/arbol_alfa.png'}.get(u.split('/')[-1])
        q.fulfill(body=open(f,'rb').read() if f else H,content_type='text/javascript' if u.endswith('.js') else 'text/html' if not f else 'image/'+('jpeg' if f.endswith('jpg') else 'png'),headers={'Access-Control-Allow-Origin':'*'})
    g.route('**/*',ruta);g.goto('http://x.test/');g.wait_for_function('window.listo',timeout=60000)
    C=cv2.imread(A+'/arbol_color.jpg').astype(np.float32);M=cv2.imread(A+'/arbol_alfa.png',0)
    sys.path.insert(0,D);from arboles_atlas import sangra
    for e,sup,x,y,w,h in[('fr',0,768,1024,512,512),('pi',0,1280,1024,512,512),('eu',0,1792,1024,256,512),('fr',1,768,1536,384,384),('pi',1,1152,1536,384,384),('eu',1,1536,1536,384,384)]:
        def cap(al):
            d=g.evaluate('([e,s,w,h,a])=>foto(e,s,w,h,a)',[e,sup,w*3,h*3,al]);return cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]),np.uint8),-1)
        I=cap(0);al=(I[...,3]>127).astype(np.float32);c=I[...,:3].astype(np.float32)*al[...,None]
        al=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA);c=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA)/np.maximum(al,1e-3)[...,None]
        k=3;al[:k]=0;al[:,:k]=al[:,-k:]=0
        C[y:y+h,x:x+w]=sangra(c,al);M[y:y+h,x:x+w]=np.clip(al*255*1.15,0,255)
    cv2.imwrite(A+'/arbol_color.jpg',C.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88]);cv2.imwrite(A+'/arbol_alfa.png',M);b.close()
