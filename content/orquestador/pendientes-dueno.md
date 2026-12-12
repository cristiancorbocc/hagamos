# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta sumarle una línea al reloj de Cloudflare** (12/12/2026). Hoy GitHub salteó la agenda (03:30),
  Analytics (04:30) y el guardián (06:00): la agenda de la mañana quedó con datos de ayer hasta que el orquestador los
  largó a mano a las 11:40. Ya preparé el código: el mismo Worker que dispara las redes a horario ahora también mira a
  las 03:45, 04:45 y 06:45 si esos tres robots arrancaron y, si no, los pide (si GitHub igual lo larga tarde, corre dos
  veces sin daño: los tres son repetibles; costo cero, usa el mismo token). Paso a paso (5 minutos):
  1) Entrá a dash.cloudflare.com → **Workers & Pages** → tocá **reloj-redes**.
  2) Arriba a la derecha tocá **Edit code**. En GitHub abrí `infra/reloj-redes/worker.mjs` (github.com/cristiancorbocc/hagamos/blob/main/infra/reloj-redes/worker.mjs),
     tocá el botón **Copy raw file** (el de los dos cuadraditos), volvé a Cloudflare, borrá todo el código (Ctrl+A, Supr),
     pegá (Ctrl+V) y tocá **Deploy**.
  3) Volvé al Worker → pestaña **Settings** → **Trigger Events** → **Add** → **Cron Triggers** → escribí
     `45 6,7,9 * * *` → **Add** (quedan 5 crons). Si Cloudflare dice que llegaste al límite de crons, avisame y lo junto con otra.
  Sale bien si mañana a las 03:45 en GitHub → Actions → "Agenda diaria (03:30)" aparece una corrida
  "workflow_dispatch" (o ninguna, si GitHub ya la había largado sola). El orquestador lo verifica en su parte.
- 👤 **Che, faltan las destacadas de Instagram con Albus** (11/12/2026). Son la vidriera del perfil para quien llega
  por un reel. Instagram no deja crearlas por la API y vos elegiste armarlas desde la app (DECISIONS 11/12). Tapas:
  `content/social/presentacion/albus/destacadas/` (Qué es, Hoy, Gratis, Barrios, Historias, Escapadas). Paso a paso:
  1) subí una historia (para "Qué es", el video de presentación vertical) y tocá **Destacar**, después **Nueva**, y
  ponele el nombre; 2) mantené apretada la destacada y tocá **Editar destacada**; 3) tocá **Editar portada** y elegí
  la tapa. Sale bien si en el perfil se ven las seis con Albus.
