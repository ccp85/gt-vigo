#!/bin/bash
# Base reconstruida = última compilación buena (incluye todas las ediciones hasta edit_lite.py).
# edit_auto.py original se perdió (se sobrescribió): NO volver a ejecutar la cadena antigua desde index_bak_leds.html.
# Las ediciones nuevas se añaden a la lista NUEVAS en orden.
NUEVAS="noaccion skate3 skcalle trailer samil casprobe castrelos castro policia lancha navmovil ap9 suelofix coia nautico teis nitido samil2 puerto rampas2 principe tejadoscentro fachadascentro relieve ap9norte skatetest ecuador inicio oficiales variantes mundomovil radionavidad aguareal fondomar nadolibre coche500 calles sonagua muneco playasol delfines palas ojos trafico nieve radiosuno mezclanav solonavidad carrozas oclusion reflejos luzsuelo analitica visitas cesped cascadas radiomundo fondoheli adornosmundo asfalto ruedasfantasma taxi charcos luzentorno suavizado olas surf mandogps aguapro autoescuela basket navmision buceoflash orilla huellas calzoa fps30 peatones barreras bouzas menostrafico colegio aguaprof $*"
cd /home/claude/work/vigo/visor && cp /home/claude/work/carrera/nav/index_base.html index.html && for e in $NUEVAS; do python3 /home/claude/work/carrera/nav/edit_$e.py >/dev/null 2>/tmp/build_err.txt || { echo FAIL $e; tail -3 /tmp/build_err.txt; exit 1; }; done; node /tmp/claude-0/-home-claude/e864c9b5-a070-51cb-ae38-d51f10abb096/scratchpad/syn.js
# después de la cadena: index.html de la cadena (WebGL) pasa a ser webgl.html, la versión clásica de reserva;
# gpu.html es la prueba con marcador y el nuevo index.html es el juego principal con WebGPU:
# cp index.html webgl.html
# python3 /home/claude/work/carrera/nav/edit_webgpu.py webgl.html gpu.html
# python3 /home/claude/work/carrera/nav/edit_webgpu.py webgl.html index.html --principal
# y encima, en las dos páginas con WebGPU: python3 /home/claude/work/carrera/nav/edit_cielofis.py index.html gpu.html
# y después: python3 /home/claude/work/carrera/nav/edit_bretema.py index.html gpu.html
# y después: python3 /home/claude/work/carrera/nav/edit_csm.py index.html gpu.html
# y después: python3 /home/claude/work/carrera/nav/edit_noche.py index.html gpu.html
# posprocesado (index y gpu): python3 /home/claude/work/carrera/nav/edit_postatm.py index.html gpu.html
# climas (todas las páginas, al final): python3 /home/claude/work/carrera/nav/edit_climas.py index.html gpu.html webgl.html indexm.html gp.html nav.html navm.html
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_fpsmovil.py
# y después, en las páginas WebGL: python3 /home/claude/work/carrera/nav/edit_cielomovil.py
# y después, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_mapacrudo.py (y si cambia vigo_mapa.png: python3 herramientas/mapa_rgba.py)
# y después de edit_fpsmovil.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_cabina.py
# y después, en las cuatro páginas del mundo abierto (index, indexm, webgl y gpu): python3 /home/claude/work/carrera/nav/edit_tutorial.py
# y después de edit_fpsmovil.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_sinvaiven.py
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_calidad.py
# y después de edit_calidad.py, en index, indexm y webgl: python3 /home/claude/work/carrera/nav/edit_volver.py
# y después de edit_cabina.py: python3 /home/claude/work/carrera/nav/edit_riagt.py
# y al final de todo: python3 /home/claude/work/carrera/nav/edit_trozos.py (lee trozos.js)
# y al final de todo: python3 /home/claude/work/carrera/nav/edit_bajamenos.py
# y al final de todo: python3 /home/claude/work/carrera/nav/edit_radiobaja.py
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_lineasrectas.py (lee lineasrectas.js; los <zona>_lineas.bin se hornean con node fuente/herramientas/lineas_hornear.mjs)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_vibramovil.py (el móvil vibra al chocar)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_realista.py (personajes realistas: lee persona_real.js y gente_real.js; sustituye a muneco.js)
# y justo después, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_realista2.py (Papá Noel y Reyes, carrozas, chica de las palas, familia de la casa, público y bañistas)
# Baiona, zonas 3 a 5 (baiona2.js + baiona2_detalle.json, parcelas en baiona_jardin.json), en las siete páginas, justo después de edit_baiona.py:
# python3 /home/claude/work/carrera/nav/edit_baiona2.py (gancho byn2Color en subeMalla y 'baiona' en PARC de bouzas.js; datos con herramientas/baiona2_hornear.py)
# Sabarís, urbanización Puente Romano (sabaris.js + sabaris_detalle.json), en las siete páginas, justo después de edit_baiona2.py:
# python3 /home/claude/work/carrera/nav/edit_sabaris.py (gancho sabColor en subeMalla, antes que byn2Color; datos con herramientas/sabaris_hornear.py)
# (las fichas de fachada de Puente Romano van en sabaris_nucleo.json: python3 herramientas/sabaris_fachadas_hornear.py tris.json RAIZ, después de sabaris_nucleo_hornear.py)
# Baiona, el núcleo urbano rehecho desde datos reales (baionanucleo.js + baiona_nucleo.json), justo después de edit_baiona2.py:
# casas del IGN (Overture) con sus plantas y tejados, calles y prazas de OSM, todo pasado al mapa del juego con herramientas/baiona_geo.py;
# lo viejo de dentro del recuadro se esconde. Datos: herramientas/baiona_nucleo_hornear.py (al final de la cadena de Baiona)
# y, para Sabarís y Puente Romano, herramientas/sabaris_nucleo_hornear.py (después; también mueve el club de sabaris_detalle.json).
# python3 /home/claude/work/carrera/nav/edit_baionanucleo.py
# (la avenida del paseo, la PO-552: python3 herramientas/baiona_avenida_hornear.py RAIZ, lo último de los datos de Baiona, sobre baiona_nucleo.json, baiona2_detalle.json y baiona_detalle.json recién horneados)
# Baiona, barcos (baionabarcos.js + baiona_barcos.json), justo después de edit_baiona2.py: veleros y yates amarrados en los pantalanes
# y barcas de pescadores, planeadoras, yates y veleros fondeados frente al paseo (datos con herramientas/baiona_barcos_hornear.py):
# python3 /home/claude/work/carrera/nav/edit_baionabarcos.py
# Monterreal, costa de rocas, césped y mar bravo (monterrealroca.js), justo después de edit_baionabarcos.py; pone también olas en Monterreal
# (segundo sitio de SURF.spots de edit_olas.py). Repetible; ?mrroca=0 compara:
# python3 fuente/edit_monterrealroca.py
# Cangas y Moaña con detalle (morrazo.js + cangas/moana_detalle.json), en las siete páginas, después de edit_baiona.py:
# python3 /home/claude/work/carrera/nav/edit_morrazo.py (y edit_bouzas.py con 'cangas' y 'moana' en PARC); al final de todo: edit_mojadomate.py
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_rande.py (lee rande.js; datos con herramientas/rande_hornear.py)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_castro4.py (Monte do Castro, zona 4: lee castro4.js; datos con herramientas/castro4_hornear.py y herramientas/castro_osm.json)
# y justo después de edit_castro4.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_castro1.py (Monte do Castro, zona 1: lee castro1.js y cambia las murallas de castro.js; datos con herramientas/castro1_hornear.py)
# y justo después de edit_castro1.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_castro2.py (Monte do Castro, zona 2: lee castro2.js; datos con herramientas/castro2_hornear.py)
# y justo después de edit_castro2.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_castro3.py (Monte do Castro, zona 3: lee castro3.js; datos con herramientas/castro3_hornear.py)
# y justo después de edit_castro3.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_matama.py (Matamá con detalle: lee matama.js y herramientas/matama_datos.json; datos con herramientas/matama_hornear.py) y edit_bouzas.py con 'sur' en PARC (sur_jardin.json, sur_suelo.png)
# y justo después de edit_matama.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_cies.py (Illas Cíes con detalle: lee cies.js; datos con herramientas/cies_hornear.py)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_pesquero.py (pesquero de cerco en el Berbés y otro navegando por la ría: lee pesquero.js)
# y al final de todo, en las siete páginas, después de edit_pesquero.py: python3 /home/claude/work/carrera/nav/edit_casco.py (Casco Vello de Vigo, segunda pasada: lee casco.js; datos con herramientas/casco_hornear.py)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_gvdetalle.py (Gran Vía de Praza de España a Urzaiz con detalle: marcas viales y tejados; lee gvdetalle.js)
# y justo después de edit_casco.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_berbes.py (O Berbés: soportais, ribeira, dornas y Praza do Berbés; lee berbes.js)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_farosuelo.py (el haz de los faros sigue el relieve y no se hunde en el suelo)
# y justo después de edit_farosuelo.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_farosuaves.py (luz de los faros suave: dos haces que se funden, sin bordes de papel recortado)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_escala.py (personas x0,68 y vehículos del mundo abierto x0,8 para que no parezcan más altos que las casas; ?escala=antes compara)
# y justo después de edit_berbes.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_padredonrua.py (Rúa Padre Don Rúa; lee padredonrua.js)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_mercedes.py (Mercedes-AMG GT, cuarto coche oficial: lee mercedesAMGGT.js y mercedes_of.js)
# y al final de todo, en las cuatro páginas del mundo abierto: python3 /home/claude/work/carrera/nav/edit_toon.py (prueba de look cartoon en el puerto con ?toon=1: lee toon.js y mete la tinta en el posprocesado WebGPU)
# y al final de todo, en las cuatro páginas del mundo abierto: python3 /home/claude/work/carrera/nav/edit_detalle.py (prueba de look «sencillo pero detallado» en el puerto con ?detalle=1: lee detalle.js)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_amanecer.py (amanecer sin parón de sombras ni brétema automática; el crepúsculo de la mañana pasa más rápido)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_eucalipto.py (eucaliptos de Monteferro: lee eucalipto.js; datos con herramientas/nigran_hornear.py y después volver a empaquetar baiona_inst_json.png)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_barcos2.py (pesqueros, planeadoras y remolcadores del puerto, lanchas, lanchas de batea y ferris con casco por cuadernas: lee barcos2.js)
# y al final de todo, en las cuatro páginas del mundo abierto (index, indexm, webgl y gpu): python3 /home/claude/work/carrera/nav/edit_vidacentro.py (más vida en el centro: más peatones, terrazas y bancos a escala real con gente sentada, corrillos y gente en las paradas: lee vidacentro.js)
# y después, en las mismas cuatro páginas: python3 /home/claude/work/carrera/nav/edit_vidabarrios.py (más gente en los barrios y ropa de verano en Samil, Nigrán y Baiona y las Cíes: lee vidabarrios.js)
# y después: python3 /home/claude/work/carrera/nav/edit_crucero.py (trasatlántico del muelle de cruceros: lee crucero.js)
# y al final de todo, en las siete páginas, después de edit_pesquero.py, edit_baiona.py y edit_morrazo.py: python3 /home/claude/work/carrera/nav/edit_barcosj.py (coger y llevar cualquier barco: lee barcosj.js)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_cochesmejor.py (coches del tráfico con carrocería por secciones: lee cochesmejor.js)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_semaforosreales.py (poste y caja a los semáforos; las posiciones reales salen de OSM con herramientas/semaforos_hornear.py y herramientas/semaforos_osm.csv, que reescriben vigo_mobiliario.json y vigo_mobiliario_json.png)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_ap9liso.py (AP-9 lisa: sin baches ni inclinación de lado, desmonte/terraplén a los lados y hierba seca; lee ap9liso.js; datos vigo_ap9liso.png/.json con herramientas/ap9liso_hornear.py; ?ap9=antes compara)
# y justo después de edit_redondo.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_lavadores.py (Lavadores y Bembrive con detalle: lee lavadores.js; datos con herramientas/lavadores_hornear.py a partir de las mallas de la zona 'este' sacadas con bouzas_glbtris.mjs)
# y justo después de edit_lavadores.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_hueco1.py (zona hueco1 con detalle: lee hueco1.js; datos con herramientas/hueco1_hornear.py a partir de las mallas de la zona sacadas con bouzas_glbtris.mjs)
# y justo después de edit_hueco1.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_iglesias_so.py (iglesias de Coruxo y Saiáns: lee iglesias_so.js y herramientas/iglesias_so_datos.json)
# y justo después de edit_iglesias_so.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_guixar.py (muelle de Guixar: grúas STS, portacontenedores y RTG; lee guixar.js y herramientas/guixar_datos.json)
# y justo después de edit_guixar.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_vilaboa.py (Vilaboa: iglesias de Santo Adrán y Santa Cristina de Cobres y parroquias; lee vilaboa.js; datos con herramientas/hueco1_hornear.py y herramientas/vilaboa_hornear.py)
# y justo después de edit_padredonrua.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_camelias.py (camelios en la Avenida das Camelias: lee camelias.js; datos con herramientas/camelias_hornear.py)
# y justo después de edit_camelias.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_sansebastian.py (Casa do Concello, Praza do Rei y Castelo de San Sebastián: lee sansebastian.js)
# y después de edit_sansebastian.py, en las siete páginas: python3 fuente/edit_clubnautico.py (Real Club Náutico: sede, piscina y explanada de As Avenidas; lee clubnautico.js; se puede repetir; ?clubnautico=0 lo quita)
# y después de edit_sansebastian.py, en las siete páginas: python3 fuente/edit_xustiza.py (Cidade da Xustiza, antiguo Xeral: lee xustiza.js; se puede repetir; ?xustiza=0 lo quita)
# y después de edit_sansebastian.py, en las siete páginas: python3 fuente/edit_balaidos.py (Estadio de Balaídos: lee balaidos.js; se puede repetir; ?balaidos=0 lo quita)
# y después: python3 fuente/edit_toralla.py (Torre de Toralla, visible desde la costa; lee toralla.js; se puede repetir)
# y después: python3 fuente/edit_islatoralla.py (Isla de Toralla: chalés, centro marino, playa, escollera; lee islatoralla.js; se puede repetir)
# y después: python3 fuente/edit_pazo.py (Pazo Quiñones de León y sus jardines, en Castrelos; lee pazo.js; se puede repetir)
# y después de edit_sansebastian.py, en las siete páginas: python3 fuente/edit_panificadora.py (A Panificadora: silos, molienda, edificio principal en ruina y Falperra; lee panificadora.js; se puede repetir; ?panificadora=0 lo quita)
# y después de edit_panificadora.py, en las siete páginas: python3 fuente/edit_concatedral.py (Concatedral de Santa María; lee concatedral.js; se puede repetir; ?concatedral=0 la quita)
# y después de edit_concatedral.py, en las siete páginas: python3 fuente/edit_cascopaso.py (Casco Vello paseable: rejilla fina de choques; lee cascopaso.js; se puede repetir; ?cascopaso=0 lo quita)
# y al final de todo, en las siete páginas, después de edit_mercedes.py: python3 /home/claude/work/carrera/nav/edit_cochescalle.py (Toyota Yaris, BMW Z3, Tesla Model 3, BYD Atto 3, SEAT Ibiza y Fiat 500 como coches oficiales y motos Castrelos 1800, Galiñeiro 1250 y Atlántica 1800: lee coches_calle.js)
# y al final de todo, en las siete páginas, después de edit_cochescalle.py: python3 /home/claude/work/carrera/nav/edit_cabestilo.py (interior propio de cada coche oficial en la vista interior: lee cabestilo.js)
# y justo después de edit_vilaboa.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_areal.py (muelles del Areal y del Transversal: lee areal.js; datos con herramientas/areal_hornear.py)
# y justo después de edit_areal.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_peinador.py (zona nueva Peinador: lee peinador.js; datos con herramientas/peinador_hornear.py)
# y al final de todo, en las siete páginas, después de edit_areal.py: python3 /home/claude/work/carrera/nav/edit_arbolesosm.py (árboles de OpenStreetMap: tipos 13 conífera y 14 frondosa en el arbolado de vigo_mobiliario.json; datos con herramientas/arboles_osm_hornear.py)
# campo de golf del Real Aero Club: va dentro de peinador.js (peiGolf) con herramientas/golf_datos.json; tras cambiar el trazado, volver a pasar edit_peinador.py y herramientas/golf_hornear.py (quita árboles de peinador_inst.json; después, rehacer peinador_inst_json.png con herramientas/png_empaqueta.py)
# minijuego de golf: después de edit_basket.py y de edit_peinador.py, en index, indexm, webgl y gpu: python3 fuente/edit_golfjuego.py (lee golfjuego.js y golfcampo.js; se puede repetir)
# y al final de todo, en las siete páginas: python3 fuente/edit_heliaero.py (helicóptero sale del aeropuerto y sube más)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_cochevisible.py (el coche no desaparece al bajarse con la vista interior)
# y al final de todo, en las siete páginas: python3 fuente/edit_aceras.py (peatones solo por aceras y pasos de cebra, sin hundirse en la calzada); semáforos siempre sobre la acera: python3 fuente/herramientas/semaforos_hornear.py
# y justo después de edit_aceras.py, en las siete páginas: python3 fuente/edit_semacera.py (en el juego, el semáforo que quede fuera de la acera al cargar una zona se mueve a la acera más cercana)
# y al final de todo, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_cocheseguro.py (red de seguridad: el coche no se queda invisible conduciendo)
# minijuego de motos de agua en la ría frente a Samil: después de edit_basket.py (y de edit_golfjuego.py donde esté), en index, indexm, webgl y gpu: python3 fuente/edit_motosria.py (lee motosria.js; se puede repetir)
# y al final de todo, en las siete páginas: python3 fuente/edit_policarpo.py (Policarpo Sanz y García Barbón con detalle: colores y tejados por edificio, Teatro García Barbón, Igrexa de Santiago, cúpula de El Moderno y farolas; lee policarpo.js)
# y al final de todo, en index, webgl, indexm y gpu: python3 fuente/edit_climafijo.py (botón ⛅ Clima: hora y clima variables o fijos; lee climafijo.js)
# después: python3 fuente/edit_bolivar.py (Venezuela, Simón Bolívar y Padre Don Rúa con detalle: Maristas, Salesianas, pistas, colores y árboles; lee bolivar.js)
# después: python3 fuente/edit_vzfachadas.py (Rúa de Venezuela, fachadas una a una de la acera norte; lee vzfachadas.js, usa el eje de bolivar.js)
# después: python3 fuente/edit_corteingles.py (El Corte Inglés entero: placa de piedra, marquesina, tambores de la esquina y azotea; lee corteingles.js)
# y al final de todo, en index, webgl, gpu e indexm: python3 fuente/edit_rendimiento.py (más fps en el ordenador: reflejos más ligeros, hierba solo donde hay césped, resolución máx. 1,5 y profundidad invertida; lee rendimiento.js; ?rend=0 y ?logz=1 comparan)
# y al final de todo, en index, webgl, gpu e indexm: python3 fuente/edit_arranque.py (fachadas del centro por tandas, Venezuela sin repasos y subir edificios en tandas cortas conduciendo)
# y al final de todo, en las siete páginas: python3 fuente/edit_fachjunta.py (junta los trozos de detalles de fachada de la misma cuadrícula; lee fachjunta.js)
# y al final de todo, en index, webgl, gpu e indexm: python3 fuente/edit_cubo.py (dos fotos de 6 caras: se dibuja en una mientras el suelo mojado lee la otra)
# y al final de todo, en las siete páginas: python3 fuente/edit_cochesmejor.py, python3 fuente/edit_cochescalle.py y python3 fuente/edit_cabina2.py (coches por dentro y por fuera: interior y conductor en el tráfico, Policía Local nueva, Bouzas 4x4 y Samil Spider rehechos, conductor en los coches de calle y vista interior con más detalle; leen cochesmejor.js, coches_calle.js y cabina.js; edit_cabina2.py va después de edit_cabestilo.py)
# y al final de todo, en las siete páginas, después de edit_cochescalle.py: python3 fuente/edit_tesla3.py (Tesla Model 3 paramétrico con rig, interior e IK; lee tesla3.js y tesla_juego.js)
# y al final de todo, en las siete páginas: python3 fuente/edit_peatonesvivos.py (peatones que se apartan, esperan en rojo, andan distinto, charlan y se paran; lee peatonesvivos.js; se puede repetir)
# y al final de todo, en las siete páginas: python3 fuente/edit_arranque3.py (pasos de 6 ms en los tejados del centro y de la Gran Vía al conducir)
# y al final de todo, en las siete páginas: python3 fuente/edit_trafvivo.py (tráfico vivo: IDM, conductores con personalidad, cortesía en los cruces, frenan antes de las curvas, ámbar con sentido; lee trafvivo.js; se puede repetir; ?trafvivo=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_subemalla.py (alturas del suelo guardadas al subir edificios y en las fachadas del centro)
# y al final de todo, en las siete páginas: python3 fuente/edit_cerca.py (Castro, Casco Vello y Berbés se montan al acercarse a ~190 m)
# y al final de todo, en las siete páginas: python3 fuente/edit_logica.py (rayo de la cámara cada 3 imágenes y reintentos de fachSube limitados)
# y al final de todo, en las siete páginas: python3 fuente/edit_buceocalma.py (buceo sin parpadeo: la cámara sigue al nadador bajo el agua; peces que baten la cola en vez de serpentear)
# y al final de todo, en las siete páginas, después de edit_peatonesvivos.py: python3 fuente/edit_peadispersa.py (menos peatones y repartidos por las aceras, sin corros; lee peadispersa.js; se puede repetir; ?pdisp=0 compara)
# y al final de todo, en las siete páginas, después de edit_aguaprof.py: python3 fuente/edit_aguaviva.py (mar abierto, orilla y piscinas; lee aguaviva.js; se puede repetir; ?aguaviva=0 deja las piscinas de antes)
# y al final de todo, en las siete páginas: python3 fuente/edit_chalet.py (chalet de O Castro: la partida empieza en casa, con piscina y garaje; lee chalet.js; se puede repetir; ?chalet=0 lo quita)
# y justo después de edit_aguaviva.py, en las siete páginas: python3 fuente/edit_mar3d.py (mar con volumen y barcos que suben y bajan; lee mar3d.js; se puede repetir; ?mar3d=0 lo quita)

