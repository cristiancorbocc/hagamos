import './PasaporchePage.css';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../router';
import { hoyBA } from '../juegos/desafio';
import {
  ENTRAR,
  APAGADA,
  borrarCuenta,
  conectar,
  crearCuenta,
  elegirRecuerdo,
  entrarConClave,
  fotoEnCuenta,
  leerSesion,
  misFotos,
  pedirCodigo,
  quitarFoto,
  rutaFoto,
  rutaRecuerdo,
  salirDeCuenta,
  sellarEnCuenta,
  servicios,
  suscribirSesion,
  usarCodigo,
  type FotoGuardada,
} from '../juegos/pasaporche/cuenta';
import { FiltroTinta, LicenciaPalermo, Mira, Pagina, SelloSuelto } from '../juegos/pasaporche/dibujos';
import { guardar, leer, suscribir } from '../juegos/pasaporche/guardado';
import { LUGARES, lugar as buscar, type Lugar, type Punto } from '../juegos/pasaporche/lugares';
import { CLAVE_MAX, CLAVE_MIN, FOTOS_POR_LUGAR } from '../juegos/pasaporche/reglasCuenta';
import {
  ESTADO_VACIO,
  RADIO_METROS,
  anotar,
  esDorado,
  fechaCorta,
  informe,
  proximo,
  sellar,
  sumarDias,
  sumarFoto,
  textoDistancia,
  ubicar,
  vista as armarVista,
  type Lectura,
  type Licencia,
  type Resultado,
} from '../juegos/pasaporche/motor';

type Pantalla =
  | { tipo: 'pasaporte' }
  | { tipo: 'buscando' }
  | { tipo: 'error'; texto: string }
  | { tipo: 'entrar' }
  | { tipo: 'mail' }
  | { tipo: 'codigo'; mail: string }
  | { tipo: 'cuenta' }
  | { tipo: 'resultado'; r: Resultado; lectura: Lectura }
  | { tipo: 'lugar'; id: string }
  | { tipo: 'sello'; id: string; nuevo: boolean; /** Dónde estaba al sellar: solo en la memoria de esta página, para mostrar el próximo lugar. */ desde?: Punto };

const ALTA: Pantalla = { tipo: 'entrar' };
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

/** Google volvió sin entrada: la persona canceló o el pedido venció. */
const volvioSinEntrar = () => new URLSearchParams(window.location.search).get('entrada') === 'no';
/** La entrada se abre a todos cuando la abogada apruebe los términos. Hasta entonces, solo con ?prueba. */
const ENTRADA_PUBLICA = false;

const LogoGoogle = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.77 24c0-1.6.27-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 0 0 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

/** Para saber si la gente vuelve y comparte: solo qué hizo, nunca en qué lugar ni quién. */
const medir = (label: string) => trackEvent('juego', { item_id: 'pasaporche', label });

