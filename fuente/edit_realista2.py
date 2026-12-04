# Personajes realistas, segunda parte (las siete páginas; va justo después de edit_realista.py; lee persona_real.js, extras_real.js, chica_real.js y gente_real.js ya aplicados):
#  - Papá Noel y los Reyes a pie, nadando y en la moto de agua (figNav): la persona realista con abrigo y gorro, o túnica, capa y corona/turbante.
#  - Papá Noel y los Reyes sentados en las carrozas: cabeza esculpida con ojos, cejas, orejas, barba, bigote y pelo.
#  - La chica de las palas (mkChica), la familia de la misión de la casa (Papá, Mamá y el Niño, que andan) y el público de la carrera.
#  - Bañistas tumbados y sentados de las playas (banistasReales), salvo en el móvil LITE, que se queda con los de antes por ligereza.
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','indexm.html','webgl.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
FIG=open(os.path.join(D,'extras_real.js'),encoding='utf8').read().strip('\n')+'\n'
CHI=open(os.path.join(D,'chica_real.js'),encoding='utf8').read().strip('\n')+'\n'
CARA='''{const K=.06,H=q=>{q.scale(K,K,K);q.translate(x+.0008,.0655-.125*K,0);return q},EZ=(r,a,b,px,py,pz,sx=1,sy=1,sz=1)=>{const q=new THREE.SphereGeometry(r,a,b);q.scale(sx,sy,sz);q.translate(px,py,pz);return H(q)};   // cabeza esculpida (edit_realista2)
   put(H(geoCabeza(()=>1,true,26,20)),PIEL);for(const k of[-1,1]){put(EZ(.031,8,6,-.01,.12,k*.078,.6,1,.27),PIEL);put(EZ(.0123,8,6,.078,.122,k*.033),MV(0xf2eee6,.3));put(EZ(.0064,8,6,.0878,.1215,k*.0335,.42,1,1),MV(0x2a1a10,.25))}
   const pel=o.pelo!=null?MV(o.pelo,.95):BAR;
   if(pel)for(const k of[-1,1]){const c=new THREE.CapsuleGeometry(.0045,.03,2,5);c.rotateX(Math.PI/2);c.scale(.55,1,1);c.translate(.0875,.147,k*.035);put(H(c),pel)}
   if(BAR){put(H(geoCabeza(relBarba,false,22,16)),BAR);const bi=new THREE.CapsuleGeometry(.009,.05,2,6);bi.rotateX(Math.PI/2);bi.translate(.087,.072,0);put(H(bi),BAR);if(o.barbaL)put(EZ(.06,10,8,.06,-.005,0,.75,1.25,.95),BAR)}
   if(o.pelo!=null)put(H(geoCabeza(o.barbaL?relMelena:relPelo,false,22,16)),MV(o.pelo,.95));else if(o.gorro==='noel'&&BAR)put(H(geoCabeza(relPelo,false,22,16)),BAR)}
  '''
