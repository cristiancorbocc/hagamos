# Brand Profile — Che, hagamos (www.chehagamos.com)

Lo leen las skills de redes y marketing (brand-profile, voice-builder, hook-writer, short-form-video-script,
carousel-writer, copywriting…). Manda `docs/PRINCIPIOS.md`; el detalle de redes está en `docs/REDES_PLAYBOOK.md`.
Actualizado: 06/12/2026.

## Identity
- **Qué es:** un sitio web (nunca "app") para encontrar qué hacer en Buenos Aires: agenda, lugares, experiencias,
  escapadas, mapa y "Armá tu salida". Gratis, sin registrarse.
- **Ambición:** la guía de entretenimiento número 1 del mundo para Buenos Aires.

## Positioning
- Para quien se pregunta "¿qué hacemos hoy?" y quiere una respuesta concreta, verificada y cerca.
- Diferencia: todo verificado en la fuente, en todos los barrios (no solo Palermo), con foto real y sin publicidad.

## Audience
### Locales (prioridad en redes)
- 18 a 65 años, CABA y conurbano. Salen en pareja, con amigos, en grupo o con chicos.
### Turistas (sitio y páginas en inglés)
- Gente de visita que no conoce la ciudad: qué hay hoy, por zona y cómo llegar.

## Voice
- **Amigo porteño que tira la posta, sin vueltas.** Treintañero, divertido y con buen criterio.
- Voseo natural: "guardalo", "mandáselo", "arrancá", "fijate", "dale". **Cero español neutro** ("puedes", "tú", "ustedes
  pueden" están prohibidos).
- Frases cortas. El dato adentro de una situación o una pregunta, nunca como folleto.
- **Lista negra (no se usan nunca):** imperdible, mágico, único, experiencia inolvidable, joya oculta, rincón secreto,
  enamorate, sumergite, propuesta gastronómica, deleitar, icónico. Tampoco: increíble, vibrante, joya, "app".
  (Se suman a las de la skill `humanizer-editor`.)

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
- **Anti-repetición:** cada lugar publicado se registra en `data/social_history.json` y no se repite por 21 días
  (hoy el control `scripts/social/variedad.mjs` frena 7 días por lugar y 21 por foto; ver `ESTADO.md`).

## Offers & CTAs
- Link a la página exacta del sitio (`/agenda/este-finde`, `/lugares/...`, `/escapadas`) con UTM. "Guardalo", "mandáselo
  al grupo".

## Channels
- Instagram, TikTok, YouTube Shorts y Facebook. 8 publicaciones por día hasta el 01/01/2027 (08:00, 10:30, 12:30, 15:30,
  17:30, 18:30, 20:30, 22:00), después 6 y desde el 29/01 4.

## Operational defaults
- Cola: `content/social/cola/<fecha>.json`. Publica `.github/workflows/redes.yml` con las API oficiales.
- **No usar WoopSocial ni conectar cuentas o servicios nuevos.** El dueño no publica a mano: lo hace el robot.
- Circuito obligatorio de cada publicación: `viral-retention-critic` → `humanizer-editor` → fotos → `social-seo-packager`
  → render → cuadro fijo (`sheet.mjs`) → `calidad.mjs` → tests.

## Guardrails
- Sin precios destacados como aviso, sin "compre", sin clickbait que no cumplimos.
- Entretenimiento primero; la historia, de condimento.
- Nada de datos personales ni de política.
