# UX/UI de Che, hagamos

Cómo se ve y cómo se usa www.chehagamos.com. Manda `docs/PRINCIPIOS.md`; esto baja esos principios a reglas,
componentes y controles. Dueño del área: el agente `guardian-ux` (`.claude/agents/guardian-ux.md`). Última
actualización: 06/12/2026.

## Para quién y dónde
- Personas de 18 a 65, locales y turistas, **en el celular** (375–390 px) y muchas en **modo oscuro**. La compu
  (1280–1440 px) se cuida igual, pero se diseña primero para el pulgar.
- La meta de cada pantalla: entender qué hace en **3 segundos** y elegir un plan **sin scrollear** (portada) o en
  **un toque** (filtros).

## Reglas
1. **Marca**: un acento (`--brand` #ff4a1c para fondos y botones, `--accent` para texto naranja con contraste AA en
   claro y oscuro), Archivo 800 en títulos, papel `--paper`. Colores siempre con variables: en oscuro cambian solas.
2. **Tocable**: botones y chips de 44 px o más; nada tocable de menos de 24 px (WCAG 2.5.8, lo controla
   `qa:flujos`).
3. **Filtros**: en una fila que se desliza en el celular; el activo se ve (fondo naranja y ✓ o `aria-pressed`);
   cuántos resultados quedan, a la vista; **"Limpiar filtros" en un toque** cuando hay alguno puesto.
4. **Filtros en la dirección** (`?cuando=`, `?fecha=`, `?gratis=`, `?zona=`, `?barrio=`, `?q=`, `?tipo=`, `?abierto=1`,
   `?rubro=`, `?sello=`, `?ocasion=`) con
   `history.replaceState`: se comparten y sobreviven a entrar a una ficha y volver.
5. **Volver**: "← Volver" con `BackLink` (`src/router.tsx`). Si se llegó desde el sitio, vuelve atrás en el historial
   con los filtros y **el mismo lugar del scroll** (`takeRestoreY`); si se entró directo, va a la lista.
6. **Nunca una pantalla vacía**: decir por qué, ofrecer el próximo día con actividades, "Ver todo"/"Limpiar filtros"
   y **alternativas** ("Para no quedarte sin plan", 4 actividades próximas).
7. **Tarjetas**: siempre una foto real 640×400 (16:10, CLS 0): la exacta del lugar, la sala o la escapada o, si no
   hay, una de **referencia de su categoría** con el pie "Foto ilustrativa" (abajo a la izquierda, chico, al lado del
   ©), **nunca repetida en la misma pantalla** (`useCardImage` + `PhotoScope`); arriba los badges (categoría,
   GRATIS solo si la fuente lo dice, "Con entrada", "Con chicos"); título; **cuándo** en color de acento; dónde
   (sala · barrio). **Cuándo corto y desde hoy** (`formatDayList`): "Todos los lunes de diciembre", "Hasta el jue, 10
   dic", "sáb, 12 dic, dom, 20 dic y 3 fechas más"; nunca días pasados ni tres renglones de fechas. Sin precios ni
   horarios garantizados. Toda la tarjeta lleva a la ficha. Si alguna vez sale la
   placa de marca, lleva el pie **"Sin foto todavía"** arriba a la izquierda, con el mismo estilo que "Foto ilustrativa".
   Acciones de la tarjeta (lugares): Cómo llegar · Guardar · **+ Sumar a mi salida**. **Agenda (07/12/2026)**: una sola
   fila, "+ Sumar a mi salida" como texto y dos íconos de 44 px (mandar por WhatsApp, guardar); la fuente y las
   entradas, en la ficha. Una sola acción principal por bloque; las demás, texto o ícono.
8. **Ficha**: datos clave (días y horarios, dónde, precio según la fuente) y enseguida las acciones, en este orden:
   dos principales, **Entradas** (o Ver fuente oficial) y **Mandar al grupo**; después **Agregar a mi lista** y **Cómo
   llegar**; agendar, compartir y la fuente, dentro de **Más** (22/12/2026, UX-09; dueño: «Si»). Es la única excepción a
   "una sola principal por bloque". En el celular, la **barra fija** `QuickActions` (Mandar al grupo + Cómo llegar) aparece pegada abajo solo
   cuando esos botones no se ven y **las pestañas se esconden mientras tanto** (vuelven al subir); en la compu no existe.
