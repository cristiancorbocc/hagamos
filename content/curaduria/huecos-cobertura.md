# Huecos de cobertura: lo que existe en Buenos Aires y la guía todavía no tiene

Revisión del 17/12/2026 (pedido del dueño: "¿hay algo espectacular que no estemos levantando?"). **Solo Ciudad de
Buenos Aires** (dueño, 17/12): el conurbano queda fuera de esta lista (las escapadas siguen aparte). Lo leen los curadores
antes de su corrida: atacar de arriba hacia abajo, siempre con fuente abierta y verificada (nada inventado).
Al cerrar un hueco, tacharlo acá con la fecha.

## Foto del 17/12/2026

Lugares 688 · Escapadas 69 · Agenda curada 259 · Agenda del importador 163.

| Rubro | En la guía | Universo real (fuente) | Hueco |
|---|---|---|---|
| Teatro con fecha (obras en cartel) | 31 curadas + importador | ~220 salas: 8 oficiales, 28 comerciales, ~170 independientes (Universidad de Palermo); 5 o 6 estrenos off por semana (Ciudad) | **El más grande.** Alternativa Teatral, Teatrina y AllAccess bloquean al robot: ir sala por sala con web propia |
| Milongas | 10 lugares | ~30 por noche, todos los días (Mapa Milonguero 2026 de la Ciudad, PDF en buenosaires.gob.ar) | ~60 milongas semanales fijas, cada una con día y sala |
| Bares Notables | 38 | 90 en el catálogo oficial (12 nuevos en agosto de 2026) | 52, con fuente oficial única y foto de Commons |
| Museos | 62 | 11 o 12 de la Ciudad + nacionales, privados y universitarios (Turismo BA lista varias páginas) | ~50 a 80 |
| Cines y ciclos | casi nada (Lugones bloqueado) | complejos comerciales, Gaumont, Cosmos, MALBA Cine, Cine Lorca, ciclos gratis | Cines como lugar + ciclos con fecha |
| Stand-up | 3 lugares | decenas de salas y bares con show fijo semanal | ~20 salas |
| Boliches y fiestas | 2 lugares, 17 fiestas | Passline bloquea; la mayoría vive en Instagram | Usar pistas de IG (Meta, gratis) + web del organizador |
| Deporte para ver | 4 planes | fútbol (fixture oficial), turf (Palermo), polo, rugby, básquet, carreras de calle | Fixtures de la temporada 2027 cuando salgan |

## Íconos que faltan (buscados uno por uno el 17/12/2026)

Lugares o experiencias estables: Esquina Carlos Gardel y Rojo Tango
(cena show), Cine Gaumont, free tours y bike tours a pie o en bici (con operador de web propia), trampolines,
paintball, cabalgatas, vuelo de bautismo en helicóptero o avioneta, Distrito Arcos (outlet).

Grandes eventos anuales (cargar en cuanto haya fecha oficial): Lollapalooza Argentina (marzo), Cosquín Rock,
Primavera Sound si vuelve, Feria del Libro (La Rural, abril y mayo), arteBA, Gallery Nights, Casa FOA, BA Food Week,
Mundo Gourmet, Abierto Argentino de Polo (noviembre y diciembre, Palermo), Fuerza Bruta (si tiene temporada).

## Qué frena y qué lo destraba

1. **La rutina de la nube no puede abrir los sitios** (bitácora de agenda, 15 al 17/12: sumó 0, 0, 0). El entorno de la
   nube YA tiene acceso a internet Completo (lo mostró el dueño el 17/12): son los sitios argentinos los que bloquean a
   los servidores de afuera. Prueba del 17/12 desde la PC del dueño: abren la agenda LINDA, el Planetario, Konex, el
   Colón, Bellas Artes y Niceto (los seis fallan desde la nube). Solución (17/12, sin depender de la PC del dueño):
   `scripts/firecrawl-scrape.mjs` entra desde Argentina con el proxy común, 1 crédito por página (probado con el
   Planetario). Bonus: Entradas BA, la boletería oficial de la Ciudad, lista todos los eventos de cada espacio en una
   sola página (`entradasba.buenosaires.gob.ar/espacios/<id>`).
2. **Portales que bloquean a robots** (Alternativa Teatral, Passline, Teatrina, Ticketek): no se fuerzan. Se usan
   para enterarse y se verifica en la web de la sala o del organizador.
3. **Lo que vive solo en Instagram** (milongas, ferias, fiestas, stand-up): pistas por la API de Meta (gratis) y
   ampliar `content/curaduria/cuentas-pistas.json`.
4. **Presupuesto de Firecrawl** (1000 créditos por período, plan gratis; dueño 17/12: gratis hasta tener sponsors):
   primero el intento directo gratis, después un listado por sitio por día, nunca ficha por ficha ni el proxy caro.

## Fuentes nuevas sumadas el 17/12/2026 (estado por-verificar en fuentes-curaduria.json)

