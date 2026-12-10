# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **10/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta solo lo terminado, con fuente caída o >4 h (lo repetido se ve una vez, sin borrarse; lo demás sale con aviso), corre solo `npm run test:agenda` + build, deploy e IndexNow | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md`, bloque "Planes repetidos" de `content/agenda/bitacora.md` |
| 04:30 | Analytics diario (desde el 10/12, las visitas desde redes traen `utm_content` y país) | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` (+ `visual.json`, `flujos.json`) |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (`guardian-ux`): revisión visual y flujos de producción, una superficie por día, arreglos con test | Rutina nube (ver `docs/AGENTES.md`) | `content/ux/bitacora.md` |
| 08:00 | Reporte diario (pasa al repo privado `hagamos-operacion` cuando el dueño lo cree: `infra/operacion/`) | Actions `reporte-diario.yml` | aviso (issue) |
| Cada 15 min (prendida el 09/12; avisos a chehagamos@gmail.com) | **Alarma de robots**: un aviso por robot caído (sin números; Redes, CI, Voces y videos con 2 rojos seguidos), mail al dueño y lo despacha el orquestador; se cierra solo | Actions `alarma.yml` (`scripts/lib/alarma.mjs`) | avisos con etiqueta `alarma` |
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Propuestas de difusión: lee el Gmail del proyecto, publica en la agenda lo que trae imagen + datos claros + fuente pública que lo confirme, manda el pedido formal (foto, nombre, horario, link) cuando falta algo y, ya publicada, el link a la actividad; firma "ClaudiA · Asistente de IA de Che, hagamos" con logo (desde el 10/12) | Tarea programada **local** (`che-hagamos-propuestas-difusion`; app abierta) | Agenda curada; registro privado en la carpeta de la tarea; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios; comer y beber con `docs/PLAN_GASTRONOMIA.md` si no corrió el curador gastronómico), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`; desde el 10/12 también la puntualidad de la semana por red), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 15:00 | Curador gastronómico: tanda de comer y beber (sellos abiertos, dos fuentes, cupo por barrio, sin Maps) | Rutina nube `trig_01RJgrsxNu6q9VZd7CPSvSKM` | `src/places/`, `content/gastronomia/bitacora.md` |
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6 por día desde el 10/12; 4 desde el 30/01) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo (Cloudflare ya no construye: el dueño lo apagó el 10/12) | `ci.yml` | — |
| Cada push, aviso de robot y cada 30 min | **Subida a producción desde GitHub** (arma `main` y lo sube con Wrangler, sin el tope de 500). Si cambió código del sitio desde lo que está en el aire, lint y tests antes del build (10/12, ING-02): en rojo no sube y queda la versión anterior; lo de los robots sale sin esperar | Actions `subida-cloudflare.yml` (`scripts/subida/cloudflare.mjs`; los robots avisan con `avisar`) | `www.chehagamos.com/version.json` |

## Cambios recientes (lo último arriba)

- **10/12 — Ahorro de tokens y modelo justo para cada tarea** (dueño): regla en `CLAUDE.md`, vale con cualquier
  modelo o esfuerzo elegido en el chat. Haiku para buscar/leer/resumir, Sonnet para
  hacer (todos los agentes, ya estaban así), Opus solo para decidir y revisar (orquestador y conversación principal).

