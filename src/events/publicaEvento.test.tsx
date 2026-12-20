// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicaEvento } from '../components/PublicaEvento';
import { RouterProvider } from '../router';
import { DESTACAR_EVENTO_ACTIVO, fechaLarga, largoDescripcion, pareceLinkPublico } from './publicaEvento';

// "Publicá tu evento gratis" (dueño, 17/12/2026): tres pasos, descripción larga, de 3 a 6 fotos y convocatoria.
// Las fotos se achican con canvas (no hay en jsdom): en el test, cada archivo da una foto lista.
const achicar = async (f: File) => ({ blob: new Blob([f.name], { type: 'image/jpeg' }), vista: `data:image/jpeg;base64,${btoa(f.name)}` });
const DESCRIPCION = 'Ciclo de jazz en vivo con el cuarteto de la casa y una invitada distinta cada sábado. '.repeat(5);
const FUTURA = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);

function abrir(activo = true) {
  render(
    <RouterProvider initialPath="/publica-tu-evento">
      <PublicaEvento activo={activo} achicar={achicar} />
    </RouterProvider>,
  );
}
const poner = (etiqueta: string | RegExp, valor: string) => fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
const seguir = () => fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));

function paso1() {
  poner('Nombre del evento', 'Ciclo de jazz');
  fireEvent.click(screen.getByRole('radio', { name: 'Recital' }));
  poner('Fecha', FUTURA);
  poner('Hora de inicio', '21:00');
  poner('Sala o lugar', 'Café Vinilo');
  poner('Dirección', 'Gorriti 3780');
  poner('Barrio', 'Palermo');
  fireEvent.click(screen.getByRole('radio', { name: 'Entre 100 y 300 personas' }));
  fireEvent.click(screen.getByRole('radio', { name: 'Con entrada' }));
  poner('Link público del evento', 'https://www.cafevinilo.com.ar/jazz');
}
async function paso2(cantidad = 3) {
  poner('Contanos el evento', DESCRIPCION);
  await act(async () => {
    const archivos = Array.from({ length: cantidad }, (_, i) => new File([`x${i}`], `foto${i}.jpg`, { type: 'image/jpeg' }));
    fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: archivos } });
  });
  await waitFor(() => expect(screen.getAllByRole('img', { name: /Foto \d del evento/ })).toHaveLength(cantidad));
}
function paso3() {
  poner('Tu nombre', 'Ana Pérez');
  poner('Tu relación con el evento', 'sala');
  poner('Tu mail', 'hola@cafevinilo.com.ar');
  fireEvent.click(screen.getByRole('checkbox', { name: /Organizo este evento/ }));
}
async function hastaElFinal() {
  paso1();
  seguir();
  await screen.findByRole('heading', { name: /Contalo y mostralo/ });
  await paso2();
  seguir();
  await screen.findByRole('heading', { name: /Vos y el envío/ });
  paso3();
}

afterEach(() => vi.unstubAllGlobals());

