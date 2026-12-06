# Protocolo de curaduría en 4 capas (dueño, 06/12/2026)

Lo cumplen `curador-agenda` y `curador-escapadas` en **cada corrida, en este orden**. Objetivo: encontrar lo que nadie
más encuentra, en toda la Ciudad y a 4 horas o menos, sin publicar nada que no sea verdad.

## Capa 1 — Barrido de fuentes semilla
- Recorrer las fuentes de `content/fuentes-curaduria.json` de tu área (agenda: todas menos `escapadas`; escapadas: la
  categoría `escapadas` y `ferias-aire-libre` del conurbano). Prioridad: lo de esta semana y este finde.
- Saltear las de `estado: "bloquea"` como verificación (sirven solo para ubicar). Si una URL cambió o se cayó,
  corregirla en el JSON con la fecha en `revisado` y anotarlo en la bitácora.

## Capa 2 — Barrios rotativos (Ciudad)
- Búsquedas por barrio fuera de Palermo y el Centro, con **mes y año actuales** en la consulta
  ("qué hacer en Boedo diciembre 2026"). Rueda fija de 10, tres por día, siguiendo desde donde quedó la bitácora:
  Chacarita, Villa Crespo, Colegiales, San Telmo, Almagro, Boedo, Caballito, Belgrano, Saavedra, Parque Patricios.
- Sumar siempre el barrio con menos actividades vigentes en el conteo de cobertura, aunque no esté en la rueda.

## Capa 3 — Nicho y novedades
- Ciclos temporales, pop-ups, muestras que abren esta semana, talleres de un día, clases abiertas, ferias de diseño,
  catas, peñas, cine al aire libre y **planes gratis del finde**.

## Capa 4 — Escapadas a 4 horas o menos (validación OSRM)
- Fiestas regionales y gastronómicas, estancias, lagunas, pueblos rurales, circuitos históricos o de naturaleza.
- **Antes de aprobar**: `node scripts/escapada-ruta.mjs "Lugar, Provincia"` (Nominatim + OSRM desde el Obelisco).
  Más de 240 minutos en auto → **descartada**, sin excepciones. Si no hay ruta, no entra hoy.
- Bandas: **Para el día** (menos de 2 h, ida y vuelta) y **Para el finde** (de 2 a 4 h). En `escapadas.ts`:
  menos de 120 min → `duracion` incluye `'dia'`; de 120 a 240 → `'finde'` (y `'finde-largo'` si corresponde).
- Tren o micro: OSRM solo calcula auto. El tiempo en tren/micro sale del horario oficial de la empresa (Trenes
  Argentinos o la empresa de micros) y va en `llegar` solo si se pudo abrir esa fuente.
- Validado con OSRM el 06/12/2026: **Tandil (264 min) y Mar de Ajó (257 min) quedan afuera**; San Clemente del Tuyú
  (234 min), Colón, Entre Ríos (227) y Gualeguaychú (168) entran como "finde".

## Cuota editorial 40 / 40 / 20 (por tanda)
| Parte | Qué | Ejemplo en una tanda de 20 |
|---|---|---|
| 40 % | Agenda puntual de esta semana (con fecha) | 8 |
| 40 % | Lugares o experiencias permanentes de alto valor (ferias, reservas, museos, ciclos fijos, escapadas) | 8 |
| 20 % | Hallazgos fuera del radar (barrios poco cubiertos, pueblos poco conocidos a 4 h o menos) | 4 |

Se informa en la bitácora como "40/40/20: 8/8/4". Si una parte no se llena con material verificado, queda corta: nunca
se rellena con algo dudoso.

## Filtro anti-alucinación
Regla del dueño (06/12/2026): "no quiero descartar ninguna actividad o plan disponible". Lo único innegociable es
que exista y siga disponible según una fuente abierta hoy (punto 1) y, en la agenda, que tenga hora de inicio (dueño,
06/12 noche). El resto de los puntos 2 y 3 se completa siempre que la fuente lo dé; si no, el plan entra igual
("confirmá en la fuente") y el Quality Gate lo deja con un aviso. En el sitio, lo no re-verificado en 14 días se sigue
viendo con "Confirmá fecha y horario en la fuente" hasta que termine.
1. **URL fuente verificada**: abierta con WebFetch/curl hoy, y que diga lo que escribimos. Que responda 200 no
   alcanza: hay dominios oficiales vencidos que hoy muestran spam (el 06/12 pasó con `elculturalsanmartin.org`,
   `gualeguaychuturismo.com` y `usinadelarte.org`). Leer el texto y confirmar que habla del lugar.
2. **Ubicación exacta**: sala y dirección (agenda) o coordenadas Nominatim (escapadas), y tiempo de viaje real por OSRM
   para todo lo que esté fuera de la Ciudad.
3. **Días y horarios concretos** tal como los publica la fuente (para escapadas permanentes: días de apertura del
   atractivo principal, si la fuente los da; si no los da, se dice "consultá en la fuente"). Lo mismo en la agenda.
Costo: **no es requisito** (dueño, 06/12/2026: "no me interesan los costos"). Si la fuente dice gratis o entrada
libre, se marca `free: true` / GRATIS; si no, no se busca ni se anota el precio. El Quality Gate tampoco lo pide (dueño,
06/12: "si no sabemos si el plan es gratis o pago, no importa"); lo que siempre controla es que esté abierto y no vencido.
Si la fuente trae el costo, mejor: `free: true` si es gratis y `pago: true` si cobra entrada (sin monto).

## Qué descarta el Quality Gate y qué no (dueño, 06/12/2026)
- **Descarta:** lo que ya terminó, lo repetido, la fuente que ya no existe (404/410 o dominio caído), datos rotos
  (fechas inválidas), plan sin hora de inicio (dueño, 06/12 noche) y escapadas a más de 4 h reales.
- **Publica igual, con aviso en la corrida diaria:** dirección sin altura, barrio no oficial, verificación
  de más de 14 días, fuente que bloquea robots, km o minutos mal declarados. El curador lo completa en la próxima
  corrida; nunca se borra por eso.

## Deduplicación
Antes de sumar, buscar el nombre y el lugar en: `content/events.json`, `content/curated-events.json`,
`src/places/places.ts` y `src/escapadas/escapadas.ts` (`grep -i`). Si ya está, no se suma: a lo sumo se re-verifica.
`content/events.json` sigue siendo solo del importador: los curadores escriben en `curated-events.json` y `escapadas.ts`.
