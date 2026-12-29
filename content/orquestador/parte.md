# Parte del orquestador · 2026-12-29 11:40 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🔴 Puntualidad de la semana: 22/12 al 28/12: 81 % en hora (156 de 193; Instagram 86 %, Facebook 86 %, TikTok (bandeja) 84 %, YouTube 89 %, Threads 62 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 1. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:40), último pin 2026-12-29 11:16.
- Seguidores (la meta de las redes): Instagram 95 (sin 7 días) · Facebook 3 (+1 en 7 días) · YouTube 27 (+10 en 7 días) · Threads 1 (0 en 7 días) · TikTok 49 (+19 en 7 días)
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
| 🟢 | Agenda + Quality Gate | tocaba 12-29 03:30 ART; guardó 12-29 04:00, atraso 18 min |
| 🟢 | Analytics diario | tocaba 12-29 04:30 ART; guardó 12-29 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-29 06:00 ART; guardó 12-29 07:01, atraso 49 min |
| 🟢 | Pistas de redes | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Pistas de Instagram: lectura real | leyó 12 de 13 cuentas (2026-12-29) |
| 🟢 | Métricas de @chehagamos.ba | 28 piezas; 4 reels sin reconocer |
| 🟡 | Agenda desde la PC (Teatrina) | no se pudo medir: la copia del repo es corta (git fetch --unshallow y repetí) |
| 🟢 | Prometido: Reporte diario (08:00) | 08:02 · https://github.com/cristiancorbocc/hagamos/issues/99 |

- Actions: 31687 min en 2026-12 en 4250 corridas (top 3: CI 10854 min, Subida a Cloudflare 7859 min, Redes 4092 min)

## Páginas clave en Google

- 🟢 30 páginas clave aparecen bien

## Experimentos (registro único)

- 29 experimentos para leer esta semana, 16 sin datos (19 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 392 ms) · 2168 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 1348 planes vigentes · próximos 14 días: 93 % con hora (meta 90) y 60 % con costo confirmado (meta 80) · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, AllAccess · Firecrawl: quedan 464 de 1000 hasta el 06/01 (56 por día) · gasto del período por quién: curador 50, import-events 6, navegador 0 · lecturas gratis por el navegador propio: 58

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 842 (▲ 281 %) |
| Sesiones con interacción (7 días) | 629 (▲ 293 %) |
| Tasa de interacción (1 − rebote) | 75 % |
| Permanencia promedio | 135 s (▼ 32 %) |
| Meta del mes | 1409 de 2000 (70.5 %) · ritmo 7 d 122/día · hace falta 197/día |
| ↳ Google | 304 sesiones (▲ 116 %) · 71 s · rebote 15 % |
| ↳ Bing | 7 sesiones (=) · 9 s · rebote 57 % |
| ↳ Otros buscadores | 4 sesiones (▲ 100 %) · 36 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 378 sesiones (▲ 12500 %) · 50 s · rebote 30 % |
| ↳ Redes sociales | 16 sesiones (▼ 41 %) · 91 s · rebote 38 % |
| ↳ Directo | 145 sesiones (▲ 254 %) · 74 s · rebote 38 % |
| ↳ Las IAs mandan a | /agenda/hoy (62) · /agenda/este-finde (56) · /agenda/fin-de-ano (37) · /agenda/navidad (27) · /agenda/diciembre-2026 (12) · 60 % a páginas de fecha |
| ↳ Qué hace esa gente | 45 fueron a entradas o a la fuente · 3 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1775 contra 2000.
- 🟡 Redes sociales cayó 41 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos): 3 sesiones, 0 % con interacción, 0 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 122 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: permitir cck.gob.ar y los dominios que no resuelven en la red del entorno de la nube (docs/AGENTES.md). _(content/agenda/bitacora.md)_
- 👤 Para el dueño: antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y si La Ópera es de verdad Bar Notable (ficha dice 2026; sin respaldo hallado). _(content/guardian/bitacora.md)_
- 👤 Para el dueño: propuesta (cambia cómo se ve el mapa): dar nombre visible al tocar un punto y mostrar "Barrio" como botones arriba del mapa, no dentro de Filtros. _(content/ux/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
