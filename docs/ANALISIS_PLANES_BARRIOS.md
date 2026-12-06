# Análisis de planes por barrio: qué falta y qué sumar

Pedido del dueño (05/12/2026): hay planes en otras zonas de Buenos Aires que la guía no tiene, no solo restaurantes y
bares. Hay que considerar todo y buscar planes distintos, que llamen la atención y les sirvan a los porteños.

Hecho por Claude el 05/12/2026. Las fuentes de cada lugar sumado están en `src/places/details.ts` (`source`). Las de
los candidatos, en las tablas de abajo. Ningún dato sale de Google Maps. Las coordenadas son de OpenStreetMap (ODbL).

## 1. Resumen

- La guía tenía **225 lugares**, pero la mitad estaba en cinco barrios: Palermo (46), Recoleta (19), San Telmo (18),
  San Nicolás (12) y Monserrat/Balvanera (10 cada uno).
- **15 de los 48 barrios no tenían ningún lugar**. Todos están en el sur, el oeste o el norte de la Ciudad:
  Constitución, Nueva Pompeya, Parque Chacabuco, Parque Chas, Agronomía, Villa del Parque, Villa General Mitre,
  Villa Santa Rita, Villa Real, Versalles, Villa Luro, Vélez Sarsfield, Villa Lugano, Villa Soldati y Villa Pueyrredón.
- La agenda (`content/curated-events.json`, 145 actividades) tiene la misma concentración: San Nicolás (32), Palermo
  (42) y Recoleta (15) suman el 60 %.
- Por tipo, los huecos más grandes eran el **teatro independiente y comunitario** (solo había salas de stand-up y
  recitales), las **cocinas de colectividades** (solo el Barrio Chino), los **bodegones de club de barrio**, la
  **memoria y la historia reciente**, la **astronomía** y los **paseos insólitos** (barrios con algo único).
- **Se sumaron 13 lugares verificados** en 12 barrios fuera del circuito: 2 de esos barrios (Parque Chas y Villa Pueyrredón) estaban en cero. También
  se sumaron **8 páginas de barrio nuevas** (/barrios/…). La guía queda en 238 lugares.
- **Segunda tanda (mismo día, pedido del dueño: "todavía veo pocos planes en el oeste y el sur")**: 10 lugares más
  y 4 páginas de barrio. La guía queda en **248 lugares** y los barrios en cero bajan de 15 a **5** (ver sección 3b).
- **Tercera tanda (mismo día: "sí, seguí")**: 4 lugares más y la página de Parque Chas. La guía queda en **252
  lugares** y solo **2 barrios** siguen en cero: Villa Lugano y Vélez Sarsfield (ver sección 3c).

## 2. Matriz barrio × tipo (antes y después)

Cantidad de lugares por barrio. "Antes" es el 05/12 a la mañana y "después", con esta tanda.

