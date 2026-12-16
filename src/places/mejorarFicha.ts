import { CONTACT_EMAIL, SITE_URL } from '../config/site';
import { placePath } from './paths';

/**
 * "¿Es tu lugar? Mejorar mi ficha" (dueño, 15 y 16/12/2026): en cada ficha de comer y beber, un formulario propio
 * (nombre, apellido, mail del lugar, datos a corregir, 3 a 5 fotos y permiso) que se manda sin salir del sitio al
 * Worker infra/fichas, que lo reenvía con las fotos a chehagamos@gmail.com. Los cuatro botones de mail (Gmail, Outlook,
 * programa de mail, copiar) se descartaron el 16/12: «muy de junior» y Gmail daba error.
 * Identidad (dueño, 16/12): nada se publica con el formulario. La tarea de las 9:07 chequea que el mail sea del dominio
 * del lugar o esté publicado en su web o redes, le escribe a ESA casilla pidiendo "Confirmo" y solo con esa respuesta
 * publica: quien copia el mail de la web no puede leer esa casilla. Nunca pedimos precios ni horarios.
 */
export const PARA_LUGARES_PATH = '/para-lugares';
export const FICHA_API = '/api/ficha';

/**
 * El formulario se prende cuando el Worker está en el aire (Email Routing activado por el dueño, infra/fichas/README.md).
 * Apagado, la caja ofrece escribir por mail.
 */
export const FORMULARIO_FICHA_ACTIVO = false;

export const MIN_FOTOS = 3;
export const MAX_FOTOS = 5;

/** Lo que se le avisa a quien escribe, en la ficha y en /para-lugares. */
export const AVISO_VALIDACION =
  'Para cuidar tu ficha, le escribimos al mail del lugar (el que figura en su web o en sus redes, o uno con su dominio) para que confirmes que sos vos. Cuando respondas, actualizamos la ficha dentro de las 48 horas y te avisamos.';

export const PERMISO_FICHA =
  'Soy del lugar y autorizo a Che, hagamos a publicar estas fotos y estos datos en la ficha del lugar, en las páginas de la guía y en sus canales de comunicación, como las redes sociales. Las fotos son nuestras o tenemos permiso de quien las sacó.';

export function asuntoMejorarFicha(nombre: string): string {
  return `Mejorar ficha: ${nombre}`;
}

/** Mail armado para quien prefiere escribir (o si el formulario falla). */
export function cuerpoMejorarFicha(lugar: { id: string; name: string }): string {
  return [
    'Hola, equipo de Che, hagamos:',
    '',
    `Quiero mejorar la ficha de ${lugar.name} en la guía:`,
    `${SITE_URL}${placePath(lugar.id)}`,
    '',
    'Nombre: ',
    'Apellido: ',
    '',
    'Datos a corregir o sumar (dirección, web, Instagram, qué hace distinto al lugar):',
    '',
    '',
    'Adjunto entre 3 y 5 fotos del lugar (fachada, salón, platos o tragos).',
    '',
    PERMISO_FICHA,
  ].join('\r\n');
}

/** mailto: con asunto y cuerpo codificados (el nombre del lugar nunca rompe el link). */
export function mejorarFichaMailto(lugar: { id: string; name: string }): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(asuntoMejorarFicha(lugar.name))}&body=${encodeURIComponent(cuerpoMejorarFicha(lugar))}`;
}

/** Mensaje para cada código de error del Worker (infra/fichas/pedido.mjs). */
export const ERRORES_FICHA: Readonly<Record<string, string>> = {
  nombre: 'Completá tu nombre y tu apellido.',
  email: 'Revisá el mail: tiene que ser una dirección completa, como hola@tulugar.com.ar.',
  permiso: 'Marcá la casilla del permiso para que podamos publicar las fotos.',
  fotos: `Sumá entre ${MIN_FOTOS} y ${MAX_FOTOS} fotos.`,
  foto: 'Alguna foto no se pudo leer o es muy pesada. Probá con otra en JPG o PNG.',
  ficha: 'No encontramos esta ficha. Recargá la página y probá de nuevo.',
};
export const ERROR_GENERICO = 'No se pudo enviar. Probá de nuevo en un rato.';

/** Formato válido de mail (el Worker vuelve a validarlo). */
export const pareceEmail = (s: string) => /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(s.trim());
