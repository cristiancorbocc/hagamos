// Puntualidad de redes (auditoría RED-01 y RED-02, anexo 7a-B; 10/12/2026): cada red de cada pieza contra su turno, los
// resúmenes por red, turno y día, y los registros perdidos (Shorts repetidos, publicaciones sin registro).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { celda, clasificar, epochTurno, informe, medir, perdidos, resumir, sumarDias, vaA } from '../../scripts/social/puntualidad.mjs';

const pieza = (extra: Record<string, unknown> = {}) => ({
  date: '2026-12-10',
  publishAt: '12:30',
  link: 'https://www.chehagamos.com/lugares/teatro-colon',
  instagram: { format: 'reel', caption: 'Entrá al Colón.' },
  tiktok: { format: 'video', title: 'Teatro Colón', caption: 'Entrá al Colón.' },
  ...extra,
});
const TURNO = Date.parse('2026-12-10T15:30:00Z'); // 12:30 de Buenos Aires
const at = (min: number) => new Date(TURNO + min * 60e3).toISOString();
const MAS_TARDE = TURNO + 7 * 3600e3;

describe('clasificar', () => {
  it('toma el turno en hora de Buenos Aires', () => {
    expect(epochTurno(pieza())).toBe(TURNO);
  });

  it('en hora entre −10 y +10 min, tarde después, y "antes" si salió más de 10 min antes', () => {
    expect(clasificar(pieza(), { instagram: { id: '1', at: at(-1) } }, 'instagram', MAS_TARDE)).toEqual({ estado: 'en_hora', min: -1 });
    expect(clasificar(pieza(), { instagram: { id: '1', at: at(10) } }, 'instagram', MAS_TARDE).estado).toBe('en_hora');
    expect(clasificar(pieza(), { facebook: { id: '2', at: at(25) } }, 'facebook', MAS_TARDE)).toEqual({ estado: 'tarde', min: 25 });
    expect(clasificar(pieza(), { tiktok: { publish_id: 'v', at: at(-15) } }, 'tiktok', MAS_TARDE)).toEqual({ estado: 'antes', min: -15 });
  });

  it('una red en pausa por decisión del dueño no cuenta como esperada (Instagram, 26/12/2026)', () => {
    expect(clasificar(pieza(), { instagram: { omitido: 'Instagram en pausa', at: at(0) } }, 'instagram', MAS_TARDE)).toMatchObject({ estado: 'nc' });
  });
  it('separa lo omitido por el robot de lo que nunca salió, y espera las 6 h de reintento', () => {
    expect(clasificar(pieza(), { youtube: { omitido: '4 h: el plan arranca antes', at: at(0) } }, 'youtube', MAS_TARDE)).toMatchObject({ estado: 'omitida' });
    expect(clasificar(pieza(), {}, 'tiktok', MAS_TARDE)).toEqual({ estado: 'nunca', motivo: 'sin registro' });
    expect(clasificar(pieza(), { tiktok: { error: 'spam_risk' } }, 'tiktok', MAS_TARDE)).toEqual({ estado: 'nunca', motivo: 'spam_risk' });
    expect(clasificar(pieza(), null, 'tiktok', TURNO + 30 * 60e3).estado).toBe('pendiente');
    expect(clasificar(pieza(), null, 'tiktok', TURNO - 60 * 60e3).estado).toBe('futura');
  });

  it('n/c para las redes a las que la pieza no iba (mismo criterio que el robot)', () => {
    expect(vaA(pieza({ link: undefined }), 'threads')).toBe(false);
    expect(vaA(pieza({ facebook: { skip: true } }), 'facebook')).toBe(false);
    expect(vaA(pieza({ youtube: { skip: true } }), 'youtube')).toBe(false);
    expect(vaA(pieza({ instagram: { format: 'carousel', caption: 'x' }, tiktok: { format: 'photo', caption: 'x' } }), 'youtube')).toBe(false);
    expect(vaA(pieza(), 'youtube')).toBe(true);
    expect(clasificar(pieza({ link: undefined }), {}, 'threads', MAS_TARDE)).toEqual({ estado: 'nc' });
  });
});