# y al final de todo, en index y gpu: python3 fuente/edit_luzrebote.py (luz rebotada y reflejos de la escena en charcos, escaparates y coches; lee luzrebote.js; se puede repetir)
# y al final de todo, en las siete páginas, después de edit_ap9liso.py: python3 fuente/edit_ap9nueva.py (AP-9 nueva: calzada continua sin baches ni obstáculos; lee ap9nueva.js y herramientas/ap9nueva_datos.json; se puede repetir)
# y justo después de edit_mar3d.py, en las siete páginas: python3 fuente/edit_motoagua.py (moto de agua realista y espuma; lee motoagua.js; se puede repetir; ?motoagua=0 deja lo de antes)
# y al final de todo, en las siete páginas: python3 fuente/edit_cochesmejor.py (3.ª pasada del tráfico: carrocería, faros con hueco, interior, suciedad y suspensión; lee cochesmejor.js y engancha updateTraffic, vestirCoche y, en WebGPU, aplanaVeh)
# motos realistas (al final de todo, siete páginas): python3 fuente/edit_motosreal.py
# y al final de todo, en las siete páginas: python3 fuente/edit_arbolreal.py (árboles realistas: lee arbolreal.js; se puede repetir; ?arboles=0 compara)
# y después de edit_arbolreal.py, en las siete páginas: python3 fuente/edit_arbolbarrios.py (palmeras y árboles de cada barrio; se puede repetir)
# y al final de todo, en index y gpu: python3 fuente/edit_imagenfinal.py (TAA, nubes con volumen y color menos saturado; lee imagenfinal.js; se puede repetir; ?taa=0, ?nubes=0 y ?color=antes comparan)
# y después de edit_cochesmejor.py y edit_arbolreal.py, en las siete páginas: python3 fuente/edit_aparcados.py (coches aparcados de Samil; lee aparcados.js)

