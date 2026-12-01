# Conectar Google Analytics para que Claude lea los datos

Cómo funciona: todos los días a las 7:30 (Buenos Aires) GitHub baja los números agregados de GA4 al repo
(content/analytics/latest.json). A las 9:00 la rutina diaria de Claude los lee y decide mejoras.
Claude nunca ve la clave: queda guardada como secreto en GitHub. La cuenta de servicio solo puede **leer** Analytics.

Pasos para el dueño (unos 15 minutos, una sola vez, gratis):

1. **Proyecto de Google Cloud**: entrá a https://console.cloud.google.com con la cuenta que tiene Analytics y creá un
   proyecto (por ejemplo "che-hagamos"). No hace falta activar facturación.
2. **Activar la API**: en ese proyecto, buscá "Google Analytics Data API" y tocá "Habilitar".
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

Más adelante, cuando se active la indexación: sumar Search Console (búsquedas y posiciones) con la misma cuenta de servicio.
