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

## 6. Mi recomendación

1. **Ya**: ranking en vivo con la API oficial (cumple las reglas, sale rápido y es transparente).
2. **En 2 a 4 semanas**: "Votá tu pizzería" con datos propios. Necesita tu OK para sumar un backend chico. Es lo que nos vuelve únicos: un ranking del consumidor que es nuestro y que podemos mostrar en todos lados.
3. **No** scraping ni fotos de Maps, aunque estén a la vista: el riesgo para la marca no vale la pena.
