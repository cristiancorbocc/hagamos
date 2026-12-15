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

## Dónde aparece

Cierre de los videos (como hoy, con la acción del tema), el sitio (estados vacíos, 404, juegos), las bios y, más
adelante, avisos tipo Duolingo («Albus te encontró 3 planes para hoy»), solo cuando el dueño apruebe sumar avisos.

## Próximo paso

Con el visto bueno del dueño: hoja de modelo con las 8 poses y las expresiones, para aprobar antes de animarlo.
