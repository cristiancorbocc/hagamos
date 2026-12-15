# Parte del orquestador · 2026-12-15 11:45 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes del robot (TikTok, a la bandeja).
- 🟡 Puntualidad de la semana: 10/12 al 14/12: 90 % en hora (147 de 163; Instagram 94 %, Facebook 97 %, TikTok (bandeja) 94 %, YouTube 94 %, Threads 72 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 18 publicados, 2 en bandeja, 0 perdidos (más de 24 h sin publicar) de 20 enviados. Se publican desde la notificación de TikTok.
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
| 🔴 | Informe de datos de redes (06:00) | Redes | sin correr hace 53 h | social-media-manager → redes-datos |
| 🟢 | Robot de Pinterest (5 pines por día, 10:27 a 20:27) | Redes | al día | social-media-manager (scripts/social/pinterest.mjs; credenciales: docs/REDES_CONEXION.md § Pinterest) |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Puntualidad de los robots de Actions

> Horario del cron contra la hora en que el robot guardó en main (descontando lo que tarda). 🟢 hasta 30 min, 🟡 hasta 2 h, 🔴 más o no llegó. GitHub atrasa los crons hasta 2 h.

| | Robot | Detalle |
|---|---|---|
| 🟢 | Agenda + Quality Gate | tocaba 12-15 03:30 ART; guardó 12-15 03:52, atraso 11 min |
| 🟢 | Analytics diario | tocaba 12-15 04:30 ART; guardó 12-15 04:47, atraso 14 min |
| 🟡 | Robot guardián | tocaba 12-15 06:00 ART; guardó 12-15 06:59, atraso 48 min |
| 🟢 | Pistas de redes | tocaba 12-15 00:20 ART; guardó 12-15 00:46, atraso 26 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-14 09:00 ART; guardó 12-14 11:52, atraso 169 min |

- Actions: 8171 min en 2026-12 en 1803 corridas (top 3: CI 4237 min, Subida a Cloudflare 1232 min, Redes 1130 min)

## Experimentos (registro único)

- 17 experimentos para leer esta semana, 13 sin datos (5 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 258 ms) · 1119 planes en la guía (piso 1000)
- 🟢 Recorrido del robot guardián: 1534 páginas sin problemas
- 🟡 Cobertura de la agenda: 426 planes vigentes · fuentes abiertas sin leer: Livepass (desde 2026-12-14, 1 d); ver el resumen de agenda-diaria.yml · Firecrawl: quedan 434 de 1000 hasta el 06/01 (19 por día)

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 173 (▼ 68 %) |
| Sesiones con interacción (7 días) | 123 |
| Tasa de interacción (1 − rebote) | 71 % |
| Permanencia promedio | 205 s (▲ 129 %) |
| Meta del mes | 333 de 5000 (6.7 %) · ritmo 7 d 25/día · hace falta 275/día |
| ↳ Google | 103 sesiones (▲ 34 %) · 53 s · rebote 31 % |
| ↳ Redes sociales | 12 sesiones (▲ 140 %) · 206 s · rebote 8 % |
| ↳ Directo | 54 sesiones (▼ 31 %) · 32 s · rebote 26 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 758 contra 5000.
- 🟡 Directo cayó 31 % contra la semana anterior.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: el test de conteo pedía subir `ESCAPADAS_COUNT` a 67 en `src/places/count.ts` (fuera de mi lista de archivos, cambio mínimo). _(content/escapadas/bitacora.md)_
