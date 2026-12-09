// Planes repetidos (dueño, 09/12/2026; auditoría CUR-02): de dos copias de un mismo plan se ve una sola, la que dura
// más. La otra no tiene ficha, así que su link redirige con 301 a la que se ve (functions/_middleware.ts) y las redes la
// tratan como ausente (scripts/social/threads.mjs, leerAgenda). Lo mismo con un id viejo del mismo plan
// (content/curaduria/alias-agenda.json; dueño: "que redirijan en vez de dar 404"). Todo sale de `agendaConPagina`.
import { describe, expect, it } from 'vitest';
import aliasAgenda from '../../content/curaduria/alias-agenda.json';
import { copiaVisible } from '../../functions/_middleware';
import { AGENDA_REDIRECCIONES, AGENDA_REDIRECCIONES_PATH, CURRENT_EVENTS } from '../entry-server';
import { AGENDA_CRUDA } from './agendaData';
import { agendaConPagina, ID_AGENDA, todayInBuenosAires, type AgendaEvent } from './importer';

const evento = (id: string, extra: Partial<AgendaEvent> = {}): AgendaEvent => ({
  id,
  title: 'Viva Frida',
  description: 'Muestra inmersiva sobre Frida Kahlo.',
  category: 'Exposición',
  venue: 'MALBA',
  address: 'Av. Figueroa Alcorta 3415',
  barrio: 'Palermo',
  lat: null,
  lng: null,
  free: null,
  start: '2026-12-07',
  end: '2026-12-13',
  schedule: 'Jueves a lunes de 12 a 20 h',
  sourceUrl: 'https://www.malba.org.ar/',
  sourceName: 'MALBA',
  sourceLicense: 'Datos públicos de la fuente',
  fetchedAt: '2026-12-08',
  ...extra,
});
const HOY = '2026-12-09';
// La copia semanal de una fuente abierta y la curada que dura hasta marzo: se ve la curada.
const semanal = evento('tba-frida', { sourceName: 'Turismo BA' });
const larga = evento('cur-viva-frida', { end: '2027-03-15' });

describe('copia oculta de un plan repetido', () => {
  it('no tiene ficha y su link va a la copia que se ve, en cualquier orden', () => {
    for (const [abiertos, curados] of [[[semanal], [larga]], [[larga], [semanal]]] as const) {
      const { eventos, redirecciones } = agendaConPagina(abiertos, curados, HOY);
      expect(eventos.map((e) => e.id)).toEqual(['cur-viva-frida']);
      expect(redirecciones).toEqual({ 'tba-frida': 'cur-viva-frida' });
    }
  });

  it('una cadena de copias va directo a la que se ve, sin saltos', () => {
    const media = evento('pl-frida', { sourceName: 'Palacio Libertad', start: '2026-12-10', end: '2027-01-10' });
    const ultima = evento('cur-frida-2027', { start: '2027-01-05', end: '2027-03-15' });
    const { eventos, redirecciones } = agendaConPagina([semanal], [media, ultima], HOY);
    expect(eventos.map((e) => e.id)).toEqual(['cur-frida-2027']);
    expect(redirecciones).toEqual({ 'tba-frida': 'cur-frida-2027', 'pl-frida': 'cur-frida-2027' });
  });

  it('nunca a sí misma ni a una copia sin ficha (más allá de los 90 días)', () => {
    // Dos lecturas con el mismo id: una sola ficha, ninguna redirección.
    expect(agendaConPagina([semanal], [{ ...semanal, fetchedAt: '2026-12-09' }], HOY).redirecciones).toEqual({});
    // La que se ve arranca en más de 90 días: el sitio todavía no le hace ficha, así que la otra no redirige.
    const lejana = evento('cur-frida-lejos', { start: '2027-04-01', end: '2027-06-30' });
    const corta = evento('tba-frida-lejos', { start: '2027-04-01', end: '2027-04-05', sourceName: 'Turismo BA' });
    const { eventos, redirecciones } = agendaConPagina([corta], [lejana], HOY);
    expect(eventos).toEqual([]);
    expect(redirecciones).toEqual({});
  });

  it('lo terminado y lo inválido no cuentan: no tapan ni redirigen', () => {
    const vencida = evento('tba-frida-vieja', { start: '2026-11-30', end: '2026-12-06', sourceName: 'Turismo BA' });
    const invalida = { ...evento('cur-frida-rota', { end: '2027-06-30' }), sourceUrl: 'javascript:alert(1)' };
    const { eventos, redirecciones } = agendaConPagina([vencida, semanal], [invalida], HOY);
    expect(eventos.map((e) => e.id)).toEqual(['tba-frida']);
    expect(redirecciones).toEqual({});
  });
});

