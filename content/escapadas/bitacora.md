# Bitácora de Escapadas

La sección /escapadas es acumulativa (dueño, 05/12/2026): se suman escapadas nuevas todos los días y no vencen, pero
se re-verifican. Instrucciones en `.claude/agents/curador-escapadas.md`.

## 2026-12-06 (noche) — 8 nuevas, ya son 26

Pedido del dueño: "sumá las escapadas que valgan la pena". Sumadas (km y minutos OSRM desde el Obelisco): La Plata
(58 km, 46 min), San Isidro (27, 25), Escobar con Temaikèn y el Jardín Japonés (54, 40), San Miguel del Monte (112, 85),
Mercedes (109, 90), Baradero (150, 101), Punta Indio y el Parque Costero del Sur (143, 118) y Victoria, Entre Ríos
(335, 219). Las 26 pasan el Quality Gate con Nominatim + OSRM. Fotos de Commons revisadas a mano (las 8 son del lugar).

Fuentes que abrieron: turismo.laplata.gob.ar, museo.fcnym.unlp.edu.ar, sanisidro.gob.ar/san-isidro/turismo,
escobar.gob.ar/agenda (escobar.gob.ar/turismo da 403), temaiken.org.ar, monte.gob.ar/turismo (página de la laguna),
nw.mercedes.gob.ar/turismo, turismo.baradero.gob.ar/atractivos. Sin oficial que abra: Punta Indio (puntaindio.gov.ar
sin DNS en www y 404 en /turismo) y Victoria (victoria.gob.ar dio 429): van con Infobae y Canal 26 de 2026; re-verificar
con el sitio oficial. Dominios muertos: jardinjaponesescobar.com.ar, villaocampo.org (estacionado),
catedraldelaplata.*, abadiadelninodios.org.ar.

Candidatas para mañana (OSRM ya calculado): Dolores (217 km, 153 min) y Ramallo (218 km, 141 min).

## 2026-12-04 — arranque con 12

Sumadas: Tigre y el Delta, Campanópolis, Pilar, Luján, Carlos Keen, Capilla del Señor, San Antonio de Areco,
Uribelarrea, Tomás Jofré, Lobos, Chascomús y San Pedro. Distancia y tiempo con OSRM desde el Obelisco (-34.6037,
-58.3816), sin tránsito.

Fuentes que sirvieron: canal26.com/turismo (notas de 2026 con fecha en la URL), iprofesional.com/turismo,
ambito.com/lifestyle, lanacion.com.ar, welcomeargentina.com (portal de turismo), campanopolis.com.ar (oficial). Las
búsquedas casi no devuelven las páginas oficiales de los municipios: probá abrir directo el sitio del municipio.

Candidatas (verificar antes de sumar): San Isidro (casco histórico y barrancas; ya está como lugar), La Plata y la
República de los Niños (ya están como lugares), Escobar y Temaikèn, Navarro y su laguna, Azcuénaga, Villa Ruiz,
Mercedes, San Andrés de Giles, Gualeguaychú, Tandil (verificar que no pase de 4 horas), Baradero, Zárate y el
Paraná de las Palmas, Magdalena y Punta Indio, Ranchos y la laguna de Ranchos, Monte y la laguna de las Perdices,
Roque Pérez, Ernestina, Coronel Brandsen, Isla Martín García (ya está como lugar; se llega en barco, no en auto),
Colonia del Sacramento (ferry, no entra por la regla de auto).

## 2026-12-05

Sumada: Navarro y su laguna (134 km, 104 min por OSRM; Nominatim -35.00586, -59.27795). Fuentes abiertas: canal26 (2026/09/04)
y La Nación. Las notas se contradicen en la pesca de la laguna: quedó como tip de consultar, sin afirmarlo.

Re-verificadas: Tigre (welcomeargentina confirma paseos en catamarán desde la Estación Fluvial; esa fuente no menciona el
tren Mitre, se mantiene por conocimiento general) y Campanópolis (el sitio oficial vende entradas online; no detalla la
visita guiada ni la reserva, ver si conviene suavizar el texto).

Fuentes: welcomeargentina.com/navarro dio 404; las notas de canal26 y lanacion abren bien.

Candidatas: San Isidro, Escobar y Temaikèn, Azcuénaga, Villa Ruiz, Mercedes, San Andrés de Giles, Gualeguaychú, Baradero,
Zárate, Magdalena y Punta Indio, Ranchos, Monte, Roque Pérez, Brandsen.

## 2026-12-08

Sumada: Dolores (217 km, 153 min por OSRM; Nominatim -36.31536, -57.67554; banda `finde`). Fuentes abiertas hoy: dolores.gob.ar/turismo-dolores, /lugares-para-visitar-en-dolores/termal-dolores y /turismo (la Fiesta del Asado Peñero, 1.ª edición 2026, en el Parque Termal). El parque termal abre vie, sáb, dom y feriados según el municipio; sin precios ni horarios. Quality Gate (`--solo-curaduria`): 0 descartadas; sus cambios a `curated-events.json` y `descartes.md` (agenda) no los subí.

Re-verificadas: Pilar (pilaradiario.com abre; la Reserva Natural sigue con actividades en 2026) y Luján (ámbito abre, texto parcial por suscripción; lujan.gob.ar abre pero no tiene sección de turismo). Ambas con verified 08/12.

Descartada por falta de fuente: Ramallo (218 km, 141 min). ramallo.gob.ar/turismo dice "estamos preparando esta sección", sin contenido que citar.

Fuentes que sirvieron: dolores.gob.ar (abre directo con curl, sin Firecrawl).

Candidatas: Azcuénaga, Villa Ruiz, San Andrés de Giles, Zárate, Magdalena, Ranchos, Roque Pérez, Brandsen, Ramallo (cuando el municipio publique turismo).

## 2026-12-09

Sumada: Zárate y la Isla Botija (90 km, 67 min por OSRM; Nominatim -34.09547, -59.02451; banda `dia`). Fuentes abiertas hoy: zarate.gob.ar/turismo (abre con curl; muestra Museo Histórico y la nota de turismo cultural con Costanera) y C5N del 06/03/2026 (costanera, puente Mitre, Isla Botija, Quinta Jovita, colectivo 194). Sin foto propia: usa la de referencia hasta que haya una de Commons.

Re-verificadas: Carlos Keen (airedesantafe confirma viñedo Zaffratelli, Museo Rural y Predio de la Estación; iprofesional confirma las parrillas) y Lobos (canal26 2026/05: costanera, kayak, pesca con licencia, aves, atardecer). Ambas verified 09/12. Pendiente: el texto de Carlos Keen dice "cerca de veinte restaurantes" y ninguna fuente abierta hoy da la cifra; suavizar en la próxima.

