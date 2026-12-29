# Worker "fichas": formulario "Mejorar mi ficha" (Cloudflare Worker, gratis)

**Qué hace (dueño, 16/12/2026):** el dueño de un bar, restaurante o café completa en su ficha nombre, apellido, el mail
del lugar, lo que quiere corregir y 3 a 5 fotos (el sitio las achica antes de mandarlas). El formulario va a
`www.chehagamos.com/api/ficha`; este Worker lo valida y manda **un mail con las fotos adjuntas a chehagamos@gmail.com**
por Email Routing de Cloudflare. No guarda nada y no publica nada.

**Por qué es seguro:** cualquiera puede copiar el mail de la web de un lugar. Por eso nada se publica con el formulario:
la tarea de las 9:07 chequea que ese mail sea del dominio del lugar o esté publicado en su web o redes, le escribe a
**esa casilla** pidiendo que responda "Confirmo" y recién con esa respuesta publica. Quien copió el mail no puede leer
esa casilla. El Worker solo puede escribirle a chehagamos@gmail.com (binding `send_email` con destino fijo).

**Costo:** cero (Workers gratis: 100.000 pedidos por día; Email Routing gratis).

## Instalación (la hace el dueño una sola vez, unos 10 minutos)

**Hecha el 16/12/2026.** Lo que apareció distinto en el panel nuevo de Cloudflare:
- Email Routing está en la cuenta (Compute → Email Service → Email Routing → **Onboard Domain**), no dentro del dominio.
- Al activar dijo "Existing non-Cloudflare MX records conflict": había un MX nulo (`0 .`) y una TXT `v=spf1 -all` de
  cuando el dominio no usaba mail. Se borraron las dos en DNS → Records (las TXT de Google y TikTok y `_dmarc` quedan).
- Los permisos del token van por políticas: Workers Scripts → Edit en la política de la cuenta (Developer Platform) y
  una política nueva de zona (chehagamos.com) con Workers Routes → Edit.
- Prueba real del 16/12: el pedido llegó a la bandeja de entrada (no a spam) con las 3 fotos. Desde ahí el Worker se
  sube solo con cada push que toque `infra/fichas`.

1. **Email Routing** (dash.cloudflare.com → chehagamos.com → Email → Email Routing):
   - Tocá **Get started / Enable Email Routing** y aceptá los registros DNS que propone (hoy el dominio no recibe mails,
     así que no se rompe nada).
   - En **Destination addresses** → **Add destination address** → `chehagamos@gmail.com`.
   - Abrí el mail de Cloudflare que llega a chehagamos@gmail.com y tocá **Verify email address**. En Cloudflare tiene
     que decir **Verified**.
2. **Permisos del token** (dash.cloudflare.com → arriba a la derecha, el muñequito → My Profile → API Tokens → el token
   que usa GitHub para subir el sitio → Edit):
   - Sumá **Account → Workers Scripts → Edit**.
   - Sumá **Zone → Workers Routes → Edit**, con Zone Resources: `chehagamos.com`.
   - Continue to summary → Update token. El valor no cambia: no hay que tocar GitHub.
3. **Subir el Worker:** github.com/cristiancorbocc/hagamos → Actions → **Worker de fichas** → Run workflow. Tiene que
   terminar en verde.

## Cómo probarlo

La prueba es real: en una ficha de comer y beber, tocá
"Mejorar mi ficha", completá con datos de prueba y 3 fotos, y mandalo. En chehagamos@gmail.com tiene que llegar
"Pedido de ficha: <id>" de fichas@chehagamos.com con las fotos adjuntas.

# Formulario "Publicá tu evento gratis" (mismo Worker, ruta `/api/evento`)

**Qué hace (dueño, 17/12/2026):** la página `www.chehagamos.com/agenda/publica-tu-evento` deja que salas, artistas y organizadores
de la **Ciudad de Buenos Aires** (solo CABA) manden un plan en tres pasos: el evento (nombre, tipo, fecha, hora, sala,
dirección, barrio, convocatoria esperada, entrada y link público), contalo y mostralo (descripción de 300 caracteres o
más y de 3 a 6 fotos; dueño, 17/12 noche: "no así nomás" y fotos por si va a redes) y vos (nombre, rol, mail y permiso,
con vista previa de la tarjeta). El Worker lo valida del lado del servidor y manda **un mail a chehagamos@gmail.com**
(asunto "Propuesta de evento: …", desde fichas@chehagamos.com, con las fotos adjuntas). **No guarda ni publica nada**: la
tarea diaria de propuestas de difusión (`docs/PROPUESTAS_DIFUSION.md`) lo verifica y aplica el filtro de movimiento.

