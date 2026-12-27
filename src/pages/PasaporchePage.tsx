import './PasaporchePage.css';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { hoyBA } from '../juegos/desafio';
import { FiltroTinta, LicenciaPalermo, Mira, Pagina, SelloSuelto } from '../juegos/pasaporche/dibujos';
import { guardar, leer, suscribir } from '../juegos/pasaporche/guardado';
import { LUGARES, lugar as buscar, type Lugar } from '../juegos/pasaporche/lugares';
import {
  ESTADO_VACIO,
  RADIO_METROS,
  anotar,
  esDorado,
  fechaCorta,
  informe,
  sellar,
  sumarDias,
  sumarFoto,
  textoDistancia,
  ubicar,
  vista as armarVista,
  type Lectura,
  type Resultado,
} from '../juegos/pasaporche/motor';

type Pantalla =
  | { tipo: 'pasaporte' }
  | { tipo: 'buscando' }
  | { tipo: 'error'; texto: string }
  | { tipo: 'resultado'; r: Resultado; precision: number }
  | { tipo: 'lugar'; id: string }
  | { tipo: 'sello'; id: string; nuevo: boolean };

const ESPERA_MS = 10_000;
const PRECISION_BUENA = 20;

/** Escucha el GPS hasta 10 segundos y se queda con la lectura más precisa: la primera suele venir de las antenas. */
function leerUbicacion(): { promesa: Promise<Lectura>; cancelar: () => void } {
  let cancelar = () => {};
  const promesa = new Promise<Lectura>((ok, mal) => {
    if (!('geolocation' in navigator)) return mal(new Error('Este navegador no comparte la ubicación. Probá con Chrome o Safari.'));
    let mejor: Lectura | null = null;
    let id = 0;
    let reloj = 0;
    const cerrar = () => {
      navigator.geolocation.clearWatch(id);
      window.clearTimeout(reloj);
    };
    const terminar = () => {
      cerrar();
      if (mejor) ok(mejor);
      else mal(new Error('No pudimos ver dónde estás. Salí a un lugar abierto y probá de nuevo.'));
    };
    cancelar = cerrar;
    reloj = window.setTimeout(terminar, ESPERA_MS);
    id = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (!mejor || coords.accuracy < mejor.precision) mejor = { lat: coords.latitude, lng: coords.longitude, precision: coords.accuracy };
        if (mejor.precision <= PRECISION_BUENA) terminar();
      },
      (e) => {
        if (e.code !== e.PERMISSION_DENIED) return; // sin señal todavía: se espera hasta el final
        cerrar();
        mal(new Error('Falta el permiso de ubicación. Activalo para este sitio en el navegador y probá de nuevo.'));
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: ESPERA_MS },
    );
  });
  return { promesa, cancelar: () => cancelar() };
}

const ahora = () => new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');

const comoLlegar = (l: Lugar) => `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${l.contorno[0]![0]},${l.contorno[0]![1]}`;

const sinCambios = () => () => {};
/** Los atajos de prueba (sellar sin ir, adelantar días) solo se ven con ?prueba en la dirección. */
const conAtajos = () => new URLSearchParams(window.location.search).has('prueba');