# y al final de todo, en index, webgl, gpu e indexm: python3 fuente/edit_sonidoconduc.py (sonido grabado y conducción con peso; lee sonidoreal.js, conducreal.js y choques.js; se puede repetir)
# y al final de todo, en index y gpu, después de edit_realistapbr.py: python3 fuente/edit_suelos.py (calzada, peatonales, aceras y bordillos realistas; lee suelos.js; se puede repetir; ?suelos=0 compara)

# y al final de todo, en las siete páginas, después de edit_buceocalma.py: python3 fuente/edit_fondoreal.py (fondo del mar realista; lee fondoreal.js; texturas con herramientas/fondoreal_hornear.py; se puede repetir; ?fondoreal=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_edificios.py (cristales con interiores falsos, portales, escaparates, balcones, rótulos y cables en toda la ciudad; lee edificios_base.js y edificios.js; se puede repetir; ?edif=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_vitrasa.py (Vitrasa: autobús nuevo y líneas reales solo por la ciudad, de Canido a Chapela; lee vitrasa.js y vitrasa.json, que se hace con herramientas/vitrasa_hornear.py; se puede repetir; ?vitrasa=0 compara)

# y al final de todo, en las siete páginas, después de edit_fondoreal.py y edit_motosria.py: python3 fuente/edit_galeones.py (tres vistas al bucear y misión de los galeones; lee buceovistas.js y galeones.js; se puede repetir)
# y al final de todo, en las siete páginas, después de edit_lineasrectas.py: python3 fuente/edit_lineasposa.py (marcas viales justo encima del asfalto; lee lineasposa.js; se puede repetir)

