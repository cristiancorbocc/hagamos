# Fuentes privadas: cómo sumarlas a la agenda (kit para el CEO)

**Objetivo:** una agenda completa de Buenos Aires (teatro independiente y comercial, microteatro, teatro ciego, fiestas, recitales, comedy, talleres), además de las fuentes oficiales.

## Por qué pedir permiso en lugar de copiar

1. **Legal:** los `robots.txt` de varias ticketeras permiten rastrear, pero eso no autoriza a reutilizar su cartelera en un producto comercial. Sus términos y los derechos sobre textos y fotos sí pueden impedirlo. Una carta documento a los 3 meses de lanzar sale mucho más cara que un email hoy.
2. **Negocio:** esas salas y ticketeras son **los futuros clientes** de HAGAMOS (destacados pagos y comisiones, Fase 3 del roadmap). Arrancar la relación copiándoles la cartelera es mala idea; ofrecerles tráfico gratis es una buena puerta de entrada.
3. **Calidad:** con permiso suelen dar un formato estable (feed, API o planilla), lo que evita que la agenda se rompa cada vez que rediseñan su sitio.

## Estado de cada fuente (relevado el 2026-11-10)

| Fuente | Qué aporta | `robots.txt` | Qué pedir | Prioridad |
| --- | --- | --- | --- | --- |
| **Alternativa Teatral** | La cartelera más completa de teatro independiente y comercial (+650.000 usuarios/mes según La Nación) | Permite rastrear salvo compra e impresión | Permiso para listar funciones con link a su ficha, o un feed | **1** |
| **Microteatro Buenos Aires** | Microteatro | Sin `robots.txt` publicado (verificar sitio oficial) | Planilla o feed mensual de funciones | **1** |
| **Teatro Ciego** | Teatro y cenas a oscuras | Verificar sitio oficial | Funciones y link de compra | **1** |
| **Passline** | Fiestas, boliches, recitales independientes | Permite rastrear salvo carrito y tickets | Feed de eventos en CABA o programa de afiliados | **2** |
| **Resident Advisor** | Fiestas y música electrónica | Bloquea bots de IA y varias rutas | Acuerdo o API de partners | 2 |
| **Ticketek** | Recitales y teatro comercial grande | Permite rastrear; bloquea bots de IA | Programa de afiliados | 2 |
| **Plateanet** | Teatro de calle Corrientes | Sin restricciones publicadas | Permiso o feed | 3 |
| **Eventbrite** | Talleres, comedy, eventos sociales | Muchas rutas bloqueadas | Su API solo da eventos propios de cada organizador: acuerdo directo | 3 |
| **Salas y productoras independientes** | Fiestas temáticas, ciclos, jams | — | Que publiquen sus fechas con nosotros (ver formulario abajo) | continuo |

## Qué ya está construido (listo para cuando digan que sí)

- **Registro de fuentes** (`src/events/sources.ts`): cada fuente privada figura con `permission: 'none'`. Para activarla se cambia a `'written'`, se anota la evidencia (“email de X, fecha”) y el importador semanal la empieza a leer sola.
- **Lector genérico schema.org** (`src/events/jsonld.ts`): muchas ticketeras ya publican sus eventos en ese formato para Google (`Event`, `TheaterEvent`, `MusicEvent`). Si la fuente lo tiene, no hace falta programar nada más.
- **Controles automáticos:** solo eventos en CABA, fecha local de Buenos Aires, nunca se declara “gratis” si no lo dicen, link a la fuente y a sus entradas, y descarte de lo ambiguo.

## Email modelo (para mandar desde tu cuenta)

> **Asunto:** Propuesta: sumar su cartelera a HAGAMOS (tráfico gratis a sus entradas)
>
> Hola, ¿cómo están? Soy [tu nombre], estoy lanzando **HAGAMOS**, una app para que parejas y grupos de amigos en Buenos Aires decidan qué hacer hoy, este finde o este mes.
>
> Nos gustaría mostrar sus funciones dentro de la agenda, siempre con el nombre de ustedes y un botón directo a **su** página de entradas: no vendemos entradas ni cobramos comisión a las personas.
>
> Para hacerlo bien, les pedimos autorización para mostrar los datos básicos de cada función (título, sala, fecha y horario) con link a su sitio. Si les resulta más cómodo, podemos tomarlos de un feed, una planilla o de los datos estructurados que ya publican para Google.
>
> A cambio: visibilidad gratuita para un público que justo está decidiendo a dónde salir, y más adelante estadísticas de cuántas personas vieron y compartieron sus funciones.
>
> ¿Les parece si lo charlamos 15 minutos esta semana?
>
> Gracias,
> [tu nombre], HAGAMOS (hagamos.pages.dev)

*(El nombre HAGAMOS sigue sujeto a la búsqueda de marca; el email no promete nada que no exista.)*

## Cuando respondan que sí

Mandame el email de respuesta (o un resumen con fecha y quién autorizó). Yo:
1. Activo la fuente en el registro con la evidencia.
2. Si publica schema.org, queda funcionando ese mismo día; si no, armo un lector a medida.
3. Corro las pruebas, publico y te confirmo cuántos eventos sumó.

## Formulario para organizadores (siguiente paso sugerido)

Una página “Sumá tu evento” para que productoras y salas chicas carguen sus fechas. Requiere:
- **Dónde llegan los datos:** opción simple, un email de contacto del proyecto (no tu email personal), o más adelante un formulario propio con base de datos.
- **Revisión antes de publicar:** al ser contenido de terceros, se revisa antes de que salga en la agenda.
- **Términos para organizadores:** autorizan la publicación de sus datos. Necesitan revisión de un abogado.

Decisión pendiente del CEO: qué email de contacto usar para HAGAMOS.
