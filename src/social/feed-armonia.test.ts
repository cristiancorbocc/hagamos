// Armonía de feed y coherencia de perfil (dueño, 06/12/2026): familias de portada, guardia, hilo narrativo, bitácora
// de Threads, grilla maestra de portadas (sharp y Remotion) y portada como primer cuadro del video.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// El registro real de podas (content/social) cambia cada noche: los tests no dependen de él (13/12/2026).
vi.mock('../../scripts/social/podar-medios.mjs', async (orig) => ({ ...(await orig()), estaPodada: () => false }));

import {
  ENCUADRES,
  FAMILIAS,
  FEED_DESDE,
  FONDOS,
  REGLAS,
  VARIANTES,
  armoniaProblems,
  cabeceraHilo,
  elegirFondo,
  elegirVariante,
  familiaDeFormato,
  grillaProblems,
  guardiaArmonia,
  hiloDe,
  hiloProblems,
  perfilVisual,
  planHilo,
  planPortadas,
  portadaProblems,
  quiebres,
  retomaTexto,
  // @ts-expect-error módulo .mjs sin tipos
} from '../../scripts/social/feed-armonia.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { GRILLA, etiquetaPortada, ganchoPortada } from '../../scripts/social/portada.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { MAX_CHARS, threadsProblems, threadsText } from '../../scripts/social/threads.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { PORTADA_SEG, correrVtt, portadaArgs } from '../../scripts/social/video.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { grillaEditorial, leerRegistro } from '../../scripts/social/formatos-editoriales.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { serieDelTurno } from '../../scripts/social/contexto-temporal.mjs';
// @ts-expect-error módulo .mjs sin tipos
import { DESTACADAS } from '../../scripts/social/perfil-assets.mjs';

type Entrada = { stem: string; date: string; publishAt: string; familia: string; variante: string; dominante: string; densidad: string; encuadre: string };
type Post = Record<string, unknown> & { date: string; publishAt: string };

const perfil = (variante: string) => {
  const v = VARIANTES[variante];
  return { familia: v.familia, variante, dominante: v.dominante, densidad: FAMILIAS[v.familia].densidad, encuadre: FAMILIAS[v.familia].encuadre };
};
const entrada = (stem: string, publishAt: string, variante: string, date = '2026-12-08'): Entrada => ({ stem, date, publishAt, ...perfil(variante) });
const carrusel = (date: string, publishAt: string, estilo: string, extra: Record<string, unknown> = {}): Post => ({
  date,
  publishAt,
  estilo,
  barrio: 'Villa Crespo',
  link: 'https://www.chehagamos.com/barrios/villa-crespo',
  instagram: { format: 'carousel', caption: 'x chehagamos.com' },
  slides: [{ kind: 'cover', title: 'Villa Crespo en 5 paradas' }],
  ...extra,
});