**Qué valida el Worker (`evento.mjs`):** solo POST desde `https://www.chehagamos.com` (Origin), pedido de hasta ~12,3 MB,
campo trampa `web` vacío y más de 3 segundos completando (si no, contesta "ok" sin mandar nada), tipo, convocatoria
(100 personas o más), entrada y rol solo de sus listas cerradas, fecha de hoy a un año y hora HH:MM, sala, dirección,
barrio, link `http(s)` con dominio y sin usuario ni espacios (nunca `javascript:` ni `data:`), descripción de 300 a
2500 caracteres, de 3 a 6 fotos JPEG, PNG o WebP de hasta 4 MB cada una y 12 MB en total, nombre y mail con formato válido
y casilla de permiso. Quita saltos de línea y caracteres de control (no se pueden inyectar cabeceras del mail) y recorta
cada texto.

**Costo:** cero. No hay servicios nuevos: es el mismo Worker, el mismo Email Routing y el mismo destino verificado.

## Opiniones y agenda para asistentes (27/12/2026)

- `/api/opinion` (`opinion.mjs`): puntaje de 1 a 5 y comentario opcional (500 caracteres). Solo POST desde el sitio, hasta 8 kB,
  campo trampa y más de 2 segundos; la ficha tiene que ser `/agenda/<id>`, `/lugares/<id>` o `/juegos/<id>` (29/12/2026). Manda un mail de texto y no guarda nada.
- `/mcp` (`mcp.mjs`): servidor MCP de solo lectura, sin sesión ni claves, abierto a cualquier origen. Herramientas `buscar_planes` y
  `buscar_lugares` (hasta 20 resultados), sobre `/api/consulta.json` con 10 minutos de memoria. Pedidos de hasta 32 kB.

## Cómo lo despliega el dueño (unos 5 minutos, una sola vez)

El Email Routing, el destino verificado y los permisos del token ya están hechos desde el 16/12/2026 (no hay que repetirlos).
Solo hay que volver a subir el Worker, que ahora tiene la ruta nueva:

1. Esperá a que el cambio esté en `main` (lo sube Claude con el resto del trabajo).
2. Entrá a **github.com/cristiancorbocc/hagamos** → pestaña **Actions** → en la lista de la izquierda, **Worker de fichas**.
   Si el push de `main` ya la disparó sola (el workflow arranca con cada cambio en `infra/fichas`), vas a ver una corrida
   nueva arriba: pasá al punto 4. Si no hay corrida, seguí con el 3.
3. Tocá **Run workflow** (a la derecha) → rama **main** → botón verde **Run workflow**.
4. Esperá a que la corrida termine con la tilde verde (1 o 2 minutos). Si queda en rojo, abrila y copiale el error a Claude.
5. **Probalo:** abrí `https://www.chehagamos.com/agenda/publica-tu-evento`, completá con datos de prueba (por ejemplo "Prueba" como
   nombre, un link real y tu mail), marcá las dos casillas y tocá **Enviar mi evento**. Tiene que salir "Recibimos tu evento".
   En chehagamos@gmail.com tiene que llegar "Propuesta de evento: Prueba" de fichas@chehagamos.com. Si lo ves en Spam,
   marcalo como "No es spam".
6. Mientras el paso 4 no esté hecho, la página sigue funcionando: muestra "No se pudo enviar. Probá de nuevo en un rato" y pide
   escribir a chehagamos@gmail.com. No se pierde nada de lo que la persona cargó.

Alternativa si querés subirlo desde tu compu: en PowerShell, dentro de la carpeta del proyecto,
`cd infra\fichas` y después `& "C:\Users\ACER\.local\node\npx.cmd" wrangler deploy` (te pide loguearte en Cloudflare la primera vez).
