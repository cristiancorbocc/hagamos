# Plan de vistas por red (07/12/2026, aprobado por el dueño: "Aprobados todos los planes")

Objetivo: más vistas y, sobre todo, más visitas al sitio (meta de diciembre: 100.000 sesiones). Base: tablero e
informe de datos del 07/12 (`content/social/tablero.md`, `content/social/datos/informe.md`). Las cuentas tienen
4 a 8 seguidores: todo lo que sigue es **exploración**. Se revisa cada lunes con el informe de datos y se corrige con
números, no con gustos. 🤖 = lo hace el robot o el equipo de redes solo. 👤 = necesita al dueño.

## Foto de hoy

| Red | Lo que dicen los datos (al 07/12) | Lectura |
|---|---|---|
| YouTube Shorts | 3.259 vistas en 19 videos (≈170 por video), 4 suscriptores | La que más alcance da hoy |
| TikTok | Carrusel 293 vistas promedio (n=4) vs video 119 (n=8) | El carrusel rinde 2,5 veces más |
| Instagram | Alcance 7 a 121 por reel (promedio 77), 1 compartido en total | Casi sin distribución fuera de seguidores |
| Facebook | Única red que manda visitas medibles: 42 sesiones, 88 % con interacción | La que convierte en visitas |
| Threads | Sin datos todavía (arrancó el 06/12) | — |

