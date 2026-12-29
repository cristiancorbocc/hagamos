import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ANUNCIANTES, anunciantePorId } from './anunciantes';
import {
  mtdDesde, renderOnePager, semanasHasta, tramosDeRutas,
  armarAnalisis, asuntoReporte, completarDias, ctr, diasEntre, periodoPorDefecto, renderHtml, rutasARegex, totales, type DatosReporte,
} from './reporteAnunciante';

const bb = anunciantePorId('boardbuster')!;
const juguete: DatosReporte = {
  desde: '2026-12-16',
  hasta: '2026-12-19',
  porDia: [
    { fecha: '2026-12-16', vistas: 3, personas: 3, clics: 0 },
    { fecha: '2026-12-17', vistas: 0, personas: 0, clics: 0 },
    { fecha: '2026-12-18', vistas: 7, personas: 5, clics: 0 },
    { fecha: '2026-12-19', vistas: 12, personas: 9, clics: 1 },
  ],
  personas: 15,
  canales: [{ nombre: 'Direct', sesiones: 12 }],
  dispositivos: [{ nombre: 'mobile', personas: 11 }],
};

describe('cálculos del reporte de anunciantes', () => {
  it('CTR: clics sobre vistas, null sin vistas', () => {
    expect(ctr(1, 22)).toBe(4.55);
    expect(ctr(0, 10)).toBe(0);
    expect(ctr(3, 0)).toBeNull();
  });
  it('períodos: días inclusivos y por defecto hasta ayer desde el inicio de la campaña', () => {
    expect(diasEntre('2026-12-16', '2026-12-19')).toBe(4);
    expect(periodoPorDefecto(bb, '2026-12-20')).toEqual({ desde: '2026-12-16', hasta: '2026-12-19' });
    // campaña vieja: arranca el 1.º del mes anterior
    expect(periodoPorDefecto({ inicio: '2026-01-10' }, '2027-03-15')).toEqual({ desde: '2027-02-01', hasta: '2027-03-14' });
    // campaña terminada: el período no pasa del fin
    expect(periodoPorDefecto({ inicio: '2026-12-16', fin: '2026-12-31' }, '2027-01-05').hasta).toBe('2026-12-31');
  });
  it('completa los días sin datos y suma totales', () => {
    const dias = completarDias('2026-12-16', '2026-12-19', [...juguete.porDia.filter((_, i) => i % 3 === 0)]);
    expect(dias.map((d) => d.vistas)).toEqual([3, 0, 0, 12]);
    expect(totales(juguete)).toEqual({ vistas: 22, personas: 15, clics: 1, ctr: 4.55 });
  });
  it('rutas: /juegos exacta y /juegos/* todo lo de abajo', () => {
    const re = new RegExp(rutasARegex(bb.rutas));
    expect(re.test('/juegos')).toBe(true);
    expect(re.test('/juegos/')).toBe(true);
    expect(re.test('/juegos/desafio')).toBe(true);
    expect(re.test('/juegosx')).toBe(false);
    expect(re.test('/agenda')).toBe(false);
  });
});

