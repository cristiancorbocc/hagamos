// Control profundo de lo que el Social Media Manager deja en la cola: formato, links que existen y datos con fuente real.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { POSTS } from '../blog/posts';
import { AGENDA_EVENTS } from '../events/agenda';
import { PLACES } from '../places/places';
import { matchRoute } from '../router';
// @ts-expect-error módulo JS de scripts sin tipos
import { queueStems, validatePost, validateReply } from '../../scripts/social/validate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { YT_DAILY, YT_TURNOS, backlogPaths, paraYoutubeHoy, rankForYoutube, ytTurnosVencidos, facebookLink, fbText, goesToFacebook, goesToYoutube, igBase, isDue, metaReason, ytLeft, ytMetadata, ytQuotaDay } from '../../scripts/social/publish.mjs';

const DIR = 'content/social/cola';
const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')) : [];
const events = JSON.parse(readFileSync('content/events.json', 'utf8')) as { events?: { id: string }[] } | { id: string }[];
const curated = JSON.parse(readFileSync('content/curated-events.json', 'utf8')) as { id: string }[];
const eventIds = new Set([...(Array.isArray(events) ? events : (events.events ?? [])).map((e) => e.id), ...curated.map((e) => e.id), ...AGENDA_EVENTS.map((e) => e.id)]);
const placeIds = new Set(PLACES.map((p) => p.id));
const postSlugs = new Set(POSTS.filter((p) => p.status === 'published').map((p) => p.slug));

function linkExists(url: string): boolean {
  const path = new URL(url).pathname;
  const r = matchRoute(path);
  if (r.name === 'not-found') return false;
  if (r.name === 'event') return eventIds.has(r.id);
  if (r.name === 'places' && r.id) return placeIds.has(r.id);
  if (r.name === 'blog' && r.slug) return postSlugs.has(r.slug);
  return true;
}

