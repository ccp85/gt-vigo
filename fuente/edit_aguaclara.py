#!/usr/bin/env python3
"""Agua clara (aguaclara.js): transparencia de verdad en el mar (index y gpu, WebGPU en calidad alta) y camino del sol con chispas
(las siete páginas, en GLSL y en TSL). Va al final de todo, después de edit_aguaviva.py, edit_mar3d.py, edit_nadopro.py y
edit_imagenfinal.py; también cambia fuente/gpu_tsl.js y fuente/nadopro.js. Repetible: el módulo se reemplaza y lo demás va entre marcas.
uso: python3 fuente/edit_aguaclara.py"""
import os,re,sys
D=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.dirname(D)
PAGS=sys.argv[1:] or [os.path.join(RAIZ,f+'.html') for f in ['index','webgl','indexm','gpu','gp','nav','navm']]
MOD=open(D+'/aguaclara.js',encoding='utf8').read().strip()+'\n'
INI,FIN='// ---------- agua clara: transparencia de verdad y camino del sol (aguaclara.js)','// ---------- fin de aguaclara.js\n'
A,Z='/*acl*/','/*fin acl*/'
# ---------------- GLSL: brillo del sol ----------------
GV="   outgoingLight+=sc*(pow(sd,700.)*10.+pow(sd,60.)*.35)*up*(1.-max(aF,aS));}"
GN="   "+A+"""{vec3 Hs=normalize(V+Ls);vec2 dh=Hs.xz/max(Hs.y,.05)+gS;
    float s2=.0010+mix(.0040,.0170,mo)*smoothstep(.0001,.010,fwS),Ds=exp(-dot(dh,dh)/(2.*s2))/(6.2832*s2*pow(max(Hs.y,.05),4.)),Fs=.02+.98*pow(1.-max(dot(V,Hs),0.),5.);
    float br=Ds*Fs/(4.*max(V.y,.06))*mix(.40,2.4,smoothstep(.05,.5,Ls.y));br/=1.+br/mix(1.7,7.,smoothstep(.1,.6,Ls.y));
    #ifndef AGUA_LITE
    float ce=log2(max(sqrt(fwS*length(cameraPosition-vWp)*.0012)*3.,2e-5)),c0=floor(ce);br*=mix(1.,mix(chis(vWp.xz,exp2(c0),uT),chis(vWp.xz+3.7,exp2(c0+1.),uT),ce-c0),.8);
    #endif
    outgoingLight+=sc*br*up*(1.-max(aF,aS));}"""+Z+"}"
CH="""'float chis(vec2 p,float c,float t){vec2 q=p/c,i=floor(q),f=q-i-.5;float h=h21(mod(i,4096.)),s=sin(h*43.+t*(1.5+3.5*fract(h*7.3)))*.5+.5;s*=s*s;return s*s*9.*(1.-smoothstep(.18,.5,length(f)));}\\n'+"""
# ---------------- TSL ----------------
TV=" const glint=sc.mul(pow(sd,700).mul(10).add(pow(sd,60).mul(.35))).mul(up).mul(aFS.oneMinus());\n"
TN=" "+A+r"""const Hs=normalize(V.add(Ls)).toVar(),hy=max(Hs.y,.05),dh=Hs.xz.div(hy).add(gr.mul(aF.oneMinus())).toVar(),s2=mix(float(.0040),float(.0170),mo).mul(smoothstep(.0001,.010,fw)).add(.0010).toVar();
 const Ds=exp(dot(dh,dh).div(s2.mul(-2))).div(s2.mul(6.2832).mul(pow(hy,4))),Fs=pow(max(dot(V,Hs),0).oneMinus(),5).mul(.98).add(.02);
 let br=Ds.mul(Fs).div(max(V.y,.06).mul(4)).mul(mix(float(.40),float(2.4),smoothstep(.05,.5,Ls.y))).toVar();br=br.div(br.div(mix(float(1.7),float(7),smoothstep(.1,.6,Ls.y))).add(1));
 if(!LT){const chis=(q0,c)=>{const q=q0.div(c).toVar(),i=TSL.floor(q).toVar(),h=GT.h21(TSL.mod(i,4096)).toVar(),s=sin(h.mul(43).add(uT.mul(TSL.fract(h.mul(7.3)).mul(3.5).add(1.5)))).mul(.5).add(.5);return pow(s,6).mul(9).mul(smoothstep(.18,.5,length(q.sub(i).sub(.5))).oneMinus())};
  const ce=TSL.log2(max(TSL.sqrt(fw.mul(length(cameraPosition.sub(positionWorld))).mul(.0012)).mul(3),2e-5)).toVar(),c0=TSL.floor(ce);   // chispas: unas del tamaño de un par de píxeles, a cualquier distancia
  br=br.mul(mix(float(1),mix(chis(p,TSL.exp2(c0)),chis(p.add(3.7),TSL.exp2(c0.add(1))),ce.sub(c0)),.8))}
 const glint=sc.mul(br).mul(up).mul(aFS.oneMinus()).mul(GT.U(SKYU.uCov).mul(.85).oneMinus());"""+Z+"\n"
