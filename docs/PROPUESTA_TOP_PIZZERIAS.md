> **Descartada por el dueño el 04/12/2026** ("Olvidate de esta idea"). Queda como registro: no se construye ni se retoma sin que el dueño lo pida.

# Propuesta: rankings "según los que comen" (arranca con el Top 20 de pizzerías)

Pedido del dueño (04/12/2026): una sección nueva con listas armadas a partir de las reseñas de Google Maps.
El coeficiente combina la nota con la cantidad de personas que puntuaron. Primera lista: Top 20 pizzerías de Buenos Aires.
Gancho: "Ya disponible el top de pizzerías de Buenos Aires desde el consumidor, no desde los influencers".

## 1. Lo que hay que saber primero (sin esto, no lo hago)

Que la nota de Google Maps se pueda ver en público no significa que la podamos copiar.

| Qué | Se puede | Por qué |
|---|---|---|
| Copiar notas y reseñas de Google Maps con un robot (scraping) | **No** | Va contra las condiciones de Google. Pueden bloquearnos y es un riesgo legal para la marca. |
| Usar las fotos de los negocios que están en Maps | **No** | Son de quien las subió (clientes o dueños), con licencia para Google, no para nosotros. Además rompe nuestra regla de fotos (solo Commons con crédito o propias). |
| Leer nota y cantidad de reseñas con la **API oficial de Google Places** y mostrarlas en vivo, con el logo/atribución de Google | **Sí** | Es el uso previsto. |
| Guardar esas notas en el sitio (en el HTML o en un JSON) o ponerlas en un video de redes | **No** | Las condiciones solo permiten guardar el ID del lugar (`place_id`). El resto no se puede guardar ni cachear. |
| Mostrar datos de Places sobre un mapa que no es de Google (el nuestro usa OpenStreetMap) | **No** | Las condiciones lo prohíben. El ranking va en lista, no en nuestro mapa. |

