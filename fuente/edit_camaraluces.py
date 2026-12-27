#!/usr/bin/env python3
# Navidad: los arcos, pancartas, luces colgantes, angelitos y el regalo gigante se deshacen al pegarse a la cámara de la carroza, en
# vez de tapar la pantalla. Las siete páginas (el sombreador actúa con el motor WebGL, que es el de nav y navm). Se puede repetir.
import os
A='// ---------- adornos que se deshacen cerca de la cámara (edit_camaraluces.py)\n';Z='// ---------- fin de camaraluces\n'
JS=A+"""const NCC={value:0};
function ncc(m){if(!m||m._ncc)return m;m._ncc=1;const p=m.onBeforeCompile,k=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;
 m.onBeforeCompile=(sh,r)=>{if(p)p(sh,r);sh.uniforms.uNcc=NCC;
  sh.vertexShader=sh.vertexShader.replace('void main() {','varying float vNcc;\\nvoid main() {').replace('#include <project_vertex>','#include <project_vertex>\\nvNcc=-mvPosition.z;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float uNcc;varying float vNcc;\\nvoid main() {\\nif(uNcc>.5){float k_=smoothstep(.14,.36,vNcc);if(k_<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=k_)discard;}')};
 m.customProgramCacheKey=()=>(k?k():'')+'ncc';m.needsUpdate=true;return m}
function nccNavidad(objs){try{if(LVN.m)for(const k of['cab','tub','hal'])ncc(LVN.m[k].material);if(NAV.angeles)for(const o of NAV.angeles.ms)ncc(o.material);
 const g=NAV.regaloG;if(g){ncc(g.caja.material);ncc(g.oro);ncc(g.leds.material)}for(const o of objs)if(o.material&&o.material.map&&o.material.map===NAV.texPancarta)ncc(o.material)}catch(e){console.error('camaraluces',e)}}
"""+Z
C=[("navMundo(REP.objs);if(!REP.marca)","navMundo(REP.objs);nccNavidad(REP.objs);if(!REP.marca)"),
("scene.add(G);REP.objs.push(G);const a={g:G,bm,B,est,","G.traverse(o=>{if(o.isMesh)ncc(o.material)});scene.add(G);REP.objs.push(G);const a={g:G,bm,B,est,"),
(" const m=REP.marca;if(m&&m.visible){m.userData.flecha."," NCC.value=MODO==='coche'?1:0;const m=REP.marca;if(m&&m.visible){m.userData.flecha.")]
for p in('index.html','webgl.html','gpu.html','indexm.html','gp.html','nav.html','navm.html'):
    if not os.path.exists(p):continue
    s=open(p,encoding='utf8',newline='').read()
    if A in s:i=s.index(A);j=s.index(Z)+len(Z);s=s[:i]+JS+s[j:]
    else:
        for a,b in C:assert s.count(a)==1,(p,s.count(a),a[:70]);s=s.replace(a,b)
        k='function navMundo(objs){';assert s.count(k)==1,p;s=s.replace(k,JS+k)
    open(p,'w',encoding='utf8',newline='').write(s);print('camaraluces',p)
