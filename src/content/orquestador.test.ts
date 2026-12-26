import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { IA_SOURCES, agruparFuentes, fuenteDe, resumirIas } from '../../scripts/lib/fuentes-trafico.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { AMARILLO, ROJO, SENALES, VERDE, armarParte, evaluarAgenda, evaluarDatosAgenda, evaluarColaManana, evaluarEstadoMd, evaluarFuentesAgenda, evaluarGuardian, evaluarMediciones, evaluarVencimientos, cerrarMedicion, evaluarPisoPlanes, evaluarPuntualidad, evaluarSenal, evaluarTikTok, evaluarTurnos, estadoSaldoFirecrawl, fechaBitacora, kpis, pedidosAlDueno } from '../../scripts/lib/orquestador.mjs';

describe('fuentes de tráfico', () => {
  it('separa Google, Bing, IAs, redes y directo', () => {
    expect(fuenteDe('google')).toBe('google');
    expect(fuenteDe('www.google.com.ar')).toBe('google');
    expect(fuenteDe('bing')).toBe('bing');
    expect(fuenteDe('copilot.microsoft.com')).toBe('ias');
    expect(fuenteDe('chatgpt.com')).toBe('ias');
    expect(fuenteDe('perplexity.ai')).toBe('ias');
    expect(fuenteDe('gemini.google.com')).toBe('ias');
    expect(fuenteDe('l.instagram.com')).toBe('redes');
    expect(fuenteDe('m.facebook.com')).toBe('redes');
    expect(fuenteDe('duckduckgo')).toBe('otros-buscadores');
    expect(fuenteDe('(direct)')).toBe('directo');
    expect(fuenteDe('lanacion.com.ar')).toBe('otros');
  });

  it('suma sesiones, permanencia y rebote ponderado', () => {
    const g = agruparFuentes([
      { sessionSource: 'google', sessions: 10, engagedSessions: 8, userEngagementDuration: 600, bounceRate: 0.2 },
      { sessionSource: 'www.google.com', sessions: 10, engagedSessions: 6, userEngagementDuration: 400, bounceRate: 0.4 },
    ]);
    expect(g.google).toEqual({ sessions: 20, engagedSessions: 14, secondsPerSession: 50, bouncePct: 30 });
    expect(g.bing.sessions).toBe(0);
    expect(g.bing.bouncePct).toBeNull();
  });
});

describe('las IAs como canal propio (auditoría 26/12/2026)', () => {
  it('el filtro de GA4 deja pasar lo mismo que fuenteDe cuenta como IA', () => {
    const re = new RegExp(IA_SOURCES.replace('(?i)', ''), 'i');
    for (const s of ['chatgpt.com', 'perplexity.ai', 'copilot.microsoft.com', 'gemini.google.com', 'google', 'bing', 'l.instagram.com']) expect(re.test(s), s).toBe(fuenteDe(s) === 'ias');
  });
  it('junta la misma página con y sin barra, y dice cuánto va a páginas de fecha y qué hace la gente', () => {
    const r = resumirIas(
      [
        { landingPage: '/agenda/este-finde', sessions: 5, engagedSessions: 4 },
        { landingPage: '/agenda/este-finde/', sessions: 1, engagedSessions: 1 },
        { landingPage: '/agenda/febrero-2027', sessions: 2, engagedSessions: 1 },
        { landingPage: '/agenda/cur-u2-river-2027', sessions: 4, engagedSessions: 2 },
        { landingPage: '(not set)', sessions: 3, engagedSessions: 0 },
      ],
      [{ eventName: 'ticket_click', totalUsers: 3 }],
    );
    expect(r.sesiones).toBe(12);
    expect(r.paginas[0]).toEqual({ pagina: '/agenda/este-finde', sesiones: 6, conInteraccion: 5 });
    expect(r.deFechaPct).toBe(67);
    expect(r.personas).toEqual({ entradas: 3, compartieron: 0, guardaron: 0, calendario: 0 });
    expect(resumirIas([], []).deFechaPct).toBeNull();
  });
});

