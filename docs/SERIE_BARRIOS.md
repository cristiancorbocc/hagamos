# Serie «Buenos Aires, barrio por barrio»

Micro documentales de YouTube (16:9, unos 4 minutos), uno por barrio, con lista propia. Capítulo de referencia: **San Telmo** (aprobado por
el dueño el 25/12/2026: «Completamente enamorado del vídeo. Me encanta esta saga»). Las reglas cortas están en `docs/REDES_MOLDES.md`,
formato 15; acá está el cómo y el porqué.

## Ritmo y calendario

Un capítulo **cada 3 días** (dueño, 25/12/2026: «uno cada 3 días en vez de cada semana»; reemplaza los viernes y el 01/01 de La Boca).

25/12 San Telmo · 28/12 La Boca · 31/12 Palermo · 03/01 Recoleta · 06/01 Chacarita · 09/01 Belgrano · 12/01 Barracas · 15/01 Retiro.

Todos tienen 14 lugares o más en el sitio. El dueño ve cada video antes de que salga (huella del archivo exacto), así que tiene que estar
listo **el día anterior**. Si uno no llega con esta calidad, se corre la fecha: no se baja el nivel. El orden se revisa con la retención.

## Estructura fija

| Bloque | Qué va | San Telmo |
|---|---|---|
| Apertura (0:00–0:31) | Plano secuencia ilustrado, sin fotos, igual en todos | Calle de noche → tango → casona → 1816 → túnel → título → años → 5 planes |
| Dónde queda (0:31–1:00) | Mapa animado: límites, tamaño, calle principal, origen del nombre | Al sur del centro, 1,2 km², Defensa, San Pedro González Telmo |
| Historia (1:00–2:51) | 4 o 5 momentos por año, con fuente | 1816, Casa Mínima, 1871, 1970, 1985 |
| 5 planes (2:51–3:44) | Numerados, con ficha en el sitio; sin precios ni horarios | Mafalda, Mercado, El Federal, Parque Lezama y MHN, la feria |
| Remate y cierre (3:44–4:06) | «¿Cuál es para vos?», la respuesta a la pregunta y el sitio | «Las familias ricas se fueron. La historia se quedó.» |

- **Guion de la apertura:** «Hay un barrio de Buenos Aires que…» · una escena de hoy · quiénes vivieron ahí · el giro · un hecho histórico
  con lugar y fecha · un secreto que se resuelve más adelante · «Esto es <barrio>. Esta es su historia. Y al final, cinco planes para vivirlo.»
- **Un dato plantado** al principio que vuelve (el arroyo; el secreto bajo la casa).
- **Albus**: 4 o 5 apariciones de pocos segundos, reaccionando a la escena. Nunca habla ni tapa el dato.
- **Voz** de Elena: +3 % en la apertura, +13 % en el resto. **Música** de Pixabay sin Content ID, cortina fija baja. Mezcla a −14 LUFS.
- **Fotos** (después de la apertura): Commons, con autor en pantalla y en la descripción, sin repetir de otros largos.

## Cómo se arma

1. Investigar: oficial primero (Turismo de la Ciudad, Gobierno, Nación); lo dudoso queda afuera. Ficha en `remotion/moldes/piezas/`.
2. `guion.json` por bloques → `voces.py` → `puntuar.py` (tiempos de cada palabra: todas las escenas se atan a la voz).
3. Fotos con `bajar.mjs` y `prep.py`; escenas en `partes/` → `armar.py` genera el `Doc`. Copias en `remotion/moldes/herramientas/barrios/`.
4. Apertura: `remotion/moldes/src/AperturaBarrio.tsx` recibe los tiempos de la voz, nombre, capítulo, lugar y fecha. **Falta separar los
   dibujos de San Telmo** (tango, casona, 1816, túnel) para que cada barrio traiga los suyos: es lo primero de La Boca.
5. Mirar cuadros (`cuadros.mjs`, `hoja.py`) antes de renderizar; `render.mjs`, `control.sh` y dos pasadas a menos de 100 MB.
6. Mandarle al dueño copia 720p (<30 MB) y miniatura. Con su sí: pieza `AAAA-MM-DD-9`, `lista: "barrio-por-barrio"`, sello y huella.
7. Después de publicado, borrar el mp4 de `content/youtube/`.

## Bitácora de San Telmo (25/12/2026): qué pidió el dueño y qué cambió

| Versión | Qué tenía | Qué dijo el dueño | Qué cambió |
|---|---|---|---|
| Guion inicial (2:53) | Historia y 5 planes | «Una presentación del barrio primero… un poco de historia, donde queda y finalmente qué se puede hacer. Que sea realmente entretenido pero que enseñe» | Se sumó el mapa animado, el nombre, el río y el bloque de 1985 (El Zanjón) |
| Mismo día | Albus solo en el cierre | «Que apareciera Albus con personalidad, con mejores animaciones… pero tiene que ser un detalle» | Carreta, Casa Mínima, túnel con linterna y cúpula del Mercado |
| v1 (3:54) | Apertura con carteles gigantes y golpes | «Me gusta el video, pero no el inicio. Me gustaría que se presente San Telmo más como un documental» | Relato nuevo y pausado, franjas de cine, planos lentos, título «Capítulo 1» |
| v2 (4:06) | Apertura con fotos | «Me encantó el relato de la presentación. Pero… una visual mejor para el inicio. No quiero que uses fotos» | Plano secuencia ilustrado, sin fotos; la voz no se tocó |
| v3 (4:06) | La publicada | «Completamente enamorado del vídeo. Me encanta esta saga» | Aprobada |

**Aprendido:** la apertura es lo que más pesa; se le muestra primero al dueño. Nada de texto gigante para abrir. Ilustración propia antes que
fotos quietas. El relato y la visual se corrigen por separado.

## Versión vertical para Instagram y TikTok

Dueño, 25/12/2026: «¿podemos tener algo así para Instagram y para TikTok también?», y al proponérselo: «Si». **Es contenido adicional a los
6 videos diarios ya programados** (dueño, 25/12): nunca reemplaza un turno.

- **No es el horizontal recortado:** es una pieza propia de **60 a 70 s**, sin fotos. La primera medía 42 s, por el máximo de 45 de
  `video-por-red.json`; el dueño la vio corta (25/12: «No es poco? No deberían ser más largos?»). Ese máximo sigue para los videos de
  planes, no para esta serie. Se alarga con más historia, nunca con relleno. Voz de Elena a +7 %, más pausada.
- **Una sola imagen que cambia de época.** En San Telmo, una casa cortada al medio: la vereda arriba y lo que hay bajo tierra abajo. A la
  derecha de la cuadra aparecen el puerto y el arroyo.
  Cada barrio busca la suya (La Boca puede ser un conventillo de chapa y el Riachuelo).
- **Una sola historia, la más fuerte del capítulo**, con los mismos datos y fuentes. El resto queda para el video completo.
- **Un guion por red.** Instagram la cuenta en orden y cierra con «guardalo» y «mandáselo a alguien que ame la historia». TikTok empieza
  por lo más raro («Un hombre compró una casa abandonada…») y termina en una pregunta que vuelve al inicio. Barrio y ciudad en la primera frase.
- **Cierre:** «Historia completa en YouTube», en pantalla y en el texto.
- **Cómo sale:** el dueño sube los dos archivos a mano. Instagram, porque la cuenta nueva no usa API; TikTok, porque su bandeja acepta
  hasta 5 envíos sin publicar en 24 h y ya la usan los 6 diarios.
- **Fuentes:** `remotion/moldes/herramientas/barrios/vertical/` (usa los dibujos de `AperturaBarrio.tsx`).
