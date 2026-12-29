// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PasaporchePage } from '../../pages/PasaporchePage';
import { RouterProvider, matchRoute } from '../../router';
import { headTags, seoPages, sitemapXml } from '../../seo/meta';
import { hoyBA } from '../desafio';
import { TUVO_CUENTA, conectar } from './cuenta';
import { PASAPORCHE_KEY, guardar, leer, leerTexto } from './guardado';
import { FICHAS } from './fichas';
import { BARRIOS, LUGARES, lugar, lugaresDe } from './lugares';
import { festejo, nivel, nivelSiguiente } from './niveles';
import { USUARIO, ANIMALES } from './reglasCuenta';
import { sugerir } from './Alta';
import { PLACES } from '../../places/places';
import { ESTADO_VACIO, activosHoy, distancia, informe, licencias, proximo, sellar, sumarDias, sumarFoto, ubicar, vista, type Estado } from './motor';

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
    const caja = { palermo: [-34.592, -34.56, -58.437, -58.399], recoleta: [-34.598, -34.58, -58.409, -58.384], 'san-telmo': [-34.63, -34.614, -58.376, -58.366] } as const;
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
    expect(nivelSiguiente(30)).toBeNull();
  });
  it('cada lugar del juego tiene su ficha en la guía', () => {
    const ids = new Set(PLACES.map((p) => p.id));
    for (const l of LUGARES) expect(ids.has(FICHAS[l.id]!.guia), l.id).toBe(true);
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

  const palermo = () => fireEvent.click(screen.getByRole('button', { name: /(Empezar|Seguir con|Ver) Palermo/ }));
  const abrirPalermo = () => (abrir(), palermo());

  it('sin pasaporte: tapa, foto, usuario, firma, entrega y práctica, que no suma ningún sello', async () => {
    guardar(ESTADO_VACIO);
    abrir();
    expect(screen.queryByRole('button', { name: 'Hacer check-in' })).toBeNull();
    const toca = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    toca('Sacar mi pasaporte');
    fireEvent.click(screen.getByRole('radio', { name: 'Tortuga' }));
    toca('Seguir');
    toca('Seguir'); // vacío: no avanza y dice por qué
    expect(screen.getByText(/Así no se puede/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Tu usuario'), { target: { value: 'Caro Lina' } });
    toca('Seguir');
    vi.useFakeTimers();
    const firma = screen.getByRole('button', { name: 'Mantené apretado para firmar' });
    fireEvent.pointerDown(firma);
    act(() => vi.advanceTimersByTime(400));
    fireEvent.pointerUp(firma); // soltó antes: todavía no hay pasaporte
    act(() => vi.advanceTimersByTime(2000));
    expect(leer().titular).toBeUndefined();
    fireEvent.click(firma); // con teclado alcanza un toque
    act(() => vi.advanceTimersByTime(1200));
    vi.useRealTimers();
    expect(leer().titular).toMatchObject({ usuario: 'caro_lina', animal: 'tortuga', desde: hoyBA() });
    toca('Abrir mi pasaporte');
    toca('Practicar mi primer sello');
    expect(screen.getByRole('button', { name: 'Hacer check-in' })).toBeDisabled();
    for (const n of ['Acercarme al lugar', 'Hacer check-in', 'Probar con 2 fotos', '¿Y si junto los 10?', 'Ahora en serio: abrir mi pasaporte']) toca(n);
    expect(screen.getByRole('heading', { name: 'Tu pasaporte' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Pasaporche de caro_lina, nivel Sin estrenar, 0 sellos/ })).toBeInTheDocument();
    expect(leer().sellos).toEqual({});
  });
  it('quien ya tenía sellos sin pasaporte no los pierde al crearlo', () => {
    guardar(sellar(ESTADO_VACIO, 'malba', '2026-12-28'));
    abrir();
    expect(screen.getByRole('button', { name: 'Sacar mi pasaporte y guardar mis sellos' })).toBeInTheDocument();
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
    fireEvent.click(await screen.findByRole('button', { name: 'Sellar Rosedal' }));
    expect(screen.getByRole('heading', { name: '¡Felicitaciones!' })).toHaveFocus();
    expect(screen.getByText(/Te quedan 9 lugares para completar la Licencia Palermo/)).toBeInTheDocument();
    for (const n of ['Sacar una foto', 'Sacar la segunda foto']) fireEvent.change(screen.getByLabelText(n), { target: { files: [new File(['x'], 'a.jpg')] } });
    expect(screen.getByRole('heading', { name: '¡Sello dorado!' })).toBeInTheDocument();
    expect(leer().sellos.rosedal?.fotos).toBe(2);
    expect(screen.getByRole('button', { name: 'Compartir mi foto' })).toBeInTheDocument();
    expect(window.localStorage.getItem(PASAPORCHE_KEY)).not.toMatch(/34\.5|58\.4/);
    expect(informe(leer())).toContain('Rosedal | a 0 m | precisión 8 m | valió');
  });
  it('Recoleta y San Telmo se juegan: hoja propia, check-in, festejo con su nombre y vuelta a su hoja', async () => {
    gps(-34.61596, -58.37169);
    abrir();
    expect(screen.getByRole('button', { name: 'Empezar Recoleta' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Empezar San Telmo' }));
    expect(screen.getByRole('heading', { name: 'Licencia San Telmo' })).toBeInTheDocument();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    await act(async () => fireEvent.click(await screen.findByRole('button', { name: 'Sellar Mafalda' })));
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
    expect(screen.getByRole('button', { name: /Hipódromo/ })).toBeInTheDocument();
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
    await act(async () => fireEvent.click(await screen.findByRole('button', { name: 'Sellar Rosedal' })));
    expect(await screen.findByText(/^Te queda cerca:|^También estás en:/)).toBeInTheDocument();
    // La agenda no entra en el juego: solo un botón al Mapa.
    expect(screen.getByRole('link', { name: 'Ver planes cerca, en el mapa' })).toHaveAttribute('href', '/mapa#cerca');
    fireEvent.click(screen.getByRole('button', { name: /^(Volver a .+|Seguir)$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Rosedal: sello plateado' }));
    expect(screen.queryByText(/^Te queda cerca:|^También estás en:/)).toBeNull();
  });
  it('la licencia se comparte solo mientras está vigente', () => {
    const diez = (fecha: string) => LUGARES.slice(0, 10).reduce((e, l) => sellar(e, l.id, fecha), CON_PASAPORTE);
    guardar(diez(hoyBA()));
    abrirPalermo();
    expect(screen.getByRole('button', { name: 'Compartir mi licencia' })).toBeInTheDocument();
    act(() => guardar(diez(sumarDias(hoyBA(), -400))));
    expect(screen.queryByRole('button', { name: 'Compartir mi licencia' })).toBeNull();
  });

  describe('con el servidor prendido', () => {
    const json = (o: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } }));
    const servidor = (rutas: Record<string, () => Promise<Response>>) =>
      vi.stubGlobal('fetch', vi.fn((u: string) => rutas[String(u).replace('/api/pasaporche/', '').replace(/[?].*/, '')]?.() ?? json({ error: 'ruta' }, 404)));
    const cuenta = (sellos: unknown) => ({ cuenta: { usuario: 'cris', animal: 'perro', desde: '2026-12-28', sellos }, hay: { correo: false, fotos: false } });
    beforeEach(() => window.history.replaceState(null, '', '/juegos/pasaporche?prueba=1'));
    afterEach(async () => {
      servidor({ yo: () => json({ cuenta: null }) });
      await act(() => conectar());
      vi.unstubAllGlobals();
      window.history.replaceState(null, '', '/');
    });
    it('al volver de Google, la firma va directo a la entrega: el pasaporte no se ve antes', async () => {
      guardar(ESTADO_VACIO);
      window.sessionStorage.setItem('hagamos.pasaporche.alta', JSON.stringify({ usuario: 'cris', animal: 'perro' }));
      servidor({ yo: () => json({ cuenta: null, alta: true, hay: { correo: false, fotos: true } }), crear: () => json({ ok: true }) });
      await act(async () => void abrir());
      fireEvent.click(await screen.findByRole('checkbox'));
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Emitir mi pasaporte' })));
      expect(screen.queryByRole('heading', { name: 'Tu pasaporte' })).toBeNull();
      expect(screen.getByRole('heading', { name: 'Firmá y es tuyo' })).toBeInTheDocument();
      expect(await screen.findByRole('heading', { name: 'Acá está tu pasaporte' }, { timeout: 3000 })).toBeInTheDocument();
    });
    it('vuelve de Google sin terminar: sigue el alta con lo que ya había elegido, y puede dejarla para después', async () => {
      window.sessionStorage.setItem('hagamos.pasaporche.alta', JSON.stringify({ usuario: 'cris', animal: 'perro' }));
      servidor({ yo: () => json({ cuenta: null, alta: true }) });
      abrir();
      expect(await screen.findByRole('heading', { name: 'Firmá y es tuyo' })).toBeInTheDocument();
      expect(screen.getByRole('checkbox')).toBeRequired();
      fireEvent.click(screen.getByRole('button', { name: 'Dejarlo para después' }));
      expect(screen.getByRole('button', { name: 'Terminar de crear mi cuenta' })).toBeInTheDocument();
    });
    it('si el servidor no contesta y ya tenía cuenta, no muestra un pasaporte vacío: deja reintentar', async () => {
      servidor({ yo: () => json({ error: 'servidor' }, 500) });
      window.localStorage.setItem(TUVO_CUENTA, '1');
      abrir();
      expect(await screen.findByRole('heading', { name: 'No pudimos abrir tu cuenta' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Hacer check-in' })).toBeNull();
      servidor({ yo: () => json(cuenta({ malba: { fecha: '2027-01-09', fotos: 0 } })) });
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar' })));
      expect(await screen.findByRole('button', { name: /(Empezar|Seguir con|Ver) Palermo/ })).toBeInTheDocument();
    });
    it('si la foto no sube, lo dice y la reintenta sin sacarla de nuevo', async () => {
      let anda = false;
      servidor({
        yo: () => json(cuenta({ malba: { fecha: '2027-01-09', fotos: 0 } })),
        foto: () => (anda ? json({ sellos: { malba: { fecha: '2027-01-09', fotos: 1 } } }) : Promise.reject(new Error('sin red'))),
      });
      abrir();
      fireEvent.click((await screen.findByRole('button', { name: /(Empezar|Seguir con|Ver) Palermo/ }), palermo(), screen.getByRole('button', { name: 'MALBA: sello plateado' })));
      await act(async () => void fireEvent.change(screen.getByLabelText('Sacar una foto'), { target: { files: [new File(['x'], 'a.jpg')] } }));
      expect(await screen.findByText(/No pudimos guardar/)).toBeInTheDocument();
      anda = true;
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar con la misma foto' })));
      expect(await screen.findByLabelText('Sacar la segunda foto')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Reintentar con la misma foto' })).toBeNull();
    });
  });
});
