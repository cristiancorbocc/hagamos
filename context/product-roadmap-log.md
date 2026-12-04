# Historial vivo del motor de crecimiento

Lo escribe la skill `daily-product-growth-engine` (comando `/mejora-diaria` y rutina "mejora diaria" en la nube). Lo más
nuevo va arriba. Estados: **Propuesta** → **Aprobado (fecha)** → **Hecho (fecha, commit)** → resultado a los 7 días.
Para aprobar alcanza con decir "Aprobado el #N".

## 2026-12-04 (viernes, arranca el finde largo del 4 al 8)

Foto del día: 84 visitas en diciembre (28 por día; 1 de Google), 111 actividades en los próximos 3 días (21 gratis),
calor de 28 a 32 °C sin lluvia hasta el domingo, TikTok 344 vistas promedio contra 66 en Instagram, y las fichas de la
agenda ya aparecen en Google entre la posición 5 y la 11.

### #1 · Guardar actividades y lugares: "Mi finde"
- **Frente:** UX y retención
- **Qué es:** un botón "Guardar" en cada actividad de la agenda y en cada lugar (hoy solo existe en los 47 planes).
  Guardadas pasa a ser "Mi finde": lo de la agenda ordenado por fecha, con lo que termina pronto arriba, más los lugares
  y los planes. Lo vencido se archiva solo. Todo queda en el celular, sin cuenta.
- **Por qué mueve la aguja:** la gente entra por la agenda y los lugares (son las páginas que Google ya muestra y las
  más visitadas después de la portada), pero ahí no puede guardar nada: no hay ancla para volver. Con 111 actividades
  en 3 días, armar el finde sin poder anotar es difícil.
- **Qué archivos toca:** `src/storage/guestStorage.ts` (tipo de ítem: plan, actividad o lugar, compatible con lo ya
  guardado), `src/components/SaveToggle.tsx`, `src/components/EventActions.tsx`, `src/components/PlaceCard.tsx`,
  `src/pages/PlaceDetailPages.tsx`, `src/pages/SavedPage.tsx`, `src/components/Layout.tsx` (el contador ya existe),
  `docs/ANALYTICS_EVENTOS.md` (evento `save` con tipo) y sus tests.
- **Impacto esperado:** sube el evento `save` (hoy casi 0) y las sesiones de usuarios que vuelven. Exploración: no
  tenemos todavía un dato propio de cuánto vuelve quien guarda; se mide a los 7 días con GA4 (guardan contra no guardan).
- **Esfuerzo:** mediano (una sesión). **Riesgo:** romper lo ya guardado en el celular de alguien; se evita con
  migración probada (los datos viejos se leen igual).
- **Plan técnico:**
  1. Ampliar el formato guardado con `kind` (plan, actividad o lugar) y migración de lo viejo, con tests.
  2. `SaveToggle` genérico; botón en tarjetas y fichas de agenda y lugares (24 px mínimo, accesible).
  3. "Mi finde" en Guardadas: secciones por tipo, agenda por fecha, vencidas archivadas.
  4. Evento `save` con tipo en GA4 (sin datos personales).
  5. `npm run check`, revisión en celular y modo oscuro, publicar y verificar.
- **Estado:** Hecho (04/12/2026, commit 92670d4). Se mide el 11/12: eventos `save_plan` con content_type event o place y sesiones de usuarios que vuelven (GA4).

### #2 · Páginas por fecha especial, automáticas: "Qué hacer el feriado del 8 de diciembre"
- **Frente:** SEO/GEO
- **Qué es:** una página por cada fecha especial (feriados nacionales, Navidad, Año Nuevo, Reyes, Carnaval, Semana
  Santa), que se arma sola desde la agenda verificada: qué hay ese día, qué es gratis, qué abre, y un FAQ con respuesta
  directa arriba ("¿Qué hacer el 8 de diciembre en Buenos Aires?"). Aparece en la portada y en la agenda los días
  anteriores, y cada año se actualiza sola con la fecha nueva.
- **Por qué mueve la aguja:** las búsquedas con fecha son las de más demanda de la semana (el analista lo marcó como
  prioridad 1) y las fichas de agenda ya salen en Google entre la posición 5 y la 11: Google confía en nuestras páginas
  con fecha. La competencia (Time Out, Quehacemos) gana con listados por fecha. Para las IA, una respuesta directa con
  fecha y fuente es lo más citable. El 8 de diciembre es en 4 días y Navidad en 3 semanas.
