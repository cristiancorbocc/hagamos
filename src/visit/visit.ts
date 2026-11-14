// “De visita en Buenos Aires”: lo imprescindible para quien llega y no conoce la ciudad.
// Regla: solo se afirma lo que el sitio puede sostener. Lo que cambia (tarifas, medios de pago) se deriva a la fuente oficial.
import { filterEvents } from '../events/agenda';
import { CATEGORY_INFO } from '../events/categories';
import type { AgendaEvent, Category } from '../events/importer';
import { ZONE_BARRIOS, zonePath } from '../events/landings';
import { ZONES, zoneOf, type Zone } from '../events/zones';

export const VISIT_PATH = '/de-visita';

/** Nombres de una palabra para la frase “Sobre todo teatro y muestras”. */
const SHORT: Partial<Record<Category, string>> = {
  Música: 'música',
  Exposición: 'muestras',
  Paseo: 'paseos',
  Infantil: 'actividades para chicos',
};

export interface ZoneSummary {
  zone: Zone;
  path: string;
  barrios: string;
  /** Actividades vigentes en la zona. */
  count: number;
  /** Lo que más hay en la zona, en palabras (“teatro y música en vivo”). */
  mostly: string;
}

/** Resumen por zona armado con la agenda vigente: cuánto hay y de qué. Zonas sin actividades no se listan. */
export function zoneSummaries(events: readonly AgendaEvent[], today: string): ZoneSummary[] {
  const current = filterEvents(events, 'all', today);
  return ZONES.map((zone) => {
    const list = current.filter((e) => zoneOf(e) === zone);
    const byCategory = new Map<string, number>();
    for (const e of list) byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + 1);
    const top = [...byCategory.entries()]
      .filter(([c]) => c !== 'Otros')
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
      .slice(0, 2)
      .map(([c]) => SHORT[c as Category] ?? (CATEGORY_INFO[c as Category] ?? CATEGORY_INFO.Otros).label.toLowerCase());
    return { zone, path: zonePath(zone), barrios: ZONE_BARRIOS[zone], count: list.length, mostly: top.join(' y ') };
  }).filter((z) => z.count > 0);
}

/** Palabras que aparecen en la agenda o en la app y que un visitante puede no conocer. */
export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: 'Che', meaning: 'Forma de llamar la atención de alguien, entre amigos. Como “ey” o “oye”.' },
  { term: 'Dale', meaning: '“Sí”, “de acuerdo” o “vamos”.' },
  { term: 'Finde', meaning: 'Fin de semana.' },
  { term: 'Pinta', meaning: 'Algo “pinta” cuando dan ganas de hacerlo. “Tres planes que pintan”: tres planes que tientan.' },
  { term: 'A la gorra', meaning: 'Sin precio fijo: al final cada persona paga lo que quiere o puede.' },
  { term: 'Milonga', meaning: 'Lugar o reunión donde se baila tango. También es un género musical.' },
  { term: 'Barrio', meaning: 'Cada una de las 48 zonas en que se divide la ciudad. Acá todo se ubica por barrio.' },
];

export interface VisitFaq {
  question: string;
  answer: string;
}

/** Visibles en la página y, idénticas, como FAQPage. */
export const VISIT_FAQ: VisitFaq[] = [
  {
    question: '¿Qué puedo hacer hoy en Buenos Aires si estoy de visita?',
    answer:
      'En “Qué hacer hoy” ves las actividades del día en la Ciudad de Buenos Aires con horario, lugar, barrio y un botón para ver cómo llegar. También podés elegir otro día en el calendario de la agenda.',
  },
  {
    question: '¿Hay cosas para hacer gratis en Buenos Aires?',
    answer:
      'Sí. La página “Qué hacer gratis” junta las actividades que las fuentes oficiales informan como gratuitas. Además, ninguno de los planes propios de Che, hagamos obliga a gastar.',
  },
  {
    question: '¿Cómo sé dónde queda cada actividad?',
    answer:
      'Cada actividad dice la sala y el barrio, y tiene un botón “Cómo llegar” que abre el mapa. También podés filtrar la agenda por zona de la ciudad.',
  },
  {
    question: '¿Sirve si viajo con chicos?',
    answer:
      'Sí. En “En familia” hay planes separados por la edad de los chicos y la agenda tiene una categoría con actividades para ellos.',
  },
  {
    question: '¿La información es confiable?',
    answer:
      'La agenda sale de fuentes oficiales de la Ciudad y del Estado nacional, citadas en cada actividad, y se actualiza lunes, miércoles y viernes. Antes de ir conviene confirmar horario y precio en la fuente.',
  },
];
