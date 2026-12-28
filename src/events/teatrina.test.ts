import { describe, expect, it } from 'vitest';
import { validateEvent } from './importer';
import { reusarFunciones, funcionesDeObra, conFunciones, extraerObras, extraerSalas, fechaProxima, importTeatrina, textoDePagina } from './teatrina';

// Páginas armadas como las sirve teatrina.com (Next.js, 12/12/2026): la lista viaja en self.__next_f.push([1,"…"])
// y Next.js parte filas largas en líneas aparte ("$L31") que llegan más abajo en la página.
const pagina = (...trozos: string[]) =>
  `<html><body>${trozos.map((t) => `<script>self.__next_f.push([1,${JSON.stringify(t)}])</script>`).join('')}</body></html>`;

const sala = (slug: string, nombre: string, dir: string) =>
  `["$","li","${slug}",{"className":"py-1","children":[["$","$Lc",null,{"href":"/salas/${slug}","className":"text-gray-100 hover:text-amber-400","children":"${nombre}"}],["$","span",null,{"className":"text-sm text-gray-400","children":[" · ","${dir}"]}]]}]`;
const grupo = (nombre: string, items: string) =>
  `["$","section","${nombre}",{"className":"mb-8","children":[["$","h2",null,{"className":"mb-3 text-xl","children":"${nombre}"}],["$","ul",null,{"className":"grid","children":[${items}]}]]}]`;

const SALAS = pagina(
  `0:[[${grupo('Abasto', sala('konex', 'Ciudad Cultural Konex', 'Sarmiento 3131'))},"$L31","$L32","$L33"]]\n`,
  `31:${grupo('Almagro', `${sala('abasto-social-club', 'Abasto Social Club', 'Yatay 666')},"$L40"`)}\n`,
  `32:${grupo('La Plata', sala('teatro-argentino', 'Teatro Argentino de La Plata', 'Av. 51 entre 9 y 10'))}\n`,
  `33:${grupo('Centro', sala('teatro-centro', 'Teatro del Centro', 'San Martín 479'))}\n`,
  `40:${sala('itaca', 'Ítaca Complejo Teatral', 'Humahuaca 4027')}\n`,
);

const obra = (slug: string, titulo: string, salaSlug: string, salaNombre: string, fecha: string) =>
  `["$","li","${slug}",{"className":"flex","children":[["$","$Lc",null,{"prefetch":false,"href":"/obras/${slug}","className":"font-medium","children":"${titulo}"}],["$","span",null,{"className":"text-sm","children":[["$","$Lc",null,{"prefetch":false,"href":"/salas/${salaSlug}","className":"hover:text-amber-400","children":"${salaNombre}"}]," · ","${fecha}"]}]]}]`;

const OBRAS = pagina(
  `0:["$","ul",null,{"children":[["$","li","jettatore",{"className":"flex","children":[["$","$Lc",null,{"prefetch":false,"href":"/obras/jettatore","className":"font-medium","children":"¡Jettatore!"}],"$L51"]}],${obra(
    'caja-negra',
    'Caja \\"Negra\\"',
    'abasto-social-club',
    'Abasto Social Club',
    'sáb, 19 dic',
  )},${obra('en-la-plata', 'Obra platense', 'teatro-argentino', 'Teatro Argentino de La Plata', 'vie, 18 dic')},${obra(
    'fecha-rota',
    'Fecha rota',
    'itaca',
    'Ítaca Complejo Teatral',
    'lun, 19 dic',
  )},${obra('enero', 'Obra de enero', 'konex', 'Ciudad Cultural Konex', 'vie, 8 ene')},"$L52"]}]\n`,
  `51:["$","span",null,{"className":"text-sm","children":[["$","$Lc",null,{"prefetch":false,"href":"/salas/itaca","className":"hover:text-amber-400","children":"Ítaca Complejo Teatral"}]," · ","vie, 18 dic"]}]\n`,
  `52:${obra('centro', 'Obra del centro', 'teatro-centro', 'Teatro del Centro', 'dom, 13 dic')}\n`,
);

