// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PasaporchePage } from '../../pages/PasaporchePage';
import { RouterProvider, matchRoute } from '../../router';
import { headTags, seoPages, sitemapXml } from '../../seo/meta';
import { hoyBA } from '../desafio';
import { TUVO_CUENTA, conectar } from './cuenta';
import { PASAPORCHE_KEY, guardar, leer, leerTexto } from './guardado';
import { FICHAS } from './fichas';
import { BARRIOS, LUGARES, lugar, lugaresDe } from './lugares';
import { festejo, nivel } from './niveles';
import { USUARIO, ANIMALES } from './reglasCuenta';
import { sugerir } from './Alta';
import { PLACES, inGroup } from '../../places/places';
import { ESTADO_VACIO, activosHoy, distancia, informe, licencias, proximo, racha, sellar, sumarDias, sumarFoto, ubicar, vista, type Estado } from './motor';

const TITULAR = { usuario: 'cris', animal: 'albus', desde: '2026-12-28' } as const;
const CON_PASAPORTE: Estado = { ...ESTADO_VACIO, titular: TITULAR };
const completar = (e: Estado, tanda: 1 | 2, hoy: string, fotos = 0) =>
  lugaresDe('palermo').filter((l) => l.tanda === tanda).reduce((s, l) => {
    let x = sellar(s, l.id, hoy);
    for (let i = 0; i < fotos; i++) x = sumarFoto(x, l.id);
    return x;
  }, e);

describe('ubicación', () => {
  it('adentro de un parque grande da 0 aunque el centro esté lejos', () => {
    expect(distancia([-34.5789, -58.4175], lugar('ecoparque')!.contorno)).toBe(0);
    expect(distancia([-34.57095, -58.41724], lugar('rosedal')!.contorno)).toBe(0);
  });
  it('mide metros desde un punto y desde una calle', () => {
    expect(distancia([-34.58075 + 50 / 111_320, -58.41474], lugar('museo-evita')!.contorno)).toBeCloseTo(50, 0);
    expect(distancia([-34.58733, -58.430975], lugar('pasaje-santa-rosa')!.contorno)).toBeLessThan(3);
  });
  it('todos los contornos están en su barrio', () => {
    const caja = { palermo: [-34.592, -34.555, -58.437, -58.399], recoleta: [-34.6, -34.58, -58.409, -58.384], 'san-telmo': [-34.63, -34.614, -58.376, -58.366] } as const;
    for (const l of LUGARES) {
      const [sur, norte, oeste, este] = caja[l.barrio];
      for (const [lat, lng] of l.contorno) expect(lat > sur && lat < norte && lng > oeste && lng < este, l.id).toBe(true);
    }
  });
  it('cada barrio tiene 10 lugares para empezar, con ids que no se repiten y nombres que entran en el sello', () => {
    for (const b of BARRIOS) expect(lugaresDe(b.id).filter((l) => l.tanda === 1), b.id).toHaveLength(10);
    expect(new Set(LUGARES.map((l) => l.id)).size).toBe(LUGARES.length);
    for (const l of LUGARES) expect((l.sello ?? l.nombre).length, l.id).toBeLessThanOrEqual(17);
  });
  it('la plaza y la feria de al lado valen las dos para Plaza Francia, y lo que está en el medio de otro lado no', () => {
    const { contorno } = lugar('plaza-francia')!;
    expect(distancia([-34.58669, -58.39168], contorno)).toBeLessThan(5);
    expect(distancia([-34.58486, -58.39325], contorno)).toBeLessThan(5);
    expect(distancia([-34.58393, -58.39288], contorno)).toBeGreaterThan(0);
  });
  it('vale hasta 50 metros, no vale a 51 y con mala señal pide probar de nuevo', () => {
    const evita = [lugar('museo-evita')!];
    const a = (m: number, precision = 10) => ubicar({ lat: -34.58075 + m / 111_320, lng: -58.41474, precision }, evita);
    expect(a(49.9).tipo).toBe('aca');
    expect(a(51).tipo).toBe('lejos');
    expect(a(0, 200).tipo).toBe('impreciso');
  });
});

