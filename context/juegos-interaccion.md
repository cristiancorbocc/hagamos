# Famoso por barrio: cómo se juega con las manos (celular, tablet, tele)

Pedido del dueño (08/12/2026): "¿cómo ponen el nombre en ¿Quién soy?, cómo se cliquea y cómo interactúan los
equipos en cada ronda, con celular, tablet o televisor?".

**Estado (08/12/2026):** programado "¿Quién soy?" en papel (el dueño preguntó si el anfitrión tenía que escribir
"Zanetti": no, nadie escribe en la pantalla; el papel se compara con el nombre que aparece al final) y la final con
apuesta hasta lo ganado, en papel, dada vuelta por todos a la vez a la cuenta de 3. Lo demás de este documento
(año con botones, confirmación de 2 s, pantalla encendida, modo tele, modo presentador) sigue para aprobar.

## Punto de partida (restricciones)

- **Una sola pantalla, un solo anfitrión que toca.** Sin backend, sin cuentas: los celulares de los jugadores no
  pueden ser controles (eso necesita servidor, como en los juegos de fiesta que usan el celular de cada uno). Además
  los celulares están prohibidos durante la partida.
- **Lo que está en pantalla lo ve todo el mundo.** Cualquier lista de opciones da pistas a los demás equipos.
- **Responder en voz alta tiene dos problemas:** la carrera ("¡yo grité primero!") y que un error dicho en voz
  alta le sirve a los otros equipos.
- **El papel resuelve las dos cosas:** todos a la vez, nadie copia y queda la prueba escrita. Ya lo usamos para el
  año y para las apuestas.

## Dispositivos

| Dispositivo | Cómo se usa | Qué cuidar |
|---|---|---|
| **Tablet** (la mejor) | Apoyada en el centro de la mesa. El anfitrión toca y todos ven. | Botones grandes. Nada importante en los bordes. |
| **Celular solo** | Lo tiene el anfitrión y lee en voz alta. Los equipos casi no ven la pantalla. | Funciona con 2 o 3 equipos. Todo tiene que poder jugarse **solo con lo que lee el anfitrión**: cada pantalla con una frase para leer. |
| **Tele** | Se duplica la pantalla de un celular o una compu (cable o transmitir pestaña). Lo que toca el anfitrión se ve en la tele. | Letra grande a 3 m. El control remoto del navegador de la tele **no sirve** para jugar (flechitas): se maneja siempre desde el celular o la compu. |
| **Compu + tele** (mejora futura) | **Modo presentador**: una ventana en la tele (solo pregunta, reloj y marcador) y otra en la compu con los controles del anfitrión. Funciona sin servidor porque las dos ventanas son del mismo navegador. | Es lo único que permite que el anfitrión vea cosas que los equipos no ven. |

Regla de diseño que sale de esto: **ninguna pantalla puede mostrar algo que arruine la pregunta a otro equipo**, porque
en la tablet y en la tele lo ven todos.

## Ronda por ronda

| Ronda | Quién responde | Cómo responde | Qué toca el anfitrión | Hoy | Propuesta |
|---|---|---|---|---|---|
| 1. ¿De qué barrio es? | El equipo de turno | En voz alta, uno de los 4 barrios que se ven | El barrio que dijeron | Así | Igual. Si rebota, el siguiente equipo ya sabe un barrio que no es (es parte del juego). |
| 2. ¿En qué año nació? | Todos a la vez | En papel | Un año por equipo: botones −10 −1 +1 +10 sobre una década sugerida (sin teclado, sirve en tele) | Con campo numérico (abre el teclado) | Cambiar a botones grandes; el teclado numérico tapa media pantalla en el celular. |
| 3. ¿Quién nació primero? | El equipo de turno | En voz alta: "el de la izquierda" o el nombre | A o B, o "Me planto" | Así | Igual. Botones A y B ocupando media pantalla cada uno. |
| **4. ¿Quién soy?** | **Todos a la vez** | **En papel, boca abajo** | **Qué equipos escribieron en cada pista y, al final, quién acertó** | **Carrera a los gritos + lista de 6 nombres** | **Cambiar (ver abajo)** |
| 5. Del mismo barrio | El equipo de turno | En voz alta, uno de los 4 famosos | El famoso que dijeron, y si dijeron el barrio | Así | Igual. |
| 6. Final | Todos a la vez | Apuesta y respuesta en papel | Cada apuesta y si acertaron | Así (apuesta y nombre en el mismo papel) | Igual. |
| Desempate | Los empatados | Año en papel | Un año por equipo | Así | Igual que la ronda 2. |

