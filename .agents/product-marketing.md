# Product Marketing Context — Che, hagamos

Lo leen las skills de marketing (product-marketing, copywriting, seo-audit, analytics, schema…). Voz y reglas de
datos: `.agents/brand-profile.md`. Manda `docs/PRINCIPIOS.md`. Actualizado: 06/12/2026.

## Product Overview
- **Una línea:** el sitio web para decidir qué hacer en Buenos Aires hoy, en cualquier barrio, con todo verificado.
- **Qué hace:** agenda curada (recitales, teatro, ferias, gratis), lugares por barrio y tipo, experiencias (karting,
  escape rooms, catas…), escapadas a ≤4 h, mapa, "Armá tu salida" y recomendador por con quién salís.
- **Modelo:** gratis, sin registro, sin publicidad paga por ahora. Nombre "HAGAMOS" provisional.

## Target Audience
- Locales de CABA y conurbano de 18 a 65 años que salen en pareja, con amigos, en grupo o en familia.
- Turistas que necesitan qué hay hoy, por zona y cómo llegar (páginas en inglés en `/en`).

## Problems & Pain Points
- La info está desparramada en Instagram, notas viejas y Google Maps; mucho cerró o cambió.
- Todo apunta a Palermo; los otros barrios casi no aparecen.
- Decidir en grupo es lento: "¿qué hacemos?" sin respuesta.

## Competitive Landscape
- Agenda oficial de la Ciudad, Time Out BA, notas de medios, cuentas de Instagram de planes, Google Maps.
- Ninguno junta agenda + lugares + experiencias verificados por barrio con respuesta rápida.

## Differentiation
- Verificado en la fuente con fecha visible; todos los barrios; fotos reales; respuesta en un toque.
- Hecho para buscadores y para IAs (SEO/GEO/AEO): respuestas directas, datos estructurados, llms.txt.

## Customer Language
- "¿Qué hacemos hoy?", "planes gratis este finde", "qué hacer en Buenos Aires", "bares escondidos", "dónde ir con chicos".

## Brand Voice
- Ver `.agents/brand-profile.md` (amigo porteño, voseo, lista negra de palabras).

## Proof Points
- Contadores reales del sitio (planes hoy, esta semana, en la guía). Nunca cifras inventadas.

## Goals
- 2.000 visitas orgánicas en diciembre de 2026 (GA4; dueño, 17/12/2026; antes 10.000 y 100.000); desde enero, +20 % por mes sobre lo real (`scripts/lib/goal.mjs`). 10x opciones: de ~75 a 750 lugares/experiencias.

## Constraints
- Sin gastar plata, sin cuentas nuevas, sin herramientas pagas. Sin datos personales en Analytics.
- Analytics: GA4 con eventos de `docs/ANALYTICS_EVENTOS.md`; nada de texto de la persona.

## Learnings
- Ver `content/learnings-log.md` (compartido por todos los agentes).
