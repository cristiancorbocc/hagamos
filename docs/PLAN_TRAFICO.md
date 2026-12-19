# Plan para acelerar el tráfico sin pagar (03/12/2026)

Lo leen el dueño y todos los agentes. Se revisa cada lunes con los datos del resumen semanal.

## Dónde estamos (datos al 03/12)
- **18 visitas en 7 días, todas directas** (gente que escribió la dirección o tocó un link). Google todavía no trae
  a nadie: Search Console no tiene ni una búsqueda (el dominio tiene pocas semanas y lo conectamos el 01/12).
- **Lo único que ya muestra tracción es TikTok**: 476 vistas y 5,9 % de interacción con "5 planes que no son un
  museo". Instagram casi no tiene alcance todavía (2 personas por publicación).
- **El sitio está listo para recibir gente**: 346 páginas, 19 guías (5 en inglés), 75 lugares, unas 170 actividades
  en la agenda (45 verificadas a mano) y un equipo de agentes que la hace crecer todos los días.

## La verdad sobre la meta de diciembre (100.000 → 10.000 el 09/12/2026, dueño)
Google tarda entre 1 y 3 meses en confiar en un sitio nuevo, haga lo que haga el sitio. Con 18 visitas por semana
hoy, llegar a 100.000 en diciembre necesitaría unas 3.300 por día desde ya: **no es realista solo con orgánico**.
Propuesta: medir diciembre con señales que sí dependen de nosotros (páginas indexadas, primeras búsquedas en Google,
vistas en redes, veces que se comparte un plan) y llevar los 100.000 a **enero–febrero**, que además es la temporada
alta de turistas. **Decisión del dueño (09/12/2026): "Podemos bajar la meta a 10.000"** (`scripts/lib/goal.mjs`). Con 226
sesiones de personas al 08/12 y un ritmo de 31 por día, hacen falta unas 425 por día: sigue siendo exigente.

## ¿Más contenido? Sí, pero de tres tipos, no más guías genéricas
El cuello de botella de un sitio nuevo no es la cantidad de páginas: es que Google confíe en él y que la gente lo
comparta. Más contenido ayuda solo si es:
1. **Agenda verificada, todos los días** (curador). Cada actividad es una página con datos de evento para Google
   (fecha, lugar, gratis), que puede aparecer en las búsquedas de eventos aunque el sitio sea nuevo. Es nuestra mejor
   carta en Google a corto plazo. Hueco: stand-up, ferias, fiestas, gastronomía, Año Nuevo y barrios del sur y oeste.
2. **Lo que la gente busca en diciembre, antes de que pase**: feriado del 8, Navidad y Año Nuevo, calor y piletas,
   vacaciones con chicos, turistas en inglés. Ya hay guías de casi todo; se mejoran y se enlazan desde la agenda.
3. **Búsquedas chicas que un sitio nuevo sí puede ganar**: "qué hacer hoy en Palermo", "recitales gratis este
   finde", "qué hacer en Buenos Aires un lunes". Páginas de agenda por barrio y por día, con datos frescos.

## ¿Más redes? Solo donde la gente ya busca planes y cuesta poco
| Canal | Por qué | Costo para el dueño | Quién lo hace |
|---|---|---|---|
| **TikTok** (subir a 2 por día) | Es lo único que ya funciona | Tocar "Publicar" en la bandeja | Claude crea; el dueño publica |
| **YouTube Shorts** | Los mismos videos, otro buscador (YouTube es el 2.º del mundo) | Crear el canal (10 min, una vez) | Se sube solo con el robot (una conexión inicial; ver docs/REDES_CONEXION.md) |
| **Canal de WhatsApp** "Qué hacer este finde en Buenos Aires" | En Argentina todo se comparte por WhatsApp; cada mensaje reenviado trae visitas | Crear el canal (5 min) y pegar un mensaje por semana | Claude escribe el mensaje del jueves |
| Instagram | Seguir, pero con Reels (los mismos videos) y no fotos | Nada nuevo | Claude |
| No por ahora: X, Facebook, Pinterest | Mucho trabajo para poco tráfico de planes en BA | – | – |

## Lo que hago yo (sin pedirte nada)
1. **Agenda**: el curador ya trabaja solo en la nube todos los días (hoy: 45 verificadas). Le marco los huecos
   (stand-up, ferias, fiestas, sur y oeste, Año Nuevo).
2. **Google**: que cada actividad tenga sus datos de evento impecables; páginas de agenda por barrio y por día;
   avisar a Google y Bing de cada página nueva (ya está automatizado); enlaces internos desde las guías a la agenda.
3. **Compartir**: que cada plan, actividad y "Armá tu salida" se pueda mandar por WhatsApp en un toque, con una
   vista previa linda (foto + título). Cada envío es una visita nueva y gente que conoce el sitio.
4. **Redes**: dos TikTok por día con lo que funcionó (listas de planes, "qué plan te pinta"), siempre llevando a
   `/agenda/este-finde`, `/agenda/hoy` o `/agenda/gratis`.
5. **IAs (GEO)**: el analista revisa todos los días qué responden ChatGPT, Perplexity y Google sobre "qué hacer en
   Buenos Aires" y ajusta las páginas para que nos citen.
6. **Medir**: cada lunes, en el resumen, visitas por canal, páginas indexadas, primeras búsquedas y vistas en redes.

## Lo que necesito de vos (5 tareas cortas, ninguna cuesta plata)
1. **Crear el canal de WhatsApp** de Che, hagamos (5 min). Yo te dejo cada jueves el mensaje listo para pegar.
2. **Crear el canal de YouTube** para los Shorts (10 min).
3. **Publicar en TikTok** desde la bandeja cada vez que llega un video (ya lo venís haciendo).
4. **Mandar el link a tu gente** una vez: grupos de amigos o familia, con un plan concreto del finde (no "miren mi
   sitio"). Las primeras 100 visitas que comparten valen más que 1.000 que no.
5. **Enlaces de otros sitios** (lo que más acelera Google en un sitio nuevo): yo redacto un mensaje corto para salas
   independientes, ferias y centros culturales que ya están en la agenda ("los sumamos a nuestra agenda, acá está su
   página"); vos decidís si lo mandás. Si te sentís cómodo, también podés responder preguntas reales en r/BuenosAires
   o foros de viaje con un plan útil, sin spam. Ninguna de las dos la hago yo: son mensajes a terceros.
