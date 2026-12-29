# Conectar Instagram y TikTok para que el Social Media Manager publique solo

Decisión del dueño (02/12/2026): el agente trabaja con autonomía, o sea que publica, responde comentarios y aprende de los datos. La conexión se hace por las **API oficiales** de Meta y TikTok, gratis, sin compartir contraseñas: cada red da un *token* (una llave revocable) que se guarda en GitHub Secrets. Claude nunca ve contraseñas ni tokens.

## Cómo funciona
1. **Todos los días a las 7:00** (rutina en la nube) el agente mira datos y tendencias, arma la publicación del día (`content/social/cola/<fecha>.json`): carrusel de imágenes o video vertical. Dibuja las placas, las revisa, redacta respuestas a comentarios y sube todo al repo. Los tests bloquean links rotos, datos sin fuente y la palabra "app".
2. **Turnos cada día**, a cargo de GitHub Actions (`.github/workflows/redes.yml`):
   - si toca video, lo arma antes del turno y lo sube al sitio;
   - publica a las 08:00, 12:30, 15:30, 18:30, 20:30 y 22:00 (6 turnos por día desde el 10/12/2026; 4 desde el 01/02/2027: 08:00, 15:30, 18:30 y 22:00);
   - manda las respuestas a comentarios;
   - baja métricas y comentarios nuevos a `content/social/datos/`, sin nombres de usuario.
3. Al otro día el agente lee esos datos y ajusta temas, formatos y horarios.

**Freno de mano:** en GitHub → Settings → Secrets and variables → Actions → Variables, creá `SOCIAL_PAUSED` = `true`. Así no se publica ni se responde nada hasta que lo borres. Para cortar todo de raíz, revocá el acceso desde Instagram o TikTok.

**Comandos en tu compu:** en PowerShell, `node` solo no anda (no está en la lista de programas de Windows). Primero
`Set-Location C:\HAGAMOS_Paquete_Claude_v1.4` y después el script con la ruta completa de Node, por ejemplo
`& "C:\Users\ACER\.local\node\node.exe" scripts/social/youtube-auth.mjs` (10/12/2026).

## Antes: crear las cuentas (las creás vos)
Usá el mismo perfil en las dos redes, porque la consistencia ayuda a que buscadores e IAs reconozcan la marca:
- **Usuario:** Instagram `@chehagamos.ba` (cuenta nueva, 24/12/2026; por la API solo lee, desde el 28/12/2026; se sube a mano: `docs/INSTAGRAM_MANUAL.md`). TikTok y Threads `@chehagamos`.
- **Nombre:** `Che, hagamos · Qué hacer en Buenos Aires`. Instagram busca también por el nombre.
- **Foto de perfil:** `brand/assets/perfil-redes.png` (la burbuja de la marca sobre naranja).
- **Bio (Instagram, hasta 150 caracteres):** `Qué hacer en Buenos Aires, todos los días: planes, agenda, lugares y experiencias. Gratis primero. 👇`
- **Bio (TikTok, hasta 80 caracteres):** `Qué hacer en Buenos Aires, todos los días 👇`
- **Link:** `https://www.chehagamos.com`
- **Categoría de Instagram:** "Sitio web de entretenimiento" o, si no aparece, "Sitio web".
- **Email de contacto:** el de la marca, no uno personal.
- Activá la verificación en dos pasos en las dos cuentas.

## Instagram (unos 15 minutos)
1. En Instagram, entrá a Configuración → Tipo de cuenta y pasala a **cuenta profesional** (Empresa). Es gratis.
2. En **developers.facebook.com** entrá con tu Facebook. La primera vez te pide registrarte como desarrollador, que también es gratis.
3. Andá a **Mis apps → Crear app**. Como caso de uso elegí *"Administrar mensajes y contenido en Instagram"* (Instagram API) y como nombre poné "Che hagamos". Va a ser la misma app para los anuncios.
4. Dentro de la app, entrá a **Casos de uso → Personalizar → API setup with Unified login**. Te pide un **portfolio comercial**: se usó el de la agencia del dueño. El 10/12/2026 el dueño pidió mudarla al portfolio *Che, Hagamos.*: ver "Todo Meta en el portfolio *Che, Hagamos.*".
5. En **Roles de la app**, agregá `chehagamos.ba` como **Evaluador de Instagram** y aceptá la invitación en instagram.com/accounts/manage_access/ (pestaña *Invitaciones de prueba*).
6. En el paso 1, creá la configuración desde la plantilla *API de Instagram (inicio de sesión unificado)*: token de **usuario del sistema**, que **no vence**. En los permisos tiene que figurar `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments` e `instagram_manage_insights`. Como URL de redireccionamiento poné `https://www.chehagamos.com/redes`.
7. En **Generar tokens de acceso**, tocá **Agregar cuenta**, entrá con @chehagamos.ba y después **Generar token**. El token empieza con `EAA…` y se muestra una sola vez.
8. Cargalos en GitHub: entrá a **github.com/cristiancorbocc/hagamos → Settings → Secrets and variables → Actions → New repository secret**:
   - `IG_TOKEN`: el token
   - `IG_USER_ID`: el número que aparece al lado de la cuenta (17841440453287173)

