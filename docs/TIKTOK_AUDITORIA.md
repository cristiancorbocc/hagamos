# TikTok sin tocar "Publicar": qué pide TikTok y cómo pedirlo

Escrito el 09/12/2026, a partir del pedido del dueño: «Si podemos automatizar TikTok, evitando tener que publicar
manualmente, es bienvenido». Fuentes oficiales leídas ese día (links al final). Este archivo es el dueño del tema:
si algo cambia, se corrige acá.

> **Estado (09/12/2026): en pausa.** El dueño respondió que no hay monotributo ni empresa, y TikTok no les da la
> Accounts API a personas. No se pide nada a TikTok: TikTok sigue en bandeja (el dueño toca Publicar desde la
> notificación). El código del directo queda listo y apagado; no corre sin la variable y las credenciales. Si algún
> día hay monotributo o sociedad, se retoma desde "Antes de empezar".

## En corto

- **La auditoría de "Direct Post" (developers.tiktok.com) no sirve para Che, hagamos y no conviene pedirla.** TikTok la
  rechaza por escrito para herramientas que suben contenido a la cuenta propia o del equipo, y exige que una persona
  elija privacidad, interacciones y aviso comercial y dé su consentimiento en cada publicación. Para aprobarla habría que
  mostrarle una pantalla que el robot no usa: sería mentirle a TikTok y arriesgar la cuenta.
- **El camino que TikTok sí permite es la Accounts API de TikTok API for Business** (business-api.tiktok.com): está
  hecha para que una marca publique videos y fotos en su propia cuenta. El robot ya quedó programado para usarla
  (con tests) y sigue en bandeja hasta que vos consigas el acceso.
- **Hay dos requisitos que solo vos podés resolver, y uno puede cerrar el camino:** TikTok pide una **empresa** (nombre
  legal y un documento que lo pruebe; no acepta personas ni desarrolladores individuales) y un **mail del dominio**
  (`@chehagamos.com`; rechaza Gmail). Si no hay empresa, TikTok sigue en bandeja, como hoy.

## Lo que verifiqué de la auditoría de Direct Post (Content Posting API)

| Qué pide TikTok (Content Sharing Guidelines, 30/11/2026) | ¿Cómo queda el robot? |
|---|---|
| Uso previsto: apps para creadores en general. Rechaza las herramientas internas para subir contenido a las cuentas propias o del equipo. | ❌ Es exactamente nuestro caso. |
| Antes de cada publicación, consultar `creator_info` y mostrar el nombre de la cuenta; frenar si la cuenta no puede publicar más o si el video es más largo que lo permitido. | El robot hace lo mismo en la Accounts API (consulta los ajustes de la cuenta antes de publicar), pero sin pantalla. |
| Privacidad: la persona la elige de una lista, **sin valor por defecto**. | ❌ El robot publica en público, siempre. |
| Interacciones (comentarios, dúo, stitch): **apagadas por defecto**, las prende la persona; en gris si la cuenta las tiene apagadas. | ❌ No hay persona que las prenda. |
| Aviso de contenido comercial: interruptor apagado por defecto, con "Tu marca" (contenido promocional) y "Contenido de marca" (colaboración pagada), y la frase de consentimiento de la política de música y de contenido de marca. | ❌ Sin pantalla. En la Accounts API el aviso va igual, como dato de cada pieza (abajo). |
| Vista previa, texto editable, consentimiento expreso antes de subir y aviso de que puede tardar unos minutos; consultar el estado. | ❌ No hay vista previa ni consentimiento por publicación. |
| Marca de agua: la integración no debe sumar marca, logo, link ni texto promocional al contenido. | ⚠️ Nuestros videos cierran con la web y la marca: es lo normal para una marca en su cuenta, pero esta regla es para apps de terceros. |
| Sin auditoría: todo sale "solo yo" y hasta 5 cuentas por día. Con o sin auditoría: tope por cuenta de unas 15 publicaciones por día. | Nuestro ritmo es 6 por día. |
| Revisión de la App (App Review Guidelines, 30/11/2026): la App no puede ser de uso privado o personal; links visibles a privacidad y términos; video de demostración de punta a punta en la interfaz real. | ❌ El uso es privado por definición. Los links sí están (pie de página del sitio). |

