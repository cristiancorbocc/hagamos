// Lector de LINDA (dueño, 25/12/2026: «Robot diario de LINDA»), con fichas reales del 25/12/2026 recortadas.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sinBajas } from './agendasPropias';
import { inWindow, validateEvent, type AgendaEvent } from './importer';
import { direccionLinda, horarioLinda, importLinda, LINDA_FICHA, soloLoQueFalta, tituloLinda, yaCubierto } from './linda';

const JSON_LINDA = readFileSync(join(process.cwd(), 'src/events/fixtures/linda.json'), 'utf8');
const HOY = '2026-12-25';
const { events, report } = importLinda(JSON_LINDA, HOY);
const de = (slug: string) => events.find((e) => e.sourceUrl === `${LINDA_FICHA}${slug}`)!;
const plan = (o: Partial<AgendaEvent>): AgendaEvent => ({ ...de('rush'), id: 'cur-x', sourceUrl: 'https://ejemplo.com.ar/x', ...o });

describe('LINDA: lectura', () => {
  it('todo lo que entra es válido, con id propio, link a la ficha y licencia; nunca un precio', () => {
    expect(events.length).toBeGreaterThan(8);
    expect(new Set(events.map((e) => e.id)).size).toBe(events.length);
    for (const e of events) {
      expect(validateEvent(e), e.title).toEqual([]);
      expect(e.id).toMatch(/^linda-[a-z0-9]{1,8}$/);
      expect(e.sourceLicense).toBe('CC BY 2.5 AR');
      expect(`${e.description} ${e.schedule}`, e.title).not.toMatch(/\$\s?\d/);
    }
  });

  it('una muestra: título limpio, cierre real, y un martes feriado suelto no es «todos los días»', () => {
    expect(de('naturaleza-arquitecta-en-el-museo-moderno')).toMatchObject({
      title: 'Naturaleza arquitecta', category: 'Exposición', venue: 'Museo Moderno', address: 'Av. San Juan 350', barrio: 'San Telmo',
      end: '2027-02-28', weekdays: [0, 1, 3, 4, 5, 6], free: null, pago: true,
    });
    const vestir = de('vestir-mundos-en-el-moderno');
    expect(vestir.end).toBe('2027-03-31');
    expect(vestir.weekdays).not.toContain(2);
  });

  it('la hora en UTC pasa a la de Buenos Aires, también cuando cambia el día', () => {
    expect(de('rush')).toMatchObject({ start: '2027-01-15', end: '2027-01-15', schedule: 'Viernes 15 de enero, 21 h.' });
  });

  it('si el texto dice que abre después, manda el texto (Kuitca: 8 de mayo, no enero) y queda fuera de los 90 días', () => {
    const kuitca = de('guillermo-kuitca-un-dibujo-de-mi-dibujos-y-obra-grafica-1972-2027');
    expect(kuitca.start).toBe('2027-05-08');
    expect(inWindow(kuitca, HOY)).toBe(false);
  });

  it('gratis solo si nada lo contradice: ni la tarifa del texto ni la que publica el mismo museo en otra ficha', () => {
    expect(de('premio-alfredo-bigatti-de-escultura-saap-2026')).toMatchObject({ free: null, pago: true });
    expect(de('materia-huellas-tiempo-en-el-museo-perlotti').free).toBeNull();
    expect(de('movimiento-invencion-tiempo-de-jugar-0').free).toBe(true);
  });

  it('tres mercados con el mismo nombre son tres planes, y los días que ya pasaron no se muestran', () => {
    const mercados = events.filter((e) => e.title.startsWith('Mercados Navideños'));
    expect(new Set(mercados.map((e) => e.title)).size).toBe(3);
    for (const m of mercados) expect(m.days).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30']);
  });

  it('lo que no entra dice por qué', () => {
    const motivo = (t: RegExp) => report.rejected.find((r) => t.test(r.title))?.reason;
    expect(motivo(/Jugueter/)).toBe('sin lugar');
    expect(motivo(/BOM/)).toMatch(/agotado/);
    expect(report.accepted + report.rejected.length).toBe(report.totalInSource);
  });

  it('si cambia el formato, falla en vez de vaciar la agenda', () => {
    expect(() => importLinda('{"error":"x"}', HOY)).toThrow(/cambió el formato/);
    expect(() => importLinda('<html>', HOY)).toThrow();
  });
});