const HOY = new Date('2026-12-12T15:00:00Z');

describe('Teatrina: salas', () => {
  it('lee los datos de Next.js y junta las salas que llegan en otras líneas', () => {
    expect(textoDePagina(SALAS)).toContain('"section","Almagro"');
    const salas = extraerSalas(SALAS);
    expect(salas.get('abasto-social-club')).toEqual({ nombre: 'Abasto Social Club', direccion: 'Yatay 666', barrio: 'Almagro' });
    expect(salas.get('itaca')).toEqual({ nombre: 'Ítaca Complejo Teatral', direccion: 'Humahuaca 4027', barrio: 'Almagro' });
  });

  it('"Abasto" es Balvanera; La Plata y "Centro" (ambiguo) quedan sin barrio de la Ciudad', () => {
    const salas = extraerSalas(SALAS);
    expect(salas.get('konex')?.barrio).toBe('Balvanera');
    expect(salas.get('teatro-argentino')?.barrio).toBeNull();
    expect(salas.get('teatro-centro')?.barrio).toBeNull();
  });

  it('un grupo que referencia a otros grupos no se queda con sus salas', () => {
    expect(extraerSalas(SALAS).get('abasto-social-club')?.barrio).not.toBe('Balvanera');
  });
});

describe('Teatrina: obras', () => {
  it('saca obra, título, sala y próxima función, también de filas partidas ("$L51")', () => {
    const filas = extraerObras(OBRAS);
    expect(filas.find((f) => f.obra === 'jettatore')).toEqual({
      obra: 'jettatore',
      titulo: '¡Jettatore!',
      sala: 'itaca',
      salaNombre: 'Ítaca Complejo Teatral',
      fecha: 'vie, 18 dic',
    });
    expect(filas.find((f) => f.obra === 'caja-negra')?.titulo).toBe('Caja "Negra"');
    expect(filas).toHaveLength(6);
  });

  it('año deducido por el día de la semana; si no cuadra, no hay fecha', () => {
    expect(fechaProxima('sáb, 19 dic', '2026-12-12')).toBe('2026-12-19');
    expect(fechaProxima('vie, 8 ene', '2026-12-12')).toBe('2027-01-08');
    expect(fechaProxima('sáb, 12 dic', '2026-12-12')).toBe('2026-12-12');
    expect(fechaProxima('lun, 19 dic', '2026-12-12')).toBeNull();
    expect(fechaProxima('mañana', '2026-12-12')).toBeNull();
  });

  it('solo salas de la Ciudad, solo hechos, con link a la ficha de Teatrina', () => {
    const { events, report } = importTeatrina([{ categoria: 'Teatro', html: OBRAS }], SALAS, HOY);
    expect(events.map((e) => [e.title, e.barrio, e.start])).toEqual([
      ['¡Jettatore!', 'Almagro', '2026-12-18'],
      ['Caja "Negra"', 'Almagro', '2026-12-19'],
      ['Obra de enero', 'Balvanera', '2027-01-08'],
    ]);
    expect(report.rejected.map((r) => r.reason)).toEqual(['fuera de CABA', 'fecha que no cuadra (lun, 19 dic)', 'fuera de CABA']);
    const e = events[0]!;
    expect(e).toMatchObject({
      category: 'Teatro',
      venue: 'Ítaca Complejo Teatral',
      address: 'Humahuaca 4027',
      description: '',
      free: null,
      end: e.start,
      schedule: 'Próxima función: vie 18/12. Más fechas y horarios en Teatrina.',
      sourceUrl: 'https://teatrina.com/obras/jettatore',
      sourceName: 'Teatrina',
    });
    expect(e.ticketUrl).toBeUndefined();
    for (const ev of events) expect(validateEvent(ev)).toEqual([]);
  });

  it('la misma obra en dos índices sale una vez, con el id de siempre aunque cambie la fecha', () => {
    const a = importTeatrina([{ categoria: 'Teatro', html: OBRAS }, { categoria: 'Música', html: OBRAS }], SALAS, HOY).events;
    expect(a).toHaveLength(3);
    const b = importTeatrina([{ categoria: 'Teatro', html: OBRAS.replace('sáb, 19 dic', 'sáb, 26 dic') }], SALAS, HOY).events;
    expect(b.find((e) => e.title === 'Caja "Negra"')).toMatchObject({ id: a[1]!.id, start: '2026-12-26' });
  });

  it('si cambia el formato, no inventa nada y lo dice', () => {
    const { events, report } = importTeatrina([{ categoria: 'Teatro', html: '<html>rediseño</html>' }], SALAS, HOY);
    expect(events).toEqual([]);
    expect(report.totalInSource).toBe(0);
    expect(report.rejected[0]!.reason).toMatch(/cambió el formato/);
  });

  it('también entiende la lista como HTML común', () => {
    const html = `<ul><li><a href="/obras/obra-html">Obra HTML</a><span><a href="/salas/itaca">Ítaca</a> · dom, 13 dic</span></li></ul>`;
    expect(extraerObras(html)).toEqual([{ obra: 'obra-html', titulo: 'Obra HTML', sala: 'itaca', salaNombre: 'Ítaca', fecha: 'dom, 13 dic' }]);
    const salas = `<h2>Almagro</h2><ul><li><a href="/salas/itaca">Ítaca</a><span> · Humahuaca 4027</span></li></ul>`;
    expect(extraerSalas(salas).get('itaca')).toEqual({ nombre: 'Ítaca', direccion: 'Humahuaca 4027', barrio: 'Almagro' });
  });
});

