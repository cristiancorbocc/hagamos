// Ids viejos de la agenda (dueño, 09/12/2026: "que redirijan en vez de dar 404"): lo que suma el robot de las 03:30
// (aliasDelDia en qualityGate.ts) y cómo guarda la lista y la foto de cada corrida en content/curaduria/.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { agendaConPagina, ID_AGENDA, type AgendaEvent } from './importer';
import { aliasDeArchivo, aliasDelDia, fichasDe, fichasDeArchivo, textoAlias, textoFichas } from './qualityGate';

const evento = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: 'Jazz en la terraza',
  description: 'Ciclo de jazz al aire libre.',
  category: 'Música',
  venue: 'Usina del Arte',
  address: 'Agustín R. Caffarena 1',
  barrio: 'La Boca',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-05',
  end: '2026-12-13',
  schedule: 'Todos los días a las 21 h',
  sourceUrl: 'https://turismo.buenosaires.gob.ar/es/article/que-hacer-esta-semana',
  sourceName: 'Turismo BA',
  sourceLicense: 'CC BY 2.5 AR',
  fetchedAt: '2026-12-09',
  ...extra,
});
const HOY = '2026-12-10';
// Ayer la fuente publicaba el ciclo con un id; hoy cambió un detalle del horario y con él el id.
const deAyer = evento('tba-jazz-ayer', { end: '2026-12-12' });
const deHoy = evento('tba-jazz-hoy', { fetchedAt: '2026-12-10' });
const COPIA = 'copia repetida: se ve la que dura más';

describe('alias que suma el robot', () => {
  it('el mismo plan con otro id: el id de ayer va al de hoy, y el sitio lo redirige', () => {
    const hoy = agendaConPagina([deHoy], [], HOY);
    const { alias, nuevos } = aliasDelDia({}, fichasDe([deAyer]), hoy, HOY);
    expect(nuevos).toEqual([{ viejo: 'tba-jazz-ayer', destino: 'tba-jazz-hoy', desde: HOY, motivo: 'el mismo plan sigue como tba-jazz-hoy' }]);
    expect(agendaConPagina([deHoy], [], HOY, alias).redirecciones).toEqual({ 'tba-jazz-ayer': 'tba-jazz-hoy' });
  });

  it('la copia oculta de hoy queda anotada, así su link sigue andando cuando salga de los datos', () => {
    const curada = evento('cur-jazz', { end: '2027-01-31', sourceName: 'Usina del Arte' });
    const hoy = agendaConPagina([deHoy], [curada], HOY);
    const { alias, nuevos } = aliasDelDia({}, {}, hoy, HOY);
    expect(nuevos.map(({ viejo, destino, motivo }) => [viejo, destino, motivo])).toEqual([['tba-jazz-hoy', 'cur-jazz', COPIA]]);
    // Mañana la copia semanal ya no está en los datos: el alias la sigue llevando a la curada.
    expect(agendaConPagina([], [curada], HOY, alias).redirecciones).toEqual({ 'tba-jazz-hoy': 'cur-jazz' });
  });

  it('correr dos veces no suma nada nuevo; si la copia que se ve cambia, el alias se actualiza', () => {
    const curada = evento('cur-jazz', { end: '2027-01-31', sourceName: 'Usina del Arte' });
    const primera = aliasDelDia({}, fichasDe([deAyer]), agendaConPagina([deHoy], [curada], HOY), HOY);
    expect(primera.nuevos).toHaveLength(2);
    expect(aliasDelDia(primera.alias, fichasDe([deAyer]), agendaConPagina([deHoy], [curada], HOY), HOY).nuevos).toEqual([]);
    const masLarga = evento('cur-jazz-2027', { end: '2027-03-31', sourceName: 'Usina del Arte' });
    const despues = aliasDelDia(primera.alias, {}, agendaConPagina([deHoy], [curada, masLarga], '2026-12-11'), '2026-12-11');
    expect(despues.alias['tba-jazz-hoy']).toEqual({ destino: 'cur-jazz-2027', desde: '2026-12-11', motivo: COPIA });
  });

  it('lo que terminó, lo que sigue con su id y otro plan con el mismo nombre no suman alias', () => {
    const terminada = evento('cur-jazz-noviembre', { start: '2026-11-01', end: '2026-11-30' });
    const marzo = evento('cur-jazz-marzo', { start: '2027-03-01', end: '2027-03-08' });
    const hoy = agendaConPagina([deHoy], [], HOY);
    expect(aliasDelDia({}, fichasDe([terminada, marzo, deHoy]), hoy, HOY).nuevos).toEqual([]);
  });

  it('un alias que ya estaba (por ejemplo, puesto a mano) se respeta', () => {
    const aMano = { 'tba-jazz-ayer': { destino: 'cur-jazz-otro', desde: '2026-12-09', motivo: 'a mano' } };
    const { alias, nuevos } = aliasDelDia(aMano, fichasDe([deAyer]), agendaConPagina([deHoy], [], HOY), HOY);
    expect(nuevos).toEqual([]);
    expect(alias).toEqual(aMano);
  });
});