FV=" const aF=clamp(foam.add(whc.mul(tx)),0,1);"
FN=" "+A+"const AC=aclNodos(aN,dP,smoothstep(.55,.75,cs).mul(aw)),eC=AC?AC.toca.mul(tx.mul(.35).add(enc.mul(.75)).add(.12)).mul(smoothstep(.88,.96,cs).mul(aw).oneMinus()):float(0);"+Z+"\n const aF=clamp(foam.add(whc.mul(tx)).add(eC),0,1);"
MV="m.colorNode=col.mul(F.oneMinus());"
MN="m.colorNode="+A+"(AC?mix(col,mix(cinf,col,aFS),AC.k).mul(AC.T.mul(aFS.oneMinus()).oneMinus()):col)"+Z+".mul(F.oneMinus());"
EV="m.emissiveNode=rfl.mul(F).add(glint);"
EN="m.emissiveNode=rfl.mul(F).add(glint)"+A+".add(AC?AC.rgb.mul(AC.T).mul(aFS.oneMinus()).mul(F.oneMinus()):vec3(0,0,0))"+Z+";"
def cambia(s,v,n,f):
    if s.count(n)==1:return s
    assert s.count(v)==1,(f,s.count(v),v[:80]);return s.replace(v,n)
def tsl(s,f):
    s=re.sub(r' /\*acl\*/const Hs=.*?/\*fin acl\*/\n',lambda m:TV,s,flags=re.S)
    for v,n in((TV,TN),(FV,FN),(MV,MN),(EV,EN)):s=cambia(s,v,n,f)
    return s
NV="const v=!window.__BAJO&&NVI.k!==2;";NN="const v=!window.__BAJO&&NVI.k!==2&&!(!B.pisc&&window.__ACL&&__ACL.on);"
for f in PAGS:
    s=open(f,encoding='utf8').read()
    if INI in s:i=s.index(INI);j=s.index(FIN,i)+len(FIN);s=s[:i]+MOD+s[j:]
    else:assert s.count('\nfunction subePaso(){')==1,f;s=s.replace('\nfunction subePaso(){','\n'+MOD+'function subePaso(){')
    s=re.sub(r'   /\*acl\*/\{vec3 Hs=.*?/\*fin acl\*/\}',lambda m:GV,s,flags=re.S);s=cambia(s,GV,GN,f)
    s=re.sub(r"'float chis\(.*?\\n'\+",'',s)
    a="'float costa(){vec2 uv=";assert s.count(a)==1,f;s=s.replace(a,CH+a)
    s=cambia(s,'uniform float uRfOn;varying vec4 vRfUv;vec3 aN;float aF;float aS;','uniform float uRfOn;varying vec4 vRfUv;vec3 aN;float aF;float aS;vec2 gS;float fwS;',f)
    a="  aN=normalize(vec3(-gr.x,1.,-gr.y));\n";s=cambia(s,a,a+"  gS=gr;fwS=fw;\n",f) if 'gS=gr;' not in s else s
    if NV in s:s=cambia(s,NV,NN,f)
    if 'function gpuAgua(' in s:
        s=tsl(s,f);v="try{aguaReflejo()}catch(e)";n="try{aclTick()}catch(e){ACL.off=true;ACL.on=false;ACL.uOn.value=0;ACL.err=String(e);console.warn('aguaclara',e)}"
        if n not in s:assert s.count(v)==1,(f,s.count(v));s=s.replace(v,n+v)
    open(f,'w',encoding='utf8').write(s);print('ok',os.path.basename(f))
f=D+'/gpu_tsl.js';s=open(f,encoding='utf8').read();open(f,'w',encoding='utf8').write(tsl(s,f))
f=D+'/nadopro.js';s=open(f,encoding='utf8').read();open(f,'w',encoding='utf8').write(cambia(s,NV,NN,f))
