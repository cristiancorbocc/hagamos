// Ritmo respirado, gancho con tensión, regla anti-turista, mezcla con groove y cortes de escena en las pausas
// (dueño, 06/12/2026, después de ver el video de prueba "San Telmo de 5 a 9").
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo JS de scripts sin tipos
import { CIERRE_VOZ, PAUSAS, PROSODIA, RITMO, bloquesDe, otraVoz, conCierre, hablado, pausaTras, segmentosDe, ssmlDe, unirBloques, vozRespiradaProblems } from '../../scripts/social/voz.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { ganchoProblems } from '../../scripts/social/voz-editorial.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { esPostal, postalesProblems } from '../../scripts/social/anti-turista.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { elegirPistaPropia } from '../../scripts/social/musica-propia.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { mezclaDe } from '../../remotion/scripts/render.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { factualProblems, vozVsPlacaProblems } from '../../scripts/social/guion-verificado.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { checkEstetica } from '../../scripts/social/marca-check.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { vozObligatoriaProblems } from '../../scripts/social/validate.mjs';
import { ajustar, duracion, FPS, tramos, volumenMusica, type Guion } from '../../remotion/src/marca';

const w = (texto: string, t0: number, paso = 0.3) => texto.split(' ').map((x, i) => ({ w: x, t0: t0 + i * paso, t1: t0 + i * paso + 0.25 }));

// Guion de la v3 (06/12/2026): gancho que corta la rutina, una idea por parada, *énfasis* y datos de la ficha.
const V3 = [
  '¿Otro finde haciendo exactamente lo mismo? Cortá por *Saavedra* con este plan.',
  'Arrancá pedaleando entre árboles, lejos del tránsito, en la *bicisenda* del Sarmiento.',
  'Después, mate y pasto bajo los árboles, con *calesita* incluida.',
  'Y cerrás comiendo *como en casa*. En la vieja proveeduría de la esquina.',
];

// Gancho en dos partes (dueño, 07/12/2026): golpe corto que la voz dice solo + promesa.
const V4 = ['¡¿Otra vez lo mismo?! Cortá por *Saavedra* con este plan.', ...V3.slice(1)];

describe('golpe + promesa y dúo (07/12/2026)', () => {
  it('desde el 08/12 el gancho abre con un golpe de 2 a 5 palabras y una promesa', () => {
    const post = { date: '2026-12-08', voz: { bloques: V4 } };
    expect(vozRespiradaProblems(post, 4)).toEqual([]);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: V3 } }, 4).join(' ')).toMatch(/golpe.*de 2 a 5 palabras/);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: ['¿Otro finde igual en casa con la misma rutina de siempre?', ...V3.slice(1)] } }, 4).join(' ')).toMatch(/golpe \+ promesa/);
  });

  it('el golpe sale solo, más agudo y fuerte, con 250 ms de aire; con dúo lo dice la otra voz', () => {
    const bl = conCierre(V4);
    const sg = segmentosDe(bl, { golpe: true, duo: otraVoz('elena') });
    expect(sg[0]).toMatchObject({ texto: '¡¿Otra vez lo mismo?!', quien: 'tomas', pitch: PROSODIA.golpe.pitch, pausa: PAUSAS.golpe });
    expect(sg[1]).toMatchObject({ texto: 'Cortá por Saavedra con este plan.', bloque: 0, pitch: PROSODIA.gancho.pitch });
    expect(sg[1].quien).toBeUndefined();
    // Sin golpe, el gancho va entero en un solo segmento (piezas viejas).
    expect(segmentosDe(bl)[0].texto).toBe(hablado(V4[0]));
    expect(otraVoz('tomas')).toBe('elena');
  });

  it('ningún video sin voz en off desde el 08/12', () => {
    const reel = { date: '2026-12-08', instagram: { format: 'reel' } };
    expect(vozObligatoriaProblems(reel).join(' ')).toMatch(/video sin voz/);
    expect(vozObligatoriaProblems({ ...reel, voz: { bloques: V4 } })).toEqual([]);
    expect(vozObligatoriaProblems({ date: '2026-12-08', instagram: { format: 'carousel' } })).toEqual([]);
    expect(vozObligatoriaProblems({ ...reel, date: '2026-12-07' })).toEqual([]);
  });
});

