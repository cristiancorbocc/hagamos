---
name: hagamos-qa
description: Use when validating Che, hagamos before shipping: tests, visual review on phone and desktop in light and dark mode, accessibility, Lighthouse, production checks.
---

# Che, hagamos: QA

## Antes de dar algo por terminado
1. `npm run check` en verde.
2. `npm run qa:visual` en verde: 16 páginas × celular (375 px) y compu × claro y oscuro. Falla con desbordes, errores
   de consola y problemas graves de axe (contraste, foco, nombres). Si sumaste una plantilla, agregala a la lista.
3. **Mirar** las capturas de `qa-capturas/celular-oscuro/` y `celular-claro/` de lo que cambiaste: el robot no ve lo
   feo (alineación, jerarquía, aire). El dueño usa modo oscuro en el celular.
4. SEO/GEO en el HTML de `dist/`: `<title>`, descripción, canonical, `lang`, hreflang, JSON-LD (tipos correctos),
   texto visible prerenderizado, sitemap y llms.txt.
5. Después del deploy: la URL da 200, sin errores de consola, y una mirada en celular oscuro en producción.

## Lighthouse (CI)
SEO, accesibilidad y buenas prácticas ≥95 (falla); velocidad ≥85 (avisa). Si baja la velocidad: LCP (foto principal
con prioridad), JS sin usar, imágenes.

## Reportar
Qué se probó, con qué comando y el resultado real. Nunca afirmar algo que no se corrió.
