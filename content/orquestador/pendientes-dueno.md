# Lo que necesita al dueño

Lo mantiene el orquestador: una línea por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos.

- 👤 **Che, Cloudflare puede cortar los builds este mes** (09/12/2026). Plan Free: 500 builds por mes, y del 1 al 9/12
  hubo 661 commits en `main` que disparan build (139 el 08/12). Si corta, el sitio queda congelado y las redes se quedan
  sin las fotos y videos del día. Propongo construir en GitHub (gratis e ilimitado en un repo público) y subir el sitio
  ya armado con Wrangler, al mismo proyecto de Cloudflare: según la documentación, eso no es un build de Cloudflare.
  Sin tope y a costo cero. Reemplaza a la rama `produccion` (ING-02), que demoraba los cambios y podía dejar una
  publicación sin su video. Necesito: su sí; un token de Cloudflare con el permiso *Account → Cloudflare Pages → Edit*;
  `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` como Secrets en GitHub; y, recién cuando yo avise que la subida anda,
  apagar los builds automáticos (Settings → Build → Branch control).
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
  público, como hasta hoy. Necesito: abrir github.com/cristiancorbocc/hagamos-operacion/actions, entrar a una corrida
  roja y pasarme el mensaje (o Settings → Billing and licensing → Usage: minutos de Actions del mes).
- 👤 **Che, falta pasar YouTube a producción** (07/12/2026). Re-autorizado el 09/12 (secreto y token nuevos en GitHub).
  Pero en Google Auth Platform → **Público** dice "Publicar app": la app sigue en prueba, y en prueba Google vence el
  token a los 7 días (alrededor del 16/12). Pasos: **Publicar app → Confirmar** y correr
  `node scripts/social/youtube-auth.mjs` una vez más (mismo ID de cliente y el secreto nuevo), porque el token hecho en
  prueba vence igual. Reemplazar `YT_REFRESH_TOKEN`.
- 👤 **Che, falta asignar la página al usuario del sistema de Meta** (07/12/2026). Los dos permisos ya están en la App
  (09/12). En business.facebook.com → Usuarios del sistema hay uno solo, **Conversions API System User** (es "el de
  Instagram": ya tiene Instagram con "Acceso total"). Pero la página **Che, Hagamos.** dice "Todavía no hay nada
  asignado", y sin eso un token no puede responder en la página. Pasos en `docs/REDES_CONEXION.md` ("Permisos para
  responder comentarios"): Administrar → Control total; Generar token (App Che hagamos, Nunca, los 6 permisos);
  `FB_TOKEN` en GitHub. Bios cargadas por el dueño el 09/12; falta confirmar el avatar.
- 👤 **Che, falta un interruptor de seguridad en GitHub** (09/12/2026). La captura del 09/12 muestra el botón
  **Enable** al lado de "Private vulnerability reporting": eso quiere decir que está apagado (la API también lo da
  apagado, 09/12, 22:45). Hay que tocar **Enable**; prendido, el botón dice "Disable".
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
