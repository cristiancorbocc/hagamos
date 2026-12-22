// Fotos de referencia sin personas reconocibles (dueño, 09/12/2026; hallazgo CON-01 de la auditoría total).
// Una foto "ilustrativa" con la cara de un artista hace creer que ese artista está en el plan, y la licencia de
// Commons cubre el derecho de autor, no el derecho a la propia imagen (art. 53 del Código Civil y Comercial).
// Este detector lo usan:
//   - el test (`referencia.test.ts`), sobre el nombre de archivo de cada foto de referencia del sitio;
//   - los robots de fotos (`scripts/photo-pool.mjs` y `scripts/place-photos.mjs`), que además miran la descripción,
//     las categorías y "representa a" de Commons, con Wikidata (`scripts/lib/personas-commons.mjs`).
// Una foto con señales de persona pasa solo si alguien la miró entera y la anotó en FOTOS_REVISADAS con el motivo.
// Solo TS borrable (sin enum ni namespace): los scripts de Node lo importan con la extensión .ts.

/** Nombres de pila frecuentes (minúsculas y sin tildes). Sin los que también son palabras o lugares (Victoria, Rosario, Art, Mark…). */
const NOMBRES_DE_PILA = new Set(
  `adriana agustin agustina alberto alejandra alejandro alejo alfredo alicia alvaro amalia ana andrea andres angela antonio
  ariel armando beatriz belen benjamin bruno camila carla carlos carolina catalina cecilia celeste cesar chicho chucho
  claudia cristian cristina daniel daniela dario diego eduardo elena eliana emilia emiliano enrique ernesto esteban
  eugenia ezequiel fabio facundo federico felipe fernanda fernando florencia francisco gabo gabriel gabriela gaston
  gerardo gonzalo graciela guadalupe guillermo gustavo hector horacio hugo ignacio ines irene isabel ivan jaime
  javier jesus joaquin jorge jose josefina juan juana julia julian julieta laura leandro leonardo lorena lucas lucia
  luciana luciano luis manuel marcela marcelo marcos maria mariana mariano marina mario marta martin martina matias
  mauricio maximiliano micaela miguel milagros mirta monica natalia nicolas noelia norma oscar pablo patricia paula
  pedro rafael ramiro ramon raul ricardo roberto rocio rodrigo roxana ruben santiago sebastian sergio silvia sofia
  susana tomas valentin valentina valeria veronica victor virginia ximena
  aaron adam alan albert alex alexander alice amanda amy andrew andy anna anne anthony barbara ben betty billy bob bobby
  brad brandon brian bruce carl carol catherine charles charlie chris christian christopher claire colin craig danny dave
  david dennis diana donald doug eddie edward elizabeth emily emma eric frank fred gary george greg harry helen henry ian
  jack jake james jamie jane janet jason jeff jennifer jeremy jerry jessica jim jimmy joe john johnny jon jonathan jonny
  josh joseph julie justin karen kate katie katy keith kelly kevin kyle larry linda lisa louis lucy luke matt matthew
  megan michael michelle mike nancy nathan nick nicole oliver olivia patrick paul peter phil rachel ralph rebecca richard
  rick robby robert robin roger ronnie ryan sam samuel sandra sarah scott sean sharon simon stephen steve steven susan
  thomas tim timothy todd tom tommy tony tyler walter wayne william zoe
  alessandro antoine francesca francois giovanni giulia giuseppe hans jacques jarkko joao jurgen klaus lars luca marco
  matteo michel mikko mohamed olaf paolo philippe pierre salman stefan sven wolfgang blaze taio lisette`
    .split(/\s+/)
    .filter(Boolean),
);

/** Palabras que, antes de un nombre de pila, lo vuelven el nombre de un lugar ("Plaza San Martín", "Museo José Hernández"). */
const LUGAR_ANTES = new Set(
  `san santa santo sao saint st sankt isla villa plaza plazoleta calle avenida av avenue street barrio parque park museo
  museum escuela school colegio teatro theater theatre estacion station puente club bar cafe casa sala centro center
  centre hotel hospital iglesia church basilica capilla monumento estadio stadium mercado market galeria gallery pasaje
  fundacion foundation instituto universidad university biblioteca library palacio palace torre tower edificio building
  hall salon auditorio cine cinema restaurant restaurante confiteria pizzeria heladeria cerveceria laguna lago rio monte
  mount puerto cerro ruta paseo jardin garden reserva coleccion collection festival sociedad asociacion academia
  catedral cathedral convento estatua statue memorial premio`
    .split(/\s+/)
    .filter(Boolean),
);

/**
 * Palabras que casi siempre acompañan una foto de una persona o de un grupo que actúa. "Band" no cuenta cuando es parte
 * de una glorieta ("Band Shell", "Band Rotunda", "Band Stand"): es el edificio, no un grupo (09/12/2026).
 */