describe('licencias y los 5 lugares que siguen', () => {
  const dia = '2027-01-09';
  it('con 9 no hay licencia; con 10, clase A por 90 días y segunda página cerrada', () => {
    const diez = completar(ESTADO_VACIO, 1, dia);
    const nueve = Object.fromEntries(Object.entries(diez.sellos).slice(0, 9));
    expect(vista({ ...diez, sellos: nueve }, dia, 'palermo')).toMatchObject({ licencia: null, segunda: 'oculta' });
    expect(vista(diez, dia, 'palermo')).toMatchObject({ licencia: { clase: 'A', vence: '2027-04-09', vigente: true, dorada: false }, segunda: 'cerrada', faltanDias: 90, hechos: 10 });
  });
  it('el día 90 sigue cerrada y el 91 se abren los 5, sin perder los 10', () => {
    const diez = completar(ESTADO_VACIO, 1, dia, 2);
    expect(vista(diez, sumarDias(dia, 89), 'palermo')).toMatchObject({ segunda: 'cerrada', faltanDias: 1 });
    const v = vista(diez, sumarDias(dia, 90), 'palermo');
    expect(v).toMatchObject({ segunda: 'abierta', hechos: 10, licencia: { clase: 'A', vigente: false, dorada: true } });
    expect(v.activos).toHaveLength(15);
  });
  it('con los 15, clase B por 120 días', () => {
    const e = completar(completar(ESTADO_VACIO, 1, dia, 2), 2, '2027-04-20', 2);
    expect(vista(e, '2027-04-20', 'palermo').licencia).toMatchObject({ clase: 'B', vence: '2027-08-18', dorada: true, vigente: true });
  });
  it('sellar dos veces no cambia la fecha', () => {
    const e = sellar(ESTADO_VACIO, 'malba', dia);
    expect(sellar(e, 'malba', '2027-02-01')).toBe(e);
  });
});

describe('racha', () => {
  it('cuenta los días seguidos hasta hoy y se corta si falta uno', () => {
    const en = (...dias: string[]) => dias.reduce((e, d, i) => sellar(e, LUGARES[i]!.id, d), ESTADO_VACIO).sellos;
    expect(racha(en('2027-01-08', '2027-01-09', '2027-01-09', '2027-01-10'), '2027-01-10')).toBe(3);
    expect(racha(en('2027-01-07', '2027-01-09', '2027-01-10'), '2027-01-10')).toBe(2);
    expect(racha(en('2027-01-08', '2027-01-09'), '2027-01-10')).toBe(0);
    expect(racha(en('2026-12-31', '2027-01-01', '2026-12-30'), '2027-01-01')).toBe(3);
  });
});

describe('varios barrios', () => {
  const dia = '2027-01-09';
  const recoleta = lugaresDe('recoleta').reduce((e, l) => sellar(e, l.id, dia), ESTADO_VACIO);
  it('cada barrio lleva su licencia, sin mezclar sellos', () => {
    expect(vista(recoleta, dia, 'recoleta')).toMatchObject({ licencia: { clase: 'A', vigente: true }, hechos: 10 });
    expect(vista(recoleta, dia, 'palermo')).toMatchObject({ licencia: null, hechos: 0 });
    expect(licencias(recoleta, dia)).toBe(1);
  });
  it('sin cinco lugares más cargados, no promete que se abren', () => {
    expect(vista(recoleta, dia, 'recoleta')).toMatchObject({ segunda: 'oculta', abre: null, faltanDias: 0 });
    expect(vista(recoleta, sumarDias(dia, 90), 'recoleta')).toMatchObject({ segunda: 'oculta', licencia: { vigente: false } });
  });
  it('el check-in mira los tres barrios a la vez', () => {
    expect(activosHoy(ESTADO_VACIO, dia)).toHaveLength(30);
    expect(ubicar({ lat: -34.61596, lng: -58.37169, precision: 8 }, activosHoy(ESTADO_VACIO, dia))).toMatchObject({ tipo: 'aca', opciones: [{ lugar: { id: 'mafalda' } }] });
  });
});

describe('guardado', () => {
  it('descarta lo roto y lo que no es del juego', () => {
    expect(leerTexto('{')).toEqual(ESTADO_VACIO);
    expect(leerTexto('{"v":2}')).toEqual(ESTADO_VACIO);
    const e = leerTexto(JSON.stringify({ v: 1, adelanto: -5, sellos: { malba: { fecha: '2027-01-09', fotos: 1 }, rosedal: { fecha: '<b>', fotos: 1 }, '__proto__x': {} }, intentos: [{ lugar: '<img>', metros: 1, precision: 1, hora: '01/01 10:00', valio: true }] }));
    expect(e).toEqual({ v: 1, adelanto: 0, sellos: { malba: { fecha: '2027-01-09', fotos: 1 } }, intentos: [] });
  });
});

