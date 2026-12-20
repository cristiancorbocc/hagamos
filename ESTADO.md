# ESTADO — Che, hagamos

Foto viva del proyecto. Se actualiza al final de cada tarea (protocolo de auto-memoria en `CLAUDE.md`).
Máximo ~120 líneas: reemplazar lo viejo, no apilar (el parte del orquestador avisa si pasa de 130). Última actualización: **20/12/2026**.

## Corre solo (100% automático, salvo TikTok: el robot deja cada video en la bandeja y el dueño lo publica desde la notificación)

Horas de Buenos Aires (UTC−3).

| Hora | Qué | Dónde | Deja rastro en |
|---|---|---|---|
| 00:01 diario | **Día nuevo en la portada** (dueño 19/12): la Subida arma y publica aunque no haya nada nuevo; "Los 3 de hoy" y los números cambian a la medianoche (en el aire ~00:05–00:20) | `subida-cloudflare.yml` (cron `1 3 * * *` = `CRON_DIA_NUEVO`) | portada y `version.json` |
| 00:20 | Pistas de redes: posts públicos de 91 cuentas de Instagram (Meta; Firecrawl solo si no) para que el curador los confirme | Actions `pistas-redes.yml` | `content/curaduria/pistas-redes.md`, `pistas-estado.json` |
| 01:00 | Curador de la agenda (publica si pasa el Quality Gate; barrido de salas y ticketeras obligatorio) | Rutina nube `trig_019HZoSK6NDm3bzkRHkDRW5t` | `content/curated-events.json`, `content/agenda/bitacora.md` |
| 02:00 | Curador de escapadas | Rutina nube `trig_012wybdKFjxkCaNN2uPhX1Mu` | `src/escapadas/escapadas.ts` |
| 03:30 | Agenda + Quality Gate: importa fuentes abiertas, descarta solo lo terminado, con fuente caída o >4 h (repetido se ve una vez), `test:agenda` + build, deploy e IndexNow; un 403 de fuente marcada `bloquea` es aviso, no rojo | Actions `agenda-diaria.yml` | `content/events.json`, `content/curaduria/descartes.md` |
| 04:30 | Analytics diario | Actions `analytics-diario.yml` | `content/analytics/` |
| 04:40 | **Robot de fotos de lugares**: busca candidatas en Commons (hoja `content/fotos/hoja-<fecha>.jpg`); la mejora diaria las mira y escribe `content/fotos/aprobadas.json`; el robot las aplica y sube (405 de 752 lugares sin foto propia al 20/12) | Actions `fotos-lugares.yml` | `content/fotos/` |
| 06:00 | Social Media Manager + equipo (arma la cola; escribe 48 h antes y cierra con `cobertura.mjs --horas 48 --estricto`) | Rutina nube `trig_01UVC7AjynJQFc7zD8p43qXM` | `content/social/cola/` |
| 06:00 | Robot guardián (recorre producción) | Actions `guardian.yml` | `content/guardian/` (+ `visual.json`, `flujos.json`) |
| 06:30 | Agente guardián (arregla lo roto) | Rutina nube `trig_01FbqQKzyR4YvgwYDAL3GqXv` | `content/guardian/bitacora.md` |
| 07:15 | Guardián de UX/UI (una superficie por día, arreglos con test) | Rutina nube (`docs/AGENTES.md`) | `content/ux/bitacora.md` |
| 08:00 | Reporte diario (incluye planes nuevos del día; el repo privado `hagamos-operacion` espera al 01/01 por los minutos gratis, dueño 10/12: «Yo no quiero pagar») | Actions `reporte-diario.yml` | aviso (issue) |
| ~cada 1,5–2 h | **Alarma de robots**: aviso por robot caído, mail a chehagamos@gmail.com, la despacha el orquestador; el Worker también la pide en cada turno de redes | Actions `alarma.yml` | avisos con etiqueta `alarma` |
| 08:30 | Contactos comerciales (Gmail solo lectura → planilla privada de Drive) | Tarea **local** `che-hagamos-contactos-comerciales` (compu y app abiertas) | planilla en Drive del dueño |
| 09:00 | Propuestas de difusión (Gmail; publica lo que trae imagen + datos + fuente; firma "ClaudiA · Asistente de IA") | Tarea **local** `che-hagamos-propuestas-difusion` | Agenda; criterio `docs/PROPUESTAS_DIFUSION.md` |
| 09:00 | Mejora diaria: lugares, fotos, UX/UI, blog, 3 propuestas | Rutina nube `trig_01N918exM2aYCrsZiMxYGNNM` | `DECISIONS.md`, `context/product-roadmap-log.md` |
| 09:07 | Pedido de fotos a lugares: respuestas, recordatorios día 7 y 14, 30+ pedidos; primero el formulario `/para-lugares` ("Confirmo" por mail, publica a las 48 h; Worker `infra/fichas`) | Tarea **local** `che-hagamos-fotos-lugares` | privado fuera del repo |
| 10:00 | Analista SEO/GEO: `check-seo.mjs --reporte`, quick wins, `/planes`, GEO | Rutina nube `trig_0198rWHC3DmnDLxdpXJL9WSo` | `content/seo/prioridades.md`, `auditoria.md` |
| 10:00 | Agenda desde la PC (Teatrina, dueño 18/12): clon `C:\Users\ACER\HAGAMOS_agenda-pc` | Tarea Windows "Che hagamos - agenda desde la PC" | `agenda-pc.log` |
| 11:30 y 23:30 | **Orquestador / COO**: parte con semáforo (`scripts/orquestador.mjs`), mediciones con fecha, vencimientos, despacha y verifica | Rutinas nube `trig_01QtiEXT7aiEsLT9WwvieiR6` y `trig_01KdVxuxq7giM4YksDwSk6fT` | `content/orquestador/` |
| 12:30 | **Contenido nuevo SEO/GEO**: 1 página nueva por día por demanda + 5 lugares en inglés | Rutina nube `trig_012zkMvzRxKD1jazHeT8UGnQ` | `content/seo/contenido-nuevo.md` |
| 15:00 | Curador gastronómico (sellos abiertos, dos fuentes, sin Maps) | Rutina nube `trig_01RJgrsxNu6q9VZd7CPSvSKM` | `src/places/`, `content/gastronomia/bitacora.md` |
| 08:00, 12:30, 15:30, 18:30, 20:30, 22:00 (6/día hasta el 31/12; desde el 01/01/2027: 08:00, 15:30, 18:30, 22:00) | Publicar en IG, FB, TikTok, YouTube y Threads (Threads: texto + link) | Actions `redes.yml` (cron + Worker `infra/reloj-redes`) | `content/social/publicado/`, `datos/` |
| 23:00 | **Respaldo de la carpeta al Drive de chehagamos@** (dueño 17/12; con `.git`, memoria de Claude y `.env.local`; sin `node_modules`/`dist`/worktrees) | Tarea Windows "Che hagamos - respaldo Drive" → `C:\Users\ACER\HAGAMOS_respaldo\respaldo-drive.ps1` | Drive "Respaldo compu - Che hagamos"; `respaldo.log` |
| Lunes 10:00 | Rearmar `docs/RUTINAS_NUBE.md` con las instrucciones actuales de las rutinas | Tarea `che-hagamos-rutinas-nube` → `scripts/respaldo/rutinas-nube.mjs` | `docs/RUTINAS_NUBE.md` |
| Lunes | 18:00 segunda pasada de agenda; resumen y reporte semanal; banco sin créditos; 11:30 citas en IAs | `agenda-diaria.yml`, `semanal.yml`, `reporte-semanal.yml`, `banco-libre.yml`; tarea `che-hagamos-citas-ias` | `content/semanal/`, `content/seo/citas-ias.md` |
| Viernes 10:00 | Retención del último largo de YouTube | Actions `yt-retencion.yml` | `content/youtube/retencion/` |
| Cada push, aviso de robot y cada 30 min | **Subida a producción desde GitHub** (Wrangler; si cambió código del sitio, lint y tests antes: en rojo no sube; lo de los robots sale sin esperar; avisa IndexNow solo lo que cambió) | `subida-cloudflare.yml` (`scripts/subida/cloudflare.mjs avisar`) | `www.chehagamos.com/version.json` |
| Cada push a main | CI completo (Cloudflare ya no construye, dueño 10/12) | `ci.yml` | — |

