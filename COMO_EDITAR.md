# Cómo editar GT Vigo (guía para otra IA o un programador nuevo)

Esta guía es para seguir el proyecto con otra herramienta (ChatGPT, Codex, Cursor…) sin romper nada.
Si eres una IA: **léela entera antes de tocar ningún archivo.** Para el detalle de cada parte, mira `README.md`; para las zonas en mejora, `fuente/zonas.md`.

## 1. Qué es

GT Vigo es un juego 3D de mundo abierto tipo GTA que corre en el navegador, hecho con three.js 0.187 (motor WebGPU, con WebGL de reserva). Está ambientado en Vigo, su ría, Cangas, Moaña, Rande, Baiona y Nigrán, con cámara detrás del protagonista, del coche, de la moto o del helicóptero. No hay framework, ni npm, ni bundler: son páginas HTML grandes que cargan three.js desde jsDelivr (importmap) y leen datos con `fetch`.

**Prioridades del autor:** es un juego sobre todo para **PC**; el móvil queda en segundo plano. El look es realista (`fuente/realista.js`: texturas de foto, relieve y luz natural); el óleo y el cartoon se probaron y se descartaron. Las zonas buscan parecerse a la realidad, con Street View, la ortofoto y OpenStreetMap como referencia.

## 2. Mapa del repositorio

| Qué | Dónde |
|---|---|
| Juego principal (WebGPU) | `index.html` (~4 MB) |
| Versión clásica WebGL | `webgl.html` |
| Prueba WebGPU con marcador de fps | `gpu.html` |
| Mundo abierto móvil (LITE) | `indexm.html` |
| Gran Premio | `gp.html` |
| Navidad (PC / móvil) | `nav.html` / `navm.html` |
| Datos de zonas y mapa | `*.json`, `*_glb_*.png`, `*_inst.json`, `*_partes.json`, `*_lineas.bin`, `vigo_*.json`, `vigo_mapa.png`, `vigo_mapa.rgba.gz` (en la raíz, junto a los `.html`) |
| Modelos y música | `*.glb`, `musica/` |
| **Código fuente** | `fuente/`: unos 120 módulos `.js` y unos 250 scripts `edit_*.py` |
| Herramientas de "horneado" | `fuente/herramientas/`: scripts que generan los `.json` / `.png` / `.bin` de datos a partir de OSM, Catastro, IGN… |

Las **siete páginas** son `index`, `webgl`, `gpu`, `indexm`, `gp`, `nav` y `navm`. Casi todo cambio va en las siete o en las cuatro del mundo abierto (`index`, `webgl`, `gpu` e `indexm`).

## 3. Regla de oro: no edites los `.html` a mano si existe un módulo

Los `.html` están **montados**: cada módulo de `fuente/*.js` va pegado dentro entre dos comentarios marcadores, por ejemplo:

```js
// ---------- Colegio Compañía de María (colegio.js)
...código del módulo...
// ---------- fin de colegio.js
```

Cada `fuente/edit_X.py` es el script que mete `X.js` en las páginas. Muchos (unos 65) se pueden **volver a ejecutar**: si encuentran ya los marcadores, sustituyen lo que hay entre ellos por la versión nueva del `.js`. El flujo para cambiar algo que ya existe es:

1. Busca el módulo. Para ver qué módulos lleva una página:
   `grep -o "// ---------- fin de [a-z0-9_]*\.js" index.html`
2. Edita **`fuente/X.js`**, nunca la copia de dentro del `.html`.
3. Desde la **raíz del repo** (donde están los `.html`), vuelve a ejecutar su script:
   `python3 fuente/edit_X.py` (sin argumentos toca las páginas que existan; o nómbralas: `python3 fuente/edit_X.py index.html webgl.html gpu.html indexm.html`).
4. Comprueba que dice `actualizado …` en cada página.

Antes de confiar en el paso 3, abre `edit_X.py` y mira si tiene la rama `if INI in s:` (re-ejecutable). Si **no** la tiene, el script solo sirve para la primera inserción: volver a ejecutarlo **fallará** (sus `assert s.count(a)==1` no encuentran el ancla) o **duplicará** código. En ese caso:
- haz el cambio a mano en las páginas, con un reemplazo exacto y único en cada una (y en `fuente/X.js` para que quede igual), o
- añade al script la rama de actualización por marcadores, copiando el patrón de `fuente/edit_colegio.py`.

