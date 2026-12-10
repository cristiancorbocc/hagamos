// Tope de subidas del canal de YouTube en amarillo (dueño, 09/12/2026: "Sí, en amarillo"). El tope se libera solo y la
// pieza se reintenta en cada corrida dentro de sus 6 h: es un aviso, no una falla. Lo único que sale en rojo es una
// pieza que se quedó sin YouTube (salió en otra red y se le venció la ventana sin subir), una sola vez.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { anotacionGithub, esTopeDelCanal, sinYoutube } from '../../scripts/social/publish.mjs';

const versus = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
const pieza = { ...versus, date: '2026-12-09', publishAt: '17:30' };
const enInstagram = { instagram: { id: '18456196903122423', at: '2026-12-09T20:30:08.875Z' } };
const ahora = (date: string, time: string) => ({ date, time });

describe('YouTube: el tope del canal es un aviso, no una falla', () => {
  it('reconoce el mensaje del tope del canal (09/12/2026, 17:28 a 20:28)', () => {
    expect(esTopeDelCanal('YouTube no aceptó el pedido de subida: The user has exceeded the number of videos they may upload.')).toBe(true);
    expect(esTopeDelCanal('uploadLimitExceeded')).toBe(true);
    expect(esTopeDelCanal('Invalid Credentials')).toBe(false);
  });

  it('el aviso sale como anotación amarilla de una sola línea', () => {
    const linea = anotacionGithub('warning', 'Aviso del turno', 'YouTube (2026-12-09-2): tope\nYouTube (2026-12-09-7): tope');
    expect(linea.startsWith('::warning title=Aviso del turno::')).toBe(true);
    expect(linea).not.toContain('\n');
  });
});

describe('YouTube: rojo solo si la pieza se quedó sin YouTube', () => {
  it('dentro de su ventana (6 h desde su horario) no es falla: se reintenta', () => {
    expect(sinYoutube(pieza, enInstagram, ahora('2026-12-09', '20:28'))).toBeNull();
    expect(sinYoutube(pieza, enInstagram, ahora('2026-12-09', '23:30'))).toBeNull();
  });

  it('vencida la ventana sin subir, y con la pieza afuera en otra red: se quedó sin YouTube', () => {
    expect(sinYoutube(pieza, enInstagram, ahora('2026-12-09', '23:31'))).toMatch(/se quedó sin YouTube/);
    // Las de la noche vencen después de la última corrida: las marca la primera corrida del día siguiente.
    expect(sinYoutube({ ...pieza, publishAt: '22:00' }, enInstagram, ahora('2026-12-10', '07:57'))).toMatch(/desde las 22:00/);
  });

  it('se anota una sola vez y nunca pisa lo que ya está: subida u omitida', () => {
    const tarde = ahora('2026-12-10', '07:57');
    expect(sinYoutube(pieza, { ...enInstagram, youtube: { id: 'XoImPdG7Ysk' } }, tarde)).toBeNull();
    expect(sinYoutube(pieza, { ...enInstagram, youtube: { omitido: 'se quedó sin YouTube', at: '2026-12-10T10:57:00Z' } }, tarde)).toBeNull();
  });

  it('no es "sin YouTube" si la pieza no salió en ninguna red o no iba a YouTube', () => {
    const tarde = ahora('2026-12-10', '07:57');
    expect(sinYoutube(pieza, {}, tarde)).toBeNull();
    expect(sinYoutube(pieza, { instagram: { omitido: '4 h: el evento ya empezó' } }, tarde)).toBeNull();
    expect(sinYoutube({ ...pieza, youtube: { skip: true } }, enInstagram, tarde)).toBeNull();
  });
});