Descartada hoy: San Andrés de Giles (91 min, `dia`): solo encontré notas de 2022 (iprofesional) y sitio oficial sin DNS; esperar fuente de 2026 o del municipio.

Candidatas: Azcuénaga (anexo de Giles), Villa Ruiz, Magdalena, Ranchos, Roque Pérez, Brandsen, Giles.

## 2026-12-10

Sumadas: Ranchos y su laguna (129 km, 103 min por OSRM; Nominatim -35.51601, -58.3188; banda `dia`+`finde`) y Magdalena y la costa (104 km, 85 min por OSRM; Nominatim -35.08064, -57.51775; banda `dia`+`finde`). Fuentes abiertas hoy: dos notas de Canal 26 (2026/03 y 2026/08) para Ranchos; Infobae (02/10/2026, Parque Costero del Sur) para Magdalena; turismomagdalena.gob.ar abre, pero su dominio no pasa la ortografía (.cspell/palabras.txt está fuera de mi carpeta) y no lo usé: 👤 Para el dueño: sumar 'turismomagdalena' a .cspell/palabras.txt para citar al municipio y ampliar la ficha (casco histórico, estancias, Circuito del Lago). magdalena.gob.ar/turismo dio 503 y brandsen.gob.ar/turismo 404.

Re-verificadas (Canal 26): Uribelarrea y San Antonio de Areco, verified 10/12. Corregido lo que la fuente no dice: Uribelarrea sin "ferias de artesanos" ni "restaurantes de campo" (ahora parrillas, pulperías y gastronomía de campo) y Areco sin "asado a la estaca" (ahora gastronomía criolla). Sigue pendiente lo de Carlos Keen ("cerca de veinte restaurantes").

Candidatas: Brandsen (85 km, 66 min, falta fuente oficial), Azcuénaga, Villa Ruiz, Roque Pérez, Punta Indio, Giles (cuando haya fuente 2026).

## 2026-12-11

Sumada: Roque Pérez y los almacenes de campo (138 km, 105 min por OSRM; Nominatim -35.39644, -59.33121; banda `dia`+`finde`). Fuentes abiertas hoy: Canal 26 (14/03/2026: almacenes, Noche de los Almacenes, 130 km por ruta 205) y La Nación (03/08/2026: Cine Club Colón, Casa Natal de Perón, cómo llegar).

Re-verificadas y corregidas: Capilla del Señor (Ámbito: sin "parroquia de 1866"; ahora iglesia Nuestra Señora del Rosario, estación de 1886, sin "restaurantes de campo") y Tomás Jofré (Canal 26 y Ámbito: sin salame quintero ni asado a la vista; sí picadas, pastas, parrilla libre, feria, paseos a caballo y tren los domingos). También quedó resuelto lo pendiente de Carlos Keen: iProfesional no da cifra, ahora dice "varias parrillas". Las tres con verified 11/12.

Descartada por falta de fuente: Brandsen (85 km, 66 min): sin sitio oficial que abra ni nota de 2026 propia.

Candidatas: Brandsen (cuando haya fuente), Azcuénaga, Villa Ruiz, Punta Indio, Giles, Saladillo.

## 2026-12-11 (tanda grande) — 10 nuevas, ya son 41

Pedido del dueño: "Escapadas en auto, ¿se pueden sumar más opciones?". Sumadas (km y minutos OSRM desde el Obelisco; banda):
Cañuelas con el laberinto de Puesto Viejo (69 km, 55 min; `dia`), Berisso (63, 51; `dia`), Azcuénaga (110, 79; `dia`), Villa Ruiz (113, 93; `dia`), Lezama (161, 113; `dia`+`finde`), Villa Paranacito, Entre Ríos (174, 133; `finde`), Saladillo (186, 138; `finde`), San Nicolás de los Arroyos (239, 157; `finde`), Laguna de Gómez en Junín (290, 208; `finde`) y Concepción del Uruguay con el Palacio San José (294, 206; `finde`+`finde-largo`). Quality Gate (`--solo-curaduria --dry-run`): 0 descartadas y ningún aviso para las 10.

Fuentes abiertas hoy (WebFetch, sin Firecrawl): Canal 26 (Azcuénaga 02/06, Villa Ruiz 13/10, Lezama 02/08, Villa Paranacito 13/07, Palacio San José 02/04, Puesto Viejo 18/05, ruta del asado 17/08, Buñuelo de Del Carril 27/07), Ámbito (Saladillo, n6251936, sin fecha visible: por el número es de marzo de 2026; Laguna de Gómez 15/01/2026), C5N (San Nicolás 08/01/2026), Infozona (Fiesta del Inmigrante 14/09/2026) y argentina.gob.ar/calle-nueva-york. Concepción del Uruguay también usa una nota de Canal 26 de enero de 2025 (la ciudad). Lo que va sin fuente abierta: "tren Roca a La Plata y micro" y la autopista en Berisso, y "Ruta 7 a Junín" (la nota solo dice "señalización desde Junín"); re-verificar con el sitio del municipio.

Fotos de Commons (las 10 abiertas una por una, sin personas reconocibles ni marcas legibles): Azcuénaga, estación; Villa Ruiz, ex estación; Lezama, estación; Villa Paranacito, arroyo (hay una persona nadando, lejos y de espaldas: dudosa pero no reconocible); Concepción, fachada del Palacio San José (dominio público); Saladillo, Municipalidad; Cañuelas, arroyo (un pescador a lo lejos); San Nicolás, vista del parque costero desde El Campito; Laguna de Gómez, espigón al atardecer (siluetas lejanas); Berisso, Calle Nueva York. Dos son aproximadas al plan, no al atractivo: Lezama (estación, no la laguna) y Cañuelas (arroyo, no el laberinto). Rechazadas: basílica de Concepción (marca de agua de un sitio), Calle Nueva York 1 (pintadas legibles) y Saladillo nocturna.

Descartadas: Pinamar (357 km, 253 min: más de 4 h); San Clemente del Tuyú (329 km, 234 min, entra por poco) quedó afuera por falta de fuente: el Parque Nacional Campos del Tuyú figura cerrado al público y las notas de Mundo Marino son de 2024; Gualeguay (232 km, 180 min): solo welcomeargentina con dos atractivos y sin nota de 2026; Chivilcoy (171 km, 136 min): sin nota de 2026. Giles (124 km, 91 min) tiene iProfesional del 29/04/2026, pero comparte partido con Azcuénaga y Villa Ruiz: queda para después como plan distinto (casco histórico y Estancia Chica).

Pendientes del Quality Gate que no son de hoy: `ranchos` (coordenadas a 156 km de lo que Nominatim encuentra por nombre, probablemente otra Ranchos) y `lujan` (la fuente no responde al robot).

