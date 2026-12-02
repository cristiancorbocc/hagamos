# Conectar Instagram y TikTok para que el Social Media Manager publique solo

Decisión del dueño (02/12/2026): el agente trabaja con autonomía, o sea que publica, responde comentarios y aprende de los datos. La conexión se hace por las **API oficiales** de Meta y TikTok, gratis, sin compartir contraseñas: cada red da un *token* (una llave revocable) que se guarda en GitHub Secrets. Claude nunca ve contraseñas ni tokens.

## Cómo funciona
1. **Todos los días a las 7:00** (rutina en la nube) el agente mira datos y tendencias, arma la publicación del día (`content/social/cola/<fecha>.json`), dibuja las placas, las revisa, redacta respuestas a comentarios y sube todo al repo. Los tests bloquean links rotos, datos sin fuente y la palabra "app".
2. **5 turnos por día**, a cargo de GitHub Actions (`.github/workflows/redes.yml`):
   - publica a las 12:30 o a las 19:30;
   - manda las respuestas a comentarios;
   - baja métricas y comentarios nuevos a `content/social/datos/`, sin nombres de usuario.
3. Al otro día el agente lee esos datos y ajusta temas, formatos y horarios.

**Freno de mano:** en GitHub → Settings → Secrets and variables → Actions → Variables, creá `SOCIAL_PAUSED` = `true`. Así no se publica ni se responde nada hasta que lo borres. Para cortar todo de raíz, revocá el acceso desde Instagram o TikTok.

## Instagram (unos 15 minutos)
1. En Instagram, entrá a Configuración → Tipo de cuenta y pasala a **cuenta profesional** (Empresa). Es gratis.
2. En **developers.facebook.com** entrá con tu Facebook. La primera vez te pide registrarte como desarrollador, que también es gratis.
3. Andá a **Mis apps → Crear app**. Como caso de uso elegí *"Administrar mensajes y contenido en Instagram"* (Instagram API) y como nombre poné "Che, hagamos – redes".
4. Dentro de la app, entrá a **Instagram → Configuración de la API con inicio de sesión de Instagram**.
5. En "Generar tokens de acceso", tocá **Agregar cuenta**, iniciá sesión con la cuenta de Instagram de Che, hagamos y aceptá los permisos: contenido, comentarios, estadísticas y datos básicos.
6. Copiá dos cosas: el **token** (un texto largo) y el **ID de la cuenta de Instagram** (un número).
7. Cargalas en GitHub: entrá a **github.com/cristiancorbocc/hagamos → Settings → Secrets and variables → Actions → New repository secret**:
   - `IG_TOKEN`: el token
   - `IG_USER_ID`: el número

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
3. Agregá los productos **Login Kit** y **Content Posting API**, y activá *Direct Post*. Pedí los permisos `user.info.basic`, `video.publish` y `video.list`.
4. En Login Kit, poné como Redirect URI `https://www.chehagamos.com/redes`.
5. En **URL properties**, verificá el dominio `www.chehagamos.com`. TikTok te da un registro TXT: cargalo en Cloudflare → DNS, igual que hicimos con Google.
6. Copiá el **Client key** y el **Client secret** y cargalos como secretos `TIKTOK_CLIENT_KEY` y `TIKTOK_CLIENT_SECRET`.
7. Abrí PowerShell **en tu compu** (no por el chat), dentro de la carpeta del proyecto, y corré:
   ```
   $env:TIKTOK_CLIENT_KEY="(client key)"; $env:TIKTOK_CLIENT_SECRET="(client secret)"; node scripts/social/tiktok-auth.mjs
   ```
   Abrí el link que aparece y aceptá. Después corré el mismo comando agregando, entre comillas, la dirección a la que te llevó TikTok (`https://www.chehagamos.com/redes?code=...`). Lo que imprime va como secreto `TIKTOK_REFRESH_TOKEN`.
8. Pedí la **auditoría** desde Content Posting API → *Apply for audit*. **Hasta que TikTok la apruebe, sus reglas solo dejan publicar en modo privado.** Cuando la aprueben, creá la variable `TIKTOK_PRIVACY` = `PUBLIC_TO_EVERYONE` y desde ahí sale público.

## Qué no se puede automatizar (reglas de las redes)
- **Comentarios de TikTok:** TikTok no tiene una API oficial para responderlos. El agente los lee en las métricas, pero no puede contestarlos solo.
- **Mensajes privados de Instagram:** piden una revisión de Meta con la empresa verificada. Va como fase 2.
- **Tendencias y audios de moda:** el agente investiga tendencias en la web. Los audios no se pueden elegir por API: TikTok pone música automática en las publicaciones de fotos.
- **Pago de publicidad:** no lo hace el agente.