for f in FILES:
    s=open(f,encoding='utf8').read()
    if '(edit_realista2)' in s:print('ya estaba',f);continue
    n=[]
    def r(a,b,need=False):
        c=s.count(a)
        if c==0 and not need:return
        assert c==1,(f,c,a[:80]);globals()['s']=s.replace(a,b);n.append(a[:20])
    # figNav
    i=s.find('function figNav(spec){')
    if i>=0:
        j=s.index('\n',s.index('g.userData={br,pi};g.traverse',i))+1
        s=s[:i]+FIG+s[j:]
        r("f.position.set(-.02,.01,0);f.userData.pi.forEach(p=>p.rotation.z=1.25)","f.position.set(-.02,-.002,0);f.userData.pi.forEach(p=>p.rotation.z=1.25)")
    # carrozas: cabeza de los personajes sentados
    i=s.find('esf(.0066,PIEL,x+.001,.0655,0);')
    if i>=0:
        e='if(o.pelo!=null)esf(.0067,MV(o.pelo,.95),x-.0012,.0662,0,.95,1,1.02);'
        j=s.index(e,i)+len(e);s=s[:i]+CARA+s[j:];n.append('carroza')
    # chica de las palas
    i=s.find('function mkChica(){')
    if i>=0:
        j=s.index('function palasObjetos(){',i);s=s[:i]+CHI+s[j:];n.append('chica')
    # familia de la casa
    i=s.find('C.gente=gente.map(g=>{const o=new THREE.Group(),s_=g.peq?.75:1;')
    if i>=0:
        a=i+len('C.gente=gente.map(g=>{const o=new THREE.Group(),s_=g.peq?.75:1;');j=s.index('o.add(ojo)}',a)+len('o.add(ojo)}')
        s=s[:a]+"{const p=mkPersonaR(g.n==='Mamá'?{mujer:1,c:{ROPA:g.col,PANT:0x22232a,PELO:0x3a2a20,PIEL:0xf0c8a8}}:g.peq?{nino:1,c:{ROPA:g.col,PELO:0x6b4a2a,PIEL:0xf0c8a8}}:{c:{ROPA:g.col,PANT:0x4a4d55,PELO:0x2a1d16,PIEL:0xe8b48a}});p.scale.setScalar(.95*s_);o.add(p);o.userData.p=p}   // persona realista (edit_realista2)"+s[j:]
        r("g.o.rotation.y=g.a;g.cw","g.o.rotation.y=g.a;if(g.o.userData.p)animPersona(g.o.userData.p,tn,g.ruta&&g.p<=0?.8:0);g.cw",True)
    # público de la carrera
    r("const cuerpo=new THREE.CylinderGeometry(.0065,.008,.03,6);cuerpo.translate(0,.019,0);const cabeza=new THREE.SphereGeometry(.0065,7,5);cabeza.translate(0,.04,0);",
      "const{cuerpo,cabeza,brazos}=geoPublico();   // público realista (edit_realista2)")
    r(" const brazos=mergeGeometries([new THREE.BoxGeometry(.003,.016,.003).translate(0,.045,.009),new THREE.BoxGeometry(.003,.016,.003).translate(0,.045,-.009)]);\n","\n")
    r("const mB=new THREE.MeshStandardMaterial({roughness:.8});animaPub(mB,false);const mC=new THREE.MeshStandardMaterial({roughness:.7});animaPub(mC,false);",
      "const mB=new THREE.MeshStandardMaterial({roughness:.8,vertexColors:true});animaPub(mB,false);const mC=new THREE.MeshStandardMaterial({roughness:.7,vertexColors:true});animaPub(mC,false);")
    # bañistas de la playa
    r("return {pielT,shortT,pielS,shortS,caraT,caraS,pielTf,bikiniTf,pielSf,bikiniSf,cabeza,pelo,peloLT,peloLS,somB,telaA:gajos(0),toalla}})();",
      "return {pielT,shortT,pielS,shortS,caraT,caraS,pielTf,bikiniTf,pielSf,bikiniSf,cabeza,pelo,peloLT,peloLS,somB,telaA:gajos(0),toalla}})();\nif(!window.LITE)Object.assign(GPL,banistasReales());   // bañistas realistas (edit_realista2)")
    r("MAT_P.caraT=MAT_P.caraS=new","MAT_P.caraT=MAT_P.caraS=MAT_P.caraTf=MAT_P.caraSf=new")
    r("const persona=(ch,p,a,lx,lz,ang,sent)=>{const ella=Math.random()<.5,piel=new THREE.Color(rnd(PIEL_C)),ba=rnd(BANO_C),pe=new THREE.Color(rnd(PELO_C)),cs=Math.cos(ang),sn=Math.sin(ang);",
      "const persona=(ch,p,a,lx,lz,ang,sent)=>{const ella=Math.random()<.5,piel=new THREE.Color(rnd(PIEL_C)),ba=rnd(BANO_C),pe=new THREE.Color(rnd(PELO_C)),cs=Math.cos(ang),sn=Math.sin(ang);\n  if(GPL.peloCT){const K=sent?'S':'T',f=ella?'f':'';pon(ch,'piel'+K+f,p,a,lx,.0013,lz,ang,piel);pon(ch,(ella?'bikini':'short')+K+f,p,a,lx,.0013,lz,ang,ba);pon(ch,'cara'+K+f,p,a,lx,.0013,lz,ang,null);pon(ch,ella?(Math.random()<.6?'peloL':'peloC')+K:'pelo'+K,p,a,lx,.0013,lz,ang,pe);return}")
    open(f,'w',encoding='utf8').write(s);print('ok realista2',f,n)
