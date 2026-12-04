---
name: social-seo-packager
description: Use when packaging a Che, hagamos post for each network's internal search (TikTok, Instagram, YouTube, Facebook): on-screen keywords, captions, titles, alt text and hashtags, mapped to the queue JSON fields.
---

# Empaquetador SEO para redes

Las redes son buscadores: la gente escribe "qué hacer en Buenos Aires este finde" en TikTok, Instagram y YouTube.
Lo usan los especialistas `redes-instagram`, `redes-tiktok`, `redes-youtube` y `redes-facebook` al empaquetar, después
de `humanizer-editor`. Manda `docs/REDES_PLAYBOOK.md` §6 (caption) y las reglas de la marca.

## 1. Palabra clave de la pieza
Elegí **una frase principal** como la busca una persona (no como la diría un folleto) y dos variantes:
- Fuentes: `content/analytics/latest.json` (búsquedas de Search Console que ya nos traen gente), las consultas de
  `content/seo/prioridades.md` y las sugerencias de búsqueda de cada red (WebSearch, solo como inspiración).
- Ejemplos: "qué hacer en Buenos Aires este fin de semana", "planes gratis en Buenos Aires",
  "mejores pizzerías de Buenos Aires", "qué hacer de noche en Palermo".

## 2. Dónde va (campos de `content/social/cola/<fecha>[-N].json`)
| Lugar | Campo | Regla |
|---|---|---|
| Texto en pantalla, placa 1 | `slides[0].title` | La palabra clave o su núcleo ("Buenos Aires", "finde", "gratis"): TikTok e Instagram leen el texto del video |
| TikTok | `tiktok.title` y `tiktok.caption` | La frase principal en las primeras palabras; 3 a 5 hashtags al final |
| Instagram | `instagram.caption` | Primera línea (≤125 caracteres) con la frase principal; 2 a 5 líneas útiles; pregunta; 3 a 5 hashtags |
| Instagram | `instagram.alt` | Un texto alternativo por imagen: qué se ve, en una frase ("Fachada de Güerrín de noche, en la avenida Corrientes") |
| YouTube | `youtube.title` | ≤ 70 caracteres, la frase principal al principio, sin mayúsculas sostenidas; el robot suma "#Shorts" |
| YouTube | `youtube.description` | 2 a 3 frases con la frase principal y una variante, link a la página del sitio, créditos |
| Facebook | `facebook.text` | Natural, con el link a la página exacta del sitio |

## 3. Hashtags
3 a 5, de específicos a amplios: uno de lugar (#buenosaires), uno de intención (#quehacerenbuenosaires,
#planesbuenosaires, #findeenbuenosaires, #cabagratis) y uno de tema (#pizza, #tango). Nunca 30, nunca de otro tema.

## 4. Controles
- Ningún precio; "app" nunca; los datos, solo los del sitio con su fuente en `sources`.
- El link (`link`) apunta a la página exacta del sitio que responde la búsqueda, no a la portada.
- `npx vitest run src/social` en verde (valida la cola).
