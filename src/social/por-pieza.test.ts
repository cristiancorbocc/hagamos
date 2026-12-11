// Qué pieza de redes trae personas al sitio (auditoría RED-30, 10/12/2026): utm_content donde el link no se lee y,
// en el resto, página y día. scripts/social/por-pieza.mjs.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { atribuir, diaBA, medirPorPieza, piezasPublicadas, renglones, rutaDe } from '../../scripts/social/por-pieza.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { conUtm } from '../../scripts/social/link-medido.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { prepararThreads, threadsLink } from '../../scripts/social/threads.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { contenidoPin, pinLink } from '../../scripts/social/pinterest.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { storyLink } from '../../scripts/social/captions.mjs';

type Fila = { date: string; network: string; campaign?: string | null; content?: string | null; landingPage: string; sessions: number; engagedSessions?: number; sessionsAR?: number; engagedAR?: number };
const fila = (o: Partial<Fila>): Fila => ({ date: '2026-12-10', network: 'facebook', campaign: 'pagina', content: null, landingPage: '/agenda/este-finde', sessions: 1, engagedSessions: 1, sessionsAR: 1, engagedAR: 1, ...o });
const pieza = (stem: string, ruta: string | null, redes: Record<string, string>) => ({ stem, ruta, redes });

describe('links con la pieza, solo donde la URL no se lee', () => {
  const link = 'https://www.chehagamos.com/agenda/este-finde';

  it('tarjeta de Threads: la UTM de la red y la pieza en utm_content', () => {
    expect(threadsLink(link, '2026-12-10-3')).toBe(`${link}?utm_source=threads&utm_medium=social&utm_campaign=perfil&utm_content=2026-12-10-3`);
    expect(conUtm(link, 'threads')).not.toContain('utm_content');
    const post = { date: '2026-12-10', publishAt: '15:30', link, instagram: { caption: 'Plan del finde.' }, slides: [{ kind: 'cover', title: 'Plan' }] };
    const prep = prepararThreads(post, { stem: '2026-12-10-3', nowMs: Date.parse('2026-12-10T18:00:00Z'), hoy: '2026-12-10', agenda: [], historial: [] });
    expect(prep.payload.link_attachment).toBe(threadsLink(link, '2026-12-10-3'));
    expect(prep.payload.text).not.toContain('utm_');
  });

  it('sticker de la historia y pines', () => {
    expect(storyLink(link, '2026-12-10-3')).toBe(`${link}?utm_source=instagram&utm_medium=social&utm_campaign=historia&utm_content=2026-12-10-3`);
    expect(storyLink(link)).not.toContain('utm_content');
    expect(contenidoPin({ tipo: 'lugar', variante: 'b' })).toBe('lugar-b');
    expect(contenidoPin({ tipo: 'lista', origen: 'dia' })).toBe('lista-dia-a');
    expect(pinLink('/lugares/quinquela', 'lugar-b')).toBe('https://www.chehagamos.com/lugares/quinquela?utm_source=pinterest&utm_medium=social&utm_campaign=pines&utm_content=lugar-b');
  });
});

describe('fechas y páginas', () => {
  it('día de Buenos Aires y página de llegada limpia', () => {
    expect(diaBA('2026-12-10T02:30:00Z')).toBe('2026-12-09');
    expect(diaBA('2026-12-10T03:30:00Z')).toBe('2026-12-10');
    expect(rutaDe('/agenda/este-finde/')).toBe('/agenda/este-finde');
    expect(rutaDe('/x?y=1#z')).toBe('/x');
    expect(rutaDe('/')).toBe('/');
    expect(rutaDe('(not set)')).toBeNull();
  });
});

