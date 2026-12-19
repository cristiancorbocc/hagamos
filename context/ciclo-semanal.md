# Ciclo semanal de aprendizaje

Un ciclo cerrado por semana: **aprendimos (con datos) → 1 o 2 pruebas con hipótesis y métrica → resultado a la
semana → se repite, se escala o se deja.** No hay robot nuevo: los datos vienen de lo que ya existe
(`content/analytics/latest.json`, `context/growth-snapshot.md`, `content/social/tablero.md`,
`content/social/aprendizajes.md`, `content/learnings-log.md`). El resumen del lunes (`scripts/semanal.mjs`) lee este
archivo y marca las pruebas vencidas sin resultado.

**Cierre automático (11/12/2026):** las pruebas también viven como datos en `context/ciclo-semanal.json` (misma P<n>). El lunes `scripts/semanal.mjs` cierra solo cada prueba vencida con el dato (se queda, se repite una semana, se descarta; sin dato queda abierta) y propone pruebas nuevas; no arranca nada solo. Una prueba nueva se suma a las dos partes (json y esta lista).

Reglas: máximo 2 pruebas abiertas por semana; una sola variable; si el dato no está, se escribe "sin dato" (nunca se
inventa); el lunes se cierra cada prueba vencida con `resultado:` y una decisión (repetir, escalar o dejar). La
entrada nueva va **arriba**. El robot reconoce las líneas `- P<n> · … · cierre: AAAA-MM-DD · resultado: …`.

**Tablero (11/12/2026):** cada prueba se ata a uno de los 5 números de `context/tablero.md` (N1 personas por semana,
N2 Google, N3 redes, N4 IAs, N5 acciones de valor por 100 personas) con `número: N<k>` y mira ese número para decidir. El
resumen del lunes avisa si una prueba no tiene número.

Plantilla de cada semana:
```
## Cada mes: estudio de cuentas similares (dueño, 11/12/2026)

El primer lunes de cada mes la rutina de redes estudia 3 a 5 cuentas parecidas por red (skill `hagamos-redes-alcance`,
§8) y deja 3 prácticas para probar como P de la semana, con métrica, umbral y cierre a 2 semanas. Informe en
`content/social/referentes/AAAA-MM.md`. Primero: lunes 14/12/2026.

## P5: corte corto para Reels y Shorts (dueño, 11/12/2026: alcance primero)

Hipótesis: un corte de 12–16 s que empalma en loop retiene más y llega a más no seguidores en Instagram y YouTube que
el video de 21–25 s. Métrica: retención media y alcance a no seguidores por pieza. Umbral: +15 % con ≥8 piezas de cada
lado. Arranca cuando `video.mjs` arme el corte corto (lo hace la sesión de redes; meta 18/12) y cierra 2 semanas después.

## Semana del lunes AAAA-MM-DD
**Resultado de las pruebas de la semana anterior:** una línea por prueba (dato real y decisión).
**Qué aprendimos (con datos):** 2 o 3 viñetas con cifra y fuente.
**Pruebas abiertas:**
- P1 · número: N<1 a 5> · hipótesis: … · métrica: … · umbral: … · cierre: AAAA-MM-DD · resultado: pendiente
```

## Semana del lunes 07/12/2026

**Resultado de las pruebas de la semana anterior:** sin pruebas formales previas (primera entrada del ciclo). Las
pruebas de redes de la primera semana quedaron en `content/social/aprendizajes.md`.

**Qué aprendimos (con datos):**
- Visitas: 448 en los 7 días hasta el 07/12 (Direct 304, Organic Social 102, Organic Search 34, Unassigned 14), contra
  un ritmo de 34 por día al 11/12 (`content/semanal/2026-12-07.md`, `context/growth-snapshot.md`). La meta de 10.000 en
  el mes está lejos: 271 sesiones en diciembre al 11/12, proyección 985.
- Google ya nos muestra, pero en la segunda página de resultados: `/agenda/feriado-8-de-diciembre` 1239 impresiones,
  posición 8,4; `/blog/piletas-en-buenos-aires-para-pasar-el-dia` 391 impresiones, posición 8,2 (growth-snapshot
  11/12). Clics: sin dato en el repo.