describe('resumir e informe', () => {
  const filas = [
    {
      stem: '2026-12-10',
      date: '2026-12-10',
      publishAt: '12:30',
      redes: {
        instagram: { estado: 'en_hora', min: 0 },
        facebook: { estado: 'en_hora', min: 1 },
        tiktok: { estado: 'en_hora', min: 0 },
        youtube: { estado: 'tarde', min: 40 },
        threads: { estado: 'nc' },
      },
    },
    {
      stem: '2026-12-10-6',
      date: '2026-12-10',
      publishAt: '15:30',
      redes: {
        instagram: { estado: 'en_hora', min: -1 },
        facebook: { estado: 'en_hora', min: 0 },
        tiktok: { estado: 'en_hora', min: 0 },
        youtube: { estado: 'en_hora', min: 1 },
        threads: { estado: 'omitida', motivo: '4 h: arranca antes' },
      },
    },
    {
      stem: '2026-12-10-7',
      date: '2026-12-10',
      publishAt: '18:30',
      redes: { instagram: { estado: 'pendiente' }, facebook: { estado: 'futura' }, tiktok: { estado: 'nunca' }, youtube: { estado: 'nc' }, threads: { estado: 'nc' } },
    },
  ];

  it('cuenta por red, por turno y por día; un turno con algo pendiente no se juzga todavía', () => {
    const { porRed, porTurno, porDia } = resumir(filas);
    expect(porRed.youtube).toMatchObject({ esperadas: 2, en_hora: 1, tarde: [40] });
    expect(porRed.threads).toMatchObject({ esperadas: 1, omitida: 1, en_hora: 0 });
    expect(porRed.instagram).toMatchObject({ esperadas: 2, en_hora: 2, pendiente: 1 });
    expect(porRed.tiktok).toMatchObject({ esperadas: 3, en_hora: 2, nunca: 1 });
    expect(porTurno['12:30'].youtube).toEqual({ en_hora: 0, esperadas: 1 });
    expect(porDia['2026-12-10']).toMatchObject({ turnos: 2, completos: 0, conPendientes: 1 });
  });

  it('el informe tiene las tablas del anexo 7a-B y una celda por red', () => {
    const md = informe({ desde: '2026-12-10', hasta: '2026-12-10', filas, perdidos: perdidos({}, {}, '2026-12-10'), generado: 'x' });
    expect(md).toContain('# Puntualidad de redes · 10/12 al 10/12');
    expect(md).toContain('| YouTube | 2 | 1 (50 %) | 1 (+40 · +40) | 0 | 0 | 0 |');
    expect(md).toContain('| 10/12 | 12:30 | 2026-12-10 | ✅ 0 | ✅ +1 | ✅ 0 | 🟠 +40 | n/c |');
    expect(md).toContain('Shorts públicos con el mismo título: ninguno');
    expect(celda({ estado: 'omitida', motivo: 'ya hay un Short con el mismo título (abc)' })).toBe('⊘ repetido');
    expect(celda({ estado: 'antes', min: -12 })).toBe('◀ −12');
  });
});

