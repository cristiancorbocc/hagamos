// Foto de referencia por categoría (dueño, 06/12/2026: "100% de planes con referencia fotográfica, cero placas
// vacías y cero repetición"). Jerarquía de cada tarjeta y ficha:
//   1. Foto exacta: la del lugar (public/lugares), la de la escapada (public/escapadas) o la de la sala real del
//      evento (bancos `sala-*`). Únicas en todo el sitio. Si a la sala no le quedan, la de su ficha: esa sí se comparte
//      entre la ficha y sus planes, pero nunca se ve dos veces en la misma pantalla (`tomarFicha`, dueño 22/12/2026).
//   2. Foto de referencia: una foto real del banco de su familia (museos, escena, gastronomía, aire libre, escapadas),
//      marcada "Foto ilustrativa". Nunca se repite dentro de una misma pantalla (`crearAsignador`, un asignador por
//      vista en `PhotoScope`); entre pantallas distintas sí puede volver a aparecer.
//   3. La placa de marca queda solo como red de seguridad si un banco entero se agotara (los tests lo impiden hoy).
// Los bancos de referencia (`ref-*` y los de tipo de actividad) son de Wikimedia Commons, revisados a mano
// (scripts/photo-pool.mjs) y nunca se cruzan con las fotos exactas: así una foto exacta y una de referencia no pueden
// coincidir en la misma pantalla.
import type { Category } from '../events/importer';
import { POOL_INDEX } from './poolIndex';

export interface CardImage {
  src: string;
  /** true = foto de referencia (no es el lugar exacto): se avisa con "Foto ilustrativa". */
  illustrative: boolean;
  /** Imagen que no es de Commons (la que manda el organizador): a quién se le acredita. */
  credito?: string;
  /** Fotos de la ficha de su sala, en orden: va la primera que no esté ya en la pantalla. */
  opciones?: readonly string[];
}

export type Familia = 'museos' | 'escena' | 'gastronomia' | 'aire-libre' | 'escapadas' | 'casa' | 'otros';

/** Banco propio de cada tipo de actividad de la agenda (fotos del tipo, no de la sala). */
export const CATEGORY_POOL: Record<Category, string> = {
  Teatro: 'teatro',
  Música: 'musica',
  Cine: 'cine',
  Danza: 'danza',
  Fiesta: 'fiesta',
  Infantil: 'infantil',
  Exposición: 'exposicion',
  Feria: 'feria',
  Gastronomía: 'gastronomia',
  Deporte: 'deporte',
  Paseo: 'paseo',
  Otros: 'otros',
};

/** Bancos de cada familia, del más propio al más general. */
export const FAMILY_POOLS: Record<Familia, readonly string[]> = {
  museos: ['ref-museos', 'exposicion'],
  escena: ['ref-escena', 'musica', 'teatro', 'cine', 'danza', 'fiesta'],
  gastronomia: ['ref-gastronomia', 'gastronomia'],
  'aire-libre': ['ref-aire-libre', 'paseo', 'feria', 'deporte', 'infantil'],
  escapadas: ['ref-escapadas'],
  // Ideas para hacer en casa (08/12/2026): juegos de mesa, cocina casera, materiales para crear, mate y sobremesa.
  casa: ['ref-casa-juegos', 'ref-casa-cocina', 'ref-casa-crear', 'ref-casa-charla'],
  otros: ['otros'],
};

/**
 * Si una familia se queda sin fotos en una pantalla, sigue por la más parecida (nunca repite). Las últimas de cada
 * lista (gastronomía, escapadas, escena) son la reserva para las listas muy largas: desde el 12/12/2026 los robots de
 * Livepass y AllAccess suman recitales y /agenda/categoria/musica pasó las 190 fotos de escena, museos, aire libre y
 * otros. Mejor una foto ilustrativa de otra familia que la placa vacía o una repetida.
 */
const SPILL: Record<Familia, readonly Familia[]> = {
  museos: ['otros', 'escena', 'aire-libre', 'gastronomia', 'escapadas'],
  escena: ['otros', 'museos', 'aire-libre', 'gastronomia', 'escapadas'],
  gastronomia: ['otros', 'aire-libre', 'escena', 'museos', 'escapadas'],
  'aire-libre': ['escapadas', 'otros', 'museos', 'escena', 'gastronomia'],
  escapadas: ['aire-libre', 'otros'],
  casa: ['gastronomia', 'otros'],
  otros: ['aire-libre', 'museos', 'escena', 'gastronomia', 'escapadas'],
};

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Familia de un tipo de actividad o de lugar ("Música", "Bodegón", "Feria y mercado", "Escapada"…). */
export function familiaDe(clave: string): Familia {
  const k = norm(clave);
  if (k.startsWith('ref-casa-')) return 'casa';
  if (/escapada|pueblo|laguna|estancia|delta/.test(k)) return 'escapadas';
  if (/feria|parque|paseo|plaza|mirador|deporte|aventura|aire libre|infantil|reserva|jardin|playa|pileta/.test(k)) return 'aire-libre';
  if (/museo|exposicion|muestra|cultura|arte|galeria|historia|planetario/.test(k)) return 'museos';
  if (/teatro|musica|cine|danza|fiesta|milonga|pena|stand|jazz|tango|boliche|recital|show/.test(k)) return 'escena';
  if (/bar|cafe|cocteler|cervecer|bodegon|pizzer|restaurant|parrilla|helader|vermu|gastronom|comida|vino|bodega/.test(k)) return 'gastronomia';
  return 'otros';
}