describe('parte del orquestador', () => {
  const hoy = '2026-12-08';
  const senal = (id: string) => SENALES.find((s: { id: string }) => s.id === id)!;

  it('lee la fecha de la última entrada de una bitácora', () => {
    expect(fechaBitacora('# B\n\n## Guardián UX (08/12/2026) · agenda')).toBe('2026-12-08');
    expect(fechaBitacora('# B\n## 2026-12-04 — rutina')).toBe('2026-12-04');
    expect(fechaBitacora('# B sin entradas')).toBeNull();
    // Los curadores agregan al final: manda la fecha más nueva, no la primera.
    expect(fechaBitacora('# B\n## 2026-12-04 — nube\n## 2026-12-08 — nube')).toBe('2026-12-08');
  });

  it('rojo si un robot no corrió, amarillo si corre sin bitácora al día', () => {
    expect(evaluarSenal(senal('agenda-robot'), { edadHoras: 102, hoy }).estado).toBe(ROJO);
    expect(evaluarSenal(senal('agenda-robot'), { edadHoras: 5, hoy }).estado).toBe(VERDE);
    const cur = evaluarSenal(senal('curador-agenda'), { edadHoras: 5, fechaBit: '2026-12-04', hoy });
    expect(cur.estado).toBe(AMARILLO);
    expect(cur.nota).toContain('2026-12-04');
    // Sin rutas propias, la bitácora vieja es rojo: es la única prueba de que corrió.
    expect(evaluarSenal(senal('seo'), { fechaBit: '2026-12-05', hoy }).estado).toBe(ROJO);
    expect(evaluarSenal(senal('seo'), { fechaBit: '2026-12-07', hoy }).estado).toBe(VERDE);
  });

  it('marca los turnos que no salieron, las redes que faltan y lo que salió tarde', () => {
    const at = (h: string) => `${hoy}T${h}:00.000Z`;
    const todas = (h: string) => Object.fromEntries(['instagram', 'facebook', 'tiktok', 'youtube', 'threads'].map((k) => [k, { at: at(h) }]));
    const turnos = [
      { fecha: hoy, hora: '08:00', stem: `${hoy}-3` },
      { fecha: hoy, hora: '10:30', stem: `${hoy}-5` },
      { fecha: hoy, hora: '12:30', stem: hoy },
      { fecha: hoy, hora: '15:30', stem: `${hoy}-6` },
      { fecha: hoy, hora: '17:30', stem: `${hoy}-2` },
    ];
    const pub: Record<string, object> = {
      [`${hoy}-3`]: todas('11:01'),
      [`${hoy}-5`]: { ...todas('13:31'), threads: { error: 'x' } },
      [hoy]: todas('18:30'),
    };
    const r = evaluarTurnos(turnos, (s: string) => pub[s] ?? null, '16:00');
    expect(r.vencidos).toBe(4);
    expect(r.estado).toBe(ROJO);
    expect(r.problemas.map((p: { hora: string; falta: string }) => `${p.hora} ${p.falta}`)).toEqual(['10:30 falta en threads', '12:30 salió 180 min tarde', '15:30 no salió en ninguna red']);
    expect(evaluarTurnos(turnos.slice(0, 1), (s: string) => pub[s] ?? null, '16:00').estado).toBe(VERDE);
  });

  it('en hora: más de 5 min tarde es aviso y más de 30 es grave (dueño, 08/12/2026)', () => {
    const hoy = '2026-12-09';
    const todas = (hhmm: string) => Object.fromEntries(['instagram', 'facebook', 'tiktok', 'youtube', 'threads'].map((k) => [k, { at: `${hoy}T${hhmm}:00Z` }]));
    const turnos = [{ fecha: hoy, hora: '08:00', stem: `${hoy}-3` }];
    const con = (hhmm: string) => evaluarTurnos(turnos, () => todas(hhmm), '12:00');
    expect(con('11:04').estado).toBe(VERDE);
    expect(con('11:09').estado).toBe(AMARILLO);
    expect(con('11:45').estado).toBe(ROJO);
  });

  it('mide cada red con el mismo umbral: una red atrasada con otra puntual no queda en verde (RED-21)', () => {
    const hoy = '2026-12-09';
    const pub = Object.fromEntries(['instagram', 'facebook', 'tiktok', 'youtube', 'threads'].map((k) => [k, { at: `${hoy}T11:01:00Z` }]));
    pub.facebook = { at: `${hoy}T11:50:00Z` };
    const r = evaluarTurnos([{ fecha: hoy, hora: '08:00', stem: hoy }], () => pub, '12:30');
    expect(r.estado).toBe(ROJO);
    expect(r.problemas.map((p: { falta: string }) => p.falta)).toEqual(['salió 50 min tarde (facebook)']);
  });

  it('números: tendencia, meta y tráfico por fuente', () => {
    const latest = {
      generatedAt: new Date().toISOString(),
      last7: { sessions: 120, engagedSessions: 100, engagementRate: 0.83, averageSessionDuration: 90 },
      goal: { sessions: 500, target: 100000, pct: 0.5, pace7: 70, neededPerDay: 4000, projection: 2000, onTrack: false },
      traffic: {
        last7: { google: { sessions: 10, secondsPerSession: 80, bouncePct: 20 }, ias: { sessions: 3, secondsPerSession: 120, bouncePct: 10 } },
        prev7: { google: { sessions: 40 }, ias: { sessions: 1 } },
      },
      searchConsole: {},
    };
    const k = kpis(latest, { last7: { sessions: 100, engagedSessions: 80, averageSessionDuration: 100 } });
    expect(k.filas.find(([n]: [string, string]) => n.startsWith('Sesiones (7'))![1]).toContain('▲ 20 %');
    expect(k.filas.some(([n, v]: [string, string]) => n.includes('Google') && v.includes('▼ 75 %'))).toBe(true);
    expect(k.alertas.some((a: string) => a.includes('Google cayó 75 %'))).toBe(true);
    expect(k.estado).toBe(AMARILLO);
    expect(kpis(null).estado).toBe(ROJO);
  });

  it('robot guardián: links o imágenes rotas son rojo', () => {
    expect(evaluarGuardian({ pages: 300, brokenLinks: [], brokenImages: [], pageProblems: [], deadSources: [], slow: [] }).estado).toBe(VERDE);
    expect(evaluarGuardian({ pages: 300, deadSources: [{}] }).estado).toBe(AMARILLO);
    expect(evaluarGuardian({ pages: 300, brokenLinks: [{}] }).estado).toBe(ROJO);
  });

  it('pedidos al dueño: solo la última entrada y sin la explicación de la convención', () => {
    const texto = [
      '# Bitácora',
      'Lo que necesita al dueño empieza con "👤 Para el dueño:".',
      '## 07/12/2026',
      '- 👤 Para el dueño: algo viejo.',
      '## 08/12/2026',
      '- 👤 Para el dueño: decidir el corte de gastronomía.',
    ].join('\n');
    expect(pedidosAlDueno({ 'b.md': texto })).toEqual(['👤 Para el dueño: decidir el corte de gastronomía. _(b.md)_']);
  });

  it('el parte junta todo con el peor estado arriba', () => {
    const { general, md } = armarParte({
      fecha: hoy,
      hora: '16:00',
      senales: [evaluarSenal(senal('agenda-robot'), { edadHoras: 102, hoy })],
      turnos: { estado: VERDE, vencidos: 3, problemas: [] },
      cobertura: { estado: VERDE, nota: 'ok' },
      feriados: [],
      guardian: { estado: VERDE, nota: 'ok' },
      kpi: { estado: VERDE, filas: [], alertas: [] },
      produccion: { estado: VERDE, nota: 'ok' },
      pedidos: [],
    });
    expect(general).toBe(ROJO);
    expect(md).toContain('sin correr hace 102 h');
    expect(md).toContain('Para charlar con el dueño');
  });

  it('la puntualidad de la semana entra a Redes y al estado general (auditoría RED-01 y RED-02)', () => {
    const base = {
      fecha: hoy,
      hora: '16:00',
      senales: [],
      turnos: { estado: VERDE, vencidos: 3, problemas: [] },
      cobertura: { estado: VERDE, nota: 'ok' },
      feriados: [],
      guardian: { estado: VERDE, nota: 'ok' },
      kpi: { estado: VERDE, filas: [], alertas: [] },
      produccion: { estado: VERDE, nota: 'ok' },
      pedidos: [],
    };
    expect(armarParte(base).md).not.toContain('Puntualidad de la semana');
    const { general, md } = armarParte({ ...base, puntualidad: { estado: AMARILLO, nota: '88 % en hora' } });
    expect(general).toBe(AMARILLO);
    expect(md).toContain(`- ${AMARILLO} Puntualidad de la semana: 88 % en hora`);
  });
});

