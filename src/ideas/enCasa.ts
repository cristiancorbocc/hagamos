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
    lead: 'Para una noche o un domingo de a dos sin salir: cocinar juntos, una cata de yerbas, un spa en casa, una cápsula del tiempo o planear la próxima escapada.',
  },
  {
    slug: 'amigos',
    audience: 'friends',
    label: 'Con amigos',
    title: 'Planes en casa con amigos',
    lead: 'Para cuando caen amigos y no quieren salir: cata a ciegas, presentaciones absurdas, misterio en el living, torneo de truco o feria de trueque.',
  },
  {
    slug: 'grupo',
    audience: 'group',
    label: 'En grupo',
    title: 'Planes en casa para un grupo',
    lead: 'Para cinco o más: escape room casero, juegos de un minuto, bingo de canciones, corto mudo y desafíos de cocina por equipos.',
  },
  {
    slug: 'con-chicos',
    audience: 'family',
    label: 'Con chicos',
    title: 'Planes en casa con chicos',
    lead: 'Para los días de lluvia o de mucho calor, por edad: teatro de sombras, volcanes en la cocina, circuito de bolitas, huerta en la ventana y carpa en el living.',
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
    { id: 'misterio', titulo: 'Misterios y sorpresas', entra: (m) => m.styles.includes('surprise') },
    { id: 'jugar', titulo: 'Para jugar y competir', entra: (m) => m.styles.includes('play') },
    { id: 'crear', titulo: 'Para crear, filmar o escribir', entra: (m) => m.styles.includes('creative') },
    { id: 'equipo', titulo: 'Para cocinar y hacer en equipo', entra: (m) => m.styles.includes('teamwork') },
    { id: 'charlar', titulo: 'Para charlar', entra: (m) => m.styles.includes('conversation') },
    { id: 'tranqui', titulo: 'Para bajar un cambio', entra: () => true },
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
      'En Che, hagamos tenés ideas para hacer en casa ordenadas por con quién estás (en pareja, con amigos, en grupo o con chicos) y por tipo: rápidos, misterios y sorpresas, para jugar, para crear, para cocinar en equipo, para charlar y para bajar un cambio. Cada idea trae los pasos, cuánto dura y qué hace falta.',
  },
  {
    question: '¿Qué hacer en casa cuando llueve?',
    answer:
      'Todas las ideas de esta página se hacen bajo techo, así que sirven para un día de lluvia: desde un misterio en el living, un escape room casero o una cata a ciegas hasta teatro de sombras con los chicos.',
  },
  {
    question: '¿Hace falta gastar plata?',
    answer:
      'Ninguna idea obliga a gastar: se hacen con lo que suele haber en casa. Si hay un gasto opcional (por ejemplo, algo para comer), está indicado en la idea.',
  },
];
