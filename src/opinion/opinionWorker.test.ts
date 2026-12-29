import { describe, expect, it, vi } from 'vitest';
vi.mock('cloudflare:email', () => ({ EmailMessage: class {} }));
// @ts-expect-error módulo .mjs sin tipos
import * as worker from '../../infra/fichas/opinion.mjs';
// @ts-expect-error módulo .mjs sin tipos
import entrada from '../../infra/fichas/worker.mjs';

const base = { ruta: '/lugares/caminito', nota: '4', comentario: 'Muy lindo', web: '', t: '5000' };

describe('Worker /api/opinion', () => {
  it('acepta nota sola o con comentario', () => {
    expect(worker.validarOpinion(base).opinion).toEqual({ ruta: '/lugares/caminito', nota: 4, comentario: 'Muy lindo' });
    expect(worker.validarOpinion({ ...base, ruta: '/juegos/famoso-por-barrio' }).opinion?.ruta).toBe('/juegos/famoso-por-barrio');
    expect(worker.validarOpinion({ ...base, comentario: undefined }).opinion.comentario).toBe('');
  });

  it('frena robots, fichas inventadas y notas fuera de rango', () => {
    expect(worker.validarOpinion({ ...base, web: 'x' }).robot).toBe(true);
    expect(worker.validarOpinion({ ...base, t: '10' }).robot).toBe(true);
    for (const ruta of ['https://malo.com', '/lugares/../x', '/blog/x', '/lugares/a\r\nBcc: x@x.com']) expect(worker.validarOpinion({ ...base, ruta }).error).toBe('ficha');
    for (const nota of ['0', '6', '4.5', '']) expect(worker.validarOpinion({ ...base, nota }).error).toBe('nota');
  });

  it('el comentario viaja codificado: no puede agregar cabeceras al mail', () => {
    const { opinion } = worker.validarOpinion({ ...base, comentario: 'hola\r\nBcc: otro@x.com' });
    const mime: string = worker.armarMimeOpinion({ opinion, de: 'a@b.com', para: 'c@d.com', fecha: new Date(0), idMensaje: 'x' });
    expect(mime).not.toMatch(/^Bcc:/m);
    expect(mime.split('\r\n\r\n')).toHaveLength(2);
  });

  it('solo recibe pedidos del propio sitio', async () => {
    const r: Response = await entrada.fetch(new Request('https://www.chehagamos.com/api/opinion', { method: 'POST', headers: { Origin: 'https://malo.com' }, body: 'x' }), {});
    expect(r.status).toBeGreaterThanOrEqual(400);
  });
});
