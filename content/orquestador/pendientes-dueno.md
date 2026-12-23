# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta la clave de Bing** (23/12/2026). Sin ella el robot de las 04:30 no puede bajar las búsquedas y páginas
  de Bing. Paso a paso: 1) entrá a bing.com/webmasters con chehagamos@gmail.com; 2) arriba a la derecha tocá **Settings**
  (el engranaje) → **API Access**; si pide aceptar los términos, leelos y aceptalos; 3) tocá **API Key** → **Generate API
  Key** y copiala (no la pegues en ningún chat); 4) entrá a github.com/cristiancorbocc/hagamos/settings/secrets/actions →
  **New repository secret**; 5) en **Name** poné `BING_WEBMASTER_API_KEY`, en **Secret** pegá la clave y tocá **Add
  secret**. Salió bien si aparece en la lista y, después de correr «Analytics diario», existe `content/analytics/bing.json`.
- 👤 **Che, falta pegar un paso en la rutina de redes de la nube** (sigue pendiente desde el 20/12/2026; actualizado 22/12 11:30: el 22/12 el informe lo volvió a escribir a mano el manager). Del 19 al 22/12
  la rutina de las 06:00 y 14:00 no escribió el informe de datos, así que las piezas se eligieron sin mirar qué
  funcionó. La causa: el prompt de la rutina no trae el PASO 0 (solo lo tiene `social-8x4.md`) y solo vos lo podés
  editar. Desde el 22/12 `cobertura.mjs` lo avisa arriba de `cobertura.md`, que la rutina lee siempre; pegarlo en la
  rutina queda como refuerzo. Paso a paso: 1) entrá a claude.ai/code y abrí **Rutinas** (Routines); 2) abrí la rutina
  **«Che, hagamos: Social Media Manager + equipo»** y tocá **Editar**; 3) buscá la línea que empieza con
  `2. \`node scripts/social/cobertura.mjs` y, justo arriba, pegá la línea «1 bis. PASO 0 …» de la sección de redes de
  `docs/RUTINAS_NUBE.md`; 4) tocá **Guardar**. Salió bien si después de la corrida siguiente la primera línea de
  `content/social/datos/informe.md` dice la fecha de ese día.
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
