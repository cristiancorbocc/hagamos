// Barrido de ticketeras y salas del curador de la agenda (29/12/2026). El 25, 27, 28 y 29/12 la corrida de las 01:00
// anotó "casi ninguna fuente abrió" después de probar 6 u 8 páginas, dos de ellas en direcciones que no están en el
// catálogo (cck.gob.ar, bsas.gob.ar), y no hizo el barrido. Acá viven las decisiones, sin red, para poder probarlas:
// qué fuentes se leen, qué le pasó a cada una y si el barrido del día está hecho.
import { AMARILLO, VERDE } from './orquestador.mjs';

export const ARCHIVO = 'content/curaduria/barrido.json';

/** Resultado de cada fuente, en palabras que el curador copia tal cual a la bitácora. */
export const ESTADOS = {
  abrio: 'abrió',
  rechaza: 'rechaza robots',
  'no-existe': 'la dirección no existe',
  caida: 'no respondió',
  vacia: 'vino vacía',
};

/** Ticketeras y salas del catálogo que lee el curador: las que andan y que ningún robot importa ya. */
export const fuentesDelBarrido = (fuentes) =>
  fuentes.filter((f) => ['ticketeras', 'salas'].includes(f.vertical) && f.estado === 'ok' && f.acceso === 'libre' && !f.importador);

const MURO = /request is being verified|verif(?:y|ying) (?:that )?you are (?:a )?human|just a moment|checking your browser|incapsula incident|(?:complet|resolv|solve)\S* (?:the |el |un )?captcha|attention required/i;

/** Un muro anti-robot es una página corta que pide verificar que sos una persona; una cartelera larga no lo es. */
export const esMuro = (texto) => String(texto ?? '').length < 1_500 && MURO.test(String(texto ?? ''));

/** Con menos que esto no hay cartelera: es el esqueleto de una página armada con JavaScript (prueba del 29/12: Picadero, 94). */
export const MIN_TEXTO = 400;

/** Qué pasó con una lectura: { estado, motivo }. `status` HTTP (0 si no hubo respuesta), `error` de red y texto útil. */
export function clasificar({ status = 0, error = '', texto = '' } = {}) {
  const e = String(error);
  if (/robots\.txt/i.test(e)) return { estado: 'rechaza', motivo: 'robots.txt' };
  if (/ENOTFOUND|no resuelve/i.test(e)) return { estado: 'no-existe', motivo: 'el dominio no resuelve' };
  if ([401, 403, 429].includes(status)) return { estado: 'rechaza', motivo: `respondió ${status}` };
  if (status === 404 || status === 410) return { estado: 'no-existe', motivo: `respondió ${status}` };
  if (status >= 500) return { estado: 'caida', motivo: `respondió ${status}` };
  if (esMuro(texto)) return { estado: 'rechaza', motivo: 'pide verificar que no sos un robot' };
  if (texto.length >= MIN_TEXTO) return { estado: 'abrio', motivo: '' };
  if (status) return { estado: 'vacia', motivo: texto ? `solo ${texto.length} caracteres` : 'sin texto' };
  return { estado: 'caida', motivo: e.slice(0, 80) || 'sin respuesta' };
}

/** Resumen para la bitácora y la consola. `redAnda`: con una sola página abierta, el entorno TIENE internet. */
export function resumenBarrido(filas) {
  const de = (estado) => filas.filter((f) => f.estado === estado);
  const abrieron = de('abrio').length;
  const partes = Object.entries(ESTADOS)
    .filter(([k]) => k !== 'abrio' && de(k).length)
    .map(([k, texto]) => `${texto}: ${de(k).map((f) => f.id).join(', ')}`);
  return {
    abrieron,
    total: filas.length,
    redAnda: abrieron > 0,
    linea: `barrido: ${abrieron} de ${filas.length} abrieron${partes.length ? ` · ${partes.join(' · ')}` : ''}`,
  };
}

/** Semáforo del parte: el barrido es de todos los días. Sin archivo todavía no opina. */
export function estadoBarrido(barrido, hoy) {
  if (!barrido?.fecha) return { estado: VERDE, nota: '' };
  const dias = Math.round((Date.parse(`${hoy}T12:00:00Z`) - Date.parse(`${barrido.fecha}T12:00:00Z`)) / 86_400_000);
  if (dias >= 1) return { estado: AMARILLO, nota: `el curador no hace el barrido de ticketeras y salas desde el ${barrido.fecha.slice(8, 10)}/${barrido.fecha.slice(5, 7)}: despachalo` };
  if (barrido.total > 0 && barrido.abrieron / barrido.total < 0.5) return { estado: AMARILLO, nota: `barrido de hoy: solo ${barrido.abrieron} de ${barrido.total} fuentes abrieron` };
  return { estado: VERDE, nota: `barrido de hoy: ${barrido.abrieron} de ${barrido.total} fuentes abrieron` };
}