describe('familias y grilla maestra', () => {
  it('cada familia tiene densidad y encuadre propios, y cada variante un color dominante distinto entre familias', () => {
    const densidades = (Object.values(FAMILIAS) as { densidad: string }[]).map((f) => f.densidad);
    const encuadres = (Object.values(FAMILIAS) as { encuadre: string }[]).map((f) => f.encuadre);
    expect(new Set(densidades).size).toBe(3);
    expect(new Set(encuadres).size).toBe(3);
    for (const v of Object.values(VARIANTES) as { familia: string; dominante: string }[]) expect(FAMILIAS[v.familia]).toBeTruthy();
    expect(REGLAS.find((r: { campo: string }) => r.campo === 'dominante').ventana).toBe(2);
  });

  it('el texto de la portada entra en la zona universal 9:16 y en el recorte 3:4 de la grilla de Instagram', () => {
    // Zona universal (ba-visual-director): arriba 290, abajo 560, izquierda 80, derecha 200.
    expect(GRILLA.arriba).toBeGreaterThanOrEqual(290);
    expect(GRILLA.abajo).toBeLessThanOrEqual(1920 - 560);
    expect(GRILLA.x).toBeGreaterThanOrEqual(80);
    expect(GRILLA.x + GRILLA.ancho).toBeLessThanOrEqual(1080 - 200);
    expect(GRILLA.arriba).toBeGreaterThanOrEqual(GRILLA.recorte34.arriba);
    expect(GRILLA.pie + 60).toBeLessThanOrEqual(GRILLA.recorte34.abajo);
    expect(GRILLA.recorte34.abajo - GRILLA.recorte34.arriba).toBe(1440); // 1080 × 4/3
  });

  it('Remotion usa la misma grilla maestra que portada.mjs', () => {
    const ts = readFileSync('remotion/src/grilla.ts', 'utf8');
    for (const k of ['w', 'h', 'x', 'ancho', 'arriba', 'abajo', 'pie']) expect(ts).toMatch(new RegExp(`\\b${k}: ${GRILLA[k]}\\b`));
    for (const v of Object.keys(VARIANTES)) expect(ts).toContain(`'${v}': { familia: '${VARIANTES[v].familia}', dominante: '${VARIANTES[v].dominante}' }`);
  });

  it('etiqueta barrio · momento y gancho corto (sin cortar abreviaturas)', () => {
    expect(etiquetaPortada({ barrio: 'Palermo', contexto: { dia_semana: 'sábado' } })).toBe('PALERMO · SÁBADO');
    expect(etiquetaPortada({ remotion: { gancho: { etiqueta: 'Chacarita · domingo' } } })).toBe('CHACARITA · DOMINGO');
    expect(ganchoPortada({ slides: [{ kind: 'cover', title: '¿Otra vez el bar de siempre? Cortá el miércoles acá' }] })).toBe('¿Otra vez el bar de siempre?');
    expect(ganchoPortada({ slides: [{ kind: 'cover', title: 'Manuel B. Gonnet a pie, sin apuro y en orden' }] })).toMatch(/^Manuel B\. Gonnet/);
    expect(portadaProblems({ portada: { variante: 'tipo-papel', gancho: 'uno dos tres cuatro cinco seis siete' } }).join(' ')).toMatch(/6 palabras/);
    expect(portadaProblems({ portada: { variante: 'no-existe' } }).join(' ')).toMatch(/portada.variante/);
  });
});

