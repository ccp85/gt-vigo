# planta del corredor tal como esta en el juego: color y altura, por trozos
from base import *
import numpy as np,json
A,B=int(sys.argv[1]),int(sys.argv[2]);N=700;W=7.0
JS="""([cx,cy,cz,N,W])=>{const hid=[];scene.traverse(o=>{if(o.visible&&(o.isInstancedMesh||o.isSprite||o.isPoints||o.name==='senda_lagares'||/nube|cloud/i.test(o.name))){hid.push(o);o.visible=false}});
 const c=new THREE.OrthographicCamera(-W/2,W/2,W/2,-W/2,.01,4);c.position.set(cx,cy+2,cz);c.up.set(0,0,-1);c.lookAt(cx,cy,cz);c.updateMatrixWorld();
 const rt=new THREE.WebGLRenderTarget(N,N,{depthBuffer:true}),b=new Uint8Array(N*N*4),out=[],f=scene.fog;scene.fog=null;
 const go=()=>{R.setRenderTarget(rt);const ac=R.getClearColor(new THREE.Color()),aa=R.getClearAlpha();R.setClearColor(0,0);R.clear();window.__rr.call(R,scene,c);R.readRenderTargetPixels(rt,0,0,N,N,b);R.setRenderTarget(null);R.setClearColor(ac,aa);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));out.push(btoa(s))};
 go();const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});scene.overrideMaterial=m;const bg=scene.background;scene.background=null;go();scene.overrideMaterial=null;scene.background=bg;scene.fog=f;hid.forEach(o=>o.visible=true);rt.dispose();return out}"""
async def main():
    async with async_playwright() as pw:
        b,p=await abre(pw,'webgl.html',640,360);await espera(p,"!!window.GTV_JUEGO&&!document.getElementById('selzJugar').disabled",400)
        await ev(p,"window.__rr=R.render;R.render=()=>{};1")
        L=await p.evaluate("()=>fetch('lagares.json').then(r=>r.json()).then(j=>({x:j.x,y:j.y,z:j.z}))");at=lambda s:(L['x'][min(3121,int(s/.05))],L['y'][min(3121,int(s/.05))],L['z'][min(3121,int(s/.05))])
        x,y,z=at(A*6+3);await p.evaluate("([x,y])=>{window.__SIN_TUT=true;document.getElementById('selz').hidden=true;window.__volverEmpezar(x,y)}",[x,z]);await asyncio.sleep(25);await ev(p,f"setDrive(true,'coche');P.x={x};P.y={z};lgrCarga();1");await asyncio.sleep(8)
        for k in range(A,B):
            x,y,z=at(k*6+3);await ev(p,f"P.x={x};P.y={z};1");await asyncio.sleep(7);await espera(p,"__ev('!SUBE.cola.length&&!BVHQ.length&&!TRZ.L.length')",12)
            o=await ev(p,"("+JS+")(window.__arg)",[x,y,z,N,W])
            c,d=[np.frombuffer(base64.b64decode(q),np.uint8).reshape(N,N,4) for q in o];np.savez_compressed(f'/home/claude/rb/pl{k:02d}.npz',c=c[::-1],d=d[::-1],o=np.array([x,y,z]));print('OK',k,flush=True)
        await b.close()
asyncio.run(main())
