# Ahorro de cupo en las rutinas (dueño, 14/12/2026)

Lo cumplen todas las rutinas de la nube y sus subagentes, en cada corrida. La meta es la misma calidad o mejor, con
menos cupo: el cupo de 5 h lo comparten las 10 rutinas y las charlas con el dueño. Se ahorra en lo que no suma
(relecturas, salidas largas, trabajo repetido), nunca en la calidad. Si hacerlo bien pide leer más, se lee.

1. **No releer:** `CLAUDE.md` ya viene cargado, así que no se vuelve a leer. De `ESTADO.md`, `docs/AGENTES.md`,
   bitácoras y `content/learnings-log.md` se lee solo lo último (`head -60` o la sección del día), nunca el archivo
   entero. Para buscar en archivos grandes: `grep -n` y después el tramo justo.
2. **Cortar temprano:** primero se mira si hay trabajo (parte, bitácora de ayer, `git log --oneline -8`). Si no hay
   nada, se anota una línea en la bitácora y se termina. No se inventa trabajo para llenar la corrida.
   Excepción: para el curador de la agenda, el barrido de salas y ticketeras es trabajo de todos los días y nunca
   cuenta como "no hay nada" (dueño, 08/12: "Ticketeras y salas, enteras en cada corrida"). Si hay que ahorrar,
   se acorta la re-verificación, no el barrido (16/12/2026).
3. **Salidas cortas:** `npm run check > /tmp/check.log 2>&1; echo $?; grep -E "error|FAIL|×" /tmp/check.log | head -20`.
   Tests sueltos con `--reporter=dot 2>&1 | tail -5`. JSON grandes con `node -e` y los campos justos, nunca `cat`.
4. **Un solo `npm run check`, al final** (y un reintento si falla). Mientras se trabaja, solo los tests del área tocada.
5. **Imágenes con medida:** son lo más caro. Una hoja de cuadros (`scripts/social/sheet.mjs`) por pieza revisada,
   nunca cuadros sueltos; capturas solo de lo que cambió.
6. **Web con orden:** primero las fuentes de `content/fuentes-curaduria.json`. En páginas con JavaScript va
   `scripts/firecrawl-scrape.mjs` antes que WebFetch. No se repite una búsqueda que ya volvió vacía.
7. **Subagentes con el modelo justo:** solo para una tarea grande y separable. Haiku para leer y contar, Sonnet para
   hacer. Nunca dos sobre la misma tarea, y mientras uno trabaja no se hace su trabajo en paralelo.
8. **Sin esperas activas:** nada de `sleep` + `gh api` en bucle. Un solo chequeo al final.
