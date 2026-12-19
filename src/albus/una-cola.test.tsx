// Dueño, 15/12/2026: «Albus tiene dos colas! Arreglalo y que no vuelva a pasar». La punta de cola suelta (.ap-cola) era
// del Albus viejo, que escondía la suya detrás de la tarjeta; Albus 2.0 la lleva en alto y se veían dos.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AlbusDibujo, type BocaAlbus, type OjosAlbus, type PataAlbus } from './AlbusDibujo';
import { hayAlbusALaVista } from './escenas';

const SRC = resolve(__dirname, '..');
const archivos = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? archivos(p) : /\.(tsx|ts|css)$/.test(f) && !/\.test\./.test(f) ? [p] : [];
  });

describe('Albus tiene una sola cola', () => {
  it('el dibujo lleva exactamente una cola en todas sus poses', () => {
    const ojos: OjosAlbus[] = ['abierto', 'feliz', 'cerrado', 'guino'];
    const bocas: BocaAlbus[] = ['sonrisa', 'abierta', 'o'];
    const patas: PataAlbus[] = ['saluda', 'senala', 'baja'];
    for (const o of ojos)
      for (const b of bocas)
        for (const p of patas) expect(renderToStaticMarkup(<AlbusDibujo ojos={o} boca={b} pata={p} />).match(/class="ab-cola"/g)).toHaveLength(1);
  });

  it('nadie le suma otra cola por fuera del dibujo (sitio y juegos)', () => {
    const conColaSuelta = archivos(SRC).filter((f) => /ap-cola|aj-cola|cola-suelta/.test(readFileSync(f, 'utf8')));
    expect(conColaSuelta).toEqual([]);
  });

  // Dueño, 19/12/2026: «Albus aparece con dos colas… no quiero que vuelva a pasar». Era el Albus que se asoma encimado
  // a un Albus fijo (portada, Armá tu salida): dos gatos, dos colas. Ahora, si hay uno fijo a la vista, el otro espera.
  it('el Albus que se asoma no aparece si ya hay un Albus fijo a la vista', () => {
    const img = (top: number, hidden = false) => ({
      hidden,
      getBoundingClientRect: () => ({ top, bottom: top + 72, left: 10, right: 82, width: 72, height: 72 }),
    });
    const doc = (els: ReturnType<typeof img>[]) => ({ querySelectorAll: () => els as unknown as NodeListOf<Element> }) as unknown as Document;
    expect(hayAlbusALaVista(doc([img(100)]), 800, 400)).toBe(true);
    expect(hayAlbusALaVista(doc([img(2000)]), 800, 400)).toBe(false); // más abajo, fuera de la vista
    expect(hayAlbusALaVista(doc([img(100, true)]), 800, 400)).toBe(false);
    expect(hayAlbusALaVista(doc([]), 800, 400)).toBe(false);
  });

  it('el Companero consulta la regla antes de asomarse', () => {
    expect(readFileSync(resolve(SRC, 'albus/Companero.tsx'), 'utf8')).toMatch(/hayAlbusALaVista\(document/);
  });
});
