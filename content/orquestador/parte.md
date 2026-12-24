# Parte del orquestador · 2026-12-24 11:39 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-24-3.json`): salió 13 min tarde (facebook, tiktok, youtube, threads)
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 17/12 al 23/12: 89 % en hora (194 de 219; Instagram 93 %, Facebook 93 %, TikTok (bandeja) 91 %, YouTube 94 %, Threads 72 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:39), último pin 2026-12-24 09:20.
- Seguidores (la meta de las redes): Instagram 117 (sin 7 días) · Facebook 2 (sin 7 días) · YouTube 18 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 31 (sin 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 18 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 19 enviados. Se publican desde la notificación de TikTok.
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🟢 | Curador de Escapadas (01:00) | Contenido | al día | curador-escapadas |
| 🟢 | Curador gastronómico (15:00) | Contenido | al día | curador-gastronomico |
| 🟢 | Mejora diaria (09:00) | Producto | al día | rutina mejora diaria (/mejora-diaria) |
| 🟢 | Robot guardián (06:00) | Salud del sitio | al día | guardian-sitio (workflow guardian.yml) |
| 🟢 | Agente guardián (06:30) | Salud del sitio | al día | guardian-sitio |
| 🟢 | Revisión visual y flujos del robot (06:00) | UX/UI | al día | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🟢 | Informe de datos de redes (06:00) | Redes | al día | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🔴 | Agenda + Quality Gate | tocaba 12-24 03:30 ART; guardó 12-24 11:33, atraso 471 min |
| 🟢 | Analytics diario | tocaba 12-24 04:30 ART; guardó 12-24 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-24 06:00 ART; guardó 12-24 07:07, atraso 56 min |
| 🟢 | Pistas de redes | tocaba 12-24 00:20 ART; guardó 12-24 00:52, atraso 31 min |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Agenda desde la PC (Teatrina) | subió hace 1 h |

- Actions: 23223 min en 2026-12 en 3380 corridas (top 3: CI 8446 min, Subida a Cloudflare 5104 min, Redes 3056 min)

## Páginas clave en Google

- 🔴 1 de 30 páginas clave para mirar: 🔴 `/agenda/cur-corporum-solidorum-cierre-nora-fisch`: Google no la tiene indexada (No se ha encontrado (404)). Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 22 experimentos para leer esta semana, 9 sin datos (11 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 272 ms) · 1823 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟡 Cobertura de la agenda: 994 planes vigentes · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 40

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 256 (▲ 74 %) |
| Sesiones con interacción (7 días) | 194 (▲ 96 %) |
| Tasa de interacción (1 − rebote) | 76 % |
| Permanencia promedio | 158 s (▼ 47 %) |
| Meta del mes | 661 de 2000 (33.1 %) · ritmo 7 d 38/día · hace falta 168/día |
| ↳ Google | 155 sesiones (▲ 87 %) · 53 s · rebote 19 % |
| ↳ Bing | 8 sesiones · 14 s · rebote 63 % |
| ↳ Otros buscadores | 4 sesiones · 51 s · rebote 25 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 25 sesiones · 36 s · rebote 20 % |
| ↳ Redes sociales | 15 sesiones (▼ 44 %) · 231 s · rebote 13 % |
| ↳ Directo | 56 sesiones (▲ 51 %) · 53 s · rebote 48 % |

- 🟡 Meta del mes fuera de ritmo: proyección 965 contra 2000.
- 🟡 Redes sociales cayó 44 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos, Buenos Aires): 4 sesiones, 0 % con interacción, 2 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 120 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- Intenté re-verificar San Juan: turismo.sanjuan.gob.ar no está permitido en la red del entorno. Sin cambios (verified 11/12). 👤 Para el dueño: habilitar ese dominio en el acceso a internet del entorno de la nube (docs/AGENTES.md). Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino (falta fuente oficial o de 2026). _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: si mañana siguen sin poder re-verificarse, esos 9 lugares llegan a 23 días; conviene que una sesión con red los mire antes del 27/12. _(content/guardian/bitacora.md)_
- 👤 Para el dueño: proponemos poner "Con chicos" arriba en la portada y, en /familia, un bloque "Este finde para chicos" antes de los planes caseros. _(content/ux/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
