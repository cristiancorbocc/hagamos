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
| 08:00 | Relevamiento gastronómico: 30 fichas de Maps por día en el navegador, anota solo el nivel | Tarea programada **local** `gastronomia-umbral` (compu prendida y app abierta) | `content/gastronomia/` |
| 08:30 | Contactos comerciales: lee el Gmail del proyecto (solo lectura), suma los nuevos a la planilla privada de Drive e informa | Tarea programada **local** de la app de escritorio (`che-hagamos-contactos-comerciales`; corre solo con la compu prendida y la app abierta) | Planilla "Che, hagamos — Contactos comerciales" (Drive del dueño, nunca el repo) |
| 09:00 | Propuestas de difusión: lee el Gmail del proyecto, publica en la agenda lo que trae imagen + datos claros + fuente pública que lo confirme, manda el pedido formal (foto, nombre, horario, link) cuando falta algo y, ya publicada, el link a la actividad; firma "ClaudiA" con logo | Tarea programada **local** (`che-hagamos-propuestas-difusion`; app abierta) | Agenda curada; registro privado en la carpeta de la tarea; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`), despacha y verifica, control de calidad del día, una mejora medible, 👤 para el dueño | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- **08/12 noche y 09/12 — Curaduría ampliada (dueño: "la guía más completa de CABA, con 100 % de veracidad"):**
  catálogo `content/fuentes-curaduria.json` de 84 fuentes en 6 verticales (ticketeras, salas, agenda pública,
  gastronomía, cine y libros, escapadas) con campo `acceso` (libre, fichas, solo-busqueda). Cada corrida hace **barrido**
  (ticketeras y salas enteras, Firecrawl automático) y **descubrimiento** (≥12 búsquedas barrio + rubro + fecha), suma
  sola las fuentes oficiales nuevas y **triangula** lo que viene de redes o medios (`docs/PROTOCOLO_CURADURIA.md`).
  Corrida de boleterías del 08/12: +48 planes (Fever 31, La Trastienda 10, Tuentrada 6, AllAccess 1; agenda curada
  136 → 184). Firecrawl ahora encuentra la clave desde los worktrees. El parte del orquestador marca "Cobertura de la
  agenda" (mínimos: 300 planes, 15 fiestas, 10 ferias, 10 gastronomía, 10 stand-up). Pendiente: corrida de prueba de 7
  días del 09/12 (`content/curaduria/prueba-2026-12-09.md`): +30 planes (AllAccess 20 rescatados, Ticketek 5, Paseo La
  Plaza 3, Movistar Arena 2) y 2 fuentes descubiertas (The Roxy, Terraza de Paseo La Plaza). **Desde el 09/12, sin
  hora de inicio el plan sale igual con el día** ("Hora a confirmar en la fuente"; dueño: "no puede quedar afuera el
  plan"). Agenda: 258 planes vigentes (curada 210). Huecos: ferias 0, gastronomía 2, stand-up 4, fiestas 11; el modo
  descubrimiento dio 1 plan en 13 búsquedas (WebSearch trae ediciones de 2025): por eso se sumaron la agenda mensual de
  la Ciudad y LINDA semanal. Luna Park en receso.

- 08/12, redes (detalle en `DECISIONS.md`, `docs/REDES_BUENAS_PRACTICAS.md`, `docs/AUDITORIA_REDES_PUBLICACION.md`):
  mini-mapa = mapa real de OpenStreetMap (`mapa-real.mjs`, sin datos sale sin mapa); una sola zona segura
  (`zonas-seguras.json`) medida en cada texto; copy por red (`buenas-practicas.mjs`); música propia en todo video;
  robot "en tiempo y en forma" (dibuja lo que falte, publica aunque falle un paso previo); 12 formatos, tope 2/día,
  vigencia 7 días. 👤 Pasar a privado en YouTube Studio BaL24Ls9tVY e IH5IphQsGmI (el token del robot no puede).
- 08/12: **orquestador / COO** (`.claude/agents/orquestador.md`, `/orquestar`, parte en `content/orquestador/parte.md`;
  rutinas `trig_01QtiEXT7aiEsLT9WwvieiR6` 11:30 y `trig_01KdVxuxq7giM4YksDwSk6fT` 23:30). Propuestas de difusión por
  mail a diario a las 9 (`docs/PROPUESTAS_DIFUSION.md`). Firecrawl pasado a v2 (v1 se apaga el 10/12).
- 08/12, sitio: inglés para turistas (hreflang, guías de barrio y recorridos a pie en `/en`); River Plate el doble que
  Boca (`river.test.ts`); Juegos porteños lanzados (`/juegos`, Beta; 👤 segundo juego y registro desde el tercero);
  Ideas con subsecciones y foto en toda tarjeta; medición sin robots de Meta; SEO de páginas nuevas y textos sin cortar;
  gastronomía con umbral (`docs/PLAN_GASTRONOMIA.md`, 30 fichas/día); JS de entrada en 149,6 de 150 kB.
- 09/12: mejora diaria: 10 lugares revisados (Plaza de Mayo a Teatro Colón), 8 restaurantes Bib Gourmand nuevos (289 lugares), descripción de la guía del finde largo, propuestas #16 a #18 (👤 elegir). Sin blog ni mejora de UX ese día.
- 07/12: propuesta de cuentas de usuario (👤 espera decisión); redes sin turnos vacíos (`reemplazo.mjs`), cola con 24 h.
- 06/12 (resumen; detalle en `DECISIONS.md` y `docs/REDES_PLAYBOOK.md`): segunda ola del sitio, 100 % de tarjetas
  con foto real, guardián de UX/UI, SEO/GEO diario, curaduría autónoma; redes con plantilla aprobada, Threads, motor
  70/20/10, regla de 4 h, contexto calendario y armonía de feed.

## Pendiente

- Redes en hora (08/12): confirmar en vivo el robot nuevo en el turno de las 08:00 del 09/12 (debe salir entre 07:50 y
  08:05) y que "Adelantar videos" deje listos los de mañana; ver por qué el paso "Publicar" cerró en rojo a las 22:00
  del 06 y 07/12 y la historia de IG con error de las 15:30 (hacen falta los registros, con sesión en GitHub);
  confirmar que el robot rearme el video de mañana 17:30 (2026-12-09-2) sin voz cortada.
- Zonas seguras y mapa real (08/12): confirmar en la próxima corrida que "Adelantar" redibuje las placas y los videos de hoy y
  mañana (`cobertura.mjs --zonas-viejas` vacío al final del día, sin avisos "sin mapa real") y mirar un Short en el celular.
- Inglés para turistas (check 08/12): faltan en inglés ~237 lugares, 7 guías, escapadas, barrios y una agenda
  "What's on". JS en 149,7 de 150 kB: lo próximo que sume al paquete principal necesita liberar peso antes.
- 👤 Gastronomía: confirmar el corte. Exigente (4,3★/500/10 años, informado por la sesión de River) o amplio (4★/100/2 años, pedido en la sesión de gastronomía). Hasta entonces no se saca ni se publica nada por el umbral.

- Feriados de redes: 25/12 y 1/1 ya tienen 2 reservas al aire libre; sumar más (y con `abreFeriado`) antes del 20/12.
- Analytics: 9 dimensiones de evento dadas de alta por el dueño el 07/12 (`content_type`, `when`, `momento`, `where`,
  `tipo`, `free`, `abierto`, `item_id`, `label`). Revisar el evento `filtro` y el embudo (entra → `select_content` →
  Cómo llegar/entradas/WhatsApp) el 28/12 y decidir qué queda a la vista.
- 👤 Dueño (voz propia): Chatterbox probado el 07/12 en esta compu (CPU 8 núcleos): anda en español y clona desde
  ~9 s de referencia, pero tarda ~25 veces lo que dura el audio (un reel de 22 s ≈ 9 min; en Actions sería más). No
  entra en el turno: habría que generar la voz la noche anterior. Comparación en `reports/chatterbox/` (no se sube).
  Falta: que el dueño escuche y, si gusta, grabe 1 a 2 minutos (la muestra nunca va al repo público).
- Pinterest (09/12): conectado (secretos + `PINTEREST_SANDBOX=true` cargados por el dueño) y con **estrategia propia**
  (`docs/PINTEREST_ESTRATEGIA.md`): 5 pines por día que no copian a las otras redes (del día adaptado, lista, lugar,
  guía de temporada, escapada), temporadas en `content/social/pinterest-temporadas.json`; perfil en el pie del sitio.
  09/12: arreglado el 401 del entorno de prueba (token de sandbox) y video de la demo hecho. 👤 Falta: actualizar
  `PINTEREST_REFRESH_TOKEN` con el token nuevo, mandar el pedido de acceso estándar con el video y, al aprobarse,
  reconectar con `PINTEREST_SANDBOX=false`, borrar la variable y rotar el secreto de la App (se vio en pantalla).
- 👤 Dueño (comentarios): permisos para responder: `pages_manage_engagement` en Facebook, re-correr
  `youtube-auth.mjs` (el token actual no lee comentarios) y `threads_read_replies` + `threads_manage_replies` en Threads
  (`docs/REDES_CONEXION.md` § Permisos). TikTok y Pinterest no tienen API para responder.
- 14/12 (lunes): primera lectura de `content/social/reels-prueba.md` (hacen falta 5 reels de cada lado).
- 👤 Dueño (perfil, una vez): subir `public/marca/perfil/avatar.png` como foto de perfil en las 5 redes, copiar las
  bios de `docs/IDENTIDAD_PERFILES_REDES.md` §1, crear las 4 destacadas de Instagram con sus portadas, los banners de
  YouTube y Facebook. Las 3 listas de YouTube las crea y llena el robot solo (06/12, dueño). Guardia y portada oficial
  corren también en el robot de redes en cada turno, sin tokens (07/12, dueño: "sumalo").
- Mirar que los videos arranquen con la portada antepuesta (Actions, desde el 08/12) y en `content/social/borrados.json`
  que el after office del 06/12 se haya borrado (si dice `noBorrado`, borrarlo a mano; 👤 TikTok, desde la app).
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- UX 09/12 (miércoles, lugares/barrios/ficha): 17/20, qa:visual y qa:flujos en verde, sin arreglos. `visual.json` del robot de las 6:00 sigue sin aparecer (👤 revisar ese workflow).
- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- **Horarios**: 6 confirmados (07/12). Las páginas de buenosaires.gob.ar (Bellas Artes, Larreta, Casa Gardel,
  Botánico, Reserva, Planetario, Manzana de las Luces) dan 403 a robots y al navegador integrado: cargarlos a mano.
  Curador: ~10 por día (skill `hagamos-lugares`). Vencen a los 45 días (primera tanda: 21/01/2027).
- Mirar el Lighthouse del CI tras el deploy (local 07/12: portada 96 y TBT 93 ms con hidratación; /hoy/palermo 84–85,
  TBT 436–517 ms, CLS 0: candidato a aliviar, el trozo de la página carga fotos, decisor y agenda) y en GA4 `salida_*`,
  `vote`, `decisor*`, `share` con `salida_whatsapp`.
- Ningún plan disponible se descarta (dueño, 06/12 noche): el Quality Gate solo saca lo terminado, repetido, con fuente caída o a más de 4 h (sin hora de inicio sale igual con el día desde el 09/12); el resto sale con aviso y el curador lo completa.
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- Galería: 31 lugares con foto exacta sin extras (Floralis, MALBA, Areco, Barrio Chino…): sumar `extra` en `place-photos.json`.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 limpio desde el 08/12 por la tarde (`docs/AUDITORIA_ANALYTICS.md`): antes, de 541 sesiones en 28 días, 160 eran
  personas. Se mide con la primera señal de una persona o a los 8 s a la vista; `?equipo=1` marca dispositivos del
  equipo; el dueño ya configuró GA (casilla de historial apagada, IP interna en Tag Manager, 3 filtros activos,
  retención 14 meses, 7 eventos clave). Mirar "sesiones con interacción" y `latest.json` (filtra hacia atrás).

## Próximos pasos

0. 09/12 11:30: el orquestador verifica agenda en verde, `visual.json`, informe de redes y `traffic` en GA4.
0b. 10/12: que la rutina de las 01:00 haga los dos modos (bitácora con "Ticketeras" y la lista de búsquedas) y ataque ferias, gastronomía y stand-up desde la agenda mensual de la Ciudad y LINDA; posible script que lea la hora de AllAccess (`startDateString`) solo.
1. 09/12 en adelante: en GA, `blog_cta` (arriba contra final) y el test (cuántos llegan al resultado) con la medición
   ya limpia; comparar las sesiones desde Argentina contra la semana anterior.
2. SEO: páginas de Navidad, Año Nuevo y findes de enero listas con días de anticipación (lo que hoy trae Google).
3. Lunes 14/12: primera corrida de `evolve-formats.mjs` y primera lectura de reels de prueba.
4. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
- 09/12/2026 (SEO/GEO diario): contenido corto en 0 (rondas visibles en /juegos/famoso-por-barrio), títulos de Café Plaza y Acuario Bar; próximo paso: páginas de Navidad/31/12 y medir quick wins desde el 20/12.