describe('una ubicación nueva cuenta desde que tiene la tarjeta (29/12/2026)', () => {
  const a = { rutas: ['/juegos', '/agenda/este-finde'], ubicaciones: [{ id: 'j', nombre: 'J', rutas: ['/juegos'] }, { id: 'f', nombre: 'F', rutas: ['/agenda/este-finde'], desde: '2026-12-30' }] };
  it('parte la semana en dos y no suma las visitas de antes', () => {
    expect(tramosDeRutas(a, '2026-12-28', '2027-01-03')).toEqual([
      { desde: '2026-12-28', hasta: '2026-12-29', rutas: ['/juegos'] },
      { desde: '2026-12-30', hasta: '2027-01-03', rutas: ['/juegos', '/agenda/este-finde'] },
    ]);
  });
  it('antes, no está; después, un solo tramo con todo', () => {
    expect(tramosDeRutas(a, '2026-12-21', '2026-12-27')).toEqual([{ desde: '2026-12-21', hasta: '2026-12-27', rutas: ['/juegos'] }]);
    expect(tramosDeRutas(a, '2027-01-04', '2027-01-10')).toEqual([{ desde: '2027-01-04', hasta: '2027-01-10', rutas: a.rutas }]);
  });
  it('Boardbuster: Este finde está, con su fecha, y no se cuela en las semanas anteriores', () => {
    const finde = bb.ubicaciones!.find((u) => u.id === 'este_finde')!;
    expect(finde.desde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(tramosDeRutas(bb, '2026-12-21', '2026-12-27').flatMap((t) => t.rutas)).not.toContain('/agenda/este-finde');
  });
});

describe('HTML del reporte', () => {
  const html = renderHtml(juguete, bb, { logoSrc: 'cid:logo' });
  it('trae los 3 números y la marca', () => {
    expect(html).toContain('>22<');
    expect(html).toContain('>15<');
    expect(html).toContain('>1<');
    expect(html).toContain('Boardbuster');
    expect(html).toContain('Patrocinado');
    expect(html).toContain('ClaudiA');
    expect(html).toContain('chehagamos@gmail.com');
  });
  it('autocontenido: sin scripts ni imágenes externas, solo el logo', () => {
    expect(html).not.toMatch(/<script/i);
    const imgs = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
    expect(imgs).toEqual(['cid:logo']);
    expect(html).not.toMatch(/src="https?:/i);
  });
  it('no dice "app", ni trae precios ni mails de anunciantes', () => {
    expect(html).not.toMatch(/\bapps?\b/i);
    expect(html.match(/\$|\bUSD\b|\bARS\b|precio|tarifa/i)).toBeNull();
    expect(html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g)?.filter((m) => m !== 'chehagamos@gmail.com') ?? []).toEqual([]);
  });
  it('es veraz: muestra chica lo dice, sin clics no se maquilla', () => {
    const t = armarAnalisis(juguete, bb).funciono.join(' ');
    expect(t).toMatch(/muestra todavía chica/);
    const sinClics = armarAnalisis({ ...juguete, porDia: juguete.porDia.map((d) => ({ ...d, clics: 0 })) }, bb).funciono.join(' ');
    expect(sinClics).toMatch(/Todavía no hubo clics/);
    const vacio = armarAnalisis({ ...juguete, porDia: juguete.porDia.map((d) => ({ ...d, vistas: 0, clics: 0 })), personas: 0 }, bb).funciono.join(' ');
    expect(vacio).toMatch(/Todavía no registramos visitas/);
    expect(renderHtml({ ...juguete, porDia: [], personas: 0 }, bb, { logoSrc: 'cid:logo' })).toContain('>0<');
  });
  it('asunto sin cifras ni precios', () => {
    expect(asuntoReporte(bb, juguete)).toBe('Boardbuster en Che, hagamos: cómo viene tu publicidad (16/12 al 19/12)');
  });
});

describe('guía del rubro en Google (dueño, 20/12/2026)', () => {
  it('muestra la sección con la búsqueda y los números de Search Console, y lo cuenta en Qué hicimos', () => {
    const g = { titulo: 'Guía de prueba', ruta: '/blog/x', busqueda: 'alquiler de juegos', impresiones: 120, clics: 4, posicion: 14.3 };
    const html = renderHtml({ ...juguete, enGoogle: [g] }, bb, { logoSrc: 'cid:logo' });
    expect(html).toContain('Tu rubro en Google y en las IAs');
    expect(html).toContain('alquiler de juegos');
    expect(html).toContain('14,3');
    expect(html).toContain('Search Console');
  });
  it('sin datos de Google no inventa números', () => {
    const g = { titulo: 'Guía nueva', ruta: '/blog/x', busqueda: 'algo', impresiones: 0, clics: 0, posicion: null };
    const html = renderHtml({ ...juguete, enGoogle: [g] }, bb, { logoSrc: 'cid:logo' });
    expect(html).toContain('todavía sin datos');
    expect(html).toContain('todavía no aparece en los resultados de Google');
  });
});

describe('one-pager semanal (dueño, 20/12/2026)', () => {
  it('semanas de 7 días que terminan en el período y no arrancan antes de la campaña', () => {
    expect(semanasHasta('2026-12-16', '2026-12-27')).toEqual([{ desde: '2026-12-16', hasta: '2026-12-20' }, { desde: '2026-12-21', hasta: '2026-12-27' }]);
    expect(semanasHasta('2026-01-01', '2026-12-27', 8)).toHaveLength(8);
  });
  it('el acumulado del mes arranca el 1 o en el inicio de la campaña', () => {
    expect(mtdDesde('2026-12-16', '2026-12-27')).toBe('2026-12-16');
    expect(mtdDesde('2026-12-16', '2027-01-04')).toBe('2027-01-01');
  });
  it('trae espacios, acumulado del mes y semanas; sin SEO/GEO ni pedidos de otro período', () => {
    const html = renderOnePager(
      { ...juguete, enGoogle: [{ titulo: 'G', ruta: '/blog/x', busqueda: 'b', impresiones: 9, clics: 1, posicion: 3 }],
        porUbicacion: [{ nombre: 'Juegos', ruta: '/juegos', vistas: 10, clics: 1 }],
        mtd: { desde: '2026-12-16', hasta: '2026-12-20', vistas: 10, clics: 1, vistasTipo: 'paginas' },
        semanas: [{ desde: '2026-12-16', hasta: '2026-12-20', vistas: 10 }] },
      bb, { logoSrc: 'cid:logo' });
    expect(html).toContain('En lo que va de diciembre');
    expect(html).toContain('Visitas semanales a tus espacios');
    expect(html).toContain('Tus espacios hoy');
    expect(html).not.toMatch(/Google \(|Search Console|SEO|GEO|IAs|otro período/);
  });
});

describe('configuración de anunciantes', () => {
  it('es pública: sin mails, sin precios, con rutas y fecha de inicio', () => {
    const txt = readFileSync(new URL('./anunciantes.ts', import.meta.url), 'utf8') + JSON.stringify(ANUNCIANTES);
    expect(JSON.stringify(ANUNCIANTES)).not.toMatch(/@/);
    expect(JSON.stringify(ANUNCIANTES)).not.toMatch(/precio|USD|\$/i);
    expect(txt).not.toMatch(/[\w.+-]+@[\w-]+\.\w+/);
    for (const a of ANUNCIANTES) {
      expect(a.id).toMatch(/^[a-z0-9-]+$/);
      expect(a.rutas.length).toBeGreaterThan(0);
      expect(a.inicio).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(bb.inicio).toBe('2026-12-16');
  });
});
