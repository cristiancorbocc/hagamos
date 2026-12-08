# Juegos porteños: reglas, pantallas y puntaje (borrador para aprobar, 07/12/2026)

Complementa `context/propuesta-juegos.md` (el por qué, la técnica y el impacto). Acá está el **cómo se juega**:
reglas, pantallas y la cuenta de puntos de cada juego. Sin código todavía.

Supuestos de todos los juegos: 2 a 4 equipos; mínimo 40 minutos (Normal ≈ 45, Larga ≈ 60); se juega con **un
solo aparato** (la tele o la compu para todos, o un celular que se pasa de mano); el modo con un celular por equipo
llega después y no cambia las reglas, solo quién toca los botones.

---

## Parte A. Lo común a los 4 juegos

### A.1 Pantallas comunes

| # | Pantalla | Qué tiene | Notas |
|---|---|---|---|
| C1 | **Portada del juego** (`/juegos/<juego>`, indexable) | Nombre, una frase, "45 min · 2 a 4 equipos · gratis", botón **Jugar**, reglas en texto, preguntas frecuentes | Se lee en 10 s |
| C2 | **Armar la partida** | 2 a 4 equipos (nombre sugerido editable, color + forma: ● ▲ ■ ◆), duración **Normal / Larga**, interruptores de reloj, sonido y modo tele, botón **Empezar** | Con los valores por defecto se arranca en un toque: menos de 30 s |
| C3 | **Reglas en 3 pasos** | 3 tarjetas ilustradas con un ejemplo cada una; **Saltear** siempre visible | Las reglas completas quedan en el menú durante la partida |
| C4 | **Inicio de ronda** | Número y nombre de la ronda, la mecánica en una línea, cuántos puntos vale, botón **Empezar ronda** | Ningún reloj corre sin tocar "Empezar" |
| C5 | **Pantalla de juego** | La propia de cada juego (Parte B) | Barra de marcador fija arriba |
| C6 | **Resultado** | Respuesta correcta, puntos que entran con animación al equipo, aviso "Deshacer" de 5 s, el dato que suma algo ("Nació en Boedo") con link al barrio | El link abre en una pestaña nueva para no cortar la partida |
| C7 | **Marcador entre rondas** (pausa automática) | Posiciones, cuánto sumó cada equipo en la ronda, flechas de subida o bajada, un dato de la ronda, botón **Editar puntos** y botón **Seguimos** | El juego espera acá: nada arranca sin tocar "Seguimos" |
| C8 | **Historial y correcciones** | Panel que se desliza desde el marcador: todas las jugadas, editar, deshacer, ajuste manual | Ver A.3 |
| C9 | **Menú** (pausa ⏸, siempre visible) | Reglas, tiempo para responder (30 s, 60 s, 90 s o sin reloj; +15 s a la pregunta actual), sonido, pantalla completa, terminar partida (se mantiene presionado) | Pausar congela el reloj y tapa la pregunta |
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
- **Editar puntos entre rondas:** en el marcador entre rondas, −5 −1 +1 +5 por equipo (ver Famoso por barrio, "Editar los puntos entre rondas"; igual en los 4 juegos).
- **Ajuste manual:** "± puntos" con motivo elegido ("falta", "regalo", "error del anfitrión", otro). Queda marcado "ajuste".
- **Nada se borra en silencio:** lo corregido se ve tachado con lo nuevo al lado. Al final, el resumen dice
  "2 correcciones en la partida".
- **Puntos negativos:** solo existen en la apuesta final de Famoso por barrio. Ningún equipo puede quedar con
  menos de 0 en el marcador.

### A.4 Duración: cómo se garantizan los 40 minutos

Cada ronda tiene un **tiempo objetivo** y el juego calcula cuántas preguntas, turnos o letras entran según la
cantidad de equipos. Con 2 equipos hay más turnos por equipo; con 4, menos turnos para cada uno pero el mismo total.
Antes de lanzar, una simulación automática juega cientos de partidas de 2, 3 y 4 equipos y verifica que ninguna dure
menos de 40 minutos con tiempos realistas.

---

## Parte B. Los 4 juegos