describe('guardia de armonía', () => {
  it('detecta la misma familia que la anterior y el mismo layout o color que las 2 anteriores', () => {
    const prev = [entrada('b', '10:30', 'tipo-papel'), entrada('a', '08:00', 'foto-velo')];
    expect(armoniaProblems(perfil('contraste-noche'), prev)).toEqual([]);
    expect(armoniaProblems(perfil('foto-velo'), prev).join(' ')).toMatch(/layout de portada \(foto-velo\)/);
    expect(armoniaProblems(perfil('tipo-naranja'), prev).join(' ')).toMatch(/familia visual \(B\)/);
  });

  it('elige una variante que no rompe la secuencia; sin foto, nunca la familia A', () => {
    const prev = [entrada('b', '10:30', 'tipo-papel'), entrada('a', '08:00', 'contraste-noche')];
    const sinFoto = { date: '2026-12-08', publishAt: '12:30', slides: [{ kind: 'cover', title: 'x' }], remotion: { plantilla: 'lista', paradas: [] } };
    const r = elegirVariante(sinFoto, prev, 'public');
    expect(r.perfil.familia).not.toBe('A');
    const conFoto = { ...sinFoto, slides: [{ kind: 'cover', title: 'x', photo: '/lugares/__no__.webp' }], remotion: { plantilla: 'lista', paradas: [{ fotos: [{ id: 'parque-centenario' }] }] } };
    if (existsSync('public/lugares/parque-centenario.webp')) expect(elegirVariante(conFoto, prev, 'public').perfil.familia).toBe('A');
  });

  it('re-estiliza un carrusel que repite (portada y estilo de las placas) y no toca lo anterior a FEED_DESDE', () => {
    const cola = [
      { stem: '2026-12-08-3', post: carrusel('2026-12-08', '08:00', 'naranja') },
      { stem: '2026-12-08-5', post: carrusel('2026-12-08', '10:30', 'naranja') },
    ];
    const secuencia = [entrada('2026-12-08-3', '08:00', 'tipo-naranja')];
    const { post, cambios } = guardiaArmonia(cola[1]!.post, '2026-12-08-5', { secuencia, cola });
    expect(cambios.join(' ')).toMatch(/portada tipo-naranja →/);
    expect(post.portada.familia).not.toBe('B');
    expect(post.estilo).toBe(VARIANTES[post.portada.variante].estilo);
    expect(armoniaProblems(perfilVisual(post), secuencia)).toEqual([]);
    const viejo = carrusel('2026-12-06', '10:30', 'naranja');
    expect(guardiaArmonia(viejo, '2026-12-06-5', { secuencia, cola }).cambios).toEqual([]);
    expect(FEED_DESDE).toBe('2026-12-07');
  });

  it('si ninguna variante evita la repetición, no anota "portada X → X" (la portada no queda pendiente en cada turno)', () => {
    // Carrusel noche sin foto después de un "noche" y un "papel": toda variante repite algo y la de menos quiebres es la suya.
    const post = carrusel('2026-12-08', '12:30', 'noche');
    const secuencia = [entrada('2026-12-08-3', '08:00', 'contraste-noche'), entrada('2026-12-08-5', '10:30', 'tipo-papel')];
    expect(armoniaProblems(perfilVisual(post), [secuencia[1], secuencia[0]])).not.toEqual([]);
    const { post: out, cambios } = guardiaArmonia(post, '2026-12-08', { secuencia, cola: [{ stem: '2026-12-08', post }] });
    expect(cambios.filter((c: string) => /^(portada|estilo de placas)/.test(c))).toEqual([]);
    expect(out.portada.variante).toBe('contraste-noche');
    expect(out.estilo).toBe('noche');
  });

  it('una pieza armónica se queda como está (la guardia no cambia por cambiar)', () => {
    const cola = [{ stem: '2026-12-08-5', post: carrusel('2026-12-08', '10:30', 'papel') }];
    const secuencia = [entrada('2026-12-08-3', '08:00', 'contraste-noche')];
    const { post, cambios } = guardiaArmonia(cola[0]!.post, '2026-12-08-5', { secuencia, cola });
    expect(post.estilo).toBe('papel');
    expect(post.portada.variante).toBe('tipo-papel');
    expect(cambios.filter((c: string) => c.startsWith('portada'))).toEqual([]);
  });

  it('el plan de 8 turnos alterna familias: cualquier fila de 3 del perfil tiene A, B y C', () => {
    const naturales = ['B', 'A', 'C', 'A', 'B', 'C', 'A', 'C'];
    const horas = ['08:00', '10:30', '12:30', '15:30', '17:30', '18:30', '20:30', '22:00'];
    const plan = planPortadas('2026-12-08', horas.map((hora, i) => ({ hora, familia: naturales[i] })), [entrada('x', '22:00', 'foto-velo', '2026-12-07')]);
    const sec: { familia: string; variante: string }[] = plan.map((p: { hora: string; variante: string }, i: number) => entrada(`p${i}`, p.hora, p.variante));
    expect(quiebres(sec)).toEqual([]);
    for (let i = 2; i < sec.length; i++) expect(new Set(sec.slice(i - 2, i + 1).map((e) => e.familia)).size).toBe(3);
    // En la familia B se turnan papel y naranja.
    const bs = sec.filter((e) => e.familia === 'B').map((e) => e.variante);
    for (let i = 1; i < bs.length; i++) expect(bs[i]).not.toBe(bs[i - 1]);
  });

  it('la grilla 70/20/10 anota la familia natural de cada formato y el registro la declara', () => {
    const reg = leerRegistro();
    for (const f of reg.formatos) expect(['A', 'B', 'C']).toContain(familiaDeFormato(f));
    expect(familiaDeFormato({ plantilla_remotion: 'versus' })).toBe('C');
    expect(familiaDeFormato({ plantilla_remotion: 'placas' })).toBe('B');
    const g = grillaEditorial('2026-12-10', 8, { reg, cola: [] });
    for (const x of g) expect(['A', 'B', 'C']).toContain(x.familia);
  });
});

