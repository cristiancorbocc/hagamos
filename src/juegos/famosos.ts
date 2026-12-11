/**
 * Los famosos de "Famoso por barrio" (lista de 150 aprobada por el dueño el 08/12/2026; 3 salieron en el doble chequeo).
 * Detalle, fuentes y criterio: context/famosos-150.md. Fecha y lugar de nacimiento cruzados en Wikidata y en las
 * Wikipedia en español, inglés y portugués (08/12/2026): si dos fuentes no coinciden, el famoso no entra. El día
 * no se pregunta nunca. Barrio: fuentesBarrio 2 = lo dicen al menos dos ediciones de Wikipedia sin que ninguna lo
 * contradiga; 1 = una sola fuente. Si se contradicen, sin barrio (y no entra en las rondas de barrio).
 * 11/12/2026: 21 barrios más con Wikipedia o prensa (Clarín, La Nación, Perfil, El Gráfico…), para que "¿Quién soy?"
 * arranque siempre con el barrio (dueño). Casa actual no cuenta: solo nacimiento, crianza o vida notable.
 */
export type Categoria = 'musica' | 'actuacion' | 'deporte' | 'cultura';
export type Vinculo = 'nacio' | 'se-crio' | 'vivio';

export interface Famoso {
  id: string;
  nombre: string;
  disciplina: string;
  categoria: Categoria;
  /** AAAA-MM-DD. */
  nacio: string;
  wikidata: string;
  barrio?: string;
  /** Zona conocida dentro del barrio (Abasto, Once). */
  zona?: string;
  vinculo?: Vinculo;
  /** 2 = al menos dos ediciones de Wikipedia coinciden; 1 = una sola fuente (Wikipedia o Wikidata). */
  fuentesBarrio?: 1 | 2;
}

export const FUENTES_REVISADAS = '08/12/2026';

/**
 * Fuera a propósito, con el criterio 5 de context/famosos-150.md (causas judiciales resonantes: "el juego une la mesa,
 * no la divide"). Un test falla si alguno vuelve a entrar. Héctor Veira: condena firme por abuso sexual de un chico
 * de 13 años (auditoría total JUE-01, 09/12/2026). Moria Casán y Gerardo Sofovich se quedan por decisión del dueño
 * (09/12/2026); un test lo cuida.
 */
export const EXCLUIDOS: readonly string[] = ['hector-veira'];

