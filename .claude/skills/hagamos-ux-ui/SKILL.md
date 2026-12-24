---
name: hagamos-ux-ui
description: Use when designing or changing what visitors see on chehagamos.com: layout, components, chips and filters, cards, maps, menus, responsive behavior, dark mode, interaction states.
---

# Che, hagamos: UX/UI

Sistema completo (reglas, componentes, controles y decisiones): `docs/UX_UI.md`. Dueño del área: agente
`guardian-ux` (rutina diaria 07:15). Controles: `npm run qa:visual` y `npm run qa:flujos`.

## Principios
- Celular primero (375 px) y con modo oscuro: es como lo usa el dueño y la mayoría.
- El plan a la vista: filtros en una fila que se desliza en el celular (`.quick-audience.chip-row`), listas de links que envuelven.
- Un acento: naranja `--brand` para fondos y botones; texto naranja siempre con `--accent` (contraste AA en claro y oscuro).
- Botones de al menos 44 px de alto para tocar. Menús que se abren en el flujo (no flotando fuera de la pantalla).
- Números que dan confianza (contadores), siempre con su link.
- Nada de "app" en los textos.
- Redes (06/12/2026): en el pie, una fila de botones (ícono + nombre, ≥44 px; grilla de 5 en el celular), el usuario
  de cada red en el botón (`title`), no en el título: Instagram es @chehagamos.ba desde el 24/12/2026. Una red nueva se suma solo en `SOCIAL_PROFILES` (`src/config/site.ts`) y su
  ícono en `SocialIcon` (Layout.tsx): sale sola en el pie y en `sameAs`.
- Filtros siempre en la URL (`replaceState`) y "← Volver" con `BackLink` (`src/router.tsx`): la persona vuelve a la
  lista con sus filtros y al mismo lugar del scroll (06/12/2026).
- Flujos de varios pasos (test, armado): barra por tramos + "Paso N de M", lo elegido como chips para volver,
  "← Anterior" y foco al paso nuevo (modelo `QuizPage.tsx`; dueño, 08/12/2026).
- Guías: dos llamados al resto del sitio, uno temprano después de la respuesta directa y otro al final (08/12/2026).
- Menú (23/12/2026, UX-13): seis ítems iguales en compu y barra del celular (Inicio · Ideas · Agenda · Lugares ·
  Escapadas · Juegos); el Mapa es la segunda vista de Lugares (`LugaresTabs`); Guardadas como ícono con contador al lado de la lupa. Una sección nueva no entra sin sacar o agrupar otra.
  Pie: tres columnas (Planes / Explorá / Che, hagamos) en `FOOTER` (Layout.tsx) + un párrafo legal. Detalle en `docs/UX_UI.md`.
- Nunca una pantalla vacía: sin resultados, decir por qué, "Limpiar filtros" en un toque y planes alternativos.
- Ficha: acciones apenas después de los datos clave, en orden Mandar al grupo → Cómo llegar → Fuente oficial. En el
  celular, `QuickActions` (barra fija arriba de las pestañas) cuando esos botones no se ven (dueño, 06/12/2026).

## Componentes que ya existen (reusar antes de crear)
`PlaceCard` (con `priority`), `CardPhoto`, `Breadcrumbs` (`en` para inglés), `PageHeading`, chips `.btn--chip` con
`aria-pressed`, `MissionCard` e `IdeasTabs`, `.card-list`, `.detail-section`, FAQ (`dl.faq`), `EventActions` (Agendar con menú).

## Revisión
`npm run qa:visual` y mirar las capturas. Si algo se ve mal en un tamaño, arreglarlo en el CSS del componente, no con
excepciones por página. Presupuesto de CSS de entrada: 11 kB gzip (lleno al 08/12/2026: lo nuevo va a `fichas.css` o al CSS de su página).

## Skills externos útiles
Si están instalados: el plugin `frontend-design` (dirección visual) y el plugin Design de Anthropic (`design-critique`,
`accessibility-review`, `ux-copy`) para revisar una pantalla antes de cerrarla.