describe('ids viejos del mismo plan (alias)', () => {
  const alias = (destino: string) => ({ destino, desde: '2026-12-09', motivo: 'prueba' });

  it('van a la ficha que se ve, también en cadena (alias → alias → copia oculta), siempre directo', () => {
    const { redirecciones } = agendaConPagina([semanal], [larga], HOY, {
      'cur-frida-2025': alias('cur-viva-frida'),
      'cur-frida-vieja': alias('cur-frida-2025'),
      'cur-frida-semanal': alias('tba-frida'),
    });
    expect(redirecciones).toEqual({
      'tba-frida': 'cur-viva-frida',
      'cur-frida-2025': 'cur-viva-frida',
      'cur-frida-vieja': 'cur-viva-frida',
      'cur-frida-semanal': 'cur-viva-frida',
    });
  });

  it('si la cadena no llega a una ficha (el plan terminó, o hay un ciclo), queda el 404', () => {
    const { redirecciones } = agendaConPagina([], [larga], HOY, {
      'cur-terminado': alias('cur-ya-no-esta'),
      'cur-ida': alias('cur-vuelta'),
      'cur-vuelta': alias('cur-ida'),
    });
    expect(redirecciones).toEqual({});
  });

  it('un id con ficha propia nunca redirige, y la copia oculta de hoy le gana a un alias del mismo id', () => {
    const otro = evento('cur-otro-plan', { title: 'Otro plan' });
    const { redirecciones } = agendaConPagina([semanal], [larga, otro], HOY, {
      'cur-viva-frida': alias('cur-otro-plan'),
      'tba-frida': alias('cur-otro-plan'),
    });
    expect(redirecciones).toEqual({ 'tba-frida': 'cur-viva-frida' });
  });

  it('ignora lo mal formado: ids fuera del patrón, sin destino, a sí mismos o listas que no son un objeto', () => {
    const malos: unknown = JSON.parse(
      '{"__proto__": {"destino": "cur-viva-frida"}, "TBA-FRIDA": {"destino": "cur-viva-frida"}, "cur-mayus": {"destino": "CUR-VIVA-FRIDA"}, "cur-afuera": {"destino": "//evil.example"}, "cur-mismo": {"destino": "cur-mismo"}, "cur-sin-destino": {"motivo": "x"}, "cur-texto": "cur-viva-frida", "cur-nulo": null}',
    );
    for (const lista of [malos, null, [], 'cur-viva-frida', 42, undefined]) {
      expect(agendaConPagina([], [larga], HOY, lista).redirecciones).toEqual({});
    }
  });
});

describe('el build publica lo mismo que cuentan las redes', () => {
  it('agendaConPagina con los datos reales da exactamente las fichas que genera el sitio (CURRENT_EVENTS)', () => {
    const { eventos, redirecciones } = agendaConPagina(AGENDA_CRUDA.raw, AGENDA_CRUDA.curated, todayInBuenosAires(), aliasAgenda);
    expect(eventos.map((e) => e.id).sort()).toEqual(CURRENT_EVENTS.map((e) => e.id).sort());
    expect(redirecciones).toEqual(AGENDA_REDIRECCIONES);
  });

  it('la lista de alias está bien formada: ids con el patrón, destino distinto, fecha y motivo', () => {
    for (const [viejo, a] of Object.entries(aliasAgenda as Record<string, { destino: string; desde: string; motivo: string }>)) {
      expect(viejo).toMatch(ID_AGENDA);
      expect(a.destino).toMatch(ID_AGENDA);
      expect(a.destino, viejo).not.toBe(viejo);
      expect(a.desde, viejo).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.motivo.length, viejo).toBeGreaterThan(0);
    }
  });

  it('cada redirección sale de un id sin ficha, va a una ficha que existe y el middleware la acepta', () => {
    const fichas = new Set(CURRENT_EVENTS.map((e) => e.id));
    for (const [oculta, visible] of Object.entries(AGENDA_REDIRECCIONES)) {
      expect(fichas.has(oculta), oculta).toBe(false);
      expect(fichas.has(visible), visible).toBe(true);
      expect(copiaVisible(`https://www.chehagamos.com/agenda/${oculta}?utm_source=instagram`, AGENDA_REDIRECCIONES)).toBe(
        `https://www.chehagamos.com/agenda/${visible}?utm_source=instagram`,
      );
    }
    expect(AGENDA_REDIRECCIONES_PATH).toBe('/api/agenda-redirecciones.json');
  });
});
