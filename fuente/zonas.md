# Zonas de GT Vigo: pasadas de mejora

Método (skill `gt-vigo-pasadas`): zonas de 3 a 6 manzanas, de una en una y siempre a la vecina.

- **Pasada 1:** colores y tejados de cada edificio.
- **Pasada 2:** fachadas una a una (cada edificio con su ficha: ritmo de ventanas, balcones, galerías, terrazas, bajos y plantas).
- **Pasada 3:** edificios singulares.
- **Pasada 4:** calle y verde.
- **Remate:** comparar con Street View y con la ortofoto, si hace falta.

La zona está terminada cuando todos los edificios que dan a la calle tienen su color y tejado reales, los singulares están modelados, y calle y verde coinciden con Street View en lo grande.

Las coordenadas son las del juego, [x0, z0, x1, z1].

| N.º | Zona | Límites | Rectángulo | Pasadas | PR | Pendiente |
|---|---|---|---|---|---|---|
| C1 | Policarpo Sanz y García Barbón | Porta do Sol – Colón – Ronda de Don Bosco | [87.9, 13.3, 107.2, 19.2] | 1 ✔ (`policarpo.js`); 2 pendiente; 3 ✔ (Teatro García Barbón, Igrexa de Santiago, cúpula de El Moderno); 4 parcial (farolas) | #199 | 2: fachadas una a una; 4: árboles y bancos de Policarpo Sanz; remate |
| C2 | Venezuela, Simón Bolívar y Padre Don Rúa | Praza de España – Ecuador – Pizarro – Nicaragua | [86.9, 22.4, 98.9, 27.2] | 1 ✔ (`venezuela.js`, `bolivar.js`: Simón Bolívar); 2 casi (`vzfachadas.js`: las dos aceras de Venezuela, 35 fichas; Padre Don Rúa ya en `padredonrua.js`); 3 ✔ (Maristas El Pilar y su pabellón, Salesianas, El Corte Inglés; Compañía de María ya estaba en `colegio.js`); 4 ✔ (árboles, carril bici verde, farolas de farol al este, parque infantil, pistas); remate ✔ | #202, #203, #204, #205 y la de la acera sur | 2: Simón Bolívar, fachada a fachada. Si se vuelve: bancos y jardineras de boj de los cruces |
| B1 | Baiona: Casco Vello y porto | Colexiata – Ventura Misa – Elduayen – porto deportivo | [-50.6, 172.4, -44.2, 178.4] | 1 ✔ (`baiona2.js`: colores por barrio, granito y encalado); 2 ✔ (pieles de ~500 fachadas: galerías blancas del frente marítimo, granito y forja en Ventura Misa y el casco); 3 ✔ (`baiona.js`: Colexiata, Carabela Pinta, lonxa; `baiona2.js`: Pazo de Mendoza, Casa da Navegación, Anunciada); 4 ✔ (losas de granito, paseo, gamelas; parcelas de `bouzas.js`); barcos ✔ (`baionabarcos.js`: ~360 veleros y yates amarrados en los pantalanes, ~60 gamelas, botes con lona, planeadoras, yates y veleros fondeados frente al paseo) | #235 y la de las fachadas | remate con Street View; la Casa da Navegación queda a ~70 m de su sitio (el mapa del juego no coincide del todo) |
| B2 | Baiona: Monterreal | Peirao – muralla – Praia dos Frades | [-52.5, 163.5, -43.0, 171.2] | 1 ✔ (Parador de granito); 2 ✔ (Parador: granito dorado, torre de recepción, galería, explanada, piscina y tenis, por las fotos del usuario); 3 ✔ (`baiona.js`: muralla, torres, Tenaza, puerta, miradores); 4 ✔ (senda, bolos; césped, prado y pinar dentro de la muralla; muros del mar de sillería) | #235 y la del paseo y Monterreal | remate: el patio interior del Parador |
| B3 | Baiona: Monte Sansón y Virxe da Rocha | PO-552 – Enseada dos Nove – Monte Sansón | [-62.0, 171.0, -53.0, 178.0] | 1 ✔; 3 ✔ (`baiona2.js`: Virxe da Rocha con peñasco, plataforma y escalinata); 4 ✔ (subida enlosada con pasamanos, bancos, farolas y merendero; PO-552 con pretil de granito, bionda e hitos hasta x = -81; parcelas hasta x = -82) | #235 y la de Monte Sansón | remate con Street View |
| B4 | Baiona: Ensanche y Cova Terreña | Avenida – Santa Liberata – Cova Terreña | [-48.0, 176.0, -40.0, 184.0] | 1 ✔ (colores); 3 ✔ (Cruceiro da Trindade, capela de Santa Liberata, Pavillón Municipal, CPI Cova Terreña); 4 ✔ (parcelas, muros, jardines) | #235 y la del Ensanche | 2: fachadas una a una de las calles principales; remate con Street View |
| B5 | Baiona: Santa Marta, A Ladeira y Sabarís | Santa Marta – Praia da Ladeira – Sabarís – A Ramallosa | [-40.0, 177.5, -8.0, 190.0] | 1 ✔ (colores, hasta x = -24); 3 ✔ (capela de Santa Marta y cruceiro; Camping Praia de Baiona); 4 ✔ (pasarelas, socorristas, barrón; parcelas hasta x = -8) | #235 y la de Sabarís | colores y fachadas de Sabarís (x > -24); remate con Street View |
