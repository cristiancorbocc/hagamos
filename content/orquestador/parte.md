# Parte del orquestador · 2026-12-12 11:48 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🟢 Turnos de hoy ya vencidos: 1, todos salieron en las 5 redes.
- 🟡 Puntualidad de la semana: 10/12 al 11/12: 88 % en hora (59 de 67; Instagram 92 %, Facebook 92 %, TikTok (bandeja) 87 %, YouTube 85 %, Threads 85 %). Misma pieza dos veces a la vista: 0. En la red sin registro: 0. Detalle: `node scripts/social/puntualidad.mjs`.
- 🟡 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.
  - 🟡 feriado 2026-12-25 (Navidad): 1 reservas validan, hacen falta 2
  - 🟡 feriado 2027-01-01 (Año Nuevo): 1 reservas validan, hacen falta 2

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
| 🔴 | Agenda + Quality Gate | tocaba 12-12 03:30 ART; guardó 12-12 11:40, atraso 479 min |
| 🔴 | Analytics diario | tocaba 12-12 04:30 ART; guardó 12-12 11:37, atraso 424 min |
| 🔴 | Robot guardián | tocaba 12-12 06:00 ART y no llegó (van 336 min); lo último fue 12-11 07:42 |
| 🟡 | Resumen semanal (lunes) | tocaba 12-07 09:00 ART; guardó 12-07 10:05, atraso 62 min |

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 202 ms)
- 🟢 Recorrido del robot guardián: 1033 páginas sin problemas
- 🔴 Cobertura de la agenda: 411 planes vigentes · fuentes abiertas sin leer: Palacio Libertad (desde 2026-12-08, 4 d), Complejo Teatral de Buenos Aires (desde 2026-12-08, 4 d); ver el resumen de agenda-diaria.yml

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 230 (▼ 30 %) |
| Sesiones con interacción (7 días) | 199 |
| Tasa de interacción (1 − rebote) | 87 % |
| Permanencia promedio | 222 s (▲ 202 %) |
| Meta del mes | 288 de 5000 (5.8 %) · ritmo 7 d 33/día · hace falta 236/día |
| ↳ Google | 139 sesiones (▲ 1290 %) · 59 s · rebote 12 % |
| ↳ Redes sociales | 11 sesiones (▲ 450 %) · 163 s · rebote 9 % |
| ↳ Directo | 76 sesiones (▲ 65 %) · 39 s · rebote 14 % |
| ↳ Otros sitios | 4 sesiones · 5 s · rebote 75 % |

- 🟡 Meta del mes fuera de ritmo: proyección 948 contra 5000.

## 👤 Para charlar con el dueño

- 👤 Para el dueño: habilitar en la red de la nube palaciolibertad.gob.ar y los dominios de salas que no resuelven (docs/AGENTES.md). _(content/agenda/bitacora.md)_
- 👤 Para llegar a 20 hacen falta cafés del sur y oeste que hoy no están en listas abiertas: conviene decidir si se acepta un local con Instagram oficial activo más una sola nota, o si se esperan más notas. _(content/gastronomia/bitacora.md)_