describe('hilo narrativo', () => {
  const pieza = (publishAt: string, barrio: string, extra: Record<string, unknown> = {}): Post => ({ date: '2026-12-08', publishAt, barrio, link: 'https://www.chehagamos.com/', ...extra });
  const cola = [
    { stem: '2026-12-08-3', post: pieza('08:00', 'Saavedra') },
    { stem: '2026-12-08-5', post: pieza('10:30', 'Flores') },
    { stem: '2026-12-08', post: pieza('12:30', 'Boedo') },
  ];

  it('la serie sale del calendario: feriado y finde son "Finde en CABA"; día hábil, "Radar de Barrio"', () => {
    expect(serieDelTurno({ laborable: false, hora: '10:30' })).toBe('finde-en-caba');
    expect(serieDelTurno({ laborable: true, hora: '18:30', dia_semana: 'viernes' })).toBe('finde-en-caba');
    expect(serieDelTurno({ laborable: true, hora: '12:30', dia_semana: 'miércoles' })).toBe('radar-de-barrio');
  });

  it('cada pieza retoma la anterior de su serie y la última cierra con la que abrió el día', () => {
    const h1 = hiloDe(cola[0]!.post, '2026-12-08-3', cola);
    const h2 = hiloDe(cola[1]!.post, '2026-12-08-5', cola);
    const h3 = hiloDe(cola[2]!.post, '2026-12-08', cola);
    expect(h1).toMatchObject({ serie: 'finde-en-caba', posicion: 1, total: 3, rol: 'abre' });
    expect(h1.ancla).toBeUndefined();
    expect(h2).toMatchObject({ rol: 'sigue', ancla: { barrio: 'Saavedra' } });
    expect(h3).toMatchObject({ rol: 'cierra', ancla: { barrio: 'Saavedra', stem: '2026-12-08-3' } });
    expect(retomaTexto(h3)).toBe('Para cerrar el plan que te pasamos antes en Saavedra:');
    expect(cabeceraHilo(h2)).toBe('Finde en CABA · 2/3');
    const ruta = hiloDe(pieza('15:30', 'Caballito', { formatoEditorial: 'micro-itinerario' }), '2026-12-08-6', cola);
    expect(ruta.serie).toBe('sin-auto');
  });

  it('el plan del día encadena las series y marca el turno ancla', () => {
    const p = planHilo([
      { hora: '08:00', serie: 'finde-en-caba' },
      { hora: '10:30', serie: 'sin-auto' },
      { hora: '12:30', serie: 'finde-en-caba' },
      { hora: '22:00', serie: 'finde-en-caba' },
    ]);
    expect(p.map((x: { rol: string }) => x.rol)).toEqual(['abre', 'abre', 'sigue', 'cierra']);
    expect(p[2].anclaTurno).toBe('08:00');
    expect(p[3].anclaTurno).toBe('08:00');
  });

  it('verdad primero: no se retoma "lo de más temprano" si no existe o con otro barrio', () => {
    const falso = pieza('12:30', 'Boedo', { instagram: { caption: 'Para cerrar el plan que te pasamos hoy temprano en Palermo: …' } });
    expect(hiloProblems(falso, '2026-12-08', cola).join(' ')).toMatch(/no nombra Saavedra/);
    const sinAncla = pieza('08:00', 'Saavedra', { instagram: { caption: 'Lo de hoy temprano sigue acá' } });
    expect(hiloProblems(sinAncla, '2026-12-08-3', cola).join(' ')).toMatch(/no hay pieza anterior/);
    const bien = pieza('12:30', 'Boedo', { instagram: { caption: 'Para cerrar el plan que te pasamos antes en Saavedra: Boedo.' } });
    expect(hiloProblems(bien, '2026-12-08', cola)).toEqual([]);
  });

  it('Threads arma la bitácora: serie, posición y la retoma real, sin pasarse de 480 caracteres', () => {
    const post = {
      date: '2026-12-08',
      publishAt: '12:30',
      link: 'https://www.chehagamos.com/barrios/boedo',
      slides: [
        { kind: 'cover', title: 'Boedo para cerrar el feriado' },
        { kind: 'item', title: 'Esquina Homero Manzi', lines: ['Tango y bodegón en una esquina con historia, a metros de la avenida San Juan y de la plaza.'] },
        { kind: 'item', title: 'Café Margot', lines: ['Sándwich de pavita en escabeche, una tradición del barrio que todavía se pide en la barra.'] },
        { kind: 'item', title: 'Pasaje San Ignacio', lines: ['Un pasaje tranquilo para caminar después de comer, con casas bajas y árboles.'] },
        { kind: 'closing', title: '¿Con cuál cerrás?' },
      ],
      hilo: { serie: 'finde-en-caba', nombre: 'Finde en CABA', posicion: 3, total: 3, rol: 'cierra', ancla: { stem: '2026-12-08-3', publishAt: '08:00', barrio: 'Saavedra' } },
    };
    const t = threadsText(post);
    expect(t.startsWith('Finde en CABA · 3/3\nPara cerrar el plan que te pasamos antes en Saavedra:')).toBe(true);
    expect(t.length).toBeLessThanOrEqual(MAX_CHARS);
    expect(threadsProblems(t)).toEqual([]);
    const sinHilo: Record<string, unknown> = { ...post };
    delete sinHilo.hilo;
    expect(threadsText(sinHilo).startsWith('Boedo para cerrar el feriado')).toBe(true);
  });
});