El robot reconoce solo el tipo de token: con `EAA…` usa graph.facebook.com y no lo renueva, porque no vence; con `IGAA…` usa graph.instagram.com y lo renueva cada 7 días.

La app puede quedar en *modo desarrollo*: alcanza para publicar en tu propia cuenta.

## Llave para renovar tokens solos (recomendado, 3 minutos)
El token de Instagram vence a los 60 días. El robot lo renueva, pero para guardarlo necesita permiso de escribir secretos:
1. Entrá a GitHub → tu foto → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. En *Repository access* elegí **Only select repositories → hagamos**.
3. En *Permissions*, poné **Secrets: Read and write**. Nada más.
4. Copiá el token y cargalo como secreto `GH_SECRETS_TOKEN`.

## TikTok (unos 20 minutos, más la revisión de TikTok)
1. En **developers.tiktok.com** entrá con la cuenta de TikTok de Che, hagamos.
2. Andá a **Manage apps → Connect an app** y completá:
   - nombre "Che, hagamos";
   - descripción "Publica la agenda de Che, hagamos en nuestra cuenta";
   - Terms of Service: `https://www.chehagamos.com/terminos`;
   - Privacy Policy: `https://www.chehagamos.com/privacidad`;
   - plataforma **Web** y URL `https://www.chehagamos.com`.
3. Agregá los productos **Login Kit** y **Content Posting API**, y activá *Direct Post*. Activá también *Upload* (subir a la bandeja). Pedí los permisos `user.info.basic`, `user.info.stats`, `video.publish`, `video.upload` y `video.list` (ninguno más: TikTok pide justificar cada uno). Mientras no haya revisión aprobada, todo esto se hace en el **Sandbox** (y la cuenta va en *Target users*).
4. En Login Kit, poné como Redirect URI `https://www.chehagamos.com/redes`.
5. En **URL properties**, verificá el dominio `www.chehagamos.com`. TikTok te da un registro TXT: cargalo en Cloudflare → DNS, igual que hicimos con Google.
6. Copiá el **Client key** y el **Client secret** y cargalos como secretos `TIKTOK_CLIENT_KEY` y `TIKTOK_CLIENT_SECRET`.
7. Abrí PowerShell **en tu compu** (no por el chat), dentro de la carpeta del proyecto, y corré:
   ```
   $env:TIKTOK_CLIENT_KEY="(client key)"; $env:TIKTOK_CLIENT_SECRET="(client secret)"; node scripts/social/tiktok-auth.mjs
   ```
   Abrí el link que aparece y aceptá. Después corré el mismo comando agregando, entre comillas, la dirección a la que te llevó TikTok (`https://www.chehagamos.com/redes?code=...`). Lo que imprime va como secreto `TIKTOK_REFRESH_TOKEN`.
8. **Sin acceso a la publicación directa** (no hay empresa, 09/12/2026; ver el punto 9), cada publicación llega **lista a la bandeja de TikTok** de la cuenta, con fotos, título, texto y hashtags, y música automática. Te llega una notificación: abrís, tocás **Publicar** y sale pública. Con 6 por día, publicalas a lo largo del día (dueño, 09/12): con 5 sin publicar en 24 h TikTok frena el envío.
9. **Revisión de Direct Post: no se pide** (reconfirmado el 09/12/2026 con las reglas del 30/11/2026). TikTok no aprueba esa auditoría para herramientas que suben contenido a cuentas propias y exige que una persona revise y consienta cada publicación en la interfaz. **Publicar solo, sin tocar "Publicar"** va por otro lado: la Accounts API de TikTok API for Business, hecha para que una marca publique en su propia cuenta. El robot ya está programado (`TIKTOK_MODE=directo` con las credenciales `TIKTOK_EMPRESA_*`); falta el acceso, que pide el dueño con una empresa y un mail `@chehagamos.com`. Paso a paso, textos y guion del video: `docs/TIKTOK_AUDITORIA.md`. **En pausa desde el 09/12: no hay monotributo ni empresa**, así que TikTok sigue en bandeja. La App de developers.tiktok.com sigue: hace la bandeja (y es el respaldo del directo) y trae las métricas.

