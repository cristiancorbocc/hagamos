# Propuestas de difusión que llegan por mail

Dueño, 08/12/2026: "todos los días a la mañana, tipo 9, leé los mails que llegan a Hagamos y entendé qué quiere
difundir la gente en el sitio". La rutina es la tarea local `che-hagamos-propuestas-difusion` (09:00 ART, Gmail de
chehagamos@gmail.com). Los datos de contacto nunca entran al repo: el registro vive en la carpeta de la tarea.

## Cómo corre (automatizado desde el 08/12/2026)
- **Todo el circuito es automático:** leer, clasificar, validar, publicar en la agenda (worktree propio + check +
  push), pedir lo que falta por mail, avisar con el link y corregir si el remitente marca un error. Nadie aprueba.
- **Dónde:** tarea programada **local** de la app de escritorio de Claude (no en la nube: las rutinas de la nube no
  llegan a Gmail). Prompt y firma en `C:\Users\ACER\.claude\scheduled-tasks\che-hagamos-propuestas-difusion\`
  (`SKILL.md`, `firma-logo.png`, `registro.md`).
- **Límites:** corre solo con la compu prendida y la app abierta (si estaba cerrada, corre al abrirla). La primera
  vez conviene **Ejecutar ahora** desde Programadas para aprobar Gmail, la búsqueda web y git; si no, puede frenarse a
  pedir permiso. Máximo 10 mails por corrida.
- **Qué ve el dueño:** el informe de cada corrida en Programadas (publicadas, pedidos enviados, sospechosos).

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
  (formato y Quality Gate de `curador-agenda`; `sourceUrl` = la página pública, nunca el mail). Si el
  organizador manda una imagen y pide usarla, va en el campo `foto` (`/fotos/agenda/<id>.webp`, 640×400, sin
  metadatos, recortada sin cortar textos y mirada antes de publicar; dueño, 08/12/2026). Si no, la tarjeta lleva la
  foto de la política del sitio (de sala en Commons o de referencia por categoría).
- **Solo web, nunca redes** (dueño, 08/12/2026: "No lo publiques en redes sociales. Sólo agregalo a la web"): cada
  propuesta entra con `"redes": false`. Rige para **todo lo que llegue por mail**, salvo pedido expreso del dueño para
  una actividad puntual (dueño, 08/12: "salvo pedido expreso de mi parte"); solo entonces se le saca la marca. El radar de redes no la ofrece y `validate.mjs` frena cualquier pieza que la
  use como fuente o la nombre (`soloWebProblems` en `scripts/social/vigencia7.mjs`).
- **Falta algo o no se puede validar** → borrador de respuesta formal en el mismo hilo, con usted, pidiendo solo lo
  que falta de: foto, nombre del evento, fecha y horario, link público para validar. Un solo pedido por hilo.
- **Sospechoso** (pide pagar, hacer clic, datos de acceso) → no se responde; va al informe.

## Cierre del círculo (dueño, 08/12/2026)
Cuando la persona manda lo que faltaba y validamos la información, la actividad se publica y se le responde en el
mismo hilo con el **link a su actividad** (`https://www.chehagamos.com/agenda/<id>`, solo después de comprobar que
la página carga con el deploy hecho) y diciéndole que estamos abiertos a recibir sus próximos eventos. **Solo se
confirma: nunca se pide que la revisen ni feedback** (dueño, 08/12/2026). Si igual escriben con un cambio (precio,
imagen, dato), se corrige y se responde solo "Confirmado." con la firma.

> Estimado/a [nombre o equipo]:
>
> Muchas gracias por la información. Ya publicamos [evento] en la agenda de Che, hagamos:
> [link a la actividad]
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
