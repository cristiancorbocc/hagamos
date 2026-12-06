// Nivel editorial de redes (dueño, 06/12/2026): 6 formatos rotativos, manual de voz, bloqueo visual de 45 días,
// subtítulos por palabra y loop de aprendizaje.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ORDEN, diaProblems, formatoEditorialProblems, grillaEditorial, rotacionProblems } from '../../scripts/social/formatos-editoriales.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { textoProblems, vozEditorialProblems } from '../../scripts/social/voz-editorial.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { BLOQUEO_DIAS, claveVisual, repetidosProblems, visualesDe } from '../../scripts/social/visual-history.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esGenerico, puntajeAtmosfera } from '../../scripts/social/atmosfera.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { frases, srtDePalabras } from '../../scripts/social/voz.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { agrupar, learningsMd, tipoDeGancho } from '../../scripts/social/analyze-learnings.mjs';

const dia = (k: number) => new Date(Date.UTC(2026, 11, 8 + k)).toISOString().slice(0, 10);

describe('rotación de los 6 formatos', () => {
  it('ningún turno repite el anterior (tampoco 22:00 → 08:00) ni el mismo turno de ayer, con 8, 6 y 4 por día', () => {
    for (const n of [8, 6, 4]) {
      let prev: { formato: string }[] | null = null;
      for (let k = 0; k < 90; k++) {
        const g = grillaEditorial(dia(k), n) as { formato: string }[];
        for (let i = 1; i < g.length; i++) expect(g[i]!.formato).not.toBe(g[i - 1]!.formato);
        if (prev) {
          expect(g[0]!.formato).not.toBe(prev.at(-1)!.formato);
          g.forEach((x, i) => expect(x.formato).not.toBe(prev![i]!.formato));
        }
        if (n >= 6) expect(new Set(g.map((x) => x.formato)).size).toBe(6);
        prev = g;
      }
    }
  });

  it('la cola frena el mismo formato seguido o en el mismo turno de ayer', () => {
    const post = { date: '2026-12-09', publishAt: '10:30', formatoEditorial: 'duelo' };
    const cola = [
      { stem: '2026-12-08-5', post: { date: '2026-12-08', publishAt: '10:30', formatoEditorial: 'duelo' } },
      { stem: '2026-12-09-3', post: { date: '2026-12-09', publishAt: '08:00', formatoEditorial: 'duelo' } },
    ];
    expect(rotacionProblems(post, '2026-12-09-5', cola)).toHaveLength(2);
    expect(diaProblems(ORDEN.slice(0, 5).concat(['zoom']).map((f: string) => ({ formatoEditorial: f })))).toHaveLength(1);
  });

  it('cada formato exige lo suyo', () => {
    const ruta = { formatoEditorial: 'micro-itinerario', barrio: 'San Telmo', remotion: { plantilla: 'ruta', formato: 'micro-itinerario', gasto: 'medio', paradas: [{ hora: '17:00', barrio: 'X' }, { hora: '19:00', barrio: 'X' }, { hora: '21:00', barrio: 'X' }] } };
    expect(formatoEditorialProblems(ruta)).toEqual([]);
    expect(formatoEditorialProblems({ ...ruta, remotion: { ...ruta.remotion, gasto: '$5000' } }).join(' ')).toMatch(/gasto/);
    expect(formatoEditorialProblems({ ...ruta, remotion: { ...ruta.remotion, paradas: [{ hora: '21:00', barrio: 'X' }, { hora: '19:00', barrio: 'X' }, { hora: '22:00', barrio: 'X' }] } }).join(' ')).toMatch(/cronológico/);
    expect(formatoEditorialProblems({ formatoEditorial: 'clima', formato: 'placas' }).join(' ')).toMatch(/clima/);
    expect(formatoEditorialProblems({ formatoEditorial: 'anti-plan', barrio: 'La Boca', formato: 'paseo', slides: [{ kind: 'item', lines: ['Andá temprano'] }] }).join(' ')).toMatch(/evitar/);
    expect(formatoEditorialProblems({ formatoEditorial: 'top20' }).join(' ')).toMatch(/no existe/);
  });
});

