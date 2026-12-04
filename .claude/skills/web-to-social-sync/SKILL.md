---
name: web-to-social-sync
description: Use at the start of the Che, hagamos social media day, or when a new blog guide is published, to turn the site's best upcoming agenda items and newest guide into a brief for the social team (scripts/social/brief-web.mjs → content/social/brief-web.md).
---

# Puente sitio → redes

El sitio tiene los datos verificados; las redes tienen el alcance. Este puente evita que el equipo de redes busque a
mano qué hay y asegura que cada publicación lleve al link exacto del sitio.

## Cómo se usa
```
node scripts/social/brief-web.mjs            → content/social/brief-web.md   (arma su propia build, unos segundos)
```
El brief trae:
- lo **gratis** de los próximos 3 días, con sala, barrio, link a la ficha y fuente;
- lo que **termina** en los próximos 3 días ("últimos días");
- la **guía más nueva** del blog, con su link.

## Quién lo usa
- El **Social Media Manager** lo lee junto con el informe de `redes-datos` antes de decidir el plan del día.
- `redes-produccion` toma de ahí los datos (y sus fuentes) para el guion.
- Cuando se publica una guía nueva, la rutina que la publicó corre el brief para que redes la aproveche.

## Reglas
- Solo datos del sitio; en redes, sin precios ni horarios.
- El link de cada pieza es la ficha o la guía exacta, nunca la portada.
- Es una sugerencia: el plan lo decide el SMM con los datos de redes.
