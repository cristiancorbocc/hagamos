---
name: hagamos-redes-alcance
description: Use when planning, producing, packaging or reviewing any Che, hagamos social piece, and once a month for the benchmark of similar accounts. Reach first - every piece is built to be shown to people who do not follow us (Reels and trial reels, TikTok For You and search, Shorts and YouTube search, Facebook Reels, Threads recommendations, Pinterest search). Holds the per-network discovery rules, search phrases, the brand video, YouTube long form, venue collabs and the monthly benchmark loop.
---

# Che, hagamos: redes con alcance primero

**Dueño, 11/12/2026:** "no llegamos a 20 seguidores en cada una de las redes… En todas las redes tenemos que pensar en
ampliar el público, no en comunicar a nuestros seguidores." Las redes existen para que gente nueva conozca y use
chehagamos.com. Esta skill manda sobre cualquier consejo de las skills genéricas de redes (`social-media-skills:*`),
que se usan como consulta. Nunca afloja las reglas fijas: plantilla aprobada (voz de Elena, subtítulos abajo, cierre a
la web), fotos reales, nada inventado, sin precios ni horarios garantizados, contexto calendario, zonas seguras.

**Dueño, 13/12/2026** (0 compartidos en 60 piezas, carruseles de IG con 5 a 8 de alcance, los mismos parques): **nada
repetido en el mes** (lugar 30 días, tema una vez por semana: `sin-repetir.mjs`, lo frena `validate.mjs`), **Instagram
solo reels**, **6 por día del 14/12 al 31/12 y 4 desde el 01/01/2027** (dueño, 13/12 tarde; moldes aprobados en `docs/REDES_MOLDES.md`), historia o "ayer y hoy" hasta 2 por semana sin lugares
repetidos, opinión editorial en Threads con argumento y sin rankings inventados, estudio de cuentas mensual con la vara
del dueño (`content/social/referentes/cuentas.json`, `vara`: influencers con cara, no para copiar) y grupos de Facebook
no viables (Meta sacó la API de grupos el 22/04/2024). Detalle: `docs/REDES_PLAYBOOK.md` §4.

## 1. La pregunta de cada pieza
"¿Dónde la ve alguien que no nos conoce, y por qué se queda?" Si la respuesta es "solo en el perfil" o "solo la ven
los seguidores", esa pieza no va (hoy). Métrica principal: **alcance a no seguidores** y **personas que llegan al
sitio** por pieza (`por-pieza.mjs`); después, retención y compartidos. Los "me gusta" de seguidores no cuentan.

## 2. Superficie de descubrimiento por red

| Red | Dónde nos ve gente nueva | Pieza | Qué no sirve hoy |
|---|---|---|---|
| Instagram | Reels (pestaña y Explorar) y **reels de prueba** (solo no seguidores) | Reel 12–20 s, en loop | Carrusel: prohibido desde el 14/12/2026 (dueño; 5 a 8 de alcance contra ~70 de los reels) |
| TikTok | "Para ti" y **buscador** | Video de hasta 45 s con relato completo (dueño, 22/12) o modo foto (también entra al "Para ti") | Videos sin palabras de búsqueda |
| YouTube | Feed de Shorts, **búsqueda** y Google; tráiler del canal | Short con título buscable + video largo atemporal | Resumen del finde (vence y nadie lo busca) |
| Facebook | Reels recomendados | Reel con subtítulos y más datos útiles (público 35–65) | Post de texto o link solo |
| Threads | Recomendados y etiqueta de tema | Texto primero (`threads.mjs`); opinión editorial con argumento OK (dueño, 13/12/2026) | Rankings inventados |
| Pinterest | Búsqueda (atemporal) | Pin 2:3 propio (`docs/PINTEREST_ESTRATEGIA.md`) | — |

**Cortes por red:** hoy un solo video de 21–25 s sirve a las cinco (entra en el rango de TikTok y queda cerca del de
Reels). El corte corto para Reels y Shorts (12–16 s, sin silencio final para que empalme) se **prueba** antes de
hacerlo regla: prueba P5 de `context/ciclo-semanal.md` (retención y alcance a no seguidores, corto contra actual).

**Reels de prueba:** ya están programados (`scripts/social/reels-prueba.mjs`, 1 por día), pero Instagram los habilita
recién con **200 seguidores** (`SEGUIDORES_MINIMOS`). Hasta entonces todo sale como reel normal, que también llega a no
seguidores por la pestaña Reels. Al pasar los 200, la comparación de los lunes decide si suben a 2 por día.

