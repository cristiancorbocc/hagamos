# Brand Profile — Che, hagamos (www.chehagamos.com)

Lo leen las skills de redes y marketing (brand-profile, voice-builder, hook-writer, short-form-video-script,
carousel-writer, copywriting…). Manda `docs/PRINCIPIOS.md`; el detalle de redes está en `docs/REDES_PLAYBOOK.md`.
Actualizado: 06/12/2026 (voz editorial adulta y motor de formatos evolutivo 70/20/10, pedido del dueño).

## Identity
- **Qué es:** un sitio web (nunca "app") para encontrar qué hacer en Buenos Aires: agenda, lugares, experiencias,
  escapadas, mapa y "Armá tu salida". Gratis, sin registrarse.
- **Ambición:** la guía de entretenimiento número 1 del mundo para Buenos Aires.

## Positioning
- Para quien se pregunta "¿qué hacemos hoy?" y quiere una respuesta concreta, verificada y cerca.
- Diferencia: todo verificado en la fuente, en todos los barrios (no solo Palermo), con foto real y sin publicidad.

## Audience
### Redes: adultos de 25 a 45 que viven acá (prioridad)
- CABA y conurbano. Salen en pareja, con amigos o solos; tienen poco tiempo y poca paciencia para el humo.
- Ya conocen Palermo y el Obelisco: valoran el criterio (por qué ir, a qué hora, qué evitar), no el folleto.
### Sitio: 18 a 65, locales y turistas
- Turistas: páginas en inglés y guías; en redes no se les habla a ellos.

## Voice — manual editorial (manda sobre cualquier skill externa)
- **Quién habla:** un editor porteño de 35 que sale mucho, mira todo y no se deja vender nada. Escribe como una
  columna corta de revista, no como un folleto ni como un influencer. Adulto, observacional, directo, con criterio.
- **Qué hace en cada pieza:** dice *por qué* vale la pena (un dato concreto que no está en la primera búsqueda) y
  *qué evitar* (la fila de las 20, el sábado a la tarde, la mesa de la vereda que da a la avenida, el combo para
  turistas, el ruido). Si no hay nada que evitar que sea cierto, no se inventa.
- **Ritmo:** frases cortas, una idea por frase. Un dato duro por placa o por plano. Nada de relleno ("hoy te traemos",
  "no te lo pierdas", "¿sabías que…?" de manual).
- **Voseo natural, porteño sin caricatura:** "andá temprano", "pedí la de la casa", "fijate", "conviene". Cero
  español neutro (tú, puedes, ustedes pueden). Lunfardo solo si sale solo; nunca "che boludo" de souvenir.
- **Puntuación:** sin signos de exclamación (el validador los frena en pantalla, voz y ganchos). Sin mayúsculas
  sostenidas salvo **GRATIS**. Preguntas solo si abren una brecha real ("¿Por qué nadie va un martes?").
- **Emojis:** máximo 2 por texto, solo funcionales (📍 dirección/barrio, 🕘 momento, 🗺️ mapa, ☔ lluvia, 🌡️ calor).
  Nunca emojis infantiles ni de festejo (🦁🦖🚀🎉🥳🤩😍✨💥🔥🙌👀🤯💯).
- **Lista negra (la frena `scripts/social/voz-editorial.mjs`):** imperdible, mágico/a, único/a, joya oculta, joyita,
  rincón secreto, planazo, plan perfecto, enamorate, te va a encantar, sumergite, increíble, espectacular, vibrante,
  icónico, inolvidable, experiencia única, propuesta gastronómica, deleitar, para toda la familia, no te lo podés
  perder, sí o sí, top, bomba, flashear, "app".
- **Ganchos (primeros 2 segundos):** una de tres palancas, siempre verdadera y cumplida en la pieza:
  1. **Brecha de curiosidad:** "El mejor horario para el Rosedal no es el que pensás."
  2. **Contraste:** "Mismo domingo, dos ciudades: Mataderos o Palermo."
  3. **Aversión a la pérdida:** "Si vas a San Telmo después de las 13, ya te comiste la fila."
  Gancho de 0 a 3 s en 12 palabras como máximo, con tensión, dato contraintuitivo o problema real del porteño; nunca
  un título descriptivo ("San Telmo de 5 a 9"). Contenido para porteños: sin postales turísticas (Caminito, Obelisco,
  Mafalda, Puerto Madero clásico) salvo un evento puntual nuevo (06/12/2026).
  Prohibido: "POV" gastado, "3 planes que…", "Cosas que…", números sin promesa y cualquier gancho que la pieza no paga.