Ganadores en todas: **listas de planes del día con número** ("6/12: 6 planes gratis para hoy", "3 planes para esta
tarde"), duración de 15 a 25 s y un barrio concreto. Perdedores: adivina, paseo sin plan concreto y versus (índice 0).

## Reglas para todas las redes

1. **Gancho con número y momento** en el primer segundo y en la portada ("Hoy sábado: 3 planes gratis").
2. **15 a 25 segundos**. Más largo solo si el formato lo gana con datos.
3. **Un barrio concreto** siempre que se pueda (La Boca y Belgrano encabezan el índice; "sin barrio" queda último).
4. **Link medido** (UTM por red) a páginas que retienen: `/lugares/tipo/...`, `/agenda/gratis` y guías del blog del finde.
5. **Pedir una sola acción** al cierre: guardar o mandar a alguien (los compartidos son lo que más distribuye).
6. El motor 70/20/10 manda: 70 % lo que gana, 20 % variaciones de un solo parámetro, 10 % formatos nuevos.

## Instagram

- 🤖 Probar **carruseles** para las listas de planes (hoy publica solo reels): 2 por día contra reel, igual que en
  TikTok, y decidir con el alcance a 48 h.
- 🤖 **Texto alternativo y palabras clave** en la leyenda ("qué hacer hoy en Buenos Aires", barrio): Instagram busca por
  texto. La skill `social-seo-packager` ya lo sabe hacer.
- 🤖 **Historias diarias** con encuesta o "¿vas?" sobre el plan del día: suben la interacción de la cuenta.
- 🤖 **Reels de prueba**: ver la sección propia, abajo.
- 👤 Completar el perfil (foto, bio y destacadas de `docs/IDENTIDAD_PERFILES_REDES.md`): sin perfil completo, la
  gente no sigue.
- Métrica: alcance promedio por pieza y compartidos. Meta a 30 días: alcance promedio 300.

## TikTok

- 🤖 **Más carruseles** (2 o más por día, uno en la franja 18:30): es lo que mejor rinde hoy.
- 🤖 **Texto en pantalla con palabras de búsqueda** ("planes gratis Buenos Aires hoy"): TikTok funciona como buscador
  para el público joven.
- 🤖 **Sonido en tendencia** cuando encaje (el radar `trend-pulse-scanner`), siempre con la música de la marca de base.
- 👤 Mientras siga en modo **bandeja**, cada pieza espera que el dueño toque Publicar: sale tarde o no sale. Pedir la
  auditoría de TikTok para el modo **directo** es lo que más vistas suma en esta red.
- Métrica: vistas promedio a 48 h. Meta a 30 días: 500 por pieza.

## YouTube Shorts

- 🤖 **Títulos de búsqueda**, no de redes: "Qué hacer en Buenos Aires hoy gratis · 3 planes" (YouTube es buscador).
- 🤖 **Listas** (ya las crea el robot): ordenar por intención ("Gratis", "Finde", "Con chicos") para que una vista
  lleve a la siguiente.
- 🤖 **Descripción con el link medido** a la página del plan y el short siguiente como "video relacionado" (cada
  vista lleva a otra).
- 🤖 Una vez por semana, **un video horizontal de 3 a 6 minutos** ("Planes del finde en Buenos Aires") armado con las
  piezas de la semana: los videos largos traen suscriptores y aparecen en Google.
- Métrica: vistas por short y suscriptores. Meta a 30 días: 300 por short y 100 suscriptores.

## Facebook

- 🤖 Es la red que manda visitas: **cada post con link medido** a la página del plan, no solo el video.
- 🤖 **Reels y fotos** con las mismas listas que ganan, en el horario de la tarde (lo que más sesiones trajo).
- 👤 **Grupos de Buenos Aires** ("Qué hacer en Buenos Aires", grupos de barrio, de turismo): la API de Meta ya no deja
  publicar en grupos, así que no se puede automatizar. Compartir a mano 2 o 3 posts por semana en grupos donde esté
  permitido es lo que más visitas puede traer.
- Métrica: sesiones del sitio desde Facebook. Meta a 30 días: 500.

## Threads

- 🤖 Ya sale texto primero con link en cada turno. Sumar **una pregunta abierta por día** ("¿Qué plan gratis
  recomendás para este finde?"): en Threads la conversación es lo que distribuye.
- 🤖 **Responder** los comentarios en el día (con la cola de respuestas, como en Instagram).
- Métrica: visitas desde Threads (UTM `threads`). Primera lectura el lunes 14/12.

## Pinterest (6.ª red desde el 07/12/2026, dueño: "avancemos con Pinterest")

**Por qué:** su API es gratis y no cobra por post; cada pin lleva un link clickeable al sitio; los pines duran meses
(no días) y Google los indexa. Encaja con lo que no vence: lugares, escapadas y guías del blog.

Buenas prácticas que el robot (`scripts/social/pinterest.mjs`) ya cumple:
- 🤖 **Vertical 2:3 (1000×1500)**, la foto real del lugar en alta arriba (nunca estirada) y el panel de marca abajo con
  tipo, barrio, nombre y una bajada; "GRATIS" cuando corresponde; guías como placa tipográfica con "Leé la guía".
- 🤖 **Pines frescos y constantes:** 4 por día, repartidos entre las 9 y las 23; el mismo link no vuelve en 60 días.
- 🤖 **SEO de Pinterest:** título "Nombre: tipo en Barrio, Buenos Aires", descripción con "Qué hacer en …" en las
  primeras palabras, texto alternativo y **tableros con nombre de búsqueda** ("Museos y cultura en Buenos Aires",
  "Cafés notables y bares clásicos de Buenos Aires"…), uno por tema, variados en el día.
- 🤖 **Link exacto** a la ficha o guía con UTM `pinterest` (se mide en GA4).
- 👤 Cuenta de empresa, sitio reclamado y App con acceso estándar: pasos en `docs/REDES_CONEXION.md` § Pinterest.
- Próximo: pines de escapadas (cuando tengan créditos de foto en un archivo que el robot pueda leer) y "pines de idea"
  de temporada (Navidad, verano) 45 días antes, que es cuando Pinterest empieza a mostrarlos.
- Métrica: clics al sitio desde Pinterest (GA4) y guardados. Meta a 30 días: 1.000 impresiones por día.

Segunda opción gratis: **Bluesky** (API gratis y simple), pero en Argentina tiene muy poca gente. No vale el esfuerzo
todavía.

X quedó descartada (07/12/2026, dueño): su API cobra cada post y automatizar su web va contra sus reglas.

## Reels de prueba de Instagram (trial reels)

Qué son: reels que Instagram muestra **solo a gente que no te sigue**. No aparecen en el perfil ni a los seguidores. Si
rinden, pasan al perfil (a mano o solo, con `graduation_strategy` = `SS_PERFORMANCE`). La API ya lo permite
(`trial_params` al crear el reel).

**En prueba desde el 07/12/2026 (dueño: "probemos… capaz tenemos una grata sorpresa").** Un reel por día (el del
10 % de exploración, sin fecha) sale como prueba con `SS_PERFORMANCE`; no va a historias. Cada turno el robot compara
prueba contra normales en `content/social/reels-prueba.md` (alcance, vistas, guardados, compartidos) y concluye
recién con 5 de cada lado: si la prueba llega 1,2 veces más lejos, sube a 2 por día; si llega menos, se vuelve a
reels normales. Si Instagram la rechaza (permiso o seguidores), sale como reel normal y reintenta a los 7 días.
`IG_PRUEBA=off` la apaga.

Antes de probar pensábamos que no convenía: con 8 seguidores, casi todo el alcance ya viene de gente que no nos sigue, así que el reel de
prueba no suma nada y además no queda en el perfil. Según una sola fuente sin confirmar, hacen falta 200 seguidores en
una cuenta profesional para tenerlos.

**Cuándo sí** (a partir de unos 1.000 seguidores):
- Formatos nuevos del 10 % de exploración, para no ensuciar el perfil si fallan.
- Variantes del mismo video (dos ganchos distintos) para ver cuál rinde mejor afuera.
- Temas fuera del centro de la marca (historia, curiosidades) que pueden no gustarle a los seguidores.

**Cuándo no:**
- Planes con fecha ("hoy", "este finde"): el reel de prueba tarda en distribuirse y puede llegar tarde.
- Piezas del hilo del día (armonía de feed): tienen que quedar en el perfil.
- Lo que ya ganó: va directo a todos.