describe('cola de redes', () => {
  it.each(files)('%s pasa el control', (f) => {
    const post = JSON.parse(readFileSync(`${DIR}/${f}`, 'utf8'));
    expect(post.date).toBe(f.slice(0, 10));
    expect(validatePost(post)).toEqual([]);
    expect(linkExists(post.link), post.link).toBe(true);
    for (const s of post.slides) if (s.photo) expect(existsSync(`public${s.photo}`), s.photo).toBe(true);
    for (const src of post.sources as string[]) {
      // Fuentes web (historias): https, nunca otro protocolo.
      if (/^https?:/.test(src)) {
        expect(src, src).toMatch(/^https:\/\//);
        continue;
      }
      const [file, id] = src.split('#');
      expect(existsSync(file!), src).toBe(true);
      if (file === 'content/events.json' || file === 'content/curated-events.json') expect(eventIds.has(id!), src).toBe(true);
      if (file === 'src/places/places.ts') expect(placeIds.has(id!), src).toBe(true);
    }
    const links = `${post.instagram?.caption ?? ''} ${post.tiktok?.caption ?? ''}`.match(/https:\/\/www\.chehagamos\.com\/\S*/g) ?? [];
    for (const l of links) expect(linkExists(l), l).toBe(true);
  });

  it('el control frena errores típicos', () => {
    const bad = { date: '2026-12-03', publishAt: '03:00', slides: [{ kind: 'cover', title: 'Bajate la app' }], instagram: { caption: '#a #b #c #d #e #f' } };
    const problems = validatePost(bad);
    expect(problems.join(' ')).toMatch(/publishAt/);
    expect(problems.join(' ')).toMatch(/app/);
    expect(problems.join(' ')).toMatch(/hashtags/);
    expect(problems.join(' ')).toMatch(/sources/);
    expect(validateReply({ platform: 'instagram', commentId: '1', text: 'Mirá https://otro.com @alguien' }).length).toBe(2);
    expect(validateReply({ platform: 'instagram', commentId: '1', text: '¡Gracias! Está todo en https://www.chehagamos.com/agenda' })).toEqual([]);
    // Desde el 03/12/2026 también se responde en Facebook y YouTube; TikTok no tiene API para responder.
    expect(validateReply({ platform: 'youtube', commentId: 'Ug1', text: '¡Gracias por mirar!' })).toEqual([]);
    expect(validateReply({ platform: 'facebook', commentId: '1_2', text: '¡Gracias!' })).toEqual([]);
    expect(validateReply({ platform: 'tiktok', commentId: '1', text: '¡Gracias!' }).length).toBe(1);
  });

  it('publica una sola vez, desde 10 minutos antes de la hora pedida y con margen de 6 horas', () => {
    const post = { date: '2026-12-03', publishAt: '19:30' };
    expect(isDue(post, undefined, { date: '2026-12-03', time: '19:00' })).toBe(false);
    expect(isDue(post, undefined, { date: '2026-12-03', time: '19:19' })).toBe(false);
    expect(isDue(post, undefined, { date: '2026-12-03', time: '19:20' })).toBe(true);
    expect(isDue(post, undefined, { date: '2026-12-04', time: '01:31' })).toBe(false);
    expect(isDue(post, undefined, { date: '2026-12-03', time: '01:31' })).toBe(false);
    expect(isDue(post, undefined, { date: '2026-12-03', time: '19:35' })).toBe(true);
    expect(isDue(post, { id: 'x' }, { date: '2026-12-03', time: '19:35' })).toBe(false);
    expect(isDue(post, undefined, { date: '2026-12-04', time: '19:35' })).toBe(false);
  });
});

describe('video del día (reels y TikTok)', () => {
  it('se arma solo si la publicación lo pide y todavía no existe', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { needsVideo, slideSeconds, videoArgs } = await import('../../scripts/social/video.mjs');
    expect(slideSeconds({ kind: 'cover', title: 'Qué hacer hoy' })).toBe(2.5);
    expect(slideSeconds({ kind: 'item', title: 'Festival de Cocina Italiana', lines: ['Sáb 5 y dom 6 · 12 a 23 h', 'Hipódromo de Palermo', 'Gratis'] })).toBeGreaterThan(4);
    expect(slideSeconds({ kind: 'item', title: 'x '.repeat(60) })).toBe(6);
    const slow: string[] = videoArgs(['a.jpg', 'b.jpg'], 'o.mp4', [5, 3]);
    expect(slow[slow.indexOf('-filter_complex') + 1]).toContain('offset=4.60');
    expect(needsVideo({ date: '2099-01-01', instagram: { format: 'carousel' } })).toBe(false);
    expect(needsVideo({ date: '2099-01-01', instagram: { format: 'reel' } })).toBe(true);
    expect(needsVideo({ date: '2099-01-01', tiktok: { format: 'video' } })).toBe(true);
    const args: string[] = videoArgs(['a.jpg', 'b.jpg', 'c.jpg'], 'out.mp4');
    const graph = args[args.indexOf('-filter_complex') + 1]!;
    expect(graph.match(/xfade/g)).toHaveLength(2);
    expect(args).toContain('libx264');
    expect(args.at(-1)).toBe('out.mp4');
    expect(args.join(' ')).toContain('anullsrc');
  });
  it('los reels llevan música de licencia libre, con fundido al final y crédito', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { videoArgs } = await import('../../scripts/social/video.mjs');
    const args: string[] = videoArgs(['a.jpg', 'b.jpg'], 'o.mp4', [3, 3], 'm.mp3');
    expect(args).toContain('m.mp3');
    expect(args).not.toContain('anullsrc=channel_layout=stereo:sample_rate=44100');
    expect(args[args.indexOf('-filter_complex') + 1]).toMatch(/atrim=0:5\.60.*afade=t=out:st=4\.10/);
    expect(args).toContain('[aud]');
    // Música a -14 LUFS, el volumen al que normalizan las redes.
    expect(args[args.indexOf('-filter_complex') + 1]).toContain('loudnorm=I=-14:TP=-1.5:LRA=11');
    // Si el tema es más corto que el video, vuelve a empezar en vez de cortar el audio.
    expect(args.slice(args.indexOf('m.mp3') - 3, args.indexOf('m.mp3'))).toEqual(['-stream_loop', '-1', '-i']);
  });
});

