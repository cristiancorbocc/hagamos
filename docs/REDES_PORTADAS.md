# Portadas de redes: caricaturas propias

Dueño, 29/12/2026: «la portada también es la cara de la tienda», «tiene que haber cierta armonía entre todas», «algo medio
caricaturesco […] que pueda expresar y comunicar la personalidad de la marca. No una templetización como veo en todos lados».
Y al ver la segunda versión: «Me gustó bastante […] pero llévalo más a lo porteño».
**Estado: estilo aprobado el 29/12/2026. Cada portada se publica solo con el sí del dueño; arranca con las piezas del 01/01/2027.**

## Quién habla

Che, hagamos es esa amiga que conoce todo Buenos Aires y te lo cuenta con las manos: divertida, con calle y con criterio (la voz de
`docs/REDES_PLAYBOOK.md`). Se ríe de lo que nos pasa a todos, nunca de alguien.

## Cómo es una portada

0. **Sale de su video** (dueño, 01/01/2027: «tenés que armar las portadas acorde a los videos»). Antes de dibujar se lee el guion
   (`remotion/moldes/auto/piezas/<stem>.json`): el título es su gancho, el dibujo muestra lo que se ve en el video y el chiste va en el remate.
   Los lugares se dibujan mirando fotos reales. Al dueño se le muestra cada portada con la hora y el tema de su video.
1. **Es un chiste del lugar, no el retrato del edificio.** Un porteño lo entiende sin leer el epígrafe. Si el dibujo sirve para otro
   lugar u otra marca, se descarta.
2. **Dos tiempos:** arriba, el pie («¿LONDRES?»); abajo, en la franja negra, el remate («MICROCENTRO, PAPÁ»).
3. **Personajes con manos y nariz enormes.** La mano cuenta la escena: el montoncito, los dedos cruzados, los que señalan para tres lados.
4. **Tinta de pincel** de grosor desparejo, colores planos apenas corridos del trazo y papel con grano. Un color de fondo por portada.
5. **Se entiende a 130 px**, el tamaño del perfil. Dos portadas pegadas no repiten fondo ni tipo de personaje.

## El tono: sátira, nunca naif

Dueño, 29/12/2026: «Me gusta esto satírico, irónico […] no quiero que sea un humor inocente o naif».

1. **Cada chiste tiene una mirada:** señala una costumbre o una contradicción porteña que todos reconocemos. Si solo es simpático, no va.
2. **Nos reímos de nosotros o de la situación.** Nunca de personas reales, de grupos ni del lugar que recomendamos.
3. **Nada que ablande:** animalitos tiernos, cachetes rosados, sonrisas porque sí. Se quedan solo si cargan el chiste.
4. **Cara seria, remate filoso.** El personaje no sabe que es gracioso.

## Que se note que es Buenos Aires

La prueba: tapando el logo y el nombre del lugar, ¿se nota? Sale de cuatro cosas.

1. **Lo que dicen:** como se habla en la calle («puro verso», «sin poner un mango», «y no la baja nadie»), sin lunfardo de museo.
2. **Quiénes son:** tipos que se reconocen al instante: el tachero, la vecina con ruleros, el encargado que quiere cerrar.
3. **Qué los rodea:** uno o dos detalles reales por portada (sifón, café con medialunas y vasito de soda, colectivo, cartel de esquina). Un
   detalle no se repite en portadas seguidas; el mate tampoco.
4. **La franja:** guarda y letra con relieve, un guiño propio al fileteado.

## Lo que no va

- Tango, Obelisco o mate puestos porque sí. Escudos de clubes y marcas ajenas.

- Mezclar fotos y dibujos en las portadas. Ilustración plana de ciudad, rayos de sol, pines de mapa.
- Personas reales, personajes conocidos o el estilo reconocible de un autor. Nada que se burle de un origen, un cuerpo o un oficio.
- Un dato sin fuente: los que aparecen salen de las `fuentes` de la pieza.
- Albus: `docs/ALBUS_PERSONAJE.md` no permite otro estilo de dibujo.

## Todas juntas: la grilla de Instagram y de TikTok

Dueño, 29/12/2026: «necesito que tengan correlación entre todas las que vayamos publicando […] que se vea lindo el feed, no como portadas
aisladas». No se continúan entre sí: comparten un sistema.

**Lo que nunca cambia (el hilo que las une)**
- La franja negra empieza siempre a la misma altura (y 1066 de 1440), así en cada fila se arma una línea continua.
- El título va siempre arriba, en la misma letra y con el mismo peso; el remate, amarillo con relieve naranja; guarda, lugar y firma, en el mismo lugar.
- Mismo pincel, mismas tintas y mismo papel.

**Lo que rota**
- **Fondo, paleta cerrada de seis.** De la marca: naranja `#FF4A1C`, sol `#FFC21A` y papel `#F6EAD6`. De mezclarla y de su opuesto: rosa `#F79A83`,
  agua `#8CCBB8` y petróleo `#24505E`. No se suman otros fondos.
- **Encuadre:** `uno` (un personaje), `dos` (dos que se cruzan) y `manos` (las manos cuentan el chiste).

**Regla de vecinas.** En una grilla de tres por fila, la de al lado salió una publicación antes; la de abajo, tres; las diagonales, dos y cuatro.
1. El fondo no se repite en las últimas cuatro.
2. Al lado y arriba cambia también el grupo de color (fuerte, claro, frío) y el encuadre, siempre que se pueda.

Mira lo último publicado y no un dibujo fijo: si una no sale o sale en otro orden, la cuenta se hace igual. El fondo que toca lo dice
`node scripts/social/feed-armonia.mjs --fondo AAAA-MM-DD HH:MM uno|dos|manos`, **antes** de dibujar. Los quiebres salen con
`node scripts/social/feed-armonia.mjs AAAA-MM-DD`.

**Cruce con diciembre.** Las portadas viejas cuentan con su color (naranja, papel, noche): las primeras caricaturas arrancan con otros.

**Recorte.** El archivo mide 1080×1920; las dos grillas muestran el 3:4 del medio (y 240 a 1680). Todo lo que se lee va ahí, y abajo el lugar
y la firma terminan en y 1543, porque el contador de vistas empieza en 1557 (dueño, 01/01/2027: «Sí, acomoda el nombre y la firma»). El remate va de
y 1376 a 1497.

**Ícono de video** (dueño, 01/01/2027: «las portadas quedan no legibles por el logo de repro de video […] Para que la letra quede legible»). Instagram
lo pone arriba a la derecha: x 887 a 1014, y 296 a 447. Desde las piezas del 02/01 el título va entre x 66 y 850, achicado en bloque y pegado a la
izquierda, y en ese rincón queda solo el fondo liso. Lo controla `feed-armonia.test.ts` (`tintaBajoIcono`, en `portada.mjs`).

**TikTok.** El video llega a la bandeja sin portada: si no se elige la imagen en «Portada» al publicar, TikTok muestra un cuadro del video.

**En la pieza:** `"portada": { "caricatura": { "fondo": "sol", "encuadre": "dos" } }` y el dibujo en `public/redes/p/<stem>/portada.jpg`. El robot lo usa
tal cual y no lo pisa, tampoco cuando redibuja las placas; si falta el archivo, sale la portada de siempre.
