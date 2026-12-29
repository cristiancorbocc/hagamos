// La cuenta del Pasaporche en el navegador: habla con infra/pasaporche/worker.ts. La sesión va en una cookie que este
// código no puede leer, y la contraseña no se guarda acá. Si el servidor no está, el juego sigue andando sin cuenta.
import { hoyBA } from '../desafio';
import { esFecha, leerTexto } from './guardado';
import type { Lectura, Sello } from './motor';
import { esAnimal, type AnimalId, CLAVE_MIN, FOTOS_POR_LUGAR, TERMINOS } from './reglasCuenta';

const API = '/api/pasaporche/';
export const ENTRAR = `${API}entrar`;

export type Cuenta = { usuario: string; animal: AnimalId; /** Día en que se emitió el pasaporte. */ desde: string; sellos: Record<string, Sello> };
/** «caida»: este celular ya tenía cuenta y el servidor no contesta. No se muestra un pasaporte vacío ni se sella por afuera. */
export type Sesion = { tipo: 'apagada' } | { tipo: 'cargando' } | { tipo: 'caida' } | { tipo: 'afuera' } | { tipo: 'alta' } | { tipo: 'adentro'; cuenta: Cuenta };
export const APAGADA: Sesion = { tipo: 'apagada' };

/** Qué tiene prendido el servidor: entrada con mail y lugar para guardar las fotos. */
let hay = { correo: false, fotos: false };
export const servicios = () => hay;

let actual: Sesion = APAGADA;
const oyentes = new Set<() => void>();
export const leerSesion = () => actual;
export function suscribirSesion(f: () => void): () => void {
  oyentes.add(f);
  return () => oyentes.delete(f);
}
/** Solo dice que en este celular hay una cuenta abierta; no dice cuál. */
export const TUVO_CUENTA = 'hagamos:pasaporche-cuenta';
function teniaCuenta(): boolean {
  try {
    return window.localStorage.getItem(TUVO_CUENTA) === '1';
  } catch {
    return false;
  }
}
function poner(s: Sesion) {
  actual = s;
  try {
    if (s.tipo === 'adentro') window.localStorage.setItem(TUVO_CUENTA, '1');
    else if (s.tipo === 'afuera' || s.tipo === 'alta') window.localStorage.removeItem(TUVO_CUENTA);
  } catch {
    /* sin lugar donde anotarlo */
  }
  oyentes.forEach((f) => f());
}

const MENSAJES: Record<string, string> = {
  usuario: 'Ese usuario no se puede usar. Van de 3 a 20 letras sin tilde o números, y empieza con letra.',
  ocupado: 'Ese usuario ya está tomado. Probá con otro.',
  completo: 'Ya se llenaron los lugares de esta prueba.',
  acepto: 'Falta marcar la casilla.',
  entrada: 'Se cerró tu entrada. Volvé a entrar.',
  mail: 'Ese mail no parece completo. Revisalo.',
  correo: 'No pudimos mandar el mail. Probá en unos minutos o entrá con Google.',
  codigo: 'Ese código no es. Fijate en el último mail que te mandamos.',
  vencido: 'Ese código ya no sirve. Pedí uno nuevo.',
  clave: 'El mail o la contraseña no coinciden.',
  'clave-corta': `La contraseña lleva ${CLAVE_MIN} caracteres o más, que no sean todos iguales ni tu mail.`,
  espera: 'Hubo muchos intentos seguidos. Esperá un rato y probá de nuevo.',
  foto: 'No pudimos leer esa foto. Probá con otra.',
  'foto-grande': 'Esa foto pesa demasiado. Probá con otra.',
  'fotos-llenas': `Ya guardaste ${FOTOS_POR_LUGAR} fotos de este lugar.`,
  'tope-fotos': 'Llegaste al máximo de fotos de hoy. Seguí mañana.',
  lejos: 'Para sellar tenés que estar a menos de 50 metros. Probá el check-in de nuevo.',
  tope: 'Llegaste al máximo de check-ins de hoy. Seguí mañana.',
};
const SIN_RED = 'No pudimos guardar. Revisá tu conexión y probá de nuevo.';

/** Los sellos del servidor pasan por el mismo control que los guardados en el navegador. */
const limpios = (sellos: unknown) => leerTexto(JSON.stringify({ v: 1, sellos })).sellos;
const datosDe = (c: { animal?: unknown; desde?: unknown }) => ({ animal: esAnimal(c.animal) ? c.animal : ('carpincho' as const), desde: esFecha(c.desde) ? c.desde : hoyBA() });