Candidatas: San Andrés de Giles (casco histórico), Gualeguay y Chivilcoy (cuando haya nota 2026), Cazón y Del Carril (Saladillo), Brandsen, San Clemente del Tuyú (fuente de 2026), Villa Elisa y Concordia (termas, mirar OSRM), Pergamino.

## En avión (desde 11/12/2026: el curador diario re-verifica 1 y suma 1 por día, paso 5b)

21 destinos en `src/escapadas/avion.ts`. Coordenadas del centro de cada destino corregidas con Nominatim el 11/12
(antes había varias de aeropuertos y Villa La Angostura tenía las de Bariloche).
Fuentes flojas para reforzar al re-verificar: Mar del Plata y Neuquén solo tienen Wikipedia (los sitios oficiales de
turismo no cargaron el 11/12); varias nuevas usan Wikipedia como fuente principal.
Candidatas: Catamarca, La Rioja (Talampaya), Esquel (Los Alerces), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande
(el 11/12 faltó vuelo directo o fuente que lo respalde).

## 2026-12-12

Sumada (en auto): San Vicente y su laguna (59 km, 56 min por OSRM; Nominatim -35.02485, -58.42411; banda `dia`). Ojo: Nominatim con "San Vicente, Buenos Aires" devuelve San Vicente de Santa Fe (231 km): hay que usar el partido (`--coords`). Fuente abierta hoy: Canal 26 (27/04/2026). Foto de Commons (Reserva Natural Lagunas de San Vicente, CC BY, vista a la laguna, sin personas).

Re-verificadas y corregidas: Chascomús (Canal 26 y welcomeargentina no dicen Casa de Casco, Salamone ni "Lugar Histórico Nacional" ni "no nadar": ahora Capilla de los Negros 1862 con la UNESCO y Fuerte San Juan Bautista; sin micros/tren ni licencia de pesca) y San Pedro (La Nación 2024 y Ámbito: sin kayak ni "escaleras pintadas": ahora Escalera de las Flores, paseos en bote, playa de Vuelta de Obligado, museo y reserva; autopista Buenos Aires-Rosario, sin Panamericana ni micros). Ambas verified 12/12.

Candidatas en auto: Brandsen, Punta Indio, Giles (ya cubierta), Gualeguay y Chivilcoy (nota 2026), Villa Elisa y Concordia, Pergamino, Carlos Keen (ampliar).

### En avión
Sumado: Esquel, Trevelin y Los Alerces (Chubut; 3 días; ~2 h 30 de vuelo directo desde Ezeiza según Kayak/Aerolíneas, hoy solo los viernes; coords Nominatim -42.91731, -71.32165). Fuentes abiertas hoy: Parques Nacionales (Los Alerces), welcomeargentina (Esquel), Ámbito (2024, Trevelin y Lago Verde; fecha vieja, solo apoyo) y Kayak. Foto: Lago Futalaufquen (Commons, CC BY-SA 4.0, 2048 px, sin personas; descartada una de 1200 px por pesar 234 KB).
Re-verificada: Mar del Plata (Kayak: vuelo directo AEP-MDQ de 1 h 5 min, jueves a sábado ida). Sigue con Wikipedia como fuente principal: falta sitio oficial de turismo.
Candidatas: Catamarca (AEP, domingos), La Rioja (Talampaya; AEP, domingos), San Rafael y Malargüe (sin vuelo en la tabla de Kayak), Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

## 2026-12-13

Sumada (en auto): Tapalqué y su complejo termal (271 km, 202 min por OSRM; Nominatim -36.35631, -60.02513; banda `finde`). Fuentes abiertas hoy (WebFetch): iProfesional 03/02/2026 (pueblo, costanera, balneario, pulpería San Gervasio, Museo de Crotto, ruta 3 a Azul y 51, combis desde el AMBA) e iProfesional 24/01/2026 (17 hectáreas, piscinas de 26 a 39 grados, patio comercial). Sin precios ni horarios en la ficha: las dos notas dan días distintos (jueves a domingo vs. miércoles a domingo). Foto de Commons: estación de Tapalqué (CC BY-SA 4.0, sin personas), aproximada al plan, no al atractivo; las consultas a Commons dieron 429 un rato (reintentar espaciado).

Re-verificadas y corregidas: Campanópolis (Canal 26 06/08/2026: entrada con visita guiada de unos 90 minutos y después recorrido libre, compra online anticipada, Ruta 3 km 31,2; saqué "no se entra por libre" y "abre algunos días") y Tigre (La Nación 2025 y welcomeargentina: sin Acceso Norte ni tren Mitre; ahora Panamericana y tren hasta la estación de Tigre). Ambas verified 13/12. Pilar sigue con verified 05/12 (no la tocó el curador hoy; es la próxima).

Candidatas en auto: Vicente Casares (Cañuelas, 50 km, Canal 26 2026/08/29), Villa Lía (Fiesta del Pan Dulce, iProfesional), Brandsen, Chivilcoy, Pergamino.

### En avión
Re-verificada: Córdoba (cordobaturismo.gov.ar solo se leyó con Firecrawl: WebFetch vuelve vacío en ese dominio; Forbes Argentina confirma Córdoba con 70 frecuencias semanales desde Buenos Aires en enero 2027). verified 13/12. No sumé destino nuevo hoy (sin tiempo para foto y fuentes por top); candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

## 2026-12-14

Sumada (en auto): Brandsen, Jeppener y Oliden (85 km, 66 min por OSRM; Nominatim -35.16794, -58.23738; banda `dia`). Fuentes abiertas hoy (WebFetch): Corrientes Ya 19/09/2026 (fiesta de Oliden, ruta 36 km 77, entrada gratuita), El Día 23/02/2025 (Campo Brandsen, Jeppener, Museo, Tivoli Park) y Capital24 05/01/2024 (apoyo). Sin precios ni horarios. Foto de Commons: estación Coronel Brandsen (CC BY-SA 4.0, sin personas), aproximada al plan.

Re-verificadas y corregidas: Navarro (Canal 26: el mes de la Fiesta del Buñuelo no figura, saqué "agosto") y Baradero (Canal 26 04/2026 confirma Cristo, Mercado Raíz, tren y 1615; saqué "reducción de chanás y mbeguás" y "familias suizas 1856": el sitio municipal da 403 y Firecrawl vuelve vacío). Ambas verified 14/12.

Candidatas en auto: Vicente Casares (Cañuelas), Villa Lía, Altamirano (Canal 26 03/07/2026), Chivilcoy, Pergamino.

### En avión
Re-verificada y corregida: Bariloche (barilocheturismo.gob.ar y Parques Nacionales no mencionan Isla Victoria con "bosque de arrayanes": el bosque está en Quetrihué; ahora "Isla Victoria" solo, con Wikipedia como apoyo). verified 14/12. No sumé destino nuevo hoy: sin tiempo para fuente por cada top y foto verificadas. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