describe('video animado (cuadros por paso y estilos)', () => {
  it('cada placa aparece de a una línea y cambia de transición entre placas', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { animatedArgs, segmentsFrom, stepSeconds, TRANSITIONS } = await import('../../scripts/social/video.mjs');
    expect(stepSeconds(1, 3)).toEqual([3]);
    expect(stepSeconds(4, 5)).toEqual([1, 0.75, 0.75, 2.5]);
    const files = ['d/01-0.jpg', 'd/01-1.jpg', 'd/02-0.jpg', 'd/02-1.jpg', 'd/02-2.jpg', 'd/03-0.jpg'];
    const slides = [{ kind: 'cover', title: 'a b c', subtitle: 'd' }, { kind: 'item', title: 'x', lines: ['y', 'z'] }, { kind: 'closing' }];
    const segs = segmentsFrom(files, slides);
    expect(segs.map((s: { slide: number }) => s.slide)).toEqual([0, 0, 1, 1, 1, 2]);
    const args: string[] = animatedArgs(segs, 'o.mp4', { transitions: TRANSITIONS.noche, music: 'm.mp3' });
    const graph = args[args.indexOf('-filter_complex') + 1]!;
    expect(graph.match(/xfade=transition=fade:duration=0.18/g)).toHaveLength(3);
    expect(graph).toContain('xfade=transition=fadeblack:duration=0.4');
    expect(graph).toContain('xfade=transition=circleopen:duration=0.4');
    expect(args).toContain('m.mp3');
  });
  it('los estilos usan solo colores de la marca y el control los exige conocidos', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { THEMES, stepsOf } = await import('../../scripts/social/render.mjs');
    const brand = new Set(['#FF4A1C', '#121212', '#FFF7F2', '#FFC21A', '#1D1B1A']);
    for (const t of Object.values(THEMES) as Array<Record<string, unknown>>) for (const v of Object.values(t)) if (typeof v === 'string') expect(brand.has(v), v).toBe(true);
    expect(stepsOf({ kind: 'item', lines: ['a', 'b', 'c'] })).toBe(4);
    expect(stepsOf({ kind: 'cover', title: 'a' })).toBe(1);
    const base = { date: '2026-12-03', publishAt: '12:30', pillar: 'x', link: 'https://www.chehagamos.com/agenda', sources: ['a'], experimento: { hipotesis: 'h', cambio: 'c' }, slides: [{ kind: 'cover', title: 'a' }, { kind: 'closing' }], tiktok: { format: 'photo', title: 't', caption: 'c #a' } };
    expect(validatePost({ ...base, estilo: 'neon' }).join(' ')).toMatch(/estilo/);
    expect(validatePost({ ...base, estilo: 'foto' }).join(' ')).not.toMatch(/estilo/);
  });

  it('no repite una foto en la misma publicación, portada incluida', () => {
    const post = JSON.parse(readFileSync('content/social/retiradas/2026-12-05-3.json', 'utf8'));
    expect(validatePost(post)).toEqual([]);
    const slides = post.slides.map((s: { kind: string }, i: number) => (i === 0 ? { ...s, photo: post.slides[3].photo } : s));
    expect(validatePost({ ...post, slides }).join(' ')).toMatch(/no repitas una foto/);
  });
});

