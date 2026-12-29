# Eventos de Google Analytics

Se mandan solo en www.chehagamos.com, desde la primera señal de una persona (toque, clic, mouse, rueda, desplazamiento
o tecla) o a los 8 segundos con la página a la vista (08/12/2026; los robots se van en 3 a 5 s y no cuentan). Los navegadores marcados con la marca de equipo (`esEquipo`, `src/analytics/analytics.ts`) no cargan GA ni el píxel (11/12/2026: con `traffic_type=internal` seguían contando).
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
| `share` | Cualquier compartir: WhatsApp, "Mandar al grupo", copiar link, hoja del celular o red del menú Compartir (12/12/2026: todos con UTM, ver "Compartir con UTM") | content_type (plan, event, place, escapada, escapada_avion, post, recorrido, salida, hoy, map, list, finde, fecha, juego, albus), item_id, label (canal: `whatsapp`, `whatsapp_barra`, `whatsapp_mapa`, `whatsapp_lista`, `salida_whatsapp`, `votar_whatsapp`, `nativo`, `facebook`, `threads`, `telegram`, `x`; juegos: `desafio_compartir`, `desafio_copiar`, `whatsapp-resultado`, `whatsapp-albus`) | sí |
| `mejorar_ficha` | Formulario "¿Es tu lugar? Mejorar mi ficha" en una ficha de comer y beber: lo abrió, lo mandó o falló (16/12/2026) | content_type (place), item_id, label (`abrir`, `enviado`, `error_<código>`; `mail` mientras el formulario está apagado). Nunca datos de la persona | |
| `publica_evento` | Formulario "Publicá tu evento gratis" (/publica-tu-evento): lo mandó o falló (17/12/2026) | content_type (form), label (`enviado`, `error_<código>`). Nunca datos de la persona | |
| `destacado_pedido` | Al mandar el formulario de evento con "Quiero destacarlo" tildado (20/12/2026) | content_type (form). Nunca datos de la persona ni montos | |
| `ticket_click` | Entradas / Ver en la fuente de una actividad | item_id, label (categoría o fuente) | sí |
| `add_to_calendar` | Agendar una actividad (label: `ics` = calendario del celular, `google` = Google Calendar) | item_id, label | sí |
| `directions_click` | Cómo llegar (lugar o actividad) | content_type (place/event), item_id | sí |
| `filtro` | Cambió un filtro en agenda, lugares, mapa o escapadas (1 por segundo como máximo; no cuenta la carga ni los filtros del link). Reemplaza desde el 07/12/2026 a `agenda_filter` (ya no se manda) y desde el 12/12/2026 a `filter` | content_type (agenda, lugares, mapa, escapadas), item_id (si fue un botón suelto: `abierto_ahora`, `seguir_donde_estabas`, `cerca_mio`, `barrio`…), when, momento, where, category, tipo, free, abierto, search (sí/no), results | |
| `blog_cta` | desde un artículo fue a otra parte del sitio (tipo `arriba`: "Chusmeá más planes para vos" después de la respuesta; `portada` o `salida`: la caja "¿Y ahora qué hacemos?" del final; `post`: un botón propio del artículo) | label (a dónde) | |
| `install_app` | instaló la app | | |
| `reportar_horario`, `reportar_costo`, `reportar_lugar`, `reportar_cerrado` | "¿Algún dato está mal? Avisanos" en una ficha (27/12/2026): un evento por motivo, para leerlo por página; encabeza `content/producto/revision.md` | content_type, item_id | |
| `opinion_1`, `opinion_2`, `opinion_3`, `opinion_4`, `opinion_5` | "¿Fuiste? ¿Valió la pena?" (27/12/2026): un evento por nota, siempre con la página de la ficha, aunque se opine desde Mi lista. Desde el 29/12/2026 también «¿Qué te pareció el juego?» en `/juegos/famoso-por-barrio`. El robot los suma en `content/producto/opiniones.json`; el promedio se ve con 5 opiniones o más. El comentario no pasa por GA: llega por mail | content_type, item_id | |
| `contact_click` | "Sumá tu evento" | label | |
| `quiz` | Test "¿Qué plan va con vos?" | content_type (answer, place, next), label (pregunta:respuesta o resultado) | |
| `juego` | Juegos: Famoso por barrio (inicio, ronda_N, fin, video) y el link "Hoy en <barrio>" del Desafío del día | item_id (famoso-por-barrio o desafio-del-dia), label, equipos, preguntas, tiempo; al final, `minutos` reales (09/12/2026) | |
| `desafio_inicio` | Empezó el Desafío del día (09/12/2026) | item_id (desafio-del-dia), fecha | |
| `desafio_fin` | Terminó el Desafío del día | item_id, fecha, aciertos (0 a 5), segundos, racha; nunca las respuestas. Compartir va como `share` con label desafio_whatsapp, desafio_compartir o desafio_copiar | |
| `weather_pick` | Bloque "El plan según el clima" de la portada | content_type (chip, place, guide), item_id (lugar), label (calor, lluvia, lindo, frio) | |
| `explore` | Tarjetas "Explorá Buenos Aires" (portada, Planes, Agenda, Lugares). En la portada, también el contador y "¿Con quién salís?", que desde el 10/12/2026 lleva a Armá tu salida con ese público (PRO-01) | item_id (mapa, recorridos, test, mes; `contador-hoy`…; `salida-pareja`, `salida-amigos`, `salida-grupo`, `salida-chicos`), label (portada, planes, agenda, lugares) | |
| `nav` | Un link del menú (compu y barra del celular, con Buscar, Guardadas y las secciones de Ideas) o del pie (10/12/2026, auditoría PRO-02: decidir el menú con datos) | item_id (sección: `inicio`, `ideas`, `agenda`, `escapadas`, `juegos`, `mapa`, `buscar`, `guardadas`, `ideas/en-casa`…), label (`menu` o `pie`) | |
| `select_content` | Abrió una ficha desde una tarjeta (agenda, lugares, destacado, últimos días, empieza pronto; 07/12/2026) | content_type (event/place), item_id, label (tarjeta, destacado, ultimos_dias, empieza_pronto, elegido_finde, elegido_mes), destacado (true solo si la tarjeta lleva la marca «Destacado» pago, 20/12/2026) | |
| `map_pick` | Link dentro de un pop-up del mapa (/mapa) | item_id (lugar o actividad), type (place o event) | |
| `salida_toggle` | "+ Sumar a mi salida" (06/12/2026) | content_type (lugar/evento/escapada), item_id | |
| `salida_open` | Abrió el panel "Mi salida" | label (cantidad de paradas) | |
| `vote` | "Voto por esta" en /votar | content_type, item_id | sí |
| `decisor`, `decisor_sumar`, `decisor_otra` | "Elegí por mí": pidió, sumó las dos, pidió otra | label (barrio o cualquiera) | |
| `load_more` | "Mostrar más lugares" | label (lugares) | |
| `site_search` | Buscó en el buscador general y hubo resultados (nunca el texto) | content_type (search), results | |
| `cerca` | "Planes a menos de 2 km", en el Mapa desde el 15/12/2026 (nunca la ubicación) | label (permitido = tocó "Ver planes cerca", denegado, error, resultados), results | |
| `albus` | Albus compañero | label (aparece, toque, festeja), item_id (escena: paseo, pelota, tarjeta, come, huellas, siesta, guardar; `juego-…` en los juegos) | |
| `affiliate_click` | Link de afiliado, Destacado o patrocinio (patrocinio de /juegos desde el 15/12/2026) | content_type (civitatis, getyourguide desde el 19/12/2026, destacado o patrocinio), item_id (marca o página: en_places, en_walks, en_day_trips; en Civitatis, desde el 28/12/2026: lugar_<id>, escapada_<slug>, de_visita) | |
| `anuncio_impresion` | Publicidad directa (17/12/2026): un anuncio se dibujó en la página | item_id (anuncio), content_type (formato), label (espacio), where (sección) | |
| `anuncio_visible` | El anuncio estuvo ≥ 50 % en pantalla 1 s seguido (video 2 s; grandes 30 %), estándar IAB/MRC | ídem | |
| `anuncio_clic` | Tocó el anuncio | ídem | |
| `anuncio_video` | Video del anuncio: tipo = inicio, 25, 50, 75 o 100 | ídem + tipo | |
| `calendar_subscribe` | Se suscribió a un calendario del finde | item_id (gratis, finde, chicos o musica), label (google o webcal) | |
| `sello_copiado` | Copió el código del sello "Recomendado en Che, hagamos" en /para-lugares | item_id (lugar), label (claro u oscuro) | |
| `gallery_open` | Abrió una foto de la galería de un lugar | item_id (lugar) | |

