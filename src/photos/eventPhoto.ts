// Foto EXACTA de cada actividad de la agenda: la de su sala, si es una sala conocida con banco propio (sala-*,
// Wikimedia Commons, revisadas a mano). Cada una se usa una sola vez en toda la agenda (dueño, 02/12/2026).
// Cuando no quedan, usa las de la ficha de su sala (dueño, 22/12/2026: «usá la foto de la ficha en los planes»): esas se
// pueden ver en la ficha y en varios planes, pero nunca dos veces en la misma pantalla (`tomarFicha`, referencia.ts).
// Sin foto de la sala, la tarjeta lleva una foto de referencia de su tipo de actividad, sin repetir en la pantalla
// (src/photos/referencia.ts y `useCardImage`, dueño 06/12/2026). Nunca fotos de las fuentes de la agenda (derechos
// no claros) ni generadas por IA. Excepción: la imagen que el propio organizador nos manda para difundir su actividad
// (campo `foto`, dueño 08/12/2026), que va primero.
import type { AgendaEvent } from '../events/importer';
import { PHOTO_CREDITS_ID, PHOTO_CREDITS_PATH, placePhotoSrc } from '../places/paths';
import { POOL_INDEX, REAL_POOLS } from './poolIndex';

export interface EventPhoto {
  src: string;
  /** true = foto del tipo de actividad, no de la sala. */
  illustrative: boolean;
  /** Imagen del organizador (no es de Commons): "Imagen: <organizador>". */
  credito?: string;
  /** Fotos de la ficha de su sala: la pantalla muestra la primera que todavía no esté a la vista. */
  opciones?: readonly string[];
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const poolSrc = (pool: string, n: string) => `/fotos/pool/${pool}-${n}.webp`;

/** Salas con banco propio: patrón sobre el nombre de la sala → banco. */
const VENUE_POOLS: ReadonlyArray<readonly [RegExp, string]> = [
  [/palacio libertad|centro cultural kirchner/, 'sala-palacio-libertad'],
  [/teatro colon/, 'sala-teatro-colon'],
  [/san martin/, 'sala-san-martin'],
  [/usina del arte/, 'sala-usina'],
  [/centro cultural recoleta/, 'sala-recoleta'],
  [/planetario/, 'sala-planetario'],
  [/museo (de arte )?moderno/, 'sala-moderno'],
  [/movistar arena/, 'sala-movistar'],
  // La Rural (dueño, 19/12/2026: Hot Wheels llevaba títeres de referencia): su entrada, foto de Commons.
  [/^(predio ferial )?la rural\b|\bla rural( predio| palermo)?$/, 'sala-la-rural'],
  // Otras fotos de salas con planes, distintas de la de su ficha (22/12/2026, dueño: «planes y lugares que todavía tienen
  // fotos ilustrativas»): interiores, fachadas y público lejano; nunca la banda de otra noche.
  [/cultural konex/, 'sala-konex'],
  [/^paseo la plaza/, 'sala-paseo-la-plaza'],
  [/teatro vorterix/, 'sala-vorterix'],
  [/^la trastienda/, 'sala-la-trastienda'],
  [/teatro metropolitan/, 'sala-metropolitan'],
  [/^teatro opera/, 'sala-opera'],
  [/gran rex/, 'sala-gran-rex'],
  [/^multiteatro/, 'sala-multiteatro'],
  [/cultural de la cooperacion/, 'sala-cooperacion'],
  [/^teatro coliseo/, 'sala-coliseo'],
  [/biblioteca nacional/, 'sala-biblioteca-nacional'],
  [/museo del cine/, 'sala-museo-del-cine'],
  [/museo nacional de bellas artes/, 'sala-bellas-artes'],
  [/^malba/, 'sala-malba'],
  [/alvear palace/, 'sala-alvear-palace'],
  [/^faena/, 'sala-faena'],
  [/four seasons/, 'sala-four-seasons'],
  [/^amia$/, 'sala-amia'],
  [/margarita xirgu/, 'sala-xirgu'],
  [/glorieta de belgrano/, 'sala-glorieta-belgrano'],
  [/palacio ceci/, 'sala-palacio-ceci'],
  [/tramway historico/, 'sala-tramway'],
  [/^parque centenario/, 'sala-parque-centenario'],
  [/^parque de los patricios/, 'sala-parque-patricios'],
  [/^ecoparque/, 'sala-ecoparque'],
  [/^parque rivadavia/, 'sala-parque-rivadavia'],
  [/^la biela/, 'sala-la-biela'],
  [/^autodromo/, 'sala-autodromo'],
  [/teatro presidente alvear/, 'sala-teatro-alvear'],
  [/fundacion proa/, 'sala-proa'],
  [/homero manzi/, 'sala-homero-manzi'],
  [/ateneo grand splendid/, 'sala-ateneo'],
  [/viejo almacen/, 'sala-viejo-almacen'],
  [/cafe de los angelitos/, 'sala-angelitos'],
  [/museo del libro y de la lengua/, 'sala-museo-del-libro'],
  [/^bus turistico/, 'sala-bus-turistico'],
  [/^sturla/, 'sala-sturla'],
  [/^plaza dorrego/, 'sala-plaza-dorrego'],
  [/^atlas caballito/, 'sala-atlas-caballito'],
  [/galeria guemes|^teatro astor piazzolla/, 'sala-galeria-guemes'],
  [/palacio duhau/, 'sala-duhau'],
  [/^obelisco/, 'sala-obelisco'],
  [/palacio de las aguas corrientes/, 'sala-aguas-corrientes'],
  [/^museo de la ciudad/, 'sala-museo-ciudad'],
  [/^senor tango/, 'sala-senor-tango'],
  [/colegio la salle/, 'sala-la-salle'],
  [/^coleccion amalita/, 'sala-fortabat'],
  [/^plaza (del )?congreso/, 'sala-plaza-congreso'],
  [/punta carrasco/, 'sala-punta-carrasco'],
  [/^colon fabrica/, 'sala-colon-fabrica'],
  [/^plaza martin fierro/, 'sala-plaza-martin-fierro'],
  [/^el zanjon/, 'sala-el-zanjon'],
];

/**
 * Planes que se entienden por lo que se hace y no por la sala (29/12/2026: PatinDay salía con una pista de atletismo y
 * Blow Up, con La Rural vacía): patrón sobre el id → banco de esa actividad, marcado «Foto ilustrativa». Va primero.
 */
const PLAN_POOLS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bpatinday\b/, 'plan-rollers'],
  [/\bblow-up\b/, 'plan-inflables'],
];