describe('niveles, fichas y usuarios', () => {
  it('al sellar siempre dice cuánto falta para la licencia', () => {
    expect(festejo(1, 10, 'Palermo')).toBe('Te quedan 9 lugares para completar la Licencia Palermo.');
    expect(festejo(5, 10, 'San Telmo')).toContain('¡Vas por la mitad!');
    expect(festejo(9, 10, 'Recoleta')).toContain('Te queda 1 lugar');
    expect(festejo(10, 10, 'Palermo')).toBe('Completaste todos los lugares.');
  });
  it('el nivel sale de los sellos', () => {
    expect([0, 1, 2, 3, 6, 10, 15].map((n) => nivel(n).sellos)).toEqual([0, 1, 1, 3, 6, 10, 10]);
  });
  it('cada lugar dice dónde queda, y si va a la guía, la ficha existe', () => {
    const ids = new Set(PLACES.map((p) => p.id));
    expect(Object.keys(FICHAS).sort()).toEqual(LUGARES.map((l) => l.id).sort());
    for (const l of LUGARES) {
      const { guia, donde, pista } = FICHAS[l.id]!;
      expect(donde && pista, l.id).toBeTruthy();
      if (guia) expect(ids.has(guia), l.id).toBe(true);
    }
  });
  it('los 10 primeros de cada barrio no son comercios (dueño, 29/12/2026)', () => {
    const gastro = new Set(PLACES.filter((p) => inGroup(p, 'comer') || inGroup(p, 'noche')).map((p) => p.id));
    for (const l of LUGARES) if (l.tanda === 1) expect(gastro.has(FICHAS[l.id]!.guia ?? ''), l.id).toBe(false);
  });
  it('los usuarios sugeridos siempre valen', () => {
    for (const { id } of ANIMALES) for (const x of [0, 0.2, 0.4, 0.6, 0.8, 0.999]) expect(sugerir(id, () => x)).toMatch(USUARIO);
  });
  it('un titular roto se descarta: queda la tapa', () => {
    const con = (titular: unknown) => leerTexto(JSON.stringify({ v: 1, titular })).titular;
    expect(con(TITULAR)).toEqual(TITULAR);
    for (const x of [{ ...TITULAR, usuario: '<b>' }, { ...TITULAR, animal: 'dragon' }, { ...TITULAR, desde: 'ayer' }, 'x']) expect(con(x)).toBeUndefined();
  });
});

describe('página en Beta, fuera de los buscadores', () => {
  it('tiene ruta, noindex y no está en el sitemap', () => {
    expect(matchRoute('/juegos/pasaporche')).toEqual({ name: 'juegos', juego: 'pasaporche' });
    const pages = seoPages([]);
    expect(headTags(pages.find((p) => p.path === '/juegos/pasaporche')!)).toContain('noindex');
    expect(sitemapXml(pages, () => '2026-12-27')).not.toContain('pasaporche');
  });
});

