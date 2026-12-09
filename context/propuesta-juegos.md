# Propuesta: "Juegos porteños" (v3, 07/12/2026)

Estado: **propuesta, espera "Aprobado" del dueño**. Sin código. Reemplaza la v1 (juegos cortos) y la v2 (trivia
de lugares) del mismo día.

Pedido del dueño (07/12, noche): **4 juegos**, cada uno de **al menos 40 minutos** (el 09/12 el dueño bajó el piso a **20 minutos**: "ya que son varias rondas"), para **2 a 4 equipos**,
**anotación automática de puntos con capacidad de corregir**, estándar **best-in-class** ("calidad Apple": lo mejor
del mercado o no sale). Consultado el agente de UX/UI (`guardian-ux`): su informe está en la sección 4.

## 1. Principios (lo que hace que sea lo mejor del mercado)

- **Cultura general porteña, no conocimiento de nicho (dueño, 07/12).** "La gente no tiene tanto conocimiento sobre
  los barrios porteños": las preguntas parten de lo que cualquiera conoce (famosos, fútbol, música, comida, postales
  de la ciudad) y **el barrio es la respuesta, no la pregunta**. Nada de bares notables, restaurantes ni datos que
  solo sabe un guía de turismo. Prueba de cada pregunta: ¿la puede contestar, o al menos arriesgar, alguien de 18 y
  alguien de 65 que no viven en la Ciudad?
- **Propios de Buenos Aires.** El remate de cada respuesta es nuestro: "Nació en Boedo → qué hacer en Boedo hoy".
  Los datos del sitio (275 lugares, 61 barrios, 29 escapadas) quedan detrás, para llevar del juego a un plan.
- **Verdad.** Toda pregunta sale de una ficha con fuente; nada inventado ni generado por IA; sin horarios ni precios.
  Fotos solo **exactas** (nunca las "ilustrativas"). Si una ficha cambia, el juego cambia solo en el próximo build.
- **Cero fricción.** Sin cuenta, sin descarga, sin publicidad. De la página a la primera pregunta en menos de 60 s.
- **El anfitrión nunca hace cuentas.** El sitio suma, resta, desempata y lleva el historial. El anfitrión solo toca
  "acertó" o "no", y puede corregir cualquier cosa.
- **Nunca se pierde una partida.** Si se recarga, se apaga la pantalla o se cierra la pestaña, se retoma donde quedó.
- **Juegos propios.** Mecánicas de género (trivia, tutti frutti, adivinanzas por equipos) con nombre, diseño y
  contenido nuestros. Nunca nombres, marcas ni diseños de juegos existentes.
- **Termina en un plan real.** Cada partida cierra con los lugares que aparecieron y un "¿Lo hacemos de verdad?" que
  manda una salida armada al grupo. El juego trae gente al sitio y el sitio la manda a salir.

## 2. Reglas comunes a los 4 juegos

| Tema | Regla |
|---|---|
| Equipos | 2 a 4, con nombre y color elegidos al armar la partida (colores distinguibles también para daltónicos, con forma o ícono además del color) |
| Duración | Se apunta a 40 minutos o más. En Famoso por barrio la mesa elige **2, 3 o 4 preguntas por equipo en cada ronda**, iguales para todos (dueño, 08/12); el armado muestra la duración estimada y avisa si queda en menos de 40 min. Los otros juegos eligen cartas, letras o desafíos |
| Puntaje | **Automático** desde un registro de jugadas: cada punto es una línea ("Ronda 3 · Los del jueves · +10 · acertó") y el marcador es la suma |
| Corrección | Deshacer la última jugada (un toque, con aviso de 5 s para arrepentirse), editar cualquier jugada del historial, ajuste manual "±" con motivo, todo visible para todos: cada corrección queda marcada como corregida, nunca se borra en silencio |
| Desempate | Pregunta de desempate automática (la más cercana gana) |
| Comodines | 1 o 2 por equipo según el juego, con efecto explicado en pantalla |
| Reloj | Se elige al armar: **30 s, 60 s (recomendado) o 90 s** (dueño, 08/12); queda fijo toda la partida; aviso suave a los 10 s |
| Reglas | Explicadas en menos de 30 s con una ronda de ejemplo animada; reglas completas a un toque durante la partida |
| Pausas | **Solo entre rondas** (dueño, 08/12): al terminar cada ronda el juego espera "Seguimos"; durante la ronda el reloj no se detiene. Se avisa en la pantalla "Antes de empezar" |
| Editar puntos | Botón "Editar puntos" en cada pausa entre rondas, en los 4 juegos (dueño, 07/12 y 08/12) |
| Retomar | La partida se guarda en el navegador en cada jugada; "Seguir la partida" al volver |
| Repetición | Bancos grandes para no repetir preguntas ni cartas en 10 partidas seguidas en el mismo navegador |
| Final | Ceremonia de podio, estadísticas de la partida ("mejor racha", "ronda más peleada"), tarjeta para compartir y los lugares de la partida |

