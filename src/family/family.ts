// “En familia”: planes con chicos, separados por edad. Datos y textos de las páginas /familia.
import { AGE_BANDS } from '../domain/labels';
import { audiencesOf } from '../domain/recommender';
import type { AgeBand, Mission } from '../domain/types';

export interface AgeInfo {
  slug: string;
  /** Chip y navegación. */
  label: string;
  /** Título de la página de esa edad. */
  title: string;
  lead: string;
}

export const AGE_INFO: Record<AgeBand, AgeInfo> = {
  baby: {
    slug: 'bebes',
    label: '0 a 1 año',
    title: 'Planes con bebés de 0 a 1 año',
    lead: 'Planes cortos y tranquilos para hacer con un bebé: explorar, mirar, escuchar y pasear, siempre al ritmo de ustedes.',
  },
  toddler: {
    slug: '1-a-3',
    label: '1 a 3 años',
    title: 'Planes con chicos de 1 a 3 años',
    lead: 'Para la edad de caminar, trepar y preguntar todo: juegos de movimiento, paseos con misión y ratos de calma.',
  },
  preschool: {
    slug: '3-a-6',
    label: '3 a 6 años',
    title: 'Planes con chicos de 3 a 6 años',
    lead: 'Para la edad de imaginar: búsquedas del tesoro, títeres, cocina y aventuras por la plaza o el barrio.',
  },
  kid: {
    slug: '6-o-mas',
    label: '6 años o más',
    title: 'Planes con chicos de 6 años o más',
    lead: 'Planes para chicos más grandes: torneos, museos con misión, bici y exploración de barrios nuevos.',
  },
};

export const FAMILY_PATH = '/familia';
export const agePath = (age: AgeBand) => `${FAMILY_PATH}/${AGE_INFO[age].slug}`;
export const ageFromSlug = (slug: string): AgeBand | null => AGE_BANDS.find((a) => AGE_INFO[a].slug === slug) ?? null;

/** Planes para familia, opcionalmente de una edad. Conserva el orden del catálogo. */
export function familyPlans(catalog: readonly Mission[], age?: AgeBand): Mission[] {
  return catalog.filter((m) => audiencesOf(m).includes('family') && (!age || (m.ages ?? []).includes(age)));
}

export interface FamilyFaq {
  question: string;
  answer: string;
}

/** Preguntas de la página (visibles y, idénticas, como FAQPage). Solo afirmaciones verdaderas hoy. */
export const FAMILY_FAQ: FamilyFaq[] = [
  {
    question: '¿Qué puedo hacer con chicos en Buenos Aires?',
    answer:
      'En Che, hagamos encontrás planes para hacer en familia separados por edad (0 a 1 año, 1 a 3, 3 a 6 y 6 o más) y la agenda de actividades para chicos en la Ciudad de Buenos Aires para los próximos 90 días.',
  },
  {
    question: '¿Qué hago con los chicos si llueve?',
    answer:
      'Casi todos los planes en casa funcionan con lluvia: circuito de almohadones, carpa en el living, títeres, cine en casa o cuento con linternas. Cada plan para salir trae además su variante para un día de lluvia.',
  },
  {
    question: '¿Los planes en familia cuestan plata?',
    answer:
      'Ninguno obliga a gastar. La mayoría se hace con cosas que ya hay en casa; cuando hay un gasto opcional, como una merienda o una entrada, está indicado en el plan.',
  },
  {
    question: '¿Cómo sé si un plan es para la edad de mi hijo?',
    answer:
      'Cada plan indica para qué edades está pensado y trae notas de seguridad. Si elegís una edad, solo ves planes para esa edad. Igual, cada chico tiene su ritmo: adaptalo o pasá a otro.',
  },
];