9. **Estados**: hover, foco visible (anillo `--focus`), activo (`scale(0.98)`), deshabilitado, cargando (texto
   "Cargando…", nunca un hueco) y vacío. Movimiento corto (180–220 ms) y apagado con `prefers-reduced-motion`.
10. **Textos de la interfaz**: voseo, verbos que dicen la acción ("Mandar al grupo", "Limpiar filtros"); nunca "app".
11. **Prohibido** (criterio de `impeccable`): etiquetas chicas nuevas arriba de los títulos, barras de color a un
    costado de una caja redondeada, texto con degradé, emojis como íconos, sombras duras sin desenfoque, tarjetas
    dentro de tarjetas.
12. **Listas largas** (y páginas cortas: lo que no suma, afuera): nunca más de 24 tarjetas en el HTML inicial; el resto con "Mostrar más" (de a 24) y un índice
    de links sin fotos para que todo siga enlazado. Filtros con `useTransition` (el chip responde ya).
13. **Mi salida**: el acceso flotante (`.salida-fab`) aparece solo con paradas, a la derecha, arriba de las pestañas y
    arriba de la barra fija cuando está; el panel es un `<dialog>` (hoja desde abajo en el celular) que se baja
    recién al abrirlo. Máximo 5 paradas; a votar van 2 a 4.
