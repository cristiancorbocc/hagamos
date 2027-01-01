// Fotos de los bancos ilustrativos que dicen ser de otro país (orquestador, 01/01/2027: una glorieta de Singapur salía
// como foto de un trío de jazz en Retiro). Mira el nombre del archivo en Commons, que es lo que se ve en el crédito.
// Lo usan scripts/photo-pool.mjs (no vuelven a entrar) y src/photos/fueraDeArgentina.test.ts.

/** Con una de estas señales la foto es de acá aunque nombre otro lugar («Plaza de Cataluña, Buenos Aires»). */
const DE_ACA = /argentin|buenos aires|misiones|palermo, |bosques de palermo|corbeta uruguay|atl[eé]tico atlanta|casal (de )?catal|plaza (francia|alemania|italia)|c[oó]rdoba, arg|mendoza|bariloche/i;

const LUGARES = [
  // países y regiones
  'afghanistan|albania|andorra|arabia|armenia|australia|austria|azerbaijan|bahrain|bangladesh|belarus|belgium|bolivia|bosnia|brasil|brazil|bulgaria|cambodia|canada|chile|china|colombia|costa rica|crimea|croatia|cuba|cyprus|czech|denmark|dominicana|ecuador|egypt|england|estonia|ethiopia|finland|france|georgia|germany|ghana|greece|guatemala|hawaii|honduras|hungary|iceland|india|indonesia|iran|iraq|ireland|israel|italy|italia|jamaica|japan|jordan|kazakhstan|kenya|korea|kuwait|latvia|lebanon|lithuania|luxembourg|macedonia|malaysia|malta|mexico|méxico|moldova|monaco|mongolia|montenegro|morocco|myanmar|nepal|netherlands|new zealand|nicaragua|nigeria|norway|pakistan|panama|paraguay|peru|perú|philippines|poland|portugal|qatar|romania|russia|saudi|scotland|serbia|singapore|slovakia|slovenia|south africa|spain|españa|sri lanka|sweden|switzerland|syria|taiwan|tanzania|thailand|tunisia|turkey|ukraine|uruguay|usa|uzbekistan|venezuela|vietnam|wales|queensland|california|texas|florida theatre|ontario|british columbia|crimea|toscana|tuscany|bavaria|catalunya',
  // ciudades y sitios
  'geograph\\.org\\.uk|akron|alicante|amsterdam|athens|atlanta|auckland|balkans|bangkok|barcelona|basel|bavaro|bávaro|beijing|berlin|berlín|bilbao|birmingham|bogot[aá]|boston|bratislava|brisbane|bristol|brno|brussels|bucharest|budapest|busan|cairo|calgary|cardiff|cartagena|cavite|changsha|chiang rai|chicago|christchurch|cleveland|cologne|copenhagen|cracow|krak[oó]w|krakow|czeladzi|delos|delft|delhi|denver|detroit|doane college|dublin|dubai|dunedin|duszniki|eastbourne|edinburgh|elagin|epecu[eé]n de|firenze|florence|frankfurt|fremantle|fukuyama|gda[nń]sk|geneva|genoa|glasgow|goderich|greenbelt|hamburg|hanoi|haltern|hasselt|havana|habana|helsinki|hibiya|hierapolis|hong kong|香港|hk wc|hku|houston|istanbul|jacksonville|kalkutta|kansas|kathmandu|kawaguchiko|keon park|kiev|kyiv|khujand|kielce|kiel|kingston|knoxville|kolkata|kolomenskoye|kristiania|kuala lumpur|kuopio|kyoto|la fenice|las vegas|vegas|leeds|leh|liberec|liep[aā]ja|lima, |lisboa|lisbon|liverpool|lodz|łódź|london|los angeles|lyon|madrid|malvern|manchester|manhattan|manila|marsaxlokk|melbourne|m[eé]rida|miami|milan|milwaukee|minsk|monmouth|montevideo|montreal|montrose|moscow|moscou|munich|münchen|naples|natick|new orleans|new south wales|new york|niigata|noosa|nuremberg|oamaru|orlando|osaka|oslo|oxford|paris|perth|philadelphia|pittsburgh|popovka|portland|porto|prague|praha|recife|reservoir,|rheingau|riga|rio de janeiro|roath|rockefeller|rome|rostov|rotterdam|salawag|salzburg|san diego|san francisco|santiago|s[aã]o paulo|sarajevo|savilahti|seattle|seoul|sevilla|seville|shanghai|siena|sienna|simitli|sofia|solamachi|środula|st briavels|stockholm|stuttgart|sughd|sydney|taipei|tallinn|tbilisi|tofino|tokyo|toronto|trentham|tseung kwan|vancouver|vatican|vaticana|venice|vienna|warsaw|washington|westralia|wichita|wyoming|vilnius|wroc[lł]aw|york minster|zurich|zutphen',
  // museos, salas y sitios que ya dicen dónde quedan
  'kelvingrove|carnegie|metropolitan museum|guggenheim|pushkin|russian|hermitage|louvre|salle des sept|linley sambourne|rheingau|nordiska|deutsches|national museum|royal ontario|pinacoteca|pio clementino|o2 arena|iberostar|amargosa|biltmore|dorney|dalcahue|lavesum|aviano|dorset|wells cathedral|boxmoor|savoy theatre|bijou|kazantip|rote sonne|ministry of sound|import export|oxford university|british museum|smithsonian|moma|tate modern|walburgiskerk|twa flight|dóme|dôme|liber[a]?ce|usmc',
].join('|');

// Con límites de palabra "a mano": \b no entiende acentos ni otros alfabetos.
const FUERA = new RegExp(`(?<![\\p{L}])(?:${LUGARES})(?![\\p{L}])`, 'iu');
/** Un nombre en cirílico, chino, japonés, griego, árabe… es de otro lado. */
const OTRO_ALFABETO = /[\p{Script=Cyrillic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Greek}\p{Script=Arabic}\p{Script=Thai}]/u;

/** El lugar de afuera que nombra el archivo, o null. */
export function fueraDeArgentina(file) {
  const nombre = file.replace(/_/g, ' ');
  if (DE_ACA.test(nombre)) return null;
  return FUERA.exec(nombre)?.[0] ?? OTRO_ALFABETO.exec(nombre)?.[0] ?? null;
}
