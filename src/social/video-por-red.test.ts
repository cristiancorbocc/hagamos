// Dueño, 20/12/2026: el video según la red (buenas prácticas de video por red), cortes con tope de duración y aprendizaje por red.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { CORTES_DESDE, REDES_VIDEO, VIDEO_POR_RED, avisoComercialHorizontal, errorDeDuracion, estimarDuracion, maximoDe, problemasDeCortes, zonaAbajoDe } from '../../scripts/social/video-por-red.mjs';
// @ts-expect-error módulo JS sin tipos
import { RATE_CORTE, conCorte } from '../../remotion/moldes/herramientas/cortes.mjs';
// @ts-expect-error módulo JS sin tipos
import { pesosPorRed } from '../../scripts/lib/pesos-por-red.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { learningsMd, seccionesPorRed } from '../../scripts/social/analyze-learnings.mjs';

const CAMPOS = ['aspecto', 'duracion', 'gancho', 'ritmo', 'voz', 'subtitulos', 'textoEnPantalla', 'cierre', 'musica', 'hashtagsYTitulos', 'zonaSegura'];
const pieza = (palabrasPorBloque: number, bloques = 4, extra: Record<string, unknown> = {}) => ({
  stem: '2026-12-22',
  rate: '+18%',
  zonaAbajo: 420,
  segmentos: Array.from({ length: bloques }, (_, i) => ({ k: `s${i}`, texto: Array(palabrasPorBloque).fill('palabra').join(' ') })),
  ...extra,
});
const corto = (n: number, bloques = 4) => Array.from({ length: bloques }, () => Array(n).fill('hola').join(' '));

