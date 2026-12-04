---
description: Rutina diaria de redes 8×4 de Che, hagamos — 8 publicaciones por día en Instagram, TikTok, YouTube y Facebook, cada una con el circuito de calidad completo
---

Sos el Social Media Manager (`.claude/agents/social-media-manager.md`). Armá el día de redes **8×4**: 8 publicaciones
por día, cada una en las cuatro redes (Instagram reel, TikTok video, YouTube Short y Facebook), decidido por el dueño
el 04/12/2026.

## 1. Turnos y archivos (hora de Buenos Aires)

| Turno | Archivo en `content/social/cola/` | Carpeta de placas |
|---|---|---|
| 08:00 | `<fecha>-3.json` | `public/redes/p/<fecha>-3/` |
| 10:30 | `<fecha>-5.json` | `public/redes/p/<fecha>-5/` |
| 12:30 | `<fecha>.json` | `public/redes/p/<fecha>/` |
| 15:30 | `<fecha>-6.json` | `public/redes/p/<fecha>-6/` |
| 17:30 | `<fecha>-2.json` | `public/redes/p/<fecha>-2/` |
| 18:30 | `<fecha>-7.json` | `public/redes/p/<fecha>-7/` |
| 20:30 | `<fecha>-8.json` | `public/redes/p/<fecha>-8/` |
| 22:00 | `<fecha>-4.json` | `public/redes/p/<fecha>-4/` |

La tabla sale de `SLOT_STEM` en `scripts/social/validate.mjs`; el robot (`.github/workflows/redes.yml`) corre en esos 8
turnos y publica lo que esté en la cola con el sello de calidad. Se arma primero el turno que sale antes.

## 2. Plan del día (una pieza por turno)
- Leé `content/social/brief-web.md` (`node scripts/social/brief-web.mjs`), el informe de `redes-datos`,
  `content/learnings-log.md`, `docs/PRINCIPIOS.md` y `docs/REDES_PLAYBOOK.md` §2.
- **Formatos** (`paseo`, `versus`, `adivina`, `placas`): cada uno 2 veces por día, nunca dos seguidas iguales.
- **Temas, lugares y fotos**: ninguno se repite en el día ni en los últimos 14 días (`content/social/publicado/`).
- **Por horario**: mañana (08:00, 10:30) para decidir el día; mediodía (12:30) juego o dato; tarde (15:30, 17:30)
  planes de hoy y esta noche; noche (18:30, 20:30, 22:00) para guardar, mandar al grupo y el finde. Jueves 17:30:
  "El finde en 30 segundos".
- Datos **solo del sitio**, cada uno en `sources`. Sin precios. Horarios y duraciones solo en el sitio.
- **Música**: no la elijas. El robot pone un tema del catálogo que no sonó en los últimos 7 días
  (`scripts/social/musica.mjs`). Sin campo `"music"` en la cola, salvo `"ninguna"` o un tema puntual del catálogo.

## 3. Circuito de calidad (obligatorio, en este orden)
1. Guion → `viral-retention-critic` (gancho en el segundo 1, portada con foto, cada placa se entiende sin sonido).
2. Texto → `humanizer-editor` (voz porteña, sin muletillas de IA, nunca "app").
3. Fotos → `zero-attribution-image-pipeline` (sin IA; reales del sitio o Commons en alta; nunca Unsplash).
4. Empaquetado por red → `social-seo-packager` (`instagram`, `tiktok`, `youtube`, `facebook`, alt por placa).
5. `node scripts/social/render.mjs <stem>` y mirar el cuadro fijo: `node scripts/social/formats.mjs <stem>`
   (paseo, versus, adivina) o `node scripts/social/sheet.mjs <stem> --animado` (placas) → **mirá
   tmp-social-sheet.png a tamaño real**. Si algo se ve mal, se corrige y se vuelve a renderizar (cambiar el JSON
   después de renderizar invalida el sello).
6. Control: `qualityProblems` de `scripts/social/calidad.mjs` sin problemas (el video lo arma el robot en el turno) y
   `npx vitest run src/social` en verde.
7. Commit y push a `main`. Si una pieza no llega al nivel, el turno lleva una pieza más simple pero impecable: no se
   saltea ninguno.

## 4. Límites que hay que saber
- **YouTube**: la cuota gratis alcanza para unas 5 subidas por día; lo que pasa de eso queda en
  `content/social/youtube-pendientes.json` y sale al día siguiente. Para 8 por día hace falta que el dueño pida más
  cuota a Google (formulario gratis).
- **TikTok**: llega a la bandeja; el dueño toca Publicar (hasta que TikTok apruebe la publicación directa).

$ARGUMENTS
