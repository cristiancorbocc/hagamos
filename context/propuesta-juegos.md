# Propuesta: sección "Juegos porteños" (07/12/2026)

Estado: **propuesta, espera "Aprobado" del dueño**. Sin código todavía. Pedido del dueño: una sección de juegos con
el tema del sitio para jugar gratis en la web. Es parte de la Fase 0 de `context/propuesta-cuentas-registro.md`:
todo sin cuenta.

## Para qué sirve (no es un adorno)

1. **Cada partida termina en una ficha real.** ¿Respondiste "Palacio Barolo"? Debajo aparece "Conocelo: visitas
   guiadas en Balvanera" con link a la ficha. El juego es una puerta a los 275 lugares y las 29 escapadas.
2. **Viralidad.** El resultado se comparte como texto con cuadraditos (🟩🟥) por WhatsApp e Instagram, sin
   spoilers, con el link. Cada partida compartida es una visita nueva (`compartir_whatsapp`).
3. **Hábito.** Un desafío del día, igual para todos, da un motivo para volver cada día sin mandar nada afuera
   (respeta la regla de no comunicaciones salientes).
4. **Días de lluvia y planes en casa.** Los juegos de grupo completan `/ideas/en-casa` y la portada los ofrece
   cuando el clima da lluvia.
5. **SEO.** Páginas indexables con "cómo se juega" y preguntas frecuentes, para búsquedas como trivia de Buenos Aires o
   juegos para jugar en casa con amigos (volumen a medir por el analista SEO; no lo afirmamos).

## Reglas que no se negocian

- **Verdad:** las preguntas salen **solo de datos verificados** del sitio (lugares con fuente, barrio, tipo, escapadas
  con km y minutos de OSRM). Nada de horarios ni precios. Nada inventado ni generado por IA. Si un dato cambia en
  la ficha, el juego cambia solo.
- **Fotos:** solo fotos **exactas** de Commons con su ©, nunca las "ilustrativas" (adivinar un lugar con una foto de
  referencia sería engañar). Nunca IA, Maps ni Unsplash.
- **Sin cuenta, sin datos personales:** rachas y récords en el navegador (`localStorage`), como Mi salida.
- **Juegos propios.** Mecánicas de género (trivia, verdadero o falso, más o menos), con nombre, diseño y contenido
  nuestros. Nunca copiar nombres, marcas ni diseños de juegos conocidos.
- **Accesible y en el celular primero:** todo con el pulgar, teclado, lector de pantalla (`aria-live`), claro y
  oscuro, el reloj siempre se puede apagar.
- Nunca la palabra "app".

## Los juegos

### Ola 1: solos y para compartir (datos que ya tenemos, sin servidor)

| Juego | Cómo se juega | Datos que usa | Por qué funciona |
|---|---|---|---|
| **El desafío del día** | 5 preguntas mixtas, iguales para todos ese día, una sola partida. Resultado en cuadraditos para compartir; racha de días seguidos | Mezcla de los otros juegos, elegidas por fecha (semilla del día) | El motivo para volver todos los días y el que más se comparte |
| **¿De qué barrio es?** | Te mostramos un lugar ("Bar El Federal") y 4 barrios. 10 rondas | 275 lugares en 61 barrios | Lo sabe jugar cualquiera; el porteño se pica |
| **¿Más cerca o más lejos?** | "¿San Antonio de Areco queda más cerca o más lejos de la Ciudad que Chascomús?". Seguís mientras aciertes | 29 escapadas con minutos en auto | Rápido, adictivo, y cada respuesta abre una escapada |
| **¿Qué es?** (verdadero o falso) | "El Palacio Barolo está inspirado en la Divina Comedia: ¿verdadero o falso?" | El "por qué" de cada ficha, que ya tiene fuente | Enseña sin aburrir; cada dato tiene su fuente a un toque |

### Ola 2: con foto y mapa

