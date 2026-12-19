// Nivel editorial de redes (dueño, 06/12/2026): motor evolutivo 70/20/10 sobre un registro vivo de formatos, manual de
// voz, bloqueo visual de 45 días, subtítulos por palabra y loop de aprendizaje.
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { ORDEN, formatoEditorialProblems, grillaEditorial, leerRegistro, motorProblems, rotacionProblems } from '../../scripts/social/formatos-editoriales.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { agregarFormato, evolucionar, formatoNuevoProblems, pedidoMd, promedioDeLearnings, registroProblems } from '../../scripts/social/evolve-formats.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { textoProblems, vozEditorialProblems } from '../../scripts/social/voz-editorial.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { BLOQUEO_DIAS, claveVisual, repetidosProblems, visualesDe } from '../../scripts/social/visual-history.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esGenerico, puntajeAtmosfera } from '../../scripts/social/atmosfera.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { frases, srtDePalabras } from '../../scripts/social/voz.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { agrupar, learningsMd, semanaContraSemana, tipoDeGancho } from '../../scripts/social/analyze-learnings.mjs';

const dia = (k: number) => new Date(Date.UTC(2026, 11, 8 + k)).toISOString().slice(0, 10);

type Formato = { id: string; estado: string; pruebas_realizadas: number; score_promedio: number | null; hipotesis: string; motivo_archivo?: string; plantilla_remotion: string };
type Reg = { formatos: Formato[] };
const copia = (): Reg => JSON.parse(JSON.stringify(leerRegistro()));