describe('puntualidad de la semana', () => {
  const red = (esperadas: number, en_hora: number) => ({ esperadas, en_hora, tarde: [], antes: 0, omitida: 0, nunca: 0, pendiente: 0 });
  const rango = { desde: '2026-12-10', hasta: '2026-12-16' };

  it('verde con todas las redes en hora al 90 % o más y nada repetido', () => {
    const r = evaluarPuntualidad({ instagram: red(42, 41), youtube: red(42, 38), threads: red(0, 0) }, { repetidos: [], instagramRepetidos: [] }, rango);
    expect(r.estado).toBe(VERDE);
    expect(r.nota).toContain('10/12 al 16/12: 94 % en hora (79 de 84; Instagram 98 %, YouTube 90 %)');
    expect(r.nota).not.toContain('Threads');
  });

  it('amarillo por debajo del 90 %; rojo por debajo del 70 % o con la misma pieza dos veces a la vista', () => {
    expect(evaluarPuntualidad({ youtube: red(10, 8) }, {}, rango).estado).toBe(AMARILLO);
    expect(evaluarPuntualidad({ youtube: red(10, 6) }, {}, rango).estado).toBe(ROJO);
    expect(evaluarPuntualidad({ youtube: red(10, 10) }, { repetidos: [{ titulo: 'x', ids: ['a', 'b'] }] }, rango).estado).toBe(ROJO);
    expect(evaluarPuntualidad({ instagram: red(10, 10) }, { instagramRepetidos: [{ linea: 'x', ids: ['1', '2'] }] }, rango).estado).toBe(ROJO);
  });

  it('lo que está en la red sin registro se cuenta pero no cambia el color', () => {
    const r = evaluarPuntualidad({ instagram: red(10, 10) }, { instagramSinRegistro: [{ id: '1' }] }, rango);
    expect(r.estado).toBe(VERDE);
    expect(r.nota).toContain('En la red sin registro: 1.');
  });

  it('sin piezas para medir, amarillo', () => {
    expect(evaluarPuntualidad({}, {}, rango).estado).toBe(AMARILLO);
  });
});

