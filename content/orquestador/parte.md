# Parte del orquestador · 2026-12-14 11:42 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟡 Turnos de hoy ya vencidos: 1.
  - 08:00 (`publicado/2026-12-14-3.json`): salió 14 min tarde (threads)
- 🟡 Puntualidad de la semana: 10/12 al 13/12: 90 % en hora (115 de 128; Instagram 92 %, Facebook 96 %, TikTok (bandeja) 93 %, YouTube 92 %, Threads 76 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟢 TikTok (lo publica el dueño desde la bandeja): 16 publicados, 2 en bandeja, 0 perdidos (más de 24 h sin publicar) de 18 enviados. Se publican desde la notificación de TikTok.
- 🟡 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.
  - 🟡 feriado 2026-12-25 (Navidad): 0 reservas validan, hacen falta 2
  - 🟡 feriado 2027-01-01 (Año Nuevo): 0 reservas validan, hacen falta 2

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
| 🔴 | Revisión visual y flujos del robot (06:00) | UX/UI | sin correr hace 38 h | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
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
| 🟢 | Agenda + Quality Gate | tocaba 12-14 03:30 ART; guardó 12-14 03:51, atraso 9 min |
| 🟢 | Analytics diario | tocaba 12-14 04:30 ART; guardó 12-14 04:47, atraso 14 min |
| 🟡 | Robot guardián | tocaba 12-14 06:00 ART; guardó 12-14 06:56, atraso 45 min |
| 🟢 | Pistas de redes | tocaba 12-14 00:20 ART; guardó 12-14 00:46, atraso 25 min |
| 🔴 | Resumen semanal (lunes) | tocaba 12-14 09:00 ART y no llegó (van 159 min); lo último fue 12-07 10:05 |

- Actions: 7540 min en 2026-12 en 1679 corridas (top 3: CI 3929 min, Redes 1074 min, Subida a Cloudflare 1064 min)

## Experimentos (registro único)

- 16 experimentos para leer esta semana, 11 sin datos (6 con la fecha ya vencida; detalle en content/experimentos.md)

## Sitio en producción

- 🟡 www.chehagamos.com responde (6 páginas clave, la más lenta 469 ms) · 1052 planes en la guía (piso 1000, colchón 1100): sumar lugares o agenda
- 🟢 Recorrido del robot guardián: 1181 páginas sin problemas
- 🟡 Cobertura de la agenda: 339 planes vigentes · fuentes abiertas sin leer: Livepass (desde 2026-12-13, 1 d); ver el resumen de agenda-diaria.yml · Firecrawl: quedan 451 de 1000 hasta el 06/01 (19 por día)

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 227 (▼ 49 %) |
| Sesiones con interacción (7 días) | 183 |
| Tasa de interacción (1 − rebote) | 81 % |
| Permanencia promedio | 188 s (▲ 103 %) |
| Meta del mes | 327 de 5000 (6.5 %) · ritmo 7 d 33/día · hace falta 260/día |
| ↳ Google | 139 sesiones (▲ 309 %) · 50 s · rebote 19 % |
| ↳ Redes sociales | 11 sesiones (▲ 120 %) · 198 s · rebote 9 % |
| ↳ Directo | 75 sesiones (▲ 27 %) · 52 s · rebote 21 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 921 contra 5000.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: habilitar en la red de la nube los dominios de salas que no resuelven (docs/AGENTES.md) y revisar el crédito de Firecrawl (un 429 hoy). _(content/agenda/bitacora.md)_
- 👤 Para el dueño: la ortografía frenaba los dominios `corrientesya` y `eldia` de las fuentes; los sumé a `.cspell/palabras.txt` (fuera de mi lista de archivos, cambio mínimo). _(content/escapadas/bitacora.md)_
- 👤 Para el dueño: nada urgente. _(content/gastronomia/bitacora.md)_
