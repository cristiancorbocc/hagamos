// "Planes en casa" (dueño, 07/12/2026): subsección de Ideas con las ideas que se hacen en casa, ordenadas por con quién
// (una página por público) y, adentro, por tipo. Sale del catálogo de siempre: no hay ideas aparte.
import { audiencesOf } from '../domain/recommender';
import type { Audience, Mission } from '../domain/types';

export const EN_CASA_PATH = '/ideas/en-casa';

export interface PublicoCasa {
  slug: string;
  audience: Audience;
  label: string;
  title: string;
  lead: string;
}

export const PUBLICOS_CASA: readonly PublicoCasa[] = [
  {
    slug: 'pareja',
    audience: 'couple',
    label: 'En pareja',
    title: 'Planes en casa en pareja',
    lead: 'Para una noche o un domingo de a dos sin salir: cocinar juntos, jugar, crear algo o charlar distinto.',
  },
  {
    slug: 'amigos',
    audience: 'friends',
    label: 'Con amigos',
    title: 'Planes en casa con amigos',
    lead: 'Para cuando caen dos o tres amigos y no quieren salir: juegos inventados, trivia propia, karaoke o picada armada entre todos.',
  },
  {
    slug: 'grupo',
    audience: 'group',
    label: 'En grupo',
    title: 'Planes en casa para un grupo',
    lead: 'Para cinco o más: juegos por equipos, desafíos de cocina y propuestas que hacen participar a todos.',
  },
  {
    slug: 'con-chicos',
    audience: 'family',
    label: 'Con chicos',
    title: 'Planes en casa con chicos',
    lead: 'Para los días de lluvia o de mucho calor: carpa en el living, títeres, búsqueda del tesoro y cine en casa, por edad.',
  },
];

export const enCasaPath = (p?: PublicoCasa) => (p ? `${EN_CASA_PATH}/${p.slug}` : EN_CASA_PATH);
export const publicoCasaFromSlug = (slug: string) => PUBLICOS_CASA.find((p) => p.slug === slug) ?? null;

/** Ideas que se hacen en casa (o en casa o afuera), opcionalmente para un público. Conserva el orden del catálogo. */
export function ideasEnCasa(catalog: readonly Mission[], audience?: Audience): Mission[] {
  return catalog.filter((m) => m.setting !== 'out' && (!audience || audiencesOf(m).includes(audience)));
}

export interface GrupoCasa {
  id: string;
  titulo: string;
  ideas: Mission[];
}

/**
 * Secciones de la página: primero las rápidas (media hora o menos) y después por tipo. Cada idea va en una sola
 * sección (la primera que le toca), así la página no repite.
 */
export function gruposEnCasa(ideas: readonly Mission[]): GrupoCasa[] {
  const reglas: Array<{ id: string; titulo: string; entra: (m: Mission) => boolean }> = [
    { id: 'rapidos', titulo: 'Rápidos: media hora o menos', entra: (m) => m.estimatedMinutes <= 30 },
    { id: 'jugar', titulo: 'Para jugar', entra: (m) => m.styles.includes('play') },
    { id: 'crear', titulo: 'Para crear o cocinar', entra: (m) => m.styles.includes('creative') || m.styles.includes('teamwork') },
    { id: 'charlar', titulo: 'Para charlar y bajar un cambio', entra: () => true },
  ];
  const usados = new Set<string>();
  return reglas
    .map((r) => {
      const lista = ideas.filter((m) => !usados.has(m.id) && r.entra(m));
      for (const m of lista) usados.add(m.id);
      return { id: r.id, titulo: r.titulo, ideas: lista };
    })
    .filter((g) => g.ideas.length > 0);
}

export const EN_CASA_FAQ: Array<{ question: string; answer: string }> = [
  {
    question: '¿Qué hacer en casa un domingo?',
    answer:
      'En Che, hagamos tenés ideas para hacer en casa ordenadas por con quién estás (en pareja, con amigos, en grupo o con chicos) y por tipo: para jugar, para crear o cocinar y para charlar. Cada idea trae los pasos, cuánto dura y qué hace falta.',
  },
  {
    question: '¿Qué hacer en casa cuando llueve?',
    answer:
      'Todas las ideas de esta página se hacen bajo techo, así que sirven para un día de lluvia: desde una trivia armada por ustedes o una picada colaborativa hasta una carpa en el living con los chicos.',
  },
  {
    question: '¿Hace falta gastar plata?',
    answer:
      'Ninguna idea obliga a gastar: se hacen con lo que suele haber en casa. Si hay un gasto opcional (por ejemplo, algo para comer), está indicado en la idea.',
  },
];