## 1. Famoso por barrio (Normal ≈ 50 min · Larga ≈ 65 min)

**De qué se trata:** 100 famosos muy conocidos y su barrio porteño. Todos conocen al famoso; se juega a descubrir de
qué barrio es, cuándo nació y quién es por pistas.

### Rondas

| Ronda | Cómo se juega | Quién responde |
|---|---|---|
| 1. ¿De qué barrio es? | Nombre del famoso (y su retrato, ver `context/famosos-100.md`), 4 barrios | Por turno |
| 2. ¿En qué año nació? | Cada equipo anota un año; después, bonus del mes | Todos a la vez |
| 3. ¿Quién nació primero? | Dos famosos; cadena hasta plantarse o errar | Por turno |
| 4. ¿Quién soy? | Pistas de a una; responde el primero que grita | Todos a la vez |
| 5. Del mismo barrio | 4 famosos: ¿cuál no es del mismo barrio? | Por turno |
| 6. Final con apuestas | Apuesta secreta y una última pregunta | Todos a la vez |

### Cuántas preguntas le tocan a cada equipo (dueño, 07/12: "¿3 cada uno o cuántos son?")

Regla: **todos los equipos tienen exactamente las mismas oportunidades** en cada ronda, y la cantidad cambia con la
cantidad de equipos para que la partida dure lo mismo (con 2 equipos cada uno juega más; con 4, cada uno juega menos
pero la partida no se alarga). Partida Normal con 60 s para responder:

| Ronda | 2 equipos | 3 equipos | 4 equipos |
|---|---|---|---|
| 1. ¿De qué barrio es? (por turno) | **4 por equipo** (8) | **3 por equipo** (9) | **2 por equipo** (8) |
| 2. ¿En qué año nació? (todos) | 6 famosos | 6 famosos | 6 famosos |
| 3. ¿Quién nació primero? (por turno) | **2 turnos por equipo** | **2 turnos por equipo** | **1 turno por equipo** |
| 4. ¿Quién soy? (todos) | 8 famosos | 8 famosos | 8 famosos |
| 5. Del mismo barrio (por turno) | **3 por equipo** (6) | **2 por equipo** (6) | **2 por equipo** (8) |
| 6. Final (todos) | 1 | 1 | 1 |
| **Duración estimada** | **≈ 47 min** | **≈ 51 min** | **≈ 51 min** |

- Partida **Larga** (≈ 65 min): una pregunta más por equipo en las rondas 1 y 5, un turno más en la 3, y 8 y 10
  famosos en las rondas 2 y 4.
- Si se elige un reloj más corto (abajo), el juego suma preguntas para no bajar de 40 minutos; con uno más largo, resta.
- En las rondas "todos a la vez" no hay turnos: todos los equipos juegan cada pregunta.
- En una partida ningún famoso se repite dentro de la misma ronda.

### Tiempo para responder (dueño, 07/12)

Se elige al armar la partida y se puede cambiar en el menú en cualquier momento:

| Opción | Rondas por turno (1, 3, 5) | Ronda 2 (anotar el año) | Ronda 4 (cada pista nueva) |
|---|---|---|---|
| **30 s** (ágil) | 30 s por pregunta | 30 s | una pista cada 10 s |
| **60 s** (recomendado) | 60 s | 60 s | una pista cada 15 s |
| **90 s** (tranquilo) | 90 s | 90 s | una pista cada 20 s |
| **Sin reloj** | el anfitrión toca "Listo" | ídem | el anfitrión destapa las pistas |

En la ronda 3 (cadena) el reloj corre por cada par de famosos. Faltando 10 s, el reloj cambia de color y suena un aviso suave.

### Pausas (dueño, 07/12)

- **Pausa entre rondas:** al terminar cada ronda el juego **se detiene solo** en el marcador y espera "Seguimos".
  Nada arranca hasta que el anfitrión lo toca (para ir al baño, servir algo, discutir el marcador).
- **Pausa en cualquier momento:** botón ⏸ siempre visible; congela el reloj y tapa la pregunta para que nadie la mire.
- Si la pantalla se apaga o se cierra la pestaña, la partida queda en pausa y se retoma donde estaba.