/**
 * Salas con ficha en /lugares: patrón sobre el nombre → fotos de la ficha que sirven para cualquier plan de esa sala (la
 * primera es siempre la ficha; `id-1` es la foto 1 de su galería). Miradas una por una: afuera quedan las que muestran a
 * otra banda o a otro espectáculo (El Teatro Flores, San Martín, el interior del Vorterix).
 */
export const VENUE_FICHAS: ReadonlyArray<readonly [patron: RegExp, ficha: string, galeria: readonly number[]]> = [
  // 27/12/2026: su ficha tiene foto propia y el plan salía con una genérica (el Kiyome, con un edificio de Puerto Madero).
  [/^jardin japones/, 'jardin-japones', [1, 2]],
  [/^museo de arte popular/, 'museo-arte-popular', [1, 2]],
  [/^teatro premier/, 'teatro-premier', []],
  [/^teatro maipo/, 'teatro-maipo', [1]],
  [/^teatro liceo/, 'teatro-liceo', []],
  [/^pulperia argentina/, 'pulperia-argentina', []],
  [/^plaza arenales/, 'plaza-arenales', [1, 2]],
  [/^parque los andes/, 'parque-los-andes', []],
  [/^parque chacabuco/, 'parque-chacabuco', [1, 2]],
  [/^museo sivori/, 'museo-sivori', [1, 2]],
  [/^museo casa carlos gardel/, 'museo-casa-gardel', [1, 2]],
  [/^cafe tortoni/, 'cafe-tortoni', [1, 2]],
  [/^teatro vorterix/, 'teatro-vorterix', []],
  [/cultural konex/, 'konex', [1]],
  [/^la trastienda/, 'la-trastienda', [1]],
  [/^paseo la plaza/, 'paseo-la-plaza', [1, 2]],
  [/^teatro picadero/, 'teatro-picadero', []],
  [/^el beso\b/, 'el-beso', []],
  [/^teatro metropolitan/, 'teatro-metropolitan', []],
  [/^casa de la cultura$/, 'pena-casa-de-la-cultura', [1, 2]],
  [/^teatro opera/, 'teatro-opera', [1]],
  [/^parque de la estacion/, 'parque-de-la-estacion-balvanera', [1, 2]],
  [/^multiteatro/, 'multiteatro', []],
  [/^teatro gran rex/, 'gran-rex', []],
  [/centro cultural recoleta/, 'centro-cultural-recoleta', [1, 2]],
  [/^centro ana frank/, 'centro-ana-frank', [1]],
  [/^torre monumental/, 'torre-monumental', []],
  [/^cementerio de la recoleta/, 'cementerio-recoleta', [1, 2]],
  [/^museo (benito )?quinquela/, 'quinquela', []],
  [/^la viruta/, 'la-viruta', []],
  [/^parque de los patricios/, 'parque-de-los-patricios', [1, 2]],
  [/^centro cultural 25 de mayo/, 'centro-cultural-25-de-mayo', [1]],
  [/^malba/, 'malba', []],
  [/^parque de la ciudad$/, 'parque-de-la-ciudad', []],
  [/^parque rivadavia/, 'parque-rivadavia', []],
  [/^museo nacional de bellas artes/, 'bellas-artes', [1, 2]],
  [/^plaza francia/, 'feria-plaza-francia', [1, 2]],
  [/^plaza manuel belgrano/, 'feria-artesanal-plaza-manuel-belgrano', []],
  [/^plaza houssay/, 'feria-plaza-houssay', []],
  [/^parque lezama/, 'parque-lezama', [1, 2]],
  [/^mercado de (las )?pulgas/, 'mercado-de-pulgas', [1, 2]],
  [/^feria de mataderos/, 'feria-mataderos', []],
  [/^parque sarmiento/, 'parque-sarmiento', [1, 2]],
  [/^parque roca/, 'parque-roca', []],
  [/^parque centenario/, 'parque-centenario', [1, 2]],
  [/^parque saavedra/, 'parque-saavedra', [1, 2]],
  [/^plaza irlanda/, 'plaza-irlanda', [1]],
  [/^museo del cine/, 'museo-del-cine', [1, 2]],
  [/^teatro colon\b/, 'teatro-colon', [1]],
  [/^usina del arte/, 'usina-del-arte', [1, 2]],
  [/^(palacio libertad|centro cultural kirchner)/, 'palacio-libertad', []],
  [/^planetario/, 'planetario', [1]],
  [/^museo (de arte )?moderno/, 'museo-moderno', [1, 2]],
  [/^centro cultural de la cooperacion/, 'centro-cultural-de-la-cooperacion', []],
  [/^teatro coliseo/, 'teatro-coliseo', []],
  [/^biblioteca nacional/, 'biblioteca-nacional', [1, 2]],
  [/^teatro presidente alvear/, 'teatro-presidente-alvear', []],
  [/^fundacion proa/, 'proa', [1]],
  [/^ecoparque/, 'ecoparque', [1, 2]],
  [/^autodromo (de la ciudad|oscar)/, 'autodromo-galvez', []],
  [/^la biela/, 'la-biela', []],
  [/^club (villa )?malcol?m/, 'club-villa-malcolm', []],
  [/^casa brandon/, 'casa-brandon', []],
  [/^niceto (club|bar)|niceto club$|^humboldt 1358/, 'niceto-club', []],
  [/^salon canning/, 'salon-canning', []],
  [/^el querandi/, 'el-querandi', []],
  [/^estadio (river plate|monumental)/, 'estadio-monumental-river', []],
  [/^visit caminito/, 'caminito', [1, 2]],
  [/^(museo )?miju\b/, 'miju-museo-imaginacion-y-juego', []],
  [/^bar notable el estano/, 'bar-el-estano-1880', []],
  // Fotos de Turismo de la Ciudad (CC BY 2.5 AR, 23/12/2026).
  [/^el camarin de las musas/, 'el-camarin-de-las-musas', []],
  [/^auditorio de belgrano/, 'auditorio-de-belgrano', []],
  [/^(club|centro) cultural matienzo/, 'centro-cultural-matienzo', []],
  [/^la ventana$/, 'la-ventana', []],
  [/^madero tango/, 'madero-tango', []],
  [/^bebop club/, 'bebop-club', []],
  [/^(centro cultural )?torquato tasso/, 'torquato-tasso', []],
  [/^teatro ciego/, 'teatro-ciego', []],
  [/^nd (ateneo|teatro)/, 'nd-ateneo-teatro', []],
  [/^teatro (gran )?astros/, 'teatro-astros', []],
  [/^teatro politeama/, 'teatro-politeama', []],
  [/^teatro regina/, 'teatro-regina', []],
  [/^multiescena/, 'teatro-multiescena-cpm', []],
  [/^gala tango/, 'gala-tango', []],
  [/^uniclub/, 'uniclub-balvanera', []],
  [/^museo de esculturas luis perlotti/, 'museo-perlotti', []],
  [/^plaza julio cortazar/, 'feria-plaza-julio-cortazar', []],
  // Su ficha muestra el buzón rojo de la esquina (los buzones de Reyes salían con títeres, 29/12/2026).
  [/^el viejo buzon/, 'el-viejo-buzon', []],
];

