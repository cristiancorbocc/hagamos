# Eventos de Google Analytics

Se mandan solo en www.chehagamos.com, desde la primera señal de una persona (toque, clic, mouse, rueda, desplazamiento
o tecla) o a los 8 segundos con la página a la vista (08/12/2026; los robots se van en 3 a 5 s y no cuentan). Los navegadores marcados con `?equipo=1` no cargan GA ni el píxel (11/12/2026: con `traffic_type=internal` seguían contando).
Tampoco cuentan el lector de Meta (pantalla 2000×2000, o 412×915 en inglés llegando de Facebook/Threads) ni los links
`utm_source`/`fbclid` que empiezan con "prueba". Ver `docs/AUDITORIA_ANALYTICS.md`. Nunca se manda texto escrito por la persona
(lo que busca), ubicación ni datos personales: solo valores cerrados (ids del catálogo, categorías, opciones de filtros).
Código: src/analytics/analytics.ts (`trackEvent` y los atributos `data-ev` en los links).

**De dónde vino la visita (RED-30, 10/12/2026):** los links de redes llegan con `utm_*` (`/fb/<ruta>`, `/th/<ruta>`,
`/yt/<ruta>`, bios) y el `config` de GA los toma de la dirección al cargar. Las páginas que escriben sus filtros en la
dirección (Lugares, Escapadas, agenda, mapa, Armá tu salida, el test, Buscar) lo hacen con `escribirDireccion`
(`src/router.tsx`), que conserva `utm_*`, `fbclid`, `gclid` y parecidos. Antes los borraban al abrir y esas visitas
llegaban sin campaña ni `utm_content`. Test: `src/test/hidratacion-url.test.tsx`. Página nueva que reescriba la
dirección: siempre con `escribirDireccion`, nunca `history.replaceState` directo.

| Evento | Cuándo | Parámetros | ¿Clave? |
|---|---|---|---|
| `page_view` | cada página (la de entrada la manda el `config` de GA con su URL completa sin `?q=`; las siguientes, el sitio: una sola por página desde el 08/12/2026; desde el 10/12 espera a que la página ponga su título, porque las que se bajan aparte mandaban el de la anterior: máximo 3 s, o al irse o esconder la pestaña) | page_path, page_title | |
| `generate_plans` | pidió planes en Ideas y hubo resultados | audience, ages, duration, budget, setting, results, recycled | sí |
| `no_results` | una búsqueda de planes o de agenda quedó vacía | content_type (plan/agenda) y los filtros | (señal de UX) |
| `save_plan` | guardó un plan, una actividad de la agenda o un lugar ("Mi finde", desde el 04/12/2026) | content_type (plan/event/place), item_id | sí |
| `share` | WhatsApp o Compartir | content_type (plan/event), item_id, label (whatsapp/shared/copied) | sí |
| `ticket_click` | Entradas / Ver en la fuente de una actividad | item_id, label (categoría o fuente) | sí |
| `add_to_calendar` | Agendar una actividad (label: `ics` = calendario del celular, `google` = Google Calendar) | item_id, label | sí |
| `directions_click` | Cómo llegar (lugar o actividad) | content_type (place/event), item_id | sí |
| `agenda_filter` | usó filtros de la agenda (1 por segundo como máximo) | when, free, where, category, search (sí/no), results | |
| `blog_cta` | desde un artículo fue a otra parte del sitio (tipo `arriba`: "Chusmeá más planes para vos" después de la respuesta; `portada` o `salida`: la caja "¿Y ahora qué hacemos?" del final; `post`: un botón propio del artículo) | label (a dónde) | |
| `install_app` | instaló la app | | |
| `contact_click` | "Sumá tu evento" | label | |
| `quiz` | Test "¿Qué plan va con vos?" | content_type (answer, place, next), label (pregunta:respuesta o resultado) | |
| `juego` | Juegos: Famoso por barrio (inicio, ronda_N, fin, video) y el link "Hoy en <barrio>" del Desafío del día | item_id (famoso-por-barrio o desafio-del-dia), label, equipos, preguntas, tiempo; al final, `minutos` reales (09/12/2026) | |
| `desafio_inicio` | Empezó el Desafío del día (09/12/2026) | item_id (desafio-del-dia), fecha | |
| `desafio_fin` | Terminó el Desafío del día | item_id, fecha, aciertos (0 a 5), segundos, racha; nunca las respuestas. Compartir va como `share` con label desafio_whatsapp, desafio_compartir o desafio_copiar | |
| `weather_pick` | Bloque "El plan según el clima" de la portada | content_type (chip, place, guide), item_id (lugar), label (calor, lluvia, lindo, frio) | |
| `explore` | Tarjetas "Explorá Buenos Aires" (portada, Planes, Agenda, Lugares). En la portada, también el contador y "¿Con quién salís?", que desde el 10/12/2026 lleva a Armá tu salida con ese público (PRO-01) | item_id (mapa, recorridos, test, mes; `contador-hoy`…; `salida-pareja`, `salida-amigos`, `salida-grupo`, `salida-chicos`), label (portada, planes, agenda, lugares) | |
| `nav` | Un link del menú (compu y barra del celular, con Buscar, Guardadas y las secciones de Ideas) o del pie (10/12/2026, auditoría PRO-02: decidir el menú con datos) | item_id (sección: `inicio`, `ideas`, `agenda`, `escapadas`, `juegos`, `mapa`, `buscar`, `guardadas`, `ideas/en-casa`…), label (`menu` o `pie`) | |
| `select_content` | Abrió una ficha desde una tarjeta (agenda, lugares, destacado, últimos días, empieza pronto; 07/12/2026) | content_type (event/place), item_id, label (tarjeta, destacado, ultimos_dias, empieza_pronto) | |
| `map_pick` | Link dentro de un pop-up del mapa (/mapa) | item_id (lugar o actividad), type (place o event) | |
| `affiliate_click` | Link de afiliado marcado (Civitatis, 12/12/2026; sale solo con el código cargado en `src/config/afiliados.ts`) | content_type (programa: `civitatis`), item_id (producto: `buenos-aires`, `tigre-barco`, `day-trips-en`), label (página: `de-visita`, `escapada-tigre`, `en-day-trips`). Si un programa no da un clic en 60 días, sale (DECISIONS 11/12) | |
| `salida_toggle` | "+ Sumar a mi salida" (06/12/2026) | content_type (lugar/evento/escapada), item_id | |
| `salida_open` | Abrió el panel "Mi salida" | label (cantidad de paradas) | |
| `vote` | "Voto por esta" en /votar | content_type, item_id | sí |
| `decisor`, `decisor_sumar`, `decisor_otra` | "Elegí por mí": pidió, sumó las dos, pidió otra | label (barrio o cualquiera) | |
| `filter` | Interruptor "Abierto ahora" en /lugares | item_id (abierto_ahora) | |
| `load_more` | "Mostrar más lugares" | label (lugares) | |

