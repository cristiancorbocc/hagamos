import './PasaporchePage.css';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../router';
import { hoyBA } from '../juegos/desafio';
import {
  ENTRAR,
  APAGADA,
  borrarCuenta,
  cambiarAnimal,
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
import { Alta, BotonFirma, ElegirAnimal, guardarBorrador, leerBorrador, type Borrador, type Paso } from '../juegos/pasaporche/Alta';
import { FiltroTinta, HojaDatos, LicenciaBarrio, Mira, Pagina, SelloSuelto, Tapa, Tramos } from '../juegos/pasaporche/dibujos';
import { FICHAS } from '../juegos/pasaporche/fichas';
import { Librito } from '../juegos/pasaporche/Librito';
import { guardar, leer, suscribir } from '../juegos/pasaporche/guardado';
import { BARRIOS, LUGARES, lugar as buscar, nombreDe, type BarrioId, type Lugar, type Punto } from '../juegos/pasaporche/lugares';
import { MapaLugares } from '../juegos/pasaporche/MapaLugares';
import { Practica, type PasoPractica } from '../juegos/pasaporche/Practica';
import { festejo, nivel, nivelSiguiente, teQuedan } from '../juegos/pasaporche/niveles';
import { CLAVE_MAX, CLAVE_MIN, FOTOS_POR_LUGAR, type AnimalId } from '../juegos/pasaporche/reglasCuenta';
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
  activosHoy,
  licencias,
  vista as armarVista,
  type Lectura,
  type Licencia,
  type Resultado,
  type Titular,
} from '../juegos/pasaporche/motor';

type Pantalla =
  | { tipo: 'pasaporte' }
  | { tipo: 'crear'; paso: Paso }
  | { tipo: 'emitido'; abierto: boolean }
  | { tipo: 'practica'; paso: PasoPractica }
  | { tipo: 'barrio'; id: BarrioId }
  | { tipo: 'buscando' }
  | { tipo: 'error'; texto: string }
  | { tipo: 'entrar' }
  | { tipo: 'mail' }
  | { tipo: 'codigo'; mail: string }
  | { tipo: 'cuenta' }
  | { tipo: 'resultado'; r: Resultado; lectura: Lectura }
  | { tipo: 'lugar'; id: string }
  | { tipo: 'sello'; id: string; nuevo: boolean; /** Dónde estaba al sellar: solo en la memoria de esta página, para mostrar el próximo lugar. */ desde?: Punto };

const PASAPORTE: Pantalla = { tipo: 'pasaporte' };
/** Las que quedan en el historial: el botón Atrás del celular vuelve por el juego, no se sale de él. */
const QUEDAN = ['pasaporte', 'barrio', 'lugar', 'sello', 'cuenta'];
type Guardada = { p: Pantalla; antes: string } | undefined;
const enHistorial = () => (window.history.state as { pas?: Guardada } | null)?.pas;
const leerHistorial = () => enHistorial()?.p ?? null;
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

