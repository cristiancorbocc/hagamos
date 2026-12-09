import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { checkUrl, safeDownload, sniffType } from '../../scripts/lib/media-safety.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { pexelsPhotos, pixabayPhotos, pixabayUrl, rankPhotos } from '../../scripts/fotos-libres.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { BRAND, paletteFor, placaSvg, wrap } from '../../scripts/fotos-placa.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { coverageMarkdown } from '../../scripts/fotos-cobertura.mjs';
import { licenseFamily, noAttribution, photoCoverage } from './coverage';
import { AGENDA_EVENTS } from '../events/agenda';

const bytes = (...b: number[]) => Buffer.concat([Buffer.from(b), Buffer.alloc(16)]);

describe('descargas seguras (media-supply-chain-sanitizer)', () => {
  it('solo https, solo bancos permitidos, sin IPs ni usuarios en la URL', () => {
    expect(checkUrl('https://upload.wikimedia.org/a.jpg')).toBeNull();
    expect(checkUrl('https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/a.jpg/3840px-a.jpg')).toBeNull();
    expect(checkUrl('https://images.pexels.com/photos/1/a.jpeg')).toBeNull();
    expect(checkUrl('http://upload.wikimedia.org/a.jpg')).toMatch(/https/);
    expect(checkUrl('https://evil.example.com/a.jpg')).toMatch(/no permitido/);
    expect(checkUrl('https://169.254.169.254/latest/meta-data')).toMatch(/IP/);
    expect(checkUrl('https://user:pass@cdn.pixabay.com/a.jpg')).toMatch(/usuario/);
    expect(checkUrl('https://cdn.pixabay.com:8443/a.jpg')).toMatch(/puerto/);
    expect(checkUrl('https://upload.wikimedia.org.evil.com/a.jpg')).toMatch(/no permitido/);
  });

  it('mira los primeros bytes: un SVG o un HTML disfrazado de .jpg no pasa', () => {
    expect(sniffType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('jpg');
    expect(sniffType(Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')]))).toBe('webp');
    expect(sniffType(Buffer.concat([Buffer.alloc(4), Buffer.from('ftypisom'), Buffer.alloc(8)]))).toBe('mp4');
    expect(sniffType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(sniffType(Buffer.from('<!doctype html><html>…</html>'))).toBeNull();
    expect(sniffType(bytes(0x4d, 0x5a, 0x90, 0x00))).toBeNull(); // ejecutable de Windows
  });

  it('revisa cada redirección y rechaza el archivo que no es lo que dice', async () => {
    const res = (status: number, body: Buffer, headers: Record<string, string> = {}) => new Response(new Uint8Array(body), { status, headers });
    const redirectOut = async () => res(302, Buffer.alloc(0), { location: 'https://evil.example.com/x.jpg' });
    await expect(safeDownload('https://cdn.pixabay.com/a.jpg', { fetchImpl: redirectOut })).rejects.toThrow(/no permitido/);
    const fakeJpg = async () => res(200, Buffer.from('<html>no soy una foto</html>'));
    await expect(safeDownload('https://cdn.pixabay.com/a.jpg', { fetchImpl: fakeJpg })).rejects.toThrow(/no es una foto/);
    const realJpg = async () => res(200, bytes(0xff, 0xd8, 0xff, 0xe0));
    await expect(safeDownload('https://cdn.pixabay.com/a.jpg', { fetchImpl: realJpg })).resolves.toMatchObject({ type: 'jpg' });
    const video = async () => res(200, bytes(0xff, 0xd8, 0xff, 0xe0));
    await expect(safeDownload('https://cdn.pixabay.com/a.mp4', { kind: 'video', fetchImpl: video })).rejects.toThrow(/no es un video/);
  });

  it('música de incompetech: solo mp3 real (ID3 o cuadro de audio), nunca una página disfrazada', async () => {
    const res = (body: Buffer) => async () => new Response(new Uint8Array(body), { status: 200 });
    const url = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3';
    expect(checkUrl(url)).toBeNull();
    expect(sniffType(Buffer.concat([Buffer.from('ID3'), Buffer.alloc(13)]))).toBe('mp3');
    expect(sniffType(bytes(0xff, 0xfb, 0x90, 0x00))).toBe('mp3');
    await expect(safeDownload(url, { kind: 'audio', fetchImpl: res(Buffer.concat([Buffer.from('ID3'), Buffer.alloc(13)])) })).resolves.toMatchObject({ type: 'mp3' });
    await expect(safeDownload(url, { kind: 'audio', fetchImpl: res(Buffer.from('<!doctype html><html>404</html>')) })).rejects.toThrow(/no es un audio/);
    await expect(safeDownload(url, { kind: 'audio', fetchImpl: res(bytes(0xff, 0xd8, 0xff, 0xe0)) })).rejects.toThrow(/no es un audio/);
    await expect(safeDownload('https://cdn.pixabay.com/a.jpg', { fetchImpl: res(Buffer.concat([Buffer.from('ID3'), Buffer.alloc(13)])) })).rejects.toThrow(/no es una foto/);
  });
});

describe('fotos sin atribución (zero-attribution-image-pipeline)', () => {
  it('distingue licencias que piden crédito', () => {
    expect(noAttribution('CC0')).toBe(true);
    expect(noAttribution('Public domain')).toBe(true);
    expect(noAttribution('Pixabay')).toBe(true);
    expect(noAttribution('CC BY-SA 4.0')).toBe(false);
    expect(licenseFamily('CC BY-SA 4.0')).toBe('CC BY-SA');
  });

  it('Pixabay: pide solo fotos grandes y aptas; descarta ilustraciones', () => {
    const u = new URL(pixabayUrl('k', 'bodegón Buenos Aires'));
    expect(u.searchParams.get('image_type')).toBe('photo');
    expect(u.searchParams.get('safesearch')).toBe('true');
    const out = pixabayPhotos({ hits: [{ type: 'photo', largeImageURL: 'https://pixabay.com/get/a.jpg', pageURL: 'p', user: 'u', imageWidth: 1920, imageHeight: 1280 }, { type: 'illustration', largeImageURL: 'x' }] });
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ source: 'pixabay', license: 'Pixabay' });
  });

  it('Pexels y el orden: primero apaisadas y grandes', () => {
    const ps = pexelsPhotos({ photos: [{ src: { large2x: 'a' }, url: 'p', photographer: 'x', width: 800, height: 1200 }, { src: { large2x: 'b' }, url: 'q', photographer: 'y', width: 3000, height: 2000 }] });
    expect(rankPhotos(ps).map((p: { url: string }) => p.url)).toEqual(['b', 'a']);
  });

  it('la placa de respaldo usa solo colores de la marca y escapa el texto', () => {
    const svg = placaSvg({ name: 'Bar <script>alert(1)</script>', barrio: 'San Telmo', kind: 'Bar notable' });
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
    const colors = new Set(Object.values(BRAND));
    for (const c of svg.match(/#[0-9A-F]{6}/gi) ?? []) expect(colors.has(c.toUpperCase())).toBe(true);
    expect(paletteFor('Parque').bg).toBe(BRAND.amarillo);
    expect(wrap('Confitería Las Violetas de Almagro')).toHaveLength(2);
  });

  it('la cobertura cuenta todos los lugares y actividades', () => {
    const c = photoCoverage(AGENDA_EVENTS);
    expect(c.places.withoutPhoto.length + Object.values(c.places.byLicense).reduce((a, b) => a + b, 0)).toBe(c.places.total);
    expect(c.events.withoutPhoto.length + c.events.illustrative + c.events.real).toBe(c.events.total);
    expect(coverageMarkdown(c, [], '2026-12-04')).toContain('| Lugares |');
  });
});

describe('puente web → redes (web-to-social-sync)', () => {
  it('ordena primero lo gratis, deja afuera lo que no está en cartel y no inventa', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { briefMarkdown, newestPost, upcoming } = await import('../../scripts/social/brief-web.mjs');
    const ev = (id: string, start: string, end: string, free: boolean | null) => ({ id, title: id, venue: 'Sala', barrio: 'Centro', start, end, free, sourceName: 'Fuente' });
    const list = upcoming([ev('pago', '2026-12-01', '2026-12-30', null), ev('gratis', '2026-12-01', '2026-12-30', true), ev('viejo', '2026-11-01', '2026-11-30', true), ev('futuro', '2027-01-10', '2027-01-20', true)], '2026-12-04');
    expect(list.map((e: { id: string }) => e.id)).toEqual(['gratis', 'pago']);
    const post = newestPost([{ slug: 'a', title: 'A', description: 'd', published: '2026-12-01', status: 'published' }, { slug: 'b', title: 'B', description: 'd', published: '2026-12-03', status: 'draft' }]);
    expect(post.slug).toBe('a');
    const md = briefMarkdown({ today: '2026-12-04', events: list, post });
    expect(md).toContain('https://www.chehagamos.com/agenda/gratis');
    expect(md).not.toMatch(/\$\s?\d/);
  });
});

describe('personas en las fotos de Commons para los robots de fotos (dueño, 09/12/2026; CON-01)', () => {
  // Commons y Wikidata simulados: ninguna llamada sale a la red.
  const claim = (id: string) => [{ mainsnak: { datavalue: { value: { id } } } }];
  const fotos: Record<string, { pageid: number; desc?: string; cats?: string }> = {
    'Escenario vacío.jpg': { pageid: 1, cats: 'Banda X en vivo' },
    'Butacas.jpg': { pageid: 2 },
    'Bandoneon.jpg': { pageid: 3, desc: 'A bandoneon on a wooden table', cats: 'Bandoneons' },
    'Stage lights.jpg': { pageid: 4, desc: 'Pitbull performing in Miami' },
    'Feria.jpg': { pageid: 5, cats: 'Personality rights warning' },
    '20251013 Cosmic bowling.jpg': { pageid: 6, cats: 'Banda X en vivo' },
  };
  const wikidata: Record<string, unknown> = {
    Q1: { claims: { P31: claim('Q5') }, labels: { es: { value: 'Una cantante' } } },
    Q2: { claims: { P31: claim('Q4167836'), P301: claim('Q3') }, labels: { es: { value: 'Categoría: Banda X' } } },
    Q3: { claims: { P31: claim('Q215380') }, labels: { es: { value: 'Banda X' } } },
  };
  const responder = (url: URL) => {
    const p = url.searchParams;
    const titulos = (p.get('titles') ?? '').split('|');
    if (url.hostname === 'commons.wikimedia.org' && p.get('prop') === 'imageinfo') {
      const pages = titulos.map((t) => {
        const f = fotos[t.replace(/^File:/, '')]!;
        return { title: t, pageid: f.pageid, imageinfo: [{ extmetadata: { ImageDescription: { value: f.desc ?? '' }, Categories: { value: f.cats ?? '' } } }] };
      });
      return { query: { pages } };
    }
    if (url.hostname === 'commons.wikimedia.org' && p.get('action') === 'wbgetentities') return { entities: { M2: { statements: { P180: claim('Q1') } } } };
    if (url.hostname === 'commons.wikimedia.org' && p.get('prop') === 'pageprops') {
      return { query: { pages: titulos.map((t) => ({ title: t, ...(t === 'Category:Banda X en vivo' ? { pageprops: { wikibase_item: 'Q2' } } : {}) })) } };
    }
    if (url.hostname === 'www.wikidata.org') return { entities: Object.fromEntries((p.get('ids') ?? '').split('|').map((id) => [id, wikidata[id]])) };
    throw new Error(`URL inesperada: ${url.href}`);
  };
  const llamadas: string[] = [];
  const fetchImpl = async (u: string, init: { headers: Record<string, string> }) => {
    const url = new URL(u);
    llamadas.push(`${url.hostname} | ${init.headers['user-agent']}`);
    return { ok: true, status: 200, json: async () => responder(url) };
  };

  it('marca fotos con un grupo en la categoría, una persona en "representa a", un nombre o el aviso de derechos de imagen', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { personasEnCommons } = await import('../../scripts/lib/personas-commons.mjs');
    const r: Map<string, string[]> = await personasEnCommons(Object.keys(fotos), { fetchImpl });
    expect(r.get('Escenario vacío.jpg')).toEqual(['categoría «Banda X en vivo», grupo: Banda X']);
    expect(r.get('Butacas.jpg')).toEqual(['representa a persona: Una cantante']);
    expect(r.get('Bandoneon.jpg')).toEqual([]);
    expect(r.get('Stage lights.jpg')).toEqual(expect.arrayContaining(['descripción: palabra «performing»', 'descripción: nombre conocido «pitbull»']));
    expect(r.get('Feria.jpg')).toEqual(['Commons avisa derechos de imagen de personas']);
    // Solo dos APIs fijas, con el nombre genérico del robot.
    expect(new Set(llamadas)).toEqual(new Set(['commons.wikimedia.org | CheHagamosBot/1.0 (https://www.chehagamos.com)', 'www.wikidata.org | CheHagamosBot/1.0 (https://www.chehagamos.com)']));
  });

  it('una foto revisada a mano (FOTOS_REVISADAS) no frena al robot aunque tenga señales', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { personasSinRevisar } = await import('../../scripts/lib/personas-commons.mjs');
    const r: Map<string, string[]> = await personasSinRevisar(Object.keys(fotos), { fetchImpl });
    expect([...r.keys()].sort()).toEqual(['Butacas.jpg', 'Escenario vacío.jpg', 'Feria.jpg', 'Stage lights.jpg']);
  });
});
