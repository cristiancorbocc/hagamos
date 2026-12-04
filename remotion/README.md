# Videos con Remotion (Che, hagamos)

Proyecto aparte del sitio (su propio `package.json`): videos de redes con texto animado, cortes al compás de la música
y piezas de marca. Remotion es gratis mientras el equipo sea de hasta 3 personas.

- `guiones/<nombre>.json`: qué dice y qué muestra cada video (datos del sitio, fotos de Wikimedia Commons por id,
  tema de música con su tempo). Sin precios ni horarios.
- `src/`: la composición (`Pov.tsx`), las piezas (`piezas.tsx`) y la marca y el tempo (`marca.ts`).
- `scripts/preparar.mjs`: baja las fotos en alta (descarga segura), la música y copia efectos y fuente a `public/`
  (no va al repo). Se corre desde la raíz: `node remotion/scripts/preparar.mjs pov`.
- `scripts/cuadros.mjs`: saca cuadros sueltos para revisar: `cd remotion && node scripts/cuadros.mjs Pov 30 120`.

Armar el video de referencia:

```
node remotion/scripts/preparar.mjs pov
cd remotion && npx remotion render Pov out/pov.mp4 --codec=h264 --crf=20
```

Después se normaliza el volumen a -14 LUFS (loudnorm de ffmpeg). Mientras el dueño no apruebe el estilo, estos videos
no se publican (ver `ESTILO_NUEVO_APROBADO` en scripts/social/video.mjs).