describe('recorrido', () => {
  beforeEach(() => {
    guardar(CON_PASAPORTE);
    window.history.replaceState(null, '', '/juegos/pasaporche');
    window.sessionStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => vi.unstubAllGlobals());
  const gps = (lat: number, lng: number, accuracy = 8) =>
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { clearWatch: vi.fn(), watchPosition: (ok: PositionCallback) => (setTimeout(() => ok({ coords: { latitude: lat, longitude: lng, accuracy } } as GeolocationPosition), 0), 1) } });
  const abrir = () => render(<RouterProvider><PasaporchePage /></RouterProvider>);

  /** Pasa las hojas del librito, de a una, hasta la que dice ese nombre. */
  const hasta = (nombre: string) => {
    for (let i = 0; i < 9 && !screen.queryByText(nombre, { selector: '.pas-pasar strong' }); i++) fireEvent.click(screen.getByRole('button', { name: /^(Abrir mi Pasaporche|Hoja siguiente)$/ }));
  };
  const palermo = () => (hasta('Palermo'), entrar());
  const entrar = () => fireEvent.click(screen.getByRole('button', { name: /(Empezar|Seguir con|Ver) Palermo/ }));
  const abrirPalermo = () => (abrir(), palermo());

  it('sin Pasaporche: tapa, avatar, usuario, registro, entrega y práctica, que no suma ningún sello', async () => {
    guardar(ESTADO_VACIO);
    abrir();
    expect(screen.queryByRole('button', { name: 'Hacer check-in' })).toBeNull();
    const toca = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    toca('Sacar mi Pasaporche');
    fireEvent.click(screen.getByRole('radio', { name: 'Tortuga' }));
    toca('Seguir');
    toca('Seguir'); // vacío: no avanza y dice por qué
    expect(screen.getByText(/Así no se puede/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Tu usuario'), { target: { value: 'Caro Lina' } });
    toca('Seguir');
    toca('Emitir mi Pasaporche');
    expect(leer().titular).toMatchObject({ usuario: 'caro_lina', animal: 'tortuga', desde: hoyBA() });
    toca('Abrir mi Pasaporche');
    toca('Practicar mi primer sello');
    expect(screen.getByRole('button', { name: 'Hacer check-in' })).toBeDisabled();
    for (const n of ['Acercarme al lugar', 'Hacer check-in', 'Seguir', 'Abrir mi Pasaporche']) toca(n);
    expect(screen.getByRole('heading', { name: 'Tu Pasaporche' })).toBeInTheDocument();
    hasta('Tus datos');
    expect(screen.getByRole('img', { name: /Pasaporche de caro_lina, nivel Sin estrenar, 0 sellos/ })).toBeInTheDocument();
    expect(leer().sellos).toEqual({});
  });
  it('quien ya tenía sellos sin Pasaporche no los pierde al crearlo', () => {
    guardar(sellar(ESTADO_VACIO, 'botanico', '2026-12-28'));
    abrir();
    expect(screen.getByRole('button', { name: 'Sacar mi Pasaporche y guardar mis sellos' })).toBeInTheDocument();
  });
  it('cada lugar se abre con el teclado y tiene cómo llegar y su link a la guía; Atrás vuelve a Palermo', async () => {
    abrirPalermo();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Botánico: te falta' }), { key: 'Enter' });
    expect(screen.getByRole('heading', { name: 'Botánico' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver en la guía' })).toHaveAttribute('href', '/lugares/jardin-botanico');
    expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeInTheDocument();
    act(() => window.history.back());
    expect(await screen.findByRole('heading', { name: 'Licencia Palermo' })).toBeInTheDocument();
  });

  it('check-in en el Rosedal, dos fotos y dorado, sin guardar las coordenadas', async () => {
    gps(-34.57095, -58.41724);
    abrirPalermo();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    expect(await screen.findByRole('heading', { name: '¡Felicitaciones!' })).toHaveFocus();
    expect(screen.getByRole('group', { name: 'Compartí tu sello' })).toBeInTheDocument();
    expect(screen.getByText('Tus sellos quedan en este celular.')).toBeInTheDocument();
    expect(screen.getByText(/Te quedan 9 lugares para completar la Licencia Palermo/)).toBeInTheDocument();
    for (const n of ['Sacar una foto', 'Sacar la segunda foto']) fireEvent.change(screen.getByLabelText(n), { target: { files: [new File(['x'], 'a.jpg')] } });
    expect(screen.getByRole('heading', { name: '¡Sello dorado!' })).toBeInTheDocument();
    expect(leer().sellos.rosedal?.fotos).toBe(2);
    expect(screen.getByRole('group', { name: 'Compartí tu foto' })).toBeInTheDocument();
    expect(window.localStorage.getItem(PASAPORCHE_KEY)).not.toMatch(/34\.5|58\.4/);
    expect(informe(leer())).toContain('Rosedal | a 0 m | precisión 8 m | valió');
  });
  it('se junta en varios barrios a la vez, empezando por cualquiera', () => {
    guardar(sellar(sellar(CON_PASAPORTE, 'mafalda', '2026-12-28'), 'floralis', '2026-12-29'));
    abrir();
    for (const [barrio, avance, boton] of [['Palermo', '0 de 10 sellos', 'Empezar Palermo'], ['Recoleta', '1 de 10 sellos', 'Seguir con Recoleta'], ['San Telmo', '1 de 10 sellos', 'Seguir con San Telmo']] as const) {
      hasta(barrio);
      expect(screen.getByText(avance)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: boton })).toBeInTheDocument();
    }
  });
  it('el librito se abre solo, se pasa con el dedo y vuelve a la hoja en la que estaba', async () => {
    abrir();
    expect(await screen.findByText('Tus datos', undefined, { timeout: 2000 })).toBeInTheDocument();
    const libro = screen.getByRole('list', { name: 'Tu Pasaporche' });
    Object.defineProperty(libro, 'clientWidth', { value: 300 });
    const desliza = (de: number, a: number) => (fireEvent.pointerDown(libro, { clientX: de, clientY: 50 }), fireEvent.pointerMove(libro, { clientX: a, clientY: 52 }), fireEvent.pointerUp(libro, { clientX: a, clientY: 52 }));
    desliza(250, 235); // apenas: la hoja vuelve
    expect(screen.getByText('Tus datos')).toBeInTheDocument();
    desliza(250, 60);
    desliza(250, 60);
    expect(screen.getByRole('button', { name: 'Empezar Recoleta' })).toBeInTheDocument();
    desliza(60, 250);
    expect(screen.getByRole('button', { name: 'Empezar Palermo' })).toBeInTheDocument();
    entrar();
    fireEvent.click(screen.getByRole('button', { name: 'Mi Pasaporche' }));
    expect(await screen.findByRole('button', { name: 'Empezar Palermo' })).toBeInTheDocument();
  });
  it('en el juego nunca se dice «pasaporte» (dueño, 29/12/2026)', () => {
    guardar(ESTADO_VACIO);
    const { container } = abrir();
    expect(container.textContent + container.innerHTML).not.toMatch(/pasaporte/i);
    act(() => guardar(CON_PASAPORTE));
    expect(container.innerHTML).not.toMatch(/pasaporte/i);
  });
  it('sin cuenta, el usuario se edita en el celular', () => {
    abrir();
    hasta('Tus datos');
    fireEvent.click(screen.getByRole('button', { name: 'Editar mi Pasaporche' }));
    fireEvent.change(screen.getByLabelText('Tu usuario'), { target: { value: '1mal' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar usuario' }));
    expect(leer().titular?.usuario).toBe('cris');
    fireEvent.change(screen.getByLabelText('Tu usuario'), { target: { value: 'cristi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar usuario' }));
    expect(leer().titular?.usuario).toBe('cristi');
  });
  it('Recoleta y San Telmo se juegan: hoja propia, check-in, festejo con su nombre y vuelta a su hoja', async () => {
    gps(-34.61596, -58.37169);
    abrir();
    hasta('San Telmo');
    fireEvent.click(screen.getByRole('button', { name: 'Empezar San Telmo' }));
    expect(screen.getByRole('heading', { name: 'Licencia San Telmo' })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    await screen.findByRole('heading', { name: '¡Felicitaciones!' });
    expect(screen.getByText('Te quedan 9 lugares para completar la Licencia San Telmo.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    expect(screen.getByRole('button', { name: 'Mafalda: sello plateado' })).toBeInTheDocument();
    expect(Object.keys(leer().sellos)).toEqual(['mafalda']);
  });
  it('lejos: dice cuánto falta y no sella', async () => {
    gps(-34.6037, -58.3816);
    abrirPalermo();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    expect(await screen.findByRole('heading', { name: /^El más cercano: / })).toBeInTheDocument();
    expect(leer().sellos).toEqual({});
  });
  const toca = (name: string | RegExp) => act(async () => fireEvent.click(screen.getByRole('button', { name })));
  it('apenas abre el Pasaporche hay check-in, y si falla se vuelve ahí', async () => {
    gps(-34.6037, -58.3816);
    abrir();
    await toca('Hacer check-in');
    await screen.findByRole('heading', { name: /^El más cercano: / });
    await toca('Volver a mi Pasaporche');
    expect(screen.getByRole('heading', { name: 'Tu Pasaporche' })).toBeInTheDocument();
  });
  it('desde un lugar contesta sobre ese lugar: cuántos metros faltan, aunque otro quede más cerca', async () => {
    abrirPalermo();
    fireEvent.click(screen.getByRole('button', { name: 'Botánico: te falta' }));
    const [lat, lng] = lugar('plaza-italia')!.contorno[0]!;
    gps(lat, lng);
    const m = Math.round(distancia([lat, lng], lugar('botanico')!.contorno));
    expect(m).toBeGreaterThan(50);
    await toca(/Ya estoy acá/);
    expect(await screen.findByText(new RegExp(`Botánico está a ${m} metros`))).toBeInTheDocument();
    expect(leer().sellos).toEqual({});
    expect(screen.getByRole('button', { name: 'Volver a Botánico' })).toBeInTheDocument();
    await toca('Estás en Plaza Italia: sellarlo');
    expect(Object.keys(leer().sellos)).toEqual(['plaza-italia']);
  });
  it('con dos lugares pegados pregunta cuál, sin sellar ninguno', async () => {
    const [a, b] = LUGARES.flatMap((x) => LUGARES.filter((y) => y.barrio === x.barrio && y.id > x.id && x.tanda === 1 && y.tanda === 1).map((y) => [x, y] as const)).find(([x, y]) => x.contorno.some((p) => distancia(p, y.contorno) <= 50))!;
    gps(...(a.contorno.find((p) => distancia(p, b.contorno) <= 50)! as [number, number]));
    abrir();
    await toca('Hacer check-in');
    expect(await screen.findByRole('heading', { name: '¿Dónde estás?' })).toBeInTheDocument();
    expect(leer().sellos).toEqual({});
  });
  const grupo = (name: string) => within(screen.getByRole('group', { name }));
  it('comparte por WhatsApp directo y por Instagram con el menú del celular, sin pedir cuenta', async () => {
    const abre = vi.fn();
    vi.stubGlobal('open', abre);
    gps(-34.61596, -58.37169);
    abrir();
    await toca('Hacer check-in');
    await screen.findByRole('heading', { name: '¡Felicitaciones!' });
    fireEvent.click(grupo('Compartí tu sello').getByRole('button', { name: 'WhatsApp' }));
    const link = new URL(abre.mock.calls[0]![0] as string);
    expect(link.origin).toBe('https://wa.me');
    expect(link.searchParams.get('text')).toContain('utm_source=whatsapp');
    expect(link.searchParams.get('text')!.replace(/[?]utm.*/, '')).toBe('Gané el sello plateado de Mafalda en mi Pasaporche: 1 de 10 para la Licencia San Telmo. ¿Sacás el tuyo? https://www.chehagamos.com/juegos/pasaporche');
    expect(grupo('Compartí tu sello').getByRole('button', { name: 'Instagram' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Compartí tu racha' })).toBeNull();
  });
  it('al tercer día seguido festeja la racha; con el sello 10, la licencia', async () => {
    const otros = lugaresDe('san-telmo').filter((l) => l.id !== 'mafalda');
    guardar(otros.reduce((e, l, i) => sellar(e, l.id, sumarDias(hoyBA(), -1 - (i % 2))), CON_PASAPORTE));
    gps(-34.61596, -58.37169);
    abrir();
    await toca('Hacer check-in');
    expect(await screen.findByRole('img', { name: 'Racha: 3 días seguidos sumando sellos' })).toBeInTheDocument();
    expect(grupo('Compartí tu racha').getByRole('button', { name: 'Instagram' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Licencia San Telmo plateada/ })).toBeInTheDocument();
    expect(grupo('Compartí tu licencia').getByRole('button', { name: 'WhatsApp' })).toBeInTheDocument();
  });
  it('un lugar ya sellado no se sella de nuevo: lo dice', async () => {
    guardar(sellar(CON_PASAPORTE, 'mafalda', '2026-12-28'));
    gps(-34.61596, -58.37169);
    abrir();
    await toca('Hacer check-in');
    expect(await screen.findByRole('heading', { name: 'Este sello ya es tuyo' })).toBeInTheDocument();
    expect(leer().sellos.mafalda?.fecha).toBe('2026-12-28');
  });
  it('«¿Qué tengo cerca?» abre el mapa del barrio en el más cercano sin sellar, sin guardar dónde está', async () => {
    guardar(sellar(CON_PASAPORTE, 'mafalda', '2026-12-28'));
    gps(-34.61596, -58.37169, 90);
    abrir();
    await toca('¿Qué tengo cerca?');
    expect(await screen.findByRole('heading', { name: 'Licencia San Telmo' })).toBeInTheDocument();
    expect(screen.getByText(/metros en línea recta|Ya estás ahí/)).toBeInTheDocument();
    expect(leer().intentos).toEqual([]);
    expect(window.localStorage.getItem(PASAPORCHE_KEY) + JSON.stringify(window.history.state)).not.toMatch(/34\.6|58\.3/);
  });
  it('adentro de Instagram pide pasar a Chrome o Safari; en el navegador común, no', () => {
    guardar(ESTADO_VACIO);
    const uno = abrir();
    expect(screen.queryByText('Mejor en Chrome o Safari')).toBeNull();
    uno.unmount();
    const espia = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Instagram 350.0');
    abrir();
    expect(screen.getByText('Mejor en Chrome o Safari')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sacar mi Pasaporche' })).toBeInTheDocument();
    espia.mockRestore();
  });
  it('los atajos de prueba solo se ven con ?prueba', () => {
    window.history.replaceState(null, '', '/juegos/pasaporche');
    const { unmount } = abrir();
    expect(screen.queryByText('Solo para la prueba')).toBeNull();
    unmount();
    window.history.replaceState(null, '', '/juegos/pasaporche?prueba=1');
    abrir();
    expect(screen.getByText('Solo para la prueba')).toBeInTheDocument();
    window.history.replaceState(null, '', '/');
  });
  it('día 91: avisa los 5 nuevos y los muestra con nombre', () => {
    guardar(completar(CON_PASAPORTE, 1, '2026-01-01', 2));
    abrirPalermo();
    expect(screen.getByText(/abrió 5 lugares nuevos/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /MALBA/ })).toBeInTheDocument();
  });

  it('lejos: muestra el más cercano que todavía no selló', async () => {
    gps(-34.6037, -58.3816);
    abrirPalermo();
    const cercano = async () => {
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
      return (await screen.findByRole('heading', { name: /^El más cercano: / })).textContent!.replace('El más cercano: ', '');
    };
    const uno = await cercano();
    fireEvent.click(screen.getByRole('button', { name: /^(Volver a .+|Seguir)$/ }));
    act(() => guardar(sellar(leer(), LUGARES.find((l) => l.nombre === uno)!.id, '2027-01-09')));
    expect(await cercano()).not.toBe(uno);
  });

  it('próximo lugar: el más cercano sin sellar; con todo sellado, ninguno', () => {
    const rosedal = lugar('rosedal')!;
    const desde = rosedal.contorno[0]!;
    const primero = proximo(desde, LUGARES, { rosedal: { fecha: '2027-01-09', fotos: 0 } })!;
    expect(primero.lugar.id).not.toBe('rosedal');
    for (const l of LUGARES) if (l.id !== 'rosedal') expect(distancia(desde, l.contorno)).toBeGreaterThanOrEqual(primero.metros - 1);
    expect(proximo(desde, LUGARES, Object.fromEntries(LUGARES.map((l) => [l.id, { fecha: '2027-01-09', fotos: 0 }])))).toBeNull();
  });
  it('recién sellado muestra el próximo; al volver a abrir el sello, no', async () => {
    const [lat, lng] = lugar('rosedal')!.contorno[0]!;
    gps(lat, lng);
    abrirPalermo();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    await screen.findByRole('heading', { name: '¡Felicitaciones!' });
    expect(await screen.findByText(/^Te queda cerca:|^También estás en:/)).toBeInTheDocument();
    // La agenda no entra en el juego: solo un botón al Mapa.
    expect(screen.getByRole('link', { name: 'Ver planes cerca, en el mapa' })).toHaveAttribute('href', '/mapa#cerca');
    fireEvent.click(screen.getByRole('button', { name: /^(Volver a .+|Seguir)$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Rosedal: sello plateado' }));
    expect(screen.queryByText(/^Te queda cerca:|^También estás en:/)).toBeNull();
  });
  it('el próximo dice «Te queda cerca» solo hasta 1 km', async () => {
    const rosedal = lugar('rosedal')!;
    const [lat, lng] = rosedal.contorno[0]!;
    const lejos = LUGARES.filter((l) => l.id !== 'rosedal' && distancia([lat, lng], l.contorno) <= 1000);
    guardar(lejos.reduce((e, l) => sellar(e, l.id, '2027-01-08'), CON_PASAPORTE));
    gps(lat, lng);
    abrirPalermo();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    await screen.findByRole('heading', { name: '¡Felicitaciones!' });
    expect(await screen.findByText(/^El próximo:/)).toBeInTheDocument();
    expect(screen.queryByText(/^Te queda cerca:/)).toBeNull();
  });
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', ['En iPhone']],
    ['Mozilla/5.0 (Linux; Android 15; Pixel 9)', ['En Android']],
    ['Mozilla/5.0 (Windows NT 10.0)', ['En iPhone', 'En Android']],
  ])('sin permiso de ubicación: explica cómo darlo en %s', async (ua, titulos) => {
    const espia = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ua);
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { clearWatch: vi.fn(), watchPosition: (_: PositionCallback, mal: PositionErrorCallback) => (setTimeout(() => mal({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError), 0), 1) } });
    abrirPalermo();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    expect(await screen.findByRole('heading', { name: 'Falta tu permiso' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: /^En (iPhone|Android)$/ }).map((h) => h.textContent)).toEqual(titulos);
    expect(screen.getByRole('button', { name: 'Probar de nuevo' })).toBeInTheDocument();
    espia.mockRestore();
  });
  it('la licencia se comparte solo mientras está vigente', () => {
    const diez = (fecha: string) => LUGARES.slice(0, 10).reduce((e, l) => sellar(e, l.id, fecha), CON_PASAPORTE);
    guardar(diez(hoyBA()));
    abrirPalermo();
    expect(screen.getByRole('group', { name: 'Compartí tu licencia' })).toBeInTheDocument();
    act(() => guardar(diez(sumarDias(hoyBA(), -400))));
    expect(screen.queryByRole('group', { name: 'Compartí tu licencia' })).toBeNull();
  });

  describe('con el servidor prendido', () => {
    const json = (o: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } }));
    const servidor = (rutas: Record<string, () => Promise<Response>>) =>
      vi.stubGlobal('fetch', vi.fn((u: string) => rutas[String(u).replace('/api/pasaporche/', '').replace(/[?].*/, '')]?.() ?? json({ error: 'ruta' }, 404)));
    const cuenta = (sellos: unknown) => ({ cuenta: { usuario: 'cris', animal: 'perro', desde: '2026-12-28', sellos }, hay: { fotos: false } });
    beforeEach(() => window.history.replaceState(null, '', '/juegos/pasaporche?prueba=1'));
    afterEach(async () => {
      servidor({ yo: () => json({ cuenta: null }) });
      await act(() => conectar());
      vi.unstubAllGlobals();
      window.history.replaceState(null, '', '/');
    });
    it('al volver de Google, el registro va directo a la entrega: el Pasaporche no se ve antes', async () => {
      guardar(ESTADO_VACIO);
      window.sessionStorage.setItem('hagamos.pasaporche.alta', JSON.stringify({ usuario: 'cris', animal: 'perro' }));
      servidor({ yo: () => json({ cuenta: null, alta: true, hay: { fotos: true } }), crear: () => json({ ok: true }) });
      await act(async () => void abrir());
      fireEvent.click(await screen.findByRole('checkbox'));
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Emitir mi Pasaporche' })));
      expect(screen.queryByRole('heading', { name: 'Tu Pasaporche' })).toBeNull();
      expect(await screen.findByRole('heading', { name: 'Acá está tu Pasaporche' })).toBeInTheDocument();
    });
    it('vuelve de Google sin terminar: sigue el alta con lo que ya había elegido, y puede volver a la guía', async () => {
      window.sessionStorage.setItem('hagamos.pasaporche.alta', JSON.stringify({ usuario: 'cris', animal: 'perro' }));
      servidor({ yo: () => json({ cuenta: null, alta: true }) });
      abrir();
      expect(await screen.findByRole('heading', { name: 'Último paso: tu registro' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox')).toBeRequired();
      expect(screen.getByRole('link', { name: 'Volver a la guía' })).toHaveAttribute('href', '/');
    });
    it('con Google abierto, sin registrarse no hay Pasaporche', async () => {
      guardar(ESTADO_VACIO);
      window.sessionStorage.setItem('hagamos.pasaporche.alta', JSON.stringify({ usuario: 'cris', animal: 'perro' }));
      servidor({ yo: () => json({ cuenta: null }) });
      await act(async () => void abrir());
      for (const n of ['Sacar mi Pasaporche', 'Seguir', 'Seguir']) fireEvent.click(await screen.findByRole('button', { name: n }));
      expect(screen.getByRole('link', { name: 'Registrarme con Google' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /sin cuenta|Emitir/ })).toBeNull();
    });
    it('el usuario se cambia con la cuenta: si está tomado lo dice y no cambia nada', async () => {
      let tomado = true;
      servidor({ yo: () => json(cuenta({})), usuario: () => (tomado ? json({ error: 'ocupado' }, 409) : json({ usuario: 'cristi' })) });
      abrir();
      fireEvent.click(await screen.findByRole('button', { name: 'Editar mi Pasaporche' }, { timeout: 2000 }));
      expect(screen.getByRole('button', { name: 'Guardar usuario' })).toBeDisabled();
      fireEvent.change(screen.getByLabelText('Tu usuario'), { target: { value: 'cristi' } });
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Guardar usuario' })));
      expect(screen.getByText(/ya está tomado/)).toBeInTheDocument();
      tomado = false;
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Guardar usuario' })));
      expect(screen.getByText('Listo: tu usuario ya cambió.')).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /Pasaporche de cristi,/ })).toBeInTheDocument();
    });
    it('si el servidor no contesta y ya tenía cuenta, no muestra un Pasaporche vacío: deja reintentar', async () => {
      servidor({ yo: () => json({ error: 'servidor' }, 500) });
      window.localStorage.setItem(TUVO_CUENTA, '1');
      abrir();
      expect(await screen.findByRole('heading', { name: 'No pudimos abrir tu cuenta' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Hacer check-in' })).toBeNull();
      servidor({ yo: () => json(cuenta({ botanico: { fecha: '2027-01-09', fotos: 0 } })) });
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar' })));
      await screen.findByRole('heading', { name: 'Tu Pasaporche' });
      hasta('Palermo');
      expect(screen.getByRole('button', { name: 'Seguir con Palermo' })).toBeInTheDocument();
    });
    it('si el sello no llega al servidor lo dice, y se reintenta sin buscar la ubicación de nuevo', async () => {
      let anda = false;
      servidor({ yo: () => json(cuenta({})), sello: () => (anda ? json({ sellos: { mafalda: { fecha: '2027-01-09', fotos: 0 } } }) : Promise.reject(new Error('sin red'))) });
      gps(-34.61596, -58.37169);
      abrir();
      await screen.findByRole('heading', { name: 'Tu Pasaporche' });
      await toca('Hacer check-in');
      expect(await screen.findByRole('button', { name: 'Sellar Mafalda' })).toBeInTheDocument();
      expect(screen.getByText(/conexión/)).toBeInTheDocument();
      anda = true;
      await toca('Sellar Mafalda');
      expect(await screen.findByRole('heading', { name: '¡Felicitaciones!' })).toBeInTheDocument();
      expect(screen.queryByText('Tus sellos quedan en este celular.')).toBeNull();
    });
    it('si la foto no sube, lo dice y la reintenta sin sacarla de nuevo', async () => {
      let anda = false;
      servidor({
        yo: () => json(cuenta({ botanico: { fecha: '2027-01-09', fotos: 0 } })),
        foto: () => (anda ? json({ sellos: { botanico: { fecha: '2027-01-09', fotos: 1 } } }) : Promise.reject(new Error('sin red'))),
      });
      abrir();
      fireEvent.click((await screen.findByRole('heading', { name: 'Tu Pasaporche' }), palermo(), screen.getByRole('button', { name: 'Botánico: sello plateado' })));
      await act(async () => void fireEvent.change(screen.getByLabelText('Sacar una foto'), { target: { files: [new File(['x'], 'a.jpg')] } }));
      expect(await screen.findByText(/No pudimos guardar/)).toBeInTheDocument();
      anda = true;
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar con la misma foto' })));
      expect(await screen.findByLabelText('Sacar la segunda foto')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Reintentar con la misma foto' })).toBeNull();
    });
  });
});
