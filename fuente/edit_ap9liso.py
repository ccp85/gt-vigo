import sys,os
# ================= AP-9 LISA: SIN BACHES, SIN IR DE LADO Y MENOS VERDE =================
# La calzada de la AP-9 iba pegada al relieve: baches y, en las laderas, la autopista inclinada de lado (el coche parecía
# ir por una pared). Lee ap9liso.js: al cargar cada zona mueve en vertical el suelo de la autopista según el atlas
# horneado vigo_ap9liso.png / vigo_ap9liso.json (herramientas/ap9liso_hornear.py) para dejar la plataforma plana y la
# rasante suave, con desmonte o terraplén a los lados. La hierba junto a la autopista pasa a hierba seca, y los taludes
# de césped y los arbustos de los tramos de la AP-9 (edit_ap9.py y edit_ap9norte.py) también quedan menos verdes.
# Va al final de todo, en las siete páginas. Con ?ap9=antes se ve como era.
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
MARCA='/*ap9liso*/'
JS=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ap9liso.js'),encoding='utf8').read()
for f in FILES:
    s=open(f,encoding='utf8').read()
    if MARCA in s: print('ya estaba',f); continue
    def r(a,b,opcional=False):
        global s
        n=s.count(a)
        if opcional and n==0: return
        assert n==1,(f,n,a[:80]); s=s.replace(a,b)
    # el código, antes de la carga de zonas
    r("function cargaZona(id,NP,k,N){",MARCA+"\n"+JS+"function cargaZona(id,NP,k,N){")
    # al cargar cada zona, antes de que entre en el suelo del juego (y antes de los faldones y del árbol de colisión)
    r("await instancias(id,root);mk('instancias');","await instancias(id,root);mk('instancias');try{await ap9lAlisa(root)}catch(e){console.warn('ap9liso',e)}mk('ap9liso');")
    # menos verde: taludes de hierba agostada y arbustos más secos en la entrada de Vigo (edit_ap9.py)...
    r("CES:new THREE.MeshStandardMaterial({color:0x76a84f","CES:new THREE.MeshStandardMaterial({color:0x9c955f",True)
    r("ARB:M(0x3f7d34,{flatShading:true}),ARB2:M(0x4f8f3a,{flatShading:true})","ARB:M(0x46683a,{flatShading:true}),ARB2:M(0x7d7548,{flatShading:true})",True)
    # ...y en el tramo de Teis a Rande (edit_ap9norte.py)
    r("const g1=col(0x5f8b3f),g2=col(0x77a44e);","const g1=col(0x8a8655),g2=col(0xa59c66);",True)
    open(f,'w',encoding='utf8').write(s); print('ok',f)
