// La cuenta del Pasaporche en el navegador: habla con infra/pasaporche/worker.ts. La sesión va en una cookie que este
// código no puede leer. Si el servidor no está, el juego sigue andando sin cuenta.
import { leerTexto } from './guardado';
import type { Lectura, Sello } from './motor';
import { TERMINOS } from './reglasCuenta';

const API = '/api/pasaporche/';
export const ENTRAR = `${API}entrar`;

export type Cuenta = { usuario: string; sellos: Record<string, Sello> };
export type Sesion = { tipo: 'apagada' } | { tipo: 'afuera' } | { tipo: 'alta' } | { tipo: 'adentro'; cuenta: Cuenta };
export const APAGADA: Sesion = { tipo: 'apagada' };

let actual: Sesion = APAGADA;
const oyentes = new Set<() => void>();
export const leerSesion = () => actual;
export function suscribirSesion(f: () => void): () => void {
  oyentes.add(f);
  return () => oyentes.delete(f);
}
function poner(s: Sesion) {
  actual = s;
  oyentes.forEach((f) => f());
}

const MENSAJES: Record<string, string> = {
  usuario: 'Ese usuario no se puede usar. Van de 3 a 20 letras sin tilde o números, y empieza con letra.',
  ocupado: 'Ese usuario ya está tomado. Probá con otro.',
  completo: 'Ya se llenaron los lugares de esta prueba.',
  acepto: 'Falta marcar la casilla.',
  entrada: 'Se cerró tu entrada. Volvé a entrar con Google.',
  lejos: 'Para sellar tenés que estar a menos de 50 metros. Probá el check-in de nuevo.',
  tope: 'Llegaste al máximo de check-ins de hoy. Seguí mañana.',
};
const SIN_RED = 'No pudimos guardar. Revisá tu conexión y probá de nuevo.';

/** Los sellos del servidor pasan por el mismo control que los guardados en el navegador. */
const limpios = (sellos: unknown) => leerTexto(JSON.stringify({ v: 1, sellos })).sellos;

async function pedir(ruta: string, datos: unknown = {}): Promise<Record<string, unknown>> {
  let r: Response;
  let j: Record<string, unknown>;
  try {
    r = await fetch(API + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    j = (await r.json()) as Record<string, unknown>;
  } catch {
    throw new Error(SIN_RED);
  }
  if (r.ok) return j;
  if (j.error === 'entrada') poner({ tipo: 'afuera' });
  throw new Error((typeof j.error === 'string' && MENSAJES[j.error]) || SIN_RED);
}

/** Pregunta quién está. Sin servidor (o sin conexión), la entrada con Google no se muestra. */
export async function conectar(): Promise<void> {
  try {
    const r = await fetch(`${API}yo`);
    if (!r.ok) return;
    const j = (await r.json()) as { cuenta?: { usuario?: unknown; sellos?: unknown } | null; alta?: unknown };
    if (j.cuenta && typeof j.cuenta.usuario === 'string') poner({ tipo: 'adentro', cuenta: { usuario: j.cuenta.usuario, sellos: limpios(j.cuenta.sellos) } });
    else poner({ tipo: j.alta === true ? 'alta' : 'afuera' });
  } catch {
    /* sin servidor: queda apagada */
  }
}

export async function crearCuenta(usuario: string): Promise<void> {
  const u = usuario.trim().toLowerCase();
  await pedir('crear', { usuario: u, mayor: true, terminos: TERMINOS });
  poner({ tipo: 'adentro', cuenta: { usuario: u, sellos: {} } });
}

async function actualizar(ruta: string, datos: unknown): Promise<void> {
  const { sellos } = await pedir(ruta, datos);
  if (actual.tipo === 'adentro') poner({ tipo: 'adentro', cuenta: { ...actual.cuenta, sellos: limpios(sellos) } });
}
export const sellarEnCuenta = (lugar: string, l: Lectura) => actualizar('sello', { lugar, ...l });
export const fotoEnCuenta = (lugar: string) => actualizar('foto', { lugar });

export async function salirDeCuenta(): Promise<void> {
  await pedir('salir');
  poner({ tipo: 'afuera' });
}
export async function borrarCuenta(): Promise<void> {
  await pedir('borrar');
  poner({ tipo: 'afuera' });
}
