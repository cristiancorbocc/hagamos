import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { formatoErrors, planSegments } from '../../scripts/social/formatPlan.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SLOTS, slotsFor, validatePost } from '../../scripts/social/validate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { formatArgs, motionFilter } from '../../scripts/social/video.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { youtubeText } from '../../scripts/social/captions.mjs';

const EJEMPLOS = 'content/social/ejemplos';
const ejemplo = (f: string) => JSON.parse(readFileSync(`${EJEMPLOS}/${f}.json`, 'utf8'));

describe('formatos de video (paseo, versus, adivina, cuenta, pov)', () => {
  it('los ejemplos pasan el control completo y cada foto existe en el sitio', () => {
    for (const f of readdirSync(EJEMPLOS)) {
      const post = JSON.parse(readFileSync(`${EJEMPLOS}/${f}`, 'utf8'));
      expect(validatePost(post), f).toEqual([]);
      for (const s of post.slides) if (s.photo) expect(() => readFileSync(`public${s.photo}`), s.photo).not.toThrow();
    }
  });

  it('cada formato exige lo suyo', () => {
    const versus = ejemplo('versus');
    expect(formatoErrors({ ...versus, formato: 'karaoke' }).join(' ')).toMatch(/formato debe ser/);
    expect(formatoErrors({ ...versus, slides: versus.slides.slice(0, 2).concat(versus.slides.slice(3)) }).join(' ')).toMatch(/exactamente 2/);
    expect(formatoErrors({ ...versus, instagram: undefined, tiktok: { format: 'photo' } }).join(' ')).toMatch(/es video/);
    const sinFoto = { ...versus, slides: versus.slides.map((s: { kind: string }) => (s.kind === 'item' ? { ...s, photo: undefined } : s)) };
    expect(formatoErrors(sinFoto).join(' ')).toMatch(/cada plan necesita su foto/);
    const paseo = ejemplo('paseo');
    const repetida = { ...paseo, slides: paseo.slides.map((s: { kind: string }) => (s.kind === 'item' ? { ...s, photo: '/lugares/tigre.webp' } : s)) };
    expect(formatoErrors(repetida).join(' ')).toMatch(/no repitas una foto/);
    expect(formatoErrors({ formato: 'placas' })).toEqual([]);
  });

  it('el adivina muestra primero la foto de cerca con la pista y después el nombre, con fundido corto entre los dos', () => {
    const plan = planSegments(ejemplo('adivina'));
    const reveal = plan.findIndex((s: { motion: string }) => s.motion === 'reveal');
    expect(plan[reveal].overlay.type).toBe('quiz');
    expect(plan[reveal].overlay.hint).toBe('Casas de chapa de colores');
    expect(plan[reveal + 1].overlay).toMatchObject({ type: 'answer', title: 'Caminito', lines: ['La Boca'] });
    expect(plan[reveal + 1].slide).toBe(plan[reveal].slide);
    // El crédito no aparece antes de la respuesta (podría dar una pista).
    expect(plan[reveal].overlay.credit).toBeUndefined();
    expect(plan.at(-1).bg).toEqual({ frame: 4 }); // el cierre
  });

  it('en el paseo la portada sigue sin corte al primer plan, sobre la misma foto', () => {
    const plan = planSegments(ejemplo('paseo'));
    expect(plan[0].bg).toEqual(plan[1].bg);
    expect([plan[0].motion, plan[1].motion]).toEqual(['in-a', 'in-b']);
    expect(plan[0].slide).toBe(plan[1].slide);
  });

  it('cuenta: va del último puesto al #1, el #1 al final, más largo y con acercamiento', () => {
    const plan = planSegments(ejemplo('cuenta'));
    const ranks = plan.filter((s: { overlay?: { type: string } }) => s.overlay?.type === 'rank');
    expect(ranks.map((s: { overlay: { n: number } }) => s.overlay.n)).toEqual([4, 3, 2, 1]);
    expect(ranks.at(-1).overlay.title).toBe('Planetario Galileo Galilei');
    expect(ranks.at(-1).motion).toBe('reveal');
    expect(ranks.at(-1).seconds).toBeGreaterThan(Math.max(...ranks.slice(0, -1).map((s: { seconds: number }) => s.seconds)));
    expect(plan.at(-1).bg).toEqual({ frame: 5 });
    const cuenta = ejemplo('cuenta');
    expect(formatoErrors({ ...cuenta, slides: cuenta.slides.slice(0, 3) }).join(' ')).toMatch(/entre 3 y 5/);
  });

  it('pov: la frase queda fija arriba en cada foto, sin placa de portada, con cortes rápidos', () => {
    const plan = planSegments(ejemplo('pov'));
    const fotos = plan.filter((s: { overlay?: { type: string } }) => s.overlay?.type === 'pov');
    expect(fotos).toHaveLength(4);
    expect(plan[0].overlay.pov).toBe('POV: vienen amigos de afuera y te toca hacer de guía');
    for (const s of fotos) expect(s.overlay.pov).toBe(plan[0].overlay.pov);
    for (const s of fotos.slice(1)) expect(s.seconds).toBeLessThanOrEqual(2.2);
    const pov = ejemplo('pov');
    const sinPov = { ...pov, slides: pov.slides.map((s: { kind: string }) => (s.kind === 'cover' ? { ...s, title: 'Vienen amigos de afuera' } : s)) };
    expect(formatoErrors(sinPov).join(' ')).toMatch(/POV: /);
  });

  it('carrusel en TikTok: solo placas, con el reel de Instagram para que el video llegue a Facebook y YouTube', () => {
    const base = { ...ejemplo('cuenta'), formato: 'placas', tiktok: { format: 'photo', title: 'Planes con chicos', caption: 'Guardalo. #BuenosAires' } };
    expect(validatePost(base)).toEqual([]);
    expect(validatePost({ ...base, formato: 'pov' }).join(' ')).toMatch(/carrusel de TikTok/);
    expect(validatePost({ ...base, instagram: { ...base.instagram, format: 'carousel' } }).join(' ')).toMatch(/Instagram va en reel/);
    expect(youtubeText(base)).not.toBeNull();
  });

  it('ffmpeg: el fondo se mueve y el texto va encima quieto; los movimientos conocidos tienen su zoom', () => {
    expect(motionFilter('reveal', 120)).toContain("z='max(1,1.5-0.5*on/90)'");
    expect(motionFilter('loquesea', 30)).toContain("z='1'");
    const args: string[] = formatArgs(
      [
        { bg: 'a.jpg', overlay: 'a.png', seconds: 3, motion: 'in', slide: 0 },
        { bg: 'b.jpg', seconds: 2, motion: 'none', slide: 1 },
      ],
      'out.mp4',
    );
    const graph = args[args.indexOf('-filter_complex') + 1];
    expect(graph).toContain('[0:v]scale=2160:3840:flags=lanczos,zoompan=');
    expect(graph).toContain('[m0][o0]overlay=0:0');
    expect(graph).toContain('xfade=transition=slideleft');
    expect(args.filter((a) => a === '-i')).toHaveLength(4); // a.jpg, a.png, b.jpg y el silencio
  });
});

