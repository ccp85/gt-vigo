# Árboles y palmeras hechos aparte en cada barrio → árboles realistas con arbPon (arbolreal.js). Va después de edit_arbolreal.py.
# También pone piel de hojas a los setos (arbSeto) y los árboles de la AP-9.
# Cambia las siete páginas y también los módulos de fuente/, para que no se pierda al volver a pasar sus scripts. Repetible.
# En el móvil o con ?arboles=0 arbPon devuelve false y cada módulo hace los suyos de siempre.
import sys,os,glob
D=os.path.dirname(os.path.abspath(__file__))
PAG=[f for f in ['index.html','indexm.html','gpu.html','webgl.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
FU=[f for f in glob.glob(os.path.join(D,'*.js'))+glob.glob(os.path.join(D,'edit_*.py')) if os.path.basename(f) not in('arbolreal.js','edit_arbolbarrios.py')]
def antes(x,c): return (x,c+x)     # mete c delante de x
def tras(x,c): return (x,x+c)      # mete c detrás de x
C=[
 # --- palmeras
 ('samil',)+tras("const pz=gy(px,y);if(pz==null)continue;const h=.06+rn()*.025;","if(arbPon(px,pz,y,.034,h*1.22,'pa'))continue;"),
 ('paseo de samil',)+tras("if(i%5===2){const px=xe+W*.7,pz=gy(px,y),h=.07+.015*Math.sin(i);","if(arbPon(px,pz,y,.036,h*1.22,'pa'))continue;"),
 ('jardines',"trozos(D.palmeras.map(p=>[p[0],p[1],p[2],p[3]]),pg,mt","trozos(D.palmeras.filter(p=>!arbPon(p[0],p[2]-.003,p[1],p[3]*.42,p[3]*1.04,'pa')).map(p=>[p[0],p[1],p[2],p[3]]),pg,mt"),
 ('playa américa',)+tras("const h=.085+s*.035,lx=Math.cos(s*9)*.006,lz=Math.sin(s*9)*.006;","if(arbPon(x,y,z,.045,h*1.2,'pa'))continue;"),
 ('rodeira',)+antes("pon(new THREE.CylinderGeometry(.0035,.0045,h,7,3),TRO,x,y+h/2,z);","if(arbPon(x,y,z,.036,h*1.24,'pa'))continue;"),
 ('sabarís palmera',)+tras("if(t===3){const h=.14*s;","if(arbPon(x,y,z,.045,h*1.18,'pa'))continue;"),
 ('chalet palmera',)+tras("const palmera=(u,v,h)=>{","if(arbPon(chaX(OU+u),CHA.Y0,chaZ(OV+v),2.5*CHA.m,(h+1.1)*CHA.m,'pa')){mu(0,u-.25,v-.25,u+.25,v+.25);return}"),
 # --- árboles
 ('chalet camelias',"for(let i=0;i<3;i++)bola(mt.cam,u+(rn()-.5)*.6,v+(rn()-.5)*.3,.6+rn()*.5,.55,1);","if(!arbPon(chaX(OU+u),CHA.Y0-.05*CHA.m,chaZ(OV+v),.95*CHA.m,1.65*CHA.m,'ma'))for(let i=0;i<3;i++)bola(mt.cam,u+(rn()-.5)*.6,v+(rn()-.5)*.3,.6+rn()*.5,.55,1);"),
 ('chalet olivo',)+tras("const olivo=(u,v,s)=>{","if(arbPon(chaX(OU+u),CHA.Y0,chaZ(OV+v),1.35*s*CHA.m,3.2*s*CHA.m,'fr',0x7b8a63)){mu(0,u-.25,v-.25,u+.25,v+.25);return}"),
 ('sabarís',)+tras("hm=HO[t===2?2:t===1?1:0];","if(arbPon(x,y,z,r*1.2,h*.6+r*2,'fr',t===2?0x7b8a63:null))continue;"),
 ('carballo',)+antes("for(let k=0;k<5;k++){const a=rn()*6.28,r=m((1+rn()*1.6)*s);","if(arbPon(x,y,z,m(4.4*s),m(8*s),'fr'))return;"),
 ('camelio',"const g=new THREE.IcosahedronGeometry(m(1.1),0);g.scale(1,1.25,1);add(g,HOJ,x,y+m(1.6),z);","if(!arbPon(x,y+m(.3),z,m(1.1),m(2.65),'ma')){const g=new THREE.IcosahedronGeometry(m(1.1),0);g.scale(1,1.25,1);add(g,HOJ,x,y+m(1.6),z)}"),
 ('ciprés',)+tras("const cipres=(x,z,H=m(9))=>{const y=gy(x,z);","if(arbPon(x,y,z,m(1.2),H+m(.6),'ab'))return;"),
 ('berbés',"const c=new THREE.IcosahedronGeometry(m(2.3+r(5)),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.2),az)","if(!arbPon(ax,ya,az,m(2.7+r(5)),h+m(3.3),'fr')){const c=new THREE.IcosahedronGeometry(m(2.3+r(5)),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.2),az)}"),
 ('berbés plaza',"const c=new THREE.IcosahedronGeometry(m(2.8),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.4),az)","if(!arbPon(ax,ya,az,m(3.1),h+m(3.6),'fr')){const c=new THREE.IcosahedronGeometry(m(2.8),1);c.scale(1,.8,1);add(c,HOJA,ax,ya+h+m(1.4),az)}"),
 ('bolívar',)+tras("function vblArbol(add,M,x,y,z,copa,e){","if(arbPon(x,y,z,.034*e,.165*e,'fr'))return;"),
 ('paseo de baiona',)+antes("pon(new THREE.CylinderGeometry(.0013,.0019,h,6),TRO,x,y+h/2,z);","if(arbPon(x,y,z,.013+s*.004,h+.016,'fr'))continue;"),
 ('baiona bolas',)+antes("pon(new THREE.CylinderGeometry(.0014,.0018,.035,6),TRB,","if(arbPon(x,y+.008,z,.017,.058,'fr'))continue;"),
 ('avenida de brasil',)+antes("pon(new THREE.CylinderGeometry(.0012,.0016,.03,6),TRB,","if(arbPon(x,y,z,.014,.053,'fr'))continue;"),
 ('pinos del camping',)+tras("for(const[x,z,y,k]of K.pinos){","if(arbPon(x,y,z,.032*k,.14*k,'pi'))continue;"),
 ('pradera de baiona',"if(D.arb&&D.arb.length){","if(D.arb&&D.arb.length&&!(ARR.on&&D.arb.every(([x,z,y,t,e])=>arbPon(x,y,z,.017*e,.058*e,'fr',[null,0x5d8a3a,0x7b8a63,0x9a7a34][t])))){"),
 ('monte de baiona',"if(D.bos&&D.bos.length){","if(D.bos&&D.bos.length&&!(ARR.on&&D.bos.every(([x,z,y,t,e])=>arbPon(x,y,z,.022*e,.08*e,t===1?'pi':'fr')))){"),
 ('calzoa',)+antes("if(tipo===1){for(let k=0;k<3;k++){const r=(.018-.004*k)*s;","if(arbPon(x,y,z,(tipo===1?.02:.029)*s,h+(tipo===1?.055:.036)*s,tipo===1?'ab':'fr'))return;"),
 ('camelias',)+antes("const c0=new THREE.IcosahedronGeometry(1,1);c0.scale(rx,ry,rx);","const real_=arbPon(x,y+(cy-ry*1.02)*K,z,rx*1.12*K,ry*2.08*K,'ma',cv);if(!real_){"),
 ('camelias fin',)+tras("tp.translate(.05,cy+ry*.72,-.04);pone(PART.copa,tp,x,y,z,h1*5,cv,.08);","}"),
 ('detalle',)+antes("const c1=new THREE.IcosahedronGeometry(1.9*e*s,0);","if(arbPon(x,y,z,2.15*e*s*K,(2.6*e+3.6*e*s)*K,'fr',cv)){nP.arbol++;return}"),
 ('elíptica olivos',)+antes("for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(.0075+rn()*.003,1);","if(!arbPon(x,y,z,.014,.043,'fr',0x7b8a63))"),
 ('elíptica',)+antes("for(let k=0;k<5;k++){const g=new THREE.IcosahedronGeometry(.011+rn()*.005,1);","if(!arbPon(x,y,z,.019,.074,'fr'))"),
 ('rúa pastora',"const cl=LT?1:4;for(let k=0;k<cl;k++){const a=k*2.1+hs(","const cl=LT?1:arbPon(p.x,y,p.z,m(1.25),h+m(1.7),'fr',0x6f9a3a)?0:4;for(let k=0;k<cl;k++){const a=k*2.1+hs("),
 ('redondo cipreses',"const g=g0.clone();g.scale(h*.55,h,h*.55);add(g,CIP,x,y+m(.5),z);","if(!arbPon(x,y,z,h*.17,h+m(.5),'ab')){const g=g0.clone();g.scale(h*.55,h,h*.55);add(g,CIP,x,y+m(.5),z)}"),
 ('redondo',)+antes("for(let k=0;k<3;k++){const g=cop.clone(),r=m(2.6)*s*(.8+rn()*.35);","if(!arbPon(x,y,z,m(3.2)*s,h*.62+m(3.9),'fr'))"),
 ('san sebastián',)+antes("const h=new THREE.IcosahedronGeometry(m(2.1)*s,1);","if(arbPon(x,yy,z,m(2.5)*s,m(6.9)*s,'fr'))return;"),
 ('ecuador',)+antes("add(new THREE.IcosahedronGeometry(.021*k,1),HOJ,x,z+.062*k,y);","if(arbPon(x,z,y,.025*k,.092*k,'fr'))return;"),
 ('porta do sol',)+antes("add(new THREE.IcosahedronGeometry(.016,1),HOJ,x,z+.04,y);","if(arbPon(x,z+.007,y,.019,.054,'fr'))return;"),
 ('ap-9 centro',)+antes("add(new THREE.IcosahedronGeometry(.019,0),(A.i%2)?MT.ARB:MT.ARB2,ax,az+.04,ay)","if(!arbPon(ax,az,ay,.021,.062,'fr'))"),
 # --- autopista (cada árbol sale de los datos, así que al volver a una celda no se repite)
 ('ap-9 norte',)+antes("const ry=Math.random()*6.28;\n  if(ty===0){geo('mate',GB.cil,col(0xd9d1c1)","if(ty===0?arbPon(x,zz-.002,y,.019*s,.118*s,'eu'):ty===1?arbPon(x,zz-.002,y,.027*s,.092*s,'pi'):arbPon(x,zz-.002,y,.011*s,.017*s,'ma',0x7d8a3a))return true;\n  "),
 ('ap-9 mirador',"if(Math.round(u*100)%2){geo('mate',GB.cil,col(0x7b4b30),.0024,.05,.0024,0,q[0],h+.025,q[1]);","if(Math.round(u*100)%2?arbPon(q[0],h,q[1],.021,.07,'pi'):arbPon(q[0],h,q[1],.018,.057,'fr'))continue;if(Math.round(u*100)%2){geo('mate',GB.cil,col(0x7b4b30),.0024,.05,.0024,0,q[0],h+.025,q[1]);"),
 # --- setos con hojas
 ('seto samil',"SETO=M(0x2f6b2c),","SETO=arbSeto(M(0x2f6b2c)),"),
 ('seto castros',"SETO=M(0x2f6b2c,{roughness:1})","SETO=arbSeto(M(0x2f6b2c,{roughness:1}))"),
 ('seto ladera',"SETO=M(0x2c5f2a,{roughness:1})","SETO=arbSeto(M(0x2c5f2a,{roughness:1}))"),
 ('seto ecuador',"SETO=M(0x2f6a2e),","SETO=arbSeto(M(0x2f6a2e)),"),
 ('seto chalet',"seto:M(0xffffff,{map:T.seto,roughness:1})","seto:arbSeto(M(0xffffff,{map:T.seto,roughness:1}))"),
 # --- los que limpian árboles genéricos de su zona respetan estos
 ('limpieza','scene.traverse(o=>{if(!o.isInstancedMesh||o.','scene.traverse(o=>{if(!o.isInstancedMesh||o.userData.arrB||o.'),
]
C=[c for c in C if c]
def pasa(f,cuenta):
    s0=s=open(f,encoding='utf8').read()
    for n,a,b in C:
        if b in s: cuenta[n]=cuenta.get(n,0)+s.count(b);continue   # ya está
        k=s.count(a)
        if k: s=s.replace(a,b);cuenta[n]=cuenta.get(n,0)+k
    if s!=s0: open(f,'w',encoding='utf8').write(s)
    return s!=s0
for f in PAG:
    q={};pasa(f,q);fal=[c[0] for c in C if c[0] not in q];print('ok arbolbarrios',f,sum(q.values()),'sitios','· no están: '+', '.join(fal) if fal else '')
q={};n=sum(pasa(f,q) for f in FU);print('módulos de fuente cambiados:',n,'· sin módulo:',[c[0] for c in C if c[0] not in q])