export const FAMOSOS: readonly Famoso[] = [
  { id: "gustavo-cerati", nombre: "Gustavo Cerati", disciplina: "músico, Soda Stereo", categoria: 'musica', nacio: '1959-08-11', wikidata: 'Q533284', barrio: "Villa Ortúzar", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "charly-garcia", nombre: "Charly García", disciplina: "músico", categoria: 'musica', nacio: '1951-10-23', wikidata: 'Q467940', barrio: "Caballito", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "luis-alberto-spinetta", nombre: "Luis Alberto Spinetta", disciplina: "músico", categoria: 'musica', nacio: '1950-01-23', wikidata: 'Q957627', barrio: "Núñez", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "andres-calamaro", nombre: "Andrés Calamaro", disciplina: "músico", categoria: 'musica', nacio: '1961-08-22', wikidata: 'Q523995' },
  { id: "pappo", nombre: "Pappo", disciplina: "guitarrista", categoria: 'musica', nacio: '1950-03-10', wikidata: 'Q2577277' },
  { id: "vicentico", nombre: "Vicentico", disciplina: "cantante, Los Fabulosos Cadillacs", categoria: 'musica', nacio: '1964-07-24', wikidata: 'Q2474993' },
  { id: "pedro-aznar", nombre: "Pedro Aznar", disciplina: "músico", categoria: 'musica', nacio: '1959-07-23', wikidata: 'Q2734092', barrio: "Liniers", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "sandro", nombre: "Sandro", disciplina: "cantante", categoria: 'musica', nacio: '1945-08-19', wikidata: 'Q2175443' },
  { id: "gilda", nombre: "Gilda", disciplina: "cantante de cumbia", categoria: 'musica', nacio: '1961-10-11', wikidata: 'Q447621', barrio: "Villa Devoto", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "diego-torres", nombre: "Diego Torres", disciplina: "cantante", categoria: 'musica', nacio: '1971-03-09', wikidata: 'Q704160' },
  { id: "valeria-lynch", nombre: "Valeria Lynch", disciplina: "cantante", categoria: 'musica', nacio: '1952-01-07', wikidata: 'Q521321', barrio: "Parque Chas", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "duki", nombre: "Duki", disciplina: "cantante de trap", categoria: 'musica', nacio: '1996-06-24', wikidata: 'Q62024032', barrio: "Almagro", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "wos", nombre: "Wos", disciplina: "rapero", categoria: 'musica', nacio: '1998-01-23', wikidata: 'Q59598640', barrio: "Chacarita", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "trueno", nombre: "Trueno", disciplina: "rapero", categoria: 'musica', nacio: '2002-03-25', wikidata: 'Q98273264', barrio: "La Boca", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "tini", nombre: "Tini", disciplina: "cantante", categoria: 'musica', nacio: '1997-03-21', wikidata: 'Q2699591' },
  { id: "lali", nombre: "Lali", disciplina: "cantante y actriz", categoria: 'musica', nacio: '1991-10-10', wikidata: 'Q466762', barrio: "Parque Patricios", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "anibal-troilo", nombre: "Aníbal Troilo", disciplina: "bandoneonista de tango", categoria: 'musica', nacio: '1914-07-11', wikidata: 'Q381843', barrio: "Balvanera", zona: "Abasto", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "osvaldo-pugliese", nombre: "Osvaldo Pugliese", disciplina: "músico de tango", categoria: 'musica', nacio: '1905-12-02', wikidata: 'Q380673', barrio: "Villa Crespo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "mariano-mores", nombre: "Mariano Mores", disciplina: "compositor de tango", categoria: 'musica', nacio: '1918-02-18', wikidata: 'Q2590062', barrio: "San Telmo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "enrique-santos-discepolo", nombre: "Enrique Santos Discépolo", disciplina: "compositor de tango", categoria: 'musica', nacio: '1901-03-27', wikidata: 'Q765871', barrio: "Balvanera", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "cacho-castana", nombre: "Cacho Castaña", disciplina: "cantante", categoria: 'musica', nacio: '1942-06-11', wikidata: 'Q5015998', barrio: "Flores", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "martha-argerich", nombre: "Martha Argerich", disciplina: "pianista", categoria: 'musica', nacio: '1941-06-05', wikidata: 'Q156810' },
  { id: "fabiana-cantilo", nombre: "Fabiana Cantilo", disciplina: "cantante de rock", categoria: 'musica', nacio: '1959-03-03', wikidata: 'Q5427705' },
  { id: "nito-mestre", nombre: "Nito Mestre", disciplina: "músico, Sui Generis", categoria: 'musica', nacio: '1952-08-03', wikidata: 'Q5816546' },
  { id: "david-lebon", nombre: "David Lebón", disciplina: "músico de rock", categoria: 'musica', nacio: '1952-10-05', wikidata: 'Q1175145' },
  { id: "alejandro-lerner", nombre: "Alejandro Lerner", disciplina: "cantautor", categoria: 'musica', nacio: '1957-06-08', wikidata: 'Q2072681' },
  { id: "sandra-mihanovich", nombre: "Sandra Mihanovich", disciplina: "cantante", categoria: 'musica', nacio: '1957-04-24', wikidata: 'Q3445726', barrio: "Recoleta", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "susana-rinaldi", nombre: "Susana Rinaldi", disciplina: "cantante de tango", categoria: 'musica', nacio: '1935-12-25', wikidata: 'Q3049517', barrio: "Caballito", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "juan-d-arienzo", nombre: "Juan D'Arienzo", disciplina: "director de orquesta de tango", categoria: 'musica', nacio: '1900-12-14', wikidata: 'Q512104', barrio: "Monserrat", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "emmanuel-horvilleur", nombre: "Emmanuel Horvilleur", disciplina: "músico", categoria: 'musica', nacio: '1975-01-02', wikidata: 'Q5831537', barrio: "Palermo", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "celeste-carballo", nombre: "Celeste Carballo", disciplina: "cantante de rock", categoria: 'musica', nacio: '1956-09-21', wikidata: 'Q5760112', barrio: "Villa Devoto", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "victor-heredia", nombre: "Víctor Heredia", disciplina: "cantautor", categoria: 'musica', nacio: '1947-01-24', wikidata: 'Q513668', barrio: "Monserrat", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "luis-aguile", nombre: "Luis Aguilé", disciplina: "cantante", categoria: 'musica', nacio: '1936-02-24', wikidata: 'Q2187957' },
  { id: "alberto-castillo", nombre: "Alberto Castillo", disciplina: "cantor de tango", categoria: 'musica', nacio: '1914-12-07', wikidata: 'Q441365', barrio: "Parque Avellaneda", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "ciro-martinez", nombre: "Ciro Martínez", disciplina: "músico, Los Piojos", categoria: 'musica', nacio: '1968-01-11', wikidata: 'Q4760174', barrio: "Villa del Parque", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "juanse", nombre: "Juanse", disciplina: "músico, Ratones Paranoicos", categoria: 'musica', nacio: '1962-06-03', wikidata: 'Q5954056', barrio: "Villa Devoto", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "chano", nombre: "Chano", disciplina: "cantante, Tan Biónica", categoria: 'musica', nacio: '1981-09-23', wikidata: 'Q5764536', barrio: "Saavedra", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "charly-alberti", nombre: "Charly Alberti", disciplina: "baterista, Soda Stereo", categoria: 'musica', nacio: '1963-03-27', wikidata: 'Q5086366' },
  { id: "lalo-schifrin", nombre: "Lalo Schifrin", disciplina: "compositor de cine", categoria: 'musica', nacio: '1932-06-21', wikidata: 'Q247293' },
  { id: "emanuel-ortega", nombre: "Emanuel Ortega", disciplina: "cantante", categoria: 'musica', nacio: '1977-10-18', wikidata: 'Q8775259' },
  { id: "paco-amoroso", nombre: "Paco Amoroso", disciplina: "músico", categoria: 'musica', nacio: '1993-08-17', wikidata: 'Q130739234' },
  { id: "dillom", nombre: "Dillom", disciplina: "rapero", categoria: 'musica', nacio: '2000-12-05', wikidata: 'Q111082008', barrio: "Balvanera", zona: "Once", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "ricardo-darin", nombre: "Ricardo Darín", disciplina: "actor", categoria: 'actuacion', nacio: '1957-01-16', wikidata: 'Q463860', barrio: "Balvanera", zona: "Once", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "guillermo-francella", nombre: "Guillermo Francella", disciplina: "actor y humorista", categoria: 'actuacion', nacio: '1955-02-14', wikidata: 'Q3277882', barrio: "Villa del Parque", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "susana-gimenez", nombre: "Susana Giménez", disciplina: "conductora y actriz", categoria: 'actuacion', nacio: '1944-01-29', wikidata: 'Q5273120', barrio: "Palermo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "norma-aleandro", nombre: "Norma Aleandro", disciplina: "actriz", categoria: 'actuacion', nacio: '1936-05-02', wikidata: 'Q240136' },
  { id: "cecilia-roth", nombre: "Cecilia Roth", disciplina: "actriz", categoria: 'actuacion', nacio: '1956-08-08', wikidata: 'Q234788', barrio: "Belgrano", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "julio-chavez", nombre: "Julio Chávez", disciplina: "actor", categoria: 'actuacion', nacio: '1956-07-14', wikidata: 'Q6309177', barrio: "Núñez", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "diego-peretti", nombre: "Diego Peretti", disciplina: "actor", categoria: 'actuacion', nacio: '1963-02-10', wikidata: 'Q5274770', barrio: "Constitución", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "leonardo-sbaraglia", nombre: "Leonardo Sbaraglia", disciplina: "actor", categoria: 'actuacion', nacio: '1970-06-30', wikidata: 'Q1189379' },
  { id: "luisana-lopilato", nombre: "Luisana Lopilato", disciplina: "actriz", categoria: 'actuacion', nacio: '1987-05-18', wikidata: 'Q234939' },
  { id: "china-suarez", nombre: "China Suárez", disciplina: "actriz", categoria: 'actuacion', nacio: '1992-03-09', wikidata: 'Q911745' },
  { id: "peter-lanzani", nombre: "Peter Lanzani", disciplina: "actor", categoria: 'actuacion', nacio: '1990-08-24', wikidata: 'Q2203927', barrio: "Belgrano", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "florencia-pena", nombre: "Florencia Peña", disciplina: "actriz y conductora", categoria: 'actuacion', nacio: '1974-11-07', wikidata: 'Q261049', barrio: "Palermo", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "griselda-siciliani", nombre: "Griselda Siciliani", disciplina: "actriz", categoria: 'actuacion', nacio: '1978-04-02', wikidata: 'Q2607248', barrio: "Villa Luro", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "moria-casan", nombre: "Moria Casán", disciplina: "actriz y vedette", categoria: 'actuacion', nacio: '1946-08-16', wikidata: 'Q6912134', barrio: "Belgrano", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "graciela-alfano", nombre: "Graciela Alfano", disciplina: "actriz y vedette", categoria: 'actuacion', nacio: '1952-12-14', wikidata: 'Q5591551' },
  { id: "soledad-silveyra", nombre: "Soledad Silveyra", disciplina: "actriz", categoria: 'actuacion', nacio: '1952-02-13', wikidata: 'Q7557537' },
  { id: "tita-merello", nombre: "Tita Merello", disciplina: "actriz y cantante", categoria: 'actuacion', nacio: '1904-10-11', wikidata: 'Q1209692', barrio: "San Telmo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "nini-marshall", nombre: "Niní Marshall", disciplina: "humorista y actriz", categoria: 'actuacion', nacio: '1903-06-01', wikidata: 'Q3326132', barrio: "Caballito", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "carlitos-bala", nombre: "Carlitos Balá", disciplina: "humorista", categoria: 'actuacion', nacio: '1925-08-13', wikidata: 'Q922213', barrio: "Chacarita", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "jorge-porcel", nombre: "Jorge Porcel", disciplina: "humorista", categoria: 'actuacion', nacio: '1936-09-07', wikidata: 'Q6278494', barrio: "Recoleta", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "enrique-pinti", nombre: "Enrique Pinti", disciplina: "actor y humorista", categoria: 'actuacion', nacio: '1939-10-07', wikidata: 'Q5379789' },
  { id: "gerardo-sofovich", nombre: "Gerardo Sofovich", disciplina: "productor y conductor", categoria: 'actuacion', nacio: '1937-03-18', wikidata: 'Q385123' },
  { id: "berenice-bejo", nombre: "Bérénice Bejo", disciplina: "actriz", categoria: 'actuacion', nacio: '1976-07-07', wikidata: 'Q28487' },
  { id: "mariano-martinez", nombre: "Mariano Martínez", disciplina: "actor", categoria: 'actuacion', nacio: '1978-12-05', wikidata: 'Q6762366', barrio: "La Boca", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "tato-bores", nombre: "Tato Bores", disciplina: "humorista", categoria: 'actuacion', nacio: '1925-04-27', wikidata: 'Q7688203' },
  { id: "pepe-biondi", nombre: "Pepe Biondi", disciplina: "humorista", categoria: 'actuacion', nacio: '1909-09-04', wikidata: 'Q631888', barrio: "Barracas", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "juan-carlos-calabro", nombre: "Juan Carlos Calabró", disciplina: "humorista", categoria: 'actuacion', nacio: '1934-02-03', wikidata: 'Q6299208', barrio: "Villa del Parque", vinculo: 'vivio', fuentesBarrio: 1 },
  { id: "daniel-rabinovich", nombre: "Daniel Rabinovich", disciplina: "humorista, Les Luthiers", categoria: 'actuacion', nacio: '1943-11-18', wikidata: 'Q8353654' },
  { id: "minguito", nombre: "Minguito", disciplina: "actor y humorista", categoria: 'actuacion', nacio: '1929-01-04', wikidata: 'Q6299167' },
  { id: "ricardo-fort", nombre: "Ricardo Fort", disciplina: "empresario y showman", categoria: 'actuacion', nacio: '1968-11-05', wikidata: 'Q7322642' },
  { id: "luciana-salazar", nombre: "Luciana Salazar", disciplina: "modelo y actriz", categoria: 'actuacion', nacio: '1980-11-07', wikidata: 'Q2411753', barrio: "Belgrano", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "arturo-puig", nombre: "Arturo Puig", disciplina: "actor", categoria: 'actuacion', nacio: '1944-11-17', wikidata: 'Q4801782' },
  { id: "gerardo-romano", nombre: "Gerardo Romano", disciplina: "actor", categoria: 'actuacion', nacio: '1946-07-06', wikidata: 'Q5550305' },
  { id: "florencia-bertotti", nombre: "Florencia Bertotti", disciplina: "actriz, Floricienta", categoria: 'actuacion', nacio: '1983-03-15', wikidata: 'Q526112' },
  { id: "romina-yan", nombre: "Romina Yan", disciplina: "actriz, Chiquititas", categoria: 'actuacion', nacio: '1974-09-05', wikidata: 'Q2539961' },
  { id: "celeste-cid", nombre: "Celeste Cid", disciplina: "actriz", categoria: 'actuacion', nacio: '1984-01-19', wikidata: 'Q750614', barrio: "San Cristóbal", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "araceli-gonzalez", nombre: "Araceli González", disciplina: "actriz", categoria: 'actuacion', nacio: '1967-06-19', wikidata: 'Q2675069', barrio: "Villa Lugano", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "paola-krum", nombre: "Paola Krum", disciplina: "actriz", categoria: 'actuacion', nacio: '1970-06-21', wikidata: 'Q7132094', barrio: "Palermo", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "gaston-pauls", nombre: "Gastón Pauls", disciplina: "actor", categoria: 'actuacion', nacio: '1972-01-17', wikidata: 'Q589361' },
  { id: "pablo-rago", nombre: "Pablo Rago", disciplina: "actor", categoria: 'actuacion', nacio: '1972-09-24', wikidata: 'Q3290318' },
  { id: "rodrigo-de-la-serna", nombre: "Rodrigo de la Serna", disciplina: "actor", categoria: 'actuacion', nacio: '1976-04-18', wikidata: 'Q1703481', barrio: "Belgrano", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "nicole-neumann", nombre: "Nicole Neumann", disciplina: "modelo y conductora", categoria: 'actuacion', nacio: '1980-10-31', wikidata: 'Q5814410', barrio: "Belgrano", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "dolores-fonzi", nombre: "Dolores Fonzi", disciplina: "actriz", categoria: 'actuacion', nacio: '1978-07-19', wikidata: 'Q929860' },
  { id: "julieta-diaz", nombre: "Julieta Díaz", disciplina: "actriz", categoria: 'actuacion', nacio: '1977-09-09', wikidata: 'Q586715', barrio: "Recoleta", zona: "Barrio Norte", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "emilia-attias", nombre: "Emilia Attias", disciplina: "actriz", categoria: 'actuacion', nacio: '1987-03-20', wikidata: 'Q129615' },
  { id: "luciano-castro", nombre: "Luciano Castro", disciplina: "actor", categoria: 'actuacion', nacio: '1975-03-16', wikidata: 'Q2617654', barrio: "Villa del Parque", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "andrea-del-boca", nombre: "Andrea del Boca", disciplina: "actriz", categoria: 'actuacion', nacio: '1965-10-18', wikidata: 'Q287873' },
  { id: "juana-viale", nombre: "Juana Viale", disciplina: "actriz y conductora", categoria: 'actuacion', nacio: '1982-04-15', wikidata: 'Q9016209' },
  { id: "angel-de-brito", nombre: "Ángel de Brito", disciplina: "periodista y conductor", categoria: 'actuacion', nacio: '1976-07-01', wikidata: 'Q6173582' },
  { id: "marcela-tinayre", nombre: "Marcela Tinayre", disciplina: "conductora", categoria: 'actuacion', nacio: '1950-10-31', wikidata: 'Q24175958' },
  { id: "jorge-guinzburg", nombre: "Jorge Guinzburg", disciplina: "humorista y conductor", categoria: 'actuacion', nacio: '1949-02-03', wikidata: 'Q6278086', barrio: "Flores", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "natalie-perez", nombre: "Natalie Pérez", disciplina: "actriz y cantante", categoria: 'actuacion', nacio: '1986-11-04', wikidata: 'Q3736371', barrio: "Villa Urquiza", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "pepe-soriano", nombre: "Pepe Soriano", disciplina: "actor", categoria: 'actuacion', nacio: '1929-09-25', wikidata: 'Q2291421', barrio: "Colegiales", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "alfredo-di-stefano", nombre: "Alfredo Di Stéfano", disciplina: "futbolista", categoria: 'deporte', nacio: '1926-07-04', wikidata: 'Q164546', barrio: "Barracas", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "diego-simeone", nombre: "Diego Simeone", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1970-04-28', wikidata: 'Q258115', barrio: "San Nicolás", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "javier-saviola", nombre: "Javier Saviola", disciplina: "futbolista", categoria: 'deporte', nacio: '1981-12-11', wikidata: 'Q186071', barrio: "Parque Chas", vinculo: 'se-crio', fuentesBarrio: 1 },
  { id: "angel-labruna", nombre: "Ángel Labruna", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1918-09-28', wikidata: 'Q251721', barrio: "Palermo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "carlos-bianchi", nombre: "Carlos Bianchi", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1949-04-26', wikidata: 'Q449873', barrio: "Villa Real", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "juan-pablo-sorin", nombre: "Juan Pablo Sorín", disciplina: "futbolista", categoria: 'deporte', nacio: '1976-05-05', wikidata: 'Q220746', barrio: "Palermo", vinculo: 'vivio', fuentesBarrio: 1 },
  { id: "alejandro-sabella", nombre: "Alejandro Sabella", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1954-11-05', wikidata: 'Q456000', barrio: "Palermo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "nicolas-otamendi", nombre: "Nicolás Otamendi", disciplina: "futbolista", categoria: 'deporte', nacio: '1988-02-12', wikidata: 'Q182063' },
  { id: "martin-karadagian", nombre: "Martín Karadagián", disciplina: "luchador, Titanes en el Ring", categoria: 'deporte', nacio: '1922-04-30', wikidata: 'Q5645998', barrio: "San Telmo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "gabriela-sabatini", nombre: "Gabriela Sabatini", disciplina: "tenista", categoria: 'deporte', nacio: '1970-05-16', wikidata: 'Q105868', barrio: "Villa Devoto", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "diego-schwartzman", nombre: "Diego Schwartzman", disciplina: "tenista", categoria: 'deporte', nacio: '1992-08-16', wikidata: 'Q5274812' },
  { id: "luis-scola", nombre: "Luis Scola", disciplina: "basquetbolista", categoria: 'deporte', nacio: '1980-04-30', wikidata: 'Q314071' },
  { id: "hugo-porta", nombre: "Hugo Porta", disciplina: "rugbier", categoria: 'deporte', nacio: '1951-09-11', wikidata: 'Q919397' },
  { id: "agustin-pichot", nombre: "Agustín Pichot", disciplina: "rugbier", categoria: 'deporte', nacio: '1974-08-22', wikidata: 'Q399410' },
  { id: "felipe-contepomi", nombre: "Felipe Contepomi", disciplina: "rugbier y DT de Los Pumas", categoria: 'deporte', nacio: '1977-08-20', wikidata: 'Q588193' },
  { id: "hugo-conte", nombre: "Hugo Conte", disciplina: "voleibolista", categoria: 'deporte', nacio: '1963-04-14', wikidata: 'Q2460037' },
  { id: "ringo-bonavena", nombre: "Ringo Bonavena", disciplina: "boxeador", categoria: 'deporte', nacio: '1942-09-25', wikidata: 'Q293159', barrio: "Parque Patricios", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "batata-clerc", nombre: "Batata Clerc", disciplina: "tenista", categoria: 'deporte', nacio: '1958-08-16', wikidata: 'Q1373467' },
  { id: "carla-rebecchi", nombre: "Carla Rebecchi", disciplina: "jugadora de hockey, Las Leonas", categoria: 'deporte', nacio: '1984-09-07', wikidata: 'Q39091' },
  { id: "jose-manuel-moreno", nombre: "José Manuel Moreno", disciplina: "futbolista", categoria: 'deporte', nacio: '1916-08-03', wikidata: 'Q543951', barrio: "La Boca", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "silvio-marzolini", nombre: "Silvio Marzolini", disciplina: "futbolista", categoria: 'deporte', nacio: '1940-10-04', wikidata: 'Q616023', barrio: "Barracas", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "checho-batista", nombre: "Checho Batista", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1962-11-09', wikidata: 'Q318195' },
  { id: "miguel-angel-brindisi", nombre: "Miguel Ángel Brindisi", disciplina: "futbolista y DT", categoria: 'deporte', nacio: '1950-10-08', wikidata: 'Q727597', barrio: "Almagro", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "justo-suarez", nombre: "Justo Suárez", disciplina: "boxeador", categoria: 'deporte', nacio: '1909-01-05', wikidata: 'Q6318507', barrio: "Mataderos", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "faustino-oro", nombre: "Faustino Oro", disciplina: "ajedrecista", categoria: 'deporte', nacio: '2013-10-14', wikidata: 'Q114346497', barrio: "San Cristóbal", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "jorge-luis-borges", nombre: "Jorge Luis Borges", disciplina: "escritor", categoria: 'cultura', nacio: '1899-08-24', wikidata: 'Q909', barrio: "Palermo", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "liniers", nombre: "Liniers", disciplina: "historietista", categoria: 'cultura', nacio: '1973-11-15', wikidata: 'Q3326320' },
  { id: "maitena", nombre: "Maitena", disciplina: "historietista", categoria: 'cultura', nacio: '1962-05-19', wikidata: 'Q3127802' },
  { id: "dante-quinterno", nombre: "Dante Quinterno", disciplina: "historietista, Patoruzú", categoria: 'cultura', nacio: '1909-10-26', wikidata: 'Q2906689' },
  { id: "benito-quinquela-martin", nombre: "Benito Quinquela Martín", disciplina: "pintor", categoria: 'cultura', nacio: '1890-03-01', wikidata: 'Q817352', barrio: "La Boca", vinculo: 'se-crio', fuentesBarrio: 2 },
  { id: "marta-minujin", nombre: "Marta Minujín", disciplina: "artista plástica", categoria: 'cultura', nacio: '1943-01-30', wikidata: 'Q6774151', barrio: "San Telmo", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "juan-jose-campanella", nombre: "Juan José Campanella", disciplina: "director de cine", categoria: 'cultura', nacio: '1959-07-19', wikidata: 'Q726925' },
  { id: "adolfo-perez-esquivel", nombre: "Adolfo Pérez Esquivel", disciplina: "Premio Nobel de la Paz", categoria: 'cultura', nacio: '1931-11-26', wikidata: 'Q206505', barrio: "San Telmo", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "cecilia-grierson", nombre: "Cecilia Grierson", disciplina: "primera médica argentina", categoria: 'cultura', nacio: '1859-11-22', wikidata: 'Q5056433' },
  { id: "estela-de-carlotto", nombre: "Estela de Carlotto", disciplina: "Abuelas de Plaza de Mayo", categoria: 'cultura', nacio: '1930-10-22', wikidata: 'Q299652', barrio: "Flores", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "papa-francisco", nombre: "Papa Francisco", disciplina: "papa", categoria: 'cultura', nacio: '1936-12-17', wikidata: 'Q450675', barrio: "Flores", vinculo: 'nacio', fuentesBarrio: 2 },
  { id: "manuel-belgrano", nombre: "Manuel Belgrano", disciplina: "prócer", categoria: 'cultura', nacio: '1770-06-03', wikidata: 'Q315507', barrio: "Monserrat", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "mariano-moreno", nombre: "Mariano Moreno", disciplina: "prócer", categoria: 'cultura', nacio: '1778-09-23', wikidata: 'Q2074387' },
  { id: "bartolome-mitre", nombre: "Bartolomé Mitre", disciplina: "presidente e historiador", categoria: 'cultura', nacio: '1821-06-26', wikidata: 'Q314362', barrio: "San Nicolás", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "carlos-pellegrini", nombre: "Carlos Pellegrini", disciplina: "presidente", categoria: 'cultura', nacio: '1846-10-11', wikidata: 'Q270446' },
  { id: "perito-moreno", nombre: "Perito Moreno", disciplina: "explorador y científico", categoria: 'cultura', nacio: '1852-05-31', wikidata: 'Q384568', barrio: "Parque Patricios", vinculo: 'vivio', fuentesBarrio: 1 },
  { id: "paloma-herrera", nombre: "Paloma Herrera", disciplina: "bailarina", categoria: 'cultura', nacio: '1975-12-21', wikidata: 'Q528625' },
  { id: "maximiliano-guerra", nombre: "Maximiliano Guerra", disciplina: "bailarín", categoria: 'cultura', nacio: '1967-05-05', wikidata: 'Q6007481', barrio: "Almagro", vinculo: 'nacio', fuentesBarrio: 1 },
  { id: "florencio-molina-campos", nombre: "Florencio Molina Campos", disciplina: "pintor", categoria: 'cultura', nacio: '1891-08-21', wikidata: 'Q960696' },
  { id: "juan-manuel-de-rosas", nombre: "Juan Manuel de Rosas", disciplina: "gobernador de Buenos Aires", categoria: 'cultura', nacio: '1793-03-30', wikidata: 'Q311436', barrio: "Palermo", vinculo: 'vivio', fuentesBarrio: 2 },
  { id: "bernardino-rivadavia", nombre: "Bernardino Rivadavia", disciplina: "primer presidente", categoria: 'cultura', nacio: '1780-05-20', wikidata: 'Q188891' },
  { id: "manuel-dorrego", nombre: "Manuel Dorrego", disciplina: "gobernador de Buenos Aires", categoria: 'cultura', nacio: '1787-06-11', wikidata: 'Q2562334' },
  { id: "juan-martin-de-pueyrredon", nombre: "Juan Martín de Pueyrredón", disciplina: "director supremo", categoria: 'cultura', nacio: '1777-12-18', wikidata: 'Q303615' },
  { id: "mariquita-sanchez-de-thompson", nombre: "Mariquita Sánchez de Thompson", disciplina: "patriota, en su casa se cantó el Himno", categoria: 'cultura', nacio: '1786-11-01', wikidata: 'Q6553420' },
  { id: "jorge-newbery", nombre: "Jorge Newbery", disciplina: "pionero de la aviación", categoria: 'cultura', nacio: '1875-05-28', wikidata: 'Q2632411' },
  { id: "adrian-paenza", nombre: "Adrián Paenza", disciplina: "matemático y periodista", categoria: 'cultura', nacio: '1949-05-09', wikidata: 'Q8189869' },
];
