import { describe, expect, it } from 'vitest';
import { ALL_MISSIONS } from '../content/catalog';
import { POSTS } from '../blog/posts';
import { llmsTxt, headTags, seoPages } from './meta';
import { longDate, markdownFiles, postMarkdown } from './markdown';

const published = POSTS.filter((p) => p.status === 'published');
const files = markdownFiles(ALL_MISSIONS);

describe('guías en Markdown para modelos de lenguaje', () => {
  it('hay un .md por guía publicada y un llms-full.txt con todas', () => {
    for (const p of published) expect(files[`blog/${p.slug}.md`], p.slug).toBeTruthy();
    expect(Object.keys(files).filter((f) => f.endsWith('.md')).length).toBe(published.length);
    for (const p of published) expect(files['llms-full.txt']).toContain(`https://www.chehagamos.com/blog/${p.slug}`);
    expect(POSTS.filter((p) => p.status === 'draft').every((p) => !files[`blog/${p.slug}.md`])).toBe(true);
  });

  it('cada guía trae título, URL para citar, fechas, texto, tablas y preguntas', () => {
    for (const p of published) {
      const md = postMarkdown(p, ALL_MISSIONS);
      expect(md.startsWith(`# ${p.title}\n`), p.slug).toBe(true);
      expect(md).toContain(`URL: https://www.chehagamos.com/blog/${p.slug}`);
      if (p.lang === 'en') expect(md).toContain(`Published: ${p.published}`);
      else expect(md).toContain(`Publicado: ${longDate(p.published)}`);
      if (p.verified && p.lang !== 'en') expect(md).toContain(`verificados el ${longDate(p.verified)}`);
      for (const s of p.sources ?? []) expect(md, p.slug).toContain(`[${s.name}](${s.url})`);
      for (const b of p.blocks) {
        if (b.type === 'p') expect(md, p.slug).toContain(b.text);
        if (b.type === 'h2') expect(md, p.slug).toContain(`## ${b.text}`);
        if (b.type === 'table') expect(md, p.slug).toContain(`| ${b.head.join(' | ')} |`);
        if (b.type === 'faq') for (const i of b.items) expect(md, p.slug).toContain(`### ${i.q}`);
      }
      expect(md).not.toMatch(/<[a-z]/i);
    }
  });

  it('las tarjetas de lugares y planes pasan como enlaces absolutos', () => {
    const p = published.find((x) => x.blocks.some((b) => b.type === 'places'))!;
    expect(postMarkdown(p, ALL_MISSIONS)).toMatch(/- \[[^\]]+\]\(https:\/\/www\.chehagamos\.com\/lugares\/[a-z0-9-]+\) \(/);
    const q = published.find((x) => x.blocks.some((b) => b.type === 'plans'))!;
    expect(postMarkdown(q, ALL_MISSIONS)).toMatch(/- \[[^\]]+\]\(https:\/\/www\.chehagamos\.com\/idea\//);
  });

  it('cada página de guía anuncia su versión Markdown y llms.txt las lista', () => {
    const page = seoPages(ALL_MISSIONS, []).find((x) => x.path === `/blog/${published[0]!.slug}`)!;
    expect(headTags(page)).toContain(`<link rel="alternate" type="text/markdown" href="https://www.chehagamos.com/blog/${published[0]!.slug}.md" />`);
    const txt = llmsTxt(ALL_MISSIONS);
    expect(txt).toContain('## Guías');
    expect(txt).toContain('https://www.chehagamos.com/llms-full.txt');
    for (const p of published) expect(txt).toContain(`https://www.chehagamos.com/blog/${p.slug}.md`);
  });

  it('fechas largas en castellano', () => {
    expect(longDate('2026-12-02')).toBe('2 de diciembre de 2026');
  });
});