## 3. Los 4 juegos

**Reglas completas, pantallas y tabla de puntos de cada juego: `context/juegos-reglas.md`.** Si algo de acá no
coincide, manda ese archivo.

### 3.1 Famoso por barrio (45-55 min · 2-4 equipos) · idea del dueño

Trivia con **150 famosos muy famosos nacidos en la Ciudad**: el famoso lo conoce todo el mundo; lo que se
juega es descubrir de qué barrio es. Cada respuesta cierra con el barrio en el mapa y "qué hacer hoy en ese barrio".

| Ronda | Mecánica | Por qué es divertida |
|---|---|---|
| 1. ¿De qué barrio es? | Foto + nombre, 4 barrios para elegir; si falla, rebote al siguiente equipo por la mitad | La sorpresa ("¿en serio es de ahí?") |
| 2. ¿En qué año nació? | Cada equipo dice un año; puntos por cercanía (exacto 10, ±2 años 6, ±5 años 3) | Siempre se puede arriesgar: nadie queda en cero |
| 3. ¿Quién nació primero? | Dos famosos en pantalla, se elige uno; cadena mientras aciertes, o te plantás | Rápida, discute toda la mesa |
| 4. ¿Quién soy? | 5 pistas que se van mostrando (barrio, década, oficio, un dato); cuanto antes acertás, más puntos | La más tensa de la noche |
| 5. Del mismo barrio | 4 famosos, uno no es del mismo barrio que los otros: ¿cuál? | Une famosos que nadie relacionaba |
| 6. Final con apuestas | Cada equipo apuesta parte de sus puntos antes de la última pregunta | Puede dar vuelta el marcador |

- **El mes de nacimiento**, que proponía el dueño, va como **pregunta bonus** (+5) y no como ronda: es casi azar y
  sola baja el ritmo. El año, en cambio, funciona muy bien con puntos por cercanía.
- Comodines: "50 y 50" y "Segunda oportunidad" (en "¿Quién soy?").
- Una partida usa entre 25 y 70 preguntas; 150 famosos dan más de 400 combinaciones, alcanzan para muchas partidas sin
  repetir.

**El dato tiene que ser verdad (el punto más delicado)**
- "Nació en el barrio" muchas veces no es lo que la gente cree: muchos ídolos asociados a Buenos Aires nacieron en
  el conurbano o en el interior (Maradona, por ejemplo, nació en Lanús), otros nacieron en un hospital de un barrio y
  se criaron en otro, y en algunos el lugar de nacimiento está en discusión (el caso de Gardel).
- Por eso cada famoso lleva **qué tipo de vínculo tiene con el barrio**, verificado con fuente y escrito sin
  exagerar: "nació en", "se crió en" o "vivió en". La pregunta se adapta ("¿En qué barrio se crió…?"). Si no hay
  fuente sólida, el famoso no entra.
- Cada ficha: nombre, barrio, tipo de vínculo, fecha de nacimiento, oficio, 1 o 2 datos para las pistas, **2 fuentes**
  (Wikidata y una biografía o nota de un medio confiable) y fecha de verificación. Archivo `src/juegos/famosos.ts`.
