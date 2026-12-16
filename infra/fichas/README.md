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