describe('portada en el video y en el perfil', () => {
  it('el video arranca con la portada (6 cuadros) y el audio y los subtítulos se corren lo mismo', () => {
    expect(PORTADA_SEG).toBeCloseTo(0.2);
    const args = portadaArgs('in.mp4', 'portada.jpg', 'out.mp4');
    const fc = args[args.indexOf('-filter_complex') + 1];
    expect(fc).toMatch(/concat=n=2:v=1:a=0/);
    expect(fc).toMatch(/adelay=200:all=1/);
    expect(args.at(-1)).toBe('out.mp4');
    expect(portadaArgs('in.mp4', 'p.jpg', 'o.mp4', { audio: false })).not.toContain('[ao]');
    expect(correrVtt('00:00:01.500 --> 00:00:02.000', 0.2)).toBe('00:00:01.700 --> 00:00:02.200');
  });

  it('assets de perfil: foto única y 4 destacadas generadas', () => {
    expect(DESTACADAS.map((d: { nombre: string }) => d.nombre)).toEqual(['Hoy / Finde', 'Gratis', 'Escapadas', 'Barrios']);
    for (const f of ['avatar', ...DESTACADAS.map((d: { id: string }) => `destacada-${d.id}`)]) expect(existsSync(`public/marca/perfil/${f}.png`)).toBe(true);
    expect(readFileSync('docs/IDENTIDAD_PERFILES_REDES.md', 'utf8')).toMatch(/chehagamos\.com/);
  });
});

describe('listas de YouTube por serie', () => {
  it('cada serie del hilo tiene su lista con descripción y link al sitio, y cada video va a la de su serie', async () => {
    // @ts-expect-error módulo .mjs sin tipos
    const { listaYoutube, serieYoutube } = await import('../../scripts/social/publish.mjs');
    for (const serie of ['finde-en-caba', 'radar-de-barrio', 'sin-auto']) {
      const l = listaYoutube(serie);
      expect(l?.titulo).toBeTruthy();
      expect(l?.descripcion).toMatch(/chehagamos\.com/);
      expect(l?.descripcion).not.toMatch(/\bapp\b|\$/i);
    }
    expect(listaYoutube('otra')).toBeNull();
    expect(serieYoutube({ hilo: { serie: 'radar-de-barrio' } })).toBe('radar-de-barrio');
    expect(serieYoutube({ formatoEditorial: 'micro-itinerario', date: '2026-12-09', publishAt: '12:30' })).toBe('sin-auto');
    expect(serieYoutube({ date: '2026-12-12', publishAt: '12:30' })).toBe('finde-en-caba');
    // Largos por barrio (dueño, 25/12/2026): lista aparte, solo si es un largo y la pide.
    const largo = { hilo: { serie: 'radar-de-barrio' }, youtube: { formato: 'normal', lista: 'barrio-por-barrio' } };
    expect(serieYoutube(largo)).toBe('barrio-por-barrio');
    expect(listaYoutube(serieYoutube(largo))).toMatchObject({ titulo: 'Buenos Aires, barrio por barrio' });
    expect(serieYoutube({ ...largo, youtube: { formato: 'normal' } })).toBe('radar-de-barrio');
  });
});