describe('voz respirada', () => {
  it('habla casi a velocidad natural y cierra siempre con la web', () => {
    expect(RITMO).toBe('+5%');
    expect(conCierre(['Gancho.', 'Parada.'])).toEqual(['Gancho.', 'Parada.', CIERRE_VOZ]);
    expect(hablado(CIERRE_VOZ)).toBe('Para innovar en tus planes, chehagamos punto com.');
    expect(bloquesDe({ voz: { texto: 'Uno dos. Tres cuatro. Para innovar en tus planes, chehagamos punto com.' } })).toEqual(['Uno dos.', 'Tres cuatro.']);
  });

  it('deja silencios reales de 450 a 650 ms entre bloques (500 tras el gancho) y 350 ms entre frases', () => {
    expect(PAUSAS.gancho).toBe(0.5);
    expect(PAUSAS.frase).toBe(0.35);
    for (const p of [PAUSAS.gancho, PAUSAS.parada, PAUSAS.cierre]) {
      expect(p).toBeGreaterThanOrEqual(0.45);
      expect(p).toBeLessThanOrEqual(0.65);
    }
    expect([0, 1, 2, 3, 4].map((i) => pausaTras(i, 5))).toEqual([PAUSAS.gancho, PAUSAS.parada, PAUSAS.parada, PAUSAS.cierre, 0]);
    const partes = [0, 1, 2].map(() => ({ palabras: w('una oración de prueba', 0.1), dur: 1.6 }));
    const u = unirBloques(partes);
    // Silencio que se oye = de la última palabra de un bloque a la primera del siguiente.
    const ultima = (i: number) => u.palabras[i * 4 + 3]!.t1;
    const primera = (i: number) => u.palabras[i * 4]!.t0;
    expect(primera(1) - ultima(0)).toBeCloseTo(PAUSAS.gancho, 2);
    expect(primera(2) - ultima(1)).toBeCloseTo(PAUSAS.cierre, 2);
    expect(u.bloques[1].desde).toBeGreaterThan(u.bloques[0].hasta);
  });

  it('pide un bloque por parte, una oración por parada y 18 a 24 segundos de texto', () => {
    const post = { date: '2026-12-08', voz: { bloques: V4 } };
    expect(vozRespiradaProblems(post, 4)).toEqual([]);
    expect(vozRespiradaProblems(post, 5).join(' ')).toMatch(/tiene que haber 5/);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: [...V3.slice(0, 3), 'Cerrá en Raíces. Pedí la tortilla. Y el flan.'] } }, 4).join(' ')).toMatch(/máximo 2 oraciones/);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: [...V3.slice(0, 3), 'Y cerrás la noche comiendo como en casa en una vieja proveeduría de esquina.'] } }, 4).join(' ')).toMatch(/oración de 14 palabras/);
    expect(vozRespiradaProblems({ ...post, voz: { bloques: ['Mirá esto.', ...V3.slice(1)] } }, 4).join(' ')).toMatch(/de 6 a 14 palabras/);
    // Golpe inicial: el gancho arranca con pregunta o exclamación, nunca con una afirmación plana.
    expect(vozRespiradaProblems({ ...post, voz: { bloques: ['Otro finde igual que siempre, cortá la rutina en Saavedra.', ...V3.slice(1)] } }, 4).join(' ')).toMatch(/arrancá con/);
    expect(vozRespiradaProblems({ date: '2026-12-08', voz: { texto: 'Todo junto.' } }).join(' ')).toMatch(/bloques/);
    expect(vozRespiradaProblems({ date: '2026-12-07', voz: { texto: 'Pieza vieja.' } })).toEqual([]);
  });
});