describe('motor editorial evolutivo 70/20/10', () => {
  it('el registro tiene 12 formatos (dueño 08/12: entre 10 y 12 variantes): 3 ALWAYS_ON y 9 TESTING, con plantillas existentes', () => {
    const reg = copia();
    expect(registroProblems(reg)).toEqual([]);
    expect(reg.formatos.filter((f) => f.estado === 'ALWAYS_ON')).toHaveLength(3);
    expect(reg.formatos.filter((f) => f.estado === 'TESTING')).toHaveLength(9);
    expect(reg.formatos).toHaveLength(12);
    // El robot suma pruebas a medida que publica (12/12): solo exigimos un conteo válido.
    expect(reg.formatos.every((f) => Number.isInteger(f.pruebas_realizadas) && f.pruebas_realizadas >= 0)).toBe(true);
  });

  it('reparte cerca de 70/20/10, explota lo que más rinde y nunca repite formato en turnos seguidos', () => {
    const reg = copia();
    // TESTING con lugar de sobra para medir el reparto puro (sin el tope de 3 pruebas).
    const cuenta: Record<string, number> = { explotacion: 0, iteracion: 0, exploracion: 0 };
    const porFormato: Record<string, number> = {};
    let total = 0;
    for (let k = 0; k < 200; k++) {
      const g = grillaEditorial(dia(k), 8, { reg, cola: [] }) as { formato: string; modo: string; iteracion?: { parametro: string; valor: string } }[];
      for (let i = 1; i < g.length; i++) expect(g[i]!.formato).not.toBe(g[i - 1]!.formato);
      // Variedad (08/12): ningún formato más de 2 veces por día y al menos 6 distintos en 8 turnos.
      if (dia(k) >= '2026-12-08') {
        const n: Record<string, number> = {};
        for (const x of g) n[x.formato] = (n[x.formato] ?? 0) + 1;
        expect(Math.max(...Object.values(n))).toBeLessThanOrEqual(2);
        expect(Object.keys(n).length).toBeGreaterThanOrEqual(6);
      }
      for (const x of g) {
        cuenta[x.modo]!++;
        total++;
        if (x.modo === 'iteracion') expect(['barrio', 'horario', 'gancho']).toContain(x.iteracion!.parametro);
        if (x.modo === 'exploracion') expect(reg.formatos.find((f) => f.id === x.formato)!.estado).toBe('TESTING');
        else expect(reg.formatos.find((f) => f.id === x.formato)!.estado).toBe('ALWAYS_ON');
        porFormato[x.formato] = (porFormato[x.formato] ?? 0) + 1;
      }
    }
    // Con el tope de 2 por día los 3 fijos llenan como mucho 6 de 8 turnos: el resto se va a probar formatos nuevos.
    expect(cuenta.explotacion! / total).toBeGreaterThan(0.4);
    expect(cuenta.explotacion! / total).toBeLessThan(0.78);
    expect(cuenta.iteracion! / total).toBeGreaterThan(0.1);
    expect(cuenta.iteracion! / total).toBeLessThan(0.25);
    expect(cuenta.exploracion! / total).toBeGreaterThan(0.06);
    expect(cuenta.exploracion! / total).toBeLessThan(0.4);
    // Explota lo que más rinde: el fijo con mejor score sale más que el de peor score. Los scores los mueve el robot
    // semanal (14/12 dejó duelo y micro-itinerario empatados en 0), así que se comparan los extremos reales.
    const fijos = reg.formatos.filter((f) => f.estado === 'ALWAYS_ON').sort((a, b) => (b.score_promedio ?? 0) - (a.score_promedio ?? 0));
    const [mejor, peor] = [fijos[0]!, fijos.at(-1)!];
    if ((mejor.score_promedio ?? 0) - (peor.score_promedio ?? 0) >= 1) expect(porFormato[mejor.id] ?? 0).toBeGreaterThan(porFormato[peor.id] ?? 0);
  });

  it('semana a semana usa 10 formatos distintos o más (dueño 08/12)', () => {
    const reg = copia();
    const cola: { stem: string; post: { date: string; publishAt: string; formatoEditorial: string } }[] = [];
    for (let k = 2; k < 30; k++) {
      for (const x of grillaEditorial(dia(k), 8, { reg, cola }) as { hora: string; formato: string }[]) cola.push({ stem: `${dia(k)}-${x.hora}`, post: { date: dia(k), publishAt: x.hora, formatoEditorial: x.formato } });
      if (k >= 8) expect(new Set(cola.filter((x) => x.post.date > dia(k - 7) && x.post.date <= dia(k)).map((x) => x.post.formatoEditorial)).size).toBeGreaterThanOrEqual(10);
    }
  });

  it('la misma fecha da la misma grilla y la exploración respeta el tope de 3 pruebas (contando la cola)', () => {
    const reg = copia();
    expect(grillaEditorial('2026-12-08', 8, { reg, cola: [] })).toEqual(grillaEditorial('2026-12-08', 8, { reg, cola: [] }));
    const cola = reg.formatos.filter((f) => f.estado === 'TESTING').map((f) => f.id).flatMap((id) => [1, 2, 3].map((n) => ({ stem: `${id}${n}`, post: { date: '2026-12-08', publishAt: '08:00', formatoEditorial: id } })));
    // Desde la regla de variedad (08/12) la exploración sigue después de las 3 pruebas (la variedad no espera).
    expect((grillaEditorial('2026-12-09', 8, { reg, cola }) as { modo: string }[]).some((x) => x.modo === 'exploracion')).toBe(true);
  });

  it('valida el modo del motor desde la próxima tanda y deja en paz la cola vieja', () => {
    expect(motorProblems({ date: '2026-12-07' })).toEqual([]);
    expect(motorProblems({ date: '2026-12-08' }).join(' ')).toMatch(/motor/);
    expect(motorProblems({ date: '2026-12-08', motor: { modo: 'explotacion' } })).toEqual([]);
    expect(motorProblems({ date: '2026-12-08', motor: { modo: 'iteracion' } }).join(' ')).toMatch(/parametro/);
    expect(motorProblems({ date: '2026-12-08', motor: { modo: 'iteracion', iteracion: { parametro: 'gancho', valor: 'contraste en vez de curiosidad' } } })).toEqual([]);
  });

  it('solo frena el mismo formato en dos turnos seguidos (la rotación fija ya no existe)', () => {
    const post = { date: '2026-12-09', publishAt: '10:30', formatoEditorial: 'duelo' };
    const cola = [
      { stem: '2026-12-08-5', post: { date: '2026-12-08', publishAt: '10:30', formatoEditorial: 'duelo' } },
      { stem: '2026-12-09', post: { date: '2026-12-09', publishAt: '08:00', formatoEditorial: 'duelo' } },
    ];
    expect(rotacionProblems(post, '2026-12-09-2', cola)).toHaveLength(1);
    // Mismo turno de ayer con otro formato en el medio: antes se frenaba, ahora no.
    expect(rotacionProblems(post, '2026-12-09-2', [cola[0], { stem: '2026-12-09', post: { date: '2026-12-09', publishAt: '08:00', formatoEditorial: 'zoom' } }])).toHaveLength(0);
  });

  it('el lunes gradúa con +15 % sobre el promedio, archiva lo que no llega y deja el motivo', () => {
    const reg = copia();
    const f = (id: string) => reg.formatos.find((x) => x.id === id)!;
    Object.assign(f('anti-plan'), { pruebas_realizadas: 6, piezas_con_datos: 6, score_promedio: 2.4 });
    Object.assign(f('zoom'), { pruebas_realizadas: 7, piezas_con_datos: 6, score_promedio: 1.1 });
    Object.assign(f('clima'), { pruebas_realizadas: 2, piezas_con_datos: 2, score_promedio: 9 });
    const { cambios, vara } = evolucionar(reg, 2, '2026-12-14');
    expect(vara).toBe(2.3);
    expect(f('anti-plan').estado).toBe('ALWAYS_ON');
    expect(f('zoom').estado).toBe('ARCHIVED');
    expect(f('zoom').motivo_archivo).toMatch(/no funcionó.*Hipótesis descartada/);
    expect(f('clima').estado).toBe('TESTING');
    expect(cambios).toHaveLength(2);
    // Con una cuenta en 0 hace falta impacto real para graduar.
    const r2 = copia();
    Object.assign(r2.formatos.find((x) => x.id === 'zoom')!, { pruebas_realizadas: 6, piezas_con_datos: 6, score_promedio: 0 });
    evolucionar(r2, 0, '2026-12-14');
    expect(r2.formatos.find((x) => x.id === 'zoom')!.estado).toBe('ARCHIVED');
  });

  it('sin 6 piezas con datos reales no archiva ni gradúa nada: solo informa (auditoría LOOP-01)', () => {
    // Lo que iba a pasar el lunes 14/12: formatos con 3 pruebas y un índice en 0 porque las redes no dan los datos.
    const reg = copia();
    const f = (id: string) => reg.formatos.find((x) => x.id === id)!;
    Object.assign(f('zoom'), { pruebas_realizadas: 3, piezas_con_datos: 0, score_promedio: 0 });
    Object.assign(f('anti-plan'), { pruebas_realizadas: 8, piezas_con_datos: 5, score_promedio: 9 });
    const antes = reg.formatos.map((x) => x.estado);
    const { cambios, informe } = evolucionar(reg, 0, '2026-12-14');
    expect(cambios).toEqual([]);
    expect(reg.formatos.map((x) => x.estado)).toEqual(antes);
    expect(f('zoom').motivo_archivo).toBeUndefined();
    const de = (id: string) => (informe as { id: string; a: string; motivo: string }[]).find((x) => x.id === id);
    expect(informe).toHaveLength(2);
    expect(de('anti-plan')).toMatchObject({ a: 'ALWAYS_ON', motivo: expect.stringMatching(/5 de 6 piezas con datos reales: sigue en TESTING/) });
    expect(de('zoom')).toMatchObject({ a: 'ARCHIVED', motivo: expect.stringMatching(/0 de 6/) });
  });

  it('pide I+D con lo que gana y lo descartado, y solo acepta formatos nuevos con plantilla existente', () => {
    const reg = copia();
    expect(promedioDeLearnings('- Índice promedio de la cuenta: **1.18** (vara…)')).toBe(1.18);
    const md = pedidoMd(reg, '## Reglas para el próximo guion\n- Formato: más duelo\n\n## Otra', '2026-12-14');
    expect(md).toMatch(/estado: PENDIENTE/);
    expect(md).toMatch(/WebSearch/);
    expect(md).toMatch(/más duelo/);
    const nuevo = { id: 'la-cuadra', nombre: 'La cuadra', hipotesis: 'Una sola cuadra contada a fondo se guarda', estructura_guion: 'Gancho → 3 puertas → cierre', plantilla_remotion: 'lista', ejemplo: 'Una cuadra de Villa Crespo que cambia a las 19.' };
    expect(formatoNuevoProblems(nuevo, reg)).toEqual([]);
    expect(formatoNuevoProblems({ ...nuevo, plantilla_remotion: 'karaoke' }, reg).join(' ')).toMatch(/plantilla/);
    expect(formatoNuevoProblems({ ...nuevo, id: 'duelo' }, reg).join(' ')).toMatch(/ya existe/);
    expect(formatoNuevoProblems({ ...nuevo, ejemplo: '¡Un planazo imperdible!' }, reg).length).toBeGreaterThan(0);
    const f = agregarFormato(reg, nuevo, '2026-12-15');
    expect(f).toMatchObject({ estado: 'TESTING', pruebas_realizadas: 0, score_promedio: null });
    expect(registroProblems(reg)).toEqual([]);
    expect(formatoEditorialProblems({ formatoEditorial: 'la-cuadra', remotion: { plantilla: 'lista', formato: 'la-cuadra', paradas: [] } }, reg)).toEqual([]);
  });
});