describe('atribuir: qué pieza trajo cada visita', () => {
  const piezas = [
    pieza('2026-12-08-2', '/agenda/este-finde', { facebook: '2026-12-08', threads: '2026-12-08' }),
    pieza('2026-12-09-4', '/agenda/este-finde', { facebook: '2026-12-09' }),
    pieza('2026-12-10-1', '/lugares/teatro-colon', { facebook: '2026-12-10', youtube: '2026-12-10' }),
    pieza('2026-12-10-5', '/lugares/teatro-colon', { facebook: '2026-12-10' }),
  ];

  it('exacta por utm_content (tarjeta de Threads o sticker), aunque la página no coincida', () => {
    const a = atribuir([fila({ network: 'threads', campaign: 'perfil', content: '2026-12-08-2', landingPage: '/otra', sessionsAR: 2, engagedAR: 1, sessions: 3 })], piezas);
    expect(a.piezas).toEqual([expect.objectContaining({ piezas: ['2026-12-08-2'], personas: 2, conInteraccion: 1, exactas: 2, sesiones: 3, redes: { threads: 2 } })]);
    expect(a.total).toEqual({ sesiones: 3, personas: 2, atribuidas: 2 });
  });

  it('por página y día: la pieza más nueva de esa red que llevaba ahí, hasta 2 días después', () => {
    const a = atribuir(
      [fila({ date: '2026-12-08' }), fila({ date: '2026-12-09' }), fila({ date: '2026-12-11' }), fila({ date: '2026-12-12' })],
      piezas,
    );
    const de = (stem: string) => a.piezas.find((g: { piezas: string[] }) => g.piezas.join() === stem);
    expect(de('2026-12-08-2')?.personas).toBe(1); // el 08: solo había salido la del 08
    expect(de('2026-12-09-4')?.personas).toBe(2); // el 09 y el 11: gana la más nueva
    expect(a.sinPieza.motivos).toEqual({ 'sin pieza que coincida': 1 }); // el 12: pasaron más de 2 días
  });

  it('dos piezas de la misma red, el mismo día y la misma página: la visita queda compartida', () => {
    const a = atribuir([fila({ landingPage: '/lugares/teatro-colon' })], piezas);
    expect(a.piezas[0].piezas).toEqual(['2026-12-10-1', '2026-12-10-5']);
    // En YouTube salió una sola: es de esa.
    expect(atribuir([fila({ network: 'youtube', campaign: 'shorts', landingPage: '/lugares/teatro-colon' })], piezas).piezas[0].piezas).toEqual(['2026-12-10-1']);
  });

  it('sin pieza: bios, pines, WhatsApp y redes donde la pieza no salió', () => {
    const a = atribuir(
      [
        fila({ network: 'instagram', campaign: 'bio', landingPage: '/' }),
        fila({ network: 'pinterest', campaign: 'pines', content: 'lugar-b' }),
        fila({ network: 'whatsapp', campaign: null }),
        fila({ network: 'youtube', campaign: 'shorts', landingPage: '/agenda/este-finde' }), // no salió en YouTube
      ],
      piezas,
    );
    expect(a.piezas).toEqual([]);
    expect(a.sinPieza).toEqual({ sesiones: 4, personas: 4, motivos: { 'bio o perfil de Instagram': 1, 'pines (se miden por pin)': 1, WhatsApp: 1, 'sin pieza que coincida': 1 } });
  });

  it('reportes sin país (anteriores al 10/12): visitas y no personas', () => {
    const a = atribuir([{ date: '2026-12-10', network: 'facebook', campaign: 'pagina', landingPage: '/agenda/este-finde', sessions: 5, engagedSessions: 5 }], piezas);
    expect(a.conPais).toBe(false);
    expect(a.piezas[0]).toMatchObject({ piezas: ['2026-12-09-4'], sesiones: 5, personas: null, redes: { facebook: 5 } });
    expect(renglones(a)[1]).toMatch(/todavía no trae el país/);
  });
});

describe('renglones para LEARNINGS.md', () => {
  it('las que más personas trajeron, cómo se supo y lo que quedó sin pieza', () => {
    const a = atribuir(
      [
        fila({ network: 'threads', content: '2026-12-10-1', landingPage: '/lugares/teatro-colon', sessionsAR: 3 }),
        fila({ landingPage: '/lugares/teatro-colon', date: '2026-12-11', sessionsAR: 1 }),
        fila({ network: 'instagram', campaign: 'bio', landingPage: '/', sessionsAR: 2 }),
      ],
      [pieza('2026-12-10-1', '/lugares/teatro-colon', { facebook: '2026-12-10', threads: '2026-12-10' })],
    );
    expect(renglones(a)).toEqual([
      '## Personas al sitio por pieza (GA4, últimos 28 días; personas = sesiones desde Argentina)',
      '- 2026-12-10-1 · 4 personas (Threads 3, Facebook 1; 3 por utm_content) · /lugares/teatro-colon',
      '- Por destino: ficha de un lugar 4 personas.',
      '- Sin pieza: 2 personas (bio o perfil de Instagram 2). Total desde redes: 6 personas.',
    ]);
    expect(renglones(atribuir([], []))).toEqual(['## Personas al sitio por pieza (GA4, últimos 28 días; personas = sesiones desde Argentina)', '- Todavía no hay visitas desde redes para repartir.']);
  });
});

