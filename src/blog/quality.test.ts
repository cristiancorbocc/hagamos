import { describe, expect, it } from 'vitest';
import { PLACES } from '../places/places';
import { withGlance } from './glance';
import { POSTS, postText, type Post } from './posts';

// Controles de calidad para escribir muchos artículos sin bajar el nivel (la rutina diaria los tiene que pasar).
// Los cuatro primeros son anteriores a estas reglas y se miden con la vara vieja.
const LEGACY = new Set(['que-hacer-gratis-en-buenos-aires', 'que-hacer-en-buenos-aires-con-lluvia', 'que-hacer-con-chicos-en-buenos-aires', 'barrios-de-buenos-aires-para-turistas']);
const isNew = (p: Post) => !LEGACY.has(p.slug);
const words = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9ñ]+/g) ?? [];
const STOP = new Set(['de', 'en', 'la', 'el', 'y', 'que', 'a', 'los', 'las', 'con', 'para', 'por', 'un', 'una', 'hacer', 'buenos', 'aires', 'qué', 'to', 'do', 'in', 'the', 'of', 'and', 'at', 'for', 'things', 'what', 'where', 'is', 'on', 'with', 'your']);
const keyWords = (s: string) => new Set(words(s).filter((w) => !STOP.has(w)));
const overlap = (a: Set<string>, b: Set<string>) => [...a].filter((w) => b.has(w)).length / Math.max(1, Math.min(a.size, b.size));

describe('blog: calidad a escala', () => {
  it('cada archivo se llama como su slug', () => {
    const files = Object.keys(import.meta.glob('./articulos/*.ts'));
    expect(files.sort()).toEqual(POSTS.map((p) => `./articulos/${p.slug}.ts`).sort());
  });

  it('títulos, descripciones y búsquedas no se repiten', () => {
    for (const key of ['title', 'description'] as const) expect(new Set(POSTS.map((p) => p[key])).size).toBe(POSTS.length);
    const queries = POSTS.flatMap((p) => (p.query ? [p.query.toLowerCase()] : []));
    expect(new Set(queries).size).toBe(queries.length);
  });

  it('dos artículos no compiten por lo mismo (títulos casi iguales)', () => {
    for (const [i, a] of POSTS.entries())
      for (const b of POSTS.slice(i + 1)) {
        const o = overlap(keyWords(a.title), keyWords(b.title));
        expect(o, `${a.slug} vs ${b.slug}`).toBeLessThan(0.8);
      }
  });

  it('los artículos nuevos son completos: texto propio, estructura, datos del sitio, salida y preguntas', () => {
    for (const p of POSTS.filter(isNew)) {
      const msg = p.slug;
      expect(p.query, msg).toBeTruthy();
      // Portada con foto real de un lugar de la guía.
      expect(PLACES.some((x) => x.id === p.cover), msg).toBe(true);
      expect(words(postText(p)).length, msg).toBeGreaterThanOrEqual(350);
      expect(p.blocks.filter((b) => b.type === 'h2').length, msg).toBeGreaterThanOrEqual(3);
      expect(p.blocks.some((b) => b.type === 'places' || b.type === 'placesWhere' || b.type === 'plans'), msg).toBe(true);
      expect(p.blocks.some((b) => b.type === 'cta'), msg).toBe(true);
      const faq = p.blocks.find((b) => b.type === 'faq');
      expect(faq && faq.type === 'faq' && faq.items.length >= 2 && faq.items.length <= 5, msg).toBe(true);
      // La primera respuesta va arriba: el artículo arranca con un párrafo, no con tarjetas.
      expect(p.blocks[0]?.type, msg).toBe('p');
    }
  });

  it('las traducciones se apuntan entre sí y son de otro idioma', () => {
    for (const p of POSTS.filter((x) => x.alternate)) {
      const other = POSTS.find((x) => x.slug === p.alternate);
      expect(other, p.slug).toBeTruthy();
      expect(other!.alternate, p.slug).toBe(p.slug);
      expect(other!.lang ?? 'es', p.slug).not.toBe(p.lang ?? 'es');
    }
  });

  it('las guías en inglés no muestran textos en español en las tarjetas de lugares', () => {
    for (const p of POSTS.filter((x) => x.lang === 'en'))
      for (const b of p.blocks) {
        expect(b.type, `${p.slug}: placesWhere y plans salen en español`).not.toMatch(/placesWhere|plans/);
        if (b.type === 'places') for (const id of b.ids) expect(b.notes?.[id], `${p.slug}: falta la nota en inglés de ${id}`).toBeTruthy();
      }
  });

  it('nada fechado en el futuro', () => {
    const tomorrow = new Date(Date.now() + 36 * 3600 * 1000).toISOString().slice(0, 10);
    for (const p of POSTS) expect(p.published <= tomorrow, p.slug).toBe(true);
  });

  it('las tablas están bien armadas (cada fila con tantas celdas como encabezados)', () => {
    for (const p of POSTS)
      for (const b of p.blocks)
        if (b.type === 'table') {
          expect(b.caption.trim(), p.slug).not.toBe('');
          expect(b.head.length, p.slug).toBeGreaterThanOrEqual(2);
          expect(b.rows.length, p.slug).toBeGreaterThanOrEqual(2);
          for (const r of b.rows) expect(r.length, `${p.slug}: ${r[0]}`).toBe(b.head.length);
        }
  });
});

