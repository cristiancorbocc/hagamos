# Parte del orquestador · 2026-12-21 11:42 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-21-3.json`): salió 14 min tarde (threads)
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 14/12 al 20/12: 93 % en hora (205 de 221; Instagram 98 %, Facebook 98 %, TikTok (bandeja) 98 %, YouTube 96 %, Threads 75 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:42), último pin 2026-12-21 10:33.
- Seguidores (la meta de las redes): Instagram 85 (sin 7 días) · Facebook 2 (sin 7 días) · YouTube 17 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 26 (sin 7 días)
- 🟢 TikTok (lo publica el dueño desde la bandeja): 19 publicados, 1 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🟢 | Robot de agenda + Quality Gate (03:30) | Contenido | al día | guardian-sitio (workflow agenda-diaria.yml) |
| 🟢 | Curador de la agenda (01:00) | Contenido | al día | curador-agenda |
| 🔴 | Curador de Escapadas (01:00) | Contenido | sin correr hace 33 h | curador-escapadas |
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
| 🟢 | Agenda + Quality Gate | tocaba 12-21 03:30 ART; guardó 12-21 03:57, atraso 16 min |
| 🟢 | Analytics diario | tocaba 12-21 04:30 ART; guardó 12-21 04:48, atraso 15 min |
| 🟢 | Robot guardián | tocaba 12-21 06:00 ART; guardó 12-21 07:00, atraso 49 min |
| 🟢 | Pistas de redes | tocaba 12-21 00:20 ART; guardó 12-21 00:50, atraso 29 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-21 08:47 ART y no llegó (van 171 min); lo último fue 12-14 11:52 |
| 🟡 | Agenda desde la PC (Teatrina) | no sube hace 73 h: prender la PC o mirar C:\Users\ACER\HAGAMOS_agenda-pc\agenda-pc.log |

- Actions: 14569 min en 2026-12 en 2745 corridas (top 3: CI 6264 min, Subida a Cloudflare 3075 min, Redes 1870 min)

## Experimentos (registro único)

- 21 experimentos para leer esta semana, 8 sin datos (1 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 434 ms) · 1395 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 1828 páginas sin problemas
- 🟡 Cobertura de la agenda: 624 planes vigentes · bloqueadas conocidas (403 al robot, las cubre el curador): Teatrina, AllAccess, Palacio Libertad · Firecrawl: quedan 0 de 1000 hasta el 06/01 (0 por día), curadores en pausa por ritmo · gasto del período por quién: navegador 0 · lecturas gratis por el navegador propio: 4

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 194 (▼ 15 %) |
| Sesiones con interacción (7 días) | 136 (▼ 26 %) |
| Tasa de interacción (1 − rebote) | 70 % |
| Permanencia promedio | 209 s (▲ 12 %) |
| Meta del mes | 523 de 2000 (26.2 %) · ritmo 7 d 28/día · hace falta 135/día |
| ↳ Google | 124 sesiones (▼ 11 %) · 43 s · rebote 27 % |
| ↳ Bing | 6 sesiones · 15 s · rebote 67 % |
| ↳ Otros buscadores | 1 sesiones · 4 s · rebote 100 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 1 sesiones · 12 s · rebote 0 % |
| ↳ Redes sociales | 27 sesiones (▲ 145 %) · 131 s · rebote 15 % |
| ↳ Directo | 39 sesiones (▼ 47 %) · 78 s · rebote 49 % |
| ↳ Otros sitios | 0 sesiones (▼ 100 %) · 0 s · rebote — % |

- 🟡 Meta del mes fuera de ritmo: proyección 831 contra 2000.
- 🟡 Directo cayó 47 % contra la semana anterior.

## Mediciones de hoy y vencidas

- 🟡 1 para mirar hoy o vencidas.
  - 🟡 `citas-ias-lunes` (21/12, es hoy): Citas de IAs del lunes (se salteó el 14/12) → content/seo/citas-ias.md

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 94 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: el JS del sitio superó el tope de 150 kB (check-size); lo tiene que revisar quien toca el código. _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: el check falla por 0,3 kB de JS. Decidí entre (a) subir `BUDGET_KB.js` a 151 en `scripts/check-size.mjs` y anotarlo en DECISIONS.md, o (b) que una sesión de código mueva algo del bundle de entrada a carga diferida. _(content/guardian/bitacora.md)_
