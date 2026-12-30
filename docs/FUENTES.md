# Fuentes: cómo Che, hagamos no se pierde nada

Meta: que nadie se pierda nada de lo que pasa en Buenos Aires, en cualquier barrio, **con información validada**.
Relevamiento del 02/12/2026 (qué publica cada sitio y qué permite su robots.txt).

## Tres canales

| Canal | Qué cubre | Cómo entra | Frecuencia |
|---|---|---|---|
| **1. Fuentes abiertas** | Agenda oficial de la Ciudad y salas públicas | Importador automático (`npm run import:agenda`, GitHub Actions) | lun, mié, vie y lun tarde |
| **2. Agenda investigada y verificada** | Recitales, teatro independiente y comercial, fiestas, ferias, festivales, aperturas, todo lo que no está en fuentes abiertas | La rutina diaria investiga, **verifica en la página oficial o de entradas**, escribe su propia ficha y la publica en `content/curated-events.json` con fuente y fecha de verificación | Todos los días |
| **3. Lugares verificados** | Bares notables, coctelerías, restaurantes, bodegones, milongas, música en vivo, boliches | Igual: investigación + verificación con fuente y fecha, en `src/places/places.ts` y `details.ts` | Todos los días (alta) y re-verificación mensual |

Reglas de validación (las controlan los tests):
- Agenda investigada: id `cur-…`, fuente https, fecha de verificación. **Si no se re-verifica en 14 días, deja de mostrarse sola.**
- Lugares de comer, beber y salir: fuente https y verificación de menos de 45 días; si no, el check falla y la rutina los
  re-verifica o los saca. En la página del lugar se muestra “Verificado el … con esta fuente”.
- Nunca copiar textos de otros sitios: los hechos (qué, cuándo, dónde) se verifican y la ficha se escribe con palabras propias.
- Nunca horarios garantizados ni precios: “confirmalo en la fuente”.

## Estado de cada fuente

| Fuente | Tipo | Estado | Por qué |
|---|---|---|---|
| Turismo Buenos Aires | Oficial | ✅ Integrada | Agenda pública |
| Complejo Teatral de Buenos Aires | Oficial | ⚠️ Integrada, pero el robot de GitHub recibe 403 (09/12/2026) | Agenda pública. La lee el curador con el navegador propio (o Firecrawl si no puede); figura `bloquea` en `content/fuentes-curaduria.json` |
| Palacio Libertad | Oficial | ⚠️ Integrada (JSON-LD), pero el robot de GitHub recibe 403 (09/12/2026) | Publica datos estructurados. La lee el curador con el navegador propio (o Firecrawl si no puede); figura `bloquea` en `content/fuentes-curaduria.json` |
| Teatro Colón, Teatro Cervantes, Cultura de la Nación, museos | Oficial | 🔜 Canal 2 | No publican datos estructurados; la rutina verifica sus funciones |
| Alternativa Teatral | Privada (teatro independiente, ~3.000 obras) | ✅ Canal 2, solo fichas sueltas (08/12/2026) | Su robots.txt deja leer fichas de obra pero bloquea a quien recorre el listado. El curador llega a cada obra desde WebSearch y la verifica en la ficha o en la sala. El feed sigue siendo el acuerdo a pedir. |
| Fever, Ticketek, AllAccess, Tuentrada, Plateanet, Movistar Arena, Luna Park, Paseo La Plaza | Boleterías y experiencias | ✅ Canal 2, barrido en cada corrida (08/12/2026) | Su robots.txt deja leer las fichas. El curador las recorre enteras y carga lo que falta, verificado función por función, con sus palabras y sin precios. El importador lee Livepass y AllAccess desde el 12/12/2026 (fila de abajo); las otras siguen sin robot. |
| Teatrina | Privada (cartelera de teatro y salas) | ⚠️ Robot armado, pero GitHub recibe 403 (12/12/2026) | Figura `bloquea` en `content/fuentes-curaduria.json`: el robot no la fuerza y las obras las trae el curador desde las fichas. Su robots.txt deja leer las carteleras. El importador toma obra, sala, barrio y próxima función de las salas de la Ciudad, con link a la obra; sin textos ni precios. |
| LINDA (agenda completa de la Ciudad) | Oficial | ✅ Robot diario desde el 25/12/2026 (`src/events/linda.ts`) | Un pedido por día a su listado público, CC BY 2.5 AR. Va última y suma solo lo que ninguna otra fuente ni la curaduría tiene. Sin precios; «sin costo» no alcanza para decir gratis si el texto o el mismo museo dan tarifa; si el texto dice que abre después, manda el texto. Lo que LINDA saca, sale. |
| Livepass y AllAccess | Boleterías | ✅ Livepass robot diario, solo hechos (12/12/2026). ⚠️ AllAccess: GitHub recibe 403 (13/12/2026), figura `bloquea` y la cubre el curador | Su robots.txt deja leer las fichas. El importador lee hasta 40 fichas por boletería por noche (sus datos estructurados), solo las de la Ciudad, con 2 s entre pedidos. Desde el 25/12/2026, AllAccess vuelve a leer cada 7 días lo que estaba a más de 90 días, siga o no en su portada, y toma todas las fechas de una gira si la ficha las escribe; lo lee el robot de la PC (10:00). Livepass puede pedir verificación de Cloudflare: si pasa, queda como aviso y sigue el curador. |
| Hoy Milonga, Konex y Flashpass | Milongas, sala y boletería de fiestas | ✅ Robot diario, solo hechos (21/12/2026) | Su robots.txt deja leerlas. Hoy Milonga: solo la Ciudad y sin las suspendidas; lo que la fuente saca, sale. Flashpass: solo con coordenadas en la Ciudad, 40 fichas por día |
| Entradas BA y Biblioteca Nacional | Oficiales | ✅ Robot diario (21/12/2026) | Entradas BA rechaza servidores de afuera: la trae la tarea de la PC. No entran las entradas generales de museos (ya están en Lugares), los turnos para escuelas ni los talleres |
| Instagram (guías y organizadores de planes) | Redes, solo pista | ✅ Robot diario de pistas (12/12/2026) | `scripts/redes-pistas.mjs` lee los posts públicos de las cuentas de `content/curaduria/cuentas-pistas.json` (vía oficial de Meta si la permite; si no, Firecrawl con tope de 80 créditos por mes). Nunca es fuente: el curador confirma cada plan en una web oficial y esa URL va en `sourceUrl`. |
| Passline | Boletería | ⛔ No | Su robots.txt bloquea las fichas (`/ticket*`). |
| Movistar Arena, Niceto, salas | Salas | 🔜 Canal 2 | Sin datos estructurados; se verifican los shows en su web. |
| Eventbrite, Alpogo | Plataformas | ✅ Canal 2 (08/12/2026) | Alpogo permite leer todo con uso de referencia; Eventbrite deja leer fichas sueltas, no listados ni calendarios. |
| Meetup | Plataforma | ⛔ No | Su robots.txt no permite leer los listados. |
| Resident Advisor, Bandsintown | Música | ⛔ No | Bloquean el acceso automático. |