describe('portadas en el robot de redes (redes.yml)', () => {
  it('pide portada para lo que no la tiene o rompe la grilla, y no toca lo ya publicado', async () => {
    const { mkdtempSync, mkdirSync, writeFileSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    // @ts-expect-error módulo .mjs sin tipos
    const { portadasPendientes } = await import('../../scripts/social/feed-armonia.mjs');
    const base = mkdtempSync(join(tmpdir(), 'portadas-'));
    const dir = join(base, 'cola');
    const publicados = join(base, 'publicado');
    const root = join(base, 'public');
    mkdirSync(dir);
    mkdirSync(publicados);
    const piezas: Record<string, Post> = {
      '2026-12-08': carrusel('2026-12-08', '08:00', 'papel', { portada: { familia: 'B', variante: 'tipo-papel' } }),
      '2026-12-08-2': carrusel('2026-12-08', '10:30', 'papel', { portada: { familia: 'B', variante: 'tipo-papel' } }),
      '2026-12-08-3': carrusel('2026-12-08', '12:30', 'noche', { portada: { familia: 'C', variante: 'contraste-noche' } }),
    };
    for (const [stem, post] of Object.entries(piezas)) writeFileSync(join(dir, `${stem}.json`), JSON.stringify(post));
    // La primera ya salió; la tercera ya tiene portada y es armónica.
    writeFileSync(join(publicados, '2026-12-08.json'), '{}');
    mkdirSync(join(root, 'redes/p/2026-12-08-3'), { recursive: true });
    writeFileSync(join(root, 'redes/p/2026-12-08-3/portada.jpg'), 'x');
    const secuencia = [entrada('2026-12-08', '08:00', 'tipo-papel')];
    const cola = Object.entries(piezas).map(([stem, post]) => ({ stem, post }));
    const pend = portadasPendientes('2026-12-08', { root, dir, publicados, secuencia, cola });
    expect(pend.map((p: { stem: string }) => p.stem)).toEqual(['2026-12-08-2']);
    // Repite B con la anterior: la guardia cambia el estilo del carrusel, así que hay que volver a dibujar las placas.
    expect(pend[0]).toMatchObject({ motivo: 'sin portada', rehacerPlacas: true });
    expect(portadasPendientes('2026-12-07', { root, dir, publicados, secuencia, cola })).toEqual([]);
  });
});

describe('caricaturas en la grilla (dueño, 29/12/2026: «que se vea lindo el feed»)', () => {
  type Cara = { stem: string; familia: string; dominante: string; encuadre: string };
  const cara = (stem: string, dominante: string, encuadre: string): Cara => ({ stem, familia: 'D', dominante, encuadre });
  /** Dos meses de perfil, seis por día: el chiste trae el encuadre y el sistema elige el fondo. La más nueva primero. */
  const perfilLargo = () => {
    let prev: Cara[] = [cara('v3', 'noche', 'dividido'), cara('v2', 'naranja', 'tipografico'), cara('v1', 'papel', 'tipografico')];
    for (let i = 0; i < 360; i++) {
      const encuadre = ENCUADRES[(i * 7 + (i >> 2)) % 3];
      prev = [cara(`c${i}`, elegirFondo(encuadre, prev), encuadre), ...prev];
    }
    return prev;
  };
  const mismoFondoPegado = (l: Cara[]) => l.filter((e, i) => [1, 3].some((d) => l[i + d]?.dominante === e.dominante)).length;

  it('nunca deja el mismo fondo al lado ni arriba, tampoco si una no sale', () => {
    const l = perfilLargo();
    expect(mismoFondoPegado(l)).toBe(0);
    expect(mismoFondoPegado(l.filter((_, i) => i % 13 !== 5))).toBe(0);
  });

  it('arranca lejos de las portadas de diciembre', () => {
    const f = elegirFondo('manos', [cara('a', 'noche', 'dividido'), cara('b', 'noche', 'dividido'), cara('c', 'naranja', 'tipografico'), cara('d', 'papel', 'tipografico')]);
    expect(['rosa', 'agua', 'petroleo']).toContain(f);
  });

  it('marca el fondo repetido y el encuadre pegado', () => {
    const q = grillaProblems(cara('n', 'sol', 'dos'), [cara('a', 'agua', 'dos'), cara('b', 'sol', 'uno')]);
    expect(q.map((x: { que: string }) => x.que)).toEqual(['encuadre dos', 'fondo sol']);
  });

  it('redibujar las placas no borra la caricatura; una portada del robot, sí', async () => {
    // @ts-expect-error módulo .mjs sin tipos
    const { sinPerderCaricatura } = await import('../../scripts/social/render.mjs');
    const dir = mkdtempSync(join(tmpdir(), 'caricatura-'));
    const archivo = join(dir, 'portada.jpg');
    const vaciar = async () => rmSync(archivo, { force: true });
    writeFileSync(archivo, 'dibujo');
    await sinPerderCaricatura({ portada: { caricatura: { fondo: 'sol', encuadre: 'dos' } } }, archivo, vaciar);
    expect(readFileSync(archivo, 'utf8')).toBe('dibujo');
    await sinPerderCaricatura({ portada: { familia: 'B', variante: 'tipo-papel' } }, archivo, vaciar);
    expect(existsSync(archivo)).toBe(false);
  });

  it('nada queda debajo del ícono de video ni del contador de vistas de la grilla de Instagram (dueño, 01/01/2027)', async () => {
    // @ts-expect-error módulo .mjs sin tipos
    const { tintaBajoIcono, CONTADOR_VISTAS, ICONO_DESDE } = await import('../../scripts/social/portada.mjs');
    const letra = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#FFC21A"/><rect x="700" y="290" width="310" height="40" fill="#1D1B1A"/></svg>');
    expect(await tintaBajoIcono(letra)).toBeGreaterThan(0.01);
    const cola = 'content/social/cola';
    const tapadas: string[] = [];
    for (const f of readdirSync(cola).filter((x) => x.endsWith('.json') && x >= ICONO_DESDE)) {
      const portada = `public/redes/p/${f.replace('.json', '')}/portada.jpg`;
      if (!JSON.parse(readFileSync(join(cola, f), 'utf8')).portada?.caricatura || !existsSync(portada)) continue;
      if ((await tintaBajoIcono(portada)) > 0.01) tapadas.push(`${f}: título`);
      if ((await tintaBajoIcono(portada, CONTADOR_VISTAS)) > 0.001) tapadas.push(`${f}: pie`);
    }
    expect(tapadas, 'el título termina en x=850 y el pie en y=1543 (docs/REDES_PORTADAS.md)').toEqual([]);
  });

  it('la guardia no toca una caricatura dibujada y controla que la ficha esté bien', () => {
    const post = carrusel('2027-01-01', '12:30', 'naranja', { portada: { caricatura: { fondo: 'sol', encuadre: 'dos' } } });
    const { post: out, cambios } = guardiaArmonia(post, '2027-01-01', { secuencia: [], cola: [] });
    expect(out.portada).toEqual(post.portada);
    expect(cambios.filter((c: string) => c.startsWith('portada'))).toEqual([]);
    expect(portadaProblems(post)).toEqual([]);
    expect(portadaProblems({ ...post, portada: { caricatura: { fondo: 'violeta', encuadre: 'x' } } })).toHaveLength(2);
    expect(Object.keys(FONDOS)).toHaveLength(6);
  });
});
