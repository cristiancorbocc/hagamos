# Plan de gastronomía: comer y beber en Buenos Aires

Proceso vigente desde el **09/12/2026**. Dueño: «Estamos muy flojos en planes de bares, restaurantes, cafés y
pizzería. Necesito que tengamos opciones más robustas con ciertos filtros. Si podemos mejorar el proceso genial».
Reemplaza al umbral de estrellas de Google Maps del 08/12, pausado el 09/12 por la auditoría (CUR-07) y borrado ese
mismo día, tarea local incluida (dueño: «Si, borrala»): que un agente
lea Maps va contra sus condiciones. **Nada se lee, se copia ni se guarda de Google Maps**: ni notas, ni opiniones, ni
fotos, ni horarios, ni direcciones. El botón "Cómo llegar" sigue: arma un link con la dirección y no lee nada.

## 1. Dónde estamos

Foto del día: `node scripts/gastronomia-cobertura.mjs` → `content/gastronomia/cobertura.md` (no editar a mano).
Al 09/12/2026 (noche): **145 lugares de comer y beber** de 309. Por rubro: restaurantes 24, parrillas 7, bodegones
24, pizzerías 14, cafés 41, bares 64, heladerías 6 (un bar notable cuenta como café y como bar). Con sello: Guía
Michelin 18 (las 5 estrellas, 2 recomendados y 11 Bib Gourmand), ranking internacional 2, Restaurante Icónico 16, Bar
Notable 33. Barrios de la Ciudad con lugares en la guía y
ninguno de comer y beber: Agronomía, Constitución, Parque Avellaneda, Versalles, Villa Real, Villa Riachuelo y Villa
Soldati. Flojos: parrillas, heladerías y pizzerías.

## 2. Qué entra (las cuatro)

1. **Fuente abierta y reciente** que confirme que existe y funciona: sitio o redes oficiales del lugar, Turismo BA, la
   Ciudad, la lista de un sello o un medio con fecha. Va en `source` (`details.ts`) y `verified` (`places.ts`).
2. **Triangulación: dos fuentes independientes** que coincidan en nombre, dirección y rubro. La lista de un sello
   cuenta como una; la otra confirma que sigue abierto (del lugar, o un medio de los últimos 12 meses). Dos páginas
   del mismo sitio son una sola fuente. Si discrepan en un dato (año de apertura, chef, teléfono), ese dato no se
   afirma.
3. **Sello o trayectoria.** Con un sello vigente (sección 3) alcanza. Sin sello: **2 años o más abierto** (dueño,
   08/12: nada de aperturas recientes), confirmado en una fuente.
4. **Sin precios ni horarios garantizados** en ningún lado ("confirmalo en la fuente"). `why`, `about` y `tip` son
   texto propio con lo que dicen las fuentes; nunca reseñas copiadas.

Los "sellos" editoriales del plan del 08/12 (emblemático, joya de barrio, nueva escuela) quedaron afuera: no se
pueden verificar.

## 3. Sellos: solo listas abiertas y con fecha

| Sello | Qué incluye | Lista abierta | Se revisa |
|---|---|---|---|
| Guía Michelin | Estrellas (**todas en la guía**, con su sello en la tarjeta: dueño, 09/12/2026), Bib Gourmand y recomendados con nombre | guide.michelin.com (abre en el navegador; a WebFetch le responde 202 vacío) y la nota de la ceremonia 2026 | Cada edición (la de 2026 fue el 30/07): una estrella nueva entra el mismo día |
| Ranking internacional | Puesto en un ranking con edición: 50 Top Pizza Latinoamérica, The World's 50 Best | La página de la lista del año | Cada edición |
| Restaurante Icónico | Restaurantes con historia, de la Ciudad y la AHRCC (24 en septiembre de 2026) | Turismo BA, categoría "Restaurante Icónico" | Cuando la Ciudad la actualiza |
| Bar Notable | Catálogo de Cafés, Bares, Billares y Confiterías Notables (Resolución 1225/2026) | Boletín Oficial de la Ciudad | Cuando cambia el catálogo |

- Cada sello va en `SELLOS_DE` (`src/places/gastronomia.ts`) con `detalle` (distinción y edición) y `fuente` propia
  si el lugar tiene página en la lista. Los de tipo "Bar notable" lo tienen solos.
- **Edición nueva = se revisa la lista entera ese día:** los nuevos pasan a candidatos con sello (van primero) y los
  sellos que ya no están se sacan. Un sello vencido se saca, no se deja.
- Las guías de medios ("las mejores pizzerías", Time Out, notas con fecha) sirven de fuente y para triangular, pero
  no son sello: son muchas, cambian y no tienen edición fija. Si un medio publica un ranking anual con puestos, se
  evalúa como ranking.