describe('tablero de resultados', () => {
  it('cruza cada publicación con sus números en Instagram (por id) y TikTok (por texto)', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { boardRows, boardMarkdown } = await import('../../scripts/social/tablero.mjs');
    const post = { date: '2026-12-02', publishAt: '22:00', slides: [{ title: 'Miércoles, 22 h. ¿Qué plan te pinta?' }], experimento: { cambio: 'Serie nueva' }, tiktok: { title: 'Miércoles, 22 h. ¿Qué plan te pinta?', caption: 'x' } };
    const ig = [{ id: '1', like_count: 3, comments_count: 1, insights: { reach: 100, saved: 4, shares: 2 } }];
    const tt = [{ title: 'Miércoles, 22 h. ¿Qué plan te pinta? Más en chehagamos.com', view_count: 200, like_count: 10, share_count: 2, comment_count: 0 }];
    const [row] = boardRows([{ stem: '2026-12-02-4', post, published: { instagram: { id: '1' } } }], ig, tt);
    expect(row.ig.rate).toBe('10.0 %');
    expect(row.tt.rate).toBe('6.0 %');
    const md = boardMarkdown([row]);
    expect(md).toContain('| 2026-12-02 22:00 | Miércoles, 22 h. ¿Qué plan te pinta? | Serie nueva | 100 | 4 / 2 / 1 | 10.0 % | 200 | 10 / 2 / 0 | 6.0 % |');
  });
  it('desde el 03/12 cada publicación declara su experimento', () => {
    const base = { date: '2026-12-03', publishAt: '12:30', pillar: 'x', link: 'https://www.chehagamos.com/agenda', sources: ['a'], slides: [{ kind: 'cover', title: 'a' }, { kind: 'closing' }] };
    expect(validatePost(base).join(' ')).toMatch(/experimento/);
    expect(validatePost({ ...base, experimento: { hipotesis: 'h', cambio: 'c' } }).join(' ')).not.toMatch(/experimento/);
  });
  it('las publicaciones de historia son cada tanto: como mucho una cada 14 días', () => {
    const dates = readdirSync('content/social/cola')
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync(`content/social/cola/${f}`, 'utf8')))
      .filter((p) => p.pillar === 'Lugar con historia')
      .map((p) => Date.parse(`${p.date}T00:00:00Z`))
      .sort((a, b) => a - b);
    for (let i = 1; i < dates.length; i++) expect((dates[i]! - dates[i - 1]!) / 864e5, 'dos historias muy seguidas').toBeGreaterThanOrEqual(14);
  });
  it('una historia lleva fuentes web y se cuenta sin marketing', () => {
    const base = { date: '2026-12-04', publishAt: '17:30', pillar: 'Lugar con historia', link: 'https://www.chehagamos.com/lugares/teatro-colon', experimento: { hipotesis: 'h', cambio: 'c' }, slides: [{ kind: 'cover', title: '¿Por qué se llama Colón?' }, { kind: 'closing' }], instagram: { format: 'reel', caption: 'c en chehagamos.com' }, tiktok: { format: 'video', title: 't', caption: 'c' } };
    expect(validatePost({ ...base, sources: ['content/places'] }).join(' ')).toMatch(/fuente web/);
    expect(validatePost({ ...base, sources: ['https://es.wikipedia.org/wiki/Teatro_Col%C3%B3n'] })).toEqual([]);
    const folleto = { ...base, sources: ['https://x.org'], slides: [{ kind: 'cover', title: 'Un teatro imperdible' }, { kind: 'closing' }] };
    expect(validatePost(folleto).join(' ')).toMatch(/sin marketing/);
  });
});

describe('Instagram: tipo de token', () => {
  it('usa Facebook Graph con tokens EAA (usuario del sistema) e Instagram Graph con IGAA', () => {
    expect(igBase('EAARCxyz')).toMatch(/^https:\/\/graph\.facebook\.com\/v\d/);
    expect(igBase('IGAAxyz')).toBe('https://graph.instagram.com');
    expect(igBase()).toBe('https://graph.instagram.com');
  });
});

describe('dos publicaciones por día', () => {
  it('lee <fecha>.json y <fecha>-2.json en orden, y nada más', () => {
    const files = ['2026-12-03-2.json', '2026-12-03.json', '2026-12-04.json', 'README.md', '2026-12-03-x.json'];
    expect(queueStems(files, '2026-12-03')).toEqual(['2026-12-03', '2026-12-03-2']);
  });
  it('desde el 03/12 las cuatro van también a Instagram, y frena una que no va a ninguna red', () => {
    const base = { date: '2026-12-03', publishAt: '12:30', pillar: 'x', link: 'https://www.chehagamos.com/agenda', sources: ['a'], experimento: { hipotesis: 'h', cambio: 'c' }, slides: [{ kind: 'cover', title: 'a' }, { kind: 'closing' }] };
    const tiktok = { format: 'photo', title: 'Planes', caption: 'Planes en BA' };
    expect(validatePost({ ...base, tiktok }).join(' ')).toMatch(/falta el bloque instagram/);
    expect(validatePost({ ...base, date: '2026-12-02', tiktok })).toEqual([]);
    expect(validatePost({ ...base, tiktok, instagram: { format: 'carousel', caption: 'Planes en chehagamos.com' } })).toEqual([]);
    expect(validatePost(base).join(' ')).toMatch(/al menos a Instagram o a TikTok/);
  });
});

