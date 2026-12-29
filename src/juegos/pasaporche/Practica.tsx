import { useState, type RefObject } from 'react';
import { LicenciaBarrio, Mira, SelloSuelto, Tramos } from './dibujos';
import type { Lugar } from './lugares';
import { sumarDias, type Titular } from './motor';

/** Lugar de mentira para aprender jugando: nunca entra en el Pasaporche ni en la lista. */
const PRACTICA: Lugar = {
  id: 'practica', barrio: 'palermo', nombre: 'Práctica', tanda: 1, forma: 'circulo', contorno: [],
  piezas: ['M90 122V48L100 26L110 48V122Z', 'M74 122V110H126V122Z'],
  linea: 'M44 122H156M56 62v10M51 67h10M142 52v10M137 57h10M97 60h6',
};
export type PasoPractica = 0 | 1 | 2;

// Corto a propósito (dueño, 29/12/2026: «hacés 1, 2 y 3, estás participando»). El dorado se explica recién con el primer sello de verdad.
const TEXTOS = [
  ['1. Acercate al lugar', 'El punto naranja sos vos. Tocá el mapa.', 'Hacer check-in'],
  ['2. ¡Ganaste el sello!', 'Un lugar, un sello.', 'Seguir'],
  ['3. Ganá la licencia', 'Con los 10 sellos de un barrio, su licencia es tuya.', 'Abrir mi Pasaporche'],
] as const;

/** Cómo se juega, haciéndolo (dueño, 28/12/2026: «usamos todo lo que es gaming… mientras le explicamos cómo funciona»). */
export function Practica({ paso, titular, hoy, titulo, alPaso, alTerminar }: { paso: PasoPractica; titular: Titular; hoy: string; titulo: RefObject<HTMLHeadingElement | null>; alPaso: (p: PasoPractica) => void; alTerminar: () => void }) {
  const [h1, texto, boton] = TEXTOS[paso];
  const [cerca, setCerca] = useState(false);
  const falta = paso === 0 && !cerca;
  return (
    <>
      <div className="pas-pasos">
        <span className="pas-chico">Práctica</span>
        <button type="button" className="pas-atras" onClick={alTerminar}>
          Saltar
        </button>
      </div>
      <h1 ref={titulo} tabIndex={-1}>
        {h1}
      </h1>
      <p role="status">{paso === 0 && cerca ? '¡Llegaste! Hacé check-in.' : texto}</p>
      <div className="pas-escena" key={paso}>
        {paso === 0 ? (
          <button type="button" className={`pas-caminar${cerca ? ' pas-caminar--cerca' : ''}`} aria-label="Acercarme al lugar" onClick={() => setCerca(true)}>
            <Mira lugar={PRACTICA} adentro={cerca} />
          </button>
        ) : paso === 2 ? (
          <div className="pas-golpe">
            <LicenciaBarrio barrio="Palermo" licencia={{ clase: 'A', sellos: 10, desde: hoy, vence: sumarDias(hoy, 90), vigente: true, dorada: false }} titular={titular} hechos={10} total={10} />
          </div>
        ) : (
          <div className="pas-golpe">
            <SelloSuelto lugar={PRACTICA} sello={{ fecha: hoy, fotos: 0 }} />
          </div>
        )}
      </div>
      <Tramos hechos={[0, 1, 10][paso]!} total={10} nuevo={paso === 1 ? true : paso === 2 ? 'todos' : false} />
      <div className="pas-botones">
        <button type="button" className="btn btn--primary" disabled={falta} onClick={() => (paso === 2 ? alTerminar() : (navigator.vibrate?.(60), alPaso((paso + 1) as PasoPractica)))}>
          {boton}
        </button>
      </div>
      {paso === 2 ? <p className="pas-chico pas-centro">Era una práctica: tu Pasaporche arranca en blanco.</p> : null}
    </>
  );
}