- **Quiénes son "muy famosos"** se decide con un criterio objetivo, no a gusto: cantidad de idiomas en los que tiene
  artículo en Wikipedia (Wikidata) y visitas a su página. Mezcla obligatoria de rubros (música, fútbol y deporte,
  literatura, cine y tele, humor, ciencia, historia), de épocas y de **mujeres y varones**, para que jueguen los de 18
  y los de 65.
- El curador arma la lista con este criterio y se la muestra al dueño antes de publicar: es la base de todo el juego.

**La cara de los famosos (dueño, 07/12: caricaturas)**
- Las fotos quedan descartadas para este juego. Se lanza con una placa tipográfica de marca por famoso y se suman
  caricaturas dibujadas por una persona (nunca IA) cuando el dueño apruebe el encargo. Derecho a la imagen (CCyC
  art. 53), tono y detalle en `context/famosos-150.md`. Consultar con un abogado antes de lanzar.
- La lista de los 150 y cómo se verificó: `context/famosos-150.md`.

### 3.2 Tutti Frutti Porteño (40-50 min · 2-4 equipos)

El juego de siempre con categorías de cultura general argentina y porteña, que cualquiera puede llenar: famoso
argentino, club de fútbol, comida o bebida, canción o banda nacional, lugar famoso de Buenos Aires, barrio porteño,
algo que hay en un asado, palabra del lunfardo. 8 a 10 letras, 3 minutos cada una.

- **El voto de los otros equipos manda** (un toque por palabra). Cuando la categoría está en nuestros datos
  (barrios, famosos del juego, clubes, lugares), el sitio muestra una ayuda: "✓ figura como barrio de la Ciudad" con link.
  Es una sugerencia, no un veredicto: si la lista decidiera sola, cada letra terminaría en discusión (criterio de UX).
- Puntaje automático: 10 única, 5 repetida, 0 vacía o rechazada; el sitio detecta las repetidas entre equipos.
- Con una sola pantalla, cada equipo escribe en papel y el anfitrión marca en una grilla por categoría (única,
  repetida, vacía). Con celulares, cada equipo escribe en el suyo y el sitio cruza todo solo.
- Comodín: "Letra difícil" (cambiar una letra por ronda).

### 3.3 El Sombrero Porteño (45-60 min · 2-4 equipos)

Adivinanzas por equipos en 3 fases con **el mismo mazo** de 40 cartas de cultura popular (los 150 famosos,
comidas, postales que todos conocen como el Obelisco o Caminito, frases y cosas de la vida porteña): fase 1 se describe con palabras, fase 2 con una sola palabra, fase 3 con mímica. Turnos de 60 s.

- Quien describe ve la carta en su celular (o en la compu, de espaldas a su equipo); toca "¡Acertó!" o "Paso" y
  el sitio suma, pasa de carta y cambia de turno solo.
- Corrección: al terminar cada turno, resumen de las cartas acertadas para que el otro equipo pueda objetar una.
- Las cartas salen de una lista curada y revisada, de cultura general (nada de bares ni restaurantes de nicho).

### 3.4 La Ruta Porteña (45-60 min · 2-4 equipos) · el que solo podemos hacer nosotros

Juego de estrategia: cada ronda trae un desafío ("Sábado de lluvia, gratis, sin auto, con chicos, en el sur") y cada
equipo arma en 6 minutos un recorrido de 3 paradas con lugares reales del sitio. 5 rondas.

- **Puntaje automático por reglas**, con el detalle a la vista: cumple el barrio o la zona, es gratis, es apto
  chicos, es bajo techo, distancia caminable entre paradas (coordenadas), variedad de tipos, abierto ese día si hay
  horario confirmado.
- **Bonus del jurado:** los otros equipos votan el recorrido más tentador.
- Corrección: el anfitrión puede aceptar o rechazar cada regla con un toque si el grupo no está de acuerdo.
- Final: "¿Lo hacemos de verdad?" → el recorrido ganador se manda por WhatsApp como `/salida-armada` real.
- Es el puente directo entre jugar y salir: convierte una noche en casa en el plan del finde.