describe('nivel profesional (desde el 04/12)', () => {
  const base = {
    date: '2026-12-04',
    publishAt: '12:30',
    pillar: 'x',
    link: 'https://www.chehagamos.com/agenda',
    sources: ['a'],
    experimento: { hipotesis: 'h', cambio: 'c' },
    instagram: { format: 'reel', caption: 'Planes en chehagamos.com' },
    tiktok: { format: 'video', title: 'Planes', caption: 'Planes en BA' },
  };
  const foto = { photo: '/lugares/rosedal.webp', credit: 'Foto: x / Wikimedia Commons (CC BY 2.5 AR)' };
  it('pasa con fotos en cada dato, video y cierre al sitio', () => {
    expect(validatePost({ ...base, slides: [{ kind: 'cover', title: 'a' }, { kind: 'item', title: 'b', ...foto }, { kind: 'closing' }] })).toEqual([]);
  });
  it('frena una placa de plan sin foto, un carrusel sin video, un skip sin motivo y un cierre que no lleva al sitio', () => {
    const slides = [{ kind: 'cover', title: 'a' }, { kind: 'item', title: 'b' }, { kind: 'closing', title: 'Comentá', subtitle: 'A o B' }];
    const e = validatePost({ ...base, slides, instagram: { format: 'carousel', caption: 'en chehagamos.com' }, tiktok: { ...base.tiktok, format: 'photo' }, youtube: { skip: true } }).join(' ');
    expect(e).toMatch(/lleva su foto/);
    expect(e).toMatch(/sale también en video/);
    expect(e).toMatch(/youtube.skip no va más/);
    expect(e).toMatch(/Instagram va en reel/); // el carrusel de TikTok necesita el reel para Facebook y YouTube
    expect(validatePost({ ...base, slides: [{ kind: 'cover', title: 'a' }], facebook: { skip: true } }).join(' ')).toMatch(/facebook.skip no va más/);
    expect(e).toMatch(/el cierre lleva al sitio/);
  });
});

describe('historias y textos de TikTok', () => {
  it('elige para historias el gancho, hasta 2 planes y el cierre', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { storyPicks } = await import('../../scripts/social/render.mjs');
    const s = (kind: string) => ({ kind });
    expect(storyPicks([s('cover'), s('item'), s('item'), s('item'), s('item'), s('closing')])).toEqual([0, 1, 2, 5]);
    expect(storyPicks([s('cover'), s('closing')])).toEqual([0, 1]);
  });
  it('la página de textos no se indexa y escapa el texto', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { captionsHtml } = await import('../../scripts/social/captions.mjs');
    const html = captionsHtml([{ stem: '2026-12-03', post: { date: '2026-12-03', publishAt: '19:30', slides: [{ title: 'El finde' }], tiktok: { format: 'video', title: 'T', caption: 'a <b> & c' } } }]);
    expect(html).toContain('noindex');
    expect(html).toContain('a &lt;b&gt; &amp; c');
    expect(html).toContain('jueves 3/12');
  });
  it('la página trae el link del sticker de la historia de Instagram, con UTM para medir', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { captionsHtml, storyLink } = await import('../../scripts/social/captions.mjs');
    expect(storyLink('https://www.chehagamos.com/agenda/este-finde')).toBe(
      'https://www.chehagamos.com/agenda/este-finde?utm_source=instagram&utm_medium=social&utm_campaign=historia',
    );
    const html = captionsHtml([
      { stem: '2026-12-03', post: { date: '2026-12-03', publishAt: '12:30', link: 'https://www.chehagamos.com/blog/x', slides: [{ title: 'X' }], instagram: { format: 'carousel' } } },
    ]);
    expect(html).toContain('sticker de la historia');
    expect(html).toContain('utm_campaign=historia');
    expect(html).not.toContain('Copiar texto de TikTok');
  });
  it('un reel manual se ofrece para descargar con su texto (lo sube el dueño con música)', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { captionsHtml } = await import('../../scripts/social/captions.mjs');
    const html = captionsHtml([
      { stem: '2026-12-02-4', post: { date: '2026-12-02', publishAt: '22:00', link: 'https://www.chehagamos.com/blog/x', slides: [{ title: 'X' }], instagram: { format: 'reel', manual: true, caption: 'Hola' } } },
    ]);
    expect(html).toContain('href="/redes/v/2026-12-02-4.mp4" download');
    expect(html).toContain('Copiar texto de Instagram');
  });
});