- **Sello nuevo** (por ejemplo, Latin America's 50 Best Restaurants): se suma a `SELLOS` con su lista abierta y
  aparece solo en filtros, tarjeta y ficha. Test: cada sello deja al menos 2 lugares.
- `sellosPorConfirmar` en `content/gastronomia/candidatos.json`: lugares ya publicados con un sello probable que
  falta confirmar (El Tokio y El Buzón en el catálogo de Notables, Florería Atlántico en 50 Best).

## 4. Proceso diario: la tanda

1. `node scripts/gastronomia-cobertura.mjs` y leer `content/gastronomia/cobertura.md`.
2. **Cupo: 10 por día, 2 por barrio como máximo, al menos 1 por zona** (Centro, Palermo y Chacarita, Norte, Sur,
   Oeste). Orden: primero los candidatos con sello vigente, después los barrios de arriba de la tabla (los que tienen
   menos) y los rubros en 0 de cada barrio, y por último los rubros flojos de toda la guía.
3. Cada uno pasa la sección 2 y se carga completo, como cualquier lugar (`docs/AGENTES.md` → "Al sumar un lugar"):
   - `places.ts`: zona con `zoneOfBarrio` y `verified` de hoy.
   - `details.ts`: `about` de 25 palabras o más, `tip` y `source`.
   - Coordenadas de **OpenStreetMap** (Nominatim, un pedido por segundo, User-Agent de la marca). El barrio es el de
     la dirección según OSM; en la Ciudad, la vereda par de una calle este-oeste es la del sur.
   - `count.ts`.
   - Foto: la exacta de Commons (mirada antes) o `photo: false`, que lleva una foto de referencia de su rubro
     ("Foto ilustrativa"). Un "Bar notable" necesita foto propia (el test lo pide).
4. Lo publicado sale de `candidatos.json`. Se repone hasta tener **20 candidatos o más** con fuente: barrios del
   final de la tabla, rubros flojos y listas de sellos primero. Campos: `id`, `nombre`, `rubro`, `barrio` (si se
   sabe), `direccion`, `sello` (si tiene), `fuentes` y `falta`. Un test frena campos de más y links de Google.
5. **Re-verificación cada 45 días** (comer y beber es volátil): `scripts/revision-rotativa.mjs` los trae al lote del
   día. Lo que cerró o no se puede confirmar sale ese mismo día de todos lados (`places.ts`, `details.ts`,
   `coords.ts`, `photos.ts`, `en.ts`, `count.ts`, `SELLOS_DE`).
6. `npm run check` en verde, commit y push. Una línea en `ESTADO.md` con la cantidad y los barrios.

## 5. Cómo se ve en el sitio

- `/lugares?tipo=comer` es **"Comer y beber"**: toda la gastronomía, bares incluidos (que siguen también en "Salir de
  noche", con `inGroup`).
- A la vista, el **rubro**: Restaurantes, Parrillas, Bodegones, Pizzerías, Cafés, Bares y Heladerías. En "Filtros · n":
  **barrio** (agrupado por zona, con cantidad), **sello** y **ocasión** (Con chicos, Clásicos porteños). Las opciones
  que dejarían la lista vacía no aparecen. Todo queda en la dirección, por ejemplo
  `?tipo=comer&rubro=pizzerias&barrio=palermo&sello=michelin&ocasion=clasicos`. Un link con `rubro`, `sello` u `ocasion`
  abre directo en "Comer y beber". Medición: `filtro` con `rubro`, `barrio`, `sello` y `ocasion`.
- **Tarjeta:** un solo sello, el más pesado ("Estrella Michelin", "Bib Gourmand", "50 Top Pizza", "Restaurante
  Icónico"). **Ficha:** fila "Sello" o "Sellos" con link a cada lista, y la pregunta "¿Qué reconocimientos tiene…?"
  (también en el JSON-LD).
- `/lugares/tipo/bares-notables` sale del sello, no del tipo.
- **Ocasiones:** solo las que salen de datos. "Con chicos" es `kids`; "Clásicos porteños" es Bar Notable o
  Restaurante Icónico. Una ocasión nueva ("al aire libre", "para ir tarde") entra solo si hay un dato verificable
  para marcarla en cada lugar y deja 2 lugares o más (test).
- Código: `src/places/gastronomia.ts`, `src/pages/PlacesPage.tsx` y `src/places/gastronomia.test.tsx`.

## 6. Quién la hace

El **curador gastronómico** (dueño, 09/12/2026: «Aprobado el curador.»): rutina en la nube todos los días a las 15:00
(18:00 UTC), lejos de las 01:00 para no compartir el cupo de uso con los curadores de agenda y Escapadas. Rol:
`.claude/agents/curador-gastronomico.md`; bitácora: `content/gastronomia/bitacora.md`, una entrada por corrida. El
parte del orquestador lo pone en rojo si la bitácora pasa más de un día sin entrada. Respaldo: si a las 09:00 la
bitácora no tiene entrada de ayer o de hoy (la rutina no corrió), la tanda la hace la **mejora diaria** dentro de su
paso de lugares.

**Para revisarlo** (dueño, 09/12/2026: «Sí, sumalo»): el resumen del lunes por mail (`scripts/semanal.mjs`) trae la
sección "Comer y beber": total y tablas por rubro y sello (de `cobertura.md`), cuántos días corrió el curador, cuántos
lugares entraron, qué entró, qué se re-verificó y qué salió (de la bitácora: viñetas **Sumados (N)**,
**Re-verificados** y **Salió**, así que el curador no les cambia el nombre), la cola de candidatos y sus 👤. En el
sitio: `/lugares?tipo=comer`, con filtros.

## 7. Metas

- De 139 a **300 lugares de comer y beber** al ritmo de 10 por día (≈ 26/12/2026).
- Cada barrio de la Ciudad con 3 o más, y cada zona con los 7 rubros.
- El 100 % con sello vigente o trayectoria verificada; ningún sello vencido.
- Las especialidades del plan del 08/12 siguen como norte para elegir candidatos: vermuterías, pizza napolitana,
  cocinas de las colectividades, panaderías y cantinas. Cuando una llega a 5 lugares, tiene su página
  `/lugares/tipo/…`.