describe('gancho y anti-turista', () => {
  it('prohíbe el título descriptivo y el folleto; pide tensión y ganas de salir', () => {
    expect(ganchoProblems('San Telmo de 5 a 9').join(' ')).toMatch(/descriptivo/);
    expect(ganchoProblems('Un domingo en San Telmo').join(' ')).toMatch(/descriptivo/);
    expect(ganchoProblems('Dejá Palermo este sábado: Saavedra tiene lago, bicisenda y bodegón.').join(' ')).toMatch(/folleto/);
    expect(ganchoProblems('Lindo plan para hoy').join(' ')).toMatch(/tensión/);
    // Desde el 08/12 no se exigen palabras de motivación (volvían todos los ganchos iguales: sello-humano.mjs).
    expect(ganchoProblems('Dejá de caer en los mismos tres bares de Palermo este sábado.')).toEqual([]);
    // Los tres ejemplos buenos del dueño pasan.
    expect(ganchoProblems('¿Otra vez dando vueltas por Palermo sin saber dónde caer? Mirá este plan.')).toEqual([]);
    expect(ganchoProblems('Si tu sábado viene igual que los últimos cuatro, cortá la rutina con esto.')).toEqual([]);
    expect(ganchoProblems('Tres paradas en un mismo barrio para sentir que te fuiste de viaje.')).toEqual([]);
    expect(ganchoProblems(V3[0])).toEqual([]);
    expect(ganchoProblems('Si vas a San Telmo un domingo antes de las cinco te comés todas las filas otra vez.').join(' ')).toMatch(/máximo 14/);
  });

  it('frena las postales turísticas salvo un evento puntual declarado', () => {
    expect(esPostal('paseo-de-la-historieta')).toBe(true);
    expect(esPostal('Caminito')).toBe(true);
    expect(esPostal('Obelisco')).toBe(true);
    expect(esPostal('El Banderín')).toBe(false);
    const post = { remotion: { paradas: [{ antes: 'Seguí por Defensa', nombre: 'Mafalda', lugar: 'paseo-de-la-historieta' }, { antes: 'Cerrá en', nombre: 'El Banderín', lugar: 'el-banderin' }] } };
    expect(postalesProblems(post)).toHaveLength(1);
    post.remotion.paradas[0] = { ...post.remotion.paradas[0], postalEvento: 'muestra nueva de Quino por los 60 años' } as (typeof post.remotion.paradas)[0];
    expect(postalesProblems(post)).toEqual([]);
  });
});

describe('música con groove y armonía con la voz', () => {
  const pistas = [
    { id: 'house', mood: 'energetico', ruta: 'x', bpm: 122 },
    { id: 'soul', mood: 'neo-soul', ruta: 'y', bpm: 88 },
    { id: 'lofi', mood: 'lofi-focus', ruta: 'z', bpm: 82, para_voz: true },
  ];
  it('elige la pista propia según la vibra del plan y no repite la última', () => {
    expect(elegirPistaPropia({ vibra: 'noche', pistas }).id).toBe('lofi');
    expect(elegirPistaPropia({ vibra: 'dia', pistas }).id).toBe('house');
    expect(elegirPistaPropia({ vibra: 'noche', pistas, usadas: ['lofi'] }).id).toBe('soul');
  });

  it('composé: arranque arriba, 15 dB debajo de la voz, sube en las pausas y remata con el cierre', () => {
    const m = mezclaDe(-21, -14.4);
    expect(m.gancho).toBeGreaterThan(m.pausa); // arranque con boom
    expect(m.sola).toBeGreaterThan(m.gancho);
    expect(m.gancho).toBeGreaterThan(m.cierre);
    expect(m.pausa).toBeGreaterThan(m.cierre);
    expect(m.cierre).toBeGreaterThan(m.bajo);
    // 15 dB debajo de la voz mientras habla: (-21 - 15) - (-14.4) = -21.6 dB → 0,083.
    expect(m.bajo).toBeCloseTo(0.083, 2);
    const bloques = [{ desde: 0, hasta: 4 }, { desde: 4.55, hasta: 8 }, { desde: 8.55, hasta: 11 }];
    const g = { gancho: { etiqueta: '', lineas: [], remate: [] }, paradas: [], cierre: { lineas: [], sitio: '' }, musica: { id: 'x', desde: 0, bpm: 90 }, mezcla: { sola: 0.9, gancho: 0.6, pausa: 0.5, bajo: 0.1, cierre: 0.35 }, voz: { archivo: 'v', palabras: [], bloques } } as Guion;
    expect(volumenMusica(g, 1)).toBeCloseTo(0.6); // arranque con el golpe del tema
    expect(volumenMusica(g, 3.5)).toBeCloseTo(0.1); // sigue el gancho: baja
    expect(volumenMusica(g, 4.3)).toBeCloseTo(0.5); // pausa entre partes: sube
    expect(volumenMusica(g, 6)).toBeCloseTo(0.1);
    expect(volumenMusica(g, 10)).toBeCloseTo(0.35); // cierre marcado
    expect(volumenMusica(g, 12)).toBeCloseTo(0.9);
  });

  it('cada escena empieza cuando termina la pausa de la voz anterior y la placa final aparece con el cierre', () => {
    const bloques = [{ desde: 0, hasta: 4.1 }, { desde: 4.6, hasta: 9.5 }, { desde: 9.9, hasta: 14.2 }, { desde: 14.6, hasta: 18.6 }, { desde: 19.0, hasta: 21.7 }];
    const g = { plantilla: 'ruta', gancho: { etiqueta: '', lineas: [], remate: [] }, paradas: [1, 2, 3].map(() => ({ antes: '', nombre: 'x', barrio: 'y', fotos: [] })), cierre: { lineas: [], sitio: '' }, musica: { id: 'x', desde: 0, bpm: 90 }, voz: { archivo: 'v', palabras: [], bloques } } as Guion;
    const t = tramos(g);
    expect(t.map((x) => x.parte)).toEqual(['gancho', 'parada0', 'parada1', 'parada2', 'cierre']);
    expect(t.slice(1).map((x) => x.desde)).toEqual(bloques.slice(1).map((b) => Math.round(b.desde * FPS)));
    t.slice(1).forEach((x, i) => expect(x.desde).toBe(t[i]!.desde + t[i]!.largo));
    expect(duracion(g) / FPS).toBeGreaterThan(21.7);
    expect(duracion(g) / FPS).toBeLessThan(24);
  });
});