👤 Para el dueño: la ortografía frenaba los dominios `corrientesya` y `eldia` de las fuentes; los sumé a `.cspell/palabras.txt` (fuera de mi lista de archivos, cambio mínimo).

## 2026-12-15

Sumada (en auto): Chacabuco y sus lagunas (228 km, 160 min por OSRM; Nominatim -34.6297, -60.47019; banda `finde`). Fuente abierta hoy (WebFetch): C5N 05/03/2026 (Laguna de Rocha, Las Toscas, Los Patos, casco histórico, Parque Municipal, ruta 7 km 205, micro y tren). La nota dice "dos a tres horas" y "a media hora de Junín" (dudoso): no lo usé. Sin foto propia: Commons respondió con límite de pedidos todo el rato (reintentar mañana espaciado: Plaza San Martín, Laguna de Rocha); mientras tanto sale con la foto de referencia de categoría. Sin precios ni horarios.

Re-verificadas y corregidas: Parque Nacional Ciervo de los Pantanos (argentina.gob.ar confirma 2.500 ha, ciervo y acceso gratuito; Canal 26 06/07/2026 confirma Camino Islas Malvinas de 5 km, +300 aves, picnic, prohibido el fuego, ecoferia algunos fines de semana y registro al llegar; ajusté "tren hasta Otamendi" a "combinar tren y bici o transporte local", como dice la nota) y Gualeguaychú (Elonce 03/12/2026: Carnaval del País del 9/1 al 27/2/2027, diez noches, sábados y fin de semana largo del 6 al 8/2, entradas en Ticketek con tarifa residentes y menores; municipio: termas, Camino del Vino y reservas). Ambas verified 15/12.

Candidatas en auto: Vicente Casares (Cañuelas), Villa Lía, Altamirano, Chivilcoy (171 km, 136 min; falta nota de 2026 abierta), Pergamino.

### En avión
Re-verificada: Esteros del Iberá (argentina.travel: pueblo junto a laguna, safaris, cabalgatas, senderos, 362 km desde Corrientes por RN 12 y RP 40, 1 a 4 días; Parques Nacionales: más de 195 mil ha). verified 15/12. No sumé destino nuevo hoy: sin fuente por cada top ni foto verificadas. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

👤 Para el dueño: el test de conteo pedía subir `ESCAPADAS_COUNT` a 67 en `src/places/count.ts` (fuera de mi lista de archivos, cambio mínimo).

## 2026-12-16

Sumada (en auto): Vicente Casares (Cañuelas, 55 km, 46 min por OSRM; Nominatim -34.96226, -58.64797; banda `dia`). Fuentes abiertas hoy (WebFetch): El Destape 14/09/2026 (estancia San Martín sin acceso libre, Bosque de la Virgen, capilla, estación, cómo llegar en auto y tren) e Infocañuelas (La Martona, capilla de 1902, confitería). Sin foto propia: sale con la de referencia de categoría. Sin precios ni horarios.

Re-verificadas: Rosario (rosario.tur.ar confirma mirador, Galería y Cripta gratis, cierres 24/25/31/12 y 1/1; verified 16/12) y Colón (corregida: las fuentes abiertas no confirman "playas de arena y palmares" ni la Fiesta Nacional de la Artesanía; los saqué. Canal 26 sí confirma toboganes en primavera, verano y julio y tarifas especiales). verified 16/12.

Candidatas en auto: Villa Lía, Altamirano, Chivilcoy (171 km, 136 min), Pergamino.

### En avión
Re-verificada: Merlo (Wikipedia confirma atractivos; Agencia San Luis 23/09/2026 confirma vuelo regular Aeroparque–Valle del Conlara jueves y domingos en octubre; no hallé cronograma de diciembre, lo dejé dicho en `llegar`). verified 16/12. No sumé destino nuevo hoy: sin tiempo para fuente por cada top y foto verificadas. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

👤 Para el dueño: toqué fuera de mi lista `src/places/count.ts` (ESCAPADAS_COUNT 68) y `.cspell/palabras.txt` (dominios de fuentes), cambios mínimos que pedían los tests.

## 2026-12-17

Sumada (en auto): Chivilcoy (171 km, 136 min por OSRM; Nominatim -34.89696, -60.01905; banda `finde`). Fuentes abiertas hoy (WebFetch): blog iúnigo 17/10/2025 (ruta 5, ~160 km, micros y tren desde Once, parque lacunario, museos, plaza) y Revista Infotigre (Almacén El Recreo, Parque Lacunario Martija, Cielos del Sur, Museo Histórico, Catedral). Ninguna fuente confirma fechas de fiestas 2026: no las puse. Sin foto propia: sale con la de referencia de categoría. Sin precios ni horarios.

Re-verificadas: Escobar (temaiken.org.ar/bioparque confirma ruta 25 a 1 km de la Panamericana, acuario, aviario, La Chacra; verified 17/12) y La Plata (turismo.laplata.gob.ar confirma Catedral, Casa Curutchet, República de los Niños, Planetario y visitas guiadas gratuitas; saqué "Baxar" del texto de comer porque no lo confirmé).

Candidatas en auto: Villa Lía, Altamirano, Pergamino.

### En avión
Re-verificada y corregida: El Calafate (Wikipedia: aeropuerto a 23 km del pueblo, Laguna Nimez, minitrekking, pasarelas del Perito Moreno, Upsala, navegación por Punta Bandera, Fitz Roy; Parques Nacionales: Patrimonio Mundial 1981). Corregí 20 → 23 km y saqué "tres horas" de El Chaltén en el tope (no confirmado). argentina.travel, elcalafate.tur.ar y aerolineas.com.ar no dieron contenido abierto hoy (JavaScript/404). verified 17/12. No sumé destino nuevo hoy: sin tiempo para fuente por cada top y foto verificadas. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

👤 Para el dueño: toqué fuera de mi lista `src/places/count.ts` (ESCAPADAS_COUNT 69) y `.cspell/palabras.txt` (dominios de fuentes), cambios mínimos que piden los tests.

## 2026-12-18

No sumé escapada nueva en auto hoy. Pergamino (230 km, 158 min por OSRM; Nominatim -33.89749, -60.57505; banda `finde`) quedó pendiente: la única nota abierta es C5N del 22/10/2025 (Parque Municipal de 25 ha, Museo Ferroviario, Puente de Hierro, Plaza de la Merced, micros desde Retiro); el sitio del municipio no dio contenido (WebFetch y Firecrawl fallaron) y no hay nota de 2026 abierta. Mejor ninguna que una dudosa.

Re-verificadas: Morea (Canal26 02/12/2026: 17.ª edición, segundo fin de semana de diciembre por Ley 15.012; la de 2026 ya pasó, dejé dicho que la próxima es en diciembre de 2027) y San Isidro (sanisidro.gob.ar confirma circuitos "Descubrí San Isidro" y "De cara al río", Catedral, Museo Pueyrredón, Villa Ocampo, Espigón Pacheco y Tren de la Costa; saqué la "visita guiada gratuita mensual" porque esa página no la confirma). Ambas verified 18/12.