describe('registros perdidos (RED-01)', () => {
  it('Shorts públicos repetidos y publicaciones sin registro desde la fecha', () => {
    const datos = {
      youtube: {
        videos: [
          { id: 'a', title: 'Sívori o Arte Popular #Shorts', publishedAt: '2026-12-09T15:30:08Z', privacy: 'public' },
          { id: 'b', title: 'Sívori o Arte Popular #Shorts', publishedAt: '2026-12-09T15:41:00Z', privacy: 'public' },
          { id: 'c', title: 'Otro #Shorts', publishedAt: '2026-12-09T15:00:00Z', privacy: 'private' },
          { id: 'd', title: 'Otro #Shorts', publishedAt: '2026-12-08T15:00:00Z', privacy: 'public' },
        ],
      },
      instagram: {
        media: [
          { id: '10', timestamp: '2026-12-09T15:40:37+0000', caption: 'Junto al Rosedal, un museo.\n\nMás texto' },
          { id: '11', timestamp: '2026-12-09T15:29:02+0000', caption: 'Junto al  Rosedal, un museo.\n\nOtro texto' },
          { id: '12', timestamp: '2026-12-09T13:29:00+0000', caption: 'La Boca sin Caminito.' },
        ],
      },
    };
    const publicados = { '2026-12-09': { youtube: { id: 'a' }, instagram: { id: '11' } }, '2026-12-09-5': { instagram: { id: '12' } }, '2026-12-08': { youtube: { id: 'd' } } };
    const p = perdidos(datos, publicados, '2026-12-09');
    expect(p.repetidos).toEqual([{ titulo: 'Sívori o Arte Popular #Shorts', ids: ['a', 'b'] }]);
    expect(p.youtubeSinRegistro.map((v: { id: string }) => v.id)).toEqual(['b', 'c']);
    expect(p.instagramSinRegistro.map((m: { id: string }) => m.id)).toEqual(['10']);
    expect(p.instagramRepetidos).toEqual([{ linea: 'Junto al Rosedal, un museo.', ids: ['10', '11'] }]);
  });

  it('un repost que pidió el dueño (piezaDelDueno.repite) no cuenta como la misma pieza dos veces', () => {
    const media = [
      { id: '10', timestamp: '2026-12-11T22:42:00+0000', caption: 'Che, hagamos: qué hacer hoy.' },
      { id: '11', timestamp: '2026-12-12T23:30:00+0000', caption: 'Che, hagamos: qué hacer hoy.' },
    ];
    const publicados = { a: { instagram: { id: '10' } }, b: { instagram: { id: '11' } } };
    expect(perdidos({ instagram: { media } }, publicados, '2026-12-11').instagramRepetidos).toHaveLength(1);
    expect(perdidos({ instagram: { media } }, publicados, '2026-12-11', new Set(['11'])).instagramRepetidos).toEqual([]);
  });

  it('una copia borrada a mano deja la otra sin registro, pero ya no está dos veces a la vista', () => {
    const p = perdidos({ instagram: { media: [{ id: '10', timestamp: '2026-12-09T15:40:37+0000', caption: 'Junto al Rosedal.' }] } }, { x: { instagram: { id: '11' } } }, '2026-12-09');
    expect(p.instagramSinRegistro).toHaveLength(1);
    expect(p.instagramRepetidos).toEqual([]);
  });
});

describe('medir', () => {
  const dir = mkdtempSync(join(tmpdir(), 'puntualidad-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('lee la cola del rango y sus registros, y deja afuera lo que no es una pieza', () => {
    mkdirSync(join(dir, 'content/social/cola'), { recursive: true });
    mkdirSync(join(dir, 'content/social/publicado'), { recursive: true });
    writeFileSync(join(dir, 'content/social/cola/2026-12-10.json'), JSON.stringify(pieza()));
    writeFileSync(join(dir, 'content/social/cola/2026-12-09-3.json'), JSON.stringify(pieza({ date: '2026-12-09', publishAt: '08:00' })));
    writeFileSync(join(dir, 'content/social/cola/README.md'), '# cola');
    writeFileSync(join(dir, 'content/social/publicado/2026-12-10.json'), JSON.stringify({ instagram: { id: '1', at: at(2) } }));
    const m = medir('2026-12-10', '2026-12-10', { root: dir, ahora: MAS_TARDE });
    expect(m.filas.map((f: { stem: string }) => f.stem)).toEqual(['2026-12-10']);
    expect(m.filas[0].redes.instagram).toEqual({ estado: 'en_hora', min: 2 });
    expect(m.filas[0].redes.facebook).toEqual({ estado: 'nunca', motivo: 'sin registro' });
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
  });
});
