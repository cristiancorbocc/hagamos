---
name: media-supply-chain-sanitizer
description: Use whenever a Che, hagamos script downloads images or videos from the internet (zero-attribution-image-pipeline, dynamic-media-fetcher, web-video-optimizer, place photos, video bank): host allowlist against SSRF, magic-byte file type checks (no SVG with scripts, no HTML or executables disguised as JPG), size limits and EXIF/GPS stripping before anything is saved.
---

# Saneamiento de fotos y videos bajados

Todo archivo que viene de afuera es un dato no confiable hasta que pasa por `scripts/lib/media-safety.mjs`.

## Reglas
1. **Solo dominios permitidos** (`ALLOWED_HOSTS`): Wikimedia (commons/upload), Pixabay (pixabay.com, cdn), Pexels
   (api, images, videos) y Coverr. Solo `https`, sin usuario ni clave en la URL, sin IPs, sin puertos raros.
   **Cada redirección se vuelve a revisar** (un banco no puede mandarnos a otro lado). Sumar un banco = sumarlo a la
   lista con su test en `src/photos/pipeline.test.ts`.
2. **El tipo real se mira en los primeros bytes** (`sniffType`): fotos JPG, PNG o WebP; videos MP4, WebM u Ogg. Se
   rechaza todo lo demás, en especial **SVG** (puede llevar scripts), HTML y ejecutables, aunque la URL diga `.jpg`.
3. **Tamaño máximo**: 15 MB por foto y 200 MB por video, por cabecera y por bytes reales.
4. **Metadatos fuera**: toda foto se vuelve a codificar con `toWebp()` (sharp sin `withMetadata`), que borra EXIF,
   GPS y datos de cámara. Los videos que se publican se re-codifican con ffmpeg (`-map_metadata -1`).
5. **Nada se publica directo**: lo bajado va a `tmp-fotos/` o `tmp-broll/` (fuera de git), un agente o el dueño lo
   mira, y recién ahí se copia a `public/`.
6. **Bibliotecas al día**: `sharp` procesa archivos de afuera; `npm run seguridad` frena si tiene fallas altas
   (el 04/12/2026 se subió a 0.35.6 por cuatro fallas de libvips).

## Uso en código
```js
import { safeDownload, toWebp } from './lib/media-safety.mjs';
const { buf } = await safeDownload(url, { kind: 'image' });   // tira error si algo no cierra
const webp = await toWebp(buf);                                // 640×400, < 80 KB, sin metadatos
```
Pendiente de migrar a este módulo: `scripts/place-photos.mjs` y `scripts/social/videos-banco.mjs` (bajan de Commons y
Pixabay con `fetch` directo; el riesgo es bajo porque las URLs salen de la API del banco, pero tienen que pasar por acá).