# y al final de todo, en las siete páginas: python3 fuente/edit_coruxo.py (Coruxo: polígono, VG-20, xunqueira, depuradora, suelo y muros; lee coruxo.js y bouzas.js; datos con herramientas/coruxo_hornear.py; se puede repetir; ?coruxo=0 compara)
# después de edit_calzoa.py y edit_coruxo.py, en las siete páginas: python3 fuente/edit_calzoario.py (puente y desembocadura del Lagares, arena de A Calzoa; lee calzoario.js; datos con herramientas/calzoario_hornear.py y luego calzoavia_hornear.py, después de coruxo_hornear.py; ?calzoario=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_pantallacarga.py (pantalla de carga con frases; lee pantallacarga.js; fondo img/carga.jpg; se puede repetir; ?pantallacarga=0 la quita)

# y al final de todo, en las siete páginas: python3 fuente/edit_samilnuevo.py (Samil rehecho: arena sin coches ni árboles, paseo detrás, césped y servicios; lee samilnuevo.js; se puede repetir; ?samilnuevo=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_espana.py y python3 fuente/edit_plazaespana.py (Praza de España: monumento, isleta, plaza y bordes; leen espana.js y plazaespana.js; se pueden repetir)

# y al final de todo, en index, webgl, indexm y gpu: python3 fuente/edit_menunuevo.py (menú principal nuevo; lee menunuevo.html, menunuevo.css, menunuevo.js y menujuego.js; fotos en img/menu con herramientas/menu_fotos.py; se puede repetir)
# y justo después: python3 fuente/edit_gpsmapa.py (GPS con mapa de la ría, sitios y minijuegos; lee gpsmapa.js; usa los nombres de menunuevo.js; se puede repetir)
# y al final de todo, en las siete páginas, después de edit_plazaespana.py: python3 fuente/edit_granviafach.py (Gran Vía entera: bulevar, fachadas y fuente de Hispanidade; lee granviafach.js; se puede repetir)
# y después, en las siete páginas: python3 fuente/edit_granviaeste.py (Gran Vía, acera sureste; lee granviaeste.js; se puede repetir)