## Cambios recientes (el detalle está en `DECISIONS.md`)

- **20/12 Redes:** `scripts/social/cobertura.mjs` ahora lista «Para escribir HOY» (pasado mañana sin pieza): la rutina de las 06:00 del 20/12 había dicho OK sin escribir el martes 22. El lunes 21 tiene sus 6 piezas con video.
- **20/12 Rutina nueva «contenido nuevo SEO/GEO»** `trig_012zkMvzRxKD1jazHeT8UGnQ` (12:30, 1 página nueva por día + 5 lugares en inglés): la mejora diaria no venía creando guías, la última nueva fue el 13/12.
- **20/12 Robot de fotos de lugares** `fotos-lugares.yml` (04:40, ver tabla): 405 de 752 lugares sin foto propia.
- **20/12 Parte del orquestador:** mediciones con fecha en `content/orquestador/mediciones.json` (cerrar: `node scripts/orquestador.mjs --cerrar <id> "resultado"`), vencimientos de tokens en `vencimientos.json` y aviso si ESTADO.md pasa de 130 líneas.
- **20/12 Firecrawl:** 402 (sin créditos) corta sin reintentar y sigue el navegador propio; 429 reintenta con espera. Firecrawl en 0 hasta el 06/01; el navegador propio (`scripts/lib/navegador-lector.mjs`) va primero y cubre gratis.
- **20/12 Bio de fiestas:** `chehagamos.com/ig` y `/tt` llevan a Navidad hasta el 25/12, al 31 de diciembre del 26 al 31/12 y a Año Nuevo el 1/1; el 2/1 vuelve a la portada (`BIO_DE_FIESTAS`, `functions/_middleware.ts`). Publicado el 20/12 con el sí del dueño (PR #51) y comprobado (`/yt` sigue en la portada). Próximo: el 26/12 comprobar que pasó al 31 y medir en GA4 `instagram / bio` y `tiktok / bio`.
- **19/12 Subida de los 3 de hoy:** portada con «Los 3 de hoy», Agenda con "¿Cuándo?" (Hoy · Mañana · Este finde · Otro día) y «Armá tu salida» como plan resuelto en 2–3 pasos (`src/salida/plan.ts`); un solo Albus a la vista. Medir en GA4 `destacado_*`, `salida-destacado`, `share` con label `salida_whatsapp`/`salida_opciones_whatsapp` y `filtro` `cambiar_*`; mirar `content/agenda/interes.json`.
- **19/12 Redes aprender y rotar (dueño):** cada día 6 moldes distintos, explorando primero los de menos datos; lunes: ajustar moldes y proponer nuevos. Moldes automáticos (`remotion/moldes/auto/piezas/<stem>.json` → `moldes-auto.yml` → video en `salida/`): nada de los últimos 14 días, tono rockero, música sin repetir, ningún texto cortado; el lunes 21 salió desarmado por una lista JSON mal leída en `moldes-auto.yml` (arreglado, pasan 5 de 6). Desde el 21/12 los moldes salen sin ok del dueño (RED-47: la rutina escribe 48 h antes y aprende de los seguidores, `moldes-pesos.json`). Pinterest tiene vigía (rojo con >8 h sin pin o 2 errores).
- **18–19/12 Planes y cobertura:** agenda de fuentes abiertas 854, 752 lugares, solo CABA; huecos reales en `content/curaduria/huecos-cobertura.md`; barrido de Ticketek y Plateanet los miércoles; el navegador propio lee 83 de 134 fuentes. Teatrina al día desde la PC. Páginas de fechas (Carnaval, San Valentín, Semana Santa, 1/5, 25/5, 9/7, findes de febrero 2027).
- **17/12 Respaldo diario e `INSTRUCTIVO_LLM.md`** (cómo replicar en otra provincia; mantenerlo al día si cambia la arquitectura). **Publicidad directa:** `/publicidad`, espacios APAGADOS (`ANUNCIOS` vacío), media kit, tarifas solo en `C:\Users\ACER\HAGAMOS_privado\publicidad\contratos.json`; próximo: primer anunciante.
- **15–16/12:** «Mi lista» para compartir por WhatsApp (sin votación), Desafío del día con 7 clases, "Planes a menos de 2 km" en `/mapa`, patrocinio Boardbuster en `/juegos` (`PATROCINIO_JUEGOS`, medido en el reporte diario), Albus 2.0 y Albus que se asoma (`src/albus/`).

## Pendiente (responsable: Claude salvo 👤)

- 👤 **Moldes de redes:** conectar al robot ¿De qué barrio es?, El barrio que no te contaron, La historia detrás, Plan según el cielo y Armá tu salida; un corte por red (TikTok corto, IG como hoy, YouTube más explicativo; IG ~80 seguidores, TikTok 23). Duelo de las 20:30 del lunes 21 («¿La locomotora Patria o el tanque de agua?», Museo Ferroviario contra MARQ): 👤 sí del dueño para sumarlo. Que el SMM escriba los archivos de contenido un día antes (`social-8x4.md`, `docs/RUTINAS_NUBE.md`). Reglas de video: `docs/REDES_MOLDES.md`.
- **Reservas de redes:** las 8 de `content/social/reserva/` no pasan "nada repetido en el mes": escribir ≥4 nuevas y 2 para Navidad y Año Nuevo (2 reservas al aire libre con `abreFeriado` para el 25/12 y 1/1). Usuarios de la vara pasados por el dueño (buenosairesrandom, visitandopaisajes, amantesdelmorfi): ya son pistas de la agenda, falta sumarlos a la vara.
- **Comerciales (formato 14):** una función por día hasta el 31/12 (fichas en `remotion/moldes/piezas/`; salen también en 16:9 para YouTube). Largo semanal de YouTube los viernes 09:00: tema del 25/12 (Navidad) y 2–3 Shorts del largo; el 25/12 leer la retención de «5 escapadas». Formato 13 (Opinión, Threads): no volver a preguntar.
- **Agenda:** hora de los 8 recitales anuales; BOM 18 y 19/12; extender 9 ferias que terminan el 31/12; sin fecha: Premios Jorge Newbery y pesebres. Palacio Libertad y Complejo Teatral dan 403 (`bloquea`, los lee el curador; pasar el Complejo a "ok" si sigue leyéndose; arreglo de `scripts/lib/resumen-fuentes.mjs` en PR, 👤 espera el sí). Horarios de buenosaires.gob.ar: a mano, vencen el 21/01. Ver cuántas obras trajeron las 10 salas independientes.
- **Contenido:** gastronomía 276 (faltan barrio y coordenadas de Piegari y Gardiner; sin nada en Agronomía, Villa Real, Villa Riachuelo, Villa Soldati); inglés: ~237 lugares, 7 guías y barrios; ampliar 9 guías a 600 palabras; Teatro: faltan Liceo, Picadero, Margarita Xirgu y corregir el punto de Lola Membrives y Metropolitan; 47 lugares sin `source`; 5 bares candidatos esperan foto (`content/gastronomia/candidatos.json`); 17 barrios sin planes; escapadas: candidatas Brandsen, Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio.
- **SEO/medición:** el 1/1 tiene 8 planes (sumar; faltan findes de enero); Google por fecha 26/12, 02/01 y 07/01; el 21/12 retomar `content/seo/citas-ias.md` (a las IAs desde la cuenta del dueño: lo pospuso); 23/12 clics de 5 fichas con títulos nuevos; 25/12 fichas vencidas, Teatro Colón EN y Bib Gourmand EN; 28/12 evento `filtro` y embudo; `blog_cta`; sesiones en inglés (visitas casi cero: crecer por SEO en inglés). Los «EE. UU.» eran robots (Lighthouse, lector de Meta); quedan en GA hasta ~01/01. Mediciones con fecha: `content/orquestador/mediciones.json`; vencimientos de tokens: `vencimientos.json`.
- **Redes y métricas:** RED-02 se mide al 23/12; P2 a P5 se leen el 25/12 (`context/ciclo-semanal.json`); Pinterest: acceso estándar pedido el 09/12 (al aprobarse, `PINTEREST_SANDBOX=false` y rotar el secreto); feriados 2027 sin decreto turístico; la portada repite Caminito en fotos ilustrativas.
- 👤 **Meta de diciembre:** 2.000 sesiones (dueño 17/12; antes 5.000); desde enero, mes anterior +20 % (`goal.mjs`).
- 👤 **Monetización:** Civitatis en revisión (afiliados.latam@civitatis.com): al aprobarla el dueño pasa el `aid` y Claude pega `CIVITATIS_AFILIADO`; GetYourGuide prendido el 19/12 (`GETYOURGUIDE_AFILIADO`, `GYG_POR_LUGAR`, medir `affiliate_click`; a los 60 días sin clics, sale); 👤 cargar el cobro (PayPal o cuenta que reciba del exterior) y consultar al contador. INPI: búsquedas fonéticas 4267716 y 4267717 pagadas el 12/12, esperar resultado y mandar captura; después presentar CHE, HAGAMOS mixta en 41 y 35 (paso a paso en `DECISIONS.md`, Monetización).
- 👤 Pendientes del scorecard: código de afiliado de Civitatis, resultado del INPI, pruebas de Juegos; probar el formulario `/agenda/publica-tu-evento` una vez.
- 👤 Lo que espera al dueño, con pasos: `content/orquestador/pendientes-dueno.md` (destacadas de Instagram con Albus). Mails de GitHub a chehagamos@: lo cambia el dueño. Borrar voz.mp3 y happy-alley.mp3 del Drive del proyecto. Publicar el TikTok de presentación desde la notificación, fijar el reel en el perfil y el tráiler de YouTube. Decidir si se habilita una cita semanal (camino A, `DECISIONS.md`). Search Console: validación de canónicas pedida el 11/12.
- 👤 Vencimientos: `GH_SECRETS_TOKEN` 06/12/2027 y token del Worker `reloj-redes` 03/12/2027 (aviso el 03/11/2027, RED-20).
- **Técnica:** JS inicial 134,5 de 150 kB y CSS 11,0 de 11; Lighthouse /hoy/palermo 84–85, portada 96; falta `visual.json` del robot de las 6:00; texto viejo en `src/components/ElegiPorMi.tsx` ("Sumar las dos a mi salida"; el botón ya se llama "Guardar").

## Video de presentación con Albus: cómo se rearma

Aprobado y publicado (11–12/12). Material y qué es cada archivo: `content/social/presentacion/albus/README.md`. Para rearmar: `npm ci` + Inter en el sistema; en `.cache/presentacion-albus/` poner 10 capturas del sitio en vivo (celular, claro, 805x1493: `s2-inicio`, `s3a-agenda`, `s3b-agenda-gratis`, `s4-elegi-por-mi`, `s5a-guardado`, `s5c-tus-guardadas`, `s6b-tortoni`, `s6-ficha-botanico`, `s7-escapadas`, `s8-juegos`; `scripts/social/presentacion.mjs capturas` saca casi las mismas); audio con `ffmpeg -i public/redes/v/presentacion-9x16.mp4 -vn -c:a copy audio.m4a`; revisar cuadros con `fuente/video.mjs 9x16 foto …` y armar con `NUEVO=… AUDIO=… bash content/social/presentacion/albus/fuente/render.sh 9x16 1080 1920` (y `16x9 1920 1080`). Publicarlo solo con el OK del dueño (`piezaDelDueno`).

## Próximos pasos

1. 21/12: comprobar que el lunes sale completo (6 piezas) y retomar la medición de citas en IAs; 23/12 cerrar RED-02 (`node scripts/social/puntualidad.mjs`).
2. 25/12: leer P2 a P5, retención de «5 escapadas» y fichas vencidas; elegir el tema del largo de YouTube.
3. 31/12: decidir el menú con `nav` (GA4) y cuántos siguen de "¿Con quién salís?" a una ficha o a Cómo llegar (PRO-01, PRO-02).
4. Seguir sumando lugares por día (meta 10x = 750 ya superada: 752) y planes por barrio sin planes (CON-05).
