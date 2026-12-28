import { describe, expect, it } from 'vitest';
import { ESCAPADAS_AVION } from '../escapadas/avion';
import { loose } from '../test/ld';
import { PLACE_COORDS } from '../places/coords';
import { INDEXING_ENABLED, SITE_URL } from '../config/site';
import { ALL_MISSIONS } from '../content/catalog';
import { renderPage } from '../entry-server';
import { makeMission } from '../test/fixtures';
import type { AgendaEvent } from '../events/importer';
import { BLOG_TAG_IDS, POSTS, postPath } from '../blog/posts';
import { RECORRIDOS } from '../places/recorridos';
import { WALKS } from '../places/walksEn';
import { ESCAPADAS } from '../escapadas/escapadas';
import { barrioSlug } from '../events/zones';
import { BARRIOS_TODOS, barrioIndexable } from '../places/barrios';
import { PLACES } from '../places/places';
import { placeType } from './placeType';
import { TYPE_PAGES } from '../places/typePages';
import { EN_PLACE_IDS } from '../places/en';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLANES_PATH, planPath, planSets } from '../planes/planes';

const PLACE_PAGES = [
  ...PLACES.map((p) => [`/lugares/${p.id}`, `lugares/${p.id}.html`]),
  ...BARRIOS_TODOS.map((b) => [`/barrios/${barrioSlug(b)}`, `barrios/${barrioSlug(b)}.html`]),
  ...TYPE_PAGES.map((t) => [`/lugares/tipo/${t.slug}`, `lugares/tipo/${t.slug}.html`]),
  ['/en/places', 'en/places.html'],
  ...EN_PLACE_IDS.map((id) => [`/en/places/${id}`, `en/places/${id}.html`]),
];
/** Landings /planes/<barrio>-<intención> que salen solo con los lugares (sin agenda): índice + una por combinación. */
const PLAN_SETS = planSets([]);
const PLAN_PAGES = PLAN_SETS.length > 0 ? [[PLANES_PATH, 'planes.html'], ['/planes/gratis-por-barrio', 'planes/gratis-por-barrio.html'], ...PLAN_SETS.map((s) => [planPath(s.barrio, s.intencion), `${planPath(s.barrio, s.intencion).slice(1)}.html`])] : [];
// /hoy/<barrio>: una por barrio con 6+ lugares; con estos datos de prueba todas tienen 2+ salidas (se listan).
const HOY_PAGES = HOY_BARRIOS.map((b) => [hoyPath(b), `${hoyPath(b).slice(1)}.html`]);
const TAGS_USED = BLOG_TAG_IDS.filter((t) => POSTS.some((p) => p.status === 'published' && (p.lang ?? 'es') === 'es' && p.tags?.includes(t)));
import { FAQ } from './faq';
import { HOY_BARRIOS, hoyPath } from '../hoy/paths';
import {
  eventLd,
  faqLd,
  headersFile,
  headTags,
  howToLd,
  clip,
  escapadaSeoTitles,
  llmsTxt,
  organizationLd,
  websiteLd,
  renderDocument,
  robotsTxt,
  seoPages,
  seoTitle,
  eventSeoTitles,
  sitemapXml,
} from './meta';

const mission = makeMission({
  id: 'idea-x',
  title: 'Idea "con" <comillas>',
  hook: 'Un gancho.',
  steps: ['Uno.', 'Dos.', 'Tres.'],
  estimatedMinutes: 45,
  prepMinutes: 5,
  materialsOptional: ['Papel'],
});
const TEMPLATE =
  '<!doctype html><html lang="es-AR"><head><meta name="robots" content="noindex" /><meta name="description" content="x" /><title>Viejo</title></head><body><div id="root"></div></body></html>';

