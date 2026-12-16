import { CONTACT_EMAIL, SITE_URL } from '../config/site';
import { placePath } from './paths';

/**
 * "¿Es tu lugar? Mejorá tu ficha gratis" (dueño, 15/12/2026): en cada ficha de comer y beber, un botón que abre un
 * mail ya armado a chehagamos@gmail.com con el link de la ficha, nombre, apellido y email de quien escribe, los datos a
 * corregir, 3 a 5 fotos adjuntas y el permiso. Sin formularios ni servidor: lo procesa la tarea diaria de las 9:07.
 * Validación (dueño): solo si el mail de quien escribe está publicado en la web o las redes del lugar, o es de su
 * dominio (@marcadellocal). Nunca pedimos precios ni horarios.
 */
export const PARA_LUGARES_PATH = '/para-lugares';

/** Lo que se le avisa a quien escribe, en la ficha, en el mail y en /para-lugares. */
export const AVISO_VALIDACION =
  'Si el mail desde donde escribís está publicado en la web o en las redes del lugar, o termina con el dominio del lugar (@marcadellocal), lo validamos dentro de las 48 horas: actualizamos la ficha y te mandamos un mail de confirmación con la ficha publicada.';

export const PERMISO_FICHA =
  'Autorizo a Che, hagamos a publicar estas fotos y estos datos en la ficha del lugar, en las páginas de la guía y en sus canales de comunicación, como las redes sociales. Soy parte del lugar y las fotos son nuestras o tenemos permiso de quien las sacó.';

export function asuntoMejorarFicha(nombre: string): string {
  return `Mejorar ficha: ${nombre}`;
}

export function cuerpoMejorarFicha(lugar: { id: string; name: string }): string {
  return [
    'Hola, equipo de Che, hagamos:',
    '',
    `Quiero mejorar la ficha de ${lugar.name} en la guía:`,
    `${SITE_URL}${placePath(lugar.id)}`,
    '',
    'MIS DATOS',
    'Nombre: ',
    'Apellido: ',
    'Email: ',
    '',
    'DATOS A CORREGIR O SUMAR (dirección, web, Instagram, qué hace distinto al lugar):',
    '',
    '',
    'FOTOS: adjunto entre 3 y 5 fotos del lugar (fachada, salón, platos o tragos), horizontales y sin texto encima.',
    '',
    PERMISO_FICHA,
    '',
    `Importante: ${AVISO_VALIDACION}`,
  ].join('\r\n');
}

/** mailto: con asunto y cuerpo codificados (el nombre del lugar nunca rompe el link). */
export function mejorarFichaMailto(lugar: { id: string; name: string }): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(asuntoMejorarFicha(lugar.name))}&body=${encodeURIComponent(cuerpoMejorarFicha(lugar))}`;
}

/**
 * Sin programa de mail en la compu, el mailto no abre nada (dueño, 15/12/2026: Windows pregunta con qué abrirlo y con
 * Chrome queda vacío). Por eso también se ofrece escribir desde Gmail u Outlook en la web, con todo ya cargado.
 */
export function mejorarFichaGmail(lugar: { id: string; name: string }): string {
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(asuntoMejorarFicha(lugar.name))}&body=${encodeURIComponent(cuerpoMejorarFicha(lugar))}`;
}

export function mejorarFichaOutlook(lugar: { id: string; name: string }): string {
  return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(CONTACT_EMAIL)}&subject=${encodeURIComponent(asuntoMejorarFicha(lugar.name))}&body=${encodeURIComponent(cuerpoMejorarFicha(lugar))}`;
}
