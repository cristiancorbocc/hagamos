# Propuestas de difusión que llegan por mail

Dueño, 08/12/2026: "todos los días a la mañana, tipo 9, leé los mails que llegan a Hagamos y entendé qué quiere
difundir la gente en el sitio". La rutina es la tarea local `che-hagamos-propuestas-difusion` (09:00 ART, Gmail de
chehagamos@gmail.com). Los datos de contacto nunca entran al repo: el registro vive en la carpeta de la tarea.

## Qué es una propuesta de difusión
Alguien (sala, galería, productora, prensa, artista, organizador) manda un evento, muestra, feria o actividad y pide
que lo publiquemos ("agradecemos su difusión", "para la agenda", gacetillas de prensa, mails en copia oculta).
No lo es: avisos de cuentas, códigos, newsletters automáticos, spam, pedidos de pago o de clics.

## Los tres requisitos (dueño)
1. **Imagen**: foto o flyer del evento, adjunta o en un link oficial.
2. **Propuesta clara**: nombre del evento, fecha y horario de inicio, lugar con dirección.
3. **Dónde validarla**: una página pública (sitio de la sala u organizador, redes oficiales, boletería) que confirme
   la actividad. El mail solo no alcanza.

## Qué hace la rutina
- **Cumple los tres y la fuente pública confirma el evento** → entra a la agenda curada como cualquier plan
  (formato y Quality Gate de `curador-agenda`; `sourceUrl` = la página pública, nunca el mail). La foto de la
  tarjeta sale de la política de fotos del sitio (exacta de Commons o de referencia por categoría): el flyer del
  organizador no se sube al sitio.
- **Falta algo o no se puede validar** → borrador de respuesta formal en el mismo hilo, con usted, pidiendo solo lo
  que falta de: foto, nombre del evento, fecha y horario, link público para validar. Un solo pedido por hilo.
- **Sospechoso** (pide pagar, hacer clic, datos de acceso) → no se responde; va al informe.

## Cierre del círculo (dueño, 08/12/2026)
Cuando la persona manda lo que faltaba y validamos la información, la actividad se publica y se le responde en el
mismo hilo con el **link a su actividad** (`https://www.chehagamos.com/agenda/<id>`, solo después de comprobar que
la página carga con el deploy hecho), para que confirme que levantamos bien lo que nos mandó, y diciéndole que
estamos abiertos a recibir sus próximos eventos. Si nos marca un error, se corrige en la próxima corrida.

> Estimado/a [nombre o equipo]:
>
> Muchas gracias por la información. Ya publicamos [evento] en la agenda de Che, hagamos:
> [link a la actividad]
>
> Le pedimos que la revise y nos confirme que los datos son correctos; si hay algo para ajustar, respóndanos este
> mismo correo y lo corregimos.
>
> Quedamos abiertos a recibir la información de sus próximos eventos y actividades cuando los tengan.
> Saludos cordiales,
>
> [firma de ClaudiA con logo]

## Envío y firma (dueño, 08/12/2026)
"Necesito que vos envíes lo que sea necesario. El tono tiene que sonar corporativo." La rutina **manda** los mails
(antes quedaban en borrador), solo en el mismo hilo y solo al remitente original, y solo tres tipos: pedido de datos,
aviso con el link y confirmación de una corrección. Tono corporativo, de usted, sin emojis.
Todos llevan la firma: logo horizontal de la marca, **ClaudiA** (así, con la A final en mayúscula; dueño 08/12) · Asistente de comunicación · Che, hagamos ·
La guía de entretenimiento de Buenos Aires · www.chehagamos.com · chehagamos@gmail.com. El HTML exacto y el logo
(`firma-logo.png`) viven en la carpeta de la tarea. La firma no queda configurada en Gmail web (el conector no
llega a esa opción): los mails que el dueño mande a mano salen sin ella.

## Modelo de pedido formal
> Estimado/a [nombre o equipo]:
>
> Muchas gracias por compartir con Che, hagamos (www.chehagamos.com) la información sobre [evento].
> Antes de publicar una actividad en nuestra agenda verificamos cada dato en una fuente pública. [Qué pudimos y qué
> no pudimos confirmar.]
>
> Para poder incluirla, le solicitamos amablemente que nos envíe: [solo lo que falta de: 1. nombre del evento;
> 2. fecha y horario; 3. una imagen del evento (foto o flyer); 4. un enlace público donde figure la actividad].
>
> Con estos datos la sumamos a la agenda a la brevedad. Quedamos a disposición. Saludos cordiales,
>
> [firma de ClaudiA con logo]
