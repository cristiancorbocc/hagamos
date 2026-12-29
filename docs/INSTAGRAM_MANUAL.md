# Instagram a mano (cuenta nueva)

**Cuenta: [@chehagamos.ba](https://www.instagram.com/chehagamos.ba/)**, creada por el dueño el 24/12/2026, profesional (Empresa).

Dueño, 24/12/2026: el soporte de Meta le dijo que el problema con @chehagamos fue usar la API en una cuenta nueva. Se
abre otra cuenta y **el primer y el segundo mes se sube a mano**; después se evalúa volver a la API.

## Reglas
- **Por la API solo se lee; nunca se sube** (dueño, 28/12/2026: «no vamos a subir absolutamente nada vía API […] lo vamos a seguir subiendo de
  manera manual»). La cuenta se conecta (`IG_TOKEN`; el número lo encuentra el robot por la página de Facebook) para dos lecturas, las menos posibles: las 91 cuentas de planes (`scripts/redes-pistas.mjs`, 13 por
  noche: cada una, una vez por semana) y los números de los reels propios (`publish.mjs`, los lunes antes del análisis; dueño: «sí quiero la API para bajar información»). `content/social/PAUSA-instagram` queda puesto hasta que el dueño lo diga: con ese archivo, `frenoEscrituraIg` corta
  publicar, responder y borrar. Ninguna herramienta de terceros.
- **Misma frecuencia que las otras redes desde el 25/12/2026** (dueño, 24/12). Una tarea de la PC por horario (dueño, 28/12: «Sí, separalas»; con una sola, charlar en su conversación frenaba las siguientes) le manda al dueño, en cada turno,
  «el video, la imagen de portada, el texto y nada más» (`che-hagamos-reel-0800`, `-1230`, `-1530`, `-1830`, `-2030` y `che-hagamos-reel-instagram-en-punto` a las 22:00; 12:30 y 20:30 solo en diciembre; bajan con
  `C:\Users\ACER\HAGAMOS_reels-a-mano\bajar.mjs`). Necesitan la PC prendida y Claude abierto. Claude había sugerido uno por día.
- **Texto corto siempre** (dueño, 24/12/2026: «Mandame breve descripción y hashtag siempre»): una o dos frases, 4 hashtags y una
  línea de créditos de música y fotos (la pide la licencia).
- Todo sale de https://www.chehagamos.com/redes/p/textos: video, portada y texto. La arma `scripts/social/captions.mjs`.

## Cada día, desde el celular
1. Abrir la página y buscar la pieza de hoy con ⭐.
2. Descargar video, descargar portada y copiar el texto.
3. Instagram → + → Reel → elegir el video → Siguiente (sin sumar música: ya la trae).
4. Editar portada → elegir la portada descargada. Pegar el texto. Compartir.

Desde el 28/12/2026 los números los baja la API. Lo de abajo queda de respaldo por si la lectura falla o deja reels sin reconocer (`sinPieza`).

## Cómo aprende con capturas (dueño, 25/12/2026: «Usemos sólo esos datos para hacer el análisis e ir aprendiendo»)
1. Una vez por semana (lunes) el dueño manda por chat capturas del Panel profesional: resumen de 7 días y la lista de reels por
   visualizaciones, alcance, guardados y compartidos; de los dos mejores, sus estadísticas (retención y seguidores).
2. Quien las recibe arma la lectura (formato arriba de `scripts/social/instagram-manual.mjs`), pieza por pieza con el turno de la cola. **Dato
   que no se lee en la captura, no se carga.** Los verticales de barrios van con `molde: "barrio-por-barrio"` y su `tema`.
3. `node scripts/social/instagram-manual.mjs <lectura.json>` y después `node scripts/social/analyze-learnings.mjs`: actualiza los pesos, el
   plan del día y `LEARNINGS.md`. Al dueño: qué repetir, qué cambiar y una sola prueba para la semana.
4. Con 12 reels leídos a las 24 h o más decide **solo** la cuenta nueva. Hasta ahí sigue de referencia lo aprendido con la anterior: soltarlo
   sin datos nuevos hundía a «Gratis y bueno» de 1,58 a 0,69. Las dos cuentas nunca se promedian juntas.
5. Seguidores, bio y destacadas se leen del perfil público, sin sesión. Nada de herramientas de terceros.

## Al volver a la API (no antes de fines de febrero de 2027, con OK del dueño)
Conectar la cuenta nueva, borrar `PAUSA-instagram`, empezar con una pieza por día y subir de a poco.
