# Juegos porteños: reglas, pantallas y puntaje (borrador para aprobar, 07/12/2026; ajustes del dueño 08/12)

Complementa `context/propuesta-juegos.md` (el por qué, la técnica y el impacto). Acá está el **cómo se juega**:
reglas, pantallas y la cuenta de puntos de cada juego. Sin código todavía.

Supuestos de todos los juegos: 2 a 4 equipos; partidas de 20 minutos o más (dueño, 09/12/2026: "un mínimo de 20' me gustaría ya que son
varias rondas"; antes se apuntaba a 40; el armado muestra la duración estimada); se juega con **un
solo aparato** (la tele o la compu para todos, o un celular que se pasa de mano); el modo con un celular por equipo
llega después y no cambia las reglas, solo quién toca los botones.

---

## Parte A. Lo común a los 4 juegos

### A.1 Pantallas comunes

| # | Pantalla | Qué tiene | Notas |
|---|---|---|---|
| C1 | **Portada del juego** (`/juegos/<juego>`, indexable) | Nombre, una frase, "45 min · 2 a 4 equipos · gratis", botón **Jugar**, reglas en texto, preguntas frecuentes | Se lee en 10 s |
| C2 | **Armar la partida** (dueño, 08/12) | 1) **Equipos:** 2 a 4, cada uno con **nombre** (sugerido y editable) y **color** (8 colores de marca, cada uno con su forma ● ▲ ■ ◆ para daltónicos; dos equipos no pueden tener el mismo). 2) **Cuántas preguntas por equipo en cada ronda:** 2, 3 o 4 (Famoso por barrio; los otros juegos eligen cartas, letras o desafíos). 3) **Tiempo para responder:** 30 s, **60 s (recomendado)** o 90 s. 4) **Duración estimada** que se actualiza al cambiar cualquier opción. Sonido y modo tele. Botón **Seguir** | Con los valores por defecto (2 equipos, 3 preguntas, 60 s) se arranca en menos de 30 s. Si la combinación dura menos de 40 min, aviso amable con un toque para subir preguntas |
| C2b | **Antes de empezar** (obligatoria, dueño 08/12) | Resumen de lo elegido y un recuadro bien visible: **"La pausa es solo entre rondas. Durante una ronda el reloj no se detiene. Entre ronda y ronda pueden parar todo lo que quieran y corregir los puntos."** y otro igual de visible: **"Celulares guardados: no se pueden usar para nada durante la partida, ni para buscar una foto. El equipo que lo use pierde esa pregunta."** Botón **Entendido, empezamos** | No se puede saltear: es el acuerdo de la mesa antes de jugar. Se lee en 10 s |
| C3 | **Reglas en 3 pasos** | 3 tarjetas ilustradas con un ejemplo cada una; **Saltear** siempre visible | Las reglas completas quedan en el menú durante la partida |
| C4 | **Inicio de ronda** | Número y nombre de la ronda, la mecánica en una línea, cuántos puntos vale, botón **Empezar ronda** | Ningún reloj corre sin tocar "Empezar" |
| C5 | **Pantalla de juego** | La propia de cada juego (Parte B) | Barra de marcador fija arriba |
| C6 | **Resultado** | Respuesta correcta, puntos que entran con animación al equipo, aviso "Deshacer" de 5 s, el dato que suma algo ("Nació en Boedo") con link al barrio | El link abre en una pestaña nueva para no cortar la partida |
| C7 | **Marcador entre rondas = la pausa** | Posiciones, cuánto sumó cada equipo en la ronda, flechas de subida o bajada, un dato de la ronda, botón **Editar puntos** y botón **Seguimos** | Es la única pausa del juego y aparece después de **cada** ronda (también antes del final y del desempate). Sin límite de tiempo: nada arranca sin tocar "Seguimos" |
| C8 | **Historial y correcciones** | Panel que se desliza desde el marcador: todas las jugadas, editar, deshacer, ajuste manual | Ver A.3 |
| C9 | **Menú** (☰) | Reglas, sonido, pantalla completa, terminar partida (se mantiene presionado) | **No pausa** (dueño, 08/12): durante la ronda el reloj sigue. El tiempo para responder queda fijo toda la partida, igual para todos |
| C10 | **Desempate** | Pregunta de cercanía propia de cada juego, solo para los equipos empatados en el primer puesto | Automático al terminar si hay empate |
| C11 | **Final** | Podio animado (sin animación si el sistema pide movimiento reducido), estadísticas, tarjeta para compartir, lugares o barrios que aparecieron, **Jugar otra vez** y **Llevalo a un plan** | La tarjeta no tiene nombres de equipo salvo que el grupo quiera |
| C12 | **Retomar** | "¿Seguimos la partida? Los del Sur 84 · Las de Boedo 77 · Ronda 4 de 6" con **Seguir** y **Empezar otra** | La partida se guarda en el navegador en cada jugada y vence a las 12 h |

### A.2 Barra de marcador (siempre visible)

