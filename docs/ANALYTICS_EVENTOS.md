# Eventos de Google Analytics

Se mandan solo si la persona tocó "Dale" en el aviso de medición. Nunca se manda texto escrito por la persona
(lo que busca), ubicación ni datos personales: solo valores cerrados (ids del catálogo, categorías, opciones de filtros).
Código: src/analytics/analytics.ts (`trackEvent` y los atributos `data-ev` en los links).

| Evento | Cuándo | Parámetros | ¿Clave? |
|---|---|---|---|
| `page_view` | cada página | page_path, page_title | |
| `generate_plans` | pidió planes en Ideas y hubo resultados | audience, ages, duration, budget, setting, results, recycled | sí |
| `no_results` | una búsqueda de planes o de agenda quedó vacía | content_type (plan/agenda) y los filtros | (señal de UX) |
| `save_plan` | guardó un plan | item_id | sí |
| `share` | WhatsApp o Compartir | content_type (plan/event), item_id, label (whatsapp/shared/copied) | sí |
| `ticket_click` | Entradas / Ver en la fuente de una actividad | item_id, label (categoría o fuente) | sí |
| `add_to_calendar` | Agendar una actividad | item_id | sí |
| `directions_click` | Cómo llegar (lugar o actividad) | content_type (place/event), item_id | sí |
| `agenda_filter` | usó filtros de la agenda (1 por segundo como máximo) | when, free, where, category, search (sí/no), results | |
| `blog_cta` | desde un artículo fue a otra parte del sitio | label (a dónde) | |
| `install_app` | instaló la app | | |
| `contact_click` | "Sumá tu evento" | label | |

## Lo que tiene que hacer el dueño en GA (una vez, 5 minutos)

1. **Marcar eventos clave**: Admin → Visualización de datos → Eventos clave → "Nuevo evento clave" y escribir, uno por uno:
   `ticket_click`, `directions_click`, `add_to_calendar`, `share`, `save_plan`, `generate_plans`.
   (Los eventos aparecen en GA unas horas después de que alguien los dispara por primera vez.)
2. **Dimensiones personalizadas** (para ver qué plan o qué lugar funciona): Admin → Definiciones personalizadas →
   Crear dimensión personalizada, alcance "Evento", con estos parámetros: `item_id`, `content_type`, `label`, `audience`, `when`, `where`.
