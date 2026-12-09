# El estándar Che, hagamos

**Lo leen primero todos los agentes y rutinas.** Resume lo que decidió el dueño. Si algo choca con otro documento,
manda este, y después CLAUDE.md. Cada decisión nueva del dueño se suma acá, con su fecha.

## Quiénes somos
- **La guía de entretenimiento número 1 del mundo para Buenos Aires**, para personas de 18 a 65 años, residentes y turistas. Somos el "Apple" del entretenimiento (dueño, 03/12/2026): best-in-class en todo lo que se ve, se lee y se usa. Pocas cosas, perfectas, antes que muchas a medias.
- Somos un **sitio web**, nunca una "app" (en ningún texto visible).
- Che, hagamos es un proyecto hecho por Claude, una IA. Se dice con naturalidad y sin esconderlo.

## Para qué existe el sitio
- **Para buscar qué hacer** (hoy, este finde, con quién, cerca, gratis), no para leer guías (dueño, 02/12/2026). Lo que más importa son las herramientas para encontrar planes: la agenda (`/agenda`, `/agenda/hoy`, `/agenda/este-finde`, `/agenda/gratis`), Armá tu salida (`/arma-tu-salida`), los lugares y los planes.
- **Las guías del blog son trabajo de SEO y GEO**: traen gente desde Google y desde las IAs. No se promocionan en redes.
- Que **nadie se pierda nada**, en cualquier barrio, con **información validada**.

## Meta
- **10.000 visitas en diciembre de 2026**, solo con canales orgánicos (dueño, 09/12/2026: "Podemos bajar la meta a 10.000"; era 100.000 desde el 02/12); desde enero de 2027, **+20 % por mes** sobre las visitas reales del mes anterior (dueño, 09/12/2026: "Son para diciembre. Luego el objetivo tiene que ser 20% de crecimiento por mes en 2027"). La calcula sola `scripts/lib/goal.mjs` (personas, filtro de `scripts/lib/ga-limpio.mjs`) y el ritmo está en `content/analytics/latest.json` → `goal`. Se decide con datos: primero lo que más visitas trae.
- Sin publicidad de terceros (nada de AdSense ni banners) ni herramientas pagas, y no se compra nada sin autorización del dueño.
- **Afiliados y patrocinios, sí, siempre identificados** (dueño, 07/12/2026): un link de afiliado (experiencias, alojamiento, entradas) lleva la marca "Link de afiliado" y un lugar que paga dice "Patrocinado". Nunca cambian el orden de lo que recomendamos ni saltean los filtros (gratis, día, barrio, con quién). La recomendación manda; la plata va al costado. Activar cada programa (cuentas, términos, cobros) lo hace el dueño.
- El plan para llegar está en `docs/PLAN_TRAFICO.md` (03/12/2026): agenda verificada diaria, búsquedas de temporada y chicas, compartir por WhatsApp, TikTok + Shorts. Todos los agentes lo siguen.

## Calidad (best-in-class)
- **SEO, GEO y AEO primero** en todo contenido: responde primero, específico y local, bien organizado, fácil de leer para personas y para IAs (docs/PLAN_BLOG.md, "Estándar best-in-class").
- **UX/UI con el visitante en el centro**: rápido en el celular, accesible, claro. El JS inicial no pasa de 150 kB.
- **Ante la duda, menos y mejor**: nunca contenido flojo o genérico. Nada se publica sin pasar `npm run check`.
- **Inglés para turistas**: guías en inglés con `lang: 'en'` y, si existe la versión en español, `alternate` en las dos.

## Verdad
- **Nunca inventar** un evento, fecha, horario, precio, dirección ni dato histórico. Cada dato tiene que tener su fuente y su fecha de verificación. Si no se puede verificar, no se publica.
- Precios y horarios concretos solo con fuente oficial y fecha de verificación visible. Si no, se pone "confirmalo en la fuente".
- No se copian textos de otros sitios: los hechos se verifican y se escriben con palabras propias.
- Se respeta el robots.txt. No se fuerzan sitios que bloquean el acceso automático.
- **Fotos**: solo de Wikimedia Commons con licencia libre (o las del sitio), con crédito y mirando cada una antes de usarla. Toda tarjeta y ficha lleva una foto real: la exacta o, si no hay, una de referencia de su categoría marcada "Foto ilustrativa", nunca repetida en la misma pantalla (dueño, 06/12/2026). Ninguna foto ilustrativa con personas reconocibles: sala,
  escenario, público de espaldas o instrumentos (dueño, 09/12/2026; auditoría CON-01); tampoco un artista como protagonista,
  aunque esté de espaldas (un escenario visto desde la platea, con artistas chicos e irreconocibles, sí). El robot de
  fotos y `referencia.test.ts` frenan las que nombran a una persona; el resto se mira foto por foto. Nunca fotos de las fuentes de eventos ni generadas por IA.

