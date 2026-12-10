# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta apagar la construcción automática de Cloudflare** (09/12/2026; llaves cargadas el 10/12). La vista
  previa ya anda: el 10/12 GitHub la subió en 2 minutos y comprobó la portada, la agenda y `/ig`
  (https://subida-directa.hagamos.pages.dev). El 10/12 a las 10:09 seguía prendida (esa subida fue vista previa).
  Paso a paso (2 minutos):
  1. Entrá a dash.cloudflare.com → menú izquierdo **Workers & Pages** → proyecto **hagamos**.
  2. Pestaña **Settings** → **Build** (o **Builds & deployments**) → recuadro **Branch control** → **Edit** (o
     **Configure Production deployments**).
  3. Destildá **Enable automatic production branch deployments**.
  4. En **Preview branch** (o **Configure Preview deployments**), elegí **None**.
  5. Tocá **Save**.
  6. Cómo saber que salió bien: Claude confirma que la siguiente subida a producción la hizo GitHub
     (`www.chehagamos.com/version.json` muestra el commit). Si algo falla, se vuelve a tildar el casillero del paso 3.
- **Pinterest: reconectar solo si el robot lo pide** (09/12/2026). El robot ya ve las 3 claves, pero desde el 10/12 a
  las 09:57 Pinterest rechaza la llave ("The authorization grant is invalid"). Desde el 10/12 el robot la prueba en los
  dos entornos (prueba y producción): si anda en el otro, sigue solo y lo dice en el resumen. Si el resumen dice "hay
  que reconectar con pinterest-auth.mjs", 👤 paso a paso (10 minutos):
  1. Abrí el Bloc de notas.
  2. developers.pinterest.com → arriba **My apps** → la App **Che hagamos**. Copiá el **App id** al Bloc de notas; en
     **App secret key** tocá **Show key** y copiala también.
  3. Abrí la terminal (en esta app, el panel **Terminal**; o en Windows: Inicio → escribí PowerShell → Enter).
  4. Pegá esto y Enter: `Set-Location C:\HAGAMOS_Paquete_Claude_v1.4`
  5. Pegá esto y Enter: `& "C:\Users\ACER\.local\node\node.exe" scripts/social/pinterest-auth.mjs`
  6. Cuando diga "Pegá el App ID de Pinterest", pegalo (Ctrl+V o clic derecho) y Enter. Cuando pida el App secret key,
     pegalo y Enter: no se ve mientras lo pegás, es a propósito.
  7. Se abre Pinterest en el navegador: entrá con la cuenta de chehagamos y tocá **Dar acceso**. La terminal dice
     "✅ Listo. El PINTEREST_REFRESH_TOKEN quedó COPIADO".
  8. github.com/cristiancorbocc/hagamos → **Settings** → menú izquierdo **Secrets and variables → Actions** → pestaña
     **Secrets** → fila `PINTEREST_REFRESH_TOKEN` → el **lápiz** → Ctrl+V en **Value** → **Update secret**.
  9. Cerrá el Bloc de notas sin guardar. Sale bien si la siguiente corrida de Redes entre las 9 y las 23 dice "Pinterest
     publicado" en su resumen (Claude lo comprueba).
- 👤 **Che, falta el token de YouTube hecho en producción** (07/12/2026). La app ya está **En producción** (no volver al
  modo de prueba), pero el token cargado el 09/12 se hizo en prueba y vence igual a los 7 días (alrededor del 16/12).
  Google ya no muestra los secretos viejos y deja tener 2 como máximo: por eso **Add secret** está gris (10/12). Se
  borra el más viejo, se crea uno nuevo y se carga todo en GitHub en una sola sentada, entre dos turnos (por ejemplo,
  pasadas las 12:40 o las 15:40). Paso a paso (15 minutos):
  1. Abrí el Bloc de notas: ahí vas a dejar el ID y el secreto un ratito.
  2. console.cloud.google.com → arriba, el proyecto **Che hagamos** → menú ☰ → **Google Auth Platform** → **Clientes**
     → **robot redes**. Copiá el **ID de cliente** (tiene un botón para copiar) y pegalo en el Bloc de notas.
  3. En **Secretos del cliente**, fila del secreto del **3 de diciembre** (termina en `_I9R`): tocá **Inhabilitar**
     (*Disable*; si no lo ves, los tres puntitos ⋮ de esa fila) y confirmá. Después, en la misma fila, el tachito
     (**Borrar**, *Delete*) y confirmá.
  4. **Add secret** ya se puede tocar: tocalo, copiá el secreto nuevo con su botón de copiar y pegalo en el Bloc de notas
     (Google lo muestra una sola vez).
  5. Abrí la terminal (en esta app, el panel **Terminal**; o en Windows: Inicio → escribí PowerShell → Enter).
  6. Pegá esto y Enter: `Set-Location C:\HAGAMOS_Paquete_Claude_v1.4`
  7. Pegá esto y Enter: `& "C:\Users\ACER\.local\node\node.exe" scripts/social/youtube-auth.mjs`
  8. Cuando diga "Pegá el ID de cliente de Google", pegá el ID del Bloc de notas (Ctrl+V o clic derecho) y Enter. Cuando
     diga "Pegá el Secreto del cliente", pegá el secreto nuevo y Enter.
  9. Se abre el navegador: elegí la cuenta del canal **Che, hagamos** → si dice "Google no verificó esta app",
     **Configuración avanzada** → **Ir a Che hagamos (no seguro)** → si aparecen casillas, tildalas todas → **Continuar**.
  10. La pestaña dice "Listo. Ya podés cerrar esta pestaña" y la terminal "✅ Listo. El YT_REFRESH_TOKEN quedó COPIADO".
  11. github.com/cristiancorbocc/hagamos → **Settings** → menú izquierdo **Secrets and variables → Actions** → fila
      `YT_REFRESH_TOKEN` → el **lápiz** → Ctrl+V en **Value** → **Update secret**.
  12. Fila `YT_CLIENT_SECRET` → el **lápiz** → pegá el secreto nuevo del Bloc de notas → **Update secret**.
  13. De vuelta en Google (paso 2): el secreto del **9 de diciembre** (termina en `ytkU`) → **Inhabilitar** → tachito
      **Borrar**. Queda uno solo, el de hoy, y se va el aviso de "más de 1 secreto".
  14. Cerrá el Bloc de notas sin guardar y avisale a Claude: lo comprueba en la siguiente subida a YouTube.
- **Meta: hecho por el dueño el 10/12** (App mudada a *Che, Hagamos.* y token del usuario del sistema en `IG_TOKEN` y
  `FB_TOKEN`). Claude lo comprueba en el turno de las 12:30 y saca este punto. Bios cargadas el 09/12; falta confirmar
  el avatar.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
