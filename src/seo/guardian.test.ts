import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { assetsOf, auditHtml, reportMarkdown } from '../../scripts/guardian.mjs';

const URL = 'https://www.chehagamos.com/agenda';
const page = (extra = '') =>
  `<html><head><title>Agenda de Buenos Aires · Che, hagamos</title><meta name="description" content="Qué hacer hoy en Buenos Aires."><link rel="canonical" href="${URL}"><script type="application/ld+json">{"a":1}</script></head><body><h1>Agenda</h1>${extra}</body></html>`;

describe('guardián del sitio', () => {
  it('una página bien armada no tiene problemas', () => {
    expect(auditHtml(URL, page())).toEqual([]);
  });

  it('detecta lo que Google y las IAs necesitan: título, descripción, un h1, canonical y JSON-LD legible', () => {
    const bad = '<html><head><link rel="canonical" href="https://www.chehagamos.com/otra"><script type="application/ld+json">{roto</script></head><body><h1>a</h1><h1>b</h1></body></html>';
    const p = auditHtml(URL, bad).join(' | ');
    expect(p).toMatch(/sin <title>/);
    expect(p).toMatch(/sin meta description/);
    expect(p).toMatch(/2 <h1>/);
    expect(p).toMatch(/canonical apunta/);
    expect(p).toMatch(/JSON-LD/);
  });

  it('frena “app” en el texto visible, pero no WhatsApp ni Apple', () => {
    expect(auditHtml(URL, page('<p>Bajate la app</p>')).join(' ')).toMatch(/app/);
    expect(auditHtml(URL, page('<p>Mandalo por WhatsApp desde tu iPhone de Apple</p>'))).toEqual([]);
    expect(auditHtml(URL, page('<p>After Apps, en Gorriti Art Center</p>'))).toEqual([]);
    expect(auditHtml(URL, page('<p>After Apps y bajate la app</p>')).join(' ')).toMatch(/app/);
  });

  it('junta links internos e imágenes, sin anclas, externos ni la protección de emails de Cloudflare', () => {
    const html = '<a href="/agenda/hoy">x</a><a href="/blog#faq">y</a><a href="https://otro.com">z</a><a href="/cdn-cgi/l/email-protection#ab">m</a><img src="/lugares/caminito.webp">';
    const a = assetsOf(html, 'https://www.chehagamos.com');
    expect(a.links).toEqual(['https://www.chehagamos.com/agenda/hoy', 'https://www.chehagamos.com/blog']);
    expect(a.images).toEqual(['https://www.chehagamos.com/lugares/caminito.webp']);
  });

  it('el reporte dice “todo en orden” o lista cada problema', () => {
    const empty = { generatedAt: '2026-12-03T10:00:00Z', pages: 10, seconds: 5, pageProblems: [], brokenLinks: [], brokenImages: [], deadSources: [], unreachableSources: [], slow: [] };
    expect(reportMarkdown(empty)).toContain('✅ Todo en orden');
    const md = reportMarkdown({ ...empty, brokenLinks: [{ url: 'https://www.chehagamos.com/x', status: 404 }] });
    expect(md).toContain('## Links internos rotos (1)');
    expect(md).toContain('https://www.chehagamos.com/x → 404');
  });
});