```
┌──────────────────────────────────────────────────────────────┐
│ ● Los del Sur 84   ▲ Las de Boedo 77   ■ Los Primos 62   ☰  │
│ Ronda 3 de 6 · ¿Quién nació primero?            ⏱ 0:42      │
└──────────────────────────────────────────────────────────────┘
```

El equipo de turno se resalta (borde grueso + "Les toca"). Tocar el marcador abre el historial.

### A.3 Cómo se suman y se corrigen los puntos (el motor)

- **El historial es la verdad.** Cada vez que algo da o quita puntos se guarda una jugada:
  `Ronda 3 · Pregunta 7 · Los del Sur · +6 · "año a 2 de distancia"`. El marcador es siempre la suma del historial.
- **Quien juega nunca hace cuentas.** El anfitrión toca lo que pasó ("eligieron Boedo", "acertó", "1987") y el juego
  calcula los puntos con las reglas de cada juego.
- **Deshacer:** después de cada jugada aparece "Deshacer: +6 Los del Sur" durante 5 s. Fuera de ese tiempo, el
  botón Deshacer del historial saca la última jugada (pide confirmar).
- **Editar:** se toca cualquier línea del historial y se cambia el equipo, la respuesta dada o los puntos. El juego
  recalcula y la línea queda marcada "corregida". Si la corrección cambia el resultado de una cadena o de una apuesta,
  el juego recalcula también lo que dependía de ella.
- **Editar puntos en cada pausa:** en el marcador entre rondas, después de **cada** ronda, −5 −1 +1 +5 por equipo (ver Famoso por barrio, "Editar los puntos en cada pausa"; igual en los 4 juegos).
- **Ajuste manual:** "± puntos" con motivo elegido ("falta", "regalo", "error del anfitrión", otro). Queda marcado "ajuste".
- **Nada se borra en silencio:** lo corregido se ve tachado con lo nuevo al lado. Al final, el resumen dice
  "2 correcciones en la partida".
- **Puntos negativos:** solo existen en la apuesta final de Famoso por barrio. Ningún equipo puede quedar con
  menos de 0 en el marcador.

### A.4 Duración: piso de 20 minutos (dueño, 09/12/2026; antes 40)

Desde el 09/12 el armado arranca con 2 preguntas por equipo (≈31 min con 2 equipos), ya no empuja a 40 y ninguna
combinación baja de 20 (`MINUTOS_MINIMOS` en `famosoPorBarrio.ts`, lo cuida `famosoPorBarrio.exhaustivo.test.ts`).
Se acorta con menos preguntas por ronda, nunca sacando rondas. Lo que sigue es el diseño del 08/12, como antecedente.

