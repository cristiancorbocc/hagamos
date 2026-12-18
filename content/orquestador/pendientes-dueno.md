# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, faltan los moldes de redes del viernes 18/12** (pedido el 16/12/2026; el 17/12 salió con tus 6
  moldes, gracias). Mañana a las 08:00 no hay pieza y el resto del viernes tampoco: la cola del 18/12 solo tiene el
  largo de YouTube de las 09:00 (`2026-12-18-9`). Sin molde, el turno queda vacío (tu regla del 14/12) y la nube no
  puede armarlos (no tiene Remotion ni la voz de Elena). El viernes es el día que más se buscan planes del finde. Lo
  que propongo: hoy, la misma sesión en tu compu que armó los del 17/12, con «Armá tu salida» adentro (quedó para el
  18/12 en ESTADO). Paso a paso: 1) en tu compu abrí Claude Code en la carpeta `hagamos`; 2) pegá este pedido: «Armá
  los 6 moldes del 18/12 según docs/REDES_MOLDES.md, sección Cómo sale un molde hoy, con Armá tu salida en uno de
  ellos, y cargalos con scripts/social/pieza-molde.mjs en los stems 2026-12-18-3 (08:00), 2026-12-18 (12:30),
  2026-12-18-6, -7, -8 y -4 (22:00, comercial de marca)»; 3) cuando termine, en PowerShell, dentro de la carpeta,
  corré `& "C:\Users\ACER\.local\node\node.exe" scripts/social/validate.mjs 2026-12-18`. Salió bien si no
  muestra errores y en GitHub → `content/social/cola` aparecen los archivos `2026-12-18…`. Sigue abierta la pregunta
  de qué sale un día sin moldes: respondeme «placas sí» o «silencio».
- 👤 **Che, falta volver a pegar el código del reloj de Cloudflare** (16/12/2026; el pegado del 13/12 ya funciona,
  gracias). La alarma de robots caídos tiene que correr cada 15 min, pero GitHub la larga unas 2 veces por día: hoy el
  aviso #37 del CI te llegó 3 h tarde y siguió abierto horas después de volver a verde. El Worker nuevo pide la alarma
  en cada turno de redes (unas 16 veces por día). Esta vez no hay que tocar la cron. Paso a paso: 1) entrá a
  dash.cloudflare.com → **Workers & Pages** → `reloj-redes`; 2) tocá **Edit code** y borrá todo; 3) en GitHub abrí
  `infra/reloj-redes/worker.mjs`, tocá **Raw**, copiá todo, pegalo en Cloudflare y tocá **Deploy**. Salió bien si en
  GitHub → **Actions** → «Alarma de robots» aparecen corridas «workflow_dispatch» a los :57, :12, :27 o :42.
- 👤 **Che, faltan las destacadas de Instagram con Albus** (11/12/2026). Son la vidriera del perfil para quien llega
  por un reel. Instagram no deja crearlas por la API y vos elegiste armarlas desde la app (DECISIONS 11/12). Tapas:
  `content/social/presentacion/albus/destacadas/` (Qué es, Hoy, Gratis, Barrios, Historias, Escapadas). Paso a paso:
  1) subí una historia (para "Qué es", el video de presentación vertical) y tocá **Destacar**, después **Nueva**, y
  ponele el nombre; 2) mantené apretada la destacada y tocá **Editar destacada**; 3) tocá **Editar portada** y elegí
  la tapa. Sale bien si en el perfil se ven las seis con Albus.

- (18/12) Cola de mañana con 6 turnos vacíos: hace falta una sesión con Remotion que arme los moldes (`docs/REDES_MOLDES.md`) o que decidas habilitar reservas sin molde por hoy. Propuesta: habilitar reservas solo como respaldo.
- (18/12) Pinterest sin correr hace 51 h: revisar credenciales/OAuth (`docs/REDES_CONEXION.md`).