describe('manual de voz', () => {
  it('frena folleto, exclamaciones y emojis infantiles; deja pasar el tono editorial', () => {
    expect(textoProblems('¡Planazo imperdible en Palermo! 🎉', { pantalla: true }).length).toBeGreaterThanOrEqual(3);
    expect(textoProblems('Un rincón mágico que te va a encantar').length).toBeGreaterThan(0);
    expect(textoProblems('Palermo un martes a las 18 es otro barrio. Tres paradas, sin fila.', { pantalla: true })).toEqual([]);
    expect(textoProblems('📍 San Telmo · 🕘 de 17 a 21')).toEqual([]);
    expect(textoProblems('El único bar notable de Villa Real')).toEqual([]);
  });

  it('revisa pantalla, voz y textos de cada red', () => {
    const p = { slides: [{ kind: 'cover', title: 'POV: llegás a San Telmo' }], voz: { texto: 'Increíble' }, instagram: { caption: 'Mirá 🦁🦖' } };
    const e = vozEditorialProblems(p).join(' ');
    expect(e).toMatch(/gastado/);
    expect(e).toMatch(/Increíble/i);
    expect(e).toMatch(/infantiles/);
  });
});

describe('bloqueo visual de 45 días', () => {
  it('la misma foto se reconoce aunque se nombre distinto', () => {
    expect(claveVisual('/lugares/ecoparque.webp')).toBe(claveVisual('ecoparque'));
    expect(claveVisual('pexels-123')).toBe(claveVisual('https://images.pexels.com/photos/123/pexels-photo-123.jpeg?h=2400'));
    expect(visualesDe({ slides: [{ photo: '/lugares/a.webp' }], remotion: { paradas: [{ fotos: [{ id: 'a' }, { id: 'pexels-9' }] }] } })).toEqual(['sitio:a', 'pexels:9']);
  });

  it('frena dentro de los 45 días, en cualquier orden, y deja pasar después', () => {
    const post = { date: '2026-12-08', slides: [{ photo: '/lugares/a.webp' }] };
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-11-01' }])).toHaveLength(1);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-12-20' }])).toHaveLength(1);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-10-20' }])).toHaveLength(0);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'x', date: '2026-12-08' }])).toHaveLength(0);
    expect(BLOQUEO_DIAS).toBe(45);
  });

  it('descarta el plano genérico de banco y prefiere la atmósfera', () => {
    expect(esGenerico('woman, portrait, smiling, looking at camera')).toBe(true);
    expect(esGenerico('coffee, table, window light')).toBe(false);
    expect(puntajeAtmosfera('close up, texture, neon, rain')).toBeGreaterThan(puntajeAtmosfera('city'));
  });
});

describe('subtítulos por palabra', () => {
  const palabras = [
    { w: 'Palermo', t0: 0.1, t1: 0.5 },
    { w: 'un', t0: 0.5, t1: 0.6 },
    { w: 'martes', t0: 0.6, t1: 1 },
    { w: 'a', t0: 1, t1: 1.1 },
    { w: 'las', t0: 1.1, t1: 1.2 },
    { w: 'Tres', t0: 2, t1: 2.3 },
  ];
  it('agrupa de a 4 y corta en las pausas', () => {
    expect(frases(palabras).map((f: { palabras: unknown[] }) => f.palabras.length)).toEqual([4, 1, 1]);
    expect(srtDePalabras(palabras)).toMatch(/^1\n00:00:00,100 --> 00:00:01,100\nPalermo un martes a\n\n2\n/);
  });
});

describe('loop de aprendizaje', () => {
  it('clasifica ganchos por palanca', () => {
    expect(tipoDeGancho('Si vas a Caminito un domingo a las 15, perdiste')).toBe('aversión a la pérdida');
    expect(tipoDeGancho('Mismo sábado, dos ciudades: Mataderos o Palermo?')).toBe('contraste');
    expect(tipoDeGancho('El horario del Rosedal que casi nadie usa')).toBe('brecha de curiosidad');
    expect(tipoDeGancho('POV: llegás tarde')).toBe('pov');
  });

  it('ordena por índice y no pasa de 80 líneas', () => {
    const o = (stem: string, formato: string, indice: number) => ({ stem, gancho: 'g', dims: { formato, gancho: 'afirmación', barrio: 'X', duracion: '15 a 25 s', horario: '08:00' }, guardados: 0, compartidos: 0, comentarios: 0, vistas: 100, retencion: null, indice });
    const obs = Array.from({ length: 40 }, (_, i) => o(`s${i}`, ORDEN[i % 6], i % 6));
    expect(agrupar(obs, 'formato')[0].valor).toBe(ORDEN[5]);
    const md = learningsMd(obs, '2026-12-08');
    expect(md.trim().split('\n').length).toBeLessThanOrEqual(80);
    expect(md).toMatch(/Reglas para el próximo guion/);
    expect(learningsMd([], '2026-12-08')).toMatch(/Todavía no hay/);
  });
});