Fuentes: [políticas de la API de Places](https://developers.google.com/maps/documentation/places/web-service/policies) y [condiciones específicas de Google Maps Platform](https://cloud.google.com/maps-platform/terms/maps-service-terms). Las condiciones cambian: las releo el día que lo activemos.

## 2. El coeficiente ("Puntaje Che")

Problema: un 4,9 con 40 reseñas no vale lo mismo que un 4,6 con 12.000. La solución estándar (la usa IMDb para su top de películas) es el **promedio bayesiano**: cada nota se "tira" hacia el promedio general hasta que tiene suficientes reseñas para valerse sola.

```
Nota ajustada = (v · R + m · C) / (v + m)
  R = nota del lugar en Google
  v = cantidad de reseñas
  C = nota promedio de todas las pizzerías candidatas
  m = reseñas necesarias para "creerle" a la nota (propongo la mediana de las candidatas, ~1.000)

Puntaje Che = 0,8 · Nota ajustada (de 0 a 1 dentro del grupo) + 0,2 · Popularidad
  Popularidad = log10(v) / log10(v máximo), de 0 a 1: la cantidad de gente pesa, pero sin aplastar a las de barrio
```

Ejemplo (C = 4,4 y m = 1.000):

- Pizzería A: 4,8 con 150 reseñas → nota ajustada **4,45**.
- Pizzería B: 4,6 con 12.000 reseñas → nota ajustada **4,58**. B queda arriba.

Reglas para que no lo manipulen:

- mínimo 300 reseñas para entrar;
- solo locales abiertos (`businessStatus = OPERATIONAL`) dentro de CABA;
- solo locales que Google tipifica como pizzería;
- en las cadenas, entra un solo local por marca (el mejor);
- la fórmula se publica completa en la página: la transparencia es parte de lo que nos diferencia.

### Otras fuentes que mejorarían el coeficiente

| Fuente | Qué suma | Viabilidad |
|---|---|---|
| TripAdvisor (Content API) | Cómo lo ven los turistas | Hay que pedir acceso y que lo aprueben. Las condiciones son parecidas a las de Google. Sería una fase 2. |
| Guía Óleo (Argentina) | Público local | No tiene API pública y copiarla no está permitido. Descartada salvo un acuerdo con ellos. |
| **Votos en nuestro sitio** ("Votá tu pizzería") | Datos propios, sin restricciones; genera interacción y contenido de redes | Necesita un pequeño backend (Cloudflare Workers + D1, que tienen capa gratis) y anti-trampa. Es lo más valioso a largo plazo, pero cambia la regla de "sin backend": lo decidís vos. |
| Premios y rankings de expertos (50 Top Pizza, Gran Premio APYCE) | Señal de calidad | Es la mirada de los expertos, no la del consumidor: solo como dato aparte, nunca dentro del puntaje. |

## 3. Cómo quedaría la sección

- **Página**: `/rankings/pizzerias` (después `/rankings/parrillas`, `/rankings/heladerias`, `/rankings/bodegones`, `/rankings/cafes`), enlazada desde la lista de pizzerías, desde Lugares y desde la portada.
- **Lo que se ve**:
  - "Top 20 pizzerías de Buenos Aires según más de N reseñas de Google";
  - por cada una: puesto, nombre, barrio, nota, cantidad de reseñas, link a nuestra ficha si la tiene y "Cómo llegar";
  - "Datos de Google Maps, actualizados en vivo", con su logo;
  - la fórmula explicada.
- **Cómo se calcula**:
  - en vivo, en el navegador de quien visita, con la API oficial;
  - nosotros solo guardamos la lista de `place_id` de las candidatas (eso sí se permite);
  - un robot semanal busca pizzerías nuevas con la API y actualiza esa lista.
- **SEO y GEO**:
  - como la nota no se puede guardar en el HTML, el texto fijo de la página explica el método y nombra las candidatas, sin puestos ni notas;
  - los buscadores ven igual el ranking cuando cargan la página con JavaScript, aunque es más lento de indexar.
  - Es una limitación real que acepto a cambio de cumplir las reglas.
- **Fotos**: las de nuestras fichas (Commons) donde haya. Para el resto, propongo pedirles fotos a las pizzerías con permiso por escrito. Es un mensaje a terceros, así que necesita tu OK; también es una buena excusa para presentarles el sitio.

## 4. Contenido para redes

- **No** se pueden poner las notas de Google en un video (sería guardarlas). Propuesta:
  - un video "Las 20 pizzerías que más eligen los porteños, en el orden de la gente: mirá el puesto y la nota en vivo en chehagamos.com";
  - el video lleva nombres, barrios y nuestras fotos, sin notas;
  - el gancho que propusiste va como texto.
- Es una serie mensual ("cómo cambió el top este mes"), y después parrillas, helado y bodegones.
- Cuando tengamos votos propios, esos números sí se pueden mostrar en redes sin límite.

## 5. Costo y lo que necesito de vos

- **Cuenta de Google Cloud con facturación activada**:
  - la creás vos; es plata, así que la decisión es tuya;
  - después cargás la clave en los Secrets de GitHub, restringida a chehagamos.com y a la API de Places.
  - Yo nunca veo la clave.
- **Costo estimado**:
  - Google cobra por llamada y la nota y la cantidad de reseñas están en las tarifas más caras (Pro o Enterprise; confirmo el SKU exacto antes de activar).
  - Hay un cupo gratis mensual por tarifa (por ejemplo, 5.000 llamadas Pro; después unos USD 17 cada 1.000).
  - Una visita al ranking usa 1 a 3 llamadas (una búsqueda devuelve hasta 20 lugares).
  - Con unas 5.000 visitas por mes al ranking entra cerca del cupo gratis. Con 50.000, serían del orden de USD 100 a 300 por mes.
  - Le pongo un **tope de gasto diario** en la consola: cuando se llega al tope, la página muestra la lista sin notas.
- **Para tenerlo mañana**: si hoy creás el proyecto y cargás la clave, mañana está publicado. Sin la clave, puedo dejar listo todo menos los números.

## 6. ¿De dónde sacamos opiniones gratis con 25 visitas por día? (04/12/2026)

Pregunta del dueño: "de dónde podemos sacar los comentarios y referencias de las personas de forma gratuita para armar el ranking… Imaginate que tengo 25/día". Con ese volumen, votar en el sitio no alcanza: 25 visitas por día dan pocos votos por semana, y un ranking con 30 votos no es objetivo.

| Fuente | ¿Gratis con nuestro volumen? | ¿Se puede usar para un ranking? | Veredicto |
|---|---|---|---|
| **Google Places API, en vivo** | **Sí.** La nota (`rating`) y la cantidad de reseñas (`userRatingCount`) están en la tarifa Pro de Text Search, que tiene **5.000 llamadas gratis por mes**. 25 visitas por día son unas 750 por mes; aunque cada una use 3 llamadas, son 2.250: menos de la mitad del cupo. | Sí, mostrando los datos en vivo, con la atribución de Google y sin guardarlos. | **La base del ranking.** Son las opiniones de miles de personas por pizzería, gratis para nosotros. |
| **Comentarios en nuestras redes** ("Comentá tu pizzería favorita") | Sí: leemos los comentarios de nuestras propias publicaciones con las API que ya usamos (Instagram, Facebook y YouTube). | Sí, y los números son nuestros: se pueden mostrar en el sitio y en los videos sin límite. Se cuenta un voto por cuenta y solo para pizzerías de la lista de candidatas. | **El complemento propio.** Las redes llegan a mucha más gente que el sitio y la encuesta genera contenido. |
| TripAdvisor (Content API) | Tiene 5.000 llamadas gratis por mes, pero pide tarjeta y que aprueben el uso. | Solo da hasta 5 reseñas por lugar y exige su logo y sus "burbujas". Es la mirada del turista. | Fase 2, solo si queremos sumar "lo que dicen los turistas". |
| Foursquare | Las notas y reseñas parecen estar en sus campos "Premium", que se pagan. | Poca gente lo usa en Argentina. | Descartada. |
| Reddit (r/BuenosAires, r/argentina) | No: desde 2025 hay que pedir aprobación y el uso comercial exige contrato. | Son pocos hilos y conversaciones, no puntajes. | Descartada como fuente. Sirve para leer a mano qué recomienda la gente. |
| OpenStreetMap y Wikidata | Sí | No tienen notas ni reseñas. | Solo sirven para los datos fijos (nombre, dirección, coordenadas). |
| Copiar Google Maps, Guía Óleo o TripAdvisor | — | **No**: lo prohíben sus condiciones. | Descartada. |

Fuentes:

- Google: [Text Search (New), campos por tarifa](https://developers.google.com/maps/documentation/places/web-service/text-search) y [uso y facturación](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing).
- TripAdvisor: [preguntas frecuentes](https://tripadvisor-content-api.readme.io/reference/faq) y [requisitos de visualización](https://tripadvisor-content-api.readme.io/reference/display-requirements).
- Foursquare: [precios](https://foursquare.com/pricing/).
- Reddit: [nota de TechCrunch sobre su política de datos](https://techcrunch.com/2024/05/09/reddit-locks-down-its-public-data-in-new-content-policy-says-use-now-requires-a-contract).
- Antes de activar cualquiera de estas fuentes, confirmo las tarifas y condiciones en la página oficial.

### El "gratis" de Google tiene una condición

Google pide un proyecto de Google Cloud con facturación activada (una tarjeta), aunque no gastemos nada. Para que no haya sorpresas:

- **Tope de llamadas por día** en la consola, por ejemplo 150. Si se supera, la página muestra la lista sin notas; no se cobra nada.
- **Alerta de presupuesto** de USD 1: si algún día se cobrara algo, te llega un correo.
- La clave queda **restringida** a chehagamos.com y a la API de Places.
- Fuera de las visitas, la API se usa solo en la búsqueda semanal de pizzerías nuevas (unas 20 llamadas por mes).

Con 25 visitas por día el costo es **USD 0**. El cupo gratis alcanza hasta unas 1.600 visitas por mes al ranking (a 3 llamadas cada una); recién ahí habría que decidir si subimos el tope.

### "La voz de los seguidores": el ranking con votos propios

- Una vez por mes, una publicación en Instagram, Facebook y YouTube: "¿Cuál es la mejor pizzería de Buenos Aires? Comentá una sola".
- Un script lee los comentarios de esas publicaciones, reconoce los nombres de la lista de candidatas (con sus variantes: "Güerrín", "Guerrin") y cuenta un voto por cuenta.
- En la página del ranking se ve aparte: "Top 20 según Google" y "Lo que votaron nuestros seguidores en diciembre (N votos)". No se mezclan en un solo número hasta que haya suficientes votos (propongo más de 300) para que pesen.
- TikTok no entra en el conteo: su API para leer comentarios es para investigadores. Ahí la encuesta sirve igual como contenido.

## 7. Mi recomendación

1. **Ya**: ranking en vivo con la API oficial de Google. Con tu volumen es gratis, cumple las reglas y es transparente. Solo necesito que crees el proyecto de Google Cloud con el tope y la alerta (te dejo el paso a paso) y cargues la clave en los Secrets de GitHub.
2. **Mientras tanto, sin costo**: la encuesta mensual en redes, "La voz de los seguidores". Lo armo yo: el conteo, la página y el video con el resultado. Es nuestra y la podemos mostrar en todos lados.
3. **Votar en el sitio** queda para cuando haya más visitas: con 25 por día no suma.
4. **No** scraping ni fotos de Maps, aunque estén a la vista: el riesgo para la marca no vale la pena.
