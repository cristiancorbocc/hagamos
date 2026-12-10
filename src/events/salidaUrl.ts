// La dirección de Armá tu salida con un público ya elegido (?con=amigos). Vive aparte de salida.ts, que trae los
// lugares y la agenda: así la portada arma el link sin sumar la salida entera al JS de la primera visita (PRO-01).
import type { Audience } from '../domain/types';

/** Público ↔ valor de ?con= (lo leen salidaFromQuery y salidaQuery en salida.ts). */
export const WHO_SLUG: Record<Audience, string> = { couple: 'pareja', friends: 'amigos', group: 'grupo', family: 'chicos' };

/** Armá tu salida para ese público. En pareja es lo de por defecto: va sin ?con=, igual que salidaQuery. */
export const salidaConPath = (who: Audience): string => (who === 'couple' ? '/arma-tu-salida' : `/arma-tu-salida?con=${WHO_SLUG[who]}`);