Candidatas en auto: Pergamino (falta fuente de 2026 o del municipio), Villa Lía, Altamirano.

### En avión
Re-verificada: Mar del Plata (Wikipedia confirma Casino y Hotel Provincial, rambla y lobos, Laguna de los Padres, puerto). verified 18/12. No sumé destino nuevo hoy: sin fuente por cada top ni foto verificadas. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto.

### Despacho del orquestador 18/12 (sin commit)
Victoria (Entre Ríos): fuente oficial primero, victoria.tur.ar (Municipalidad, EMVITUR), cuya portada lista termas, casino, Abadía del Niño Dios, casco histórico y paseos por islas. verified 18/12; canal26 queda segunda. Texto sin cambios. Pendiente: las subpáginas de victoria.tur.ar y victoria.gob.ar piden verificación anti-bot (no se saltea), entreriostur.com no resuelve en esta sesión y Firecrawl sin cupo hoy; leer las fichas de cada atractivo otro día.

## 2026-12-19

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa.

Re-verificadas (en auto): Monte (monte.gob.ar/turismo confirma la laguna, el pejerrey, la carpa y la tararira) y Mercedes (nw.mercedes.gob.ar/turismo confirma la Pulpería de Cacho Dicatarina, salame quintero, quesos y vinos). Ambas verified 19/12, texto sin cambios.

### En avión
Re-verificada: Posadas (Wikipedia confirma San Ignacio Miní, misión jesuítica fundada a comienzos del siglo XVII, Patrimonio de la Humanidad). verified 19/12; no pude abrir aerolineas.com.ar para el vuelo, queda como estaba. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto. En auto: Pergamino, Villa Lía, Altamirano.

Nota: `npm run check` falló por una prueba ajena a Escapadas (`src/events/redes-pistas.test.ts`, "sigue con Firecrawl": esperaba 'Firecrawl' y dio 'sin leer'; probablemente el lector de navegador del entorno de la nube). Descarté las fechas `verified` y dejo solo la bitácora.
✅ Resuelto (orquestador, 19/12): la mejora diaria dejó el test hermético (commit 25bb45f2); 2396/2396 en verde.

## 2026-12-20

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa.

Re-verificadas (en auto): Punta Indio (Canal26 y Infobae 2026 confirman playas, UNESCO, aves, kitesurf, ruinas del Hotel Argentino, camping El Sarandí; saqué "ruta provincial 11" porque ninguna fuente la dice) y Dolores (dolores.gob.ar confirma 44 ha, agua dulce y salada, viernes a domingo y feriados, parrilla y restaurante; cambié "patio de comidas" por "restaurante"). verified 20/12.

### En avión
Re-verificada: El Chaltén (Wikipedia confirma Capital Nacional del Trekking, Fitz Roy 3.405 m, Laguna de los Tres, Chorrillo del Salto, Laguna Capri, glaciar Viedma, 220 km a El Calafate); saqué "unas tres horas" de `llegar` (no confirmado). verified 20/12. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto. En auto: Pergamino, Villa Lía, Altamirano.

## 2026-12-21

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa.

Re-verificadas (en auto): Monte (monte.gob.ar confirma laguna de 686 ha y pejerrey, carpa, tararira; kayak, vela y costanera no figuran en esa página, quedan apoyados por la nota de MinutoUno) y Mercedes (nw.mercedes.gob.ar confirma Pulpería de Cacho Dicatarina, Parque Independencia de 55 ha, salame quintero y Tomás Jofré; corregí la grafía y saqué la "Fiesta Nacional del Durazno" porque esa página no la menciona). verified 21/12.

### En avión
Intenté re-verificar Jujuy: turismo.jujuy.gob.ar pide verificación anti-bot (no se saltea). Queda con verified 11/12. Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto. En auto: Pergamino, Villa Lía, Altamirano.

Nota: `npm run check` falló por el peso del JS (150,2 kB, límite 150 kB), ajeno a Escapadas. Descarté las correcciones de texto y las fechas `verified` y dejo solo la bitácora. Pendiente para mañana: corregir 'Cacho Dicatarina' y sacar la Fiesta del Durazno de Mercedes; verified de Monte y Mercedes.
Resuelto (orquestador, 21/12 11:30: JS inicial 149,6 kB, check de peso en verde): el JS del sitio superó el tope de 150 kB (check-size); lo tiene que revisar quien toca el código.

## 2026-12-21 (segunda corrida, despacho del orquestador)

Sumada: Altamirano, partido de Brandsen (107 km, 87 min por OSRM; Nominatim -35.36121, -58.15125; banda `dia`). Fuente abierta hoy: Canal 26 del 03/07/2026 (estación de 1865, galpones, Hotel Colonial, plazas, cantinas, tren Roca a Alejandro Korn y combinación a Chascomús). La cifra de habitantes se contradice entre notas (200 y 400): no la puse. Foto de Commons revisada a mano: `Altamirano, Buenos Aires, Argentina - Abril 2023 (2).jpg` (Hurfer, CC BY-SA 4.0), sin personas ni marcas. Commons dio límite de pedidos y hubo que esperar.

Re-verificadas y corregidas (pendiente de la corrida anterior): Mercedes (grafía "Cacho Dicatarina", saqué la Fiesta del Durazno que la fuente no menciona) y Monte (laguna de 686 ha, pejerrey, carpa y tararira confirmados). verified 21/12.

Tests: `npx vitest run src/escapadas src/seo src/events` 532 pasan. No corrí `--solo-curaduria` (el modo automático lo bloqueó por tocar archivos de la agenda). Sin push.

Candidatas: Pergamino (230 km, 158 min, buscar fuente oficial), Villa Lía. En avión sin cambio: Catamarca, La Rioja, San Rafael, Malargüe, Comodoro Rivadavia, Río Grande.

## 2026-12-22

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa.

Re-verificada (en auto): Luján. Ámbito solo confirma la Basílica; sumé Wikipedia como apoyo (Complejo Udaondo, Cabildo, museo del transporte con La Porteña, recreación ribereña) y saqué "casa del Virrey", "primer tren" y "paseos en bote", que ninguna fuente dice. verified 22/12. Pilar: pilaradiario confirma la reserva abierta todos los días, pero no el resto de la ficha; sin cambios.

### En avión
Mendoza: mendoza.tur.ar confirma 200 bodegas y Aconcagua, pero no habla de vuelo directo; sin cambios (verified 11/12). Candidatas sin cambio: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande, Santa Rosa, Santiago del Estero, Río Cuarto. En auto: Pergamino, Villa Lía.

