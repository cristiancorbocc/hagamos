# Marca “Che, hagamos”

**Estado:** sistema visual implementado en la app (beta). **El nombre es provisional:** antes de invertir en él hace falta la búsqueda de marca en el INPI (clases de software y entretenimiento) y revisar dominios y redes.

## 1. Idea de marca

**“Che, hagamos”** es como empieza todo plan en Buenos Aires: alguien escribe al grupo. La marca es ese mensaje. Promesa: **de “che, ¿qué hacemos?” a “dale” en un minuto.**

- **Personalidad:** porteña, rápida, cómplice, con humor. Nunca canchera con el usuario ni condescendiente.
- **Voz:** se habla de **vos** a quien usa la app y de **ustedes** cuando se habla del grupo (“¿Cuánto quieren gastar?”). Frases cortas y verbos de acción.
- **Vocabulario propio:** “Dale, mostrame”, “Tres planes que pintan”, “¡Un golazo!”, “Zafó”, “Ni ahí”, “¡Bien ahí!”, “Mostrame otros”.
- **Límites:** nada de lunfardo que excluya a quien viene de otra provincia o país; claridad antes que chiste en las acciones críticas (borrar datos, comprar entradas, errores); nada sexual ni de alcohol obligatorio.

## 2. Color: decisiones y evidencia

### Lo que dice la evidencia (y lo que no)

1. **Saturación y luminosidad pesan más que el tono.** En el estudio de Valdez y Mehrabian (1994), la saturación y el brillo explicaron gran parte de las respuestas de placer, activación y dominancia; los colores más saturados generan más activación. Gorn y colegas (1997) encontraron en publicidad que más saturación se asocia con más entusiasmo. → **Elegimos un acento muy saturado** para una marca de salir y hacer cosas.
2. **Rojos y naranjas se asocian con “excitación” como personalidad de marca.** Labrecque y Milne (2012) mostraron que el rojo se vincula con la dimensión *excitement*, y el azul con *competence*. → Para entretenimiento, **naranja-rojo** encaja mejor que el azul corporativo de casi todas las apps de servicios.
3. **El significado del color depende del contexto.** La revisión de Elliot y Maier (2014, *Annual Review of Psychology*) advierte que la evidencia sobre “qué significa cada color” es todavía limitada y depende del contexto. → No prometemos efectos mágicos: usamos el color para **atención y reconocimiento**, no para manipular.
4. **Lo distinto se recuerda y se encuentra.** El efecto de aislamiento (von Restorff, 1933) muestra que el elemento que se diferencia del resto se recuerda mejor. Romaniuk (2018) muestra que los **activos de marca distintivos y consistentes** (un color propio usado siempre igual) aceleran el reconocimiento. → **Un solo color de acento**, siempre en el mismo rol: “esto es lo que tocás”.
5. **Legibilidad no negociable.** WCAG 2.2 AA exige 4.5:1 para texto y 3:1 para componentes. → Todos los pares de colores se verifican automáticamente en `src/styles/contrast.test.ts`, en modo claro y oscuro.

### Raíz cultural
El **fileteado porteño** (patrimonio cultural inmaterial de la humanidad, UNESCO 2015) usa colores saturados sobre fondos oscuros. Nuestro naranja sobre la “noche porteña” del modo oscuro toma esa energía sin caer en lo folclórico.

### Paleta

| Token | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--brand` (naranja fileteado) | `#FF4A1C` | `#FF4A1C` | **Único** acento: botones principales, selección, logo |
| `--on-brand` | `#121212` | `#121212` | Texto sobre el naranja. El blanco da 3.4:1 y no alcanza AA; el negro da 5.6:1 |
| `--accent` | `#C42B0E` | `#FF7A57` | Links, foco y texto de acento sobre fondo (el naranja puro no alcanza 4.5:1 como texto sobre claro) |
| `--paper` / `--surface` | `#F6F5F2` / `#FFFFFF` | `#0B0B0C` / `#18181B` | Fondos neutros (dejan brillar al acento) |
| `--ink` / `--ink-muted` | `#121212` / `#5B5B5F` | `#F5F5F7` / `#A1A1AA` | Texto |
| `--sun` | `#FFC21A` | `#FFC21A` | Etiquetas secundarias (Borrador, Gratis), nunca botones |
| `--error` / `--success` | `#B3261E` / `#1B7F4B` | `#FF8A80` / `#4ADE80` | Estados |

**Regla de oro:** si todo es naranja, nada es naranja. En cada pantalla hay **una** acción principal en naranja.

## 3. Tipografía, forma y movimiento (“nivel Apple”)

- **Tipografía del sistema:** SF Pro en iPhone y Mac, Segoe en Windows, Roboto en Android. Cero descargas (más rápido y más privado) y se siente nativa en cada equipo.
- **Títulos:** peso 800, interletra negativa (-0.03em), grandes (44 a 60 px en portada). Jerarquía clara con muy pocos estilos.
- **Formas:** radios generosos (14 px en controles, 22 px en tarjetas), sombras suaves, mucho aire.
- **Tacto:** al tocar, los botones se achican un 2 a 3 % (180 ms, curva suave); se desactiva con “reducir movimiento”.
- **Logo:** globo de diálogo naranja con tres puntos (“alguien está escribiendo…”) y la palabra **che,** en acento seguida de **hagamos**. Es provisional, igual que el nombre.

## 4. Checklist de calidad visual (para cada cambio)

1. Una sola acción naranja por pantalla.
2. Contraste verificado por las pruebas (claro y oscuro).
3. Áreas táctiles de 44 px como mínimo.
4. Sin desborde horizontal a 320, 360, 390 y 768 px y en escritorio.
5. Textos en voz porteña, pero claros en errores, pagos y datos.
6. Funciona con teclado y lector de pantalla, y con “reducir movimiento”.

## Referencias

- Elliot, A. J., & Maier, M. A. (2014). Color psychology: Effects of perceiving color on psychological functioning in humans. *Annual Review of Psychology, 65*, 95–120.
- Gorn, G. J., Chattopadhyay, A., Yi, T., & Dahl, D. W. (1997). Effects of color as an executional cue in advertising: They're in the shade. *Management Science, 43*(10), 1387–1400.
- Labrecque, L. I., & Milne, G. R. (2012). Exciting red and competent blue: The importance of color in marketing. *Journal of the Academy of Marketing Science, 40*(5), 711–727.
- Romaniuk, J. (2018). *Building Distinctive Brand Assets*. Oxford University Press.
- Valdez, P., & Mehrabian, A. (1994). Effects of color on emotions. *Journal of Experimental Psychology: General, 123*(4), 394–409.
- von Restorff, H. (1933). Über die Wirkung von Bereichsbildungen im Spurenfeld. *Psychologische Forschung, 18*, 299–342.
- W3C (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*.
- UNESCO (2015). *Filete porteño in Buenos Aires, a traditional painting technique*. Lista representativa del patrimonio cultural inmaterial.
