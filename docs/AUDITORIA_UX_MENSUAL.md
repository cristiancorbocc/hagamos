# Auditoría mensual de UX/UI: cómo se hace

Día 5 de cada mes, 17:00 (dueño, 23/12/2026: «dejá fija la auditoría mensual»). Modelo: `docs/AUDITORIA_UX_2026-12-22.md`.
La pregunta es una sola: **¿qué le cuesta a una persona que entra por primera vez?** No es revisar que nada esté roto
(eso lo hacen los robots todos los días).

## Reglas
- **No cambia código del sitio.** Mira, mide, escribe y reparte.
- Cada hallazgo lleva una **evidencia medida** (toques, segundos, cuántas fichas, cuántas personas) y se comprueba dos
  veces. Sin evidencia no entra. Mejor 8 firmes que 20 dudosos.
- Se recorre **el sitio publicado** (`QA_BASE=https://www.chehagamos.com`) con Analytics bloqueado, en celular (320, 375) y
  compu (1440), claro y oscuro. Si el entorno no abre el sitio, se usa `npm run build` y se dice arriba del informe.
- No copiar la nota ni las conclusiones del guardián: leer su bitácora recién al final, para comparar.
- No volver a proponer lo que el dueño ya descartó (`DECISIONS.md`, "Decisiones" de `docs/UX_UI.md`).

## Pasos
1. Leer `docs/PRINCIPIOS.md`, `docs/UX_UI.md` y la auditoría anterior. **Primero, controlar lo anterior:** cada hallazgo
   hecho, ¿sigue bien en el sitio?
2. Hacer **todas** las tareas de `content/ux/tareas.json` con `scripts/ux-tarea.mjs`, eligiendo cada toque solo por lo que se
   ve, más tres tareas nuevas inventadas para ese mes. Comparar con `ultima` y `antes`.
3. Medir lo que los controles diarios no miran: cuánto tarda en responder al tocar (tareas largas del navegador, con
   `--lento`), largo de cada página en pantallas, textos cortados o fuera de su tarjeta a 320 px, títulos que no dicen qué
   es el plan, cuántas fichas no alcanzan para decidir.
4. Datos de uso, si hay: `context/growth-snapshot.md` y los reportes del repo. Con menos de 30 personas en una fila, decir
   que es un indicio y no una prueba.
5. Comparar una tarea con dos sitios que la gente ya usa para salir y anotar qué hacen mejor (sin copiar textos ni imágenes).
6. Escribir `docs/AUDITORIA_UX_<AAAA-MM-DD>.md` con la misma forma que el modelo: nota /20 y por qué cambió, y cada
   hallazgo con **Qué pasa, Evidencia, Arreglo, Dónde, esfuerzo** y **Quién**:
   - **lo hace el guardián**: arreglos chicos que no cambian cómo se navega ni textos principales;
   - **👤 el dueño decide**: menú, portada, lo que saca o agrega secciones, o cambia mucho cómo se ve.
7. Sumar a `content/ux/tareas.json` las tareas nuevas que valgan la pena.
8. En `ESTADO.md`, una línea 👤 con la nota, los tres hallazgos más importantes en palabras simples y la pregunta de por cuál
   empezar. Sin repetir pendientes que ya estén. Bitácora corta arriba de `content/ux/bitacora.md`.
9. `npm run check` en verde, commit en español y `git push origin HEAD:main`.
