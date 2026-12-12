import { describe, expect, it } from 'vitest';
import { ACCIONES, TAMANO, intersecta, linkCartel, lugarLibre, planDePagina, posicionesEnBorde } from './escenas';

/** Generador repetible para probar muchas páginas. */
function semilla(s: number) {
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('Albus se asoma', () => {
  it('aparece al menos 2 veces por página, sin repetir lo que hace, y el cartel nunca es lo primero', () => {
    const r = semilla(7);
    let carteles = 0;
    for (let k = 0; k < 500; k++) {
      const plan = planDePagina(r);
      expect(plan.length).toBeGreaterThanOrEqual(2);
      expect(plan.length).toBeLessThanOrEqual(3);
      expect(new Set(plan).size).toBe(plan.length);
      expect(plan[0]).not.toBe('cartel');
      if (plan.includes('cartel')) carteles++;
    }
    expect(carteles).toBeGreaterThan(200);
    expect(carteles).toBeLessThan(400);
  });

  it('cambia de lugar: no siempre en el mismo punto del borde', () => {
    const r = semilla(3);
    const primeros = new Set(Array.from({ length: 30 }, () => posicionesEnBorde(0, 400, TAMANO.asoma.ancho, r)[0]));
    expect(primeros.size).toBeGreaterThan(1);
    for (const a of ACCIONES) {
      for (const x of posicionesEnBorde(0, 400, TAMANO[a].ancho, r)) {
        expect(x).toBeGreaterThanOrEqual(20);
        expect(x + TAMANO[a].ancho).toBeLessThanOrEqual(380);
      }
    }
    expect(posicionesEnBorde(0, 120, TAMANO.cartel.ancho)).toEqual([]);
  });

  it('nunca tapa algo ocupado ni se mete debajo de la cabecera', () => {
    const boton = { left: 100, top: 100, right: 200, bottom: 140 };
    expect(intersecta({ left: 150, top: 120, right: 210, bottom: 160 }, boton)).toBe(true);
    expect(lugarLibre({ left: 300, top: 300, right: 364, bottom: 344 }, [boton], 400, 800)).toBe(true);
    expect(lugarLibre({ left: 150, top: 120, right: 214, bottom: 164 }, [boton], 400, 800)).toBe(false);
    expect(lugarLibre({ left: 300, top: 40, right: 364, bottom: 84 }, [], 400, 800, 64)).toBe(false);
    expect(lugarLibre({ left: 350, top: 300, right: 414, bottom: 344 }, [], 400, 800)).toBe(false);
  });

  it('el cartel comparte la página por WhatsApp con su propia UTM', () => {
    const link = linkCartel('https://www.chehagamos.com', '/agenda?x=1', 'Agenda');
    expect(link.startsWith('https://wa.me/?text=')).toBe(true);
    const texto = decodeURIComponent(link.split('text=')[1] ?? '');
    expect(texto).toBe('Che, mirá esto: Agenda\nhttps://www.chehagamos.com/agenda?utm_source=whatsapp&utm_medium=share&utm_campaign=albus');
  });
});