- Redes: Instagram 44 vistas promedio y TikTok 108 con cuentas chicas (15 seguidores en Instagram): todavía no
  alcanza para concluir por formato (`content/social/aprendizajes.md`).

**Pruebas abiertas:**
- P1 · número: N2 (Google) · hipótesis: sumar al artículo de piletas una respuesta directa arriba y preguntas frecuentes con el título
  de la búsqueda sube su posición en Google · métrica: posición media en Search Console de
  `/blog/piletas-en-buenos-aires-para-pasar-el-dia` (línea base 8,2 con 391 impresiones) · umbral: posición ≤ 7 con
  impresiones ≥ 391; si no baja, se deja · cierre: 2026-12-14 · aplicada el 11/12/2026 (respuesta directa de 53
  palabras arriba y 5 preguntas frecuentes con fuente, commit c01214b4; pasa `quality.test.ts`) · resultado: pendiente
- P2 · número: N5 (acciones por 100) · hipótesis: el botón "Mandar al grupo" (publicado el 11/12) genera compartidos por WhatsApp · métrica: eventos
  `compartir_whatsapp` en GA4 en 7 días (línea base: sin dato) · umbral: ≥ 10 eventos de personas; menos de 3, se
  revisa el lugar del botón · cierre: 2026-12-25 · resultado: SE REPITE una semana más (18/12/2026): dato 6 compartir_whatsapp en GA4 (28 días, no separa antes y después del botón del 11/12) contra línea base sin dato y umbral ≥ 10; entre 3 y 10 se repite; si el 25/12 sigue por debajo de 10, se descarta y se revisa el lugar del botón
- P3 · hipótesis: los lenguajes de edición collage y giro 3D enganchan más que la clásica (dueño, 11/12; rotan en
  partes iguales con `elegirEdicion` de `variedad.mjs`, `look.edicion` en cada pieza de la cola) · métrica: retención
  media y vistas como percentil por red de cada edición, y personas al sitio por pieza (`por-pieza.mjs`) · umbral: la
  que gane por ≥ 15 % con ≥ 8 videos por edición pasa a salir más seguido; la que pierda por ≥ 15 % sale de la rotación
  (se le avisa al dueño antes) · cierre: 2026-12-26 · resultado: pendiente
- P4 (pedida como "P3" el 11/12; el número 3 ya estaba tomado) · número: N3 (personas desde redes) · hipótesis: si cada pieza
  cierra con un motivo concreto para entrar ("Los 5 lugares de Palermo, con mapa y cómo llegar:" en vez de "Más:") y el link
  lleva a la página exacta de lo que promete (barrio o lista por tipo en vez de la ficha del primer lugar), más gente llega
  desde las redes · cambio: `scripts/social/motivo-link.mjs` (aplica a Facebook, descripción de YouTube, Threads, su
  tarjeta y el texto de Instagram "link en la bio"), tests en `src/social/motivo-link.test.ts`, aplicada el 11/12/2026 ·
  métrica: personas desde redes por semana (N3, `context/tablero.md`) y por pieza (`por-pieza.mjs`, GA4 con Argentina) ·
  línea base: 10 por semana (28 días: Facebook 4, Threads 1; `por-pieza.mjs` encontró 2 personas atadas a una pieza) ·
  umbral: ≥ 25 por semana (2,5 veces) y al menos 3 piezas con personas; entre 10 y 25 se repite una semana más y se mira
  qué destino rinde (barrio, tipo o ficha); sin mejora, se deja el motivo y se prueba otro destino · cierre: 2026-12-25 ·
  resultado: SE REPITE una semana más (18/12/2026): N3 11 personas desde redes por semana (tablero 14/12; 28 días: facebook 5, instagram 2, threads 1; desde el 11/12 solo 3 sesiones de redes, ninguna con pieza en la URL) contra línea base 10 y umbral ≥ 25; si el 25/12 no llegó a 25, se deja el motivo y se prueba otro destino