**Páginas armadas por JavaScript (06/12/2026):** si WebFetch vuelve vacío, los curadores usan
`node scripts/firecrawl-scrape.mjs <url>` (Markdown limpio). Orden desde el 19/12/2026: caché del día, lectura directa, navegador propio primero (`scripts/lib/navegador-lector.mjs`, Chromium sin cabeza, gratis) y Firecrawl solo si el navegador no puede (`/v2/scrape`, `FIRECRAWL_API_KEY`). Antes de gastar prueba gratis y respeta el presupuesto del período: código 3 = sin presupuesto hoy (`docs/PROTOCOLO_CURADURIA.md`).
Sirve para renderizar, no para saltar bloqueos: lo marcado ⛔ sigue afuera, y también robots.txt, login y captcha.

**Catálogo y modos de búsqueda (08/12/2026):** el detalle de cada fuente (vertical, acceso y estado) vive en
`content/fuentes-curaduria.json`, y cómo se usa en `docs/PROTOCOLO_CURADURIA.md` (barrido, descubrimiento,
auto-aprendizaje y triangulación).

**Búsqueda del 30/12/2026:** 65 fuentes oficiales nuevas, 2 bloqueadas y 37 en receso, por rubro y por barrio, con lo descartado y lo que falta comprobar, en
`content/curaduria/radar-fuentes.md`. Más de la mitad de la agenda sigue entrando por Teatrina, que bloquea al robot de GitHub: por eso se suman las webs propias de las
salas (Metropolitan, Border, Jazz Voyeur, Taburete, Xirgu, La Biblioteca Café).

## Acuerdos a pedir (los gestiona el dueño)

Prioridad por cobertura: 1) Alternativa Teatral, 2) Ticketek, 3) AllAccess, 4) Passline, 5) Plateanet, 6) salas grandes
(Movistar Arena, Niceto, La Trastienda, Vorterix), 7) productoras y festivales.

Qué pedir: un feed (JSON, CSV, iCal o API) con título, fechas, sala, dirección y link de entradas, a cambio de difusión
gratuita con link directo a su venta. Sin exclusividad ni pagos.

## Control de cobertura (todos los lunes)

La rutina cuenta actividades por barrio y por categoría; los barrios y rubros flojos son la prioridad de la investigación
de esa semana. Línea de base 02/12/2026: 125 actividades, 3 fuentes, 18 de 48 barrios, 54 % en San Nicolás; 0 de noche.
