# Pasaporche: guía para retomar el proyecto

**Empezá por acá.** Este archivo alcanza para seguir sin que el dueño vuelva a explicar nada. Última puesta al día: 30/12/2026.
Lo técnico del servidor está en `infra/pasaporche/README.md`; las palabras del dueño, con fecha, en `DECISIONS.md`
(sección «Pasaporte por barrios»). Si algo se contradice, gana lo más nuevo. El repo es público: acá no van datos, fotos ni
mails de jugadores, claves ni links privados.

**Se prepara como proyecto aparte** (dueño, 30/12). Hasta que el dueño pida separarlo, **todo se corrige acá**: la copia independiente se rearma desde este
repositorio con `armar.mjs` (en la compu del dueño, `HAGAMOS_fuentes/pasaporche/separacion`). Ese programa avisa si un cambio de acá lo rompe. Una vez separado,
manda el proyecto nuevo y de acá se saca el juego y queda un link.

## En dos líneas

Un juego dentro de chehagamos.com: la persona va a un lugar del barrio, hace check-in con la ubicación del celular y junta sellos en
su Pasaporche. Con los 10 lugares del barrio gana su licencia («Licencia Palermo»). Hoy es una Beta con tres
barrios: Palermo, Recoleta y San Telmo.

## Para qué existe (dueño, 28/12: «es clave»)

1. Que la gente **vuelva**: más sesiones, que es lo que permite vender publicidad.
2. Tener **fotos propias** para las guías, porque las gratuitas no alcanzan.
3. Darle a la persona un **recuerdo** de Buenos Aires.

Compartir empuja las tres. Todo cambio se mide contra eso. Es para quienes viven en Buenos Aires y alrededores o vienen seguido, no
para turistas. Es un MVP de hasta 500 personas: simple como Duolingo y con cuidado Apple.

## El recorrido (rehecho el 29/12/2026: el dueño dijo que la UX era «muy floja»)

1. **Tapa** y tres pasos cortos: creá tu Pasaporche, andá a un lugar, hacé check-in. Botón «Sacar mi Pasaporche».
2. **Crear el Pasaporche es registrarse, jugando:** avatar (seis animales; el dueño pidió no decir «foto», para que nadie crea que se le exige una suya, 29/12) → usuario («Tirame uno» sugiere) → **registro**
   con Google (nunca se dice «firma»: podría parecer una firma real). Con el link de prueba, sin registrarse no hay Pasaporche; por el link común,
   mientras Google no esté abierto a todos, el Pasaporche se emite sin cuenta y queda en ese celular. El aviso es corto: datos básicos y lo demás en Términos y Privacidad.
3. **Entrega** del Pasaporche cerrado: se levanta la tapa, pasa una hoja y queda la de los datos (una hoja, no una tarjeta como la licencia), con el sello «Emitido». Está en blanco: las licencias se ganan.
4. **Práctica** de tres pantallas (acercarse, sello, licencia). Se puede saltar y no suma ningún sello.
5. **El Pasaporche es un librito:** llega cerrado y se abre solo. Las hojas giran desde la costura, con el dedo o con las flechas: datos, una
   por barrio y, si se ganó, otra con la licencia pegada. Al volver de un barrio queda en su hoja. Se juega en varios barrios a la vez.
   En la hoja de datos, «Editar mi Pasaporche» cambia el usuario y el avatar.
6. **Cada barrio:** los 10 sellos, o el mapa con cada lugar. Al tocar uno: dónde queda, «Cómo llegar» y su ficha en la guía.
7. **Al sellar:** felicitación, cuántos lugares faltan para la licencia, nivel nuevo y, sin bajar, compartir (Instagram y WhatsApp), «Sacar una foto» y «Seguir»
   (dueño, 30/12). Lo demás va más abajo. Los niveles salen de los sellos (`niveles.ts`).
8. **Todo logro se comparte en el momento** (dueño, 30/12: «todo lo que el usuario gana tiene que ser viralizado»): el Pasaporche recién sacado, cada sello
   plateado o dorado, la foto, la racha y la licencia plateada o dorada. Sin pedir cuenta.

El botón Atrás del celular vuelve de pantalla en pantalla. Durante el alta y la práctica no se ven los menús del sitio.

