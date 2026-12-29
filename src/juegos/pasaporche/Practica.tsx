import { useState, type RefObject } from 'react';
import { LicenciaBarrio, Mira, SelloSuelto, Tramos } from './dibujos';
import type { Lugar } from './lugares';
import { sumarDias, type Titular } from './motor';

/** Lugar de mentira para aprender jugando: nunca entra en el pasaporte ni en la lista. */
const PRACTICA: Lugar = {
  id: 'practica', barrio: 'palermo', nombre: 'Práctica', tanda: 1, forma: 'circulo', contorno: [],
  piezas: ['M90 122V48L100 26L110 48V122Z', 'M74 122V110H126V122Z'],
  linea: 'M44 122H156M56 62v10M51 67h10M142 52v10M137 57h10M97 60h6',
};
export type PasoPractica = 0 | 1 | 2 | 3;

const TEXTOS = [
  ['Practicá un sello', 'El punto naranja sos vos. Tocá el mapa para acercarte al lugar.', 'Hacer check-in'],
  ['¡Sellado!', 'Un lugar, un sello. Por ir, el sello es plateado. Si además le sacás 2 fotos al lugar, ese mismo sello se vuelve dorado.', 'Probar con 2 fotos'],
  ['¡Tu sello es dorado!', 'Cada barrio es una hoja con 10 lugares gratis. Empezás por el que quieras y podés ir por varios a la vez.', '¿Y si junto los 10?'],
  ['Y ganás la licencia', 'Con los 10 sellos de un barrio, su licencia queda a tu nombre. Podés juntar una de cada uno.', 'Ahora en serio: abrir mi pasaporte'],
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
      <p role="status">{paso === 0 && cerca ? 'Listo: a menos de 50 metros ya podés hacer check-in.' : texto}</p>
      <div className="pas-escena" key={paso}>
        {paso === 0 ? (
          <button type="button" className={`pas-caminar${cerca ? ' pas-caminar--cerca' : ''}`} aria-label="Acercarme al lugar" onClick={() => setCerca(true)}>
            <Mira lugar={PRACTICA} adentro={cerca} />
          </button>
        ) : paso === 3 ? (
          <div className="pas-golpe">
            <LicenciaBarrio barrio="Palermo" licencia={{ clase: 'A', sellos: 10, desde: hoy, vence: sumarDias(hoy, 90), vigente: true, dorada: true }} titular={titular} hechos={10} total={10} />
          </div>
        ) : (
          <div className="pas-golpe">
            <SelloSuelto lugar={PRACTICA} sello={{ fecha: hoy, fotos: paso === 2 ? 2 : 0 }} />
          </div>
        )}
      </div>
      <Tramos hechos={[0, 1, 1, 10][paso]!} total={10} nuevo={paso === 1 ? true : paso === 3 ? 'todos' : false} />
      <div className="pas-botones">
        <button type="button" className="btn btn--primary" disabled={falta} onClick={() => (paso === 3 ? alTerminar() : (navigator.vibrate?.(60), alPaso((paso + 1) as PasoPractica)))}>
          {boton}
        </button>
      </div>
      {paso === 3 ? <p className="pas-chico">Esto fue una práctica: tu pasaporte sigue en blanco, listo para el primer sello de verdad.</p> : null}
    </>
  );
}
