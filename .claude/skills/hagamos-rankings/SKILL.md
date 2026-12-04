---
name: hagamos-rankings
description: Use when building or updating a Che, hagamos ranking ("Top 20 pizzerías" and similar): the scoring formula, allowed data sources and what cannot be done with Google or third-party review data.
---

# Che, hagamos: rankings

Propuesta y decisiones: `docs/PROPUESTA_TOP_PIZZERIAS.md`.

## Fórmula (Puntaje Che)
- Nota ajustada (promedio bayesiano): `(v·R + m·C) / (v + m)`; R nota, v reseñas, C promedio del grupo, m ≈ mediana de reseñas.
- Puntaje = 0,8 · nota ajustada normalizada + 0,2 · log10(v)/log10(v máx).
- Mínimo de reseñas para entrar, solo abiertos, un local por cadena. La fórmula se publica en la página.

## Fuentes
- Google Places: solo por la API oficial, en vivo, con atribución; guardar solo `place_id`. Nunca scraping, nunca
  fotos de Maps, nunca notas en el HTML, en JSON ni en videos.
- Datos propios (comentarios y votos en nuestras redes y en el sitio): se pueden guardar y mostrar.
- Rankings de expertos: solo como dato aparte, no dentro del puntaje.

## Nunca
Inventar notas, mezclar fuentes sin decirlo, ni publicar un ranking sin explicar el método y la fecha.
