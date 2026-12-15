// Cobertura de fotos del sitio: qué lugares y actividades no tienen foto y cuáles dependen de una licencia que pide
// crédito (CC BY, CC BY-SA). Lo usa scripts/fotos-cobertura.mjs (skill zero-attribution-image-pipeline).
import type { AgendaEvent } from '../events/importer';
import { PLACES } from '../places/places';
import { FOTOS_CEDIDAS } from '../places/fotosCedidas';
import { PLACE_PHOTOS } from '../places/photos';
import { eventPhoto } from './eventPhoto';
import { POOL_CREDITS } from './poolCredits';
import { POOL_INDEX } from './poolIndex';
import { FAMILY_POOLS } from './referencia';

/** Licencias que no exigen mostrar crédito: dominio público y CC0 (Pixabay y Pexels tampoco lo exigen). */
export const noAttribution = (license: string): boolean => /^(cc0|public domain|pd\b|pixabay|pexels)/i.test(license.trim());

/** Familia de la licencia, sin versión ("CC BY-SA 4.0" → "CC BY-SA"). */
export const licenseFamily = (license: string): string => (noAttribution(license) ? 'Sin atribución' : license.replace(/\s+[\d.]+.*$/, '').trim());

export interface PhotoCoverage {
  places: { total: number; withoutPhoto: string[]; byLicense: Record<string, number>; needsCredit: string[] };
  events: { total: number; withoutPhoto: string[]; illustrative: number; real: number };
  pool: { total: number; byLicense: Record<string, number> };
  /** Fotos de referencia disponibles por familia (bancos ref-* y de tipo de actividad). */
  referencias: Record<string, number>;
}

const count = (acc: Record<string, number>, k: string) => ((acc[k] = (acc[k] ?? 0) + 1), acc);

export function photoCoverage(events: ReadonlyArray<AgendaEvent>): PhotoCoverage {
  const byLicense: Record<string, number> = {};
  const needsCredit: string[] = [];
  const withoutPhoto: string[] = [];
  for (const p of PLACES) {
    if (FOTOS_CEDIDAS[p.id]) {
      // Cedida por el lugar: foto propia con crédito escrito en /creditos-fotos ("Foto cedida por …").
      count(byLicense, 'cedida');
      continue;
    }
    const ph = PLACE_PHOTOS[p.id];
    if (p.photo === false || !ph) {
      withoutPhoto.push(p.id);
      continue;
    }
    count(byLicense, licenseFamily(ph.license));
    if (!noAttribution(ph.license)) needsCredit.push(p.id);
  }
  const ev = { total: events.length, withoutPhoto: [] as string[], illustrative: 0, real: 0 };
  for (const e of events) {
    const ph = eventPhoto(e, events);
    if (!ph) ev.withoutPhoto.push(e.id);
    else if (ph.illustrative) ev.illustrative++;
    else ev.real++;
  }
  const pool = Object.values(POOL_CREDITS).reduce((acc, c) => count(acc, licenseFamily(c.license)), {} as Record<string, number>);
  return {
    places: { total: PLACES.length, withoutPhoto, byLicense, needsCredit },
    events: ev,
    pool: { total: Object.keys(POOL_CREDITS).length, byLicense: pool },
    referencias: Object.fromEntries(Object.entries(FAMILY_POOLS).map(([f, pools]) => [f, pools.reduce((n, p) => n + (POOL_INDEX[p]?.length ?? 0), 0)])),
  };
}
