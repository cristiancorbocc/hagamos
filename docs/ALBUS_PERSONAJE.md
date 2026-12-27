# Albus 2.0 — personaje (aprobado y en uso desde el 15/12/2026)

Dueño, 15/12/2026: «Está muy bien. Me gustaría que lo animarás con esa actitud. Reemplazalo». Reemplazó al Albus tierno en
los videos (`AlbusAnim.tsx`, con las acciones `gana` y `llega`) y en las 8 poses del sitio (`public/marca/albus/*.webp`,
mismos nombres; se regeneran con la composición `albus-pose` de `remotion/moldes`). Video de muestra: composición `albus-demo`.

Pedido del dueño (14/12/2026): «No un Albus tan tierno, quiero un Albus más canchero, más rebelde, más power, más
motivador, más inspirador… que va hacia adelante, que lucha, que busca siempre algo nuevo». Modelo de uso: el pájaro de
Duolingo (una mascota con personalidad propia que empuja a la gente). Vibra: la del comercial-manifiesto del 14/12.
Nada de «rock de los 90».

## Quién es

- **Un gato callejero de Buenos Aires.** Sigue siendo el mismo gato atigrado (la gente ya lo conoce), pero se crió en los
  techos de San Telmo y conoce la ciudad mejor que nadie. No tiene dueño: tiene ciudad.
- **Su misión:** sacarte del sillón. Como el pájaro de Duolingo con las lecciones, Albus no te deja quedarte en casa.
- **Rasgos:** canchero sin ser sobrador, independiente, curioso, rápido, con calle. Siempre un paso adelante y siempre
  probando algo nuevo. Te desafía, no te reta.

## Cómo se ve (cambios sobre el Albus actual)

