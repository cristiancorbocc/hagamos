// Barrio (y punto en el mapa) de las actividades que la fuente publica solo con calle y altura (UX-15, 22/12/2026: 267
// de 732 fichas salían sin barrio). Nunca se adivina: lo dice el servicio oficial de direcciones de la Ciudad (USIG) o
// lo publica la misma fuente en otra función de esa sala. Lo que no se resuelve queda sin barrio, como antes.
// Revisada a mano: Figueroa Alcorta 7597 (River) va como Núñez, igual que la ficha del estadio (barrioOficial.test.ts).
// La red corre en el importador; lo averiguado queda en content/curaduria/barrios-direcciones.json y no se repite.
import { normalize, type AgendaEvent } from './importer.ts';
import { venueKey } from './venueCoords.ts';
import { zoneOfBarrio } from './zones.ts';

export interface PuntoOficial {
  barrio: string;
  lat: number;
  lng: number;
}
/** Dirección (`claveDireccion`) → punto oficial; null = el servicio no la reconoce (no se vuelve a preguntar). */
export type Direcciones = Record<string, PuntoOficial | null>;

export const USIG_DIRECCIONES = 'https://servicios.usig.buenosaires.gob.ar/normalizar/';
export const USIG_BARRIO = 'https://datosabiertos-usig-apis.buenosaires.gob.ar/datos_utiles';

/** Como lo escribe el sitio: el servicio oficial los manda sin tildes o abreviados. */
const NOMBRES: Readonly<Record<string, string>> = {
  boca: 'La Boca', nunez: 'Núñez', paternal: 'La Paternal', 'villa gral mitre': 'Villa General Mitre', 'villa gral. mitre': 'Villa General Mitre',
  'san nicolas': 'San Nicolás', 'san cristobal': 'San Cristóbal', constitucion: 'Constitución', agronomia: 'Agronomía',
  'villa ortuzar': 'Villa Ortúzar', 'villa pueyrredon': 'Villa Pueyrredón', 'velez sarsfield': 'Vélez Sarsfield', 'villa del parque': 'Villa del Parque',
};

/** "Uriarte, 1289" → "uriarte 1289"; '' si no hay calle con altura (sin altura el barrio sería una suposición). */
export function claveDireccion(address: string): string {
  const calle = address
    .replace(/,?\s*(ciudad aut[oó]noma de )?buenos aires\b.*$/i, '')
    .replace(/\s+-\s+.*$|\s*\(.*$/, '')
    .replace(/,\s*(?=\d)/, ' ')
    .split(',')[0]!
    .replace(/\s+/g, ' ')
    .trim();
  return /[a-záéíóúñ]{3}.*\s\d{2,5}$/i.test(calle) ? normalize(calle) : '';
}

/** La respuesta de `normalizar`: sirve solo si reconoce UNA dirección de la Ciudad con altura y punto. */
export function puntoDeUsig(json: unknown): { lat: number; lng: number } | null {
  const l = (json as { direccionesNormalizadas?: Array<{ tipo?: string; cod_partido?: string; coordenadas?: { x?: string; y?: string } }> } | null)?.direccionesNormalizadas;
  const caba = (l ?? []).filter((d) => d.cod_partido === 'caba');
  if (caba.length !== 1 || caba[0]!.tipo !== 'calle_altura') return null;
  const lat = Number(caba[0]!.coordenadas?.y);
  const lng = Number(caba[0]!.coordenadas?.x);
  return lat < -34.5 && lat > -34.72 && lng < -58.3 && lng > -58.55 ? { lat, lng } : null;
}

/** El barrio oficial con el nombre que usa el sitio; '' si no es un barrio de la Ciudad. */
export function barrioDeUsig(json: unknown): string {
  const b = String((json as { barrio?: unknown } | null)?.barrio ?? '').trim();
  const nombre = NOMBRES[normalize(b)] ?? b;
  return zoneOfBarrio(nombre) ? nombre : '';
}

const falta = (e: AgendaEvent) => !e.barrio || (e.lat === null && Boolean(claveDireccion(e.address)));

/** Direcciones que faltan averiguar, sin repetir: primero las que dejan más fichas sin barrio. */
export function direccionesPendientes(events: readonly AgendaEvent[], saben: Direcciones): string[] {
  const n = new Map<string, number>();
  for (const e of events) {
    const k = e.barrio ? '' : claveDireccion(e.address);
    if (k && !Object.hasOwn(saben, k)) n.set(k, (n.get(k) ?? 0) + 1);
  }
  return [...n].sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

/** Completa barrio y punto donde faltan. Nunca pisa lo que publica la fuente. */
export function completarBarrios(events: readonly AgendaEvent[], saben: Direcciones): AgendaEvent[] {
  // La misma sala con barrio en otra función de la fuente (si dan más de uno, no se usa).
  const porSala = new Map<string, Set<string>>();
  for (const e of events) if (e.venue && e.barrio && zoneOfBarrio(e.barrio)) porSala.set(venueKey(e.venue), (porSala.get(venueKey(e.venue)) ?? new Set()).add(e.barrio));
  return events.map((e) => {
    if (!falta(e)) return e;
    const oficial = saben[claveDireccion(e.address)] ?? null;
    const sala = e.venue ? porSala.get(venueKey(e.venue)) : undefined;
    const barrio = e.barrio || oficial?.barrio || (sala?.size === 1 ? [...sala][0]! : '');
    const punto = e.lat === null && e.lng === null && oficial ? { lat: oficial.lat, lng: oficial.lng } : {};
    return barrio === e.barrio && !oficial ? e : { ...e, ...punto, barrio };
  });
}

/**
 * Le pregunta al servicio de la Ciudad lo que falta, de a una y con tope. Si no contesta, corta y se reintenta mañana:
 * nunca frena la agenda.
 */
export async function averiguarBarrios(events: readonly AgendaEvent[], saben: Direcciones, leer: (url: string) => Promise<unknown>, tope = 120): Promise<Direcciones> {
  const out: Direcciones = { ...saben };
  let fallas = 0;
  for (const k of direccionesPendientes(events, saben).slice(0, tope)) {
    try {
      const p = puntoDeUsig(await leer(`${USIG_DIRECCIONES}?${new URLSearchParams({ direccion: `${k}, caba`, geocodificar: 'true', maxOptions: '3' })}`));
      const barrio = p ? barrioDeUsig(await leer(`${USIG_BARRIO}?x=${p.lng}&y=${p.lat}`)) : '';
      out[k] = p && barrio ? { barrio, lat: p.lat, lng: p.lng } : null;
    } catch {
      if (++fallas >= 3) break;
    }
  }
  return out;
}