describe('Publicá tu evento gratis (dueño, 17/12/2026)', () => {
  it('ayudas: link, largo de la descripción y fecha larga', () => {
    expect(pareceLinkPublico('instagram.com/sala')).toBe(true);
    expect(pareceLinkPublico('javascript:alert(1)')).toBe(false);
    expect(largoDescripcion('  hola   mundo  ')).toBe(10);
    expect(fechaLarga('2026-12-20')).toMatch(/domingo.*20.*diciembre/);
  });

  it('apagado: solo ofrece escribir por mail', () => {
    abrir(false);
    expect(screen.getByText('chehagamos@gmail.com')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enviar|Seguir/ })).toBeNull();
  });

  it('paso 1 vacío: marca los errores, enfoca el primero y no avanza', async () => {
    abrir();
    expect(screen.getByRole('heading', { name: /Paso 1 de 3: El evento/ })).toBeInTheDocument();
    seguir();
    expect(await screen.findByText('Escribí el nombre del evento.')).toBeInTheDocument();
    expect(screen.getByText('Contanos cuánta gente esperás.')).toBeInTheDocument();
    expect(screen.getByText(/Pegá un link público/)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre del evento')).toHaveFocus();
    expect(screen.queryByRole('heading', { name: /Contalo y mostralo/ })).toBeNull();
  });

  it('no deja seguir con menos de 3 fotos ni con una descripción corta', async () => {
    abrir();
    paso1();
    seguir();
    await screen.findByRole('heading', { name: /Contalo y mostralo/ });
    poner('Contanos el evento', 'Un recital muy lindo.');
    await act(async () => {
      fireEvent.change(document.querySelector('input[type="file"]')!, { target: { files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] } });
    });
    seguir();
    expect(await screen.findByText(/al menos 300 caracteres/)).toBeInTheDocument();
    expect(screen.getByText('Subí entre 3 y 6 fotos del evento.')).toBeInTheDocument();
    expect(screen.getByText('Faltan 2 fotos como mínimo.')).toBeInTheDocument();
  });

  it('volver no pierde lo cargado', async () => {
    abrir();
    paso1();
    seguir();
    await screen.findByRole('heading', { name: /Contalo y mostralo/ });
    fireEvent.click(screen.getByRole('button', { name: 'Volver' }));
    expect(await screen.findByLabelText('Nombre del evento')).toHaveValue('Ciclo de jazz');
  });

  it('completo: muestra la vista previa, manda las fotos a /api/evento y confirma', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    await hastaElFinal();
    // La tarjeta va al costado (compu) y en el paso 3 (celular): el CSS muestra una sola.
    expect(screen.getAllByText('Así lo vería la gente').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { level: 3, name: 'Ciclo de jazz' }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('heading', { name: /Recibimos “Ciclo de jazz”/ })).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/evento');
    const body = init.body as FormData;
    expect(body.get('nombre')).toBe('Ciclo de jazz');
    expect(body.get('tipo')).toBe('Recital');
    expect(body.get('convocatoria')).toBe('100-300');
    expect(body.get('barrio')).toBe('Palermo');
    expect(body.get('caba')).toBe('si');
    expect(body.get('autorizo')).toBe('si');
    expect(String(body.get('descripcion')).length).toBeGreaterThan(300);
    expect(body.getAll('fotos')).toHaveLength(3);
  });

  // Apagado hasta 100 visitas por día (dueño, 20/12/2026): cuando DESTACAR_EVENTO_ACTIVO sea true, corre el caso de abajo.
  it.skipIf(!DESTACAR_EVENTO_ACTIVO)('"Quiero destacarlo": opcional, explica que es pago sin montos y manda el campo', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    await hastaElFinal();
    expect(screen.getByText(/Te mandamos el precio y el link de pago por mail/)).toBeInTheDocument();
    expect(screen.getByText(/Solo se destaca después de verificar el evento y confirmar el pago/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/\$\s?\d|USD/);
    const check = screen.getByRole('checkbox', { name: /Quiero destacarlo/ });
    expect(check).not.toBeChecked();
    fireEvent.click(check);
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('heading', { name: /Recibimos/ })).toBeInTheDocument();
    expect(screen.getByText(/Pediste destacarlo/)).toBeInTheDocument();
    expect(((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as FormData).get('destacar')).toBe('si');
  });

  it.skipIf(DESTACAR_EVENTO_ACTIVO)('con la llave apagada no se ofrece destacar ni se dice que es pago', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 })));
    abrir();
    await hastaElFinal();
    expect(screen.queryByRole('checkbox', { name: /Quiero destacarlo/ })).toBeNull();
    expect(document.body.textContent).not.toMatch(/es pago|link de pago/);
  });

  it('sin tildar destacar manda "no"', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    abrir();
    await hastaElFinal();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    await screen.findByRole('heading', { name: /Recibimos/ });
    expect(((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as FormData).get('destacar')).toBe('no');
    expect(screen.queryByText(/Pediste destacarlo/)).toBeNull();
  });

  it('si la ruta no responde muestra un error amable y no pierde lo cargado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>no</html>', { status: 404 })));
    abrir();
    await hastaElFinal();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No se pudo enviar');
    expect(alerta).toHaveTextContent('chehagamos@gmail.com');
    expect(screen.getByLabelText('Tu mail')).toHaveValue('hola@cafevinilo.com.ar');
  });

  it('muestra el error que devuelve el Worker', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ ok: false, error: 'fotos' }), { status: 400 })));
    abrir();
    await hastaElFinal();
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mi evento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Subí entre 3 y 6 fotos');
  });
});
