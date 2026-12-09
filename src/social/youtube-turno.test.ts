// YouTube en hora y sin duplicados (auditoría RED-01 y RED-02, 09/12/2026): una red más dentro del bucle del turno, y
// antes de subir mira el registro y el canal (huella de la pieza o el mismo título).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { EARLY_MIN, YT_DAILY, YT_POR_CORRIDA, decidirYoutube, huellaYoutube, yaEnElCanal, youtubeSinDuplicar, ytMetadata } from '../../scripts/social/publish.mjs';

const versus = JSON.parse(readFileSync('content/social/ejemplos/versus.json', 'utf8'));
const pieza = { ...versus, date: '2026-12-09', publishAt: '12:30' };
const stem = '2026-12-09';
const titulo: string = ytMetadata(pieza, 'public', stem).snippet.title;
const enCanal = (extra = {}) => ({ id: 'XoImPdG7Ysk', title: titulo, tags: [huellaYoutube(stem)], publishedAt: '2026-12-09T15:30:36Z', privacy: 'public', ...extra });

describe('YouTube sin duplicados (RED-01)', () => {
  it('cada Short lleva una etiqueta invisible con el nombre de su pieza (la huella)', () => {
    const m = ytMetadata(pieza, 'public', stem);
    expect(m.snippet.tags).toContain('chehagamos-2026-12-09');
    expect(m.snippet.tags.join(',').length).toBeLessThan(500);
    // Sin pieza (ejemplos de formato) no hay huella.
    expect(ytMetadata(pieza).snippet.tags.some((t: string) => t.startsWith('chehagamos-'))).toBe(false);
  });

  it('reconoce la pieza en el canal por la huella o por el mismo título (sin importar tildes, mayúsculas ni #Shorts)', () => {
    expect(yaEnElCanal({ stem, titulo }, [enCanal()])).toMatchObject({ por: 'huella', deOtraPieza: null });
    const viejo = { id: 'tOOdv31Kdro', title: titulo.toUpperCase().replace(' #Shorts', ''), tags: [], publishedAt: '2026-12-09T15:42:16Z' };
    expect(yaEnElCanal({ stem, titulo }, [viejo])).toMatchObject({ por: 'título', video: { id: 'tOOdv31Kdro' } });
    expect(yaEnElCanal({ stem, titulo }, [{ ...viejo, title: 'Otro Short distinto #Shorts' }])).toBeNull();
    // El título repetido de un video que ya es de otra pieza: no es esta, pero tampoco se sube otro igual.
    expect(yaEnElCanal({ stem, titulo }, [viejo], { tOOdv31Kdro: '2026-12-02-3' })).toMatchObject({ deOtraPieza: '2026-12-02-3' });
  });

  it('registro perdido: si la pieza ya está en el canal, cero subidas y queda anotada con su id', async () => {
    const subir = vi.fn();
    const canal = vi.fn(async () => [enCanal()]);
    // La corrida no tiene YouTube en su registro (se perdió), pero el Short ya está en el canal.
    const r = await youtubeSinDuplicar({ stem, post: pieza, published: { instagram: { id: 'ig' } }, canal, subir });
    expect(subir).not.toHaveBeenCalled();
    expect(r.subio).toBe(false);
    expect(r.registro).toMatchObject({ id: 'XoImPdG7Ysk', url: 'https://www.youtube.com/shorts/XoImPdG7Ysk', at: '2026-12-09T15:30:36Z' });
    expect(r.registro.recuperado).toMatch(/ya estaba en el canal \(por huella\)/);
  });

  it('un título repetido de otra pieza no se sube y queda como omitido, con el motivo', async () => {
    const subir = vi.fn();
    const r = await youtubeSinDuplicar({ stem, post: pieza, canal: async () => [enCanal({ id: 'IH5IphQsGmI', tags: [] })], subir, ajenos: { IH5IphQsGmI: '2026-12-08' } });
    expect(subir).not.toHaveBeenCalled();
    expect(r.registro.id).toBeUndefined();
    expect(r.registro.omitido).toMatch(/mismo título.*IH5IphQsGmI.*2026-12-08/);
  });

  it('si main ya tiene la subida en el registro, ni consulta el canal', async () => {
    const canal = vi.fn();
    const subir = vi.fn();
    const r = await youtubeSinDuplicar({ stem, post: pieza, published: { youtube: { id: 'XoImPdG7Ysk' } }, canal, subir });
    expect(canal).not.toHaveBeenCalled();
    expect(subir).not.toHaveBeenCalled();
    expect(r.registro.id).toBe('XoImPdG7Ysk');
  });

  it('si no está en ningún lado, sube una sola vez y anota título y huella', async () => {
    const subir = vi.fn(async () => ({ id: 'nuevo', url: 'https://www.youtube.com/shorts/nuevo', at: 'ahora' }));
    const r = await youtubeSinDuplicar({ stem, post: pieza, published: {}, canal: async () => [enCanal({ id: 'otro', title: 'Otro #Shorts', tags: ['chehagamos-2026-12-08'] })], subir });
    expect(subir).toHaveBeenCalledTimes(1);
    expect(r).toMatchObject({ subio: true, registro: { id: 'nuevo', titulo, huella: 'chehagamos-2026-12-09' } });
  });
});