La mesa elige cuántas preguntas tiene cada equipo por ronda (dueño, 08/12: "mantené las mismas preguntas por
equipo"): **todos los equipos juegan la misma cantidad**, sean 2, 3 o 4 equipos. Por eso la duración cambia con la
cantidad de equipos, y el armado la muestra antes de empezar (tabla en Famoso por barrio). Si queda en menos de 40
minutos, el juego lo avisa y propone subir una pregunta, pero deja jugar igual. Antes de lanzar, una simulación
juega cientos de partidas con tiempos realistas y ajusta las estimaciones.

---

### A.5 Prueba real cronometrada con dos mesas (aprobada por el dueño el 09/12/2026; JUE-06)

Dos partidas reales con familia o amigos, en una sola pantalla: **2×3** (2 equipos, 3 preguntas por equipo) y
**3×3**, las dos a 60 s. Desde el 09/12 la partida anota sola cuándo arranca cada ronda y cuándo termina: la pantalla
final dice "Duró N minutos. Por ronda: …" y el evento `fin` manda `minutos`. Alcanza con una captura del final.

| Mesa | Personas | Estimado (`duracionEstimada`) | Real | Por ronda (1 a 6) | Diferencia |
|---|---|---|---|---|---|
| 2×3 a 60 s | | 42 min | | | |
| 3×3 a 60 s | | 53 min | | | |

Si la diferencia pasa del 15 %, se recalibra la fórmula con test (`famosoPorBarrio.exhaustivo.test.ts`).

### A.6 Desafío del día (`/juegos/desafio`, segundo formato, 09/12/2026)

De a uno, 5 preguntas iguales para todos según la fecha de Buenos Aires (cambian a las 0 h). Un famoso por pregunta,
en una rotación fija de 5 por día: con 146 famosos no se repite ninguno en 29 días. Desde el 15/12/2026 (dueño: "es
monótono… que sean más creativas, ese estilo de Famoso por barrio") hay 7 clases de pregunta y cada día salen 5
distintas: ¿Quién soy? (barrio y año + 2 hitos; las otras opciones nacieron otro año), Momento de película (¿cuál de
estos hitos es de X?; los ajenos son de otra disciplina y no lo nombran), Línea de tiempo (quién nació primero o el más
joven, 2 años de diferencia mínima), El intruso del barrio, Vecinos famosos (solo famosos con barrio verificado), ¿De
qué barrio es? y ¿En qué década? Todo sale de `famosos.ts` y `hitos.ts`. Compartir: imagen 1080×1920 para historias
con Albus (`src/juegos/desafioImagen.ts`, sin respuestas), WhatsApp, Facebook, Threads, Telegram, X y copiar. Albus
(`AlbusJuego`) se asoma en cada pregunta y al final señala la imagen con "¡Compartilo!". Racha diaria con 1 día de gracia por semana, guardada
en el navegador. El resultado se comparte sin las respuestas y el final lleva a "Hoy en <barrio>" (un barrio con
página propia, el de un famoso del día si hay). Sin sonido ni música. Código: `src/juegos/desafio.ts` y
`src/pages/DesafioPage.tsx`; su trozo pesa 8 kB o menos (`check-size.mjs`).

## Versión escondida de Famoso por barrio (programada el 08/12/2026)

Pedido del dueño (08/12): "desarrollá el juego en una pestaña Juegos con una sola opción, escondida hasta que lo
lancemos". Está en `/juegos` y `/juegos/famoso-por-barrio`: sin links desde el sitio, `noindex`, fuera del sitemap y
de llms.txt. Código: `src/juegos/` (datos y motor, con tests) y `src/pages/FamosoPorBarrioPage.tsx`.

**Cómo juega el anfitrión para que sea justo para todos** (lo que muestra el video explicativo):

1. **El juego sortea** todas las preguntas al empezar; el anfitrión no elige famosos ni orden. **Cambia partida tras
   partida** (dueño, 08/12/2026): el navegador recuerda qué famosos ya salieron y el sorteo usa primero los que nunca
   salieron; recién cuando se agotan los 147 vuelven los que salieron hace más tiempo. Las pistas de "¿Quién soy?" y
   de la final también se sortean cada vez.
2. **Mismas reglas para todos:** misma cantidad de preguntas por equipo, mismo reloj, el turno rota solo.
3. **El anfitrión no necesita saber las respuestas:** lee en voz alta y toca lo que dijo el equipo (el barrio, el
   famoso, el año que anotaron). El juego decide si está bien y suma. En "¿Quién soy?" **nadie dice nombres en voz
   alta ni el anfitrión escribe nada**: los equipos escriben en papel y el anfitrión solo marca en qué pista dio vuelta
   el papel cada equipo; al final aparece el famoso y marca quién lo escribió (dueño, 08/12/2026).
4. **Papeles en las rondas de todos a la vez:** el año y la respuesta final se anotan en papel antes de verlos en
   pantalla; las **apuestas van en papel boca abajo** y, a la cuenta de 3 que hace la pantalla, **se dan vuelta todas
   juntas** para que nadie especule con la apuesta del otro (dueño, 08/12/2026).
5. **Una sola pantalla a la vista de todos.** Antes de tocar Siguiente se puede "Corregir lo que tocó el anfitrión".
   En la pausa: **Editar puntos** (−5 −1 +1 +5 con motivo) y **Anular** una jugada; todo queda en el historial,
   tachado, nunca se borra. El final dice cuántas correcciones hubo.
6. **Falta: usó el celular** en cada pregunta: esa pregunta vale 0 para ese equipo y queda anotado.
7. **Pausa solo entre rondas** y celulares guardados, avisado en "Antes de empezar".

**Diferencias con el borrador de arriba (decididas al programar):**

- Corrección: "Corregir" antes de Siguiente + Editar puntos y Anular en la pausa (en lugar de editar cualquier
  jugada en cualquier momento): así nadie cambia puntos durante la ronda.
- Ningún famoso se repite como **protagonista** (rondas 1, 2, 4, 6 y desempate). En "¿Quién nació primero?" y "Del
  mismo barrio" pueden volver a aparecer, porque no alcanzan para partidas largas de 4 equipos.
- Rondas de barrio: en la versión escondida usan los 64 barrios con fuente (16 con dos fuentes) y muestran la fuente
  al responder. **Antes del lanzamiento oficial** el curador completa la segunda fuente de los 48 que tienen una.
- Desempate: hasta 3 preguntas de año; si siguen iguales, comparten el primer puesto.
- Si la partida se corta con una pregunta en pantalla, al volver se anula y el mismo equipo recibe otra.

## Parte B. Los 4 juegos

## 1. Famoso por barrio (≈ 30 a 80 min según equipos y preguntas; recomendado ≈ 42 a 63 min)

**De qué se trata:** 150 famosos muy conocidos nacidos en la Ciudad y su barrio porteño. Todos conocen al famoso; se juega a descubrir de
qué barrio es, cuándo nació y quién es por pistas.

### Rondas

| Ronda | Cómo se juega | Quién responde |
|---|---|---|
| 1. ¿De qué barrio es? | Nombre del famoso (y su retrato, ver `context/famosos-150.md`), 4 barrios | Por turno |
| 2. ¿En qué año nació? | Cada equipo anota un año; después, bonus del mes | Todos a la vez |
| 3. ¿Quién nació primero? | Dos famosos; cadena hasta plantarse o errar | Por turno |
| 4. ¿Quién soy? | Pistas de a una; cada equipo escribe el nombre en papel cuando se anima | Todos a la vez |
| 5. Del mismo barrio | 4 famosos: ¿cuál no es del mismo barrio? | Por turno |
| 6. Final con apuestas | Apuesta secreta y una última pregunta | Todos a la vez |

### Armar la partida (dueño, 08/12)

Antes de empezar, la mesa elige tres cosas y el juego muestra la duración estimada:

1. **Equipos:** 2 a 4, con nombre y color.
2. **Preguntas por equipo en cada ronda: 2, 3 o 4** (recomendado: 3). Es **la misma cantidad para todos los
   equipos**, sin importar cuántos sean.
3. **Tiempo para responder: 30 s, 60 s o 90 s** (recomendado: **60 s**). Queda fijo toda la partida.

Qué significa "preguntas por equipo" en cada ronda (P = 2, 3 o 4):

| Ronda | Cómo se reparte |
|---|---|
| 1. ¿De qué barrio es? (por turno) | **P preguntas por equipo** |
| 2. ¿En qué año nació? (todos a la vez) | **P famosos**: todos los equipos juegan cada uno |
| 3. ¿Quién nació primero? (por turno) | **tantas cadenas por equipo como preguntas elegidas** (2, 3 o 4; dueño, 11/12/2026); cada cadena tiene hasta 8 pares |
| 4. ¿Quién soy? (todos a la vez) | **2 × P famosos** (4, 6 u 8): todos juegan cada uno |
| 5. Del mismo barrio (por turno) | **P preguntas por equipo** |
| 6. Final con apuestas (todos) | 1 pregunta |

**Duración estimada con 60 s** (minutos, incluye explicaciones, resultados y el marcador entre rondas; sin contar
las pausas que la mesa se tome):

| Preguntas por equipo | 2 equipos | 3 equipos | 4 equipos |
|---|---|---|---|
| **2 (recomendado desde el 09/12)** | **≈ 31** | **≈ 38** | **≈ 45** |
| 3 | ≈ 42 | ≈ 53 | ≈ 63 |
| 4 | ≈ 54 | ≈ 67 | ≈ 81 |

- ~~⚠ = menos de 40 minutos: el armado lo avisa~~ (sacado el 09/12/2026: el piso es 20 y ninguna combinación baja de ahí).
- Con **30 s** la partida dura cerca de un 15 % menos; con **90 s**, cerca de un 15 % más. La estimación se recalcula
  al cambiar cualquier opción.
- En las rondas "todos a la vez" no hay turnos: todos los equipos juegan cada pregunta.
- Ningún famoso se repite en la misma partida. Las rondas de barrio (1 y 5) usan solo famosos con barrio verificado
  con 2 fuentes (`context/famosos-150.md`).

### Tiempo para responder (dueño, 07/12 y 08/12)

| Opción | Rondas por turno (1, 3, 5) | Ronda 2 (anotar el año) | Ronda 4 (cada pista nueva) |
|---|---|---|---|
| **30 s** (ágil) | 30 s por pregunta | 30 s | una pista cada 10 s |
| **60 s** (recomendado) | 60 s | 60 s | una pista cada 15 s |
| **90 s** (tranquilo) | 90 s | 90 s | una pista cada 20 s |

En la ronda 3 (cadena) el reloj corre por cada par de famosos. Faltando 10 s, el reloj cambia de color y suena un
aviso suave. No hay "sin reloj" ni "+15 s": el tiempo es igual para todos de principio a fin.

### Pausas: solo entre rondas (dueño, 08/12)

- **La única pausa es entre rondas.** Al terminar cada ronda el juego se detiene solo en el marcador y espera
  **Seguimos**, sin límite de tiempo (para ir al baño, servir algo, discutir el marcador o corregir puntos).
- **Durante una ronda no hay pausa:** no hay botón ⏸ y el reloj no se detiene. Así nadie para el juego para pensar
  de más y ningún equipo tiene ventaja.
- **Se avisa antes de empezar:** la pantalla "Antes de empezar" (C2b) lo dice con todas las letras y la mesa toca
  "Entendido, empezamos". Las reglas del menú lo repiten.
- **Si se corta** (se apaga la pantalla, se cierra la pestaña, se corta la luz): la pregunta en curso se anula sin
  puntos y, al volver, el mismo equipo recibe otra pregunta nueva. La partida sigue donde estaba.

### Celulares: prohibidos durante la partida (dueño, 08/12)

- **No se puede usar el celular para nada**: ni para buscar el dato, ni la foto, ni "para ver una cosa". Se juega
  con lo que cada uno sabe.
- Se dice en la pantalla "Antes de empezar" y se repite en las reglas del menú.
- Si un equipo lo usa, el anfitrión toca **Falta** (o la quita en la pausa con Editar puntos): esa pregunta vale 0
  para ese equipo y queda anotado en el historial con el motivo "usó el celular".
- Por eso el juego no tiene modo "un celular por equipo" en esta versión: todo pasa en una sola pantalla que ve
  toda la mesa.

### Editar los puntos en cada pausa (dueño, 07/12 y 08/12)

En el marcador de **cada** pausa entre rondas hay un botón **Editar puntos**:

- Cada equipo con su total y botones **−5 −1 +1 +5** (y la opción de escribir el número).
- Motivo opcional (falta, regalo, error del anfitrión).
- Se guarda como "ajuste entre rondas" en el historial, a la vista de todos, y se puede deshacer.
- También se puede abrir el historial completo y corregir una jugada puntual de la ronda que terminó.
- Está en todas las pausas, incluida la que viene antes del final con apuestas y antes del desempate.

### Reglas y puntos por ronda

**Ronda 1 · ¿De qué barrio es?** (la pregunta dice el vínculo verificado de la ficha: "nació", "se crió" o "vivió")
| Qué pasa | Puntos |
|---|---|
| El equipo de turno acierta | **+10** |
| Falla: rebota al siguiente equipo, que elige entre las 3 que quedan y acierta | **+5** al que rebota |
| Nadie acierta | 0, se muestra la respuesta |
| Comodín "50 y 50" (1 por partida): quedan 2 opciones | acierto **+10** igual |

**Ronda 2 · ¿En qué año nació?** Cada equipo anota un año en un papel; el anfitrión los carga con un teclado numérico.
Tiene el **doble de preguntas** que las otras rondas (dueño, 10/12/2026).
| Distancia al año real | Puntos |
|---|---|
| Exacto | **+10** |
| 1 o 2 años | **+6** |
| 3 a 5 años | **+3** |
| Más de 5 | 0 |
| El más cercano de todos (si nadie lo clavó; **solo con 3 o más equipos**: mano a mano siempre hay uno, dueño 10/12/2026) | **+2** extra |
| **Bonus del mes** (después de revelar el año, cada equipo dice un mes; el anfitrión toca a los que acertaron) | **+5** |

**Ronda 3 · ¿Quién nació primero?** El equipo de turno ve dos famosos y elige cuál nació antes. **El que nació primero
se queda** (marcado "Sigue en juego") y desafía a uno nuevo, que a veces es más grande y a veces más chico, con 3 a 25
años de diferencia si se puede (dueño, 10/12/2026: "mantener el famoso que acertó, no involucrar a dos nuevos"). Mientras sigue la cadena **no se muestran los años**: solo "X nació antes y se queda"; los años
aparecen recién cuando la cadena termina (dueño, 11/12/2026: si no, el que se queda llega con el año a la vista).
| Qué pasa | Puntos |
|---|---|
| Cada acierto suma a la cadena del turno | **+2** a la cadena (tope 8 aciertos = 16) |
| **Me planto**: el equipo se lleva la cadena | la cadena entra al marcador |
| Falla antes de plantarse | pierde la cadena de ese turno (0) |
| Llega al tope de 8 | **+4** extra |

**Ronda 4 · ¿Quién soy?** (en papel, todos a la vez; dueño, 08/12/2026) Aparecen hasta 5 pistas de a una, de la más
difícil a la más fácil, cada una con su reloj. **Pista 1: barrio y año de nacimiento** (solo entran famosos con barrio verificado: "todos son de Buenos Aires, no es
pista", dueño 11/12/2026). Pistas 2 a 5: **hitos** de su
vida y su obra (obras, canciones, títulos, eventos), de lo menos obvio a lo más obvio: 2 de la mitad difícil y 2 de la
fácil de sus 4 a 6 hitos (`src/juegos/hitos.ts`, Wikipedia, 10/12/2026), sorteados en cada partida. Sin mes, iniciales,
década ni "lo mío es…", y sin pistas redundantes (dueño, 10/12/2026: "muy vago, muy superficial"). El equipo que se anima escribe el nombre, anota el número
de pista y da vuelta el papel: ya no lo cambia. El anfitrión toca ese equipo (queda "✓ pista 2"). Cuando se acaba el
reloj, lápices abajo y sale la pista siguiente para los que no escribieron. Después de la pista 5, o cuando escribieron
todos, aparece el famoso, se dan vuelta los papeles y el anfitrión marca quién lo escribió. Vale el apellido o el
nombre artístico si se entiende quién es; si hay duda, decide el resto de la mesa. Nadie dice nombres en voz alta.
| Escribió en la pista | Puntos |
|---|---|
| 1 pista | **+10** |
| 2 pistas | **+8** |
| 3 pistas | **+6** |
| 4 pistas | **+4** |
| 5 pistas | **+2** |
| Nombre equivocado o no escribió | 0 |

Sin comodín "Segunda oportunidad": con papel no hace falta (se sacó el 08/12/2026).

**Ronda 5 · Del mismo barrio** Cuatro famosos: tres son del mismo barrio y uno no.
| Qué pasa | Puntos |
|---|---|
| El equipo de turno encuentra al intruso | **+10** |
| Además dice de qué barrio son los otros tres | **+3** |
| Falla: rebote al siguiente con las 3 opciones que quedan | **+5** |

**Ronda 6 · Final con apuestas**
- Cada equipo apuesta **como máximo los puntos que ganó hasta ese momento** (con 0 puntos no apuesta; dueño,
  08/12/2026). La apuesta se anota en papel boca abajo; cuando están todos, la pantalla cuenta **3, 2, 1** y todos dan
  vuelta el papel **a la vez**, así nadie apuesta mirando al otro. El anfitrión las carga (el sitio no deja pasar una
  apuesta mayor que los puntos del equipo) y recién ahí sale la pregunta.
- Pregunta final: un "¿Quién soy?" con 3 pistas juntas, todos responden en papel. Barrio y año + dos hitos de la
  mitad fácil, el último siempre el más obvio (con todo en juego tiene que poder acertarse).
- Acierta: **+ apuesta**. Falla: **− apuesta** (sin bajar de 0).

**Desempate:** "¿En qué año nació…?": el más cercano gana.

### Pantallas propias

```
R1 · ¿De qué barrio es?                       R2 · ¿En qué año nació?
┌───────────────────────────────┐            ┌───────────────────────────────┐
│ [ foto ]  NOMBRE DEL FAMOSO   │            │ [ foto ]  NOMBRE DEL FAMOSO   │
│ ¿En qué barrio se crió?       │            │ ● Los del Sur      [ 1 9 _ _ ]│
│ ┌──────────┐ ┌──────────┐     │            │ ▲ Las de Boedo     [ 1 9 _ _ ]│
│ │ Boedo    │ │ Caballito│     │            │ ■ Los Primos       [ 1 9 _ _ ]│
│ ├──────────┤ ├──────────┤     │            │        [ Ver el año real ]    │
│ │ Palermo  │ │ La Boca  │     │            └───────────────────────────────┘
│ └──────────┘ └──────────┘     │            Revelación: línea de tiempo con el año real
│ Les toca: ● Los del Sur  ⏱ 20 │            y la marca de cada equipo; puntos que entran.
└───────────────────────────────┘
```

- R1: al responder, el mapa de la Ciudad ilumina el barrio correcto (mapa propio, liviano) y abajo "Qué hacer en
  <barrio> hoy". El reloj es el que eligió la mesa (30, 60 o 90 s).
- R3: dos fotos grandes lado a lado, contador de cadena ("Cadena: 6 puntos") y botón **Me planto** bien separado de las opciones.
- R4: tarjeta con pistas que se destapan; los 4 botones de equipo abajo para marcar quién gritó; el valor actual
  ("ahora vale 6") bien visible.
- R5: 4 fotos en grilla; al revelar, el intruso se separa y los otros tres se agrupan con su barrio.
- R6: pantalla de apuestas cerradas (candado), suspenso, revelación equipo por equipo.

---

## 2. El Sombrero Porteño (Normal ≈ 45 min · Larga ≈ 60 min)

**De qué se trata:** un mazo de 40 cartas (50 en Larga) con famosos, comidas, postales y cosas de la vida porteña.
Se adivina **el mismo mazo tres veces**, cada vez más difícil. En la tercera fase todos ya conocen las cartas: ahí
está la gracia.

### Reglas

- Los equipos se turnan. En cada turno, una persona del equipo tiene el aparato y hace adivinar a su equipo todas
  las cartas que pueda en **60 segundos**. La persona que describe rota dentro del equipo.
- **Fase 1 · Describir:** se puede hablar todo, menos decir la palabra, una parte de ella, traducirla o "empieza con".
- **Fase 2 · Una sola palabra:** una única palabra por carta (se puede repetir la misma). Nada de gestos.
- **Fase 3 · Mímica:** sin sonidos ni palabras.
- **Paso:** la carta vuelve al fondo del mazo, sin castigo. En la fase 1, máximo 2 pasos por turno; en las fases 2 y 3, libres.
- **Falta:** si el equipo rival ve una falta (dijo una parte de la palabra, hizo un sonido), toca **Falta**: la carta
  vuelve al mazo sin puntos y el turno sigue.
- Cuando se termina el mazo, termina la fase. **Los segundos que le sobraban al equipo pasan a la fase siguiente**
  (empieza ese mismo equipo con ese tiempo).
- Gana el que más puntos tiene al final de las tres fases.

### Puntos

| Qué pasa | Fase 1 | Fase 2 | Fase 3 |
|---|---|---|---|
| Carta adivinada | **+1** | **+2** | **+3** |
| Paso | 0 | 0 | 0 |
| Falta | 0 (la carta vuelve) | 0 | 0 |
| Turno perfecto (5 o más cartas sin pasar) | **+2** | **+2** | **+2** |

Las fases valen más a medida que se hacen más difíciles, así un equipo que arrancó mal puede dar vuelta la partida.

**Desempate:** un turno extra de 30 s de mímica para cada equipo empatado; gana el que más cartas adivine.

### Pantallas propias

```
Pasá el aparato                               Turno en juego (solo lo ve quien describe)
┌───────────────────────────────┐            ┌───────────────────────────────┐
│  Le toca a ▲ Las de Boedo     │            │ FASE 2 · UNA SOLA PALABRA     │
│  Describe: la segunda persona │            │                               │
│  Fase 2 · Una sola palabra    │            │        EL OBELISCO            │
│  Quedan 23 cartas · 60 s      │            │                               │
│                               │            │  ⏱ 0:37      Cartas: 4        │
│  [ Estoy listo, que no vean ] │            │ [ Paso ]        [ ¡ACERTÓ! ]  │
└───────────────────────────────┘            │            Falta (chico)      │
                                             └───────────────────────────────┘
```

- La carta solo aparece después de "Estoy listo": nadie la ve mientras se pasa el aparato.
- **¡ACERTÓ!** ocupa la mitad derecha de la pantalla (se toca sin mirar); **Paso** a la izquierda; **Falta** chico abajo.
- Fin de turno: lista de las cartas acertadas; el equipo rival puede tocar una para anularla (corrección). Después,
  marcador y "Pasá el aparato al siguiente equipo".
- En modo tele (más adelante, con celulares): la tele muestra reloj, fase y marcador; la carta solo en el celular de quien describe.

---

## 3. Tutti Frutti Porteño (Normal ≈ 45 min · Larga ≈ 60 min)

**De qué se trata:** el de siempre, con categorías de cultura general argentina y porteña. Cada equipo con papel y lápiz.

### Reglas

- Se juega con **8 categorías** que el juego elige al empezar de un banco de 16 (se pueden cambiar en el armado):
  famoso argentino, club de fútbol, comida o bebida, canción o banda nacional, lugar famoso de Buenos Aires, barrio
  porteño, algo que hay en un asado, palabra del lunfardo, marca argentina, película argentina, cosa del colectivo,
  algo de la cancha, apodo, país, nombre, animal.
- Cantidad de letras: **9 con 2 equipos, 8 con 3 o 4** (Larga: 11 y 10). Sin K, Ñ, Q, W, X, Y, Z.
- Cada letra: **3 minutos** para escribir. Un equipo que completó todo grita **¡Basta!** (el anfitrión lo toca) y
  los demás tienen **10 segundos** más.
- **Revisión:** categoría por categoría, cada equipo lee su palabra en voz alta y el anfitrión marca en la grilla.
- **Dudas:** cualquier equipo puede pedir **Votar**; votan los demás equipos (no el que escribió). Mayoría decide;
  empate = vale. Si la categoría está en nuestros datos (barrios, clubes, famosos del juego, lugares), el juego
  muestra una ayuda ("✓ figura como barrio de la Ciudad"), pero el voto manda.
- Comodín (1 por equipo): **Cambiar letra** antes de que empiece el reloj.
- **Última letra, puntos dobles.**

### Puntos

| Qué pasa | Puntos |
|---|---|
| Palabra válida que solo ese equipo escribió | **+10** |
| Palabra válida que otro equipo también escribió | **+5** cada uno |
| Único equipo que escribió algo válido en esa categoría | **+15** |
| Vacía o rechazada | 0 |
| Cantó ¡Basta! y todas sus palabras fueron válidas | **+5** |
| Última letra | todo **×2** |

El anfitrión no calcula: en la grilla marca **válida** o **vacía/rechazada**, y si dos equipos escribieron lo mismo
toca **igual a…**; el juego deduce únicas, repetidas y "único en la categoría".

**Desempate:** una letra más con solo 3 categorías; gana el que más sume.

### Pantallas propias

```
Letra                                         Revisión de una categoría
┌───────────────────────────────┐            ┌───────────────────────────────┐
│        LETRA   M              │            │ Club de fútbol · letra M      │
│ Famoso · Club · Comida ·      │            │ ● Los del Sur   ✓ válida  = ▲ │
│ Canción · Lugar · Barrio ·    │            │ ▲ Las de Boedo  ✓ válida  = ● │
│ Asado · Lunfardo              │            │ ■ Los Primos    ✗ vacía       │
│                               │            │ [ Votar ]   ayuda: ✓ es club  │
│ ⏱ 2:14          [ ¡BASTA! ]   │            │ ● +5  ▲ +5  ■ 0   [Siguiente] │
└───────────────────────────────┘            └───────────────────────────────┘
```

- La letra sale con una ruleta corta (sin ruleta si hay movimiento reducido).
- Revisión: el resultado de cada categoría se ve antes de pasar a la siguiente; al final de la letra, resumen y marcador.
- Votar: pantalla con los equipos que votan y dos botones grandes "Vale" / "No vale".

---

## 4. La Ruta Porteña (Normal ≈ 50 min · Larga ≈ 60 min)

**De qué se trata:** cada ronda trae un desafío de salida y cada equipo arma un recorrido de 3 paradas con lugares
reales del sitio. Gana quien arma las salidas que mejor cumplen y que más tientan. El recorrido ganador se puede hacer de verdad.

### Reglas

- **5 desafíos** (Larga: 6). Cada uno tiene 3 o 4 condiciones, por ejemplo:
  "Sábado de lluvia · gratis · con chicos · en el sur" o "Primera cita · caminable · en Palermo o Villa Crespo".
- Cada equipo tiene **6 minutos** (Larga: 8) para elegir 3 paradas. Se buscan **desde sus propios celulares en
  chehagamos.com** (el sitio normal, con sus filtros), o en papel si no hay celulares.
- Al terminar el tiempo, el anfitrión carga las 3 paradas de cada equipo con un buscador de autocompletar (2 o 3
  letras alcanzan).
- El juego puntúa solo y muestra el detalle de cada punto. Después, **jurado**: cada equipo vota el recorrido de otro
  que más le gustaría hacer (no se puede votar el propio).
- Solo valen lugares del sitio (no actividades de la agenda, que cambian todos los días). Una parada no se puede
  repetir en el mismo recorrido.

### Puntos (por recorrido, máximo ≈ 50 por ronda)

| Qué se mide | Cómo lo calcula el juego | Puntos |
|---|---|---|
| Cumple las condiciones | Por parada: cumple todas **+8**; si no, **+2** por cada condición que cumple | hasta **24** |
| Cerca entre paradas | Distancia total por coordenadas: hasta 2 km **+6**; hasta 5 km **+3** | hasta **6** |
| Variedad | 3 tipos de lugar distintos **+4**; 2 tipos **+2** | hasta **4** |
| Joya | Parada que ningún otro equipo eligió: **+2** cada una | hasta **6** |
| Jurado | **+5** por cada voto recibido | hasta **15** |

Cómo se chequean las condiciones con nuestros datos (sin inventar nada):
- **Zona o barrio:** el barrio de la ficha. **Gratis:** la marca de gratis de la ficha. **Con chicos:** la marca de apto chicos.
- **Bajo techo (lluvia):** por tipo de lugar (museo, cultura, café, bar, restaurante, juegos sí; parque, paseo no).
- **Caminable / sin auto:** la distancia entre paradas.
- **Abierto en ese momento:** solo suma si el lugar tiene horario confirmado; si no lo tiene, no resta.
- Si el grupo no está de acuerdo con un chequeo, el anfitrión lo da vuelta con un toque y queda como corrección.

**Desempate:** desafío relámpago de 3 minutos con una sola parada; gana la que cumpla más condiciones y, si siguen
empatados, la más votada.

### Pantallas propias

```
Desafío                                       Puntuación de un recorrido
┌───────────────────────────────┐            ┌───────────────────────────────┐
│ DESAFÍO 2 de 5                │            │ ● Los del Sur                 │
│ Sábado de lluvia              │            │ 1 Museo Moderno     ✓✓✓✓  +8  │
│ ☂ bajo techo · $0 gratis ·    │            │ 2 Usina del Arte    ✓✓✓✓  +8  │
│ 👧 con chicos · 🧭 en el sur   │            │ 3 Parque Lezama     ✓✓✗✓  +6  │
│                               │            │ Cerca (3,1 km)            +3  │
│ ⏱ 5:42  Busquen en sus celus  │            │ Variedad (3 tipos)        +4  │
│ [ Cargar recorridos ]         │            │ Joya ×1                   +2  │
└───────────────────────────────┘            │ Total ronda               31  │
                                             └───────────────────────────────┘
```

- Cargar recorridos: por equipo, 3 campos con autocompletar que muestran foto chica y barrio para no confundirse.
- Puntuación: cada ✓ y ✗ se puede tocar para ver por qué ("Parque Lezama es al aire libre") y para corregir.
- Jurado: los recorridos lado a lado y un botón de voto por equipo.
- Final: además del podio, **"¿Lo hacemos de verdad?"**: el recorrido ganador se manda por WhatsApp como salida
  armada (`/salida-armada`), lista para el finde.

---

## Parte C. Lo que falta decidir o preparar

1. **Contenido:** 150 famosos verificados con fuentes (curador + aprobación del dueño); mazo del Sombrero (mínimo 120
   cartas para no repetir en 3 partidas); banco de categorías del Tutti Frutti; 30 desafíos de La Ruta que se puedan
   cumplir con los lugares que hay hoy (el juego valida que cada desafío tenga al menos 6 lugares posibles).
2. **Consulta legal** de las fotos de los famosos antes de lanzar Famoso por barrio.
3. **Prueba real** de cada juego con gente antes de publicarlo, cronometrada (la simulación no reemplaza a una mesa).

## Música de fondo (dueño, 08/12/2026)
Pidió música "estilo Kahoot!… no invasiva pero que rompa el silencio" para los ~40 minutos. De 5 opciones eligió lo-fi
y funk liviano: "rotarlas 1 y 1". Pistas propias (MusicGen local) en `public/juegos/musica/` (90 s cada una, -24 dBFS
porque el iPhone no deja bajar el volumen desde la página). Arranca con el toque de Empezar/Retomar, alterna al
terminar cada pista, para en la pausa entre rondas y en el podio. Botón "♪ Música" al lado de la ronda; apagada queda
apagada en ese navegador (`hagamos:juego:musica`).