describe('cobertura de la agenda', () => {
  const hoy = '2026-12-08';
  const ev = (category: string, n: number, extra = {}) =>
    Array.from({ length: n }, (_, i) => ({ id: `${category}-${i}`, category, start: hoy, end: '2026-12-31', title: 'x', ...extra }));
  const llena = [...ev('Música', 260), ...ev('Fiesta', 15), ...ev('Feria', 10), ...ev('Gastronomía', 10), ...ev('Otros', 10, { title: 'Stand-up de la semana' })];
  const conBarrido = '## 2026-12-08 — nube\n- boleterías: Fever 12 vistas, 3 faltaban, 3 sumadas\n';

  it('verde con mínimos cumplidos y boleterías barridas; no cuenta lo terminado', () => {
    const a = evaluarAgenda([...llena, ...ev('Fiesta', 5, { end: '2026-12-01' })], hoy, conBarrido);
    expect(a.estado).toBe(VERDE);
    expect(a.cuenta.Fiesta).toBe(15);
  });

  it('amarillo si falta un rubro o si la última corrida no barrió boleterías', () => {
    expect(evaluarAgenda(llena.filter((e) => e.category !== 'Feria'), hoy, conBarrido).nota).toContain('Feria 0/10');
    const sinBarrido = evaluarAgenda(llena, hoy, '## 2026-12-08 — nube\n- Sumadas: 7\n');
    expect(sinBarrido.estado).toBe(AMARILLO);
    expect(sinBarrido.nota).toContain('boleterías');
  });
});

