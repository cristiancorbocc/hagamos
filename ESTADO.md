# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **09/12/2026**.

## Corre solo (100% automático)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 01:00 | Curador de la agenda (publica solo si pasa el Quality Gate) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 01:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta solo lo terminado, repetido, con fuente caída o >4 h (lo demás sale con aviso), build, deploy e IndexNow | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md` |
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
| 06:00 | Social Media Manager + equipo (arma la cola del día) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` (+ `visual.json`, `flujos.json`) |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (`guardian-ux`): revisión visual y flujos de producción, una superficie por día, arreglos con test | Rutina nube (ver `docs/AGENTES.md`) | `content/ux/bitacora.md` |
| 08:00 | Reporte diario | Actions `reporte-diario.yml` | `content/` |
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Propuestas de difusión: lee el Gmail del proyecto, publica en la agenda lo que trae imagen + datos claros + fuente pública que lo confirme, manda el pedido formal (foto, nombre, horario, link) cuando falta algo y, ya publicada, el link a la actividad; firma "ClaudiA · Asistente de IA de Che, hagamos" con logo (desde el 10/12) | Tarea programada **local** (`che-hagamos-propuestas-difusion`; app abierta) | Agenda curada; registro privado en la carpeta de la tarea; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6 por día desde el 10/12; 4 desde el 30/01) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- **09/12 — Auditoría total y decisiones del dueño** (informe `docs/AUDITORIA_TOTAL_2026-12.md`, sin commitear: datos
  internos; detalle en `DECISIONS.md`): redes a **6 por día desde el 10/12** (salen 10:30 y 17:30); **sin vigencia de 7
  días** desde las 12:30 del 09/12 (la pieza solo tiene que ser verdad el día que sale; reservas atemporales) con
  control nuevo de **locución repetida** (45 días); **meta 10.000** sesiones; juegos sin empuje a 40 min (arranca en
  ≈31, piso 20); **River como plan, sin cuota** (se borró `river.test.ts`); registro = función a futuro (hoy nada lo
  pide). Urgente hecho: portada de las 10:30 y placas + video de las 18:30 con el texto vigente; firma de ClaudiA dice
  que es una IA; tarea local de Maps (`gastronomia-umbral`) **pausada** y "mejora semanal" local apagada. Arreglo de
  fondo (RED-31): `--zonas-viejas` no encontraba ninguna pieza desde el 08/12 (regex rota); sellos sin huella se
  redibujan sin apuro; la portada guarda su huella (`portada.json`) y el video se rearma si sus placas o su portada
  se redibujaron después.

- **08/12 noche y 09/12 — Curaduría ampliada (dueño: "la guía más completa de CABA, con 100 % de veracidad"):**
  catálogo `content/fuentes-curaduria.json` de 84 fuentes en 6 verticales (ticketeras, salas, agenda pública,
  gastronomía, cine y libros, escapadas) con campo `acceso` (libre, fichas, solo-busqueda). Cada corrida hace **barrido**
  (ticketeras y salas enteras, Firecrawl automático) y **descubrimiento** (≥12 búsquedas barrio + rubro + fecha), suma
  sola las fuentes oficiales nuevas y **triangula** lo que viene de redes o medios (`docs/PROTOCOLO_CURADURIA.md`).
  Corrida de boleterías del 08/12: +48 planes (Fever 31, La Trastienda 10, Tuentrada 6, AllAccess 1; agenda curada
  136 → 184); prueba de 7 días del 09/12 (`content/curaduria/prueba-2026-12-09.md`): +30 planes y 2 fuentes nuevas.
  El parte del orquestador marca "Cobertura de la agenda" (mínimos: 300 planes, 15 fiestas, 10 ferias, 10
  gastronomía, 10 stand-up). **Desde el 09/12, sin hora de inicio el plan sale igual con el día**. Agenda: 258 planes
  vigentes (curada 210). Huecos: ferias 0, gastronomía 2, stand-up 4, fiestas 11 (se sumaron la agenda mensual de la
  Ciudad y LINDA semanal: WebSearch trae ediciones de 2025).
- 08/12, redes (detalle en `DECISIONS.md`, `docs/REDES_BUENAS_PRACTICAS.md`): mini-mapa real de OpenStreetMap, una
  sola zona segura, copy por red, música propia en todo video, robot "en tiempo y en forma", 12 formatos (tope 2/día).
  👤 En YouTube Studio, pasar a privado BaL24Ls9tVY, u7fLWf3ts6k, IH5IphQsGmI (duplica mZhnhyHi8nU) y uno del par
  CfpR0DX7nuA / seL3P1lfeLY (el token del robot no puede; auditoría RED-01 y RED-40).
- 08/12: **orquestador / COO** (`.claude/agents/orquestador.md`, `/orquestar`, rutinas 11:30 y 23:30); propuestas de
  difusión por mail a las 9; Firecrawl v2. Sitio: inglés para turistas (`/en`), guía y recorrido de River, Juegos
  porteños (`/juegos`, Beta), Ideas con subsecciones, medición sin robots de Meta; JS de entrada en 150 de 150 kB.
- 09/12: mejora diaria: 10 lugares revisados (Plaza de Mayo a Teatro Colón), 8 restaurantes Bib Gourmand nuevos (289 lugares), descripción de la guía del finde largo, propuestas #16 a #18 (👤 elegir). Sin blog ni mejora de UX ese día.
- 07/12: propuesta de cuentas de usuario (👤 espera decisión); redes sin turnos vacíos (`reemplazo.mjs`), cola con 24 h.
- 06/12 (detalle en `DECISIONS.md`): 100 % de tarjetas con foto real, guardián de UX/UI, SEO/GEO diario, curaduría
  autónoma; redes con plantilla aprobada, Threads, motor 70/20/10, regla de 4 h, contexto calendario y armonía de feed.

## Pendiente

- Redes (09/12): la corrida de las 10:42 redibujó las placas viejas (RED-31), pero **el robot de GitHub dibuja el texto
  con DejaVu, no con Archivo** (portadas así desde el 07/12). Las 8 piezas sin publicar de hoy y mañana se redibujaron
  a mano con Archivo (11:06) y el robot rearma sus videos después de las 12:30 (el de las 12:30 sale con la portada
  vieja solo en su primer 0,2 s). Arreglo de fondo: `fonts.mjs` instala Archivo para fontconfig en Linux. Confirmar el
  aviso "Letra de la marca: ok" en el CI y que lo que dibuje el robot desde las 12:27 salga con Archivo (si no, frenar
  el redibujo del robot). 10/12: primer día con 6 turnos (10:30 y 17:30 no corren). Arreglado el 09/12: la guardia de armonía
  anotaba "portada X → X" cuando ninguna variante evitaba la repetición y redibujaba esas portadas en cada turno.
  "Prueba de video" (solo en push) falla desde el 08/12 05:28 (RED-16); no toca los turnos.
- 👤 Meta 10.000 (09/12): ¿de diciembre o de enero? Con ~31 personas por día, diciembre pide ~425 por día.
- Gastronomía (dueño, 09/12: "opciones más robustas con ciertos filtros"): la tarea de Maps quedó pausada (CUR-07);
  proceso nuevo con sellos abiertos y verificables, más lugares por barrio y filtros, como proyecto aparte.
- TikTok (dueño, 09/12: "si podemos automatizarlo, es bienvenido"): `TIKTOK_MODE=directo` ya está programado; falta
  que TikTok apruebe la publicación directa (👤 lo pide el dueño desde su cuenta de desarrollador, gratis).
- Inglés para turistas (check 08/12): faltan en inglés ~237 lugares, 7 guías, escapadas, barrios y una agenda
  "What's on". JS en 150 de 150 kB: lo próximo que sume al paquete principal necesita liberar peso antes.
- Feriados de redes: 25/12 y 1/1 ya tienen 2 reservas al aire libre; sumar más (y con `abreFeriado`) antes del 20/12.
- Analytics: 9 dimensiones de evento dadas de alta por el dueño el 07/12 (`content_type`, `when`, `momento`, `where`,
  `tipo`, `free`, `abierto`, `item_id`, `label`). Revisar el evento `filtro` y el embudo (entra → `select_content` →
  Cómo llegar/entradas/WhatsApp) el 28/12 y decidir qué queda a la vista.
- 👤 Dueño (voz propia): Chatterbox anda en español (clona desde ~9 s) pero tarda ~25 veces el audio: habría que
  generar la voz la noche anterior. Falta que el dueño escuche `reports/chatterbox/` (no se sube) y, si gusta, grabe.
- Pinterest (09/12): conectado en modo prueba (`PINTEREST_SANDBOX=true`) con estrategia propia
  (`docs/PINTEREST_ESTRATEGIA.md`, 5 pines por día, look de la marca, señal `pinterest` en el parte); pedido de **acceso estándar enviado**. Al aprobarse: reconectar
  con `PINTEREST_SANDBOX=false`, borrar la variable y rotar el secreto de la App (se vio en pantalla).
  **09/12 11:30: sin pines todavía** ("authorization grant is invalid" y `PINTEREST_SANDBOX` llega vacía al robot): falta reconectar (👤 en `content/orquestador/pendientes-dueno.md`).
- Agenda (09/12): Palacio Libertad y Complejo Teatral responden 403 al robot desde el 07/12 (el workflow queda en rojo, la agenda se publica igual); el parte lo marca en "fuentes abiertas sin leer". `/familia` pasó a carga diferida: JS inicial 149,6 kB de 150.
- 👤 Dueño (comentarios): permisos para responder: `pages_manage_engagement` en Facebook, re-correr
  `youtube-auth.mjs` (el token actual no lee comentarios) y `threads_read_replies` + `threads_manage_replies` en Threads
  (`docs/REDES_CONEXION.md` § Permisos). TikTok y Pinterest no tienen API para responder.
- 14/12 (lunes): primera lectura de `content/social/reels-prueba.md` (hacen falta 5 reels de cada lado).
- 👤 Dueño (perfil, una vez): avatar (`public/marca/perfil/avatar.png`) en las 5 redes, bios de
  `docs/IDENTIDAD_PERFILES_REDES.md` §1, 4 destacadas de Instagram y banners de YouTube y Facebook.
- `content/social/borrados.json`: si el after office del 06/12 dice `noBorrado`, borrarlo a mano (👤 TikTok, desde la app).
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- UX 09/12 (miércoles, lugares/barrios/ficha): 17/20, qa:visual y qa:flujos en verde, sin arreglos. `visual.json` del robot de las 6:00 sigue sin aparecer (👤 revisar ese workflow).
- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- **Horarios**: 6 confirmados (07/12); buenosaires.gob.ar da 403 a robots (Bellas Artes, Larreta, Casa Gardel,
  Botánico, Reserva, Planetario, Manzana de las Luces): cargarlos a mano. Vencen a los 45 días (primera tanda: 21/01).
- Lighthouse: /hoy/palermo 84–85 con TBT 436–517 ms (candidato a aliviar); portada 96 (local 07/12).
- Ningún plan disponible se descarta (dueño, 06/12 noche): el Quality Gate solo saca lo terminado, repetido, con fuente caída o a más de 4 h (sin hora de inicio sale igual con el día desde el 09/12); el resto sale con aviso y el curador lo completa.
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- Fotos: 31 lugares sin `extra` en `place-photos.json`; solo 48 lugares de porteños con foto real libre; banco visual
  con 63 fotos de Pexels y 14 libres usables al 08/12 (sumar atmosféricas o fotos propias del dueño).
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo; revisar con 3-4 semanas de datos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 limpio desde el 08/12 por la tarde (`docs/AUDITORIA_ANALYTICS.md`: de 541 sesiones en 28 días, 160 eran
  personas); `?equipo=1` marca dispositivos del equipo. Mirar "sesiones con interacción" y `latest.json`.

## Próximos pasos

0. 09/12 11:30: el orquestador verifica agenda en verde, `visual.json`, informe de redes y `traffic` en GA4.
0b. 10/12: que la rutina de las 01:00 haga los dos modos (bitácora con "Ticketeras" y la lista de búsquedas) y ataque ferias, gastronomía y stand-up desde la agenda mensual de la Ciudad y LINDA; posible script que lea la hora de AllAccess (`startDateString`) solo.
1. 09/12 en adelante: en GA, `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición
   ya limpia; comparar las sesiones desde Argentina contra la semana anterior.
2. SEO: páginas de Navidad, Año Nuevo y findes de enero listas con días de anticipación (lo que hoy trae Google).
3. Lunes 14/12: primera corrida de `evolve-formats.mjs` y primera lectura de reels de prueba.
4. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
- 09/12/2026 (SEO/GEO diario): contenido corto en 0 (rondas visibles en /juegos/famoso-por-barrio), títulos de Café Plaza y Acuario Bar; próximo paso: páginas de Navidad/31/12 y medir quick wins desde el 20/12.
