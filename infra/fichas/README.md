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
