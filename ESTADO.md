# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar. Última actualización: **07/12/2026**.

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
| 09:00 | Mejora diaria: lugares (todas las categorías, todos los barrios), fotos, revisión de diseño UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 10:00 diario | Analista SEO/GEO: auditoría técnica (`check-seo.mjs --reporte`), quick wins, `/planes`, GEO; mejora y publica solo | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `content/seo/auditoria.md` |
| Cada build (mín. 03:30 diario) | Landings `/planes/<barrio>-<intención>` (4+ planes), fecha real en hoy/finde/gratis, `llms.txt`, sitemap | `agenda-diaria.yml` (publica aunque no haya cambios) | `dist/` |
| 10:30 | Avisar a buscadores (IndexNow) | Actions `buscadores.yml` | — |
| 08:00, 10:30, 12:30, 15:30, 17:30, 18:30, 20:30, 22:00 | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link, solo la pieza de su turno) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| Lunes 18:00 | Segunda pasada de la agenda (Turismo BA publica su semana tarde) | Actions `agenda-diaria.yml` | `content/events.json` |
| Lunes | Resumen semanal, reporte semanal, banco sin créditos | Actions `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml` | `content/semanal/` |
| Cada push a main | CI completo + deploy de Cloudflare Pages | `ci.yml` + Cloudflare | — |

## Cambios recientes (lo último arriba)

- 07/12 (dueño: "Aprobado todo"): **UI del celular, 3.ª tanda**. Portada sin la imagen del chat en el celular,
  días fijos al bajar en la agenda y categorías en filas deslizables, "Explorá" en fila, ficha de lugar con datos
  rápidos y acciones arriba, /buscar con miniaturas y clima "puede llover más tarde". Ver `DECISIONS.md`.

- 07/12 (dueño: "todo aprobado"): **UI del celular**. Fechas cortas y desde hoy, tarjeta de agenda compacta (íconos;
  fuente y entradas en la ficha), portada con los planes de la semana arriba y "Elegí por mí" sin repetir con quién,
  pestañas que se esconden con la barra fija de la ficha, un solo buscador en la agenda y la pestaña "Ideas" (antes
  "Planes"). Detalle en `DECISIONS.md` y `docs/UX_UI.md`.
- 07/12 (dueño: "crear mi cuenta de X y automatizar como Threads"): **robot de X listo y apagado** hasta tener las
  claves (`scripts/social/x.mjs` desde `publish.mjs`, `redes.yml`). Texto primero como Threads, regla de 4 h, sin
  repetir 7 días, contexto calendario en `validate.mjs`. API de X pago por uso: sin link por defecto (USD 0,015/post),
  tope `X_TOPE_USD` = 5 por mes. Pasos en `docs/REDES_CONEXION.md` § X.
- 07/12 (dueño): **monetización**. Principio cambiado: sin publicidad de terceros, pero afiliados y patrocinios
  sí, siempre marcados (`docs/PRINCIPIOS.md`, `DECISIONS.md`). Programas investigados en `docs/AFILIADOS.md`
  (Civitatis, GetYourGuide, Viator, Booking, Mercado Libre). Nueva **/contacto** con el email existente y "Contacto"
  en el pie. Gmail de chehagamos@gmail.com conectado (solo lectura de hecho: nada se responde ni se manda sin OK
  del dueño); base de **contactos comerciales** en una planilla privada de Drive (carpeta del proyecto, nunca en el
  repo). Primera pasada 07/12: 18 hilos, 0 comerciales. Pendiente del dueño: alta en los programas de afiliados.

