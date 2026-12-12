# Zonas de GT Vigo: pasadas de mejora

Método (skill `gt-vigo-pasadas`): zonas de 3 a 6 manzanas, de una en una y siempre a la vecina.

- **Pasada 1:** fachadas y tejados.
- **Pasada 2:** edificios singulares.
- **Pasada 3:** calle y verde.
- **Remate:** comparar con Street View y con la ortofoto, si hace falta.

La zona está terminada cuando todos los edificios que dan a la calle tienen su color y tejado reales, los singulares están modelados, y calle y verde coinciden con Street View en lo grande.

Las coordenadas son las del juego, [x0, z0, x1, z1].

| N.º | Zona | Límites | Rectángulo | Pasadas | PR | Pendiente |
|---|---|---|---|---|---|---|
| C1 | Policarpo Sanz y García Barbón | Porta do Sol – Colón – Ronda de Don Bosco | [87.9, 13.3, 107.2, 19.2] | 1 ✔ (`policarpo.js`); 2 ✔ (Teatro García Barbón, Igrexa de Santiago, cúpula de El Moderno); 3 parcial (farolas) | #199 | 3: árboles y bancos de Policarpo Sanz; remate |
| C2 | Venezuela, Simón Bolívar y Padre Don Rúa | Praza de España – Ecuador – Pizarro – Nicaragua | [86.9, 22.4, 98.9, 27.2] | 1 ✔ (`venezuela.js`, `bolivar.js`: Simón Bolívar); 2 ✔ (Maristas El Pilar y su pabellón, Salesianas; Compañía de María ya estaba en `colegio.js`); 3 ✔ (árboles, carril bici verde, farolas de farol al este, parque infantil, pistas; Padre Don Rúa en `padredonrua.js`); remate ✔ | #202, #203, y la de la pasada 3 | Terminada. Si se vuelve: los bancos y jardineras de boj de los cruces de Venezuela |
