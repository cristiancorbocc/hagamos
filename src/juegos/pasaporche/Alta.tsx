import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { Animal } from './Animal';
import { HojaDatos } from './dibujos';
import type { Titular } from './motor';
import { ANIMALES, USUARIO, esAnimal, type AnimalId } from './reglasCuenta';

export type Borrador = { usuario: string; animal: AnimalId };
export type Paso = 1 | 2 | 3;

// Lo elegido tiene que sobrevivir la ida y vuelta a Google: queda en esta pestaña y se borra al emitir el pasaporte.
const BORRADOR = 'hagamos.pasaporche.alta';
export function leerBorrador(): Borrador {
  try {
    const j = JSON.parse(window.sessionStorage.getItem(BORRADOR) ?? 'null') as Partial<Borrador> | null;
    if (j && esAnimal(j.animal)) return { animal: j.animal, usuario: typeof j.usuario === 'string' && USUARIO.test(j.usuario) ? j.usuario : '' };
  } catch {
    /* se empieza de nuevo */
  }
  return { usuario: '', animal: 'carpincho' };
}
export function guardarBorrador(b: Borrador | null): void {
  try {
    if (b) window.sessionStorage.setItem(BORRADOR, JSON.stringify(b));
    else window.sessionStorage.removeItem(BORRADOR);
  } catch {
    /* sin lugar donde anotarlo: vale mientras dure la página */
  }
}

/** Seis para elegir: sirve al crear el pasaporte y para cambiar la foto después. */
export function ElegirAnimal({ valor, alElegir, disabled }: { valor: AnimalId; alElegir: (a: AnimalId) => void; disabled?: boolean }) {
  return (
    <fieldset className="pas-animales" disabled={disabled}>
      <legend className="visually-hidden">Foto del pasaporte</legend>
      {ANIMALES.map((a) => (
        <label key={a.id}>
          <input type="radio" name="animal" value={a.id} checked={valor === a.id} onChange={() => alElegir(a.id)} />
          <svg viewBox="0 0 400 410" aria-hidden="true">
            <Animal id={a.id} />
          </svg>
          <span>{a.nombre}</span>
        </label>
      ))}
    </fieldset>
  );
}

const COLAS = ['de_ley', 'suelto', 'en_patas', 'con_mate', 'de_barrio', 'sin_apuro'];
const FEMENINAS: readonly AnimalId[] = ['paloma', 'cotorra', 'tortuga'];
/** Un usuario con gracia, para quien no se le ocurre ninguno. Lleva número: casi seguro está libre. */
export function sugerir(animal: AnimalId, azar = Math.random): string {
  const cola = COLAS[Math.floor(azar() * COLAS.length)]!;
  const base = `${animal}_${cola === 'suelto' && FEMENINAS.includes(animal) ? 'suelta' : cola}`;
  return `${base.slice(0, 18).replace(/_$/, '')}${10 + Math.floor(azar() * 90)}`;
}

/** Firmar es un gesto: se mantiene apretado mientras la firma se dibuja. Con teclado o lector de pantalla, un toque alcanza. */
export function BotonFirma({ firmando, alEmpezar, alSoltar }: { firmando: boolean; alEmpezar: () => void; alSoltar: () => void }) {
  const [corto, setCorto] = useState(false);
  const dedo = useRef(false);
  const soltar = () => {
    if (!dedo.current) return;
    dedo.current = false;
    setCorto(true);
    alSoltar();
  };
  return (
    <>
      <div className="pas-botones">
        <button
          type="button"
          className={`btn btn--primary pas-firmar${firmando ? ' pas-firmar--va' : ''}`}
          onPointerDown={() => {
            dedo.current = true;
            setCorto(false);
            alEmpezar();
          }}
          onPointerUp={soltar}
          onPointerCancel={soltar}
          onPointerLeave={soltar}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => e.detail === 0 && alEmpezar()}
        >
          <span>{firmando ? 'Firmando…' : 'Mantené apretado para firmar'}</span>
        </button>
      </div>
      <p role="status" className="pas-chico">
        {corto && !firmando ? 'Casi: no sueltes hasta que termine la firma.' : ''}
      </p>
    </>
  );
}

const PASOS = ['Tu foto', 'Tu usuario', 'Tu firma'] as const;

/**
 * Sacar el pasaporte es la primera jugada (dueño, 28/12/2026: «haces el registro medio gaming»): la hoja de datos se va
 * llenando arriba mientras se elige. El último paso, la firma, lo pone la página según haya cuentas o no.
 */
export function Alta({ paso, borrador, hoy, titulo, firmando, alCambiar, alPaso, alSalir, firma }: { paso: Paso; borrador: Borrador; hoy: string; titulo: RefObject<HTMLHeadingElement | null>; firmando: boolean; alCambiar: (b: Borrador) => void; alPaso: (p: Paso) => void; alSalir: () => void; firma: ReactNode }) {
  const [mal, setMal] = useState(false);
  const titular: Titular = { ...borrador, desde: hoy };
  const usuario = borrador.usuario.trim().toLowerCase();
  return (
    <>
      <div className="pas-pasos">
        <button type="button" className="pas-atras" onClick={() => (paso === 1 ? alSalir() : alPaso((paso - 1) as Paso))}>
          <span aria-hidden="true">←</span> {paso === 1 ? 'Salir' : 'Anterior'}
        </button>
        <ol aria-label={`Paso ${paso} de 3`}>
          {PASOS.map((x, i) => (
            <li key={x} className={i < paso ? 'pas-hecho' : undefined} aria-current={i + 1 === paso ? 'step' : undefined}>
              <span className="visually-hidden">{x}</span>
            </li>
          ))}
        </ol>
      </div>
      <h1 ref={titulo} tabIndex={-1}>
        {paso === 1 ? '¿Quién sale en la foto?' : paso === 2 ? '¿Qué nombre va?' : 'Firmá y es tuyo'}
      </h1>
      <div className="pas-ficha">
        <HojaDatos titular={titular} sellos={0} licencias={0} emitido={false} firmando={firmando} />
      </div>
      {paso === 1 ? (
        <>
          <ElegirAnimal valor={borrador.animal} alElegir={(animal) => alCambiar({ ...borrador, animal })} />
          <div className="pas-fija">
            <button type="button" className="btn btn--primary" onClick={() => alPaso(2)}>
              Seguir
            </button>
          </div>
        </>
      ) : paso === 2 ? (
        <form
          className="pas-alta"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!USUARIO.test(usuario)) return setMal(true);
            alCambiar({ ...borrador, usuario });
            alPaso(3);
          }}
        >
          <label htmlFor="pas-usuario">Tu usuario</label>
          <input
            id="pas-usuario"
            value={borrador.usuario}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={mal || undefined}
            aria-describedby="pas-usuario-ayuda"
            onChange={(e) => {
              setMal(false);
              alCambiar({ ...borrador, usuario: e.target.value.toLowerCase().replace(/\s/g, '_') });
            }}
          />
          <p id="pas-usuario-ayuda" role="status" className={mal ? 'pas-mal' : 'pas-chico'}>
            {mal ? 'Así no se puede: van de 3 a 20 letras sin tilde o números, y empieza con letra.' : 'De 3 a 20 letras sin tilde o números. No uses tu nombre completo.'}
          </p>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary">
              Seguir
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setMal(false);
                alCambiar({ ...borrador, usuario: sugerir(borrador.animal) });
              }}
            >
              Tirame uno
            </button>
          </div>
        </form>
      ) : (
        firma
      )}
    </>
  );
}
