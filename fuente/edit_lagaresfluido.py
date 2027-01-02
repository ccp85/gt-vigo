import sys,os
# ================= Senda do Lagares fluida (lagaresfluido.js) =================
# El minijuego de la bici a más fps y sin parones. En las cuatro páginas del mundo abierto (index, indexm, webgl y gpu), al final de todo: después de
# edit_mundofluido.py, edit_lagares.py, edit_xunqueira.py y edit_taabicis.py. Se puede repetir; ?lagfluido=0 compara.
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html'] if os.path.exists(f)]
JS=open(os.path.join(D,'lagaresfluido.js'),encoding='utf8').read().strip('\n')+'\n'
A='// ---------- Senda do Lagares fluida · lagaresfluido.js';Z='// ---------- fin de lagaresfluido.js\n'
for f in FILES:
    s=open(f,encoding='utf8',newline='').read()
    if A in s:
        i=s.index(A);j=s.index(Z,i)+len(Z);s=s[:i]+JS+s[j:];q='actualizado'
    else:
        a='R.setAnimationLoop(()=>{';assert s.count(a)==1,(f,s.count(a));s=s.replace(a,JS+a);q='ok'
        # por debajo de 45 fps la conducción se calcula dos veces por imagen; la senda ya lleva sus propios pasos
        b='const ns=d0>1/45?2:1';assert s.count(b)==1,(f,s.count(b));s=s.replace(b,'const ns=d0>1/45&&!LGR.on?2:1')
    # la altura de las fachadas, en una función que puede parar a medias (subeMallaG)
    if 'function*subeMallaG(o){' not in s:
        i=s.index("function subeMalla(o){const g=");j=s.index("SUBE.n+=sh.size}",i);S0=s;s=s[i:j]
        def r(a,b):
            global s
            assert s.count(a)==1,(f,s.count(a),a[:80]);s=s.replace(a,b)
        r("function subeMalla(o){const g=o.geometry,","function subeMalla(o){for(const _ of subeMallaG(o));}\nfunction*subeMallaG(o){const g=o.geometry,")
        r("if(ix)for(let t=0;t<ix.count;t+=3){const a=fd(ix.getX(t));","if(ix)for(let t=0;t<ix.count;t+=3){if(t%12288===0)yield;const a=fd(ix.getX(t));")
        r("{const key=new Map();for(let i=0;i<n;i++){const k=((Math.round(pos.getX(i)*2048)","{const key=new Map();for(let i=0;i<n;i++){if(i%4096===0)yield;const k=((Math.round(pos.getX(i)*2048)")
        r("const C=new Map();for(let i=0;i<n;i++){const c=fd(i),y=pos.getY(i);","const C=new Map();for(let i=0;i<n;i++){if(i%8192===0)yield;const c=fd(i),y=pos.getY(i);")
        r("for(const[c,e] of C){const fsL=[],ev=","let nY=0;for(const[c,e] of C){if(++nY%6===0)yield;const fsL=[],ev=")
        r("_gc=new THREE.Vector3();for(const[c,e] of C){V.fromBufferAttribute(pos,e.v[0]).applyMatrix4(mw);","_gc=new THREE.Vector3();for(const[c,e] of C){if(++nY%40===0)yield;V.fromBufferAttribute(pos,e.v[0]).applyMatrix4(mw);")
        s=S0[:i]+s+S0[j:]
        # quitar triángulos: el árbol de búsqueda de la pieza nueva es el mismo, reajustado
        r("if(bt)g.boundsTree=null;const h=g.clone();if(bt)try{h.computeBoundsTree()}catch(e){}o.geometry=h","if(bt)g.boundsTree=null;const h=g.clone();if(bt)try{if(LGF.on&&bt.refit){bt.geometry=h;bt.refit();h.boundsTree=bt;LGF.ar.set(bt,(h.index||h.attributes.position).array)}else h.computeBoundsTree()}catch(e){}o.geometry=h")
    open(f,'w',encoding='utf8',newline='').write(s);print(q,'lagares fluida',f)
# ================= en las siete páginas: alturas del suelo rápidas =================
# Las juntas entre zonas (costuras) ocupan todo el mapa y no tenían árbol de búsqueda: cada altura del suelo repasaba sus ~1.600 triángulos, y montar
# un barrio (miles de alturas) tardaba 10 o 20 veces más (Matamá, 18 segundos seguidos en un PC con NVIDIA). Y un punto sin coordenadas (NaN)
# recorría todos los triángulos del suelo de Vigo: hasta 0,7 s por punto.
for f in [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]:
    s=open(f,encoding='utf8',newline='').read()
    for a,b in [('function sueloRap(x,z){let best=null;','function sueloRap(x,z){if(x!==x||z!==z)return null;let best=null;'),
                ("nr[q]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));\n {const i_=GROUND.indexOf(COS.mesh)","nr[q]=1;g.setAttribute('normal',new THREE.BufferAttribute(nr,3));try{g.computeBoundsTree&&g.computeBoundsTree()}catch(e){}\n {const i_=GROUND.indexOf(COS.mesh)")]:
        if b in s:continue
        assert s.count(a)==1,(f,s.count(a),a[:60]);s=s.replace(a,b)
    open(f,'w',encoding='utf8',newline='').write(s);print('suelo rápido',f)
