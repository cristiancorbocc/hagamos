// "Cómo es el lugar" en la ficha de cada actividad (UX-15, 22/12/2026): 534 de 871 fichas venían sin descripción y se
// juntan en pocas salas. De la obra no se inventa nada; de la sala sí hay datos verificados, y ayudan a decidir.
// Primero lo escrito para la sala (content/agenda/salas-fichas.json, cada texto con la fuente que se abrió) y, si no,
// la frase de su ficha en Lugares. Se carga aparte con la ficha: no suma peso a la primera visita.
import SALAS from '../../content/agenda/salas-fichas.json';
import { fichaDeSala } from '../photos/eventPhoto';
import { PLACES, placePath } from '../places/places';
import { normalize } from './importer';

export interface FichaSala {
  nombre: string;
  texto: string;
  fuente: string;
  verificado: string;
}
export const SALAS_FICHAS: readonly FichaSala[] = SALAS;

export interface ComoEsElLugar {
  texto: string;
  /** Página de la que sale el texto (solo salas sin ficha propia). */
  fuente?: string;
  /** Ficha del lugar en el sitio. */
  ficha?: { to: string; nombre: string };
}

const clave = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, ' ').trim();
const POR_NOMBRE = new Map(SALAS_FICHAS.map((s) => [clave(s.nombre), s]));

/** La sala por su nombre completo o por lo que está antes de " - ", " — ", " · ", "(", "/" o ",": nunca por parecido. */
export function salaDe(venue: string): FichaSala | undefined {
  const corto = venue.split(/\s+[-—·/|]\s+|\s*[(,]/)[0]!;
  return POR_NOMBRE.get(clave(venue)) ?? POR_NOMBRE.get(clave(corto));
}

export function comoEsElLugar(venue: string): ComoEsElLugar | null {
  if (!venue) return null;
  const lugar = PLACES.find((p) => p.id === fichaDeSala(venue));
  const ficha = lugar ? { to: placePath(lugar.id), nombre: lugar.name } : undefined;
  const sala = salaDe(venue);
  if (sala) return { texto: sala.texto, fuente: sala.fuente, ...(ficha ? { ficha } : {}) };
  return lugar && ficha ? { texto: lugar.why, ficha } : null;
}
