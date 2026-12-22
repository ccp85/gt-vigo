# Edificios: cristales hundidos con interiores falsos, portales, escaparates, balcones, rótulos, cornisas y cables en toda la
# ciudad (ver edificios_base.js y edificios.js). Va al final de todo, en las siete páginas; se puede repetir. ?edif=0 lo quita.
import sys, os
D = os.path.dirname(os.path.abspath(__file__))
lee = lambda n: open(os.path.join(D, n), encoding='utf8').read().strip() + '\n'
BASE, JS = lee('edificios_base.js'), lee('edificios.js')
FILES = sys.argv[1:] or [f for f in ['index.html', 'webgl.html', 'gpu.html', 'indexm.html', 'gp.html', 'nav.html', 'navm.html'] if os.path.exists(f)]
def bloque(s, js, ancla):
    a, z = js.split('\n', 1)[0] + '\n', js.rstrip('\n').rsplit('\n', 1)[1] + '\n'
    if a in s:
        i = s.index(a); j = s.index(z, i) + len(z); return s[:i] + js + s[j:]
    assert s.count(ancla) == 1, (s.count(ancla), ancla); return s.replace(ancla, js + ancla)
R = [("m.needsUpdate=true}catch", None),
     ("m.map=t}m.roughness=.82;\n", "m.map=t}m.roughness=.82;if(EDF.on){EDF.glFr(m,k);if(typeof gpuFx==='function')gpuFx('fr',m,k);return}\n"),
     ("m.userData.fv=1;m.emissive=new THREE.Color(0xffc477);m.emissiveIntensity=1;\n", "m.userData.fv=1;m.emissive=new THREE.Color(0xffc477);m.emissiveIntensity=1;if(EDF.on&&EDF.glFv(m)){if(typeof gpuFx==='function')gpuFx('fv',m);return}\n"),
     ("function fachadasInit(L){", "function fachadasInit(L){if(EDF.on)return;"),
     ("function centroFachadas(rt){", "function centroFachadas(rt){if(EDF.on)return;")]
G = [("const sm=texture(map),vb=uvF.y.mul(18)", "const sm=texture(map);if(EDF.on&&EDF.gpuFv(m,uvF,sm))return;const vb=uvF.y.mul(18)"),
     ("  const fsh=attribute('fsh','float'),fcol=attribute('fcol','vec4'),pl=max(", "  if(EDF.on){if(EDF.rl())EDF.gpuRl(m,k,uvF);else EDF.gpuFr(m,k,map,uvF);return}\n  const fsh=attribute('fsh','float'),fcol=attribute('fcol','vec4'),pl=max(")]
F = ("if(typeof FACH!=='undefined'&&FACH.trozos)for(const t of FACH.trozos)if(t.g)A.push(t.g);", "for(const c of EDF.CH?EDF.CH.values():[])if(c.g)A.push(c.g);")
def pon(s, a, b, f):
    if b in s: return s
    assert s.count(a) == 1, (f, s.count(a), a); return s.replace(a, b)
for f in FILES:
    s = s0 = open(f, encoding='utf8').read()
    for a, b in R[1:]: s = pon(s, a, b, f)
    if 'function gpuFx(tipo,m,k){try{' in s:
        for a, b in G: s = pon(s, a, b, f)
    if F[0] in s and F[1] not in s: s = s.replace(F[0], F[0] + F[1])
    if '// ---------- Modo realista (realista.js)' in s: s = bloque(s, lee('realista.js'), '')   # la habitación detrás del cristal realista va en realista.js
    s = bloque(s, BASE, "const UF={uLuz:{value:0}};\n"); s = bloque(s, JS, "function subePaso(){")
    if s != s0: open(f, 'w', encoding='utf8').write(s)
    print('edificios', f, 'ok' if s != s0 else 'ya estaba')
