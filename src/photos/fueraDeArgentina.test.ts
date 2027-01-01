import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: módulo .mjs sin tipos
import { fueraDeArgentina } from '../../scripts/lib/fuera-de-argentina.mjs';
import { POOL_CREDITS } from './poolCredits';
import { POOL_INDEX } from './poolIndex';

// Orquestador, 01/01/2027: una glorieta de Singapur (musica-04) salía como foto de un trío de jazz en Retiro, una
// cancha de bolos techada en «aire libre» y un vaso vacío de Massachusetts en un bar. Las salas (`sala-*`) son fotos
// exactas y quedan afuera del control.
const enBanco = Object.entries(POOL_INDEX)
  .filter(([pool]) => !pool.startsWith('sala-'))
  .flatMap(([pool, ns]) => ns.map((n) => ({ pool, id: `${pool}-${n}`, file: POOL_CREDITS[`${pool}-${n}`]?.file ?? '' })));

describe('los bancos de fotos no muestran otros países ni lo que ya se sacó', () => {
  it('ninguna foto de banco nombra en su crédito un lugar fuera de Argentina', () => {
    expect(enBanco.length).toBeGreaterThan(300);
    expect(enBanco.filter((f) => fueraDeArgentina(f.file)).map((f) => `${f.id}: ${f.file}`)).toEqual([]);
  });

  it('ninguna foto descartada a mano (`exclude`) vuelve a su banco', () => {
    const cfg = JSON.parse(readFileSync('scripts/photo-pool.json', 'utf8')) as { pools: Record<string, { exclude?: string[] }> };
    expect(enBanco.filter((f) => cfg.pools[f.pool]?.exclude?.includes(f.file)).map((f) => f.id)).toEqual([]);
  });

  it('el detector: marca Singapur, Natick y otros alfabetos; deja pasar lo de acá', () => {
    for (const f of ['Bandstand at Singapore Botanic Gardens.jpg', 'Glass in Natick MA.jpg', '福山ラーメン.jpg', 'Bandstand - geograph.org.uk - 1.jpg']) {
      expect(fueraDeArgentina(f), f).toBeTruthy();
    }
    for (const f of ['Plaza de Cataluña, Buenos Aires.jpg', 'Plaza Francia, Recoleta.jpg', 'Puente de la Mujer y Corbeta Uruguay de noche.jpg', 'Provoleta.jpg']) {
      expect(fueraDeArgentina(f), f).toBeNull();
    }
  });
});