describe('hora y costo de los próximos 14 días (auditoría de producto, 26/12/2026)', () => {
  const lee = { sinHora: (e: { h?: boolean }) => !e.h, costoDe: (e: { c?: string }) => e.c ?? 'sin-confirmar' };
  const plan = (o: object) => ({ start: '2026-12-28', end: '2026-12-28', h: true, c: 'entrada', ...o });
  it('cuenta solo lo próximo y avisa si no llega a la meta', () => {
    const buenos = Array.from({ length: 9 }, () => plan({}));
    const lejano = plan({ start: '2027-02-01', end: '2027-02-01', h: false, c: undefined });
    expect(evaluarDatosAgenda([...buenos, plan({ c: undefined }), lejano], '2026-12-26', lee)).toMatchObject({ estado: VERDE });
    const flojo = evaluarDatosAgenda([plan({}), plan({ c: undefined }), plan({ c: undefined }), plan({ c: undefined })], '2026-12-26', lee);
    expect(flojo.estado).toBe(AMARILLO);
    expect(flojo.nota).toContain('25 % con costo');
  });
});

describe('fuentes abiertas de la agenda (09/12/2026: dos fuentes con 403 y el parte en verde)', () => {
  const ev = (sourceName: string, fetchedAt: string) => ({ sourceName, fetchedAt });
  it('verde si todas se leyeron hoy', () => {
    expect(evaluarFuentesAgenda([ev('A', '2026-12-09'), ev('B', '2026-12-09')], '2026-12-09').estado).toBe(VERDE);
  });
  it('amarillo si una no se leyó hoy, con la más nueva de cada fuente', () => {
    const r = evaluarFuentesAgenda([ev('A', '2026-12-09'), ev('B', '2026-12-07'), ev('B', '2026-12-08')], '2026-12-09');
    expect(r.estado).toBe(AMARILLO);
    expect(r.nota).toContain('B (desde 2026-12-08, 1 d)');
    expect(r.nota).not.toContain('A (');
  });
  it('boletería abierta hoy pero sin fichas nuevas: verde con lectura-fuentes.json (17/12/2026)', () => {
    const viejos = [ev('Livepass', '2026-12-15'), ev('AllAccess', '2026-12-15')];
    expect(evaluarFuentesAgenda(viejos, '2026-12-17').estado).toBe(AMARILLO);
    const lecturas = { Livepass: '2026-12-17', AllAccess: '2026-12-17', Inventada: '2026-12-17' };
    const r = evaluarFuentesAgenda(viejos, '2026-12-17', lecturas);
    expect(r.estado).toBe(VERDE);
    // una fuente que falló no figura en lecturas: sigue marcada
    expect(evaluarFuentesAgenda(viejos, '2026-12-17', { Livepass: '2026-12-17' }).nota).toContain('AllAccess (desde 2026-12-15, 2 d)');
  });
  it('fuente bloqueada conocida (403 al robot): no pinta el parte pero queda en la nota (18/12/2026)', () => {
    const viejos = [ev('AllAccess', '2026-12-17'), ev('Teatrina', '2026-12-15')];
    expect(evaluarFuentesAgenda(viejos, '2026-12-18').estado).toBe(ROJO);
    const r = evaluarFuentesAgenda(viejos, '2026-12-18', {}, ['AllAccess', 'Teatrina (cartelera de teatro independiente)']);
    expect(r.estado).toBe(VERDE);
    expect(r.nota).toContain('bloqueadas conocidas');
    // otra fuente que no es la bloqueada sigue marcando
    expect(evaluarFuentesAgenda([viejos[0], ev('Eventbrite', '2026-12-17')], '2026-12-18', {}, ['AllAccess']).estado).toBe(AMARILLO);
  });
  it('rojo desde 3 días sin leer', () => {
    expect(evaluarFuentesAgenda([ev('B', '2026-12-06')], '2026-12-09').estado).toBe(ROJO);
  });
});

