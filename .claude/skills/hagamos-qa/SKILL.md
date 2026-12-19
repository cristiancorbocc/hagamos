---
name: hagamos-qa
description: Use when validating Che, hagamos before shipping: tests, visual review on phone and desktop in light and dark mode, accessibility, Lighthouse, production checks.
---

# Che, hagamos: QA

Navegador para agentes (dueño, 11/12/2026): **Playwright CLI** con su skill `playwright-cli` (gasta ~4 veces menos
tokens que el viejo MCP, que se sacó). En la PC del dueño está instalado (`playwright-cli`, 0.1.25, usa Chrome); en la
nube, `npx -y @playwright/cli@0.1.25 <comando>`. Para mirar el sitio a mano, el navegador integrado de la app.

## Antes de dar algo por terminado
1. `npm run check` en verde.
2. `npm run qa:visual` en verde: 16 páginas × celular (375 px) y compu × claro y oscuro. Falla con desbordes, errores
   de consola y problemas graves de axe (contraste, foco, nombres). Si sumaste una plantilla, agregala a la lista.
2b. `npm run qa:flujos` en verde: los recorridos de UX en el celular (volver con filtros y scroll, sin resultados con
   alternativas, limpiar filtros, filtro de escapadas, orden de acciones de la ficha, barra fija y objetivos
   táctiles). Si sumaste un flujo, agregalo a `scripts/qa-flujos.mjs`. Detalle en `docs/UX_UI.md`.
3. **Mirar** las capturas de `qa-capturas/celular-oscuro/` y `celular-claro/` de lo que cambiaste: el robot no ve lo
   feo (alineación, jerarquía, aire). El dueño usa modo oscuro en el celular.
4. SEO/GEO en el HTML de `dist/`: `<title>`, descripción, canonical, `lang`, hreflang, JSON-LD (tipos correctos),
   texto visible prerenderizado, sitemap y llms.txt.
5. Después del deploy: la URL da 200, sin errores de consola, y una mirada en celular oscuro en producción.
   Toda visita de Claude a producción en un navegador entra primero con la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`) (marca el navegador como del
   equipo: desde el 11/12 no se cargan ni GA ni el píxel). Nunca `?v=`, `?c=` ni `?fbclid=` inventados (dueño, 08/12/2026).

## Ortografía (`npm run ortografia`, parte del check)
Revisa todo el texto visible en español de `dist/` con el diccionario de español de cspell. Una palabra en minúscula
que no está en el diccionario frena; los nombres propios solo avisan. Cómo se arregla:
- errata nuestra → se corrige el texto;
- errata que viene de la agenda importada (`content/events.json`) → se suma a `ERRATAS` en `src/events/importer.ts`
  (se corrige sola en cada importación; no editar events.json a mano);
- palabra bien escrita (voseo, comida, préstamo del inglés, hashtag) → se suma a `.cspell/palabras.txt`.
Nunca sumar una errata a `palabras.txt` para que pase.

## Datos estructurados (`npm run jsonld`, parte del check)
Lee el JSON-LD de todas las páginas de `dist/` y aplica las reglas de Google por tipo (Event con name, startDate y
location; BreadcrumbList con posiciones y item; FAQPage con respuestas; artículos con fecha, imagen y autor), más
URLs absolutas a https://www.chehagamos.com, fechas ISO y nada vacío. Si falla, se arregla el generador en
`src/seo/meta.ts`, nunca el control.

## Entorno de los tests (12/12/2026, ING-08)
Por defecto los tests corren en `node` (la suite bajó de ~200 s a ~140 s). Un test que renderiza componentes o usa
`document`/`window`/`localStorage` lleva `// @vitest-environment jsdom` en la línea 1; sin eso falla con
"document is not defined".

## Lighthouse (CI)
SEO, accesibilidad y buenas prácticas ≥95 (falla); velocidad ≥85 (avisa). Si baja la velocidad: LCP (foto principal
con prioridad), JS sin usar, imágenes.

## Juegos (/juegos)
Antes de lanzar o cambiar un juego (dueño, 08/12/2026: "que esté perfecto para salir"):
`JUEGOS_QA=todas npx vitest run src/juegos src/pages/juegos` (sorteo con 27 combinaciones × 300 semillas, partidas
seguidas con memoria, robot de 135 partidas por la pantalla) y una partida completa por cada combinación de 2/3/4
equipos × 30/60/90 s en navegador real con tamaño de celular, más tablet y oscuro. `JUEGOS_QA_LOG=<archivo>` guarda
los podios para medir si algún equipo tiene ventaja por el orden.

## Reportar
Qué se probó, con qué comando y el resultado real. Nunca afirmar algo que no se corrió.