## Página de Facebook (unos 20 minutos, una sola vez)
El robot publica en la página lo mismo que en Instagram y en el mismo turno: el reel, o el post con las placas si es de fotos. El texto es el de Instagram con el link al plan **clicable**, limpio y medido: `www.chehagamos.com/fb/<ruta>`, que el sitio lleva a la ruta con `utm_source=facebook` (desde el 09/12/2026; `docs/REDES_BUENAS_PRACTICAS.md`). Baja seguidores, reacciones, comentarios y compartidos a `content/social/datos/facebook.json`. Para no publicar una, `"facebook": { "skip": true }`; para un texto distinto, `"facebook": { "text": "…" }`.

**1. Crear la página.** Hacelo con tu Facebook, el mismo con el que entrás a developers.facebook.com.
1. Entrá a **facebook.com/pages/create**.
2. Completá:
   - **Nombre:** Che, hagamos
   - **Categoría:** "Sitio web de entretenimiento" (si no aparece, "Sitio web")
   - **Bio:** "Qué hacer en Buenos Aires, todos los días: planes, agenda, lugares y experiencias. Gratis primero."
3. Tocá **Crear página**.
4. **Foto de perfil:** `brand/assets/perfil-redes.png`.
5. **Portada:** `brand/assets/facebook-portada.png` (1640×856; la regenera `node scripts/facebook-cover.mjs`).
6. En **Editar → Información**:
   - **Sitio web:** https://www.chehagamos.com
   - **Correo:** el de la marca
   - **Nombre de usuario:** @chehagamos
7. En **Configuración → Cuentas vinculadas**, vinculá el Instagram @chehagamos.ba (recién cuando se vuelva a la API).

**2. Sumar la página al portfolio comercial.** Es el mismo portfolio que usa Instagram.
1. Entrá a **business.facebook.com → Configuración → Cuentas → Páginas → Agregar → Agregar una página** y elegí Che, hagamos.

**3. Permiso en la app.**
1. Entrá a **developers.facebook.com → Mis apps → Che hagamos → Casos de uso → Agregar caso de uso**.
2. Elegí **"Administrar todo en tu página"** y agregalo.
3. Adentro, verificá que figuren `pages_manage_posts`, `pages_read_engagement`, `pages_show_list` y `read_insights`.

**4. Token que no vence.** Se genera en el portfolio *Che, Hagamos.*, con la App ya mudada ahí: pasos 4 a 6 de "Todo
Meta en el portfolio *Che, Hagamos.*" (abajo). El mismo token sirve para `FB_TOKEN` y para `IG_TOKEN`.

**5. GitHub.** Además del token, `FB_PAGE_ID`: el número de la página. Está en la página → **Información →
Transparencia de la página → ID de la página**, o en business.facebook.com → Páginas.

Desde ese momento, el robot publica en Facebook en cada turno. Meta deja hasta 30 reels por día por API: alcanza de sobra para 4.

## Todo Meta en el portfolio *Che, Hagamos.* (dueño, 10/12/2026)

La App **Che hagamos** nació en el portfolio de la agencia del dueño (paso 4 de Instagram). El dueño quiere todo en el
portfolio *Che, Hagamos.*, para no mezclar temas. Además, un usuario del sistema solo usa las apps de su propio
portfolio: por eso el de *Che, Hagamos.* (el "Conversions API System User", que Meta creó para el píxel) solo ofrecía 3
permisos de anuncios. Con la App mudada, ese portfolio genera el token de Facebook e Instagram, y la agencia queda afuera.

**Cuándo:** todo de una vez (unos 20 minutos) y entre dos turnos de publicación (08:00, 12:30, 15:30, 18:30, 20:30 y
22:00): empezá apenas termine uno, nunca en la media hora antes del siguiente. Meta no dice qué pasa con los tokens
viejos al mudar la App, y puede que `IG_TOKEN` deje de andar en ese momento: por eso el token nuevo va a GitHub en la
misma sentada. Threads, YouTube, TikTok y Pinterest no se tocan.

**Paso 1. Ver que seas administrador y dónde está cada cosa (3 minutos, no cambia nada).**
1. developers.facebook.com → **Mis apps** → **Che hagamos** → menú izquierdo **Roles de la app → Roles**: al lado de tu
   nombre tiene que decir **Administrador**. Anotá el **Identificador de la app** (está en **Configuración de la app →
   Básica**).
2. business.facebook.com → arriba a la izquierda, elegí el portfolio **de la agencia** → **Configuración** (la tuerca,
   abajo a la izquierda) → **Usuarios → Personas** → vos con **Control total**. Repetilo en el portfolio *Che, Hagamos.*.
