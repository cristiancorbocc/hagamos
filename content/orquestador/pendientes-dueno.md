# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta volver a pegar el reloj de Cloudflare** (13/12/2026). Las pistas de redes (posts de Instagram para
  que el curador encuentre planes) no corrieron solas la primera noche: GitHub no largó la cron de las 00:20 y hoy las
  pedí a mano (verde). El Worker nuevo las pide a las 00:45 si GitHub no las largó (sumado a main hoy con tu OK).
  Paso a paso: 1) entrá a dash.cloudflare.com → **Workers & Pages** → `reloj-redes`; 2) tocá **Edit code**, borrá todo,
  abrí en GitHub `infra/reloj-redes/worker.mjs` (botón **Raw**), copiá todo, pegalo y tocá **Deploy**; 3) en
  **Settings** → **Trigger Events**, buscá la cron `45 6,7,9 * * *`, tocá editar, cambiala por `45 3,6,7,9 * * *` y
  guardá. Sale bien si en **Trigger Events** ves `45 3,6,7,9 * * *` y mañana en GitHub → Actions → "Pistas de redes"
  hay una corrida a la madrugada. Si ya lo hiciste, ignoralo: lo saco en la próxima corrida.
- 👤 **Che, faltan las destacadas de Instagram con Albus** (11/12/2026). Son la vidriera del perfil para quien llega
  por un reel. Instagram no deja crearlas por la API y vos elegiste armarlas desde la app (DECISIONS 11/12). Tapas:
  `content/social/presentacion/albus/destacadas/` (Qué es, Hoy, Gratis, Barrios, Historias, Escapadas). Paso a paso:
  1) subí una historia (para "Qué es", el video de presentación vertical) y tocá **Destacar**, después **Nueva**, y
  ponele el nombre; 2) mantené apretada la destacada y tocá **Editar destacada**; 3) tocá **Editar portada** y elegí
  la tapa. Sale bien si en el perfil se ven las seis con Albus.
