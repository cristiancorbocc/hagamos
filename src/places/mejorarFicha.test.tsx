// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MejorarFicha } from '../components/MejorarFicha';
import { RouterProvider } from '../router';
import { PLACES } from './places';
import { esGastronomia } from './gastronomia';
import { cuerpoMejorarFicha, mejorarFichaMailto } from './mejorarFicha';

// Las fotos se achican con canvas (no hay en jsdom): en el test, cada archivo da una foto lista.
const achicar = async (f: File) => ({ blob: new Blob([f.name], { type: 'image/jpeg' }), vista: `data:image/jpeg;base64,${btoa(f.name)}` });

const lugar = PLACES.find(esGastronomia)!;
const archivo = (n: number) => new File(['x'], `foto${n}.jpg`, { type: 'image/jpeg' });

function abrir() {
  render(
    <RouterProvider initialPath="/">
      <MejorarFicha lugar={lugar} activo achicar={achicar} />
    </RouterProvider>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Mejorar mi ficha' }));
}

afterEach(() => vi.unstubAllGlobals());

describe('¿Es tu lugar? Mejorar mi ficha (dueño, 15 y 16/12/2026)', () => {
  it('el mail armado (si el formulario no está) trae el link de la ficha y el permiso, sin precios ni horarios', () => {
    const cuerpo = cuerpoMejorarFicha(lugar);
    expect(cuerpo).toContain(`https://www.chehagamos.com/lugares/${lugar.id}`);
    expect(cuerpo).toContain('autorizo a Che, hagamos');
    expect(cuerpo).not.toMatch(/precio|horario/i);
    const asunto = new URL(mejorarFichaMailto({ id: 'x', name: 'Bar & Café #1' })).searchParams.get('subject');
    expect(asunto).toBe('Mejorar ficha: Bar & Café #1');
  });

  it('apagado: una sola forma de escribir, sin Gmail ni Outlook', () => {
    render(
      <RouterProvider initialPath="/">
        <MejorarFicha lugar={lugar} activo={false} />
      </RouterProvider>,
    );
    expect(screen.getByRole('link', { name: 'Escribir el mail' })).toHaveAttribute('href', expect.stringMatching(/^mailto:chehagamos@gmail\.com\?/));
    expect(screen.queryByText(/Gmail|Outlook/)).toBeNull();
  });

  it('un solo botón abre el formulario; vacío, marca cada error y no manda nada', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByText('Completá tu nombre.')).toBeInTheDocument();
    expect(screen.getByText('Completá tu apellido.')).toBeInTheDocument();
    expect(screen.getByText(/Sumá al menos 3 fotos/)).toBeInTheDocument();
    expect(screen.getByText(/Marcá la casilla del permiso/)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveFocus();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('completo: manda ficha, datos y 3 fotos a /api/ficha y confirma en la misma ficha', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText('Mail del lugar'), { target: { value: 'hola@lugar.com.ar' } });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    await act(async () => {
      fireEvent.change(input, { target: { files: [archivo(1), archivo(2), archivo(3)] } });
    });
    expect(await screen.findAllByRole('img', { name: /^Foto \d$/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByRole('heading', { name: 'Recibimos tus 3 fotos' })).toBeInTheDocument();
    expect(screen.getByText('hola@lugar.com.ar')).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/ficha');
    const body = init.body as FormData;
    expect(body.get('id')).toBe(lugar.id);
    expect(body.get('autorizo')).toBe('si');
    expect(body.getAll('fotos')).toHaveLength(3);
  });

  it('si el envío falla, lo dice y deja reintentar sin perder lo cargado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: false, error: 'envio' }), { status: 502 })));
    abrir();
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText('Mail del lugar'), { target: { value: 'hola@lugar.com.ar' } });
    await act(async () => {
      fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [archivo(1), archivo(2), archivo(3)] } });
    });
    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(3));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo enviar');
    expect(screen.getByLabelText('Nombre')).toHaveValue('Ana');
    expect(screen.getAllByRole('img')).toHaveLength(3);
  });
});