/** /juegos/pasaporche: Beta (noindex, se entra desde /juegos). Sin cuenta, todo queda en este celular; con cuenta, en Cloudflare. */
export function PasaporchePage() {
  const local = useSyncExternalStore(suscribir, leer, () => ESTADO_VACIO);
  const sesion = useSyncExternalStore(suscribirSesion, leerSesion, () => APAGADA);
  const cuenta = sesion.tipo === 'adentro' ? sesion.cuenta : null;
  const estado = cuenta ? { ...local, sellos: cuenta.sellos, adelanto: 0 } : local;
  const sinEntrar = useSyncExternalStore(sinCambios, volvioSinEntrar, () => false);
  const [ocupado, setOcupado] = useState(false);
  const sinCuenta = useRef(false);
  const atajos = useSyncExternalStore(sinCambios, conAtajos, () => false);
  const [pantalla, setP] = useState<Pantalla>({ tipo: 'pasaporte' });
  /** Volvió de Google sin terminar: se le pide el usuario enseguida, salvo que elija mirar el pasaporte. */
  const [despues, setDespues] = useState(false);
  const p = pantalla.tipo === 'pasaporte' && sesion.tipo === 'alta' && !despues ? ALTA : pantalla;
  const [aviso, setAviso] = useState('');
  const [fotos, setFotos] = useState<FotoGuardada[]>([]);
  /** La última foto sacada, solo en la memoria de esta página: sirve para compartirla, con o sin cuenta. */
  const [ultima, setUltima] = useState<{ lugar: string; foto: Blob } | null>(null);
  /** La foto que no llegó al servidor, para reintentar sin sacarla de nuevo. */
  const [pendiente, setPendiente] = useState<File | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const [copiado, setCopiado] = useState('');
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
  useEffect(() => {
    if (ENTRADA_PUBLICA || conAtajos()) void conectar();
  }, []);

  // Las fotos se buscan recién al abrir un sello o el pasaporte, y solo si hay alguna.
  const usuario = cuenta?.usuario;
  const abierto = p.tipo === 'sello' ? p.id : p.tipo;
  const conFotos = p.tipo === 'sello' || p.tipo === 'pasaporte';
  const guardadas = Object.values(cuenta?.sellos ?? {}).reduce((n, s) => n + s.fotos, 0);
  useEffect(() => {
    if (!usuario || !conFotos || !guardadas || !servicios().fotos) return;
    let vigente = true;
    void misFotos().then((f) => vigente && setFotos(f));
    return () => {
      vigente = false;
    };
  }, [usuario, abierto, conFotos, guardadas]);

  const ir = (x: Pantalla) => {
    cancelar.current();
    setAviso('');
    setPendiente(null);
    if (sesion.tipo === 'alta' && x.tipo === 'pasaporte') setDespues(true);
    setP(x);
  };
  const ver = (id: string) => ir(estado.sellos[id] ? { tipo: 'sello', id, nuevo: false } : { tipo: 'lugar', id });
  /** Un pedido al servidor por vez; si falla, lo dice en la misma pantalla. */
  const guardando = async (accion: () => Promise<void>) => {
    if (ocupado) return;
    setOcupado(true);
    setAviso('Guardando…');
    try {
      await accion();
      setAviso('');
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'No se pudo guardar. Probá de nuevo.');
    } finally {
      setOcupado(false);
    }
  };
  const poner = async (l: Lugar, lectura?: Lectura) => {
    if (cuenta && lectura) await sellarEnCuenta(l.id, lectura);
    else guardar(sellar(leer(), l.id, hoy));
    if (lectura) medir('checkin');
    ir({ tipo: 'sello', id: l.id, nuevo: true, desde: lectura ? [lectura.lat, lectura.lng] : l.contorno[0]! });
  };
  const subir = (l: Lugar, archivo: File) => {
    setPendiente(archivo);
    return guardando(async () => {
      await fotoEnCuenta(l.id, archivo);
      setPendiente(null);
      medir('foto');
    });
  };
  const checkIn = async () => {
    if ((sesion.tipo === 'afuera' || sesion.tipo === 'alta') && !sinCuenta.current) return ir({ tipo: 'entrar' });
    ir({ tipo: 'buscando' });
    const lectura = leerUbicacion();
    cancelar.current = lectura.cancelar;
    try {
      const l = await lectura.promesa;
      const { activos } = v;
      const aca = ubicar(l, activos);
      // Si está lejos de todo, se le muestra el más cercano que todavía no selló.
      const faltan = activos.filter((x) => !estado.sellos[x.id]);
      const r = aca.tipo === 'lejos' && faltan.length ? ubicar(l, faltan) : aca;
      // Para la prueba se anota siempre el lugar más cercano, aunque la señal sea mala.
      const cerca = ubicar({ ...l, precision: 0 }, activos);
      const primero = cerca.tipo === 'aca' ? cerca.opciones[0]! : cerca.tipo === 'lejos' ? cerca : null;
      if (primero) guardar(anotar(leer(), { lugar: primero.lugar.nombre, metros: primero.metros, precision: Math.round(l.precision), hora: ahora(), valio: r.tipo === 'aca' }));
      setP({ tipo: 'resultado', r, lectura: l });
    } catch (e) {
      setP({ tipo: 'error', texto: e instanceof Error ? e.message : 'No pudimos ver dónde estás.' });
    }
  };
  /** Arma la imagen en el celular y abre el menú para compartir; donde no existe, la guarda. */
  const mandar = async (nombre: string, texto: string, label: string, armar: (dibujar: typeof import('../juegos/pasaporche/imagen')) => Promise<Blob>) => {
    setAviso('Preparando la imagen…');
    const compartido = () => trackEvent('share', { content_type: 'juego', item_id: 'pasaporche', label });
    try {
      const blob = await armar(await import('../juegos/pasaporche/imagen'));
      const archivo = new File([blob], `pasaporche-${nombre}.${blob.type === 'image/jpeg' ? 'jpg' : 'png'}`, { type: blob.type });
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], text: `${texto} https://www.chehagamos.com/juegos/pasaporche` });
        compartido();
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
      compartido();
    } catch (e) {
      setAviso(e instanceof DOMException && e.name === 'AbortError' ? '' : 'No se pudo armar la imagen. Probá de nuevo.');
    }
  };
  const compartir = async (l: Lugar, id?: string) => {
    const s = estado.sellos[l.id];
    if (!s) return;
    const propia = ultima?.lugar === l.id;
    const avance = `${v.hechos} de ${v.activos.length}`;
    await mandar(l.id, `Sumé ${l.nombre} a mi Pasaporche: ${avance} lugares de Palermo.`, id || propia ? 'pasaporche_foto' : 'pasaporche_sello', async ({ imagenSello }) => {
      let foto = !id && propia ? ultima.foto : undefined;
      if (id) {
        const r = await fetch(rutaFoto(id));
        if (!r.ok) throw new Error('Sin foto');
        foto = await r.blob();
      }
      return imagenSello(l, s, `Palermo: ${avance}`, foto);
    });
  };
  const compartirLicencia = async ({ clase, sellos }: Licencia) => {
    const dibujo = marco.current?.querySelector('svg');
    if (!dibujo) return;
    await mandar('licencia-palermo', `Gané la Licencia Palermo clase ${clase} en el Pasaporche: sellé ${sellos} lugares del barrio.`, 'pasaporche_licencia', ({ imagenLicencia }) =>
      imagenLicencia(dibujo, [`Licencia Palermo clase ${clase}`, `Sellé ${sellos} lugares de Palermo`]),
    );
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
  if (sesion.tipo === 'cargando') {
    cuerpo = (
      <>
        {h1('Abriendo tu pasaporte')}
        <progress className="pas-avance" aria-label="Abriendo tu pasaporte" />
      </>
    );
  } else if (sesion.tipo === 'caida') {
    cuerpo = (
      <>
        {h1('No pudimos abrir tu cuenta')}
        <p role="status">Tus sellos siguen guardados. Fijate si tenés señal y probá de nuevo.</p>
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={() => void conectar()}>
            Reintentar
          </button>
        </div>
      </>
    );
  } else if (p.tipo === 'buscando') {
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
          {h1(r.metros <= 200 ? 'Te falta un poquito' : `El más cercano: ${r.lugar.nombre}`)}
          <Mira lugar={r.lugar} adentro={false} />
          <p>
            {r.lugar.nombre} está a {textoDistancia(r.metros)}. Acercate a menos de {RADIO_METROS} metros.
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
              <button key={l.id} type="button" className="btn btn--primary" disabled={ocupado} onClick={() => (estado.sellos[l.id] ? ver(l.id) : void guardando(() => poner(l, p.lectura)))}>
                {estado.sellos[l.id] ? `Ver el sello: ${l.nombre}` : `Sellar ${l.nombre}`}
              </button>
            ))}
            {volver}
          </div>
          <p role="status">{aviso}</p>
        </>
      );
  } else if (p.tipo === 'entrar' && sesion.tipo === 'alta') {
    cuerpo = (
      <>
        {h1('Elegí tu usuario')}
        <form
          className="pas-alta"
          onSubmit={(e) => {
            e.preventDefault();
            const usuario = String(new FormData(e.currentTarget).get('usuario') ?? '');
            void guardando(async () => {
              await crearCuenta(usuario);
              ir({ tipo: 'pasaporte' });
            });
          }}
        >
          <label htmlFor="pas-usuario">Usuario</label>
          <input id="pas-usuario" name="usuario" required minLength={3} maxLength={20} autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="pas-usuario-ayuda" />
          <p id="pas-usuario-ayuda" className="pas-chico">De 3 a 20 letras sin tilde o números. No uses tu nombre completo.</p>
          <p>
            Guardamos tu mail, tu usuario y tus sellos, con día, hora y distancia al lugar; si entrás con Google, también el código de esa cuenta. No guardamos tu
            nombre ni el punto donde estás. Los datos quedan en la Unión Europea, en Cloudflare. Podés borrar todo desde «Mi cuenta».
          </p>
          {servicios().fotos ? (
            <p>
              <strong>Las fotos que subas también se guardan, y Che, hagamos puede usarlas en sus guías, redes y publicidad.</strong> Nunca publicamos caras
              reconocibles. En tu pasaporte queda una por lugar, en tamaño chico; las demás se pueden borrar después de revisarlas.
            </p>
          ) : null}
          <label className="pas-casilla">
            <input type="checkbox" name="acepto" required />
            <span>Tengo 18 años o más y acepto participar de esta prueba, con {servicios().fotos ? 'esos datos y ese uso de mis fotos' : 'esos datos'}.</span>
          </label>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado}>
              Crear mi cuenta
            </button>
            {volver}
          </div>
          <p role="status">{aviso}</p>
        </form>
      </>
    );
  } else if (p.tipo === 'entrar' && sesion.tipo === 'afuera') {
    cuerpo = (
      <>
        {h1('Guardá tu pasaporte')}
        <p>Con una cuenta, los sellos quedan guardados aunque cambies de celular. Los que juntaste sin cuenta no pasan: se arranca de cero.</p>
        <div className="pas-botones">
          <a className="btn btn--secondary pas-google" href={ENTRAR}>
            <LogoGoogle />
            Continuar con Google
          </a>
        </div>
        {servicios().correo ? (
          <>
            <h2>O con tu mail</h2>
            <form
              className="pas-alta"
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                void guardando(async () => {
                  await entrarConClave(String(d.get('mail')), String(d.get('clave')));
                  ir({ tipo: 'pasaporte' });
                });
              }}
            >
              <label htmlFor="pas-mail">Mail</label>
              <input id="pas-mail" name="mail" type="email" required maxLength={200} autoComplete="username" autoCapitalize="none" spellCheck={false} />
              <label htmlFor="pas-clave">Contraseña</label>
              <input id="pas-clave" name="clave" type="password" required maxLength={CLAVE_MAX} autoComplete="current-password" />
              <div className="pas-botones">
                <button type="submit" className="btn btn--primary" disabled={ocupado}>
                  Entrar
                </button>
                <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'mail' })}>
                  Crear cuenta u olvidé mi contraseña
                </button>
              </div>
              <p role="status">{aviso}</p>
            </form>
          </>
        ) : null}
        <div className="pas-botones">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => {
              sinCuenta.current = true;
              ir({ tipo: 'pasaporte' });
            }}
          >
            Seguir sin cuenta
          </button>
        </div>
      </>
    );
  } else if (p.tipo === 'mail') {
    cuerpo = (
      <>
        {h1('Te mandamos un código')}
        <p>Escribí tu mail y te llega un código de 6 números. Sirve para crear tu cuenta o para cambiar la contraseña.</p>
        <form
          className="pas-alta"
          onSubmit={(e) => {
            e.preventDefault();
            const mail = String(new FormData(e.currentTarget).get('mail')).trim();
            void guardando(async () => {
              await pedirCodigo(mail);
              ir({ tipo: 'codigo', mail });
            });
          }}
        >
          <label htmlFor="pas-mail">Mail</label>
          <input id="pas-mail" name="mail" type="email" required maxLength={200} autoComplete="email" autoCapitalize="none" spellCheck={false} />
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado}>
              Mandame el código
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'entrar' })}>
              Volver
            </button>
          </div>
          <p role="status">{aviso}</p>
        </form>
      </>
    );
  } else if (p.tipo === 'codigo') {
    cuerpo = (
      <>
        {h1('Revisá tu mail')}
        <p>
          Mandamos un código a <strong>{p.mail}</strong>. Si no lo ves, mirá en spam. Vale 15 minutos.
        </p>
        <form
          className="pas-alta"
          onSubmit={(e) => {
            e.preventDefault();
            const d = new FormData(e.currentTarget);
            void guardando(async () => {
              await usarCodigo(String(d.get('codigo')), String(d.get('clave')));
              ir(leerSesion().tipo === 'alta' ? { tipo: 'entrar' } : { tipo: 'pasaporte' });
            });
          }}
        >
          <input type="hidden" name="usuario" autoComplete="username" value={p.mail} readOnly />
          <label htmlFor="pas-codigo">Código de 6 números</label>
          <input id="pas-codigo" name="codigo" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} />
          <label htmlFor="pas-clave">Tu contraseña nueva</label>
          <input id="pas-clave" name="clave" type="password" required minLength={CLAVE_MIN} maxLength={CLAVE_MAX} autoComplete="new-password" aria-describedby="pas-clave-ayuda" />
          <p id="pas-clave-ayuda" className="pas-chico">De {CLAVE_MIN} caracteres o más. Una frase corta es fácil de recordar.</p>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado}>
              Guardar y entrar
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'mail' })}>
              Pedir otro código
            </button>
          </div>
          <p role="status">{aviso}</p>
        </form>
      </>
    );
  } else if (p.tipo === 'cuenta' && cuenta) {
    const cerrar = (accion: () => Promise<void>) =>
      void guardando(async () => {
        await accion();
        ir({ tipo: 'pasaporte' });
      });
    cuerpo = (
      <>
        {h1(cuenta.usuario)}
        <p>
          Tenés {v.hechos} {v.hechos === 1 ? 'sello' : 'sellos'}. Quedan guardados en tu cuenta.
        </p>
        <div className="pas-botones">
          {volver}
          <button type="button" className="btn btn--secondary" disabled={ocupado} onClick={() => cerrar(salirDeCuenta)}>
            Salir
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={ocupado}
            onClick={() => window.confirm('¿Borrar tu cuenta, tus sellos y tus fotos? No se puede deshacer.') && cerrar(borrarCuenta)}
          >
            Borrar mi cuenta y todo lo mío
          </button>
        </div>
        <p role="status">{aviso}</p>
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
        {atajos && !cuenta ? (<details className="pas-prueba">
          <summary>Solo para la prueba</summary>
          <button type="button" className="btn btn--secondary" onClick={() => void poner(l)}>
            Sellar sin ir
          </button>
        </details>) : null}
      </>
    );
  } else if (p.tipo === 'sello' && estado.sellos[p.id]) {
    const l = buscar(p.id)!;
    const s = estado.sellos[p.id]!;
    const oro = esDorado(s);
    const suben = !!cuenta && servicios().fotos;
    const mias = suben ? fotos.filter((f) => f.lugar === l.id).slice(0, s.fotos) : [];
    const conFoto = ultima?.lugar === l.id;
    const gano = p.nuevo && v.licencia?.desde === hoy && v.hechos === v.licencia.sellos ? v.licencia : null;
    const subiendo = ocupado && !!pendiente;
    const sigue = p.nuevo && p.desde ? proximo(p.desde, v.activos, estado.sellos) : null;
    const sacar = (
      <label className={`btn ${oro || gano || (pendiente && !ocupado) ? 'btn--secondary' : 'btn--primary'} pas-foto`}>
        {subiendo ? 'Subiendo…' : oro ? 'Sacar otra foto de recuerdo' : s.fotos ? 'Sacar la segunda foto' : 'Sacar una foto'}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          disabled={ocupado}
          onChange={(e) => {
            const archivo = e.target.files?.[0];
            if (!archivo) return;
            setUltima({ lugar: l.id, foto: archivo });
            if (cuenta) void subir(l, archivo);
            else {
              guardar(sumarFoto(leer(), l.id));
              medir('foto');
            }
            e.target.value = '';
          }}
        />
      </label>
    );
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
          {oro ? 'Ya está en tu página de Palermo.' : s.fotos ? 'Una foto más y es dorado.' : suben ? 'Con 2 fotos pasa a dorado: una te queda de recuerdo y la otra puede salir en la guía.' : 'Con 2 fotos del lugar pasa a dorado. Sin cuenta, no se guardan.'}
        </p>
        {gano ? (
          <p className="pas-logro">
            Ganaste la Licencia Palermo clase {gano.clase}.
          </p>
        ) : null}
        <p role="status">{aviso}</p>
        <div className="pas-botones">
          {pendiente && !ocupado ? (
            <button type="button" className="btn btn--primary" onClick={() => void subir(l, pendiente)}>
              Reintentar con la misma foto
            </button>
          ) : null}
          {gano ? (
            <button type="button" className="btn btn--primary" onClick={() => ir({ tipo: 'pasaporte' })}>
              Ver mi licencia
            </button>
          ) : null}
          {oro ? null : sacar}
          <button type="button" className={`btn ${oro && !gano ? 'btn--primary' : 'btn--secondary'}`} onClick={() => void compartir(l, conFoto ? undefined : mias[0]?.id)}>
            {conFoto || mias.length ? 'Compartir mi foto' : 'Compartir mi sello'}
          </button>
          {oro && suben && s.fotos < FOTOS_POR_LUGAR ? sacar : null}
          {gano ? null : volver}
        </div>
        {sigue ? (
          <div className="pas-proximo">
            <p>
              {sigue.metros <= RADIO_METROS ? 'También estás en: ' : 'Te queda cerca: '}
              <strong>{sigue.lugar.nombre}</strong>
              {sigue.metros <= RADIO_METROS ? '.' : `, a ${textoDistancia(sigue.metros < 1000 ? Math.round(sigue.metros / 10) * 10 : sigue.metros)} en línea recta.`}
            </p>
            {sigue.metros <= RADIO_METROS ? (
              <button type="button" className="btn btn--secondary" onClick={() => void checkIn()}>
                Hacer check-in
              </button>
            ) : (
              <a className="btn btn--secondary" href={comoLlegar(sigue.lugar)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="juego" data-ev-id="pasaporche">
                Cómo llegar
              </a>
            )}
          </div>
        ) : null}
        {/* El juego no muestra la agenda (dueño, 28/12): solo este botón, que lleva al Mapa. */}
        {p.nuevo ? (
          <div className="pas-botones">
            <Link className="btn btn--quiet" to="/mapa#cerca">
              Ver planes cerca, en el mapa
            </Link>
          </div>
        ) : null}
        {mias.length ? (
          <ul className="pas-fotos" aria-label="Tus fotos">
            {mias.map((f, i) => (
              <li key={f.id}>
                <img src={rutaRecuerdo(f.id)} alt={`Tu foto ${i + 1} de ${l.nombre}`} width="160" height="160" loading="lazy" />
                {i ? (
                  <button type="button" className="btn btn--secondary" aria-label={`Usar la foto ${i + 1} de recuerdo`} disabled={ocupado} onClick={() => void guardando(() => elegirRecuerdo(f.id).then(misFotos).then((x) => (setFotos(x), setUltima(null))))}>
                    Usar de recuerdo
                  </button>
                ) : (
                  <strong className="pas-elegida">Tu recuerdo</strong>
                )}
                {mias.length > 1 ? (
                  <button type="button" className="btn btn--secondary" aria-label={`Compartir la foto ${i + 1}`} onClick={() => void compartir(l, f.id)}>
                    Compartir
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn btn--secondary"
                  aria-label={`Borrar la foto ${i + 1}`}
                  disabled={ocupado}
                  onClick={() => window.confirm('¿Borrar esta foto? Si te quedan menos de 2, el sello vuelve a plateado.') && void guardando(() => quitarFoto(f.id).then(() => setUltima(null)))}
                >
                  Borrar
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="pas-chico">
          {suben
            ? `Tu recuerdo queda en el pasaporte y lo podés cambiar cuando quieras.${s.fotos >= FOTOS_POR_LUGAR ? ' Para sacar otra foto, borrá una.' : ''} Las demás las revisamos: pueden pasar a la guía o borrarse. Sin caras reconocibles.`
            : 'Acá tus fotos no se guardan: si querés compartirlas, hacelo antes de salir de esta página.'}
        </p>
      </>
    );
  } else {
    // La primera foto de cada lugar es la de recuerdo.
    const recuerdos = cuenta && servicios().fotos ? fotos.filter((f, i) => estado.sellos[f.lugar]?.fotos && fotos.findIndex((g) => g.lugar === f.lugar) === i) : [];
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
                : v.hechos
                  ? `${v.activos.length} lugares, ${v.activos.length} sellos. Tenés ${v.hechos}.`
                  : `Andá a un lugar, hacé check-in a menos de ${RADIO_METROS} metros y llevate el sello. Con ${v.activos.length} ganás la Licencia Palermo.`}
        </p>
        <div className="pas-botones">
          {v.hechos < v.activos.length ? (
            <button type="button" className="btn btn--primary" onClick={() => void checkIn()}>
              Hacer check-in
            </button>
          ) : null}
          {cuenta ? (
            <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'cuenta' })}>
              Mi cuenta: {cuenta.usuario}
            </button>
          ) : sesion.tipo === 'afuera' ? (
            <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'entrar' })}>
              {servicios().correo ? 'Entrar' : 'Entrar con Google'}
            </button>
          ) : sesion.tipo === 'alta' ? (
            <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'entrar' })}>
              Terminar de crear mi cuenta
            </button>
          ) : null}
        </div>
        {sinEntrar && sesion.tipo === 'afuera' ? <p role="status">No se completó la entrada con Google. Probá de nuevo.</p> : null}
        {v.licencia ? (
          <>
            <div ref={marco}>
              <LicenciaPalermo licencia={v.licencia} titular={cuenta?.usuario} />
            </div>
            {v.licencia.vigente ? (
              <div className="pas-botones">
                <button type="button" className={`btn ${v.hechos < v.activos.length ? 'btn--secondary' : 'btn--primary'}`} onClick={() => void compartirLicencia(v.licencia!)}>
                  Compartir mi licencia
                </button>
              </div>
            ) : null}
            <p role="status">{aviso}</p>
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
        {recuerdos.length ? (
          <>
            <h2>Tus recuerdos</h2>
            <ul className="pas-fotos">
              {recuerdos.map((f) => (
                <li key={f.id}>
                  <button type="button" className="pas-recuerdo" onClick={() => ver(f.lugar)}>
                    <img src={rutaRecuerdo(f.id)} alt="" width="160" height="160" loading="lazy" />
                    {buscar(f.lugar)?.nombre}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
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
              onClick={() => void navigator.clipboard.writeText(informe(leer())).then(() => setCopiado('Resultados copiados. Pegalos en el chat.'), () => setCopiado('No se pudieron copiar.'))}
            >
              Copiar resultados
            </button>
            {cuenta ? null : (
              <>
            <button type="button" className="btn btn--secondary" onClick={() => guardar(v.activos.reduce((e, l, i) => (i % 3 === 1 ? sellar(e, l.id, hoy) : sumarFoto(sumarFoto(sellar(e, l.id, hoy), l.id), l.id)), leer()))}>
              Completar los que faltan
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => guardar({ ...leer(), adelanto: Math.min(3650, estado.adelanto + 90) })}>
              Adelantar 90 días
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => window.confirm('¿Borrar todos los sellos y las mediciones de este celular?') && guardar(ESTADO_VACIO)}>
              Empezar de nuevo
            </button>
              </>
            )}
          </div>
          <p role="status">{copiado}</p>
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
        <p className="pas-chico">
          Beta. Tu ubicación se usa solo al hacer check-in.{' '}
          {cuenta || sesion.tipo === 'cargando' || sesion.tipo === 'caida' ? 'Tu pasaporte queda en tu cuenta.' : 'Tu pasaporte queda en este navegador: si borrás sus datos, se pierde.'}
        </p>
      </div>
    </>
  );
}
