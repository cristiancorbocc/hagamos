// Dueño, 15/12/2026: «subí el vídeo a Threads también horizontal… lo voy a fijar». Una pieza del dueño solo para Threads
// sube su video aunque el modo general sea texto, no pide placas y no mueve las portadas de la grilla.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { thModoDe } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { fueraDelPerfil } from '../../scripts/social/feed-armonia.mjs';

const dueno = { piezaDelDueno: { aprobada: '2026-12-15', que: 'comercial' }, threads: { video: true, text: 'x' } };

describe('video del dueño en Threads', () => {
  it('sube el video solo si es pieza del dueño con threads.video', () => {
    expect(thModoDe(dueno)).toBe('video');
    expect(thModoDe({ threads: { video: true } })).toBe('text');
    expect(thModoDe({ piezaDelDueno: dueno.piezaDelDueno })).toBe('text');
  });
  it('queda fuera de la grilla del perfil si no va a Instagram ni a TikTok', () => {
    expect(fueraDelPerfil(dueno)).toBe(true);
    expect(fueraDelPerfil({ ...dueno, instagram: { caption: 'x' } })).toBe(false);
  });
});
