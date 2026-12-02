# Conectar Google Analytics para que Claude lea los datos

Hay dos caminos y usan **la misma cuenta de servicio** (se arma una sola vez con los pasos 1 a 6):

- **Reporte diario en GitHub** (pasos 7 y 8): lo lee la rutina diaria en la nube. Funciona con la PC apagada.
- **Conector MCP oficial de Google** (sección del final): Claude consulta Analytics en vivo cuando trabaja en esta PC.

Cómo funciona: todos los días a las 7:30 (Buenos Aires) GitHub baja los números agregados de GA4 al repo
(content/analytics/latest.json). A las 9:00 la rutina diaria de Claude los lee y decide mejoras.
Claude nunca ve la clave: queda guardada como secreto en GitHub. La cuenta de servicio solo puede **leer** Analytics.

Pasos para el dueño (unos 15 minutos, una sola vez, gratis):

1. **Proyecto de Google Cloud**: entrá a https://console.cloud.google.com con la cuenta que tiene Analytics y creá un
   proyecto (por ejemplo "che-hagamos"). No hace falta activar facturación.
2. **Activar dos APIs**: en ese proyecto, buscá "Google Analytics Data API" y tocá "Habilitar"; después lo mismo con
   "Google Analytics Admin API" (la usa el conector MCP).
3. **Cuenta de servicio**: IAM y administración → Cuentas de servicio → Crear. Nombre: "lector-analytics". Sin roles. Crear.
4. **Clave**: entrá a la cuenta creada → Claves → Agregar clave → JSON. Se descarga un archivo. No lo mandes por chat ni por email.
5. **Darle permiso de lectura en GA**: en Google Analytics → Admin → Administración de acceso a la propiedad → "+" →
   pegá el email de la cuenta de servicio (termina en `iam.gserviceaccount.com`) con rol **Lector**.
6. **Número de propiedad**: GA → Admin → Detalles de la propiedad → "ID de la propiedad" (solo números, no el G-…).
7. **Guardar los secretos en GitHub**: github.com/cristiancorbocc/hagamos → Settings → Secrets and variables → Actions →
   New repository secret:
   - `GA_PROPERTY_ID` = el número del paso 6
   - `GA_SA_KEY` = todo el contenido del archivo JSON del paso 4 (abrilo con el Bloc de notas, copiá y pegá)
   Después borrá el archivo JSON de tu computadora.
8. **Probar**: Actions → "Analytics diario" → Run workflow. Si sale en verde, ya está.

Si algún día querés cortar el acceso: borrá la cuenta de servicio en Google Cloud o sacala de la propiedad en GA.

Search Console (búsquedas y posiciones en Google): con la indexación ya prendida, se suma creando la propiedad en
https://search.google.com/search-console (tipo "Prefijo de URL", https://hagamos.pages.dev), eligiendo "Etiqueta HTML" y
pasándole a Claude solo el código del `content` (va en GOOGLE_SITE_VERIFICATION). Después se agrega la misma cuenta de
servicio como usuario con permiso restringido para que el reporte diario sume búsquedas.

## Conector MCP oficial de Google (analytics-mcp)

Es el servidor oficial de Google (https://developers.google.com/analytics/devguides/MCP): solo lectura, con herramientas para
reportes, tiempo real, embudos y conversiones. Corre en esta PC dentro de Claude Code.

Qué hace falta:

1. Los pasos 1 a 6 de arriba (proyecto, las **dos** APIs, cuenta de servicio con rol Lector en la propiedad).
2. Guardar el archivo JSON de la clave en una carpeta fija de tu usuario, por ejemplo
   `C:\Users\ACER\.config\google\analytics-lector.json` (fuera del proyecto, así nunca se sube a GitHub).
   Si usás el conector, no borres ese archivo (el paso 7 de arriba dice borrarlo solo si usás únicamente GitHub).
3. Pasarle a Claude: la ruta del archivo (no el contenido), el ID del proyecto de Google Cloud y el número de la propiedad.
4. Ya instalado en esta PC (30/11/2026): Python 3.12.10, pipx 1.19.2 y analytics-mcp 1.1.0 en
   `C:\Users\ACER\.local\bin\analytics-mcp.exe` (arranca y responde; falta la clave). Con los datos del paso 3,
   Claude agrega el conector con:

   ```
   claude mcp add analytics-mcp --scope user -e GOOGLE_APPLICATION_CREDENTIALS="<ruta del JSON>" -e GOOGLE_CLOUD_PROJECT="<id del proyecto>" -- C:\Users\ACER\.local\bin\analytics-mcp.exe
   ```

El conector corre en esta PC: la rutina en la nube no lo usa (para ella está el reporte diario de GitHub).
En el directorio de conectores de claude.ai no hay uno oficial de Google Analytics; los que hay son de terceros y pagos.

## Search Console (conectado el 02/12/2026)

La misma cuenta de servicio (`lector-analytics@che-hagamos.iam.gserviceaccount.com`) tiene permiso Restringido en la
propiedad `sc-domain:chehagamos.com` y la API "Google Search Console API" está habilitada en el proyecto. El reporte diario
suma `searchConsole`: búsquedas y páginas de los últimos ~28 días (con 2 días de demora), `nearTop` (búsquedas en
posición 5–20, a un empujón de la primera página) y `lowCtr` (páginas que se ven mucho y se clican poco).