describe('Teatrina: la ficha trae las funciones de a 10', () => {
  const funcion = (inicio: string) => ({ '@type': 'TheaterEvent', startDate: `${inicio}:00-03:00`, location: { url: 'https://teatrina.com/salas/microteatro' } });
  const inicios = [
    ...['06', '07'].flatMap((d) => ['20:50', '21:20', '21:50', '22:20'].map((h) => `2027-01-${d}T${h}`)),
    '2027-01-08T20:50',
    '2027-01-08T21:20',
  ];
  const ficha = (total: number) =>
    `<script type="application/ld+json">${JSON.stringify(inicios.map(funcion))}</script><dd>Hasta el 22/1/27 · ${total}<!-- --> funciones</dd>`;
  const base = { id: 'teatrina-x', title: 'Dos pa dos', description: '', category: 'Teatro', venue: 'Microteatro', address: 'Serrano 1139', barrio: 'Palermo', lat: null, lng: null, free: null, start: '2027-01-06', end: '2027-01-06', schedule: 'x', sourceUrl: 'https://teatrina.com/obras/dos-pa-dos', sourceName: 'Teatrina', sourceLicense: 'x', fetchedAt: '2026-12-28' };

  it('no termina en la última leída ni muestra un día a medias', () => {
    const e = conFunciones(base, funcionesDeObra(ficha(44), 'microteatro', '2026-12-28'));
    expect(e).toMatchObject({ start: '2027-01-06', end: '2027-01-22', days: ['2027-01-06', '2027-01-07'] });
    expect(e.schedule).toContain('Hay funciones hasta el 22/01.');
    const otroDia = reusarFunciones({ ...base, start: '2027-01-07' }, e, { [base.sourceUrl]: { leida: '2027-01-06', resultado: 'ok' } }, '2027-01-07');
    expect(otroDia).toMatchObject({ start: '2027-01-07', end: '2027-01-22', days: ['2027-01-07'] });
  });

  it('con la lista completa termina en la última función', () => {
    expect(conFunciones(base, funcionesDeObra(ficha(10), 'microteatro', '2026-12-28'))).toMatchObject({ end: '2027-01-08', days: ['2027-01-06', '2027-01-07', '2027-01-08'] });
  });
});
