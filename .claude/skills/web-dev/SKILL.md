---
name: web-dev
description: Use when changing the code of www.chehagamos.com (Che, hagamos) — pages, routes, components, filters, data files, prerender or styles. Maps the architecture (custom router, SSR prerender, data modules, photo picker, filters) so you go straight to the right file. For visual rules see hagamos-ux-ui; for budgets and dependencies see hagamos-engineering; for checks see hagamos-qa.
---

# web-dev — arquitectura de chehagamos.com

Sitio estático: React 19 + Vite + TypeScript strict, prerenderizado. Sin backend. Todo dato vive en el repo.

## Flujo de una página

1. `src/main.tsx` precarga la ruta (`preloadRoute.ts`) y **hidrata** con `hydrateRoot` (si no coincide, rehace y marca `data-hidratacion`); `src/entry-server.tsx` renderiza en el build (SSR).
   Estado que arranca de la dirección (`?con=`, `?q=`, `?tipo=`, `?cuando=`, `?r=`, `?zona=`): con `useEstadoDeLaDireccion`
   (`src/router.tsx`), nunca leyendo `window.location.search` en un `useState` (10/12/2026, auditoría PRO-06): el HTML
   pre-armado no tiene "?…" y React no corrige los atributos al hidratar (el link abría con otro chip marcado) o tira el
   HTML y arma la página de cero (`recuperada`). Lo que se recalcula del link en cada dibujo: `useDireccionLeida`. Hasta
   que `leida` (tercer valor) es true, no escribir la dirección ni medir (`useMedirFiltros(…, leida)`). Lo usan Armá tu
   salida, Buscar, Lugares, Escapadas, Agenda, el test y el mapa. Tests: `src/test/hidratacion-url.test.tsx`; en el build,
   el recorrido `hidratacion` de `qa-flujos.mjs` abre links con filtros. Escribir la dirección siempre con
   `escribirDireccion` (conserva `utm_*`/`fbclid` para GA, RED-30), nunca `history.replaceState` directo.
2. `scripts/prerender.mjs` recorre todas las rutas → `dist/<ruta>/index.html` con `<title>`, meta, JSON-LD
   (`src/seo/`), más `sitemap.xml`, `llms.txt`, `llms-full.txt` y `/api/*.json`.
3. Router propio, sin librerías: `src/router.tsx` (`matchRoute(path)` → `{ name, ... }`, `Link`, `useRouter`).
   Toda página nueva usa `PageHeading`: pone el título y deja `data-titulo` en `<html>`, y la página vista de GA espera
   esa marca (`conTituloDe` en `ConsentBar.tsx`, 10/12/2026). Sin ella, la vista sale a los 3 s y quizás con el
   título de la página anterior.
   `src/App.tsx` hace el `switch` por `route.name`. Ruta nueva = caso en `matchRoute` + caso en `App.tsx` +
   la ruta en el prerender + test.
4. Páginas grandes se cargan aparte con `lazy()` (Lugares, Blog, EN, Mapa…). En SSR se usan `ssrComponents`.
   Presupuesto: JS inicial ≤150 kB, CSS ≤11 kB gzip (`scripts/check-size.mjs`).

## Módulos de datos

| Módulo | Qué | Claves |
|---|---|---|
| `src/events/agenda.ts` | Agenda | `AGENDA_EVENTS`, `vigente` (¿tiene página hoy? usarla en todo link a una actividad o categoría), `filterEvents(events, when, today)`, `highlights`, `formatDates`, `agendaPath`, `parseWhen` (`?cuando=`, `?fecha=AAAA-MM-DD`) |
| `src/events/fechas.ts`, `month.ts` | Fechas especiales y páginas por mes | `fechasCercanas`, `monthPath` |
| `src/events/importer.ts` | Fecha de hoy en BA | `todayInBuenosAires`, `addDays` |
| `src/places/places.ts` | Lugares | `PLACES`, `PlaceKind`, `VOLATILE_KINDS` (se re-verifican seguido) |
| `src/places/details.ts` | Texto por lugar y por barrio | about, tip, source; `BARRIO_INTROS` crea `/barrios/<slug>` |
| `src/places/coords.ts`, `photos.ts`, `count.ts` | Coordenadas, fotos generadas, `PLACES_COUNT` | `count.ts` lo regenera el script de fotos |
| `src/escapadas/escapadas.ts` | Escapadas ≤4 h | km/min calculados |
| `src/blog/articulos/*.ts` | Guías | pasan `src/blog/quality.test.ts` |
| `src/family`, `src/visit`, `src/weather` | Familia por edad, "de visita", clima | — |
| `src/storage/` | "Guardadas" y "Mi finde" en localStorage | nunca datos personales |
| `src/salida/` | "Mi salida" (5 paradas, `hagamos:salida`), /votar y /salida-armada sin backend, "Elegí por mí" | `toggleStop`, `addStops`, `encodeVoto`/`decodeVoto`, `salidaArmadaPath`, `resolveStop`, `legs`, `decidir` (`hasta` = ventana de la franja) |
| `src/hoy/` | /hoy/<barrio> (barrios con 6+ lugares) e imágenes para compartir | `HOY_BARRIOS`, `hoyEn`, `hoyFaq`, `hoyOgFiles` |
| `src/places/horarios.ts` | Horarios confirmados (ficha, JSON-LD, /api, llms.txt, "Abierto ahora", decisor) | `PLACE_HOURS`, `abiertoAhora`, `horarioDe`, `horarioFilas`, `openingHoursLd`, `esFeriado` |
| `src/places/horarios.ts` | "Abierto ahora": solo horarios confirmados con fuente y calles | `abiertoAhora`, `PLACE_HOURS`, `PASEO_CALLEJERO` |
| `src/juegos/` | Juegos (lanzados 08/12/2026: sección propia del menú, indexables, tarjeta en Beta): Famoso por barrio | `FAMOSOS` (fuentes en `context/famosos-150.md`), motor puro con semilla en `famosoPorBarrio.ts` (`armarPlan`, `puntajes`, `avanzar`, `retomar`); página `FamosoPorBarrioPage.tsx`, partida en `hagamos:juego:famoso`; música de fondo `musica.ts` (`useMusica`: lo-fi y funk alternadas, arranca con un toque, se apaga en pausa/podio, `hagamos:juego:musica`; en tests `usarFabrica`) |
| `src/domain/` | Tipos, etiquetas (`AUDIENCE_LABEL`) y recomendador determinístico | `SURPRISE_PREFERENCES` |

