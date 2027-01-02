# Bitácora del orquestador

Lo más nuevo arriba. Cada entrada: estado general, qué se despachó a quién, qué se verificó (con el número), la
mejora del día y lo que queda a verificar. Rol: `.claude/agents/orquestador.md`.

## Orquestador (01/01/2027 11:30) · corrida completa (viernes: contenido · día 1: auditoría de coherencia)

**Estado: 🟡** (el parte da 3 rojos y ninguno es de hoy: la puntualidad de la semana, el resumen semanal del 28/12 y 2 planes terminados en la alarma de Google. 0 alarmas abiertas).

- **Verificado de ayer:** el CI de 7371f76d y los siguientes está en verde (`fe19154a` success) y la #124 está cerrada (0 avisos `alarma`). Los turnos del 31/12 y del 1/1 salieron en las 5 redes, y la cola de 24 h valida.
- **🔴 Puntualidad 88 % → causa encontrada y arreglo propio.** Instagram da 0 % con 1 sola muestra (lo sube el dueño a mano: es ruido), y Threads da 73 % por el token caído del 27 al 29/12. Lo nuevo: el **extra de las 23:00 del 30/12 (`2026-12-30-9`) salió 9 a 20 h tarde**, una red por turno el 31/12 (link a fin de año, así que todavía servía). `redes-extra-23.yml` pidió el turno a las 22:45 contando con que el robot tardaba 10 a 14 min en bajar el repo, pero desde el 24/12 baja solo los videos del turno: arrancó 22:48 y no publicó antes de hora (log de la corrida 52880983491: «nada pendiente»). Los dos flujos de una vez, `redes-extra-23.yml` y el trabajo `extra-fiestas` de `redes.yml`, se borraron, como decía su comentario. Aprendizaje en `learnings-log.md`: un disparo anticipado no puede contar con cuánto tarda otro paso.
- **🔴 Páginas clave en Google → arreglo propio del control.** La Feria de Mataderos del 27/12 y el Mercado Navideño daban rojo por cortar impresiones, pero terminaron y el sitio las retiró: en producción dan **404**, lo esperado. Ahora `scripts/indexacion.mjs` consulta el código HTTP: una página retirada sale verde, y una fija (portada, agenda, meses o fechas) que da 404 sigue en rojo. Hay test con el caso real (`src/content/indexacion.test.ts`, 7/7). El rojo se va con el `indexacion.json` de mañana a las 04:30 (a verificar).
- **🟡 Cobertura de la agenda → `curador-agenda` (35ab2d407, 77b9d8e5e).** Barrió Fever y Ticketek y sumó 2 planes verificados (Tardes de ópera en La Biblioteca Café y Percepción Expandida en el Picadero). Palacio Libertad reabre el 23/1, así que Salón Nacional y Tita Merello ya no figuran abiertos en enero. **Verificado en el parte de las 12:25:** cobertura 🟢, 90 % con hora (meta 90) y 65 % con costo (antes 63; meta M-3112 80 % al 07/01). Passline y Alternativa Teatral no se barrieron.
- **Control del viernes · contenido (5 fichas al azar):** las 5 dan 200, con fuente que abre y coincide, sin «app», sin precios y sin nada vencido. **Las fotos estaban mal** (las miré): una glorieta del Jardín Botánico de **Singapur** en el banco `musica` (Lunes de Jazz), una cancha de bolos techada en `ref-aire-libre` (Skatepark) y un vaso vacío, sushi y pizza para The Cavern. → `guardian-sitio` (e6633698b): sacó **203 de 764** fotos de los bancos que nombraban otro país o no eran de su categoría y las repuso con fotos de Argentina, que miró. Test `fueraDeArgentina.test.ts`. **Verificado en el build:** Lunes de Jazz muestra `musica-45` (una trompeta), `musica-04` no aparece en ninguna página (0) y la cobertura de fotos sigue al 100 %. 🟡 Quedan dos cosas. No hay banco de bares: The Cavern muestra té y empanadas, y quedó como propuesta `ref-bar` en la bitácora del guardián. Y el margen del banco es corto: 374 fotos para 349 lugares sin foto propia. La fuente del Skatepark es de 2023 (entra en la revisión rotativa).
- **Auditoría de coherencia (día 1):** 9 líneas de `.claude/` daban reglas viejas y se corrigieron: meta de 10.000 en vez de 2.000, «Instagram y TikTok» en vez de las 6 redes, carruseles en Instagram y publicación directa de TikTok. Además, `docs/PRINCIPIOS.md` y `.agents/product-marketing.md` pasan a la meta de 2.000 que decidió el dueño el 17/12. No toqué los carruseles de TikTok en `social-8x4` (no figuran en «Derogado»; decidir eso sería cambiar un criterio).
- **Check:** el 1.º y el 3.º intento frenaron porque el test de fotos del guardián estaba a medio escribir y porque el borrado del flujo quedó fuera del índice tras un autostash. El 4.º dio 3195 tests en verde, con peso, idioma, ortografía, JSON-LD, SEO y seguridad bien.

**Mejora del día (M-0101):** las IAs ya son el primer canal (503 sesiones en 7 días, ▲970 %), y el 61 % cae en páginas de fecha que quedaron atrás. → `analista-seo-geo` (e7dd0a8fc): las fechas pasadas enlazan el mes en curso, gratis y hoy, el primer párrafo dice cuántos planes de la semana son gratis, se sumó la FAQ «¿Qué hacer ahora?» y `llms.txt` lista los meses. Meta: IAs ≥ 400 sesiones del 02 al 08/01 y rebote ≤ 30 % (`M-0101-ias-post-fiestas`, lectura 09/01).

**A verificar (23:30 y mañana):** la alarma de indexación en verde con el json de las 04:30; el CI de los 4 commits de hoy; los turnos del 1/1 en las 5 redes y la cola del 2/1; `/agenda/fin-de-ano` en producción con los enlaces nuevos.

Nada nuevo para el dueño (sigue el link de la bio de Instagram, pedido el 31/12).

## Orquestador (31/12/2026 11:30) · corrida completa (jueves: medición)