/** El primer renglón de una lista que nombra a la sala. El nombre se limpia una vez, no una por renglón, y se recuerda:
 * abrir una ficha de Lugares pregunta por cientos de salas y trababa la página 2 s (27/12/2026). */
function porSala<T extends readonly [RegExp, ...unknown[]]>(lista: readonly T[]) {
  const vistas = new Map<string, T | undefined>();
  return (venue: string): T | undefined => {
    if (!vistas.has(venue)) {
      const limpio = norm(venue);
      vistas.set(venue, lista.find(([re]) => re.test(limpio)));
    }
    return vistas.get(venue);
  };
}
const fichaDe = porSala(VENUE_FICHAS);
/** Id de la ficha de la sala de un plan: "Combinar con algo cerca" no ofrece el mismo lugar al que ya vas. */
export const fichaDeSala = (venue: string | undefined): string | undefined => fichaDe(venue ?? '')?.[1];
const fotosDeFicha = (venue: string): string[] => {
  const f = fichaDe(venue);
  return f ? [placePhotoSrc(f[1]), ...f[2].map((n) => placePhotoSrc(`galeria/${f[1]}-${n}`))] : [];
};

/** Lo que el reparto de fotos necesita de cada actividad. */
type FotoInput = Pick<AgendaEvent, 'id' | 'venue' | 'category' | 'start' | 'foto'> & { sourceName?: string };