| Juego | Cómo se juega | Datos que usa |
|---|---|---|
| **Adiviná el lugar** | La foto arranca muy de cerca y se va abriendo; cuanto antes acertás, más puntos | Solo lugares con foto exacta de Commons (contarlos al construir; hoy hay galería en 85 fichas) |
| **¿Dónde queda?** | Te damos un lugar y lo marcás en el mapa de la Ciudad; puntos según la distancia | Coordenadas de los lugares + el mapa que ya existe |

### Ola 3: para jugar en grupo en casa (modo tele)

Un botón "Jugar en la tele": pantalla completa, letra grande, se maneja desde el celular o la compu conectada.

| Juego | Cómo se juega |
|---|---|
| **Trivia porteña en grupo** | Equipos, preguntas de las olas 1 y 2 en pantalla grande, puntaje por equipo |
| **Tutti frutti porteño** | El juego de siempre con categorías nuestras: barrio, bar notable, calle, comida porteña, tango. Letra al azar, reloj y planilla en pantalla |
| **¿Quién es más probable que…?** | Cartas para la mesa con situaciones porteñas ("…llegue tarde al asado", "…pida fernet") |
| **Mímica porteña** | Cartas con lugares, comidas y personajes de la ciudad para actuar sin hablar |

Los juegos de cartas son contenido curado por nosotros (listas fijas revisadas), no datos de la agenda.

### Más adelante (solo si las olas 1 a 3 funcionan)

- **Modo fiesta:** la tele muestra la pregunta y cada uno responde desde su celular. Necesita tiempo real (Durable
  Objects de Cloudflare, plan gratis). Es el único juego que pide servidor.
- **Juegos de temporada** con el calendario: "¿Cuánto sabés de las fiestas porteñas?" para feriados y fechas especiales.

## Cómo se ve la sección

- Ruta **`/juegos`** (en el menú como "Juegos"), con una tarjeta por juego: nombre, "1 minuto" o "10 minutos", "solo"
  o "en grupo". Arriba de todo, el desafío del día.
- Cada juego tiene su página (`/juegos/de-que-barrio-es`, etc.) con: el juego arriba, abajo "Cómo se juega",
  preguntas frecuentes y links a las fichas que aparecieron.
- Al terminar: puntaje, "Compartir resultado", "Jugar otra vez" y **3 lugares de la partida para conocer**.
- Desde `/ideas/en-casa`, desde la portada cuando llueve y desde las fichas ("¿Sabías de qué barrio es? Jugá").

## Cómo se arma (técnica, costo $0)

- Las preguntas se generan **en cada build** desde `src/places/`, `src/escapadas/` y las coordenadas, y se guardan en
  un archivo liviano que se baja **solo al entrar a un juego** (no pesa en el resto del sitio).
- El desafío del día se elige en el navegador con la fecha de Buenos Aires como semilla: todos ven lo mismo y no
  hace falta servidor. El prerender sigue igual: la página está armada y el juego se activa al cargar.
- Sin dependencias nuevas. Rachas y récords en `localStorage` (`hagamos:juegos`).
- Analytics sin datos personales: `juego_inicio`, `juego_fin` (juego, puntaje), `juego_compartir`, `juego_a_ficha`.
- Tests: que toda pregunta tenga una sola respuesta correcta, que las opciones no se repitan, que ninguna use una
  foto ilustrativa y que cada respuesta tenga ficha con fuente.

## Orden recomendado y medida de éxito

1. **Primera entrega:** `/juegos` + **El desafío del día** + **¿De qué barrio es?** + **¿Más cerca o más lejos?**
   (todo con datos que ya tenemos).
2. Si en 3 semanas **≥ 10 % de quienes juegan comparten** o **≥ 20 % pasa a una ficha**: ola 2 (foto y mapa).
3. Con la ola 3 se suma el modo tele y se conecta con la lluvia en la portada.
4. Redes: el desafío del día puede ser una pieza fija ("¿De qué barrio es este bar?") que manda al juego.

## Qué necesita el dueño

- "Aprobado" para la primera entrega (no pide plata, cuentas ni permisos).
- Opcional: ideas de categorías o cartas porteñas propias para Tutti frutti y "¿Quién es más probable?".