describe('ocho turnos por día y YouTube Shorts', () => {
  it('los turnos coinciden con el Worker (a horario) y el respaldo de redes.yml (en UTC)', () => {
    expect(SLOTS).toEqual(['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00']);
    // Desde el 06/12/2026: el Worker de Cloudflare (infra/reloj-redes) dispara dentro de los 10 minutos previos y otra
    // vez después; redes.yml deja UN respaldo por turno dentro de la hora siguiente (publish.mjs acepta hasta 6 h tarde).
    const minutos = (file: string) => {
      const runs = new Set<number>();
      for (const [, min, hours] of readFileSync(file, 'utf8').matchAll(/["']([\d,]+) ([\d,]+) \* \* \*["']/g))
        for (const h of (hours ?? '').split(',')) for (const m of (min ?? '').split(',')) runs.add(Number(h) * 60 + Number(m));
      return runs;
    };
    const worker = minutos('infra/reloj-redes/wrangler.toml');
    const github = minutos('.github/workflows/redes.yml');
    expect(github.size, 'un respaldo por turno, no más').toBe(SLOTS.length);
    for (const slot of SLOTS) {
      const [h, m] = slot.split(':').map(Number);
      const utc = (h * 60 + m + 180) % 1440; // Buenos Aires = UTC−3
      const en = (runs: Set<number>, ds: number[]) => ds.some((d) => runs.has((utc + d + 1440) % 1440));
      const rango = (de: number, a: number) => Array.from({ length: a - de + 1 }, (_, i) => de + i);
      expect(en(worker, rango(-9, -1)), `${slot}: el Worker corre en los 10 minutos previos`).toBe(true);
      expect(en(worker, rango(1, 20)), `${slot}: el Worker vuelve a correr después`).toBe(true);
      expect(en(github, rango(15, 59)), `${slot}: respaldo de GitHub en la hora siguiente`).toBe(true);
    }
  });

  it('cadencia del dueño: 8 por día hasta el 09/12, 6 desde el 10/12 (dueño 09/12) y 4 desde el 01/02/2027 (dueño 29/12)', () => {
    expect(slotsFor('2026-12-05')).toHaveLength(8);
    expect(slotsFor('2026-12-09')).toHaveLength(8);
    expect(slotsFor('2026-12-10')).toHaveLength(6);
    expect(slotsFor('2026-12-10')).not.toContain('10:30');
    expect(slotsFor('2026-12-10')).not.toContain('17:30');
    // Dueño, 13/12/2026: "4 por día ya" (estaba previsto para el 30/01/2027); el 13/12 quedan 5 (sale la de las 20:30).
    expect(slotsFor('2026-12-13')).toEqual(['08:00', '12:30', '15:30', '18:30', '22:00']);
    // Dueño, 13/12/2026 (tarde): 6 por día desde el 14/12 con los moldes nuevos.
    expect(slotsFor('2026-12-14')).toEqual(['08:00', '12:30', '15:30', '18:30', '20:30', '22:00']);
    expect(slotsFor('2026-12-31')).toHaveLength(6);
    // Dueño, 29/12/2026: «vamos a mantener las 6 hasta febrero». Enero entero con 6; 4 desde el 01/02/2027.
    for (const d of ['2027-01-01', '2027-01-15', '2027-01-31']) expect(slotsFor(d)).toEqual(['08:00', '12:30', '15:30', '18:30', '20:30', '22:00']);
    expect(slotsFor('2027-02-01')).toEqual(['08:00', '15:30', '18:30', '22:00']);
    expect(slotsFor('2027-08-15')).toHaveLength(4);
    for (const d of ['2027-01-10', '2027-02-10', '2027-03-01']) for (const t of slotsFor(d)) expect(SLOTS).toContain(t);
  });

  it('cada video trae título (con #Shorts, hasta 100) y descripción con link medible y crédito de la música', () => {
    const yt = youtubeText(ejemplo('versus'));
    expect(yt.title).toBe('¿Tigre o Jardín Japonés? #Shorts');
    expect(yt.title.length).toBeLessThanOrEqual(100);
    expect(yt.description).toContain('https://www.chehagamos.com/yt/');
    expect(yt.description).not.toContain('utm_');
    expect(yt.description).toContain('Kevin MacLeod');
    expect(youtubeText({ slides: [], instagram: { format: 'carousel' } })).toBeNull();
  });
});