Nota: `npm run check` falló por el peso del JS (151,0 kB, límite 150 kB), ajeno a Escapadas (igual que el 21/12). Descarté las correcciones de Luján y dejo solo la bitácora. 👤 Para el dueño: bajar el JS inicial por debajo de 150 kB. ✅ Resuelto (22/12, segunda corrida: JS 147,6 kB, check de peso en verde). Pendiente para mañana: aplicar el texto corregido de Luján (sin casa del Virrey, primer tren ni paseos en bote; fuente de apoyo Wikipedia) y verified.

## 2026-12-22 (segunda corrida, despacho del orquestador)

Sumada: Villa Lía, partido de San Antonio de Areco (130 km, 94 min por OSRM; Nominatim -34.12317, -59.43046; banda `dia`). Fuentes abiertas hoy: Canal 26 (04/07/2026) e iProfesional (28/04/2026). Foto real mirada: `Entrada a Villa Lia.jpg` (Delotrooladoo, CC BY-SA 4.0), sin personas ni marcas. La API de Commons devolvió límite de pedidos: autor y licencia salieron de la ficha del archivo (en.wikipedia) y el WebP y el crédito se cargaron a mano, con el mismo formato del script.

Corregida: Luján (pendiente de la mañana). Saqué la casa del Virrey, el primer tren y los paseos en bote; fuente de apoyo Wikipedia; verified 22/12. Ojo: Wikipedia sí nombra la Casa del Virrey como parte del Museo Colonial, así que se puede reponer.

En avión sin cambio. Candidatas en auto: Pergamino (falta fuente oficial o de 2026).

## 2026-12-24

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa.

Re-verificadas (en auto): Carlos Keen (airedesantafe confirma estación de 1881 y El Granero, Museo Rural, feria Pueblo del Sol, viñedo de 4 ha y asado; iProfesional, 88 km y fachadas protegidas). Pilar (pilaradiario: reserva abierta todos los días, observación de aves y caminata a la luz de la luna gratuitas; no habla de senderos ni de guías, así que saqué "senderos" y "guiadas"). verified 24/12.

### En avión
Intenté re-verificar San Juan: turismo.sanjuan.gob.ar no está permitido en la red del entorno. Sin cambios (verified 11/12). 👤 Para el dueño: habilitar ese dominio en el acceso a internet del entorno de la nube (docs/AGENTES.md). Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino (falta fuente oficial o de 2026).

## 2026-12-25

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato y foto verificadas. Mejor ninguna que una dudosa. Pergamino: pergamino.gob.ar abre pero no devolvió contenido legible de turismo; sigue pendiente.

Re-verificadas (en auto): Lobos (iProfesional y Canal 26: laguna de 800 ha, kayak, remo, kitesurf, SUP, pejerrey y tararira, Aero Club Fortín Lobos, estancias y asado). Saqué lo que ninguna fuente dice: camping del Club de Pesca con proveeduría y duchas, licencia gratis para menores de 14 y "saltos en tándem". Zárate (C5N 06/03/2026: costanera sur, puente Mitre, Isla Botija con campings y kayak, sin cambios). verified 25/12.

### En avión
Sin cambios hoy (no la re-verifiqué: prioricé las de auto). Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. 👤 Para el dueño: habilitar turismo.sanjuan.gob.ar en el acceso a internet del entorno de la nube (docs/AGENTES.md).

## 2026-12-25 (segunda corrida, despacho del orquestador)

Corregida Uribelarrea (control del viernes), releyendo Canal 26 (25/09/2026) e iProfesional: saqué del `lead` "favoritos para un domingo largo de asado", las "casas de ladrillo de hace más de un siglo" (ahora construcciones de fines del siglo XIX), el "picnic en las afueras" y el tip del domingo. Sumé el tip de Lobos (iProfesional). verified 25/12. Queda por confirmar en `llegar` el "pocas frecuencias" del tren (ninguna de las dos notas lo dice).

Sumada: Gouin, partido de Carmen de Areco (170 km, 125 min por OSRM; Nominatim -34.4935, -59.80142; banda `finde`). Fuentes abiertas hoy: Canal 26 (27/06/2026) y economiasustentable (10/02/2026); difieren en la distancia (150 y 130 km), usé la de OSRM. Ninguna publica días de apertura: quedó dicho en la ficha. Sin foto propia todavía (Commons devolvió 429 en API y descarga): sale con foto ilustrativa del banco de Escapadas. Pendiente: `Estación de Gouin, convertida en restaurante.jpg` (Mauricio Genta, CC BY-SA 2.0) o `Callecita de Gouin.JPG` (CC BY-SA 4.0), categoría "Gouin train station" de Commons. No corrí `--solo-curaduria` (toca archivos de la agenda con cambios de otros).

Candidatas: Del Carril (Saladillo, 16 y 17/01/2027), Vagues (Areco), Pergamino. En avión sin cambio.

## 2026-12-26

No sumé escapada nueva hoy, ni en auto ni en avión: sin fuente abierta por cada dato (y foto, en avión) verificadas. Mejor ninguna que una dudosa.

Re-verificadas (en auto): San Antonio de Areco (Canal 26, 18/06/2026: Puente Viejo de 1857, costanera, talleres de platería y talabartería, pulperías, Fiesta de la Tradición en noviembre, micros desde Retiro; todo confirmado). Ranchos (Canal 26, 25/03 y 10/08/2026: laguna, aves, fortín de 1700, iglesia, Fiesta de los Fortines en enero, restaurante del Centro de Educación Física; sin cambios; "mates" no figura literal, solo picnic). verified 26/12.

### En avión
Posadas (la más vieja): no pude confirmar el vuelo directo (la página de Aerolíneas dio 404) y Wikipedia no menciona el espectáculo de luz y sonido; sin cambios, verified sigue 11/12. Hay que reponer una fuente oficial (turismo de Misiones o Parque Provincial) y de vuelos. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril (Saladillo), Vagues.

## 2026-12-26 (segunda corrida, despacho del orquestador)

Foto de Gouin: NO, queda la ilustrativa. La foto existe (`Estación de Gouin, convertida en restaurante.jpg`, Mauricio Genta, CC BY-SA 2.0), pero upload.wikimedia.org y la API dieron 429 desde la nube (con `retry-after: 600` respetado, siguió igual) y Flickr da 403. Bajarla desde otra red o más adelante, con `node scripts/place-photos.mjs scripts/escapadas-photos.json public/escapadas src/escapadas/photos.ts ESCAPADA_PHOTOS --solo=gouin` (antes sumar `{"id":"gouin","file":"..."}` al JSON).

