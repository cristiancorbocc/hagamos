import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { formatoErrors, planSegments } from '../../scripts/social/formatPlan.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { SLOTS, validatePost } from '../../scripts/social/validate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { formatArgs, motionFilter } from '../../scripts/social/video.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { youtubeText } from '../../scripts/social/captions.mjs';

const EJEMPLOS = 'content/social/ejemplos';
const ejemplo = (f: string) => JSON.parse(readFileSync(`${EJEMPLOS}/${f}.json`, 'utf8'));

describe('formatos de video (paseo, versus, adivina)', () => {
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

describe('cuatro turnos por día y YouTube Shorts', () => {
  it('los turnos coinciden con las corridas del robot (redes.yml, en UTC)', () => {
    expect(SLOTS).toEqual(['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00']);
    const yml = readFileSync('.github/workflows/redes.yml', 'utf8');
    // Cada turno arranca antes (minutos impares: GitHub los larga tarde) y una corrida cae dentro de los 10 minutos previos.
    for (const cron of ["'37,47,53 10 * * *'", "'7,15,30,45 11 * * *'", "'7,17,23,30,45 15 * * *'", "'7,17,23,30,45 20 * * *'", "'7,17,23,30,45 0 * * *'"]) expect(yml).toContain(cron);
  });

  it('cada video trae título (con #Shorts, hasta 100) y descripción con link medible y crédito de la música', () => {
    const yt = youtubeText(ejemplo('versus'));
    expect(yt.title).toBe('¿Tigre o Jardín Japonés? #Shorts');
    expect(yt.title.length).toBeLessThanOrEqual(100);
    expect(yt.description).toContain('utm_source=youtube');
    expect(yt.description).toContain('Kevin MacLeod');
    expect(youtubeText({ slides: [], instagram: { format: 'carousel' } })).toBeNull();
  });
});