const Papelitos = () => (
  <div className="pas-papelitos" aria-hidden="true">
    {Array.from({ length: 14 }, (_, i) => (
      <i key={i} />
    ))}
  </div>
);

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
  const titular: Titular | undefined = cuenta ?? local.titular;
  const sinEntrar = useSyncExternalStore(sinCambios, volvioSinEntrar, () => false);
  const [ocupado, setOcupado] = useState(false);
  const atajos = useSyncExternalStore(sinCambios, conAtajos, () => false);
  const [pantalla, setP] = useState<Pantalla | null>(null);
  const deAntes = useSyncExternalStore(sinCambios, leerHistorial, () => null);
  const [borrador, setBorrador] = useState<Borrador>(() => (typeof window === 'undefined' ? { usuario: '', animal: 'carpincho' } : leerBorrador()));
  /** Volvió de Google sin terminar: sigue el alta enseguida, salvo que elija dejarla para después. */
  const [despues, setDespues] = useState(false);
  const [firmando, setFirmando] = useState(false);
  const [verMapa, setVerMapa] = useState(false);
  /** El punto tocado en el mapa: primero dice cuál es, después se abre. */
  const [punto, setPunto] = useState<string | null>(null);
  const elegida = pantalla ?? deAntes ?? PASAPORTE;
  const alta = useMemo<Pantalla>(() => ({ tipo: 'crear', paso: borrador.usuario ? 3 : 1 }), [borrador.usuario]);
  // Mientras se dibuja la firma sigue el alta: con la cuenta recién creada, si no, el pasaporte se vería antes de la entrega.
  // Sin pasaporte no hay nada que abrir: queda la tapa, con la invitación a sacarlo.
  const p = elegida.tipo === 'pasaporte' && ((sesion.tipo === 'alta' && !despues) || firmando) ? alta : !titular && QUEDAN.includes(elegida.tipo) ? PASAPORTE : elegida;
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
  // El barrio que se está mirando: el de la pantalla, o el último que se abrió.
  const [ultimo, setUltimo] = useState<BarrioId>('palermo');
  const barrio = p.tipo === 'barrio' ? p.id : ((p.tipo === 'lugar' || p.tipo === 'sello') && buscar(p.id)?.barrio) || ultimo;
  const nombre = nombreDe(barrio);
  const licencia = `Licencia ${nombre}`;
  const v = armarVista(estado, hoy, barrio);
  const total = v.activos.length;
  /** Sellos de todos los barrios: de ahí salen el nivel y la hoja de datos. */
  const juntados = Object.keys(estado.sellos).length;
  const ganadas = licencias(estado, hoy);
  const activos = useMemo(() => LUGARES.filter((l) => l.barrio === barrio && (l.tanda === 1 || v.segunda === 'abierta')), [barrio, v.segunda]);
  const lugarAbierto = p.tipo === 'lugar' ? p.id : null;
  const soloEse = useMemo(() => LUGARES.filter((l) => l.id === lugarAbierto), [lugarAbierto]);

  useEffect(() => {
    if (primera.current) {
      primera.current = false;
      return;
    }
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.closest('.pas')?.scrollIntoView({ block: 'start' });
  }, [p.tipo, p.tipo === 'crear' || p.tipo === 'practica' ? p.paso : p.tipo === 'lugar' || p.tipo === 'sello' || p.tipo === 'barrio' ? p.id : '']); // eslint-disable-line react-hooks/exhaustive-deps -- solo al cambiar de pantalla
  useEffect(() => () => cancelar.current(), []);
  useEffect(() => {
    const atras = () => {
      cancelar.current();
      setAviso('');
      setP(leerHistorial() ?? PASAPORTE);
    };
    window.addEventListener('popstate', atras);
    return () => window.removeEventListener('popstate', atras);
  }, []);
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
    setPunto(null);
    const suyo = x.tipo === 'barrio' ? x.id : x.tipo === 'lugar' || x.tipo === 'sello' ? buscar(x.id)?.barrio : undefined;
    if (suyo) setUltimo(suyo);
    if (sesion.tipo === 'alta' && x.tipo === 'pasaporte') setDespues(true);
    // Dónde estaba al sellar no se guarda en ningún lado: al historial va la pantalla sola.
    if (QUEDAN.includes(x.tipo)) window.history.pushState({ pas: { p: x.tipo === 'sello' ? { tipo: 'sello', id: x.id, nuevo: false } : x, antes: elegida.tipo } }, '');
    setP(x);
  };
  /** La flecha del juego: si se llegó desde ahí, es el mismo Atrás del celular; si no, sube un nivel. */
  const subir = (a: 'pasaporte' | 'barrio') => {
    const x: Pantalla = a === 'barrio' ? { tipo: a, id: barrio } : PASAPORTE;
    if (enHistorial()?.antes === a) return window.history.back();
    setAviso('');
    window.history.replaceState({ pas: { p: x, antes: '' } }, '');
    setP(x);
  };
  const cambiarBorrador = (b: Borrador) => {
    setBorrador(b);
    guardarBorrador(b);
  };
  const emitir = () => {
    guardarBorrador(null);
    medir('crear');
    setFirmando(false);
    setP({ tipo: 'emitido', abierto: false });
  };
  /** Se ve la firma dibujarse y recién ahí se entrega. */
  const firmar = (accion: () => void) => {
    if (firmando) return;
    setFirmando(true);
    const reloj = window.setTimeout(() => {
      cancelar.current = () => {};
      navigator.vibrate?.(80);
      accion();
    }, 1200);
    cancelar.current = () => {
      window.clearTimeout(reloj);
      setFirmando(false);
    };
  };
  const emitirAca = () => {
    guardar({ ...leer(), titular: { usuario: borrador.usuario, animal: borrador.animal, desde: hoyBA() } });
    emitir();
  };
  const cambiarAvatar = (animal: AnimalId) => (cuenta ? void guardando(() => cambiarAnimal(animal)) : titular && guardar({ ...leer(), titular: { ...titular, animal } }));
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
    navigator.vibrate?.([40, 40, 90]);
    ir({ tipo: 'sello', id: l.id, nuevo: true, desde: lectura ? [lectura.lat, lectura.lng] : l.contorno[0]! });
  };
  const subirFoto = (l: Lugar, archivo: File) => {
    setPendiente(archivo);
    return guardando(async () => {
      await fotoEnCuenta(l.id, archivo);
      setPendiente(null);
      medir('foto');
    });
  };
  const checkIn = async () => {
    ir({ tipo: 'buscando' });
    const lectura = leerUbicacion();
    cancelar.current = lectura.cancelar;
    try {
      const l = await lectura.promesa;
      const activos = activosHoy(estado, hoy);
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
    await mandar(l.id, `Sumé ${l.nombre} a mi Pasaporche: ${avance} sellos de la ${licencia}.`, id || propia ? 'pasaporche_foto' : 'pasaporche_sello', async ({ imagenSello }) => {
      let foto = !id && propia ? ultima.foto : undefined;
      if (id) {
        const r = await fetch(rutaFoto(id));
        if (!r.ok) throw new Error('Sin foto');
        foto = await r.blob();
      }
      return imagenSello(l, s, `${nombre}: ${avance}`, foto);
    });
  };
  /** Lo que está dibujado en pantalla (el pasaporte, la página de sellos o la licencia) sale igual en la imagen. */
  const compartirDibujo = async (clase: string, nombre: string, texto: string, label: string, renglones: readonly string[]) => {
    const dibujo = marco.current?.querySelector<SVGSVGElement>(clase);
    if (dibujo) await mandar(nombre, texto, label, ({ imagenDibujo }) => imagenDibujo(dibujo, renglones));
  };
  const compartirPasaporte = () =>
    compartirDibujo('.pas-datos', 'pasaporte', juntados ? `Este es mi Pasaporche: ya tengo ${juntados} ${juntados === 1 ? 'sello' : 'sellos'}. ¿Sacás el tuyo?` : 'Saqué mi Pasaporche para juntar sellos por Buenos Aires. ¿Sacás el tuyo?', 'pasaporche_pasaporte', [
      `Nivel: ${nivel(juntados).nombre}`,
      'Un sello por cada lugar que piso',
    ]);
  const compartirBarrio = () => compartirDibujo('.pas-pagina', barrio, `Voy por la ${licencia}: ${v.hechos} de ${total} sellos en mi Pasaporche.`, 'pasaporche_barrio', [licencia, `${v.hechos} de ${total} sellos`]);
  const compartirLicencia = ({ clase, sellos }: Licencia) =>
    compartirDibujo('.pas-licencia', `licencia-${barrio}`, `Gané la ${licencia} clase ${clase} en el Pasaporche: sellé ${sellos} lugares del barrio.`, 'pasaporche_licencia', [`${licencia} clase ${clase}`, `Sellé ${sellos} lugares de ${nombre}`]);
  const h1 = (t: string) => (
    <h1 ref={titulo} tabIndex={-1}>
      {t}
    </h1>
  );
  const boton = (texto: string, accion: () => void, tipo: 'primary' | 'secondary' | 'quiet' = 'secondary') => (
    <button type="button" className={`btn btn--${tipo}`} disabled={ocupado} onClick={accion}>
      {texto}
    </button>
  );
  const volver = boton(`Volver a ${nombre}`, () => ir({ tipo: 'barrio', id: barrio }));
  const atras = (a: 'pasaporte' | 'barrio') => (
    <button type="button" className="pas-atras" onClick={() => subir(a)}>
      <span aria-hidden="true">←</span> {a === 'barrio' ? nombre : 'Mi pasaporte'}
    </button>
  );
  const google = (
    <a className="btn btn--secondary pas-google" href={ENTRAR}>
      <LogoGoogle />
      {p.tipo === 'crear' ? 'Firmar con Google' : 'Continuar con Google'}
    </a>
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
          <button type="button" className="btn btn--secondary" onClick={() => ir({ tipo: 'barrio', id: barrio })}>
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
  } else if (p.tipo === 'crear') {
    const firma =
      sesion.tipo === 'alta' ? (
        <form
          className="pas-alta"
          onSubmit={(e) => {
            e.preventDefault();
            void guardando(async () => {
              await crearCuenta(borrador.usuario, borrador.animal);
              firmar(emitir);
            });
          }}
        >
          <p>
            Guardamos tu mail, tu usuario, tu avatar y tus sellos, con día, hora y distancia al lugar; si entrás con Google, también el código de esa
            cuenta. No guardamos tu nombre ni el punto donde estás. Los datos quedan en la Unión Europea, en Cloudflare. Podés borrar todo desde «Mis datos».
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
          <p role="status">{aviso}</p>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado}>
              Emitir mi pasaporte
            </button>
            {boton('Dejarlo para después', () => ir(PASAPORTE), 'quiet')}
          </div>
        </form>
      ) : sesion.tipo === 'afuera' ? (
        <>
          <p>Firmás entrando con tu cuenta de Google. Así tu pasaporte queda guardado aunque cambies de celular.</p>
          <div className="pas-botones">
            {google}
            {servicios().correo ? boton('Firmar con mi mail', () => ir({ tipo: 'mail' })) : null}
            {boton('Seguir sin cuenta', () => firmar(emitirAca), 'quiet')}
          </div>
          <p className="pas-chico">Sin cuenta, el pasaporte queda solo en este celular, y lo que juntes no pasa después a una cuenta.</p>
        </>
      ) : (
        <>
          <p>Último paso. Los sellos, después, se ganan en la calle.</p>
          <BotonFirma firmando={firmando} alEmpezar={() => firmar(emitirAca)} alSoltar={() => cancelar.current()} />
        </>
      );
    cuerpo = <Alta paso={p.paso} borrador={borrador} hoy={hoy} firmando={firmando} titulo={titulo} alCambiar={cambiarBorrador} alPaso={(paso) => ir({ tipo: 'crear', paso })} alSalir={() => ir(PASAPORTE)} firma={firma} />;
  } else if (p.tipo === 'emitido' && titular) {
    // La entrega: llega cerrado, la persona lo abre y adentro está su hoja, con el sello de emitido.
    cuerpo = (
      <>
        {h1(p.abierto ? '¡Ya es tuyo!' : 'Acá está tu pasaporte')}
        {p.abierto ? (
          <div className="pas-estreno" ref={marco}>
            <HojaDatos titular={titular} sellos={juntados} licencias={ganadas} />
            <strong className="pas-emitido" aria-hidden="true">
              Emitido
            </strong>
            <Papelitos />
          </div>
        ) : (
          <button type="button" className="pas-entrega" aria-label="Abrir la tapa" onClick={() => setP({ tipo: 'emitido', abierto: true })}>
            <Tapa />
          </button>
        )}
        <p className="pas-centro">{!p.abierto ? 'Recién impreso. Tocalo para abrirlo.' : juntados ? 'Los sellos que ya tenías están adentro.' : 'Está en blanco. Se llena caminando la ciudad.'}</p>
        <p role="status">{aviso}</p>
        <div className="pas-botones">
          {p.abierto ? (
            <>
              {boton('Practicar mi primer sello', () => setP({ tipo: 'practica', paso: 0 }), 'primary')}
              {boton('Compartir mi pasaporte', () => void compartirPasaporte())}
            </>
          ) : (
            boton('Abrir mi pasaporte', () => setP({ tipo: 'emitido', abierto: true }), 'primary')
          )}
        </div>
      </>
    );
  } else if (p.tipo === 'practica' && titular) {
    cuerpo = <Practica paso={p.paso} titular={titular} hoy={hoy} titulo={titulo} alPaso={(paso) => setP({ tipo: 'practica', paso })} alTerminar={() => ir(PASAPORTE)} />;
  } else if (p.tipo === 'entrar' && sesion.tipo === 'afuera') {
    cuerpo = (
      <>
        {h1(titular ? 'Guardá tu pasaporte' : 'Entrá a tu pasaporte')}
        <p>
          {titular ? 'Con una cuenta, los sellos quedan guardados aunque cambies de celular. Los que juntaste sin cuenta no pasan: se arranca de cero.' : 'Usá la misma cuenta con la que lo sacaste.'}
        </p>
        <div className="pas-botones">
          {google}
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
          {boton('Volver', () => ir(PASAPORTE), 'quiet')}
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
              setDespues(false);
              setP(PASAPORTE);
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
  } else if (p.tipo === 'cuenta' && titular) {
    const cerrar = (accion: () => Promise<void>) =>
      void guardando(async () => {
        await accion();
        ir(PASAPORTE);
      });
    cuerpo = (
      <>
        {atras('pasaporte')}
        {h1('Mis datos')}
        <p>
          Tu usuario es <strong>{titular.usuario}</strong>. {cuenta ? 'Tus sellos quedan guardados en tu cuenta.' : 'Tu pasaporte queda en este celular.'}
        </p>
        <h2>Tu avatar</h2>
        <ElegirAnimal valor={titular.animal} alElegir={cambiarAvatar} disabled={ocupado} />
        <div className="pas-botones">{boton('Ver cómo se juega', () => setP({ tipo: 'practica', paso: 0 }))}</div>
        <p role="status">{aviso}</p>
        {cuenta ? (
          <div className="pas-botones">
            {boton('Salir de mi cuenta', () => cerrar(salirDeCuenta))}
            {boton('Borrar mi cuenta y todo lo mío', () => window.confirm('¿Borrar tu cuenta, tus sellos y tus fotos? No se puede deshacer.') && cerrar(borrarCuenta), 'quiet')}
          </div>
        ) : (
          <div className="pas-botones">
            {sesion.tipo === 'afuera' ? boton('Guardarlo en una cuenta', () => ir({ tipo: 'entrar' })) : null}
            {boton('Borrar mi pasaporte', () => { if (window.confirm('¿Borrar tu pasaporte y todos sus sellos de este celular? No se puede deshacer.')) { guardar(ESTADO_VACIO); setBorrador({ usuario: '', animal: 'carpincho' }); ir(PASAPORTE); } }, 'quiet')}
          </div>
        )}
      </>
    );
  } else if (p.tipo === 'lugar' && buscar(p.id)) {
    const l = buscar(p.id)!;
    const ficha = FICHAS[l.id]!;
    cuerpo = (
      <>
        {atras('barrio')}
        <div className="pas-encabezado">
          <div>
            {h1(l.nombre)}
            <p>
              {ficha.pista} <span className="pas-donde">{ficha.donde}.</span>
            </p>
          </div>
          <SelloSuelto lugar={l} />
        </div>
        <MapaLugares lugares={soloEse} sellos={estado.sellos} nombre={`Dónde queda ${l.nombre}`} />
        <div className="pas-botones pas-botones--dos">
          <a className="btn btn--primary" href={comoLlegar(l)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="juego" data-ev-id="pasaporche">
            Cómo llegar
          </a>
          <Link className="btn btn--secondary" to={`/lugares/${ficha.guia}`}>
            Ver en la guía
          </Link>
        </div>
        <div className="pas-botones">{boton('Ya estoy acá: hacer check-in', () => void checkIn())}</div>
        <p className="pas-chico">El sello se gana a menos de {RADIO_METROS} metros del lugar.</p>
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
    const sigue = p.nuevo && p.desde ? proximo(p.desde, activosHoy(estado, hoy), estado.sellos) : null;
    const sacar = (
      <label className={'btn btn--secondary pas-foto'}>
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
            if (cuenta) void subirFoto(l, archivo);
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
        {p.nuevo ? null : atras('barrio')}
        {h1(oro && ultima?.lugar === l.id ? '¡Sello dorado!' : p.nuevo ? '¡Felicitaciones!' : l.nombre)}
        {p.nuevo ? (
          <p>
            Sellaste <strong>{l.nombre}</strong>.
          </p>
        ) : null}
        <div className={p.nuevo ? 'pas-golpe' : undefined} key={String(oro)}>
          <SelloSuelto lugar={l} sello={s} />
          {p.nuevo ? <Papelitos /> : null}
        </div>
        <Tramos hechos={v.hechos} total={total} nuevo={p.nuevo} />
        <p className="pas-faltan">
          <strong>{gano ? `¡Ganaste la ${licencia} clase ${gano.clase}!` : festejo(v.hechos, total, nombre)}</strong>
        </p>
        {p.nuevo && !gano && nivel(juntados).sellos === juntados ? (
          <p className="pas-nivel">Nivel nuevo: <strong>{nivel(juntados).nombre}</strong></p>
        ) : null}
        {oro ? null : <p>{s.fotos ? 'Una foto más y tu sello es dorado.' : suben ? 'Con 2 fotos pasa a dorado: una te queda de recuerdo y la otra puede salir en la guía.' : 'Con 2 fotos, tu sello pasa a dorado. Las fotos no quedan guardadas: compartilas antes de salir.'}</p>}
        <p role="status">{aviso}</p>
        <div className="pas-botones">
          {pendiente && !ocupado ? (
            <button type="button" className="btn btn--primary" onClick={() => void subirFoto(l, pendiente)}>
              Reintentar con la misma foto
            </button>
          ) : null}
          {oro ? null : sacar}
          <button type="button" className="btn btn--secondary" onClick={() => void compartir(l, conFoto ? undefined : mias[0]?.id)}>
            {conFoto || mias.length ? 'Compartir mi foto' : 'Compartir mi sello'}
          </button>
          {oro && suben && s.fotos < FOTOS_POR_LUGAR ? sacar : null}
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
        {p.nuevo ? <div className="pas-fija">{boton(gano ? 'Ver mi licencia' : 'Seguir', () => (setVerMapa(false), ir({ tipo: 'barrio', id: barrio })), 'primary')}</div> : null}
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
  } else if (!titular) {
    cuerpo = (
      <>
        <div className="pas-portada">
          <Tapa />
          <div>
            {h1('Sacá tu pasaporte porteño')}
            <p>Visitá los lugares de cada barrio, sellá cada uno y ganá su licencia.</p>
          </div>
        </div>
        <div className="pas-botones">
          {boton(juntados ? 'Sacar mi pasaporte y guardar mis sellos' : 'Sacar mi pasaporte', () => ir(sesion.tipo === 'alta' ? alta : { tipo: 'crear', paso: 1 }), 'primary')}
          {sesion.tipo === 'afuera' ? boton('Ya tengo pasaporte', () => ir({ tipo: 'entrar' })) : null}
        </div>
        {sinEntrar && sesion.tipo === 'afuera' ? <p role="status">No se completó la entrada con Google. Probá de nuevo.</p> : null}
        <p className="pas-chico pas-centro">Gratis y en menos de un minuto.</p>
        <h2>Cómo se juega</h2>
        <ol className="pas-reglas">
          <li>
            <strong>Sacás tu pasaporte.</strong> Elegís avatar y nombre, y firmás.
          </li>
          <li>
            <strong>Vas y sellás.</strong> En cada lugar hacés check-in con el celular y te llevás su sello. Con 2 fotos, es dorado.
          </li>
          <li>
            <strong>Ganás la licencia del barrio.</strong> Son 10 sellos por barrio. Hoy están Palermo, Recoleta y San Telmo.
          </li>
        </ol>
      </>
    );
  } else if (p.tipo === 'barrio') {
    // La primera foto de cada lugar es la de recuerdo.
    const recuerdos = cuenta && servicios().fotos ? fotos.filter((f, i) => buscar(f.lugar)?.barrio === barrio && estado.sellos[f.lugar]?.fotos && fotos.findIndex((g) => g.lugar === f.lugar) === i) : [];
    const nuevos = v.segunda === 'abierta' ? activos.filter((l) => l.tanda === 2 && !estado.sellos[l.id]).length : 0;
    cuerpo = (
      <>
        {atras('pasaporte')}
        {h1(licencia)}
        <Tramos hechos={v.hechos} total={total} />
        <p>
          {nuevos === 5
            ? `${nombre} abrió 5 lugares nuevos. Tus 10 sellos siguen acá.`
            : v.hechos === total && v.segunda !== 'cerrada'
              ? `Completaste todo lo que hay en ${nombre}.`
              : v.segunda === 'cerrada'
                ? `En ${v.faltanDias} ${v.faltanDias === 1 ? 'día' : 'días'} se abren 5 lugares nuevos.`
                : v.hechos
                  ? `${teQuedan(total - v.hechos)} para ganarla.`
                  : '10 lugares, en el orden que quieras.'} Tocá un {verMapa ? 'punto' : 'sello'} para ver dónde queda.
        </p>
        {v.licencia ? (
          <>
            <div ref={marco}>
              <LicenciaBarrio barrio={nombre} licencia={v.licencia} titular={titular} hechos={v.hechos} total={total} />
            </div>
            {v.licencia.vigente ? <div className="pas-botones">{boton('Compartir mi licencia', () => void compartirLicencia(v.licencia!), v.hechos < total ? 'secondary' : 'primary')}</div> : null}
            {v.licencia.clase === 'A' && v.segunda === 'abierta' ? (
              <p>
                <strong>Sumá los 5 nuevos y pasás a clase B, por 120 días.</strong>
              </p>
            ) : null}
          </>
        ) : null}
        <div className="pas-vistas" role="group" aria-label="Cómo ver los lugares">
          <button type="button" aria-pressed={!verMapa} onClick={() => setVerMapa(false)}>
            Sellos
          </button>
          <button type="button" aria-pressed={verMapa} onClick={() => setVerMapa(true)}>
            Mapa
          </button>
        </div>
        {verMapa ? (
          <>
            <div className="pas-punto" role="status">
              {punto && buscar(punto) ? (
                <>
                  <span>
                    <strong>{buscar(punto)!.nombre}</strong>
                    {FICHAS[punto]!.pista}
                  </span>
                  {boton('Ver', () => ver(punto))}
                </>
              ) : (
                <span>Cada punto es un lugar para sellar.</span>
              )}
            </div>
            <MapaLugares lugares={activos} sellos={estado.sellos} alTocar={setPunto} nombre={`Los lugares de ${nombre} en el mapa`} />
          </>
        ) : (
          <div ref={v.licencia ? undefined : marco} className="pas-hojas-sellos">
            {v.segunda === 'abierta' ? <Pagina barrio={barrio} sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
            <Pagina barrio={barrio} sellos={estado.sellos} tanda={1} vista={v} alTocar={ver} />
            {v.segunda === 'cerrada' ? <Pagina barrio={barrio} sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
          </div>
        )}
        <p className="pas-chico">Plateado: fuiste. Dorado: además sacaste 2 fotos.</p>
        <p role="status">{aviso}</p>
        {v.licencia || !v.hechos || verMapa ? null : <div className="pas-botones">{boton('Compartir mis sellos', () => void compartirBarrio())}</div>}
        {v.hechos < total ? <div className="pas-fija">{boton('Hacer check-in', () => void checkIn(), 'primary')}</div> : null}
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
      </>
    );
  } else {
    const sigue = nivelSiguiente(juntados);
    cuerpo = (
      <>
        {h1('Tu pasaporte')}
        <div ref={marco}>
          <Librito
            hojas={[
              {
                nombre: 'Datos',
                contenido: (
                  <>
                    <HojaDatos titular={titular} sellos={juntados} licencias={ganadas} />
                    {sigue ? (
                      <p>
                        {sigue.sellos - juntados === 1 ? 'Con 1 sello más pasás' : `Con ${sigue.sellos - juntados} sellos más pasás`} al nivel <strong>{sigue.nombre}</strong>.
                      </p>
                    ) : null}
                    <p>Pasá la hoja: cada barrio es una licencia para ganar.</p>
                  </>
                ),
              },
              ...BARRIOS.map((b) => {
                const w = armarVista(estado, hoy, b.id);
                return {
                  nombre: b.nombre,
                  contenido: (
                    <>
                      {w.licencia ? <LicenciaBarrio barrio={b.nombre} licencia={w.licencia} titular={titular} hechos={w.hechos} total={w.activos.length} /> : <Pagina barrio={b.id} sellos={estado.sellos} tanda={1} vista={w} />}
                      <button type="button" className="btn btn--primary" onClick={() => ir({ tipo: 'barrio', id: b.id })}>
                        {w.hechos === w.activos.length ? `Ver ${b.nombre}` : w.hechos ? `Seguir con ${b.nombre}` : `Empezar ${b.nombre}`}
                      </button>
                    </>
                  ),
                };
              }),
            ]}
          />
        </div>
        <p role="status">{aviso}</p>
        <div className="pas-botones">
          {boton('Compartir mi pasaporte', () => void compartirPasaporte())}
          {boton(sesion.tipo === 'alta' ? 'Terminar de crear mi cuenta' : 'Mis datos', () => (sesion.tipo === 'alta' ? (setDespues(false), setP(PASAPORTE)) : ir({ tipo: 'cuenta' })), 'quiet')}
        </div>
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
            <button type="button" className="btn btn--secondary" onClick={() => guardar(activos.reduce((e, l, i) => (i % 3 === 1 ? sellar(e, l.id, hoy) : sumarFoto(sumarFoto(sellar(e, l.id, hoy), l.id), l.id)), leer()))}>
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

  // Mientras se crea y se aprende, la pantalla es solo el juego: sin menús del sitio ni pie.
  const flujo = p.tipo === 'crear' || p.tipo === 'emitido' || p.tipo === 'practica' || (p.tipo === 'sello' && p.nuevo);

  return (
    <>
      {p.tipo === 'pasaporte' ? <Breadcrumbs trail={[['Juegos', '/juegos']]} /> : null}
      <div className={`pas${flujo ? ' pas--flujo' : ''}`}>
        <FiltroTinta />
        {cuerpo}
        <p className="pas-chico pas-beta">
          Beta. Tu ubicación se usa solo al hacer check-in.{' '}
          {cuenta || sesion.tipo === 'cargando' || sesion.tipo === 'caida' ? 'Tu pasaporte queda en tu cuenta.' : 'Tu pasaporte queda en este navegador: si borrás sus datos, se pierde.'}
        </p>
      </div>
    </>
  );
}