Conclusión: no se pide. Lo mismo había concluido `docs/REDES_CONEXION.md` el 02/12; la regla sigue igual.

## El camino que corresponde: Accounts API (TikTok API for Business)

Qué permite (Organic API → Accounts API): manejar la presencia orgánica de las cuentas propias de una marca, incluido
publicar videos y fotos; el desarrollador puede ser la misma empresa. Lo que pide:

1. **Cuenta de TikTok for Business** (gratis; no hace falta pautar).
2. **Registro como desarrollador** en business-api.tiktok.com: mail **verificado del dominio de la empresa** (un Gmail se
   rechaza), sitio web de la empresa que coincida con ese dominio, público y con información del producto; nombre legal
   o de marca válido. Hoy no aceptan personas ni desarrolladores individuales. Revisión: 3 días hábiles.
3. **Formulario de acceso a la Accounts API** (obligatorio desde el 20/03/2026, antes de crear la App): nombre legal,
   verificación de empresa (documento o Business Center verificado), caso de uso, **grabación de pantalla** (sirve un
   prototipo), cantidad de cuentas y tipo de desarrollador.
4. **App** con el permiso "TikTok Accounts", descripción con usos y control de acceso (el uso interno está permitido),
   logo de hasta 512 × 512 y redirect URL. Revisión: 2 a 3 días hábiles.
5. **Dominio verificado** (registro TXT): TikTok solo baja videos y fotos de un dominio propio verificado.
6. Topes: 15 videos por día y 6 por minuto por cuenta (lo mismo para fotos). Nosotros: 6 por día.

## Antes de empezar: lo que tenés que resolver vos

- **Empresa (puede cerrar el camino).** TikTok pide el nombre legal completo de la empresa, tal como figura en su
  inscripción, y un documento que lo pruebe. Si tenés monotributo o una sociedad, lo más parecido es la constancia de
  inscripción de ARCA (ex AFIP); qué documento acepta lo decide TikTok, y no está confirmado que acepte a una persona
  con monotributo. Si no tenés ninguna de las dos, frená acá: TikTok sigue en bandeja (anda bien) y no se pierde nada.
  Conviene que ese nombre legal figure en www.chehagamos.com/quienes-somos: pasámelo y lo sumo.
- **Mail del dominio.** Gratis con Cloudflare: en el panel de `chehagamos.com`, **Email → Email Routing**, activalo y
  creá `hola@chehagamos.com` con destino tu Gmail (Cloudflare carga solo los registros que hacen falta). Sirve para
  recibir el código de TikTok. Si ya tenés un mail del dominio, usá ese.

## Paso a paso (unos 40 minutos tuyos, más las revisiones de TikTok)

1. **TikTok for Business:** creá la cuenta en ads.tiktok.com con `hola@chehagamos.com`. No cargues tarjeta: si te la
   pide para seguir, frená y avisame.
2. **Desarrollador:** en business-api.tiktok.com/portal → **Become a Developer**. Nombre, mail `hola@chehagamos.com`
   (te llega un código), tipo **Direct Advertiser**, el nombre legal, sitio `https://www.chehagamos.com`, Primary
   Developer Location **Argentina** y, en la pregunta de cómo vas a usar la API, el **texto A**. Esperá la aprobación.
3. **Formulario de acceso** (antes de crear la App, una sola vez):
   https://bytedance.sg.larkoffice.com/share/base/form/shrlgu4WEvtSXpEDLcCw56u4Rfc — respuestas en el **texto B** y la
   grabación con el **guion** de abajo.
