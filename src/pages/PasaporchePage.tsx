import './PasaporchePage.css';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { trackEvent } from '../analytics/analytics';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { whatsappHref } from '../domain/shareLinks';
import { Link } from '../router';
import { hoyBA } from '../juegos/desafio';
import {
  ENTRAR,
  APAGADA,
  borrarCuenta,
  cambiarAnimal,
  cambiarUsuario,
  conectar,
  crearCuenta,
  elegirRecuerdo,
  fotoEnCuenta,
  leerSesion,
  misFotos,
  quitarFoto,
  rutaFoto,
  rutaRecuerdo,
  salirDeCuenta,
  sellarEnCuenta,
  servicios,
  suscribirSesion,
  type FotoGuardada,
} from '../juegos/pasaporche/cuenta';
import { Alta, CampoUsuario, ElegirAnimal, guardarBorrador, leerBorrador, type Borrador, type Paso } from '../juegos/pasaporche/Alta';
import { Apertura, FiltroTinta, HojaDatos, LicenciaBarrio, Mira, Pagina, Racha, SelloSuelto, Tapa, Tramos } from '../juegos/pasaporche/dibujos';
import { FICHAS } from '../juegos/pasaporche/fichas';
import { Librito, type Hoja } from '../juegos/pasaporche/Librito';
import { guardar, leer, suscribir } from '../juegos/pasaporche/guardado';
import { BARRIOS, LUGARES, lugar as buscar, nombreDe, type BarrioId, type Lugar, type Punto } from '../juegos/pasaporche/lugares';
import { MapaLugares } from '../juegos/pasaporche/MapaLugares';
import { Practica, type PasoPractica } from '../juegos/pasaporche/Practica';
import { festejo, nivel, teQuedan } from '../juegos/pasaporche/niveles';
import { FOTOS_POR_LUGAR, USUARIO, type AnimalId } from '../juegos/pasaporche/reglasCuenta';
import {
  ESTADO_VACIO,
  RADIO_METROS,
  anotar,
  distancia,
  esDorado,
  fechaCorta,
  informe,
  proximo,
  racha,
  RACHA_MINIMA,
  sellar,
  sumarDias,
  sumarFoto,
  textoDistancia,
  CERCA_METROS,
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
  | { tipo: 'permiso' }
  | { tipo: 'entrar' }
  | { tipo: 'cuenta' }
  | { tipo: 'resultado'; r: Resultado; lectura: Lectura; /** Otros lugares que sí se pueden sellar desde acá, cuando se pidió uno puntual que quedó lejos. */ otros?: Lugar[] }
  | { tipo: 'lugar'; id: string }
  | { tipo: 'sello'; id: string; nuevo: boolean; /** Dónde estaba al sellar: solo en la memoria de esta página, para mostrar el próximo lugar. */ desde?: Punto };

/** Para qué se pidió la ubicación, y desde dónde: así «Probar de nuevo» repite lo mismo y «Volver» vuelve ahí. */
type Pedido = { para: 'checkin' | 'cerca'; lugar?: string; desde: 'pasaporte' | 'barrio' | 'lugar' };

const PASAPORTE: Pantalla = { tipo: 'pasaporte' };
/** Las que quedan en el historial: el botón Atrás del celular vuelve por el juego, no se sale de él. */
const QUEDAN = ['pasaporte', 'barrio', 'lugar', 'sello', 'cuenta'];
type Guardada = { p: Pantalla; antes: string } | undefined;
const enHistorial = () => (window.history.state as { pas?: Guardada } | null)?.pas;
const leerHistorial = () => enHistorial()?.p ?? null;
const ESPERA_MS = 10_000;
const PRECISION_BUENA = 20;
/** Para saber qué queda cerca alcanza con menos: no hay que esperar tanto. */
const PRECISION_CERCA = 100;

/** Los nombres de cada menú salen de la ayuda de Apple y de Google (29/12/2026). */
const PASOS_PERMISO = [
  {
    celular: 'iPhone',
    es: /iPhone|iPad|iPod/,
    pasos: [
      <>En tu iPhone, abrí <strong>Configuración</strong>, <strong>Privacidad y seguridad</strong>, <strong>Localización</strong>.</>,
      <>Prendela, tocá <strong>Sitios web de Safari</strong> y elegí cualquiera menos <strong>Nunca</strong>. Si usás Chrome, buscá Chrome en esa lista.</>,
      <>Volvé acá, recargá la página y probá otra vez. Cuando te pregunte, tocá <strong>Permitir</strong>.</>,
    ],
  },
  {
    celular: 'Android',
    es: /Android/,
    pasos: [
      <>En Chrome, tocá los <strong>tres puntitos</strong> de arriba y después <strong>Controles del sitio</strong>.</>,
      <>Entrá en <strong>Permisos</strong>, tocá <strong>Ubicación</strong> y elegí <strong>Permitir</strong>.</>,
      <>Fijate que la ubicación del celular esté prendida, volvé acá y probá de nuevo.</>,
    ],
  },
];
/** Los pasos del celular de cada uno; si no se reconoce, se muestran los dos. */
const pasosPermiso = () => {
  const suyo = PASOS_PERMISO.filter((x) => x.es.test(navigator.userAgent));
  return suyo.length === 1 ? suyo : PASOS_PERMISO;
};
class SinPermiso extends Error {}

/** Escucha el GPS hasta 10 segundos y se queda con la lectura más precisa: la primera suele venir de las antenas. */
function leerUbicacion(buena: number): { promesa: Promise<Lectura>; cancelar: () => void } {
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
        if (mejor.precision <= buena) terminar();
      },
      (e) => {
        if (e.code !== e.PERMISSION_DENIED) return; // sin señal todavía: se espera hasta el final
        cerrar();
        mal(new SinPermiso());
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: ESPERA_MS },
    );
  });
  return { promesa, cancelar: () => cancelar() };
}