## Filtros

- **Agenda** (`AgendaPage.tsx`): cuándo (`AgendaFilter` = today / weekend / week / all, o un día puntual), categoría,
  gratis, zona y barrio. Las páginas temáticas (`/agenda/gratis`, `/agenda/este-finde`, `/agenda/<fecha-especial>`)
  son "landings" que arrancan con un filtro fijo. El estado vive en la URL (links compartibles, botón Atrás).
- **Lugares** (`PlacesPage.tsx`): por zona, tipo (`PlaceKind`) y "Abierto ahora"; en "Comer y beber" (`?tipo=comer`, toda la gastronomía con bares incluidos), rubro a la vista y barrio, sello y ocasión en el panel (`src/places/gastronomia.ts`: `RUBROS`, `SELLOS`, `SELLOS_DE`, `pasaGastro`; `?rubro=`, `?barrio=`, `?sello=`, `?ocasion=`); 24 tarjetas iniciales y "Mostrar más" (`PAGE_SIZE`, `shareBudget`), índice liviano de todas las fichas; fichas en `PlaceDetailPages.tsx`.
- **Búsqueda** (`SearchPage.tsx`): sobre agenda + lugares + guías. El texto de la persona nunca va a Analytics.
- Barra de filtros con test: `src/components/filterBar.test.tsx`.

## Componentes clave (`src/components/`)

`Layout` (cabecera/pie: `NAV` = Inicio · Ideas · Agenda · Escapadas · Juegos · Mapa, igual en compu y barra del celular; Guardadas es ícono al lado de la lupa; pie en 3 columnas desde `FOOTER`), `PlaceCard`, `CardPhoto` (foto o placa), `BrandPlaca` (placa de marca sin foto),
`ExploreTiles`, `ScrollRail`, `SaveToggle`/`BookmarkToggle`, `ShareButton`/`WhatsAppButton`, `CalendarSubscribe`,
`Breadcrumbs`, `PageHeading`, `ConsentBar`, `ErrorBoundary`, `ToastRegion`, `MissionCard` (idea con foto),
`IdeasTabs` (pestañas de Ideas: van en toda pantalla de Ideas; nombres en `src/ideas/secciones.ts`).

Presupuesto: JS de entrada en 149,6 de 150 kB (08/12/2026): todo lo nuevo que no se usa en la primera pantalla va
con `lazy()` o en el trozo de su página.

## Fotos

- `src/photos/eventPhoto.ts`: elige foto por evento/lugar sin repetir en todo el sitio (test `eventPhoto.test.ts`).
- `src/photos/referencia.ts` + `PhotoScope`/`useCardImage`: foto de referencia por categoría sin repetir en la
  pantalla; `claveDeIdea()` da la clave de una idea (casa → bancos `ref-casa-*`). Toda tarjeta con foto lleva la clase
  `photo-card` (define `--card-px`, sin ella la foto pierde los márgenes).
- Sin foto (solo si se agota un banco) → placa de marca (`placaTone`, `placaVariant` en `src/photos/placa.ts`), nunca un hueco.
- Fotos nuevas solo con `scripts/place-photos.mjs` / `photo-pool.mjs` (pasan por `scripts/lib/media-safety.mjs`).

## Estilos

- CSS global `src/styles/app.css` (+ algunos `*.css` por página). Variables de marca y modo oscuro con
  `prefers-color-scheme`. Revisar siempre celular 390×844 y oscuro.

## Seguridad

- Cabeceras en `src/seo/meta.ts` y `functions/_middleware.ts`. Nada de `dangerouslySetInnerHTML` ni
  `'unsafe-inline'`. Entradas de URL siempre validadas (ver `parseWhen`).

## Antes de terminar

`npm run check`. Si cambió lo visible: `npm run qa:visual` o capturas en celular y compu, claro y oscuro.
Actualizá esta skill si cambia la arquitectura.
