import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../sendafotos_planta'))
from base import *
import numpy as np
PRE=sys.argv[1];S=[float(a) for a in sys.argv[2].split(',')];PAG=sys.argv[3] if len(sys.argv)>3 else 'webgl.html'
E_=np.load('/home/claude/rb/eje.npz');E,T,WLv=E_['E'],E_['T'],E_['wl']
PX_={137:{'c':[[.925,.12],[.96,.09],[.93,.16],[.8,.245]]},128:{'c':[[.93,.265],[.95,.24],[.9,.3]]}}
async def main():
    async with async_playwright() as pw:
        b,p=await abre(pw,PAG,1280,720);await espera(p,"!!window.GTV_JUEGO&&!document.getElementById('selzJugar').disabled",500)
        L=json.load(open('/home/claude/gt-vigo/lagares.json'));n=0
        for s in S:
            i=int(s/.05);x,z,y=L['x'][i],L['z'][i],L['y'][i];k=int(np.hypot(E[:,0]-x,E[:,1]-z).argmin())
            if not n:
                await p.evaluate("([x,y])=>{window.__SIN_TUT=true;if(window.__volverEmpezar){document.getElementById('selz').hidden=true;window.__volverEmpezar(x,y)}else document.getElementById('selzJugar').click()}",[x,z]);await ev(p,"window.__rr=R.render;R.render=()=>{};1");await asyncio.sleep(15);await ev(p,f"setDrive(true,'coche');lgrCarga();1")
            n+=1;await ev(p,f"P.x={x};P.y={z};1");await asyncio.sleep(22);await espera(p,"__ev('!SUBE.cola.length&&!BVHQ.length&&!TRZ.L.length')",25)
            print(s,await p.evaluate("JSON.stringify({n:__RLG.n,a:__RLG.agua,er:__RLG.er,pl:__RLG.T.filter(t=>t.pl).length})"),flush=True)
            k0,k1=max(0,k-16),min(len(E)-1,k+16);w=float(WLv[k0]);px,pz=x,z
            dx,dz=E[k][0]-x,E[k][1]-z;dl=np.hypot(dx,dz)+1e-6;dx/=dl;dz/=dl
            CC={'a':([x-dx*.02-T[k][0]*.35,y+.085,z-dz*.02-T[k][1]*.35],[E[k1][0],w,E[k1][1]]),           # andando por la senda, mirando al rio
                'b':([E[k0][0]-T[k0][0]*.3,w+.55,E[k0][1]-T[k0][1]*.3],[E[k][0]+T[k][0]*.2,w,E[k][1]+T[k][1]*.2]),
                'c':([E[k0][0],w+.045,E[k0][1]],[E[k1][0],w+.01,E[k1][1]])}
            for nm in (sys.argv[4] if len(sys.argv)>4 else 'abc'):
                P_,Q_=CC[nm];u=await ev(p,"""(([a,b])=>{const c=window.__cm||(window.__cm=new THREE.PerspectiveCamera(58,1280/720,.008,300));c.position.set(...a);c.lookAt(...b);c.updateMatrixWorld();R.setRenderTarget(null);window.__rr.call(R,scene,c);return R.domElement.toDataURL('image/jpeg',.9)})(window.__arg)""",[[float(v) for v in P_],[float(v) for v in Q_]])
                if nm in PX_.get(s,{}):print(await ev(p,"((L)=>{const r=new THREE.Raycaster(),o=[];for(const[a,b]of L){r.setFromCamera(new THREE.Vector2(a*2-1,1-b*2),window.__cm);const M=[];scene.traverseVisible(q=>{if(q.isMesh&&!q.isSkinnedMesh)M.push(q)});for(const m of M)if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const h=r.intersectObjects(M,false)[0];o.push(h&&[h.object.name,h.object.parent&&h.object.parent.name,h.object.isInstancedMesh,h.object.material.name,h.object.material.color&&h.object.material.color.getHexString(),h.point.toArray().map(v=>+v.toFixed(3)).join()].join('|'))}return o.join('\\n')})(window.__arg)",PX_[s][nm]),flush=True)
                open(f'{PRE}_{s:g}_{nm}.jpg','wb').write(base64.b64decode(u.split(',')[1]));print('foto',s,nm,flush=True)
        await b.close()
asyncio.run(main())