describe('buenas prácticas de video por red', () => {
  it('el JSON carga y tiene instagram_facebook, tiktok y youtube con todos los campos', () => {
    expect(REDES_VIDEO.sort()).toEqual(['instagram_facebook', 'tiktok', 'youtube']);
    for (const red of REDES_VIDEO) {
      for (const c of CAMPOS) expect(VIDEO_POR_RED.redes[red][c], `${red}.${c}`).toBeTruthy();
      expect(VIDEO_POR_RED.redes[red].duracion.maximoS).toBeGreaterThan(VIDEO_POR_RED.redes[red].duracion.objetivoS);
      expect(VIDEO_POR_RED.redes[red].subtitulos.siempre).toBe(true);
    }
    expect(VIDEO_POR_RED.redes.youtube.aspecto).toContain('16:9');
    expect(VIDEO_POR_RED.redes.tiktok.cierre.tipo).toBe('loop-natural');
    expect(VIDEO_POR_RED.redes.instagram_facebook.cierre.tipo).toBe('link-en-perfil');
    // Los números de los cortes son los de siempre (misma regla de trabajo) y salen del JSON.
    expect(RATE_CORTE).toEqual({ tiktok: '+18%', youtube: '+14%' });
    expect(CORTES_DESDE).toBe('2026-12-22');
  });

  it('la zona segura de abajo es la de cada red y el corte la usa', () => {
    expect(zonaAbajoDe('tiktok')).toBe(480);
    expect(zonaAbajoDe('youtube')).toBe(560);
    expect(zonaAbajoDe('principal')).toBe(420);
    const p = pieza(8, 3, { cortes: { tiktok: {}, youtube: {} } });
    expect(conCorte(p, 'tiktok').zonaAbajo).toBe(480);
    expect(conCorte(p, 'youtube').zonaAbajo).toBe(560);
  });

  it('un corte puede acortar la pausa y el mínimo de pulsos de una escena sin tocar su texto', () => {
    const p = pieza(8, 3, { segmentos: [{ k: 'c1', texto: 'uno dos', gap: 2.3, minBeats: 4 }, { k: 'v1', texto: 'tres cuatro', minBeats: 5 }], cortes: { tiktok: { segmentos: [{ k: 'c1', gap: 1.6, minBeats: 3 }, { k: 'v1', texto: 'tres' }] }, youtube: {} } });
    const t = conCorte(p, 'tiktok');
    expect(t.segmentos[0]).toMatchObject({ texto: 'uno dos', gap: 1.6, minBeats: 3 });
    expect(t.segmentos[1]).toMatchObject({ texto: 'tres', minBeats: 5 });
    expect(p.segmentos[0]).toMatchObject({ gap: 2.3, minBeats: 4 });
  });

  it('un corte respeta el máximo de duración de su red', () => {
    const ok = pieza(8, 3, { cortes: { tiktok: { bloques: corto(7, 3) }, youtube: {} } });
    expect(estimarDuracion(conCorte(ok, 'tiktok'))).toBeLessThan(maximoDe('tiktok'));
    expect(problemasDeCortes('2026-12-22', ok, conCorte).filter((x: string) => /tiktok/.test(x) && /máximo/.test(x))).toEqual([]);
    const largo = pieza(30, 6, { cortes: { tiktok: { bloques: corto(30, 6) }, youtube: { bloques: corto(30, 6) } } });
    const e = problemasDeCortes('2026-12-22', largo, conCorte);
    expect(e.some((x: string) => /cortes\.tiktok.*máximo de tiktok es 45 s/.test(x))).toBe(true);
    expect(e.some((x: string) => /cortes\.youtube.*máximo de youtube es 55 s/.test(x))).toBe(true);
    // El control con el audio ya armado (auto-pieza.mjs) corta en el mismo máximo.
    expect(errorDeDuracion('tiktok', 46)).toMatch(/máximo de tiktok es 45 s/);
    expect(errorDeDuracion('tiktok', 30)).toBeNull();
    expect(errorDeDuracion('youtube', 44.9)).toBeNull();
  });

  it('una pieza nueva sin cortes no valida y una vieja sí', () => {
    const sin = pieza(8, 3);
    expect(problemasDeCortes('2026-12-22', sin, conCorte)).toHaveLength(2);
    expect(problemasDeCortes('2026-12-23-4', sin, conCorte).join(' ')).toMatch(/cortes\.tiktok.*cortes\.youtube|cortes\.youtube/);
    expect(problemasDeCortes('2026-12-21', sin, conCorte)).toEqual([]);
    expect(problemasDeCortes('2026-12-21-8', sin, conCorte)).toEqual([]);
    expect(problemasDeCortes('2026-12-22', pieza(8, 3, { cortes: { tiktok: {}, youtube: {} } }), conCorte)).toEqual([]);
    expect(problemasDeCortes('2026-12-22', pieza(8, 3, { cortes: { tiktok: {} } }), conCorte)).toHaveLength(1);
  });

  it('el gancho de cada versión dice el nombre completo del lugar (dueño, 22/12/2026)', () => {
    const con = (tiktok: string) => ({
      stem: '2026-12-26', molde: 'mito-o-verdad', nombre: 'Pirámide de Mayo', rate: '+18%',
      segmentos: [{ k: 'intro', texto: '¿Conocés la Pirámide de Mayo?' }, { k: 'fin', texto: 'Guardalo.' }],
      cortes: { tiktok: { segmentos: [{ k: 'intro', texto: tiktok }] }, youtube: {} },
    });
    expect(problemasDeCortes('2026-12-26', con('¿Pasás por la Pirámide de Mayo, en Plaza de Mayo?'), conCorte)).toEqual([]);
    expect(problemasDeCortes('2026-12-26', con('¿Pasás por la Pirámide? Tres datos.'), conCorte).join(' ')).toMatch(/cortes\.tiktok.*Pirámide de Mayo/);
    const sinNombre = { ...con('x'), nombre: undefined };
    expect(problemasDeCortes('2026-12-26', sinNombre, conCorte).join(' ')).toMatch(/falta "nombre"/);
    expect(problemasDeCortes('2026-12-24', sinNombre, conCorte)).toEqual([]);
  });

  it('avisa si una pieza comercial nueva no trae su 16:9 de YouTube', () => {
    expect(avisoComercialHorizontal('2026-12-23', { molde: 'marca' })).toHaveLength(1);
    expect(avisoComercialHorizontal('2026-12-23', { molde: 'marca', youtube: { formato: 'normal', video: 'public/redes/v/marca-5.mp4' } })).toEqual([]);
    expect(avisoComercialHorizontal('2026-12-23', { molde: 'a-o-b' })).toEqual([]);
    expect(avisoComercialHorizontal('2026-12-20', { molde: 'marca' })).toEqual([]);
  });
});

