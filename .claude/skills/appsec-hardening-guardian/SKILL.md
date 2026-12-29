---
name: appsec-hardening-guardian
description: Use before any Che, hagamos change that touches HTTP headers, third-party scripts or domains, user-controlled input (URL params, localStorage "Guardadas", search, share text), Leaflet popups, external links or anything rendered as HTML. Holds the security header policy (CSP, HSTS, anti-clickjacking, Permissions-Policy) and the input-sanitizing rules.
---

# Guardián AppSec del sitio

Modelo de amenazas: sitio estático en Cloudflare Pages, sin login, sin base de datos, sin formularios que manden datos
a un servidor ("Escribinos" es un `mailto:`). Lo que hay que cuidar: **XSS** (datos de fuentes externas y de la URL),
**clickjacking**, **scripts de terceros**, **la cadena de suministro** (npm, fotos y videos bajados) y **secretos**.
Detalle de código seguro en React: skill `security-best-practices` (guías de OpenAI, Apache 2.0).

## Cabeceras (en `headersFile()` de `src/seo/meta.ts`; las publica `dist/_headers`)
| Cabecera | Valor | Estado (04/12/2026) |
|---|---|---|
| Content-Security-Policy | `default-src 'self'`; `script-src 'self'` + Cloudflare Insights + Google Tag Manager; `style-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'` | ✓ |
| X-Content-Type-Options | `nosniff` | ✓ |
| X-Frame-Options | `DENY` | ✓ |
| Referrer-Policy | `strict-origin-when-cross-origin` | ✓ |
| Permissions-Policy | `geolocation=(), camera=(), microphone=(), payment=(), usb=()` | ✓ |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` (preload solo con OK del dueño: es difícil de deshacer) | Falta: propuesto |
| Cross-Origin-Opener-Policy | `same-origin` | Falta: propuesto |
| `upgrade-insecure-requests` en la CSP | | Falta: propuesto |

Reglas:
- **Nunca** `'unsafe-inline'` ni `'unsafe-eval'` en `script-src`. Un script nuevo de terceros = sumar su dominio exacto
  a la CSP **y** justificarlo en el commit; ningún comodín `*` suelto.
- Un dominio nuevo de fotos, mapas o videos se suma solo a la directiva que lo necesita (`img-src`, `media-src`,
  `connect-src`), nunca a `default-src`.
- `npm run seguridad` (en el check y en CI) valida todo esto; su test usa `headersFile()` real.

## Entradas que no son nuestras (sanitizar antes del DOM)
- **React escapa el texto**: se usa JSX, nunca `dangerouslySetInnerHTML`, `innerHTML`, `insertAdjacentHTML`,
  `document.write`, `eval` ni `new Function` (hoy: cero usos; que siga así).
- **Leaflet mete HTML crudo** en `bindPopup` y `bindTooltip`: todo texto pasa por `esc()` de `MapPage.tsx`. Se arregló
  el 04/12/2026 el tooltip, que mostraba el nombre de la sala (de fuentes externas) sin escapar.
- **Parámetros de la URL** (filtros, `?capa=`, `?tipo=`, `?cuando=`): se leen contra una lista cerrada de valores
  (`filterFromQuery`, `isPreset`, etc.); un valor desconocido = valor por defecto. Nunca se pinta un parámetro tal cual.
- **localStorage ("Guardadas")**: `guestStorage.ts` valida versión, tipos, ids con patrón y valores permitidos, y si
  algo no cierra arranca vacío. Todo campo nuevo entra con su validación y su test.
- **Links externos**: solo `http(s)` (el importador rechaza el resto: nada de `javascript:`); `target="_blank"`
  siempre con `rel="noopener noreferrer"`. Navegación interna solo con rutas que empiezan con `/` y no con `//`.
- **Texto para compartir** (WhatsApp, `mailto:`): `encodeURIComponent`, nunca HTML.
- **Datos de fuentes externas** (agenda): se guardan como texto plano (`htmlToText`) y se muestran como texto.

## Redirecciones (`functions/_middleware.ts`)
- Host viejo o sin www → 301 a `https://www.chehagamos.com` con la misma ruta (`canonicalRedirect`).
- Copia oculta de un plan repetido o id viejo del mismo plan (`content/curaduria/alias-agenda.json`, 09/12/2026) → 301
  a la ficha que se ve, solo cuando `/agenda/<id>` da 404 o es una
  copia vieja que Cloudflare guardó (200/304 con cabecera `Age`; dueño, 28/12/2026). El
  destino sale de la lista cerrada que escribe el build (`/api/agenda-redirecciones.json`), nunca de la URL; los dos ids
  pasan un patrón (minúsculas, números y guiones) y el destino siempre es `/agenda/<id>` del mismo host. Si la lista
  falta o está rota, queda el 404. Tests: `src/seo/redirect.test.ts` (incluye destinos maliciosos).
- Lugar con dos fichas que se unen → 301 de `/lugares/<id viejo>` a la que queda (`LUGARES_UNIDOS`, 29/12/2026).
- Una redirección nueva sigue la misma vara: lista cerrada, destino interno validado y test con casos de ataque.

## Secretos
- Nunca en el código, en el chat ni en logs. Solo GitHub Secrets (los carga el dueño). La llave de Google Analytics
  vive fuera del repo.
- El IndexNow key y el ID de medición de GA son públicos por diseño.

## Antes de dar por terminado
`npm run check` (incluye `npm run seguridad -- --sin-red`) y, si tocaste cabeceras, `npm run seguridad -- --prod`
después del deploy.
