# Propuesta: skills y librerías para que los agentes den mejores resultados

Pedido del dueño (04/12/2026): "Decime qué librerías/skills necesitan y para qué".
Criterio: priorizar lo que ataca los problemas que el dueño tuvo que marcar a mano:

- UX en el celular y en modo oscuro;
- SEO y GEO;
- calidad de las publicaciones en redes;
- datos que no deben inventarse.

## Diagnóstico rápido

- **Los skills del proyecto están desactualizados.** Los 8 de `.claude/skills/` describen el producto original del paquete v1.4 (por ejemplo, `hagamos-content` habla de "actividades para parejas" y "misiones"). Hoy el sitio es la guía de entretenimiento de Buenos Aires. Cada vez que un agente los carga, recibe contexto equivocado. **Es lo más barato y lo que más rinde arreglar.**
- **La revisión visual en el celular depende de que alguien mire.** Hoy la hago a mano en el navegador. Ningún robot saca capturas en el celular y en modo oscuro en cada cambio. Por eso se escaparon el contador en blanco y los chips desalineados.
- **Ya tenemos:**
  - tests (Vitest), lint con reglas de accesibilidad y axe-core;
  - control de peso y control de idioma;
  - sharp y ffmpeg (fotos y video), GA4 y Search Console;
  - IndexNow y el guardián diario.

## 1. Skills nuevos o reescritos (gratis, los escribo yo)

| Skill | Para qué | Qué agente lo usa |
|---|---|---|
| `hagamos-sitio` (reemplaza product/content/engineering) | Qué es Che, hagamos hoy, sus reglas (sitio y no app, sin precios ni horarios, fotos solo con licencia), el stack y el checklist de "terminado" | Todos |
| `hagamos-seo-geo` | Checklist por tipo de página (título, descripción, canonical, JSON-LD por tipo, FAQ, migas, hreflang, sitemap, llms.txt). Cómo escribir para que una IA nos cite: respuesta en la primera frase, datos con fuente, listas | Analista SEO/GEO, rutina diaria |
| `hagamos-qa-visual` | Revisión en celular (375 px) y compu, en claro y oscuro: qué mirar y cómo usar las capturas automáticas | Guardián, rutina diaria, yo |
| `hagamos-lugares` | Cómo investigar y verificar un lugar: fuentes válidas, fecha, coordenadas, foto de Commons, en qué lista entra, ficha en inglés | Curador, rutina diaria |
| `hagamos-rankings` | El coeficiente de los rankings, sus reglas y lo que no se puede hacer con datos de Google | El que arme rankings |
| `hagamos-redes-calidad` (junta lo que hoy está repartido) | Reglas de calidad de video y placas, las 4 redes sin saltear, revisar los frames en tamaño completo | Social Media Manager y su equipo |

## 2. Librerías y herramientas (todas gratis y de código abierto)

| Herramienta | Para qué | Impacto |
|---|---|---|
| **Playwright** (`@playwright/test`) | Capturas automáticas de las páginas clave en celular y compu, en claro y oscuro, en cada cambio (en GitHub Actions). Compara contra la versión anterior y falla si algo se rompe (texto ilegible, desborde, botones fuera de pantalla). Combinado con axe-core, revisa la accesibilidad en el navegador real. | **Alto.** Es la respuesta directa a "siempre revisar UX/UI". |
| **Lighthouse CI** | Nota de rendimiento, SEO, accesibilidad y buenas prácticas en cada deploy; falla si baja. | Alto para SEO, porque Google mide la velocidad. |
| **Validador de datos estructurados** (`schema-dts` + un test con el validador de schema.org) | Tipos de TypeScript para el JSON-LD: un dato mal armado no compila. Hoy lo revisamos con tests propios. | Medio. |
| **lychee** (verificador de links) | Revisa todos los links externos del sitio (fuentes, entradas, sitios oficiales) cada semana y avisa cuáles se cayeron. | Medio. Cuida la confianza: un link roto a la fuente le quita credibilidad. |
| **LanguageTool** (corrector en español, autoalojado en GitHub Actions) | Ortografía y gramática de guías, fichas y textos de redes antes de publicar. | Medio. Calidad de texto, best-in-class. |

## 3. Accesos que tenés que dar vos (sin costo salvo donde se aclara)

| Acceso | Para qué | Costo |
|---|---|---|
| Search Console: confirmar que la cuenta de servicio tiene permiso | El reporte ya la consulta y hoy vuelve vacía. Puede ser porque el sitio es nuevo o por falta de permiso. Lo reviso y te aviso. | Gratis |
| Conectar GitHub en claude.ai (si las rutinas en la nube lo piden) | Que las rutinas en la nube trabajen sobre el repositorio sin tu PC prendida | Gratis |
| Google Cloud con facturación (API de Places) | Rankings en vivo (ver `PROPUESTA_TOP_PIZZERIAS.md`) | Pago por uso, con tope diario |

## 4. Orden que propongo

1. **Hoy, sin costo**:
   - reescribir los skills (`hagamos-sitio`, `hagamos-seo-geo`, `hagamos-qa-visual`, `hagamos-lugares`);
   - sumar Playwright con capturas en celular, compu, claro y oscuro, como paso obligatorio del check y del guardián.
2. **Esta semana**: Lighthouse CI y lychee.
3. **Después**: LanguageTool y validación de schema; `hagamos-rankings` cuando decidas lo de la API de Places.

Nada de esto cuesta plata ni crea cuentas, salvo la API de Places. Si me das el OK, arranco por el punto 1.