describe('YouTube Shorts', () => {
  const versus = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
  it('sube todo video con título #Shorts, link medido y sin marcar para niños', () => {
    const m = ytMetadata(versus);
    expect(goesToYoutube(versus)).toBe(true);
    expect(m.snippet.title.endsWith('#Shorts')).toBe(true);
    expect(m.snippet.title.length).toBeLessThanOrEqual(100);
    expect(m.snippet.description).toContain('utm_source=youtube');
    expect(m.snippet.description).toContain('Kevin MacLeod');
    expect(m.status).toMatchObject({ privacyStatus: 'public', selfDeclaredMadeForKids: false, containsSyntheticMedia: false });
    expect(ytMetadata(versus, 'cualquiera').status.privacyStatus).toBe('public');
    expect(ytMetadata(versus, 'unlisted').status.privacyStatus).toBe('unlisted');
  });
  it('no sube fotos ni lo que pide saltear YouTube', () => {
    const fotos = { ...versus, instagram: { format: 'carousel', caption: 'x' }, tiktok: { format: 'photo', title: 'x', caption: 'x' } };
    expect(goesToYoutube(fotos)).toBe(false);
    expect(goesToYoutube({ ...versus, youtube: { skip: true } })).toBe(false);
  });
});

describe('Fila de YouTube', () => {
  it('sube las 5 primeras salidas DEL DÍA en orden y nunca una de ayer (dueño, 07/12/2026)', () => {
    const versus = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
    const hora: Record<string, string> = { '2026-12-07': '12:30', '2026-12-07-5': '10:30', '2026-12-07-2': '17:30', '2026-12-07-7': '18:30', '2026-12-06-4': '22:00' };
    const stems = Object.keys(hora);
    const pubs: Record<string, object> = Object.fromEntries(stems.map((st) => [st, { instagram: { id: st } }]));
    const base = { stems, readPost: (st: string) => ({ ...versus, date: st.slice(0, 10), publishAt: hora[st] }), readPub: (st: string) => pubs[st], hasVideo: () => true };
    // La atrasada de las 10:30 sale antes que las siguientes de los 5 primeros turnos.
    expect(paraYoutubeHoy('2026-12-07', base)).toEqual({ stem: '2026-12-07-5' });
    pubs['2026-12-07-5'] = { instagram: { id: 'x' }, youtube: { id: 'y' } };
    expect(paraYoutubeHoy('2026-12-07', base)).toEqual({ stem: '2026-12-07' });
    pubs['2026-12-07'] = { instagram: { id: 'x' }, youtube: { id: 'y' } };
    pubs['2026-12-07-2'] = { instagram: { id: 'x' }, youtube: { id: 'y' } };
    // Sin ninguna de los 5 primeros turnos disponible: la más reciente del resto (para no quedar con menos de 5).
    expect(paraYoutubeHoy('2026-12-07', base)).toEqual({ stem: '2026-12-07-7' });
    // Si ninguna del día está vigente (regla de 4 h), no sube nada; jamás la de ayer.
    expect(paraYoutubeHoy('2026-12-07', { ...base, vigente: () => false })).toBeNull();
    expect(paraYoutubeHoy('2026-12-08', base)).toBeNull();
  });
  it('5 turnos de YouTube por día; el que falla se recupera en el siguiente', () => {
    expect(YT_TURNOS).toHaveLength(YT_DAILY);
    expect(ytTurnosVencidos('07:59')).toBe(0);
    expect(ytTurnosVencidos('08:00')).toBe(1);
    expect(ytTurnosVencidos('12:30')).toBe(3);
    expect(ytTurnosVencidos('17:30')).toBe(5);
    expect(ytTurnosVencidos('22:00')).toBe(5);
  });
  it('sube a YouTube las 5 de ayer con más interacción en Instagram, Facebook y TikTok', () => {
    const versus = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
    const caption = 'Siete planes para el finde en Buenos Aires que no te podés perder este sábado';
    const stems = ['2026-12-04', '2026-12-04-2', '2026-12-04-3', '2026-12-04-4', '2026-12-04-5', '2026-12-04-6', '2026-12-04-7', '2026-12-03', 'ejemplo-versus'];
    const pubs: Record<string, object> = Object.fromEntries(stems.map((s, i) => [s, { instagram: { id: `ig${i}` }, facebook: { id: `fb${i}` } }]));
    pubs['2026-12-04-7'] = { ...pubs['2026-12-04-7'], youtube: { id: 'ya' } };
    const datos = {
      instagram: { media: stems.map((_, i) => ({ id: `ig${i}`, insights: { total_interactions: i, views: 10 } })) },
      facebook: { posts: [{ url: 'https://www.facebook.com/reel/fb0', reactions: 50 }] },
      tiktok: { videos: [{ title: `${caption} #buenosaires`, like_count: 30, view_count: 900 }] },
    };
    const top = rankForYoutube('2026-12-04', {
      stems,
      readPost: (s: string) => ({ ...versus, youtube: { title: `Plan ${s}` }, ...(s === '2026-12-04-2' ? { tiktok: { ...versus.tiktok, caption } } : {}) }),
      readPub: (s: string) => pubs[s],
      hasVideo: (s: string) => s !== '2026-12-04-6',
      datos,
    });
    // Solo las de ese día, con video y que no estén ya en YouTube; primero la que más interacción sumó entre redes.
    expect(top.map((t: { stem: string }) => t.stem)).toEqual(['2026-12-04', '2026-12-04-2', '2026-12-04-5', '2026-12-04-4', '2026-12-04-3']);
    expect(top).toHaveLength(YT_DAILY);
    expect(top[0]).toMatchObject({ interacciones: 50, redes: ['instagram', 'facebook'] });
    expect(top[1]).toMatchObject({ interacciones: 31, vistas: 910, redes: ['instagram', 'tiktok'] });
    // Un título que ya está en el canal no se vuelve a subir.
    const yaSubido = rankForYoutube('2026-12-04', {
      stems,
      readPost: () => versus,
      readPub: (s: string) => pubs[s],
      hasVideo: () => true,
      datos: { ...datos, youtube: { videos: [{ title: ytMetadata(versus).snippet.title }] } },
    });
    expect(yaSubido).toEqual([]);
    // Y dos publicaciones con el mismo título no suben las dos.
    const mismas = rankForYoutube('2026-12-04', { stems, readPost: () => versus, readPub: (s: string) => pubs[s], hasVideo: () => true, datos });
    expect(mismas).toHaveLength(1);
    expect(backlogPaths('2026-12-04-2').video).toBe('public/redes/v/2026-12-04-2.mp4');
  });
  it('cuenta la cuota por día y saca "(link en la bio)" de la descripción', () => {
    const state: { ytDay?: { date: string; count: number } } = {};
    expect(ytLeft(state, '2026-12-03')).toBe(YT_DAILY);
    state.ytDay!.count = YT_DAILY;
    expect(ytLeft(state, '2026-12-03')).toBe(0);
    expect(ytLeft(state, '2026-12-04')).toBe(YT_DAILY);
    // La cuota se renueva a la medianoche del Pacífico: 22:30 de Buenos Aires del 03/12 todavía es el 03/12 allá, y
    // 04:00 de Buenos Aires del 04/12 (07:00 UTC) también.
    expect(ytQuotaDay(new Date('2026-12-04T01:30:00Z'))).toBe('2026-12-03');
    expect(ytQuotaDay(new Date('2026-12-04T07:00:00Z'))).toBe('2026-12-03');
    expect(ytQuotaDay(new Date('2026-12-04T08:30:00Z'))).toBe('2026-12-04');
    const p = JSON.parse(readFileSync('content/social/cola/2026-12-02-3.json', 'utf8'));
    expect(ytMetadata(p).snippet.description).not.toContain('link en la bio');
  });
});

