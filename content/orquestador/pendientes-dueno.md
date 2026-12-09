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
