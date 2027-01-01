# El estándar Che, hagamos

**Lo leen primero todos los agentes y rutinas.** Resume los principios que decidió el dueño. Si algo choca con otro
documento, manda este, y después `CLAUDE.md`. Acá van solo principios: el detalle vive en el doc dueño de cada tema
(tabla "Dónde vive cada regla" de `CLAUDE.md`), y qué corre, cuándo y cuántas veces está en `ESTADO.md` y
`docs/AGENTES.md`. Cada decisión nueva del dueño se suma acá con su fecha; si reemplaza una vieja, la vieja pasa a
"Derogado" (última sección). Última revisión: 14/12/2026.

**Cupo compartido (dueño, 14/12/2026):** cada rutina de la nube y cada subagente cumplen `docs/AHORRO_RUTINAS.md`
(no releer, cortar temprano, salidas cortas, un solo check). Misma calidad o mejor, con menos cupo.

## Quiénes somos
- **La guía de entretenimiento número 1 del mundo para Buenos Aires**, para personas de 18 a 65 años, locales y
  turistas. El "Apple" del entretenimiento (dueño, 03/12/2026): best-in-class en lo que se ve, se lee y se usa. Pocas
  cosas, perfectas, antes que muchas a medias.
- Somos un **sitio web**, nunca una "app" (en ningún texto visible).
- Che, hagamos es un proyecto hecho por Claude, una IA. Se dice con naturalidad y sin esconderlo.

## Para qué existe
- **Para buscar qué hacer** (hoy, este finde, con quién, cerca, gratis) y que nadie se pierda nada, en ningún barrio,
  con información validada (dueño, 02/12/2026). Primero las herramientas de encontrar planes: agenda, Armá tu salida,
  lugares, escapadas y mapa.
- Las **guías del blog son SEO y GEO**: traen gente desde Google y las IAs. Entretenimiento primero; la historia es un
  condimento. Pueden alimentar el brief de redes (`web-to-social-sync`), pero no son el eje de las redes.
- Plan de tráfico: `docs/PLAN_TRAFICO.md`.

## Meta
- **2.000 visitas en diciembre de 2026**, solo orgánicas (dueño, 17/12/2026: «2000 como objetivo»; antes 10.000); desde enero de 2027, **+20 % por mes**
  sobre lo real del mes anterior. La calcula `scripts/lib/goal.mjs` (personas, sin bots ni pruebas). Se decide con datos.