- **07/12/2026 · Mejora diaria:** revisión rotativa lote 1 (10 lugares con fuente oficial y `verified` 07/12); +8 lugares verificados (bares ocultos de Palermo y Núñez, vermutería de Villa del Parque, bodegón Los Bohemios): 275 lugares; 3 propuestas nuevas (#10 a #12) esperan "Aprobado". Pendiente: blog (guías de Navidad/Año Nuevo, prioridades #4 y #5), fotos de los 8 nuevos (hoy con placa), UX del día. Próximo paso: lote 2 de la revisión y más lugares con fuente (experiencias como paintball sin fuente reciente).

- 07/12 (dueño: "avancemos" con las recomendaciones 2 a 5): **tercera ola**. 14 páginas **/hoy/<barrio>** (barrios
  con 6+ lugares ubicados: 3 salidas de 2 paradas mañana/tarde/noche + una sin gastar, agenda del día, FAQ, imagen
  propia por barrio en `/og/hoy-*.png`; se indexa si salen 2+ salidas); **/salida-armada?p=** (itinerario completo
  para pasar por WhatsApp, noindex, imagen fija); **horarios confirmados** en la ficha (tabla + "Abierto ahora"),
  FAQ, `openingHoursSpecification`, `/api` y `llms.txt` (6 cargados: MALBA, Museo Evita, Jardín Japonés, Pasión
  Boquense, visitas del Colón, Parque de la Memoria); el decisor no propone lo que la fuente da cerrado;
  **"Volver a tu salida"** en la portada; el sitio **hidrata** (`hydrateRoot`) en vez de rehacer la página
  (18 páginas sin desfase, visitante nuevo y con salida guardada). GA4/Meta: todo WhatsApp (incluidos `votar_whatsapp`,
  `whatsapp_barra`, `salida_whatsapp`) cuenta como `compartir_whatsapp`. Arreglo: links rotos de la agenda entre las 0
  y las 03:30 (regla única `vigente()`). Recomendación 1 (canal/calendario semanal) descartada por ahora: el dueño no
  quiere mandar comunicaciones todavía.
- 07/12 (dueño: "el listado de todas las escapadas de un vistazo no genera valor"): **chau tabla "Todas las
  escapadas, de un vistazo"** en `/escapadas`; la agenda solo lista planes con función de hoy en adelante
  (`setAgendaData`). `DIAGNOSTICO_ARQUITECTURA.md` al día con el cierre del 06/12.
- 06/12 (resumen; detalle en `DECISIONS.md`): segunda ola del sitio (/lugares de a 24, Mi salida, /votar, Elegí por
  mí, Abierto ahora, Sin auto; Lighthouse celular 88–95, CLS 0); 100% de tarjetas con foto real (exacta o de
  referencia sin repetir en pantalla, bancos `ref-*`); guardián de UX/UI (07:15) + `qa:flujos` y barra fija en
  fichas; SEO/GEO diario y 37 landings `/planes`; curaduría autónoma con Quality Gate; seguridad al día.
- 06/12 (redes; detalle en `DECISIONS.md` y `docs/REDES_PLAYBOOK.md`): plantilla de video aprobada y voz evolutiva;
  Threads como 5.ª red; motor de formatos 70/20/10; regla de 4 h en las cinco redes; Motor de Contexto Calendario
  (`contexto-temporal.mjs`, `seleccionar.mjs`, `validate.mjs` frena after office fuera de día hábil, feriados y
  lluvia); armonía de feed (portadas A/B/C, `feed-armonia.mjs`, hilos por serie, listas de YouTube por el robot);
  after office del domingo borrado (cola `borrar.json`) y pasado al miércoles 09/12 18:30.

## Pendiente

- 👤 Dueño (X): crear la cuenta, la App en console.x.com con "Read and write", cargar crédito (gasto: lo decide el
  dueño; con el modo sin link ≈ USD 3,60/mes) y las 4 claves `X_*` en GitHub Secrets (`docs/REDES_CONEXION.md` § X).
  Decidir si va con link en cada post (`X_LINK=post`, ≈ USD 48/mes) o sin link (por defecto).
- 👤 Dueño (perfil, una vez): subir `public/marca/perfil/avatar.png` como foto de perfil en las 5 redes, copiar las
  bios de `docs/IDENTIDAD_PERFILES_REDES.md` §1, crear las 4 destacadas de Instagram con sus portadas, los banners de
  YouTube y Facebook. Las 3 listas de YouTube las crea y llena el robot solo (06/12, dueño). Guardia y portada oficial
  corren también en el robot de redes en cada turno, sin tokens (07/12, dueño: "sumalo").
- 08/12: primera corrida con portada antepuesta en Actions (ffmpeg de Ubuntu): mirar que el video del 08/12 arranque
  con la portada y que el reel de IG tome `cover_url`. Si YouTube rechaza `thumbnails.set` (canal sin verificar), queda
  el aviso en el reporte.
- 07/12: mirar en `content/social/borrados.json` que el robot de las 22:00 del 06/12 haya borrado el after office en
  IG (reel + historia), FB y Threads. Si Instagram rechaza el DELETE (API nueva de dic. 2025), queda con `noBorrado`
  y hay que borrarlo a mano. 👤 TikTok fue a la bandeja de borradores: si lo publicaste a mano, borralo desde la app de TikTok.
- Feriados 2027: falta el decreto de días no laborables turísticos y confirmar los 4 trasladables (`confirmado: false`).
- 👤 Dueño (UX): ¿sacamos la etiqueta chica arriba del título de la portada ("Planes en Buenos Aires")? `impeccable`
  la marca como recurso a evitar.
- **Horarios**: 6 confirmados (07/12). Las páginas de buenosaires.gob.ar (Bellas Artes, Larreta, Casa Gardel,
  Botánico, Reserva, Planetario, Manzana de las Luces) dan 403 a robots y al navegador integrado: cargarlos a mano.
  Curador: ~10 por día (skill `hagamos-lugares`). Vencen a los 45 días (primera tanda: 21/01/2027).
- Mirar el Lighthouse del CI tras el deploy (local 07/12: portada 96 y TBT 93 ms con hidratación; /hoy/palermo 84–85,
  TBT 436–517 ms, CLS 0: candidato a aliviar, el trozo de la página carga fotos, decisor y agenda) y en GA4 `salida_*`,
  `vote`, `decisor*`, `share` con `salida_whatsapp`.
- Ningún plan disponible se descarta (dueño, 06/12 noche): el Quality Gate solo saca lo terminado, repetido, con fuente caída, sin hora de inicio o a más de 4 h; el resto sale con aviso y el curador lo completa.
- Muchas fichas de lugares no tienen `source` (47 de 267; 32 tampoco tienen fecha de verificación): a esas 32 no se
  les pueden afirmar atributos en redes hasta verificarlas. La foto del Parque Saavedra en Commons es del "Barrio Parque Saavedra": revisar que muestre el parque.
- `watch` sobre la v2 (otra sesión) marcó detalles chicos que siguen en la v3: "Para innovar" entra por el borde
  izquierdo en la animación del cierre y en el mini-mapa el 3 tapa al 2.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.
- Barrios sin gastronomía: Agronomía, Constitución, La Paternal, Parque Avellaneda, Versalles, Villa Real,
  Villa Riachuelo, Villa Soldati (`docs/ANALISIS_PLANES_BARRIOS.md`).

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 (martes feriado, finde XL) con la grilla 70/20/10 y el
   `"contexto"` de `seleccionar.mjs`; mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que los
   lugares tengan apertura confirmada el feriado.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
3. Primera corrida de los curadores a la 01:00 y de la revisión de diseño (07/12): mirar sus bitácoras y que
   informen la cuota 40/40/20 y los minutos OSRM.
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
