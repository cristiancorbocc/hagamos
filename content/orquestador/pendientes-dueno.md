# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta que el link de la bio de Instagram y TikTok lleve a Navidad hasta el 25/12** (19/12/2026). Instagram
  tuvo 1600 de alcance en la semana y trajo 3 visitas al sitio; desde la cola del 21/12 las piezas cierran con «link en el
  perfil», y si el perfil lleva a la portada se pierde el motivo para entrar (regla del 11/12, `hagamos-redes-alcance`
  §4). Lo que propongo: que el link corto de cada red apunte a `/agenda/navidad` hasta el 25/12 y a `/agenda/fin-de-ano`
  del 26 al 31/12 (sigue limpio, sin UTM: la red la pone `LINKS_BIO`). Paso a paso: 1) en tu sesión de Claude Code en
  la compu decí «que el link corto de la bio de Instagram y TikTok lleve a /agenda/navidad hasta el 25/12» (toca
  `functions/_middleware.ts`, por eso necesita tu ok y pasa por `appsec-hardening-guardian`); 2) no hace falta tocar
  la bio en las redes: el link sigue siendo el mismo; 3) salió bien si al tocar el link de tu perfil de Instagram desde
  el celular se abre «Navidad en Buenos Aires» en chehagamos.com.
- 👤 **Che, falta tu ok a los videos de hoy que esperan revisión** (18/12/2026; reemplaza el pedido de moldes del
  16/12: desde hoy los arma solo `moldes-auto.yml`, gracias). A las 11:37 la cola del viernes tenía 08:00 (salió 10:16,
  138 min tarde), 18:30 Galería Güemes y el largo de YouTube; **12:30, 15:30, 20:30 y 22:00 seguían sin pieza** y el
  sábado 08:00 también. Un turno sin tu ok queda vacío (tu regla). Lo que propongo: que la rutina de redes escriba los
  archivos de contenido un día antes (próximo paso de ESTADO) así el ok lo das la noche anterior y no a la hora del
  turno. Paso a paso para hoy: 1) en GitHub entrá a `remotion/moldes/auto/salida/` y abrí cada `2026-12-18….hoja.jpg`
  y su `.mp4`; 2) en tu sesión de Claude Code en la compu decí «ok al video 2026-12-18-X» (o qué cambiar); 3) salió
  bien si en GitHub → `content/social/cola/` aparece `2026-12-18-X.json` antes de la hora del turno.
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