### Ronda 4 "¿Quién soy?": cómo es hoy y por qué cambiarla

**Hoy:** aparecen pistas de a una, el equipo que grita primero dice un nombre y el anfitrión toca cuál dijo en una
lista de 6 nombres parecidos (mismo rubro y edad) o "Otro nombre".

**Problemas:**

1. "¿Quién gritó primero?" es la discusión más probable de toda la partida.
2. La lista de 6 nombres queda a la vista: a los demás equipos les achica la respuesta a 6 opciones.
3. Un nombre equivocado dicho en voz alta les descarta una opción a los otros.
4. En el celular solo, el anfitrión tiene que leer 6 nombres chicos con apuro.

**Propuesta: "Quién soy" en papel, todos a la vez** (como el año, que ya funciona):

1. Aparece la pista 1, con su reloj. Cada equipo que se anima **escribe el nombre en su papel, anota "pista 1" y lo
   da vuelta**. Una vez escrito no se cambia.
2. Al terminar el reloj, el anfitrión toca los colores de los equipos que dieron vuelta el papel en esa pista
   (queda guardado: "▲ pista 1"). Sale la pista 2 para los que todavía no escribieron. Y así hasta la 5.
3. Cuando todos escribieron, o después de la pista 5, **aparece el famoso en grande**. Se dan vuelta los papeles y
   el anfitrión toca ✓ o ✗ por equipo. Puntos: pista 1 = 10, 2 = 8, 3 = 6, 4 = 4, 5 = 2.
4. Criterio a la vista en la pantalla: **alcanza con el apellido o el nombre artístico si se entiende quién es**; si
   hay duda, deciden los demás equipos a mano alzada.

**Por qué es mejor:** todos juegan cada famoso (más justo que la carrera), nadie grita, ningún error ayuda al otro,
el anfitrión no escribe ni necesita saber nada, y no hay lista que dé pistas. Funciona igual en celular, tablet y
tele. Cambio en el motor: la ronda 4 pasa a P famosos (uno por pregunta, todos los equipos juegan) en lugar de 2P
en carrera; la duración casi no cambia porque cada famoso tiene a todos pensando a la vez.

**Lo que descarté:**

- *Escribir el nombre en pantalla:* en la tele no hay teclado y en el celular el teclado tapa la mitad; además
  obliga al anfitrión a tipear.
- *Botón "¡Ya sé!" por equipo en la pantalla:* en la tele y el celular solo hay un dispositivo, así que el que
  toca primero es el que está más cerca, y el anfitrión vuelve a ser juez de la carrera.
- *Lista de opciones para elegir:* da pistas a todos (el problema de hoy).

## Detalles de toque para todas las rondas

- Botones de respuesta de al menos 64 px de alto en el celular, en grilla de 2×2, lejos del borde de abajo
  (el gesto de inicio del sistema).
- Después de tocar una respuesta, **2 segundos** con "Tocaste: Palermo · Corregir" antes de mostrar si está bien.
  Así un toque equivocado se corrige antes de que nadie vea el resultado.
- Una frase para leer en voz alta arriba de cada pantalla ("Leé: ¿en qué barrio nació…?"), para jugar con el
  celular solo.
- Pantalla siempre encendida durante la partida (Wake Lock del navegador, sin permisos), para que no se apague el
  celular entre pistas.
- Al poner la tele: en el armado, un botón "¿Lo vas a ver en la tele?" que agranda todo un 30 %.

## Para aprobar

1. Ronda 4 en papel, todos a la vez (lo más importante).
2. Año con botones en lugar de teclado.
3. Confirmación de 2 segundos, frase para leer, pantalla encendida y modo tele.
4. Modo presentador para compu + tele (más adelante, después del lanzamiento).