Centros culturales extranjeros (CCEBA, Goethe, Alliance Française, Istituto Italiano), Borges, Fundación OSDE, Rojas,
Derecho UBA, Biblioteca Nacional, visitas guiadas (Ciudad, Casa Rosada, Congreso, Legislatura), Amigos de la
Astronomía, carreras de calle, AFA, Hipódromo de Palermo, Liga Nacional, URBA, Buenos Aires Celebra (colectividades),
Resident Advisor y conciertos de la Catedral. Además: datos abiertos de la Ciudad para lugares, calendarios que
publican las salas en el importador y el formulario "Publicá tu evento gratis" (llega por mail, se verifica antes).
Pendiente: sumar cuentas de Instagram de milongas, ferias, stand-up y productoras a `cuentas-pistas.json`.

## Avance del 17/12/2026 (noche)

- Lugares: 688 → 739 (51 de datos abiertos de la Ciudad: centros culturales, galerías, museos, teatros, parques).
  Los conjuntos de espacios culturales son de 2019: cada uno se confirmó en su web; los de buenosaires.gob.ar daban
  403 (probar con firecrawl-scrape, que entra desde Argentina). Bibliotecas y clubes (marzo 2025) quedan pendientes.
- **Freno nuevo: el banco de fotos de referencia está en cero.** Antes de sumar lugares sin foto exacta, ampliar los
  bancos `ref-*` con fotos limpias (sin marcas ni caras reconocibles; nada de instrumentos de negocio) o priorizar
  lugares con foto exacta de Commons.
- Importador: Venti, Alpogo, Eventbrite y Bebop (~115 eventos nuevos en el dry-run).

## Investigación del 21/12/2026: experiencias, noche con concepto y fuentes (dueño: "quiero ser la cartelera de planes de Buenos Aires")

Candidatos de la Ciudad que **no** están en la guía (grep contra `places.ts` y `curated-events.json`). Evidencia: **A** fuente
oficial 2026 · **B** medio 2026 · **C** nota vieja o sin fecha. A y B: cargar al verificar en la fuente oficial del lugar.
C: re-verificar antes, y si no aparece señal de 2026, afuera. Fuentes nuevas: vertical `experiencias` y 22 más en
`fuentes-curaduria.json` (estado `por-verificar`). El conurbano (Banfield, Adrogué, Tigre, Escobar, granjas, wake) quedó
afuera de esta lista por la regla del 17/12; lo que sirva como escapada va al curador de Escapadas.

**1. Milongas semanales (A: Mapa Milonguero 2026, buenosaires.gob.ar/bamilonga). ~~Cargadas 21/12: 25 milongas de lun, mar, mié, jue y dom (cur-milonga-*), leídas del PDF oficial. Pendientes: viernes y sábado, porque la tabla del PDF mezcla columnas y no se puede asegurar sala y día (Floreal, La Isla Queer, Yira Yira, Parakultural, Nuevo Chique, Tango Camargo); releer con otro lector.~~** Una actividad recurrente por milonga
con su día: Muy Lunes Tango (La Comedia, lun 20), Milonga de Lucy (Gricel, lun 18), Muy Martes Tango (La Paz Arriba,
mar 20, clase para principiantes), La Yuyú (Pasaje de la Luna, mar 20), Gato Negro (Antiguas Lunas, mar 20), Nuevo Chique
(Casa de Galicia, mar y sáb 16), Mañática (Pasaje de la Luna, mié 20), La Cachivachería (Libario, mié 20), Tango Bar
(El Zorzal, mié 20), La Mandrilera (Teatro El Mandril, mié 21), Barajando (Lo de Celia, mié y dom 18), La Previa de los
Jueves (Complejo Belgrano, jue 20), Maldita Milonga (Atroden, jue 21), Lo de Balmaceda (La Nacional, jue 22), Floreal
(Casa Brandon, vie 20), La Isla Queer (Villa Malcolm, vie 20), Yira Yira (Parque Chacabuco, vie 20), Parakultural
(Marabú, vie 22 y dom), Techos Azules (Parque de la Ciudad, dom 13, aire libre), La Glorieta de Versailles (dom 18),
Tango Camargo (El Beso, 13 h).

**2. Experiencias (A/B).** ~~HELL Experiment (cargado 21/12, hell.com.ar)~~ (teatro inmersivo de terror +16, Sarmiento 1666), Eureka sede Núñez (Cabildo
4585), VR Arena Villa Crespo (Antezana 45), The Break Club (rage room, Moldes 673; verificar que siga), The Jury
Experience (ya en la guía vía Teatrina; funciones desde el 31/01), Margal (pista de hielo, Yerbal 1617), Kiki Taller (cerámica y vino, Patio del
Liceo), Pottery Art Café (varias sedes), disc golf del Parque Berlín (gratis), Save The Day (salidas de lectura en bares).
C, re-verificar: EscapeBsAs (Caballito), Juegos Mentales (San Telmo y Palermo), Urban Paintball (Núñez), Boulder CABA
(Bucarelli 1247), Realization (Caballito), Rustik (Villa Urquiza), Club RKM (Saavedra), Flotario Zero Gravité, Ronda
(bowling y minigolf, DOT), Acatraz (arcade y bowling, Rivadavia 3636).