4. **App:** My Apps → **Create an App**. Nombre `Che hagamos Publisher`, descripción con el **texto C**, redirect URL
   `https://www.chehagamos.com/redes/` (con la barra final), y en Scope of permission solo **TikTok Accounts** (si te
   deja elegir dentro, alcanza con publicar y leer los ajustes de la cuenta; nada de comentarios ni mensajes). Logo:
   `public/marca/perfil/avatar-512.png` (el mismo avatar de las redes, en 512 px). Esperá la aprobación.
5. **Datos de la App aprobada:** en My Apps → la App → Basic Information están el **App ID**, el **Secret** y el
   "TikTok account holder authorization URL". Revisá que el "TikTok account holder redirect URL" sea
   `https://www.chehagamos.com/redes/`.
6. **Conectar la cuenta** (en tu compu, en PowerShell, dentro de la carpeta del proyecto; nunca por el chat):

   ```powershell
   node scripts/social/tiktok-empresa-auth.mjs
   ```

   Pegás el App ID, el Secret y el link; se abre TikTok, entrás con **@chehagamos** y autorizás; pegás la dirección a la
   que te devuelve. El refresh token queda copiado en el portapapeles (no se muestra). Si TikTok pide pasar la cuenta a
   cuenta de empresa, avisame antes de cambiarla.
7. **Secretos en GitHub** (Settings → Secrets and variables → Actions → New repository secret): `TIKTOK_EMPRESA_REFRESH_TOKEN`
   (pegá con Ctrl+V), `TIKTOK_EMPRESA_APP_ID` y `TIKTOK_EMPRESA_SECRET`. No los pegues en ningún otro lado. El robot
   renueva el token solo y lo vuelve a guardar (usa el mismo `GH_SECRETS_TOKEN` que Instagram y TikTok).
8. **Dominio:**

   ```powershell
   node scripts/social/tiktok-empresa-auth.mjs dominio
   ```

   La primera vez te muestra un registro **TXT** (nombre `@`) para cargar en Cloudflare → `chehagamos.com` → DNS.
   Esperá unos 10 minutos y corré lo mismo hasta que diga "verificado".
9. **Prender:** en GitHub → Settings → Secrets and variables → Actions → **Variables**, creá `TIKTOK_MODE` = `directo`.
   **Prueba en un turno:** Actions → **Redes** → Run workflow (o esperá el turno siguiente). En el resumen del turno
   tiene que decir "TikTok publicado solo", y el video aparece en el perfil sin pasar por la bandeja. Si algo falla, el
   mismo turno lo manda a la bandeja como hoy y el resumen dice por qué ("TikTok (directo): …").
   **Para volver atrás:** borrá la variable `TIKTOK_MODE` (o ponela en `bandeja`). Corte total: revocá el acceso de la
   App desde la configuración de TikTok.

## Textos listos para pegar (en inglés, como los formularios de TikTok)

**Texto A — registro de desarrollador (cómo vas a usar la API).**

> Che, hagamos (www.chehagamos.com) is a free entertainment guide to Buenos Aires: the city's agenda, places and plans,
> with no sign-up. We produce our own short videos about things to do in Buenos Aires and publish them every day on our
> own social media accounts. We are registering as a developer to build an internal tool that publishes those videos and
> photo posts to our own TikTok account (@chehagamos) through the Accounts API at scheduled times and checks the
> publishing status of each post. The tool is used only by our team, for our own account. We do not manage third-party
> accounts and we do not process data from other TikTok users.

**Texto B — formulario de acceso a la Accounts API.**

1. Business Name: *(el nombre legal exacto, como figura en la constancia)*
2. ¿Coincide con el Company Name del perfil de desarrollador?: **Yes** (cargá el mismo en los dos lados).
3. App Name: `Che hagamos Publisher`
4. Email Address: `hola@chehagamos.com` (el mismo de TikTok for Business y del registro).
5. Website: `https://www.chehagamos.com`
6. Business Verification: **Submit An Acceptable Document** → la constancia en PDF.
7. Use Case:

> Che, hagamos (www.chehagamos.com) is a free entertainment guide to Buenos Aires. Our team produces six pieces a day,
> mostly short vertical videos about things to do in the city, and publishes them at fixed time slots from a single
> content queue to our own accounts on Instagram, Facebook, YouTube, Threads and TikTok. Every piece passes automated
> quality and calendar checks (holidays, weather, validation) before its slot. On the other networks this runs through
> their official APIs. On TikTok we can only send each video to the inbox, and a person has to open the app and post it
> by hand, so posts go out late or are missed.
>
> How we use the TikTok Accounts scope: our internal tool is authorized only by our own TikTok account (@chehagamos).
> Before each post it reads the account's post settings (/business/video/settings/) and stops if the account is private
> or the video is too long. It publishes the queued piece with /business/video/publish/ or /business/photo/publish/,
> pulling the media from our verified domain chehagamos.com, and confirms the result with /business/publish/status/.
> Every post carries the disclosures TikTok requires: the AI-generated content label when the video uses a synthetic
> voice-over, and the commercial content settings (brand organic or branded content) when a post is promotional or paid.
>
> Why the API instead of native tools: posting six pieces a day by hand in TikTok Studio or the app adds a manual step
> to an otherwise automated, quality-checked workflow, and pieces miss their time slot. The API lets the same checked
> piece go out on time on every network, with the right labels.
>
> Access is internal only: one TikTok account that we own, one developer app, credentials stored as encrypted secrets,
> no third-party accounts and no data from other TikTok users.

8. Screen Recordings: la grabación del guion de abajo.
9. Estimated Count of Accounts: **Less Than 10** (es una sola).
10. Developer Account Type: **Direct Advertiser** (tiene que ser el mismo del perfil; es el tipo para empresas que
    manejan lo suyo. "Agency" es para clientes y "Technology Company" para quien vende software a otros).
11. Usage Acknowledgment: **Agree**.

**Texto C — descripción de la App.**

> Intended Uses: internal publishing tool for Che, hagamos (www.chehagamos.com), a free entertainment guide to Buenos
> Aires. It publishes our own short videos and photo posts to our own TikTok account at scheduled times through the
> Accounts API. Required permissions (TikTok Accounts): publish video and photo posts, read the account's post settings
> and the publishing status. Each post carries the AI-generated content label when it uses a synthetic voice-over and
> the commercial content disclosure when it applies.
>
> Developer App Access Controls: internal use only. The app is used by our team for a single TikTok account that we own
> (@chehagamos). It is not offered to or shared with other accounts or organizations.

## Guion de la grabación (2 a 3 minutos, vale un prototipo)

Grabá la pantalla con la Herramienta Recortes de Windows (botón de grabar). Mostrá en cada escena una línea en inglés
(en un Bloc de notas al costado o dicha en voz alta):

1. **www.chehagamos.com** (15 s): "Che, hagamos is a free entertainment guide to Buenos Aires. We publish six pieces a
   day on our own social accounts."
2. **La pieza** (20 s): en el editor, `content/social/cola/<pieza de hoy>.json` y su video `public/redes/v/<pieza>.mp4`
   reproduciéndose: "This is one queued piece: our own video, with a synthetic voice-over."
3. **El pedido exacto** (30 s): en la terminal, `node scripts/social/tiktok-empresa.mjs muestra <pieza>` (no usa
   credenciales): "This is the exact request our tool will send: the video from our verified domain, the caption, the AI
   label because of the synthetic voice, and the commercial content flags."
4. **El robot hoy** (30 s): GitHub → Actions → **Redes** → la última corrida: "The same scheduled job already posts to
   Instagram, Facebook and YouTube through their official APIs. TikTok only goes to the inbox."
5. **El paso manual que se reemplaza** (20 s): la notificación de la bandeja en TikTok y el botón Publicar: "Today a
   person has to post every TikTok by hand. With the Accounts API, the job publishes it at its slot and checks the status."
6. **Cierre** (15 s): "Only our own account, authorized once by us and revocable at any time. No third-party accounts
   and no data from other users."

## Qué hace el robot en directo (ya programado, con tests)