| Hoy | Albus 2.0 |
|---|---|
| Ojos redondos, sonrisa tierna | Mirada de costado y media sonrisa de lado: «yo ya sé adónde vamos» |
| Collar con chapita | Pañuelo naranja de marca atado al cuello (#ff4a1c), suelto al viento |
| Sentado, quieto | Siempre en movimiento: caminando hacia adelante, en un techo, saltando, en bici o en skate |
| Orejas parejas | Una oreja con una muesca chiquita: veterano de los techos |
| Cola tranquila | Cola en alto, en signo de pregunta: curiosidad |

Mismos colores de marca (tinta, papel, naranja de acento y amarillo solo en etiquetas), trazo grueso y limpio, sin
sombras realistas. Sigue siendo dibujo vectorial propio en código (`albusDibujo.js`), nunca IA.

## No habla (dueño, 14/12/2026)

«No tiene que hablar. Igual que el pájaro de Duolingo. Quiero que tenga más actitud de la marca, un gato canchero como
cuando ganás en Duolingo.» Albus no tiene frases, globos de diálogo ni voz: todo lo dice con el cuerpo y la cara.
La referencia es el festejo de Duolingo cuando ganás: pose grande, exagerada, con energía, que se entiende sin texto.
Su actitud es la de la marca: canchera, segura, para adelante.

## Poses del set nuevo (hoja: `docs/albus-2-hoja.png`, dibujo: `remotion/moldes/src/albusCanchero.js`)

1. **Canchero:** brazos cruzados, mirada de costado, media sonrisa (la pose de marca).
2. **Ganaste:** salto con los dos puños arriba y sonrisa grande, como el festejo de Duolingo.
3. **Por acá:** te marca el camino con la pata.
4. **El plan:** te muestra el plan en el celular.
5. **¿Todavía en casa?:** una ceja levantada y un ojo bien abierto.
6. **Vamos:** un puño arriba.
7. **Escapada:** con mochila, señalando adelante.
8. **Salto:** en el aire, los dos puños arriba.

## Guía de uso (dueño, 15/12/2026: «dejar documentado el uso de Albus»)

Este documento manda sobre cualquier otra mención de Albus. Las skills y los playbooks remiten acá.

### Reglas que no se negocian

- **No habla.** Sin frases, globos, voz ni texto atribuido («Albus dice…»). Todo con la cara y el cuerpo.
- **Siempre Albus 2.0:** gato atigrado, pañuelo naranja (#ff4a1c), mirada de costado y media sonrisa. Nunca el Albus
  tierno ni Bondi (rechazado). Nunca IA, nunca otro estilo de dibujo, nunca deformarlo ni cambiarle los colores.
- **Solo se dibuja con `remotion/moldes/src/albusCanchero.js`** (función `albus2`). Una pose nueva se agrega ahí, se
  mira en la hoja (`albus-hoja`) y recién después se usa.
- **Decorativo y de detalle:** nunca es el protagonista de una pieza de agenda ni tapa contenido, botones, subtítulos o
  la web del cierre. Si no suma, no va.
- **Actitud de marca:** canchero, seguro, para adelante, motivador. Nunca reta, nunca da culpa, nunca triste ni
  llorando. La sorpresa es una ceja levantada, no miedo.
- **Excepción (dueño, 27/12/2026):** en el juego de check-ins se lo puede elegir como foto y sumarle los accesorios del juego.
- **Sin ropa ni accesorios de «rock de los 90»** (campera de cuero, guitarra, cadenas). Accesorios permitidos: pañuelo
  (siempre), mochila (escapadas), celular (el plan) y los objetos del tema del video.

### En los videos (`AlbusAnim.tsx`, componente `AlbusAccion`)

- **Dónde:** en la placa final o el cierre, de vez en cuando y solo si suma (dueño, 13/12). En los comerciales, al
  lado del logo.
- **Qué hace:** la acción sale del tema de la pieza (dueño, 13/12): tren → maneja la locomotora; escapada → valija;
  Michelin → ataja estrellas; llegá temprano → despertador; el plan → celular; música → baila; árboles o flores → sostiene una flor de jacarandá (`flor`, 16/12).
- **Acciones de actitud (15/12):** `gana` (festejo tipo Duolingo: se agacha, salta con los dos puños, cae y se cruza
  de brazos) para cierres de logro o «encontraste el plan»; `llega` (entra caminando, frena, se cruza de brazos,
  levanta la ceja y guiña) para cierres de marca o cuando no hay acción del tema.
- **Tamaño:** alrededor de un tercio del ancho; dentro de la zona segura (`scripts/social/zonas-seguras.json`), sin
  tocar los subtítulos ni la web.
- **Sonido:** ninguno propio (no maúlla ni habla); a lo sumo un efecto corto de la acción, debajo de la voz.

### En el sitio (`src/components/Albus.tsx`)

Dos fuentes, las dos con Albus 2.0 (15/12/2026): las **poses en imagen** (`public/marca/albus/*.webp`, `src/components/Albus.tsx`) y el **dibujo animado en código** (`src/albus/AlbusDibujo.tsx`), que usan el compañero que se asoma en el sitio (`Companero.tsx`) y el que reacciona en los juegos (`src/juegos/AlbusJuego.tsx`, Famoso por barrio). Si cambia el dibujo, se cambian las dos y se sube `VERSION` en `public/sw.js` para que nadie vea el viejo guardado.
Una sola cola, la del dibujo (dueño, 15/12/2026: «Albus tiene dos colas!»): nada le suma colas por fuera (la punta suelta `.ap-cola` era del Albus viejo). Lo controla `src/albus/una-cola.test.tsx`. **Un solo Albus a la vista** (dueño, 19/12/2026: «aparece con dos colas… no quiero que vuelva a pasar»): el que se asoma no sale si hay un Albus fijo (`img.albus`) en pantalla (`hayAlbusALaVista` en `src/albus/escenas.ts`); dos gatos encimados se leían como uno con dos colas.

- Siempre decorativo: `aria-hidden`, alt vacío, `pointer-events: none`, se apaga con `prefers-reduced-motion`.
- Chico (56 a 96 px) y solo en momentos sin contenido o de juego. Usos de hoy:

  | Pose | Dónde | Por qué |
  |---|---|---|
  | `festeja` | Juegos y Desafío diario, al acertar; resultado alto | El festejo tipo Duolingo |
  | `sorpresa` | Juegos al errar; página 404 | Ceja levantada, sin drama |
  | `guino` | Portada de Juegos; resultado bajo del Desafío | Complicidad |
  | `feliz` | Resultado medio del Desafío | Canchero, brazos cruzados |
  | `aburrido` | Agenda sin resultados | «¿Todavía en casa?» |
  | `duerme` | Guardadas vacía | Todavía no guardaste nada |
  | `saluda`, `senala` | Libres para estados vacíos o bienvenidas | Puño arriba / marca el camino |

- Huellitas (`Huellitas`): las de los estados vacíos de la Agenda; no son Albus dibujado.
- **Cambiar una pose:** se regenera con la composición `albus-pose` (400 px, fondo transparente) y se baja a WebP de
  200 px con el mismo nombre en `public/marca/albus/`. Mirarla con fondo claro y oscuro antes de subir.

### En redes, perfil y bios

- Puede ir en portadas o destacadas solo como detalle, nunca reemplazando al logo.
- Avisos tipo Duolingo («Albus te encontró 3 planes para hoy»): todavía no; necesitan aprobación del dueño.