14. **Horarios**: solo en la ficha y tal cual la fuente (tabla con días agrupados, link y fecha de lectura, "puede
    cambiar"); el estado "Abierto ahora / Cerrado ahora" se calcula en el navegador. Nunca en tarjetas.
15. **Presupuesto**: JS inicial ≤150 kB, CSS ≤11 kB gzip (`npm run size`). Lighthouse en celular: accesibilidad,
    buenas prácticas y SEO ≥95 (frena), velocidad ≥85 (avisa).

## Componentes (reusar antes de crear)
| Componente | Para qué |
|---|---|
| `PlaceCard`, `EventCard` (en `AgendaPage`), `MissionCard` | Tarjetas de lugar, actividad e idea |
| `CardPhoto`, `PlacePhoto`, `PlanThumb` | Foto con © chico y "Foto ilustrativa" si es de referencia; miniaturas de listas |
| `PhotoScope`, `useCardImage` (`src/photos/referencia.ts`) | Foto exacta o de referencia, sin repetir en la pantalla |
| `BrandPlaca` | Solo red de seguridad si un banco se agotara |
| `EventActions` (`compact` en listas) | Acciones de la actividad en el orden de la regla 8 |
| `QuickActions` | Barra fija del celular en las fichas |
| `SumarASalida`, `MiSalidaAcceso`, `MiSalidaPanel` (`src/salida/`) | "+ Sumar a mi salida", acceso flotante y panel con caminata y votación |
| `ElegiPorMi` | "Elegí por mí": 2 paradas cercanas para hoy (Armá tu salida, /planes y /hoy) |
| `VotarPage` | /votar?p=…: "¿Cuál hacemos?" con "Voto por esta" por WhatsApp |
| `Itinerario` | Paradas en orden con foto chica y minutos a pie (/hoy/<barrio>, /salida-armada) |
| `HoyPorHora` | /agenda/hoy: por hora de inicio, en cartel y mañana; respeta los filtros (25/12/2026) |
| `AgendaPropia` (`PlaceDetailPages.tsx`) | "Lo que viene en <sala>" en la ficha de un lugar (25/12/2026) |
| `HoyPage`, `HoyBarriosLinks` | "Qué hacer hoy en <barrio>" y los links desde /agenda/hoy |
| `HorarioLugar` | Horario confirmado en la ficha (tabla + "Abierto ahora", fuente y fecha) |
| `VolverASalida` | "Tenés una salida armada… Seguir / Empezar otra" en la portada |
| `BackLink` (`router.tsx`) | "← Volver" con filtros y scroll |
| `Breadcrumbs`, `PageHeading` | Migas y h1 con foco al navegar |
| `ScrollRail`, chips `.btn--chip` con `aria-pressed`, `.select-pill`, `.switch-pill` | Filtros |
| `.notice--info` (fondo tinte), `.empty-results` | Avisos y estados vacíos |

## Controles automáticos
| Control | Qué mira | Cuándo | Si falla |
|---|---|---|---|
| `npm run check` | Lint, tipos, tests (incluye `contrast.test.ts`, `volver.test.tsx`, `QuickActions.test.tsx`), build, peso | Cada push (CI) | Frena |
| `npm run qa:visual` | 18 páginas × celular/compu × claro/oscuro: desbordes, consola, axe (contraste y más) | CI y robot 6:00 en producción (`content/guardian/visual.json`) | Frena en CI; avisa en producción |
| `npm run qa:flujos` | 14 recorridos (07/12: hidratación sin rehacer en 9 páginas, /hoy → salida armada → volver a tu salida; 06/12: lugares de a 24 + Abierto ahora, escapadas sin auto, Mi salida → votar): volver con filtros y scroll, sin resultados con alternativas, limpiar filtros, filtro de escapadas, orden de acciones, barra fija (celular y compu), grillas 100% con foto sin repetir, objetivos táctiles | CI y robot 6:00 en producción (`content/guardian/flujos.json`) | Frena en CI; avisa en producción |
| Lighthouse (`lighthouserc.json`) | 6 páginas en celular | Cada push (CI) | Frena bajo 95 en a11y/SEO/buenas prácticas; avisa bajo 85 en velocidad |
| Agente `guardian-ux` | Revisión a ojo de una superficie por día, puntaje /20, arreglos con test | Rutina diaria en la nube, 07:15 | Bitácora `content/ux/bitacora.md` |

Si se suma una página o un flujo nuevo al sitio, se suma a `scripts/qa-visual.mjs` o `scripts/qa-flujos.mjs` en el
mismo cambio.

## Decisiones (lo último arriba)
- 26/12/2026 (dueño: «Hacé las dos»): la portada dice la promesa y lleva el único botón lleno del encabezado, "Armá tu salida"; la
  cuenta regresiva va debajo de "Los 3 de hoy". `/agenda/este-finde` abre con "Nuestros 5 elegidos" (`ElegidosFinde.tsx`): lista de
  texto, sin fotos (los mismos planes están abajo con la suya), con motivo, día y hora, y un salto a la lista completa.
- 23/12/2026 (dueño: «Dale, cambiá el guardián y dejá fija la auditoría mensual»): el guardián **no puntúa páginas: hace
  tareas**. Dos por día de `content/ux/tareas.json` con `scripts/ux-tarea.mjs`, tocando solo lo que está a la vista; cuenta
  toques, pantallas y trabas. Auditoría a fondo el 5 de cada mes (`docs/AUDITORIA_UX_MENSUAL.md`).
- 23/12/2026 (UX-13; dueño: «Dale, arrancá con Lugares en el menú»): menú **Inicio · Ideas · Agenda · Lugares · Escapadas ·
  Juegos**. El Mapa es la segunda vista de Lugares: pestañas Lista y Mapa arriba de las dos páginas (`LugaresTabs`) y
  desplegable en la compu. Sigue en la portada, en el pie y en "Ver en el mapa".
- 22/12/2026 (UX-15; dueño: «Dale, arrancá»): **ninguna ficha de la agenda se queda en repetir el título.** Bloque "Cómo es
  el lugar" (`EventSala`, `src/events/sala.ts`): texto de la sala con fuente (`content/agenda/salas-fichas.json`) o la frase
  de su ficha en Lugares. De la obra no se inventa nada. El barrio sale de la dirección oficial (`barrioPorDireccion.ts`).
- 22/12/2026 (UX-12; dueño: «Dale, arrancá»): **una sola puerta para que te armemos el plan: Armá tu salida.** "Elegí por
  mí" salió de la portada y vive ahí adentro (sigue en /planes y /hoy/<barrio>), con dos atajos: "¿Qué plan va con vos?" y
  "Todas las ideas" (antes "A tu medida", título "Contanos cómo salen"). El test ya no es pestaña de Ideas.
- 26/12/2026 (guardián de UX, a pedido del dueño): **Últimos días** solo con `cierre` confirmado por la fuente y hasta 14 días antes
  ("Cierra hoy", "Hasta el dom, 17 ene"), con título también en el celular; sin contador, rojo ni página propia. **Los elegidos
  del mes** (`ElegidosMes.tsx`): seis en tres grupos, antes de "Lo próximo", sin fotos ni relleno automático.
- 22/12/2026 (UX-16; dueño: «Si»): **páginas más cortas.** Escapadas muestra 12 y "Mostrar más escapadas" suma de a 12 (al
  volver de una ficha siguen abiertas; todas quedan con su link en "Todas las escapadas"). En la portada, hasta 1099 px
  "Esta semana" y "Últimos días" son una sola lista (en la compu siguen como los pidió el dueño el 07 y 08/12) y los
  accesos de "Más formas de buscar" van dentro de "Explorá Buenos Aires".
- 22/12/2026 (UX-14; dueño: «Si»): **el título dice qué es el plan.** Menos de cinco letras se completa con el tipo y la sala
  («22/12» → «Fiesta en La Yerra»), sin destacarlo en la portada; los gritos se bajan aunque sean solo una parte del
  título. Todo en `src/events/titulos.ts`; los datos de la fuente no se tocan.
- 22/12/2026 (UX-10; dueño: «Si»): **nadie se queda sin salida.** La búsqueda sin resultados y la página de error muestran
  "Los 3 de hoy" y barrios (`PlanesDeRescate`); la de error suma un buscador. No decir "más buscados" sin datos que lo digan.
- 22/12/2026 (UX-03; dueño: «Dale, arrancá»): **el buscador perdona errores de tipeo.** `src/search/corregir.ts` cambia solo
  palabras que no existen en el sitio por la más parecida (tipos de plan y barrios primero, después nombres). Siempre dice
  "Mostramos resultados de…" y ofrece buscar lo escrito tal cual. Si corrige una palabra real, se suma a `REALES`.
- 22/12/2026 (auditoría UX, tanda 1; dueño: «Dale, arrancá»): **los planes van antes que el texto.** En Agenda y Lugares
  el resumen va después de la lista (en las páginas de una fecha o de "hoy" sigue arriba: es la respuesta) y el mapa es
  un enlace al lado del conteo. Lo que depende de lo guardado dice "Cargando…" hasta leerlo, nunca "vacío". Las barras
  fijas del celular tienen fondo sólido. El botón se nombra "+ Mi lista" en todos los textos. Lo que corre al abrir cada
  página compara con claves ya calculadas. Lo cuida el recorrido `primera-pantalla` de `qa:flujos`.
- 11/12/2026: páginas de barrio sin planes con fecha nunca quedan sin salida: lugares fijos primero, "Planes cerca de <barrio>" con el barrio y la distancia (≤8 km, en línea recta entre centros) y "Barrios de al lado"; se indexan solo con intro escrita y 2 lugares o más (`src/places/barrios.ts`).
- 11/12/2026 (auditoría PRO-03): **una herramienta para decidir y una lista de guardados.** Decidir = Armá tu salida
  (`/arma-tu-salida`, la más completa y la que usa la portada); Ideas (`/ideas`, 55 vistas, la más vista) y el test
  quedan como atajos que ofrecen "Armá tu salida" con el público ya elegido (`?con=`), y un resultado vacío siempre
  propone algo (Armá tu salida suelta zona y "gratis"; Ideas y Guardadas llevan a Armá tu salida). Guardar = `bookmarks`
  de `hagamos:guest` (actividades, lugares y **escapadas**); "Mi salida" ya no es otra lista: es el panel de las
  guardadas (acceso "Guardadas"), y la salida armada (recorrido, WhatsApp, votación) usa las primeras 5 en el orden de
  la lista. Un solo botón "Guardar" por tarjeta. La clave vieja `hagamos:salida` se migra sola (sin perder nada ni el
  orden, `absorberSalidaVieja`, con test). No hubo URLs que redirigir: ninguna ruta cambió.
- 10/12/2026 (dueño, /buscar): el número de cada sección es lo que se puede ver: 12 tarjetas y "Ver los N" para el
  resto. Filtros de resultados en chips con cantidad (barrio y tipo; "Todos" cuenta con el otro filtro aplicado),
  guardados en la dirección con lista cerrada para que "volver" los conserve.
- 11/12/2026 (auditoría PRO-04, cerrado): el menú en inglés tiene seis pestañas, **Home · What’s on · Places · Walks ·
  Day trips · Guides**, y entra a 320 px. `/en/day-trips`: las escapadas en lista compacta por tiempo en auto (menos de
  1 h, 1 a 2 h, 2 a 4 h), con chips para saltar y sin fotos, como `/en/whats-on`; el nombre queda en castellano
  (`lang="es"`) y lleva a su página en castellano, avisado arriba. En las guías en inglés cada link va a su par en
  inglés (`enLink`, `src/i18n/enLinks.ts`: un solo lugar) y, si no hay, la tarjeta dice "page in Spanish" y el link
  lleva `hrefLang="es"`; los temas no se muestran (abren listas en castellano). "Volver arriba" dice "Back to top".
- 10/12/2026 (auditoría PRO-04): en inglés, el marco solo lleva a lo que existe en inglés. Menú **Home · What’s on ·
  Places · Walks · Guides** (`EN_NAV` en `Layout.tsx`); logo y migas vuelven a `/en`; sin lupa ni Guardadas (están en
  castellano). Pie en dos bloques, "In English" e "In Spanish". Un link de una página en inglés a una en castellano lo
  dice y lleva `hrefLang="es"`. `/en/*` que no existe da el 404 en inglés (`dist/en/404.html`). `/en/whats-on`: la
  semana de la agenda en lista compacta por categoría, con chips para saltar y sin fotos (los títulos quedan como los
  publica la fuente y llevan a su ficha); sin horarios ni precios, "Free" solo si la fuente lo dice. `/en/guides`:
  índice de las guías en inglés. En el celular el menú reparte las columnas solo (`grid-auto-flow: column`).
- 24/12/2026: "¿Salís con chicos?" va en la portada debajo de "Los 3 de hoy" y lleva a `/familia`, que muestra lo del
  finde antes que los planes caseros (`primera-pantalla` de `qa:flujos` cuida la altura en la portada).
- 10/12/2026 (auditoría PRO-01 y PRO-02): "¿Con quién salís?" de la portada son links a Armá tu salida con ese
  público (`salidaConPath`, `src/events/salidaUrl.ts`): planes reales de hoy, no ideas genéricas. El menú no se cambia
  a ciegas: cada link del menú, la cabecera y el pie manda `nav` (`data-ev-id` = sección); se decide el 31/12 con datos.
- 08/12/2026 (dueño): Ideas. Subsecciones **A tu medida · Planes caseros · Planes empresariales · Planes familiares ·
  ¿Qué plan va con vos?** (`src/ideas/secciones.ts`; las rutas no cambian). Las pestañas (`IdeasTabs`) van en TODA
  pantalla de Ideas, también en los resultados de A tu medida y en el resultado del test. Toda tarjeta de idea lleva
  foto: `MissionCard` con `claveDeIdea()` (casa → bancos `ref-casa-*`; afuera → su familia) y las de equipos con la
  foto exacta del primer lugar donde se hacen. Una tarjeta con foto de borde a borde lleva la clase `photo-card`
  (define `--card-px`; sin ella, el margen de la foto se anula y el título queda pegado).
- 08/12/2026 (dueño: "no queda claro que son varias preguntas"): todo flujo de varios pasos muestra **dónde estás y
  cuánto falta** (barra por tramos + "Pregunta N de M"), lo ya elegido como chips para volver a ese paso, "← Anterior"
  y un cambio suave entre pasos (sin animación con movimiento reducido). El foco pasa al paso nuevo. Modelo:
  `QuizPage.tsx`.
- 08/12/2026 (dueño): guías con dos llamados. Uno temprano, "Chusmeá más planes para vos" (→ /ideas), justo después
  de la respuesta directa y antes del índice (primera o segunda pantalla del celular, sin tapar la lectura), y otro al
  final, la caja "¿Y ahora qué hacemos?" (portada + Armá tu salida). Ambos se miden como `blog_cta`.
- 08/12/2026 (dueño: "Juegos tiene que ser una sección y estar en la parte superior"; propuesta de UX): menú y
  barra del celular iguales, seis ítems: Inicio · Ideas · Agenda · Escapadas · Juegos · Mapa. Guardadas pasó a ícono
  (marcador con contador) al lado de la lupa, en compu y celular. Juegos salió de las pestañas de Ideas (una sola
  puerta). Pie en tres columnas sin JS (Planes / Explorá / Che, hagamos) + un párrafo con Privacidad y Términos;
  ningún link se perdió. JS y CSS iniciales siguen al tope: todo lo nuevo resta antes de sumar.
- 07/12/2026 (dueño): secciones con subsecciones = desplegable en el menú de la compu + pestañas con subrayado
  (`IdeasTabs`) arriba de cada página; las pestañas nunca con el estilo de los chips de filtro. Portada: sin banners
  grandes con foto; los accesos van en "Más formas de buscar" (tarjetas con ícono, estilo "¿Con quién salís?").
- 08/12/2026 (dueño: "sale rota, chequeá bien"): nunca reusar clases de layout (`home-city`, etc.) para una sección
  nueva: cada sección con su clase. Ningún cambio visual se da por hecho sin capturas en 375, 768, 1024, 1280 y
  1440 px, claro y oscuro (el encabezado en un solo renglón incluido).
- 08/12/2026 (dueño: "los rectángulos tienen que estar alineados… todo tiene que estar alineado, best in class"):
  regla de alineación. Columnas vecinas y tarjetas de una misma fila comparten filas con `grid-template-rows:
  subgrid` (portada: "Esta semana" y clima; "Explorá"; team building), así título, controles, lista y pie arrancan a
  la misma altura. En cada tarjeta, lo de abajo (etiquetas, "Sumar a mi salida", acciones) va al pie con
  `margin-top: auto`. Mismo margen interno (32 px en la compu) y mismo título en todas las tarjetas. Sin tarjetas
  sueltas en la última fila de una vista previa con "Ver los N". Un texto de vacío ocupa su lugar reservado como caja.
- 07/12/2026 (dueño, tanda 11): texto blanco sobre foto siempre con degradé desde arriba del texto + sombra; diseño
  nuevo de tarjetas y fichas en `src/styles/fichas.css` (app.css está en el límite); fichas a dos columnas ≥1024 px
  (`ficha-grid`/`ficha-caja`); mini mapa = `MiniMapa` (mosaicos propios); datos de un vistazo = `DatosRapidos`.
- 09/12/2026 (dueño, gastronomía: "opciones más robustas con ciertos filtros"): en /lugares, "Comer y beber" pone el
  rubro a la vista (chips) y barrio (por zona, con cantidad), sello y ocasión en "Filtros · n"; no se ofrece ninguna
  opción que deje la lista vacía, y el vacío tiene "Ver todo para comer y beber". La tarjeta lleva un solo sello (el
  más pesado, insignia con borde) y la ficha, los sellos con link a su lista.
- 07/12/2026 (dueño, patrón único de filtros): toda página con filtros usa `FiltrosPanel` ("Filtros · n"): a la vista
  solo el qué, el cuándo y un interruptor; el resto en el panel. Cada cambio manda `filtro` con `useMedirFiltros`.
- 07/12/2026 (dueño, "en desktop hay un campo vacío blanco"): toda sección nueva de la portada se mira en compu a
  1100, 1440 y 1547 px; en la grilla de dos columnas una sección sola va a ancho completo, y una lista de 4 va de a 2
  (nunca 3 + 1 huérfano).
- 07/12/2026 (dueño, 8.ª tanda): fotos en grande con `<dialog>` nativo, nunca un visor de terceros; los filtros
  de una pantalla que se comparte van en el link con valores de lista cerrada; preguntas frecuentes: dos a la vista.
 los textos largos de fuentes van plegados en `<details>`; las sugerencias de
  búsqueda son chips que completan el campo (nunca navegan solas); un mismo plan no aparece dos veces en una pantalla.
- 15/12/2026 (dueño): "Planes a menos de 2 km" vive en el Mapa (sale de la portada): sección debajo del mapa con
  "Ver planes cerca"; "Cerca mío" y ese botón piden la ubicación una sola vez y arman la misma lista (`CercaLista`).
- 07/12/2026 (dueño, 6.ª tanda): el mapa es un solo patrón: puntos agrupados, hoja abajo al tocar (React, nunca
  HTML crudo de Leaflet), lista "En esta parte del mapa" sincronizada y filtros plegados detrás de "Filtros · n". La
  ubicación ("Cerca mío") se pide solo al tocar y nunca se guarda. Movimiento solo con `prefers-reduced-motion:
  no-preference`. El destacado de la agenda usa solo foto propia de la sala, nunca ilustrativa.
- 07/12/2026 (dueño, 5.ª tanda): un gesto, una acción (no se desliza para guardar porque las filas ya se deslizan);
  lo que depende de la hora o del dispositivo ("Abierto ahora", "Seguir donde estabas", recientes) se calcula en el
  navegador con `useSyncExternalStore` y no está en el HTML pre-armado (sin desfase al hidratar); una franja `.band`
  por página para los filtros.
- 07/12/2026 (dueño, "páginas no tan largas, valorar el espacio"): ninguna lista termina en una pared. En el celular,
  tarjetas horizontales (lugares, escapadas, blog), filas deslizables (agenda, mes, guías de la portada), índices de
  links al pie en dos filas que se deslizan y listas largas plegadas en `<details>`. Naranja solo en acciones y estados
  activos. Filtro Tarde/Noche, Guardar con Deshacer, búsquedas recientes, volver arriba y clima sin parpadeo.
- 07/12/2026 (dueño, "Aprobado todo", 3.ª tanda): en el celular la portada no muestra la imagen del chat (ni la baja);
  en la agenda los días quedan pegados arriba al bajar y cada categoría es una fila que se desliza (84 % de ancho,
  con imán); "Explorá" en fila; ficha de lugar con datos rápidos (entrada, horario, con chicos) y acciones antes del
  texto largo; /buscar con miniaturas (lugares y agenda); clima: "puede llover más tarde (71 %)" si ahora no llueve.
  CSS: las nueve definiciones de "¿Con quién salís?" quedaron en una.
- 07/12/2026 (dueño, "todo aprobado"): fechas cortas desde hoy; tarjeta de agenda compacta (íconos, fuente en la
  ficha); portada con los planes de la semana justo después de "¿Con quién salís?" (2×2 en el celular), fechas en una
  fila y "Elegí por mí" sin repetir con quién; pestañas escondidas con la barra fija; un solo buscador en la agenda;
  la pestaña "Planes" pasa a llamarse **"Ideas"**.
- 07/12/2026 (dueño: "avancemos"): /hoy/<barrio> con franjas, /salida-armada para pasar por WhatsApp, horario
  confirmado en la ficha, "Volver a tu salida" en la portada e hidratación (`qa:flujos` revisa que no se rehaga).
- 06/12/2026 (noche, dueño): segunda ola. /lugares de a 24 (TBT), Mi salida + votar por WhatsApp sin backend,
  Elegí por mí, "Abierto ahora" (solo horarios confirmados y calles), "Sin auto" en escapadas, pie de las placas.
- 06/12/2026: 100% de tarjetas y fichas con foto real (dueño): exacta o de referencia por categoría sin repetir en
  la pantalla; 68 fotos nuevas en 5 bancos `ref-*`; "Foto ilustrativa" pasa a un pie discreto abajo.
- 06/12/2026: barra fija del celular en las fichas (dueño: "Sí, agregala"). Se mide aparte en GA4
  (`share` con `label=whatsapp_barra`, `directions_click` con `label=barra`).
- 06/12/2026: auditoría inicial 16/20; volver con filtros y scroll, estados vacíos con alternativas, orden de acciones
  de la ficha, `--surface-muted` en oscuro. Pendiente del dueño: la etiqueta chica arriba del título de la portada.

- 15/12/2026: "Mi lista" (dueño). Sumar un plan es siempre "+ Mi lista" (con texto, nunca solo un ícono) en tarjeta y ficha; la lista se explica la primera vez y en el panel, y se manda entera por WhatsApp agrupada por fecha con el link de cada ficha. Resumen al pasar el mouse: solo con mouse, 2 oraciones como mucho, nunca en el HTML prerenderizado.

- 27/12/2026 (evolución): la ficha de una actividad trae "Armá la noche/la tarde con este plan" (`ArmaLaNoche`) y reemplaza a "Combinar con algo cerca" cuando hay con qué; el puntaje es `Opinar` (cinco botones de 44 px o más, comentario opcional); Mi lista abre con "Para tener en cuenta". `/nos-queda-bien` y `/mis-dias` van en el pie, no en el menú.
- 27/12/2026 (dueño: "Avanza con todo"): en "Hoy" y "Este finde", una línea y los planes primero; el texto largo va después de la lista.
  Los bloques que dependen de la hora o del clima no se dibujan vacíos. Un ícono suelto lleva su palabra ("Mandar", "Cómo llegar").
  La ficha no repite en los datos lo que ya dicen las etiquetas. El filtro de barrio vale para cualquier tipo de lugar.
