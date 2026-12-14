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
| `Salida.tsx` | 7 Armá tu salida |
| `Duelo.tsx` | 8 A o B |
| `Rincon.tsx` | 9 El barrio que no te contaron |
| `Guia.tsx` | 10 Cómo hacer X sin sufrir |
| `Numeros.tsx` | 11 La ciudad en números |
| `Escapada.tsx` | 12 Escapada sin auto alquilado |
| `Marca.tsx` | 14 Che, hagamos: la marca (comercial; capturas reales con `herramientas/capturas-sitio.mjs`) |
| `Root.tsx` | El contenido de cada pieza: armadores `armarM`, `armarB`, `armarS2`, etc. |

`piezas/`: una ficha por pieza publicada del formato 14 (guion, estructura, materiales con créditos, render).

Qué falta en git y dónde vive:
- **Fotos de Commons y voces:** en la carpeta `public/` del proyecto de trabajo, no en git.
- **Música:** en `banco-musical/`.
- **Formato 14 (comercial):** proyecto completo de trabajo, con materiales y cortes finales, en `C:\Users\ACER\HAGAMOS_fuentes\video-comercial\` (14/12/2026). La cortina del comercial va a −30 LUFS y la de los 12 formatos, a −39.

Para armar una pieza nueva:
1. Crear un proyecto de Remotion 4.0.549 con React 19 y copiar `src/`.
2. Bajar las fotos con `herramientas/prev.mjs`.
3. Grabar las voces con `herramientas/voz.py`.
4. Cambiar el contenido en `Root.tsx`.
5. Renderizar y revisar con `herramientas/hoja.py`.
6. Subir el video a la cola con `scripts/social/pieza-molde.mjs`.

`datos/barrios-svg.json` es el mapa de los 48 barrios oficiales de CABA. Sale de BA Data, con licencia CC BY 2.5 AR.

**Música = cortina fija (dueño, 13/12/2026).** Antes de renderizar, normalizar cada tema con `FFMPEG=<ruta> node herramientas/cortina.mjs public <tema.mp3>` (deja `<tema>-cortina.mp3` a -39 LUFS); los moldes lo toman solos con `cortinaDe()` de `src/Cortina.tsx` y nunca suben ni bajan la música con la voz.
Los efectos de `public/` (golpe, whoosh, barrido, sello, tic, pop, subida) van 12 dB más bajos que los originales. Después de renderizar, medir la mezcla: en las pausas la música tiene que quedar plana (cerca de -47 dB) y ningún render vale si el comando terminó con error (un render fallido deja el mp4 viejo).