describe('lo que exige cada formato', () => {
  it('cada formato exige lo suyo', () => {
    const ruta = { formatoEditorial: 'micro-itinerario', barrio: 'San Telmo', remotion: { plantilla: 'ruta', formato: 'micro-itinerario', gasto: 'medio', paradas: [{ hora: '17:00', barrio: 'X' }, { hora: '19:00', barrio: 'X' }, { hora: '21:00', barrio: 'X' }] } };
    expect(formatoEditorialProblems(ruta)).toEqual([]);
    expect(formatoEditorialProblems({ ...ruta, remotion: { ...ruta.remotion, gasto: '$5000' } }).join(' ')).toMatch(/gasto/);
    // Solo GRATIS desde el 14/12/2026 (dueño, 13/12, CTR-19): sin nivel estimado; "gratis" con la fuente que lo dice.
    const nueva = { ...ruta, date: '2026-12-14', remotion: { ...ruta.remotion, gasto: undefined } };
    expect(formatoEditorialProblems(nueva)).toEqual([]);
    expect(formatoEditorialProblems({ ...nueva, remotion: { ...nueva.remotion, gasto: 'medio' } }).join(' ')).toMatch(/sin nivel de gasto/);
    expect(formatoEditorialProblems({ ...nueva, remotion: { ...nueva.remotion, gasto: 'gratis' } }).join(' ')).toMatch(/gratisFuente/);
    expect(formatoEditorialProblems({ ...nueva, remotion: { ...nueva.remotion, gasto: 'gratis', gratisFuente: 'https://turismo.buenosaires.gob.ar/' } })).toEqual([]);
    expect(formatoEditorialProblems({ ...ruta, remotion: { ...ruta.remotion, paradas: [{ hora: '21:00', barrio: 'X' }, { hora: '19:00', barrio: 'X' }, { hora: '22:00', barrio: 'X' }] } }).join(' ')).toMatch(/cronológico/);
    expect(formatoEditorialProblems({ formatoEditorial: 'clima', formato: 'placas' }).join(' ')).toMatch(/clima/);
    expect(formatoEditorialProblems({ formatoEditorial: 'anti-plan', barrio: 'La Boca', formato: 'paseo', slides: [{ kind: 'item', lines: ['Andá temprano'] }] }).join(' ')).toMatch(/evitar/);
    expect(formatoEditorialProblems({ formatoEditorial: 'top20' }).join(' ')).toMatch(/no existe/);
    expect(ORDEN).toContain('duelo');
  });
});

