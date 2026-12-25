# Parte del orquestador · 2026-12-25 11:45 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🟡**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟢 Fallos de ayer y hoy (`content/social/turnos/`): sin fallos sin recuperar (ayer y hoy)
- 🟡 Puntualidad de la semana: 18/12 al 24/12: 83 % en hora (181 de 218; Instagram 81 %, Facebook 88 %, TikTok (bandeja) 86 %, YouTube 89 %, Threads 70 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 Pinterest (5 pines por día): hoy 1/5 (tocaban 1 a las 11:45), último pin 2026-12-25 10:30.
- Seguidores (la meta de las redes): Instagram 117 (sin 7 días) · Facebook 2 (sin 7 días) · YouTube 19 (sin 7 días) · Threads 1 (sin 7 días) · TikTok 31 (sin 7 días)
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
| 🟢 | Agenda + Quality Gate | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Analytics diario | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Robot guardián | tocaba 12-25 06:00 ART; guardó 12-25 07:09, atraso 57 min |
| 🟢 | Pistas de redes | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Resumen semanal (lunes) | cron cambiado después de la última hora programada: se mide desde la próxima |
| 🟢 | Agenda desde la PC (Teatrina) | subió hace 2 h |

- Actions: 24621 min en 2026-12 en 3510 corridas (top 3: CI 8930 min, Subida a Cloudflare 5491 min, Redes 3271 min)

## Páginas clave en Google

- 🟡 1 de 30 páginas clave para mirar: 🟡 `/agenda/carnaval`: Google no la tiene indexada (Excluida por una etiqueta "noindex"). Qué hacer: docs/SEO_GEO.md § Alarma de indexación

## Experimentos (registro único)

- 23 experimentos para leer esta semana, 10 sin datos (15 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 350 ms) · 1825 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 2000 páginas sin problemas
- 🟢 Cobertura de la agenda: 979 planes vigentes · Firecrawl: quedan 999 de 1000 hasta el 06/01 (81 por día) · gasto del período por quién: import-events 1, navegador 0 · lecturas gratis por el navegador propio: 42

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 293 (▲ 85 %) |
| Sesiones con interacción (7 días) | 215 (▲ 97 %) |
| Tasa de interacción (1 − rebote) | 73 % |
| Permanencia promedio | 131 s (▼ 57 %) |
| Meta del mes | 735 de 2000 (36.8 %) · ritmo 7 d 44/día · hace falta 181/día |
| ↳ Google | 169 sesiones (▲ 76 %) · 49 s · rebote 21 % |
| ↳ Bing | 6 sesiones (▲ 200 %) · 17 s · rebote 50 % |
| ↳ Otros buscadores | 4 sesiones · 51 s · rebote 25 % |
| ↳ IAs (ChatGPT, Perplexity, Gemini, Copilot, Claude) | 47 sesiones · 41 s · rebote 32 % |
| ↳ Redes sociales | 12 sesiones (▼ 56 %) · 232 s · rebote 17 % |
| ↳ Directo | 69 sesiones (▲ 109 %) · 42 s · rebote 52 % |

- 🟡 Meta del mes fuera de ritmo: proyección 1043 contra 2000.
- 🟡 Redes sociales cayó 56 % contra la semana anterior.
- 🟡 Posible robot en Analytics: pantalla 432x984, Spanish, Argentina (San Nicolas de los Arroyos, Buenos Aires): 4 sesiones, 0 % con interacción, 2 s. Sumar la firma al filtro (docs/AUDITORIA_ANALYTICS.md).

## Mediciones de hoy y vencidas

- 🟡 2 para mirar hoy o vencidas.
  - 🟡 `fichas-vencidas-colon-bib` (25/12, es hoy): Fichas vencidas (#14), Teatro Colón EN (#11), Bib Gourmand EN (#20) → Search Console / Analytics
  - 🟡 `pruebas-p2-p4` (25/12, es hoy): Pruebas P2 y P4 del ciclo semanal → content/experimentos.json y Search Console / Analytics

## Vencimientos y orden

- 🟢 Vencimiento de tokens: 2 al día.
- 🟢 ESTADO.md: 125 líneas, dentro de la regla.

## 👤 Para charlar con el dueño

- Sin cambios hoy (no la re-verifiqué: prioricé las de auto). Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. 👤 Para el dueño: habilitar turismo.sanjuan.gob.ar en el acceso a internet del entorno de la nube (docs/AGENTES.md). _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: proponemos que el barrio del filtro de Lugares no saque de la lista (que sume el barrio y conserve "Salir de noche" y "Abierto ahora"), y poner "Armá tu salida" a la vista en la portada. _(content/ux/bitacora.md)_

## Avisos del parte

- 🟡 El repo es una copia corta (shallow): las edades pueden salir falsas. Corré `git fetch --unshallow` y repetí.