**3. Bares con concepto (B).** Juegos: CheBonche (Serrano 701), Punto de Partida (Nazca y Baigorria), Conexión Berlín
(Ayacucho 1571), Perro Negro (fichines, Galicia 528), Mini Doda (Mercat Villa Crespo), PIBÄ Núñez (Quesada 1605).
Temáticos: Haunted Bar (Puerto Madero, actores de terror), Sigue al Conejo Blanco (Godoy Cruz 1554, vie y sáb), Loro
Negro (Newbery 3227, humor entre mesas). Karaoke: Kronopios (Elcano 3640, vie y sáb). Rooftops (BA Secreta 28/09/2026):
Bestial Skybar, CIMA (Guatemala 4701, bingo con drags), Tradition & Rebellion, La Terraza del Palladium (verano), Guré.
Fiestas: Fiesta PLOP! (viernes; 21/12: fiestaplop.com no publica fecha ni sala, sin cargar). Sigue al Conejo Blanco, Kronopios y Haunted Bar: sin confirmación oficial de día en 2026 (21/12), sin cargar. C, re-verificar: W Karaoke, Kenis, Vesa, Yatai Yatoi, trivias de @quiz1_ba (Bunker) y
BA Trivia Pub Quiz (en inglés, martes), Oh No! Lulu Tiki, Notorious, Cinta Proyecciones.
Sumar a fichas que ya existen: Doda hace eventos los miércoles.
Posibles duplicados a mirar antes de cargar: Dobla Jam, La Rueda, Mirador Plaza de Mayo, Dome Rooftop, Club 69.

**No existen con evidencia (no inventar):** lanzamiento de hachas y archery tag en la Ciudad; minigolf aparte de Ronda;
bares gamer o de cómics, shuffleboard o dardos con concepto. Volver a buscar en enero.

## Sondeo de fuentes del 21/12/2026 (noche): qué puede leer el robot solo

238 direcciones probadas con el robot propio (sin Firecrawl, respetando robots.txt); respondieron 127.

- **Conectadas** (`src/events/agendasPropias.ts` y `boleterias.ts`): Hoy Milonga, Entradas BA, Konex, Biblioteca Nacional, Flashpass.
- **Con fechas a la vista, para el curador** (pocas por mes, no justifican un lector): La Rural (`/evento/<slug>`: "Fecha: …"),
  Museo Moderno (`/agenda/`), Museo Histórico Nacional (`/actividades`), Teatro Coliseo (portada), CCC (portada), Teatro Ciego (`/carteleratc/`).
- **Próximos candidatos a lector:** Teatro Cervantes, Casa del Bicentenario y Timbre 4 (falta medir cuántos planes suman).
- **No se dejan leer:** Plateanet y Tuentrada (rechazan robots), EntradaUno (solo con JavaScript), Movistar Arena (400).
- **Sin nada nuevo:** Palacio Libertad publica 42 bloques, pero son 12 muestras repetidas que ya tenemos; Livepass ya está leída casi entera.

## Bares y restos con historia o concepto que faltan (21/12/2026, dueño: "¿están todos los bares notables?")

Catálogo oficial vigente: Resolución 1225/2026 (Boletín Oficial, 90 nombres). En la guía hay unos 56. Antes de cargar: confirmar
que sigue abierto en 2026 con dos fuentes. Prioridad: este bloque va antes que otros bares y cafés sin sello.

- **Notables que faltan:** Almacén y Bar Lavalle, Bárbaro, Bidou, bar del Alvear Palace, bar del Glorias, Iberia, 9 de Julio,
  Olimpo, Plaza Dorrego, Quintino, Seddon, Boston City, Cabildo de Buenos Aires (el bar), Tabac, Celta, Claridge, Clásica y Moderna,
  Saint Moritz, El Coleccionista, El Hipopótamo, Florida Garden, Savoy/Bar Imperio, La Buena Medida, La Flor de Barracas,
  Le Caravelle, Mar Azul, Ocho Esquinas, Petit Colón, Plaza Bar, Roma del Abasto, Stylo, The New Brighton, Varela Varelita, Watson's.
- **Ocultos y temáticos para verificar:** J.W. Bradley y The Rouge (Godoy Cruz 1875 y 1885), Airport Bar (Cabello 3601),
  El bar de la Tía Polly (Patrón 7396; los tres primeros y este, en Perfil 17/12/2026), La Calle (Niceto Vega 4942), El Purgatorio (Arévalo),
  Luzmala (Arcos 2950), Boca Arriba-Boca Abajo (Maipú 872), Bar Mágico, Punto Límite (cómics), Bar Invernadero (Biblioteca Nacional).
- **Restos distintos (Time Out 05/12/2026):** El Molino Dorado (cocina eslava, Almagro), Winston Club, Nicky's Prime House, Nola,
  Orei Ramen Bar, Tony Wu, Cang Tin, Sarkis. Aparte: Frenessi (cena en cápsula 360°).
