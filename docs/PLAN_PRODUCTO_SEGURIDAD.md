# Plan de producto y seguridad (auditoría del 04/12/2026)

Auditoría hecha sobre el código, el build y producción (www.chehagamos.com, celular de 390×844). Lo que ya se hizo está
marcado ✓; lo que espera el OK del dueño, con la lista de archivos que se tocarían.

## 1. Diagnóstico de producto, SEO y GEO

| Tema | Hoy | Veredicto |
|---|---|---|
| HTML sin JavaScript | 663 de 668 páginas salen completas en HTML (prerender). Solo buscar, guardadas, el test y redes dependen de JS (personales o internas) | ✓ Ya está |
| Bots de IA | `robots.txt` da la bienvenida a todos; OAI-SearchBot, PerplexityBot, ClaudeBot, GPTBot y Google-Extended reciben 200 en producción | ✓ Ya está |
| `llms.txt`, `llms-full.txt`, `sitemap.xml` | Se generan en cada build (`scripts/prerender.mjs`); cada guía también en Markdown | ✓ Ya está |
| Datos estructurados | Event 762, FAQPage 568, TouristAttraction 256, ItemList 8, controlados con schema-dts y `npm run jsonld` | ✓ Ya está (falta `VideoObject` cuando haya video) |
| CLS en celular | 0,000 en la home y en una guía; ninguna imagen sin `width`/`height`; sin desborde horizontal | ✓ Ya está |
| Barra inferior en celular | Existe (Inicio, Planes, Agenda, Mapa, Guardadas) | Falta el contador de Guardadas |
| WhatsApp | Botón en guías, recorridos, "Armá tu salida" y el test | Falta en lugares, agenda y planes |
| Vista previa al compartir | Una imagen por guía; el resto usa la del sitio | Falta imagen por lugar y plan |
| Guías para IAs | H2 descriptivos, respuestas de 16 a 29 palabras, sin tablas ni fecha de verificación visible; "Qué hacer gratis" dice "2 min de lectura" | Débil: es la búsqueda que más vale |
| Fotos de lugares | **108 de 213 sin foto (51 %)**; 91 de las 105 con foto dependen de CC BY o CC BY-SA | Débil |
| Fotos de la agenda | 90 de 261 sin foto (el banco se agota porque nunca repetimos) | Débil |
| Planes (47) | No tienen campo de imagen | Decisión de diseño |
| Botones chicos | Los links de crédito de foto miden 21 px de alto (la guía pide 24) | Menor |

## 2. Informe de riesgos de seguridad

| Nivel | Hallazgo | Estado |
|---|---|---|
| Crítico | `cross-spawn` (herramienta de desarrollo): inyección de comandos en Windows | ✓ Arreglado (7.1.2) |
| Alto | `sharp` con 4 fallas de libvips, justo en el procesamiento de fotos bajadas de internet | ✓ Arreglado (0.35.6; render probado) |
| Medio | El cartel del mapa (`bindTooltip`) mostraba el nombre de la sala, que viene de fuentes externas, sin escapar. La CSP frenaba la ejecución | ✓ Arreglado y anotado en la skill |
| Medio | Falta HSTS: la primera visita por `http://` se podría interceptar antes del redirect | Propuesto (S1) |
| Medio | Dos scripts bajan fotos y videos sin lista de dominios ni control del tipo real (`place-photos.mjs`, `videos-banco.mjs`) | Propuesto (S3); el de B-roll ya usa el módulo seguro |
| Bajo | Sin `/.well-known/security.txt` | Propuesto (S2) |
| Bajo | Sin `Cross-Origin-Opener-Policy` ni `upgrade-insecure-requests` | Propuesto (S1) |
| Bajo | 7 fallas moderadas en `typescript-eslint` (desarrollo) | ✓ Arreglado: `npm audit` da 0 |
| — | Secretos en el código, en el historial de git y en lo publicado | ✓ Ninguno (escaneo de patrones) |
| — | `dangerouslySetInnerHTML`, `innerHTML`, `eval` | ✓ Cero usos |
| — | Guardadas (localStorage) y filtros de la URL | ✓ Validados contra valores cerrados |
| — | Links externos | ✓ Solo `http(s)`, `noopener` en todos |
| — | "Escribinos" | Es un `mailto:`: no hay formulario ni servidor que atacar (honeypot y límite de envíos no aplican) |
| — | GitHub Actions | ✓ Solo acciones oficiales, permisos mínimos, sin `pull_request_target` |

Nuevo: `npm run seguridad` (secretos, cabeceras, `security.txt`, dependencias) corre en el check y en CI.

## 3. Propuestas que esperan el OK del dueño