- `scripts/social/tiktok-empresa.mjs`: en cada turno renueva el acceso, lee los ajustes de la cuenta, frena si la
  cuenta es privada o el video es más largo que lo permitido, publica (video o fotos), consulta el estado y guarda los
  ids. Respeta los topes de TikTok (largo del texto, 35 fotos) y nunca imprime credenciales.
- **Etiqueta de IA:** TikTok exige etiquetar el contenido generado con IA que tenga imagen, audio o video realista (la
  voz sintética entra). Por defecto (`TIKTOK_ETIQUETA_IA` = `auto`) se marca cuando el sello del video dice voz
  sintética (Edge o Chatterbox); si algún día grabás vos la voz, sale sin etiqueta. Se puede forzar con `si` o `no`.
- **Aviso comercial:** una pieza con `"patrocinado": true` sale como colaboración pagada (Branded Content); una con
  `"tiktok": { "promocional": true }`, como contenido promocional de la marca (Brand Organic). Las recomendaciones
  editoriales de siempre salen sin aviso, como hoy en la bandeja. 👤 Decisión tuya si preferís marcarlas todas.
- **Si falla el directo**, el mismo turno manda la pieza a la bandeja (la App de developers.tiktok.com sigue para eso y
  para las métricas) y el resumen dice por qué; si el error llega después de publicar, no se repite.
- **Bandeja llena:** TikTok deja hasta 5 envíos sin publicar en 24 h; si se llena, el aviso ahora lo dice claro.
- `scripts/social/tiktok-empresa-auth.mjs`: conexión y verificación del dominio, en tu compu.
- Credenciales nuevas: `TIKTOK_EMPRESA_APP_ID`, `TIKTOK_EMPRESA_SECRET` y `TIKTOK_EMPRESA_REFRESH_TOKEN` (vacías en
  `.env.example`, con patrón en el control de seguridad). Sin `TIKTOK_MODE=directo` y las tres, todo sigue en bandeja.

## Links públicos que pide TikTok

- Sitio: https://www.chehagamos.com · Quiénes somos: https://www.chehagamos.com/quienes-somos
- Privacidad: https://www.chehagamos.com/privacidad · Términos: https://www.chehagamos.com/terminos ·
  Contacto: https://www.chehagamos.com/contacto (los tres en el pie de todas las páginas, sin menú)
- Logo de la App: `public/marca/perfil/avatar-512.png`

## Fuentes (leídas el 09/12/2026)

- TikTok for Developers: [Content Sharing Guidelines](https://developers.tiktok.com/doc/content-sharing-guidelines),
  [App Review Guidelines](https://developers.tiktok.com/doc/app-review-guidelines),
  [Direct Post](https://developers.tiktok.com/doc/content-posting-api-reference-direct-post),
  [creator_info](https://developers.tiktok.com/doc/content-posting-api-reference-query-creator-info).
- TikTok API for Business: [Organic API](https://business-api.tiktok.com/portal/docs/organic-api/v1.3),
  [Accounts API](https://business-api.tiktok.com/portal/docs/accounts-api/v1.3),
  [registro de desarrollador](https://business-api.tiktok.com/portal/docs/register-as-a-developer/v1.3),
  [crear la App](https://business-api.tiktok.com/portal/docs/create-a-developer-app/v1.3),
  [autorización](https://business-api.tiktok.com/portal/docs/accounts-api-authorization/v1.3),
  [dominio (URL properties)](https://business-api.tiktok.com/portal/docs/manage-url-properties/v1.3),
  [publicar video](https://business-api.tiktok.com/portal/docs/publish-a-public-video-post-to-an-owned-account/v1.3),
  [publicar fotos](https://business-api.tiktok.com/portal/docs/publish-a-photo-post-to-an-owned-account/v1.3),
  [ajustes de la cuenta](https://business-api.tiktok.com/portal/docs/get-the-post-privacy-settings-of-a-tiktok-account/v1.3),
  [estado](https://business-api.tiktok.com/portal/docs/get-the-publishing-status-of-a-tiktok-post/v1.3).
- Etiqueta de IA: [TikTok, contenido generado con IA](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content).