## 4. Cómo se pone en la web (informe del agente de UX/UI, 07/12)

El agente `guardian-ux` revisó el menú y `docs/UX_UI.md`; lo que depende de componentes concretos se confirma
contra el código al construir.

**Dónde va**
- Menú principal: **"Jugar"** → `/juegos` (si en el celular no entra, dentro de "Más").
- Portada: tarjeta ancha "Juegos para la noche" **debajo** de los planes (la portada sigue siendo de salir).
- `/ideas/en-casa`: enganche principal, cada colección con "Jugá con tu grupo" y el juego que mejor le va.
- Lluvia: si el clima de la portada da lluvia, aviso "Llueve: noche de juegos".
- Fichas y barrios: una línea al final, "Jugá a adivinar este barrio", solo donde haya datos suficientes.

**Qué se indexa**
- `/juegos` y `/juegos/<juego>` (reglas, duración, equipos, cuántas preguntas o cartas; JSON-LD `ItemList`/`Game`).
- `/juegos/<juego>/jugar` y todo lo que tenga estado de partida: `noindex` y fuera del sitemap.
- Las preguntas no se publican como páginas; para SEO, un artículo de blog aparte ("Trivia de Buenos Aires").

**Dispositivos**
- **Lanzar con una sola pantalla anfitriona** (tele o compu) y un **modo "un celular en la mano"** para grupos
  chicos. Sin servidor, en el estilo del sitio, y alcanza para 18 a 65.
- **Después, modo celulares con código de sala** (cada equipo responde desde su celular). Necesita tiempo real
  (Durable Objects de Cloudflare: entra en el plan gratis según su documentación, a re-verificar, pero es la primera
  pieza con servidor y se aprueba aparte).
- El motor se arma desde el día 1 como **registro de eventos separado de la pantalla**, para que deshacer, retomar y
  después sincronizar celulares salgan del mismo diseño.

**Flujo**
Elegir juego (tarjetas con duración y equipos) → reglas en 3 pasos ilustrados con "Saltear" → equipos (2 a 4,
nombres sugeridos, color + forma) → partida → retomar (guardado en cada jugada, "¿Seguimos la partida?" con el
marcador, vence a las 12 h) → final con podio, "mejor ronda" y compartir (WhatsApp primero). Ningún reloj corre sin tocar "Empezar".

**Marcador y corrección**
- Barra fija con equipos y puntos siempre a la vista; animación corta al cambiar.
- Historial en un panel deslizable: una línea por jugada (ronda, equipo, motivo, puntos).
- "Deshacer: +10 Los del Sur" (nombra lo que deshace) y aviso con deshacer durante 5 s después de cada punto.
- Tocar una línea para editar equipo o puntos (queda "editado"); ajuste manual con motivo, marcado como "ajuste".
- Botones de puntaje de 44 px o más; lo destructivo pide confirmación; "Reiniciar" se mantiene presionado.
- Nada se borra: toda corrección queda a la vista con su motivo, para que nadie se pelee.

**Modo tele (a 3 metros)**
Archivo 800, mínimo 40 px en preguntas y 64 px en el marcador, una idea por pantalla; contraste AAA, oscuro por
defecto en tele y respetando el del sistema; botón de pantalla completa; Wake Lock pedido al empezar y al volver a la
pestaña; 3 sonidos cortos propios con silencio grande (apagados por defecto en el celular); sin confeti con
movimiento reducido; una línea de ayuda para mandar la pantalla a la tele.

**Accesibilidad**
Colores de equipo aptos para daltonismo (azul, naranja, violeta, verde azulado) siempre con forma y nombre; reloj
con opción larga (90 s, igual para todos los equipos: el tiempo es parte del juego) que se anuncia cada 15 s (no
cada segundo); todo con teclado y foco visible; texto
alternativo en las fotos y alternativa por texto en "Adiviná el lugar"; pantallas de equipos y puntaje usables con el pulgar.