async function pedir(ruta: string, datos: unknown = {}): Promise<Record<string, unknown>> {
  const foto = datos instanceof Blob;
  let r: Response;
  let j: Record<string, unknown>;
  try {
    r = await fetch(API + ruta, { method: 'POST', headers: { 'Content-Type': foto ? datos.type : 'application/json' }, body: foto ? datos : JSON.stringify(datos) });
    j = (await r.json()) as Record<string, unknown>;
  } catch {
    throw new Error(SIN_RED);
  }
  if (r.ok) return j;
  if (j.error === 'entrada') poner({ tipo: 'afuera' });
  throw new Error((typeof j.error === 'string' && MENSAJES[j.error]) || SIN_RED);
}

/** Pregunta quién está. Sin servidor (o sin conexión), la entrada no se muestra. */
export async function conectar(): Promise<void> {
  const tenia = teniaCuenta();
  if (tenia && actual.tipo !== 'adentro') poner({ tipo: 'cargando' });
  try {
    const r = await fetch(`${API}yo`);
    if (!r.ok) throw new Error(String(r.status));
    const j = (await r.json()) as { cuenta?: { usuario?: unknown; animal?: unknown; desde?: unknown; sellos?: unknown } | null; alta?: unknown; hay?: { correo?: unknown; fotos?: unknown } };
    hay = { correo: j.hay?.correo === true, fotos: j.hay?.fotos === true };
    if (j.cuenta && typeof j.cuenta.usuario === 'string') poner({ tipo: 'adentro', cuenta: { usuario: j.cuenta.usuario, ...datosDe(j.cuenta), sellos: limpios(j.cuenta.sellos) } });
    else poner({ tipo: j.alta === true ? 'alta' : 'afuera' });
  } catch {
    if (tenia && actual.tipo !== 'adentro') poner({ tipo: 'caida' });
  }
}

export async function crearCuenta(usuario: string, animal: AnimalId): Promise<void> {
  const u = usuario.trim().toLowerCase();
  await pedir('crear', { usuario: u, animal, mayor: true, terminos: TERMINOS });
  poner({ tipo: 'adentro', cuenta: { usuario: u, animal, desde: hoyBA(), sellos: {} } });
}
export async function cambiarAnimal(animal: AnimalId): Promise<void> {
  await pedir('animal', { animal });
  if (actual.tipo === 'adentro') poner({ tipo: 'adentro', cuenta: { ...actual.cuenta, animal } });
}

async function actualizar(ruta: string, datos: unknown): Promise<void> {
  const { sellos } = await pedir(ruta, datos);
  if (actual.tipo === 'adentro') poner({ tipo: 'adentro', cuenta: { ...actual.cuenta, sellos: limpios(sellos) } });
}
export const sellarEnCuenta = (lugar: string, l: Lectura) => actualizar('sello', { lugar, ...l });
/** Con lugar para fotos, la achica en el celular y la manda; si no, solo la cuenta. */
export async function fotoEnCuenta(lugar: string, archivo: File): Promise<void> {
  if (!hay.fotos) return actualizar('foto', { lugar });
  const { achicar } = await import('./foto');
  const { foto, recuerdo } = await achicar(archivo);
  // Viajan juntas: primero la chica, y en la dirección cuánto ocupa.
  return actualizar(`foto?lugar=${encodeURIComponent(lugar)}&recuerdo=${recuerdo.size}`, new Blob([recuerdo, foto], { type: 'image/jpeg' }));
}
export type FotoGuardada = { id: string; lugar: string };
export const rutaFoto = (id: string) => `${API}foto/${id}`;
export const rutaRecuerdo = (id: string) => `${API}foto/${id}/recuerdo`;
export async function misFotos(): Promise<FotoGuardada[]> {
  try {
    const r = await fetch(`${API}fotos`);
    const j = (await r.json()) as { fotos?: unknown };
    return r.ok && Array.isArray(j.fotos)
      ? j.fotos.filter((f): f is FotoGuardada => typeof f?.id === 'string' && /^[0-9a-f-]{36}$/.test(f.id) && typeof f.lugar === 'string')
      : [];
  } catch {
    return [];
  }
}
export const elegirRecuerdo = (id: string) => actualizar('recuerdo', { id });
export const quitarFoto = (id: string) => actualizar('quitar-foto', { id });

/** Después de cada paso, el servidor dice si ya está adentro o le falta elegir usuario. */
export async function entrarConClave(mail: string, clave: string): Promise<void> {
  await pedir('clave', { mail, clave });
  await conectar();
}
export const pedirCodigo = async (mail: string): Promise<void> => void (await pedir('mail', { mail }));
export async function usarCodigo(codigo: string, clave: string): Promise<void> {
  await pedir('codigo', { codigo: codigo.replace(/\D/g, ''), clave });
  await conectar();
}

export async function salirDeCuenta(): Promise<void> {
  await pedir('salir');
  poner({ tipo: 'afuera' });
}
export async function borrarCuenta(): Promise<void> {
  await pedir('borrar');
  poner({ tipo: 'afuera' });
}