describe('TikTok contado de verdad (dueño, 13/12/2026, CTR-02)', () => {
  const H = 3600e3;
  const base = Date.parse('2026-12-13T12:00:00Z');
  const tt = (videosMs: number[], leido = base + 48 * H) => ({ fetchedAt: new Date(leido).toISOString(), videos: videosMs.map((ms) => ({ create_time: ms / 1000 })) });
  it('cuenta publicado solo si la cuenta muestra un video después del envío', () => {
    const r = evaluarTikTok([{ stem: 'a', atMs: base }, { stem: 'b', atMs: base + 2 * H }], tt([base + H]));
    expect(r.publicados).toBe(1);
    expect(r.perdidos).toEqual(['b']);
    expect(r.estado).toBe(AMARILLO);
  });
  it('menos de 24 h sin publicar queda en bandeja, no perdido', () => {
    const r = evaluarTikTok([{ stem: 'a', atMs: base }], tt([], base + 5 * H));
    expect(r).toMatchObject({ enBandeja: 1, perdidos: [], estado: VERDE });
  });
  it('un video no se cuenta dos veces', () => {
    const r = evaluarTikTok([{ stem: 'a', atMs: base }, { stem: 'b', atMs: base + H }], tt([base + 2 * H]));
    expect(r.publicados).toBe(1);
    expect(r.perdidos).toEqual(['b']);
  });
  it('sin datos de la cuenta, amarillo y sin inventar', () => {
    expect(evaluarTikTok([{ stem: 'a', atMs: base }], null).estado).toBe(AMARILLO);
  });
  it('entra al parte en Redes', () => {
    const { md } = armarParte({ fecha: '2026-12-13', hora: '11:30', senales: [], turnos: { estado: VERDE, vencidos: 0, problemas: [] }, cobertura: { estado: VERDE, nota: 'ok' }, feriados: [], guardian: { estado: VERDE, nota: '' }, kpi: { estado: VERDE, filas: [], alertas: [] }, produccion: { estado: VERDE, nota: '' }, pedidos: [], tiktok: { estado: VERDE, nota: '3 publicados' } });
    expect(md).toMatch(/TikTok \(lo publica el dueño desde la bandeja\): 3 publicados/);
  });
});

describe('piso de 1000 planes (dueño, 14/12/2026)', () => {
  const portada = (n: string) => `<li><strong>${n}</strong> <!-- -->en la guía</li>`;
  it('rojo debajo de 1000, amarillo debajo del colchón y verde arriba', () => {
    expect(evaluarPisoPlanes(portada('724')).estado).toBe(ROJO);
    expect(evaluarPisoPlanes(portada('1050')).estado).toBe(AMARILLO);
    expect(evaluarPisoPlanes(portada('1.120'))).toMatchObject({ estado: VERDE, total: 1120 });
  });
  it('sin contador en la portada avisa en amarillo', () => expect(evaluarPisoPlanes('<html></html>').estado).toBe(AMARILLO));
});

describe('cola de mañana', () => {
  const al = { id: 'redes-cola', area: 'Redes', nombre: 'Rutina de redes', arregla: 'social-media-manager', estado: VERDE, nota: 'al día' };
  it('desde las 10:00, sin archivos de mañana, la rutina de redes va a rojo aunque la carpeta se haya tocado', () => {
    const r = evaluarColaManana(al, { archivosManana: 0, hora: 11, manana: '2026-12-17' });
    expect(r.estado).toBe(ROJO);
    expect(r.nota).toContain('2026-12-17');
  });
  it('antes de las 10:00, o con la cola armada, no cambia; y solo mira la señal de la cola', () => {
    expect(evaluarColaManana(al, { archivosManana: 0, hora: 8, manana: 'x' }).estado).toBe(VERDE);
    expect(evaluarColaManana(al, { archivosManana: 6, hora: 11, manana: 'x' }).estado).toBe(VERDE);
    expect(evaluarColaManana({ ...al, id: 'pinterest' }, { archivosManana: 0, hora: 11, manana: 'x' }).estado).toBe(VERDE);
  });
});