> ⚠️ `fuente/build.sh` (la cadena completa desde `fuente/index_base.html`) **no funciona fuera del entorno original**: usa rutas `/home/claude/work/...` y en las notas del final lleva pasos que no están en la lista. **No intentes reconstruir las páginas desde cero.** Trabaja siempre sobre los `.html` actuales.

## 4. Añadir algo nuevo (una zona, un vehículo, un minijuego)

1. Crea `fuente/nuevo.js` con el código, envuelto en sus marcadores:
   `// ---------- Lo que sea (nuevo.js)` … `// ---------- fin de nuevo.js`
2. Crea `fuente/edit_nuevo.py` copiando `fuente/edit_colegio.py`:
   - lee el `.js` de su propia carpeta (`D=os.path.dirname(os.path.abspath(__file__))`);
   - si los marcadores ya están, los sustituye (re-ejecutable);
   - si no, inserta el código con reemplazos `r(ancla, ancla+código)` donde **el ancla aparece exactamente una vez** (el `assert` lo comprueba);
   - engancha el módulo con `try{…}catch(e){console.warn(…)}`, para que un fallo no tumbe el juego.
3. **No reutilices el nombre de un script existente.**
4. Ejecútalo desde la raíz y anótalo en `README.md` (qué hace, qué páginas toca, después de qué script va y cómo desactivarlo con `?param=0` si aplica).
5. Si el módulo necesita datos, genéralos con un script nuevo en `fuente/herramientas/` y guarda el resultado en la raíz.

Convenciones que ya usa el código:
- Los parámetros en la dirección (`?fps=1`, `?webgl=1`, `?detalle=0`…) sirven para probar o comparar; los interruptores en `window.__ALGO_OFF=true`.
- Los ajustes del jugador van en `localStorage` con prefijo `gtvigo_`.
- Los textos visibles van en español.
- En el móvil (`LITE`) hay que ahorrar: menos piezas, juntar mallas por material y nada de efectos caros.
- Las coordenadas son las del juego (`[x0, z0, x1, z1]` en `fuente/zonas.md`).

## 5. Datos horneados: cuándo regenerar

- Si cambia `vigo_mapa.png`, ejecuta `python3 fuente/herramientas/mapa_rgba.py` (regenera `vigo_mapa.rgba.gz`).
- Las zonas con detalle (`castro1-4`, `baiona2`, `sabaris`, `matama`, `cies`, `rande`…) tienen su `herramientas/<zona>_hornear.py`. Para cambiar posiciones, cambia el horneado, no el `.json` a mano.
- `*_lineas.bin` se generan con `node fuente/herramientas/lineas_hornear.mjs`.

## 6. Probar

```bash
python3 -m http.server 8000
# http://localhost:8000/index.html   (añade ?fps=1 para ver motor y fps)
```

Abrir el `.html` con doble clic no funciona (usa `fetch`). Mira la consola del navegador: los módulos avisan con `console.warn` si fallan. Prueba en Chrome de escritorio (WebGPU) y, si tocas algo común, también `webgl.html`.

## 7. Publicar

GitHub Pages sirve la rama `main` desde la raíz: https://ccp85.github.io/gt-vigo/ . Lo normal es trabajar en una rama, abrir una pull request y fusionarla; a los pocos minutos está en la web.

## 8. Mejoras por zonas

El método está en `fuente/zonas.md`: zonas de 3 a 6 manzanas, siempre la vecina, con estas pasadas:
1. colores y tejados;
2. fachadas una a una;
3. edificios singulares;
4. calle y verde;
5. remate con Street View.

Al terminar una pasada, actualiza la tabla de `zonas.md`.

## 9. Instrucciones para pegar al empezar con una IA

> Estoy trabajando en GT Vigo (repo ccp85/gt-vigo). Lee COMO_EDITAR.md antes de nada. Reglas: no pegues ni reescribas los .html enteros; cambia los módulos de `fuente/*.js` y vuelve a meterlos con su `fuente/edit_*.py` desde la raíz; si el script no es re-ejecutable, haz reemplazos exactos y únicos en cada página. No ejecutes `build.sh`. Mantén el look actual y prioriza el PC. Dime qué archivos vas a tocar antes de hacerlo.

Con ChatGPT normal (sin acceso al repo), súbele solo `COMO_EDITAR.md`, el módulo de `fuente/` que vayas a cambiar y su `edit_*.py`, nunca un `.html` entero.