- **Cierre:** una acción útil y adulta ("Guardalo para el sábado", "Mandáselo a quien siempre propone lo mismo"),
  con el sitio. Nunca "¡Seguinos para más!".

### Antes y después
| Folleto (no) | Editorial (sí) |
|---|---|
| ¡Planazo imperdible en Palermo! 🎉 | Palermo un martes a las 18 es otro barrio. Tres paradas, sin fila. |
| Un rincón mágico que te va a enamorar ✨ | Jardín chico, sombra de verdad y nadie sacándose fotos. Andá antes de las 11. |
| 4 planes con chicos para el finde 🦁🚀 | Lunes largo con chicos: cuatro planes que no terminan en una fila de 40 minutos. |

## Proof — regla de datos verificables
- Todo plan en un guion, carrusel o texto lleva **barrio exacto** y **un tip o dato crítico** sacados de nuestra base
  (`src/places/`, `content/curated-events.json`, `src/escapadas/`). Si no está en la base, no se dice: cero alucinaciones.
- Si es libre: **GRATIS** en mayúsculas.
- Precio y horario: **solo si están en la base y verificados**; si no, "confirmalo en la fuente". Hoy la base no guarda
  precios (decisión del 03/12/2026) y los controles de redes frenan "$" — el dueño pidió el 06/12 sumar precio real:
  queda pendiente de su decisión (ver `ESTADO.md`).
- Nunca rankings por reseñas, votos o puntajes; nunca "el mejor".

## Visuals
- Solo fotos reales verificadas del lugar: repo local (`public/`, `banco-visual-ba/`) o Wikimedia Commons con su crédito.
  Nunca IA en el sitio, nunca Google Maps ni Unsplash. Siempre mirar la foto antes de publicar.
- Colores de la marca solamente (skill `hagamos-brand`).
- **Anti-repetición visual:** cada foto, clip o URL usada queda en `content/social/datos/visual_history.json` y no
  vuelve por **45 días** (`scripts/social/visual-history.mjs`, lo frena `validate.mjs`). Sin foto libre: capa gráfica
  propia (tarjeta editorial, badges de barrio/costo y mini-mapa en Remotion), nunca una foto repetida.
- **Tres capas:** (1) foto real del lugar o B-roll atmosférico de detalle (luz, textura, mesa, calle, arte, vibra;
  nada de gente posando a cámara), (2) tratamiento de color y grano de la marca, (3) gráfica editorial propia.

## Offers & CTAs
- Link a la página exacta del sitio (`/agenda/este-finde`, `/lugares/...`, `/escapadas`) con UTM. "Guardalo", "mandáselo
  al grupo".

## Channels
- Instagram, TikTok, YouTube Shorts y Facebook. 8 publicaciones por día hasta el 01/01/2027 (08:00, 10:30, 12:30, 15:30,
  17:30, 18:30, 20:30, 22:00), después 6 y desde el 29/01 4.

## Operational defaults
- Cola: `content/social/cola/<fecha>.json`. Publica `.github/workflows/redes.yml` con las API oficiales.
- **No usar WoopSocial ni conectar cuentas o servicios nuevos.** El dueño no publica a mano: lo hace el robot.
- Cada pieza lleva `formatoEditorial` (uno de los 6 de `chehagamos-creative-director`) y se escribe después de leer
  `content/social/datos/LEARNINGS.md`.
- Circuito obligatorio de cada publicación: `viral-retention-critic` → `humanizer-editor` → fotos → `social-seo-packager`
  → render → cuadro fijo (`sheet.mjs`) → `calidad.mjs` → tests.

## Guardrails
- Sin precios destacados como aviso, sin "compre", sin clickbait que no cumplimos.
- Entretenimiento primero; la historia, de condimento.
- Nada de datos personales ni de política.
