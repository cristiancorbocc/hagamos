// MED-06: la lista de eventos es una sola. Todo evento que el código manda (trackEvent o data-ev) está en EventName,
// tiene nombre snake_case y aparece en docs/ANALYTICS_EVENTOS.md; y lo que se comparte siempre lleva su marca.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const raiz = process.cwd();
const leer = (p: string) => readFileSync(join(raiz, p), 'utf8');

function archivos(dir: string, salida: string[] = []): string[] {
  for (const n of readdirSync(join(raiz, dir))) {
    const rel = `${dir}/${n}`;
    if (statSync(join(raiz, rel)).isDirectory()) archivos(rel, salida);
    else if (/\.(ts|tsx)$/.test(n) && !/\.test\./.test(n)) salida.push(rel);
  }
  return salida;
}

const declarados = [...leer('src/analytics/analytics.ts').split('export type EventName =')[1]!.split('export type EventParams')[0]!.matchAll(/\|\s*'([a-z0-9_]+)'/g)].map((m) => m[1]!);
const doc = leer('docs/ANALYTICS_EVENTOS.md');

describe('eventos de GA4 (MED-06)', () => {
  it('los nombres son snake_case y no se repiten', () => {
    expect(declarados.length).toBeGreaterThan(30);
    for (const n of declarados) expect(n).toMatch(/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/);
    expect(new Set(declarados).size).toBe(declarados.length);
  });

  it('todo data-ev y todo trackEvent del código está declarado en EventName', () => {
    const usados = new Set<string>();
    for (const f of archivos('src')) {
      const t = leer(f);
      for (const m of t.matchAll(/data-ev="([a-z0-9_]+)"/g)) usados.add(m[1]!);
      for (const m of t.matchAll(/trackEvent\(\s*['"]([a-z0-9_]+)['"]/g)) usados.add(m[1]!);
    }
    expect([...usados].filter((n) => !declarados.includes(n)).sort()).toEqual([]);
  });

  it('cada evento declarado figura en la doc de eventos', () => {
    expect(declarados.filter((n) => !doc.includes(`\`${n}\``)).sort()).toEqual([]);
  });

  it('ningún botón de WhatsApp arma el link a mano: todos pasan por whatsappHref (o ya traen utm)', () => {
    const sueltos: string[] = [];
    for (const f of archivos('src')) {
      if (f === 'src/events/agenda.ts') continue; // eventWhatsappUrl queda sin marca: la interfaz usa whatsappHref(eventWhatsappText(e), 'agenda')
      const t = leer(f);
      if (/wa\.me\/\?text=\$\{encodeURIComponent\(/.test(t) && !/utm_source=whatsapp|whatsappHref|withShareUtm|guideShareUrl|[sS]hareUrl\(|linkCartel|urlDesafio|fechaShareUrl|findeShareUrl|salidaWhatsappText|listaWhatsappText|mensajeFinde|mensajeFecha|textoCompartir/.test(t)) sueltos.push(f);
    }
    expect(sueltos).toEqual([]);
  });
});