### P1. Cobertura de fotos (prioridad 1: es lo que más se ve)
1. **Placa editorial para los 108 lugares sin foto** (ya probada: 9 a 11 KB, colores de la marca, sin crédito).
   Archivos: `public/fotos/placas/*.webp` (nuevos), `src/places/places.ts` (cómo se elige la imagen),
   `src/components/CardPhoto.tsx` (sin línea de crédito si es placa), `src/pages/MapPage.tsx`, tests de fotos.
2. **Reemplazo gradual de fotos con crédito obligatorio** por Pixabay/Pexels **solo si muestran ese lugar**. Necesita
   `PEXELS_API_KEY`. Realista: pocas, porque un banco rara vez tiene el bar exacto.
3. **Crédito de las fotos que quedan CC BY/BY-SA**: la ley exige crédito. Opción propuesta: sacar el texto
   "Foto: Wikimedia Commons" de cada tarjeta y dejar un solo link "Créditos de las fotos" por página hacia
   `/lugares#creditos-fotos` (donde ya están autor y licencia de cada una). Es una forma razonable de crédito según las
   licencias Creative Commons, pero es una decisión del dueño (no es asesoramiento legal).

### P2. GEO / AEO (prioridad 2)
- Reescribir las 5 guías con más búsquedas con `geo-aeo-architect`: H2 en pregunta, respuesta de 40 a 60 palabras,
  tabla comparativa (barrio, para quién, techo o aire libre, gratis; **sin precios ni horarios**), fecha de
  verificación visible. Empieza por "Qué hacer gratis en Buenos Aires". Archivos: `src/blog/posts/*.ts`.
- `sameAs` a Wikidata para unos 30 lugares famosos, verificados uno por uno. Archivos: `src/places/details.ts`, `src/seo/meta.ts`.
- `robots.txt`, `llms.txt` y `sitemap.xml` ya están: no hace falta tocarlos.

### P3. UX en el celular (prioridad 3)
- Contador de Guardadas en la barra inferior. Archivos: `src/components/Layout.tsx`, CSS, test.
- Etiquetas en las tarjetas: barrio, tipo, gratis y techo o aire libre (lo que los datos ya tienen; **sin precio ni
  duración inventada**). Archivos: `PlaceCard.tsx`, `EventCard`, CSS.
- "Mandar al grupo por WhatsApp" en lugares, agenda y planes, con imagen de vista previa propia.
  Archivos: `ShareGuide.tsx` (generalizar), páginas de detalle, `scripts/og-image.mjs`.

### Seguridad
- **S1. Cabeceras**: `Strict-Transport-Security: max-age=31536000; includeSubDomains` (sin `preload` por ahora: es
  difícil de deshacer), `Cross-Origin-Opener-Policy: same-origin` y `upgrade-insecure-requests` en la CSP.
  Archivos: `src/seo/meta.ts` (`headersFile`) y su test.
- **S2. `/.well-known/security.txt`** (RFC 9116) con `Contact: mailto:chehagamos@gmail.com` (ya es público en el
  sitio), `Expires` a un año, `Preferred-Languages: es, en` y `Canonical`. Archivos: `scripts/prerender.mjs`, `src/seo/meta.ts`.
- **S3.** Pasar `place-photos.mjs` y `videos-banco.mjs` por `scripts/lib/media-safety.mjs`.

## 4. Cloudflare: lo que tiene que activar el dueño (plan gratis, panel de Cloudflare)
Todo en el dominio `chehagamos.com`:
1. **SSL/TLS → Overview**: modo **Full (strict)**.
2. **SSL/TLS → Edge Certificates**: **Always Use HTTPS** activado, **Minimum TLS Version 1.2**, **Automatic HTTPS
   Rewrites** activado. HSTS: dejarlo apagado ahí si se aprueba S1 (lo manda el sitio; no duplicar).
3. **DNS → Settings**: **DNSSEC** activado. Hostinger, donde se compró el dominio, pide cargar el registro DS que
   muestra Cloudflare.
4. **Security → Settings**: **Security Level** en Medium y **Browser Integrity Check** activado.
5. **Security → WAF → Managed rules**: el **Cloudflare Free Managed Ruleset** activado (suele venir de fábrica).
6. **Bots**: **no activar "Bot Fight Mode" por ahora**. En el plan gratis desafía a todo lo que venga de servidores, y
   eso incluye el robot guardián de GitHub y los avisos a buscadores. **"Block AI bots" y "AI Crawl Control" tienen
   que quedar en permitir**: queremos que las IAs nos lean y nos citen. **"Managed robots.txt" apagado**: ya tenemos el
   nuestro.
7. **Bloqueo por país**: no. La mitad del público son turistas de todo el mundo.
8. **Rate limiting** (el plan gratis trae 1 regla): opcional. Si hay abuso, bloquear más de 300 pedidos por 10 s por
   IP, excluyendo `/assets/*`.