## Cómo se juega hoy

- **El check-in es el centro** (dueño, 30/12: «La idea es hacer check-in para generar la sesión»): el botón está apenas se abre el Pasaporche, en
  cualquier hoja. Si hay un solo lugar posible, sella de una; si hay dos pegados, pregunta. Desde un lugar, contesta sobre ese lugar
  y cuántos metros faltan.
- **«¿Qué tengo cerca?»** (30/12): abre el mapa en el lugar sin sellar más cercano, con la persona marcada. Dónde está no se guarda.
- **Check-in:** la persona toca «Hacer check-in» y el celular da la ubicación. Vale a 50 metros o menos del **borde** del lugar
  (contorno de OpenStreetMap). Si la señal tiene un error de más de 60 metros, se pide probar de nuevo. Un sello por lugar, sin repetir.
- **Sin permiso de ubicación** (dueño, 29/12): pantalla «Falta tu permiso» con 3 pasos para iPhone o Android, según el celular; si no se reconoce,
  los dos. Los nombres de los menús salen de la ayuda de Apple y Google: si cambian, se corrigen en `PASOS_PERMISO`.
- **Sin cuenta**, el primer sello avisa que queda solo en ese celular.
- **Adentro de Instagram, Facebook o TikTok** (30/12): esas redes abren los links en un navegador propio. Ahí Google no deja registrarse y los sellos
  no pasan a Chrome ni a Safari. Un cartel pide cambiar de navegador y copia el link; no frena el juego.
- **Sello:** plateado con el check-in; **dorado con 2 fotos** (hasta 3 por lugar). La foto nunca es obligatoria.
- **Licencia:** con los 10 lugares sale la clase A, por 90 días. El día 91 se abren 5 lugares más; con los 15 sale la B, por 120 días.
  Cada barrio tiene su licencia. Recoleta y San Telmo solo tienen los 10 primeros: ahí no se promete ni se abre nada más hasta cargar otros 5.
  Cada letra siguiente suma 5 lugares y 30 días (hoy el código llega hasta la B). Si todos los sellos son dorados, la licencia es dorada.
- **El check-in mira los tres barrios a la vez:** no hace falta decir en cuál se está. El nivel cuenta los sellos de todos.
- **Los 10 primeros de cada barrio son gratis, sin comercios y, en lo posible, al aire libre** (dueño, 29/12). El check-in vale desde afuera. Museos y
  lugares pagos van, a lo sumo, entre los 5 siguientes. Hay una prueba que frena un lugar gastronómico entre los 10.
- **Palermo:** Rosedal, Planetario, Botánico, Plaza Serrano, Plaza Armenia, Plaza Italia, Pasaje Santa Rosa, Monumento de los Españoles, Lago de Regatas
  y Parque Las Heras. **Los 5 siguientes:** Jardín Japonés, MALBA, Museo Evita, Ecoparque y Arte Decorativo.
- **Recoleta:** Cementerio, Centro Cultural Recoleta, Plaza Francia (vale también la plaza de la feria, al lado), Bellas Artes, Floralis,
  Parque Thays, Biblioteca Nacional, Gomero, Facultad de Derecho y Plaza Rodríguez Peña.
- **San Telmo:** Plaza Dorrego, Mafalda, Parque Lezama, Museo Histórico Nacional, Pasaje San Lorenzo, Pasaje Giuffra, San Pedro Telmo, Catedral
  Rusa, Canto al Trabajo e Isidoro.
- **La ficha en la guía es opcional:** varios lugares nuevos todavía no la tienen y ahí no aparece el botón.
- **El avatar** es un animal porteño, nunca la cara de la persona. Se elige entre
  carpincho, paloma, cotorra, perro, tortuga y Albus, y se cambia cuando la persona quiera.
- **Fotos:** con cuenta, una queda de recuerdo en el Pasaporche, en tamaño chico, y se cambia cuando la persona quiera. Sin cuenta, las
  fotos no se guardan: solo cuentan para el dorado y sirven para compartir en el momento.