const PALABRAS =
  /\b(band(?![\s-]?(?:shell|rotunda|stand|pavilion)s?\b)|banda|trio|trío|quartet|quartett|cuarteto|quintet|quintett|quinteto|tribute|gig|live|vivo|performing|performs|actor|actors|actress|actriz|actrices|singer|performer|performers|cantante|rapper|rapero|comedian|comic|comediante|humorista|dj|portrait|retrato|selfie|headshot|cropped|recortada|recortado|featuring|musician|musicians|músico|músicos|dancer|dancers|bailarín|bailarina|bailarines|artist|artists|artista|artistas)\b/iu;

/** Personas, grupos y obras con personas reales que ya aparecieron en fotos de Commons y quedaron afuera (09/12/2026). */
const CONOCIDOS = [
  'pitbull',
  'taio cruz',
  'katy perry',
  'marilyn manson',
  'meshuggah',
  'stereophonics',
  'the national (band)',
  'rada-',
  'four horsemen of the apocalypse',
  'kieshia beckett',
  'honys torres',
  'dani dodge',
  'rammstein',
  'nin lights-in-the-sky',
  'sokolov',
  'drumstick chang',
  'kinsey',
  'perpetuum jazzile',
  'homer tango',
  'liberace',
  'mihai ionescu',
  'designer u2',
  'savarese',
];

/** Palabras con mayúscula que van antes de "concert", "tour"… sin ser el nombre de un artista. */
const GENERICAS = new Set(
  `a an the our outdoor open rock jazz pop folk blues classical chamber symphony symphonic orchestra choir gala benefit
  charity summer winter spring autumn christmas navidad new year night evening morning afternoon free final first last
  big great grand main music musical live city park beach festival church school university college student students
  youth family world national international public private tribute farewell anniversary reunion birthday holiday
  weekend sunday saturday friday opening closing street garden rooftop stadium arena hall open-air`
    .split(/\s+/)
    .filter(Boolean),
);

/** Palabras de un posesivo que no son una persona ("New Year's Eve", "Children's Museum", "King's Cross"). */
const POSESIVO_NO = new Set(
  `new all valentine valentines children women men people world season year years mother mothers father fathers
  lover lovers farmer farmers visitor visitors king kings queen queens nation nations today city town traveller
  travellers traveler travelers artist artists musician musicians dancer dancers player players child childs kid kids
  baby babies girl girls boy boys man woman person`
    .split(/\s+/)
    .filter(Boolean),
);

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const mayuscula = (t: string) => /^\p{Lu}/u.test(t);

/** Nombre de archivo sin extensión ni ruta (también sirve para la URL de la página de Commons). */
function base(texto: string): string {
  let t = texto;
  try {
    t = decodeURIComponent(t);
  } catch {
    // texto con un % suelto: se mira tal cual
  }
  return t
    .replace(/^.*\/(?:File|Archivo):/i, '')
    .replace(/^(?:File|Archivo):/i, '')
    .replace(/_/g, ' ')
    .replace(/\.(jpe?g|png|webp|gif|tiff?)$/i, '');
}

/**
 * Señales de que un texto de Commons (nombre de archivo, título o descripción) nombra a una persona o a un grupo que
 * actúa. Vacío = sin señales. Puede dar falsos positivos a propósito: lo dudoso se mira a mano y va a FOTOS_REVISADAS.
 */