describe('lo publicado y el reporte, desde los archivos', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'por-pieza-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const escribir = (f: string, j: unknown) => {
    mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    writeFileSync(path.join(root, f), JSON.stringify(j));
  };

  it('toma solo lo que salió, con el día de Buenos Aires de cada red, y saltea ejemplos', () => {
    escribir('content/social/publicado/2026-12-10-3.json', {
      facebook: { id: '1', at: '2026-12-10T18:31:00Z' },
      threads: { id: '2', at: '2026-12-11T02:40:00Z' }, // 23:40 del 10 en Buenos Aires
      instagram: { omitido: 'sin token' },
      youtube: { error: 'cuota' },
    });
    escribir('content/social/cola/2026-12-10-3.json', { date: '2026-12-10', link: 'https://www.chehagamos.com/agenda/este-finde?x=1' });
    escribir('content/social/publicado/2026-12-10-4.json', { instagram: { omitido: 'reemplazada' } });
    escribir('content/social/publicado/ejemplo-paseo.json', { facebook: { id: '9', at: '2026-12-10T18:00:00Z' } });
    expect(piezasPublicadas({ root })).toEqual([{ stem: '2026-12-10-3', ruta: '/agenda/este-finde', rutas: { facebook: '/agenda/este-finde', threads: '/agenda/este-finde' }, redes: { facebook: '2026-12-10', threads: '2026-12-10' } }]);
    escribir('content/analytics/latest.json', { social: { range: 'últimos 28 días, hasta ayer', rows: [fila({ network: 'threads', content: '2026-12-10-3' })] } });
    const r = medirPorPieza({ root });
    expect(r.rango).toBe('últimos 28 días, hasta ayer');
    expect(r.piezas[0]).toMatchObject({ piezas: ['2026-12-10-3'], personas: 1, exactas: 1 });
  });
});

describe('texto final y link final por red (11/12/2026)', () => {
  it('conTextoFinal guarda el texto y el link, y nunca rompe', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { conTextoFinal, primerLink } = await import('../../scripts/social/texto-final.mjs');
    const r = conTextoFinal({ id: '1', at: 'x' }, 'Los parques de Palermo: https://www.chehagamos.com/barrios/palermo.', null);
    expect(r.texto_final).toContain('Palermo');
    expect(r.link_final).toBe('https://www.chehagamos.com/barrios/palermo');
    expect(primerLink('sin link')).toBeNull();
    expect(conTextoFinal({ id: '1' }, '')).toEqual({ id: '1' });
    expect(conTextoFinal(null, 'x')).toBeNull();
    expect(conTextoFinal({ id: '1' }, 'texto sin link').link_final).toBeNull();
  });

  it('la visita se ata al link_final y el informe cuenta por destino', async () => {
    // @ts-expect-error módulo JS de scripts sin tipos
    const { tipoDestino } = await import('../../scripts/social/por-pieza.mjs');
    const piezas = [{ stem: '2026-12-10-3', ruta: '/lugares/quinquela', rutas: { facebook: '/barrios/la-boca' }, redes: { facebook: '2026-12-10' } }];
    const a = atribuir([fila({ landingPage: '/barrios/la-boca', sessionsAR: 3 }), fila({ landingPage: '/lugares/quinquela', sessionsAR: 2 })], piezas);
    expect(a.piezas[0].piezas).toEqual(['2026-12-10-3']);
    expect(a.piezas[0].ruta).toBe('/barrios/la-boca');
    expect(a.total.atribuidas).toBe(3);
    expect(a.porDestino['/barrios/…'].personas).toBe(3);
    expect(renglones(a).join('\n')).toContain('Por destino: /barrios/… 3 personas');
    expect(tipoDestino('/lugares/tipo/parques')).toBe('/lugares/tipo/…');
    expect(tipoDestino('/lugares/quinquela')).toBe('ficha de un lugar');
  });
});
