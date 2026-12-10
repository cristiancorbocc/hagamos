# Lo que necesita al dueño

Lo mantiene el orquestador: una línea por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos.

- 👤 **Che, Pinterest todavía no ve sus 3 claves** (09/12/2026). Ya no da "invalid grant" y `PINTEREST_SANDBOX=true`
  está cargada, pero a las 20:42 del 09/12 (en horario de pines, con el historial vacío) el paso terminó en 0 s: el
  robot no recibe `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET` y `PINTEREST_REFRESH_TOKEN`. El dueño dice que "están las
  tres variables": casi seguro quedaron en la pestaña **Variables**, y `redes.yml` las lee solo de **Secrets** (y
  tiene que ser así: lo que está en Variables sale impreso en los registros públicos). Paso: copiar cada valor de
  Variables, crearlo en Secrets con el mismo nombre y borrarlo de Variables; `PINTEREST_SANDBOX` se queda en Variables.
- 👤 **Che, falta el repo privado de operación y el mail de avisos de GitHub** (09/12/2026). Sin eso la alarma de
  robots sigue apagada y los reportes siguen a la vista. Pasos: `infra/operacion/README.md` (detallados al dueño el
  09/12: `GA_SA_KEY` sale de una clave nueva de `lector-analytics`, porque GitHub no deja ver el secreto guardado).
  Necesito: que avise "listo" para subir la plantilla y prender `alarma.yml`.
- 👤 **Che, falta re-autorizar YouTube** (07/12/2026). Sin `youtube.force-ssl` el robot no lee ni contesta
  comentarios ni privatiza videos. El cliente es "robot redes" (App de escritorio). Google ya no muestra el secreto
  guardado: **Add secret** crea uno nuevo que se copia en ese momento, se usa en `youtube-auth.mjs` y reemplaza
  `YT_CLIENT_SECRET`; el token reemplaza `YT_REFRESH_TOKEN` (`docs/REDES_CONEXION.md`, "Permisos para responder
  comentarios"). Hoy no hay comentarios en YouTube: no apura.
- 👤 **Che, faltan los permisos para responder en Facebook** (07/12/2026; el dueño autorizó responder el 09/12).
  `FB_TOKEN` nuevo con `pages_manage_engagement` y `pages_read_user_content`: se suman en la App (developers) y el token
  se genera en business.facebook.com → Usuarios del sistema (pasos en `docs/REDES_CONEXION.md`). Threads ya estaba:
  el 09/12 el robot leyó las respuestas de 20 posts sin error de permiso. Y el avatar y las bios (con emojis y links
  cortos desde el 09/12) de `docs/IDENTIDAD_PERFILES_REDES.md` §1.
- 👤 **Che, falta un interruptor de seguridad en GitHub** (09/12/2026). El dueño prendió Advanced Security el 09/12,
  pero la API pública sigue dando el reporte privado de vulnerabilidades apagado (09/12, 21 h). Settings → Advanced
  Security → Private vulnerability reporting → Enable.
- 👤 **Che, Cloudflare puede cortar los builds este mes** (09/12/2026). Plan Free confirmado (capturas del 09/12):
  500 builds por mes, y del 1 al 9/12 hubo 650 commits sin `[skip ci]` en `main`. Los deploys en rojo de las capturas
  son builds que fallaron por código (04/12 y 07/12 de 21:05 a 21:34, arreglado a las 21:39); el sitio siguió con la
  versión anterior. Propongo la rama `produccion` (ING-02): Cloudflare construye solo lo que pasó el check, en tandas.
  Necesito: su sí, y después un cambio en Cloudflare.
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
- 👤 **Che, Instagram no deja publicar reels de prueba por la API** (09/12/2026). Las pruebas de las 20:30 y las 22:00
  volvieron "Application does not have permission for this action". Desde las 21:58 el robot publica esa pieza como
  reel normal y pausa las pruebas hasta el 16/12, así que la comparación de `content/social/reels-prueba.md` (5 reels
  de cada lado) no avanza. Propongo dejarlas en pausa. Necesito: que decidas si pedimos ese permiso en la App de Meta
  o si dejamos la prueba.