/** Hash chico y estable (FNV-1a): el mismo plan arranca siempre en la misma foto de su banco. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

const poolPath = (pool: string, n: string) => `/fotos/pool/${pool}-${n}.webp`;

/** Fotos de referencia posibles para un plan, en orden de preferencia (sin repetidas). */
export function candidatos(id: string, clave: string, index: Readonly<Record<string, readonly string[]>> = POOL_INDEX): string[] {
  const fam = familiaDe(clave);
  const own = CATEGORY_POOL[clave as Category] ?? (clave.startsWith('ref-casa-') ? clave : undefined);
  const pools = [own, ...FAMILY_POOLS[fam], ...SPILL[fam].flatMap((f) => FAMILY_POOLS[f])].filter((p): p is string => Boolean(p));
  const out: string[] = [];
  const seen = new Set<string>();
  for (const pool of pools) {
    if (seen.has(pool)) continue;
    seen.add(pool);
    const ns = index[pool] ?? [];
    const start = ns.length ? hash(`${id}|${pool}`) % ns.length : 0;
    for (let i = 0; i < ns.length; i++) out.push(poolPath(pool, ns[(start + i) % ns.length]!));
  }
  return out;
}

export interface Asignador {
  /** Foto de referencia para un plan: la misma si se vuelve a pedir; nunca una que ya tenga otra tarjeta de la vista. */
  tomar(id: string, clave: string): CardImage | null;
  /** Foto de la ficha de la sala que no esté en la pantalla; null si ya se ven todas. */
  tomarFicha(id: string, opciones: readonly string[]): CardImage | null;
  /** Avisa que una foto exacta ya está (o va a estar) en la pantalla. */
  marcar(src: string): void;
  estaALaVista(src: string): boolean;
}

/**
 * Distancia mínima entre dos tarjetas con la misma foto de referencia (17/12/2026). Con la agenda de más de 800 planes,
 * una categoría (Música, 400) tiene más tarjetas que fotos distintas en su banco. Antes de caer en la placa de marca,
 * una foto vuelve recién 48 tarjetas después: el doble de una tanda de "Mostrar más" (24), así nunca se repite en la
 * misma pantalla (dueño, 06/12/2026: 100 % de las tarjetas con foto real, sin repetir en pantalla).
 */
export const VENTANA_SIN_REPETIR = 48;

/** Un asignador por pantalla: reparte las fotos de referencia sin repetir entre las tarjetas de esa vista. */
export function crearAsignador(index: Readonly<Record<string, readonly string[]>> = POOL_INDEX, padre: Asignador | null = null): Asignador {
  const usadaEn = new Map<string, number>();
  const memo = new Map<string, CardImage | null>();
  let vuelta = 0;
  const exactas = new Set<string>();
  const fichas = new Map<string, CardImage | null>();
  const estaALaVista = (src: string): boolean => exactas.has(src) || (padre?.estaALaVista(src) ?? false);
  return {
    estaALaVista,
    marcar(src) {
      exactas.add(src);
    },
    tomarFicha(id, opciones) {
      const key = `${id}|${opciones.join()}`;
      if (!fichas.has(key)) {
        const src = opciones.find((s) => !estaALaVista(s));
        if (src) exactas.add(src);
        fichas.set(key, src ? { src, illustrative: false } : null);
      }
      return fichas.get(key)!;
    },
    tomar(id, clave) {
      const key = `${clave}|${id}`;
      if (memo.has(key)) return memo.get(key)!;
      const cands = candidatos(id, clave, index);
      // Primero una que nadie usó; si no queda, la que se usó hace más tiempo, a 48 tarjetas o más.
      let src: string | null = cands.find((s) => !usadaEn.has(s)) ?? null;
      if (!src) {
        let mejor = Infinity;
        for (const s of cands) {
          const en = usadaEn.get(s)!;
          if (vuelta - en >= VENTANA_SIN_REPETIR && en < mejor) {
            mejor = en;
            src = s;
          }
        }
      }
      if (src) usadaEn.set(src, vuelta++);
      const img = src ? { src, illustrative: true } : null;
      memo.set(key, img);
      return img;
    },
  };
}

/**
 * Clave de foto de una idea del catálogo (08/12/2026, dueño: las ideas también llevan foto). Las de casa van al banco
 * de casa según el tipo (jugar, cocinar, crear, charlar); las de afuera, a la familia que mejor las representa.
 */
export function claveDeIdea(m: { title: string; setting: string; environment: string; styles: readonly string[] }): string {
  const t = norm(m.title);
  const enCasa = m.setting === 'home' || (m.setting === 'either' && m.environment === 'indoors');
  if (enCasa) {
    if (/cocin|receta|pizza|cata|postre|torta|amasar|merienda|comida|desayuno|brunch|chef|horno|galletit/.test(t)) return 'ref-casa-cocina';
    if (m.styles.includes('play') || m.styles.includes('surprise')) return 'ref-casa-juegos';
    if (m.styles.includes('creative')) return 'ref-casa-crear';
    if (m.styles.includes('teamwork')) return 'ref-casa-cocina';
    return 'ref-casa-charla';
  }
  if (/cocin|receta|comida|cafe|bar|merienda|picnic|helad|feria/.test(t)) return 'Gastronomía';
  if (m.styles.includes('creative')) return 'Exposición';
  if (m.environment === 'outdoors' || m.styles.includes('exploration')) return 'Paseo';
  if (m.styles.includes('conversation')) return 'Gastronomía';
  return 'Otros';
}