## 3. Palabras de búsqueda (TikTok, Instagram y YouTube son buscadores)
- Cada pieza lleva **una frase que la gente escribe** ("qué hacer hoy en Buenos Aires", "planes gratis en Buenos
  Aires", "bodegones en Boedo", "San Telmo de noche"). Sale de lo que se busca de verdad: `content/seo/prioridades.md`
  y Search Console (`analista-seo-geo`), nunca inventada.
- Va en: la voz (TikTok y YouTube transcriben lo que se dice), el primer renglón del texto, el título de TikTok y de
  YouTube y el texto alternativo. **No** se agrega a la portada (la portada es barrio · momento, plantilla aprobada).
- Hashtags: pocos y de búsqueda real (`#QuéHacerEnBuenosAires`, el barrio), nunca genéricos (`#fyp`, `#viral`).

## 4. Gancho para desconocidos
Quien no nos sigue no sabe qué es Che, hagamos: el primer segundo tiene que valer solo (un dato, una pregunta, el
lugar en movimiento). Nada de "como siempre", "hoy les traemos" ni saludos a la comunidad. El cierre dice dónde está
todo: chehagamos.com (rota según `voz_registro.json`).

**Motivo para entrar (dueño, 11/12/2026: "arrancá con todo"; las redes trajeron 10 de 271 visitas en diciembre).** El
cierre no es solo la marca: dice **qué hay en la web que el video no muestra**, con un número real ("los 15 planes
gratis del finde", "los 20 del 31 de diciembre") contado de la página a la que manda. Cuando faltan 21 días o menos
para una fecha especial (`src/events/fechas.ts`: Navidad, 31/12, Año Nuevo, Reyes, findes de enero), al menos 2
piezas por día mandan a **esa página de fecha**: suma visitas y le da señales a Google justo antes del pico. El link
va donde se puede tocar (Threads tarjeta, descripción de YouTube, Pinterest, Facebook) y en Instagram y TikTok se dice
"link en el perfil" con la bio apuntando a la misma página esos días (`docs/REDES_BUENAS_PRACTICAS.md`, links limpios).
Se mide con `por-pieza.mjs`. **Control (19/12/2026, M-1912):** `scripts/social/motivo-fecha.mjs <fecha> --aplicar` reescribe el cierre y elige los links; `validate.mjs` **avisa** (⚠, no frena: un turno vacío es peor) la leyenda sin «link en el perfil» y el día con menos de 2 piezas a la página de fecha (desde la cola del 21/12). Las 2 piezas de fecha tienen que ser **de la fecha**: no se cuelga Navidad de una pieza de otro tema (veto del orquestador, 19/12). **Bio de fiestas (20/12):** `/ig` y `/tt` siguen solas a la página de la fecha (`BIO_DE_FIESTAS` en `functions/_middleware.ts`, detalle en `docs/IDENTIDAD_PERFILES_REDES.md`).

## 5. Video de presentación (fijado)
60–90 s: qué es, cómo se usa (agenda, Armá tu salida, mapa, juegos) y "entrá a chehagamos.com". Material real:
grabaciones de la web (`playwright-cli` graba video), fotos del sitio, voz de Elena, música propia. **16:9** como
tráiler del canal de YouTube (lo ven quienes no están suscriptos) y **9:16** fijado arriba en Instagram, TikTok,
Facebook y Threads. Guion con OK del dueño antes de armarlo. Se rehace cuando cambie algo grande del sitio.

## 6. YouTube largo atemporal
4–8 min, 16:9, con capítulos. Temas que se buscan todo el año y que ya tienen guía en el blog ("Qué hacer en Buenos
Aires gratis", "San Telmo en un día"): el video y la guía se enlazan entre sí. Uno cada una o dos semanas. Cada video
largo se corta en 2–3 Shorts que lo enlazan como "video relacionado". Título con la frase de búsqueda primero.

## 7. Colaboraciones con lugares
Publicación compartida de Instagram con el lugar del plan: llega a sus seguidores y a los nuestros. Candidatos: lugares
con cuenta propia activa y relación con el plan publicado. **Cada contacto lo aprueba el dueño** (mensaje saliente):
se proponen en `content/social/colaboraciones.md` con el lugar, su cuenta, la pieza y el texto del pedido.

## 8. Estudio mensual de cuentas similares (loop de aprendizaje)
**Primer lunes de cada mes** (lo corre la rutina de redes, `.claude/commands/social-8x4.md`):
1. Por red, 3 a 5 cuentas parecidas que crecen: guías de planes, agendas culturales y cuentas de ciudad, de Buenos
   Aires y de otras ciudades grandes. Solo datos públicos, sin iniciar sesión ni seguir cuentas.
2. De cada una: qué formatos le dan más alcance (vistas contra seguidores), duración, gancho, texto en pantalla,
   frase de búsqueda, frecuencia y cómo cierra. Mirar 2–3 piezas con `watch` si hace falta.
3. Sacar **3 prácticas para probar** (nunca copiar contenido, fotos, música ni frases): cada una entra como prueba
   (`TESTING` en `content/social/formatos_activos.json` o una P del `context/ciclo-semanal.md`), con métrica, umbral y
   cierre a 2 semanas. Lo que gana se queda y lo que pierde se archiva.
4. Informe corto en `content/social/referentes/AAAA-MM.md` (cuentas, prácticas, pruebas abiertas, resultado de las del
   mes anterior). El resumen del lunes lo menciona.

## 9. Antes de publicar (además del circuito de calidad)
- [ ] La pieza va a una superficie de descubrimiento de su red (tabla 2).
- [ ] Frase de búsqueda real en la voz, el primer renglón y el título.
- [ ] El primer segundo se entiende sin conocernos.
- [ ] Cierre con chehagamos.com y link medido (`docs/REDES_BUENAS_PRACTICAS.md`).
- [ ] El cierre da un motivo concreto para entrar (lo que hay en la web y el video no muestra); cerca de una fecha
      especial, 2 piezas por día van a su página (sección 4).

- **18/12/2026 (dueño):** el ciclo aprende solo y la meta es el seguidor nuevo en todas las redes: pesos de moldes por seguidores en `content/social/datos/moldes-pesos.json` (70 % explotar, 30 % explorar; `docs/REDES_MOLDES.md`).
- **19/12/2026 (dueño):** mejora semanal con los aprendizajes. Meta no da seguidores ni impresiones por reel (sonda real, `content/social/meta-sonda.json`): la suba diaria de seguidores de Instagram se reparte según el alcance de cada pieza. LEARNINGS se rehace en cada turno con «Semana contra semana» y la tabla «Molde»; los lunes 06:00 la rutina escribe hasta 3 «Ajustes de la semana» medibles en `remotion/moldes/auto/BRIEF_AGENTE.md` y al lunes siguiente anota si se cumplieron.
