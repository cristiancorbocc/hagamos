import { describe, expect, it } from 'vitest';
import { matchRoute } from '../router';
import { BARRIO_INTROS } from '../places/details';
import { FAMOSOS } from './famosos';
import { anio, hitosDe } from './famosoPorBarrio';
import {
  BARRIOS_CON_PAGINA,
  DESAFIO_INICIO,
  DIAS_SIN_REPETIR,
  ESTADO_INICIAL,
  PREGUNTAS_DESAFIO,
  TIPOS_DESAFIO,
  barrioDelDia,
  diasEntre,
  etiquetaDecada,
  famososDelDia,
  fechaLarga,
  hoyBA,
  leerEstado,
  preguntasDelDia,
  rachaVigente,
  sumarDias,
  terminar,
  textoCompartir,
  textoRedes,
  tiempoTexto,
  tiposPosibles,
  urlDesafio,
} from './desafio';
import { textosPlaca } from './desafioImagen';

const fechas = Array.from({ length: 400 }, (_, i) => sumarDias(DESAFIO_INICIO, i));
const ids = (f: string) => famososDelDia(f).map((x) => x.id);

describe('Desafío del día', () => {
  it('ruta propia', () => {
    expect(matchRoute('/juegos/desafio')).toEqual({ name: 'juegos', juego: 'desafio' });
  });

  it('la fecha es la de Buenos Aires: cambia a las 0 h de la Ciudad', () => {
    expect(hoyBA(new Date('2026-12-10T02:59:00Z'))).toBe('2026-12-09');
    expect(hoyBA(new Date('2026-12-10T03:00:00Z'))).toBe('2026-12-10');
    expect(fechaLarga('2026-12-10')).toBe('jueves 10 de diciembre');
    expect(diasEntre('2026-12-31', '2027-01-01')).toBe(1);
    expect(sumarDias('2027-02-28', 1)).toBe('2027-03-01');
  });

  it('5 famosos distintos por día, los mismos para todos y otros al día siguiente', () => {
    for (const f of fechas.slice(0, 60)) {
      expect(new Set(ids(f)).size).toBe(PREGUNTAS_DESAFIO);
      expect(ids(f)).toEqual(ids(f));
      expect(ids(sumarDias(f, 1))).not.toEqual(ids(f));
    }
    expect(preguntasDelDia('2026-12-24')).toEqual(preguntasDelDia('2026-12-24'));
  });

  it(`ningún famoso se repite en ${DIAS_SIN_REPETIR} días y en una vuelta salen todos`, () => {
    expect(Math.floor(FAMOSOS.length / PREGUNTAS_DESAFIO)).toBeGreaterThanOrEqual(DIAS_SIN_REPETIR);
    const ultimo = new Map<string, number>();
    fechas.forEach((f, d) => {
      for (const id of ids(f)) {
        const antes = ultimo.get(id);
        if (antes !== undefined) expect(d - antes, id).toBeGreaterThanOrEqual(DIAS_SIN_REPETIR);
        ultimo.set(id, d);
      }
    });
    expect(ultimo.size).toBe(FAMOSOS.length);
  });

  it('cada pregunta: 4 opciones distintas, una sola verdadera según los datos', () => {
    const tipos = new Map<string, number>();
    for (const f of fechas) {
      for (const p of preguntasDelDia(f)) {
        tipos.set(p.tipo, (tipos.get(p.tipo) ?? 0) + 1);
        expect(p.opciones).toHaveLength(4);
        expect(new Set(p.opciones).size).toBe(4);
        expect(tiposPosibles(p.famoso)).toContain(p.tipo);
        const ok = p.opciones[p.correcta]!;
        const otras = p.opciones.filter((_, k) => k !== p.correcta);
        const por = (n: string) => FAMOSOS.find((x) => x.nombre === n)!;
        expect(p.dato).toContain(p.famoso.nombre);
        switch (p.tipo) {
          case 'barrio':
            expect(ok).toBe(p.famoso.barrio);
            break;
          case 'decada':
            expect(ok).toBe(etiquetaDecada(Math.floor(anio(p.famoso) / 10) * 10));
            break;
          case 'quien':
            expect(ok).toBe(p.famoso.nombre);
            expect(p.pistas[0]).toContain(String(anio(p.famoso)));
            for (const o of otras) expect(anio(por(o))).not.toBe(anio(p.famoso));
            for (const t of p.pistas.slice(1)) expect(hitosDe(p.famoso)).toContain(t);
            break;
          case 'momento':
            expect(hitosDe(p.famoso)).toContain(ok);
            for (const o of otras) {
              const duenio = FAMOSOS.find((x) => hitosDe(x).includes(o))!;
              expect(duenio.categoria).not.toBe(p.famoso.categoria);
            }
            break;
          case 'primero': {
            expect(ok).toBe(p.famoso.nombre);
            const anios = otras.map((o) => anio(por(o)));
            const y = anio(p.famoso);
            if (p.texto.includes('primero')) for (const a of anios) expect(a).toBeGreaterThanOrEqual(y + 2);
            else for (const a of anios) expect(a).toBeLessThanOrEqual(y - 2);
            break;
          }
          case 'intruso': {
            expect(ok).toBe(p.famoso.nombre);
            const barrios = new Set(otras.map((o) => por(o).barrio));
            expect(barrios.size).toBe(1);
            expect(barrios.has(p.famoso.barrio)).toBe(false);
            expect(p.famoso.barrio).toBeTruthy();
            break;
          }
          case 'vecino':
            expect(por(ok).barrio).toBe(p.famoso.barrio);
            for (const o of otras) {
              expect(por(o).barrio).toBeTruthy();
              expect(por(o).barrio).not.toBe(p.famoso.barrio);
            }
            break;
        }
      }
    }
    // Las 7 clases salen y ninguna se come el juego (antes era casi todo "¿en qué barrio?").
    expect([...tipos.keys()].sort()).toEqual([...TIPOS_DESAFIO].sort());
    const total = fechas.length * PREGUNTAS_DESAFIO;
    for (const [t, n] of tipos) expect(n / total, t).toBeLessThan(0.25);
  });

  it('cada día, 5 clases de pregunta distintas (el barrio, a lo sumo una vez)', () => {
    for (const f of fechas) {
      const ts = preguntasDelDia(f).map((p) => p.tipo);
      expect(new Set(ts).size, f).toBe(PREGUNTAS_DESAFIO);
    }
    expect(preguntasDelDia('2026-12-15').map((p) => p.tipo)).not.toEqual(preguntasDelDia('2026-12-16').map((p) => p.tipo));
  });

  it('"Hoy en <barrio>" siempre lleva a un barrio con página propia', () => {
    for (const b of BARRIOS_CON_PAGINA) expect(BARRIO_INTROS[b], `${b} ya no tiene página: sacalo de BARRIOS_CON_PAGINA`).toBeTruthy();
    for (const f of fechas.slice(0, 120)) {
      const b = barrioDelDia(f);
      expect(BARRIOS_CON_PAGINA).toContain(b.barrio);
      expect(b.path).toMatch(/^\/barrios\/[a-z0-9-]+$/);
      if (b.famoso) {
        expect(b.famoso.barrio).toBe(b.barrio);
        expect(ids(f)).toContain(b.famoso.id);
      }
    }
    expect(barrioDelDia('2026-12-10').path).toBe(barrioDelDia('2026-12-10').path);
  });

  it('racha: suma día a día, perdona 1 día por semana y se corta si faltás de más', () => {
    const a = [true, true, false, true, true];
    let e = terminar(ESTADO_INICIAL, '2026-12-10', a, 70);
    expect(e.racha).toBe(1);
    expect(terminar(e, '2026-12-10', a, 70)).toBe(e); // jugar otra vez el mismo día no suma
    e = terminar(e, '2026-12-11', a, 70);
    expect(e.racha).toBe(2);
    // Faltó el 12: el 13 la racha aguanta con el día de gracia.
    expect(rachaVigente(e, '2026-12-13')).toBe(2);
    e = terminar(e, '2026-12-13', a, 70);
    expect([e.racha, e.gracia]).toEqual([3, '2026-12-12']);
    // Faltó el 14 y la gracia de la semana ya se usó: se corta.
    expect(rachaVigente(e, '2026-12-15')).toBe(0);
    e = terminar(e, '2026-12-15', a, 70);
    expect(e.racha).toBe(1);
    for (const d of ['2026-12-16', '2026-12-17', '2026-12-18']) e = terminar(e, d, a, 70);
    expect(e.racha).toBe(4);
    // Una semana después del día perdonado vuelve a haber gracia.
    e = terminar(e, '2026-12-20', a, 70);
    expect([e.racha, e.gracia, e.mejor]).toEqual([5, '2026-12-19', 5]);
    // Dos días sin jugar la cortan.
    expect(rachaVigente(e, '2026-12-23')).toBe(0);
  });

  it('lo guardado roto vuelve al inicio sin romper la página', () => {
    for (const raw of [null, '', '{', 'null', '[]', '{"v":2,"racha":3}', '{"v":1,"racha":-1}', '{"v":1,"racha":"x"}']) {
      expect(leerEstado(raw)).toEqual(ESTADO_INICIAL);
    }
    const e = terminar(ESTADO_INICIAL, '2026-12-10', [true, true, true, true, true], 61);
    expect(leerEstado(JSON.stringify(e))).toEqual(e);
    expect(leerEstado(JSON.stringify({ ...e, resultado: { fecha: 'x', aciertos: [], segundos: 1 } })).resultado).toBeUndefined();
  });

  it('el resultado se comparte sin las respuestas y con UTM', () => {
    const fecha = '2026-12-10';
    const r = { fecha, aciertos: [true, false, true, true, false], segundos: 75 };
    const t = textoCompartir(r, 3, 'whatsapp');
    for (const parte of ['10/12', '🟧⬜🟧🟧⬜ 3 de 5', 'racha de 3 días', 'utm_source=juego', 'utm_content=whatsapp']) expect(t).toContain(parte);
    for (const p of preguntasDelDia(fecha)) {
      expect(t).not.toContain(p.famoso.nombre);
      for (const o of p.opciones) expect(t).not.toContain(o);
    }
    expect(textoCompartir(r, 1, 'compartir')).not.toContain('racha');
    expect(urlDesafio('compartir')).toBe(
      'https://www.chehagamos.com/juegos/desafio?utm_source=juego&utm_medium=share&utm_campaign=desafio-del-dia&utm_content=compartir',
    );
    expect([tiempoTexto(48), tiempoTexto(75)]).toEqual(['48 s', '1:15 min']);
    const redes = textoRedes(r, 3);
    expect(redes).toContain('3 de 5');
    expect(redes).toContain('racha de 3 días');
    const placa = Object.values(textosPlaca(r, 3, '¡Bien ahí!')).join(' ');
    expect(placa).toContain('3 de 5');
    expect(placa).toContain('Racha de 3 días');
    for (const p of preguntasDelDia(fecha)) {
      expect(redes + placa).not.toContain(p.famoso.nombre);
      for (const o of p.opciones) expect(redes + placa).not.toContain(o);
    }
  });
});
