// Dueño, 20/12/2026: reservas que sirven (moldes con video, atemporales) para mantener siempre la hora de publicación, y
// un corte de video por red (TikTok, YouTube) medido por separado (dueño 19/12).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { MINIMO_RESERVAS, copiarVideoDeReserva, elegirReserva, esReservaMolde, leerReservas, reemplazarDia, reservaSirve, reservasQueSirven } from '../../scripts/social/reemplazo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { STEM_MOLDE, archivoDePieza, esStemReserva, problemasDeReserva } from '../../scripts/social/pieza-molde.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { faltanReservas, reporteMd } from '../../scripts/social/cobertura.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { videoDeRed } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { cortesPorRed, observacionesPorRed } from '../../scripts/social/analyze-learnings.mjs';
// @ts-expect-error módulo JS sin tipos
import { RATE_CORTE, RATE_PRINCIPAL, conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';

const molde = { molde: 'a-o-b', piezaDelDueno: { aprobada: '2026-12-13', que: 'molde' }, atemporal: true, link: 'https://www.chehagamos.com/lugares' };
const escribir = (f: string, x: unknown) => writeFileSync(f, JSON.stringify(x));
const tmp = () => mkdtempSync(join(tmpdir(), 'reservas-'));

describe('reservas = moldes con video', () => {
  it('acepta el stem reserva-<slug> y lo busca en content/social/reserva/', () => {
    for (const ok of ['2026-12-21', '2026-12-21-3', 'reserva-museos-lluvia', 'reserva-a1']) expect(STEM_MOLDE.test(ok), ok).toBe(true);
    for (const mal of ['reserva-', 'reserva-Museos', 'reserva_x', 'reserva-x/y', '2026-12-21-1', 'x']) expect(STEM_MOLDE.test(mal), mal).toBe(false);
    expect(esStemReserva('reserva-museos-lluvia')).toBe(true);
    expect(esStemReserva('2026-12-21')).toBe(false);
    expect(archivoDePieza('reserva-museos-lluvia')).toBe('content/social/reserva/museos-lluvia.json');
    expect(archivoDePieza('2026-12-21-3')).toBe('content/social/cola/2026-12-21-3.json');
    expect(problemasDeReserva({ ...molde, atemporal: false })).toHaveLength(1);
    expect(problemasDeReserva(molde)).toEqual([]);
  });

  it('una reserva de formato viejo no sirve; un molde sin video tampoco; un molde con video sí', () => {
    const base = tmp();
    try {
      const videos = join(base, 'v');
      mkdirSync(videos);
      const vieja = { id: 'duelo-pizza', link: 'https://www.chehagamos.com/lugares', voz: { bloques: ['¡Fugazzeta o muzza!'] } };
      writeFileSync(join(videos, 'reserva-duelo-pizza.mp4'), 'x');
      expect(esReservaMolde(vieja)).toBe(false);
      expect(reservaSirve(vieja, { videos })).toBe(false); // aunque tenga video
      expect(reservaSirve({ id: 'sin-video', ...molde }, { videos })).toBe(false);
      writeFileSync(join(videos, 'reserva-con-video.mp4'), 'x');
      expect(reservaSirve({ id: 'con-video', ...molde }, { videos })).toBe(true);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it('reservasQueSirven: solo moldes con video y sin usar en 45 días; ignora la subcarpeta viejas/', () => {
    const base = tmp();
    try {
      const dirs = { reserva: join(base, 'reserva'), usadas: join(base, 'reserva', 'usadas.json'), videos: join(base, 'v') };
      mkdirSync(join(dirs.reserva, 'viejas'), { recursive: true });
      mkdirSync(dirs.videos);
      for (const id of ['a', 'b', 'c']) {
        escribir(join(dirs.reserva, `${id}.json`), molde);
        writeFileSync(join(dirs.videos, `reserva-${id}.mp4`), 'x');
      }
      escribir(join(dirs.reserva, 'sin-video.json'), molde);
      escribir(join(dirs.reserva, 'viejas', 'v.json'), { link: 'x' });
      escribir(dirs.usadas, [{ id: 'c', dia: '2026-12-10', stem: '2026-12-10' }]);
      expect(leerReservas(dirs.reserva).map((r: { id: string }) => r.id).sort()).toEqual(['a', 'b', 'c', 'sin-video']);
      const ahora = Date.parse('2026-12-20T12:00:00-03:00');
      expect(reservasQueSirven(ahora, { dirs }).map((r: { id: string }) => r.id).sort()).toEqual(['a', 'b']);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it('copiarVideoDeReserva deja el video, el sello y los cortes en el stem de la pieza del día', () => {
    const base = tmp();
    try {
      for (const ext of ['mp4', 'calidad.json', 'tiktok.mp4']) writeFileSync(join(base, `reserva-a.${ext}`), ext);
      const copiados = copiarVideoDeReserva('a', '2026-12-21-3', { videos: base });
      expect(copiados.sort()).toEqual(['2026-12-21-3.calidad.json', '2026-12-21-3.mp4', '2026-12-21-3.tiktok.mp4']);
      expect(readFileSync(join(base, '2026-12-21-3.mp4'), 'utf8')).toBe('mp4');
      expect(existsSync(join(base, '2026-12-21-3.youtube.mp4'))).toBe(false);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it('al reemplazar, elige la reserva que sirve (no la vieja, no la sin video) y copia su video a la pieza del día', () => {
    const base = tmp();
    try {
      const dirs = { cola: join(base, 'cola'), publicado: join(base, 'publicado'), reemplazadas: join(base, 'reemplazadas'), reserva: join(base, 'reserva'), usadas: join(base, 'reserva', 'usadas.json'), videos: join(base, 'v') };
      for (const d of [dirs.cola, dirs.publicado, dirs.reserva, dirs.videos]) mkdirSync(d, { recursive: true });
      const pieza = { date: '2026-12-11', publishAt: '12:30', pillar: 'Agenda', link: 'https://www.chehagamos.com/agenda/cur-x', sources: ['content/curated-events.json#cur-x'], voz: { bloques: ['¡Viernes!'] } };
      escribir(join(dirs.cola, '2026-12-11.json'), pieza);
      escribir(join(dirs.reserva, 'a-vieja.json'), { link: 'https://www.chehagamos.com/lugares' });
      escribir(join(dirs.reserva, 'b-sin-video.json'), molde);
      escribir(join(dirs.reserva, 'c-buena.json'), molde);
      writeFileSync(join(dirs.videos, 'reserva-a-vieja.mp4'), 'viejo');
      writeFileSync(join(dirs.videos, 'reserva-c-buena.mp4'), 'bueno');
      writeFileSync(join(dirs.videos, 'reserva-c-buena.youtube.mp4'), 'yt');
      const log: string[] = [];
      const r = reemplazarDia('2026-12-11', { dirs, agenda: [], hoy: '2026-12-10', validar: () => [], contexto: () => ({}), log: (m: string) => log.push(m) });
      expect(r).toEqual({ hechos: ['2026-12-11'], libres: 0 });
      expect(JSON.parse(readFileSync(join(dirs.cola, '2026-12-11.json'), 'utf8')).reemplazo.reserva).toBe('c-buena');
      expect(readFileSync(join(dirs.videos, '2026-12-11.mp4'), 'utf8')).toBe('bueno');
      expect(readFileSync(join(dirs.videos, '2026-12-11.youtube.mp4'), 'utf8')).toBe('yt');
      // Sin ninguna que sirva: queda el aviso y la pieza no se toca.
      const base2 = tmp();
      try {
        const d2 = { ...dirs, cola: join(base2, 'cola'), reemplazadas: join(base2, 'rr'), usadas: join(base2, 'u.json'), videos: join(base2, 'v') };
        mkdirSync(d2.cola);
        mkdirSync(d2.videos);
        escribir(join(d2.cola, '2026-12-11.json'), pieza);
        const log2: string[] = [];
        expect(reemplazarDia('2026-12-11', { dirs: d2, agenda: [], hoy: '2026-12-10', validar: () => [], contexto: () => ({}), log: (m: string) => log2.push(m) }).hechos).toEqual([]);
        expect(log2.join('\n')).toContain('no hay reserva que valide');
      } finally {
        rmSync(base2, { recursive: true, force: true });
      }
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  it('elegirReserva respeta el filtro "sirve"', () => {
    const original = { date: '2026-12-10', publishAt: '20:30' };
    const reservas = [{ id: 'a' }, { id: 'b' }];
    expect(elegirReserva(original, '2026-12-10-8', { reservas, usadas: [], validar: () => [], contexto: () => ({}), sirve: (r: { id: string }) => r.id === 'b' }).reserva.id).toBe('b');
  });

  it('cobertura: con menos de 4 reservas que sirven pide escribir las que faltan', () => {
    const ahora = Date.parse('2026-12-20T09:00:00-03:00');
    const dos = [{ id: 'a' }, { id: 'b' }];
    const md = reporteMd(ahora, [], 24, [], [], dos);
    expect(md).toContain(`## Reservas que sirven: 2 de ${MINIMO_RESERVAS}`);
    expect(md).toContain('Escribí HOY 2 reservas (molde, atemporales, al aire libre o con abreFeriado si viene un feriado)');
    expect(faltanReservas(0)).toContain('Escribí HOY 4 reservas');
    const ok = reporteMd(ahora, [], 24, [], [], [...dos, { id: 'c' }, { id: 'd' }]);
    expect(ok).toContain('Reservas que sirven: 4 de 4');
    expect(ok).not.toContain('Escribí HOY');
  });
});

describe('un corte de video por red', () => {
  it('TikTok y YouTube usan su corte si existe; si no, el principal (nunca frena el turno)', () => {
    const solo = (...fs: string[]) => ({ existe: (f: string) => fs.includes(f), site: 'https://x.test' });
    const s = '2026-12-21-3';
    expect(videoDeRed(s, 'tiktok', solo(`public/redes/v/${s}.tiktok.mp4`))).toEqual({ url: `https://x.test/redes/v/${s}.tiktok.mp4`, file: `public/redes/v/${s}.tiktok.mp4`, corte: 'tiktok' });
    expect(videoDeRed(s, 'youtube', solo(`public/redes/v/${s}.youtube.mp4`))).toMatchObject({ corte: 'youtube', file: `public/redes/v/${s}.youtube.mp4` });
    // Sin corte: el principal, con el registro "principal".
    expect(videoDeRed(s, 'tiktok', solo())).toEqual({ url: `https://x.test/redes/v/${s}.mp4`, file: `public/redes/v/${s}.mp4`, corte: 'principal' });
    // El corte de TikTok no le sirve a YouTube y las demás redes siempre usan el principal.
    expect(videoDeRed(s, 'youtube', solo(`public/redes/v/${s}.tiktok.mp4`)).corte).toBe('principal');
    expect(videoDeRed(s, 'instagram', solo(`public/redes/v/${s}.tiktok.mp4`, `public/redes/v/${s}.youtube.mp4`)).corte).toBe('principal');
  });

  it('conCorte cambia la voz y el ritmo sin tocar el resto; voz por defecto +18 %', () => {
    const pieza = { stem: 's', rate: undefined, segmentos: [{ k: 'a', texto: 'uno' }, { k: 'b', texto: 'dos' }, { k: 'c', texto: 'tres' }], cortes: { tiktok: { bloques: ['x', 'y', 'z'], rate: '+25%' }, youtube: { segmentos: [{ k: 'b', texto: 'dos con contexto' }] } } };
    expect(RATE_PRINCIPAL).toBe('+18%');
    const t = conCorte(pieza, 'tiktok');
    expect(t.segmentos.map((x: { texto: string }) => x.texto)).toEqual(['x', 'y', 'z']);
    expect(t.rate).toBe('+25%');
    const y = conCorte(pieza, 'youtube');
    expect(y.segmentos.map((x: { texto: string }) => x.texto)).toEqual(['uno', 'dos con contexto', 'tres']);
    expect(y.rate).toBe(RATE_CORTE.youtube);
    expect(pieza.segmentos[1]?.texto).toBe('dos'); // no toca la original
    expect(() => conCorte({ ...pieza, cortes: { tiktok: { bloques: ['solo uno'] } } }, 'tiktok')).toThrow(/segmentos/);
    expect(() => conCorte({ ...pieza, cortes: {} }, 'tiktok')).toThrow(/no tiene el corte/);
  });

  it('LEARNINGS compara por red el corte propio contra el principal, y dice "sin datos" si no hay', () => {
    const md = cortesPorRed([
      { stem: 'a', red: 'tiktok', corte: 'tiktok', vistas: 300 },
      { stem: 'b', red: 'tiktok', corte: 'tiktok', vistas: 100 },
      { stem: 'c', red: 'tiktok', corte: 'principal', vistas: 50 },
    ]).join('\n');
    expect(md).toContain('## Cortes por red');
    expect(md).toContain('| tiktok | propio (tiktok) | 2 | 200 |');
    expect(md).toContain('| tiktok | principal | 1 | 50 |');
    expect(md).toContain('| youtube | propio (youtube) | 0 | sin datos |');
  });

  it('el registro de la publicación anota el corte por red (sin "corte" cuenta como principal)', () => {
    const base = tmp();
    try {
      const cola = join(base, 'cola');
      const pub = join(base, 'pub');
      const datos = join(base, 'datos');
      for (const d of [cola, pub, datos]) mkdirSync(d);
      const post = { date: '2026-12-10', publishAt: '12:30', tiktok: { format: 'video' } };
      escribir(join(cola, '2026-12-10.json'), post);
      escribir(join(cola, '2026-12-10-6.json'), { ...post, publishAt: '15:30' });
      escribir(join(pub, '2026-12-10.json'), { tiktok: { id: 't1', corte: 'tiktok' }, youtube: { id: 'y1', corte: 'youtube' } });
      escribir(join(pub, '2026-12-10-6.json'), { tiktok: { id: 't2' }, youtube: { id: 'y2' } });
      escribir(join(datos, 'tiktok.json'), { videos: [{ id: 't1', view_count: 10, create_time: Date.parse('2026-12-10T15:30:00Z') / 1000 }, { id: 't2', view_count: 20, create_time: Date.parse('2026-12-10T18:30:00Z') / 1000 }] });
      escribir(join(datos, 'youtube.json'), { videos: [{ id: 'y1', viewCount: 5 }, { id: 'y2', viewCount: 7 }] });
      const filas = observacionesPorRed({ hoy: new Date('2026-12-20T12:00:00-03:00'), cola, pub, datos });
      expect(filas.filter((f: { red: string }) => f.red === 'youtube').map((f: { stem: string; corte: string; vistas: number }) => [f.stem, f.corte, f.vistas]).sort()).toEqual([
        ['2026-12-10', 'youtube', 5],
        ['2026-12-10-6', 'principal', 7],
      ]);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });
});
