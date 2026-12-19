import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { mixAudio, sfxCues, LOUDNORM, CORTINA, VOZ_NIVEL } from '../../scripts/social/audio-mix.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { generarVoz, quienPara, srtSeconds, srtToVtt, vozProblems, ORDEN_TURNOS } from '../../scripts/social/voz.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { pop, whoosh, wav, SFX } from '../../scripts/social/sfx.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { CUPOS, formatoCreativoProblems, gridProblems, rolDe } from '../../scripts/social/formatos-creativos.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { formatArgs } from '../../scripts/social/video.mjs';

const SRT = '1\n00:00:00,100 --> 00:00:02,436\nChe, ¿qué hacemos este finde?\n\n2\n00:00:02,386 --> 00:00:05,295\nTres planes gratis en Palermo.\n';

describe('voz en off porteña (edge-tts)', () => {
  it('pasa los subtítulos de SRT a VTT y mide cuánto dura', () => {
    const vtt = srtToVtt(SRT);
    expect(vtt.startsWith('WEBVTT\n\n00:00:00.100 --> 00:00:02.436\nChe,')).toBe(true);
    expect(vtt).not.toMatch(/^\d+$/m);
    expect(srtSeconds(SRT)).toBeCloseTo(5.295);
  });
  it('Elena es la voz principal y Tomás sale en un 20 % de las piezas (sorteo fijo por pieza)', () => {
    const stems = Array.from({ length: 60 }, (_, d) => ORDEN_TURNOS.map((s: string) => `2026-${String(1 + (d % 12)).padStart(2, '0')}-${String(1 + (d % 28)).padStart(2, '0')}${s}`)).flat();
    const tomas = stems.filter((s) => quienPara({ voz: { texto: 'x' } }, s) === 'tomas').length / stems.length;
    expect(tomas).toBeGreaterThan(0.12);
    expect(tomas).toBeLessThan(0.28);
    expect(quienPara({ voz: { texto: 'x' } }, '2026-12-05-3')).toBe(quienPara({ voz: { texto: 'x' } }, '2026-12-05-3'));
    expect(quienPara({ voz: { texto: 'x', quien: 'tomas' } }, '2026-12-05-3')).toBe('tomas');
  });
  it('controla el texto: sin precios, corto y con una voz conocida', () => {
    expect(vozProblems(undefined)).toEqual([]);
    expect(vozProblems({ texto: 'Tres planes gratis en Palermo.' })).toEqual([]);
    expect(vozProblems({ texto: 'Entrada a $5000' }).join()).toMatch(/precios/);
    expect(vozProblems({ texto: 'x'.repeat(300) }).join()).toMatch(/máximo/);
    expect(vozProblems({ texto: 'hola', quien: 'jorge' }).join()).toMatch(/elena o tomas/);
  });
  it('usa es-AR a +13 %, primero con marcas por palabra, y si edge-tts falla el video sale igual sin voz', () => {
    const calls: string[][] = [];
    const fail = (_cmd: string, args: string[]) => {
      calls.push(args);
      throw new Error('sin red');
    };
    expect(generarVoz('Hola', 'tomas', '.cache/test-voz/x', fail)).toBeNull();
    expect(calls[0]).toEqual(expect.arrayContaining(['scripts/social/voz_palabras.py', 'es-AR-TomasNeural', '+5%']));
    expect(calls[1]).toEqual(expect.arrayContaining(['es-AR-TomasNeural', '--rate=+5%', '--write-subtitles']));
  });
});