# y al final de todo, en las siete páginas: python3 fuente/edit_carreraarcade.py (carrera arcade: conducción, rivales, marcador, pausa y final; lee carreraarcade.js; se puede repetir)
# y después de edit_baionanucleo.py, en las siete páginas: python3 /home/claude/work/carrera/nav/edit_panxon.py (Panxón y Playa América: lee panxon.js; datos con herramientas/panxon_hornear.py)

# y al final de todo, en las siete páginas, después de edit_granviafach.py: python3 fuente/edit_teis2.py (Teis: suelo, colores, fachadas, ermita, iglesia y Punta Lagoa; lee teis.js y bouzas.js; datos con herramientas/teis_hornear.py; se puede repetir; ?teis=0 compara)
# después de edit_samilnuevo.py, en las siete páginas: python3 fuente/edit_samilavenida.py (edificios de la avenida de Samil y coches de los aparcamientos; se puede repetir; ?samilavenida=0 compara)
# y al final de todo, en las siete páginas: python3 fuente/edit_coiabarrio.py (barrio de Coia: suelo, fachadas, tejados, árboles y singulares; lee coiabarrio.js y herramientas/coiabarrio_color.json; datos con herramientas/coiabarrio_hornear.py; se puede repetir; ?coiabarrio=0 compara)

# después de edit_samilavenida.py, en las siete páginas: python3 fuente/edit_samildetras.py (casas, cierres y jardines de las calles de detrás de Samil; lee samildetras.js y, en el juego, samil_detras.json; se puede repetir; ?samildetras=0 compara)
# Cangas rehecha: python3 fuente/herramientas/cangas_nucleo_hornear.py tris.json . (datos), y después edit_baionanucleo.py y edit_morrazo.py en las siete páginas

# y al final de todo, en index, webgl, indexm y gpu: python3 fuente/edit_calidadviva.py (calidad 🎨 al momento, sin recargar; lee calidadviva.js; se puede repetir)
# Sabarís y A Ramallosa (malla única): python3 fuente/herramientas/ramallosa_hornear.py tris.json . orto.npz; sabaris_fachadas_hornear.py tris.json .; ramallosa_red.py . 3c04c83 (la red de tráfico de antes de este cambio); y edit_baionanucleo.py en las siete páginas. Sustituye a sabaris_nucleo_hornear.py

# y al final de todo, en las siete páginas: python3 fuente/edit_pantallacarga.py y python3 fuente/edit_rapido.py (carga completa antes de entrar y búsquedas de suelo rápidas; se pueden repetir)