describe('Facebook', () => {
  it('guarda el motivo de Meta y no la URL del pedido', () => {
    expect(metaReason(new Error('GET https://graph.facebook.com/v23.0/1/posts?fields=a,b → (#10) Falta un permiso'))).toBe('(#10) Falta un permiso');
  });
  const p = JSON.parse(readFileSync('content/social/cola/2026-12-03-3.json', 'utf8'));
  it('publica lo que va a Instagram, con el link clicable y medido', () => {
    expect(goesToFacebook(p)).toBe(true);
    expect(goesToFacebook({ ...p, facebook: { skip: true } })).toBe(false);
    expect(goesToFacebook({ ...p, instagram: undefined })).toBe(false);
    const t = fbText(p);
    expect(t).toContain(facebookLink(p.link));
    expect(t).toContain('utm_source=facebook');
    expect(t).not.toContain('link en la bio');
    expect(t).toMatch(/Música:/);
  });
});

describe('youtube: título', () => {
  it('lleva #Shorts una sola vez', async () => {
    // @ts-expect-error script .mjs sin tipos
    const { youtubeText } = await import('../../scripts/social/captions.mjs');
    const t = youtubeText({ instagram: { format: 'reel', caption: 'x' }, youtube: { title: 'Un domingo en San Telmo #Shorts' } });
    expect(t?.title).toBe('Un domingo en San Telmo #Shorts');
  });
});