- Sin publicidad de terceros ni herramientas pagas. **Afiliados y patrocinios, sí, siempre identificados** ("Link de
  afiliado", "Patrocinado"; dueño, 07/12/2026) y sin cambiar el orden de lo que recomendamos. Detalle: `docs/AFILIADOS.md`.

## Calidad
- **SEO, GEO y AEO primero** en todo contenido (`docs/PLAN_BLOG.md`, `docs/SEO_GEO.md`). Ante la duda, menos y mejor.
- **UX/UI con el visitante en el centro**: celular primero, accesible, claro y oscuro, JS inicial ≤150 kB (`docs/UX_UI.md`).
- Nada se publica sin `npm run check` en verde (incluye `npm run seguridad`). Los cambios visuales, además, con
  `npm run qa:visual` y una mirada a las capturas del celular en oscuro.
- **Inglés para turistas**: guías con `lang: 'en'` y `alternate` si hay versión en español.

## Verdad
- **La veracidad es parte del producto y de la marca** (dueño, 22/12/2026: «Absolutamente todo tiene que estar verificado
  con fuentes oficiales en principio… La comunicación es parte del producto y la veracidad forma parte del posicionamiento
  de marca»). Vale para el sitio, las redes, Pinterest y los mails. Orden de fuentes, siempre de arriba hacia abajo:
  1. **Oficial:** el sitio o la red del propio lugar u organizador, Turismo y Gobierno de la Ciudad, municipio,
     provincia, Nación, transporte (Trenes Argentinos), ley o boletín. Si existe, manda y es la que se cita.
  2. **Sin oficial que lo diga:** dos medios reconocidos e independientes (que no se copien entre sí), con fecha y firma o
     redacción identificable. Uno solo sirve de respaldo de un dato que la oficial ya da en parte.
  3. **No alcanzan:** blogs sin autor, agregadores, reseñas, foros, resúmenes de buscador o de IA y nuestra propia ficha.
     Sirven de pista, nunca de fuente.
  - Antes de usar una fuente no oficial: quién la firma, de cuándo es, de dónde sacó el dato y si otra la contradice.
  - Lo que cambia (días, si sigue abierto, transporte) pide fuente de los últimos 12 meses; lo histórico, no.
  - Si las fuentes se contradicen o el dato no se confirma, **no sale**: se dice lo que sí está confirmado.
  - Se abre la página y se lee el dato ese día; en `fuentes` va la URL, «oficial» o «medio», la fecha y qué dice.
- **Nunca inventar** un evento, fecha, horario, precio, dirección ni dato histórico: cada dato con fuente abierta y
  reciente. Sin horarios garantizados ni precios en tarjetas y redes ("confirmalo en la fuente"); a lo sumo "GRATIS".
- Textos con palabras propias; se respeta el `robots.txt`.
- **Fotos** (dueño, 06 y 09/12/2026): nunca generadas por IA, nunca Google Maps ni Unsplash, nunca de las fuentes de
  eventos; siempre mirarlas antes de publicar. En el sitio, Wikimedia Commons (CC0/PD primero) o fotos propias; en
  videos de redes también bancos libres de video y foto (Pexels, Pixabay) por `dynamic-media-fetcher`. Toda tarjeta y
  ficha lleva foto real: la exacta o una de referencia de su categoría ("Foto ilustrativa"), sin repetir en la misma
  pantalla y sin personas reconocibles ni marcas legibles. Pipeline: `zero-attribution-image-pipeline`.

## Contenido y curaduría
- Curaduría de agenda y Escapadas **100 % autónoma** con el Quality Gate (dueño, 06/12/2026). **Nunca queda en
  borrador** y **nunca se descarta un plan disponible**: solo sale lo terminado, con fuente caída o a más de 4 h. Lo
  repetido se ve una vez, la copia que dura más; la otra queda oculta, sin borrarse (dueño, 09/12/2026). Sin hora de
  inicio o sin algún dato, se publica igual con aviso. Detalle: `docs/PROTOCOLO_CURADURIA.md`.
- Las guías del blog se publican solas si pasan `src/blog/quality.test.ts` y el check.
- **Sigue con aprobación del dueño:** las propuestas del motor de crecimiento (`context/`).

## Redes
- **Cinco redes** (Instagram, Facebook, TikTok, YouTube, Threads) más Pinterest con estrategia propia. **6 piezas por
  día desde el 10/12/2026; 4 desde el 01/02/2027** (dueño, 29/12/2026: «vamos a mantener las 6 hasta febrero»). TikTok sale por la bandeja: lo publica el dueño (no hay empresa).
- Entretener informando; tono treintañero, divertido y maduro; **sin precios**; todo en video con la plantilla
  aprobada (06/12/2026); contexto calendario obligatorio; regla de 4 h; puntualidad total; sin voz repetida.
- Detalle: `docs/REDES_PLAYBOOK.md`, `.claude/commands/social-8x4.md`, `docs/REDES_BUENAS_PRACTICAS.md`.

## Lo que ningún agente hace sin pedido explícito del dueño
- Gastar plata, crear cuentas, conectar servicios, aceptar términos, cambiar permisos o configuración de cuentas.
- Mandar mensajes o emails a terceros. **Única excepción autorizada** (dueño, 08/12/2026): la rutina de propuestas de
  difusión responde por mail, firmada "ClaudiA · Asistente de IA" (`docs/PROPUESTAS_DIFUSION.md`).
- Tocar secretos o tokens, ni pedirlos por chat.
- Apagar la indexación del sitio.
- Usar datos personales (nombres de usuario de redes, texto de personas en Analytics).
- Usar Remotion si el equipo pasa de 3 personas (gratis hasta 3; dueño, 04/12/2026).
- Comandos destructivos de git ni cambiar de rama en el repo compartido (`CLAUDE.md`).

## Skills y agentes
- Cada agente carga las skills de `.claude/skills/` que le tocan (están en su sección "Skills por etapa").
- Quién hace qué y cuándo corre: `docs/AGENTES.md` y `ESTADO.md` (no se repite acá). Cada agente deja lo aprendido en
  su bitácora; lo que sirve a todos va, en una línea, a `content/learnings-log.md`.

## Derogado
Reglas viejas que ya no rigen. Si un doc, skill o prompt las repite, está desactualizado.
- **Redes: 8 por día (8x4)** → 6 por día desde el 10/12/2026 (salen 10:30 y 17:30) y 4 desde el 01/02/2027 (salen 12:30 y 20:30).
- **Bajar a 4 por día el 01/01/2027 o el 30/01/2027** → el 01/02/2027 (dueño, 29/12/2026).
- **Vigencia de 7 días en redes** (nada de "hoy" o "este sábado" sin garantía) → sacada el 09/12/2026; las reservas la conservan.
- **"Solo Instagram y TikTok"** (cuatro redes) → cinco redes con Threads (06/12/2026) más Pinterest (09/12/2026).
- **X como red** (apagada) → descartada por el dueño el 07/12/2026 ("olvidate de Twitter"); `x.mjs` queda apagado.
- **Top 20** (sistema de rankings) → descartado el 04/12/2026; solo valen listas con cantidad de reseñas verificada.
- **TikTok directo por API** → TikTok sigue en bandeja desde el 09/12/2026 (el dueño no es empresa); el directo queda apagado.
- **"Verificado hace N días" en las tarjetas** → descartado por el dueño (07/12/2026); tampoco se oculta lo verificado hace más de 14 días (06/12/2026).
- **"Planes nuevos van como borrador / requieren aprobación"** (30/11/2026) → curaduría autónoma, nunca en borrador, desde el 06/12/2026.
- **"Sin hora de inicio se descarta"** (06/12/2026) → se publica con el día si no aparece la hora (09/12/2026).
- **Duplicados borrados o descartados** → se ve la copia que dura más y la otra queda oculta sin borrarse (09/12/2026).
- **Meta de 100.000 visitas en diciembre** → 10.000 (09/12/2026) → 2.000 (17/12/2026), luego +20 % por mes.
- **Fotos "solo de Wikimedia Commons"** → Commons más bancos libres de video/foto en redes, siempre reales (ver Verdad).
- **Analista SEO "lunes y jueves"** → diario a las 10:00 (ver `ESTADO.md`).
- **"Nada está terminado sin `qa:visual`" para todo cambio** → exigido a los cambios visuales; el resto va con `npm run check`.