describe('manual de voz', () => {
  it('frena folleto, exclamaciones y emojis infantiles; deja pasar el tono editorial', () => {
    expect(textoProblems('¡Planazo imperdible en Palermo! 🎉', { pantalla: true }).length).toBeGreaterThanOrEqual(3);
    expect(textoProblems('Un rincón mágico que te va a encantar').length).toBeGreaterThan(0);
    expect(textoProblems('Palermo un martes a las 18 es otro barrio. Tres paradas, sin fila.', { pantalla: true })).toEqual([]);
    expect(textoProblems('📍 San Telmo · 🕘 de 17 a 21')).toEqual([]);
    expect(textoProblems('El único bar notable de Villa Real')).toEqual([]);
  });

  it('revisa pantalla, voz y textos de cada red', () => {
    const p = { slides: [{ kind: 'cover', title: 'POV: llegás a San Telmo' }], voz: { texto: 'Increíble' }, instagram: { caption: 'Mirá 🦁🦖' } };
    const e = vozEditorialProblems(p).join(' ');
    expect(e).toMatch(/gastado/);
    expect(e).toMatch(/Increíble/i);
    expect(e).toMatch(/infantiles/);
  });
});

describe('bloqueo visual de 45 días', () => {
  it('la misma foto se reconoce aunque se nombre distinto', () => {
    expect(claveVisual('/lugares/ecoparque.webp')).toBe(claveVisual('ecoparque'));
    expect(claveVisual('pexels-123')).toBe(claveVisual('https://images.pexels.com/photos/123/pexels-photo-123.jpeg?h=2400'));
    expect(visualesDe({ slides: [{ photo: '/lugares/a.webp' }], remotion: { paradas: [{ fotos: [{ id: 'a' }, { id: 'pexels-9' }] }] } })).toEqual(['sitio:a', 'pexels:9']);
  });

  it('frena dentro de los 45 días, en cualquier orden, y deja pasar después', () => {
    const post = { date: '2026-12-08', slides: [{ photo: '/lugares/a.webp' }] };
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-11-01' }])).toHaveLength(1);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-12-20' }])).toHaveLength(1);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'y', date: '2026-10-20' }])).toHaveLength(0);
    expect(repetidosProblems(post, 'x', [{ clave: 'sitio:a', stem: 'x', date: '2026-12-08' }])).toHaveLength(0);
    expect(BLOQUEO_DIAS).toBe(45);
  });

  it('descarta el plano genérico de banco y prefiere la atmósfera', () => {
    expect(esGenerico('woman, portrait, smiling, looking at camera')).toBe(true);
    expect(esGenerico('coffee, table, window light')).toBe(false);
    expect(puntajeAtmosfera('close up, texture, neon, rain')).toBeGreaterThan(puntajeAtmosfera('city'));
  });
});