- **10/12 — Auditoría: seguridad, puntualidad, personas por pieza, compuerta, portada y menú** (informe privado, §9.1
  #17, RED-01/02/30, ING-02, PRO-01/02/06):
  - Portada: "¿Con quién salís?" lleva a Armá tu salida con ese público (`?con=amigos`): planes reales de hoy, no ideas
    genéricas. Menú, cabecera y pie mandan `nav` con la sección (el menú se decide con datos el 31/12). Los links con
    "?…" de Armá tu salida y `/buscar?q=` abren con lo que piden (`useEstadoDeLaDireccion`, `src/router.tsx`). Ideas va
    en su propio trozo: JS inicial 145,8 de 150 kB. La página vista espera el título de su página: las que se bajan
    aparte llegaban a GA con el de la anterior (`conTituloDe` en `ConsentBar.tsx`). Todo comprobado en producción.
  - Seguridad: checkouts con `persist-credentials: false` y el token de Actions solo en los pasos que suben a main
    (`GIT_PUSH_TOKEN`, `scripts/lib/git-token.mjs`); `edge-tts` con hashes; Remotion 4.0.549 (cierra la alerta de `ws`);
    sin claves de X; commits con el mail `noreply`. `gate.mjs` frena si algo vuelve atrás. Cada llave renovada de redes
    deja un aviso en la corrida: guardada o no.
  - Puntualidad por red, turno y día, y registros perdidos: `node scripts/social/puntualidad.mjs`. La semana sale en el
    parte del orquestador. Con 6 turnos, los primeros 7 días completos se cierran el 17/12.
  - Qué pieza trae personas: `utm_content` en la tarjeta de Threads, el sticker y los pines, donde la URL no se lee. El
    resto se atribuye por página y día (`scripts/social/por-pieza.mjs`) y sale arriba en `LEARNINGS.md`.
- **10/12 — Mejora diaria:** guía `bib-gourmand-buenos-aires` (#17), filtro "Bajo techo" + aviso de lluvia en Lugares
  (#16) y +6 lugares del Oeste (315 de 750); los 8 planes del lote no se marcaron (tope de JS). Pendiente: #18, QA de
  #16 en celular y oscuro; #19, #20 y #21 esperan "Aprobado".
- **10/12 — Agenda:** la 1.ª corrida con `test:agenda` publicó (`d499222d`; 7 copias ocultas, Mafalda incluida). Viva
  Frida se veía dos veces porque la curada decía "en el MALBA": volvió al título oficial (`PROTOCOLO_CURADURIA.md`).
- **10/12 — Subida a Cloudflare desde GitHub** (dueño: «Avancemos con tu recomendación»; `DECISIONS.md`; ver la tabla).
- **10/12 — Turnos fantasma, Pinterest y Google:** `reemplazo.mjs` usa la cadencia del día (`slotsFor`). Pinterest daba
  "The authorization grant is invalid": la llave guardada no servía, y la carpeta principal del dueño tenía el script
  viejo, que pedía la llave en producción. El dueño reconectó desde una copia al día. A las 15:31 salió el primer pin
  (entorno de prueba) y la llave renovada se guardó sola ("llave nueva guardada"). El pico de Google
  del 07–08/12 fue la página del feriado; sin ella, 6 a 13 por día y subiendo (58 URL sin indexar: nada que validar).
- **10/12 — Lo que hizo el dueño** (pedidos con paso a paso y la ruta completa de Node, regla en `CLAUDE.md`): apagó la
  construcción automática de Cloudflare. YouTube: App en producción y canal verificado con teléfono (el robot pasa
  videos a privado, y desde el turno de las 15:30 pone su miniatura). Meta: portfolio *Che, Hagamos.* con el token del
  usuario del sistema. Pinterest: reconectado. Con su OK, Claude puso al día la carpeta principal (estaba en el 09/12
  08:52, 207 commits atrás).
- **09/12 — Lo grande del día** (detalle en `DECISIONS.md`): fotos ilustrativas sin personas reconocibles ni Unsplash
  (CON-01; abierto: la portada repite la foto de Caminito); una historia por pieza; links `/ig`, `/fb/<ruta>` y
  `/yt/<ruta>`; redes sin duplicados (RED-01/02/17, LOOP-01; reels de prueba hasta 200 seguidores); SEO-01; alarma de
  robots con mail; `hagamos-operacion` espera el reinicio de minutos (dueño: «Yo no quiero pagar»); Desafío del día,
  `test:agenda`, Gastronomía con Michelin, TikTok en bandeja y la auditoría total (meta 10.000, `goal.mjs`).
- 06–08/12: curaduría con 84 fuentes, orquestador / COO, `/en`, `/juegos`, Ideas y la plantilla de redes (`DECISIONS.md`).

## Pendiente

- Redes: letra de la marca verificada en el CI y en el robot; el video de las 12:30 conserva 0,2 s de portada vieja.
  "Prueba de video" corre aparte (`redes-prueba-video.yml`, con Remotion; RED-16).
- Meta (dueño, 09/12): 10.000 en diciembre; desde enero, visitas reales del mes anterior + 20 % (`goal.mjs`). Con ~31
  personas por día diciembre proyecta ~940: hace falta ~425 por día.
- Gastronomía (10/12/2026): 153 lugares de comer y beber (+Puerto Cristal y Happening, Icónicos); siguen 12 recomendados Michelin (falta dirección), 6 Icónicos (falta segunda fuente) y los barrios sin nada.
- Inglés para turistas: faltan ~237 lugares, 7 guías, escapadas, barrios y una agenda "What's on".
- JS inicial en 145,8 de 150 kB (Ideas va aparte desde el 10/12). Lugares y Escapadas abren bien un link con `?tipo=`,
  pero React rehace la página al hidratar: pasarlas a `useEstadoDeLaDireccion` (resto de PRO-06).
- Escapadas (33 fichas): candidatas Brandsen, Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio. Sumar `turismomagdalena`
  a `.cspell/palabras.txt`.
- Feriados de redes: 25/12 y 1/1 tienen 2 reservas al aire libre; sumar más (con `abreFeriado`) antes del 20/12.
  Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- Analytics: revisar el 28/12 el evento `filtro` y el embudo (entra → `select_content` → Cómo llegar/entradas/WhatsApp).
- 👤 Voz propia: Chatterbox tarda ~25 veces el audio; falta que el dueño escuche `reports/chatterbox/`. Avatar de la
  marca: comprobado en YouTube; confirmar el resto con el dueño la próxima vez que se le pida algo.
- Pinterest: estrategia propia (`docs/PINTEREST_ESTRATEGIA.md`, 5 por día); acceso estándar pedido el 09/12 (al
  aprobarse: `PINTEREST_SANDBOX=false` y rotar el secreto de la App). Reconectado el 10/12: los pines quedan en el
  entorno de prueba (solo los ve la cuenta) y la llave renovada se guarda sola.
- Agenda: Palacio Libertad y Complejo Teatral dan 403 al robot desde el 07/12 (la agenda se publica igual); mails
  enviados el 09/12; el formulario de prensa del Palacio pide datos personales (👤).
- `content/social/borrados.json`: si el after office del 06/12 dice `noBorrado`, borrarlo a mano (👤 TikTok, desde la app).
  UX: `visual.json` del robot de las 6:00 sigue sin aparecer (revisar ese workflow).
- 👤 Lo que espera al dueño, con sus pasos: `content/orquestador/pendientes-dueno.md` (la prueba con dos mesas y la
  fecha en que vence `GH_SECRETS_TOKEN`).
- Horarios: buenosaires.gob.ar da 403 a robots (Bellas Artes, Larreta, Casa Gardel, Botánico, Reserva, Planetario,
  Manzana de las Luces): cargarlos a mano. Vencen a los 45 días (primera tanda: 21/01).
- Lighthouse: /hoy/palermo 84–85 con TBT 436–517 ms (candidato a aliviar); portada 96.
- Lugares sin `source` (47 de 267; 32 sin fecha de verificación): no afirmarles atributos en redes hasta verificarlas.
  Revisar que la foto del Parque Saavedra muestre el parque.
- Fotos: 31 lugares sin `extra`; 48 de porteños con foto libre; banco visual con 63 de Pexels y 14 libres (sumar
  atmosféricas o fotos del dueño).
- CI: los cambios en `content/**` no pasan el control completo en GitHub y la subida no corre tests para ellos; los
  curadores corren `npm run check` antes de pushear. GA4 limpio desde el 08/12 (`?equipo=1` marca al equipo).

## Próximos pasos

0. 11/12: primer `LEARNINGS.md` con personas por pieza (GA4 con país) y primera puntualidad semanal en el parte.
1. 11/12: en GA4, que las visitas de los posts lleguen como `facebook / social / pagina`, `threads / social / perfil` y
   `youtube / social / shorts`, y que bajen `facebook.com / referral` y `youtube.com / referral`.
2. 17/12: cerrar RED-01 y RED-02 con 7 días de 6 turnos (`node scripts/social/puntualidad.mjs`).
3. Rutina de las 01:00: los dos modos (bitácora con "Ticketeras" y búsquedas) y ferias, gastronomía y stand-up desde la
   agenda mensual de la Ciudad y LINDA.
4. SEO: el 1/1 tiene 8 planes, justo el mínimo (el 24/12, 9): sumar más. Medir Google por fecha el 26/12, 02/01 y 07/01.
   Faltan los findes de enero.
5. GA: `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición limpia; comparar las
   sesiones desde Argentina contra la semana anterior.
6. Lunes 14/12: primera corrida de `evolve-formats.mjs` en solo informe y lectura de `content/social/reels-prueba.md`.
   LOOP-01 de fondo: pruebas acumulativas, vistas como percentil por red y los scores 3 y 2 de los fijos como "sin dato".
7. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
8. 31/12: decidir el menú con `nav` (GA4, `item_id` y `label`) y ver cuántos siguen de "¿Con quién salís?"
   (`explore`, `salida-*`) a una ficha o a Cómo llegar (PRO-01, PRO-02).