// Estándar best-in-class (directiva del dueño, 02/12/2026; docs/PLAN_BLOG.md): para lo publicado o actualizado desde el 02/12/2026.
// Es el piso, no la meta.
const BEST_FROM = '2026-12-02';
describe('blog: estándar best-in-class', () => {
  // Aplica a lo publicado o actualizado desde esa fecha (las guías viejas entran cuando se las mejora).
  const posts = POSTS.filter((p) => (p.updated ?? p.published) >= BEST_FROM);
  it.skipIf(posts.length === 0)('responde primero, es completo, usa datos del sitio y tiene título que entra en Google', () => {
    for (const p of posts) {
      const msg = p.slug;
      const first = p.blocks[0];
      expect(first?.type, msg).toBe('p');
      const firstWords = first?.type === 'p' ? words(first.text).length : 0;
      expect(firstWords, `${msg}: primer párrafo`).toBeGreaterThanOrEqual(25);
      expect(firstWords, `${msg}: primer párrafo`).toBeLessThanOrEqual(70);
      expect(words(postText(p)).length, msg).toBeGreaterThanOrEqual(600);
      expect(p.blocks.filter((b) => b.type === 'h2').length, msg).toBeGreaterThanOrEqual(4);
      expect(p.blocks.filter((b) => b.type === 'places' || b.type === 'placesWhere' || b.type === 'plans').length, msg).toBeGreaterThanOrEqual(2);
      const faq = p.blocks.find((b) => b.type === 'faq');
      expect(faq?.type === 'faq' ? faq.items.length : 0, msg).toBeGreaterThanOrEqual(3);
      expect(p.title.length, `${msg}: título`).toBeLessThanOrEqual(65);
      expect(p.description.length, `${msg}: descripción`).toBeGreaterThanOrEqual(120);
      // Nada de muletillas genéricas de IA.
      expect(postText(p), msg).not.toMatch(/en conclusión|sin duda alguna|ciudad vibrante|no te lo podés perder|sumergite/i);
    }
  });
});

// GEO-06 (12/12/2026): las IAs toman respuestas de H2 escritos como pregunta con un primer párrafo directo de 40 a 60
// palabras. Vale para todas las guías, en español y en inglés (docs/PLAN_BLOG.md).
describe('blog: respuestas que las IAs pueden citar', () => {
  const count = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) ?? []).length;
  it('cada guía tiene al menos dos H2 en pregunta con respuesta directa de 40 a 60 palabras y una tabla', () => {
    for (const p of POSTS) {
      const isQuestion = (t: string) => (p.lang === 'en' ? /\?$/.test(t.trim()) : /^¿.+\?$/.test(t.trim()));
      const direct = p.blocks.filter((b, i) => {
        const next = p.blocks[i + 1];
        return b.type === 'h2' && isQuestion(b.text) && next?.type === 'p' && count(next.text) >= 40 && count(next.text) <= 60;
      });
      expect(direct.length, `${p.slug}: H2 en pregunta con primer párrafo de 40 a 60 palabras`).toBeGreaterThanOrEqual(2);
      // "De un vistazo" sale solo de los lugares de la guía (glance.ts) salvo que la guía traiga su propia tabla.
      expect(withGlance(p).blocks.some((b) => b.type === 'table'), `${p.slug}: falta el cuadro De un vistazo o una tabla`).toBe(true);
    }
  });
});