- **Compartir:** dos botones. **WhatsApp** se abre directo, con el texto y el link. **Instagram** arma la imagen para historias (1080 × 1920) en el celular y abre
  el menú de compartir, donde la persona elige Instagram. Abrir la historia sin ese paso es solo para programas instalados (documentación de
  Meta, «Sharing to Stories»): desde una página no se puede. No volver a investigarlo salvo que se haga la versión para tiendas.
- **Racha** (dueño, 30/12): desde 3 días seguidos con al menos un sello nuevo, con el primer sello del día aparece y se comparte (`racha` en `motor.ts`).
- **Permiso de ubicación:** lo pregunta el navegador, no el juego, y solo al tocar «Hacer check-in» o «¿Qué tengo cerca?». Según el celular y lo que
  la persona elija, lo recuerda o vuelve a preguntar. Nunca se sigue a nadie en segundo plano.
- **Al sellar:** se muestra el próximo lugar sin sellar más cercano («Te queda cerca» solo hasta 1 km; más lejos, «El próximo»; dueño, 29/12) y un enlace al Mapa del sitio (`/mapa#cerca`).

## Estado al 29/12/2026

| Parte | Estado |
|---|---|
| Barrios que se juegan | Palermo (15 lugares), Recoleta (10) y San Telmo (10) |
| Página `/juegos/pasaporche` | En línea, con link desde `/juegos`, sin comunicar y fuera de Google (noindex) |
| Cuentas con Google, sellos y fotos en el servidor | Encendidas, plan gratis de Cloudflare, tope de **10 cuentas** |
| Entrada con mail y contraseña | **Descartada** (dueño, 29/12). Las pantallas se sacaron; en el servidor queda código apagado |
| Textos legales | Borradores; los revisa la abogada del dueño |

Quien entra por el link común juega **sin cuenta** y todo queda en su celular. El botón de Google y los atajos de prueba
aparecen solo en
`https://www.chehagamos.com/juegos/pasaporche?prueba=1`. Con la cuenta iniciada, de los atajos queda solo «Copiar resultados»; sellar
sin ir y adelantar días son para jugar sin cuenta.

**Nunca probado de verdad:** crear una cuenta con un Google real, y la cámara, el GPS y el compartir en un celular en la calle.
Las reglas, las pantallas y el servidor tienen pruebas automáticas, y se miró en tamaño celular, en claro y oscuro. Las imágenes para
compartir se miraron a mano: no tienen prueba automática.

## Qué sigue, en orden

1. 👤 **El dueño crea su cuenta** en su casa, con el link de `?prueba=1`, desde Chrome o Safari (no desde WhatsApp ni Instagram: ahí Google
   no deja entrar). Sale bien si vuelve al Pasaporche con su usuario arriba.
2. 👤 **Camina Palermo** del 31/12 al 03/01 con 2 o 3 amigos. Cada uno abre el link con `?prueba=1` en su celular y al final toca «Copiar
   resultados» y lo manda. No agregar funciones antes de esos resultados (ver «Cuando lleguen los resultados»).
3. **Pantalla privada de revisión semanal de fotos** (después de la caminata), con tres botones: *Elegir* (pasa a la guía), *Está
   bien* y *No corresponde* (deja de contar para el dorado; el check-in no se pierde). Con 20 o 30 fotos buenas por lugar alcanza.
4. **Antes de pasar de 10 cuentas:** frenar las fotos en 9 GB para que el servicio se corte y no cobre, y rehacer la cuenta de costos.
5. 👤 **Textos aprobados por la abogada** y, recién ahí, abrirlo a todos (abajo, «Interruptores»).
6. **Los demás usos del Pasaporche, de a uno** (dueño, 28/12: primero el onboarding).
7. Más adelante: lugar de la semana, beneficios y versión para tiendas. Marca y dominios propios esperan.

Decidido y sin fecha: las letras de la C en adelante.

## Cuando lleguen los resultados de la caminata

Cada renglón es un intento, hasta los últimos 100: `hora | lugar | a N m | precisión N m | valió / no valió`.

