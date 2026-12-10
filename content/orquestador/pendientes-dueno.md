# Lo que necesita al dueño

Lo mantiene el orquestador: un punto por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos, **siempre con el paso a paso detallado** (dueño, 10/12/2026: «Siempre que me pidas
algo tiene que venir con el paso a paso detallado»): dónde entrar, qué tocar con el nombre exacto de cada botón, qué
copiar y dónde pegarlo, y cómo saber que salió bien. Los comandos van con la ruta completa de Node
(`& "C:\Users\ACER\.local\node\node.exe" …`), porque en la PowerShell del dueño `node` solo no anda.

- 👤 **Che, falta reconectar Pinterest** (09/12/2026; confirmado el 10/12). El turno de las 12:30 del 10/12 probó
  la llave en los dos entornos (prueba y producción) y no sirve en ninguno ("The authorization grant is invalid"). Con esa
  llave el robot nunca publicó un pin: hasta la noche del 09/12 el paso se caía antes de llegar a Pinterest, y el primer
  intento, el 10/12 a las 09:57, ya falló. Lo más probable es que GitHub tenga una llave vieja: cada vez que corre
  `pinterest-auth.mjs` (también con `--demo`) sale una nueva. Reconectá una sola vez y cargá la última. Después, el
  robot renueva la llave y la guarda solo (`GH_SECRETS_TOKEN`). Paso a paso (10 minutos):
  1. Abrí el Bloc de notas.
  2. developers.pinterest.com → arriba **My apps** → la App **Che hagamos**. Copiá el **App id** al Bloc de notas; en
     **App secret key** tocá **Show key** y copiala también.
  3. Abrí la terminal (en esta app, el panel **Terminal**; o en Windows: Inicio → escribí PowerShell → Enter).
  4. Pegá esto y Enter: `Set-Location C:\HAGAMOS_Paquete_Claude_v1.4\.claude\worktrees\prompt-auditoria-total-086df9`
     Es una copia al día. La carpeta principal (`C:\HAGAMOS_Paquete_Claude_v1.4`) quedó como estaba el 09/12 a las
     08:52 y tiene el script viejo, que pide la llave en producción: con el acceso de prueba esa llave da 401. Si esa
     carpeta ya no existe, pedile a Claude una copia al día antes de seguir.
  5. Pegá esto y Enter: `& "C:\Users\ACER\.local\node\node.exe" scripts/social/pinterest-auth.mjs`
  6. Cuando diga "Pegá el App ID de Pinterest", pegalo (Ctrl+V o clic derecho) y Enter. Cuando pida el App secret key,
     pegalo y Enter: no se ve mientras lo pegás, es a propósito.
  7. Se abre Pinterest en el navegador: entrá con la cuenta de chehagamos y tocá **Dar acceso**. La terminal dice
     "✅ Listo. El PINTEREST_REFRESH_TOKEN quedó COPIADO". Desde acá hasta el paso 8 no copies nada más: la llave está
     en el portapapeles.
  8. github.com/cristiancorbocc/hagamos → **Settings** → menú izquierdo **Secrets and variables → Actions** → pestaña
     **Secrets** → fila `PINTEREST_REFRESH_TOKEN` → el **lápiz** → Ctrl+V en **Value** → **Update secret**.
  9. Cerrá el Bloc de notas sin guardar. Sale bien si la siguiente corrida de Redes entre las 9 y las 23 dice "Pinterest
     publicado" en su resumen (Claude lo comprueba).
  10. Ya que estás en GitHub (1 minuto más): arriba a la derecha, tu **foto de perfil** → **Settings** → abajo del menú
     izquierdo **Developer settings** → **Personal access tokens** → **Fine-grained tokens**. En la fila del token que
     cargaste como `GH_SECRETS_TOKEN` (el que tiene acceso a `hagamos`) dice **Expires on** y una fecha, o que no
     vence. Pasale esa fecha a Claude (una fecha no es un secreto): si ese token vence, el robot deja de guardar las llaves
     renovadas de Pinterest, Threads y TikTok sin avisar.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
- **Opcional: verificar el canal de YouTube con un teléfono** (10/12/2026). Sin eso, YouTube no deja que el robot ponga
  su miniatura en cada video ("The authenticated user doesn't have permissions to upload and set custom video
  thumbnails"). Es gratis y no cambia nada más. Paso a paso (5 minutos):
  1. Entrá a youtube.com/verify con la cuenta del canal **Che, hagamos**.
  2. Elegí **Argentina** y la opción de recibir el código por **mensaje de texto**.
  3. Escribí tu número de celular y tocá **Obtener código**.
  4. Escribí el código de 6 dígitos que te llega por SMS y tocá **Enviar**.
  5. Sale bien si YouTube dice que la cuenta quedó verificada. Claude lo comprueba en la siguiente subida: el resumen de
     la corrida de Redes deja de decir "miniatura no aplicada".