describe('subtítulos por palabra', () => {
  const palabras = [
    { w: 'Palermo', t0: 0.1, t1: 0.5 },
    { w: 'un', t0: 0.5, t1: 0.6 },
    { w: 'martes', t0: 0.6, t1: 1 },
    { w: 'a', t0: 1, t1: 1.1 },
    { w: 'las', t0: 1.1, t1: 1.2 },
    { w: 'Tres', t0: 2, t1: 2.3 },
  ];
  it('agrupa de a 4 y corta en las pausas', () => {
    expect(frases(palabras).map((f: { palabras: unknown[] }) => f.palabras.length)).toEqual([4, 1, 1]);
    expect(srtDePalabras(palabras)).toMatch(/^1\n00:00:00,100 --> 00:00:01,100\nPalermo un martes a\n\n2\n/);
  });
});

describe('loop de aprendizaje', () => {
  it('clasifica ganchos por palanca', () => {
    expect(tipoDeGancho('Si vas a Caminito un domingo a las 15, perdiste')).toBe('aversión a la pérdida');
    expect(tipoDeGancho('Mismo sábado, dos ciudades: Mataderos o Palermo?')).toBe('contraste');
    expect(tipoDeGancho('El horario del Rosedal que casi nadie usa')).toBe('brecha de curiosidad');
    expect(tipoDeGancho('POV: llegás tarde')).toBe('pov');
  });

  it('ordena por índice y no pasa de 80 líneas', () => {
    const o = (stem: string, formato: string, indice: number) => ({ stem, gancho: 'g', dims: { formato, gancho: 'afirmación', barrio: 'X', duracion: '15 a 25 s', horario: '08:00' }, guardados: 0, compartidos: 0, comentarios: 0, vistas: 100, retencion: null, indice });
    const obs = Array.from({ length: 40 }, (_, i) => o(`s${i}`, ORDEN[i % 6], i % 6));
    expect(agrupar(obs, 'formato')[0].valor).toBe(ORDEN[5]);
    const md = learningsMd(obs, '2026-12-08');
    expect(md.trim().split('\n').length).toBeLessThanOrEqual(80);
    expect(md).toMatch(/Reglas para el próximo guion/);
    expect(learningsMd([], '2026-12-08')).toMatch(/Todavía no hay/);
  });
});

describe('semana contra semana (dueño 19/12/2026)', () => {
  const o = (fecha: string, vistas: number, guardados: number, retencion: number | null) => ({ fecha, vistas, alcance: vistas, guardados, compartidos: 0, comentarios: 0, retencion, indice: guardados * 3 });
  it('compara las piezas de hace 2 a 8 días contra las de 9 a 15 y marca la flecha', () => {
    const L = semanaContraSemana([o('2026-12-15', 400, 4, 0.3), o('2026-12-16', 600, 2, null), o('2026-12-08', 200, 0, 0.2), o('2026-12-18', 9999, 9, 1)], '2026-12-19').join('\n');
    expect(L).toMatch(/Piezas: 2 \(antes 1\)/);
    expect(L).toMatch(/Vistas por pieza: \*\*500\*\* \(antes 200\) ↑/);
    expect(L).toMatch(/Retención media: \*\*30 %\*\* \(antes 20 %\) ↑/);
  });
  it('sin piezas de la semana lo dice', () => {
    expect(semanaContraSemana([], '2026-12-19').join('\n')).toMatch(/Todavía no hay piezas/);
  });
});
