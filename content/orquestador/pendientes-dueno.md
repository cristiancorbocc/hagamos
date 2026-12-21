# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta pegar un paso en la rutina de redes de la nube** (20/12/2026; actualizado 21/12: hoy tampoco se escribió el informe de las 06:00). El 19 y el 20/12 la corrida de las
  06:00 no escribió el informe de datos (54 h sin él), así que las piezas de mañana se deciden sin mirar qué funcionó.
  La causa: el prompt de la rutina no trae ese paso (solo lo tiene el comando `social-8x4.md`). Yo ya lo sumé al texto
  de `docs/RUTINAS_NUBE.md`, y hoy el informe lo escribió el equipo de redes a mano. Lo que necesito de vos, paso a
  paso: 1) entrá a claude.ai/code y abrí **Rutinas** (Routines); 2) abrí la rutina **«06:00 y 14:00 — Social Media
  Manager»** y tocá **Editar**; 3) en el texto, buscá la línea que empieza con `2. \`node scripts/social/cobertura.mjs`
  y, justo arriba, pegá la línea que empieza con «1 bis. PASO 0» de `docs/RUTINAS_NUBE.md` (en GitHub: abrí ese
  archivo, buscá «PASO 0» y copiá la línea entera); 4) tocá **Guardar**. Salió bien si mañana a las 07:00 en GitHub →
  `content/social/datos/informe.md` la primera línea dice `2026-12-21`.
- 👤 **Che, falta tu ok a los videos de hoy que esperan revisión** (18/12/2026; reemplaza el pedido de moldes del
  16/12: desde hoy los arma solo `moldes-auto.yml`, gracias). A las 11:37 la cola del viernes tenía 08:00 (salió 10:16,
  138 min tarde), 18:30 Galería Güemes y el largo de YouTube; **12:30, 15:30, 20:30 y 22:00 seguían sin pieza** y el
  sábado 08:00 también. Un turno sin tu ok queda vacío (tu regla). Lo que propongo: que la rutina de redes escriba los
  archivos de contenido un día antes (próximo paso de ESTADO) así el ok lo das la noche anterior y no a la hora del
  turno. Paso a paso para hoy: 1) en GitHub entrá a `remotion/moldes/auto/salida/` y abrí cada `2026-12-18….hoja.jpg`
  y su `.mp4`; 2) en tu sesión de Claude Code en la compu decí «ok al video 2026-12-18-X» (o qué cambiar); 3) salió
  bien si en GitHub → `content/social/cola/` aparece `2026-12-18-X.json` antes de la hora del turno.
- 👤 **Che, faltan las destacadas de Instagram con Albus** (11/12/2026). Son la vidriera del perfil para quien llega
  por un reel. Instagram no deja crearlas por la API y vos elegiste armarlas desde la app (DECISIONS 11/12). Tapas:
  `content/social/presentacion/albus/destacadas/` (Qué es, Hoy, Gratis, Barrios, Historias, Escapadas). Paso a paso:
  1) subí una historia (para "Qué es", el video de presentación vertical) y tocá **Destacar**, después **Nueva**, y
  ponele el nombre; 2) mantené apretada la destacada y tocá **Editar destacada**; 3) tocá **Editar portada** y elegí
  la tapa. Sale bien si en el perfil se ven las seis con Albus.