| Zona | Barrio | Antes | Después | Qué hay / qué se sumó |
| --- | --- | ---: | ---: | --- |
| Oeste | Almagro | 4 | 6 | Sumados: El Banderín (bar notable), Timbre 4 (teatro) |
| Oeste | Boedo | 3 | 3 | Esquina Homero Manzi, Café Margot, Re-Saltar |
| Oeste | Caballito | 9 | 10 | Sumado: Observatorio de Amigos de la Astronomía |
| Oeste | Flores | 1 | 2 | Sumado: Barrio Coreano |
| Oeste | Floresta | 1 | 1 | La Cocina de Batata's |
| Oeste | Parque Chas | **0** | 1 | Sumado: el barrio laberinto |
| Oeste | La Paternal | 1 | 2 | Sumado: La Casa de D10S |
| Oeste | Liniers | 1 | 2 | Sumado: Barrio boliviano |
| Oeste | Mataderos | 3 | 4 | Sumado: Museo Criollo de los Corrales |
| Oeste | Villa Devoto | 2 | 2 | Plaza Arenales, Café Berlín |
| Oeste | Monte Castro, Parque Avellaneda, Villa Riachuelo | 1 c/u | 1 c/u | Una pizzería, un parque, el kartódromo |
| Oeste | Parque Chacabuco, Agronomía, Villa del Parque, Villa General Mitre, Villa Santa Rita, Villa Real, Versalles, Villa Luro, Vélez Sarsfield, Villa Lugano, Villa Soldati | **0** | **0** | Ver candidatos (sección 4) |
| Sur | La Boca | 10 | 11 | Sumado: Galpón de Catalinas Sur (teatro comunitario) |
| Sur | Barracas | 4 | 4 | Pasaje Lanín, Los Laureles, El Puentecito, El Piave |
| Sur | Parque Patricios | 1 | 1 | El Globito |
| Sur | Constitución, Nueva Pompeya | **0** | **0** | Ver candidatos |
| Norte | Núñez | 3 | 4 | Sumado: Museo Sitio de Memoria ESMA |
| Norte | Saavedra | 1 | 2 | Sumado: Parque Sarmiento |
| Norte | Villa Urquiza | 3 | 4 | Sumado: Centro Cultural 25 de Mayo |
| Norte | Villa Pueyrredón | **0** | 1 | Sumado: Bodegón 17 de Agosto |
| Norte | Coghlan, Villa Ortúzar | 1 c/u | 1 c/u | El Tábano, La Mezzetta |

Tipos con pocos lugares: peñas (4), terrazas (4), stand-up (3), boliches (2) y clases (1). La regla de
`docs/AGENTES.md` dice que un tipo con 5 lugares tiene lista propia: **a peñas y terrazas les falta un lugar
cada una**.

## 3. Qué se sumó (verificado el 05/12/2026)

