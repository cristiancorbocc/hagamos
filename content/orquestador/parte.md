# Parte del orquestador · 2026-12-30 23:42 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 6, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🔴 Puntualidad de la semana: 23/12 al 29/12: 81 % en hora (151 de 187; Instagram 75 %, Facebook 86 %, TikTok (bandeja) 86 %, YouTube 89 %, Threads 62 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 5/5 (tocaban 5 a las 23:42), último pin 2026-12-30 20:31.
- Seguidores (la meta de las redes): Instagram 95 (sin 7 días) · Facebook 3 (+1 en 7 días) · YouTube 28 (+11 en 7 días) · Threads 1 (0 en 7 días) · TikTok 54 (+23 en 7 días)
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
| 🟢 | Agenda + Quality Gate | tocaba 12-30 03:30 ART; guardó 12-30 04:00, atraso 19 min |
| 🟢 | Analytics diario | tocaba 12-30 04:30 ART; guardó 12-30 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-30 06:00 ART; guardó 12-30 07:02, atraso 50 min |
| 🟢 | Pistas de redes | tocaba 12-30 00:20 ART; guardó 12-30 00:46, atraso 26 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-28 08:47 ART; guardó 12-28 11:53, atraso 183 min |
| 🟢 | Pistas de Instagram: lectura real | leyó 12 de 13 cuentas (2026-12-30) |
| 🟢 | Métricas de @chehagamos.ba | 28 piezas; 4 reels sin reconocer |
| 🟡 | Agenda desde la PC (Teatrina) | no sube hace 61 h: prender la PC o mirar C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log |
| 🟡 | Prometido: Reporte diario (08:00) | GitHub no contestó |

- Actions: 34516 min en 2026-12 en 4572 corridas (top 3: CI 12109 min, Subida a Cloudflare 8482 min, Redes 4318 min)

## Páginas clave en Google

- 🟡 1 de 30 páginas clave para mirar: 🟡 `/agenda/finde-13-y-14-de-febrero`: Google no la tiene indexada (Google no reconoce esta URL). Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 30 experimentos para leer esta semana, 17 sin datos (19 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 301 ms) · 2313 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟡 Cobertura de la agenda: 1503 planes vigentes · la última corrida del curador no barrió las boleterías (Fever, Ticketek, AllAccess…) · próximos 14 días: 91 % con hora (meta 90) y 59 % con costo confirmado (meta 80) · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, AllAccess · barrido de hoy: 41 de 49 fuentes abrieron · Firecrawl: quedan 426 de 1000 hasta el 06/01 (63 por día) · gasto del período por quién: curador 59, import-events 7, navegador 0 · lecturas gratis por el navegador propio: 83

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 920 (▲ 297 %) |
| Sesiones con interacción (7 días) | 689 (▲ 310 %) |
| Tasa de interacción (1 − rebote) | 75 % |
| Permanencia promedio | 133 s (▼ 26 %) |
| Meta del mes | 1535 de 2000 (76.8 %) · ritmo 7 d 133/día · hace falta 233/día |
| ↳ Google | 328 sesiones (▲ 128 %) · 89 s · rebote 16 % |
| ↳ Bing | 7 sesiones (▼ 12 %) · 57 s · rebote 57 % |
| ↳ Otros buscadores | 2 sesiones (▼ 50 %) · 13 s · rebote 0 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 421 sesiones (▲ 4110 %) · 53 s · rebote 29 % |
| ↳ Redes sociales | 18 sesiones (=) · 94 s · rebote 33 % |
| ↳ Directo | 155 sesiones (▲ 223 %) · 69 s · rebote 37 % |
| ↳ Las IAs mandan a | /agenda/hoy (75) · /agenda/este-finde (57) · /agenda/fin-de-ano (46) · /agenda/navidad (27) · /agenda/gratis (12) · 60 % a páginas de fecha |
| ↳ Qué hace esa gente | 49 fueron a entradas o a la fuente · 4 compartieron · 3 guardaron |

- 🟡 Meta del mes fuera de ritmo: proyección 1801 contra 2000.

## Mediciones de hoy y vencidas

- 🟢 ninguna para hoy ni vencida.

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 118 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: Commons bloquea la nube con 429 hace días; bajar las fotos desde otra red para que entren escapadas nuevas. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: Kuro Kuma tiene menos de 2 años abierto (regla de trayectoria): decidir si se mantiene. _(content/gastronomia/bitacora.md)_
- 👤 Para el dueño: igual que ayer, antes del 16/01 alguien con red debería mirar a mano V_ONCE, The Argentine Experience (¿Gorriti o Fitz Roy?) y La Ópera (¿Bar Notable?). _(content/guardian/bitacora.md)_
- 👤 Para el dueño: propuesta (cambia el flujo del juego): juntar «Antes de empezar» y la explicación de la ronda 1 en una sola pantalla, para llegar a la primera pregunta en 5 toques o menos. _(content/ux/bitacora.md)_
