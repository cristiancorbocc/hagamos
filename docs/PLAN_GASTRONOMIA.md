# Plan de gastronomía: guía de cafés, bares, pizzerías y restaurantes

Plan del 08/12/2026 a partir del pedido del dueño ("el porteño ya recorrió lo emblemático y busca otras
opciones"). Estado: **estructura aprobada; el umbral se chequea a mano en el navegador, sin API ni tarjeta (dueño, 08/12/2026). Corte por confirmar.**

## 1. Dónde estamos (08/12/2026)

~115 lugares de comer y beber, casi todos del mismo sello: **emblemático**.

| Pilar | Hoy | Tipos actuales |
|---|---|---|
| Cafés | ~39 | Bar notable 29 (mezcla cafés y bares), Café y bar 4, Café de especialidad 6 |
| Bares | ~29 | Coctelería 19, Cervecería 6, Terraza 4 |
| Pizzerías | 12 | Todas clásicas (Corrientes y de barrio) |
| Restaurantes | ~37 | Bodegón 17, Restaurante 9, Parrilla 5, Heladería 6 |

Huecos: casi nada "de barrio" fuera del circuito, casi nada de cocinas del mundo, ninguna vermutería, bar de vinos,
pizza napolitana, panadería-café, brunch, ramen, cocina armenia, peruana de barrio, boliviana, etc.

## 2. Filtro de entrada (dueño, 08/12/2026)

Todo lugar de comer o beber que recomendemos tiene que cumplir **las cuatro**:

1. **≥ 4,0 estrellas en Google Maps.**
2. **≥ 100 personas que puntuaron** en Google Maps.
3. **Trayectoria:** al menos 2 años abierto (nada de aperturas recientes, memoria del 08/12).
4. **Fuente abierta y reciente** que confirme que existe y está abierto (sitio oficial, redes del lugar, Ciudad, medio).

El chequeo de Maps se usa **solo como umbral**: se guarda "pasó el umbral el AAAA-MM-DD", nunca la nota, la
cantidad ni reseñas (regla de `hagamos-lugares`). Se re-chequea con la verificación de cada 45 días; si baja del
umbral, sale.

**Cómo se chequea (dueño, 08/12/2026: "no quiero poner la tarjeta"):** sin API. La tarea programada local
`gastronomia-umbral` (08:00) abre la ficha pública de Maps de 30 lugares por día y anota con
`scripts/gastronomia-umbral.mjs --anotar` solo el nivel: `pasa-exigente` (≥ 4,3★ y ≥ 500), `pasa-amplio`
(≥ 4★ y ≥ 100), `no-pasa`, `cerrado` o `no-encontrado`. Así sirve cualquiera de los dos cortes en juego.

👤 **Corte por confirmar:** la sesión de River informó "El exigente (4,3)" (4,3★, 500, 10 años); acá el dueño había
pedido 4★/100 (2 años). Hasta que confirme, el relevamiento sigue pero no saca ni publica nada.

## 3. Estructura: pilar × sello × especialidad

Cada lugar tiene tres datos:

- **Pilar** (lo que el dueño nombró): Cafés · Bares · Pizzerías · Restaurantes.
- **Sello** (para el porteño que ya hizo lo clásico):
  - **Emblemático:** notables, históricos, los de siempre (lo que tenemos hoy).
  - **Joya de barrio:** el lugar que el barrio defiende, fuera del circuito turístico. Es el foco del porteño.
  - **Nueva escuela:** cocina de autor o propuesta moderna, con ≥ 2 años y el umbral de reseñas.
- **Especialidad** (subcategoría, una o dos por lugar). Cada especialidad con 5 lugares o más tiene su propia
  página `/lugares/tipo/...` (regla de páginas por tipo: nunca flacas).

### Especialidades propuestas

**Cafés**
- Cafés notables (ya existe)
- Café de especialidad (ya existe)
- Panaderías y cafés de masa madre
- Brunch y desayunos
- Confiterías y salones de té (medialunas, masas, tortas)
- Cafés con libros, arte o música

**Bares**
- Bares notables (ya existe)
- Coctelerías (ya existe)
- Cervecerías artesanales (ya existe)
- Vermuterías
- Bares de vino y vinotecas con copas
- Bares de tapas y picadas
- Terrazas y bares con vista (ya existe como tipo)

**Pizzerías**
- Pizza al molde / media masa porteña (las clásicas de hoy)
- Pizza a la piedra / al tacho
- Pizza napolitana (nueva ola)
- Pizza al corte y de barra
- Fainá, fugazzeta y especialidades porteñas (nota editorial dentro de las clásicas)

**Restaurantes**
- Parrillas (ya existe) — separar "de barrio" de las de Palermo/San Telmo
- Bodegones (ya existe)
- Cantinas italianas y pastas caseras
- Cocina de autor / nueva cocina argentina
- Cocinas de las colectividades: peruana, coreana (Flores), china y taiwanesa (Barrio Chino), armenia (Palermo),
  árabe y de Medio Oriente, judía/ídish (Villa Crespo y Once), boliviana y paraguaya (Liniers), japonesa y ramen,
  mexicana, venezolana
- Empanadas y cocina del norte
- Pescados y mariscos
- Sangucherías, milanesas y minutas
- Hamburgueserías
- Veggie y vegana
- Heladerías (ya existe)

## 4. Cómo se ve en el sitio

- `/lugares?tipo=comer` suma chips de pilar (Cafés · Bares · Pizzerías · Restaurantes) y un chip de sello
  ("Emblemáticos" · "Joyas de barrio" · "Nueva escuela").
- Cada especialidad con ≥ 5 lugares: página propia con intro, mapa, tabla comparativa (sin precios ni horarios) y
  preguntas frecuentes (SEO/GEO: "¿Dónde comer ramen en Buenos Aires?", "Vermuterías en Buenos Aires", "Pizza
  napolitana en Buenos Aires", "Comida coreana en Flores").
- Una guía madre en el blog: "Dónde comer en Buenos Aires si ya conocés los clásicos" (por barrio y por antojo).
- Armá tu salida y el decisor usan pilar + sello: a un porteño le propone primero "joya de barrio".

## 5. Cambios de datos (técnico)

En `src/places/places.ts`, campos opcionales nuevos solo para los de comer y beber:
- `sello?: 'emblematico' | 'barrio' | 'nueva-escuela'`
- `especialidad?: Especialidad[]`
- `umbral?: string` — fecha (AAAA-MM-DD) en que pasó ≥ 4,0 y ≥ 100 en Maps. Obligatorio para los nuevos;
  test que lo exige y lo vence a los 45 días.
Los `kind` actuales se mantienen (no se rompe nada); el pilar se deriva del `kind`.

## 6. Ritmo

- Umbral: tarea local diaria `gastronomia-umbral` (08:00, 30 por día, sin costo), del barrio con menos planes
  al de más (dueño, 08/12/2026). Ver `docs/AGENTES.md` → Gastronomía.
- Fase 1 (esta semana): campos nuevos + sello a los ~115 actuales + 40 lugares nuevos priorizando especialidades
  sin cobertura (vermuterías, napolitanas, colectividades, panaderías, cantinas).
- Fase 2: 10 por día hasta llegar a ~300 de comer y beber, siempre con el filtro de entrada.
- Meta de cobertura: cada especialidad con ≥ 5 lugares y cada zona (Centro, Palermo, Norte, Sur, Oeste) con
  joyas de barrio en los cuatro pilares.