| Lugar | Barrio | Tipo | Por qué vale | Fuente |
| --- | --- | --- | --- | --- |
| La Casa de D10S | La Paternal | Museo | La primera casa de Maradona, con más de 3000 objetos originales, a metros de la cancha de Argentinos | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/la-casa-de-d1os) |
| Museo Sitio de Memoria ESMA | Núñez | Museo | Patrimonio Mundial de la UNESCO desde 2023; la visita más importante sobre la historia reciente | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-sitio-de-memoria-esma), [Argentina.gob.ar](https://www.argentina.gob.ar/noticias/el-museo-sitio-de-memoria-esma-fue-reconocido-como-patrimonio-mundial-de-la-unesco) |
| Observatorio de Amigos de la Astronomía | Caballito | Experiencia | Mirar la Luna y los planetas por telescopio las noches despejadas de viernes y sábado | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/asociacion-amigos-de-la-astronomia) |
| Parque Chas, el barrio laberinto | Parque Chas | Paseo (gratis) | El único barrio de calles en círculo; leyenda de Dolina | [Turismo BA](https://turismo.buenosaires.gob.ar/es/atractivo/parque-chas) |
| Barrio Coreano | Flores | Paseo (gratis) | Cocina coreana real sobre Carabobo; circuito oficial de la Ciudad | [Turismo BA](https://turismo.buenosaires.gob.ar/es/turismo-en-barrios/barrio-coreano-circuito-2) |
| Barrio boliviano de Liniers | Liniers | Paseo (gratis) | Mercado andino a cielo abierto sobre José León Suárez | [Turismo BA](https://turismo.buenosaires.gob.ar/en/atractivo/900am-latin-america-liniers) |
| Galpón de Catalinas Sur | La Boca | Cultura | Teatro comunitario con vecinos en escena, títeres y orquesta | [Tiempo Argentino](https://www.tiempoar.com.ar/ta_article/40-anos-del-grupo-de-teatro-catalinas-sur-el-arte-es-un-derecho-y-la-construccion-es-colectiva/) |
| Museo Criollo de los Corrales | Mataderos | Museo | Tradición gaucha, junto a la Feria de Mataderos | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-criollo-de-los-corrales), [iProfesional 31/07/2026](https://www.iprofesional.com/actualidad/440906-un-viaje-al-pasado-asi-renuevan-este-lugar-historico-de-un-iconico-barrio-porteno) |
| Timbre 4 | Almagro (límite con Boedo) | Cultura | Una de las grandes salas del teatro independiente | [La Nación 15/03/2026](https://www.lanacion.com.ar/espectaculos/teatro/el-arranque-del-ano-mas-duro-de-nuestra-historia-timbre-4-una-de-las-grandes-usinas-de-la-escena-nid15032026/) |
| El Banderín | Almagro | Bar notable | Bar de 1923 con cientos de banderines de clubes de todo el mundo | [La Nación 29/12/2025](https://www.lanacion.com.ar/sabado/un-bar-museo-del-futbol-han-venido-con-un-martillo-para-clavar-sus-banderines-en-la-pared-nid26122025) |
| Centro Cultural 25 de Mayo | Villa Urquiza | Cultura | Cine teatro de barrio recuperado por la Ciudad: teatro, música, cine y milonga | [Ciudad de Buenos Aires](https://buenosaires.gob.ar/gcaba_historico/cultura/centro-cultural-25-de-mayo) |
| Parque Sarmiento | Saavedra | Parque | El gran polideportivo del norte: atletismo, bicisenda y pileta | [Ciudad, Deportes](https://buenosaires.gob.ar/jefaturadegabinete/deportes/parque-sarmiento) |
| Bodegón 17 de Agosto | Villa Pueyrredón | Bodegón | La tendencia 2026: el bodegón dentro del club de barrio, sin ser socio | [iProfesional 16/03/2026](https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires), [iProfesional 27/08/2026](https://www.iprofesional.com/negocios/463167-el-boom-de-los-bodegones-dispara-un-nuevo-circuito-gastronomico-en-la-ciudad) |

Nueve tienen foto real de Wikimedia Commons, revisada a mano (CC BY-SA, con crédito). Cuatro van con la placa de marca
(`photo: false`) porque no hay foto libre del lugar: La Casa de D10S, el barrio boliviano, Timbre 4 y el Bodegón 17 de
Agosto.

Páginas de barrio nuevas (`BARRIO_INTROS`): Almagro, Boedo, Mataderos, Barracas, Villa Urquiza, Núñez, Villa Crespo y
Flores. Cada una arma su ItemList y sus preguntas frecuentes, y entra sola en el sitemap y en llms.txt.

## 3b. Segunda tanda: más oeste y sur (verificada el 05/12/2026)

| Lugar | Barrio | Tipo | Por qué vale | Fuente |
| --- | --- | --- | --- | --- |
| Parque de la Ciudad | Villa Soldati (0 → 1) | Parque (gratis) | Parque enorme con entrada libre y los parques de verano e invierno de la Ciudad | [Ciudad de Buenos Aires](https://buenosaires.gob.ar/el-parque) |
| Parque Chacabuco | Parque Chacabuco (0 → 1) | Parque (gratis) | Pileta pública, pista, anfiteatro y centro cultural | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/parque-chacabuco) |
| Parque de los Patricios | Parque Patricios (1 → 2) | Parque (gratis) | El parque de Thays sobre los antiguos corrales | [Turismo BA](https://turismo.buenosaires.gob.ar/es/atractivo/parque-patricios) |
| Circuito Cultural Barracas | Barracas (4 → 5) | Cultura | Teatro comunitario: El casamiento de Anita y Mirko, una obra que es una fiesta | [La Nación 06/10/2024](https://www.lanacion.com.ar/espectaculos/teatro/el-casamiento-de-anita-y-mirko-la-obra-de-los-vecinos-de-barracas-que-se-convirtio-en-un-inusual-nid06102024/) |
| Lacadé, el bodegón de Racing | Villa del Parque (0 → 1) | Bodegón | Bodegón de club abierto en 2026 | [Info Gastronómica 06/2026](https://www.infogastronomica.com.ar/en-villa-del-parque-el-nuevo-bodegon-de-la-sede-social-de-racing-sorrentinos-academicos-y-reservas-agotadas/), [iProfesional 27/08/2026](https://www.iprofesional.com/negocios/463167-el-boom-de-los-bodegones-dispara-un-nuevo-circuito-gastronomico-en-la-ciudad) |
| El Bodegón de Villa Luro | Villa Luro (0 → 1) | Bodegón | El clásico de guisos sobre Rivadavia | [Canal 26 26/11/2025](https://www.canal26.com/turismo/2025/11/26/la-joyita-oculta-de-villa-luro-el-bodegon-con-platos-abundantes-y-precios-que-no-duelen/) |
| El Tokio | Villa Santa Rita (0 → 1) | Café y bar | Bar de 1930 con toldo histórico, reabierto en 2025 | [Canal 26 05/08/2026](https://www.canal26.com/turismo/2026/08/05/el-tokio-el-bar-casi-centenario-de-villa-santa-rita-que-conserva-su-toldo-historico-y-es-considerado-un-santuario-porteno/) |
| Versalles, el barrio de Esperando la carroza | Versalles (0 → 1) | Paseo (gratis) | La casa de Mamá Cora y el Paseo Versalles | [Time Out](https://www.timeout.com/es/buenos-aires/que-hacer-en-versalles-roncesvalles-acacia-negra-sandro-helados-glorieta-de-versalles) |
| Nueva Pompeya, el barrio del tango | Nueva Pompeya (0 → 1) | Paseo (gratis) | El santuario neogótico y el Puente Alsina | [Turismo BA](https://turismo.buenosaires.gob.ar/es/atractivo/nueva-pompeya) |
| Barrio Rawson, el rincón de Cortázar | Agronomía (0 → 1) | Paseo (gratis) | Casitas de los años treinta donde vivió Cortázar | [Canal 26 25/05/2026](https://www.canal26.com/turismo/2026/05/25/el-barrio-secreto-de-buenos-aires-donde-vivio-julio-cortazar-casitas-inglesas-gatos-guardianes-y-un-encanto-unico/) |

Todos tienen foto real de Commons, revisada a mano, salvo El Bodegón de Villa Luro (placa de marca). Páginas de barrio
nuevas: Parque Patricios, Liniers, La Paternal y Saavedra. La introducción de Barracas suma el Circuito Cultural.

## 3c. Tercera tanda: los barrios que quedaban en cero (verificada el 05/12/2026)

| Lugar | Barrio | Tipo | Por qué vale | Fuente |
| --- | --- | --- | --- | --- |
| Museo del Automóvil | Villa Real (0 → 1) | Museo | Autos de época y coches de Fangio y Gálvez | [Turismo BA](https://turismo.buenosaires.gob.ar/es/otros-establecimientos/museo-del-autom%C3%B3vil) |
| Gino | Villa General Mitre (0 → 1) | Pizzería | La torta de ricota más famosa de la ciudad, desde 1943; Sitio de Interés Cultural | [Canal 26 21/12/2025](https://www.canal26.com/general/2025/12/21/su-receta-es-un-misterio-cuanto-cuesta-la-torta-de-ricota-de-gino-la-mejor-de-toda-caba/) |
| Estación y Plaza Constitución | Constitución (0 → 1) | Paseo (gratis) | El hall monumental de la gran estación del sur | [Turismo BA](https://turismo.buenosaires.gob.ar/es/atractivo/constitucion) |
| El Faro | Parque Chas (1 → 2) | Bodegón | Almacén de 1931, Bar Notable desde 2010, con ciclo de tango desde 2007 | [Canal 26 01/12/2026](https://www.canal26.com/turismo/2026/12/01/nacio-como-almacen-en-1931-funcionaba-las-24-horas-y-en-2007-recupero-su-esplendor-hoy-es-un-bodegon-de-caba-con-milanesas-gigantes-y-tango-en-vivo/) |

**Siguen en cero (2):** Villa Lugano y Vélez Sarsfield. Para Lugano, la Ciudad tiene una página del Parque Natural Lago
Lugano, pero hoy no se puede leer (da error 403) y ningún medio confirma visitas abiertas. Para Vélez Sarsfield solo
aparecen plazas de barrio renovadas; el club Vélez y su estadio quedan en Liniers. Cuando haya una fuente, se suman.

## 3d. Cuarta tanda: bares y restaurantes por barrio (verificada el 05/12/2026)

Antes de esta tanda había coctelerías solo en Palermo, Retiro, Recoleta y Belgrano, 5 restaurantes en total, y 13 barrios de la Ciudad sin ningún bar, café ni restaurante. Se sumaron 12 lugares (252 → 264), cada uno con fuente:

| Lugar | Barrio | Tipo | Fuente |
|---|---|---|---|
| Bar 878 (bar sin cartel) | Villa Crespo | Coctelería | World's 50 Best Discovery |
| Doppelgänger | San Telmo | Coctelería | Turismo de la Ciudad |
| La Fuerza (vermutería) | Chacarita | Coctelería | El Cronista |
| Uptown & The Bronx (entrada por un vagón de subte) | Palermo | Coctelería | World's 50 Best Discovery |
| Anchoíta | Chacarita | Restaurante | Guía Michelin |
| Trescha (una estrella Michelin) | Villa Crespo | Restaurante | Guía Michelin |
| Anafe (Bib Gourmand) | Colegiales | Restaurante | Guía Michelin |
| Una Canción Coreana | Flores | Restaurante | Turismo de la Ciudad |
| Café de García | Villa Devoto | Bar notable | Turismo de la Ciudad |
| Raíces | Saavedra | Bodegón | Mercado |
| Bodegón del Club Chacabuco | Parque Chacabuco | Bodegón | El Cronista |
| El Buzón | Nueva Pompeya | Café y bar | Turismo de la Ciudad |

Páginas de barrio nuevas: Chacarita, Colegiales, Villa Devoto, Parque Chacabuco y Nueva Pompeya.

Barrios que todavía no tienen gastronomía: Agronomía, Constitución, La Paternal, Parque Avellaneda, Versalles, Villa Real, Villa Riachuelo y Villa Soldati. Hay candidatos sin verificar del todo: Viejo Mundo en La Paternal (Warnes y Raulies, el nombre varía según la fuente), Bar Alemán en Villa Devoto y Mondongo & Coliflor en Parque Chacabuco.

## 4. Candidatos priorizados (falta verificarlos o les falta un dato)

Prioridad A: suman un barrio que hoy está en cero o completan una lista. B: suman valor en un barrio con poca oferta.
C: hay que seguirlos, pero hoy no se pueden publicar.

| Prio | Lugar o plan | Barrio | Qué falta | Fuente inicial |
| --- | --- | --- | --- | --- |
| ✓ | Lacadé, el bodegón de Racing en su sede (sumado en la tanda 2) | Villa del Parque | — | [iProfesional 27/08/2026](https://www.iprofesional.com/negocios/463167-el-boom-de-los-bodegones-dispara-un-nuevo-circuito-gastronomico-en-la-ciudad) |
| A | Comedor GEVP (Gimnasia y Esgrima de Villa del Parque) | Villa del Parque (0) | Dirección y confirmar que sigue abierto | Ídem; [La Nación 2022](https://www.lanacion.com.ar/sociedad/gimnasia-y-esgrima-de-villa-del-parque-el-club-que-cumple-100-anos-y-sorprende-con-un-comedor-que-le-nid28032022/) |
| A | Bodegón del Club Sahores | Villa del Parque (0) | Una fuente de 2026 (la última es de 09/2025) | [Canal 26](https://www.canal26.com/general/2025/09/10/el-bodegon-de-villa-del-parque-con-un-sinfin-de-platos-abundantes-por-menos-de-20000/) |
| ✓/B | El Bodegón de Villa Luro (sumado en la tanda 2); Puchero, en Rivadavia 10300, falta confirmar (una nota de 2026 nombra otra cantina en esa dirección) | Villa Luro | — | [El Cronista](https://www.cronista.com/clase/gourmet/la-guia-definitiva-de-los-bodegones-en-caba-para-este-fin-de-semana-abundante-rico-y-a-buen-precio) |
| A | Sótanos del Seminario de Villa Devoto (visita guiada) | Villa Devoto | Confirmar visitas en 2026 (la nota es de 10/2025) | [C5N](https://www.c5n.com/sociedad/estos-son-los-9-destinos-mas-escondidos-caba-y-que-se-pueden-visitar-cualquier-momento-del-ano-n217918) |
| B | El Buzón, bar tanguero (el barrio ya tiene su paseo) | Nueva Pompeya | Confirmar que sigue abierto | [Turismo BA](https://turismo.buenosaires.gob.ar/es/gastronomico/el-buzón) |
| A | Una peña más (Zorra Bar, La Homero Manzi, Batacazo Cultural en Almagro) para abrir la lista de peñas | Almagro | Confirmar que hacen peña hoy | [Ciudad, Noche de las Peñas](https://www.buenosaires.gob.ar/cultura/nochedelaspenas) |
| B | Club Chacabuco (bodegón) | Flores | Dirección | [iProfesional 27/08/2026](https://www.iprofesional.com/negocios/463167-el-boom-de-los-bodegones-dispara-un-nuevo-circuito-gastronomico-en-la-ciudad) |
| B | Club Saber (bodegón) | Parque Chas | Dirección | [iProfesional 16/03/2026](https://www.iprofesional.com/negocios/450325-bodegon-y-milanesas-gigantes-nueva-apuesta-de-clubes-barrio-buenos-aires) |
| B | Club El Progreso (bodegón) | Barracas | Dirección | Ídem |
| B | Los Bohemios (Club Atlanta) | Villa Crespo | Dirección | Ídem |
| B | Restaurantes coreanos (Una Canción Coreana, Na Num) | Flores | Fuente de 2026 de cada uno | [iProfesional](https://www.iprofesional.com/guia/362347-furor-por-cocina-coreana-que-platos-pedir-y-en-que-restaurantes) |
| B | Palacio Ducó (estadio de Huracán) | Parque Patricios | Las visitas son ocasionales: sirve para la agenda | [Turismo BA](https://turismo.buenosaires.gob.ar/en/atractivo/iconic-stadiums-1-el-palacio-duc%C3%B3) |
| B | Club Glorias Argentinas (milonga de barrio) | Mataderos | La fuente es de 2013 | [The Real Argentina](https://therealargentina.com/en/?p=4986) |
| C | Torre Espacial del Parque de la Ciudad | Villa Soldati (0) | Cerrada desde 2003; obra de ascensores adjudicada en 2026, sin fecha de apertura | [iProfesional 09/07/2026](https://www.iprofesional.com/negocios/458188-torre-espacial-adjudican-obra-millonaria-para-reabrir-el-mirador-mas-alto-de-la-argentina) |
| C | Predio de la Facultad de Agronomía | Agronomía (0) | Abre al público el segundo fin de semana de cada mes con la feria: va a la agenda, no como lugar fijo | [UBA](https://www.uba.ar/ubanoticias/noticias/1328) |

Para la agenda (`curador-agenda`), con fecha propia:
- Feria del Productor al Consumidor de Agronomía (segundo fin de semana de cada mes).
- Visita guiada "La Paternal maradoniana" de la Ciudad ([Turismo BA](https://turismo.buenosaires.gob.ar/es/article/visita-guiada-la-paternal-maradoniana)).
- Korean Street Food Market sobre Carabobo, cuando haya fecha.
- La Noche de las Peñas y República Folklore (Parque de la Ciudad) en su próxima edición.
- Semana de los Bodegones Porteños (agosto).
- Observación especial de la Asociación Amigos de la Astronomía en eclipses y lluvias de estrellas.

## 5. Ideas de listas y guías (SEO, GEO y AEO)

Cada una responde una pregunta que la gente busca y que las IA contestan con una lista. Siguen `geo-aeo-architect`:
H2 en forma de pregunta, respuesta directa de 40 a 60 palabras, tabla sin precios ni horarios y fecha de verificación.

1. **Bodegones de club de barrio en Buenos Aires.** Es la tendencia gastronómica de 2026 y casi ningún medio tiene la
   lista completa. Ya hay 4 en la guía (El Globito, Club Eros, El Tábano y Bodegón 17 de Agosto); con los 6 candidatos
   de arriba llega a 10. Búsquedas: "bodegón de club", "comer en club de barrio".
2. **Cocinas de colectividades: viajar sin salir de la Ciudad.** Barrio Chino, Barrio Coreano, barrio boliviano de
   Liniers y, a investigar, cocina armenia en Palermo y judía en Once y Villa Crespo. Pregunta típica de una IA:
   "dónde comer comida coreana auténtica en Buenos Aires".
3. **Planes insólitos en Buenos Aires.** Parque Chas, el observatorio, La Casa de D10S, el bar de los banderines, los
   sótanos de Devoto y el Teatro Ciego. Es un buen formato para compartir en redes.
4. **Teatro independiente y comunitario.** Timbre 4, Catalinas Sur, el Centro Cultural 25 de Mayo, Matienzo y Konex.
   Con 5 salas de teatro conviene crear el tipo `Teatro` (hoy van como `Cultura`) y armarle su lista.
5. **Qué hacer en el oeste porteño** (y lo mismo para el sur). Es una página por zona que enlaza a las páginas de
   barrio nuevas. Le gana a "qué hacer en Buenos Aires", donde la competencia es enorme.
6. **Planes gratis fuera de Palermo.** Parque Chas, los barrios coreano y boliviano, la Feria de Mataderos, Parque
   Avellaneda y el Parque de la Memoria. Solo entran espacios públicos.
7. **Ruta maradoniana.** La Casa de D10S, el estadio Diego Armando Maradona y la Bombonera, con la visita guiada de
   la Ciudad. Tiene búsquedas fuertes en Argentina y del exterior todo el año.

## 6. Plan de ejecución

| Paso | Qué | Quién | Cuándo |
| --- | --- | --- | --- |
| 1 | 13 lugares y 8 páginas de barrio (hecho) | Claude | 05/12/2026 |
| 2 | Verificar los candidatos A y sumarlos con `hagamos-lugares`: deja a Villa del Parque, Villa Luro y Nueva Pompeya con al menos un lugar | Rutina de mejora diaria | Próximos 7 días |
| 3 | Sumar una peña verificada y abrir la lista `/lugares/tipo/penas` | Rutina diaria | Con el paso 2 |
| 4 | Pasar las fechas de la sección 4 a la agenda | `curador-agenda` | Esta semana |
| 5 | Guía "Bodegones de club de barrio" (idea 1) en el blog | `analista-seo-geo` + blog | Cuando haya 8 o más bodegones de club verificados |
| 6 | Crear el tipo `Teatro` y su lista; guía de teatro independiente | Claude | Cuando haya 5 salas |
| 7 | Página "Qué hacer en el oeste" y en el sur | Claude | Después del paso 2 |
| 8 | Seguir la Torre Espacial (C): sumarla el día que abra | Rutina diaria | Revisar una vez por mes |

Los lugares volátiles (bodegones, bares, experiencias) se re-verifican a los 45 días (`PLACE_VERIFY_DAYS`). La
rutina de revisión rotativa ya los toma.
