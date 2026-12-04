# Eventos de Google Analytics

Se mandan solo si la persona tocó "Dale" en el aviso de medición. Nunca se manda texto escrito por la persona
(lo que busca), ubicación ni datos personales: solo valores cerrados (ids del catálogo, categorías, opciones de filtros).
Código: src/analytics/analytics.ts (`trackEvent` y los atributos `data-ev` en los links).

| Evento | Cuándo | Parámetros | ¿Clave? |
|---|---|---|---|
| `page_view` | cada página | page_path, page_title | |
| `generate_plans` | pidió planes en Ideas y hubo resultados | audience, ages, duration, budget, setting, results, recycled | sí |
| `no_results` | una búsqueda de planes o de agenda quedó vacía | content_type (plan/agenda) y los filtros | (señal de UX) |
| `save_plan` | guardó un plan, una actividad de la agenda o un lugar ("Mi finde", desde el 04/12/2026) | content_type (plan/event/place), item_id | sí |
| `share` | WhatsApp o Compartir | content_type (plan/event), item_id, label (whatsapp/shared/copied) | sí |
| `ticket_click` | Entradas / Ver en la fuente de una actividad | item_id, label (categoría o fuente) | sí |
| `add_to_calendar` | Agendar una actividad (label: `ics` = calendario del celular, `google` = Google Calendar) | item_id, label | sí |
| `directions_click` | Cómo llegar (lugar o actividad) | content_type (place/event), item_id | sí |
| `agenda_filter` | usó filtros de la agenda (1 por segundo como máximo) | when, free, where, category, search (sí/no), results | |
| `blog_cta` | desde un artículo fue a otra parte del sitio | label (a dónde) | |
| `install_app` | instaló la app | | |
| `contact_click` | "Sumá tu evento" | label | |
| `quiz` | Test "¿Qué plan va con vos?" | content_type (answer, place, next), label (pregunta:respuesta o resultado) | |
| `weather_pick` | Bloque "El plan según el clima" de la portada | content_type (chip, place, guide), item_id (lugar), label (calor, lluvia, lindo, frio) | |
| `explore` | Tarjetas "Explorá Buenos Aires" (portada, Planes, Agenda, Lugares) | item_id (mapa, recorridos, test, mes), label (portada, planes, agenda, lugares) | |
| `map_pick` | Link dentro de un pop-up del mapa (/mapa) | item_id (lugar o actividad), type (place o event) | |

## Lo que tiene que hacer el dueño en GA (una vez, 5 minutos)

1. **Marcar eventos clave**: Admin → Visualización de datos → Eventos clave → "Nuevo evento clave" y escribir, uno por uno:
   `ticket_click`, `directions_click`, `add_to_calendar`, `share`, `save_plan`, `generate_plans`.
   (Los eventos aparecen en GA unas horas después de que alguien los dispara por primera vez.)
2. **Dimensiones personalizadas** (para ver qué plan o qué lugar funciona): Admin → Definiciones personalizadas →
   Crear dimensión personalizada, alcance "Evento", con estos parámetros: `item_id`, `content_type`, `label`, `audience`, `when`, `where`.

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