## Lo que tiene que hacer el dueño en GA (una vez, 5 minutos)

1. **Marcar eventos clave**: Admin → Visualización de datos → Eventos clave → "Nuevo evento clave" y escribir, uno por uno:
   `ticket_click`, `directions_click`, `add_to_calendar`, `share`, `save_plan`, `generate_plans`.
   (Los eventos aparecen en GA unas horas después de que alguien los dispara por primera vez.)
2. **Dimensiones personalizadas** (para ver qué plan o qué lugar funciona): Admin → Definiciones personalizadas →
   Crear dimensión personalizada, alcance "Evento", con estos parámetros: `item_id`, `content_type`, `label`, `audience`, `when`, `where`.

## Embudo (07/12/2026)

Entra (`session_start`) → abre una ficha (`select_content` o `map_pick`) → acción clave (`directions_click`,
`ticket_click`, `share`). Se lee con un informe de embudo de la API (o Explorar → Embudo en GA), por dispositivo.
Primera lectura (30 días al 07/12): 441 personas entraron; el paso 2 no se medía (las tarjetas no tenían `data-ev`):
se arregló ese día. Próxima lectura con datos: 28/12/2026, junto con la revisión de filtros.

## Contenido del blog (desde el 01/12/2026)

| Evento | Cuándo | Para qué |
|---|---|---|
| `blog_read_50` | llegó a la mitad de una guía | qué guías se leen de verdad (no solo se abren) |
| `blog_read_100` | llegó al final de una guía | ídem, lectura completa |
| `toc_click` | usó el índice “En esta guía” | si el índice sirve |
| `blog_related` | fue a otra guía desde “Seguí leyendo” | si el blog retiene |
| `blog_filter` | eligió un tema del blog | qué temas interesan (también se ve por las visitas a /blog/tema/<tema>) |

Costo cero: no hacen falta dimensiones personalizadas. La página (pagePath) dice qué guía es y los temas de cada guía
están en el repo. El reporte diario (`content/analytics/latest.json`) trae ya cruzado:
- `blogPosts`: por guía, vistas, usuarios, `readHalfPct` y `readEndPct` (% de vistas que llegan a la mitad y al final) y clics.
- `blogTags`: por tema, guías, vistas por guía y % que termina.
- `topicPages`: visitas a cada página de tema.

## Conversiones del dueño (04/12/2026): GA4 y píxel de Meta

Salen además del evento de siempre, con el mismo nombre en GA4 (`gtag('event', …)`) y en Meta (`fbq('trackCustom', …)`).
La regla está en `conversionDe` de `src/analytics/analytics.ts`; el píxel, en `src/analytics/meta.ts` (ID 4028152460655128).

| Conversión | Cuándo | Parámetros |
|---|---|---|
| `compartir_whatsapp` | `share` con un `label` que contiene `whatsapp` (botones de planes, lugares, actividades, guías, test y recorridos; `whatsapp_barra` de la barra fija y `votar_whatsapp` de Mi salida, desde 06/12/2026) | `content_type`, `item_id` |
| `guardar` | `save_plan` (plan, lugar o actividad a Guardadas) | `content_type`, `item_id` |
| `agregar_pantalla_inicio` | `install_app` (aceptó el acceso directo) | — |

El píxel manda además `PageView` en cada cambio de página. Sin coincidencia avanzada ni recolección automática
(`autoConfig` apagado), no se carga en Europa y se apaga con el mismo interruptor que GA (Cómo funciona).

Lo que hace el dueño en las consolas (no se puede desde el código):
- **GA4** → Administrar → Eventos: cuando aparezcan (hasta 24 h), marcar los tres como **eventos clave**.
- **Meta** → Administrador de eventos → píxel 4028152460655128: crear tres **conversiones personalizadas** con
  regla "evento personalizado = compartir_whatsapp / guardar / agregar_pantalla_inicio" y, si se quiere, verificar el
  dominio chehagamos.com en la configuración del negocio.

## Robots que no se miden (08/12/2026)

`esVisitaReal()` no carga Analytics ni el píxel fuera del dominio, con el navegador manejado por un programa, con
Lighthouse/PageSpeed, con el lector de links de Meta (`facebookexternalhit`, `meta-externalagent`, `Facebot`) ni con
pantalla de 2000×2000 (la firma del lector de Meta que abre cada publicación desde sus centros de datos). En
`latest.json`, `channelsArgentina` y `social.byNetworkArgentina` muestran solo a las personas.