describe('títulos de tarjeta', () => {
  it('nunca cortan una palabra: si no entran grandes, van en dos renglones', () => {
    const a = ajustar('Seguí por Defensa Mafalda', 160, 880, 1.08);
    expect(a.lineas.length).toBe(2);
    expect(a.lineas.join(' ')).toBe('Seguí por Defensa Mafalda');
    for (const l of a.lineas) expect(l.length * 0.62 * 1.08 * a.tamaño).toBeLessThanOrEqual(880);
    expect(ajustar('Raíces', 160, 880).lineas).toEqual(['Raíces']);
  });
});

describe('prosodia con SSML', () => {
  it('arma el SSML con prosodia por parte, énfasis moderado y pausas de 350 y 550 ms', () => {
    const x = ssmlDe(conCierre(V3), 'es-AR-ElenaNeural');
    expect(x).toMatch(/<prosody rate="\+9%" pitch="\+6Hz" volume="\+10%">¿Otro finde haciendo exactamente lo mismo\? Cortá/);
    expect(x).toMatch(/<emphasis level="moderate">Saavedra<\/emphasis>/);
    expect(x).toMatch(/<break time="350ms"\/>/);
    expect(x.match(/<break time="500ms"\/>/g)).toHaveLength(1);
    expect(x.match(/<break time="550ms"\/>/g)).toHaveLength(3);
    expect(x).not.toMatch(/\*/);
  });

  it('sintetiza frase por frase con la prosodia del SSML (edge-tts gratis no acepta SSML propio)', () => {
    const s = segmentosDe(conCierre(V3));
    // El gancho sale de un tirón (un solo segmento, sin pausa adentro) con su boost de energía.
    expect(s.map((x: { bloque: number }) => x.bloque)).toEqual([0, 1, 2, 3, 3, 4]);
    expect(s[0]).toMatchObject({ rate: '+9%', pitch: '+6Hz', volume: '+10%', pausa: PAUSAS.gancho, texto: '¿Otro finde haciendo exactamente lo mismo? Cortá por Saavedra con este plan.' });
    expect(s[1]).toMatchObject({ pitch: '+2Hz', volume: '+8%' });
    expect(s.at(-1)).toMatchObject({ pausa: 0 });
  });
});

describe('guion verificado y marca', () => {
  // Lo que dijo la v2: "A las siete, picnic en el lago del Parque Saavedra" (no tiene lago) con la placa "A las siete".
  const v2 = {
    date: '2026-12-08',
    voz: { bloques: ['Dejá Palermo este sábado: Saavedra tiene lago, bicisenda y bodegón.', 'A las cinco, Parque Sarmiento: bicisenda y pista entre árboles, lejos del tránsito.', 'A las siete, picnic en el lago del Parque Saavedra, sin el ruido del centro.'] },
    remotion: {
      paradas: [
        { antes: 'A las cinco', nombre: 'Parque Sarmiento', lugar: 'parque-sarmiento', porque: 'Bicisenda y pista entre árboles, lejos del tránsito.' },
        { antes: 'A las siete', nombre: 'Parque Saavedra', lugar: 'parque-saavedra', porque: 'Árboles, lago y picnic, lejos del ruido del centro.' },
      ],
    },
  };
  it('frena el lago inventado y la voz que lee la placa (v2)', () => {
    expect(factualProblems(v2).join(' ')).toMatch(/lago/);
    expect(vozVsPlacaProblems(v2).join(' ')).toMatch(/lee la tarjeta/);
    expect(vozVsPlacaProblems(v2).join(' ')).toMatch(/dice la hora/);
  });

  it('solo deja decir lo que está en la ficha con fuente', () => {
    const fs = { a: { nombre: 'A', texto: 'bodegon con cocina casera y pastas', fuente: 'https://x', verificado: null }, b: { nombre: 'B', texto: 'parque con lago', fuente: null, verificado: null } };
    const post = (voz: string, lugar = 'a') => ({ date: '2026-12-08', voz: { bloques: ['Gancho.', voz] }, remotion: { paradas: [{ antes: 'Cerrá en', nombre: 'A', lugar }] } });
    expect(factualProblems(post('Comé pastas como en casa.'), fs)).toEqual([]);
    expect(factualProblems(post('Comé pastas mirando el río.'), fs).join(' ')).toMatch(/río/);
    expect(factualProblems(post('Picnic frente al lago.', 'b'), fs).join(' ')).toMatch(/sin fuente|ni fecha/);
  });

  it('los colores, la fuente y el movimiento del video son los de la web', () => {
    const filas = checkEstetica();
    expect(filas.filter((x: { ok: boolean }) => !x.ok)).toEqual([]);
  });
});

