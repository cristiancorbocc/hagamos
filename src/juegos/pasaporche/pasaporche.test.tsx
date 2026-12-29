// @vitest-environment jsdom
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PasaporchePage } from '../../pages/PasaporchePage';
import { RouterProvider, matchRoute } from '../../router';
import { headTags, seoPages, sitemapXml } from '../../seo/meta';
import { hoyBA } from '../desafio';
import { TUVO_CUENTA, conectar } from './cuenta';
import { PASAPORCHE_KEY, guardar, leer, leerTexto } from './guardado';
import { LUGARES, lugar } from './lugares';
import { ESTADO_VACIO, distancia, informe, proximo, sellar, sumarDias, sumarFoto, ubicar, vista, type Estado } from './motor';

const completar = (e: Estado, tanda: 1 | 2, hoy: string, fotos = 0) =>
  LUGARES.filter((l) => l.tanda === tanda).reduce((s, l) => {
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
  it('todos los contornos están en Palermo y son consecutivos', () => {
    for (const l of LUGARES) {
      for (const [lat, lng] of l.contorno) {
        expect(lat).toBeGreaterThan(-34.592);
        expect(lat).toBeLessThan(-34.56);
        expect(lng).toBeGreaterThan(-58.437);
        expect(lng).toBeLessThan(-58.399);
      }
    }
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
    expect(vista({ ...diez, sellos: nueve }, dia)).toMatchObject({ licencia: null, segunda: 'oculta' });
    expect(vista(diez, dia)).toMatchObject({ licencia: { clase: 'A', vence: '2027-04-09', vigente: true, dorada: false }, segunda: 'cerrada', faltanDias: 90, hechos: 10 });
  });
  it('el día 90 sigue cerrada y el 91 se abren los 5, sin perder los 10', () => {
    const diez = completar(ESTADO_VACIO, 1, dia, 2);
    expect(vista(diez, sumarDias(dia, 89))).toMatchObject({ segunda: 'cerrada', faltanDias: 1 });
    const v = vista(diez, sumarDias(dia, 90));
    expect(v).toMatchObject({ segunda: 'abierta', hechos: 10, licencia: { clase: 'A', vigente: false, dorada: true } });
    expect(v.activos).toHaveLength(15);
  });
  it('con los 15, clase B por 120 días', () => {
    const e = completar(completar(ESTADO_VACIO, 1, dia, 2), 2, '2027-04-20', 2);
    expect(vista(e, '2027-04-20').licencia).toMatchObject({ clase: 'B', vence: '2027-08-18', dorada: true, vigente: true });
  });
  it('sellar dos veces no cambia la fecha', () => {
    const e = sellar(ESTADO_VACIO, 'malba', dia);
    expect(sellar(e, 'malba', '2027-02-01')).toBe(e);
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
    guardar(ESTADO_VACIO);
    Element.prototype.scrollIntoView = vi.fn();
  });
  afterEach(() => vi.unstubAllGlobals());
  const gps = (lat: number, lng: number, accuracy = 8) =>
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { clearWatch: vi.fn(), watchPosition: (ok: PositionCallback) => (setTimeout(() => ok({ coords: { latitude: lat, longitude: lng, accuracy } } as GeolocationPosition), 0), 1) } });
  const abrir = () => render(<RouterProvider><PasaporchePage /></RouterProvider>);

  it('check-in en el Rosedal, dos fotos y dorado, sin guardar las coordenadas', async () => {
    gps(-34.57095, -58.41724);
    abrir();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    fireEvent.click(await screen.findByRole('button', { name: 'Sellar Rosedal' }));
    expect(screen.getByRole('heading', { name: '¡Rosedal, sellado!' })).toHaveFocus();
    for (const n of ['Sacar una foto', 'Sacar la segunda foto']) fireEvent.change(screen.getByLabelText(n), { target: { files: [new File(['x'], 'a.jpg')] } });
    expect(screen.getByRole('heading', { name: '¡Sello dorado!' })).toBeInTheDocument();
    expect(leer().sellos.rosedal?.fotos).toBe(2);
    expect(screen.getByRole('button', { name: 'Compartir mi foto' })).toBeInTheDocument();
    expect(window.localStorage.getItem(PASAPORCHE_KEY)).not.toMatch(/34\.5|58\.4/);
    expect(informe(leer())).toContain('Rosedal | a 0 m | precisión 8 m | valió');
  });
  it('lejos: dice cuánto falta y no sella', async () => {
    gps(-34.6037, -58.3816);
    abrir();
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
    guardar({ ...completar(ESTADO_VACIO, 1, '2026-01-01', 2) });
    abrir();
    expect(screen.getByText(/abrió 5 lugares nuevos/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hipódromo/ })).toBeInTheDocument();
  });

  it('lejos: muestra el más cercano que todavía no selló', async () => {
    gps(-34.6037, -58.3816);
    abrir();
    const cercano = async () => {
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
      return (await screen.findByRole('heading', { name: /^El más cercano: / })).textContent!.replace('El más cercano: ', '');
    };
    const uno = await cercano();
    fireEvent.click(screen.getByRole('button', { name: 'Ver mi pasaporte' }));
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
    abrir();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Hacer check-in' })));
    await act(async () => fireEvent.click(await screen.findByRole('button', { name: 'Sellar Rosedal' })));
    expect(await screen.findByText(/^Te queda cerca:|^También estás en:/)).toBeInTheDocument();
    // La agenda no entra en el juego: solo un botón al Mapa.
    expect(screen.getByRole('link', { name: 'Ver planes cerca, en el mapa' })).toHaveAttribute('href', '/mapa#cerca');
    fireEvent.click(screen.getByRole('button', { name: 'Ver mi pasaporte' }));
    fireEvent.click(screen.getByRole('button', { name: /^Rosedal.*Plateado/ }));
    expect(screen.queryByText(/^Te queda cerca:|^También estás en:/)).toBeNull();
  });
  it('la licencia se comparte solo mientras está vigente', () => {
    const diez = (fecha: string) => LUGARES.slice(0, 10).reduce((e, l) => sellar(e, l.id, fecha), ESTADO_VACIO);
    guardar(diez(hoyBA()));
    abrir();
    expect(screen.getByRole('button', { name: 'Compartir mi licencia' })).toBeInTheDocument();
    act(() => guardar(diez(sumarDias(hoyBA(), -400))));
    expect(screen.queryByRole('button', { name: 'Compartir mi licencia' })).toBeNull();
  });

  describe('con el servidor prendido', () => {
    const json = (o: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } }));
    const servidor = (rutas: Record<string, () => Promise<Response>>) =>
      vi.stubGlobal('fetch', vi.fn((u: string) => rutas[String(u).replace('/api/pasaporche/', '').replace(/[?].*/, '')]?.() ?? json({ error: 'ruta' }, 404)));
    const cuenta = (sellos: unknown) => ({ cuenta: { usuario: 'cris', sellos }, hay: { correo: false, fotos: false } });
    beforeEach(() => window.history.replaceState(null, '', '/juegos/pasaporche?prueba=1'));
    afterEach(async () => {
      servidor({ yo: () => json({ cuenta: null }) });
      await act(() => conectar());
      vi.unstubAllGlobals();
      window.history.replaceState(null, '', '/');
    });
    it('vuelve de Google sin terminar: le pide el usuario enseguida, y puede dejarlo para después', async () => {
      servidor({ yo: () => json({ cuenta: null, alta: true }) });
      abrir();
      expect(await screen.findByRole('heading', { name: 'Elegí tu usuario' })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Ver mi pasaporte' }));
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
      expect(await screen.findByRole('button', { name: 'Mi cuenta: cris' })).toBeInTheDocument();
    });
    it('si la foto no sube, lo dice y la reintenta sin sacarla de nuevo', async () => {
      let anda = false;
      servidor({
        yo: () => json(cuenta({ malba: { fecha: '2027-01-09', fotos: 0 } })),
        foto: () => (anda ? json({ sellos: { malba: { fecha: '2027-01-09', fotos: 1 } } }) : Promise.reject(new Error('sin red'))),
      });
      abrir();
      fireEvent.click(await screen.findByRole('button', { name: /MALBA.*Plateado/ }));
      await act(async () => void fireEvent.change(screen.getByLabelText('Sacar una foto'), { target: { files: [new File(['x'], 'a.jpg')] } }));
      expect(await screen.findByText(/No pudimos guardar/)).toBeInTheDocument();
      anda = true;
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Reintentar con la misma foto' })));
      expect(await screen.findByLabelText('Sacar la segunda foto')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Reintentar con la misma foto' })).toBeNull();
    });
  });
});
