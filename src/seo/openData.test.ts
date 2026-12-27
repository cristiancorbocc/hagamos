import { describe, expect, it } from 'vitest';
import { ALL_MISSIONS } from '../content/catalog';
import AGENDA from '../../content/events.json';
import type { AgendaEvent } from '../events/importer';
import { PLACES } from '../places/places';
import { headersFile, llmsTxt } from './meta';
import { openDataFiles } from './openData';

const files = openDataFiles(ALL_MISSIONS, AGENDA as AgendaEvent[], '2026-12-02');
type Dataset = { name: string; updated: string; note: string; items: Array<{ url: string }> };

describe('datos abiertos para agentes e IA', () => {
  it('publica índice, agenda, lugares, planes y guías con links absolutos al sitio', () => {
    expect(Object.keys(files).sort()).toEqual(['/api/agenda.json', '/api/consulta.json', '/api/gratis.json', '/api/guias.json', '/api/index.json', '/api/lugares.json', '/api/planes.json']);
    for (const [path, data] of Object.entries(files)) {
      // consulta.json es el resumen compacto para /mcp: se prueba en mcp.test.ts.
      if (path.endsWith('index.json') || path.endsWith('consulta.json')) continue;
      const d = data as Dataset;
      expect(d.updated).toBe('2026-12-02');
      expect(d.note).toMatch(/confirmalos/);
      expect(d.items.length, path).toBeGreaterThan(0);
      for (const item of d.items) expect(item.url, path).toMatch(/^https:\/\/www\.chehagamos\.com\//);
    }
    expect((files['/api/lugares.json'] as Dataset).items).toHaveLength(PLACES.length);
  });

  it('nada de datos personales ni precios inventados', () => {
    const text = JSON.stringify(files);
    expect(text).not.toMatch(/@gmail|\$\s?\d|pesos/i);
  });

  it('se anuncian en llms.txt y se pueden leer desde otros sitios (CORS)', () => {
    expect(llmsTxt([])).toContain('https://www.chehagamos.com/api/agenda.json');
    expect(headersFile()).toContain('/api/*\n  Access-Control-Allow-Origin: *');
  });
});
