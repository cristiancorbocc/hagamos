# Videos con Remotion (Che, hagamos)

Proyecto aparte del sitio, con su propio `package.json`. Hace los videos de redes:
- texto animado y cortes al compás de la música;
- fotos de Buenos Aires del banco de Pexels.

Remotion es gratis mientras el equipo sea de hasta 3 personas. El dueño aprobó el estilo el 04/12/2026.

## Plantillas y looks

Para que no salgan todos iguales:

- **Plantillas** (en `src/Video.tsx`):
  - `lista`: de 3 a 5 paradas.
  - `versus`: dos lugares, uno contra otro, y la pregunta.
  - `foco`: un lugar, cuatro fotos y tres datos.
- **Look** (en `src/marca.ts`):
  - paleta: `naranja`, `noche`, `papel` o `celeste`;
  - título: `bloque`, `contorno` o `sticker`;
  - transición: `flash`, `barrido` o `zoom`.

`scripts/social/variedad.mjs` elige el look y frena los videos que repiten, comparando con el video anterior y los días previos.

## Archivos

- `guiones/<nombre>.json`: qué dice y qué muestra cada video. Los datos salen del sitio y no llevan precios ni horarios.
  - Las referencias son `pov` y `gratis`.
  - Los ejemplos son `ejemplo-lista`, `ejemplo-versus` y `ejemplo-foco`.
  - En la cola, el guion va en el bloque `"remotion"` de la publicación.
- `src/`: la composición (`Video.tsx`), las piezas (`piezas.tsx`) y la marca (`marca.ts`).
- `scripts/preparar.mjs` deja todo en `public/` (no va al repo):
  - baja las fotos en alta (con descarga segura) y la música;
  - mide el tempo con `scripts/social/tempo.mjs`;
  - copia los efectos y la fuente.
- `scripts/render.mjs` arma el video listo para publicar: prepara el material, renderiza y deja el volumen en -14 LUFS. El
  robot lo llama desde `scripts/social/video.mjs`.
- `scripts/cuadros.mjs` saca cuadros sueltos para revisar.

Para armar un ejemplo, desde la raíz:

```
node remotion/scripts/render.mjs remotion/guiones/ejemplo-versus.json remotion/out/ejemplo-versus.mp4
```

Para la publicación de un turno de la cola (la música la elige el robot):

```
node scripts/social/video.mjs 2026-12-06-3
```