3. En el portfolio *Che, Hagamos.* → **Configuración → Cuentas → Páginas**: tiene que figurar *Che, Hagamos.* Y en
   **Cuentas → Cuentas de Instagram**: *chehagamos*. Si alguna de las dos no está ahí, **frená** y mandame una captura
   de esa lista en los dos portfolios: mudar una página o una cuenta tiene sus propios pasos y, mal hecho, se puede
   perder el acceso.

**Paso 2. Sacar la App del portfolio de la agencia (3 minutos).** Es el camino que indica Meta ("Transfer Meta App
Ownership").
1. developers.facebook.com → **Mis apps** → **Che hagamos**.
2. Menú izquierdo: **Revisión → Verificación** (en inglés, *Review → Verification*).
3. Tocá **Quitar** (*Remove*). Te lleva a la configuración del portfolio de la agencia, en **Apps**, con *Che hagamos* ya
   elegida.
4. Arriba a la derecha, tocá **Quitar** otra vez y confirmá. La App **no se borra**: solo deja de estar en ese portfolio.

**Paso 3. Ponerla en *Che, Hagamos.* (2 minutos).**
1. Volvé a developers.facebook.com → **Che hagamos** → **Revisión → Verificación**.
2. Tocá **Iniciar verificación** (*Start Verification*).
3. En la ventana que se abre, elegí **Che, Hagamos.** y confirmá. Que el portfolio no esté verificado no importa. Si en
   vez de la lista te pide documentos de la empresa, frená y mandame una captura.
4. Para comprobarlo: business.facebook.com → portfolio *Che, Hagamos.* → **Configuración → Cuentas → Apps**: tiene que
   figurar *Che hagamos*.

**Paso 4. El usuario del sistema (5 minutos), en el portfolio *Che, Hagamos.*.**
1. **Configuración → Usuarios → Usuarios del sistema → Agregar**. Nombre: `Robot redes`. Rol: **Administrador**. Tocá
   **Crear usuario del sistema**. Si no te deja crear otro, elegí el **Conversions API System User**: con la App ya en
   este portfolio, sirve igual.
2. Con ese usuario elegido, tocá **Asignar activos** y hacelo tres veces:
   - **Apps** → *Che hagamos* → activá **Control total** → **Asignar activos**.
   - **Páginas** → *Che, Hagamos.* → **Control total** → **Asignar activos**.
   - **Cuentas de Instagram** → *chehagamos* → **Control total** → **Asignar activos**.

**Paso 5. El token (3 minutos), en esa misma pantalla.**
1. Tocá **Generar token** (o **Generar nuevo token**).
2. **App:** *Che hagamos*. **Caducidad del token:** **Nunca**.
3. **Permisos:** tildá estos 11: `business_management`, `pages_show_list`, `pages_read_engagement`,
   `pages_manage_posts`, `pages_manage_engagement`, `pages_read_user_content`, `read_insights`, `instagram_basic`,
   `instagram_content_publish`, `instagram_manage_comments` e `instagram_manage_insights`. Si falta alguno, es que a la
   App le falta el caso de uso: developers.facebook.com → *Che hagamos* → **Casos de uso** → "Administrar todo en tu
   página" o "Administrar mensajes y contenido en Instagram" → **Personalizar** → **Agregar** al lado del permiso. Después
   volvé a **Generar token**.
4. Tocá **Generar token** y **copialo**: empieza con `EAA` y se muestra una sola vez. No lo pegues en ningún chat.

**Paso 6. GitHub (3 minutos).**
1. github.com/cristiancorbocc/hagamos → **Settings** → menú izquierdo **Secrets and variables → Actions**.
2. En **Repository secrets**, fila `IG_TOKEN` → el **lápiz** → pegá el token en **Value** → **Update secret**.
3. Fila `FB_TOKEN` → el **lápiz** → pegá **el mismo token** → **Update secret**.
4. `IG_USER_ID` y `FB_PAGE_ID` no cambian.
5. Avisale a Claude: revisa el turno siguiente en Instagram y en Facebook y, si una red da error, lo trae con el motivo.

## Threads (unos 15 minutos, una sola vez)

Texto primero (dueño, 06/12/2026): en cada turno sale un post corto en voz porteña con el link al plan
(`scripts/social/threads.mjs`, desde `publish.mjs`). Usa la **misma App de Meta** (Che hagamos).

1. En developers.facebook.com → la App → **Agregar caso de uso → Acceder a la API de Threads**. Permisos:
   `threads_basic` y `threads_content_publish` (para leer métricas más adelante: `threads_manage_insights`).
2. En **Roles → Evaluadores de Threads** sumá la cuenta de Threads de la marca y aceptá la invitación desde la cuenta
   (Configuración → Cuenta → Permisos de sitios web).
3. Generá el **token de usuario de larga duración** de Threads (dura 60 días) desde el panel del caso de uso.
   Con ese token, `https://graph.threads.net/v1.0/me?fields=id` te da el número de la cuenta.
4. GitHub → **Settings → Secrets and variables → Actions** → cargá `THREADS_ACCESS_TOKEN` (el token). El robot
   publica en la cuenta dueña del token (`/me`); `THREADS_USER_ID` ya no hace falta (06/12/2026: el número cargado
   no era el de la cuenta y Threads respondió "The requested resource does not exist"). Opcional, en **Variables**: `THREADS_MODE` = `text` (por defecto) o `video`.

El robot renueva el token cada 7 días (`th_refresh_token`) y lo guarda solo con `GH_SECRETS_TOKEN`. Sin los dos
secretos, Threads se saltea y las otras redes siguen igual. Prueba sin publicar:
`node scripts/social/threads.mjs dry-run [<fecha-o-stem>] [--ahora AAAA-MM-DDTHH:MM]`.

## Pinterest (unos 30 minutos, más la revisión de Pinterest; 6.ª red desde el 07/12/2026)

Gratis: la API de Pinterest no cobra. El robot (`scripts/social/pinterest.mjs`, en cada turno de `redes.yml`) publica
**4 pines por día** entre las 9 y las 23, separados 2 h 30 como mínimo: lugares con su foto real en alta y guías del
blog, en imágenes verticales 2:3 (1000×1500), cada uno con link medido a su ficha, título y descripción con las
palabras que la gente busca, texto alternativo y un tablero por tema (los crea solo). El mismo link no vuelve en 60 días.

1. **Cuenta de empresa (la creás vos):** pinterest.com/business/create con el email de la marca. Nombre
   `Che, hagamos · Qué hacer en Buenos Aires`, usuario `chehagamos`, foto `public/marca/perfil/avatar.png`, sitio
   `https://www.chehagamos.com`. Activá la verificación en dos pasos.
2. **Reclamar el sitio:** en la cuenta → Configuración → **Cuentas reclamadas → Sitio web**, elegí "Agregar etiqueta
   HTML" y pasame el código de la etiqueta (no es secreto): lo pongo en el sitio y tocás Verificar. Con el sitio
   reclamado, los pines muestran la marca y Pinterest da estadísticas de todo lo que se guarda desde chehagamos.com.
3. **La App:** developers.pinterest.com → My apps → **Connect app** (con la misma cuenta). Nombre "Che hagamos",
   sitio `https://www.chehagamos.com`, uso "publicar pines de nuestro sitio en nuestra cuenta". En la App, **Redirect
   URIs**: `http://localhost:8085/` (exacto).
4. **El permiso (5 minutos):** en tu compu, `& "C:\Users\ACER\.local\node\node.exe" scripts/social/pinterest-auth.mjs` (desde la carpeta del proyecto). Pide el App ID y el App secret,
   abre Pinterest, tocás "Dar acceso" y te deja el `PINTEREST_REFRESH_TOKEN` copiado (no se muestra).
5. **GitHub → Settings → Secrets and variables → Actions:** `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET` y
   `PINTEREST_REFRESH_TOKEN`. En **Variables**: `PINTEREST_SANDBOX` = `true` (la App arranca en acceso de prueba).
6. **Acceso estándar (gratis):** con la App en prueba, los pines solo los ve la cuenta. En la App → **Upgrade access →
   Standard**: Pinterest pide un video que muestre el pedido de conexión, la pantalla de permiso de Pinterest y una
   acción en vivo con la API (si no, lo rechaza). Se graba de una sola toma con
   `node scripts/social/pinterest-auth.mjs --demo`: el secreto se escribe oculto y todo lo demás pasa en el navegador
   (página propia con "Connect Pinterest" → permiso → llamadas a la API y el pin en vivo), así se graba solo Chrome.
   Video del 09/12 hecho (no se sube al repo). Ojo: con acceso de prueba el token se canjea y renueva en
   `api-sandbox.pinterest.com` (un token de producción da 401 ahí); con acceso estándar hay que reconectar con
   `PINTEREST_SANDBOX=false`. Al final deja un refresh token nuevo copiado: actualizá
   `PINTEREST_REFRESH_TOKEN` en GitHub. Cuando aprueben (entre 1 y 4 semanas, según otros desarrolladores), borrá la
   variable `PINTEREST_SANDBOX` y los pines pasan a ser públicos.

Prueba sin publicar: `node scripts/social/pinterest.mjs dry-run --n 4` (deja los JPG y los textos en una carpeta
temporal). Opcional: `PINTEREST_POR_DIA` (1 a 10). Pinterest no tiene API para responder comentarios.

## Permisos para responder comentarios (07/12/2026)

El robot contesta en Instagram, Facebook, YouTube y Threads lo que escribe el Social Media Manager en
`content/social/respuestas.json`. TikTok y Pinterest no tienen API para responder (lo que haga falta ahí va a
`content/social/para-el-dueno.md`). Si una red responde "permiso" en `respuestas.json`, falta esto:
- **Facebook:** el token de la página tiene que tener `pages_manage_engagement` (y `pages_read_user_content` para leer).
  Son dos lugares distintos (aclarado el 09/12/2026, porque el permiso solo en la App no alcanza):
  1. **La App** (developers.facebook.com → Mis apps → Che hagamos → Casos de uso → "Administrar todo en tu página" →
     Personalizar): los dos permisos tienen que figurar en la lista; si falta alguno, **Agregar**.
  2. **La App, la página y la cuenta de Instagram en el usuario del sistema del portfolio *Che, Hagamos.*,** con la App
     ya mudada ahí, y **el token** con los 11 permisos: pasos 1 a 6 de "Todo Meta en el portfolio *Che, Hagamos.*". Hasta
     el 10/12/2026 la App estaba en el portfolio de la agencia, y por eso el **Conversions API System User** de *Che,
     Hagamos.* no la veía y solo ofrecía `ads_management`, `ads_read` y `business_management`. El token nuevo reemplaza
     `FB_TOKEN` e `IG_TOKEN`. El robot pide con él el token de la página (`fbPageToken`), así que publica y responde como
     la página.
- **YouTube:** volvé a correr `youtube-auth.mjs` (ya pide `youtube.force-ssl`; el comando con la ruta de Node, arriba) y reemplazá
  `YT_REFRESH_TOKEN`: el token actual no deja leer ni contestar comentarios. Google ya no deja ver ni copiar el
  secreto de un cliente después de crearlo: en el cliente "robot redes" tocá **Add secret** (Agregar secreto), copiá
  el secreto nuevo en ese momento, usalo en el script y cargalo también en `YT_CLIENT_SECRET`. Google deja tener 2
  secretos como máximo: con 2, **Add secret** queda gris (10/12/2026). Primero se inhabilita y se borra el más viejo;
  después de actualizar `YT_CLIENT_SECRET`, también el otro viejo, así queda uno solo y se va el aviso de "más de 1
  secreto" (paso a paso en `content/orquestador/pendientes-dueno.md`). Si en **Google Auth Platform → Público** dice
  **Publicar app**, la app sigue en prueba y Google vence el token a los 7 días (pasó el 09/12/2026): **Publicar app →
  Confirmar**, y correr el script una vez más (mismo ID y secreto), porque el token hecho en prueba vence igual.
- **Threads:** ya tiene los dos permisos (`threads_read_replies` y `threads_manage_replies`): el 09/12/2026 el robot
  leyó las respuestas de 20 posts sin error de permiso. No hace falta generar el token de nuevo.

## YouTube Shorts (unos 20 minutos, una sola vez)
Desde el 03/12/2026 el robot sube solo, en el mismo turno, cada video que sale en Instagram o TikTok, y baja los números del canal a `content/social/datos/youtube.json`. Usa la API oficial de YouTube (gratis: 10.000 unidades por día; cada subida cuesta 1.600, así que entran las 4 diarias).

**0. El canal.** Entrá a youtube.com con la cuenta de Google de Che, hagamos, tocá tu foto → **Crear un canal**.
- **Nombre:** Che, hagamos
- **Identificador:** @chehagamos
- **Foto:** `brand/assets/perfil-redes.png`
- **Banner:** `brand/assets/youtube-banner.png` (2560×1440; lo regenera `node scripts/youtube-banner.mjs`)
- **Descripción:** "La guía de entretenimiento de Buenos Aires: planes, salidas y lugares para hacer hoy. Todo en chehagamos.com"
- **Vínculo:** https://www.chehagamos.com

**1. Proyecto de Google (gratis).** En **console.cloud.google.com**, con la misma cuenta, creá un proyecto nuevo con el nombre "Che hagamos". No hace falta tarjeta.

**2. Activar la API.** Entrá a **APIs y servicios → Biblioteca**, buscá **YouTube Data API v3** y tocá **Habilitar**.

**3. Pantalla de consentimiento.** En **Google Auth Platform → Comenzar**:
- nombre "Che hagamos" y tu email de la marca;
- público **Externo**;
- aceptá.

Después andá a **Público → Publicar app → Confirmar** (queda "En producción"). Así el permiso no vence a los 7 días. No hace falta verificar nada: la usa solo tu cuenta.

**4. Cliente.** En **Clientes → Crear cliente**, elegí el tipo **App de escritorio** con el nombre "robot redes". Copiá el **ID de cliente** y el **Secreto** y cargalos en GitHub (Settings → Secrets and variables → Actions → New repository secret) como `YT_CLIENT_ID` y `YT_CLIENT_SECRET`.

**5. Permiso (un minuto).** En PowerShell, **en tu compu**, de a un comando por vez (`node` solo no anda: va la ruta completa):
```
Set-Location C:\HAGAMOS_Paquete_Claude_v1.4
& "C:\Users\ACER\.local\node\node.exe" scripts/social/youtube-auth.mjs
```
Pegá el ID y el Secreto cuando los pida. Se abre Google: elegí la cuenta del canal y aceptá. Si dice "Google no verificó esta app", tocá **Configuración avanzada → Ir a Che hagamos**, porque es tu propio proyecto. La llave queda copiada: cargala como secreto `YT_REFRESH_TOKEN` (si ya existe, el lápiz de esa fila → pegar → **Update secret**).

**YouTube igual que las otras redes** (dueño, 07/12/2026 noche): cada pieza del día sube a YouTube en su mismo turno, en orden; si alguna quedó atrás se recupera en la corrida siguiente (hasta 3 por corrida, tope 12 por día). Causa raíz del faltante: el código creía que cada subida costaba 1.600 de las 10.000 unidades diarias y se frenaba en 5 (primero las de ayer, después 5 turnos); hoy `videos.insert` tiene su propio cupo de 100 subidas por día. Un carrusel que va a YouTube también arma su video (con voz). Nunca una pieza de otro día.

**6. Auditoría de YouTube (solo si hace falta; formulario de 10 minutos, la respuesta tarda días o semanas).** La regla de YouTube es que, sin auditoría, lo subido por API puede quedar **privado y bloqueado**.

Formulario: **support.google.com/youtube/contact/yt_api_form**, opción *"I want to request an audit / quota extension"*. Respuestas:
- **Organización / sitio:** Che, hagamos · https://www.chehagamos.com
- **Número del proyecto:** el de Google Cloud (Panel del proyecto → Número del proyecto).
- **Qué hace:** "Internal tool that uploads our own short videos (Buenos Aires event and places guides, made by us) to our own YouTube channel, @chehagamos, at scheduled times, and reads our own channel statistics. It is not offered to other users; only our channel is authorized."
- **Usuarios:** solo la propia cuenta (1 canal).
- **Endpoints:** `videos.insert`, `channels.list` (mine), `playlistItems.list`, `videos.list`.
- **Cuota (hace falta desde el 04/12/2026):** pedir **50.000 unidades por día**. Texto: "We publish 8 short videos per day (6 from January 2027, 4 after that). Each upload costs 1,600 units, so 8 uploads need 12,800 units, plus about 1,000 units for reading our own statistics and comments. The default 10,000 units only allow 5 uploads, and the rest pile up in a queue. 50,000 units cover the daily schedule, re-uploads and growth."

- **Cómo se muestran los datos:** "Statistics are stored privately in our repository to decide which topics to make next; they are not shown to third parties."
- **Términos y privacidad del sitio:** https://www.chehagamos.com/terminos · https://www.chehagamos.com/privacidad

Si el formulario pide capturas o un video del proceso, avisá a Claude y lo prepara.

**Comentarios (desde el 03/12/2026).** El robot lee los comentarios de cada Short y responde los que deja el equipo en `content/social/respuestas.json`. Para responder, Google pide un permiso más (`youtube.force-ssl`): corré otra vez `node scripts/social/youtube-auth.mjs`, aceptá y reemplazá el secreto `YT_REFRESH_TOKEN` por la llave nueva. Hasta entonces las respuestas de YouTube quedan pendientes y el robot avisa.

**Freno:** la variable `SOCIAL_PAUSED` frena también YouTube. Para subir como "no listado", creá la variable `YT_PRIVACY` = `unlisted`. Para cortar el acceso, entrá a myaccount.google.com → Seguridad → Apps de terceros y quitá "Che hagamos".

## Leer otras cuentas de Instagram como pista (Business Discovery, 12/12/2026)

El robot de pistas (`scripts/redes-pistas.mjs`, `pistas-redes.yml`) lee los posts públicos de guías y organizadores de
planes (lista en `content/curaduria/cuentas-pistas.json`). Primero prueba la vía oficial de Meta, **Business Discovery**,
que es gratis y usa el mismo `IG_TOKEN` e `IG_USER_ID` del robot de redes. Desde el 19/12/2026 **solo Meta** (dueño: «sólo con lo
oficial de Meta»; `porNocheFirecrawl` en 0): si Meta no deja leer una cuenta, se saltea. Solo lee cuentas profesionales públicas; nunca usa la cuenta personal del
dueño ni escribe nada.

**Qué hace falta:** que el token tenga `instagram_basic` y `pages_read_engagement`. El token de los 11 permisos (paso 3
de "Todo Meta en el portfolio *Che, Hagamos.*") ya los trae, así que puede que ande sin hacer nada.

**Cómo saber si anda:** después de cada corrida, `content/curaduria/pistas-estado.json` → `meta.resultado`:
- `ok`: anda por Meta (el 19/12/2026 leyó las 91 cuentas);
- `Meta 10` o `Meta 200` (falta de permiso): Meta pide la **revisión de la App** (paso de abajo);
- `Meta 190` (token vencido o inválido): regenerar el token como en "Todo Meta en el portfolio *Che, Hagamos.*".

**Si Meta pide la revisión de la App (unos 30 minutos tuyos, más lo que tarde Meta: suele ser de 1 a 2 semanas).** Lo
tenés que enviar vos, porque es una declaración de la empresa ante Meta.
1. developers.facebook.com → **Mis apps** → **Che hagamos** → menú izquierdo **Revisión de la App → Permisos y
   funciones** (en inglés, *App Review → Permissions and Features*; si no está, buscalo en **Casos de uso** → el de
   Instagram → **Personalizar**, donde figuran los permisos con su botón de acceso avanzado).
2. Buscá `instagram_basic` → **Solicitar acceso avanzado**. Repetilo con `pages_read_engagement`.
3. Si te pide la **verificación del negocio**, hacela desde el portfolio *Che, Hagamos.* (Configuración → Centro de
   seguridad → Verificación del negocio). Sin eso Meta no da el acceso avanzado.
4. En cada permiso te pide **cómo lo usás**. Podés pegar este texto (es una propuesta: cambiá lo que no sea así):
   > Che, hagamos (www.chehagamos.com) es una guía gratuita de planes en Buenos Aires. Usamos Business Discovery para
   > leer una vez por día los posts públicos de unas pocas cuentas profesionales de guías culturales y organizadores
   > de eventos de la Ciudad. Los usamos solo como aviso de que existe un evento: cada plan se confirma en la web oficial
   > del organizador antes de publicarlo, con el link a esa web. No guardamos fotos ni copiamos textos, no mostramos
   > contenido de Instagram en el sitio, no leemos cuentas personales ni datos de usuarios, y no publicamos nada en esas
   > cuentas. instagram_basic nos permite leer la cuenta de Che, Hagamos. y usar Business Discovery;
   > pages_read_engagement es el permiso de la página de Facebook vinculada que Meta pide para esa consulta.
5. Meta pide un **video corto de pantalla** mostrando el uso. Pedímelo y te armo el guion paso a paso (qué abrir y qué
   decir), porque cambia según lo que pida el formulario ese día.
6. **Enviar.** Cuando Meta apruebe, no hay que tocar nada en GitHub: el robot lo ve en la próxima corrida y Firecrawl
   deja de gastar.

## Qué no se puede automatizar (reglas de las redes)
- **Publicar en TikTok sin tocar "Publicar":** la auditoría de Direct Post (developers.tiktok.com) no corresponde para cuentas propias. El camino es la Accounts API de TikTok API for Business: el robot ya está listo y falta el acceso, que pide una empresa con documento y mail del dominio: en pausa desde el 09/12 porque no hay empresa. Mientras tanto, bandeja: llega listo y el dueño toca Publicar a lo largo del día. Detalle en `docs/TIKTOK_AUDITORIA.md`.
- **Comentarios de TikTok:** la API de developers.tiktok.com no deja responderlos. La Accounts API sí trae comentarios de los videos propios: si TikTok da el acceso, se puede sumar después (hoy no se pide ese permiso).
- **Mensajes privados de Instagram:** piden una revisión de Meta con la empresa verificada. Va como fase 2.
- **Audios de moda:** no se pueden elegir por API. Los videos salen sin música (con texto grande, pensado para verse en silencio); en las publicaciones de fotos TikTok pone música automática.
- **Pago de publicidad:** no lo hace el agente.
