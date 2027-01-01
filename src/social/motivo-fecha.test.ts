// Motivo para entrar con fechas (M-1912, 19/12/2026): «link en el perfil» + 2 piezas por día a la página de fecha.
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { cierrePerfil, conCierreIg, conCierreTikTok, fechaDelDia, motivoDiaProblems, motivoPiezaProblems } from '../../scripts/social/motivo-fecha.mjs';

const SITE = 'https://www.chehagamos.com';
const pieza = (date: string, link: string, ig: string, tt = 'Hola. #a') => ({ date, link, instagram: { format: 'reel', caption: ig }, tiktok: { format: 'video', caption: tt } });

describe('motivo para entrar con fechas', () => {
  it('elige Navidad hasta el 25/12 y fin de año después', () => {
    expect(fechaDelDia('2026-12-21').path).toBe('/agenda/navidad');
    expect(fechaDelDia('2026-12-26').path).toBe('/agenda/fin-de-ano');
    expect(fechaDelDia('2026-06-01')).toBeNull();
  });
  it('frena la leyenda sin «link en el perfil» desde el 21/12, no antes', () => {
    const sin = pieza('2026-12-21', `${SITE}/mapa`, 'Algo.\n\nConfirmalo en la fuente: chehagamos.com');
    expect(motivoPiezaProblems(sin)).toHaveLength(2);
    expect(motivoPiezaProblems({ ...sin, date: '2026-12-20' })).toHaveLength(0);
    expect(motivoPiezaProblems(pieza('2026-12-21', `${SITE}/mapa`, 'Algo. Los 20 planes: link en el perfil.', 'Hola. link en el perfil. #a'))).toHaveLength(0);
  });
  it('el día pide 2 piezas a la página de fecha', () => {
    const a = pieza('2026-12-22', `${SITE}/agenda/navidad`, '');
    const b = pieza('2026-12-22', `${SITE}/mapa`, '');
    expect(motivoDiaProblems([a, b, b], '2026-12-22')).toHaveLength(1);
    expect(motivoDiaProblems([a, a, b], '2026-12-22')).toHaveLength(0);
    expect(motivoDiaProblems([b, b], '2026-12-20')).toHaveLength(0);
  });
  it('reescribe el cierre de Instagram y TikTok', () => {
    const c = 'Los 20 planes para Navidad, con horario y lugar: link en el perfil.';
    expect(conCierreIg('Gancho.\n\nConfirmalo en la fuente: chehagamos.com\n\nMúsica: x\n\n#a', c)).toBe(`Gancho.\n\n${c}\n\nMúsica: x\n\n#a`);
    expect(conCierreIg('Gancho. Guardalo. Confirmá horarios en la fuente: chehagamos.com', c)).toBe(`Gancho. Guardalo. ${c}`);
    expect(conCierreTikTok('Gancho. Guardalo. #a #b\n\nMúsica: x', c)).toBe(`Gancho. Guardalo. ${c} #a #b\n\nMúsica: x`);
  });
  it('el cierre de una pieza que no va a la fecha igual lleva número real', () => {
    expect(cierrePerfil({ link: `${SITE}/mapa` })).toMatch(/^Los \d+ lugares de la guía en un mapa: link en el perfil\.$/);
  });
});

describe('motivo-fecha desde la línea de comandos', () => {
  it('simula un día con fecha especial sin trabarse por el import circular con threads.mjs', () => {
    const out = execFileSync(process.execPath, ['scripts/social/motivo-fecha.mjs', '2026-12-31'], { encoding: 'utf8', timeout: 60_000 });
    expect(out).toContain('(simulación');
  }, 90_000);
});