## Compartir con UTM (MED-05, 12/12/2026)

Todo lo que se comparte sale con `utm_source` = canal, `utm_medium=share` y `utm_campaign` = tipo de página. El link
canónico de la página no cambia: solo el que viaja en el mensaje. Una sola función (`src/domain/shareLinks.ts`):
`whatsappHref(texto, campaña)` arma el wa.me y marca todos los links del sitio del texto; `withShareUtm(ruta, canal, campaña)`
arma un link suelto (copiar, hoja del celular, menú de redes); `tagShareText` y `tagShareUrl` marcan lo ya armado.
Si el link ya trae `utm_source` (votar, salida armada, finde, test, Desafío, Albus) queda como está.

| Dónde se comparte | Canal (`utm_source`) | `utm_campaign` |
|---|---|---|
| Agenda: "Mandar al grupo" (ficha y tarjeta), menú Compartir y QuickActions | whatsapp, copy, nativo, facebook, threads, telegram, x | `agenda` |
| Ideas (planes): WhatsApp y menú Compartir | ídem | `idea` (antes `plan` en el menú y sin UTM en WhatsApp) |
| Lugares (ficha, tarjeta) | ídem | `lugar` |
| Escapadas en auto y en avión | ídem | `escapada` (avión iba con `guia`) |
| Guías del blog, recorridos, walks en inglés | ídem | `guia` |
| Armá tu salida (resultado) | whatsapp | `salida` (antes sin UTM) |
| Mi salida: recorrido y votación; /hoy | whatsapp, y el menú | `salida_armada`, `votar` |
| Guardadas: "mandar la lista" | whatsapp | `lista` (antes sin UTM) |
| Mapa: "Compartir este mapa" | whatsapp | `mapa` (antes sin UTM) |
| Este finde y fechas especiales (landing de agenda) | whatsapp | `finde` o el slug de la fecha |
| Test "¿Qué plan va con vos?" | whatsapp | `test` |
| Desafío del día, Famoso por barrio, cartel de Albus | whatsapp, juego | `desafio-del-dia`, `albus` |

En GA4: Informes → Adquisición → Adquisición de tráfico, dimensión "Medio de la sesión = share" y "Campaña" para ver qué
tipo de página trae más boca a boca, y "Fuente de la sesión" para ver el canal.

## Lo que tiene que hacer el dueño en GA (una vez, 5 minutos)

1. **Marcar eventos clave**: Admin → Visualización de datos → Eventos clave → "Nuevo evento clave" y escribir, uno por uno:
   `ticket_click`, `directions_click`, `add_to_calendar`, `share`, `save_plan`, `generate_plans`, `vote`.
   **`save_plan` y `guardar` son el mismo gesto** (cada vez que alguien guarda salen los dos: `guardar` es el nombre de la conversión para Meta, `conversionDe`): en GA4 se marca uno solo, `save_plan` (dueño, 13/12/2026); si `guardar` quedó marcado, desmarcarlo para no contar doble.
   Recomendados además (12/12/2026, medir boca a boca y planificación): `compartir_whatsapp` (la conversión
   de abajo) y `salida_toggle`. No marcar como clave `filtro`, `nav`, `select_content`, `albus`, `cerca` ni `page_view`: son
   señales de uso, no logros.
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