### Editar los puntos entre rondas (dueño, 07/12)

En la pantalla de marcador entre rondas siempre hay un botón **Editar puntos**:

- Cada equipo con su total y botones **−5 −1 +1 +5** (y la opción de escribir el número).
- Motivo opcional (falta, regalo, error del anfitrión).
- Se guarda como "ajuste entre rondas" en el historial, a la vista de todos, y se puede deshacer.
- También se puede abrir el historial completo y corregir una jugada puntual de la ronda que terminó.

### Reglas y puntos por ronda

**Ronda 1 · ¿De qué barrio es?** (la pregunta dice el vínculo verificado de la ficha: "nació", "se crió" o "vivió")
| Qué pasa | Puntos |
|---|---|
| El equipo de turno acierta | **+10** |
| Falla: rebota al siguiente equipo, que elige entre las 3 que quedan y acierta | **+5** al que rebota |
| Nadie acierta | 0, se muestra la respuesta |
| Comodín "50 y 50" (1 por partida): quedan 2 opciones | acierto **+10** igual |

**Ronda 2 · ¿En qué año nació?** Cada equipo anota un año en un papel; el anfitrión los carga con un teclado numérico.
| Distancia al año real | Puntos |
|---|---|
| Exacto | **+10** |
| 1 o 2 años | **+6** |
| 3 a 5 años | **+3** |
| Más de 5 | 0 |
| El más cercano de todos (si nadie lo clavó) | **+2** extra |
| **Bonus del mes** (después de revelar el año, cada equipo dice un mes; el anfitrión toca a los que acertaron) | **+5** |

**Ronda 3 · ¿Quién nació primero?** El equipo de turno ve dos famosos y elige cuál nació antes.
| Qué pasa | Puntos |
|---|---|
| Cada acierto suma a la cadena del turno | **+2** a la cadena (tope 8 aciertos = 16) |
| **Me planto**: el equipo se lleva la cadena | la cadena entra al marcador |
| Falla antes de plantarse | pierde la cadena de ese turno (0) |
| Llega al tope de 8 | **+4** extra |

**Ronda 4 · ¿Quién soy?** Aparecen hasta 5 pistas de a una (barrio, década, oficio, un logro, iniciales). Cualquier
equipo grita; el anfitrión toca el equipo que respondió primero y si acertó.
| Respondió con | Puntos |
|---|---|
| 1 pista | **+10** |
| 2 pistas | **+8** |
| 3 pistas | **+6** |
| 4 pistas | **+4** |
| 5 pistas | **+2** |
| Respuesta equivocada | 0, y ese equipo no puede volver a responder ese famoso |
| Comodín "Segunda oportunidad" (1 por partida): después de errar, el equipo puede volver a responder ese famoso | según la pista en que acierte |

**Ronda 5 · Del mismo barrio** Cuatro famosos: tres son del mismo barrio y uno no.
| Qué pasa | Puntos |
|---|---|
| El equipo de turno encuentra al intruso | **+10** |
| Además dice de qué barrio son los otros tres | **+3** |
| Falla: rebote al siguiente con las 3 opciones que quedan | **+5** |

**Ronda 6 · Final con apuestas**
- Cada equipo apuesta entre 0 y todos sus puntos (si tiene menos de 10, puede apostar hasta 10). Las apuestas se
  anotan en papel y el anfitrión las carga sin mostrarlas (pantalla de "apuestas cerradas").
- Pregunta final: un "¿Quién soy?" con 3 pistas juntas, todos responden en papel.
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
  <barrio> hoy". Reloj de 20 s por pregunta (apagable).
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

1. **Contenido:** 100 famosos verificados con fuentes (curador + aprobación del dueño); mazo del Sombrero (mínimo 120
   cartas para no repetir en 3 partidas); banco de categorías del Tutti Frutti; 30 desafíos de La Ruta que se puedan
   cumplir con los lugares que hay hoy (el juego valida que cada desafío tenga al menos 6 lugares posibles).
2. **Consulta legal** de las fotos de los famosos antes de lanzar Famoso por barrio.
3. **Prueba real** de cada juego con gente antes de publicarlo, cronometrada (la simulación no reemplaza a una mesa).
