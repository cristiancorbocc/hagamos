# Worker "pasaporche": entrada con Google y sellos guardados

**Qué hace (dueño, 27/12/2026: «Avanzá con la entrada con Google y Cloudflare»):** atiende `www.chehagamos.com/api/pasaporche/*`.
Usa las mismas reglas que la página (`src/juegos/pasaporche/motor.ts`). Es aparte del Worker de formularios y del sitio.

- `GET entrar` y `volver`: ida y vuelta a Google (código + PKCE, `state` y `nonce`). `GET yo`: quién está y sus sellos.
- `POST mail`, `codigo`, `clave`: entrada con mail, **descartada** (dueño, 29/12/2026) y siempre apagada: no hay pantalla que la use. El mismo código sirve para crear la cuenta y para
  cambiar la contraseña. `POST crear`, `usuario` (cambiarlo, hasta 10 veces por día), `sello`, `foto`, `recuerdo` (elige cuál queda en el pasaporte), `quitar-foto`, `salir`, `borrar`: solo desde el propio sitio.
- `GET fotos` y `foto/<id>`: cada persona ve solo las suyas (solo si está `FOTOS`).

**Qué guarda:** mail, usuario, avatar del pasaporte (un animal dibujado), código de la cuenta de Google,
versión del texto aceptado, sellos (día, hora, distancia, cantidad de fotos), ficha de cada foto y la huella de cada sesión.
**Nunca** el nombre, la contraseña ni el punto exacto. Mismo mail con Google y con contraseña = una sola cuenta.

**Fotos:** el celular las achica (1.600 px, JPEG) y las manda en binario; `jpeg.ts` les saca los datos escondidos (GPS, fecha).
Con cada una viaja una copia chica de recuerdo (640 px), que queda en el pasaporte aunque el original se borre después de la revisión.
Los dos archivos van a R2 (`pasaporche-fotos`) y en la base queda solo la ficha: los 5 GB de D1 no se gastan en fotos. Hasta 3 por lugar.

**Dónde:** bases D1 en la Unión Europea (Cloudflare no ofrece Argentina): `pasaporche-cuentas` y la de los sellos
(`pasaporche-palermo`, que desde el 29/12/2026 guarda los de todos los barrios); R2 también en la Unión Europea. La región no se puede cambiar después de crearlas.

**Limpieza:** lo vencido (códigos, altas sin terminar, sesiones, frenos) se borra con las consultas a `yo`, como mucho una vez por hora; el robot guardián consulta todos los días, aunque no entre nadie. Sin cron: el plan gratis permite 5 por cuenta y los usa el reloj de redes (28/12/2026). Una vez que haya fotos, no apagar
`PASAPORCHE_FOTOS`: sin ese acceso, quien tenga fotos no puede borrar su cuenta. Nada se sube si fallan las pruebas del servidor.

**Topes:** 10 cuentas en la prueba cerrada (después, 500: `TOPE_CUENTAS`), 60 check-ins por persona y por día, 5 códigos por mail y por día; el resto, en `topes.ts`. **Costo:** Google, sellos y 10 GB de fotos entran en el plan gratis. Mail y contraseña necesitan el plan de US$5 por mes: el gratis no manda mails a cualquiera y corta la cuenta de la contraseña a los 10 ms.

**Límite conocido:** un celular puede mentir su ubicación. El servidor aplica las reglas, pero no puede probar que el GPS sea verdadero.

**Quién entra hoy:** solo quien abre `/juegos/pasaporche?prueba=1` ve el botón, y hay un tope de 10 cuentas. Google no limita quién entra:
con `openid email` no aplica su lista de usuarios de prueba (support.google.com/cloud/answer/15549945). Para abrirlo a todos: términos aprobados, `ENTRADA_PUBLICA` en `PasaporchePage.tsx`, `JUEGO` en `worker.ts`, `TOPE_CUENTAS` en `topes.ts` y publicar en Google.

## Instalación (el dueño, una sola vez)

1. Google Cloud: pantalla de consentimiento externa ("External") y un cliente OAuth "Aplicación web" con la vuelta
   `https://www.chehagamos.com/api/pasaporche/volver`.
2. Cloudflare: sumar `Account → D1 → Edit` al token que usa GitHub.
3. GitHub → Settings → Secrets → Actions: `PASAPORCHE_GOOGLE_CLIENT_ID` y `PASAPORCHE_GOOGLE_CLIENT_SECRET`.
4. Actions → **Worker del Pasaporche** → Run workflow. Sin alguna clave, termina sin subir nada y lo avisa.

**Fotos (cuando se decida):** en Cloudflare, activar R2 y sumar `Workers R2 Storage → Edit` al token; en GitHub → Settings →
Secrets and variables → Actions → pestaña Variables (no Secrets), `PASAPORCHE_FOTOS` = `si`; volver a correr el workflow. Cargada el 28/12/2026.

**Mail y contraseña (cuando se decida):** plan Workers Paid (US$5 por mes); Email Service → Email Sending → Onboard Domain
con chehagamos.com; variable `PASAPORCHE_CORREO` = `si`; volver a correr. El servicio de Cloudflare está en Beta y arranca con un tope diario que no publica.

Barrio nuevo: nada acá; se carga en `lugares.ts` y los sellos van a la misma base.
