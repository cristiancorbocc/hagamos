# Lo que necesita al dueño

Lo mantiene el orquestador: una línea por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos.

- 👤 **Che, faltan las dos llaves de Cloudflare** (09/12/2026; el dueño dijo que sí el 10/12). Plan Free: 500
  construcciones por mes, y del 1 al 9/12 hubo 661 commits que disparaban una. La subida desde GitHub ya está armada
  (`subida-cloudflare.yml`), pero sin las llaves no hace nada y el sitio sigue saliendo como hasta hoy. Pasos:
  1. **Token:** Cloudflare → Create token → **Start from scratch** → **Start with an Account policy** → Include → la
     cuenta → permiso **Cloudflare Pages** → **Edit** → vencimiento **No expiration** → **Create token** (se ve una sola vez).
  2. **ID de la cuenta:** Cloudflare → Workers & Pages → columna derecha, **Account ID**.
  3. **GitHub:** hagamos → Settings → Secrets and variables → Actions → **New repository secret**:
     `CLOUDFLARE_API_TOKEN` (el token) y `CLOUDFLARE_ACCOUNT_ID` (el ID).
  Con las llaves, cada cambio sube una vista previa a https://subida-directa.hagamos.pages.dev. **Recién cuando yo
  confirme que anda:** proyecto hagamos → Settings → Build → Branch control → apagar **Enable automatic production
  branch deployments** y poner Preview branch en **None**. Desde la corrida siguiente, el sitio lo sube GitHub, sin baches.
- 👤 **Che, fijate dónde quedaron las 3 claves de Pinterest** (09/12/2026). Ya no da "invalid grant" y
  `PINTEREST_SANDBOX=true` está cargada. Que el paso terminara en 0 s no probaba que faltaran: se caía al arrancar,
  antes de leer las claves (faltaba `sharp`; arreglado el 09/12 a la noche). La primera corrida de Redes entre las 9 y
  las 23 publica o nombra en su resumen la que no ve. El dueño dice que "están las tres variables": si quedaron en la
  pestaña **Variables**, `redes.yml` no las ve, porque las lee solo de **Secrets** (y tiene que ser así: lo que está en
  Variables sale impreso en los registros públicos). Paso: copiar cada valor de Variables, crearlo en Secrets con el
  mismo nombre y borrarlo de Variables; `PINTEREST_SANDBOX` se queda en Variables.
- 👤 **Che, fijate por qué fallaron los flujos del repo privado** (09/12/2026). Plantilla subida a `hagamos-operacion`
  el 09/12 a las 22:40, y los avisos de GitHub ya llegan a chehagamos@gmail.com (alarma prendida). Los tres flujos
  fallaron a los 3 s, antes de correr nada, y el motivo solo se ve con la cuenta. Sospecha: los minutos privados del
  mes se gastaron cuando `hagamos` era privado (hasta el 06/12). Mientras tanto, los reportes siguen saliendo del repo
  público, como hasta hoy. La captura del 10/12 muestra la lista (3 en rojo, 3 y 4 s); el motivo está adentro de cada
  una, y el mail de GitHub no lo trae. Necesito: abrir github.com/cristiancorbocc/hagamos-operacion/actions, tocar el
  título de una corrida roja y pasarme el recuadro **Annotations** de abajo (o Settings → Billing and licensing →
  Usage: minutos de Actions del mes).
- 👤 **Che, falta un token de YouTube hecho en producción** (07/12/2026). La app ya está **En producción** (10/12; no
  volver al modo de prueba). Pero el token cargado el 09/12 se hizo en prueba y vence igual a los 7 días (alrededor del
  16/12). Paso: correr `node scripts/social/youtube-auth.mjs` una vez más (mismo ID de cliente y el secreto nuevo; si
  dice "Google no verificó esta app": Configuración avanzada → Ir a Che hagamos) y reemplazar `YT_REFRESH_TOKEN`.
- 👤 **Che, falta el token de Facebook desde el portfolio de la agencia** (07/12/2026). Los dos permisos ya están en la
  App (09/12). El 10/12, el usuario del sistema del portfolio **Che, Hagamos.** (Conversions API System User, que Meta
  creó para el píxel) solo ofrecía 3 permisos de anuncios. Es porque la App **Che hagamos** está en el portfolio de la
  agencia del dueño (así se conectó Instagram), y un usuario del sistema solo usa apps de su portfolio. Pasos en
  `docs/REDES_CONEXION.md` ("Permisos para responder comentarios"): en el portfolio de la agencia → Usuarios del
  sistema → el que tiene la App o Instagram → la página con Control total → Generar token (App Che hagamos, Nunca, los
  6 permisos) → `FB_TOKEN` en GitHub → Update. Bios cargadas por el dueño el 09/12; falta confirmar el avatar.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
