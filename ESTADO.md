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
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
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
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 15:00 | Curador gastronómico: tanda de comer y beber (sellos abiertos, dos fuentes, cupo por barrio, sin Maps) | Rutina nube `trig_01RJgrsxNu6q9VZd7CPSvSKM` | `src/places/`, `content/gastronomia/bitacora.md` |
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6 por día desde el 10/12; 4 desde el 30/01) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |
| Cada push, aviso de robot y cada 30 min (desde el 10/12) | **Subida a Cloudflare desde GitHub** (arma y sube con Wrangler, sin el tope de 500). Sin llaves no hace nada; con llaves, vista previa en `subida-directa.hagamos.pages.dev` mientras Cloudflare siga construyendo; cuando el dueño lo apague, producción | Actions `subida-cloudflare.yml` (`scripts/subida/cloudflare.mjs`; los robots avisan con `avisar`) | `version.json` en lo subido |

## Cambios recientes (lo último arriba)

- **10/12 — Mejora diaria:** guía `bib-gourmand-buenos-aires` (propuesta #17), filtro "Bajo techo" + aviso de lluvia en
  Lugares (#16, vive en `PlacesPage.tsx` para no sumar JS inicial) y +6 lugares del Oeste (315 de 750). Los 8 planes del
  lote no se marcaron (tocar `catalog` rompía el tope de JS). JS inicial 150,0/150 kB: sin margen. Pendiente: #18, QA de
  #16 en celular y oscuro. Propuestas nuevas #19, #20 y #21 esperan "Aprobado".
- **10/12 — Agenda:** la 1.ª corrida con `test:agenda` publicó (`d499222d`; 7 copias ocultas, Mafalda incluida). Viva
  Frida se veía dos veces porque la curada decía "en el MALBA": volvió al título oficial (`PROTOCOLO_CURADURIA.md`).
- **09/12 noche — Fotos: pasada completa de bancos** (CON-01; `DECISIONS.md`): revisados foto por foto los que faltaban
  (ilustrativos, `ref-*`, salas, blog, home y hero). 79 cambiadas en 29 bancos, del mismo tamaño (carteles, marcas, público
  de frente, cuadros, series y fotos de otra ciudad); ninguna de las 358 marcada como IA. "Band Shell" ya no es banda.
- **09/12 noche — Links de los posts sin UTM a la vista** (dueño: «quedan horribles las utms»;
  `docs/REDES_BUENAS_PRACTICAS.md`):
  - **Facebook:** muestra `www.chehagamos.com/fb/<ruta>` una sola vez (antes salía dos veces: uno sin medir y otro
    con la UTM).
  - **Threads:** lleva el link solo en la tarjeta, con la UTM.
  - **YouTube:** la descripción muestra `www.chehagamos.com/yt/<ruta>` una sola vez (también salía dos veces).
  - **Medición:** el sitio lleva `/fb/…`, `/th/…` y `/yt/…` con 302 a la ruta con las mismas UTM de siempre (mismos
    prefijos que las bios).
- **09/12 — Check local más liviano** (`src/social/registro.test.ts` y `guardar.test.ts`): las pruebas con git de verdad copian una semilla armada una vez por archivo y tardan la mitad (registro, con la suite entera: la más lenta, de 27 a 14 s; guardar: de 471 a 269 procesos de git y la más lenta, de 13 a 6 s); la espera de 120 s queda explícita en los dos.
- **09/12 noche — Redes sin rojos falsos** (dueño): el guardado reintenta y resuelve los choques solo (`guardar.mjs`;
  publicado nunca se pierde). El tope del canal de YouTube sale en amarillo; rojo solo para la pieza que se queda sin
  YouTube (venció su ventana; las de la noche, en la primera corrida del día siguiente). Instagram rechazó los reels de
  prueba (20:30 y 22:00) porque pide 200 seguidores y tenemos 11 (no es un permiso de Meta). Ahora ni la intenta hasta los
  200 (arranca sola) y los errores de Meta guardan el motivo completo (`meta-errores.mjs`). Turno de las 22:00: 3 corridas en verde y las 8 piezas del día en todas sus redes.
- **09/12 — Fotos sin personas reconocibles** (CON-01; `DECISIONS.md`): bancos y 35 lugares. A la noche, afuera las 4
  de Unsplash, bandas tocando en las galerías de La Trastienda y El Viejo Almacén, el Moderno repetido y 20 de bancos
  (carteles, marcas, público de frente, archivo); lo frenan `referencia.test.ts` y `fotosUnicas.test.ts`. Ortografía: ya no
  da "ok" sin revisar en los worktrees y no revisa los autores de `/creditos-fotos`.
- **09/12 — Fechas de fin de año** (SEO-01, `docs/SEO_GEO.md`): 24/12, 25/12, 31/12, 1/1 y Reyes indexables desde hoy,
  con 9, 9, 10, 8 y 29 planes confirmados para ese día; enlazadas desde portada, agenda y la del 8. Métrica: `content/seo/prioridades.md`.
  El resumen de hoy, finde y fechas se baja aparte (JS en 149,8 de 150 kB). Títulos: el cliente ya no pisa el `<title>`
  de `meta.ts` al cargar (pasaba en 826 de 954 páginas; Google veía "h1 · Che, hagamos").
- **09/12 — Redes sin duplicados, YouTube en hora y sin falsas alarmas** (RED-01, RED-02, RED-17, LOOP-01;
  `DECISIONS.md`): cada red queda en main apenas publica (`registro.mjs`); YouTube sale en el mismo bucle y antes de
  subir mira registro, huella y título en el canal; lo que ya salió en todas sus redes no vuelve al control de cada
  turno (`controlDelTurno`); `evolve-formats` y `voz-evolutiva` en **solo informe** hasta 6 piezas con datos reales.
  Turnos de las 17:30 y 18:30: en hora en IG, TikTok, FB, Threads e historias; YouTube frenado por el **tope de subidas
  del canal** (~10 en 24 h) hasta las 21:58, cuando se liberó y subieron solas las 4 que esperaban. El resumen y las fallas de cada turno quedan en las anotaciones de la corrida (sin login).
- **10/12 — Subida a Cloudflare desde GitHub** (dueño: «Avancemos con tu recomendación»; `DECISIONS.md`): GitHub arma
  el sitio y lo sube con Wrangler al mismo proyecto (`subida-cloudflare.yml`). Los robots que guardan algo que se ve
  (redes con `guardar.mjs`, agenda, analytics) piden la subida, porque su push no dispara flujos: las tres ya lo hicieron
  solas el 10/12. Una revisión cada 30 min cubre los avisos perdidos. Después de subir, comprueba `version.json`, la
  portada, la agenda y `/ig`. El dueño cargó las llaves el 10/12. El interruptor de vulnerabilidades ya está prendido.
- **10/12 — Turnos fantasma y Pinterest:** `reemplazo.mjs` seguía mirando los 8 turnos viejos: a las 10:30 buscó reserva
  para un turno que ya no existe (quedó en rojo) y a las 17:30 iba a sumar una pieza de más. Ahora usa la cadencia del
  día (`slotsFor`). Pinterest da "The authorization grant is invalid" desde las 09:57: el robot prueba la llave también
  en el otro entorno (prueba o producción) y, si no anda en ninguno, pide reconectar (👤 pasos en `pendientes-dueno.md`).
- **10/12 — Google:** el pico del 07–08/12 fue la página del feriado (69 de 87 visitas desde Google); sin ella, 6 a 13
  por día y subiendo. El aviso de Search Console (58 URL sin indexar) es por diseño en 26 (canónicas, redirecciones,
  noindex) y normal en 32 "rastreadas sin indexar" con 10 días de indexación: no hay nada que validar.
- **10/12 — Pedidos al dueño, siempre con paso a paso detallado** (dueño: «Siempre que me pidas algo tiene que venir con
  el paso a paso detallado»; `CLAUDE.md`, `pendientes-dueno.md`). Los comandos, con la ruta completa de Node: en su
  PowerShell `node` solo no anda (le falló `youtube-auth.mjs`). Meta: el dueño mudó la App al portfolio *Che, Hagamos.*
  y cargó el token del usuario del sistema en `IG_TOKEN` y `FB_TOKEN` (10/12; sumó `instagram_manage_messages`, que el
  robot no usa). Instagram se leyó bien a las 10:42; la publicación se confirma en el turno de las 12:30.
- **09/12 noche — Historias, bios, alarma y repo privado** (dueño; `DECISIONS.md`):
  - **Historias de Instagram:** una por pieza (la primera foto del carrusel o el video del reel); antes eran 2 a 4 y
    llenaban de historias a los seguidores. Vale también para las piezas ya armadas.
  - **Bios:** links cortos `chehagamos.com/ig`, `/tt`, `/yt`, `/fb`, `/th` (302 con la UTM, `LINKS_BIO`) y emojis.
    El dueño ya las cargó.
  - **Avisos de GitHub:** llegan a chehagamos@gmail.com (verificado). Por eso se prendió la alarma de robots (cada
    15 min). Su primer aviso será la Agenda, en rojo por el 403. La rutina de las 9 manda a la papelera los avisos de
    GitHub que no sirven (lista cerrada, `docs/PROPUESTAS_DIFUSION.md` §5 bis).
  - **Repo privado `hagamos-operacion`:** plantilla subida; no arranca porque los minutos gratis del mes para repos
    privados se gastaron cuando `hagamos` era privado. Dueño, 10/12: «Yo no quiero pagar»: se espera el reinicio
    mensual (gratis) y los reportes siguen en el público hasta que llegue el primer reporte privado al Gmail.
  - **Otros:** mails a Palacio Libertad y Complejo Teatral enviados. GA4: `save_plan` ya no es evento clave. 2.ª tanda
    de decisiones: fotos sin personas, Moria y Sofovich, ClaudiA, Bing (691 URLs).
- **09/12 — Desafío del día** (`/juegos/desafio`, P2-1): 5 preguntas iguales para todos, sin repetir famoso en 29
  días, racha con 1 día de gracia, se comparte sin respuestas; la partida en grupo anota los minutos por ronda.
- **09/12 — Agenda y redes** (ING-01, CUR-02, CON-03 y RED-17; `DECISIONS.md`): el robot de las 03:30 corre solo
  `test:agenda`; un repetido no se borra: se ve la copia que dura más y la otra redirige ahí (301), igual que un id
  viejo del mismo plan (`content/curaduria/alias-agenda.json`: lo completa solo esa corrida). Viva Frida (cierra los
  martes) y Mafalda, re-verificadas. Evento fuera de la agenda del sitio: `validate` frena, `reemplazo` pone reserva.
- **09/12 — Gastronomía** (dueño: "opciones más robustas con ciertos filtros"): rubro, barrio, sello y ocasión en
  "Comer y beber"; +20 lugares (309; 145 de comer y beber), con las 5 estrellas Michelin y su sello en la tarjeta
  ("Dos estrellas Michelin" en Aramburu); curador diario sin Maps; el mail del lunes trae "Comer y beber".
- **09/12 — TikTok directo** (`docs/TIKTOK_AUDITORIA.md`): código listo por la API de empresas (`TIKTOK_MODE=directo`),
  **en pausa** sin monotributo ni empresa (dueño, 09/12): TikTok sigue en bandeja, 6 por día desde el 10/12, y el
  dueño publica desde la bandeja también de día ("Sí, también de día").
- **09/12 — Auditoría total, 1.ª tanda** (`docs/AUDITORIA_TOTAL_2026-12.md`, sin commitear; `DECISIONS.md`): redes a
  **6 por día desde el 10/12**; sin vigencia de 7 días ni locución repetida en 45 días; **meta 10.000 en diciembre y
  +20 %/mes en 2027** (`goal.mjs`, MED-02); juegos ≈31 min; River sin cuota; Veira fuera (JUE-01); Maps pausado.
- 06–09/12 (`DECISIONS.md`, `docs/PROTOCOLO_CURADURIA.md`): curaduría con 84 fuentes en 6 verticales y triangulación
  (258 vigentes; huecos en ferias, gastronomía, stand-up y fiestas); orquestador / COO (11:30 y 23:30), difusión por
  mail, `/en`, River, `/juegos`, Ideas; redes con plantilla aprobada, mini-mapa real, zona segura única, música propia,
  Threads, 70/20/10, regla de 4 h y cola con 24 h; fotos reales en el 100 % de las tarjetas.

## Pendiente

- Redes (09/12): letra de la marca verificada en el CI y en el robot (1120 de 1118 px); el video de las 12:30 conserva
  0,2 s de portada vieja. 10/12: primer día con 6 turnos. "Prueba de video" corre aparte desde el 09/12 (`redes-prueba-video.yml`, con Remotion; RED-16).
- Meta (dueño, 09/12): 10.000 en diciembre; desde enero, visitas reales del mes anterior + 20 %, calculada sola
  (`goal.mjs`). Con ~31 personas por día diciembre proyecta ~940: hace falta ~425 por día.
- Gastronomía (09/12): el curador (`trig_01RJgrsxNu6q9VZd7CPSvSKM`, 15:00) corrió bien el 09/12 (+3 Icónicos en
  producción, 3 re-verificados); lo próximo: 12 recomendados Michelin, 8 Icónicos y los barrios sin nada. La tarea
  local de Maps se borró (dueño, 09/12).
- Inglés para turistas (check 08/12): faltan en inglés ~237 lugares, 7 guías, escapadas, barrios y una agenda
- Escapadas (10/12/2026): 33 fichas; hoy sumé Ranchos y Magdalena y re-verifiqué Uribelarrea y Areco. Candidatas: Brandsen, Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio. Pendiente: sumar `turismomagdalena` a `.cspell/palabras.txt`.
  "What's on". JS en 150 de 150 kB: lo próximo que sume al paquete principal necesita liberar peso antes.
- Feriados de redes: 25/12 y 1/1 ya tienen 2 reservas al aire libre; sumar más (y con `abreFeriado`) antes del 20/12.
- Analytics: 9 dimensiones de evento dadas de alta por el dueño el 07/12 (`content_type`, `when`, `momento`, `where`,
  `tipo`, `free`, `abierto`, `item_id`, `label`). Revisar el evento `filtro` y el embudo (entra → `select_content` →
  Cómo llegar/entradas/WhatsApp) el 28/12 y decidir qué queda a la vista.
- 👤 Dueño (voz propia): Chatterbox anda en español (clona desde ~9 s) pero tarda ~25 veces el audio: habría que
  generar la voz la noche anterior. Falta que el dueño escuche `reports/chatterbox/` (no se sube) y, si gusta, grabe.
- Pinterest (09/12): estrategia propia (`docs/PINTEREST_ESTRATEGIA.md`, 5 pines por día); acceso estándar pedido (al
  aprobarse: `PINTEREST_SANDBOX=false` y rotar el secreto de la App). El robot ya ve las 3 claves; la llave falla
  desde el 10/12 (ver arriba, "Turnos fantasma y Pinterest").
- Agenda (09/12): Palacio Libertad y Complejo Teatral responden 403 al robot desde el 07/12 (el workflow queda en rojo, la agenda se publica igual); el parte lo marca en "fuentes abiertas sin leer". Mails a los contactos publicados por cada sala: enviados el 09/12 a las 21 h con el OK del dueño (la respuesta llega al Gmail del proyecto); Palacio Libertad tiene además un formulario de prensa (👤, pide datos personales). `/familia` pasó a carga diferida: JS inicial 149,6 kB de 150.
- `content/social/borrados.json`: si el after office del 06/12 dice `noBorrado`, borrarlo a mano (👤 TikTok, desde la app).
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- UX 09/12 (miércoles, lugares/barrios/ficha): 17/20, qa:visual y qa:flujos en verde, sin arreglos. `visual.json` del robot de las 6:00 sigue sin aparecer (👤 revisar ese workflow).
- 👤 Lo que espera al dueño, con sus pasos, está en `content/orquestador/pendientes-dueno.md`:
  - **Cloudflare:** apagar la construcción automática (llaves y vista previa listas; el 10/12 a las 10:09 seguía prendida).
  - **Redes:** YouTube: token hecho en producción (el del 09/12 vence ~16/12); como **Add secret** está gris, primero se
    borra el secreto más viejo. Pinterest: reconectar solo si el robot lo pide.
  - **Otros:** la prueba con dos mesas.
- **Horarios**: 6 confirmados (07/12); buenosaires.gob.ar da 403 a robots (Bellas Artes, Larreta, Casa Gardel,
  Botánico, Reserva, Planetario, Manzana de las Luces): cargarlos a mano. Vencen a los 45 días (primera tanda: 21/01).
- Lighthouse: /hoy/palermo 84–85 con TBT 436–517 ms (candidato a aliviar); portada 96 (local 07/12).
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- Fotos: todos los bancos quedaron revisados foto por foto (09/12). De antes: 31 lugares sin `extra`; 48 de porteños con
  foto libre; banco visual con 63 de Pexels y 14 libres (sumar atmosféricas o fotos del dueño).
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 limpio desde el 08/12 por la tarde (`docs/AUDITORIA_ANALYTICS.md`: de 541 sesiones en 28 días, 160 eran
  personas); `?equipo=1` marca dispositivos del equipo. Mirar "sesiones con interacción" y `latest.json`.

## Próximos pasos

0a. 10/12: primera mañana con la alarma prendida (se espera el aviso de Agenda) y con la limpieza de GitHub en la rutina de las 9; en el turno de las 8, una sola historia por pieza.
0c. Subida a Cloudflare: Agenda (05:48), Analytics (06:38) y Redes (08:13 y 08:16) ya piden la subida solos
   (`repository_dispatch`, en verde). La revisión programada cada 30 min GitHub la corrió solo 3 veces en 7 h: es red de
   seguridad, no la vía principal. Llaves cargadas el 10/12: la 1.ª vista previa subió en 2 minutos (09:42, `74e3ff28`)
   y se comprobó sola (portada, agenda y `/ig`). Falta que el dueño apague la construcción automática; después,
   confirmar la primera subida a producción (`www.chehagamos.com/version.json` con el commit).
0b. 10/12: que la rutina de las 01:00 haga los dos modos (bitácora con "Ticketeras" y la lista de búsquedas) y ataque ferias, gastronomía y stand-up desde la agenda mensual de la Ciudad y LINDA; posible script que lea la hora de AllAccess (`startDateString`) solo.
0e. 11/12: en GA4, que las visitas de los posts sigan llegando como `facebook / social / pagina`,
   `threads / social / perfil` y `youtube / social / shorts` con los links cortos, y que bajen `facebook.com / referral`
   y `youtube.com / referral` (el link sin medir ya no sale).
1. 09/12 en adelante: en GA, `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición
   ya limpia; comparar las sesiones desde Argentina contra la semana anterior.
2. SEO: el 1/1 tiene 8 planes, justo el mínimo (el 24/12, 9): el curador suma más para esos días. Medir Google por fecha el 26/12, 02/01 y 07/01. Faltan los findes de enero.
3. Lunes 14/12: primera corrida de `evolve-formats.mjs` en solo informe (hoy 3 de 26 piezas tienen datos reales: leer
   lo que propone) y primera lectura de `content/social/reels-prueba.md` (5 reels de cada lado; no avanza hasta los 200 seguidores que Instagram pide para reels de prueba: hoy 11). LOOP-01 de fondo,
   pendiente: pruebas acumulativas, vistas como percentil por red y los scores 3 y 2 de los fijos como "sin dato".
4. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
