import { describe, expect, it } from 'vitest';
import {
  LARGO,
  REDIRECT_EMPRESA,
  DOMINIO,
  codigoDeVuelta,
  cuerpoFotos,
  cuerpoVideo,
  dominioTikTok,
  empresaApi,
  empresaReady,
  empresaToken,
  esperarPublicacion,
  etiquetaIA,
  etiquetasComerciales,
  linkDeAutorizacion,
  modoTikTok,
  problemasDeAjustes,
  publicarEmpresa,
  textoFotos,
  textoVideo,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/tiktok-empresa.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { engagementOf, ttEstado, ttMotivo, ttSinConfirmar } from '../../scripts/social/publish.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { findSecrets } from '../../scripts/security/gate.mjs';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Llamada = { url: URL; method: string; headers: Record<string, string>; body: any };
const CRED = { TIKTOK_EMPRESA_APP_ID: 'app', TIKTOK_EMPRESA_SECRET: 'secreto', TIKTOK_EMPRESA_REFRESH_TOKEN: 'refresh' };
const AJUSTES = { privacy_level_options: ['PUBLIC_TO_EVERYONE', 'MUTUAL_FOLLOW_FRIENDS', 'SELF_ONLY'], comment_disabled: false, duet_disabled: false, stitch_disabled: false, max_video_post_duration_sec: 600 };
const pieza = (extra: Record<string, any> = {}) => ({
  date: '2026-12-10',
  publishAt: '12:30',
  music: 'ninguna',
  slides: [{ title: 'Gancho', credit: 'Foto: Fulano, Wikimedia Commons, CC BY-SA 4.0' }],
  tiktok: { format: 'video', title: 'Planes gratis en Palermo', caption: 'Tres planes gratis para hoy en Palermo. ¿Cuál elegís? #buenosaires #planes' },
  ...extra,
});

/** fetch falso: responde en orden según el endpoint y guarda cada llamada. */
function fetchFalso(respuestas: Record<string, any[]>) {
  const llamadas: Llamada[] = [];
  const impl = async (url: URL, init: any) => {
    const path = url.pathname.replace('/open_api/v1.3', '');
    llamadas.push({ url, method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : undefined });
    const cola = respuestas[path] ?? [];
    const r = cola.length > 1 ? cola.shift() : cola[0];
    if (!r) throw new Error(`sin respuesta para ${path}`);
    return { ok: r.http ? r.http < 400 : true, status: r.http ?? 200, json: async () => r.body ?? { code: 0, message: 'OK', data: r.data ?? {} } };
  };
  return { impl, llamadas };
}
const dormir = async () => {};

describe('TikTok directo por la Accounts API: modo', () => {
  it('sin pedirlo, o sin las tres credenciales, sigue en bandeja', () => {
    expect(modoTikTok({})).toEqual({ modo: 'bandeja' });
    expect(modoTikTok({ ...CRED })).toEqual({ modo: 'bandeja' });
    expect(modoTikTok({ TIKTOK_MODE: 'bandeja', ...CRED })).toEqual({ modo: 'bandeja' });
    const sinSecreto = modoTikTok({ TIKTOK_MODE: 'directo', TIKTOK_EMPRESA_APP_ID: 'app', TIKTOK_EMPRESA_REFRESH_TOKEN: 'r' });
    expect(sinSecreto.modo).toBe('bandeja');
    expect(sinSecreto.aviso).toMatch(/faltan las credenciales/);
    expect(empresaReady({ TIKTOK_EMPRESA_APP_ID: 'app' })).toBe(false);
  });
  it('con TIKTOK_MODE=directo y las credenciales, publica directo', () => {
    expect(modoTikTok({ TIKTOK_MODE: ' Directo ', ...CRED })).toEqual({ modo: 'directo' });
  });
});

describe('TikTok directo: etiquetas que pide TikTok', () => {
  it('recomendación editorial: sin etiqueta comercial (igual que hoy desde la bandeja)', () => {
    expect(etiquetasComerciales(pieza())).toEqual({ is_brand_organic: false, is_branded_content: false });
  });
  it('pieza paga o con canje: Colaboración pagada; pieza que promociona la marca: Contenido promocional', () => {
    expect(etiquetasComerciales(pieza({ patrocinado: { marca: 'X' } }))).toEqual({ is_brand_organic: false, is_branded_content: true });
    expect(etiquetasComerciales(pieza({ tiktok: { ...pieza().tiktok, promocional: true } }))).toEqual({ is_brand_organic: true, is_branded_content: false });
  });
  it('etiqueta de IA: automática con voz sintética; el dueño puede forzarla', () => {
    expect(etiquetaIA({ voz: 'es-AR-ElenaNeural', motorVoz: 'edge' }, {})).toBe(true);
    expect(etiquetaIA({ voz: 'elena', motorVoz: 'chatterbox' }, {})).toBe(true);
    expect(etiquetaIA({ voz: null, motorVoz: null }, {})).toBe(false);
    expect(etiquetaIA({ voz: 'dueño', motorVoz: 'grabada' }, {})).toBe(false);
    expect(etiquetaIA({ voz: 'es-AR-ElenaNeural', motorVoz: 'edge' }, { TIKTOK_ETIQUETA_IA: 'no' })).toBe(false);
    expect(etiquetaIA({}, { TIKTOK_ETIQUETA_IA: 'sí' })).toBe(true);
  });
});

describe('TikTok directo: textos', () => {
  it('el video lleva su texto de TikTok y los créditos de las fotos, sin pasar 2200', () => {
    const t = textoVideo(pieza());
    expect(t.startsWith('Tres planes gratis')).toBe(true);
    expect(t.endsWith('Fotos: Wikimedia Commons')).toBe(true);
    const largo = textoVideo(pieza({ tiktok: { format: 'video', title: 'x', caption: 'palabra '.repeat(400) } }));
    expect(largo.length).toBeLessThanOrEqual(LARGO.videoTexto);
    expect(largo.endsWith('Fotos: Wikimedia Commons')).toBe(true);
  });
  it('las fotos llevan título de hasta 90 y su texto', () => {
    const { title, caption } = textoFotos(pieza({ tiktok: { format: 'photo', title: 'T'.repeat(120), caption: 'Texto del carrusel' } }));
    expect(title.length).toBeLessThanOrEqual(LARGO.fotoTitulo);
    expect(caption).toContain('Texto del carrusel');
  });
});

describe('TikTok directo: ajustes de la cuenta', () => {
  it('frena si la cuenta es privada o el video es más largo que lo permitido', () => {
    expect(problemasDeAjustes(AJUSTES, { duracionSeg: 20 })).toEqual([]);
    expect(problemasDeAjustes({ privacy_level_options: ['FOLLOWER_OF_CREATOR', 'SELF_ONLY'] }, {})[0]).toMatch(/privada/);
    expect(problemasDeAjustes({ ...AJUSTES, max_video_post_duration_sec: 15 }, { duracionSeg: 20 })[0]).toMatch(/hasta 15 s/);
  });
});

describe('TikTok directo: cuerpos de publicación', () => {
  it('video: campos obligatorios, interacciones según la cuenta, portada y etiqueta de IA', () => {
    const c = cuerpoVideo({ businessId: 'oid', post: pieza(), videoUrl: 'https://www.chehagamos.com/redes/v/2026-12-10.mp4', portadaMs: 100.4, ajustes: { ...AJUSTES, duet_disabled: true }, ia: true });
    expect(c.business_id).toBe('oid');
    expect(c.video_url).toBe('https://www.chehagamos.com/redes/v/2026-12-10.mp4');
    expect(c.post_info).toMatchObject({ is_brand_organic: false, is_branded_content: false, disable_comment: false, disable_duet: true, disable_stitch: false, thumbnail_offset: 100, is_ai_generated: true });
    const sinIA = cuerpoVideo({ businessId: 'oid', post: pieza(), videoUrl: 'u', ajustes: AJUSTES });
    expect(sinIA.post_info).not.toHaveProperty('is_ai_generated');
    expect(sinIA.post_info).not.toHaveProperty('thumbnail_offset');
  });
  it('fotos: públicas, con música de TikTok, sin dúo ni stitch y hasta 35 imágenes', () => {
    const imgs = Array.from({ length: 40 }, (_, i) => `https://www.chehagamos.com/redes/p/x/${i}.jpg`);
    const c = cuerpoFotos({ businessId: 'oid', post: pieza({ tiktok: { format: 'photo', title: 'Título', caption: 'Texto' } }), images: imgs, ajustes: { ...AJUSTES, comment_disabled: true } });
    expect(c.photo_images).toHaveLength(LARGO.fotos);
    expect(c.photo_cover_index).toBe(0);
    expect(c.post_info).toMatchObject({ privacy_level: 'PUBLIC_TO_EVERYONE', auto_add_music: true, disable_comment: true, is_brand_organic: false, is_branded_content: false });
    expect(c.post_info).not.toHaveProperty('disable_duet');
  });
});

describe('TikTok directo: llamadas a la API', () => {
  it('el token va en la cabecera Access-Token, nunca en la dirección', async () => {
    const f = fetchFalso({ '/business/video/settings/': [{ data: AJUSTES }] });
    const data = await empresaApi('/business/video/settings/', { token: 'TOKEN-SECRETO', query: { business_id: 'oid' }, fetchImpl: f.impl });
    expect(data).toEqual(AJUSTES);
    expect(f.llamadas[0]!.headers['Access-Token']).toBe('TOKEN-SECRETO');
    expect(f.llamadas[0]!.url.toString()).not.toContain('TOKEN-SECRETO');
    expect(f.llamadas[0]!.url.searchParams.get('business_id')).toBe('oid');
  });
  it('un código distinto de 0 es error, con el código de TikTok', async () => {
    const f = fetchFalso({ '/business/video/publish/': [{ body: { code: 40001, message: 'Invalid params' } }] });
    await expect(empresaApi('/business/video/publish/', { token: 't', method: 'POST', json: {}, fetchImpl: f.impl })).rejects.toMatchObject({ code: 40001 });
  });
  it('renueva el acceso con el refresh token y exige el permiso video.publish', async () => {
    const ok = fetchFalso({ '/tt_user/oauth2/refresh_token/': [{ data: { access_token: 'a', open_id: 'oid', refresh_token: 'refresh', scope: 'user.info.basic,video.publish,video.list' } }] });
    expect((await empresaToken(CRED, ok.impl)).open_id).toBe('oid');
    expect(ok.llamadas[0]!.body).toEqual({ client_id: 'app', client_secret: 'secreto', grant_type: 'refresh_token', refresh_token: 'refresh' });
    const sinPermiso = fetchFalso({ '/tt_user/oauth2/refresh_token/': [{ data: { access_token: 'a', open_id: 'oid', scope: 'user.info.basic' } }] });
    await expect(empresaToken(CRED, sinPermiso.impl)).rejects.toThrow(/video\.publish/);
  });
  it('espera hasta que TikTok termina de procesar', async () => {
    const f = fetchFalso({ '/business/publish/status/': [{ data: { status: 'PROCESSING_DOWNLOAD' } }, { data: { status: 'PUBLISH_COMPLETE', post_ids: ['123'] } }] });
    const e = await esperarPublicacion({ token: 't', businessId: 'oid', publishId: 'v_pub_url~1', fetchImpl: f.impl, dormir });
    expect(e).toEqual({ status: 'PUBLISH_COMPLETE', post_ids: ['123'] });
    expect(f.llamadas).toHaveLength(2);
    const lento = fetchFalso({ '/business/publish/status/': [{ data: { status: 'PROCESSING_DOWNLOAD' } }] });
    expect((await esperarPublicacion({ token: 't', businessId: 'oid', publishId: 'p', intentos: 3, fetchImpl: lento.impl, dormir })).status).toBe('PROCESSING_DOWNLOAD');
    expect(lento.llamadas).toHaveLength(3);
  });
});

describe('TikTok directo: publicación completa', () => {
  const video = 'public/redes/v/no-existe.mp4';
  it('lee los ajustes, publica y deja el registro con las etiquetas', async () => {
    const f = fetchFalso({
      '/business/video/settings/': [{ data: AJUSTES }],
      '/business/video/publish/': [{ data: { share_id: 'v_pub_url~v1.1' } }],
      '/business/publish/status/': [{ data: { status: 'PUBLISH_COMPLETE', post_ids: ['7400'] } }],
    });
    const r = await publicarEmpresa({ post: pieza(), images: [], videoUrl: 'https://www.chehagamos.com/redes/v/x.mp4', videoFile: video, token: 't', businessId: 'oid', env: {}, fetchImpl: f.impl, dormir });
    expect(r).toMatchObject({ publish_id: 'v_pub_url~v1.1', mode: 'directo', api: 'empresa', format: 'video', estado: 'PUBLISH_COMPLETE', post_ids: ['7400'], etiquetas: { ia: false, promocional: false, pagado: false } });
    expect(f.llamadas.map((l) => l.url.pathname.replace('/open_api/v1.3', ''))).toEqual(['/business/video/settings/', '/business/video/publish/', '/business/publish/status/']);
    expect(f.llamadas[1]!.body.post_info.caption).toContain('Tres planes gratis');
  });
  it('si la cuenta está privada no manda nada; si TikTok falla, avisa el motivo', async () => {
    const privada = fetchFalso({ '/business/video/settings/': [{ data: { privacy_level_options: ['SELF_ONLY'] } }] });
    await expect(publicarEmpresa({ post: pieza(), images: [], videoUrl: 'u', videoFile: video, token: 't', businessId: 'oid', env: {}, fetchImpl: privada.impl, dormir })).rejects.toThrow(/privada/);
    expect(privada.llamadas).toHaveLength(1);
    const falla = fetchFalso({
      '/business/video/settings/': [{ data: AJUSTES }],
      '/business/video/publish/': [{ data: { share_id: 'v1' } }],
      '/business/publish/status/': [{ data: { status: 'FAILED', reason: 'frame_rate_check_failed' } }],
    });
    await expect(publicarEmpresa({ post: pieza(), images: [], videoUrl: 'u', videoFile: video, token: 't', businessId: 'oid', env: {}, fetchImpl: falla.impl, dormir })).rejects.toThrow(/frame_rate_check_failed/);
  });
  it('si ya publicó y falla la consulta del estado, no es error (así no se duplica en la bandeja)', async () => {
    const f = fetchFalso({
      '/business/video/settings/': [{ data: AJUSTES }],
      '/business/video/publish/': [{ data: { share_id: 'v2' } }],
      '/business/publish/status/': [{ http: 500, body: {} }],
    });
    const r = await publicarEmpresa({ post: pieza(), images: [], videoUrl: 'u', videoFile: video, token: 't', businessId: 'oid', env: {}, fetchImpl: f.impl, dormir });
    expect(r).toMatchObject({ publish_id: 'v2', estado: 'sin_confirmar' });
  });
  it('un carrusel va por el endpoint de fotos', async () => {
    const f = fetchFalso({
      '/business/video/settings/': [{ data: AJUSTES }],
      '/business/photo/publish/': [{ data: { share_id: 'p_pub_url~1' } }],
      '/business/publish/status/': [{ data: { status: 'PUBLISH_COMPLETE' } }],
    });
    const r = await publicarEmpresa({ post: pieza({ tiktok: { format: 'photo', title: 'Título', caption: 'Texto' } }), images: ['https://www.chehagamos.com/redes/p/x/01.jpg'], videoUrl: 'u', videoFile: video, token: 't', businessId: 'oid', env: {}, fetchImpl: f.impl, dormir });
    expect(r.format).toBe('photo');
    expect(f.llamadas[1]!.body.photo_images).toEqual(['https://www.chehagamos.com/redes/p/x/01.jpg']);
  });
});

describe('TikTok en el turno', () => {
  it('bandeja llena: el aviso dice qué hacer', () => {
    expect(ttMotivo(Object.assign(new Error('POST … → x'), { code: 'spam_risk_too_many_pending_share' }))).toMatch(/5 publicaciones sin publicar/);
    expect(ttMotivo(new Error('otro problema'))).toBe('otro problema');
  });
  it('las métricas del video directo se unen por id; las de la bandeja, por el texto', () => {
    const datos = { tiktok: { videos: [{ id: '7400', title: 'otro título', like_count: 3, comment_count: 1, share_count: 1, view_count: 90 }] } };
    const porId = engagementOf(pieza(), { tiktok: { post_ids: ['7400'] } }, datos);
    expect(porId).toMatchObject({ interacciones: 5, vistas: 90, redes: ['tiktok'] });
    expect(engagementOf(pieza(), { tiktok: { publish_id: 'v_inbox' } }, datos).redes).toEqual([]);
  });
});

describe('TikTok directo: conexión del dueño', () => {
  it('toma el código solo de la vuelta a chehagamos.com', () => {
    expect(codigoDeVuelta('https://www.chehagamos.com/redes/?code=abc&state=x')).toBe('abc');
    expect(codigoDeVuelta('https://www.chehagamos.com/redes?auth_code=xyz')).toBe('xyz');
    expect(() => codigoDeVuelta('https://otro.com/redes/?code=abc')).toThrow(/chehagamos/);
    expect(() => codigoDeVuelta('https://www.chehagamos.com/redes/')).toThrow(/code/);
    expect(REDIRECT_EMPRESA.endsWith('/')).toBe(true);
  });
  it('el link de autorización tiene que ser de TikTok y fuerza la pantalla de permiso', () => {
    expect(linkDeAutorizacion('https://www.tiktok.com/v2/auth/authorize?client_key=k&scope=video.publish')).toContain('disable_auto_auth=1');
    expect(() => linkDeAutorizacion('https://tiktok.com.evil.io/auth')).toThrow(/tiktok\.com/);
  });
});

describe('TikTok directo: dominio verificado', () => {
  const meta = { property_type: 1, url: 'chehagamos.com' };
  it('la primera vez suma el dominio y devuelve la firma para el registro TXT', async () => {
    const f = fetchFalso({
      '/business/property/add/': [{ data: { url_property_info: { ...meta, property_status: 0, signature: 'firma-txt' } } }],
      '/business/property/verify/': [{ data: { url_property_info: { ...meta, property_status: 2, signature: 'firma-txt' } } }],
    });
    const d = await dominioTikTok({ appId: 'app', secret: 'sec', fetchImpl: f.impl });
    expect(d).toEqual({ verificado: false, estado: 2, firma: 'firma-txt' });
    expect(DOMINIO).toBe('chehagamos.com');
    expect(f.llamadas[0]!.body).toEqual({ app_id: 'app', secret: 'sec', url_property_meta: meta });
    expect(f.llamadas[0]!.headers['Access-Token']).toBeUndefined();
  });
  it('si ya estaba sumado, consulta el estado y avisa cuando quedó verificado', async () => {
    const f = fetchFalso({
      '/business/property/add/': [{ body: { code: 40002, message: 'property already exists' } }],
      '/business/property/verify/': [{ data: { url_property_info: { ...meta, property_status: 1, signature: 'firma-txt' } } }],
    });
    expect(await dominioTikTok({ appId: 'app', secret: 'sec', fetchImpl: f.impl })).toMatchObject({ verificado: true, estado: 1 });
  });
  it('con la App o el secreto mal, muestra lo que dijo TikTok', async () => {
    const f = fetchFalso({
      '/business/property/add/': [{ body: { code: 40001, message: 'invalid secret' } }],
      '/business/property/verify/': [{ body: { code: 40001, message: 'invalid secret' } }],
    });
    await expect(dominioTikTok({ appId: 'app', secret: 'mal', fetchImpl: f.impl })).rejects.toThrow(/invalid secret/);
  });
});

describe('TikTok directo: el control de seguridad', () => {
  // Los valores se arman en el momento para que este archivo no dispare el control.
  const nombres = (texto: string) => findSecrets(texto).map((s: { name: string }) => s.name);
  it('frena un token o una clave de TikTok pegados en un archivo', () => {
    expect(nombres('rft.' + 'A1'.repeat(20))).toContain('Token de TikTok');
    expect(nombres('TIKTOK_EMPRESA_' + 'SECRET=' + 'a1b2'.repeat(5))).toContain('Clave de TikTok para empresas');
    expect(nombres('TIKTOK_EMPRESA_' + 'REFRESH_TOKEN: "' + 'x9'.repeat(12) + '"')).toContain('Clave de TikTok para empresas');
  });
  it('deja pasar la plantilla, el workflow y los docs que solo nombran la clave', () => {
    expect(nombres('TIKTOK_EMPRESA_' + 'SECRET=')).toEqual([]);
    expect(nombres('TIKTOK_EMPRESA_' + 'SECRET: ${{ secrets.TIKTOK_EMPRESA_' + 'SECRET }}')).toEqual([]);
    expect(nombres('Cargá `TIKTOK_EMPRESA_' + 'REFRESH_TOKEN`: lo copia el script al portapapeles.')).toEqual([]);
  });
});

describe('TikTok bandeja: estado del envío (dueño 11/12: "no tengo el video")', () => {
  const respuestas = (...lista: object[]) => {
    let i = 0;
    return async () => ({ data: lista[Math.min(i++, lista.length - 1)] });
  };
  it('espera mientras procesa y devuelve el estado final', async () => {
    const e = await ttEstado('id', 't', { espera: 0, pedir: respuestas({ status: 'PROCESSING_DOWNLOAD' }, { status: 'SEND_TO_USER_INBOX' }) });
    expect(e.status).toBe('SEND_TO_USER_INBOX');
  });
  it('anota el motivo si TikTok no pudo bajar el video', async () => {
    const e = await ttEstado('id', 't', { espera: 0, pedir: respuestas({ status: 'FAILED', fail_reason: 'file_format_check_failed' }) });
    expect(e).toEqual({ status: 'FAILED', fail_reason: 'file_format_check_failed' });
  });
  it('no se cuelga si la consulta falla', async () => {
    const e = await ttEstado('id', 't', { intentos: 2, espera: 0, pedir: async () => { throw new Error('caído'); } });
    expect(e.status).toBe('SIN_DATO');
  });
  it('vuelve a mirar solo los envíos de las últimas 24 h sin estado final (dueño 28/12)', () => {
    const ahora = Date.parse('2026-12-28T18:30:00Z');
    const caso = (stem: string, estado: string, at = '2026-12-28T15:30:04Z') => ({ stem, pub: { tiktok: { publish_id: 'p', mode: 'bandeja', at, estado } } });
    const lista = [
      caso('procesando', 'PROCESSING_DOWNLOAD'),
      caso('sin-dato', 'SIN_DATO'),
      caso('llego', 'SEND_TO_USER_INBOX'),
      caso('fallo', 'FAILED'),
      caso('a-mano', 'PUBLICADO_A_MANO'),
      caso('viejo', 'PROCESSING_DOWNLOAD', '2026-12-17T15:30:16Z'),
      { stem: 'sin-tiktok', pub: { facebook: { id: 'f' } } },
    ];
    expect(ttSinConfirmar(lista, ahora).map((r: { stem: string }) => r.stem)).toEqual(['procesando', 'sin-dato']);
  });
});
