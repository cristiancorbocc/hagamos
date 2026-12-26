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
| Stand-up | 3 lugares y 35 shows con fecha en `/agenda/stand-up` (25/12/2026) | decenas de salas y bares con show fijo semanal | ~20 salas; enero de Paseo La Plaza, La Silla, Medio Crudo y Borges 1610 se lee en Eventbrite |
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

## Bares Notables, ocultos, temáticos y restos distintos (21/12/2026, dueño: «Cargalos ahora»)

Cargados 37 (24 Notables, 7 ocultos o temáticos, 6 restos). Catálogo oficial: Resolución 1225/2026 (Boletín Oficial).
**Fuente que mejor prueba que un Notable sigue abierto:** el programa con actividad de la Noche de los Bares Notables (septiembre) y del
Día de los Cafés (26 de octubre). El listado de direcciones de esas notas no alcanza: trae también bares cerrados.

- **Notables sin cargar, falta una fuente de los últimos 12 meses:** Bidou (Av. Roque Sáenz Peña 858), Del Glorias (Andalgalá 1982), 9 de Julio
  (Larrazábal 1276), Olimpo (Irigoyen 1491), Boston City (Florida 165), El Coleccionista (Av. Rivadavia 4929; foto en Commons),
  Petit Colón (Libertad 505; fotos en Commons).
- **Cerrados, no cargar salvo reapertura:** La Buena Medida (Canal 26, 03/12/2025) y Plaza Bar (Plaza Hotel cerrado). Roma del Abasto es
  nuestro Café Roma (Balvanera).
- **Ocultos y restos en espera:** El Purgatorio (dirección en conflicto y sin fuente reciente), Luzmala (Arcos 2950, sin fuente reciente), Winston Club
  (Guido 1962, una sola fuente), Cang Tin (Av. Dorrego 2415, falta antigüedad), Tony Wu (Loyola 851, abrió en 2025: entra en 2027).
- **Fuera de la Ciudad:** Punto Límite (Lanús) y Nicky's Prime House (Vicente López).

### Segunda tanda (21/12/2026 a la noche, dueño: «seguí buscando más bares temáticos y restos distintos»)

Cargados 12: Valhalla, Momo Manga, Cat Café, Cocktail 80, Rebelión, Perón Perón, Arte de Mafia, El Buen Sabor Africano, A Fuego Fuerte, 4ta Pared, Apu Nena y Albur.
**Método que mejor funcionó:** abrir el perfil público de Instagram del lugar en el navegador, sin sesión, y mirar la fecha del último posteo. La guía de
Baires Secreta sirve para descubrir, no para probar: tenía direcciones viejas (Cocktail 80) y perfiles que ya no existen.

- **Entran en 2027, al cumplir dos años:** Checkpoint Charlie (Av. Dorrego 3590, desde 01/2025), David Sawyer Institute (El Salvador 4663, desde 08/2025).
- **Entran en 2028:** Rails (Palermo, la comida llega en tren, desde 07/2026), Roman Kissa Bar (Gurruchaga 1916, desde 02/2026), Bulles (Edificio Comega, desde 08/2026).
- **Falta probar antigüedad:** Doc Brown (Donato Álvarez 1050, Caballito; activo en 12/2026).
- **A puertas cerradas, dan la dirección al reservar y el mapa exige un punto exacto:** Casa Saltshaker, Treintasillas, Casa Coupage, Muy Nuestra.
- **Sin prueba reciente:** Oh No! Lulu (último posteo visible 03/2025), Lo del Diego y Rey Montagu (perfil no disponible), Cantina Sunae, Mido, Nivel D10s, Gangnam Street, La Silla Eléctrica.
- **Cerrados:** El General y Johnny B. Good de Puerto Madero.

### Tercera tanda (22/12/2026, dueño: «seguí buscando más bares temáticos y restos distintos»)

Cargados 14: The Cavern y Museo Beatle, Restaurant Armenia, Saigón, The Gibraltar, Mash, Nikkai Shokudo, Casal de Catalunya, Je Suis Raclette, Cang Tin,
Gran Dabbang, Yatai Yatoi, Ao Kuma, Knowhere y Malvón. 12 con posteos de 2026 en su Instagram; Gran Dabbang y Nikkai, con prensa de 2026.
**Mejor fuente nueva:** «San Telmo étnico» (La Nación, 02/04/2026) y la nota de comida inglesa de Canal 26 (14/07/2026).

- **Abiertos, falta probar que tengan dos años:** Winston Club (Guido 1962), Our House (Malabia 1670), KBBQ (Gorriti 5675; la prueba más vieja es de 03/2025).
- **Falta una segunda fuente reciente:** Estación Colombia (Bolívar 814 o 914, hay conflicto), Lo del Francés (Av. San Juan 550), Abreboca (Fraga 541),
  Café Miller (Miller 4450), Vivero Mario (Scalabrini Ortiz 1262), Blind Café (Fraga 316), Tandoor, Tori Tori.
- **Karaokes (22/12, dueño: «seguí con los karaokes y cargalos en la web»), cargados 6:** W Karaoke, MP3 Norebang, Mastropueblo, Keni’s, Kronopios y Orno, con lista propia (`/lugares/tipo/karaokes`).
  Esperan: LAF Club (Thames 747, abrió en julio de 2026: entra en julio de 2028), La Rueda (Perón 3780: su Instagram ya no existe), Libario (Julián Álvarez 1315: sin prueba de 2026).
  Afuera: Canta y No Llores (último posteo de 2017, dirección distinta según la fuente).
- **Cenas en una escuela armenia (UGAB, Palermo):** viernes y sábados, por temporada; mirar si va a la agenda.
- **Cerrado:** Vallegrande (lo dice su propio perfil). **Dan la dirección al reservar:** The Book (Villa Luro).

### Cuarta tanda (22/12/2026, dueño: «seguí buscando más bares temáticos y restos distintos»)

Cargados 9: Furaibo, Musgo, Querida Rosa, Naní, Kéfi, El Horno de Medio Oriente, La Conga, La Catedral del Pisco y Ronconcon.
**Mejores fuentes nuevas:** las guías de Time Out de cocina peruana (04/09/2026) y de Medio Oriente (2025).

- **Cerrado:** Na Num (Roseti 177): su perfil dice «Cerramos, gracias por estos años», aunque las guías lo sigan recomendando.
- **Abierto, falta probar que tenga dos años:** Doc Brown (Volver al Futuro, Donato Álvarez 1050, posteo del 22/12/2026).
- **Falta prueba reciente:** Farid (Fernández de Enciso 3791), Asian Cantina (Humboldt 1626, último posteo 04/2026), CCCP (Carlos Calvo 761, nota de 02/2024),
  Sinko (Rivadavia 7728, último posteo 12/2024), La Crespo (Vera 1001), Theos Souvlaki (Gorriti 4400, su perfil no existe).
- **Para la próxima tanda:** Chan Chan (Yrigoyen 1390), Grau Cebichería (Guardia Vieja 3372), Las Palmeras (Perette 580, Barrio Mugica), Primavera Trujillana,
  Kamay Lounge (Carlos Gardel 3131), Pes Gastrobar (Bolívar 916), Iusef (Palermo), Mr. Ho (Paraguay 884), Florentín (Conde 1402), Sawyer Institute (El Salvador 4663).
- **Muy nuevo:** Rails, la comida llega en trencito (Palermo, abrió en 2026; entra en 2028).
