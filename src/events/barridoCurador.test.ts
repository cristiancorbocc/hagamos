import { describe, expect, it } from 'vitest';
import catalogo from '../../content/fuentes-curaduria.json';
// @ts-expect-error módulo JS de scripts sin tipos
import { clasificar, esMuro, estadoBarrido, fuentesDelBarrido, resumenBarrido } from '../../scripts/lib/barrido.mjs';

describe('barrido del curador (29/12/2026)', () => {
  it('lee ticketeras y salas del catálogo que ningún robot importa', () => {
    const ids = fuentesDelBarrido(catalogo.fuentes).map((f: { id: string }) => f.id);
    expect(ids.length).toBeGreaterThan(25);
    expect(ids).toEqual(expect.arrayContaining(['teatro-el-extranjero', 'teatro-colon', 'plateanet']));
    for (const afuera of ['konex', 'livepass', 'passline', 'palacio-libertad', 'eventbrite']) expect(ids).not.toContain(afuera);
  });

  it('distingue un rechazo, una dirección que no existe y una caída', () => {
    expect(clasificar({ status: 403 })).toEqual({ estado: 'rechaza', motivo: 'respondió 403' });
    expect(clasificar({ error: 'robots.txt no deja leerla' }).estado).toBe('rechaza');
    expect(clasificar({ status: 200, texto: 'Please wait while your request is being verified...' }).estado).toBe('rechaza');
    expect(clasificar({ error: 'getaddrinfo ENOTFOUND www.cck.gob.ar' }).estado).toBe('no-existe');
    expect(clasificar({ status: 404 }).estado).toBe('no-existe');
    expect(clasificar({ status: 503 }).estado).toBe('caida');
    expect(clasificar({ error: 'The operation was aborted due to timeout' }).estado).toBe('caida');
    expect(clasificar({ status: 200, texto: '' }).estado).toBe('vacia');
    expect(clasificar({ status: 200, texto: 'Sábado 2 de enero, 21 h' }).estado).toBe('vacia');
    expect(clasificar({ status: 200, texto: 'Sábado 2 de enero, 21 h. '.repeat(20) }).estado).toBe('abrio');
  });

  it('una cartelera larga que nombra un captcha no es un muro', () => {
    expect(esMuro(`${'Función sábado 21 h. '.repeat(300)} complete the captcha`)).toBe(false);
    expect(esMuro('Toc Toc, viernes 21 h. Este formulario está protegido por reCAPTCHA')).toBe(false);
  });

  it('con una sola página abierta la red anda: no se corta la corrida', () => {
    const r = resumenBarrido([{ id: 'proa', estado: 'abrio' }, { id: 'niceto', estado: 'rechaza' }, { id: 'gran-rex', estado: 'caida' }]);
    expect(r).toMatchObject({ abrieron: 1, total: 3, redAnda: true });
    expect(r.linea).toBe('barrido: 1 de 3 abrieron · rechaza robots: niceto · no respondió: gran-rex');
    expect(resumenBarrido([{ id: 'niceto', estado: 'rechaza' }]).redAnda).toBe(false);
  });

  it('el parte avisa si el curador no hizo el barrido de hoy', () => {
    expect(estadoBarrido(null, '2026-12-30')).toEqual({ estado: '🟢', nota: '' });
    expect(estadoBarrido({ fecha: '2026-12-30', abrieron: 30, total: 38 }, '2026-12-30').estado).toBe('🟢');
    expect(estadoBarrido({ fecha: '2026-12-29', abrieron: 30, total: 38 }, '2026-12-30')).toMatchObject({ estado: '🟡' });
    expect(estadoBarrido({ fecha: '2026-12-30', abrieron: 8, total: 38 }, '2026-12-30').nota).toContain('8 de 38');
  });
});
