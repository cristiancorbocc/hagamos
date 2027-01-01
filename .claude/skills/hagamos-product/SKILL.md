---
name: hagamos-product
description: Use when deciding what Che, hagamos (chehagamos.com, the Buenos Aires entertainment guide) should build next, changing a page or flow, writing acceptance criteria, or when a request conflicts with the owner's decisions. Not for copy-only or code-only tasks.
---

# Che, hagamos: producto

Leé primero `docs/PRINCIPIOS.md` (manda sobre todo) y `docs/PLAN_TRAFICO.md`.

## Qué es hoy
- Sitio web estático (www.chehagamos.com) para encontrar **qué hacer en Buenos Aires**: agenda verificada, lugares, mapa,
  listas por tipo, recorridos, Armá tu salida, test, guías (SEO/GEO) y versión en inglés para turistas.
- Público: 18 a 65 años, residentes y turistas. Meta: 2.000 visitas orgánicas en diciembre de 2026 y, desde enero de 2027, +20 % por mes sobre las reales del mes anterior (dueño, 09/12; `latest.json` → `goal`).
- Nunca "app" en un texto visible. Sin cuentas, sin backend, sin pagos ni publicidad.

## Cómo decidir
1. ¿Ayuda a encontrar un plan más rápido o trae visitas orgánicas (Google, IAs, WhatsApp, redes)? Si no, no va.
2. Datos primero: `content/analytics/latest.json` (GA4 + Search Console) y `content/seo/prioridades.md`.
3. Menos y mejor: una funcionalidad perfecta antes que tres a medias.
4. Toda funcionalidad nueva entra en las rutinas: checklist en `docs/AGENTES.md`, SEO/GEO (meta.ts, sitemap, llms.txt),
   página en `scripts/qa-visual.mjs` si es una plantilla nueva.

## "Terminado" significa
- `npm run check` en verde y, en los cambios visuales, `npm run qa:visual` (celular y compu, claro y oscuro).
- Mirada humana a las capturas del celular en modo oscuro.
- SEO/GEO revisado: título, descripción, canonical, JSON-LD, texto prerenderizado, sitemap, llms.txt.
- Subido a `main` y revisado en producción.

## Necesita al dueño
Plata, cuentas, mensajes a terceros, datos personales, apagar la indexación, sumar un backend.