export function senalesDePersona(texto: string): string[] {
  const t = base(texto);
  const out: string[] = [];
  const bajo = sinTildes(t.toLowerCase());

  const palabra = t.match(PALABRAS);
  if (palabra) out.push(`palabra «${palabra[1]}»`);
  for (const c of CONOCIDOS) if (bajo.includes(c)) out.push(`nombre conocido «${c}»`);
  // Epígrafe de obra: «Ana Pauls en "La decisión de Yanina"».
  if (/\s(en|in)\s+["“«'‘]/u.test(t)) out.push('epígrafe «X en "obra"»');
  // Título de Flickr que es solo un nombre: «Pitbull (7906563048)», «Taio Cruz (7906545350)», «ATB (31)».
  if (/^\p{Lu}[\p{L}'’.-]*(?:\s+\p{Lu}[\p{L}'’.-]*){0,2}\s*\(\d{6,}\)/u.test(t) || /^\p{Lu}{2,5}\s*\(\d+\)/u.test(t)) {
    out.push('el título es solo un nombre propio');
  }
  // Grupos escritos todo junto en mayúsculas: «BILLCHARLAPTRIO».
  if (/\p{Lu}{3,}(?:TRIO|BAND|QUARTET|QUINTET)\b/u.test(t)) out.push('grupo en mayúsculas');
  // Nombre de grupo: «Dan & the Basses», «Florence and the Machine».
  const grupo = t.match(/\p{Lu}[\p{L}'’-]+\s+(?:&|and|y)\s+(?:the|los|las)\s+\p{Lu}[\p{L}'’-]+/u);
  if (grupo) out.push(`nombre de grupo «${grupo[0]}»`);
  // Tratamiento y apellido: «Lady Docker», «Sir Elton».
  const trato = t.match(/\b(?:Lady|Lord|Sir|Dame|Mr|Mrs|Ms|Dr|Señor|Señora|Doña|Madame|Monsieur)\.?\s+\p{Lu}[\p{L}'’-]+/u);
  if (trato) out.push(`tratamiento «${trato[0]}»`);
  // Posesivo de nombre y apellido: «Drumstick Chang's drum kit», «Antonio Savarese's pastels».
  const posesivo = t.match(/(\p{Lu}[\p{L}.-]+)\s+\p{Lu}[\p{L}-]+['’]s\b/u);
  if (posesivo) {
    const primera = sinTildes(posesivo[1]!.toLowerCase());
    if (!LUGAR_ANTES.has(primera) && !POSESIVO_NO.has(primera)) out.push(`posesivo «${posesivo[0]}»`);
  } else {
    // Posesivo de una sola palabra: «Liberace's Steinway grand piano». No cuenta si es un lugar («Saint Mary's»).
    for (const m of t.matchAll(/(?:^|\s)(\p{Lu}[\p{L}-]+)['’]s\s/gu)) {
      const antes = sinTildes((t.slice(0, m.index).trim().split(/\s+/).pop() ?? '').toLowerCase());
      const quien = sinTildes(m[1]!.toLowerCase());
      if (!POSESIVO_NO.has(quien) && !LUGAR_ANTES.has(antes) && !LUGAR_ANTES.has(quien)) {
        out.push(`posesivo «${m[1]}'s»`);
        break;
      }
    }
  }
  // Nombre antes de «en concierto» o «en vivo»: «Asyl en concert».
  const enVivo = t.match(/(\p{Lu}[\p{L}'’.-]+)\s+(?:en|in)\s+(?:[Cc]oncert|[Cc]oncierto|[Vv]ivo|[Ss]c[eè]ne)\b/u);
  if (enVivo && !GENERICAS.has(sinTildes(enVivo[1]!.toLowerCase()))) out.push(`nombre antes de «en concierto»: «${enVivo[1]}»`);
  // Nombre antes de un recital o una gira: «Rammstein concert», «Sokolov recital».
  for (const m of t.matchAll(/(\p{Lu}[\p{L}'’.-]+)\s+(?:[Cc]oncerts?|[Cc]oncierto|[Rr]ecital|[Tt]our|[Gg]ira)\b/gu)) {
    if (!GENERICAS.has(sinTildes(m[1]!.toLowerCase()))) {
      out.push(`nombre antes de «${m[0].split(/\s+/).pop()}»: «${m[1]}»`);
      break;
    }
  }

  // Nombre de pila seguido de otro nombre o de un apellido: «Mirta Wons», «Chicho and Juana», «Antoine de Saint-Exupéry».
  // Los nombres en minúscula con guiones («max-leven-performance») se leen como si tuvieran mayúsculas.
  const slug = !/\p{Lu}/u.test(t);
  const tokens = t.split(/[\s,;:()[\]{}"“”«»/_–—-]+/u).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i]!;
    if (!(slug || mayuscula(tok)) || !NOMBRES_DE_PILA.has(sinTildes(tok.toLowerCase()))) continue;
    const antes = sinTildes((tokens[i - 1] ?? '').toLowerCase());
    if (LUGAR_ANTES.has(antes)) continue;
    let j = i + 1;
    if (/^(de|del|da|do|dos|van|von|di|le|la|y|and|e|&)$/i.test(tokens[j] ?? '')) j++;
    const sig = tokens[j];
    if (sig && (slug || mayuscula(sig)) && /^\p{L}/u.test(sig)) {
      out.push(`nombre propio «${tokens.slice(i, j + 1).join(' ')}»`);
      break;
    }
  }
  return out;
}

/**
 * Fotos de referencia con alguna señal de persona que alguien miró entera y aprobó: archivo de Commons → motivo.
 * Solo entran fotos sin caras reconocibles ni un artista como protagonista (toma general con gente lejana, un escenario
 * visto desde la platea, un objeto o un lugar con nombre de persona). Un artista en primer plano, aunque esté de
 * espaldas, igual hace creer que ese artista está en el plan: no entra.
 */
export const FOTOS_REVISADAS: Readonly<Record<string, string>> = {
  'Estadio Alfredo Ramos.jpg': 'Estadio con nombre propio (Club Comunicaciones): vista aérea de la cancha, sin personas reconocibles (22/12/2026).',
  // Con señal en el nombre del archivo (la detecta senalesDePersona).
  'Schachenmayrbad, Salach, img40278.jpg':
    'Pileta al aire libre: el nombre de la descripción es del fundador histórico del baño; sin personas reconocibles (11/12/2026).',
  'Jose de San Martin primary school in Florida, Buenos Aires Province.jpg':
    'Escuela con nombre de prócer: la foto es el edificio, sin personas (09/12/2026).',
  'Buenos Aires Design (34833656).jpeg': 'Buenos Aires Design es un centro comercial: la foto es el edificio de noche, sin personas (09/12/2026).',
  'Vista general de la Reserva Natural Integral y Mixta Laguna de Rocha, Esteban Echeverría - Provincia de Buenos Aires.jpg':
    'Esteban Echeverría es el partido de la reserva: la foto es la laguna, sin personas (09/12/2026).',
  'Tortugas en la Reserva Natural Integral y Mixta Laguna de Rocha, Esteban Echeverría - Provincia de Buenos Aires.jpg':
    'Esteban Echeverría es el partido de la reserva: la foto son tortugas en la laguna, sin personas (09/12/2026).',
  'The Plaza Bistro - December 2023 - Sarah Stierch 05.jpg':
    'Sarah Stierch es la autora de la foto: es una taza de café, sin personas (09/12/2026).',
  // Señal solo en la descripción o las categorías de Commons (la marca scripts/lib/personas-commons.mjs).
  '2024 Night Sky Festival Stage (54072730060).jpg': 'Escenario vacío al aire libre: sin personas (09/12/2026).',
  'The Cinema Beckenham 2018-11-17.jpg': 'Fachada de un cine de noche: sin personas (09/12/2026).',
  'Atrium exhibition hall in Kolomenskoye.jpg': 'Toma general del edificio: la gente es un punto lejano, nadie se reconoce (09/12/2026).',
  '2011.10.17.082422 Pizzeria La Continental Defensa San Telmo Buenos Aires.jpg':
    'Esquina de San Telmo con la categoría «Tita Merello» en Commons: ella no aparece y nadie se reconoce (09/12/2026).',
  'Buenos Aires street view.JPG': 'Vista de edificios y una plaza: el nombre de la descripción es de una calle; sin personas (09/12/2026).',
  'Argentina - Buenos Aires - Teatro Colón (cúpula de la sala).JPG':
    'Cúpula del Teatro Colón pintada por Raúl Soldi: es la obra, no una persona (09/12/2026).',
  'Figaro Coffee shop interior in Salawag, Dasmariñas, Cavite — 19 Mar 2022.jpg':
    'Interior de un café vacío: el nombre de la descripción es de una avenida (09/12/2026).',
  'Bar Counter at TWA Flight Center, 1962.jpg': 'Barra vacía del TWA Flight Center: el nombre es del aeropuerto (09/12/2026).',
  'Parque Tres de Febrero during the 2018 YOG 04.jpg':
    'Toma general con food trucks: la gente está lejos y nadie se reconoce, pese al aviso de Commons (09/12/2026).',
  'Parque Tres de Febrero during the 2018 YOG 05.jpg':
    'Carpas en el parque: la gente está lejos o en sombra y nadie se reconoce, pese al aviso de Commons (09/12/2026).',
  'Dinner setting 02 - Hay-McKinney Mansion (46478394531).jpg': 'Mesa puesta de una casa museo: los nombres son de la casa; sin personas (09/12/2026).',
  'Special foods & cuisines in Chongqing - Family Dinner 3rd.jpg': 'Platos sobre una mesa: sin personas (09/12/2026).',
  'Colorful cocktails with fresh ingredients displayed on a bar counter.jpg': 'Cócteles sobre una barra: sin personas (09/12/2026).',
  '20251013 Cosmic bowling.jpg': 'Pista de bowling iluminada: sin personas (09/12/2026).',
  'OPPDAL TURISTHOTELL (Norsk Spisevognselskap Gudmund Hoel NSB 1924) tourist hotel (1980s additions etc) Norway INTERIOR Dansegulv scene dance floor hall etc 2019-04-09 DSC02784.jpg':
    'Salón de baile vacío: el nombre es del dueño histórico del hotel; sin personas (09/12/2026).',
  'Tangoskor. Ett par damskor samt ett par högklackade damskor - Nordiska Museet - NMA.0059029.jpg':
    'Zapatos de tango de un museo: la categoría de Commons nombra a su dueña, la foto son solo los zapatos (09/12/2026).',
};

/** Señales de persona sin revisar de una foto de referencia (vacío = puede usarse). */
export function personaSinRevisar(file: string, otros: readonly string[] = []): string[] {
  if (FOTOS_REVISADAS[file]) return [];
  return [file, ...otros].flatMap((t) => senalesDePersona(t));
}