- **Qué archivos toca:** `src/events/fechas.ts` (nuevo: tabla de fechas especiales de 2026 y 2027 con fuente oficial de
  feriados), las landings de agenda (`src/pages/AgendaPage.tsx` y donde se definen los `Landing`), `src/seo/meta.ts`
  (título, descripción, FAQ y lista de eventos en JSON-LD), sitemap, enlaces desde portada y guías de temporada, tests.
- **Impacto esperado:** primeras visitas de Google con intención de fecha (hoy recibimos 1 por mes). Exploración en
  cuanto al número: depende de que Google la indexe a tiempo (IndexNow y sitemap ayudan); lo seguro es que queda una
  base que se repite en cada feriado del año. Se mide con impresiones y clics en Search Console.
- **Esfuerzo:** mediano. **Riesgo:** página flaca si un día hay poca agenda; se evita con mínimo de 8 actividades o la
  página no se publica (y se suma lo que abre siempre: parques, museos, ferias).
- **Plan técnico:**
  1. Tabla de fechas con fuente oficial (argentina.gob.ar) y test de que no haya fechas inventadas.
  2. Landing por fecha con ventana de días, filtro de agenda y mínimo de contenido.
  3. Título, descripción, H1, FAQ (`geo-aeo-architect`) y JSON-LD `ItemList` de `Event`.
  4. Enlaces internos y sitemap; aviso a buscadores.
  5. `npm run check`, celular, modo oscuro, publicar y verificar en producción.
- **Estado:** Hecho (04/12/2026, commit bda2ad9). 8 fechas (8/12 a 2/4); la del 8 de diciembre ya indexable con 40 actividades. Se mide el 11/12: impresiones y clics de `/agenda/feriado-8-de-diciembre` y `/agenda/navidad` en Search Console.

### #3 · "El finde en 30 segundos" + vista previa propia para mandar por WhatsApp
- **Frente:** Marketing y viralidad
- **Qué es:** (a) una serie fija en redes, cada jueves a las 17:30: los 3 planes gratis del finde en un video corto que
  lleva a `/agenda/este-finde`, armada sola desde el brief del sitio; (b) la página `/agenda/este-finde` estrena una
  imagen de vista previa que se regenera en cada publicación con esos 3 planes y la fecha, así cuando alguien la manda
  por WhatsApp el grupo ve los planes antes de tocar.
- **Por qué mueve la aguja:** TikTok rinde 5 veces más que Instagram (344 contra 66 vistas promedio) y las series fijas
  crean costumbre de volver. `/agenda/este-finde` ya es una de las páginas de entrada, pero hoy se comparte con la imagen
  genérica del sitio. WhatsApp es el canal donde más se comparte en Argentina y casi no lo medimos (1 evento `share`).
- **Qué archivos toca:** `scripts/og-finde.mjs` (nuevo: imagen 1200×630 con la placa de marca y el texto en trazos,
  como `og-image`), `scripts/prerender.mjs` (la genera en cada build), `src/seo/meta.ts` (imagen de la página),
  `scripts/social/brief-web.mjs` (sección "finde"), `.claude/agents/social-media-manager.md` y `docs/REDES_PLAYBOOK.md`
  §4 y §5 (la serie del jueves), tests.
- **Impacto esperado:** más visitas desde redes a `/agenda/este-finde` (UTM `finde`) y más clics desde WhatsApp. Pista:
  la serie se evalúa en 3 jueves con `postmortem.md`; si no supera el promedio de su red, se cambia.
- **Esfuerzo:** chico a mediano. **Riesgo:** la imagen muestra un plan que se cancela; se evita regenerándola en cada
  publicación (varias por día) y usando solo actividades verificadas.
- **Plan técnico:**
  1. Generador de la imagen con datos del build (sin fotos de terceros, texto en trazos), menos de 150 KB.
  2. Usarla en `og:image` de `/agenda/este-finde` y probar la vista previa.
  3. Sección "finde" en el brief y la serie del jueves en el playbook y el SMM.
  4. `npm run check`, revisión de la imagen a tamaño real, publicar y verificar.
- **Estado:** Hecho (04/12/2026, commit a83da12). Primera pieza de la serie: jueves 10/12 a las 17:30. Se mide a los 3 jueves (24/12): visitas a `/agenda/este-finde` con UTM `finde` y `share` desde esa página.