# y al final de todo, en las siete páginas: python3 fuente/edit_arredor.py (arredores do Monte do Castro: suelo, casas, Soidade, IES y Avenida das Camelias; lee arredor.js y bouzas.js; datos con herramientas/arredor_hornear.py; se puede repetir; ?arredor=0 compara)

# y al final de todo, en las siete páginas: python3 fuente/edit_helisonido.py (rotor del helicóptero más fuerte y radio más baja solo al volar; se puede repetir)

# y al final de todo, en index, indexm, webgl y gpu: python3 fuente/edit_helicolor.py (el helicóptero aparcado, el que pilotas y el que dejas son el mismo modelo y color; se puede repetir)

# minijuego de salvamento marítimo y línea azul del GPS en vuelo: después de edit_motosria.py, en index, indexm, webgl y gpu: python3 fuente/edit_salvamento.py, y después edit_menunuevo.py y edit_gpsmapa.py (lee salvamento.js; se puede repetir)
# y al final de todo, en las siete páginas: python3 fuente/edit_nadosinparon.py (sin parón al entrar y salir del agua; después de edit_nadopro.py, edit_noche.py y edit_pantallacarga.py; se puede repetir)
# De Canido a Nigrán por la costa: después de edit_baionanucleo.py, edit_panxon.py y edit_coruxo.py, en las siete páginas: python3 fuente/edit_canido.py (se puede repetir; ?canido=0 compara)

# Monteferro y playa de Patos rehechos: después de edit_canido.py, en las siete páginas: python3 fuente/edit_monteferro.py (vuelve a meter nigran.js; se puede repetir; ?monteferro=0 compara)

# y al final de todo, en las siete páginas: python3 fuente/edit_motosreal.py y python3 fuente/edit_motopov.py (moto en primera persona; lee motopov.js; se puede repetir)

# y al final de todo, en las siete páginas: python3 fuente/edit_misionesnav.py (rutas y arreglos de las misiones de Navidad; lee misionesnav.js; se puede repetir)
# después: python3 fuente/edit_nochenavidad.py (el minijuego de Navidad, siempre de noche; se puede repetir)
# después: python3 fuente/edit_carganavidad.py (pantalla de carga del minijuego de Navidad; se puede repetir)
# y al final de todo, en las siete páginas: python3 fuente/edit_urzaizcolon.py (Rúa de Urzáiz y Rúa Colón; lee urzaizcolon.js y herramientas/urzaizcolon_datos.json; se puede repetir; ?urzaizcolon=0 compara)
# y después, en las siete páginas: python3 fuente/edit_policarpofach.py (Policarpo Sanz, fachadas una a una; lee policarpofach.js; se puede repetir; ?policarpofach=0 compara)

# y después, en las siete páginas: python3 fuente/edit_alameda.py (Alameda y Rúa do Areal; lee alameda.js y, en el juego, alameda.json; datos con herramientas/alameda_hornear.py; se puede repetir; ?alameda=0 compara)

# y después, en las siete páginas: python3 fuente/edit_ciesmarket.py (Cíes Market de Navidad en la Alameda; lee ciesmarket.js; se puede repetir; ?ciesmarket=0 lo quita)

# y después, en las siete páginas: python3 fuente/edit_lucesvillancico.py (luces FUN FUN FUN, RIN RIN, pandereta y zambomba en las calles y en la misión de encendido; lee lucesvillancico.js; se puede repetir; ?villancico=0 las quita)
# y al final de todo, en las siete páginas, después de edit_carganavidad.py: python3 fuente/edit_carrozascartoon.py (vehículos cartoon del minijuego de Navidad; lee carrozascartoon.js; se puede repetir)

# y después, en las siete páginas: python3 fuente/edit_corteluces.py (cortinas de luz doradas de El Corte Inglés; lee corteluces.js; se puede repetir; ?corteluces=0 las quita)

# y después, en las siete páginas: python3 fuente/edit_policarpofach.py y python3 fuente/edit_plazasol.py (Porta do Sol entera; lee plazasol.js; datos con herramientas/plazasol_hornear.py; se puede repetir; ?plazasol=0 compara)

# y después, en las siete páginas: python3 fuente/edit_santaluces.py (Papá Noel gigante de luces en Policarpo Sanz; lee santaluces.js; se puede repetir; ?santa=0 lo quita)

# y después, en las siete páginas: python3 fuente/edit_arbolsol.py (árbol de luces y arbolitos dorados de la Porta do Sol; lee arbolsol.js; se puede repetir; ?arbolsol=0 vuelve al anterior)

# y al final de todo, en las siete páginas: python3 fuente/edit_navidadfluida.py (minijuego de Navidad sin parones y con la mitad de dibujos; lee navidadfluida.js y la ruta larga de misionesnav.js; en nav.html lanza además edit_arranque, edit_arranque3, edit_rendimiento y edit_lotespc; se puede repetir)
# y después, en las siete páginas: python3 fuente/edit_urzcolonfach.py (Urzáiz y Colón, fachadas una a una; lee urzcolonfach.js; medidas con herramientas/urzcolonfach_medir.js; se puede repetir; ?urzcolonfach=0 compara)
# y después, en las siete páginas: python3 fuente/edit_garciabarbon.py (García Barbón, fachadas una a una; lee garciabarbon.js; va después de edit_urzcolonfach.py; se puede repetir; ?garciabarbon=0 compara)
# y después, en las siete páginas: python3 fuente/edit_carriles.py (carriles reales del centro, tráfico por carriles y baldosas en los pasos; lee carriles.js y lineasrectas.js; se puede repetir; ?carriles=0 compara)

# y después, en las siete páginas: python3 fuente/edit_ensanche.py (Colón bajo y Areal ensanchadas; lee ensanche.js; datos con herramientas/ensanche_hornear.mjs; se puede repetir)

# y después, en las siete páginas: python3 fuente/edit_aparcadoscentro.py (coches aparcados en las plazas del centro; lee aparcadoscentro.js; se puede repetir)
# Lepanto y Vía Norte, fachadas (después de edit_urzcolonfach.py) y Vialia (después de edit_halo.py):
#   python3 fuente/edit_lepantofach.py && python3 fuente/edit_vialiaplaza.py