1. Separar los «no valió» de quien **estaba en el lugar**: son los que importan. Preguntar solo eso si no se entiende.
2. Si fallan en **un** lugar, está mal su contorno: corregirlo en `lugares.ts`. Si fallan en **varios**, mirar la columna de precisión:
   `RADIO_METROS` (50) y `PRECISION_MAXIMA` (60) están en `motor.ts`. Agrandarlos facilita sellar sin ir: mostrarle los números al dueño
   antes de cambiarlos.
3. Sumar lo que cuenten de las pantallas, corregir con su prueba y actualizar esta guía.

## Lo decidido: no volver a preguntar ni a proponer

- **El juego trata del juego** (dueño, 28/12: «No mezclar con la agenda»): nada de planes ni agenda adentro. Solo el botón al Mapa y, en
  cada lugar, el link a su ficha de la guía, que pidió el dueño el mismo día.
- **Sin listado de lugares:** la hoja de sellos y el mapa ya lo dicen (dueño, 28/12: «es redundante»).
- **Los datos viven en Cloudflare**, en la Unión Europea porque no ofrece Argentina. Hostinger se evaluó y se descartó.
- **Plan gratis y registro solo con Google; después, Facebook. Nunca mail con contraseña** (dueño, 29/12).
- **Registrarse es obligatorio para jugar** (dueño, 30/12: «Es obligatorio registrarse»); para compartir no se pide nada más. Por el link común se juega sin
  registro solo hasta que la entrada se abra a todos (textos de la abogada y tope de cuentas). No proponer que sea opcional.
- **«Registro», nunca «firma». Siempre «Pasaporche», nunca «pasaporte»** (dueño, 29/12: «Todo es pasaporche en todo el juego»; reemplaza a
  «pasaporte porteño»). Una prueba lo frena.
- **Es un librito, sin pestañas** (dueño, 29/12: «parecería un coso de Excel»): todo va a favor de que sea un documento con hojas.
- **Explicar poco: 1, 2 y 3** (dueño, 29/12). Plateado y dorado no van en la tapa ni en la práctica: se cuentan con el primer sello de verdad.
- **Datos: solo «usamos tus datos básicos»** (dueño, 29/12). Qué se guarda y qué no va en Términos y Privacidad.
- **Cualquier barrio y varias licencias a la vez:** la gente tiene que moverse por la ciudad, no repetir barrio (dueño, 29/12).
- **Sin comercios entre los 10:** más adelante se les venden sellos (idea en `docs/MONETIZAR_DESDE_100.md`).
- **Sin frase de «te falta un sello para tal nivel»:** no se entendía (dueño, 29/12).
- **La ubicación valida; la foto no.** Se descartó validar fotos con IA en el momento: era lo que encarecía el juego.
- **Nombres:** «Pasaporche» y «Licencia [barrio]». Descartados «Visa» (palabra registrada) y «Residencia». Sellos, no puntos.
- **Diseño aprobado** (dueño: «Me encantó!»): dibujo de la marca; sellos que parecen de tinta. Sin escudos ni símbolos oficiales.
- **Solo mayores de 18**, declarándolo. Los demás ven el nombre de usuario y nada más. El punto exacto no se guarda.
- **La guía sigue abierta:** nunca se pide cuenta para ver planes.
- **Nada de gastos, cuentas ni permisos nuevos** sin el OK del dueño.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Pantallas y estilos | `src/pages/PasaporchePage.tsx` y `.css` |
| Reglas (distancia, sellos, licencias, próximo lugar) | `src/juegos/pasaporche/motor.ts` (las usan la página y el servidor) |
| Lugares, contornos y formas de los sellos | `src/juegos/pasaporche/lugares.ts` |
| Guardado en el celular / cuenta | `guardado.ts` / `cuenta.ts` y `reglasCuenta.ts` (misma carpeta) |
| Fotos / imágenes para compartir | `foto.ts` / `imagen.ts` |
| Alta, práctica, librito y mapa | `Alta.tsx`, `Practica.tsx`, `Librito.tsx`, `MapaLugares.tsx` |
| Niveles y frases del festejo / dónde queda cada lugar y su ficha | `niveles.ts` / `fichas.ts` |
| Dibujos | `dibujos.tsx`, `Animal.tsx` |
| Servidor (`/api/pasaporche/*`), topes y bases | `infra/pasaporche/` (`worker.ts`, `topes.ts`, `migraciones/`) |
| Pruebas | `pasaporche.test.tsx` y `worker.test.ts`, en `src/juegos/pasaporche/` |
| Prototipo y borradores legales, fuera del repo | `C:\Users\ACER\HAGAMOS_fuentes\pasaporche` |

