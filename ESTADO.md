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

- 07/12 noche: **no salió nada de 17:30 a 20:30** → la regla de 4 h frenó 3 piezas: 2 mal planificadas (shows que
  empezaban antes o al rato del turno) y 1 por error de la regla ("Mañana también es feriado" juzgada con la función de
  hoy). Arreglado: se juzga el día del plan y las muestras abiertas hasta su cierre; la de 22:00 sale. La validación
  ya frena desde el 08/12 las piezas que no llegan. **Subtítulos ALWAYS ON:** abajo, con la puntuación del guion y sin
  cortar en "el/de/y" (playbook §16).

- 07/12 noche (dueño: la voz tiene que decir lo mismo que la pantalla): fuera el "Evitá" tachado en videos con voz;
  `evitar` con consejo se frena; el carrusel que sale como video en TikTok lleva voz y cada placa dura su bloque. After
  office del 09/12 con voz. Piso de bitrate 200 kb/s.

- 07/12 noche: Chatterbox probado en la pieza de las 08:00 del 08/12 → al dueño **no le gustó**; con Elena sí. Decisión:
  **Elena en el 70 % de las piezas, el 30 % rota** entre Tomás, Chatterbox y Chatterbox con timbre de Elena, y se
  mide (`voces` en `voz_registro.json`, sello `vozLocutor`). `voces.yml` genera solo las piezas de Chatterbox.

- 07/12 (dueño: galería aprobada, "considerá referencias en caso de ser necesario"): **galería de 3 fotos en la ficha
  de cada lugar** (`PlaceGallery.tsx`): 156 fotos exactas nuevas de Commons en 85 fichas, todas miradas
  (`place-photos.mjs --galeria` → `src/places/gallery.ts`); el resto, referencias con "Foto ilustrativa" sin repetir.
- 07/12 (dueño: "Avanzá con todo" / "Sí, avanzá"): **tandas 1 a 10 de UI** (detalle en `DECISIONS.md`): mapa nuevo, búsqueda con intención,
  destacado y "Últimos días", galería a pantalla completa y **patrón único de filtros** (`FiltrosPanel`: agenda, lugares
  y mapa; a la vista solo lo más usado, el resto en "Filtros · n") con evento `filtro` igual en las 4 páginas.
- 07/12 (dueño: benchmark de reels, "¿por qué no salió ningún contenido así?", "YouTube tiene que tener contexto"):
  **voz con golpe + promesa y dúo** (golpe de 2 a 5 palabras, solo y gigante desde el cuadro 0; `voz.duo`); **ningún
  video sin voz** desde el 08/12 (hasta el 07/12 ninguno la llevaba). **Videos que se rearman** si la pieza cambia
  (huella `guion`) y `publish.mjs` espera el tamaño nuevo. Desde las 15:30 del 07/12 los videos salen con el estándar
  nuevo. **YouTube sube la pieza del día** en 5 turnos (`YT_TURNOS`), nunca la de ayer (antes: top 5 de ayer con
  "el próximo finde" viejo). Hoy ya iban 4 de 5 subidas: queda 1 (20:30). Detalle: `DECISIONS.md`, playbook §12.
- 07/12 (dueño: "avancemos con Pinterest… probemos reel de prueba… aprobados todos los planes… responder en todas
  las redes"): **Pinterest** listo y apagado hasta tener claves (`pinterest.mjs`, 4 pines 2:3 por día de lugares y
  guías, tableros por tema, UTM; `pinterest-auth.mjs` para el dueño). **Reels de prueba** en Instagram: 1 por día (el
  de exploración sin fecha), comparación en `content/social/reels-prueba.md`. **Respuestas** también en Facebook,
  YouTube y Threads (antes solo Instagram; Threads baja sus comentarios a `datos/threads.json`). Plan de vistas
  aprobado y pasado al SMM y al director creativo.
- 07/12 (dueño): **plan de vistas por red** en `docs/PLAN_VISTAS_REDES.md` (reglas comunes, una sección por red,
  Pinterest como red nueva gratis y cuándo usar reels de prueba: hoy no, desde ~1.000 seguidores). **X descartada**
  (dueño: "olvidate de Twitter"; su API cobra cada post): `scripts/social/x.mjs` queda en el repo, apagado sin claves.
- 07/12 (dueño): **monetización**. Principio cambiado: sin publicidad de terceros, pero afiliados y patrocinios
  sí, siempre marcados (`docs/PRINCIPIOS.md`, `DECISIONS.md`). Programas investigados en `docs/AFILIADOS.md`
  (Civitatis, GetYourGuide, Viator, Booking, Mercado Libre). Nueva **/contacto** con el email existente y "Contacto"
  en el pie. Gmail de chehagamos@gmail.com conectado (solo lectura de hecho: nada se responde ni se manda sin OK
  del dueño); base de **contactos comerciales** en una planilla privada de Drive (carpeta del proyecto, nunca en el
  repo). Primera pasada 07/12: 18 hilos, 0 comerciales. Pendiente del dueño: alta en los programas de afiliados.

