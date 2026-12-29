// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { matchRoute, RouterProvider } from '../router';
import { FamosoPorBarrioPage } from './FamosoPorBarrioPage';
import { JuegosPage } from './JuegosPage';
import { ExploreTiles } from '../components/ExploreTiles';
import { MESES, STORAGE_KEY, anio, anotar, famoso, leerPartida, mes, nuevaPartida, type Fase, type Partida } from '../juegos/famosoPorBarrio';

const pagina = () =>
  render(
    <RouterProvider>
      <FamosoPorBarrioPage />
    </RouterProvider>,
  );
/** Inicio en dos pasos (dueño, 11/12): primero la tapa y el botón; el armado aparece al tocarlo. */
const armar = () => {
  pagina();
  fireEvent.click(screen.getByRole('button', { name: 'Armar la partida' }));
};

describe('Juegos', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('rutas', () => {
    expect(matchRoute('/juegos')).toEqual({ name: 'juegos' });
    expect(matchRoute('/juegos/famoso-por-barrio')).toEqual({ name: 'juegos', juego: 'famoso-por-barrio' });
  });

  it('el HTML prerenderizado no trae estilos en línea (la CSP los bloquea)', () => {
    const html = renderToString(
      <RouterProvider>
        <FamosoPorBarrioPage />
      </RouterProvider>,
    );
    expect(html).toContain('juego-tapa');
    expect(html).not.toMatch(/ style="/);
    // Antes de cargar el juego el botón para armar está desactivado (un toque se perdería).
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>Armar la partida/);
  });

  it('la portada lleva a /juegos desde "Explorá Buenos Aires", primera baldosa', () => {
    render(
      <RouterProvider>
        <ExploreTiles today="2026-12-08" where="portada" />
      </RouterProvider>,
    );
    expect(screen.getAllByRole('link')[0]!.getAttribute('href')).toBe('/juegos');
  });

  it('/juegos tiene dos juegos: Famoso por barrio y el Desafío del día', () => {
    render(
      <RouterProvider>
        <JuegosPage />
      </RouterProvider>,
    );
    const juegos = screen.getAllByRole('link').map((a) => a.getAttribute('href')).filter((h) => h?.startsWith('/juegos/'));
    expect(juegos).toEqual(['/juegos/famoso-por-barrio', '/juegos/desafio', '/juegos/pasaporche']);
    expect(screen.getByText('Patrocinado').closest('.juegos-lista')).toBeTruthy();
    // Famoso por barrio salió de Beta (dueño, 29/12/2026); el Pasaporche sigue.
    expect(screen.getAllByText('Beta').map((b) => b.closest('a')?.getAttribute('href'))).toEqual(['/juegos/pasaporche']);
    expect(screen.getByText('Preguntas frecuentes')).toBeTruthy();
  });

  it('tiene un botón para opinar del juego: puntaje y comentario (dueño, 29/12/2026)', () => {
    pagina();
    fireEvent.click(screen.getByRole('button', { name: 'Contanos cómo mejorarlo' }));
    fireEvent.click(screen.getByRole('button', { name: /Un golazo/ }));
    expect(screen.getByText(/Le pusiste 5 de 5/)).toBeTruthy();
    expect(screen.getByLabelText(/Qué le cambiarías/)).toBeTruthy();
  });

  it('el inicio es corto: tapa, botón para armar, consejo y video; el armado viene después', () => {
    pagina();
    const video = document.querySelector<HTMLVideoElement>('.juego-video video')!;
    expect(video.querySelector('source')?.getAttribute('src')).toBe('/juegos/famoso-por-barrio.mp4');
    expect(video.getAttribute('poster')).toBe('/juegos/famoso-por-barrio-video.webp');
    expect(video.hasAttribute('autoplay')).toBe(false);
    // El botón para armar va antes que el video, y el formulario recién aparece al tocarlo.
    const boton = screen.getByRole('button', { name: 'Armar la partida' });
    expect(boton.compareDocumentPosition(video) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText(/Consejo: armen equipos mezclados/)).toBeTruthy();
    expect(document.getElementById('armar-partida')).toBeNull();
    fireEvent.click(boton);
    expect(document.getElementById('armar-partida')?.tagName).toBe('FORM');
    // Y se puede volver.
    fireEvent.click(screen.getByRole('button', { name: '← Volver' }));
    expect(screen.getByRole('button', { name: 'Armar la partida' })).toBeTruthy();
  });

  it('armado: equipos, preguntas, tiempo y duración; antes de empezar avisa pausa y celulares', () => {
    armar();
    expect(screen.getByLabelText('Nombre del equipo 1')).toHaveProperty('value', 'Los del Sur');
    // Arranca corta (dueño, 09/12: se puede bajar el tiempo, mínimo 20 minutos) y sin empujar a alargarla.
    expect(screen.getByText(/Dura unos/).textContent).toContain('39 minutos');
    expect(screen.queryByText(/menos de 40 minutos/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Subir a/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    expect(screen.getByText(/Dura unos/).textContent).toContain('56 minutos');
    fireEvent.click(screen.getByRole('button', { name: 'Sumar un equipo' }));
    expect(screen.getByLabelText('Nombre del equipo 3')).toBeTruthy();
    // El color de otro equipo no se puede elegir.
    expect(within(screen.getByRole('radiogroup', { name: 'Color del equipo 3' })).getByRole('radio', { name: /Naranja/ })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    const reglas = [...document.querySelectorAll('.juego-regla-fuerte')].map((x) => x.textContent).join(' ');
    expect(reglas).toContain('La pausa es solo entre rondas');
    expect(reglas).toContain('Celulares guardados');
    expect(reglas).toContain('Ni para buscar una foto');
  });

  it('ronda 1: acierto +10 al tocar Siguiente; se guarda para retomar', () => {
    vi.useFakeTimers();
    armar();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Entendido, empezamos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Empezar ronda' }));
    const guardada = leerPartida(window.localStorage.getItem(STORAGE_KEY))!;
    const q = guardada.plan.r1[0]!;
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(famoso(q.famoso).nombre);
    fireEvent.click(screen.getByRole('button', { name: q.correcta }));
    expect(document.querySelector('.juego-puntos')?.textContent).toContain('+10');
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    const despues = leerPartida(window.localStorage.getItem(STORAGE_KEY))!;
    expect(despues.historial.at(-1)).toMatchObject({ equipo: q.equipo, puntos: 10 });
  });

  it('ronda 1: si se acaba el tiempo, rebota al otro equipo (+5)', () => {
    vi.useFakeTimers();
    armar();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    fireEvent.click(screen.getByRole('button', { name: 'Entendido, empezamos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Empezar ronda' }));
    const q = leerPartida(window.localStorage.getItem(STORAGE_KEY))!.plan.r1[0]!;
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText(/Rebota a/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: q.correcta }));
    expect(document.querySelector('.juego-puntos')?.textContent).toContain('+5');
  });

  /** Deja guardada una partida de 2 equipos en una fase y la retoma. */
  const retomarEn = (fase: Fase, ajustar: (p: Partida) => Partida = (p) => p) => {
    const p = ajustar({ ...nuevaPartida({ equipos: [{ nombre: 'Rojos', color: 'naranja' }, { nombre: 'Azules', color: 'azul' }], preguntas: 2, tiempo: 60, semilla: 5 }), fase, enCurso: false });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    pagina();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir la partida' }));
    return p;
  };

  it('¿Quién soy?: en papel, el anfitrión solo marca la pista de cada equipo y al final quién acertó', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 4, i: 0 });
    const f = famoso(p.plan.r4[0]!.famoso);
    // Pista 1: Rojos dan vuelta el papel.
    fireEvent.click(screen.getByRole('button', { name: /Rojos.*dio vuelta el papel/ }));
    act(() => {
      vi.advanceTimersByTime(21_000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pista 2' }));
    // Rojos ya escribió: no puede cambiar. Azules escribe en la pista 2.
    expect(screen.getByRole('button', { name: /Rojos.*pista 1/ })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: /Azules.*dio vuelta el papel/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ver quién es' }));
    expect(document.querySelector('.juego-revela')?.textContent).toContain(f.nombre);
    fireEvent.click(screen.getByLabelText(/Escribió .*pista 1: 10 puntos/));
    fireEvent.click(screen.getByRole('button', { name: 'Ver puntos' }));
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    const h = leerPartida(window.localStorage.getItem(STORAGE_KEY))!.historial;
    expect(h.map((j) => [j.equipo, j.puntos])).toEqual([[0, 10]]);
  });

  it('apuestas: hasta lo ganado y se dan vuelta todas juntas a la cuenta de 3', () => {
    vi.useFakeTimers();
    retomarEn({ tipo: 'apuestas' }, (p) => anotar(p, { ronda: 5, equipo: 0, puntos: 12, motivo: 'test', tipo: 'juego' }));
    expect(screen.getByText(/puede apostar de 0 a 12/)).toBeTruthy();
    expect(screen.getByText(/no tiene puntos para apostar/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Todos los papeles boca abajo' }));
    expect(screen.getByRole('timer').textContent).toContain('3');
    for (let k = 0; k < 6; k++)
      act(() => {
        vi.advanceTimersByTime(1_000);
      });
    const input = screen.getByLabelText(/Apuesta de Rojos/);
    fireEvent.change(input, { target: { value: '20' } });
    expect(screen.getByText(/Máximo 12/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'A la pregunta final' })).toHaveProperty('disabled', true);
    fireEvent.change(input, { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'A la pregunta final' }));
    expect(leerPartida(window.localStorage.getItem(STORAGE_KEY))!.apuestas).toEqual([12, 0]);
  });

  it('final: al terminar el tiempo hay una pausa y la respuesta sale con un botón (dueño, 13/12)', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 6, i: 0 });
    const f = famoso(p.plan.r6[0]!.famoso);
    const main = () => document.querySelector('.juego-pantalla')!.textContent!;
    act(() => {
      vi.advanceTimersByTime((p.config.tiempo + 5) * 1_000);
    });
    expect(document.querySelector('.juego-revela')).toBeNull();
    expect(main()).toContain('Lápices abajo');
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(document.querySelector('.juego-revela')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Ver la respuesta final' }));
    expect(document.querySelector('.juego-revela')?.textContent).toContain(f.nombre);
  });

  it('final: "Ya escribieron todos" también pasa por la pausa', () => {
    vi.useFakeTimers();
    retomarEn({ tipo: 'pregunta', ronda: 6, i: 0 });
    fireEvent.click(screen.getByRole('button', { name: 'Ya escribieron todos' }));
    expect(document.querySelector('.juego-revela')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ver la respuesta final' })).toBeTruthy();
  });

  it('año: el mes no aparece en pantalla hasta que los equipos lo anotaron', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 2, i: 0 });
    const f = famoso(p.plan.r2[0]!.famoso);
    const mesReal = MESES[mes(f) - 1]!;
    const main = () => document.querySelector('.juego-pantalla')!.textContent!;
    expect(main()).toContain('el año y el mes');
    expect(main()).not.toContain(mesReal);
    fireEvent.click(screen.getByRole('button', { name: 'Ya anotaron todos' }));
    expect(main()).not.toContain(mesReal);
    fireEvent.click(screen.getByRole('button', { name: 'Ver el año real' }));
    expect(main()).toContain(mesReal);
  });

  it('cadena: corregir deshace solo el último toque, no toda la cadena', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 3, i: 0 });
    const par = (k: number) => p.plan.r3[0]!.pares[k]!.map(famoso);
    const tocar = (k: number, bien: boolean) => {
      const [a, b] = par(k);
      const antes = anio(a!) < anio(b!) ? a! : b!;
      const otro = antes === a ? b! : a!;
      fireEvent.click(screen.getByRole('button', { name: new RegExp((bien ? antes : otro).nombre) }));
    };
    tocar(0, true);
    // Mientras sigue la cadena no se ven los años: el que se queda no llega con ventaja (dueño, 11/12).
    const [a0, b0] = par(0);
    const bien = document.querySelector('.juego-resultado-titulo')!.textContent!;
    expect(bien).not.toContain(String(anio(a0!)));
    expect(bien).not.toContain(String(anio(b0!)));
    fireEvent.click(screen.getByRole('button', { name: 'Seguimos' }));
    tocar(1, false);
    expect(screen.getByText(/Pierden la cadena/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Corregir lo que tocó el anfitrión' }));
    // Sigue en el segundo par con 1 acierto.
    expect(document.querySelector('.juego-turno')?.textContent).toContain('(1 de 8)');
    tocar(1, true);
    expect(document.querySelector('.juego-turno')?.textContent).toContain('(2 de 8)');
  });

  it('armado: dos equipos con el mismo nombre no pueden empezar', () => {
    armar();
    fireEvent.change(screen.getByLabelText('Nombre del equipo 2'), { target: { value: 'los del sur ' } });
    expect(screen.getByRole('button', { name: 'Seguir' })).toHaveProperty('disabled', true);
    expect(screen.getByText(/mismo nombre/)).toBeTruthy();
  });

  it('pausa: editar puntos nunca deja a un equipo por debajo de 0', () => {
    retomarEn({ tipo: 'pausa', ronda: 1 }, (p) => anotar(p, { ronda: 1, equipo: 0, puntos: 3, motivo: 'test', tipo: 'juego' }));
    fireEvent.click(screen.getByRole('button', { name: 'Editar puntos' }));
    expect(screen.getByRole('button', { name: 'Restar 5 a Rojos' })).toHaveProperty('disabled', true);
    expect(screen.getByRole('button', { name: 'Restar 1 a Rojos' })).toHaveProperty('disabled', false);
    expect(screen.getByRole('button', { name: 'Restar 1 a Azules' })).toHaveProperty('disabled', true);
  });

  it('desempate: gana el año más cercano y el podio lo muestra primero', () => {
    const p = retomarEn({ tipo: 'desempate', intento: 0 }, (x) => anotar(anotar(x, { ronda: 6, equipo: 0, puntos: 20, motivo: 'test', tipo: 'juego' }), { ronda: 6, equipo: 1, puntos: 20, motivo: 'test', tipo: 'juego' }));
    const real = anio(famoso(p.plan.desempate[0]!));
    fireEvent.change(screen.getByLabelText(/Año que anotó Rojos/), { target: { value: String(real + 1) } });
    fireEvent.change(screen.getByLabelText(/Año que anotó Azules/), { target: { value: String(real + 9) } });
    fireEvent.click(screen.getByRole('button', { name: 'Ver el año real' }));
    expect(screen.getByText(/Gana Rojos/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('¡Ganó Rojos!');
    expect(document.querySelector('.juego-podio li')?.textContent).toContain('21');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('desempate: si siguen iguales hay otra pregunta y después de 3 comparten el primer puesto', () => {
    const p = retomarEn({ tipo: 'desempate', intento: 0 }, (x) => anotar(anotar(x, { ronda: 6, equipo: 0, puntos: 7, motivo: 'test', tipo: 'juego' }), { ronda: 6, equipo: 1, puntos: 7, motivo: 'test', tipo: 'juego' }));
    for (let k = 0; k < 3; k++) {
      const real = anio(famoso(p.plan.desempate[k]!));
      expect(screen.getByRole('heading', { level: 2 }).textContent).toContain(famoso(p.plan.desempate[k]!).nombre);
      // Mismo año los dos (o ninguno anotó): siguen empatados.
      if (k < 2) {
        fireEvent.change(screen.getByLabelText(/Año que anotó Rojos/), { target: { value: String(real - 3) } });
        fireEvent.change(screen.getByLabelText(/Año que anotó Azules/), { target: { value: String(real + 3) } });
      }
      fireEvent.click(screen.getByRole('button', { name: 'Ver el año real' }));
      expect(screen.getByText(/Siguen empatados/)).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    }
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('¡Empate en el primer puesto!');
  });

  it('rebote: el marcador resalta al equipo que está respondiendo', () => {
    vi.useFakeTimers();
    const p = retomarEn({ tipo: 'pregunta', ronda: 1, i: 0 });
    const q = p.plan.r1[0]!;
    const nombres = p.config.equipos.map((e) => e.nombre);
    const turno = () => document.querySelector('.juego-marcador .juego-chip--turno .juego-chip-nombre')?.textContent;
    expect(turno()).toBe(nombres[q.equipo]);
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText(/Rebota a/)).toBeTruthy();
    expect(turno()).toBe(nombres[(q.equipo + 1) % 2]);
  });
});

describe('Juegos en el menú (dueño, 08/12/2026: "tiene que ser una sección y estar en la parte superior")', () => {
  it('Juegos es pestaña del menú principal, ya no de Ideas; Guardadas es un ícono con nombre accesible', async () => {
    const { Layout } = await import('../components/Layout');
    const { IDEAS_SECCIONES } = await import('../ideas/secciones');
    const { AppStateProvider } = await import('../state/AppState');
    render(
      <RouterProvider>
        <AppStateProvider>
          <Layout>
            <p>x</p>
          </Layout>
        </AppStateProvider>
      </RouterProvider>,
    );
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    const tabs = within(nav).getAllByRole('link', { name: /Inicio|Ideas|Agenda|Lugares|Escapadas|Juegos/ }).filter((a) => a.classList.contains('nav-link'));
    expect(tabs.map((a) => a.textContent)).toEqual(['Inicio', 'Ideas', 'Agenda', 'Lugares', 'Escapadas', 'Juegos']);
    expect(IDEAS_SECCIONES.some((s) => s.to === '/juegos')).toBe(false);
    expect(screen.getByRole('link', { name: 'Mi lista' }).getAttribute('href')).toBe('/guardadas');
    // El pie, en tres columnas con todos los links de antes.
    for (const t of ['Planes', 'Explorá', 'Che, hagamos']) expect(screen.getByRole('navigation', { name: t })).toBeTruthy();
    expect(within(screen.getByRole('navigation', { name: 'Explorá' })).getByRole('link', { name: 'Juegos' }).getAttribute('href')).toBe('/juegos');
    cleanup();
  });
});
