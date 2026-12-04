# UX/UI: investigación y backlog de ideas (30/11/2026)

Investigación de buenas prácticas para Che, hagamos (web estática, sin cuentas, celular primero, público 18–65 y turistas).
Cada idea dice de dónde sale, qué métrica debería mover (eventos de docs/ANALYTICS_EVENTOS.md) y el costo.
**La rutina diaria toma de acá la mejora del día** cuando los datos no marcan algo más urgente (de arriba hacia abajo).

## Lo que dice la evidencia (resumen)

1. **Menos opciones, mejor elegidas, pero sin dogma.** NN/g: el exceso de opciones lleva a parálisis o a elegir mal.
   Un estudio de campo con 1,6 millones de personas (INFORMS 2024) muestra que el efecto no es lineal: con pocas opciones
   sube la conversión y con muchas cae, sobre todo porque menos gente arranca. Para nosotros: mantener 3 planes y probar.
2. **Lista antes que mapa.** NN/g (buscadores de lugares en celular): la gente elige bien desde una lista si ve la distancia;
   el mapa lo quiere en el detalle o para llegar. Baymard: un mapa aparte que pierde los filtros frustra.
3. **Contexto (hora, día, clima) mejora las recomendaciones.** Booking.com midió más uso con un ranking que tiene en cuenta
   el contexto; un recomendador turístico con clima (South Tyrol) fue preferido en pruebas con usuarios.
4. **Estados vacíos que enseñan.** NN/g: un "no hay resultados" es una oportunidad de mostrar el siguiente paso.
5. **Velocidad = conversión.** Web Almanac 2025: LCP es la métrica que más sitios reprueban en celular. Casos de web.dev
   (redBus, Fotocasa) asocian mejoras de INP con más ventas/uso. Seguimos con presupuesto de peso y lo medimos en el campo.
6. **Accesibilidad WCAG 2.2**: botones de 24×24 px como mínimo (44 recomendado), el foco nunca tapado por barras fijas,
   alternativa a arrastrar. Nuestra barra de pestañas y el aviso de medición son fijos: riesgo concreto de foco tapado.
7. **Transiciones con sentido.** View Transitions ya anda en Chrome, Edge y Safari (Firefox avanza; Interop 2026). Google la
   usó en AI Mode de forma selectiva. Mejora la sensación de continuidad tarjeta → detalle, sin costo si no hay soporte.
8. **Para que las IA nos citen (AEO/GEO).** Estudios de Ahrefs/Semrush: la mayoría de las citas de AI Overviews salen de
   páginas del top 10; se citan respuestas directas al principio, tablas comparativas y pasos. El ranking manda; la estructura ayuda.
9. **Jerarquía y contención (Apple HIG, 2025).** Controles y navegación en una capa propia sobre el contenido; efectos con
   moderación; consistencia para bajar la carga mental.
10. **Patrones de apps de eventos.** "Hoy / este finde" como entrada, filtros de gratis y género, tarjetas con imagen,
    modo oscuro para usar de noche (ya lo tenemos), formatos tipo historias para descubrir rápido.

## Backlog priorizado