describe('LINDA: textos', () => {
  it('títulos y direcciones', () => {
    expect(tituloLinda('Génesis | Casa de la Cultura', 'Casa de la Cultura')).toBe('Génesis');
    expect(tituloLinda('U2 | The Greatest Show on Earth', 'Estadio River Plate')).toBe('U2: The Greatest Show on Earth');
    expect(direccionLinda('FIGUEROA ALCORTA, PRES. AV. 3415')).toBe('Av. Pres. Figueroa Alcorta 3415');
    expect(direccionLinda('HUMBOLDT 450')).toBe('Humboldt 450');
    expect(direccionLinda('Av. San Juan 350, C1147AAO Cdad. Autónoma de Buenos Aires')).toBe('Av. San Juan 350');
  });

  it('horarios: fecha suelta, varias, y sin hora cuando no coincide o es 00:00', () => {
    expect(horarioLinda(new Map([['2027-01-29', ['20:00']], ['2027-02-05', ['20:00']]]), 'Cine')).toBe('Viernes 29 de enero y viernes 5 de febrero, 20 h.');
    expect(horarioLinda(new Map([['2027-01-29', ['19:00', '21:00']]]), 'Música')).toBe('Viernes 29 de enero, 19 y 21 h.');
    expect(horarioLinda(new Map([['2027-01-29', ['00:00']]]), 'Música')).toMatch(/Hora a confirmar/);
    expect(de('visitas-guiadas-al-museo-casa-carlos-gardel').schedule).toMatch(/^Lunes a las 12 h; miércoles y viernes a las 12 y 14 h/);
  });
});

describe('LINDA: suma solo lo que falta', () => {
  it('títulos cortos en la misma sala y fecha son el mismo show', () => {
    expect(yaCubierto(de('rush'), plan({ title: 'Rush: Fifty Something', lat: null, lng: null }))).toBe(true);
    expect(yaCubierto(de('rush'), plan({ title: 'Rush: Fifty Something', venue: 'Teatro Ópera', lat: null, lng: null }))).toBe(false);
    expect(yaCubierto(de('rush'), plan({ title: 'Reik' }))).toBe(false);
  });

  it('la misma ficha cargada por un curador lo cubre; una copia semanal que termina antes, no', () => {
    const muestra = de('naturaleza-arquitecta-en-el-museo-moderno');
    expect(yaCubierto(muestra, { ...muestra, id: 'cur-x', title: 'Otro título' })).toBe(true);
    expect(yaCubierto(muestra, { ...muestra, id: 'tba-x', sourceUrl: 'https://ejemplo.com.ar', end: '2026-12-27' })).toBe(false);
  });

  it('una charla de un día no tapa a la muestra, y la muestra no tapa a la charla', () => {
    const muestra = de('naturaleza-arquitecta-en-el-museo-moderno');
    const charla = { ...muestra, id: 'cur-c', sourceUrl: 'https://ejemplo.com.ar/c', title: 'Recorrido por Naturaleza arquitecta', start: '2027-02-27', end: '2027-02-27' };
    expect(yaCubierto(muestra, charla)).toBe(false);
    expect(yaCubierto(charla, muestra)).toBe(false);
  });

  it('el mismo taller con otro título, mismo día y lugar, no se duplica', () => {
    const taller = de('movimiento-invencion-tiempo-de-jugar-0');
    expect(yaCubierto(taller, { ...taller, id: 'cur-t', sourceUrl: 'https://ejemplo.com.ar/t', title: 'Tiempo de jugar: taller de collage en el Museo Moderno' })).toBe(true);
  });

  it('saca lo ajeno, no se compara consigo misma y conserva la primera fecha leída', () => {
    const muestra = de('vestir-mundos-en-el-moderno');
    const ayer = { ...muestra, start: '2026-12-01' };
    const r = soloLoQueFalta([muestra, de('rush')], [ayer], [ayer, plan({ title: 'Rush: Fifty Something' })]);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ title: 'Vestir mundos', start: '2026-12-01' });
  });

  it('lo que LINDA deja de publicar sale; con una lectura a medias no se saca nada', () => {
    const vigentes = events.filter((e) => inWindow(e, HOY));
    expect(sinBajas(vigentes, vigentes.slice(1), 'linda', HOY)).toHaveLength(vigentes.length - 1);
    expect(sinBajas(vigentes, vigentes.slice(0, 1), 'linda', HOY)).toHaveLength(vigentes.length);
  });
});