describe('YouTube dentro del turno (RED-02)', () => {
  const a = (time: string, date = '2026-12-09') => ({ date, time });

  it('sube en su turno aunque ninguna otra red haya salido todavía (ya no espera a Instagram)', () => {
    expect(decidirYoutube(pieza, {}, a('12:27'))).toEqual({ sube: true, atrasada: false });
    expect(decidirYoutube(pieza, { instagram: { id: 'ig' } }, a('12:30'))).toEqual({ sube: true, atrasada: false });
  });

  it('mismo margen que las otras redes: desde 10 min antes hasta 6 h después, una sola vez y nunca de otro día', () => {
    expect(decidirYoutube(pieza, {}, a('12:19'))).toBeNull();
    expect(decidirYoutube(pieza, {}, a(`12:${String(30 - EARLY_MIN).padStart(2, '0')}`))).toMatchObject({ sube: true });
    expect(decidirYoutube(pieza, {}, a('18:30'))).toMatchObject({ sube: true, atrasada: true });
    expect(decidirYoutube(pieza, {}, a('18:31'))).toBeNull();
    expect(decidirYoutube(pieza, {}, a('12:30', '2026-12-10'))).toBeNull();
    expect(decidirYoutube(pieza, { youtube: { id: 'ya' } }, a('12:42'))).toBeNull();
    expect(decidirYoutube({ ...pieza, youtube: { skip: true } }, {}, a('12:30'))).toBeNull();
  });

  it('lo atrasado se pone al día de a YT_POR_CORRIDA por corrida; lo que está en hora nunca espera', () => {
    expect(decidirYoutube(pieza, {}, a('13:00'), { atrasadasEnCorrida: YT_POR_CORRIDA - 1 })).toMatchObject({ sube: true, atrasada: true });
    expect(decidirYoutube(pieza, {}, a('13:00'), { atrasadasEnCorrida: YT_POR_CORRIDA })).toMatchObject({ sube: false });
    expect(decidirYoutube(pieza, {}, a('12:35'), { atrasadasEnCorrida: 99 })).toEqual({ sube: true, atrasada: false });
  });

  it('no sube con el tope del día, esperando la auditoría ni sin video (eso último es una falla a la vista)', () => {
    expect(decidirYoutube(pieza, {}, a('12:30'), { quedanHoy: 0 })).toMatchObject({ sube: false, motivo: expect.stringContaining(String(YT_DAILY)) });
    expect(decidirYoutube(pieza, {}, a('12:30'), { esperandoAuditoria: true })).toMatchObject({ sube: false });
    expect(decidirYoutube(pieza, {}, a('12:30'), { hayVideo: false })).toMatchObject({ sube: false, falla: true });
  });
});
