/**
 * Corrector del buscador (auditoría UX-03, 22/12/2026): “pizeria”, “teatro colom” o “bolichess” daban cero resultados.
 * Sin IA y sin red: una palabra que no existe en el sitio se cambia por la más parecida que sí existe. Lo que existe
 * no se toca nunca, y la página siempre dice qué está mostrando y deja buscar lo escrito tal cual.
 */
import { esPalabraVacia, normalizar, raiz } from './interpretar';

/** Palabras que el intérprete entiende (tipos de plan, días, condiciones): son las primeras candidatas. */
export const PALABRAS_CLAVE =
  'pizza pizzería parrilla asado helado heladería bodegón cerveza cervecería cócteles coctelería tragos café cafetería merienda merendar desayuno desayunar brunch humor comedia tango milonga teatro musical recital concierto música banda jazz rock bailar boliche discoteca fiesta museo muestra exposición arte galería cine película feria mercado mirador terraza parque plaza picnic paseo pasear caminar restaurante cenar almorzar almuerzo comer comida gastronomía deporte aventura fútbol bicicleta clases taller curso gratis noche tarde mañana semana finde domingo lunes martes miércoles jueves viernes sábado chicos lluvia'.split(
    ' ',
  );

/** Inglés que el intérprete ya entiende: se da por bien escrito. */
const INGLES =
  'tonight today tomorrow weekend week night afternoon morning free kids children rain rainy indoor indoors outdoor outdoors restaurant restaurants steak steakhouse museum museums market markets theater theatre concert concerts live music dance dancing party parties beer drinks coffee dinner lunch food eating walk walks walking park parks view views movie movies workshop workshops sports monday tuesday wednesday thursday friday saturday sunday'.split(
    ' ',
  );

/** Bien escritas aunque hoy no haya nada en el sitio: “vegano” no es “verano” ni “casino” es “camino”. */
const REALES =
  'vegano vegana veganos veganas vegetariano vegetariana celiaco celiaca kosher halal casino casinos bingo hostel hostels camping padel tenis golf surf buceo pesca pescar caza sauna masajes paintball cosplay anime manga trekking senderismo jubilados mascotas perro perros gato gatos embarazada boda bodas despedida soltero soltera citas singles karting pileta piletas playa playas nieve lago termas bosque sierra granja campo tren barco crucero catamaran metal punk salsa bachata cumbia reggaeton trap folklore opera ballet circo magia titeres poker casting trabajo gimnasio pilates yoga meditacion quisiera'.split(
    ' ',
  );

const partir = (texto: string) => texto.split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Cómo suena en el Río de la Plata: sin h, b = v, s = c = z, y = ll, y las letras repetidas cuentan una vez. */
export const sonido = (palabra: string) =>
  normalizar(palabra)
    .replace(/ch/g, '1')
    .replace(/h/g, '')
    .replace(/qu(?=[ei])/g, 'k')
    .replace(/c(?=[ei])/g, 's')
    .replace(/[cq]/g, 'k')
    .replace(/z/g, 's')
    .replace(/v/g, 'b')
    .replace(/ll/g, 'y')
    .replace(/(.)\1+/g, '$1');

/** Letras de diferencia (sumar, sacar, cambiar o dar vuelta dos vecinas). Corta apenas pasa de `max`. */
export function distancia(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previa: number[] = [];
  let fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) {
      const igual = a[i - 1] === b[j - 1];
      let v = Math.min(fila[j]! + 1, nueva[j - 1]! + 1, fila[j - 1]! + (igual ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, previa[j - 2]! + 1);
      nueva.push(v);
    }
    if (Math.min(...nueva) > max) return max + 1;
    previa = fila;
    fila = nueva;
  }
  return fila[b.length]!;
}

interface Candidata {
  clave: string;
  /** Como se muestra: con acentos. */
  forma: string;
  sonido: string;
  veces: number;
}
export interface Vocabulario {
  conocidas: ReadonlySet<string>;
  fuertes: readonly Candidata[];
  nombres: readonly Candidata[];
}

/**
 * `barrios`: nombres de barrio; `nombres`: nombres de lugares, títulos y salas (también pueden ser la corrección);
 * `textos`: descripciones (solo sirven para saber que una palabra existe).
 */
export function crearVocabulario(barrios: readonly string[], nombres: readonly string[], textos: readonly string[]): Vocabulario {
  const conocidas = new Set<string>([...INGLES, ...REALES]);
  const juntar = (lista: readonly string[]) => {
    const m = new Map<string, Candidata>();
    for (const forma of lista) {
      const clave = normalizar(forma);
      conocidas.add(clave);
      if (clave.length < 4 || /\d/.test(clave) || esPalabraVacia(clave)) continue;
      const c = m.get(clave);
      if (c) c.veces++;
      else m.set(clave, { clave, forma, sonido: sonido(forma), veces: 1 });
    }
    return [...m.values()];
  };
  const fuertes = juntar([...PALABRAS_CLAVE, ...new Set(barrios.flatMap(partir))]);
  const debiles = juntar(nombres.flatMap(partir));
  for (const t of textos) for (const w of partir(t)) conocidas.add(normalizar(w));
  return { conocidas, fuertes, nombres: debiles };
}

function masParecida(palabra: string, lista: readonly Candidata[], minimo: number): Candidata | null {
  const s = sonido(palabra);
  if (s.length < minimo) return null;
  const max = s.length >= 8 ? 2 : 1;
  let mejor: Candidata | null = null;
  let mejorD = max + 1;
  for (const c of lista) {
    // La primera letra casi nunca se erra: pedirla igual evita cambios raros (“ramen” no es “Carmen”).
    if (c.sonido[0] !== s[0]) continue;
    const d = distancia(s, c.sonido, max);
    if (d < mejorD || (d === mejorD && mejor && c.veces > mejor.veces)) {
      mejor = c;
      mejorD = d;
    }
  }
  return mejorD <= max ? mejor : null;
}

/** La frase con las palabras mal escritas ya corregidas, o null si no hay nada para corregir. */
export function corregir(q: string, v: Vocabulario): string | null {
  let cambio = false;
  const salida = q.replace(/[\p{L}\p{M}]+/gu, (palabra) => {
    const w = normalizar(palabra);
    if (w.length < 4 || esPalabraVacia(w) || v.conocidas.has(w) || v.conocidas.has(raiz(w))) return palabra;
    // A medio escribir (“palerm”): todavía no es un error.
    if (v.fuertes.some((c) => c.clave.startsWith(w))) return palabra;
    const fuerte = masParecida(w, v.fuertes, 3);
    if (!fuerte && v.nombres.some((c) => c.clave.startsWith(w))) return palabra;
    const c = fuerte ?? masParecida(w, v.nombres, 5);
    if (!c) return palabra;
    cambio = true;
    return c.forma;
  });
  return cambio ? salida : null;
}