**Técnica y rendimiento**
`src/juegos/` con el motor (reducer puro con tests de deshacer, editar, ajustar y retomar), componentes Marcador,
Historial, Reloj, Equipos y PantallaTele, generador de preguntas con semilla desde lugares, barrios y escapadas, y
estilos `.juego-*` aislados. Cada juego se baja solo al jugar (sin pasar los topes de `npm run size`); prerender solo
de las landings; "¿Dónde queda?" con un mapa SVG propio liviano, no el mapa interactivo; fotos precargadas de a una.
Un recorrido nuevo en `qa:flujos`.

**Eventos de GA4 (sin nombres de equipo ni texto libre):** `juego_ver`, `juego_inicio` (juego, equipos, duración),
`juego_regla_vista`, `juego_ronda_completa`, `juego_correccion` (deshacer, editar, ajuste), `juego_pausa_retomada`,
`juego_fin` (minutos), `juego_compartir`, `juego_abandono` (ronda).

**5 detalles que lo hacen lo mejor del mercado:** partida armada en menos de 30 s; retomar sin perder nada;
corrección transparente; modo tele hermoso con ceremonia final; contenido de verdad porteño con foto real y una ruta
que se puede salir a hacer.

**5 errores que lo arruinarían:** una pregunta dudosa o vieja (se pierde la confianza en todo); un puntaje que se
rompe al corregir; un reloj que no se pausa o corre con la pantalla apagada; un tutorial largo; 40 minutos sin
ritmo (rondas repetidas, mazo que se repite: mínimo ~120 preguntas o cartas por juego al lanzar).

## 5. ¿Hace falta una skill?

**Sí: una skill propia del proyecto, `hagamos-juegos`**, escrita por nosotros (no hay que instalar nada de afuera).
Las skills que ya tenemos cubren el sitio (`web-dev`, `hagamos-ux-ui`, `impeccable`, `hagamos-qa`) pero no saben de
juegos. La nueva fija el estándar para que cada sesión y cada agente lo respete igual:

- Diseño de juego: duración mínima de 40 min con 2, 3 y 4 equipos, curva de tensión (rondas que suben, final que
  puede dar vuelta el marcador), comodines, desempate.
- Motor de puntaje: registro de jugadas, deshacer, editar, ajuste manual y su test.
- Contenido: cómo se generan y validan preguntas y cartas desde los datos (una sola respuesta correcta, nada
  ambiguo, fuente detrás de cada dato, fotos exactas solamente) y los tamaños mínimos de cada banco.
- Pantalla a 3 metros y celular: tipografía, contraste, claro y oscuro, Wake Lock, sonidos propios
  (`social-music-composer`), movimiento reducido, accesibilidad.
- QA: simulación automática de partidas de 2, 3 y 4 equipos (duración, puntajes, que nunca se trabe), recorridos en
  `qa:flujos` y una prueba real en casa con gente antes de lanzar cada juego.
- Medición: eventos de GA4 sin datos personales.

Para el modo con celulares (sala con código) se suma `appsec-hardening-guardian`: es la primera pieza del sitio que
recibe datos de los visitantes en vivo.

## 6. Impacto en tráfico y retención (con calidad de primer nivel)

### De dónde partimos (GA4, 01 a 06/12)

448 sesiones de 400 personas (**1,1 sesiones por persona**: casi nadie vuelve), sesión promedio de **92 segundos**,
74 % celular. El sitio hoy se consulta y se va; no tiene un motivo para volver ni para quedarse.

### Cómo mueve los números un juego de fiesta

1. **Cada partida trae varias personas, no una.** Con celulares, cada jugador abre el sitio: una partida de 4
   equipos de 2 o 3 personas son 8 a 12 visitas, y todas ven la marca durante 40 minutos.