describe('archivos de content/curaduria/', () => {
  it('la lista y la foto vuelven iguales al leerlas, una entrada por línea y ordenadas por id', () => {
    const alias = {
      'tba-b': { destino: 'cur-b', desde: '2026-12-10', motivo: 'copia repetida' },
      'tba-a': { destino: 'cur-a', desde: '2026-12-09', motivo: 'el mismo plan sigue como cur-a' },
    };
    const texto = textoAlias(alias);
    expect(JSON.parse(texto)).toEqual(alias);
    expect(texto.split('\n').filter((l) => l.includes('destino')).map((l) => l.trim().slice(1, 6))).toEqual(['tba-a', 'tba-b']);
    expect(textoAlias({})).toBe('{}\n');
    const fichas = fichasDe([deHoy, deAyer]);
    expect(JSON.parse(textoFichas(HOY, fichas))).toEqual({ fecha: HOY, fichas });
    expect(textoFichas(HOY, fichas).split('\n').filter((l) => l.includes('titulo'))).toHaveLength(2);
    expect(JSON.parse(textoFichas(HOY, {}))).toEqual({ fecha: HOY, fichas: {} });
  });

  it('al leer se queda con lo bien formado y no se cae con un archivo raro', () => {
    const lista: unknown = JSON.parse(
      '{"__proto__": {"destino": "cur-a"}, "TBA-X": {"destino": "cur-a"}, "tba-y": {"destino": "cur-a"}, "tba-z": {"motivo": "sin destino"}, "tba-w": "cur-a"}',
    );
    expect(aliasDeArchivo(lista)).toEqual({ 'tba-y': { destino: 'cur-a', desde: '', motivo: '' } });
    const foto: unknown = JSON.parse(
      '{"fecha": "2026-12-09", "fichas": {"__proto__": {"titulo": "x", "start": "2026-12-01", "end": "2026-12-02"}, "tba-ok": {"titulo": "Jazz", "start": "2026-12-01", "end": "2026-12-20"}, "tba-sin-titulo": {"start": "2026-12-01", "end": "2026-12-20"}}}',
    );
    expect(fichasDeArchivo(foto)).toEqual({ 'tba-ok': { titulo: 'Jazz', start: '2026-12-01', end: '2026-12-20' } });
    for (const raro of [undefined, null, [], 'x', { fichas: [] }, { fichas: null }]) {
      expect(aliasDeArchivo(raro)).toEqual({});
      expect(fichasDeArchivo(raro)).toEqual({});
    }
  });

  it('la foto guardada se puede leer entera: fecha y fichas con id, título y fechas', () => {
    const archivo = 'content/curaduria/fichas-agenda.json';
    if (!existsSync(archivo)) return;
    const json = JSON.parse(readFileSync(archivo, 'utf8')) as { fecha: string; fichas: Record<string, unknown> };
    expect(json.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Object.keys(fichasDeArchivo(json))).toEqual(Object.keys(json.fichas));
    for (const id of Object.keys(json.fichas)) expect(id).toMatch(ID_AGENDA);
  });
});
