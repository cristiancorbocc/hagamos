// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicaEvento } from '../components/PublicaEvento';
import { RouterProvider } from '../router';
import { pareceLinkPublico } from './publicaEvento';

// Las imágenes se achican con canvas (no hay en jsdom): en el test, cada archivo da una imagen lista.
const achicar = async (f: File) => ({ blob: new Blob([f.name], { type: 'image/jpeg' }), vista: `data:image/jpeg;base64,${btoa(f.name)}` });

function abrir(activo = true) {
  render(
    <RouterProvider initialPath="/publica-tu-evento">
      <PublicaEvento activo={activo} achicar={achicar} />
    </RouterProvider>,
  );
}
function completar() {
  const poner = (etiqueta: string, valor: string) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
  poner('Nombre del evento', 'Ciclo de jazz');
  poner('Día y hora', 'Sábado 20/12, 21 h');
  poner('Sala o lugar', 'Café Vinilo');
  poner('Dirección', 'Gorriti 3780');
  poner('Barrio', 'Palermo');
  poner('Link público', 'https://www.cafevinilo.com.ar/jazz');
  poner('Tu nombre', 'Ana Pérez');
  poner('Tu mail', 'hola@cafevinilo.com.ar');
  fireEvent.click(screen.getByRole('checkbox', { name: /\(CABA\)/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /Soy quien organiza/ }));
}

afterEach(() => vi.unstubAllGlobals());

describe('Publicá tu evento gratis (dueño, 17/12/2026)', () => {
  it('pareceLinkPublico', () => {
    expect(pareceLinkPublico('instagram.com/sala')).toBe(true);
    expect(pareceLinkPublico('https://sala.com.ar/x')).toBe(true);
    expect(pareceLinkPublico('javascript:alert(1)')).toBe(false);
    expect(pareceLinkPublico('hola')).toBe(false);
  });

  it('apagado: solo ofrece escribir por mail', () => {
    abrir(false);
    expect(screen.getByText('chehagamos@gmail.com')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enviar/ })).toBeNull();
  });

  it('vacío: marca cada error, enfoca el primero y no manda nada', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByText('Escribí el nombre del evento.')).toBeInTheDocument();
    expect(screen.getByText(/Pegá un link público/)).toBeInTheDocument();
    expect(screen.getByText(/solo eventos de la Ciudad de Buenos Aires/)).toBeInTheDocument();
    expect(screen.getByText(/Marcá la casilla del permiso/)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre del evento')).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('un link que no es http(s) no pasa', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    completar();
    fireEvent.change(screen.getByLabelText('Link público'), { target: { value: 'javascript:alert(1)' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByText(/Pegá un link público/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('completo, con imagen: manda a /api/evento y confirma', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    completar();
    await act(async () => {
      fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [new File(['x'], 'flyer.jpg', { type: 'image/jpeg' })] } });
    });
    await waitFor(() => expect(screen.getByRole('img', { name: 'Imagen del evento' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('heading', { name: 'Recibimos tu evento' })).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/evento');
    const body = init.body as FormData;
    expect(body.get('nombre')).toBe('Ciclo de jazz');
    expect(body.get('link')).toBe('https://www.cafevinilo.com.ar/jazz');
    expect(body.get('caba')).toBe('si');
    expect(body.get('autorizo')).toBe('si');
    expect(body.getAll('imagen')).toHaveLength(1);
  });

  it('sin imagen también sale', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    completar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('heading', { name: 'Recibimos tu evento' })).toBeInTheDocument();
    expect((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body instanceof FormData).toBe(true);
  });

  it('si la ruta todavía no responde (404, sin JSON) muestra un error amable y no pierde lo cargado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>no</html>', { status: 404 })));
    abrir();
    completar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No se pudo enviar');
    expect(alerta).toHaveTextContent('chehagamos@gmail.com');
    expect(screen.getByLabelText('Nombre del evento')).toHaveValue('Ciclo de jazz');
  });

  it('muestra el error que devuelve el Worker', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: false, error: 'link' }), { status: 400 })));
    abrir();
    completar();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Pegá un link público');
  });
});
