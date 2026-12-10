# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta apagar la construcción automática de Cloudflare** (09/12/2026; llaves cargadas el 10/12). La vista
  previa ya anda: el 10/12 GitHub la subió en 2 minutos y comprobó la portada, la agenda y `/ig`
  (https://subida-directa.hagamos.pages.dev). Paso a paso (2 minutos):
  1. Entrá a dash.cloudflare.com → menú izquierdo **Workers & Pages** → proyecto **hagamos**.
  2. Pestaña **Settings** → **Build** (o **Builds & deployments**) → recuadro **Branch control** → **Edit** (o
     **Configure Production deployments**).
  3. Destildá **Enable automatic production branch deployments**.
  4. En **Preview branch** (o **Configure Preview deployments**), elegí **None**.
  5. Tocá **Save**.
  6. Cómo saber que salió bien: Claude confirma que la siguiente subida a producción la hizo GitHub
     (`www.chehagamos.com/version.json` muestra el commit). Si algo falla, se vuelve a tildar el casillero del paso 3.
- 👤 **Che, fijate dónde quedaron las 3 claves de Pinterest** (09/12/2026). Ya no da "invalid grant" y
  `PINTEREST_SANDBOX=true` está cargada. Que el paso terminara en 0 s no probaba que faltaran: se caía al arrancar,
  antes de leer las claves (faltaba `sharp`; arreglado el 09/12 a la noche). La primera corrida de Redes entre las 9 y
  las 23 publica o nombra en su resumen la que no ve. El dueño dice que "están las tres variables": si quedaron en la
  pestaña **Variables**, `redes.yml` no las ve, porque las lee solo de **Secrets** (y tiene que ser así: lo que está en
  Variables sale impreso en los registros públicos). Paso: copiar cada valor de Variables, crearlo en Secrets con el
  mismo nombre y borrarlo de Variables; `PINTEREST_SANDBOX` se queda en Variables.
- 👤 **Che, falta el token de YouTube hecho en producción** (07/12/2026). La app ya está **En producción** (no volver al
  modo de prueba), pero el token cargado el 09/12 se hizo en prueba y vence igual a los 7 días (alrededor del 16/12).
  El 10/12, `node scripts/social/youtube-auth.mjs` falló porque `node` solo no anda. Paso a paso (10 minutos):
  1. Abrí el Bloc de notas: ahí vas a dejar el ID y el secreto un ratito, porque Google muestra el secreto una sola vez.
  2. console.cloud.google.com → arriba, el proyecto **Che hagamos** → menú ☰ → **Google Auth Platform** → **Clientes**
     → **robot redes**. Copiá el **ID de cliente** y pegalo en el Bloc de notas.
  3. El secreto: si guardaste el que creaste el 09/12, pegalo en el Bloc de notas. Si no, en esa misma pantalla tocá
     **Agregar secreto**, copiá el secreto nuevo y pegalo en el Bloc de notas. Si **Agregar secreto** no se puede tocar,
     frená y mandale una captura a Claude.
  4. Abrí la terminal (en esta app, el panel **Terminal**; o en Windows: Inicio → escribí PowerShell → Enter).
  5. Pegá esto y Enter: `Set-Location C:\HAGAMOS_Paquete_Claude_v1.4`
  6. Pegá esto y Enter: `& "C:\Users\ACER\.local\node\node.exe" scripts/social/youtube-auth.mjs`
  7. Cuando diga "Pegá el ID de cliente", copiá el ID del Bloc de notas, pegalo en la terminal (Ctrl+V o clic derecho)
     y Enter. Lo mismo con el secreto.
  8. Se abre el navegador: elegí la cuenta del canal **Che, hagamos** → si dice "Google no verificó esta app",
     **Configuración avanzada** → **Ir a Che hagamos (no seguro)** → si aparecen casillas, tildalas todas → **Continuar**.
  9. La pestaña dice "Listo. Ya podés cerrar esta pestaña" y la terminal "✅ Listo. El YT_REFRESH_TOKEN quedó COPIADO".
  10. github.com/cristiancorbocc/hagamos → **Settings** → menú izquierdo **Secrets and variables → Actions** → fila
      `YT_REFRESH_TOKEN` → el **lápiz** → Ctrl+V en **Value** → **Update secret**.
  11. Solo si en el paso 3 creaste un secreto nuevo: fila `YT_CLIENT_SECRET` → el **lápiz** → pegá el secreto del Bloc de
      notas → **Update secret**.
  12. Cerrá el Bloc de notas sin guardar y avisale a Claude: lo comprueba en la siguiente subida a YouTube.
- 👤 **Che, falta mudar la App de Meta al portfolio *Che, Hagamos.*** (07/12/2026; el dueño eligió ese portfolio el
  10/12). La App **Che hagamos** está en el portfolio de la agencia, y un usuario del sistema solo usa apps de su
  portfolio: por eso el de *Che, Hagamos.* (Conversions API System User) solo ofrecía 3 permisos de anuncios. Con la App
  mudada, sale ahí un token que no vence para `IG_TOKEN` y `FB_TOKEN`, con los permisos para responder comentarios.
  Paso a paso completo (6 pasos, unos 20 minutos, todo en una sentada y entre dos turnos de publicación) en
  `docs/REDES_CONEXION.md`, "Todo Meta en el portfolio *Che, Hagamos.*". Bios cargadas por el dueño el 09/12; falta
  confirmar el avatar.
- 👤 **Che, falta decidir cómo seguir con el repo privado** (09/12/2026). La captura del 10/12 trae el motivo: "The job
  was not started because recent account payments have failed or your spending limit needs to be increased". GitHub no
  arranca flujos privados sin minutos: los 2.000 gratis del mes para repos privados se gastaron, lo más probable, cuando
  `hagamos` era privado (hasta el 06/12). Los reportes siguen saliendo del repo público, sin perder nada. Propuesta
  (gratis): esperar a que se reinicie el contador; los 3 flujos privados usan unos 70 minutos por mes. Paso a paso para
  confirmarlo (2 minutos):
  1. github.com → tu foto (arriba a la derecha) → **Settings** → menú izquierdo **Billing and licensing** → **Usage**.
  2. Fijate cuántos minutos de **Actions** se usaron este mes y, si figura, cuándo se reinicia el contador.
  3. En **Payment history** (mismo menú), fijate si hay algún pago **Failed**.
  4. Pasale a Claude una captura de las dos pantallas. Si es el contador, no hay que hacer nada: con la primera corrida
     privada en verde, Claude pasa los reportes al repo privado y apaga los del público.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
