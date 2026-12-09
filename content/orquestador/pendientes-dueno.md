# Lo que necesita al dueño

Lo mantiene el orquestador: una línea por tema, con la fecha en que se pidió por primera vez. No se repite a diario;
si lleva más de 3 días, sube arriba. Cuando se resuelve, sale. Formato: **Che, falta X.** Por qué importa. Lo que
propongo. Lo que necesito de vos.

- 👤 **Che, falta reconectar Pinterest** (09/12/2026). El robot corre en cada turno pero Pinterest contesta "The
  authorization grant is invalid" y la variable `PINTEREST_SANDBOX` llega vacía (ESTADO dice que la App está en modo
  prueba): 0 pines desde que se conectó. Propongo: correr `node scripts/social/pinterest-auth.mjs` en tu compu y
  guardar el refresh token nuevo en el secreto `PINTEREST_REFRESH_TOKEN`, y crear la variable `PINTEREST_SANDBOX=true`
  en GitHub → Settings → Variables. Necesito eso de vos (credenciales: no las toco). **09/12 tarde:** el dueño lo
  reconectó y ya no da "invalid grant", pero el paso termina en menos de 1 s sin probar: el robot no ve alguna de
  las 3 claves. Falta revisar que estén las 3 como Secrets con esos nombres exactos.
- 👤 **Che, Palacio Libertad y el Complejo Teatral bloquean al robot de la agenda** (09/12/2026). Desde el 07/12
  responden 403 a GitHub: lo ya cargado se conserva, pero no entra nada nuevo de esas dos salas y `agenda-diaria.yml`
  te manda un mail de error cada día (la agenda igual se publica). Propongo: mientras tanto el curador las carga a
  mano (ya despachado) y, si querés, un mail tuyo a prensa de cada sala pidiendo que permitan el lector de agenda de
  chehagamos.com. Necesito: que me digas si mandás ese mail (mensajes a terceros son tuyos). **09/12:** el dueño
  dijo «Escribile al email publicado»: borradores listos en el Gmail del proyecto, esperan su OK al texto.
- 👤 **Che, falta el repo privado de operación y el mail de avisos de GitHub** (09/12/2026). Sin eso la alarma de
  robots sigue apagada y los reportes siguen a la vista. Pasos: `infra/operacion/README.md` (4 pasos, ~10 min).
  Necesito: que avise "listo" para subir la plantilla y prender `alarma.yml`.
- 👤 **Che, falta re-autorizar YouTube** (07/12/2026). Sin `youtube.force-ssl` el robot no lee ni contesta
  comentarios ni privatiza videos. Paso: correr `youtube-auth.mjs` y reemplazar `YT_REFRESH_TOKEN`
  (`docs/REDES_CONEXION.md`, "Permisos para responder comentarios").
- 👤 **Che, faltan los permisos para responder en Facebook y Threads** (07/12/2026; el dueño autorizó responder el
  09/12). `FB_TOKEN` nuevo con `pages_manage_engagement` y `pages_read_user_content`; `THREADS_ACCESS_TOKEN` nuevo con
  `threads_read_replies` y `threads_manage_replies`. Y el avatar y las bios de `docs/IDENTIDAD_PERFILES_REDES.md` §1.
- 👤 **Che, falta prender la seguridad de GitHub** (09/12/2026). El reporte privado de vulnerabilidades está apagado
  (API pública, 09/12) y Dependabot no se puede ver desde afuera. Settings → Advanced Security → Enable en los dos.
- 👤 **Che, falta mirar el plan de Cloudflare** (09/12/2026). Del 1 al 9/12 hubo 762 pushes a `main` (GitHub,
  actividad del repo) y cada uno dispara un build; el plan Free da 500 por mes (AUT-03). Necesito una captura del
  plan y de la lista de deploys.
- 👤 **Che, falta desmarcar `save_plan` en GA4** (09/12/2026). Cuenta dos veces lo mismo que `guardar` (MED-06).
- 👤 **Che, falta la prueba con dos mesas** (09/12/2026). Famoso por barrio 2×3 y 3×3 a 60 s, con una captura del
  final de cada una (`context/juegos-reglas.md` §A.5).
