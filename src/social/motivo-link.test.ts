// Prueba P4 (N3 del tablero): cada pieza lleva un motivo concreto para entrar y la página exacta de lo que promete.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { aplicar, aplicarInstagram, conMotivo, destinoDe, motivoDe } from '../../scripts/social/motivo-link.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { fbText } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { threadsText } from '../../scripts/social/threads.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { youtubeText } from '../../scripts/social/captions.mjs';
import { matchRoute } from '../router';

const SITE = 'https://www.chehagamos.com';
const palermo = {
  link: `${SITE}/lugares/jardin-japones`,
  barrio: 'Palermo',
  instagram: { format: 'reel', caption: 'Un sábado en Palermo: Jardín Japonés, Rosedal y MALBA.\n\nMás en chehagamos.com (link en la bio).' },
  facebook: { text: `Un sábado en Palermo: Jardín Japonés, Rosedal y MALBA. Más: ${SITE}/lugares/jardin-japones` },
  youtube: { description: `Tres paradas de Palermo: Jardín Japonés, Rosedal y MALBA. Más: ${SITE}/lugares/jardin-japones` },
  slides: [],
};

describe('motivo para entrar al sitio', () => {
  it('una pieza de barrio con 2 o más lugares va a la página del barrio, no a la ficha del primero', () => {
    expect(destinoDe(palermo)).toBe(`${SITE}/barrios/palermo`);
    expect(motivoDe(palermo)).toBe('Los 3 lugares de Palermo, con mapa y cómo llegar:');
  });
  it('una pieza de un solo lugar o de lista queda en su página, con su motivo', () => {
    const uno = { link: `${SITE}/lugares/jardin-japones`, barrio: 'Palermo', instagram: { caption: 'Jardín Japonés, un paseo.' } };
    expect(destinoDe(uno)).toBe(uno.link);
    expect(motivoDe(uno)).toMatch(/cómo llegar/);
    const lista = { link: `${SITE}/lugares/tipo/pizzerias` };
    expect(destinoDe(lista)).toBe(lista.link);
    expect(motivoDe(lista)).toMatch(/lista completa/);
  });
  it('reemplaza "Más:" por el motivo y el link viejo por el exacto', () => {
    const t = aplicar(palermo.facebook.text, palermo);
    expect(t).toContain(`Los 3 lugares de Palermo, con mapa y cómo llegar: ${SITE}/barrios/palermo`);
    expect(t).not.toContain('Más:');
    expect(conMotivo('Texto sin cierre', 'Motivo:')).toBe('Texto sin cierre');
    expect(aplicarInstagram(palermo.instagram.caption, palermo)).toContain('cómo llegar: link en la bio.');
  });
  it('Facebook, YouTube y Threads llevan el motivo y el link corto de su red a la página exacta', () => {
    expect(fbText(palermo)).toContain(`cómo llegar: ${SITE}/fb/barrios/palermo`);
    expect(youtubeText(palermo).description).toContain(`cómo llegar: ${SITE}/yt/barrios/palermo`);
    expect(threadsText(palermo, { tarjeta: false })).toContain(`${SITE}/th/barrios/palermo`);
    expect(threadsText(palermo, { tarjeta: false }).length).toBeLessThanOrEqual(480);
  });
  it('ante un link raro o sin datos devuelve lo de siempre (nunca frena un turno)', () => {
    expect(destinoDe({ link: 'https://otro.com/x' })).toBe('https://otro.com/x');
    expect(motivoDe({})).toBeNull();
    expect(aplicar('hola', {})).toBe('hola');
  });
  it('todo destino de la cola de hoy en adelante es una página que el sitio resuelve', () => {
    const hoy = new Date().toISOString().slice(0, 10);
    const dir = 'content/social/cola';
    for (const f of readdirSync(dir).filter((x) => /-\d+\.json$/.test(x) && x >= hoy)) {
      const p = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
      const d = new URL(destinoDe(p)).pathname;
      expect(matchRoute(d)?.name, `${f} → ${d}`).not.toBe('notFound');
    }
  });
});
