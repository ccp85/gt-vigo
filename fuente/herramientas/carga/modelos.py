# Saca del juego en marcha los modelos nuevos (coches, motos con piloto, helicóptero y personajes) a .glb para el fotomontaje.
# Con `python3 -m http.server 8124` en la raíz del repo: python3 modelos.py modelos.json   (los .glb no se suben al repo)
import base64,sys
from playwright.sync_api import sync_playwright
JS=r'''async()=>{const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');window.OUT={};const E=new GLTFExporter();
window.EXP=async(n,code)=>{let g;try{g=__EV('('+code+')')}catch(e){return n+' ERR '+e}
 const q=[];g.traverse(o=>{if(['sombra','haz'].includes(o.name)||o.isLight||o.isSprite)q.push(o);if(o.isMesh){const f=m=>{const c=new m.constructor.prototype.constructor();return m};}});q.forEach(o=>o.parent&&o.parent.remove(o));
 // materiales limpios (los del juego llevan sombreados propios)
 const T=__EV('THREE'),mm=new Map();g.traverse(o=>{if(!o.isMesh)return;const L=m=>{if(mm.has(m))return mm.get(m);const P=/Physical|Standard/.test(m.type);const c=new T.MeshPhysicalMaterial({name:(m.name||'')+'|'+(o.name||''),color:m.color?m.color.clone():0xffffff,map:m.map||null,normalMap:m.normalMap||null,roughness:P?m.roughness:.7,metalness:P?m.metalness:0,clearcoat:m.clearcoat||0,clearcoatRoughness:m.clearcoatRoughness||0,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,vertexColors:m.vertexColors,depthWrite:m.depthWrite});if(m.emissive){c.emissive.copy(m.emissive);c.emissiveIntensity=Math.min(1,m.emissiveIntensity??1)}mm.set(m,c);return c};o.material=Array.isArray(o.material)?o.material.map(L):L(o.material);
  if(o.isInstancedMesh)console.log('inst',n)});
 const b=await E.parseAsync(g,{binary:true,onlyVisible:true});const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));const bb=new T.Box3().setFromObject(g);const z=bb.getSize(new T.Vector3());window.OUT[n]=btoa(s);return n+' '+u.length+' '+[z.x,z.y,z.z].map(v=>v.toFixed(3))}}'''
import json
L=json.load(open(sys.argv[1]))
h=open('../../../webgl.html',encoding='utf8').read();open('../../../_modelos.html','w',encoding='utf8').write(h.replace('function subePaso(){','window.__EV=c=>eval(c);\nfunction subePaso(){',1))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':400,'height':300});g.set_default_timeout(250000)
    g.goto('http://127.0.0.1:8124/_modelos.html',wait_until='domcontentloaded')
    g.wait_for_function('window.__EV&&window.__volverEmpezar&&!document.getElementById("selzJugar").disabled')
    g.evaluate(JS)
    for n,c in L.items():
        print(g.evaluate('([n,c])=>EXP(n,c)',[n,c]),flush=True)
        o=g.evaluate('n=>OUT[n]||""',n)
        if o:open(f'{n}.glb','wb').write(base64.b64decode(o))
    b.close()
import os;os.remove('../../../_modelos.html')
