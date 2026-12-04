---
name: web-video-optimizer
description: Use before putting any video on chehagamos.com (background, preview, guide clip): ffmpeg recipe for light WebM VP9 + MP4 H.264 without audio, an instant poster.webp, lazy viewport-only playback, CSP and Lighthouse budget. Remotion only under its free license.
---

# Video en la web sin perder velocidad

Hoy el sitio no tiene video. Esta skill define cómo sumarlo sin bajar Lighthouse (> 95 en celular) ni romper el
presupuesto de JS (`npm run size`). Los videos de redes son otra cosa (`scripts/social/video.mjs`).

## Origen del video
- Propio (render con ffmpeg o Remotion), Pixabay o Pexels, o Commons con su crédito. Nada de IA.
- Toda descarga pasa por `scripts/lib/media-safety.mjs` (`safeDownload(url, { kind: 'video' })`): solo bancos
  permitidos y archivos que de verdad son video.
- **Remotion**: gratis para personas y empresas de hasta 3 personas; con 4 o más hace falta licencia paga. Si el equipo
  crece, se para y se avisa al dueño. Skill de referencia: `remotion-best-practices`.

## Receta ffmpeg (fondos y previas: sin audio)
```
# 1) WebM VP9 (Chrome, Firefox, Android): 720 px de ancho, ~600 kb/s, sin audio
ffmpeg -i in.mp4 -an -vf "scale=720:-2,fps=24" -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -deadline good -t 12 out.webm
# 2) MP4 H.264 (Safari/iPhone): mismo tamaño, sin audio, arranca rápido
ffmpeg -i in.mp4 -an -vf "scale=720:-2,fps=24" -c:v libx264 -preset slow -crf 28 -profile:v high -pix_fmt yuv420p -movflags +faststart -t 12 out.mp4
# 3) Póster WebP (lo primero que se ve; es el LCP si el video está arriba)
ffmpeg -ss 1 -i in.mp4 -frames:v 1 -vf "scale=720:-2" -c:v libwebp -quality 75 poster.webp
```
Metas: cada archivo de video < 1,5 MB para 12 s; póster < 60 KB. Si se pasa, bajar `crf` hacia arriba o la duración.

## HTML
```tsx
<video muted playsInline loop preload="none" poster="/video/x/poster.webp" width={720} height={1280}
       aria-hidden="true" data-autoplay-in-view>
  <source src="/video/x/out.webm" type="video/webm" />
  <source src="/video/x/out.mp4" type="video/mp4" />
</video>
```
- `width`/`height` siempre (CLS 0). `preload="none"`: no baja nada hasta que se ve.
- Reproducir solo en pantalla, con un `IntersectionObserver` (play al entrar, pause al salir), y **nunca** si
  `prefers-reduced-motion: reduce` o `navigator.connection.saveData`.
- Si el video dice algo, subtítulos (`<track>`) o el mismo texto en la página: nunca información solo en video.
- Fondo decorativo: `aria-hidden="true"`; video con contenido: controles visibles.

## SEO y datos estructurados
Con un video de contenido: `VideoObject` (name, description, thumbnailUrl, uploadDate, contentUrl, duration) dentro
de la página (`src/seo/meta.ts`, tipado con schema-dts y controlado por `npm run jsonld`).

## Seguridad y control
- La CSP actual (`default-src 'self'`) ya permite video propio; un CDN externo exige sumar `media-src` en
  `headersFile()` (lo aprueba `appsec-hardening-guardian`).
- `npm run check`, `npm run qa:visual` y Lighthouse en CI en verde antes de dar algo por terminado.