**Estado: 🔴 → 🟡** (el parte da 2 rojos y hay 1 alarma abierta: #124, CI en rojo 6 corridas seguidas).

- **🔴 CI en rojo (alarma #124) → arreglo propio.** Frenaba en `npm run seguridad` por `npm audit`: 1 alta en la raíz (`js-yaml` 4.3.2, de eslint, GHSA-2xrw-5p2q-h55j) y 6 en `remotion/`, todas por `ws` 8.23.0 (4 avisos, arreglado en 8.23.4). Remotion 4.0.553, la última, sigue fijando `ws` 8.23.0, así que subir Remotion no alcanza: `override` `"ws": "8.23.4"` en `remotion/package.json` (como el de `semver`) y `npm audit fix` en la raíz (`js-yaml` 4.3.3, más minimatch y glob en parches; solo el lockfile, sin dependencias nuevas). **Verificado:** `npm audit --audit-level=high` da 0 altas en los dos (en `remotion/` quedan 2 moderadas, que no frenan). La #124 se cierra sola con la próxima corrida verde del CI.
- **🔴 Puntualidad de la semana (84 %) → anotado, no se despacha.** Threads tiene 69 % del 24 al 30/12 por el token caído del 27 al 29 (volvió el 30, con el turno de las 08:00 en hora); se va solo con la ventana. Instagram da 50 %, pero con 2 muestras (lo sube el dueño a mano): es ruido. El resto está entre 89 y 91 %.
- **🔴 Indexación → `analista-seo-geo`:** `/agenda/finde-6-y-7-de-febrero` aparece como «rastreada, sin indexar». `/agenda/san-valentin` en 🟡 por noindex: es a propósito (página «lejana» de `fechas.ts`), no se toca. **Causa: no hay error técnico** (200, canónica, index, 96 planes, en el sitemap; Google la rastreó el 24/12). El finde 13-14/2 tiene los mismos enlaces y está indexada, así que es una decisión de Google sobre una página a 37 días. El analista la enlazó desde `/agenda/carnaval` y `/agenda/findes-largos`, con test (819d5c9). Se relee `indexacion.json` el 07/01.
- **🟡 Cobertura de la agenda → `curador-agenda`:** el barrido de boleterías no corre desde el 30/12, y en los próximos 14 días el costo confirmado está en 59 % (meta 80). **Verificado en el parte de las 12:33:** el barrido de hoy abrió 74 de 82 fuentes (no abrieron Bellas Artes, The Roxy, La Rural, AllAccess Vorterix, Museo Evita, EntradaUno, Gran Rex ni Tadrón). Entraron 14 planes, 5 de ellos de Hasta Trilce, que tenía 0 (e4a57f5a). El costo confirmado subió de 59 a **61 %**, y llega al 63 % cuando el robot de las 03:30 aplique `costos.json`. Hay unos 35 nombres de Ticketek sin cruzar, casi todos de la costa o del interior.
- **🟡 anotados:** el reporte diario de las 08:00 sigue con «GitHub no contestó» (lo miro a las 23:30). La agenda desde la PC volvió: subió hace 1 h, así que se cierra el amarillo de ayer. La copia corta (shallow) del repo: el `--unshallow` tardó más de 9 min en la nube y lo corté (las edades del parte pueden salir corridas).
- **Control del jueves · medición:** los 4 eventos clave llegan a GA4 (28 días): `select_content` 516, `directions_click` 31, `compartir_whatsapp` 16 y `blog_cta` 10. `latest.json` trae `traffic` (Google 369, IAs 456 en 7 días) y `nav` llega (115 eventos, 59 usuarios), así que la medición `menu-nav` queda cerrada. Los links de las piezas llevan UTM (`link-medido.mjs`; `/ig`, `/tt`, `/yt`, `/fb` y `/th` en producción dan 302 con la UTM de cada red, comprobado con curl). **Hallazgo:** las 47 visitas desde la bio de Instagram en 28 días entran por el link directo (Instagram le agrega `link_in_bio`; 31 a la portada y 13 a `/agenda`), no por `chehagamos.com/ig`: ninguna llegó a `/agenda/fin-de-ano`. Cambiar la bio es un cambio de cuenta → 👤 al dueño. YouTube y TikTok: 0 sesiones en 28 días (los links no se tocan en Shorts ni en TikTok; ya se sabía).
- **Check:** el primer intento frenó por 3 palabras de títulos reales de la agenda (arcoiris, ricotero, raquetazo), que se sumaron al diccionario. El tercero dio 3181 tests en verde, con lint, tipos, build y peso bien; JSON-LD, SEO y `npm run seguridad` (con red, o sea con `npm audit`) también en verde. La ortografía frenó solo por 3 palabras de planes que el curador estaba sumando en ese momento sin commitear (mentalismo, autoficción, chanson): son suyas y las resuelve él en su commit.

**Mejora del día (M-3112):** el costo confirmado en la agenda de los próximos 14 días está en 59 % (meta del parte 80 %). Las IAs mandan 456 sesiones por semana, el 60 % a páginas de fecha, y lo primero que pregunta la gente es «¿es gratis?». → `curador-agenda`, con la fuente oficial y sin inventar. Meta: ≥ 70 % hoy y ≥ 80 % al 07/01 (`M-3112-costo-confirmado`). **Hoy no se llegó: 61 % (63 % después de las 03:30).** Según el curador, con estas fuentes no se llega a 80: unos 110 planes de Hoy Milonga, 25 milongas, 58 de Teatrina (que da 403), ferias y árboles no dicen el costo o no se dejan leer. La meta no se cambia: se lee el 07/01 y, si no llega, la decisión es la palanca (fuentes nuevas que digan el costo), no la meta.

- **🔴 nuevo, CI en rojo por otra causa → `guardian-ux`.** Con mi arreglo el paso de seguridad del CI ya da «dependencias sin fallas altas» (corrida 52988748115). Pero ahora frena `qa:flujos`, con 1 de 22 recorridos en rojo: en la portada se repite `/fotos/pool/sala-la-rural-01.webp` en la misma pantalla. Es la regla de fotos del dueño y la gente lo ve: despachado con la evidencia, para arreglar la causa con test y sin aflojar el control. **Causa:** «Últimos días» solo sacaba lo de «Esta semana», así que Boom Play salía también en «Los 3 de hoy», con la misma foto de La Rural. **Arreglo:** `ultimosDias` en `HomePage.tsx` saca también lo de hoy, con el test `portadaSinRepetir.test.tsx` (falla sin el arreglo) y el control de `qa-flujos.mjs` sin tocar (7371f76d). **Verificado en local:** `qa:flujos` 22 de 22 y `npm run check` en verde. El CI de ese push queda en curso al cierre.

**A verificar (23:30 y mañana):** el CI de 7371f76d en verde y la #124 cerrada (la portada sin foto repetida); el % con costo confirmado y el barrido de hoy en el parte; los turnos del 31/12 y del 1/1 en las 5 redes; el reporte diario de las 08:00.

> 👤 **Che, falta que el link de la bio de Instagram sea `chehagamos.com/ig`.** Las 47 visitas desde la bio entran por el link directo y la «bio de fiestas» no llega a Instagram. Propongo cambiarlo una vez y no tocarlo más. El paso a paso está en `pendientes-dueno.md`.

## Orquestador (30/12/2026 11:30) · corrida completa (miércoles: SEO/GEO/AEO)

**Estado: 🟡** (el parte da 2 rojos, pero los dos son de ventanas pasadas: Threads 62 % en hora del 23 al 29/12 y el resumen semanal del lunes, guardado 183 min tarde. Hay 0 alarmas abiertas).

- **Verificado de ayer:** los videos del 31/12 están en la cola: `validate 2026-12-31` da 7 de 7 sin ✗, y el PR #100 sigue abierto pero no hizo falta el plan B. **Threads volvió:** el turno de las 08:00 de hoy salió a las 08:01 (`turnos/2026-12-30.json`), así que el token ya está renovado. Lo saqué de `pendientes-dueno.md`, y el 62 % de la semana se va a ir solo. Las fotos de Escapadas: Commons anda a ratos. El 29/12 entraron Suipacha y Salto, y hoy da 429 de nuevo (también desde acá). No lo escalo: no hay ninguna escapada redactada esperando foto.
- **🟡 Año Nuevo flojo en la cola → `social-media-manager`:** el 1/1 tenía 1 de 6 piezas a `/agenda/ano-nuevo`. Cambió el link, los textos y el cierre de `2027-01-01-8` sin tocar el video (8aadfe56). **Verificado:** `validate 2027-01-01` da 6 ✓, sin aviso. Además arregló `motivo-fecha.mjs`, que tenía un import circular con `threads.mjs`, y le sumó un test.
- **Control del miércoles · SEO/GEO/AEO → `analista-seo-geo`:** «memphis bowling» y «orno» llegan por nombre a sus fichas y no se tocan (SA-09). «bib gourmand» lleva a su guía y «31 de diciembre» a fin-de-ano (pos 2,9, CTR 15,9 %). Con búsqueda web: en «qué hacer el 31 de diciembre» salimos 6.º. En «qué hacer hoy» y en «gratis esta semana» **no salimos**: aparecen Eventbrite, Quevibra, actividadesbsas, Bairessecreta y El Economista. Las dos consultas quedaron en `content/seo/prioridades.md`.
- **🟡 anotados:** la agenda desde la PC (Teatrina) lleva 49 h sin subir, porque la PC del dueño está apagada en las fiestas. Pasa a rojo a los 4 días: si el 01/01 sigue igual, va al dueño. El reporte diario de las 08:00 figura como «GitHub no contestó» (se mira a las 23:30). `ESTADO.md` bajó de 132 a 116 líneas: salieron los cambios del 21 y el 22/12, que siguen en `DECISIONS.md`.

**Mejora del día (M-3012):** «eventos locales gratuitos esta semana» tiene 128 impresiones en pos 10,1 y CTR 0,8 %. Para que `/agenda/gratis` responda eso, el título, el h1, la descripción, el primer párrafo y la FAQ ahora dicen «esta semana», con las fechas que se calculan en cada build. Antes decían «finde del 2 y 3 de enero» (5b59a5c9). **Verificado en el diff:** el título no queda fijo. Meta: pos ≤ 7 y CTR ≥ 3 % del 31/12 al 13/01 (`M-3012-gratis-esta-semana`). Esta medición absorbe la de la descripción del 25/12.

**A verificar (23:30 y mañana):** los turnos del 31/12 en las 5 redes; que Threads siga publicando; que la agenda desde la PC vuelva a subir; el reporte diario de las 08:00; que `/agenda/gratis` en producción diga «esta semana».

Nada nuevo para el dueño.

## Orquestador (29/12/2026 11:30) · corrida completa (martes: UX/UI)

**Estado: 🟡** (1 rojo en el parte: Threads 62 % en hora del 22 al 28/12, por el token invalidado que ya está pedido al dueño; 0 alarmas abiertas).

- **Verificado de ayer:** la alarma #63 está cerrada (0 avisos `alarma` abiertos). Bebop, después de la agenda de las 03:30: **57 fichas, todas con hora** (0 «a confirmar»). `validate` del 29 y el 30/12 sin ✗, así que 29-6 y 2026-12-30 ya se rearmaron. Las fotos de Escapadas (Commons) se miran mañana 30/12, como estaba previsto.
- **🟡 Fin de año flojo en la cola → `social-media-manager`:** `validate` daba 0 de 6 piezas a `/agenda/fin-de-ano` el 29, 1 de 7 el 30 y 1 de 7 el 31; la regla pide 2 por día, y es el pico del año (las IAs ya mandan 37 sesiones por semana, y redes → web bajó 41 %). Cambió el link y el cierre de 29-6, 29-8, 30-3, 30, 31-3 y 31, sin tocar los videos (6971bcf7, check en verde). **Verificado:** el 29 tiene 2, el 30 tiene 3 y el 31 tiene 3, sin el aviso de la regla.
- **🔴 a verificar a las 23:30: los videos del 31/12.** `validate 2026-12-31` da ✗ «falta el video» en 6 piezas. `moldes-auto` no las pasa a la cola porque 31-6 dura 46,2 s (el máximo es 45), y una pieza mala frena el paso de todo el día. El arreglo es el PR #100, de otra sesión, que tiene **conflictos (mergeable_state dirty) y no va a entrar solo**. No lo toco porque no es mío. Si a las 23:30 no está en main, plan B: reservas a la misma hora con `scripts/social/reemplazo.mjs` para cada turno sin video del 31. Va como amarillo para ingeniería de redes: que la cola pase las piezas buenas aunque una del día falle (no lo hago hoy para no chocar con #100).
- **🟡 Fallo chico (redes):** `node scripts/social/motivo-fecha.mjs <fecha>` no hace nada desde la línea de comandos («unsettled top-level await», parece un import circular con `threads.mjs`). Queda anotado para el próximo turno de ingeniería de redes. No frena la publicación.
- **Control del martes · UX/UI:** `npm run qa:flujos` da **22 de 22 recorridos en verde**. Para que corra en la nube, el Playwright del proyecto pedía el headless 1255 y apunté al 1243 del entorno (solo pasa acá; en Actions instala el suyo). Recorrido con mis ojos a 375×667, en claro y oscuro: `/agenda/hoy` → ficha («Antes que se pudra el corazón») tiene foto real, Gratis, «Mandar al grupo» y «Cómo llegar» a la vista, y volver deja en `/agenda/hoy`. Sin trabas.

**Mejora del día (M-2912):** `/agenda/este-finde` es la 2.ª landing (122 sesiones; las IAs mandan 56). Decía «2 y 3 de enero» y el feriado del viernes 1/1 estaba solo en la FAQ del pie. `guardian-ux` sumó bajo el título «El viernes 1 es feriado (Año Nuevo): planes de ese día →», que lleva a `/agenda/ano-nuevo`, sin cambiar el rango de «este finde» (9723f33e). **Verificado:** está en main y `ResumenLanding.test.tsx` da 10/10 (3 casos nuevos); el JS pesa 149,5 de 150 kB. Meta: rebote ≤ 15 % con ≥ 80 sesiones del 30/12 al 03/01 (`M-2912-este-finde-feriado`, lectura 04/01).

**A verificar (23:30 y mañana):** los videos del 31/12 en la cola (PR #100 o reservas); que la cola del 1/1 aparezca con 2 piezas a `/agenda/ano-nuevo`; las fotos de Escapadas (plazo 30/12); que Threads vuelva cuando el dueño renueve el token.

Nada nuevo para el dueño (el token de Threads sigue pendiente desde el 27/12).

## Orquestador (28/12/2026 11:30) · corrida completa (lunes: exactitud y redes)

**Estado: 🔴 → 🟡** (3 rojos en el parte: resumen semanal sin salir, Threads 65 % en hora y un turno de hoy tarde en Threads. El resumen se arregló y se verificó; Threads espera el token del dueño).

- **🔴 Resumen semanal (alarma #63) → arreglo propio.** El del 21/12 se cayó al guardar por un choque en `content/social/datos/LEARNINGS.md`: el robot de redes rehace ese archivo y el tablero de redes en cada turno. Ahora `semanal.yml` guarda con `EMPUJAR_PREFERIR_MAIN` en esos dos (gana main; se rearman en el próximo turno), con test en `horarios.test.ts`. El cron de hoy no había largado a las 11:45 (3 h tarde), así que lo disparé a mano: **verificado, la corrida 52319696736 terminó en verde** y `content/semanal/2026-12-28.md` está en main. #63 se cierra sola con la próxima pasada de `alarma.yml`.
- **🔴 Threads 65 % en hora (21-27/12) y 08:00 de hoy tarde:** la causa principal es el token invalidado del 27/12, que ya está en `pendientes-dueno.md` (no se repite). Lo demás → `social-media-manager`: en los formatos sin líneas de planes, Threads ahora usa el texto de Facebook de la pieza (sin link), con test; así se cierra el amarillo de ayer del texto genérico.
- **🟡 Video del 27-8 que faltó → `social-media-manager`:** el vale existía; `videos-del-turno.mjs traer` daba la pieza por salida sin mirar Threads y no la bajaba para el reintento. Arreglado con test.
- **Control del lunes · redes y marca** (`social-media-manager`): `2026-12-28` 12:30 y `2026-12-31-9` aprobadas; `2026-12-29-6` corregida, porque decía «Fachadas pintadas» sobre casas sin pintar. Ahora es «Villa Urquiza y Coghlan · Circuito a pie» y `moldes-auto` la rearma después de este push. `validate`: 28 y 31 en verde; 29 frena solo por 29-6 (rearmado pendiente) y 30, por `2026-12-30`, que rehace `moldes-auto`. El 31/12 tiene una sola pieza y el 1/1 ninguna: las escribe la rutina de las 06:00, 48 h antes.
- **Control del lunes · exactitud** (`curador-agenda`): **60 % bien (18 de 30; meta 90)**, con 4 errores corregidos en la ficha (Teatrina pioxi5 «gratis», BN tpwycd horario, Milion barrio y coordenadas, Campanópolis duración) y 8 incompletas. Hay errores repetidos en una misma fuente, así que se arregla el lector → `guardian-sitio`: Bebop (26 de 26 fichas «Hora a confirmar» aunque la web da la hora), BN (horario del encabezado en lugar de los días del texto) y Teatrina (JSON-LD cortado en 10 funciones). **Arreglados los tres, con test** (`src/events/{salas,agendasPropias,teatrina}.ts`; `vitest src/events` 573 en verde). **Verificado en dry-run:** Bebop, 30 de 30 con hora; BN, las 11 fichas con días y horas del texto. El corte de Teatrina se confirmó con WebFetch: Dos pa dos anuncia 44 funciones y teníamos 10. El caché de lecturas (`boleterias-leidas.json`) se renueva solo en ≤ 7 días.
- **Mediciones de hoy → `analista-seo-geo`:** `citas-ias-lunes` cerrada (312 sesiones desde IAs en 7 días; la medición semanal de otra sesión, con 60 respuestas leídas, da las **primeras citas con link**: ChatGPT 4 de 20 y AI Overviews 1 de 20; las páginas de fecha siguen primeras). `evento-filtro-embudo` cerrada: `filtro` llega a GA4 (253 eventos en 28 días); el embudo no se puede afirmar con `latest.json`. Títulos con CTR bajo (Open Park Land, Memphis): no se tocan por la regla SA-09 y porque se cambiaron hace menos de 14 días.
- **Orden:** `ESTADO.md` pasó de 136 a 115 líneas (salieron los cambios del 15 al 20/12, que siguen en `DECISIONS.md`).

**Mejora del día (M-2812):** `/agenda/hoy` es la 2.ª landing de las IAs (42 de 317) y tiene rebote 26 %. `guardian-ux` puso un botón arriba cuando hoy es fecha especial («Hoy es 31 de diciembre: qué abre, fuegos y cómo volver →» a `/agenda/fin-de-ano`; el 1/1 a `/agenda/ano-nuevo`). **Verificado:** test 12/12, peso JS 149,7 de 150 kB y lo miré en la captura a 375×667 en oscuro (a la vista, debajo del título). Meta: rebote ≤ 18 % con ≥ 40 sesiones del 29/12 al 04/01 (`M-2812-hoy-fecha-especial`, lectura 05/01).

**A verificar (23:30 y mañana):** #63 cerrada; `validate` del 29 y el 30/12 en verde cuando `moldes-auto` rearme 29-6 y 2026-12-30 (mirar la hoja nueva de 29-6 antes de las 15:30 del 29); los lectores arreglados en la agenda de las 03:30 (Bebop con hora); que la cola del 31/12 y el 1/1 esté escrita; las fotos de Escapadas (Commons), en el plazo del 30/12. El peso del JS quedó a 0,3 kB del tope: lo próximo que sume JS tiene que sacar algo.

## Orquestador (27/12/2026 11:30) · corrida completa (domingo: retro de la semana)

**Estado: 🟡** (1 rojo en el parte: el resumen semanal del 21/12, que se cierra solo el lunes 28/12).

- **Verificado de ayer:** la agenda corrió sin choque en main: el cron de las 13:49 UTC terminó en verde, así que la alarma #86 se cierra con la próxima pasada de `alarma.yml`. La corrida manual de las 06:45 UTC sí guardó en main (04:01 ART), pero quedó en rojo en el último paso, «Resumen de fuentes»: «Salas con datos propios: robots.txt no se pudo leer (fetch failed)». Fue un corte de red de una vez, porque a la tarde se leyó bien. Lo tomo como un caso aislado y no toco el criterio: si no contesta, es rojo. Las fotos de Gouin, Suipacha y Salto **siguen trabadas**: Commons sigue dando 429 desde la nube (la API y api.wikimedia.org; los thumbs sí bajan, pero sin licencia no sirven). No lo escalo todavía: si el 30/12 sigue igual, le preparo al dueño un solo comando para su PC.
- **🟡→ arreglo propio: Threads 70 % en hora** (20 al 26/12). El arreglo del 25/12 no alcanzaba: el 26/12 se saltearon igual 2 turnos. `2026-12-26-3`, a `/agenda/fin-de-ano`, quedó frenado como «repetido» de `2026-12-25-4`, a `/agenda/navidad`, porque los dos generan el mismo texto genérico («3 planes gratis que se terminan»). En las listas la clave era solo el texto, y para siempre. Hoy a las 15:30 iba a pasar lo mismo con `2026-12-27-6`. Ahora la clave de las listas es página + texto, con test (`threads.test.ts`, 31 en verde), y `2026-12-27-6` ya da otra clave. El otro salteo, `/juegos` 26-6 contra 25-7, es correcto: misma URL y mismo texto («¿De qué barrio es?») en menos de 7 días. **Amarillo anotado para redes:** en los formatos sin líneas de planes (cuenta, adivina, juegos) el texto de Threads sale genérico. Lo miro el lunes en el control de redes.
- **Retro del domingo (20-26/12 contra 13-19/12):** 596 sesiones (▲ 217 %), interacción 75 % (meta ≥ 60), permanencia 133 s (▼ 37 %, arriba de la meta de 90). Google 237 (▲ 90 %). **Las IAs, 220 sesiones: el 37 % del total y el canal nuevo de la semana**, que mandan sobre todo a este-finde, hoy, navidad y fin-de-ano (60 % a páginas de fecha). Redes → web, 15 (▼ 44 %, semana de fiestas, y P4 no llegó). Meta del mes: 1089 de 2000, con una proyección de 1514. **Qué funcionó:** empujar las páginas de fecha (M-1712 Navidad: 25 sesiones desde IAs y 11 clics de Google; M-2112 títulos con fecha: 39 clics en las 4 páginas). Va a learnings como estándar: la fecha exacta en el título y los enlaces internos a la página de fecha desde 10 días antes. **Qué no:** redes → web y WhatsApp (P2 y P4 ❌; el ciclo lo cierra `semanal.mjs` el 28/12). Robot 432x984: bajó a 3 sesiones y no se filtra.
- **Check:** `npm run check` en verde al segundo intento. El primero frenó por 9 palabras de títulos reales de la agenda importada (boogaloo, reprogramá, vaquita, therian, ghosteo, atorrante, flags, express, tablao), que se sumaron al diccionario.
- **Experimentos:** 21 con la lectura vencida, 14 sin datos. Los lee `semanal.mjs` el lunes 28/12. Si el martes siguen sin decisión, van al analista.

**Mejora del día (M-2712):** `/agenda/ano-nuevo`, la otra punta del pico, tiene 10 vistas contra 66 de fin de año, y para el 1/1 no había «qué abre». Lo despaché a `guardian-ux` (2d3c2a86). Cargó qué abre el 1/1, todo con fuente oficial leída hoy: subte de 8 a 22 h y Premetro hasta las 21 (la Ciudad); MALBA y Bellas Artes, cerrados; el Colón, sin visitas guiadas. Puso también los accesos «Qué abre el 1 de enero» y «Planes del 1 de enero» bajo el título. No hay tercer acceso porque no hay dato confirmado, y fin de año ya enlazaba a Año Nuevo. **Verificado en el build:** los 2 accesos y sus anclas, cada una con un solo id, y los tests de `ResumenLanding` 7/7. El presupuesto de JS queda muy justo (149,6 de 150 kB): lo anoto para ingeniería. Meta: ≥ 40 vistas del 28/12 al 02/01 (`experimentos.json`, lectura el 03/01). Threads, aparte, con su propia meta (`M-2712-threads-listas`): 0 repetidos falsos y ≥ 85 % en hora del 28/12 al 03/01.

**A verificar (23:30 y mañana):** que `2026-12-27-6` salga en Threads a las 15:30; la alarma #86 cerrada; el resumen semanal del lunes (cierra #63); el cronograma de Año Nuevo, que se relee el 29-30/12; las fotos de Escapadas (Commons).

Nada nuevo para el dueño.

## Orquestador (26/12/2026 11:30) · corrida completa (sábado: el finde)

**Estado: 🔴 → 🟡** (2 rojos reales de robots, arreglados con test; el rojo del resumen semanal se cierra solo el lunes 28/12).

- **Verificado de ayer:** Threads salió hoy sin «⊘ repetido» en listas; el «repetido» del 25/12 12:30 fue `/lugares/plaza-de-mayo`, que también había salido el 22/12, así que la regla estuvo bien. La foto propia de Gouin **sigue pendiente**: Commons da 429 y Flickr 403 desde la nube. Casa de la Cultura y Colón Fábrica del 26-27/12 ya estaban cargados. El cronograma de Año Nuevo se relee el 29-30/12.
- **🔴 Pistas de redes cortada** (dos corridas canceladas a los 10 min, en el checkout de ~5,9 GB) → arreglo propio: `pistas-redes.yml` hace checkout sin los videos, como la agenda y GA4. La disparé a mano a las 12:21: **verificado, terminó en verde**.
- **🔴 Alarma #86, agenda de las 03:30** → arreglo propio. GitHub largó el cron 10 h tarde (13:36 UTC) y chocó en `content/events.json` con la agenda desde la PC, que había subido 2 min antes una importación completa. No publicó. La agenda del día igual estaba al día por la corrida de las 06:45 UTC. Ahora `git-token.mjs empujar` acepta `EMPUJAR_PREFERIR_MAIN`: en un choque de esos archivos generados gana main, que es la versión más nueva, y si choca otro archivo aborta como antes. Tiene 2 tests en `horarios.test.ts` y lo probé con un choque real en un repo de prueba. La alarma se cierra con la próxima corrida verde.
- **🟡 falso que iba a pasar a rojo: Instagram 70 % en hora** → arreglo propio: `puntualidad.mjs` contaba como esperadas las 11 piezas frenadas por la pausa del dueño (24/12). Ahora una red «en pausa» no cuenta, con test. Instagram da 94 % y el total, 86 %.
- **🟡 Informe de datos de redes ciego** (decía «sin datos nuevos desde el 24/12», pero eso era solo Instagram) → `social-media-manager` (8fc8f79e). Ahora la frescura se mide por red (`scripts/social/frescura.mjs` con test, más la regla en `redes-datos.md`). Rehízo el informe con TikTok, YouTube, Facebook y Threads: escala ciudad-números, barrio-que-no y a-o-b; «Gratis» rinde poco en TikTok y YouTube. Cola del 27/12: `validate` 6/6, con un título de YouTube repetido corregido.
- **🟡 Cobertura de la agenda (no barrió boleterías)** → `curador-agenda` (cc070c90, b971b34b): sumó **14** (9 de Plateanet y 5 de Ticketek). Fever y Livepass ya estaban. AllAccess no abre. **Verificado:** la cobertura da 🟢 con 1069 vigentes. Las 4 palabras nuevas que frenaban la ortografía (country, financista, surf, uranistas) se sumaron al diccionario, igual que «necesitás», de una pieza de redes. `npm run check` dio verde al tercer intento: el primero frenó por el área de mi experimento («ux» no existe, va como «producto») y el segundo por esa palabra.
- **Escapadas** → `curador-escapadas`: Suipacha y Salto verificadas, pero **sin publicar** porque no tienen foto (Commons 429; la prueba pide 80 % con foto propia). Quedan en su bitácora para la próxima corrida.
- **Medición `google-fechas-1`** → `analista-seo-geo` (11732f90): ❌, no llega a 74 sesiones de Google por página. Search Console al 24/12: navidad 11 clics, fin-de-ano 16, nochebuena 8, ano-nuevo 4; en total 39, y `M-2112` pide 40 al 04/01. No tocó títulos: ano-nuevo se cambió hace menos de 14 días.
- **Control del sábado (el finde):** `/agenda/este-finde` tiene 57 planes en 20 barrios y `/hoy` 269, sin after office y sin «app». Las piezas del 26 y 27/12 validan. El «¿Domingo a la noche y mañana se labura?» del 27-8 está bien: el lunes 28 se trabaja.

**Mejora del día (M-2612):** `/agenda/fin-de-ano` es la landing con más rebote entre las grandes (26 %, 27 sesiones; navidad 16 %, feriado 8/12 8 %) y el pico es el 31/12. `guardian-ux` (ff7bf276) puso tres accesos bajo el título (Qué abre y qué cierra, Fuegos artificiales, Cómo volver) que bajan a las respuestas. Están a la vista a 375×667, en claro y oscuro. **Verificado en el build:** los 3 accesos y sus anclas. Meta: rebote ≤ 15 % con ≥ 60 sesiones del 27/12 al 01/01 (`experimentos.json`, lectura 02/01).

**A verificar (23:30 y mañana):** la próxima agenda de las 03:30 sin choque (alarma #86 cerrada); la foto de Gouin y la de Suipacha y Salto; retro del domingo: redes → web ▼ 56 %.

Nada nuevo para el dueño. Saqué el pedido del PASO 0 de la rutina de redes: el informe salió solo del 23 al 26/12, que era la condición.

## Orquestador (25/12/2026 11:30) · corrida completa (viernes: contenido)

**Estado: 🟡** (0 rojos en el parte; encontré 1 falla real en Threads que el parte daba como amarillo y la arreglé con test).

- **Verificado de ayer:** alarma #78 (CI) cerrada; solo queda #63 (resumen semanal), que se cierra el lunes 28/12. La agenda del 25/12 con checkout liviano tardó **14 min** (06:45 UTC, manual) y **13 min** (14:11 UTC, cron), por debajo del tope de 25 min. El «gratis» del árbol del Obelisco → `curador-agenda`: ni Turismo BA ni la nota de la Ciudad lo dicen, así que **se lo sacó** (regla de verdad). Fin 6/1 sostenido por «hasta Reyes», sin fecha de desarme. Cronograma oficial de Año Nuevo: **todavía no publicado** (se relee el 29-30/12).
- **Sitio:** 376 ms la más lenta, 1825 planes, guardián 2000 páginas sin problemas, cola de 24 h completa y validada, Pinterest 🟢. `/agenda/carnaval` en noindex es a propósito (fecha que todavía no toca: «noindex, follow»).
- **🟡→ arreglo propio: Threads 70 % en hora** (18-24/12, la peor red, al borde del rojo). Con `puntualidad.mjs` vi 7 turnos «⊘ repetido», 5 de ellos piezas a `/agenda/navidad`: `claveThreads` trataba las páginas de fecha especial como un plan (clave por URL, 7 días), así que la pieza 22-3 bloqueó 23-3, 24 y 24-6 en Nochebuena. La semana que viene iba a pasar lo mismo con `/agenda/ano-nuevo`. Ahora las fechas especiales (`FECHAS`), los meses, `/barrios/<b>` y `/hoy/<b>` son listas: se repiten por texto, no por URL. Test nuevo en `threads.test.ts` (28 en verde).
- **Control del viernes (contenido), 5 fichas al azar:** *El reverso de la memoria* (El Extranjero) y *La Previa de los Jueves* (Mapa Milonguero 2026): fuente viva y confirmada, solo se refrescó la fecha. **Saigón Noodle Bar**: fuente Instagram, foto ilustrativa de su categoría, texto limpio. **Guía de jazz en vivo**: actualizada el 13/12, sin relleno. **Escapada Uribelarrea**: fuentes vivas, pero con 4 frases sin respaldo («favoritos para un domingo largo de asado», «casas de ladrillo», «el domingo es el día más lindo», «picnic») → `curador-escapadas`, **corregido**: se sacaron las 4 frases o se ajustaron a lo que dice la fuente (Canal 26 y iProfesional). Además sumó **Gouin** (Carmen de Areco, 170 km, 125 min), con foto ilustrativa porque Commons devolvió 429: la foto propia queda pendiente.
- **Mediciones vencidas → `analista-seo-geo`, cerradas:** fichas terminadas (#14) ✅ (37 fichas, 3.642 impr. y 46 clics en 28 días; va a learnings); Colón EN (#11) y Bib Gourmand EN (#20) ❌ (sin filas en Search Console ni GA4). P2 ❌ (7 WhatsApp contra 10) y P4 ❌ (12 personas desde redes contra 25); el ciclo lo cierra `semanal.mjs` el 28/12.
- **Amarillos anotados:** redes → web ▼ 56 % (12 sesiones, semana de fiestas; P4 tampoco llegó): se mira en la retro del domingo 27/12. Robot 432x984: sigue en 4 sesiones, no se filtra. Meta del mes: 735 de 2000, proyección 1043.

- **Check:** `npm run check` en verde al tercer intento. El primero frenó por el contador de Escapadas (71 → 72 con Gouin) y por 1 error de tipos de mi cambio en `threads.mjs`; el segundo, por ortografía («sumale», voseo, y el dominio «economiasustentable», sumados al diccionario).

**Mejora del día (M-2512):** Threads a horario en la semana de Año Nuevo (arreglo de arriba). Meta: ≥ 85 % en hora y 0 «repetido» en listas del 26/12 al 01/01 (`experimentos.json`, lectura el 02/01). **Además, SEO** (`analista-seo-geo`): `/blog/playas-y-rios-cerca-de-buenos-aires` (179 impr., 1 clic, CTR 0,6 %, pos. 11,8) con título «Playas cerca de Buenos Aires: adónde ir por el día o el finde» y descripción nueva. Meta: CTR ≥ 1,5 % y ≥ 3 clics (`S-2512-playas-titulo`, 01/01).

**A verificar (23:30 y mañana):** que Threads salga en los turnos de hoy y de mañana que linkean listas (sin «⊘ repetido» en `puntualidad.mjs`); la foto propia de Gouin; los planes del 26 y 27/12 de la Casa de la Cultura y Colón Fábrica (nota «imperdibles» de la Ciudad, que el curador dejó anotada); el cronograma de Año Nuevo el 29-30/12.

Nada nuevo para el dueño. Saqué de `pendientes-dueno.md` el pedido viejo del 18/12 (ok a los videos de ese día): está vencido, y desde el 22/12 `moldes-auto` arma los videos y la cola sale completa.

## Orquestador (24/12/2026 11:30) · corrida completa (jueves: medición)

**Estado: 🔴 → 🟡** (2 rojos reales resueltos con arreglo y test; el rojo de Google es dato viejo de Search Console).

- **Verificado de ayer:** la importación de hoy aplicó el arreglo de días cerrados: el Grand Splendid (`tba-1omm0cg`) sale solo el 24/12 (su «gratis» viene de la etiqueta de Turismo BA, no del filtro de precio: correcto por la regla). Corporum Solidorum da 200 en producción; el 🔴 «Google no la tiene indexada (404)» es Search Console viejo, se va solo cuando Google vuelva a pasar. Cola de 24 h completa y validada, Pinterest 🟢, sitio 272 ms la más lenta, guardián 2000 páginas sin problemas.
- **🔴 CI de main rojo (alarma #78, 13:28 UTC)** → lo resolví yo. `search.test.tsx` buscaba «stand up en villa crespo» esperando cero resultados; la agenda creció y ahora tiene. El test usa la primera de una lista de combinaciones que hoy da cero y sigue fallando si ninguna da (16 en verde). La alarma se cierra sola con el próximo CI verde.
- **🔴 Agenda de las 03:30 cortada** (la corrida de las 06:45 UTC se canceló por el tope de 25 min; la de las 14:14 salió bien, 471 min tarde) → lo resolví yo. El checkout bajaba ~5,9 GB y tardaba 5 a 11 min (hoy 10,7). `agenda-diaria.yml` ahora hace checkout sin `remotion/moldes/auto` ni `public/redes/v` (5,5 GB que este robot no usa; mismo arreglo que M-2212 en GA4). **A verificar:** la próxima corrida con checkout < 2 min y total < 15 min.
- **Check (intento 1) frenó por ortografía de la agenda importada:** «reune» es errata (sumada a `ERRATAS` del importador y corregida en `events.json`); «studio» es nombre de bar (Coral bar studio) y «combinás» (voseo, de una ficha nueva del curador) van al diccionario. `npm run check` en verde al tercer intento.
- **Control del jueves (medición):** `latest.json` de hoy 04:46 ART, con `traffic` (7 fuentes) y redes por red con UTM. Los 4 eventos clave llegan: `select_content` 106, `compartir_whatsapp` 7, `directions_click` 5, `blog_cta` 2 (bajo: queda anotado). Robot sospechoso 432x984 (San Nicolás/BA, 4 sesiones, 2 s): es una resolución común de celular Android; **no lo filtro** para no sacar personas reales, lo miro el domingo (si sube a ≥ 8 sesiones, va al filtro).
- **Amarillos anotados:** Threads 72 % en hora (sigue en observación, arriba del 70 %); Firecrawl sin saldo hasta el 06/01 (los curadores usan el lector propio); permanencia ▼ 47 % (158 s, sigue arriba de la meta de 90 s); redes → web ▼ 44 % (15 sesiones).

**Mejora del día (M-2412):** fin de año y Año Nuevo → `curador-agenda` (2b1d0d5). Línea base con el filtro del sitio: 31/12 = 41 planes y 1/1 = 16, **0 gratis**. Sumó 12: 10 árboles de Navidad de barrio (la Ciudad: 17 árboles «hasta Reyes») + Te Deum y misa de Año Nuevo en la Catedral (AICA); el árbol del Obelisco extendido al 6/1. Quedan 53 y 28. Meta de ≥ 4 gratis no alcanzada, con evidencia: la Ciudad no publicó aún el cronograma de Año Nuevo y la API de LINDA del 1/1 trae 1 evento pago. Árboles y misas van sin «gratis» porque la fuente no lo dice (regla de verdad, sin cambio de criterio). Meta: ≥ 25 clics sumados del 28/12 al 02/01 (`experimentos.json`).

**A verificar (23:30 y mañana):** alarma #78 cerrada con el CI verde; la corrida de la agenda del 25/12 con el checkout liviano; el «gratis» del árbol del Obelisco (el curador de hoy no vio la palabra en la fuente: re-verificar o sacarlo); releer el 29-30/12 el cronograma oficial de Año Nuevo.

Nada nuevo para el dueño.

## Orquestador (23/12/2026 11:30) · corrida completa (miércoles: SEO/GEO/AEO)

**Estado: 🔴 → 🟡** (de los 2 rojos, uno era falso y se arregló el control; el otro quedó arreglado y commiteado, falta verlo en producción cuando termine la subida).

- **Verificado de ayer:** el reporte de GA4 (M-2212) da 🟢 al día. El informe de redes trae fecha 23/12, escrito por la rutina sin tocarlo a mano. Pinterest 🟢. Cola de 24 h completa y validada. Puntualidad semanal 93 %, Threads 79 % (🟡, sigue en observación). Alarma abierta: solo «Resumen semanal» (#63), que se cierra con la corrida del lunes 28/12.
- **🔴 falso: «Agenda desde la PC (Teatrina): nunca subió»** → lo resolví yo. La copia del repo era corta (`git fetch --unshallow` no terminó en 10 min, ~5,5 GB) y no veía el commit de la PC. Según la API de GitHub, la PC subió el 21/12 a las 12:01 (48 h: 🟡). Ahora `evaluarAgendaPc` da 🟡 «no se pudo medir: copia corta», en lugar de rojo, si no hay historia completa. Tiene test en `horarios.test.ts` (13 en verde). Teatrina real: 🟡, 2 días sin subir, porque depende de que la PC esté prendida.
- **🔴 `/agenda/cur-corporum-solidorum-cierre-nora-fisch` en 404** (2 clics y 6 sesiones de entrada) → `guardian-sitio` (71ab759). La causa: se borró a mano de la curaduría el 10/12, antes de que existiera `terminadas.json`. Ahora, dentro del tope de 40 (45 días y tope, sin cambios), van primero las fichas terminadas que traen gente. La que sale redirige a `/agenda/este-finde` desde el prerender, sin middleware. Verificado en el build: `dist/agenda/cur-corporum-…html` existe con «ya terminó». **Producción seguía en 404 a las 12:20**, porque la subida a Cloudflare de 60199dc estaba en curso. Verificarlo a las 23:30.
- **Control del miércoles (SEO/GEO/AEO)** → `analista-seo-geo` (2f1f527). Las 2 búsquedas con más impresiones son de marca y dan 0 clics: «al fondo bar» (255 impr., pos. 8,3) y «albamonte» (251, pos. 10,5). No se les tocó el título, por SA-09 (22/12) y porque tienen título nuevo de hace menos de 14 días; decisión correcta. A la final de polo (`/agenda/tba-qw6co2`, «a qué hora es la final», 100 impr., 0 clics) ahora la ficha le contesta la pregunta: sábado 12/12, anunciada a las 16:30 según Turismo BA. `clics-fichas-titulos` se cerró ❌ (0 clics en 5 fichas de marca) y `M-1111-cero-clics` también ❌. **AEO:** en las 3 consultas tipo IA («qué hacer hoy», «Navidad 2026», «31 de diciembre») no salimos. Citan Time Out, la Ciudad, Forbes, iProfesional y Fever. Hay una acción por consulta en `content/seo/prioridades.md`. `check-seo` sin avisos (2.277 indexables).
- **Check:** `npm run check` en verde (con mis cambios y los de los agentes).

**Mejora del día (M-2312):** Navidad es mañana y `/agenda/navidad` tiene 1 solo plan gratis → `curador-agenda`. Tiene que cargar lo que confirme la fuente oficial para el 24 y 25. Meta: ≥ 8 planes vigentes (≥ 5 gratis) hoy y ≥ 5 clics en la página del 23 al 27/12 (en `experimentos.json`).

**Resultado del curador (8ee59599):** la línea base estaba mal leída. `/agenda/navidad` ya tenía 49 planes, pero solo 1 gratis de verdad. Sumó 3 en San Nicolás: el árbol del Obelisco (gratis, 24 y 25) y las misas de Nochebuena y de Navidad en la Catedral (AICA; sin «gratis», porque la fuente no lo dice). El 24 queda con 5 gratis; el 25, con 2. Para el 25 no encontró más gratis verificable: casi todo cierra y el Parque de la Navidad no está confirmado para 2026. `test:agenda` 688 en verde. **Error de verdad encontrado:** `tba-1omm0cg` (Grand Splendid) sale el 25 y además gratis, aunque su horario dice «Viernes 25, cerrado». Despachado a `guardian-sitio`: el importador tiene que sacar los días que el horario marca cerrados, con test, y hay que corregir el plan ya.

**Días cerrados → `guardian-sitio` (31c40e00), verificado:** el importador de Turismo BA tomaba «Viernes 25, cerrado» como un día con función. También marcaba gratis por `precio_filtro=0`, aunque el enlace fuera una boletería. Ahora los días cerrados van a `cierra`; si no queda ningún día, el plan no sale, y con boletería solo es gratis si la fuente lo dice. Tiene test: `test:agenda` 692 en verde y `npm run check` en verde. Grand Splendid, Mirador Obelisco y Viva Frida quedan solo para el 24. Comprobé el Grand Splendid en `events.json`: `days` 24/12 y sin gratis. A Hot Wheels City le sacaron el gratis. **404 de Corporum Solidorum, verificado en producción:** da 200, y una ficha retirada (`tba-19xrp73`) da 301 a `/agenda/este-finde`.

**A verificar (23:30):** la importación de las 03:30 del 24/12 con el arreglo de días cerrados; `M-1010` (inglés de Navidad) vence hoy y no se leyó; Threads en hora.

Nada nuevo para el dueño. Sigue el PASO 0 de la rutina de redes, aunque hoy el informe salió solo.

## Orquestador (22/12/2026 11:30) · corrida completa (martes: UX/UI)

**Estado: 🔴 → 🟡** (de los 5 rojos, 3 quedaron resueltos y verificados; los otros 2, GA4 y el resumen semanal, ya tienen arreglo en el workflow y se verifican en su próxima corrida).

- **Verificado de ayer:** `moldes-auto` armó los videos del 23 y el 24/12 (validate de los dos días da 0; la corrida de las 12:55 UTC falló en 4 cortes del 24, pero los rearmó la siguiente). `cobertura.mjs`: la cola de 24 h está completa. Pinterest 🟢. El sitio responde (630 ms la más lenta), con 1751 planes en la guía; el guardián recorrió 2000 páginas sin problemas. CI en verde desde las 12:57 UTC, así que la alarma «CI» se cierra sola.
- **🔴 Reporte de GA4 sin correr hace 31 h** → lo resolví yo. Las 2 corridas (21/12 17:01 y 22/12 07:45 UTC) se cancelaron por el tope de 5 min durante el `checkout`, que bajaba ~1,7 GB de videos de `public/redes`. Ahora el checkout baja solo `scripts`, `src`, `content/analytics` y `content/orquestador`, y el tope es de 10 min. Lo probé sin secretos: `ga-report`, `busquedas` y `minutos-actions` arrancan con solo esas carpetas. **Verificado:** la corrida manual de las 15:32 UTC terminó en verde en 1 min 38 s (antes se cortaba a los 5 min) y `latest.json` quedó con fecha del 22/12 a las 15:32 UTC. Las alarmas «CI» y «Agenda diaria» ya están cerradas. La de «Resumen semanal» se cierra con la próxima corrida verde (lunes 28/12).
- **🔴 Alarma «Resumen semanal»** → lo resolví yo. GitHub disparó el cron del lunes a las 20:27 UTC, 12 h tarde. Para entonces el resumen ya había salido a mano: armó otro, volvió a mandar el mail y chocó al guardar. Ahora, si el cron llega tarde y el resumen del día ya está en main, no hace nada; a mano se puede rehacer igual. El gate de seguridad me hizo usar `$GITHUB_EVENT_NAME` en lugar de interpolar el evento.
- **🔴 Alarma «Agenda diaria»** → `guardian-sitio` (70458e62). Bebop no nos prohíbe: su robots.txt dice `Allow: /`. A las 06:45 UTC el robots.txt no contestó y el importador lo tomó como prohibición. Ahora lo reintenta y da un mensaje propio. Además, «no deja leerla» pasa a contar como rechazo: aviso si la fuente ya está anotada, rojo si no. Complejo Teatral y Entradas BA vuelven a `ok`. `test:agenda` 642 en verde. La corrida de las 14:29 UTC ya salió en verde (30 planes de Bebop) y la alarma se cierra sola.
- **🔴 Informe de datos de redes, 48 h** → `social-media-manager` (d6a4207e). Informe con fecha 22/12; el parte lo da en verde. **Threads, 79 % en hora:** el error 4279047 también saltaba al publicar, y ahí no se reintentaba. `threads.mjs` ahora rehace el contenedor (2 tests; 918 de redes en verde). Nochebuena: el 24/12 tenía 1 sola pieza a `/agenda/navidad` y la regla pide 2. Sumó la de las 15:30 (247e8a45; validate da 0 sin avisos). La cola del 25/12 todavía no existe, y es normal: la escribe la rutina del 24/12.
- **Escapadas** → `curador-escapadas` (52771a23). Aplicó la corrección de Luján que había quedado pendiente ayer y sumó **Villa Lía** (130 km, 94 min). Escapadas: 71. tsc, `npm test` (2620) y check en verde.
- **👤 viejo del peso del JS (guardián y Escapadas):** el JS inicial pesa 147,6 kB, por debajo del límite. Lo marqué resuelto en las 2 bitácoras. Nota: el límite lo subió a 152 kB la mejora diaria (DECISIONS); devolverlo a 150 sigue como deuda.
- **Medición `citas-ias-lunes`:** la cerré con el dato del 21/12 (ChatGPT 0/17, AI Overviews 0/4). La próxima es el 28/12.
- **Control del martes (UX/UI):** `npm run qa:flujos`, 17 recorridos en verde. Yo hice en el celular (Pixel 7) el recorrido agenda → Gratis → ficha («Antes que se pudra el corazón», CC Recoleta) → volver, en claro y en oscuro. La ficha tiene foto, Gratis, horario, Cómo llegar, WhatsApp y fuente oficial. La página de Año Nuevo se ve bien. Sin errores de JS ni trabas: nada para despachar. Detalle menor: en `/agenda/ano-nuevo`, «Compartir» queda solo en la segunda fila de botones; queda anotado.

**Mejora del día (M-2212):** la medición al día. El checkout de `analytics-diario.yml` ahora es liviano. Meta: 7 de 7 días con `latest.json` de menos de 26 h y 0 corridas canceladas del 23 al 29/12. Línea base: 2 canceladas seguidas y 31 h sin datos.

**A verificar (23:30 y mañana):** `latest.json` del 22/12 con la corrida manual; alarmas «Agenda diaria» y «CI» cerradas; Threads en hora en los turnos de hoy; el robots.txt de Bebop en la corrida de las 03:30; la cola del 25/12 escrita el 24/12 antes de las 06:00, con 2 piezas a `/agenda/navidad`.

Nada nuevo para el dueño: sigue el PASO 0 de la rutina de redes (pendiente desde el 20/12; hoy el informe lo volvió a escribir a mano el manager).

## Orquestador (21/12/2026 11:30) · corrida completa (lunes: redes y marca)

**Estado: 🔴 → 🟡** (los 2 rojos, despachados y resueltos; queda el amarillo de los videos de `moldes-auto`, que se ve en la próxima corrida del workflow).

- **Verificado de ayer:** 0 alarmas abiertas. Sitio responde (434 ms la más lenta), 1395 planes en la guía, 624 vigentes. Guardián: 1828 páginas sin problemas. Cola de 24 h completa y validada. Pinterest 🟢. Reservas de feriado: ya no hay aviso de Navidad ni Año Nuevo en `cobertura.mjs` (quedan 3 reservas que sirven de 4). `latest.json` trae `searchConsole.seguidas` (M-2012). **No verificado:** `moldes-auto.yml` siguió rojo toda la mañana (abajo).
- **🔴 Curador de Escapadas sin correr hace 33 h** (la rutina de las 01:00 no corrió) → `curador-escapadas`: +1 en auto, **Altamirano** (Brandsen, 107 km, 87 min, Canal 26 del 03/07/2026, foto de Commons CC BY-SA mirada). Re-verificadas Mercedes (corrigió un nombre y sacó la Fiesta del Durazno, que la fuente no dice) y Monte. 532 tests de escapadas, SEO y eventos en verde (16cb8caf). **Lo agarró mi check:** el commit llegó a main sin `chicos`, que es obligatorio, y el typecheck de main quedó rojo; vitest no revisa tipos. Lo arreglé yo con `chicos: true`, porque tiene una plaza con juegos. Tampoco había subido `ESCAPADAS_COUNT` (69 → 70, `src/places/count.ts`). Lección para el curador: antes de subir, `npx tsc --noEmit` y la suite entera, no solo los tests del área.
- **🔴 Resumen semanal (lunes) sin llegar:** GitHub no disparó el cron de las 08:47 (3 h de atraso; el lunes pasado el programado también falló). Lo disparé a mano a las 11:49 (`workflow_dispatch`; tiene grupo de concurrencia). Mandó el mail y guardó `content/semanal/2026-12-21.md` en main (131efd0), pero igual quedó «cancelado»: el job tarda ~5 min y el tope era `timeout-minutes: 5`, así que se cortó 0,04 s después del push. Lo arreglé yo: tope de 12 min en `semanal.yml`. Así el lunes que viene no da una falsa alarma.
- **🟡 `moldes-auto.yml` rojo en todas sus corridas desde el 20/12 18:37 UTC:** 13 de unos 30 cortes no se armaban. `auto-pieza.mjs` pedía palabras que la voz no decía («veinte» contra «veinticuatro», «Quino», «Madero») y un corte de TikTok duraba 36,4 s con un máximo de 35 s. Despachado a `social-media-manager`, junto con la 4.ª reserva que falta. Resultado (b8ce27f5): el validador estaba bien y lo que fallaba eran los marcadores de los guiones, que no coincidían con la locución. Los corrigió y no aflojó el control. En los cortes largos recortó texto sin tocar datos, y `cortes.mjs` ahora acepta `gap` y `minBeats` por segmento (con test). Todos los cortes quedan entre 23 y 44 s. La «4.ª reserva» era la del Monumento de los Españoles, que no se armaba: una vez armada, son 4 de 4. Redes: 863 tests en verde. `validate.mjs` del 22/12 da código 0; el del 23/12 solo frena porque faltan los videos, que arma el CI. **A verificar:** la corrida de `moldes-auto` posterior a b8ce27f5, en verde.
- **👤 viejo del peso del JS, resuelto sin tocar nada:** el guardián y Escapadas pedían al dueño subir el tope de 150 kB. Hoy `main` da 149,6 kB y el control pasa. Los marqué resueltos en sus bitácoras: no hace falta subir el tope.
- **Check:** la ortografía frenaba por «exrector» (pieza de redes del Museo de Arte Tigre). Está bien escrita (RAE: «ex» va pegado), así que la sumé a `.cspell/palabras.txt`.
- **🟡 Informe de datos de redes:** el del 21/12 tampoco se escribió a las 06:00 (el último es del 20/12). Confirma el 👤 del PASO 0 (abajo, sigue pendiente).
- **Control del lunes (redes y marca):** miré la hoja de 12 cuadros de 3 piezas. Hoy 18:30 «Se termina»: Colón el 22, Planetario el 24, Amalita el 27; las 3 fechas coinciden con la guía y su fuente. Mañana 12:30, «Mito o verdad» de la Pirámide de Mayo (1811, reforma de 1856, la movieron en 1912). Mañana 22:00, «A o B»: Borges contra Rojas. Las 3 tienen portada A, B o C según el feed, Albus y cierre a chehagamos.com, sin precios ni after office, y con contexto de martes laborable. No vetó nada.
- **Medición:** `citas-ias-lunes` (vencía hoy) → `analista-seo-geo`. Las 4 IAs quedan «sin medir» porque piden cuenta o no responden al robot. En la búsqueda web de 3 consultas (hoy, 31/12, Navidad y Año Nuevo) no salimos; salen Time Out, Forbes, Michelin y la Ciudad. Desde IAs llegó 1 sesión en 7 días, la primera registrada.

**Mejora del día (M-2112):** la semana de Navidad y Año Nuevo. Las páginas de fecha traen pocos clics: `/agenda/ano-nuevo` (48 impr., 0 clics, pos. 10,3), `/agenda/navidad` (102 impr., 1 clic) y `/agenda/nochebuena` (28 impr., 1 clic), contra `/agenda/fin-de-ano` (121 impr., 12 clics, pos. 6,1). Lo tomó `analista-seo-geo`: títulos con año y fecha («Qué hacer en Navidad 2026 en Buenos Aires: planes del 25/12», «Qué hacer el 1 de enero de 2027 en Buenos Aires: Año Nuevo») y el cierre de la descripción («Qué abre y qué cierra ese día, con fuente»). Los enlaces entre fechas ya estaban. Meta: las 4 páginas pasan de 15 a ≥ 40 clics al 04/01/2027 (en `experimentos.json`). Tests de SEO y eventos: 509 en verde; `check-seo` sin problemas.

**A verificar (23:30 y mañana):** los cortes de `moldes-auto` en verde en la próxima corrida; `cobertura.mjs` con 4 de 4 reservas; `content/semanal/2026-12-21.md` en main (el run manual); el informe de redes con fecha 22/12; Escapadas al día en el parte de mañana; la lectura de M-1412 (Threads, 75 % en hora en la semana, el resto de las redes ≥ 96 %), que pasa al 23:30.

Nada nuevo para el dueño: sigue el PASO 0 de la rutina de redes (desde el 20/12), que hoy se confirmó con otro informe sin escribir.

## Orquestador (20/12/2026 23:30) · cierre del día

**Estado: 🟡** (0 rojos). Turnos de hoy: salieron todos; solo el de las 08:00 en Threads, 16 min tarde. Pinterest 5/5. Cola de las próximas 24 h completa y validada.

- **🟡 Reservas de feriado (Navidad 25/12 y Año Nuevo 01/01): 0 de 4 sirven.** Existían, pero les faltaba el video: `moldes-auto.yml` fallaba con «Invalid time value» (`auto-pieza.mjs` leía el nombre `reserva-<slug>` como fecha). Despachado a `social-media-manager`, que lo arregló (f86615b6). El workflow quedó en cola a las 02:37 UTC.
- **A verificar mañana (11:30):** que `moldes-auto.yml` termine en verde y deje los 4 videos en `public/redes/v/`; después `node scripts/orquestador.mjs` ya sin avisos de feriado. Si vuelve a fallar con otra causa, mirar el log (puede faltar `edge_tts` en el runner). Tienen 4 días hasta el 25/12.
- Nada nuevo para el dueño.

## Orquestador (20/12/2026 11:30) · corrida completa (domingo: retro de la semana)

**Estado: 🔴 → 🟡** (el informe de redes ya está; queda que el dueño pegue el PASO 0 en la rutina de la nube para que no vuelva a pasar)

- **Verificado de ayer:** alarma #45 cerrada sola (0 alarmas abiertas). Cola de 24 h completa y validada. Sitio responde (380 ms la más lenta), 1503 planes en la guía y 763 vigentes. Guardián: 1932 páginas sin problemas. Pinterest 🟢 (pin de las 10:30).
- **🔴 Informe de datos de redes, 54 h sin escribirse** (segunda vez que la rutina de las 06:00 saltea el PASO 0 de `social-8x4.md`) → `social-media-manager`, con la tarea de ayer (moldes de Navidad y fin de año para las 2 piezas de fecha por día) y el fallo «falta el video 2026-12-20-3». Resultado: informe con fecha 20/12 (lo escribió el manager con las instrucciones de `redes-datos`). Causa: el prompt de la rutina (`docs/RUTINAS_NUBE.md`, «Qué hacer, en este orden») no trae el PASO 0; lo sumé al doc y va 👤 para pegarlo en la nube. El «falta el video 2026-12-20-3» era un registro viejo que `turnos.mjs` no limpiaba: corregido con test (`turnos.test.ts`, 828 tests de redes en verde). **Navidad en la cola:** la del 21/12 tiene 6 piezas del dueño de otros temas y no se tocan (veto de marca: no colgar Navidad de otra pieza); la del 22/12 está vacía y la escribe la rutina de las 14:00, con el material verificado (Cascanueces en el Colón, Nochebuena en Madero Tango y La Ventana, fotos CC0 y CC BY-SA del Colón). `validate.mjs` 21 y 22/12 con código 0.
- **🔴 Cobertura de la agenda** → resuelto por mí (control). Era rojo solo por Firecrawl en 0 hasta el 06/01, pero desde el 19/12 el lector propio va primero y lee gratis (ESTADO). Ahora `estadoSaldoFirecrawl` (`scripts/lib/orquestador.mjs`, test en `orquestador.test.ts`) da amarillo si el navegador leyó en el período y rojo si tampoco lee. Quedan sin leer Ticketek, Plateanet y EntradaUno, que el navegador no abre: lo cubre el curador a mano. No es plata nueva, así que no va al dueño.
- **🟡 Threads 72 % en hora en la semana:** se lee M-1412 mañana (21/12). **🟡 Agenda desde la PC (Teatrina):** 49 h sin subir; depende de que la PC del dueño esté prendida (ya en ESTADO).
- **Retro del domingo (7 días contra 7):** sesiones 188 (▼ 18 %), con interacción 130 (▼ 33 %), permanencia 211 s (▲ 5 %). Google 125 (▼ 11 %), redes 27 (▲ 125 %, rebote 15 %), directo 30 (▼ 59 %). Meta de diciembre: 492 de 2000, proyección 816. Lo que funcionó: redes → sitio más que duplicó (bio con link a las fechas desde hoy; M-1912 se lee el 26/12). Lo que no: M-1312 (títulos de 2 fichas de agenda) **perdió**, con 1 clic de 4: cerrado con decisión en `experimentos.json`.

**Mejora del día (M-2012):** el registro de experimentos estaba ciego. 12 de 20 decían «sin datos» porque `ga-report.mjs` guardaba solo 200 filas de Search Console (corte en ~32 impresiones). Ahora guarda además las filas de los experimentos abiertos en `searchConsole.seguidas` y el evaluador las lee (test nuevo). Meta: 0 experimentos de SEO con «Search Console no trae …» al 23/12 (línea base 5). M-1010, M-1111, M-1212 y S-0612-guia-pareja, corridos al 23/12.

**Chequeos:** `npm run check` en verde; parte final 🟡 con 0 rojos (informe de redes 🟢, cobertura 🟡).

**A verificar (23:30 y mañana):** `latest.json` del 21/12 con `searchConsole.seguidas` con filas; parte con «Informe de datos de redes» en verde y cobertura en amarillo; lectura de M-1412 (Threads) el 21/12; a las 23:30, la cola del 22/12 completa y con al menos una pieza de Navidad con «link en el perfil».

👤 Nuevo: pegar el PASO 0 en la rutina de redes de la nube (paso a paso en `pendientes-dueno.md`).

## Orquestador (19/12/2026 11:30) · corrida completa (sábado: el finde)

**Estado: 🔴 → 🟡** (el robot de agenda se arregló en `main` a las 10:32 y su alarma #45 se cierra sola con la próxima corrida verde; las 3 páginas del guardián eran un falso positivo, resuelto).

- **Verificado de ayer:** Pinterest 🟢 (último pin 19/12 10:30). Cola de 24 h completa y validada. Sitio responde (434 ms la más lenta), 1642 planes en la guía y 922 vigentes. La guía con chicos tenía fotos repetidas y ya quedó resuelta (abajo).
- **🔴 Alarma #45, Agenda diaria:** dos corridas rojas hoy. La de las 03:56 falló por el test `redes-pistas` en rojo, que la mejora diaria dejó hermético (25bb45f2). La de las 09:39 publicó (c2c86170), pero quedó roja en «Resumen de fuentes» por el 403 de Palacio Libertad con el texto nuevo del navegador propio; otra sesión lo arregló a las 10:32 (4132f4fd, con test). Suite entera 2396/2396 en verde. La alarma se cierra sola con la próxima corrida verde.
- **🔴 Guardián, 3 páginas con «app»:** era un falso positivo. «After Apps» es una obra real de Teatrina (Gorriti Art Center, 23/12). Lo resolví yo: excepción en `scripts/guardian.mjs` con test en `guardian.test.ts`, que sigue frenando «app» suelto aunque aparezca «After Apps». Saqué los dos 👤 de las bitácoras de guardián y Escapadas sobre el test rojo porque ya estaba resuelto.
- **🔴 Cobertura de la agenda** → `curador-agenda`, con el lector propio y 0 créditos de Firecrawl. Leyó Fever, Tuentrada, Alpogo y Livepass. Ticketek, Plateanet y EntradaUno no abren con el navegador. Sumó Les Diabolettes (Abasto, 20/12). Navidad y Año Nuevo: 0, porque no hay ficha oficial 2026 nueva. `test:agenda` 595/595 y Gate `--dry-run` con código 0.
- **Fotos repetidas en la guía con chicos** → `guardian-ux`. Causa: un plan que está en dos bloques usaba la misma foto, porque `MissionCard` la guardaba por id. Ahora usa `idPrefix`. Test nuevo para todas las guías (`fotosSinRepetir.test.tsx`) y la guía sumada a `qa-flujos`. Repetidas en el prerender: con chicos 4 → 0 y de noche 1 → 0.
- **Control del sábado (el finde):** `/agenda/este-finde` y `/hoy` tienen título con fecha, 19 barrios, cero after office y cero fotos repetidas. `validate.mjs` 2026-12-19 y 2026-12-20 en verde. Un aviso: la leyenda del 20/12-4 (Rivadavia, 22:00) tiene 126 caracteres antes del «más», 1 de más. Es una pieza del dueño, así que no la toco.

**Mejora del día (M-1912):** redes → sitio en la semana de Navidad. Instagram tuvo 1600 de alcance y trajo 3 sesiones. Ninguna de las ~33 piezas del 15 al 20/12 cumplía la regla del 11/12: «link en el perfil» y 2 piezas por día a la página de fecha. → `social-media-manager`: `motivo-fecha.mjs` y un control en `validate.mjs`, con 6 tests y 824/824 en redes. **Mi revisión:** (1) el control quedó como **aviso**, porque como error frenaba la publicación de cualquier pieza sin la frase desde el 22/12 y un turno vacío es peor; (2) **veto de marca:** el script colgaba «Los 20 planes para Navidad» de la pieza del Palacio de Aguas Corrientes. Revertí -4 y -6 y no lo conecté a `moldes-auto`. Quedan -3 y -7 con «link en el perfil» hacia su propio tema. Meta: Instagram de 3 a ≥ 8 sesiones al 26/12.

**A verificar (23:30 y mañana):** alarma #45 cerrada después de la corrida de las 03:30. Para que las 2 piezas de fecha por día salgan **de la fecha**, `moldes-auto` tiene que elegir moldes de Navidad y fin de año: va a `social-media-manager` el 20/12. Videos de la cola del 21/12 armados.

👤 Nuevo: link corto de la bio a `/agenda/navidad` hasta el 25/12.

## Orquestador (18/12/2026 11:30) · corrida completa (viernes: contenido)

**Estado: 🔴 → 🟡** (Pinterest, títulos y fuente caída resueltos con este push; la cola del viernes depende del ok del dueño a los moldes automáticos).

- **Verificado de ayer:** alarmas abiertas: ninguna. Sitio responde (439 ms la más lenta), 1762 planes en la guía, 1060 vigentes. Los moldes ya no dependen de la compu del dueño: `moldes-auto.yml` los arma solo desde hoy (sesión del dueño, 11:36).
- **🔴 Pinterest 63 h sin pines** → resuelto por mí. Mi arreglo del 17/12 midió solo los tableros fijos: el de temporada «Verano en Buenos Aires: piletas, aire libre y noches» (52 caracteres, `pinterest-temporadas.json`) seguía dando `POST /boards → 400` (log del turno de las 10:42). Ahora es «Verano en Buenos Aires: piletas y aire libre» (44) y el test mide también las temporadas (`pinterest.test.ts`, 24/24). Lección: el control tiene que medir todas las fuentes del dato, no la que se rompió.
- **🔴 Cola del viernes:** 08:00 salió 138 min tarde (10:16, con el ok del dueño); 12:30, 15:30, 20:30, 22:00 y el sábado 08:00 esperan el ok del dueño a los videos de `remotion/moldes/auto/salida/`. No se despacha a `social-media-manager`: la sesión del dueño está armándolos. 👤 actualizado.
- **🔴 Guardián: 2 títulos de 71 caracteres (Bebop) y 1 fuente caída** → `guardian-sitio`. Los títulos ya estaban corregidos en `eventSeoTitles` (commit de las 09:48, el robot pasó a las 09:52 sobre el HTML viejo): ahora 58 caracteres y test nuevo en `meta.test.ts`. La Carnicería: Michelin da 404 → fuente nueva turismo.buenosaires.gob.ar (sin evidencia de cierre; re-verificar con fuente 2026).
- **🟡 Threads 71 % en hora en la semana:** sigue la lectura del M-1412 el 21/12. **🟡 Teatrina y AllAccess sin leer (1 d):** Teatrina la trae la PC del dueño desde hoy (ESTADO).
- **Control del viernes (contenido), 5 fichas al azar:** Museo Evita, Perfume en Malba Cine (Teatrina, 18/12), Escapada a Victoria, guía de Palermo y Planes en casa. Sin «app», sin vencidos, títulos ≤ 67. Dos fallas: (1) la guía de Palermo repetía 6 lugares con la misma foto en «Más lugares de la zona» → `guardian-ux`: los relacionados excluyen lo ya mostrado (`src/blog/related.ts` + test; prerender con 0 fotos repetidas en Palermo, San Telmo y Gratis) y `qa-flujos` ahora mira el blog; (2) Victoria tenía solo una nota de canal26 como fuente → `curador-escapadas`: primero victoria.tur.ar (oficial), verificada hoy.
- **Hallazgo nuevo, anotado para el 19/12:** `/blog/que-hacer-con-chicos-en-buenos-aires` tiene 4 fotos de referencia repetidas entre 29 (`ref-casa-juegos-01/03`, `gastronomia-02`, `paseo-06`; `src/photos/referencia.ts`). Fuera del recorrido de `qa-flujos` hasta que `guardian-ux` lo arregle.

**Mejora del día:** guía de piletas para el arranque del verano (M-1812, tarea 19 de `analista-seo-geo`): de 10 a ≥ 20 clics a 28 días al 26/12.

**Chequeos:** `npm run check` en verde.

**A verificar (23:30 y mañana):** un pin en `pinterest-historial.json` con fecha 18/12; turnos de la tarde en la cola; guardián sin títulos > 70 tras la subida; fotos repetidas de la guía con chicos → `guardian-ux`.

👤 Actualizado: ok a los videos de hoy (reemplaza «moldes del 18/12»). Sacados: los dos sueltos del 18/12 (cola y Pinterest).

## Orquestador (17/12/2026 11:30) · corrida completa (jueves: medición)

**Estado: 🔴 → 🟡** (Pinterest arreglado con este push; la cola del viernes 18/12 sigue sin moldes: necesita al dueño).

- **Verificado de ayer:** la cola del 17/12 salió con los 6 moldes del dueño (08:00 en las 5 redes; Threads 15 min tarde, sigue la lectura del M-1412 al 21/12). Sitio responde (456 ms la más lenta), guardián 1547 páginas sin problemas, 418 planes vigentes. Alarmas abiertas: ninguna. La alarma #37 se cerró sola.
- **🔴 Pinterest 39 h sin pines** → resuelto por mí (ingeniería de redes). Causa, en las anotaciones de la corrida de Redes de las 10:42: `POST /boards → 400 Name should be less than 50 characters`. El tablero «Dónde comer en Buenos Aires: bodegones, pizzerías y parrillas» tenía 62 caracteres y cada turno elegía un pin de ese tablero. Ahora se llama «Dónde comer en Buenos Aires: bodegones» y hay un test nuevo que mide todos los tableros (`pinterest.test.ts`). El paso tenía `continue-on-error`, así que la corrida quedaba en verde: el parte fue el que lo vio.
- **Hallazgo: «no llega» falso en cada turno de hoy** → resuelto por mí. `reemplazo.mjs` marcaba el molde de las 12:30 (A o B de heladerías, aprobado por el dueño) como repetido por el tema del 11/12. `validate.mjs` ya exime a las piezas del dueño de sin-repetir; el reemplazo no las eximía, así que con una reserva válida **habría pisado un molde aprobado**. Ahora las exime (la agenda y la regla de 4 h siguen valiendo) y hay test en `sin-repetir.test.ts`. Verificado: `reemplazo.mjs hoy --prueba` sin errores y `validate.mjs 2026-12-17` 7/7 ✓.
- **🔴 Cola del 18/12 sin moldes** (08:00 en el parte; en realidad, todo el viernes menos el largo de YouTube de las 09:00). Es el mismo hueco de ayer: el dueño armó los del 17/12 en su compu. 👤 actualizado al 18/12, con «Armá tu salida».
- **🟡 Cobertura de la agenda (boleterías sin barrer)** → `curador-agenda`, junto con la tarea 16 (Navidad en la Ciudad, Banda Sinfónica 18/12) y las fiestas de Año Nuevo, que seguían sin ficha. Resultado: +4 de Navidad (mercados navideños de Parque Patricios, Parque Centenario y Plaza Echeverría, del 18 al 30/12, y el concierto de Cantori del 19/12 en Belgrano). La tarea 16 ya estaba hecha. Año Nuevo: 0, porque no hay ficha oficial 2026 que se pueda verificar; se repite el 22/12 en Venti, Alpogo y Passline. Leídas: Fever (72), AllAccess (200 directo), Ticketek (Firecrawl, 5 créditos) y Alpogo, sin faltantes. Sin leer: Tuentrada, EntradaUno y Plateanet. `test:agenda` 527/527 y Gate `--dry-run` sin errores (259 publicadas).
- **Resumen semanal 🔴 (182 min el lunes):** es el relanzado a mano del 14/12. Su próxima corrida es el lunes 21.
- **Control del jueves (medición):** GA4 recibe los eventos clave en 28 días: `select_content` 41, `compartir_whatsapp` 6, `blog_cta` 2 y `directions_click` 1. `latest.json` trae `traffic`. Los links de redes llevan UTM con la pieza (`utm_content=2026-12-17-3` en Threads). Lo flojo: con UTM llegaron 13 sesiones en 28 días, pero el canal «Redes sociales» marca 27 solo en 7 días, así que la mayoría entra sin etiqueta (bio, navegador de la red). Es una cuestión de muestra, no una falla: lo mide el M-0812 al 22/12.

**Mejora del día:** `/agenda/navidad` (M-1712). Tiene 0 impresiones en 28 días, contra 121 de `/agenda/fin-de-ano`. Meta: ≥ 50 impresiones al 27/12. Tarea 18 en Alta en las prioridades SEO.

**Chequeos:** `npm run check` en verde.

**A verificar (23:30 y mañana):** parte con Pinterest en verde (un pin en `pinterest-historial.json`); moldes del 18/12 en la cola antes de las 08:00; informe del curador (boleterías, Navidad y Año Nuevo).

👤 Actualizado: moldes del 18/12. Sigue: volver a pegar el Worker (la alarma todavía corre solo por cron: 3 veces el 17/12).

## Orquestador (16/12/2026 11:30) · corrida completa (miércoles: SEO/GEO/AEO)

**Estado: 🔴** (redes de mañana sin piezas: necesita al dueño; lo demás, en verde o anotado).

- **Verificado de ayer:** informe de redes en verde (16/12 09:10). Sitio responde (526 ms la más lenta), guardián 1547 páginas sin problemas, 427 planes vigentes. Las placas de las reservas de feriado no se ven más: con «solo moldes desde el 16/12» las reservas no se usan.
- **🔴 Cola del 17/12 vacía (6 turnos)** → `social-media-manager`: no la arma y tiene razón. Desde el 16/12 la rutina solo acepta moldes (`social-8x4.md` §1, dueño 14/12), y un molde sale de una sesión con Remotion: no hay Remotion ni voz de Elena en la nube. No es una falla de la rutina: el criterio deja ese hueco. **Aviso al dueño por notificación** y 👤 nuevo. **Arreglo del control:** el parte la daba «al día» porque la carpeta se tocó a las 00:29 → `evaluarColaManana` (desde las 10:00, sin archivos de mañana, va a rojo). Test en `orquestador.test.ts`, 30/30, y el parte ya la marca en rojo.
- **🔴 Pistas de redes «673 min tarde» era falso:** el Worker las pidió a las 00:45 y guardaron a las 00:46. La cron de GitHub largó 11 h tarde y su commit tapaba al primero. El parte mide ahora el **primer** guardado desde la hora programada (`corridaAMedir` en `horarios.mjs`, test nuevo): 🟢 25 min. Con esto queda verificado que el dueño **ya pegó el reloj de Cloudflare** (pide las pistas desde el 14/12), así que sale ese pendiente.
- **Alarma #37 (CI) abierta, con CI en verde desde las 07:29:** falló `qa:flujos` 5 veces hasta las 06:53 y después volvió a verde. La alarma no se cerró porque `alarma.yml` (cron cada 15 min) la largó GitHub 2 veces por día. `workflow_run` lo frena el control de seguridad (bien). **Arreglo:** el Worker pide `alarma.yml` en cada turno de redes, unas 16 veces por día (`turno()` en `worker.mjs`; si ese pedido falla, el de redes sale igual; test en `reloj.test.ts`, 7/7). Para que corra hay que pegar el Worker → 👤.
- **Resumen semanal 🔴 (169 min el lunes):** ya se sabía: es el relanzado a mano del 14/12. Queda en rojo hasta el lunes 21, que es su próxima corrida.
- **🟡 Livepass y AllAccess sin leer (1 d):** AllAccess es el 403 de siempre. Livepass se mira en la corrida de las 23:30.
- **Control del miércoles (SEO/GEO)** → `analista-seo-geo`. Google cae porque cae la demanda, no la posición (8 a 10). Lo que traía eran el feriado del 8 (70 clics) y la final de polo. Navidad y 31/12 suben desde el 20/12. Top 5 por impresiones: albamonte (251, pos. 10,5), al fondo bar (101, pos. 8,8) y tres de «a qué hora es la final de polo» (evento terminado). En las 3 búsquedas tipo IA (qué hacer hoy, este finde, Navidad 2026) **no aparecemos**: salen Time Out, turismo.buenosaires.gob.ar, Forbes, Meteored e iProfesional. Tareas 14 a 17 en `content/seo/prioridades.md` (commit fda32c48). La 16 (Navidad en la Ciudad, Banda Sinfónica en la Usina 18/12) es para `curador-agenda`.

**Mejora del día:** `/agenda/hoy` para «qué hacer hoy en Buenos Aires» (M-1612): ≥ 30 impresiones al 23/12; la línea base es 1.

**A verificar (23:30 y mañana):** cola del 17/12 con moldes antes de las 08:00 (si no hay, ese día no sale nada: decisión del dueño); alarma #37 cerrada; Livepass leída; tarea 16 en la curaduría.

👤 Nuevos: moldes del 17/12 en adelante y volver a pegar el Worker (alarma). Sacado: reloj de Cloudflare (hecho).

## Orquestador (15/12/2026 11:30) · corrida completa (martes: UX/UI)

**Estado: 🔴 → 🟡** (el informe de redes queda en verde con este push; el "resumen semanal 169 min tarde" es el relanzado a mano de ayer, que sí guardó).

- **Verificado de ayer:** alarmas abiertas: ninguna. Resumen semanal relanzado guardado. `visual.json` con fecha de hoy (09:57 UTC). Threads: desde el reintento (14/12 11:51), 4 de 5 turnos en hora; el 15:30 del 14/12 siguió +14 → sigue la lectura del M-1412 (21/12).
- **🔴 Informe de datos de redes sin correr hace 53 h** → `social-media-manager`: informe del 15/12 y LEARNINGS al día (ganaron Devoto "según con quién" y Barracas "cómo hacer"; el 08:00 sigue con más alcance en IG). Causa: "llamar a redes-datos" era una línea suelta de `social-8x4.md` sin control → ahora es el PASO 0 y la corrida no termina sin el informe de hoy.
- **🟡 Reservas de feriado (Navidad y Año Nuevo, 0 de 2)** → `social-media-manager`: 4 reservas nuevas de plazas y parques; `cobertura.mjs` 4 ok en cada feriado. A mirar: no se dibujaron placas todavía (verlas antes del 24/12).
- **🟡 Cobertura de la agenda (boleterías sin barrer)** → `curador-agenda`: barridas Livepass (39), Ticketek, Fever (37), Tuentrada, Alpogo y Plateanet; casi todo ya estaba. +3: Feliz Domingo (Paseo La Plaza), Club de Humoristas (Terraza Teatro Bar) y Sara Hebe (Niceto, 19/12). EntradaUno sin leer (WebFetch vacío) y AllAccess 403. Hueco: fiestas de Año Nuevo 2026 sin ficha todavía → repetir el 22/12. `test:agenda` 518/518; Gate `--dry-run` sin errores.
- **Control del martes (UX):** `qa:flujos` 15/15. Mirando con ojos de cliente `/agenda/nochebuena` en el celular: 4 botones apilados (dos de WhatsApp) y la página abría ya bajada → `guardian-ux`: un solo WhatsApp ("Mandar al grupo", aprobado por el dueño), acciones en fila, y la tira de días ya no baja la página (`scrollIntoView` → `scrollLeft`). Recorrido nuevo en `qa-flujos` (16/16). Verificado con capturas claro y oscuro: `scrollY` 0.
- **Hallazgo propio (SEO):** la final del Abierto de Polo (`/agenda/tba-qw6co2`, 1435 impr., la página con más impresiones) había quedado fuera del tope de 40 fichas terminadas el 13/12 e iba a 404 con el próximo deploy. Dentro del mismo tope ahora van primero las que Google ya muestra (`src/events/terminadas.ts` + test); recuperadas del historial 4 fichas (polo, La Mágica, La Porteña, una más). Build: salen con "ya terminó, mirá qué sigue", fuera del sitemap. Nota en `DECISIONS.md`.
- **Experimento M-0812 (redes → sitio por pieza):** a la lectura solo 3 sesiones desde redes: sin muestra, se extiende al 22/12.

**Mejora del día:** fichas terminadas con Google (M-1512): ≥ 3 clics en polo y La Mágica al 22/12.

**Chequeos:** `npm run check` en verde (2152 tests).

**A verificar (23:30 y mañana):** parte con el informe de redes en verde; `/agenda/tba-qw6co2` responde con "ya terminó" en producción; placas de las 4 reservas de feriado; Threads de hoy en hora.

## Orquestador (14/12/2026 11:30) · corrida completa (lunes: redes y marca)

**Estado: 🔴 → 🟡** (los dos rojos arreglados en el código; se ven en verde con las próximas corridas).

- **Verificado de ayer:** alarmas abiertas: ninguna (#25 y #26 cerradas solas). Pistas de redes corrieron solas (guardó 00:46). Escapadas al día. Sitio responde (412 ms la más lenta); guardián 1181 páginas sin problemas.
- **🔴 Resumen semanal no se guardó** (corrida 49300471878): `semanal.mjs` reescribe `context/ciclo-semanal.*`, `content/learnings-log.md` y la regla que se queda, pero el paso "Guardar el resumen" no los agregaba → `pull --rebase` frenaba con "unstaged changes". Arreglo: `git add -u` en `semanal.yml` + test nuevo (`src/content/reportes-robot.test.ts`: todo lo que escribe semanal.mjs se agrega). Relanzado a mano después del push.
- **🔴 "Revisión visual sin correr hace 38 h" era falso:** el robot corre bien (112 vistas hoy 09:50 UTC), pero `visual.json` no tenía fecha y un reporte idéntico no genera commit. `qa-visual.mjs` ahora escribe `fecha` (como `flujos.json`), con test.
- **🟡 Threads 76 % en hora → causa encontrada:** 9 corridas de Redes en rojo del 11 al 14/12, todas por "Invalid Link Attachment" (4279047) en el primer intento; salía en el reintento ~15 min después. `threads.mjs` reintenta a los 30 y 60 s en la misma corrida (3 tests nuevos, `threads.test.ts`).
- **🟡 Cobertura de la agenda** → `curador-agenda`: +6 (Fiesta 5 de Niceto, Música 1: Las Chékere, Livepass). Fiesta 13 → 18 vigentes; 339 vigentes. Livepass barrida (~100 eventos, solo faltaba uno); la línea sigue amarilla porque mide el `fetchedAt` de `events.json`, que refresca el robot de las 03:30. Vetados: 2 conciertos marcados como fiesta, Crobar (web suspendida), AllAccess (403), 4 fuera de ventana. `vitest src/events` 334/334; Gate `--dry-run` sin errores.
- **Control del lunes (redes y marca):** cola de hoy y mañana valida entera (`validate.mjs`). Revisadas 3 piezas (San Telmo sin sufrir 15:30, Cabildo 20:30, CCR gratis mañana 08:00): verdad contra la fuente ✅ (CCR: jueves 17 a las 18, gratis con reserva), portadas A/B/C variadas, sin after office. Observación para `social-media-manager`: la portada B de la de mañana dice "BUENOS AIRES" teniendo barrio (Recoleta) — mirar en su rutina.
- **Amarillos anotados:** reservas de feriado de Navidad y Año Nuevo (0 de 2) → 18/12 con `social-media-manager`. Planes en la guía 1052 (colchón 1100): la mejora diaria suma lugares.

**Mejora del día:** puntualidad de Threads ≥ 95 % del 15 al 21/12 (`mejoras.md`, `experimentos.json` M-1412). La palanca de tráfico más grande (fichas de agenda con más impresiones, #33) espera tu "Aprobado".

**A verificar (23:30 y mañana):** resumen semanal relanzado guardado; `visual.json` con fecha de hoy; turnos de Threads sin "Invalid Link Attachment"; Livepass leída por el robot de las 03:30.

## Orquestador (13/12/2026 11:30) · corrida completa (domingo: retro de la semana)

**Estado: 🔴 → 🟡** (Escapadas al día otra vez; queda el atraso de Threads y las alarmas que se cierran solas esta noche).

- **Verificado de ayer:** turnos de hoy en las 5 redes (08:00 con Threads 14 min tarde); cola de 24 h valida; sitio responde (303 ms la más lenta); guardián 1234 páginas sin problemas; agenda 410 vigentes.
- **Alarmas #25 (Agenda) y #26 (Redes):** la de agenda era el 403 de AllAccess al robot ("Resumen de fuentes"); ya quedó como `bloquea` en el PR #29 (otra sesión, con OK del dueño), se cierra sola con la corrida de esta noche. Redes: las últimas 3 corridas en verde (13:28 y 13:42 UTC); se cierra sola.
- **🔴 Pistas de redes nunca corrieron** (workflow nuevo del 12/12; GitHub no largó la cron de las 00:20). Pedidas a mano: corrida 49122522261 ✅. El Worker nuevo las respalda a las 00:45 → 👤 volver a pegarlo.
- **🔴 Misma pieza dos veces en Instagram** (presentación con Albus, 11/12 y 12/12) → `social-media-manager`: era el repost que pidió el dueño el 11/12. Arreglo del control: `validate.mjs` ahora frena la misma primera línea en Instagram de los últimos 14 días salvo `piezaDelDueno.repite: true` (marcado en `cola/2026-12-12-5.json`; `cola.test.ts` 127/127), y `puntualidad.mjs` ya no cuenta como repetido un repost pedido (test nuevo, 31/31). Puntualidad después: "dos veces a la vista: ninguna". Threads sigue 80 % en hora (atraso de ~14 min a las 08:00 y 20:30): sin causa todavía, se mira el 14/12.
- **🔴 Curador de Escapadas sin correr hace 34 h** → `curador-escapadas` despachado: +1 en auto, **Tapalqué y su complejo termal** (271 km, 202 min, 2 notas de iProfesional de 2026, foto de Commons); re-verificadas Campanópolis y Tigre (sacó datos que la fuente no dice) y Córdoba en avión. `vitest src/escapadas src/seo src/events` 426/426. Ninguna en avión nueva (candidatas en `content/escapadas/bitacora.md`). El check frenó "parquizadas" → al diccionario. También bajó el tope de tipos de `publish.mjs` de 268 a 265 (la JSDoc de `validatePost` había quedado suelta).
- **Retro de la semana (domingo):** sesiones 230 (▼ 30 %), pero Google 140 (▲ 678 %) y permanencia 201 s; meta del mes 306 de 5.000 (proyección 933). Mejoras: fechas exactas en títulos (09/12) va adelante (`/agenda/feriado-8-de-diciembre` CTR 5,6 % contra meta 4 %; `/agenda/fin-de-ano` pos. 5,7); el resto todavía sin datos (Search Console llega hasta el 11/12). **Arreglo de medición:** el experimento redes → sitio por pieza (08/12) leía "0 % de 6" porque contaba visitas de antes del cambio y no reconocía la pieza por página y día (los links /fb/ y /yt/ no llevan `utm_content` por decisión del dueño del 09/12). `scripts/lib/experimentos.mjs` ahora cuenta desde el inicio y usa `por-pieza.mjs` (test nuevo, 14/14): 33 % de 3 sesiones, lectura el 15/12.

**Mejora del día:** fichas de agenda en pos. 8 a 10 con CTR bajo: "Margarita en vivo" (80 impr., 0 clics) y "Concierto de Navidad en la Floralis" (67 impr., 1 clic). Tarea 13 de `content/seo/prioridades.md` en Alta; meta ≥ 4 clics en 7 días (`mejoras.md`, `experimentos.json` M-1312, lectura 20/12).

**A verificar (23:30 y mañana):** alarmas #25 y #26 cerradas; pistas de redes de esta noche corrieron solas (o por el Worker); Escapadas al día; atraso de Threads.

👤 Nuevo: volver a pegar el reloj de Cloudflare (en `pendientes-dueno.md`, con paso a paso).

## Orquestador (12/12/2026 23:30) · cierre del día

**Estado: 🟡** (redes en orden; amarillos de puntualidad).

- **Redes:** los 8 turnos de hoy salieron (8 registros publicados); Threads tardó 14 min en 08:00 y 20:30. Puntualidad semana 88 % (59 de 67), Threads 85 %, YouTube 85 %: sigue a vigilar.
- **Cola de mañana:** `cobertura.mjs --horas 24` completa y `validate.mjs 2026-12-13` todo ✓. Agenda: robots en verde, sin vencidos marcados en el parte.
- **🔴 Informe de datos de redes** sin correr hace 41 h (último 11/12); lo toma `social-media-manager` → `redes-datos` en su rutina de mañana.
- **Relojes de Actions** (agenda, analytics, guardián, pistas de redes) atrasados hasta 16 h el 12/12: ya anotado en la corrida de las 11:30, depende del Worker del dueño.

**A verificar mañana 11:30:** informe de redes al día, puntualidad de Threads.

## Orquestador (12/12/2026 11:30) · corrida completa (sábado: el finde)

**Estado: 🔴 → 🟡** (quedan en rojo la puntualidad de hoy de los robots, ya relanzados, y la lectura de Palacio Libertad y Complejo Teatral por el robot, que cubre el curador).

- **Verificado de ayer:** redes 🟢 (turno vencido en las 5 redes; puntualidad 88 %, 59 de 67; 0 piezas repetidas); cola de 24 h valida; sitio responde (334 ms la más lenta). Alarmas abiertas: ninguna.
- **🔴 GitHub salteó hoy la agenda (03:30), Analytics (04:30) y el guardián (06:00)** (y la alarma corrió una sola vez en el día, por eso no avisó: solo mira corridas en rojo, no las que faltan). Relanzados a mano a las 11:37: agenda ✅ y Analytics ✅ en verde; guardián en curso. **Arreglo del control:** `infra/reloj-redes/worker.mjs` suma una quinta cron (`45 6,7,9 * * *` UTC) que pide cada robot diario solo si no arrancó desde su horario; con test (`src/social/reloj.test.ts` 6/6). Falta que el dueño pegue el Worker nuevo (👤).
- **Cobertura de la agenda 🔴** → despachado `curador-agenda`: barrió boleterías (Livepass, Ticketek, AllAccess, EntradaUno, Fever, Tuentrada, Alpogo; Plateanet sin fechas legibles) y leyó Palacio Libertad (Firecrawl volvió a andar), Complejo Teatral y Turismo BA. **+27 planes** (Música 26, Infantil 1; 5 conciertos gratis de Navidad de Turismo BA). Vetados: Feria del Libro Raro (fechas contradictorias), 3 solo en medios, 1 sin sala, 3 fuera de la Ciudad, 3 de Fever sin días. Parte después: **411 vigentes, boleterías 🟢**. Gate `--dry-run`: 301 curados, 0 descartes; `vitest src/events` 286/286. Revisadas 5 fuentes nuevas al azar: fichas oficiales de Livepass. El check frenó un horario "undefined de diciembre" (Navidad Barroca, Usina) → corregido a "Domingo 20 de diciembre"; "music" (título oficial) al diccionario.
- **Control del sábado (el finde):** `/agenda/este-finde` y `/hoy` con la fecha de hoy en el título, 45 planes, 18 barrios, todas con foto y ninguna repetida, sin "after office" ni "app". Cola del 12 y 13/12 valida (solo un aviso: 0 hashtags en Instagram en una pieza).
- **Amarillo anotado:** reservas de feriado para Navidad y Año Nuevo (1 de 2 cada una) → mirar el 18/12 con `social-media-manager`.

**Mejora del día:** "hormiga negra almagro" y variantes (133 impr., pos. 10 a 11,7, 0 clics; el título nuevo del 08/12 no alcanzó): enlaces internos y ficha más completa. Tarea 12 de `content/seo/prioridades.md` en Alta; meta en `mejoras.md` (revisión 19/12).

**A verificar (23:30 y mañana):** guardián relanzado en verde; mañana 03:45 si el Worker ya pidió la agenda (si el dueño lo instaló); redes del finde.

👤 Nuevo: pegar el Worker nuevo del reloj y sumarle la cron (en `pendientes-dueno.md`, con paso a paso).

## Orquestador (11/12/2026 11:30) · corrida completa (viernes: contenido)

**Estado: 🔴 → 🟡** (queda en rojo solo la lectura del robot de Palacio Libertad y Complejo Teatral, que por decisión del 09/12 no se saltea: la cubre el curador).

- **Verificado de ayer:** redes 🟢 (turno vencido en las 5 redes; puntualidad 30/30; cola de 24 h valida); robot guardián 1033 páginas sin problemas; sitio responde (439 ms la más lenta). Alarmas abiertas: ninguna (la #7 se cerró sola).
- **Cobertura de la agenda 🔴** (curador sin barrer boleterías + 2 salas sin leer por el robot hace 3 días) → despachado `curador-agenda`. Barrió 10 boleterías (Fever, Ticketek, AllAccess, Atrápalo, Tuentrada, Livepass, Plateanet, Alpogo, EntradaUno, La Rural Ticket; Passline bloquea fichas) y leyó Palacio Libertad con Firecrawl: **+16 planes** (Música 12, Exposición 3, Paseo 1). Vetadas: 11 ferias de EZ Ferias (sin fuente oficial con fecha de diciembre), 3 fuera de la Ciudad, 2 sin confirmación oficial. Parte después: **383 vigentes, boleterías 🟢**; sigue el rojo de lectura del robot (mide `fetchedAt` de GitHub). Gate `--dry-run`: 0 descartes; `vitest src/events` 268/268.
- **Firecrawl sin créditos (HTTP 429)** a mitad de corrida: quedaron sin verificar ~16 teatros de Atrápalo y ~10 espectáculos de Ticketek. Va al dueño (es plata).
- **Control del viernes (contenido, 5 fichas al azar):** La Trastienda/Dolina ✅, Escapada Escobar ✅, /agenda/este-finde ✅. ❌ **El Tábano** (`details.ts`, `places.ts`): afirmaba "cocina llevada por mujeres", empanadas fritas, napolitana con huevos y manteles a cuadros que la fuente no dice → reescrita solo con lo que dice la nota. ❌ **Guía en inglés de diciembre**: precios de Parque Norte (contra la regla) y el finde largo del 5 al 8 en presente → sin precios ("check prices on the official site") y el finde como repaso en pasado. Tests de blog y lugares 114/114; publicado (`f9322734`).
- **Ferias 3/10:** solo se confirman en el Instagram de cada organizador, que el curador no puede abrir. Queda anotado; se mira el 14/12.

**Mejora del día:** quick wins de búsquedas en pos. 8 a 10 con 0 clics (`analista-seo-geo`): Lacadé y Al Fondo Bar ya tenían título nuevo; descripción de las actividades "Otras actividades" con fecha final (festival de streamers en BA Ferial, 56 impr.). Meta en `mejoras.md` (revisión 18/12).

**A verificar (23:30 y mañana):** redes del día; que el robot siga en 🟡 de cobertura y no aparezcan otras fuentes caídas; El Tábano con fuente más completa en la próxima revisión rotativa.

👤 Nuevo: Firecrawl sin créditos (en `pendientes-dueno.md`).

## Orquestador (10/12/2026 11:30) · corrida completa (jueves: medición)

**Estado: 🟡** (rojos: Pinterest, que depende del dueño y ya está en `pendientes-dueno.md`, y la alarma #7).

- **Verificado de ayer:** Escapadas 🟢 (sumó Ranchos y Magdalena); el turno vencido de hoy salió en las 5 redes **con
  Threads** (`publicado/2026-12-10-3`); cola de 24 h completa y validada (parte 🟢). Robot guardián: 1003 páginas sin
  problemas; el sitio responde (la más lenta 684 ms).
- **Alarma #7 "Robot caído: Agenda diaria"** (5 corridas en rojo): revisada la corrida 48507556115. Importó, pasó
  pruebas y build, **publicó**, pidió la subida e IndexNow; lo único rojo es "Resumen de fuentes" por el 403 de
  Palacio Libertad y Complejo Teatral (ya conocido; mails enviados el 09/12). La agenda está al día; no se aflojó el
  control. Mañana el parte lo pasa a 🔴 (3 días sin leer esas fuentes): si siguen sin responder, lo cubre el curador.
- **CI de las 09:41 en rojo por ortografía:** ya resuelto por las corridas de las 10:09 y 11:02 (verde).
- **Cobertura de la agenda 🟡** (Feria 1/10, stand-up 4/10, Fiesta 12/15, boleterías sin barrer) → despachado
  `curador-agenda`. Trajo 27; **entraron 16**: stand-up +10 (Paseo La Plaza, fichas de Atrápalo), Fiesta +4 (crobar),
  Feria +2 con fuente oficial (Mataderos 20/12, Paseo de Navidad en Plaza Sicilia). **Vetadas 11 ferias** que solo
  figuraban en el agregador EZ Ferias: el protocolo de triangulación (dueño, 08/12) no acepta agregadores sin el texto
  oficial del organizador; nunca llegaron al sitio. Parte después: 359 vigentes, stand-up y Fiesta 🟢, **Feria 3/10
  🟡** → próxima corrida del curador: confirmarlas en la cuenta oficial de cada organizador. Gate `--dry-run`: 0
  descartes; `vitest src/events` verde. Las dos salas que bloquean al robot **sí abren con firecrawl** y lo de esta
  semana ya estaba en la agenda. Barrida hoy solo Atrápalo (las grandes, el 08 y 09/12).
- **👤 de Escapadas resuelto sin el dueño:** `turismomagdalena` sumada a `.cspell/palabras.txt`; el curador ya puede
  citar al municipio.
- **Control del jueves (medición):** GA4 limpio y `latest.json` trae `traffic` ✅. Eventos clave en 28 días:
  `select_content` 22, `ticket_click` 7, `compartir_whatsapp` 3, `blog_cta` 1, **`directions_click` 0** (el código lo
  manda con el mismo mecanismo que `ticket_click`, que sí llega y tiene test: con 230 sesiones es poco uso, no falla;
  se vuelve a mirar el 17/12). Redes → sitio: 4 sesiones en 28 días (Facebook 3, Threads 1), todas con red
  identificada; la mejora del 08/12 (UTM por pieza) se mide el 15/12. Bing 0 e IAs 0 sesiones.
- `npm run check` 🟢 (al tercer intento: `love` y `comedy`, de títulos oficiales de stand-up, al diccionario). Ojo: el JS de la primera visita marca **150,0 kB de 150**: cero margen; la próxima página pesada, diferida.

**Mejora del día:** versión en inglés de Navidad, 31/12 y Año Nuevo (turistas en temporada alta). Tarea 5 de
`content/seo/prioridades.md` subida a Alta; meta en `mejoras.md` (revisión 17/12).

**A verificar (23:30 y mañana):** cobertura tras el curador; alarma #7 (se cierra sola si las salas vuelven);
`directions_click` el 17/12; Pinterest tras la reconexión si el robot la pide.

👤 Nada nuevo para el dueño hoy (sigue lo de `pendientes-dueno.md`: Cloudflare, YouTube antes del 16/12, Pinterest).

## Orquestador (09/12/2026 23:30) · cierre

**Estado: 🟡** (rojo solo Pinterest, depende del dueño; ya está en `pendientes-dueno.md`).

- **Redes:** 8 de 8 turnos de hoy salieron en las 5 redes (parte 23:37). Cola de 24 h completa (`cobertura.mjs --horas 24`) y `validate.mjs 2026-12-10` en verde.
- **Agenda:** 0 planes vencidos para mañana (229 curados). Amarillo: cobertura 277/300 (Feria 0/10, stand-up 4/10); Palacio Libertad y Complejo Teatral sin leer desde 08/12 → lo ve el curador a la 01:00.
- **Alarmas abiertas:** ninguna. Sin despachos ni cambios de código.
- **A verificar mañana:** Pinterest tras las claves en Secrets; cobertura de Feria y stand-up.

## Orquestador (09/12/2026 11:30) · corrida completa (miércoles: SEO/GEO/AEO)

**Estado: 🔴 → 🟡** (queda en rojo solo Pinterest, que depende del dueño).

- **Verificado de ayer:** `visual.json` llegó del robot de las 06:00 (21 páginas, 0 problemas) ✅; `informe.md` de
  redes con fecha 09/12 ✅; `latest.json` trae `traffic` ✅; los 2 turnos vencidos de hoy salieron en las 5 redes,
  con Threads ✅. Ayer 10:30 y 15:30 quedaron sin Threads y **sin registro de omisión** (`publicado/2026-12-08-5` y `-6`
  no tienen la clave `threads`): a mirar a las 23:30 si se repite.
- **Robot de la agenda: el parte decía 🟢 y `agenda-diaria.yml` lleva 4 corridas en rojo** (07/12 a 09/12). Publica
  igual (hoy `b00def65`), pero Palacio Libertad y Complejo Teatral le responden 403 a GitHub: no entra nada nuevo de
  esas salas. No se intentó saltear el bloqueo. **Control nuevo:** `evaluarFuentesAgenda` (parte → "fuentes
  abiertas sin leer", 🟡 desde 1 día, 🔴 desde 3; test en `src/content/orquestador.test.ts`). 👤 abajo.
- **Redes:** la "Prueba de video" (push) se caía con `RangeError: Invalid time value` en `usadasRecientes` con los
  `ejemplo-*` (sin fecha). Arreglado en `scripts/social/video.mjs` + test en `src/social/video-turno.test.ts`.
- **Curador de Escapadas** (🔴 35 h, no corrió la 01:00) → despachado: sumó **Zárate y la Isla Botija** (90 km,
  67 min OSRM, zarate.gob.ar + C5N 06/03/2026), re-verificó Carlos Keen y Lobos. La señal pasa a 🟢 con este commit.
- **Curador de la agenda** (cobertura 🟡) → despachado: +5 planes (Desfile Alparamis, La Casa de Bluey, Viva Frida,
  Mafalda Inmersiva, Dillom), 258 → 263. **No llegó** a la meta (20 nuevos, Feria ≥ 10): las páginas de ferias de
  buenosaires.gob.ar y las dos salas dan 403 al entorno. Coordenadas de los 5 puestas a mano: revisarlas mañana.
- **Control SEO/GEO del miércoles:** 3 búsquedas tipo IA ("qué hacer hoy en Buenos Aires diciembre 2026", "qué hacer
  el 31 de diciembre…", "planes gratis este fin de semana…"): **no aparecemos en ninguna**; ganan Forbes, Meteored
  (fecha exacta en el título), Time Out y Turismo BA. Despachado `analista-seo-geo`: Navidad y Año Nuevo con el día
  exacto en title y H1 (`src/events/fechas.ts`), meta corregida en `prioridades.md` (10.000, no 100.000);
  `/agenda/tba-1t1ckhb` (124 impr., 0 clics) era la Comic-Con terminada y ya no existe.
- **Peso:** el JS de la primera visita de `main` estaba en 150,0 kB exactos (límite 150): cualquier cambio lo pasaba.
  `/familia` pasó a carga diferida como las demás páginas (prerender intacto): **149,6 kB**. Sin tocar el límite.
- `npm run check` 🟢 (al tercer intento: peso y 4 palabras válidas al diccionario).

**Mejora del día:** fechas exactas en los títulos de las páginas de fechas (Google). Meta en `mejoras.md`.

**A verificar (23:30 y mañana 11:30):** Threads en todos los turnos (o el motivo anotado); que la señal de Escapadas
esté 🟢; coordenadas de los 5 planes nuevos; reservas de feriado (Navidad y Año Nuevo: 1 de 2) → despachar a redes
el 15/12 si sigue igual; el JS sigue con poco margen (0,4 kB): próxima página pesada, diferida.

👤 Pinterest (token inválido) y las dos salas que bloquean al robot: ver `pendientes-dueno.md`.

## Orquestador (08/12/2026 23:30) · corrida de cierre

**Estado: 🟡** (el rojo del parte es de turnos ya vencidos; no hay nada por salir en riesgo).

- **Turnos de hoy:** los 8 salieron. Tarde: 08:00 (6 min) y 15:30 (88 min). Sin Threads: 10:30 y 15:30 (los otros 6
  turnos sí tienen Threads). Es historia: no se republica fuera de su ventana.
- **Cola de mañana:** `cobertura.mjs --horas 24` → "Cola completa para las próximas 24 h"; el parte la marca 🟢.
- **Agenda de mañana:** robot y curadores al día; 241 planes vigentes (🟡 por debajo del mínimo en Fiesta, Feria,
  Gastronomía y stand-up; el curador lo retoma).
- **Aviso:** en feriados hubo solo 1 reserva válida (`content/social/reserva/`); faltan reservas al aire libre o con
  "abreFeriado".
- **A verificar mañana (11:30):** por qué 10:30 y 15:30 no llevaron Threads (¿regla de 4 h o falla de publicación?) y
  el retraso de 88 min del turno de las 15:30; sumar reservas de feriado.

## Orquestador (08/12/2026 17:15) · primera corrida (a pedido del dueño)

**Estado al empezar: 🔴** (4 en rojo). Resuelto en esta corrida:

- **Agenda frenada desde el 04/12** (`content/events.json` sin publicar 103 h). Causa real (no la ortografía, como
  anotaba el guardián): `src/social/cola.test.ts` exigía que las actividades citadas por piezas de redes **ya
  publicadas** siguieran en la agenda; el Quality Gate saca lo terminado y el test frenaba el robot entero (runs
  47778495522, 47927083343, 48014667418). Arreglo: el chequeo de existencia corre solo para piezas que todavía no
  salieron; las viejas se controlan en su forma. Importador corrido en real: 105 de fuentes abiertas, 136 curadas,
  16 descartadas (terminadas o duplicadas). Blindaje: el parte marca rojo si una pieza por salir apunta a una
  actividad que ya no está. (Sacar ese test del workflow quedó descartado: aflojaba un control.)
- **`visual.json` nunca se generó** (revisión visual del robot de las 06:00). Dos causas en `scripts/qa-visual.mjs`:
  en producción no hay `dist/` y se caía al buscar páginas de ejemplo; y la CSP del sitio bloqueaba el axe inyectado.
  Arreglo: sin `dist/` sigue con la lista fija; `bypassCSP` solo en el navegador de pruebas. Probado contra
  producción: 84 vistas, reporte escrito. Los 3 "500" que vio fueron cortes momentáneos de Cloudflare al robot (las
  3 páginas dan 200 en 3 pedidos seguidos).
- **Informe de datos de redes de 35 h.** Desde el cambio a 24 h (07/12) la rutina de redes no llamaba a `redes-datos`.
  Despachado `redes-datos`: informe del 08/12 escrito (ganó "planes gratis con fecha" en las 3 redes; museos perdió
  en las 3). Arreglo: `social-8x4.md` §1 bis vuelve a llamarlo en la corrida de las 06:00.
- **Curadores "sin bitácora"**: falso positivo del parte. Escriben a diario pero agregan al final; el parte ahora lee
  la entrada con la fecha más nueva.
- Turno de redes de las 15:30 sin salir: ya lo había arreglado otra sesión (placas que faltaban, blindaje en `redes.yml`).

**Mejora del día:** medir redes → sitio por pieza (asignada en `mejoras.md`, revisión 15/12). Hoy no se puede saber qué pieza trae gente: solo Facebook y las historias de IG llevan UTM, sin la pieza, y las
redes traen 3 de 166 sesiones desde Argentina (2 %). Ver `mejoras.md`.

**A verificar mañana (11:30):** que `agenda-diaria` 03:30 publique en verde; que `content/guardian/visual.json`
llegue del robot de las 06:00; que `informe.md` tenga fecha 09/12; que el tráfico por fuente (`traffic`) aparezca en
`latest.json`; que el 12:30 de hoy (salió 3 h tarde) no se repita.

## Orquestador (10/12/2026 23:30)

**Redes 🟢:** los 6 turnos de hoy salieron en las 5 redes; la cola de las próximas 24 h está completa y valida (`cobertura.mjs --horas 24`). Sin despachos.

**Abierto (a verificar mañana 11:30):**
- 🔴 Alarma #7 `agenda-diaria` (03:30): 5 corridas seguidas en rojo, siempre en el paso "Resumen de fuentes" (marca error si UNA fuente abierta falla; la agenda igual se publica, por eso el parte la ve en verde). Candidatas por el parte: Palacio Libertad y Complejo Teatral de Buenos Aires (sin leer desde el 08/12). Local no se pudo reproducir: `--dry-run` no escribe `importer-report.json`. Mañana: leer el log de la corrida de las 03:30 y, si la fuente está caída de verdad, marcarla como aviso y no error (sin aflojar el resto).
- 🔴 Parte: "Revisión visual y flujos" (40 h) e "Informe de datos de redes" (41 h) en rojo por antigüedad; ambos corren a las 06:00 y el guardián de hoy salió success, así que se re-mide mañana tras esa corrida.
- 🟡 Cobertura de agenda: Feria 3/10.

## Orquestador (11/12/2026 23:30)

**Redes 🟢:** los 6 turnos de hoy salieron en las 5 redes, 100 % en hora; cola de las próximas 24 h completa y válida (`cobertura.mjs --horas 24`). Sin despachos.

**Abierto:** 🔴 cobertura de agenda por Palacio Libertad y Complejo Teatral sin leer por el robot desde el 08/12 (403 a GitHub; conocido, decisión del 09/12 de no saltearlo, lo cubre el curador). Atrasos de cron de 90 a 110 min (🟡, GitHub atrasa). Meta del mes 🟡.

## Orquestador (13/12/2026 23:30)

**Redes 🟢:** los 5 turnos vencidos de hoy salieron en las 5 redes (solo Threads con 14 min de atraso en 08:00 y 22:00, el patrón de siempre); cola de las próximas 24 h completa y válida (`cobertura.mjs --horas 24`). Agenda de mañana: 0 ítems vencidos en `curated-events.json`. Sin despachos.

**Abierto:** 🟡 faltan 2 reservas que validen para los feriados del 25/12 y el 01/01 (al aire libre o con `abreFeriado`; a tiempo, se despacha a `social-media-manager` el 20/12). 🟡 Atrasos de cron de GitHub de ~15 h el 13/12 (agenda, analytics, guardián, pistas): el parte los marca 🔴 pero las corridas guardaron; mirar mañana 11:30 que las de hoy lleguen a horario.

## Orquestador (14/12/2026 23:30)

**Redes 🟢:** los 6 turnos de hoy salieron en las 5 redes (Threads con 14 min de atraso en 08:00 y 15:30, el patrón de siempre); la cola de las próximas 24 h está completa y valida (`cobertura.mjs --horas 24`, `validate.mjs 2026-12-15` en verde). Agenda de mañana: nada vencido. Sin despachos.

**Abierto (a verificar mañana 11:30):** 🔴 "Revisión visual y flujos" (50 h), "Informe de datos de redes" (41 h) y "Pinterest" (32 h) sin correr: ver si llegan tras la corrida de las 06:00 y, si no, despachar a `guardian-ux` / `social-media-manager`. 🟡 faltan 2 reservas que validen para los feriados del 25/12 y el 01/01 (se despacha a `social-media-manager` el 20/12). Sin avisos `alarma` abiertos.

## Orquestador (15/12/2026 23:30)

**Redes 🟢:** los 6 turnos de hoy salieron en las 5 redes (Threads con 14 min de atraso en 12:30, el patrón de siempre); la cola de las próximas 24 h está completa y valida (`cobertura.mjs --horas 24`, `validate.mjs 2026-12-16` en verde). Agenda de mañana: 0 ítems vencidos en `curated-events.json`. Sin despachos.

**Abierto:** 🔴 en el parte solo por atrasos de cron de GitHub ya pasados (Pistas de redes 1202 min y Resumen semanal 169 min el 14-15/12; las corridas guardaron). 🟡 Meta del mes fuera de ritmo (758 contra 5000), Directo -31 %. Sin pendientes nuevos para el dueño.

## Orquestador (16/12/2026 23:30)

**Redes 🟢:** los 6 turnos de hoy salieron en las 5 redes (Threads con 14 min de atraso, el patrón de siempre); la cola de las próximas 24 h está completa y valida (`cobertura.mjs --horas 24`). Agenda: Quality Gate al día (robot 03:30 verde).

**Abierto:** 🔴 del parte solo por el atraso de cron del Resumen semanal (182 min el 14/12, ya guardó). 🟡 Puntualidad Threads 74 %, Livepass/AllAccess sin leer 1 d, meta del mes fuera de ritmo, Google -35 %. Nada para el dueño hoy.

## Orquestador (17/12/2026 23:30)
- Redes hoy: turnos salieron; Threads 2 turnos con 14-15 min de atraso (🟡). Puntualidad semana 92 %.
- Pinterest sin correr hace 51 h (🔴, credenciales: docs/REDES_CONEXION.md § Pinterest).
- Cola 18/12: faltan 6 de 8 turnos (08:00, 12:30, 15:30, 18:30, 20:30, 22:00). Social-media-manager no pudo: regla vigente solo molde + piezaDelDueno (dueño 14/12) y las 12 reservas no validan. Solo está `2026-12-18-9` (YouTube del dueño).
- Agenda de mañana: nada vencido. Sin avisos `alarma` abiertos.

## Orquestador (18/12/2026 23:30)
- Redes 🟡: los turnos de hoy salieron; el de las 08:00 con 138 min de atraso (cron de GitHub) y Threads 71 % en la semana. Pinterest 5/5. Sin fallos sin recuperar.
- Cola de las próximas 24 h completa y valida (`cobertura.mjs --horas 24`, `validate.mjs 2026-12-19`). Agenda de mañana: nada vencido. Sin despachos.
- Abierto: guardián con 3 lugares y 1 agenda por timeout de sitios externos (reintenta solo); Firecrawl en 0 de 1000 hasta el 06/01 (curadores usan navegador propio); Google -32 %. Nada para el dueño.

## Orquestador (19/12/2026 23:30)
- Redes 🟡: los 6 turnos de hoy salieron en las 5 redes; Threads con 12-15 min de atraso, semana 92 % en hora. Pinterest 5/5. Sin fallos sin recuperar.
- Cola de las próximas 24 h completa y valida (`cobertura.mjs --horas 24`). Agenda de mañana: nada vencido. Sin despachos.
- Abierto: 🔴 Curador de Escapadas sin correr hace 36 h y informe de datos de redes hace 41 h (rutinas de la nube); guardián con 3 páginas con problemas; Firecrawl en 0 hasta el 06/01. Nada para el dueño.

## Orquestador (21/12/2026 23:30)
- Redes 🟡: los 6 turnos de hoy salieron; 08:00 con 14 min de atraso (Threads) y 20:30 con 7. Pinterest 5/5, TikTok sin perdidos, sin fallos sin recuperar. Puntualidad de la semana 93 %.
- Cola de las próximas 24 h completa y valida (`cobertura.mjs --horas 24`). Agenda de mañana: nada vencido. Sin despachos.
- Abierto 🔴: informe de datos de redes sin correr hace 36 h (rutina de la nube), Quality Gate de las 18:00 atrasado 330 min (GitHub atrasa crons) y resumen semanal con 184 min de atraso. Se reintentan solos; nada para el dueño.

## Orquestador (22/12/2026 23:30)
- Redes 🔴 (solo puntualidad): los 6 turnos de hoy salieron; 12:30 con 83 min de atraso y 15:30 con 8. Pinterest 5/5, sin fallos sin recuperar.
- Cola de las próximas 24 h completa (`cobertura.mjs --horas 24`). Sin despachos.
- Abierto 🔴: Agenda desde la PC (Teatrina) nunca subió: revisar la tarea de Windows y agenda-pc.log. Threads 79 % en hora en la semana.

## Orquestador (23/12/2026 23:30)
- Redes: turnos de hoy salieron, con 9 a 13 min de atraso (🟡 normal de Actions). Pinterest 5/5. TikTok sin perdidos. Sin fallos sin recuperar.
- Cola: `cobertura.mjs --horas 24` completa, todos los turnos validan hasta mañana 23:30. No hizo falta despachar nada.
- Único rojo del parte: 2 páginas de agenda no indexadas en Google (`/agenda/cur-corporum-solidorum-cierre-nora-fisch` da 404 y `/agenda/finde-6-y-7-de-febrero` sin reconocer). Es tema del analista SEO/GEO (docs/SEO_GEO.md § Alarma de indexación); no se tocó nada.
- Threads puntualidad semanal 79 %: a vigilar.

## Orquestador (24/12/2026 23:30)
- Redes 🟡: los 6 turnos de hoy salieron (08:00 y 12:30 con 13 a 15 min de atraso). Pinterest 5/5, TikTok sin perdidos, sin fallos sin recuperar. Puntualidad semanal 89 % (Threads 72 %, a vigilar).
- Cola: `cobertura.mjs --horas 24` completa y valida (2026-12-25 turnos 1 a 8 ✓). Agenda de mañana: nada vencido. Sin despachos.
- Abierto 🔴: Agenda + Quality Gate de las 03:30 guardó con 471 min de atraso (GitHub atrasa crons); 2 páginas no indexadas (blog fin de semana largo de diciembre con redirección; `/agenda/cur-corporum-solidorum-cierre-nora-fisch` 404), tema del analista SEO/GEO. Nada para el dueño.

## Orquestador (25/12/2026 23:30)
- Parte 🟡 (0 en rojo). Redes: 6 turnos vencidos salieron en las 5 redes (TikTok a bandeja), sin fallos sin recuperar, Pinterest 5/5.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Sin despachos.
- Amarillos: puntualidad semanal 83 % (Threads 70 %); medición de "Agenda desde la PC" no posible por copia corta del repo. Sin pendientes nuevos para el dueño.

## Orquestador (26/12/2026 23:30)
- Parte 🟡 (0 en rojo). Redes: 6 turnos vencidos salieron en las 5 redes (TikTok a bandeja), sin fallos sin recuperar, Pinterest 5/5.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Agenda: nada vencido. Sin despachos.
- Amarillos: puntualidad semanal 86 % (Threads 70 %); meta del mes fuera de ritmo (proyección 1276 de 2000); redes sociales ▼56 %; posible robot en Analytics (3 sesiones San Nicolás). Sin pendientes nuevos para el dueño.

## Orquestador (27/12/2026 23:30)
- Parte 🔴 (1 en rojo). Redes: 6 turnos vencidos; 18:30 salió 88 min tarde y 20:30 82 min tarde (cron atrasado de GitHub); 22:00 no salió en Threads por token invalidado (cambio de contraseña). Pinterest 5/5, TikTok 19/20 sin perdidos.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Agenda de mañana: nada vencido. Sin despachos posibles: el token es un secreto (tarea del dueño).
- Pendiente nuevo para el dueño: renovar `THREADS_ACCESS_TOKEN`. Puntualidad semanal 86 % (Threads 70 %).

## Orquestador (28/12/2026 23:30)
- Parte 🔴 (3 en rojo). Redes: 6 turnos vencidos; Threads sin publicar (08:00 y 12:30) por token invalidado, las otras 4 redes salieron; Pinterest 5/5, TikTok 18 publicados, 0 perdidos. Puntualidad semanal 83 % (Threads 65 %).
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Sin despachos posibles: el token es un secreto (tarea del dueño). Rojo extra: pistas de Instagram sin lectura (Meta 100, objeto 17841440453287173 no carga).
- Pendiente para el dueño: renovar `THREADS_ACCESS_TOKEN` (ya en pendientes-dueno.md).

## Orquestador (29/12/2026 23:30)
- Parte 🔴 (2 en rojo: puntualidad semanal 81 % —Threads 62 %— y resumen semanal del lunes con 183 min de atraso por cron de GitHub). Redes: 6 turnos vencidos, todos salieron en las 5 redes; Pinterest 5/5; TikTok 18 publicados, 0 perdidos; sin fallos sin recuperar.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Agenda de mañana: nada vencido. Sin despachos.
- Amarillos: agenda desde la PC (Teatrina) sin subir hace 37 h; meta del mes fuera de ritmo (proyección 1756 de 2000); redes sociales ▼41 %. Sin pendientes nuevos para el dueño.

## Orquestador (30/12/2026 23:30)
- Parte 🔴 (2 en rojo: puntualidad semanal 81 %, Threads 62 %; resumen semanal del lunes con 183 min de atraso por cron de GitHub). Redes: 6 turnos vencidos, todos salieron en las 5 redes; Pinterest 5/5; TikTok 18 publicados, 0 perdidos.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`). Agenda: robots y curadores al día. Sin despachos.
- Amarillos: agenda desde la PC (Teatrina) sin subir hace 61 h; cobertura de boleterías sin barrer; 1 página clave sin indexar (`/agenda/finde-13-y-14-de-febrero`). Sin pendientes nuevos para el dueño.

## Orquestador (31/12/2026 23:30)
- Parte 🔴 (3 en rojo: puntualidad semanal 84 % —Instagram 50 %, Threads 69 %—, resumen semanal del lunes con atraso de cron de GitHub y Curador de Escapadas sin correr hace 45 h). Redes: 6 turnos vencidos, todos salieron en las 5 redes; Pinterest 5/5; TikTok 17 publicados, 0 perdidos.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`, `validate.mjs` del 01/01 en verde). Sin despachos de redes. Escapadas: lo retoma su rutina de las 01:00; si sigue rojo mañana se despacha a curador-escapadas.
- Amarillos: barrido de boleterías (74 de 82 fuentes), costo confirmado 61 % (meta 80), meta del mes fuera de ritmo (1819 de 2000). Sin pendientes nuevos para el dueño.

## Orquestador (01/01/2027 23:30)
- Parte 🔴 (2 en rojo: puntualidad semanal 88 % —Instagram 0 %, Threads 73 %— y `/agenda/cur-mercado-navideno-parque-patricios-2026` sin impresiones desde el 28/12, evento navideño ya vencido). Redes: 6 turnos vencidos, todos salieron en las 5 redes; Pinterest 5/5; fallos sin recuperar: 0.
- Cola de las próximas 24 h completa y validada (`cobertura.mjs --horas 24`; `validate.mjs` del 02/01 sin errores, solo aviso de Día de Reyes). Sin despachos. Instagram 0 % en hora queda para revisar en la rutina de redes (sin registro perdido).
- Sin pendientes nuevos para el dueño.