# y después, en las siete páginas: python3 fuente/edit_mundofluido.py (mundo abierto: sin reflejo del mar cuando no se ve, barcos lejanos y cascada lejana de sombras; lee mundofluido.js; va después de edit_navidadfluida.py; se puede repetir; ?mundofluido=0 compara)
# y después, en las siete páginas: python3 fuente/edit_navvallas.py (reparto de Navidad con las calles de la ruta valladas y rebotes; lee navvallas.js; va después de edit_mundofluido.py; se puede repetir; ?navvallas=0 compara)

# Rúa do Progreso y Ronda de Don Bosco: después de edit_urzaizcolon.py, edit_urzcolonfach.py y edit_lepantofach.py, en las siete páginas: python3 fuente/edit_progreso.py (se puede repetir; ?progreso=0 compara)
# Proporción y cámara cercana: al final de todo, en index, webgl, indexm y gpu: python3 fuente/edit_proporcion.py (se puede repetir; puesto para todos; ?proporcion=0 lo quita)

# Monte do Castro, segunda vuelta: al final, en las siete páginas: python3 fuente/edit_arbolreal.py && python3 fuente/edit_castro5.py (se puede repetir; ?castro5=0 compara; datos con herramientas/castro5_hornear.py)

# Rúa Nicaragua: al final, después de edit_progreso.py, en las siete páginas: python3 fuente/edit_nicaragua.py (se puede repetir; ?nicaragua=0 compara; sitios con herramientas/nicaragua_hornear.js)

# Gente de Navidad que anda, y peatones solo por aceras y pasos pintados: al final, en las siete páginas: python3 fuente/edit_gentenavidad.py (se puede repetir; ?gentenav=0 compara)

# Pérgolas y parterres de la Gran Vía y El Corte Inglés con relieve: al final, en las siete páginas: python3 fuente/edit_corteingles.py && python3 fuente/edit_corteluces.py && python3 fuente/edit_pergolasgv.py (los tres se pueden repetir; ?pergolasgv=0 y ?corteingles=0 comparan)

# Gran Vía enfrente de El Corte Inglés: al final, después de edit_pergolasgv.py, en las siete páginas: python3 fuente/edit_gvenfrente.py (se puede repetir; ?gvenfrente=0 compara)

# Gran Vía al norte de Ecuador: al final, después de edit_gvenfrente.py, en las siete páginas: python3 fuente/edit_gvnorte.py (se puede repetir; ?gvnorte=0 compara)

# Gran Vía con Urzáiz y Praza dos Redeiros: al final, después de edit_gvnorte.py, en las siete páginas: python3 fuente/edit_gvurzaiz.py (se puede repetir; ?gvurzaiz=0 compara)
# Avenida de Beiramar: al final, después de edit_gvenfrente.py, en las siete páginas: python3 fuente/edit_beiramar.py (se puede repetir; ?beiramar=0 compara)
# Beiramar oeste (Rúa da Coruña - Bouzas): después de edit_beiramar.py, en las siete páginas: python3 fuente/edit_beiramaroeste.py (se puede repetir; ?beiramaroeste=0 compara)
# Rúa do Conde de Torrecedeira: después de edit_beiramaroeste.py, en las siete páginas: python3 fuente/edit_torrecedeira.py (se puede repetir; ?torrecedeira=0 compara)
# Jacinto Benavente, Marqués de Valterra y Tomás Alonso: después de edit_torrecedeira.py, en las siete páginas: python3 fuente/edit_benavente.py (se puede repetir; ?benavente=0 compara)
# Tomás A. Alonso hasta Bouzas: después de edit_benavente.py, en las siete páginas: python3 fuente/edit_tomasalonso.py (se puede repetir; ?tomasalonso=0 compara)
# As Travesas (Castrelos, Fragoso y complejo deportivo): después de edit_tomasalonso.py, en las siete páginas: python3 fuente/edit_travesas.py (se puede repetir; ?travesas=0 compara)

# Rúa de Bolivia: al final, después de edit_nicaragua.py y edit_beiramar.py, en las siete páginas: python3 fuente/edit_bolivia.py (se puede repetir; ?bolivia=0 compara)
# Rúa Simón Bolívar y Rúa do Padre Don Rúa: detrás de edit_bolivia.py, en las siete páginas: python3 fuente/edit_simonbolivar.py (se puede repetir; ?simonbolivar=0 compara)

# Gran Vía de Venezuela a España: al final, después de edit_gvurzaiz.py, edit_nicaragua.py y edit_bolivia.py, en las siete páginas: python3 fuente/edit_gvsur.py (se puede repetir; ?gvsur=0 compara)

# Choque con las paredes de verdad: al final de todo, en las siete páginas: python3 fuente/edit_choquefijo.py (se puede repetir; ?choquefijo=0 compara)

# Montajes a trozos: al final de todo, en las siete páginas: python3 fuente/edit_montatrozos.py y luego node fuente/herramientas/trocear.mjs (ver su cabecera; se puede repetir; ?montatrozos=0 compara)

# Valadares: al final de todo, después de edit_montatrozos.py, en las siete páginas: python3 fuente/edit_valadares.py (se puede repetir; ?valadares=0 compara; datos con herramientas/valadares_hornear.py)
# Monte Alba e O Cepudo: después de edit_valadares.py, en las siete páginas: python3 fuente/edit_montealba.py (se puede repetir; ?montealba=0 compara; datos con herramientas/montealba_hornear.py)
# Zamáns: después de edit_montealba.py, en las siete páginas: python3 fuente/edit_zamans.py (se puede repetir; ?zamans=0 compara; datos con herramientas/zamans_hornear.py)
# Serra do Galiñeiro: después de edit_zamans.py, en las siete páginas: python3 fuente/edit_galineiro.py (se puede repetir; ?galineiro=0 compara; datos con herramientas/galineiro_hornear.py, que también cambia vincios_inst.json y su PNG)
# Chenlo: después de edit_galineiro.py, en las siete páginas: python3 fuente/edit_chenlo.py (se puede repetir; ?chenlo=0 compara; datos con herramientas/chenlo_hornear.py, siempre después de galineiro_hornear.py)

# Sombra de los coches: al final de todo, en las siete páginas: python3 fuente/edit_sombracoche.py (se puede repetir; ?sombracoche=0 compara)