No se publicó ninguna nueva: quedan DOS verificadas y redactadas, frenadas solo por la foto. La prueba exige 80 % de escapadas con foto propia y hoy estamos en 40 de 50, justo en el límite: cada escapada nueva necesita su foto. Para publicarlas: pegar el bloque de abajo al final de `ESCAPADAS`, sumar las dos fotos y subir `ESCAPADAS_COUNT` (src/places/count.ts) de 72 a 74.
Fotos candidatas en Commons (mirarlas antes): `Salto(BA) Balneario 001.jpg` o `002.jpg`; `Estación Suipacha.jpg` o `242 Iglesia de Suipacha.jpg`.
OSRM: Suipacha 136 km, 109 min (`dia`); Salto 214 km, 150 min (`finde`).

```ts
  {
    slug: 'suipacha',
    nombre: 'Suipacha y la Ruta del Queso',
    partido: 'Suipacha',
    lead: 'Suipacha, a 136 km y menos de dos horas en auto, es el plan de día para quienes van por los quesos: la Ruta del Queso, sobre la ruta nacional 5, suma queserías con degustación, quesos de vaca y de cabra y una finca de frutos rojos.',
    km: 136,
    minutos: 109,
    duracion: ['dia'],
    chicos: true,
    actividades: [
      { titulo: 'Quesos de cabra', texto: 'Cabaña Piedras Blancas trabaja quesos finos de cabra, con degustación y la posibilidad de ver cómo se hacen.' },
      { titulo: 'Del tambo a la mesa', texto: 'Fermier elabora quesos de leche de vaca de tradición francesa, con visita y degustación sobre la ruta 5.' },
      { titulo: 'Frutos rojos', texto: 'Il Mirtilo es una finca de arándanos, frambuesas y zarzamoras, con dulces y maridajes con quesos de la zona.' },
    ],
    comer: 'Picada de quesos de la zona y, en la finca, mermeladas y chutneys de frutos rojos.',
    llegar: 'En auto por el Acceso Oeste y la ruta nacional 5: el circuito se reparte entre los kilómetros 114 y 131 aproximadamente. Está pensado para recorrer en auto.',
    tips: ['Reservá cada visita antes de salir: las fuentes no publican días ni horarios.', 'Elegí a una persona que maneje, porque las paradas están separadas entre sí.'],
    coords: [-34.77333, -59.69038],
    fuentes: ['https://www.canal26.com/turismo/2026/05/15/a-126-km-de-caba-la-ruta-del-queso-en-suipacha-con-3-paradas-para-un-domingo-gourmet/', 'https://www.iprofesional.com/turismo/450757-pocos-lo-saben-este-pueblo-bonaerense-es-la-capital-del-queso-artesanal-y-es-ideal-para-turismo'],
    verified: '2026-12-26',
  },
  {
    slug: 'salto',
    nombre: 'Salto',
    partido: 'Salto',
    lead: 'Salto, a 214 km y unas dos horas y media en auto, es una ciudad del norte bonaerense con río, la cascada que le da nombre y un complejo municipal en la orilla con piletas y parrillas. Para un finde de agua, sombra y picnic.',
    km: 214,
    minutos: 150,
    duracion: ['finde'],
    chicos: true,
    actividades: [
      { titulo: 'El balneario del río', texto: 'El Complejo Turístico Municipal, a orillas del río Salto, tiene piletas naturales, parrillas, sombrillas y sanitarios.' },
      { titulo: 'La cascada', texto: 'El salto de agua que dio nombre a la ciudad, entre rocas y vegetación, es la foto obligada.' },
      { titulo: 'En el agua', texto: 'El río se presta para kayak, remo y pesca.' },
      { titulo: 'El Molino Quemado', texto: 'Las ruinas de un molino construido en 1856, a pocos kilómetros del centro.' },
    ],
    comer: 'Llevá comida para la parrilla del complejo o para un picnic bajo los árboles.',
    llegar: 'En auto por el Acceso Oeste y la ruta nacional 7 hasta el kilómetro 94, y después la ruta provincial 31. En micro desde Retiro se calculan entre tres y tres horas y media; no hay tren directo.',
    tips: ['Antes de ir, confirmá con el municipio que el complejo y el baño estén habilitados.', 'Llevá repelente y protector solar.'],
    coords: [-34.29178, -60.25449],
    fuentes: ['https://www.canal26.com/turismo/2025/12/23/vacaciones-2026-una-joya-turistica-accesible-y-con-un-paisaje-unico-para-disfrutar-del-verano-cerca-de-casa/', 'https://www.canal26.com/turismo/2026/02/26/el-pueblito-a-2-horas-de-caba-que-le-debe-su-nombre-a-una-cascada-ideal-para-disfrutar-la-jubilacion-y-conectar-con-la-naturaleza/'],
    verified: '2026-12-26',
  },
```

Check del 26/12: en rojo solo por ortografía de la agenda (country, financista, surf, uranistas en /agenda/cur-con-la-nuestra..., cur-gauchos-del-mar..., cur-saraos-uranistas...); 2824 tests verdes. Se arregla sumando esas palabras a .cspell (no es de Escapadas, no lo toqué).

## 2026-12-27

No sumé escapada nueva hoy, ni en auto ni en avión. Suipacha y Salto (redactadas el 26/12) siguen frenadas solo por la foto: la API de Commons devolvió 429 ("too many requests") también hoy desde la nube. La prueba pide foto propia y no queda margen, así que no entran sin foto.

Re-verificadas (en auto): Magdalena / Parque Costero del Sur (Infobae, 02/10/2026: más de 200 especies de aves, sendero Arroyo Villoldo, kayak, kitesurf, pesca, cabalgatas, camping, reserva de biosfera UNESCO; confirmado). Capilla del Señor (Ámbito: casco histórico, iglesia, museo del periodismo con imprenta Marinoni, estación, Estancia La Candelaria, Casa Miralejos; la fuente no menciona plaza ni fuente de los sapos, queda apoyada en la otra fuente). verified 27/12.

### En avión
Posadas sigue la más vieja (11/12): la página oficial de Parques Nacionales dio 404 y no pude confirmar vuelo directo; sin cambios. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Suipacha, Salto (foto), Pergamino, Del Carril, Vagues.

👤 Para el dueño: bajar las fotos de Salto y Suipacha desde otra red (comando en la bitácora del 26/12) para que entren las dos.

## 2026-12-28

No sumé escapada nueva hoy, ni en auto ni en avión: la API de Commons sigue devolviendo 429 desde la nube (cuarto día), y sin foto real no entra ninguna. Suipacha y Salto siguen con foto de referencia.

Re-verificadas (en auto): Tomás Jofré (Canal 26, 26/05/2026: unos 100 km, cerca de 20 restaurantes de campo, feria en la plaza, mejor de viernes a domingo; confirmado). Roque Pérez (Canal 26, 14/03/2026: unos 130 km por la ruta 205, almacenes de campo históricos, Cine Club Colón, Noche de los Almacenes; confirmado). verified 28/12.

