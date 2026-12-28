# Auditoría de procesos · 28/12/2026

Pedida por el dueño: qué funciona, qué no, por qué y cómo se mejora. Medido con las corridas reales de GitHub, las tareas
de la compu, las rutinas de la nube y los archivos que deja cada una. Horas de Buenos Aires.

## La causa de fondo

Los robots miraban si **ellos** habían corrido, pero nadie miraba si **al dueño le había llegado** lo prometido. Un reporte
podía salir seis horas tarde, quedar solo en el repositorio o cortarse por un permiso, y nadie lo decía.

## Lo que no funcionaba

| Proceso | Qué pasaba | Por qué | Qué se hizo |
|---|---|---|---|
| Análisis semanal de contenido | El dueño nunca lo recibió | El resumen de los lunes tiene más de 600 líneas, queda en el repositorio y no se manda; el lunes 28/12 a las 11:45 todavía no había corrido, el 14 y el 21/12 falló | Informe nuevo de una página (`scripts/social/analisis-semanal.mjs`): semana contra la anterior y contra toda la historia, por red, con las pruebas. Llega por mail |
| Pruebas de la semana | Había una sola, y medía Instagram, que no se puede leer solo desde el 24/12 | Nadie la revisó al pausar Instagram | Pasó a TikTok. Los lunes el robot completa hasta dos pruebas y las cierra solo |
| Reporte diario y semanales | Salían entre 3 y 9 horas tarde | GitHub atrasa lo programado | Los pide el robot de redes después del turno de las 08:00, que sí es puntual, y reintenta si fallan (`scripts/pedir-a-horario.mjs`) |
| Respuesta de mails (09:00) | Se cortó 11 veces entre el 10 y el 28/12 | Quedaba esperando un permiso que nadie veía. El patrón apunta a que escribía en una carpeta protegida | El registro y las instrucciones viven en otra carpeta, comandos de a uno. **Falta verla terminar una corrida** |
| Consultas comerciales por mail | Se anotaban en la planilla y nadie avisaba ni contestaba | La tarea de contactos solo lee y la de las 09:00 solo sabía de difusión | Modelo D con el criterio del dueño, y aviso al celular de todo mail que lo espera |
| Reporte al anunciante (lunes 09:00) | Salía, pero el dueño no se enteraba | Sin aviso y fuera de la tabla de `ESTADO.md` | Aviso al celular: salió, rebotó o no salió |
| Pistas de Instagram (91 cuentas) | Corre a horario, pero no lee ninguna desde el 24/12. La primera versión de esta auditoría la daba por buena: error | Apunta a la cuenta que Meta cerró, y nadie miraba el resultado | El parte avisa si no leyó. 👤 Cargar el token y el número de @chehagamos.ba |
| Threads | Sin publicar desde el 27/12 22:00 | El cambio de contraseña anuló el permiso | 👤 Renovarlo: pasos en `content/orquestador/pendientes-dueno.md` |
| Instagram | 0 piezas medidas en la cuenta nueva | Va a mano y se mide con capturas | 👤 Mandar las capturas de los lunes |

## Lo que funciona con reparos

| Proceso | Reparo | Mejora |
|---|---|---|
| Publicación de redes | 83 % en hora del 21 al 27/12; el 27/12 dos turnos salieron más de 80 minutos tarde | Threads explica buena parte. Volver a medir el lunes 04/01 |
| Agenda de las 03:30 | Falló el 26 y el 27/12; la corrida siguiente anduvo | La vigila la alarma. Si falla un tercer día, buscar la causa |
| Examen de fichas | «100 % bien» sale de 3 fichas: 27 de 30 quedan para mirar a mano | El orquestador completa las 27; hasta entonces el número no vale |
| TikTok | 31 de 43 videos de la semana salieron sin texto | TikTok no deja cargarlo desde la bandeja: 👤 pegarlo al publicar |
| Reel para subir a mano a Instagram | Lo mandan dos veces: tareas de la compu y rutinas de la nube, a la misma hora | 👤 Elegir cuál queda |
| Capítulo de barrios 48 h antes | Se cortó el 26/12, también esperando un permiso | Mirar si se repite |
| Fotos de lugares, retención de YouTube, banco de fotos | Salen varias horas tarde | No le afecta a nadie: queda así |
| Costo confirmado en la agenda | 58 % contra una meta de 80 % | Sigue el lector de páginas de cada plan |

## Lo que funciona bien

Las 14 rutinas de la nube (curadores, guardianes, SEO, contenido nuevo, orquestador), analytics y guardián a horario,
Pinterest (5 por día), YouTube, Facebook, subida del sitio, agenda desde la compu, pedido de fotos a lugares, citas en
IAs y respaldo al Drive.

## Cómo no vuelve a pasar

1. **Control de lo prometido:** el orquestador mira cada día a las 11:30 si salieron de verdad los reportes y el análisis
   (`scripts/compromisos.mjs`). Si falta uno, el parte queda en rojo.
2. **Lo que se le promete al dueño va a la tabla de `ESTADO.md`** con hora y con cómo se entera. Sin eso no está terminado.
3. **Límite conocido:** el orquestador corre en la nube y no ve las tareas de la compu (mails, reporte al anunciante). Esas avisan
   solas al terminar, pero si se cortan no avisan.

## Para medir el lunes 04/01/2027

- Que los tres reportes hayan llegado antes de las 08:40.
- Que la tarea de mails haya terminado los siete días.
- Cómo van las dos pruebas de la semana.
