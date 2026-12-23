import { describe, expect, it } from 'vitest';
import { VERSION_HUELLA, calcularLastmod, huellaDePagina, sinVivos } from './lastmod';
import { sitemapArchivos, sitemapXml } from './meta';
import type { PageMeta } from './meta';

const pagina = (titulo: string, main: string, extra = '') =>
  `<!DOCTYPE html><html><head><title>${titulo}</title><meta name="description" content="Planes"><script src="/assets/index-${extra}.js"></script></head><body><header>menú ${extra}</header><main id="contenido">${main}</main></body></html>`;

describe('huella de cada página (SEO-02, 10/12/2026)', () => {
  it('no cambia con el código, el menú ni los espacios; sí con lo que se lee', () => {
    const base = huellaDePagina(pagina('Agenda', '<h1>Agenda</h1><p>Recital</p>', 'abc'));
    expect(huellaDePagina(pagina('Agenda', '<h1>Agenda</h1>\n  <p>Recital</p>', 'xyz'))).toBe(base);
    expect(huellaDePagina(pagina('Agenda', '<h1>Agenda</h1><p>Recital</p><script>window.x=1</script>', 'abc'))).toBe(base);
    // La hora del build en el .ics de "Agregar al calendario" no cuenta como cambio (si no, 345 fichas cambiaban siempre).
    const ics = (stamp: string) => pagina('Ficha', `<h1>Recital</h1><a href="data:text/calendar,DTSTAMP%3A${stamp}%0D%0ADTSTART%3A20261210T170000Z">Agendar</a>`);
    expect(huellaDePagina(ics('20261210T224958Z'))).toBe(huellaDePagina(ics('20261210T225143Z')));
    expect(huellaDePagina(pagina('Agenda', '<h1>Agenda</h1><p>Teatro</p>', 'abc'))).not.toBe(base);
    expect(huellaDePagina(pagina('Agenda de hoy', '<h1>Agenda</h1><p>Recital</p>', 'abc'))).not.toBe(base);
    expect(base).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe('bloques que cambian solos (SA-03, 22/12/2026)', () => {
  it('no mueven la huella; el texto, los links y el alt sí', () => {
    const ficha = (vivo: string, foto: string, link = '/barrios/palermo', alt = '') =>
      pagina('Ficha', `<h1 class="a">Obra</h1><div data-vivo=""><div>${vivo}</div><p>mié</p></div><img src="${foto}" alt="${alt}"/><a href="${link}">Barrio</a>`);
    const base = huellaDePagina(ficha('Hoy: 21 h', '/a.webp'));
    expect(huellaDePagina(ficha('Mañana', '/b.webp'))).toBe(base);
    expect(huellaDePagina(ficha('Hoy: 21 h', '/a.webp', '/barrios/boedo'))).not.toBe(base);
    expect(huellaDePagina(ficha('Hoy: 21 h', '/a.webp', '/barrios/palermo', 'Sala'))).not.toBe(base);
  });

  it('saca el bloque entero aunque tenga etiquetas iguales adentro', () => {
    expect(sinVivos('<p>a</p><div class="x" data-vivo=""><div>b</div>c</div><p>d</p><li data-vivo="">e</li>')).toBe('<p>a</p><p>d</p>');
  });

  it('al cambiar la forma de calcular la huella se conservan las fechas publicadas', () => {
    const m = calcularLastmod([{ ruta: '/', huella: 'otra' }, { ruta: '/nueva', huella: 'x' }], { paginas: { '/': { h: 'aaa', d: '2026-12-01' } } }, '2026-12-22');
    expect(m.paginas['/']).toEqual({ h: 'otra', d: '2026-12-01' });
    expect(m.cambios).toEqual(['/nueva']);
  });
});

describe('fecha real de cambio contra lo publicado', () => {
  const anterior = {
    v: VERSION_HUELLA,
    generado: '2026-12-09',
    paginas: { '/': { h: 'aaa', d: '2026-12-01' }, '/agenda': { h: 'bbb', d: '2026-12-05' }, '/viejo': { h: 'ccc', d: '2026-11-30' } },
    cambios: [],
    salieron: [],
  };

  it('lo igual conserva su fecha; lo cambiado y lo nuevo llevan la de hoy; lo que no está, salió', () => {
    const m = calcularLastmod(
      [
        { ruta: '/', huella: 'aaa' },
        { ruta: '/agenda', huella: 'BBB' },
        { ruta: '/nuevo', huella: 'ddd' },
      ],
      anterior,
      '2026-12-10',
    );
    expect(m.paginas['/']).toEqual({ h: 'aaa', d: '2026-12-01' });
    expect(m.paginas['/agenda']).toEqual({ h: 'BBB', d: '2026-12-10' });
    expect(m.paginas['/nuevo']).toEqual({ h: 'ddd', d: '2026-12-10' });
    expect(m.cambios).toEqual(['/agenda', '/nuevo']);
    expect(m.salieron).toEqual(['/viejo']);
    expect(m.sinAnterior).toBeUndefined();
  });

  it('sin manifiesto publicado (o vacío o roto) no inventa cambios: fecha de hoy y nada para avisar', () => {
    for (const roto of [null, undefined, {}, { paginas: {} }, 'texto']) {
      const m = calcularLastmod([{ ruta: '/', huella: 'aaa' }], roto, '2026-12-10');
      expect(m.sinAnterior).toBe(true);
      expect(m.paginas['/']?.d).toBe('2026-12-10');
      expect(m.cambios).toEqual([]);
      expect(m.salieron).toEqual([]);
    }
  });

  it('el sitemap lleva la fecha de cada página, y con una sola fecha sigue andando', () => {
    const pages = [
      { path: '/', listed: true },
      { path: '/agenda', listed: true },
      { path: '/guardadas', listed: false },
    ] as PageMeta[];
    const xml = sitemapXml(pages, (ruta) => (ruta === '/' ? '2026-12-01' : '2026-12-10'));
    expect(xml).toContain('chehagamos.com/</loc><lastmod>2026-12-01</lastmod>');
    expect(xml).toContain('/agenda</loc><lastmod>2026-12-10</lastmod>');
    expect(xml).not.toContain('/guardadas');
    expect(sitemapXml(pages, '2026-12-09')).toContain('<lastmod>2026-12-09</lastmod>');
  });

  it('índice de sitemaps por tipo: sin archivos vacíos, cada página en un solo archivo y con sus fechas', () => {
    const pages = [
      { path: '/', listed: true },
      { path: '/agenda', listed: true },
      { path: '/agenda/2026-12-25', listed: true },
      { path: '/lugares/la-biela', listed: true },
      { path: '/blog/guia', listed: true },
      { path: '/en/whats-on', listed: true },
      { path: '/agendas-raras', listed: true },
      { path: '/guardadas', listed: false },
    ] as PageMeta[];
    const fecha = (ruta: string) => (ruta === '/agenda/2026-12-25' ? '2026-12-10' : '2026-12-01');
    const { indice, archivos } = sitemapArchivos(pages, fecha);
    expect(indice).toContain('<sitemapindex');
    const listados = [...indice.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.replace(/^.*\//, ''));
    expect(listados).toEqual(['sitemap-agenda.xml', 'sitemap-lugares.xml', 'sitemap-guias.xml', 'sitemap-en.xml', 'sitemap-otras.xml']);
    expect(Object.keys(archivos).sort()).toEqual([...listados].sort());
    for (const xml of Object.values(archivos)) expect(xml).toContain('<url>');
    const urls = Object.values(archivos).flatMap((xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    expect(urls).toHaveLength(7);
    expect(new Set(urls).size).toBe(7);
    expect(archivos['sitemap-otras.xml']).toContain('/agendas-raras</loc>');
    expect(archivos['sitemap-otras.xml']).toContain('chehagamos.com/</loc><lastmod>2026-12-01</lastmod>');
    expect(archivos['sitemap-agenda.xml']).toContain('/agenda/2026-12-25</loc><lastmod>2026-12-10</lastmod>');
    expect(indice).toContain('sitemap-agenda.xml</loc><lastmod>2026-12-10</lastmod>');
    expect(indice).toContain('sitemap-guias.xml</loc><lastmod>2026-12-01</lastmod>');
    expect(indice).not.toContain('escapadas');
    expect(indice).not.toContain('guardadas');
  });
});