/** /juegos/pasaporche: Beta sin cuentas (noindex, se entra desde /juegos). Todo queda en este celular. */
export function PasaporchePage() {
  const estado = useSyncExternalStore(suscribir, leer, () => ESTADO_VACIO);
  const atajos = useSyncExternalStore(sinCambios, conAtajos, () => false);
  const [p, setP] = useState<Pantalla>({ tipo: 'pasaporte' });
  const [aviso, setAviso] = useState('');
  const titulo = useRef<HTMLHeadingElement>(null);
  const primera = useRef(true);
  const cancelar = useRef<() => void>(() => {});
  const hoy = sumarDias(hoyBA(), estado.adelanto);
  const v = armarVista(estado, hoy);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.scrollIntoView({ block: 'start' });
  }, [p]);
  useEffect(() => () => cancelar.current(), []);

  const ir = (x: Pantalla) => {
    cancelar.current();
    setAviso('');
    setP(x);
  };
  const ver = (id: string) => ir(estado.sellos[id] ? { tipo: 'sello', id, nuevo: false } : { tipo: 'lugar', id });
  const poner = (l: Lugar) => {
    guardar(sellar(leer(), l.id, hoy));
    ir({ tipo: 'sello', id: l.id, nuevo: true });
  };
  const checkIn = async () => {
    ir({ tipo: 'buscando' });
    const lectura = leerUbicacion();
    cancelar.current = lectura.cancelar;
    try {
      const l = await lectura.promesa;
      const activos = armarVista(leer(), hoy).activos;
      const r = ubicar(l, activos);
      // Para la prueba se anota siempre el lugar más cercano, aunque la señal sea mala.
      const cerca = ubicar({ ...l, precision: 0 }, activos);
      const primero = cerca.tipo === 'aca' ? cerca.opciones[0]! : cerca.tipo === 'lejos' ? cerca : null;
      if (primero) guardar(anotar(leer(), { lugar: primero.lugar.nombre, metros: primero.metros, precision: Math.round(l.precision), hora: ahora(), valio: r.tipo === 'aca' }));
      setP({ tipo: 'resultado', r, precision: Math.round(l.precision) });
    } catch (e) {
      setP({ tipo: 'error', texto: e instanceof Error ? e.message : 'No pudimos ver dónde estás.' });
    }
  };
  const compartir = async (l: Lugar) => {
    const s = leer().sellos[l.id];
    if (!s) return;
    setAviso('Preparando la imagen…');
    try {
      const { imagenSello } = await import('../juegos/pasaporche/imagen');
      const blob = await imagenSello(l, s, `Palermo: ${v.hechos} de ${v.activos.length}`);
      const archivo = new File([blob], `pasaporche-${l.id}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo] });
        setAviso('');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = archivo.name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setAviso('Imagen guardada.');
    } catch (e) {
      setAviso(e instanceof DOMException && e.name === 'AbortError' ? '' : 'No se pudo armar la imagen. Probá de nuevo.');
    }
  };
  const h1 = (t: string) => (
    <h1 ref={titulo} tabIndex={-1}>
      {t}
    </h1>
  );
  const volver = (
    <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'pasaporte' })}>
      Ver mi pasaporte
    </button>
  );

  let cuerpo;
  if (p.tipo === 'buscando') {
    cuerpo = (
      <>
        {h1('Viendo dónde estás')}
        <p role="status">Tarda hasta 10 segundos. Si estás bajo techo, acercate a la calle.</p>
        <progress className="pas-avance" aria-label="Buscando tu ubicación" />
        <div className="pas-botones">
          <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'pasaporte' })}>
            Cancelar
          </button>
        </div>
      </>
    );
  } else if (p.tipo === 'error') {
    cuerpo = (
      <>
        {h1('No pudimos ubicarte')}
        <p>{p.texto}</p>
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
            Probar de nuevo
          </button>
          {volver}
        </div>
      </>
    );
  } else if (p.tipo === 'resultado') {
    const { r } = p;
    cuerpo =
      r.tipo === 'impreciso' ? (
        <>
          {h1('La señal está floja')}
          <p>Tu celular calcula tu lugar con {textoDistancia(r.precision)} de error. Salí a un lugar abierto y probá de nuevo.</p>
          <div className="pas-botones">
            <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
              Probar de nuevo
            </button>
            {volver}
          </div>
        </>
      ) : r.tipo === 'lejos' ? (
        <>
          {h1('Te falta un poquito')}
          <Mira lugar={r.lugar} adentro={false} />
          <p>
            Lo más cercano es {r.lugar.nombre}, a {textoDistancia(r.metros)}. Acercate a menos de {RADIO_METROS} metros.
          </p>
          <div className="pas-botones">
            <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
              Probar de nuevo
            </button>
            <a className="btn btn--secondary" href={comoLlegar(r.lugar)} target="_blank" rel="noopener noreferrer">
              Cómo llegar
            </a>
            {volver}
          </div>
        </>
      ) : (
        <>
          {h1(r.opciones.length > 1 ? '¿Dónde estás?' : `Llegaste: ${r.opciones[0]!.lugar.nombre}`)}
          <Mira lugar={r.opciones[0]!.lugar} adentro />
          <p>{r.opciones.length > 1 ? 'Hay más de un lugar a menos de 50 metros. Elegí el tuyo.' : r.opciones[0]!.metros ? `Estás a ${textoDistancia(r.opciones[0]!.metros)}. Vale hasta ${RADIO_METROS}.` : 'Estás adentro.'}</p>
          <div className="pas-botones">
            {r.opciones.map(({ lugar: l }) => (
              <button key={l.id} type="button" className="btn btn--primary" onClick={() => (estado.sellos[l.id] ? ver(l.id) : poner(l))}>
                {estado.sellos[l.id] ? `Ver el sello: ${l.nombre}` : `Sellar ${l.nombre}`}
              </button>
            ))}
            {volver}
          </div>
        </>
      );
  } else if (p.tipo === 'lugar') {
    const l = buscar(p.id)!;
    cuerpo = (
      <>
        {h1(l.nombre)}
        <Mira lugar={l} adentro={null} />
        <p>Andá hasta ahí y hacé check-in a menos de {RADIO_METROS} metros.</p>
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
            Hacer check-in
          </button>
          <a className="btn btn--secondary" href={comoLlegar(l)} target="_blank" rel="noopener noreferrer">
            Cómo llegar
          </a>
          {volver}
        </div>
        {atajos ? (<details className="pas-prueba">
          <summary>Solo para la prueba</summary>
          <button type="button" className="btn btn--secondary" onClick={() => poner(l)}>
            Sellar sin ir
          </button>
        </details>) : null}
      </>
    );
  } else if (p.tipo === 'sello' && estado.sellos[p.id]) {
    const l = buscar(p.id)!;
    const s = estado.sellos[p.id]!;
    const oro = esDorado(s);
    const gano = p.nuevo && v.licencia?.desde === hoy && v.hechos === v.licencia.sellos ? v.licencia : null;
    cuerpo = (
      <>
        {h1(oro ? '¡Sello dorado!' : p.nuevo ? `¡${l.nombre}, sellado!` : l.nombre)}
        <div className={p.nuevo ? 'pas-golpe' : undefined} key={String(oro)}>
          <SelloSuelto lugar={l} sello={s} />
        </div>
        <progress className="pas-avance" max={v.activos.length} value={v.hechos} aria-label={`${v.hechos} de ${v.activos.length} sellos`} />
        <p>
          <strong>
            {v.hechos} de {v.activos.length}.
          </strong>{' '}
          {oro ? 'Ya está en tu página de Palermo.' : s.fotos ? 'Una foto más y es dorado.' : 'Con 2 fotos del lugar pasa a dorado.'}
        </p>
        {gano ? (
          <p className="pas-logro">
            Ganaste la Licencia Palermo clase {gano.clase}.
          </p>
        ) : null}
        <div className="pas-botones">
          {gano ? (
            <button type="button" className="btn btn--primary" onClick={() => ir({ tipo: 'pasaporte' })}>
              Ver mi licencia
            </button>
          ) : null}
          {oro ? null : (
            <label className="btn btn--primary pas-foto">
              {s.fotos ? 'Sacar la segunda foto' : 'Sacar una foto'}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  if (e.target.files?.length) guardar(sumarFoto(leer(), l.id));
                  e.target.value = '';
                }}
              />
            </label>
          )}
          <button type="button" className="btn btn--secondary" onClick={() => void compartir(l)}>
            Compartir
          </button>
          {gano ? null : volver}
        </div>
        <p role="status" className="pas-chico">
          {aviso}
        </p>
        <p className="pas-chico">En esta Beta las fotos se cuentan, pero no se guardan ni se mandan. Sin caras reconocibles.</p>
      </>
    );
  } else {
    const nuevos = v.segunda === 'abierta' ? LUGARES.filter((l) => l.tanda === 2 && !estado.sellos[l.id]).length : 0;
    cuerpo = (
      <>
        {h1('Palermo')}
        <p>
          {nuevos === 5
            ? 'Palermo abrió 5 lugares nuevos. Tus 10 sellos siguen acá.'
            : v.hechos === v.activos.length && v.segunda !== 'cerrada'
              ? 'Completaste todo lo que hay en Palermo.'
              : v.segunda === 'cerrada'
                ? `Tenés los 10. En ${v.faltanDias} ${v.faltanDias === 1 ? 'día' : 'días'} se abren 5 lugares nuevos.`
                : `${v.activos.length} lugares, ${v.activos.length} sellos. Tenés ${v.hechos}.`}
        </p>
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
            Hacer check-in
          </button>
        </div>
        {v.licencia ? (
          <>
            <LicenciaPalermo licencia={v.licencia} />
            {v.licencia.clase === 'A' && v.segunda === 'abierta' ? (
              <p>
                <strong>Sumá los 5 nuevos y pasás a clase B, por 120 días.</strong>
              </p>
            ) : null}
          </>
        ) : null}
        {v.segunda === 'abierta' ? <Pagina sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
        <Pagina sellos={estado.sellos} tanda={1} vista={v} alTocar={ver} />
        {v.segunda === 'cerrada' ? <Pagina sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
        <h2>Los lugares</h2>
        <ul className="pas-lista">
          {v.activos.map((l) => {
            const s = estado.sellos[l.id];
            return (
              <li key={l.id}>
                <button type="button" onClick={() => ver(l.id)}>
                  <span>{l.nombre}</span>
                  <span>{s ? (esDorado(s) ? 'Dorado' : 'Plateado') : 'Te falta'}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {atajos ? (<details className="pas-prueba">
          <summary>Solo para la prueba</summary>
          <p>
            Fecha del juego: {fechaCorta(hoy)}. Check-ins medidos: {estado.intentos.length}.
          </p>
          <div className="pas-botones">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => void navigator.clipboard.writeText(informe(leer())).then(() => setAviso('Resultados copiados. Pegalos en el chat.'), () => setAviso('No se pudieron copiar.'))}
            >
              Copiar resultados
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => guardar(v.activos.reduce((e, l, i) => (i % 3 === 1 ? sellar(e, l.id, hoy) : sumarFoto(sumarFoto(sellar(e, l.id, hoy), l.id), l.id)), leer()))}>
              Completar los que faltan
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => guardar({ ...leer(), adelanto: Math.min(3650, estado.adelanto + 90) })}>
              Adelantar 90 días
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => window.confirm('¿Borrar todos los sellos y las mediciones de este celular?') && guardar(ESTADO_VACIO)}>
              Empezar de nuevo
            </button>
          </div>
          <p role="status">{aviso}</p>
        </details>) : null}
      </>
    );
  }

  return (
    <>
      <Breadcrumbs trail={[['Juegos', '/juegos']]} />
      <div className="pas">
        <FiltroTinta />
        {cuerpo}
        <p className="pas-chico">Beta. Tu ubicación se usa solo al hacer check-in. Tu pasaporte queda en este navegador: si borrás sus datos, se pierde.</p>
      </div>
    </>
  );
}
