# Worker "pasaporche": entrada con Google y sellos guardados

**Qué hace (dueño, 27/12/2026: «Avanzá con la entrada con Google y Cloudflare»):** atiende `www.chehagamos.com/api/pasaporche/*`.
Usa las mismas reglas que la página (`src/juegos/pasaporche/motor.ts`). Es aparte del Worker de formularios y del sitio.

- `GET entrar` y `volver`: ida y vuelta a Google (código + PKCE, `state` y `nonce`). `GET yo`: quién está y sus sellos.
- `POST crear`, `sello`, `foto`, `salir`, `borrar`: solo desde el propio sitio.

**Qué guarda:** código de la cuenta de Google, usuario, versión del texto aceptado, sellos (día, hora, distancia, cantidad de fotos) y la
huella de cada sesión. **Nunca** mail, nombre, foto de Google ni el punto exacto. Dos bases D1 en la Unión Europea (Cloudflare no
ofrece Argentina): `pasaporche-cuentas` y una por barrio (`pasaporche-palermo`). La región no se puede cambiar después de crearlas.

**Topes:** 10 cuentas en la prueba cerrada (después, 500: `TOPE_CUENTAS`), 60 check-ins por persona y por día. **Costo:** entra en el plan gratis de Cloudflare.

**Límite conocido:** un celular puede mentir su ubicación. El servidor aplica las reglas, pero no puede probar que el GPS sea verdadero.

**Quién entra hoy:** solo quien abre `/juegos/pasaporche?prueba=1` ve el botón, y hay un tope de 10 cuentas. Google no limita quién entra:
con `openid email` no aplica su lista de usuarios de prueba (support.google.com/cloud/answer/15549945). Para abrirlo a todos: términos aprobados, `ENTRADA_PUBLICA` en `PasaporchePage.tsx`, `JUEGO` y `TOPE_CUENTAS` en `worker.ts` y publicar en Google.

## Instalación (el dueño, una sola vez)

1. Google Cloud: pantalla de consentimiento externa ("External") y un cliente OAuth "Aplicación web" con la vuelta
   `https://www.chehagamos.com/api/pasaporche/volver`.
2. Cloudflare: sumar `Account → D1 → Edit` al token que usa GitHub.
3. GitHub → Settings → Secrets → Actions: `PASAPORCHE_GOOGLE_CLIENT_ID` y `PASAPORCHE_GOOGLE_CLIENT_SECRET`.
4. Actions → **Worker del Pasaporche** → Run workflow. Sin alguna clave, termina sin subir nada y lo avisa.

Barrio nuevo: una base más en `wrangler.toml`, su carpeta en `migraciones/`, y sumarla a `borrar` en `worker.ts`.