2. **Se vuelve por motivos reales.** El que fue anfitrión vuelve en la próxima juntada (feriado, cumpleaños, fin de año).
3. **Cada jugador es un anfitrión posible.** Al final: "Jugalo en tu próxima juntada" y la tarjeta del podio para compartir.
4. **Búsquedas de temporada.** Juegos para Navidad, Año Nuevo, cumpleaños o vacaciones en familia, con picos en
   diciembre y enero (volumen a medir por el analista SEO antes de afirmarlo). Diciembre de 2026 llega temprano para
   posicionar: el impacto de Google se espera desde el verano y sobre todo en 2027.

### Escenarios a 3 meses del lanzamiento (hipótesis para medir, no promesas)

| | Conservador | Base | Optimista |
|---|---|---|---|
| Partidas por mes | 150 | 600 | 2.500 |
| Visitas por partida (con celulares) | 6 | 8 | 10 |
| **Sesiones por mes de juegos** | ~900 | ~4.800 | ~25.000 |
| Jugadores que después son anfitriones | 3 % | 5 % | 8 % |
| Anfitriones que vuelven en 30 días | 20 % | 30 % | 40 % |
| Tiempo con la marca por partida | 40-60 min | 40-60 min | 40-60 min |

Lectura honesta:

- **Con una sola pantalla** cada partida es 1 sesión: el tráfico casi no se mueve. El modo con celulares es el que
  multiplica visitas.
- **No llega a la meta de 100.000 sesiones de diciembre** en ningún escenario. Sí puede cambiar la curva desde
  enero si se lanza a tiempo para las fiestas.
- **Lo que más cambia es la retención**: de una visita por persona a un público que vuelve en cada juntada, y una
  base para la que después sí tiene sentido una cuenta ("Guardá el historial de tu grupo").
- **Qué hace la calidad de primer nivel:** no trae gente por sí sola (eso lo hacen Google, las redes y el boca a
  boca); multiplica lo que pasa después. Un juego mediocre se juega una vez y no se recomienda; uno impecable se
  repite y se cuenta. Por eso la diferencia entre el escenario conservador y el optimista es casi toda calidad
  (partidas terminadas, anfitriones que repiten, jugadores que pasan a ser anfitriones), no publicidad.

### Cómo se mide (GA4, sin datos personales)

Partidas empezadas y **terminadas** (la métrica de calidad), duración real, equipos, jugadores que se suman por
celular, correcciones por partida (muchas = algo confuso), tarjetas compartidas, pasos a una ficha, salidas armadas
desde La Ruta y anfitriones que vuelven.

## 7. Orden recomendado

1. **Base común** (una vez, sirve para los 4): motor de puntaje con historial y corrección, equipos, retomar,
   reloj, modo tele, final con podio, `/juegos` y la skill `hagamos-juegos`.
2. **El Sombrero Porteño**: el más probado y el motor más simple; valida la base con gente real.
3. **Famoso por barrio**: antes, el curador completa la segunda fuente de los barrios de los 150 famosos, el dueño aprueba
   la lista y se consulta lo del derecho a la imagen.
4. **Tutti Frutti Porteño**.
5. **La Ruta Porteña**: el diferencial, con su motor de reglas sobre los datos del sitio.
6. **Modo celulares con código de sala**: el que multiplica el tráfico (sección 6), con aprobación aparte.

Cada juego sale solo después de: simulación automática de partidas de 2, 3 y 4 equipos (duración ≥ 40 min, puntajes
y correcciones sin errores), `npm run check` en verde, revisión en celular y tele en claro y oscuro, y una partida
real en casa.

**La decisión de fondo para el dueño:** lanzar con una sola pantalla es más rápido y más sólido, pero casi no suma
tráfico (cada partida es 1 visita). El modo celulares es lo que convierte cada partida en 8 a 12 visitas. Recomiendo
lanzar con una sola pantalla y tener el modo celulares como objetivo explícito, no como "algún día".

**Calendario:** la base común y el Sombrero con calidad de primer nivel no llegan con margen a Navidad. Mejor
lanzarlos bien para las juntadas de enero y el verano que apurados para el 24/12.