| # | Idea | Por qué (fuente) | Métrica | Costo |
|---|---|---|---|---|
| 1 ✅ 2026-12-01 | **Foco nunca tapado**: revisar con teclado que la barra de pestañas y el aviso no tapen el elemento enfocado (scroll-padding, `scroll-margin`) y que todo toque mida 44 px | WCAG 2.2 (2.4.11, 2.5.8) | accesibilidad, rebote en celular | Bajo |
| 2 ✅ 2026-12-04 | **Vacíos que ofrecen salida**: si la agenda o los planes quedan vacíos, mostrar el día/zona más cercano con resultados ("Hoy no hay nada gratis en el Sur; mañana hay 4") y los lugares de la zona | NN/g empty states | `no_results` ↓, `agenda_filter` → `ticket_click` | Bajo |
| 3 | **"Ahora" en el inicio**: tarjeta que cambia según la hora y el día (mañana / tarde / noche / finde) con lo que hay hoy cerca de esa franja | Recomendación contextual (Booking, STS) | clics desde inicio, `ticket_click` | Medio |
| 4 | **Modo lluvia automático**: con el pronóstico de Buenos Aires (Open-Meteo, sin clave ni datos personales, consulta por la ciudad, no por la persona) priorizar planes bajo techo y avisar "Hoy llueve: estos son bajo techo" | Contexto/clima (STS) | `generate_plans`, `save_plan` | Medio |
| 5 | **Mi barrio** (opcional, guardado en el dispositivo): elegir barrio una vez y ordenar agenda y lugares por cercanía de zona, sin GPS | NN/g: lista + cercanía | `directions_click` | Medio |
| 6 | **Armá tu salida**: combinar un plan + una actividad + un lugar en un "itinerario" que se comparte por WhatsApp con un solo link (todo en la URL, sin cuenta) | Compartir es nuestra conversión clave | `share` ↑ | Medio |
| 7 | **Transición tarjeta → detalle** con View Transitions (solo si el navegador la soporta y respeta "reducir movimiento") | Chrome/Google AI Mode | páginas por visita | Bajo |
| 8 | **Web Vitals del campo**: medir LCP, INP y CLS reales (librería web-vitals, ~2 kB, solo con permiso) y mandarlos a GA | Web Almanac, web.dev | LCP/INP p75 | Bajo (cuidar el peso) |
| 9 | **Bloque "tabla comparativa" en el blog** (por ejemplo, barrios: para quién, qué hay, gratis sí/no) y fecha "Actualizado el" visible | Citas en AI Overviews | tráfico orgánico, citas | Bajo |
| 10 | **Frescura visible**: "Agenda actualizada hoy 9:00 · fuentes oficiales" arriba de la agenda y en el inicio | Confianza | rebote de la agenda | Bajo |
| 11 | **Foto en cada actividad** cuando la fuente la publica con licencia compatible (si no, foto del lugar o ilustración de la categoría) | Patrón de apps de eventos | `ticket_click` | Medio (revisar licencias) |
| 12 | **Versión en inglés para turistas** (/en): inicio, de visita, lugares y las guías del blog más buscadas | Turistas = parte del público; búsquedas "things to do in Buenos Aires" | tráfico orgánico | Alto |
| 13 | **Historias de "Hoy en Baires"** en el inicio: 5–8 tarjetas grandes deslizables con lo mejor del día | Patrón de stories (District) | clics desde inicio | Medio |
| 14 | **Probar 3 vs. 5 planes** cuando haya tráfico suficiente (A/B simple por cookie propia, sin herramientas pagas) | Choice overload no lineal (INFORMS) | `save_plan`, `share` | Medio |

Notas:
- Nada de mapas grandes en listados (NN/g): el mapa va en "Cómo llegar".
- Todo lo que use datos externos (clima) se hace sin datos de la persona y con caída elegante si falla.
- Cada idea entra con test, con el evento que la mide y anotada en DECISIONS.md; si empeora su métrica, se revierte.

## Fuentes

- NN/g, reducir la sobrecarga de opciones: https://www.nngroup.com/reports/make-decisions/
- INFORMS MSOM, choice overload en recomendadores: https://pubsonline.informs.org/doi/fpi/10.1287/msom.2022.0659
- NN/g, mapas y ubicaciones en celular: https://www.nngroup.com/articles/mobile-maps-locations/
- Baymard, vista dividida lista/mapa: https://baymard.com/blog/accommodations-split-view
- NN/g, estados vacíos: https://nngroup.com/articles/empty-state-interface-design
- NN/g, skeleton screens: https://nngroup.com/articles/skeleton-screens/
- Recomendador turístico con clima (STS): https://ceur-ws.org/Vol-1125/paper5.pdf
- Booking.com, ranking contextual: https://arxiv.org/pdf/1607.07904.pdf
- Web Almanac 2025, rendimiento: https://almanac.httparchive.org/en/2025/performance
- web.dev, caso Fotocasa (INP): https://web.dev/case-studies/fotocasa-cwv
- W3C, novedades de WCAG 2.2: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- Chrome, View Transitions: https://developer.chrome.com/docs/web-platform/view-transitions
- Chrome, caso Google AI Mode: https://developer.chrome.com/blog/google-ai-mode-view-transitions-case-study
- Ahrefs, citas de AI Overviews: https://ahrefs.com/blog/ai-overview-citations-top-10/
- Search Engine Land, optimizar para AI Overviews: https://searchengineland.com/guide/how-to-optimize-for-ai-overviews
- Apple HIG, materiales: https://developer.apple.com/design/human-interface-guidelines/materials
- Plotline, historias en District: https://www.plotline.so/inspiration/district-uses-stories-to-showcase-local-experiences