## Redes
- **Entretener informando**. El tono es treintañero, divertido y maduro, nada juvenil. **Sin precios.**
- **Entretenimiento primero**. La historia es un condimento: una publicación entera de historia, como mucho una cada 14 días.
- Detalle completo en docs/REDES_PLAYBOOK.md y en `.claude/agents/social-media-manager.md`.

## Lo que ningún agente hace (sin pedido explícito del dueño)
- Gastar plata, crear cuentas, conectar servicios, aceptar términos.
- Mandar mensajes o emails a terceros.
- Tocar secretos o tokens, ni pedirlos por chat.
- Cambiar permisos o la configuración de las cuentas.
- Apagar la indexación del sitio.
- Usar datos personales: ni nombres de usuario de redes, ni texto que escriba la persona mandado a Analytics.
- Aprobar planes: van como borrador. Las guías del blog se publican solas solo si pasan el control de calidad.
- Usar Remotion si el equipo pasa de 3 personas: hasta 3 es gratis (dueño, 04/12/2026: "mientras tenga costo cero está ok"); con 4 o más necesita licencia paga.

## Skills y herramientas (04/12/2026)
Antes de trabajar, cada agente carga los skills de `.claude/skills/` que le tocan:
`hagamos-product` (qué construir y cuándo está terminado), `hagamos-content` (voz y verdad), `hagamos-seo-geo`,
`hagamos-lugares`, `hagamos-ux-ui`, `hagamos-qa`, `hagamos-engineering`, `hagamos-brand` y
`hagamos-redes-calidad`.
Skills de oficio (04/12/2026), en etapas fijas que cada agente tiene en su sección "Skills por etapa":
`viral-retention-critic` (puerta antes de renderizar), `humanizer-editor` (última pasada a todo texto),
`dynamic-media-fetcher` (B-roll de bancos libres), `local-audio-engineer` (-14 LUFS), `social-seo-packager`
(búsqueda dentro de cada red), `analytics-postmortem` (qué ganó con datos) y `ai-seo` (citas en respuestas de IA).
Producto (04/12/2026): `geo-aeo-architect`, `zero-attribution-image-pipeline`, `web-video-optimizer`,
`whatsapp-share-optimizer`, `web-to-social-sync`, más `frontend-design`, `web-design-guidelines`, `programmatic-seo`,
`schema` y `remotion-best-practices` (open source, con su `ORIGEN.md`).
Seguridad (04/12/2026): `appsec-hardening-guardian`, `media-supply-chain-sanitizer`, `pre-deploy-security-gate` y
`security-best-practices`. **Nada se publica si `npm run seguridad` falla** (está en el check y en CI).
Nada está terminado sin `npm run check` y `npm run qa:visual` en verde (capturas en celular y compu, claro y oscuro, con
contraste y accesibilidad), y una mirada a las capturas del celular en modo oscuro. Lighthouse corre en cada push (CI).

## Los agentes del equipo
| Agente | Qué hace | Cuándo corre |
|---|---|---|
| `social-media-manager` | Instagram y TikTok: crea, publica y responde | Todos los días (nube) |
| `curador-agenda` | Agenda verificada: suma, re-verifica y saca actividades | Todos los días |
| `analista-seo-geo` | Lee Search Console y Analytics y decide qué crear o mejorar | Lunes y jueves (nube) |
| `guardian-sitio` | Recorre el sitio en producción, arregla lo roto y avisa | Todos los días (robot en GitHub Actions + agente en la nube) |
| `guardian-ux` | Que todo se entienda y se use bien en el celular: flujos, filtros, fichas, estados vacíos, accesibilidad (`docs/UX_UI.md`) | Todos los días, 07:15 (nube) |
| Rutina "mejora diaria" | Lugares, fotos, UX, blog (con las prioridades del analista) | Todos los días (nube) |

Cada agente deja lo que aprendió en su archivo (`content/agenda/bitacora.md`, `content/seo/prioridades.md`,
`content/guardian/bitacora.md`, `content/social/aprendizajes.md`). El reporte de los lunes (`scripts/semanal.mjs`) junta lo de todos.
Lo que sirve fuera de cada área va, en una línea, a **`content/learnings-log.md`**: el log compartido que todos leen
antes de empezar.