describe('interruptor de indexación', () => {
  it('está prendido (decisión del dueño, 30/11/2026)', () => {
    expect(INDEXING_ENABLED).toBe(true);
  });

  it('apagado: noindex, robots bloquea todo, X-Robots-Tag presente', () => {
    expect(headTags(seoPages([])[0]!, false)).toContain('content="noindex, nofollow"');
    expect(robotsTxt(false)).toContain('Disallow: /');
    expect(robotsTxt(false)).not.toContain('Sitemap');
    expect(headersFile(false)).toContain('X-Robots-Tag: noindex, nofollow');
  });

  it('encendido: index, sitemap en robots, sin X-Robots-Tag, /guardadas excluida', () => {
    expect(headTags(seoPages([])[0]!, true)).toContain('content="index, follow');
    expect(robotsTxt(true)).toContain('Allow: /');
    expect(robotsTxt(true)).toContain('Disallow: /guardadas');
    expect(robotsTxt(true)).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(headersFile(true)).not.toContain('X-Robots-Tag');
  });

  it('las cabeceras de seguridad están siempre', () => {
    for (const indexing of [true, false]) {
      expect(headersFile(indexing)).toContain("Content-Security-Policy: default-src 'self'");
    }
  });
});

describe('páginas y metadatos', () => {
  const pages = seoPages([mission]);

  it('genera inicio, buscador, cómo funciona y una página por idea', () => {
    expect(pages.map((p) => [p.path, p.file])).toEqual([
      ['/', 'index.html'],
      ['/ideas', 'ideas.html'],
      ['/agenda', 'agenda.html'],
      ['/como-funciona', 'como-funciona.html'],
      ['/lugares', 'lugares.html'],
      ...PLACE_PAGES,
      ['/blog', 'blog.html'],
      ['/en/guides', 'en/guides.html'],
      ...POSTS.filter((p) => p.status === 'published').map((p) => [postPath(p.slug), `blog/${p.slug}.html`]),
      ...TAGS_USED.map((t) => [`/blog/tema/${t}`, `blog/tema/${t}.html`]),
      // Colecciones de Ideas (07/12/2026): con la idea de prueba (en pareja), en casa general, en pareja y equipos.
      ['/ideas/en-casa', 'ideas/en-casa.html'],
      ['/ideas/en-casa/pareja', 'ideas/en-casa/pareja.html'],
      ['/ideas/equipos', 'ideas/equipos.html'],
      ...PLAN_PAGES,
      ...HOY_PAGES,
      ['/idea/idea-x', 'idea/idea-x.html'],
      ['/guardadas', 'guardadas.html'],
      ['/juegos', 'juegos.html'],
      ['/juegos/famoso-por-barrio', 'juegos/famoso-por-barrio.html'],
      ['/juegos/desafio', 'juegos/desafio.html'],
      ['/juegos/pasaporche', 'juegos/pasaporche.html'],
      ['/creditos-fotos', 'creditos-fotos.html'],
      ['/votar', 'votar.html'],
      ['/salida-armada', 'salida-armada.html'],
      ['/agenda/publica-tu-evento', 'agenda/publica-tu-evento.html'],
      ['/publica-tu-evento', 'publica-tu-evento.html'],
      ['/quienes-somos', 'quienes-somos.html'],
      ['/como-verificamos', 'como-verificamos.html'],
      ['/privacidad', 'privacidad.html'],
      ['/terminos', 'terminos.html'],
      ['/contacto', 'contacto.html'],
      ['/como-nos-financiamos', 'como-nos-financiamos.html'],
      ['/publicidad', 'publicidad.html'],
      ['/fotosbuenosaires', 'fotosbuenosaires.html'],
      ['/para-lugares', 'para-lugares.html'],
      ['/en', 'en.html'],
      ['/en/whats-on', 'en/whats-on.html'],
      ['/arma-tu-salida', 'arma-tu-salida.html'],
      ['/nos-queda-bien', 'nos-queda-bien.html'],
      ['/mis-dias', 'mis-dias.html'],
      ['/en/my-days', 'en/my-days.html'],
      ['/recorridos', 'recorridos.html'],
      ...RECORRIDOS.map((r) => [`/recorridos/${r.slug}`, `recorridos/${r.slug}.html`]),
      ['/en/walks', 'en/walks.html'],
      ...WALKS.map((w) => [`/en/walks/${w.slug}`, `en/walks/${w.slug}.html`]),
      ['/escapadas', 'escapadas.html'],
      ...ESCAPADAS.map((e) => [`/escapadas/${e.slug}`, `escapadas/${e.slug}.html`]),
      ['/escapadas/en-avion', 'escapadas/en-avion.html'],
      ...ESCAPADAS_AVION.map((e) => [`/escapadas/en-avion/${e.slug}`, `escapadas/en-avion/${e.slug}.html`]),
      ['/en/day-trips', 'en/day-trips.html'],
      ['/que-plan-va-con-vos', 'que-plan-va-con-vos.html'],
      ['/mapa', 'mapa.html'],
      ['/buscar', 'buscar.html'],
      ['/redes', 'redes.html'],
      ['/404', '404.html'],
      ['/en/404', 'en/404.html'],
    ]);
  });

  it('descripciones de 160 caracteres o menos', () => {
    for (const p of seoPages(ALL_MISSIONS)) expect(p.description.length).toBeLessThanOrEqual(160);
  });

  it('títulos únicos', () => {
    const titles = seoPages(ALL_MISSIONS).map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('head con canonical, Open Graph y escape de comillas', () => {
    const head = headTags(pages.find((p) => p.path === '/idea/idea-x')!, false);
    expect(head).toContain(`<link rel="canonical" href="${SITE_URL}/idea/idea-x" />`);
    expect(head).toContain('og:type" content="article"');
    expect(head).toContain('Idea &quot;con&quot; &lt;comillas&gt;');
    expect(head).not.toContain('<comillas>');
  });

  it('JSON-LD no puede cerrar el <script>', () => {
    const evil = seoPages([makeMission({ id: 'malo', title: '</script><script>alert(1)</script>' })]);
    expect(headTags(evil[4]!, false)).not.toMatch(/<\/script><script>alert/);
  });
});

describe('datos estructurados', () => {
  it('HowTo con pasos, tiempo total y preparación', () => {
    const ld = loose(howToLd(mission));
    expect(ld['@type']).toBe('HowTo');
    expect(ld.totalTime).toBe('PT45M');
    expect(ld.prepTime).toBe('PT5M');
    expect(ld.step).toEqual([
      { '@type': 'HowToStep', position: 1, text: 'Uno.' },
      { '@type': 'HowToStep', position: 2, text: 'Dos.' },
      { '@type': 'HowToStep', position: 3, text: 'Tres.' },
    ]);
  });

  it('FAQPage idéntico a las preguntas visibles', () => {
    const ld = loose(faqLd()) as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
      FAQ.map((f) => [f.question, f.answer]),
    );
  });
});

describe('archivos para buscadores', () => {
  it('sitemap con todas las páginas listadas', () => {
    const xml = sitemapXml(seoPages([mission]), '2026-11-10');
    expect(xml).toContain(`<loc>${SITE_URL}/idea/idea-x</loc>`);
    expect(xml.match(/<url>/g)).toHaveLength(3 + 9 + POSTS.filter((p) => p.status === 'published').length + TAGS_USED.length + PLACE_PAGES.length + 9 + RECORRIDOS.length + 1 + (1 + WALKS.length) + ESCAPADAS.length + 1 + ESCAPADAS_AVION.length + PLAN_PAGES.length + HOY_PAGES.length + 3 + 3 + 3 + 1 + 1 + 1 + 1 - BARRIOS_TODOS.filter((b) => !barrioIndexable(b)).length); // las páginas de barrio con menos de 2 lugares van noindex y fuera del sitemap (11/12/2026)
    // (siguen: 3: /nos-queda-bien, /mis-dias y /en/my-days (27/12/2026); +1: /como-verificamos (27/12/2026); +1: /como-nos-financiamos (12/12/2026); +1: /para-lugares (15/12/2026); +1: /publicidad (17/12/2026); +1: /publica-tu-evento (17/12/2026); 1 + WALKS: /en/walks y cada recorrido en inglés; +3: /juegos y /juegos/famoso-por-barrio (08/12/2026) y /juegos/desafio (09/12/2026); +3: /en/guides, /en/whats-on y /en/day-trips (PRO-04, 10/12/2026); 1 + ESCAPADAS_AVION: /escapadas/en-avion y cada destino (11/12/2026)
  });

  it('llms.txt enumera las ideas con enlace', () => {
    const txt = llmsTxt([mission]);
    expect(txt.startsWith('# Che, hagamos')).toBe(true);
    // GEO-07: ya no lista cada idea; da 3 índices, fecha de actualización y fechas vigentes.
    expect(txt).not.toContain(`${SITE_URL}/idea/idea-x`);
    expect(txt.match(/\/idea\/[a-z0-9-]+\)/g) ?? []).toHaveLength(0);
    expect(txt).toMatch(/\nActualizado: \d{4}-\d{2}-\d{2}\n/);
    expect(txt).toContain(`(${SITE_URL}/ideas)`);
    expect(txt).not.toContain('## Fechas especiales');
  });

  it('GEO-05: la organización y cada lugar llevan @id estable; geo solo con coordenadas; sameAs solo de Wikipedia', () => {
    expect((organizationLd() as unknown as Record<string, unknown>)['@id']).toBe('https://www.chehagamos.com/#organization');
    expect((websiteLd() as unknown as Record<string, unknown>).publisher).toMatchObject({ '@id': 'https://www.chehagamos.com/#organization' });
    for (const page of seoPages([mission]).filter((x) => x.path.startsWith('/lugares/') && x.file.startsWith('lugares/'))) {
      const place = (page.jsonLd as Array<Record<string, unknown>>).find((j) => String(j['@id'] ?? '').endsWith('#place'));
      if (!place) continue;
      // SA-07 (22/12/2026): el tipo sale del tipo de lugar; touristType solo vale en TouristAttraction.
      expect(place['@type']).toEqual(placeType(PLACES.find((p) => p.id === page.path.split('/').pop())!.kind));
      if (place.touristType) expect(place['@type']).toBe('TouristAttraction');
      const id = page.path.split('/').pop()!;
      expect(place['@id']).toBe(`${SITE_URL}${page.path}#place`);
      expect(Boolean(place.geo)).toBe(Boolean(PLACE_COORDS[id]));
      if (place.geo) expect(place.geo).toEqual({ '@type': 'GeoCoordinates', latitude: PLACE_COORDS[id]![0], longitude: PLACE_COORDS[id]![1] });
      if (place.sameAs) for (const u of place.sameAs as string[]) expect(u).toMatch(/^https:\/\/[a-z]{2,3}\.wikipedia\.org\/wiki\//);
    }
  });
});

describe('pre-render (HTML visible sin JavaScript)', () => {
  it('la página de una idea incluye título, pasos y cero datos de visitantes', () => {
    const m = ALL_MISSIONS[0]!;
    const body = renderPage(`/idea/${m.id}`);
    expect(body).toContain(m.title.replace(/"/g, '&quot;'));
    expect(body).toContain('Paso a paso');
    expect(body).not.toContain('no nos deja guardar');
    expect(body).not.toContain('aria-pressed="true"');
    expect(body).toContain('https://wa.me/?text=');
    expect(decodeURIComponent(body)).toContain(`${SITE_URL}/idea/${m.id}`);
  });

  it('cómo funciona incluye las preguntas frecuentes', () => {
    const body = renderPage('/como-funciona');
    for (const f of FAQ) expect(body).toContain(f.question);
  });

  it('el documento final reemplaza head y llena #root', () => {
    const page = seoPages([mission])[0]!;
    const html = renderDocument(TEMPLATE, page, '<main>hola</main>', false);
    expect(html).toContain('<div id="root"><main>hola</main></div>');
    expect(html).not.toContain('<title>Viejo</title>');
    expect(html.match(/<meta name="robots"/g)).toHaveLength(1);
    expect(html.match(/<meta name="description"/g)).toHaveLength(1);
  });
});

describe('agenda en SEO', () => {
  const event: AgendaEvent = {
    id: 'tba-x',
    title: 'Terror sinfónico',
    description: 'Cine y música.',
    category: 'Música',
    venue: 'Usina del Arte',
    address: 'Av. Caffarena 1',
    barrio: 'La Boca',
    lat: -34.62,
    lng: -58.35,
    free: true,
    start: '2026-11-14',
    end: '2026-11-14',
    schedule: 'Sábado 14, 20 h.',
    sourceUrl: 'https://turismo.buenosaires.gob.ar/es/article/terror',
    sourceName: 'Turismo BA',
    sourceLicense: 'CC BY 2.5 AR',
    fetchedAt: '2026-11-09',
  };

  it('el mismo show en dos fechas: cada ficha lleva su fecha en el título; una copia terminada idéntica no repite página', () => {
    const otra = { ...event, id: 'tba-y', start: '2026-11-21', end: '2026-11-21' };
    const copia = { ...event, id: 'cur-x', start: '2026-11-01', end: '2026-11-01' };
    const pages = seoPages([], [event, otra], '2026-11-10', [copia, { ...copia, id: 'cur-x2' }]);
    const t = (id: string) => pages.find((p) => p.path === `/agenda/${id}`)?.title;
    expect(t('tba-x')).toContain('(14/11)');
    expect(t('tba-y')).toContain('(21/11)');
    expect(t('cur-x')).toContain('(01/11)');
    expect(t('cur-x2')).toBeUndefined();
  });

  it('Event con lugar, fechas, gratuidad y URL de la fuente', () => {
    const ld = eventLd(event);
    expect(ld).toMatchObject({
      '@type': 'Event',
      name: 'Terror sinfónico',
      startDate: '2026-11-14T20:00:00-03:00', // con hora: la fuente dice “Sábado 14, 20 h.”
      isAccessibleForFree: true,
      url: 'https://www.chehagamos.com/agenda/tba-x',
    });
    expect(JSON.stringify(ld)).toContain('Ciudad Autónoma de Buenos Aires');
  });

  it('precio desconocido no se declara gratis', () => {
    expect(loose(eventLd({ ...event, free: null })).isAccessibleForFree).toBeUndefined();
  });

  it('la página /agenda lleva los eventos como datos estructurados', () => {
    const agenda = seoPages([], [event]).find((p) => p.path === '/agenda')!;
    // Los eventos y la fecha de actualización (CollectionPage con dateModified).
    expect(agenda.jsonLd).toHaveLength(2);
  });
});

describe('páginas privadas y de error', () => {
  it('/guardadas y 404 son noindex, sin canonical y fuera del sitemap', () => {
    const pages = seoPages([]);
    for (const path of ['/guardadas', '/404', '/en/404']) {
      const p = pages.find((x) => x.path === path)!;
      expect(p.listed).toBe(false);
      const head = headTags(p, true); // aun con la indexación encendida
      expect(head).toContain('content="noindex, nofollow"');
      expect(head).not.toContain('rel="canonical"');
    }
    expect(sitemapXml(pages, '2026-11-11')).not.toMatch(/guardadas|404/);
  });
});

describe('títulos para Google', () => {
  it('suelta primero la marca, después "Agenda", y si no entra corta en una palabra', () => {
    expect(seoTitle('Recoleta', 'Agenda', 'Che, hagamos')).toBe('Recoleta · Agenda · Che, hagamos');
    const long = 'Festival de jazz en el Anfiteatro del Parque Centenario con bandas invitadas';
    expect(seoTitle(long, 'Agenda', 'Che, hagamos')).toBe('Festival de jazz en el Anfiteatro del Parque Centenario');
    // el "&" se escapa como &amp; en el HTML y ocupa 5 caracteres
    expect(seoTitle('Prez Jazz & Music Club: qué es, qué hacer y cómo llegar', 'Che, hagamos').replace(/&/g, '&amp;').length).toBeLessThanOrEqual(70);
    expect(seoTitle(['Un título largo de verdad para probar la alternativa más corta, sí', 'Corto'], 'Che, hagamos')).toBe(
      'Un título largo de verdad para probar la alternativa más corta, sí',
    );
  });

  it('ninguna página del sitio pasa de 70 caracteres de título', () => {
    const long = seoPages(ALL_MISSIONS, AGENDA_EVENTS).filter((p) => p.title.length > 70);
    expect(long.map((p) => `${p.path}: ${p.title}`)).toEqual([]);
  });
});

describe('textos que entran enteros (08/12/2026)', () => {
  it('clip corta en una frase completa o en una palabra entera, nunca a mitad de palabra', () => {
    const largo = `${'Un plan para la tarde con mate y sol en el parque más lindo del barrio. '.repeat(2)}Y después una vuelta por la feria artesanal de la plaza.`;
    const a = clip(largo);
    expect(a.length).toBeLessThanOrEqual(160);
    expect(a.endsWith('.')).toBe(true);
    const sinPunto = 'palabra '.repeat(30).trim();
    const b = clip(sinPunto);
    expect(b.length).toBeLessThanOrEqual(160);
    expect(b).toMatch(/palabra…$/);
    expect(clip(`${'x'.repeat(150)} de la casa grande`)).not.toMatch(/ de…$/);
    expect(clip('corto')).toBe('corto');
  });

  it('clip corta en una cláusula natural, sin "…" (12/12/2026)', () => {
    const lista = 'Almagro es barrio de cafés y de tango: la Confitería Las Violetas, el bar El Banderín con sus banderines de fútbol, La Catedral Club para bailar, la sala de teatro y más lugares de la zona';
    const c = clip(lista);
    expect(c.length).toBeLessThanOrEqual(160);
    expect(c).not.toMatch(/…$/);
    expect(c.length).toBeGreaterThanOrEqual(70);
    const par = clip('Qué hacer hoy en Palermo, sábado 12 de diciembre: 4 salidas de dos paradas a menos de 20 minutos a pie (a la mañana, a la tarde, a la noche y sin gastar) y la agenda del día');
    expect(par).not.toMatch(/…$|\(/);
  });

  it('un título de evento largo se corta antes de un conector, sin "…" (12/12/2026)', () => {
    const t = seoTitle('Banda Sinfónica de Buenos Aires con repertorio navideño en la Usina del Arte', 'Che, hagamos');
    expect(t).toBe('Banda Sinfónica de Buenos Aires con repertorio navideño en la Usina');
    expect(seoTitle('Cosenza, Fran Tettamanti, Lulù Matheou y Pato Mallet & Tres en Crobar', 'Che, hagamos')).not.toMatch(/…$/);
  });

  it('clip prefiere una frase completa corta (desde 60) a terminar en "…" (12/12/2026)', () => {
    const d = 'A historic San Telmo bar in a 19th-century building, with a carved wooden counter. Combine it with the Sunday fair on Defensa street or with a walk through the old streets nearby';
    const c = clip(d);
    expect(c).toBe('A historic San Telmo bar in a 19th-century building, with a carved wooden counter.');
  });

  it('las escapadas tienen títulos que entran sin "…"', () => {
    const t = seoTitle(escapadaSeoTitles('Parque Nacional Ciervo de los Pantanos', '55 minutos'), 'Che, hagamos');
    expect(t.length).toBeLessThanOrEqual(70);
    expect(t).not.toMatch(/…$/);
    expect(seoTitle(escapadaSeoTitles('Escobar: Temaikèn y el Jardín Japonés', '40 minutos'), 'Che, hagamos')).not.toMatch(/…$/);
  });

  // Las actividades usan el nombre oficial de la fuente: si es muy largo y no tiene un corte natural, va con "…".
  it('ninguna página propia indexable tiene título cortado con "…"', () => {
    const cortados = seoPages(ALL_MISSIONS, AGENDA_EVENTS).filter((p) => !p.noindex && !p.path.startsWith('/agenda/') && p.title.endsWith('…'));
    expect(cortados.map((p) => p.path)).toEqual([]);
  });
  it('fichas de agenda con nombre largo y "&" (Bebop) nunca pasan de 70 en el HTML, con o sin fecha', () => {
    const e = { id: 'bebop-club-x', title: 'Elis & Tom | BA Jazz Experience | x Josi Dias + Iván Buraschi 4tet', venue: 'Bebop Club', start: '2027-01-17', end: '2027-01-17', category: 'Música' } as unknown as AgendaEvent;
    for (const conFecha of [false, true]) {
      const t = seoTitle(eventSeoTitles(e, conFecha), 'Che, hagamos');
      expect(t.replace(/&/g, '&amp;').length).toBeLessThanOrEqual(70);
      expect(t.endsWith('…')).toBe(false);
    }
  });
});
