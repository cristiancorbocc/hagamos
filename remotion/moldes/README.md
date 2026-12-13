# Moldes de video aprobados (fuente)

Plantillas de Remotion de los 6 moldes que el dueño aprobó el 13/12/2026. El playbook está en `docs/REDES_MOLDES.md`.

Archivos de `src/`:

| Archivo | Molde |
|---|---|
| `Comercial2.tsx` (con `AlbusAnim.tsx`) | 1 Se termina |
| `Ritmo.tsx` / `Gratis.tsx` | 2 Gratis y bueno (versión Ritmo) |
| `Historia.tsx` | 3 La historia detrás |
| `Mito.tsx` | 4 ¿Mito o verdad? (v2) |
| `Barrio.tsx` | 5 ¿De qué barrio es? |
| `CieloV2.tsx` (más `Cielo.tsx`, que es la base) | 6 Plan según el cielo (v2) |
| `Root.tsx` | El contenido de cada pieza: armadores `armarM`, `armarB`, `armarS2`, etc. |

Qué falta en git y dónde vive:
- **Fotos de Commons y voces:** en la carpeta `public/` del proyecto de trabajo, no en git.
- **Música:** en `banco-musical/`.

Para armar una pieza nueva:
1. Crear un proyecto de Remotion 4.0.549 con React 19 y copiar `src/`.
2. Bajar las fotos con `herramientas/prev.mjs`.
3. Grabar las voces con `herramientas/voz.py`.
4. Cambiar el contenido en `Root.tsx`.
5. Renderizar y revisar con `herramientas/hoja.py`.
6. Subir el video a la cola con `scripts/social/pieza-molde.mjs`.

`datos/barrios-svg.json` es el mapa de los 48 barrios oficiales de CABA. Sale de BA Data, con licencia CC BY 2.5 AR.
