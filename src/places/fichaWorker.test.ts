import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo .mjs sin tipos
import { armarMime, linea, textoPedido, validarPedido } from '../../infra/fichas/pedido.mjs';

// Worker del formulario "Mejorar mi ficha" (infra/fichas, dueño 16/12/2026): validación y mail con las fotos.
const base = { id: '36-billares', nombre: 'Ana', apellido: 'Pérez', email: 'hola@36billares.com.ar', datos: 'Nueva web', autorizo: 'si', web: '', t: '9000' };
const foto = { type: 'image/jpeg', size: 300_000 };
const tres = [foto, foto, foto];

describe('validarPedido', () => {
  it('acepta un pedido completo', () => {
    expect(validarPedido(base, tres)).toEqual({ pedido: { id: '36-billares', nombre: 'Ana', apellido: 'Pérez', email: 'hola@36billares.com.ar', datos: 'Nueva web' } });
  });

  it('a los robots (trampa completa o formulario en menos de 3 s) les dice que sí sin mandar nada', () => {
    expect(validarPedido({ ...base, web: 'spam.com' }, tres)).toEqual({ robot: true });
    expect(validarPedido({ ...base, t: '800' }, tres)).toEqual({ robot: true });
    expect(validarPedido({ ...base, t: 'x' }, tres)).toEqual({ robot: true });
  });

  it('frena ficha rara, datos faltantes, mail inválido, sin permiso y fotos fuera de regla', () => {
    expect(validarPedido({ ...base, id: '../admin' }, tres).error).toBe('ficha');
    expect(validarPedido({ ...base, apellido: '  ' }, tres).error).toBe('nombre');
    expect(validarPedido({ ...base, email: 'hola@' }, tres).error).toBe('email');
    expect(validarPedido({ ...base, email: 'a@b.com\r\nBcc: x@y.com' }, tres).error).toBe('email');
    expect(validarPedido({ ...base, autorizo: '' }, tres).error).toBe('permiso');
    expect(validarPedido(base, [foto, foto]).error).toBe('fotos');
    expect(validarPedido(base, [foto, foto, foto, foto, foto, foto]).error).toBe('fotos');
    expect(validarPedido(base, [foto, foto, { type: 'image/svg+xml', size: 10 }]).error).toBe('foto');
    expect(validarPedido(base, [foto, foto, { type: 'image/jpeg', size: 9_000_000 }]).error).toBe('foto');
  });

  it('linea() saca saltos de línea y caracteres de control', () => {
    expect(linea('Ana\r\nBcc: x@y.com', 60)).toBe('Ana Bcc: x@y.com');
  });
});

describe('armarMime', () => {
  const pedido = { id: '36-billares', nombre: 'Ana\r\nBcc: malo@x.com', apellido: 'Pérez', email: 'hola@36billares.com.ar', datos: '' };
  const raw = armarMime({
    pedido: { ...pedido, nombre: linea(pedido.nombre, 60) },
    fotos: [1, 2, 3].map(() => ({ type: 'image/jpeg', bytes: new Uint8Array([255, 216, 255]) })),
    de: 'fichas@chehagamos.com',
    para: 'chehagamos@gmail.com',
    fecha: new Date('2026-12-16T12:00:00Z'),
    idMensaje: 'abc-123',
  });

  it('cabeceras fijas: de fichas@ a chehagamos@gmail.com, responde al mail del lugar, asunto codificado', () => {
    const cab = raw.split('\r\n\r\n')[0]!;
    expect(cab).toContain('From: =?UTF-8?B?');
    expect(cab).toContain('<fichas@chehagamos.com>');
    expect(cab).toContain('To: <chehagamos@gmail.com>');
    expect(cab).toContain('Reply-To: <hola@36billares.com.ar>');
    expect(cab).toContain('Message-ID: <abc-123@chehagamos.com>');
    expect(cab).not.toMatch(/^Bcc:/im);
  });

  it('lleva el texto del pedido y las 3 fotos adjuntas', () => {
    expect(raw.match(/Content-Disposition: attachment; filename="36-billares-\d\.jpg"/g)).toHaveLength(3);
    expect(raw.trimEnd().endsWith('--')).toBe(true);
  });

  it('el texto avisa que no se publica sin el "Confirmo"', () => {
    const t = textoPedido({ ...pedido, nombre: 'Ana' }, 3);
    expect(t).toContain('https://www.chehagamos.com/lugares/36-billares');
    expect(t).toContain('SIN VALIDAR');
    expect(t).toContain('Confirmo');
  });
});
