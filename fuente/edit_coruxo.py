# Coruxo (coruxo.js y su costa, coruxocosta.js), en las siete páginas; va al final de todo. Lee coruxo_detalle.json, coruxo_jardin.json y
# coruxo_suelo.png (herramientas/coruxo_hornear.py) y el suelo de parcelas de bouzas.js, del que saca cxSuelo (una segunda
# máscara sobre la misma tierra, con sus propios nombres de uniformes). Repetible. ?coruxo=0 compara.
import sys,os,re
D=os.path.dirname(os.path.abspath(__file__))
FILES=sys.argv[1:] or [f for f in ['index.html','webgl.html','indexm.html','gpu.html','gp.html','nav.html','navm.html'] if os.path.exists(f)]
b=open(os.path.join(D,'bouzas.js'),encoding='utf8').read();i=b.index('function bzSuelo(m,D,id');j=b.index('function bzDique(');q=b[i:j]
for a,c in (('bzSueloGPU','cxSueloGPU'),('bzSuelo','cxSuelo'),('BZT','CXT'),('uBz','uCx'),('vWbz','vWcx'),('hBz','hCx'),('nBz','nCx'),('g_bzs','g_cxs'),('userData.bzs','userData.cxs'),("'|bzs'","'|cxs'")):q=q.replace(a,c)
JS=open(os.path.join(D,'coruxo.js'),encoding='utf8').read().strip('\n')+'\n'
JS=JS.replace('/*__COSTA__*/',open(os.path.join(D,'coruxocosta.js'),encoding='utf8').read().strip('\n'))
JS=JS.replace('/*__CXSUELO__*/','const CXT={};\n'+q.strip('\n'))
INI='// ---------- Coruxo: polígono, VG-20, xunqueira do Lagares, depuradora e iglesia (coruxo.js)'
FIN='// ---------- fin de coruxo.js\n'
A='{const b2=byn2Color(gx,gz);if(b2){zc.set(c,b2);continue}}';G='{const cx=corColor(gx,gz);if(cx){zc.set(c,cx);continue}}'
for f in FILES:
    s=open(f,encoding='utf8').read()
    if INI in s:
        a=s.index(INI);e=s.index(FIN)+len(FIN);s=s[:a]+JS+s[e:]
    else:
        assert s.count('function subePaso(){')==1,f;s=s.replace('function subePaso(){',JS+'function subePaso(){')
    if G not in s:
        assert s.count(A)==1,(f,s.count(A));s=s.replace(A,G+A)
    open(f,'w',encoding='utf8').write(s);print('ok coruxo',f)