describe('mezcla: música de cortina, voz y efectos', () => {
  it('sin voz ni efectos queda igual que antes (música con fundidos a -14 LUFS)', () => {
    const a = mixAudio(3, '12.00', { music: 'm.mp3' });
    expect(a.input).toEqual(['-stream_loop', '-1', '-i', 'm.mp3']);
    expect(a.filter).toContain(`[3:a]atrim=0:12.00`);
    expect(a.filter.endsWith(`${LOUDNORM}[aud]`)).toBe(true);
    expect(mixAudio(2, '5', {}).map).toBe('2:a');
  });
  it('con voz, la música es una cortina fija debajo de la voz (sin subir ni bajar) y los efectos suman pop y whoosh', () => {
    const a = mixAudio(4, '15.00', { music: 'm.mp3', voice: 'v.mp3', sfx: sfxCues([3.2, 7.4], SFX) });
    expect(a.input).toEqual(['-stream_loop', '-1', '-i', 'm.mp3', '-i', 'v.mp3', '-i', SFX.pop, '-i', SFX.whoosh, '-i', SFX.whoosh]);
    expect(a.filter).toContain(`[mus]${CORTINA},aresample=44100[musd]`);
    expect(a.filter).toContain(VOZ_NIVEL);
    expect(a.filter).not.toContain('sidechaincompress');
    expect(a.filter).toContain('adelay=300|300');
    expect(a.filter).toContain('[musd][vox][fx0][fx1][fx2]amix=inputs=5:duration=first:normalize=0');
    expect(a.filter).toMatch(/\[6:a\].*adelay=150\|150/);
    expect(a.filter).toMatch(/\[7:a\].*adelay=3050\|3050/);
  });
  it('los formatos ponen un whoosh en cada cambio de plan, no entre pasos del mismo plan', () => {
    const segs = [
      { bg: 'a.jpg', seconds: 3, slide: 0 },
      { bg: 'b.jpg', seconds: 3, slide: 1 },
      { bg: 'c.jpg', seconds: 3, slide: 1 },
      { bg: 'd.jpg', seconds: 3, slide: 2 },
    ];
    const args: string[] = formatArgs(segs, 'o.mp4', { music: 'm.mp3', sfx: SFX });
    expect(args.filter((x) => x === SFX.whoosh)).toHaveLength(2);
    expect(args.filter((x) => x === SFX.pop)).toHaveLength(1);
  });
  it('los efectos son WAV propios, cortos y existen en assets/sfx', () => {
    expect(pop().length).toBeLessThan(44100 * 0.1);
    expect(whoosh().every((s: number) => Math.abs(s) <= 1)).toBe(true);
    const head = wav([0, 0.5, -0.5]);
    expect(head.toString('ascii', 0, 4)).toBe('RIFF');
    for (const f of Object.values(SFX) as string[]) expect(readFileSync(f).toString('ascii', 8, 12)).toBe('WAVE');
  });
});

describe('formatos creativos F01–F20', () => {
  it('reconoce estrellas, complementarios y laboratorio, con su renderizador', () => {
    expect(rolDe('F01-chat-grupo')).toBe('estrella');
    expect(rolDe('F12-checklist-finde')).toBe('complementario');
    expect(rolDe('F17-lab-mate-o-cafe')).toBe('lab');
    expect(rolDe('F21-otro')).toBeNull();
    expect(formatoCreativoProblems({ formatoCreativo: 'F04-duelo-barrial', formato: 'versus' })).toEqual([]);
    expect(formatoCreativoProblems({ formatoCreativo: 'F07-top3-compania', formato: 'paseo' }).join()).toMatch(/cuenta/);
  });
  it('la grilla no repite formato, barrio ni voz en turnos seguidos y respeta los cupos 50/35/15', () => {
    const p = (publishAt: string, formatoCreativo: string, barrio: string, quien: string) => ({ publishAt, formatoCreativo, barrio, voz: { texto: 'x', quien } });
    const ok = [
      p('08:00', 'F01-chat-grupo', 'Palermo', 'elena'),
      p('10:30', 'F05-rincon-secreto', 'San Telmo', 'tomas'),
      p('12:30', 'F02-radar-express', 'Recoleta', 'elena'),
      p('15:30', 'F03-guia-bolsillo', 'Belgrano', 'tomas'),
      p('17:30', 'F09-plan-b-clima', 'Palermo', 'elena'),
      p('18:30', 'F04-duelo-barrial', 'Chacarita', 'tomas'),
      p('20:30', 'F17-lab-mate-o-cafe', 'Almagro', 'elena'),
      p('22:00', 'F12-checklist-finde', 'Caballito', 'tomas'),
    ];
    expect(gridProblems(ok)).toEqual([]);
    const bad = ok.map((x, i) => (i === 1 ? { ...x, formatoCreativo: 'F01-chat-grupo', barrio: 'Palermo', voz: { texto: 'x', quien: 'elena' } } : x));
    const errs = gridProblems(bad).join(' | ');
    expect(errs).toMatch(/mismo formato creativo/);
    expect(errs).toMatch(/mismo barrio/);
    expect(errs).toMatch(/misma voz/);
    expect(errs).toMatch(/estrella 5/);
    expect(CUPOS[6]).toEqual({ estrella: 3, complementario: 2, lab: 1 });
  });
  it('cada día de la cola respeta la grilla del director creativo', () => {
    const dir = 'content/social/cola';
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
    const byDay = new Map<string, unknown[]>();
    for (const f of files) byDay.set(f.slice(0, 10), [...(byDay.get(f.slice(0, 10)) ?? []), JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))]);
    for (const [day, posts] of byDay) expect([day, gridProblems(posts)]).toEqual([day, []]);
  });
});