- **07/12/2026 · Mejora diaria:** revisión rotativa lote 1 (10 lugares con fuente oficial y `verified` 07/12); +8 lugares verificados (bares ocultos de Palermo y Núñez, vermutería de Villa del Parque, bodegón Los Bohemios): 275 lugares; 3 propuestas nuevas (#10 a #12) esperan "Aprobado". Pendiente: blog (guías de Navidad/Año Nuevo, prioridades #4 y #5), fotos de los 8 nuevos (hoy con placa), UX del día. Próximo paso: lote 2 de la revisión y más lugares con fuente (experiencias como paintball sin fuente reciente).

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
- 👤 Dueño (Analytics, 5 min): Administrar → Definiciones personalizadas → crear dimensiones de evento `content_type`,
  `when`, `momento`, `where`, `tipo`, `free`, `abierto`, `item_id` y `label`. Sin eso el evento `filtro` llega pero no
  se puede ver qué filtro se tocó. A las 2–3 semanas, revisar qué queda a la vista (07/12: 2 usos de filtros en 30 días).

- 👤 Dueño (voz propia): Chatterbox probado el 07/12 en esta compu (CPU 8 núcleos): anda en español y clona desde
  ~9 s de referencia, pero tarda ~25 veces lo que dura el audio (un reel de 22 s ≈ 9 min; en Actions sería más). No
  entra en el turno: habría que generar la voz la noche anterior. Comparación en `reports/chatterbox/` (no se sube).
  Falta: que el dueño escuche y, si gusta, grabe 1 a 2 minutos (la muestra nunca va al repo público).
- 👤 Dueño (Pinterest): cuenta de empresa lista, etiqueta del sitio publicada y App creada (ID 1651097, uso personal, "Sí, mío"); 07/12: Trial pendiente (Pinterest bloquea la configuración hasta aprobarlo). Al aprobarse: Redirect URI
  `http://localhost:8085/`, correr `pinterest-auth.mjs`, cargar los 3 secretos + variable `PINTEREST_SANDBOX=true` y
  pedir el acceso estándar con un video (`docs/REDES_CONEXION.md` § Pinterest).
- 👤 Dueño (comentarios): permisos para responder: `pages_manage_engagement` en Facebook, re-correr
  `youtube-auth.mjs` (el token actual no lee comentarios) y `threads_read_replies` + `threads_manage_replies` en Threads
  (`docs/REDES_CONEXION.md` § Permisos). TikTok y Pinterest no tienen API para responder.
- 14/12 (lunes): primera lectura de `content/social/reels-prueba.md` (hacen falta 5 reels de cada lado).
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
- Galería: 31 lugares con foto exacta sin extras (Floralis, MALBA, Areco, Barrio Chino…): sumar `extra` en `place-photos.json`.
- Solo 48 lugares de porteños tienen foto real libre (Commons no ilustrativa); sumar fotos reales de lugares de barrio
  para que la regla "ninguna parada sin foto" no achique demasiado los recorridos.
- Banco visual: con 45 días de bloqueo quedan 63 fotos de Pexels y 14 del banco libre usables al 08/12; el resto sale
  con capa gráfica. Sumar fotos atmosféricas (`banco-libre.yml` ya busca por categoría) o fotos propias del dueño.
- Motor evolutivo: un ALWAYS_ON que rinde mal no baja solo (el pedido solo pidió graduar/archivar TESTING); revisar
  cuando haya 3-4 semanas de datos. El score inicial de duelo (3) y mapa-barrio (2) es un proxy de formatos viejos.
- Ojo con el CI: los cambios en `content/**` (agenda curada) ya no pasan el control completo en GitHub; los curadores corren `npm run check` antes de pushear y Cloudflare frena si el build falla.
- GA4 cuenta pruebas de localhost y bots: falta excluirlos.

## Próximos pasos

1. 07/12: primera corrida de los curadores (01:00) y de `agenda-diaria.yml` (03:30): mirar `content/curaduria/descartes.md` (se esperan 8 duplicados y 4 vencidos) y que haya habido deploy.
2. 07/12 06:00: la rutina de redes arma las piezas del 08/12 (martes feriado, finde XL) con la grilla 70/20/10 y el
   `"contexto"` de `seleccionar.mjs`; mirar que pasen `validate.mjs` (si algo frena, el turno no sale) y que los
   lugares tengan apertura confirmada el feriado.
   Lunes 14/12: primera corrida de `evolve-formats.mjs` (difícil que ya gradúe: hacen falta 3 pruebas medidas a 48 h).
4. Mirar que los 8 turnos de redes de mañana salgan a horario con el Worker y el respaldo nuevo.
5. Seguir sumando 10–15 lugares por día hasta la meta 10x (750).
