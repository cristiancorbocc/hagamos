// Control previo de los moldes y corrida que pasa a la cola lo recién armado (27/12/2026). Los casos son los que frenaron
// al robot el 29/12: antes se sabía después de armar; ahora, antes de subir.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { paraPasar } from '../../scripts/social/moldes-seguir.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { duracionProbable, revisarPieza, versionesSinVideo } from '../../scripts/social/revisar-piezas.mjs';

const o = { cola: false, eventos: [] };
const porPartes = (extra = {}) => ({
  stem: '2026-01-01-3', tipo: 'segmentos', componente: 'duelo', rate: '+18%', fotos: { a1: {} }, drop: '@b',
  segmentos: [{ k: 'a', texto: '¿El Boliche o el Imperio?' }, { k: 'b', texto: 'La proyectó en 1903 un ingeniero.' }, { k: 'cierre', texto: 'chehagamos punto com' }],
  corte: { t: '@a:Imperio', planos: [{ src: '@foto:a1', credito: '@credito:a1' }], desde: '@desde', n: '@b:1903+0.2', fin: '@a.fin' },
  ...extra,
});
const gratis = (gancho: string, extra = {}) => ({
  stem: '2026-01-01-6', componente: 'gratis', rate: '+18%', cierre: 'chehagamos punto com', fotos: { f1: {} },
  gancho: { en: ['tres', 'paseos'], enSello: 'entrada' },
  anclas: { dias: ['viernes', 'sábado', 'domingo'], tres: 'Los', gratis: 'gratis', guarda: 'Guardalo' },
  dias: ['Devoto', 'Lanín', 'Urquiza'].map((c) => ({ claves: [c], planos: [{ foto: 'f1' }] })),
  segmentos: [gancho, 'El viernes caminá por Devoto.', 'El sábado mirá el Pasaje Lanín.', 'Y el domingo recorré Urquiza.', 'Los tres son gratis.', 'Guardalo y contanos.'].map((texto, i) => ({ k: `s${i}`, texto })),
  ...extra,
});

describe('Control previo de los moldes', () => {
  it('una pieza bien escrita pasa', () => {
    expect(revisarPieza(porPartes(), o)).toEqual({ frena: [], justo: [] });
    expect(revisarPieza(gratis('¿Querés tres paseos sin pagar entrada?'), o)).toEqual({ frena: [], justo: [] });
  });
  it('frena un cartel que espera una palabra que la voz no dice, en cada versión', () => {
    expect(revisarPieza(porPartes({ drop: '@b:dos' }), o).frena.join()).toContain('espera «dos» en la parte «b»');
    const conTiktok = porPartes({ cortes: { tiktok: { segmentos: [{ k: 'a', texto: '¿Cuál elegís?' }] } } });
    expect(revisarPieza(conTiktok, o).frena).toEqual([expect.stringMatching(/^tiktok: un cartel espera «Imperio»/)]);
    expect(revisarPieza(conTiktok, { ...o, versiones: ['principal'] }).frena).toEqual([]);
  });
  it('frena una toma con una foto que no está cargada', () => {
    expect(revisarPieza(porPartes({ corte: { src: '@foto:c2' } }), o).frena.join()).toContain('la foto «c2»');
    expect(revisarPieza(gratis('¿Tres paseos sin entrada?', { fotos: {} }), o).frena.join()).toContain('la foto «f1»');
  });
  it('frena «Gratis y bueno» si el gancho nombra los días, también con el video ya armado (el robot no lo ve)', () => {
    const p = gratis('¿Tres paseos sin entrada, del viernes al domingo?');
    expect(revisarPieza(p, o).frena.join()).toContain('antes de tiempo');
    expect(revisarPieza(p, { ...o, versiones: [] }).frena).toHaveLength(1);
  });
  it('frena lo que se pasa del tope y avisa lo que queda justo', () => {
    const largo = (n: number) => porPartes({ segmentos: [{ k: 'a', texto: `Imperio ${'palabra '.repeat(n)}` }, { k: 'b', texto: '1903' }, { k: 'cierre', texto: 'chehagamos punto com' }] });
    const n = Array.from({ length: 300 }, (_, i) => i).find((i) => duracionProbable(largo(i)) > 44.2)!;
    expect(revisarPieza(largo(n), o)).toEqual({ frena: [], justo: [expect.stringContaining('muy cerca del tope de 45 s')] });
    expect(revisarPieza(largo(n + 10), o).frena.join()).toContain('el tope es 45 s');
  });
  it('sabe qué versiones faltan armar (un vale cuenta como video)', () => {
    const hay = (f: string) => f === 'remotion/moldes/auto/salida/x.mp4.nube.json';
    expect(versionesSinVideo('x', { cortes: { tiktok: {}, youtube: {} } }, hay)).toEqual(['tiktok', 'youtube']);
  });
  it('lo corre la rutina antes de subir y al cerrar', () => {
    expect(readFileSync('scripts/social/plan-dia.mjs', 'utf8')).toContain("import('./revisar-piezas.mjs')");
    expect(readFileSync('scripts/social/cobertura.mjs', 'utf8')).toMatch(/\(falta\.length \|\| moldes\.length\) && process\.argv\.includes\('--estricto'\)/);
  });
});

describe('Lo recién armado pasa solo a la cola', () => {
  const S = 'remotion/moldes/auto/salida', Q = 'content/social/cola';
  it('pide otra corrida solo si algo que faltaba ya está armado y todavía no pasó', () => {
    const arbol = [`${S}/a.mp4.nube.json`, `${S}/a.tiktok.mp4.nube.json`, `${Q}/a.json`, 'public/redes/v/a.mp4.nube.json'];
    expect(paraPasar(['a', 'a.tiktok', 'a.youtube'], arbol)).toEqual(['a.tiktok']);
    expect(paraPasar([], arbol)).toEqual([]);
  });
  it('no insiste con lo que falló, ni sin pieza en la cola, ni con un corte sin su principal', () => {
    expect(paraPasar(['a'], [`${Q}/a.json`])).toEqual([]);
    expect(paraPasar(['a'], [`${S}/a.mp4.nube.json`])).toEqual([]);
    expect(paraPasar(['a.tiktok'], [`${S}/a.tiktok.mp4.nube.json`, `${Q}/a.json`])).toEqual([]);
    expect(paraPasar(['reserva-b'], [`${S}/reserva-b.mp4`, 'content/social/reserva/b.json'])).toEqual(['reserva-b']);
  });
  it('solo desde main, mirando main como quedó, y sin tocar nada más que pedir la corrida', () => {
    const yml = readFileSync('.github/workflows/moldes-auto.yml', 'utf8');
    const job = yml.slice(yml.indexOf('\n  seguir:'));
    expect(job).toMatch(/if: .*!cancelled\(\).*github\.ref == 'refs\/heads\/main'.*needs\.armar\.result != 'skipped'/);
    expect(job).toContain('ref: main');
    expect(job).toContain('contents: read');
    expect(job).toMatch(/if: steps\.seguir\.outputs\.seguir == 'si'/);
  });
});
