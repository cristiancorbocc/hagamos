// YouTube en hora y sin duplicados (auditoría RED-01 y RED-02, 09/12/2026): una red más dentro del bucle del turno, y
// antes de subir mira el registro y el canal (huella de la pieza o el mismo título).
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { EARLY_MIN, YT_DAILY, YT_POR_CORRIDA, anotacionGithub, decidirYoutube, esCuotaYoutube, esTopeDelCanal, huellaYoutube, yaEnElCanal, youtubeSinDuplicar, ytMetadata, ytUpload } from '../../scripts/social/publish.mjs';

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

  it('un video dado de baja por el dueño no cuenta: la versión corregida se sube (27/12/2026)', async () => {
    const subir = vi.fn(async () => ({ id: 'NUEVO' }));
    const r = await youtubeSinDuplicar({ stem, post: pieza, canal: async () => [enCanal()], subir, bajas: ['XoImPdG7Ysk'] });
    expect(subir).toHaveBeenCalledOnce();
    expect(r).toMatchObject({ subio: true, registro: { id: 'NUEVO' } });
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

describe('YouTube: si rechaza la huella, la pieza sale igual (09/12/2026, turno de las 17:30)', () => {
  afterEach(() => vi.unstubAllGlobals());
  const video = () => {
    const f = join(mkdtempSync(join(tmpdir(), 'yt-')), 'pieza.mp4');
    writeFileSync(f, Buffer.from('video de prueba'));
    return f;
  };
  const rechazo = { error: { message: 'The request metadata specifies invalid video keywords.' } };
  // Lo que respondió YouTube en las corridas de las 17:30 a las 18:53 del 09/12 (tope de subidas del canal).
  const tope = { error: { message: 'The user has exceeded the number of videos they may upload.', errors: [{ reason: 'uploadLimitExceeded' }] } };
  /** fetch falso: los pedidos de subida responden en orden lo que dice `pedidos`; la subida y el estado, siempre bien. */
  const youtubeFalso = (pedidos: Array<'bien' | 'rechazo' | 'tope'>) => {
    const cuerpos: Array<{ snippet: { tags: string[] } }> = [];
    const fetch = vi.fn(async (url: string, opciones: { body?: string } = {}) => {
      if (url.includes('uploadType=resumable')) {
        cuerpos.push(JSON.parse(String(opciones.body)));
        const r = pedidos.shift();
        if (r === 'bien') return new Response(null, { status: 200, headers: { location: 'https://subida.example/sesion' } });
        return new Response(JSON.stringify(r === 'tope' ? tope : rechazo), { status: 400 });
      }
      if (url.startsWith('https://subida.example/')) return new Response(JSON.stringify({ id: 'NUEVO1', status: { privacyStatus: 'public' } }), { status: 200 });
      return new Response(JSON.stringify({ items: [{ status: { privacyStatus: 'public' } }] }), { status: 200 });
    });
    vi.stubGlobal('fetch', fetch);
    return { fetch, cuerpos };
  };

  it('pide con la huella; si YouTube la rechaza, pide una vez más sin ella, sube y deja el motivo anotado', async () => {
    const { cuerpos } = youtubeFalso(['rechazo', 'bien']);
    const up = await ytUpload(pieza, video(), 'token', stem);
    expect(cuerpos).toHaveLength(2);
    expect(cuerpos[0]?.snippet.tags).toContain(huellaYoutube(stem));
    expect(cuerpos[1]?.snippet.tags).not.toContain(huellaYoutube(stem));
    expect(up).toMatchObject({ id: 'NUEVO1', sinHuella: expect.stringContaining('invalid video keywords') });
    // El registro no dice que tiene huella si salió sin ella (el control sigue por título).
    const r = await youtubeSinDuplicar({ stem, post: pieza, published: {}, canal: async () => [], subir: async () => up });
    expect(r.registro).toMatchObject({ id: 'NUEVO1', titulo, huella: null });
  });

  it('si la huella pasa, un solo pedido y nada anotado de más', async () => {
    const { cuerpos } = youtubeFalso(['bien']);
    const up = await ytUpload(pieza, video(), 'token', stem);
    expect(cuerpos).toHaveLength(1);
    expect(up.sinHuella).toBeUndefined();
  });

  it('con el tope de subidas del canal no insiste sin la huella: un solo pedido y la falla corta YouTube en la corrida', async () => {
    const { cuerpos } = youtubeFalso(['tope', 'bien']);
    const falla = await ytUpload(pieza, video(), 'token', stem).catch((e: Error) => e.message);
    expect(cuerpos).toHaveLength(1);
    expect(falla).toMatch(/exceeded the number of videos/);
    expect(esCuotaYoutube(falla)).toBe(true);
    expect(esTopeDelCanal(falla)).toBe(true);
    expect(esTopeDelCanal('The request cannot be completed because you have exceeded your quota.')).toBe(false);
    expect(esCuotaYoutube('The request cannot be completed because you have exceeded your quota.')).toBe(true);
  });

  it('si también falla sin la huella, la falla trae los dos motivos', async () => {
    youtubeFalso(['rechazo', 'rechazo']);
    await expect(ytUpload(pieza, video(), 'token', stem)).rejects.toThrow(/no aceptó el pedido de subida: .*invalid video keywords.*\(con la huella: .*invalid video keywords/);
  });
});

describe('Resumen del turno a la vista (el log pide admin)', () => {
  it('una sola línea por anotación, sin saltos que abran otro comando y sin tokens', () => {
    const a = anotacionGithub('error', 'No se pudo publicar', 'YouTube (2026-12-09-2): 100% mal\n::warning::inyectado\nGET https://x?access_token=EAAB123&y=1 Bearer ya29.abc');
    expect(a.startsWith('::error title=No se pudo publicar::')).toBe(true);
    expect(a).not.toMatch(/[\r\n]/);
    expect(a).toContain('100%25 mal%0A::warning::inyectado');
    expect(a).not.toMatch(/EAAB123|ya29\.abc/);
    expect(a).toContain('access_token=***');
    expect(anotacionGithub('notice', 'Turno: 17:30, en hora', 'ok')).toBe('::notice title=Turno%3A 17%3A30%2C en hora::ok');
  });
});
