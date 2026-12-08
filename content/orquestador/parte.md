# Parte del orquestador · 2026-12-08 16:45 (Buenos Aires)

> Lo escribe `node scripts/orquestador.mjs`. Lo lee el orquestador (`.claude/agents/orquestador.md`), que despacha a
> cada responsable, verifica y le deja al dueño solo lo que necesita una charla o una decisión.

**Estado general: 🔴**

## Redes (relojito)

- 🔴 Turnos de hoy ya vencidos: 4.
  - 10:30 (`publicado/2026-12-08-5.json`): falta en threads
  - 15:30 (`publicado/2026-12-08-6.json`): no salió en ninguna red
- 🟢 Cola de las próximas 24 h: todos los turnos tienen pieza y validan.

## Robots y agentes

| | Quién | Área | Estado | Si falla, lo arregla |
|---|---|---|---|---|
| 🔴 | Robot de agenda + Quality Gate (03:30) | Contenido | sin correr hace 103 h | guardian-sitio (workflow agenda-diaria.yml) |
| 🟡 | Curador de la agenda (01:00) | Contenido | corre, pero la bitácora quedó en 2026-12-04 | curador-agenda |
| 🟡 | Curador de Escapadas (01:00) | Contenido | corre, pero la bitácora quedó en 2026-12-06 | curador-escapadas |
| 🟢 | Mejora diaria (09:00) | Producto | al día | rutina mejora diaria (/mejora-diaria) |
| 🟢 | Robot guardián (06:00) | Salud del sitio | al día | guardian-sitio (workflow guardian.yml) |
| 🟢 | Agente guardián (06:30) | Salud del sitio | al día | guardian-sitio |
| 🔴 | Revisión visual y flujos del robot (06:00) | UX/UI | nunca dejó rastro | guardian-ux (qa:visual y qa:flujos en guardian.yml) |
| 🟢 | Guardián de UX/UI (07:15) | UX/UI | al día | guardian-ux |
| 🟢 | Analista SEO/GEO (10:00) | SEO/GEO | al día | analista-seo-geo |
| 🟢 | Reporte de GA4 y Search Console (04:30) | Medición | al día | workflow analytics-diario.yml (secretos GA_*) |
| 🔴 | Informe de datos de redes (06:00) | Redes | sin correr hace 35 h | social-media-manager → redes-datos |
| 🟢 | Rutina de redes (cola del día siguiente) | Redes | al día | social-media-manager |

## Sitio en producción

- 🟢 www.chehagamos.com responde (6 páginas clave, la más lenta 1272 ms)
- 🟡 Recorrido del robot guardián: 1 fuentes caídas

## Números (medición)

🟡 Últimos 7 días contra los 7 anteriores.

| Indicador | Valor |
|---|---|
| Sesiones (7 días) | 540 |
| Sesiones con interacción (7 días) | — |
| Tasa de interacción (1 − rebote) | 95 % |
| Permanencia promedio | 89 s |
| Meta del mes | 548 de 100000 (0.5 %) · ritmo 7 d 78/día · hace falta 4144/día |

- 🟡 Meta del mes fuera de ritmo: proyección 2420 contra 100000.
- 🟡 Falta el tráfico por fuente (Google, Bing, IAs, redes): llega con el próximo reporte de GA4.

## 👤 Para charlar con el dueño

- No abrieron:** entradas.cckonex.org (fichas 403), atrapalo.com (pide JavaScript, error), lastrastienda.com, teatroflores.com.ar, cck.gob.ar, teatrosanmartin.com.ar, hipodromodepalermo.bet.ar (no resuelven DNS en la nube), estadioobras.com.ar y feriademataderos.com.ar (503), buenosaires.gob.ar/navidad-en-la-ciudad (404), linda.buenosaires.gob.ar/eventos/<slug> (los slugs adivinados dan 404). 👤 Para el dueño: habilitar en el entorno de la nube los dominios lastrastienda.com, teatroflores.com.ar, hipodromodepalermo.bet.ar y cck.gob.ar (docs/AGENTES.md). _(content/agenda/bitacora.md)_
- 👤 Para el dueño: el importador de agenda lleva 4 días frenado por el control de ortografía de los textos de redes. Conviene que `check-ortografia.mjs` no frene por /redes/p/textos (o que redes sume sus palabras antes de publicar). _(content/guardian/bitacora.md)_
- 👤 Para el dueño: el robot de las 6:00 sigue sin dejar `visual.json`; conviene revisar ese workflow. _(content/ux/bitacora.md)_