# Moaña rehecha: python3 fuente/herramientas/moana_casco_hornear.py tris.json . y python3 fuente/herramientas/moana_hornear.py tris.json orto.jpg . (datos); después edit_baionanucleo.py, edit_morrazo.py y, al final de todo, python3 fuente/edit_moana.py en las siete páginas (se puede repetir; ?moana=0 compara)
# Arena fina: al final de todo, en las siete páginas: python3 fuente/edit_arenafina.py (se puede repetir; vuelve a meter orilla.js y restosplaya.js; ?restosplaya=0 quita los restos)
# Playa viva: después de edit_arenafina.py, en las siete páginas: python3 fuente/edit_playaviva.py (se puede repetir; ?playaviva=0 compara)

# Sárdoma: al final de todo, en las siete páginas: python3 fuente/edit_sardoma.py (se puede repetir; ?sardoma=0 compara; datos con herramientas/sardoma_hornear.py y sardoma_casas_hornear.py)

# Agua clara (transparencia del mar y camino del sol): al final de todo, en las siete páginas: python3 fuente/edit_aguaclara.py (se puede repetir; ?aguaclara=0 compara)
# Borde de Rodas: después de edit_arenafina.py, en las siete páginas: python3 fuente/edit_rodasborde.py (se puede repetir)

# Freixeiro: al final de todo, después de edit_moana.py, en las siete páginas: python3 fuente/edit_freixeiro.py (se puede repetir; ?freixeiro=0 compara; datos con herramientas/freixeiro_hornear.py)

# Espuma que dura en mar abierto: al final de todo, después de edit_aguaclara.py, en las siete páginas: python3 fuente/edit_espumaviva.py (se puede repetir; ?espumaviva=0 compara)
# O Morrazo de poniente: python3 fuente/herramientas/hio_hornear.py DIR . (datos; parte del ria_inst.json y su PNG del commit 1ee5b2f) y, al final de todo, python3 fuente/edit_hio.py en las siete páginas (se puede repetir; ?hio=0 compara)

# Beade: al final de todo, después de edit_sardoma.py, en las siete páginas: python3 fuente/edit_beade.py (se puede repetir; ?beade=0 compara; datos con herramientas/beade_hornear.py y beade_casas_hornear.py)
# minijuego de mountain bike por la senda del Lagares: después de edit_motosria.py y edit_salvamento.py, en index, indexm, webgl y gpu: python3 fuente/edit_lagares.py, y después edit_menunuevo.py, edit_gpsmapa.py y edit_graficacaida.py (lee lagares.js y lagares.json; se puede repetir; si se rehornea lagares.json, pasar después python3 fuente/herramientas/lagares_final.py)
# Ribeiras do Lagares: al final de todo, después de edit_beade.py y edit_lagares.py, en las siete páginas: python3 fuente/edit_ribeira.py (se puede repetir; ?ribeira=0 compara; datos con herramientas/ribeira_hornear.py DIR L y N)
# Citroën, Zona Franca y O Caramuxo: al final de todo, después de edit_ribeira.py, en las siete páginas: python3 fuente/edit_citroen.py (se puede repetir; ?citroen=0 compara; datos con herramientas/citroen_hornear.py DIR, después de ribeira_hornear.py DIR N)
# Senda do Lagares como en las fotos: después de edit_lagares.py, en index, indexm, webgl y gpu: python3 fuente/edit_sendafotos.py (se puede repetir; ?sendafotos=0 compara; datos con herramientas/sendafotos_hornear.py DIR)
# La bici en el mundo abierto: después de edit_sendafotos.py, en index, indexm, webgl y gpu: python3 fuente/edit_bicimundo.py (se puede repetir; ?bicis=0 compara)
# La bici en primera persona: después de edit_lagares.py y edit_bicimundo.py, en index, indexm, webgl y gpu: python3 fuente/edit_bicipov.py (se puede repetir)
# Xunqueira do Lagares: al final de todo, después de edit_coruxo.py (que le deja el hueco), edit_ribeira.py, edit_citroen.py y edit_sendafotos.py, en las siete páginas: python3 fuente/edit_xunqueira.py (se puede repetir; ?xunqueira=0 compara; datos con herramientas/xunqueira_hornear.py)
# Sonido de la Senda do Lagares: al final de todo, después de edit_xunqueira.py, en index, indexm, webgl y gpu: python3 fuente/edit_sonsenda.py (se puede repetir; ?sonsenda=0 compara)

# Barrio de Balaídos (Fragoso, Avenida de Balaídos y Portanet, a la orilla de la senda): python3 fuente/edit_balaidosb.py (después de edit_travesas.py)
# Bicis sin transparencias (el TAA sigue a cada bici): después de edit_imagenfinal.py y edit_lagares.py, en index y gpu: python3 fuente/edit_taabicis.py (se puede repetir; window.__TAABICIS_OFF=true compara)

# Senda do Lagares fluida: al final de todo, después de edit_mundofluido.py, edit_lagares.py, edit_xunqueira.py y edit_taabicis.py: python3 fuente/edit_lagaresfluido.py (se puede repetir; ?lagfluido=0 compara; también retoca sueloRap y costuras en las siete páginas)
# El río Lagares (cauce, orillas, hierba, muros y puentes): al final de todo, después de edit_xunqueira.py y edit_sonsenda.py, en las siete páginas: python3 fuente/edit_riolagares.py (se puede repetir; ?riolagares=0 compara; datos con herramientas/riolagares/)
# Cámara pegada detrás de cualquier vehículo: después de edit_proporcion.py, edit_salvamento.py, edit_bicipov.py y edit_postatm.py, en index, indexm, webgl y gpu: python3 fuente/edit_camdetras.py (se puede repetir)
# Repaso de los recortes al volver a cargarse una zona: python3 fuente/edit_recarga.py (al final, después de edit_balaidosb.py)
# Fluidez del mundo abierto: al final de todo, después de edit_lagaresfluido.py, en index, indexm, webgl y gpu: python3 fuente/edit_fluidez.py (se puede repetir; ?fluidez=0 compara). Si se vuelve a lanzar otro edit_*.py, lanzar este después