const poolDe = porSala(VENUE_POOLS);
const venuePool = (venue: string) => poolDe(venue)?.[1];

/**
 * Reparte las fotos de sala sin repetir: recorre las actividades en orden fijo (fecha y id) y a cada una le da la
 * primera foto libre de su sala. Determinístico: misma agenda, mismas fotos.
 */
export function allocateEventPhotos(
  events: ReadonlyArray<FotoInput>,
  index: Readonly<Record<string, readonly string[]>> = POOL_INDEX,
): Map<string, EventPhoto> {
  const used = new Set<string>();
  const out = new Map<string, EventPhoto>();
  const turno = new Map<string, number>();
  const compartidos = new Set<string>();
  const conOpciones = (fotos: readonly string[], t: number): EventPhoto => {
    const opciones = fotos.map((_, i) => fotos[(t + i) % fotos.length]!);
    return { src: opciones[0]!, illustrative: false, opciones };
  };
  const take = (pool: string | undefined) => {
    for (const n of (pool && index[pool]) || []) {
      const src = poolSrc(pool!, n);
      if (!used.has(src)) {
        used.add(src);
        return src;
      }
    }
    return null;
  };
  const sorted = [...events].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
  for (const e of sorted) {
    if (e.foto) {
      out.set(e.id, { src: e.foto, illustrative: false, credito: `Imagen: ${e.sourceName || 'el organizador'}` });
      continue;
    }
    const deSuPlan = take(PLAN_POOLS.find(([re]) => re.test(e.id))?.[1]);
    if (deSuPlan) {
      out.set(e.id, { src: deSuPlan, illustrative: true });
      continue;
    }
    const vp = venuePool(e.venue ?? '');
    const real = take(vp);
    if (real) {
      out.set(e.id, { src: real, illustrative: !REAL_POOLS.includes(vp!) });
      continue;
    }
    // Sin fotos propias libres: las de la ficha o, si la sala no tiene, las de su banco (23/12/2026: el Movistar Arena
    // tenía 5 fotos y 15 planes), empezando cada plan por una distinta.
    const ficha = fotosDeFicha(e.venue ?? '');
    const banco = !ficha.length && vp && REAL_POOLS.includes(vp) ? (index[vp] ?? []).map((n) => poolSrc(vp, n)) : [];
    if (banco.length) compartidos.add(vp!);
    const fotos = ficha.length ? ficha : banco;
    if (!fotos.length) continue;
    const t = turno.get(fotos[0]!) ?? 0;
    turno.set(fotos[0]!, t + 1);
    out.set(e.id, conOpciones(fotos, t));
  }
  // En un banco compartido, los planes que estrenaron cada foto también eligen según lo que ya está en pantalla.
  for (const e of sorted) {
    const vp = venuePool(e.venue ?? '');
    const p = out.get(e.id);
    if (!vp || !p || p.opciones || p.illustrative || e.foto || !compartidos.has(vp)) continue;
    const banco = (index[vp] ?? []).map((n) => poolSrc(vp, n));
    out.set(e.id, conOpciones(banco, banco.indexOf(p.src)));
  }
  return out;
}

let cache: { events: readonly unknown[]; map: Map<string, EventPhoto> } | null = null;

/** Foto exacta (de la sala) de una actividad; null si no tiene: entonces va una de referencia (`useCardImage`). */
export function eventPhoto(e: Pick<AgendaEvent, 'id'>, all: ReadonlyArray<FotoInput>): EventPhoto | null {
  if (!cache || cache.events !== all) cache = { events: all, map: allocateEventPhotos(all) };
  return cache.map.get(e.id) ?? null;
}

export const PHOTO_CREDITS_HREF = `${PHOTO_CREDITS_PATH}#${PHOTO_CREDITS_ID}`;
