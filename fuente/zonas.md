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
| C2 | Venezuela, Simón Bolívar y Padre Don Rúa | Praza de España – Ecuador – Pizarro – Nicaragua | [86.9, 22.4, 98.9, 27.2] | 1 ✔ (`venezuela.js`, `bolivar.js`: Simón Bolívar); 2 a medias (`vzfachadas.js`: acera norte de Venezuela, 21 fichas; Padre Don Rúa ya en `padredonrua.js`); 3 ✔ (Maristas El Pilar y su pabellón, Salesianas; Compañía de María ya estaba en `colegio.js`); 4 ✔ (árboles, carril bici verde, farolas de farol al este, parque infantil, pistas); remate ✔ | #202, #203, #204 y la de las fachadas norte | 2: acera sur de Venezuela y Simón Bolívar, fachada a fachada. Si se vuelve: bancos y jardineras de boj de los cruces |
