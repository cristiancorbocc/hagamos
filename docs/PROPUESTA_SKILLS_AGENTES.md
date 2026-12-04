# Skills, plugins, integraciones y software de Che, hagamos

Pedido del dueño (04/12/2026): "Concentrate en las skills, habilidades necesarias o plugins, integraciones o
softwares que necesitemos para este proyecto". Criterio: gratis, sin crear cuentas a nombre de nadie y atacando los
problemas que el dueño tuvo que marcar a mano (UX en el celular y en modo oscuro, SEO/GEO, calidad de redes, datos
que no se inventan, textos sin errores).

## 1. Ya funcionando (instalado y probado)

| Herramienta | Qué hace | Dónde corre |
|---|---|---|
| **Playwright + axe-core** (`npm run qa:visual`) | 16 páginas × celular y compu × claro y oscuro: desbordes, errores de consola y accesibilidad grave, con capturas | CI en cada cambio y guardián diario contra producción |
| **Lighthouse CI** | SEO, accesibilidad y buenas prácticas ≥95 (frena); velocidad ≥85 (avisa) | CI |
| **cspell + diccionarios de español e inglés** (`npm run ortografia`) | Revisa todo el texto visible de las 588 páginas en español y las 51 en inglés. Una palabra mal escrita frena; los nombres propios solo avisan. Las erratas de la agenda importada se corrigen solas (`ERRATAS` en `src/events/importer.ts`) | `npm run check` y CI |
| **schema-dts + control de datos estructurados** (`npm run jsonld`) | El JSON-LD se arma con los tipos de schema.org: una propiedad mal escrita no compila. Además revisa los 2.343 bloques de las 661 páginas con las reglas de Google por tipo | `npm run check` y CI |
| Control de idioma (`npm run idioma`) | Ningún texto en inglés en páginas en español | `npm run check` y CI |
| Control de peso (`npm run size`) | JS ≤150 kB, CSS ≤10 kB, HTML ≤40 kB | `npm run check` |
| sharp, resvg, opentype.js, ffmpeg | Fotos, placas y videos de redes | Scripts y GitHub Actions |
| GA4, Search Console, IndexNow | Datos de visitas y búsquedas; aviso a buscadores | Rutinas diarias |
| **Skills del proyecto** (`.claude/skills/`) | 9 al día: producto, contenido, ingeniería, QA, UX/UI, marca, SEO/GEO, lugares y calidad de redes (+ infra y agent-ops, manuales) | Todos los agentes |
| Plugins ya activos en tu cuenta | "Frontend design" y un paquete de 106 skills de redes (estrategia, guiones, video, diseño, analítica) | Sesiones de Claude |

Lo que encontraron las herramientas nuevas y ya está arreglado:

- contraste en Armá tu salida;
- tablas deslizables sin acceso por teclado;
- primera foto de cada lista sin prioridad (pizzerías en el celular: de 5,7 s a 2,6 s);
- 6 erratas en la agenda: "catidad", "guieadas", "turísiticos", "pronpone", "filósoficos", "reirte";
- además, "Sigmud" y "Gonzado" en la agenda, y "Guiraldes" en la agenda investigada;
- el marco del sitio (menú y pie, en español) en las páginas en inglés se leía con pronunciación inglesa;
- los créditos de foto aparecían en español en las páginas en inglés.
- eventos con la dirección vacía en sus datos estructurados (en la agenda, sus listas y portadas), y la guía en
  inglés sin fecha de publicación.

## 2. Plugins gratis para instalar (los instalás vos con un clic)

| Plugin | De quién | Para qué lo usaríamos |
|---|---|---|
| **Design** | Anthropic | Crítica de diseño, revisión de accesibilidad y textos de interfaz (UX writing) antes de dar algo por terminado |
| **Marketing** | Anthropic | Auditoría SEO, revisión de marca y armado de contenido. Sus conectores pagos (Ahrefs, Similarweb, HubSpot) no hacen falta |
| **AI Search Visibility (GEO/AEO)** | Comunidad (revisado por el directorio) | Medir si ChatGPT, Perplexity y Google AI Overviews nos citan, y qué páginas citan en lugar de las nuestras. Es la medición que hoy nos falta para GEO |
| **SEO Writers** | Comunidad (revisado por el directorio) | Flujo de redacción con revisión de "no inventar" y de lector externo: encaja con nuestra regla de verdad |

## 3. Integraciones que dependen de vos (todas opcionales)

| Integración | Para qué | Costo | Mi opinión |
|---|---|---|---|
| Conectar GitHub en claude.ai | Que las rutinas en la nube trabajen sin tu PC prendida | Gratis | **Sí**: es lo que más autonomía suma |
| Canva (conector) | Que diseñes o retoques placas en Canva y yo las complete con datos | Gratis con cuenta de Canva | Opcional: hoy las placas salen de nuestros scripts |
| Cloudflare (conector) | Ver deploys y errores de Cloudflare sin abrir el panel | Gratis | Opcional: hoy lo veo en producción y en GitHub |

## 4. Lo que decidí no sumar (y por qué)

- **lychee** (verificador de links): el guardián ya revisa los links internos y las fuentes externas cada día.
- **LanguageTool**: necesita un servidor Java o mandar los textos a su API pública. Para ortografía, cspell resuelve
  local y gratis. La gramática y el estilo los cubren los skills de contenido.
- **Remotion** (video con React): queda en pausa hasta que confirmes el tamaño de la empresa, porque su licencia
  depende de eso. Mientras tanto sigo con ffmpeg.
- **Herramientas SEO pagas** (Ahrefs, Semrush, Similarweb): con Search Console y GA4 alcanza para el volumen actual.

## 5. Próximo paso sin costo

- Velocidad: bajar el JavaScript sin usar (unos 120 kB) y el tiempo de bloqueo (unos 350 ms) que marca Lighthouse.