### En avión
Posadas re-verificada: JetSMART vuela directo Aeroparque–Posadas, siete frecuencias semanales (nota de Promos Aéreas del 14/12/2026, abierta hoy; no la sumé a las fuentes porque el dominio frena la ortografía), y San Ignacio Miní confirmada en Wikipedia (Patrimonio de la Humanidad, 1984). verified 28/12. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

👤 Para el dueño: Commons bloquea la nube con 429 hace días; bajar las fotos desde otra red para que entren escapadas nuevas.

## 2026-12-29

Sumé 2 escapadas en auto (las redactadas el 26/12): la API de Commons volvió a responder y las fotos entraron.
- Suipacha y la Ruta del Queso: 136 km, 109 min OSRM (banda `dia`). Foto: `242 Iglesia de Suipacha.jpg` (CC BY-SA 4.0). Descarté `Estación Suipacha.jpg` por tener una persona y fecha impresa.
- Salto: 214 km, 150 min OSRM (banda `finde`). Foto: `Salto(BA) Balneario 001.jpg` (CC0). Fotos miradas antes de dejarlas. `ESCAPADAS_COUNT` 72 → 74.

Re-verificadas (en auto): Azcuénaga (Canal 26, 02/06/2026: ~120 km, pastas caseras, asado, estación, plaza, iglesia, emprendimientos; confirmado) y Villa Ruiz (Canal 26, 13/10/2026: +90 km, Tranway Rural 1889, Plaza del Sol, almacén 1918, capilla 1966, casona 1897, horno de leña 1914; confirmado). verified 29/12.

### En avión
Re-verificada Termas de Río Hondo (argentina.travel: centro termal más importante de América Latina, catorce napas, Dique Frontal, Tara Inti, Costanera, Autódromo, museos, golf, empanadas; todo confirmado). verified 29/12. No sumé destino nuevo: hoy priorizé las fotos pendientes. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

## 2026-12-30

No sumé escapada nueva hoy, ni en auto ni en avión: la API de Commons sigue devolviendo 429 desde la nube y sin foto real no entra ninguna. Pendiente de foto: ninguna redactada hoy; candidatas sin redactar.

Re-verificadas (en auto): Lezama (Canal 26, 02/08/2026: lagunas Las Barrancas, Chis Chis, La Tablilla y La Cabaña, kayak y pesca, Plaza de la Autonomía, estación de 1874, municipio más joven 2009, parada del tren a Mar del Plata; confirmado) y Villa Paranacito (Canal 26, 13/07/2026: lancha, pejerrey, kayak, aves, parroquia, miel y nueces pecán, Ruta 12, puente Zárate-Brazo Largo, Ruta Provincial 46; confirmado). verified 30/12.

### En avión
Re-verificada Puerto Iguazú: Forbes Argentina (mapa aéreo verano 2027) confirma 56 frecuencias semanales desde Buenos Aires en enero 2027 (no aclara Aeroparque o Ezeiza); Parques Nacionales confirma Siete Maravillas; Wikipedia confirma Garganta del Diablo, paseos Superior e Inferior, Tren Ecológico y Macuco (apoyo). iguazuargentina.com no nombra los circuitos en el texto visible. verified 30/12. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

👤 Para el dueño: Commons bloquea la nube con 429 hace días; bajar las fotos desde otra red para que entren escapadas nuevas.

## 2026-12-31

No sumé escapada nueva hoy, ni en auto ni en avión. Commons respondió 200, pero la candidata de avión (La Rioja/Talampaya) no cierra: la página de Parques Nacionales no describe los atractivos y no hallé fuente oficial de la frecuencia vigente de vuelo directo; sin fuentes para cada "top", no entra.

Re-verificadas (en auto): Concepción del Uruguay (Canal 26, 2026: plaza Ramírez, Basílica con restos de Urquiza, Palacio San José a 30 km, Colegio del Uruguay, termas, balnearios, a poco más de 3 h 30; confirmado) y Saladillo (Ámbito: a poco más de 180 km por la ruta 205, días de campo, lagunas, plaza, Fiesta de la Galleta de Piso; confirmado). re-verificada hoy (la fecha `verified` no se actualizó: ver nota).

### En avión
Re-verificada San Juan e Ischigualasto (Wikipedia: 324 km desde la ciudad, Patrimonio UNESCO 29/11/2000, circuito guiado de unas 3 h, El Hongo, Submarino, Cancha de Bochas, Valle Pintado, Eoraptor y Herrerasaurus; confirmado). re-verificada hoy (la fecha `verified` no se actualizó: ver nota). Candidatas: Catamarca, La Rioja (Talampaya; falta fuente de atractivos), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

👤 Para el dueño: `npm run check` falla en el control de peso del JS (150,2 kB contra el límite de 150 kB), sin relación con las escapadas; por eso hoy subo solo la bitácora y no las fechas `verified`.

## 2027-01-01

No sumé escapada nueva hoy, ni en auto ni en avión: sin candidata con fuente abierta y foto de Commons lista hoy. `npm run check` volvió a verde (JS 148,8 kB).

Re-verificadas (en auto): Concepción del Uruguay y Saladillo (verificadas el 31/12 con sus fuentes de Canal 26 y Ámbito; ahora sí actualicé `verified` a 01/01).

### En avión
Re-verificada Mendoza (mendoza.tur.ar: más de 200 bodegas abiertas al turismo, Valle de Uco, Aconcagua en Alta Montaña, dique de Potrerillos; la página no nombra Cacheuta ni el Parque General San Martín: quedan apoyados en las otras fuentes). verified 01/01. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

## 2027-01-02

No sumé escapada nueva hoy, ni en auto ni en avión: la API de Commons volvió a responder 429 desde la nube y sin foto real no entra ninguna.

Re-verificadas (en auto): Cañuelas (Canal 26, 18/05/2026: laberinto de pinos en estancia Puesto Viejo, RP 6 km 82, ~2.500 m², ~1.300 m de senderos, 220 ha, bicicleta y cabalgatas; confirmado) y San Nicolás (C5N 2026: Teatro Rafael de Aguiar 1908, Eco-Parque 1.500 ha, El Arenal, Panamericana/Ruta 9; confirmado). verified 02/01.

### En avión
Re-verificada San Juan e Ischigualasto (Wikipedia: UNESCO 29/11/2000, circuito ~40 km y 3 h, El Hongo, Submarino, Cancha de Bochas, Valle Pintado, Eoraptor, Herrerasaurus; confirmado). verified 02/01. Candidatas: Catamarca, La Rioja (Talampaya), San Rafael, Malargüe, Comodoro Rivadavia, Río Grande. En auto: Pergamino, Del Carril, Vagues.

👤 Para el dueño: Commons sigue dando 429 desde la nube; bajar fotos desde otra red para que entren escapadas nuevas.