const ahora = () => new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');

const comoLlegar = (l: Lugar) => `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${l.contorno[0]![0]},${l.contorno[0]![1]}`;

const aCuanto = (yo: Punto, l: Lugar) => {
  const m = Math.round(distancia(yo, l.contorno));
  return m <= RADIO_METROS ? 'Ya estás ahí: hacé check-in.' : `A ${textoDistancia(m < 1000 ? Math.round(m / 10) * 10 : m)} en línea recta.`;
};

const sinCambios = () => () => {};
/** Los atajos de prueba (sellar sin ir, adelantar días) solo se ven con ?prueba en la dirección. */
const conAtajos = () => new URLSearchParams(window.location.search).has('prueba');

/** Google volvió sin entrada: la persona canceló o el pedido venció. */
const volvioSinEntrar = () => new URLSearchParams(window.location.search).get('entrada') === 'no';
/** El navegador que Instagram, Facebook o TikTok abren adentro suyo: Google no deja registrarse y lo guardado no pasa a Chrome ni a Safari. */
const navegadorPrestado = () => /Instagram|FBAN|FBAV|FB_IAB|Barcelona|musical_ly|BytedanceWebview|TikTok/i.test(navigator.userAgent);
/** La entrada se abre a todos cuando la abogada apruebe los términos. Hasta entonces, solo con ?prueba. */
const ENTRADA_PUBLICA = false;

const Papelitos = () => (
  <div className="pas-papelitos" aria-hidden="true">
    {Array.from({ length: 14 }, (_, i) => (
      <i key={i} />
    ))}
  </div>
);