describe('aprendizaje por red', () => {
  const moldes = ['a-o-b', 'mito-o-verdad', 'se-termina'];
  const fila = (red: string, molde: string, vistas: number, extra: Record<string, unknown> = {}) => ({ stem: `2026-12-1${Math.floor(Math.random() * 9)}`, red, molde, tema: 'Palermo', turno: 'mañana', vistas, corte: 'principal', ...extra });

  it('calcula pesos molde × tema por red con la métrica que haya (datos de juguete)', () => {
    const filas = [
      ...Array.from({ length: 5 }, () => fila('tiktok', 'a-o-b', 400)),
      ...Array.from({ length: 5 }, () => fila('tiktok', 'mito-o-verdad', 40)),
      ...Array.from({ length: 5 }, () => fila('youtube', 'mito-o-verdad', 300, { retencion: 0.5 })),
      ...Array.from({ length: 5 }, () => fila('youtube', 'a-o-b', 100, { retencion: 0.5 })),
      ...Array.from({ length: 4 }, () => fila('facebook', 'se-termina', 3, { unidad: 'interacciones' })),
    ];
    const r = pesosPorRed({ obsSeguidores: [], filas, moldes, hoy: '2026-12-20' }).redes;
    expect(r.tiktok.metrica).toBe('vistas');
    expect(r.youtube.metrica).toBe('vistas retenidas');
    expect(r.facebook.metrica).toBe('interacciones');
    expect(r.instagram.metrica).toBe('sin datos');
    // Cada red elige su ganador (TikTok: a-o-b; YouTube: mito-o-verdad) y los pesos suman 1.
    expect(r.tiktok.moldes['a-o-b'].peso).toBeGreaterThan(r.tiktok.moldes['mito-o-verdad'].peso);
    expect(r.youtube.moldes['mito-o-verdad'].peso).toBeGreaterThan(r.youtube.moldes['a-o-b'].peso);
    for (const red of ['tiktok', 'youtube', 'instagram']) expect((Object.values(r[red].moldes) as { peso: number }[]).reduce((s, v) => s + v.peso, 0)).toBeCloseTo(1, 2);
    expect(r.instagram.moldes['a-o-b'].peso).toBeCloseTo(1 / 3, 2); // sin datos: reparto parejo
    expect(r.tiktok.moldeTema['a-o-b × Palermo'].n).toBe(5);
  });

  it('usa seguidores cuando la red los tiene', () => {
    const obsSeguidores = Array.from({ length: 5 }, () => ({ red: 'instagram', molde: 'se-termina', tema: 'Centro', turno: 'noche', ganancia: 2 }));
    const r = pesosPorRed({ obsSeguidores, filas: [], moldes, hoy: '2026-12-20' }).redes;
    expect(r.instagram.metrica).toBe('seguidores');
    expect(r.instagram.observaciones).toBe(5);
  });

  it('LEARNINGS tiene una sección por red y los ajustes de la semana por red', () => {
    const filas = Array.from({ length: 5 }, () => fila('tiktok', 'a-o-b', 400, { gancho: 'pregunta' }));
    const porRed = pesosPorRed({ obsSeguidores: [], filas, moldes, hoy: '2026-12-20' });
    for (const md of [learningsMd([], '2026-12-20', { formatos: [] }, [], filas, porRed), seccionesPorRed(porRed, filas).join('\n')]) {
      expect(md).toMatch(/## Aprendizaje por red/);
      expect(md).toMatch(/\*\*TikTok\*\* · métrica vistas/);
      expect(md).toMatch(/\*\*Instagram\*\*: sin datos medidos/);
      expect(md).toMatch(/## Ajustes de la semana por red/);
    }
  });
});
