---
name: whatsapp-share-optimizer
description: Use when adding or improving a "Mandar por WhatsApp" button or the link preview (Open Graph card) of any Che, hagamos page, plan, place, agenda item or route: clean pre-written messages, UTM tagging, and per-page OG images.
---

# Compartir por WhatsApp

En Argentina los planes se deciden en el grupo de WhatsApp. Cada cosa que se puede hacer tiene que poder mandarse al
grupo en un toque, y el link tiene que verse bien en la vista previa.

## Lo que ya existe
- `src/components/ShareGuide.tsx`: botón "Mandar por WhatsApp" en guías, con `wa.me/?text=` y UTM
  (`utm_source=whatsapp&utm_medium=share&utm_campaign=guia`). También en recorridos, "Armá tu salida" y el test.
- Vista previa: `public/og.png` (sitio) y `public/og/blog/` (una por guía).

## Mensaje pre-armado (formato fijo, escaneable en el celular)
```
Che, ¿hacemos esto? 👇
<Nombre del plan o lugar> — <barrio>
<Una línea: qué es / cuándo (si es de la agenda: el día)>
<link con UTM>
```
- Máximo 4 líneas y 1 emoji. Voseo. Sin precios ni horarios (se ven en el link, con su fuente).
- El link va al final y solo: WhatsApp arma la vista previa con el último link.
- UTM: `utm_campaign` según qué se comparte (`guia`, `lugar`, `agenda`, `plan`, `recorrido`).

## Vista previa (Open Graph)
- `og:title` corto (≤ 60), `og:description` que responde "¿por qué ir?", `og:image` 1200×630 < 300 KB,
  `og:image:alt`. Todo en `src/seo/meta.ts`.
- Imagen por página: se genera en el build (sin servidor), con la foto del lugar o la placa de
  `scripts/fotos-placa.mjs` y el título encima, con la tipografía y los colores de la marca.
- Probar con la vista previa de WhatsApp en un celular real o con un validador de Open Graph antes de dar por hecho.

## Reglas
- `target="_blank"` siempre con `rel="noopener noreferrer"`.
- El texto que se arma con datos se codifica con `encodeURIComponent`; nunca se arma HTML con él.
- Medir: el evento `share` (GA4, sin datos personales) y las visitas con `utm_source=whatsapp`.

- [PENDIENTE DE APLICAR · P2] 28/12/2026: El botón "Mandar al grupo" queda como estándar en cada ficha y guía que se comparte (prueba P2: llegó a 10 compartidos por WhatsApp en 7 días). (la aplica una sesión; la anotó scripts/semanal.mjs)
