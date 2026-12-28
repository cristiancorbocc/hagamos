import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { EDICIONES, anteriores, elegirLook, estructuraProblems, historial, remotionProblems, sugerirPlantilla, variedadProblems } from '../../scripts/social/variedad.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { analizar } from '../../scripts/social/tempo.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { validatePost } from '../../scripts/social/validate.mjs';

type Parada = { nombre: string; fotos: { id: string }[] };
type G = { plantilla?: string; look?: Record<string, string>; paradas?: Parada[]; gancho?: unknown; cierre?: unknown; [k: string]: unknown };
const guion = (n: string): G => JSON.parse(readFileSync(`remotion/guiones/${n}.json`, 'utf8'));
const h = (stem: string, date: string, g: G) => ({ stem, date, clave: `${date} 08:00`, g });

describe('variedad de los videos de Remotion (dueño: "no quiero que salgan todos iguales")', () => {
  const versus = guion('ejemplo-versus');
  const foco = guion('ejemplo-foco');
  const lista = guion('ejemplo-lista');

  it('los ejemplos de las tres plantillas están bien armados (fotos aptas, sin precios, sin "app")', () => {
    for (const g of [versus, foco, lista, guion('gratis')]) expect(estructuraProblems({ look: { paleta: 'naranja', titulo: 'bloque', transicion: 'flash' }, ...g })).toEqual([]);
  });

  it('rechaza look y cierre iguales al video anterior, y una plantilla tres veces seguida', () => {
    const post = { date: '2026-12-06', publishAt: '10:30', remotion: { ...lista, cierre: versus.cierre, look: versus.look } };
    const previos = [h('2026-12-06-3', '2026-12-06', { ...versus, plantilla: 'lista' }), h('2026-12-05-8', '2026-12-05', { ...foco, plantilla: 'lista' })];
    const p = variedadProblems(post, previos).join('\n');
    expect(p).toMatch(/plantilla "lista"/);
    expect(p).toMatch(/paleta/);
    expect(p).toMatch(/titulo/);
    expect(p).toMatch(/transicion/);
    expect(p).toMatch(/cierre/);
  });

  it('un lugar no vuelve en 7 días, una foto en 21 y el arranque del gancho en 14', () => {
    const otro = { ...foco, plantilla: 'foco', look: { paleta: 'sol', titulo: 'contorno', transicion: 'barrido' } };
    const previo = h('2026-12-01', '2026-12-01', { ...versus, look: { paleta: 'papel', titulo: 'sticker', transicion: 'zoom' } });
    // Mismo lugar (El Mercado), misma foto y mismo arranque, 5 días después.
    const mercado = versus.paradas![0]!;
    const repetido = { ...otro, gancho: versus.gancho, paradas: [{ ...mercado, fotos: [...foco.paradas![0]!.fotos.slice(0, 3), mercado.fotos[0]!] }] };
    const p = variedadProblems({ date: '2026-12-06', publishAt: '08:00', remotion: repetido }, [previo]).join('\n');
    expect(p).toMatch(/el mercado.*7 días/);
    expect(p).toMatch(/foto pexels-17914082.*45 días/);
    expect(p).toMatch(/gancho/);
    // A los 30 días ya puede volver todo menos el gancho entero.
    const tarde = variedadProblems({ date: '2026-12-31', publishAt: '08:00', remotion: repetido }, [previo]).join('\n');
    expect(tarde).not.toMatch(/7 días|21 días|arranca igual/);
    expect(tarde).toMatch(/el gancho es el mismo/);
  });

  it('elegirLook nunca repite paleta, título ni transición del anterior, y ninguna plantilla sale tres veces seguidas', () => {
    const previos: ReturnType<typeof h>[] = [];
    for (let i = 0; i < 12; i++) {
      const plantilla = sugerirPlantilla(previos);
      const look = elegirLook(plantilla, previos, `d${i}`);
      const ant = previos[0]?.g;
      if (ant) {
        if (previos[1]) expect(plantilla === ant.plantilla && plantilla === previos[1].g.plantilla).toBe(false);
        for (const k of ['paleta', 'titulo', 'transicion']) expect(look[k]).not.toBe(ant.look?.[k]);
      }
      previos.unshift(h(`s${i}`, '2026-12-06', { plantilla, look }));
    }
    const paletas = new Set(previos.map((x) => x.g.look?.paleta));
    expect(paletas.size).toBe(4);
  });

  it('la edición rota entre clásica, collage y giro 3D en partes iguales, nunca dos veces seguida ni persianas', () => {
    const previos: ReturnType<typeof h>[] = [];
    for (let i = 0; i < 12; i++) {
      const look = elegirLook('lista', previos, `d${i}`);
      expect(EDICIONES).toContain(look.edicion);
      if (previos[0]) expect(look.edicion).not.toBe(previos[0].g.look?.edicion ?? 'clasica');
      previos.unshift(h(`s${i}`, '2026-12-06', { plantilla: 'lista', look }));
    }
    for (const e of EDICIONES) expect(previos.filter((x) => x.g.look?.edicion === e).length).toBe(4);
    expect(EDICIONES).not.toContain('persianas');
    expect(estructuraProblems({ ...lista, look: { ...lista.look, edicion: 'persianas' } }).join('\n')).toMatch(/look.edicion/);
  });

  it('la cola entera respeta la variedad y el validador pide look y nada de música fija', () => {
    const hist = historial();
    for (const x of hist) {
      const post = JSON.parse(readFileSync(`content/social/cola/${x.stem}.json`, 'utf8'));
      expect(remotionProblems(post, hist), x.stem).toEqual([]);
      expect(anteriores(post, hist).every((y: { clave: string }) => y.clave < `${post.date} ${post.publishAt}`)).toBe(true);
    }
    // La base es la última pieza del robot: las de molde traen su video hecho y no pasan por `remotion` (14/12), y el
    // largo horizontal de YouTube (formato 15) no tiene reel.
    const base = readdirSync('content/social/cola').filter((f) => f.endsWith('.json')).sort()
      .map((f) => JSON.parse(readFileSync(`content/social/cola/${f}`, 'utf8'))).filter((p) => !p.molde && !p.piezaDelDueno && p.instagram).at(-1);
    const errores = validatePost({ ...base, tiktok: { ...base.tiktok, format: 'video' }, remotion: { ...lista, look: undefined, musica: { id: 'x' } } }).join('\n');
    expect(errores).toMatch(/remotion: falta remotion.look/);
    expect(errores).toMatch(/sin "musica"/);
  });
});

describe('tempo de la música (cortes al compás con cualquier tema)', () => {
  it('encuentra el BPM y arranca en un golpe', () => {
    const rate = 11025;
    const segundos = 40;
    const bpm = 124;
    const s = new Float32Array(rate * segundos);
    const inicio = 0.3;
    for (let t = inicio; t < segundos; t += 60 / bpm) {
      const i = Math.round(t * rate);
      for (let k = 0; k < 400 && i + k < s.length; k++) s[i + k] = Math.sin(k / 3) * Math.exp(-k / 80) * 0.8;
    }
    const r = analizar(s);
    expect(Math.abs(r.bpm - bpm)).toBeLessThan(0.6);
    const fase = ((r.desde - inicio) / (60 / bpm)) % 1;
    expect(Math.min(fase, 1 - fase)).toBeLessThan(0.1);
  });
});