**Cómo se publica:** la página sale con el sitio (subir a `main` y esperar unos 15 minutos). El servidor sale solo, con el flujo «Worker
del Pasaporche», cuando en `main` cambian `infra/pasaporche/`, `motor.ts`, `lugares.ts`, `reglasCuenta.ts` o el propio flujo, o corriéndolo a mano. Si
`worker.test.ts` falla, no sube nada. **Para saber si subió**, mirar en GitHub → Actions que el paso final haya publicado: si falta una
clave, la corrida termina en verde con un aviso y no sube nada.

**Cómo probar en la compu:** levantar el sitio, abrir `/juegos/pasaporche?prueba=1` y usar «Solo para la prueba». La
entrada con Google anda solo en producción; el servidor se prueba con
`npx vitest run src/juegos/pasaporche/worker.test.ts`.

**Cómo ver si el servidor vive:** `https://www.chehagamos.com/api/pasaporche/yo` contesta (esto dice que está vivo,
no qué versión tiene)
`{"cuenta":null,"alta":false,"hay":{"correo":false,"fotos":true}}`. El robot guardián lo consulta todos los días.

**Cómo se mide:** Google Analytics, eventos `juego` y `share` (`item_id: pasaporche`), `directions_click` desde «Cómo llegar» y
`cerca` con la etiqueta `pasaporche` al llegar al Mapa. Nunca el lugar ni la persona.

## Interruptores

- **Abrir la cuenta a todos** (con los textos aprobados): `ENTRADA_PUBLICA` en `PasaporchePage.tsx`, sacar `?prueba=1` de `JUEGO` en
  `worker.ts`, subir `TOPE_CUENTAS` en `topes.ts`, actualizar `TERMINOS` en `reglasCuenta.ts`, los textos de «prueba cerrada» en `src/pages/LegalPages.tsx` y publicar
  la pantalla de Google. Salir en Google es otra decisión: el `noindex` está en `src/seo/meta.ts`.
- **Fotos (y mail, que no se usa):** variables `PASAPORCHE_FOTOS` y `PASAPORCHE_CORREO` en GitHub → Settings → Secrets and variables → Actions → **Variables**
  (no Secrets). No apagar las fotos si ya hay subidas: quien las tenga no podría borrar su cuenta.
- **Barrio nuevo** (desde el 29/12 es cargar datos): sumarlo a `BARRIOS` y su lista de 10 en `lugares.ts` (contorno de OpenStreetMap, forma y
  dibujo del sello; `sello` es el nombre corto si no entra), sus fichas en `fichas.ts`, la caja del barrio en la prueba de contornos y los textos
  «Hoy están…» de la tapa. Los 5 lugares siguientes van con `tanda: 2` y se abren solos.
- **Una sola base para todos los barrios** (29/12): se llama `pasaporche-palermo` y las carpetas de fotos `palermo/`, por el primero. Alcanza para el
  MVP; separar una base por barrio se mira recién si se llena.

## Trampas conocidas

- El plan gratis de Cloudflare permite 5 relojes y los usa el robot de redes: el Pasaporche no puede tener uno. La limpieza corre con las visitas.
- Cloudflare no tiene un tope de gasto para toda la cuenta: los límites están en `topes.ts`.
- El programa del servidor usa `topes.ts` aparte porque Cloudflare no arranca si `worker.ts` exporta otra cosa.
- Un celular puede mentir su ubicación. El servidor aplica las reglas, pero no puede probar que el GPS sea verdadero.
- En la vista previa, borrar antes la clave `hagamos.pasaporche.v1` del navegador para empezar de cero.
- Toda pantalla nueva se mira a 375 px, en claro y oscuro; al animar, confirmar que la página no se ensancha.

## Al cerrar cada tanda

Actualizar acá «Estado» y «Qué sigue», la línea de Pasaporche en `ESTADO.md` y, si el dueño decidió algo, `DECISIONS.md`.