/** Por dónde se comparte. WhatsApp se abre directo; a Instagram se llega por el menú del celular: Meta no deja abrir una historia desde una página. */
type Red = 'instagram' | 'whatsapp';
const JUEGO = 'https://www.chehagamos.com/juegos/pasaporche';
/** Los dos botones de cada logro (dueño, 30/12/2026: «todo lo que el usuario gana tiene que ser viralizado»). */
const Compartilo = ({ titulo, alTocar }: { titulo: string; alTocar: (red: Red) => void }) => (
  <div className="pas-compartir" role="group" aria-label={titulo}>
    <p>{titulo}</p>
    <button type="button" className="btn btn--secondary" onClick={() => alTocar('instagram')}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
      Instagram
    </button>
    <button type="button" className="btn btn--secondary" onClick={() => alTocar('whatsapp')}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M3 21l1.6-4.6A9 9 0 1 1 8 19.6Z" />
        <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-2-2.2-1-1 1c-1.2-.5-2-1.3-2.5-2.5l1-1-1-2.2Z" />
      </svg>
      WhatsApp
    </button>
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
  const prestado = useSyncExternalStore(sinCambios, navegadorPrestado, () => false);
  const [ocupado, setOcupado] = useState(false);
  const [pedido, setPedido] = useState<Pedido>({ para: 'checkin', desde: 'pasaporte' });
  /** Dónde está la persona, para marcarla en el mapa. Solo en la memoria de esta página. */
  const [yo, setYo] = useState<Punto | null>(null);
  const atajos = useSyncExternalStore(sinCambios, conAtajos, () => false);
  const [pantalla, setP] = useState<Pantalla | null>(null);
  const deAntes = useSyncExternalStore(sinCambios, leerHistorial, () => null);
  const [borrador, setBorrador] = useState<Borrador>(() => (typeof window === 'undefined' ? { usuario: '', animal: 'carpincho' } : leerBorrador()));
  /** Volvió de Google sin terminar: sigue el alta enseguida, salvo que elija dejarla para después. */
  const [despues, setDespues] = useState(false);
  const [emitiendo, setEmitiendo] = useState(false);
  /** El usuario que se está escribiendo en «Editar mi Pasaporche»; null = el que ya tiene. */
  const [nuevoUsuario, setNuevoUsuario] = useState<string | null>(null);
  const [malUsuario, setMalUsuario] = useState(false);
  const [guardado, setGuardado] = useState(false);
  /** En qué hoja está abierto el librito; 0 = cerrado. Se vuelve a la misma hoja. */
  const [hoja, setHoja] = useState(0);
  const [verMapa, setVerMapa] = useState(false);
  /** El punto tocado en el mapa: primero dice cuál es, después se abre. */
  const [punto, setPunto] = useState<string | null>(null);
  const elegida = pantalla ?? deAntes ?? PASAPORTE;
  const alta = useMemo<Pantalla>(() => ({ tipo: 'crear', paso: borrador.usuario ? 3 : 1 }), [borrador.usuario]);
  // Mientras se emite sigue el alta: con la cuenta recién creada, si no, el Pasaporche se vería antes de la entrega.
  // Sin Pasaporche no hay nada que abrir: queda la tapa, con la invitación a sacarlo.
  const p = elegida.tipo === 'pasaporte' && ((sesion.tipo === 'alta' && !despues) || emitiendo) ? alta : !titular && QUEDAN.includes(elegida.tipo) ? PASAPORTE : elegida;
  const [aviso, setAviso] = useState('');
  const [fotos, setFotos] = useState<FotoGuardada[]>([]);
  /** La última foto sacada, solo en la memoria de esta página: sirve para compartirla, con o sin cuenta. */
  const [ultima, setUltima] = useState<{ lugar: string; foto: Blob } | null>(null);
  /** La foto que no llegó al servidor, para reintentar sin sacarla de nuevo. */
  const [pendiente, setPendiente] = useState<File | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  /** La última imagen armada para compartir. */
  const lista = useRef<{ clave: string; archivo: File } | null>(null);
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
  const faltaAlgo = activosHoy(estado, hoy).some((l) => !estado.sellos[l.id]);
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

  // Las fotos se buscan recién al abrir un sello o el Pasaporche, y solo si hay alguna.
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
    if (x.tipo !== 'barrio' && x.tipo !== 'lugar') setYo(null);
    const suyo = x.tipo === 'barrio' ? x.id : x.tipo === 'lugar' || x.tipo === 'sello' ? buscar(x.id)?.barrio : undefined;
    if (suyo) {
      setUltimo(suyo);
      // Cada barrio ocupa su hoja y, si ya tiene licencia, una más.
      const i = BARRIOS.findIndex((b) => b.id === suyo);
      setHoja(2 + i + BARRIOS.slice(0, i).filter((b) => armarVista(estado, hoy, b.id).licencia).length);
    }
    if (sesion.tipo === 'alta' && x.tipo === 'pasaporte') setDespues(true);
    setNuevoUsuario(null);
    setMalUsuario(false);
    setGuardado(false);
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
    setEmitiendo(false);
    navigator.vibrate?.(80);
    setP({ tipo: 'emitido', abierto: false });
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
  const checkIn = async (id?: string, desde: Pedido['desde'] = id ? 'lugar' : 'barrio') => {
    ir({ tipo: 'buscando' });
    setPedido({ para: 'checkin', lugar: id, desde });
    const lectura = leerUbicacion(PRECISION_BUENA);
    cancelar.current = lectura.cancelar;
    try {
      const l = await lectura.promesa;
      const activos = activosHoy(estado, hoy);
      const faltan = activos.filter((x) => !estado.sellos[x.id]);
      const aca = ubicar(l, activos);
      const elegido = id ? buscar(id) : undefined;
      // Si se pidió un lugar, se contesta sobre ese; si no, está lejos de todo y se muestra el más cercano sin sellar.
      const r = elegido ? ubicar(l, [elegido]) : aca.tipo === 'lejos' && faltan.length ? ubicar(l, faltan) : aca;
      // Para la prueba se anota siempre el lugar más cercano (o el pedido), aunque la señal sea mala.
      const cerca = ubicar({ ...l, precision: 0 }, elegido ? [elegido] : activos);
      const primero = cerca.tipo === 'aca' ? cerca.opciones[0]! : cerca.tipo === 'lejos' ? cerca : null;
      if (primero) guardar(anotar(leer(), { lugar: primero.lugar.nombre, metros: primero.metros, precision: Math.round(l.precision), hora: ahora(), valio: r.tipo === 'aca' }));
      const sellables = (x: Resultado) => (x.tipo === 'aca' ? x.opciones.map((o) => o.lugar).filter((o) => !estado.sellos[o.id]) : []);
      const resultado: Pantalla = { tipo: 'resultado', r, lectura: l, otros: r.tipo === 'lejos' ? sellables(aca) : undefined };
      const posibles = sellables(r);
      if (posibles.length !== 1) return setP(resultado);
      // Un solo lugar posible: se sella de una (dueño, 30/12/2026). Si el servidor no contesta, queda el botón para reintentar.
      try {
        await poner(posibles[0]!, l);
      } catch (e) {
        setP(resultado);
        setAviso(e instanceof Error ? e.message : 'No se pudo guardar. Probá de nuevo.');
      }
    } catch (e) {
      sinUbicacion(e);
    }
  };
  const sinUbicacion = (e: unknown) => setP(e instanceof SinPermiso ? { tipo: 'permiso' } : { tipo: 'error', texto: e instanceof Error ? e.message : 'No pudimos ver dónde estás.' });
  /** Abre el mapa en el lugar sin sellar que queda más cerca, con la persona marcada. */
  const queTengoCerca = async (desde: Pedido['desde']) => {
    ir({ tipo: 'buscando' });
    setPedido({ para: 'cerca', desde });
    const lectura = leerUbicacion(PRECISION_CERCA);
    cancelar.current = lectura.cancelar;
    try {
      const l = await lectura.promesa;
      if (l.precision > CERCA_METROS) return setP({ tipo: 'resultado', r: { tipo: 'impreciso', precision: Math.round(l.precision) }, lectura: l });
      const x = proximo([l.lat, l.lng], activosHoy(estado, hoy), estado.sellos);
      if (!x) return ir(PASAPORTE);
      medir('cerca');
      setVerMapa(true);
      ir({ tipo: 'barrio', id: x.lugar.barrio });
      setYo([l.lat, l.lng]);
      setPunto(x.lugar.id);
    } catch (e) {
      sinUbicacion(e);
    }
  };
  const repetir = () => void (pedido.para === 'cerca' ? queTengoCerca(pedido.desde) : checkIn(pedido.lugar, pedido.desde));
  /** Comparte un logro. Por WhatsApp va el texto con el link; por Instagram, la imagen, que se arma en el celular. Donde no hay menú para compartir, la guarda. */
  const mandar = async (red: Red, nombre: string, texto: string, label: string, armar: (dibujar: typeof import('../juegos/pasaporche/imagen')) => Promise<Blob>) => {
    const compartido = () => trackEvent('share', { content_type: 'juego', item_id: 'pasaporche', label: `${label}_${red}` });
    if (red === 'whatsapp') {
      window.open(whatsappHref(`${texto} ${JUEGO}`, label), '_blank', 'noopener');
      return compartido();
    }
    setAviso('Preparando la imagen…');
    const clave = `${label}|${nombre}|${texto}`;
    try {
      // Si el celular tardó y pidió tocar de nuevo, la imagen ya está: se comparte al instante.
      let archivo = lista.current?.clave === clave ? lista.current.archivo : null;
      if (!archivo) {
        const blob = await armar(await import('../juegos/pasaporche/imagen'));
        archivo = new File([blob], `pasaporche-${nombre}.${blob.type === 'image/jpeg' ? 'jpg' : 'png'}`, { type: blob.type });
        lista.current = { clave, archivo };
      }
      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo] });
        compartido();
        setAviso('');
        return;
      }
      const url = URL.createObjectURL(archivo);
      const a = document.createElement('a');
      a.href = url;
      a.download = archivo.name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setAviso('Imagen guardada: subila a tu historia.');
      compartido();
    } catch (e) {
      const que = e instanceof DOMException ? e.name : '';
      setAviso(que === 'AbortError' ? '' : que === 'NotAllowedError' ? 'La imagen ya está lista: tocá Instagram otra vez.' : 'No se pudo armar la imagen. Probá de nuevo.');
    }
  };
  const compartir = async (red: Red, l: Lugar, id?: string) => {
    const s = estado.sellos[l.id];
    if (!s) return;
    const propia = ultima?.lugar === l.id;
    const avance = `${v.hechos} de ${v.activos.length}`;
    await mandar(red, `${l.id}-${s.fotos}${id ? `-${id.slice(0, 8)}` : ''}`, `Gané el sello ${esDorado(s) ? 'dorado' : 'plateado'} de ${l.nombre} en mi Pasaporche: ${avance} para la ${licencia}. ¿Sacás el tuyo?`, id || propia ? 'pasaporche_foto' : 'pasaporche_sello', async ({ imagenSello }) => {
      let foto = !id && propia ? ultima.foto : undefined;
      if (id) {
        const r = await fetch(rutaFoto(id));
        if (!r.ok) throw new Error('Sin foto');
        foto = await r.blob();
      }
      return imagenSello(l, s, `${nombre}: ${avance}`, foto);
    });
  };
  /** Lo que está dibujado en pantalla (el Pasaporche, la página de sellos, la racha o la licencia) sale igual en la imagen. */
  const compartirDibujo = async (red: Red, clase: string, nombre: string, texto: string, label: string, renglones: readonly string[]) => {
    const dibujo = (marco.current ?? titulo.current?.closest('.pas'))?.querySelector<SVGSVGElement>(clase);
    if (dibujo) await mandar(red, nombre, texto, label, ({ imagenDibujo }) => imagenDibujo(dibujo, renglones));
  };
  const redes = (tituloRedes: string, accion: (red: Red) => Promise<void>) => <Compartilo titulo={tituloRedes} alTocar={(red) => void accion(red)} />;
  const compartirPasaporte = (red: Red) =>
    compartirDibujo(red, '.pas-datos', 'pasaporche', juntados ? `Este es mi Pasaporche: ya tengo ${juntados} ${juntados === 1 ? 'sello' : 'sellos'}. ¿Sacás el tuyo?` : 'Saqué mi Pasaporche para juntar sellos por Buenos Aires. ¿Sacás el tuyo?', 'pasaporche_pasaporte', [
      `Nivel: ${nivel(juntados).nombre}`,
      'Un sello por cada lugar que piso',
    ]);
  const compartirBarrio = (red: Red) => compartirDibujo(red, '.pas-pagina', barrio, `Voy por la ${licencia}: ${v.hechos} de ${total} sellos en mi Pasaporche. ¿Sacás el tuyo?`, 'pasaporche_barrio', [licencia, `${v.hechos} de ${total} sellos`]);
  const compartirLicencia = (red: Red, { clase, sellos, dorada }: Licencia) =>
    compartirDibujo(red, '.pas-licencia', `licencia-${barrio}`, `Gané la ${licencia} ${dorada ? 'dorada' : 'plateada'} en el Pasaporche: sellé ${sellos} lugares del barrio. ¿Sacás el tuyo?`, 'pasaporche_licencia', [`${licencia} clase ${clase}`, `Sellé ${sellos} lugares de ${nombre}`]);
  const compartirRacha = (red: Red, dias: number) =>
    compartirDibujo(red, '.pas-racha', `racha-${dias}`, `Llevo ${dias} días seguidos sumando sellos en mi Pasaporche. ¿Me seguís el ritmo?`, 'pasaporche_racha', [`${dias} días seguidos`, 'Un sello nuevo por día']);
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
  const origen = pedido.desde === 'lugar' ? buscar(pedido.lugar ?? '') : undefined;
  const volverA = () => ir(origen ? { tipo: 'lugar', id: origen.id } : pedido.desde === 'pasaporte' ? PASAPORTE : { tipo: 'barrio', id: barrio });
  const volver = boton(`Volver a ${origen ? origen.nombre : pedido.desde === 'pasaporte' ? 'mi Pasaporche' : nombre}`, volverA);
  const otroNavegador = prestado ? (
    <section className="pas-permiso">
      <h2>Mejor en Chrome o Safari</h2>
      <p>Abriste el juego adentro de otra red. Pasalo a tu navegador así tus sellos no se pierden: copiá el link, abrí Chrome o Safari y pegalo.</p>
      <div className="pas-botones">
        {boton('Copiar el link', () => void navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}${atajos ? '?prueba=1' : ''}`).then(() => setCopiado('Link copiado.'), () => setCopiado('No se pudo copiar: escribí chehagamos.com/juegos en tu navegador.')))}
      </div>
      <p role="status">{copiado}</p>
    </section>
  ) : null;
  const atras = (a: 'pasaporte' | 'barrio') => (
    <button type="button" className="pas-atras" onClick={() => subir(a)}>
      <span aria-hidden="true">←</span> {a === 'barrio' ? nombre : 'Mi Pasaporche'}
    </button>
  );
  // Google no abre adentro de Instagram: ahí, en lugar del botón, va cómo seguir en el navegador.
  const google = otroNavegador ?? (
    <a className="btn btn--secondary pas-google" href={ENTRAR}>
      <LogoGoogle />
      {p.tipo === 'crear' ? 'Registrarme con Google' : 'Continuar con Google'}
    </a>
  );

  let cuerpo;
  if (sesion.tipo === 'cargando') {
    cuerpo = (
      <>
        {h1('Abriendo tu Pasaporche')}
        <progress className="pas-avance" aria-label="Abriendo tu Pasaporche" />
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
        <p role="status">Si tu celular te pregunta, tocá <strong>Permitir</strong>. Tarda hasta 10 segundos.</p>
        <progress className="pas-avance" aria-label="Buscando tu ubicación" />
        <div className="pas-botones">
          <button type="button" className="btn btn--secondary" onClick={volverA}>
            Cancelar
          </button>
        </div>
      </>
    );
  } else if (p.tipo === 'permiso') {
    cuerpo = (
      <>
        {h1('Falta tu permiso')}
        <p>{pedido.para === 'cerca' ? 'Para mostrarte qué tenés cerca, el juego tiene que ver dónde estás.' : 'Para sellar, el juego tiene que ver que estás en el lugar.'} Se arregla así:</p>
        {otroNavegador}
        {pasosPermiso().map(({ celular, pasos }) => (
          <section key={celular} className="pas-permiso">
            <h2>En {celular}</h2>
            <ol>
              {pasos.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ol>
          </section>
        ))}
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={repetir}>
            Probar de nuevo
          </button>
          {volver}
        </div>
      </>
    );
  } else if (p.tipo === 'error') {
    cuerpo = (
      <>
        {h1('No pudimos ubicarte')}
        <p>{p.texto}</p>
        <div className="pas-botones">
          <button type="button" className="btn btn--primary" onClick={repetir}>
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
            <button type="button" className="btn btn--primary" onClick={repetir}>
              Probar de nuevo
            </button>
            {volver}
          </div>
        </>
      ) : r.tipo === 'lejos' ? (
        <>
          {h1(r.metros <= 200 ? 'Te falta un poquito' : origen ? 'Todavía estás lejos' : `El más cercano: ${r.lugar.nombre}`)}
          <Mira lugar={r.lugar} adentro={false} />
          <p>
            {r.lugar.nombre} está a {textoDistancia(r.metros)}. {r.metros <= 200 ? `Acercate unos ${Math.ceil((r.metros - RADIO_METROS) / 10) * 10} metros más y probá de nuevo.` : `El sello vale a menos de ${RADIO_METROS} metros.`}
          </p>
          <div className="pas-botones">
            <button type="button" className="btn btn--primary" onClick={repetir}>
              Probar de nuevo
            </button>
            <a className="btn btn--secondary" href={comoLlegar(r.lugar)} target="_blank" rel="noopener noreferrer">
              Cómo llegar
            </a>
            {p.otros?.map((l) => (
              <button key={l.id} type="button" className="btn btn--secondary" disabled={ocupado} onClick={() => void guardando(() => poner(l, p.lectura))}>
                Estás en {l.nombre}: sellarlo
              </button>
            ))}
            {volver}
          </div>
          <p role="status">{aviso}</p>
        </>
      ) : (
        <>
          {h1(r.opciones.every((o) => estado.sellos[o.lugar.id]) ? 'Este sello ya es tuyo' : r.opciones.length > 1 ? '¿Dónde estás?' : `Llegaste: ${r.opciones[0]!.lugar.nombre}`)}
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
    const registro =
      sesion.tipo === 'alta' ? (
        <form
          className="pas-alta"
          onSubmit={(e) => {
            e.preventDefault();
            void guardando(async () => {
              setEmitiendo(true);
              try {
                await crearCuenta(borrador.usuario, borrador.animal);
                emitir();
              } finally {
                setEmitiendo(false);
              }
            });
          }}
        >
          <p>Usamos solo tus datos básicos para crear tu cuenta.</p>
          <label className="pas-casilla">
            <input type="checkbox" name="acepto" required />
            <span>
              Tengo 18 años o más y acepto los <a href="/terminos" target="_blank" rel="noopener">Términos</a> y la{' '}
              <a href="/privacidad" target="_blank" rel="noopener">Política de privacidad</a>.
            </span>
          </label>
          <p role="status">{aviso}</p>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado}>
              Emitir mi Pasaporche
            </button>
            <Link className="btn btn--quiet" to="/">
              Volver a la guía
            </Link>
          </div>
        </form>
      ) : sesion.tipo === 'afuera' ? (
        <>
          <p>Tu Pasaporche queda guardado, aunque cambies de celular.</p>
          <div className="pas-botones">
            {google}
            <Link className="btn btn--quiet" to="/">
              Volver a la guía
            </Link>
          </div>
          <p className="pas-chico">Usamos solo tus datos básicos para crear tu cuenta.</p>
        </>
      ) : (
        <>
          <p>Ya está casi listo. Los sellos, después, se ganan en la calle.</p>
          <div className="pas-botones">{boton('Emitir mi Pasaporche', emitirAca, 'primary')}</div>
        </>
      );
    cuerpo = <Alta paso={p.paso} borrador={borrador} hoy={hoy} titulo={titulo} alCambiar={cambiarBorrador} alPaso={(paso) => ir({ tipo: 'crear', paso })} alSalir={() => ir(PASAPORTE)} registro={registro} />;
  } else if (p.tipo === 'emitido' && titular) {
    // La entrega: llega cerrado, la persona lo abre y adentro está su hoja, con el sello de emitido.
    cuerpo = (
      <>
        {h1(p.abierto ? '¡Ya es tuyo!' : 'Acá está tu Pasaporche')}
        {p.abierto ? (
          <div className="pas-estreno" ref={marco}>
            <Apertura>
              <HojaDatos titular={titular} sellos={juntados} licencias={ganadas} />
              <strong className="pas-emitido" aria-hidden="true">
                Emitido
              </strong>
            </Apertura>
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
              {redes('Compartí tu Pasaporche', compartirPasaporte)}
            </>
          ) : (
            boton('Abrir mi Pasaporche', () => setP({ tipo: 'emitido', abierto: true }), 'primary')
          )}
        </div>
      </>
    );
  } else if (p.tipo === 'practica' && titular) {
    cuerpo = <Practica paso={p.paso} titular={titular} hoy={hoy} titulo={titulo} alPaso={(paso) => setP({ tipo: 'practica', paso })} alTerminar={() => (setHoja(0), ir(PASAPORTE))} />;
  } else if (p.tipo === 'entrar' && sesion.tipo === 'afuera') {
    cuerpo = (
      <>
        {h1(titular ? 'Guardá tu Pasaporche' : 'Entrá a tu Pasaporche')}
        <p>
          {titular ? 'Con una cuenta, los sellos quedan guardados aunque cambies de celular. Los que juntaste sin cuenta no pasan: se arranca de cero.' : 'Usá la misma cuenta con la que lo sacaste.'}
        </p>
        <div className="pas-botones">
          {google}
        </div>
        <div className="pas-botones">
          {boton('Volver', () => ir(PASAPORTE), 'quiet')}
        </div>
      </>
    );
  } else if (p.tipo === 'cuenta' && titular) {
    const escrito = nuevoUsuario ?? titular.usuario;
    const cerrar = (accion: () => Promise<void>) =>
      void guardando(async () => {
        await accion();
        ir(PASAPORTE);
      });
    cuerpo = (
      <>
        {atras('pasaporte')}
        {h1('Editar mi Pasaporche')}
        <div className="pas-ficha">
          <HojaDatos titular={{ ...titular, usuario: nuevoUsuario ?? titular.usuario }} sellos={juntados} licencias={ganadas} />
        </div>
        <form
          className="pas-alta"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (!USUARIO.test(escrito)) return setMalUsuario(true);
            void guardando(async () => {
              if (cuenta) await cambiarUsuario(escrito);
              else guardar({ ...leer(), titular: { ...titular, usuario: escrito } });
              setNuevoUsuario(null);
              setGuardado(true);
            });
          }}
        >
          <CampoUsuario
            valor={escrito}
            mal={malUsuario}
            alCambiar={(u) => {
              setMalUsuario(false);
              setGuardado(false);
              setAviso('');
              setNuevoUsuario(u);
            }}
          />
          <p role="status">{aviso || (guardado ? 'Listo: tu usuario ya cambió.' : '')}</p>
          <div className="pas-botones">
            <button type="submit" className="btn btn--primary" disabled={ocupado || escrito === titular.usuario}>
              Guardar usuario
            </button>
          </div>
        </form>
        <h2>Tu avatar</h2>
        <ElegirAnimal valor={titular.animal} alElegir={cambiarAvatar} disabled={ocupado} />
        <p className="pas-chico">{cuenta ? 'Tus sellos quedan guardados en tu cuenta.' : 'Tu Pasaporche queda en este celular: si borrás los datos del navegador, se pierde.'}</p>
        <div className="pas-botones">{boton('Ver cómo se juega', () => setP({ tipo: 'practica', paso: 0 }))}</div>
        {cuenta ? (
          <div className="pas-botones">
            {boton('Salir de mi cuenta', () => cerrar(salirDeCuenta))}
            {boton('Borrar mi cuenta y todo lo mío', () => window.confirm('¿Borrar tu cuenta, tus sellos y tus fotos? No se puede deshacer.') && cerrar(borrarCuenta), 'quiet')}
          </div>
        ) : (
          <div className="pas-botones">
            {sesion.tipo === 'afuera' ? boton('Guardarlo en una cuenta', () => ir({ tipo: 'entrar' })) : null}
            {boton('Borrar mi Pasaporche', () => { if (window.confirm('¿Borrar tu Pasaporche y todos sus sellos de este celular? No se puede deshacer.')) { guardar(ESTADO_VACIO); setBorrador({ usuario: '', animal: 'carpincho' }); ir(PASAPORTE); } }, 'quiet')}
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
        <div className={`pas-botones${ficha.guia ? ' pas-botones--dos' : ''}`}>
          <a className="btn btn--primary" href={comoLlegar(l)} target="_blank" rel="noopener noreferrer" data-ev="directions_click" data-ev-type="juego" data-ev-id="pasaporche">
            Cómo llegar
          </a>
          {ficha.guia ? (
            <Link className="btn btn--secondary" to={`/lugares/${ficha.guia}`}>
              Ver en la guía
            </Link>
          ) : null}
        </div>
        <div className="pas-botones">{boton('Ya estoy acá: hacer check-in', () => void checkIn(l.id))}</div>
        <p className="pas-chico">El sello se gana a menos de {RADIO_METROS} metros del lugar. No hace falta entrar ni pagar.</p>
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
    // Con la última foto, la licencia plateada puede pasar a dorada: es otro logro.
    const dorada = !gano && oro && conFoto && v.licencia?.vigente && v.licencia.dorada ? v.licencia : null;
    const logro = gano ?? dorada;
    const seguidos = p.nuevo && Object.values(estado.sellos).filter((x) => x.fecha === hoy).length === 1 ? racha(estado.sellos, hoy) : 0;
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
        {h1(dorada ? '¡Licencia dorada!' : oro && ultima?.lugar === l.id ? '¡Sello dorado!' : p.nuevo ? '¡Felicitaciones!' : l.nombre)}
        {p.nuevo ? (
          <p>
            Sellaste <strong>{l.nombre}</strong>.
          </p>
        ) : null}
        <div className={p.nuevo ? 'pas-golpe' : undefined} key={String(oro)}>
          {logro ? <LicenciaBarrio barrio={nombre} licencia={logro} titular={titular!} hechos={v.hechos} total={total} /> : <SelloSuelto lugar={l} sello={s} />}
          {p.nuevo ? <Papelitos /> : null}
        </div>
        <Tramos hechos={v.hechos} total={total} nuevo={p.nuevo} />
        <p className="pas-faltan">
          <strong>{gano ? `¡Ganaste la ${licencia} clase ${gano.clase}!` : festejo(v.hechos, total, nombre)}</strong>
        </p>
        {p.nuevo && !gano && nivel(juntados).sellos === juntados ? (
          <p className="pas-nivel">Nivel nuevo: <strong>{nivel(juntados).nombre}</strong></p>
        ) : null}
        {oro ? null : <p className="pas-centro">{s.fotos ? 'Una foto más y tu sello pasa a dorado.' : 'Con 2 fotos del lugar, tu sello plateado pasa a dorado.'}</p>}
        <p role="status">{aviso}</p>
        {logro ? redes('Compartí tu licencia', (red) => compartirLicencia(red, logro)) : redes(conFoto || mias.length ? 'Compartí tu foto' : 'Compartí tu sello', (red) => compartir(red, l, conFoto ? undefined : mias[0]?.id))}
        <div className="pas-botones">
          {pendiente && !ocupado ? (
            <button type="button" className="btn btn--primary" onClick={() => void subirFoto(l, pendiente)}>
              Reintentar con la misma foto
            </button>
          ) : null}
          {oro ? null : sacar}
          {oro && suben && s.fotos < FOTOS_POR_LUGAR ? sacar : null}
        </div>
        {p.nuevo ? <div className="pas-fija">{boton(gano ? 'Ver mi licencia' : 'Seguir', () => (setVerMapa(false), ir({ tipo: 'barrio', id: barrio })), 'primary')}</div> : null}
        {seguidos >= RACHA_MINIMA ? (
          <div className="pas-proximo">
            <Racha dias={seguidos} />
            {redes('Compartí tu racha', (red) => compartirRacha(red, seguidos))}
          </div>
        ) : null}
        {p.nuevo && !cuenta && juntados === 1 ? (
          <div className="pas-proximo">
            <p>
              <strong>Tus sellos quedan en este celular.</strong> Si borrás los datos del navegador, se pierden.
            </p>
            {sesion.tipo === 'afuera' ? boton('Guardarlo en una cuenta', () => ir({ tipo: 'entrar' })) : null}
          </div>
        ) : null}
        {sigue ? (
          <div className="pas-proximo">
            <p>
              {sigue.metros <= RADIO_METROS ? 'También estás en: ' : sigue.metros <= CERCA_METROS ? 'Te queda cerca: ' : 'El próximo: '}
              <strong>{sigue.lugar.nombre}</strong>
              {sigue.metros <= RADIO_METROS ? '.' : `, a ${textoDistancia(sigue.metros < 1000 ? Math.round(sigue.metros / 10) * 10 : sigue.metros)} en línea recta.`}
            </p>
            {sigue.metros <= RADIO_METROS ? (
              <button type="button" className="btn btn--secondary" onClick={() => void checkIn(sigue.lugar.id, 'barrio')}>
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
                  <button type="button" className="btn btn--secondary" aria-label={`Compartir la foto ${i + 1}`} onClick={() => void compartir('instagram', l, f.id)}>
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
            ? `Al subir una foto aceptás que Che, hagamos la use en su guía, sus redes y su publicidad. Tu recuerdo queda en el Pasaporche y lo podés cambiar cuando quieras.${s.fotos >= FOTOS_POR_LUGAR ? ' Para sacar otra foto, borrá una.' : ''} Las demás las revisamos: pueden pasar a la guía o borrarse. Sin caras reconocibles.`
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
            {h1('Sacá tu Pasaporche')}
            <p>Salí a caminar y juntá los sellos de cada barrio.</p>
          </div>
        </div>
        <div className="pas-botones">
          {boton(juntados ? 'Sacar mi Pasaporche y guardar mis sellos' : 'Sacar mi Pasaporche', () => ir(sesion.tipo === 'alta' ? alta : { tipo: 'crear', paso: 1 }), 'primary')}
          {sesion.tipo === 'afuera' ? boton('Ya tengo Pasaporche', () => ir({ tipo: 'entrar' })) : null}
        </div>
        {otroNavegador}
        {sinEntrar && sesion.tipo === 'afuera' ? <p role="status">No se completó la entrada con Google. Probá de nuevo.</p> : null}
        <ol className="pas-reglas" aria-label="Cómo se juega">
          <li>Creá tu Pasaporche.</li>
          <li>Andá a un lugar del barrio.</li>
          <li>Hacé check-in y ganá su sello.</li>
        </ol>
        <p>
          <strong>¡Listo, ya estás jugando!</strong> Es gratis. Hoy están Palermo, Recoleta y San Telmo.
        </p>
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
            {v.licencia.vigente ? redes('Compartí tu licencia', (red) => compartirLicencia(red, v.licencia!)) : null}
            {v.licencia.clase === 'A' && v.segunda === 'abierta' ? (
              <p>
                <strong>Sumá los 5 nuevos y pasás a clase B, por 120 días.</strong>
              </p>
            ) : null}
          </>
        ) : null}
        <div className={`pas-botones${faltaAlgo ? ' pas-botones--dos' : ''}`}>
          {boton(verMapa ? 'Ver los sellos' : 'Ver en el mapa', () => setVerMapa(!verMapa))}
          {faltaAlgo ? boton('¿Qué tengo cerca?', () => void queTengoCerca('barrio')) : null}
        </div>
        {verMapa ? (
          <>
            <div className="pas-punto" role="status">
              {punto && buscar(punto) ? (
                <>
                  <span>
                    <strong>{buscar(punto)!.nombre}</strong>
                    {yo ? aCuanto(yo, buscar(punto)!) : FICHAS[punto]!.pista}
                  </span>
                  {boton('Ver', () => ver(punto))}
                </>
              ) : (
                <span>Cada punto es un lugar para sellar.</span>
              )}
            </div>
            <MapaLugares lugares={activos} sellos={estado.sellos} yo={yo} alTocar={setPunto} nombre={`Los lugares de ${nombre} en el mapa`} />
          </>
        ) : (
          <div ref={v.licencia ? undefined : marco} className="pas-hojas-sellos">
            {v.segunda === 'abierta' ? <Pagina barrio={barrio} sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
            <Pagina barrio={barrio} sellos={estado.sellos} tanda={1} vista={v} alTocar={ver} />
            {v.segunda === 'cerrada' ? <Pagina barrio={barrio} sellos={estado.sellos} tanda={2} vista={v} alTocar={ver} /> : null}
          </div>
        )}
        {v.hechos ? <p className="pas-chico">¿Querés un sello dorado? Sacale 2 fotos al lugar.</p> : null}
        <p role="status">{aviso}</p>
        {v.licencia || !v.hechos || verMapa ? null : redes('Compartí tus sellos', compartirBarrio)}
        {v.hechos < total ? <div className="pas-fija">{boton('Hacer check-in', () => void checkIn(undefined, 'barrio'), 'primary')}</div> : null}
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
    const hojas: Hoja[] = [
      {
        id: 'datos',
        nombre: 'Tus datos',
        avance: 'Pasá la hoja y elegí un barrio',
        contenido: <HojaDatos titular={titular} sellos={juntados} licencias={ganadas} />,
        accion: (
          <div className="pas-botones">
            {boton('Editar mi Pasaporche', () => ir({ tipo: 'cuenta' }))}
            {redes('Compartí tu Pasaporche', compartirPasaporte)}
          </div>
        ),
      },
      ...BARRIOS.flatMap((b): Hoja[] => {
        const w = armarVista(estado, hoy, b.id);
        const avance = `${w.hechos} de ${w.activos.length} sellos`;
        const accion = (
          <div className="pas-botones">
            {boton(w.hechos === w.activos.length ? `Ver ${b.nombre}` : w.hechos ? `Seguir con ${b.nombre}` : `Empezar ${b.nombre}`, () => ir({ tipo: 'barrio', id: b.id }))}
          </div>
        );
        const sellos: Hoja = { id: b.id, nombre: b.nombre, avance, contenido: <Pagina cosida barrio={b.id} sellos={estado.sellos} tanda={1} vista={w} alTocar={ver} />, accion };
        if (!w.licencia) return [sellos];
        // La licencia ganada va pegada en la hoja que sigue.
        const pegada = (
          <div className="pas-pegada">
            <LicenciaBarrio barrio={b.nombre} licencia={w.licencia} titular={titular} hechos={w.hechos} total={w.activos.length} />
          </div>
        );
        return [sellos, { id: `licencia-${b.id}`, nombre: `Licencia ${b.nombre}`, avance: `Clase ${w.licencia.clase}`, contenido: pegada, accion }];
      }),
    ];
    cuerpo = (
      <>
        {h1('Tu Pasaporche')}
        <div ref={marco}>
          <Librito
            actual={Math.min(hoja, hojas.length)}
            alPasar={(n) => (setAviso(''), setHoja(n))}
            hojas={hojas}
          />
        </div>
        <p role="status">{aviso}</p>
        {faltaAlgo ? (
          <>
            <div className="pas-botones">{boton('¿Qué tengo cerca?', () => void queTengoCerca('pasaporte'))}</div>
            <div className="pas-fija">{boton('Hacer check-in', () => void checkIn(undefined, 'pasaporte'), 'primary')}</div>
          </>
        ) : null}
        {sesion.tipo === 'alta' ? <div className="pas-botones">{boton('Terminar de crear mi cuenta', () => (setDespues(false), setP(PASAPORTE)), 'quiet')}</div> : null}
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
          Beta · <Link to="/terminos">Términos</Link> · <Link to="/privacidad">Privacidad</Link>
        </p>
      </div>
    </>
  );
}