describe('mediciones, vencimientos y tamaño de ESTADO.md', () => {
  const med = (o: object) => ({ id: 'x', fecha: '2026-12-21', que: 'q', como: 'c', hecha: false, resultado: null, ...o });

  it('mediciones: verde si falta, ámbar el día, rojo a más de 3 días, ignora las hechas', () => {
    expect(evaluarMediciones([med({})], '2026-12-20').estado).toBe(VERDE);
    const hoyM = evaluarMediciones([med({})], '2026-12-21');
    expect(hoyM.estado).toBe(AMARILLO);
    expect(hoyM.filas[0]).toContain('es hoy');
    expect(evaluarMediciones([med({})], '2026-12-24').estado).toBe(AMARILLO);
    const roja = evaluarMediciones([med({})], '2026-12-25');
    expect(roja.estado).toBe(ROJO);
    expect(roja.filas[0]).toContain('vencida hace 4 d');
    expect(evaluarMediciones([med({ hecha: true, resultado: 'ok' })], '2027-01-30').estado).toBe(VERDE);
    expect(evaluarMediciones({ _como: 'x', mediciones: [med({})] }, '2026-12-21').estado).toBe(AMARILLO);
  });

  it('cerrar: hecha con resultado; con cadaDias la fecha avanza y vuelve a pendiente', () => {
    expect(cerrarMedicion(med({}), '3 clics')).toMatchObject({ hecha: true, resultado: '3 clics' });
    const c = cerrarMedicion(med({ cadaDias: 7 }), '2 citas');
    expect(c).toMatchObject({ fecha: '2026-12-28', hecha: false, resultado: null, ultimoResultado: '2 citas' });
  });

  it('vencimientos: verde, ámbar a 30 días, rojo a 7 o vencido, con el paso para renovar', () => {
    expect(evaluarVencimientos({ _como: 'x', T: '2027-12-06' }, '2026-12-20').estado).toBe(VERDE);
    expect(evaluarVencimientos({ T: '2027-01-19' }, '2026-12-20').estado).toBe(AMARILLO);
    expect(evaluarVencimientos({ T: '2027-01-20' }, '2026-12-20').estado).toBe(VERDE);
    expect(evaluarVencimientos({ T: '2026-12-27' }, '2026-12-20').estado).toBe(ROJO);
    const v = evaluarVencimientos({ T: '2026-12-19' }, '2026-12-20');
    expect(v.estado).toBe(ROJO);
    expect(v.filas[0]).toContain('avisar al dueño');
    expect(v.filas[0]).toContain('venció hace 1 d');
  });

  it('ESTADO.md: ámbar si pasa de 130 líneas', () => {
    const lineas = (n: number) => `${Array.from({ length: n }, (_, i) => `l${i}`).join('\n')}\n`;
    expect(evaluarEstadoMd(lineas(130)).estado).toBe(VERDE);
    const e = evaluarEstadoMd(lineas(131));
    expect(e.estado).toBe(AMARILLO);
    expect(e.nota).toContain('condensar ESTADO.md');
  });

  it('el parte suma las tres secciones y su peor estado', () => {
    const base = {
      fecha: '2026-12-21', hora: '11:30', senales: [], turnos: { estado: VERDE, vencidos: 0, problemas: [] },
      cobertura: { estado: VERDE, nota: 'ok' }, feriados: [], guardian: { estado: VERDE, nota: 'ok' },
      kpi: { estado: VERDE, filas: [], alertas: [] }, produccion: { estado: VERDE, nota: 'ok' }, pedidos: [],
    };
    const sin = armarParte(base);
    expect(sin.md).not.toContain('Mediciones de hoy y vencidas');
    const { general, md } = armarParte({
      ...base,
      mediciones: evaluarMediciones([med({})], '2026-12-21'),
      vencimientos: evaluarVencimientos({ T: '2026-12-25' }, '2026-12-21'),
      estadoMd: evaluarEstadoMd('a\n'.repeat(140)),
    });
    expect(md).toContain('## Mediciones de hoy y vencidas');
    expect(md).toContain('condensar ESTADO.md');
    expect(md).toContain('Vencimiento de tokens');
    expect(general).toBe(ROJO);
  });
});

describe('saldo de Firecrawl con el lector propio primero (orquestador, 20/12/2026)', () => {
  it('sin créditos: amarillo si el navegador propio leyó en el período, rojo si tampoco', () => {
    expect(estadoSaldoFirecrawl(0, false, 3)).toBe(AMARILLO);
    expect(estadoSaldoFirecrawl(0, false, 0)).toBe(ROJO);
  });
  it('con créditos sigue el ritmo parejo', () => {
    expect(estadoSaldoFirecrawl(600, true, 0)).toBe(VERDE);
    expect(estadoSaldoFirecrawl(600, false, 0)).toBe(AMARILLO);
  });
});