// Dueño, 07/12/2026: "Sí, sumale voz" (el video de TikTok de un carrusel salía sin locución).
// @ts-expect-error módulo JS de scripts sin tipos
import { partesConVozPlacas, vozObligatoriaProblems as vozObligatoria } from '../../scripts/social/validate.mjs';
// @ts-expect-error módulo JS de scripts sin tipos
import { segundosConVoz } from '../../scripts/social/video.mjs';

describe('carrusel que sale como video en TikTok', () => {
  const slides = [{ kind: 'cover' }, { kind: 'item' }, { kind: 'item' }, { kind: 'closing' }];
  it('sin voz no pasa; con voz sí', () => {
    const p = { date: '2026-12-09', instagram: { format: 'carousel' }, tiktok: { format: 'video' }, slides };
    expect(vozObligatoria(p)).toHaveLength(1);
    expect(vozObligatoria({ ...p, voz: { bloques: ['x'] } })).toEqual([]);
    expect(vozObligatoria({ ...p, tiktok: { format: 'photo' } })).toEqual([]);
    expect(partesConVozPlacas(slides)).toBe(3);
  });
  it('cada placa dura lo que su bloque de voz', () => {
    const b = [{ desde: 0, hasta: 3 }, { desde: 3.4, hasta: 6 }, { desde: 6.3, hasta: 7 }, { desde: 7.5, hasta: 10 }];
    expect(segundosConVoz(4, b)).toEqual([3.4, 2.9, 2, 3.1]);
    expect(segundosConVoz(5, b)).toBeNull();
    expect(segundosConVoz(4, undefined)).toBeNull();
  });
});

// @ts-expect-error módulo JS de scripts sin tipos
import { segmentsFrom } from '../../scripts/social/video.mjs';
describe('placas animadas con voz', () => {
  it('la línea de tiempo de cada placa coincide con su bloque de voz', () => {
    const files = ['01-0.jpg', '01-1.jpg', '02-0.jpg', '02-1.jpg', '02-2.jpg', '03-0.jpg'];
    const segs = segmentsFrom(files, [{}, {}, {}], [4, 5, 3]);
    // Con fundidos de 0,4 s entre placas y 0,18 s entre pasos, el total visible es 4 + 5 + 3 = 12 s.
    let t = 0;
    for (let i = 1; i < segs.length; i++) t += segs[i - 1].seconds - (segs[i].slide !== segs[i - 1].slide ? 0.4 : 0.18);
    expect(t + segs.at(-1).seconds).toBeCloseTo(12, 1);
  });
});

// @ts-expect-error módulo JS de scripts sin tipos
import { evitarProblems } from '../../scripts/social/validate.mjs';
describe('"evitar" no puede ser un consejo (sale tachado)', () => {
  it('frena "Llevá mate y una lona" y deja pasar "Ir sin reserva"', () => {
    const p = (evitar: string) => ({ date: '2026-12-08', remotion: { paradas: [{ nombre: 'Paseo de la Costa', evitar }] } });
    expect(evitarProblems(p('Llevá mate y una lona'))).toHaveLength(1);
    expect(evitarProblems(p('Confirmá el clima antes de ir'))).toHaveLength(1);
    expect(evitarProblems(p('Ir sin reserva'))).toEqual([]);
    expect(evitarProblems(p('Ir sin mate ni algo para picnic'))).toEqual([]);
    expect(evitarProblems({ date: '2026-12-09', slides: [{ title: 'Uptown', evitar: 'Reservá antes' }] })).toHaveLength(1);
  });
});
