import './JuegosPage.css';
import { useMusica } from '../juegos/musica';
import { AvisarAlbus, Cartel, Confeti, PuntosVivos, Racha, SonidoEncendido, rachas } from '../juegos/festejo';
import { AlbusJuego, type ReaccionAlbus } from '../juegos/AlbusJuego';
import { ShareMenu } from '../components/ShareMenu';
import { Opinar } from '../opinion/Opinar';
import { SITE_URL } from '../config/site';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { PageHeading } from '../components/PageHeading';
import { trackEvent } from '../analytics/analytics';
import { FAMOSOS, type Famoso } from '../juegos/famosos';
import {
  BARRIOS,
  COLORES,
  FAMOSO_PATH,
  NOMBRES_SUGERIDOS,
  RONDAS,
  STORAGE_KEY,
  FAMOSO_VIDEO,
  VISTOS_KEY,
  leerVistos,
  sumarVistos,
  pistasFinal,
  alternarAnulada,
  anio,
  anotarVarias,
  avanzar,
  barrioTexto,
  correcciones,
  duracionReal,
  duracionEstimada,
  famoso,
  fuenteTexto,
  ganadorDesempate,
  leerPartida,
  masCercanos,
  mezclar,
  MESES,
  mes,
  nuevaPartida,
  pistas,
  preguntaBarrio,
  primeros,
  puntajes,
  puntajesRonda,
  puntosAnio,
  puntosApuesta,
  puntosCadena,
  puntosPistas,
  puntosQuien,
  retomar,
  rng,
  segundosPorPista,
  topeApuesta,
  verbo,
  PARES_POR_CADENA,
  PREGUNTAS_POR_DEFECTO,
  type CantidadPreguntas,
  type ColorId,
  type Equipo,
  type Jugada,
  type Partida,
  type Tiempo,
} from '../juegos/famosoPorBarrio';

type Nueva = Omit<Jugada, 'n'>;
/** Lo que entrega cada pregunta al resolverse: jugadas y, si se usó, un comodín. */
interface Resolucion {
  jugadas: Nueva[];
  comodin?: { tipo: 'mitad'; equipo: number };
}

const color = (id: ColorId) => COLORES.find((c) => c.id === id) ?? COLORES[0];
const track = (label: string, p?: Partida) =>
  trackEvent('juego', {
    item_id: 'famoso-por-barrio',
    label,
    equipos: p?.config.equipos.length,
    preguntas: p?.config.preguntas,
    tiempo: p?.config.tiempo,
    // Al final, cuánto duró de verdad (para comparar con duracionEstimada; JUE-03 y JUE-06).
    minutos: label === 'fin' && p ? duracionReal(p)?.total : undefined,
  });

// ───────────────────────── Piezas chicas ─────────────────────────

function Chip({ equipo, puntos, turno, desde }: { equipo: Equipo; puntos?: number; turno?: boolean; desde?: number }) {
  const c = color(equipo.color);
  return (
    <span className={`juego-chip juego-c-${c.id}${turno ? ' juego-chip--turno' : ''}`}>
      <span aria-hidden="true" className="juego-forma">
        {c.forma}
      </span>
      <span className="juego-chip-nombre">{equipo.nombre}</span>
      {puntos !== undefined && <PuntosVivos valor={puntos} desde={desde} />}
      {turno && <span className="visually-hidden"> (les toca)</span>}
    </span>
  );
}

/** Cuenta regresiva. `clave` reinicia; `activo=false` la congela (pregunta respondida). */
function useReloj(total: number, clave: string, activo: boolean, alTerminar: () => void): number {
  // Al cambiar de pregunta (clave), el reloj vuelve a empezar: se ajusta durante el render, sin efecto.
  const [reloj, setReloj] = useState({ clave, resta: total });
  if (reloj.clave !== clave) setReloj({ clave, resta: total });
  const fin = useRef(0);
  const ultima = useRef<string | null>(null);
  const congelado = useRef<number | null>(null);
  const cb = useRef(alTerminar);
  useEffect(() => {
    cb.current = alTerminar;
  });
  useEffect(() => {
    if (!activo) return;
    if (ultima.current !== clave) {
      ultima.current = clave;
      fin.current = Date.now() + total * 1000;
    } else if (congelado.current !== null) {
      // Se había congelado (el anfitrión estaba marcando una respuesta): sigue desde donde quedó.
      fin.current = Date.now() + congelado.current;
    }
    congelado.current = null;
    const id = window.setInterval(() => {
      const r = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000));
      setReloj({ clave, resta: r });
      if (r === 0) {
        window.clearInterval(id);
        cb.current();
      }
    }, 250);
    return () => {
      window.clearInterval(id);
      congelado.current = Math.max(0, fin.current - Date.now());
    };
  }, [activo, clave, total]);
  return reloj.clave === clave ? reloj.resta : total;
}

function Reloj({ resta, total }: { resta: number; total: number }) {
  const m = Math.floor(resta / 60);
  const s = String(resta % 60).padStart(2, '0');
  return (
    <div className={`juego-reloj${resta <= 10 ? ' juego-reloj--poco' : ''}`} role="timer" aria-label={`Quedan ${resta} segundos`}>
      <span aria-hidden="true">⏱ {m}:{s}</span>
      <span className="juego-reloj-barra" aria-hidden="true">
        <span style={{ width: `${(resta / total) * 100}%` }} />
      </span>
      <span className="visually-hidden" aria-live="polite">
        {resta === 10 ? 'Quedan 10 segundos' : resta === 0 ? 'Se acabó el tiempo' : ''}
      </span>
    </div>
  );
}

function Placa({ f, chica, sacude }: { f: Famoso; chica?: boolean; sacude?: boolean }) {
  return (
    <div className={`juego-placa${chica ? ' juego-placa--chica' : ''}${sacude ? ' juego-placa--sacude' : ''}`}>
      <span className="juego-placa-nombre">{f.nombre}</span>
      <span className="juego-placa-dato">({f.disciplina})</span>
    </div>
  );
}

function Resultado({ titulo, children, fuente, onCorregir, onSeguir }: { titulo: string; children?: ReactNode; fuente: string; onCorregir: () => void; onSeguir: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="juego-resultado" tabIndex={-1} ref={ref} role="status">
      <p className="juego-resultado-titulo">{titulo}</p>
      {children}
      <p className="juego-fuente">{fuente}</p>
      <div className="juego-acciones">
        <button type="button" className="btn btn--secondary" onClick={onCorregir}>
          Corregir lo que tocó el anfitrión
        </button>
        <button type="button" className="btn btn--primary" onClick={onSeguir}>
          Siguiente
        </button>
      </div>
      <p className="juego-nota">Los puntos entran al marcador al tocar Siguiente.</p>
    </div>
  );
}

function ListaPuntos({ p, jugadas }: { p: Partida; jugadas: Nueva[] }) {
  const reales = jugadas.filter((j) => j.puntos !== 0 || j.tipo === 'falta');
  if (reales.length === 0) return <p>Nadie suma en esta pregunta.</p>;
  // Festejo: el primer equipo que sumó (con lo que sumó en esta pregunta) o, si nadie sumó, el rebote.
  const ganador = reales.find((j) => j.puntos > 0);
  const equipoG = ganador ? p.config.equipos[ganador.equipo]! : null;
  return (
    <>
      {ganador && equipoG ? (
        <Cartel tipo="bien" equipo={ganador.equipo} texto={`¡Bien, ${equipoG.nombre}!`} puntos={`+${reales.filter((j) => j.equipo === ganador.equipo && j.puntos > 0).reduce((s, j) => s + j.puntos, 0)}`} color={equipoG.color} />
      ) : (
        <Cartel tipo="mal" texto="¡Uy! Esta no sumó" color={p.config.equipos[reales[0]!.equipo]!.color} />
      )}
      <ListaPuntosLista p={p} reales={reales} />
    </>
  );
}

function ListaPuntosLista({ p, reales }: { p: Partida; reales: Nueva[] }) {
  return (
    <ul className="juego-puntos">
      {reales.map((j, k) => (
        <li key={k}>
          <Chip equipo={p.config.equipos[j.equipo]!} /> <strong>{j.puntos > 0 ? `+${j.puntos}` : j.puntos}</strong> {j.motivo}
        </li>
      ))}
    </ul>
  );
}

/** "Falta: usó el celular" para el equipo indicado (regla del dueño, 08/12). */
function BotonFalta({ onFalta, nombre }: { onFalta: () => void; nombre: string }) {
  const [seguro, setSeguro] = useState(false);
  return seguro ? (
    <span className="juego-falta">
      ¿{nombre} usó el celular?{' '}
      <button type="button" className="btn btn--secondary" onClick={onFalta}>
        Sí, falta
      </button>{' '}
      <button type="button" className="btn btn--secondary" onClick={() => setSeguro(false)}>
        No
      </button>
    </span>
  ) : (
    <button type="button" className="btn btn--chip juego-falta-btn" onClick={() => setSeguro(true)}>
      Falta: usó el celular
    </button>
  );
}

// ───────────────────────── Armar la partida ─────────────────────────

/** Saberes que conviene mezclar en cada equipo (dueño, 10/12/2026). */
const SABERES = [
  { id: 'deportes', nombre: 'Deportes', forma: '●' },
  { id: 'chimentos', nombre: 'Chimentos', forma: '♥' },
  { id: 'artes', nombre: 'Artes', forma: '★' },
  { id: 'historia', nombre: 'Historia', forma: '■' },
] as const;

/** Consejo para armar equipos (dueño, 10/12/2026: "equipos con conocimientos diversos"). */
function ConsejoEquipos() {
  return (
    <aside className="juego-consejo" aria-labelledby="juego-consejo-titulo">
      <p id="juego-consejo-titulo" className="juego-consejo-titulo">
        Consejo: armen equipos mezclados
      </p>
      <p>Ganan los equipos con alguien que sepa de cada cosa:</p>
      <ul className="juego-saberes">
        {SABERES.map((x) => (
          <li key={x.id} className={`juego-saber juego-saber--${x.id}`}>
            <span aria-hidden="true">{x.forma}</span> {x.nombre}
          </li>
        ))}
      </ul>
    </aside>
  );
}

function semillaNueva(): number {
  const a = new Uint32Array(1);
  globalThis.crypto?.getRandomValues?.(a);
  return a[0] || Math.floor(Math.random() * 2 ** 31);
}

const nadaQueEscuchar = () => () => {};

/**
 * Video introductorio (dueño, 08/12/2026): se ve en la primera pantalla del juego, debajo del botón para armar la
 * partida (dueño, 11/12/2026: "la pantalla al inicio queda muy larga"). Sin reproducción automática; los subtítulos
 * van en la imagen.
 */
function VideoIntro() {
  const visto = useRef(false);
  const video = useRef<HTMLVideoElement>(null);
  const [mirando, setMirando] = useState(false);
  // Chico al lado del título (dueño, 11/12/2026: la pantalla de inicio era muy larga); al tocarlo se ve grande.
  const mirar = () => {
    const v = video.current;
    if (!v) return;
    setMirando(true);
    void v.play().catch(() => {});
    const grande = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (v.requestFullscreen) void v.requestFullscreen().catch(() => {});
    else grande.webkitEnterFullscreen?.();
  };
  return (
    <section className="juego-video" aria-labelledby="juego-video-titulo">
      <h2 id="juego-video-titulo" className="juego-video-titulo">
        Mirá cómo se juega <span className="juego-nota">(un minuto y medio)</span>
      </h2>
      <video
        ref={video}
        className="juego-video-player"
        controls={mirando}
        playsInline
        preload="none"
        poster={FAMOSO_VIDEO.poster}
        width="1280"
        height="720"
        onPlay={() => {
          if (visto.current) return;
          visto.current = true;
          trackEvent('juego', { item_id: 'famoso-por-barrio', label: 'video' });
        }}
      >
        <source src={FAMOSO_VIDEO.src} type="video/mp4" />
        <track kind="captions" src={FAMOSO_VIDEO.subtitulos} srcLang="es" label="Español" />
      </video>
      {!mirando && (
        <button type="button" className="juego-video-play" onClick={mirar} aria-label="Ver el video de cómo se juega">
          <span aria-hidden="true">▶</span>
        </button>
      )}
    </section>
  );
}

/**
 * Inicio en dos pasos (dueño, 11/12/2026: "la pantalla al inicio queda muy larga"). Paso 1, entero en la pantalla del
 * celular: la tapa, el botón para armar la partida (o seguir la guardada), el consejo de equipos y el video. Paso 2:
 * el armado, con la duración y "Seguir" siempre a la vista abajo.
 */
function Armado({ inicial, guardada, onEmpezar, onRetomar, onDescartar }: { inicial?: Equipo[]; guardada: Partida | null; onEmpezar: (c: { equipos: Equipo[]; preguntas: CantidadPreguntas; tiempo: Tiempo }) => void; onRetomar: () => void; onDescartar: () => void }) {
  const [paso, setPaso] = useState<'inicio' | 'armar'>(inicial ? 'armar' : 'inicio');
  const [equipos, setEquipos] = useState<Equipo[]>(
    inicial ?? [
      { nombre: NOMBRES_SUGERIDOS[0]!, color: 'naranja' },
      { nombre: NOMBRES_SUGERIDOS[1]!, color: 'azul' },
    ],
  );
  const [preguntas, setPreguntas] = useState<CantidadPreguntas>(PREGUNTAS_POR_DEFECTO);
  const [tiempo, setTiempo] = useState<Tiempo>(60);
  // Hasta que el juego termina de cargar, los controles quedan desactivados: un toque antes de eso se perdería.
  const listo = useSyncExternalStore(nadaQueEscuchar, () => true, () => false);
  const minutos = duracionEstimada(equipos.length, preguntas, tiempo);
  const vacios = equipos.some((e) => !e.nombre.trim());
  const repetidos = new Set(equipos.map((e) => e.nombre.trim().toLowerCase())).size < equipos.length;
  const tituloArmar = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (paso !== 'armar' || inicial) return;
    globalThis.scrollTo?.(0, 0);
    tituloArmar.current?.focus();
  }, [paso, inicial]);

  const cambiar = (i: number, e: Partial<Equipo>) => setEquipos((xs) => xs.map((x, k) => (k === i ? { ...x, ...e } : x)));
  const sumar = () => {
    const libre = COLORES.find((c) => !equipos.some((e) => e.color === c.id))!;
    setEquipos((xs) => [...xs, { nombre: NOMBRES_SUGERIDOS[xs.length] ?? `Equipo ${xs.length + 1}`, color: libre.id }]);
  };

  if (paso === 'inicio')
    return (
      <div className="juego juego-inicio">
        <header className="juego-tapa">
          <p className="eyebrow">Juego de mesa</p>
          <PageHeading title="Famoso por barrio" />
          <p className="juego-tapa-bajada">¿De qué barrio es? ¿Cuándo nació? ¿Quién es por las pistas? {FAMOSOS.length} famosos porteños, una sola pantalla para toda la mesa.</p>
          <ul className="juego-tapa-datos" aria-label="El juego en números">
            <li>
              <strong>2 a 4</strong> equipos
            </li>
            <li>
              <strong>6</strong> rondas
            </li>
            <li>
              <strong>{duracionEstimada(2, PREGUNTAS_POR_DEFECTO, 60)}</strong> min
            </li>
          </ul>
        </header>

        {guardada ? (
          <div className="juego-retomar">
            <p>
              <strong>¿Seguimos la partida?</strong>{' '}
              {guardada.config.equipos.map((e, i) => `${e.nombre} ${puntajes(guardada)[i]}`).join(' · ')}
            </p>
            <div className="juego-acciones">
              <button type="button" className="btn btn--primary" disabled={!listo} onClick={onRetomar}>
                Seguir la partida
              </button>
              <button type="button" className="btn btn--secondary" disabled={!listo} onClick={onDescartar}>
                Empezar otra
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn--primary juego-grande juego-cta" disabled={!listo} onClick={() => setPaso('armar')}>
            Armar la partida
          </button>
        )}

        <ConsejoEquipos />
        {guardada ? null : <VideoIntro />}

        <details className="juego-rondas">
          <summary>Las 6 rondas y cómo se suman los puntos</summary>
          <ol>
            {RONDAS.map((r) => (
              <li key={r.n}>
                <strong>{r.titulo}</strong> {r.como} <span className="juego-nota">Puntos: {r.puntos}.</span>
              </li>
            ))}
          </ol>
        </details>
        <BotonOpinar />
      </div>
    );

  return (
    <div className="juego juego-armar">
      <button type="button" className="btn btn--chip juego-volver" onClick={() => setPaso('inicio')}>
        ← Volver
      </button>
      <h2 className="juego-titulo" tabIndex={-1} ref={tituloArmar}>
        Armar la partida
      </h2>
      <form
        id="armar-partida"
        className="juego-armado"
        onSubmit={(ev) => {
          ev.preventDefault();
          if (!vacios && !repetidos) onEmpezar({ equipos: equipos.map((e) => ({ ...e, nombre: e.nombre.trim() })), preguntas, tiempo });
        }}
      >
        <fieldset disabled={!listo}>
          <legend className="juego-paso">
            <span aria-hidden="true">1</span> Equipos (de 2 a 4)
          </legend>
          {equipos.map((e, i) => (
            <div className={`juego-equipo juego-c-${e.color}`} key={i}>
              <label className="juego-campo">
                <span>Nombre del equipo {i + 1}</span>
                <input value={e.nombre} maxLength={24} required onChange={(ev) => cambiar(i, { nombre: ev.target.value })} />
              </label>
              <div className="juego-colores" role="radiogroup" aria-label={`Color del equipo ${i + 1}`}>
                {COLORES.map((c) => {
                  const ocupado = equipos.some((x, k) => k !== i && x.color === c.id);
                  return (
                    <button
                      type="button"
                      key={c.id}
                      role="radio"
                      aria-checked={e.color === c.id}
                      aria-label={`${c.nombre}${ocupado ? ' (lo tiene otro equipo)' : ''}`}
                      disabled={ocupado}
                      className={`juego-color juego-c-${c.id}`}
                      onClick={() => cambiar(i, { color: c.id })}
                    >
                      <span aria-hidden="true">{c.forma}</span>
                    </button>
                  );
                })}
              </div>
              {equipos.length > 2 && (
                <button type="button" className="btn btn--chip" onClick={() => setEquipos((xs) => xs.filter((_, k) => k !== i))}>
                  Sacar equipo
                </button>
              )}
            </div>
          ))}
          {equipos.length < 4 && (
            <button type="button" className="btn btn--secondary" onClick={sumar}>
              Sumar un equipo
            </button>
          )}
        </fieldset>

        <fieldset disabled={!listo}>
          <legend className="juego-paso">
            <span aria-hidden="true">2</span> Preguntas por equipo en cada ronda
          </legend>
          <div className="juego-opciones-fila">
            {([2, 3, 4] as const).map((n) => (
              <button type="button" key={n} className="btn btn--chip" aria-pressed={preguntas === n} onClick={() => setPreguntas(n)}>
                {n}
                {n === PREGUNTAS_POR_DEFECTO ? ' (recomendado)' : ''}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset disabled={!listo}>
          <legend className="juego-paso">
            <span aria-hidden="true">3</span> Tiempo para responder
          </legend>
          <div className="juego-opciones-fila">
            {([30, 60, 90] as const).map((t) => (
              <button type="button" key={t} className="btn btn--chip" aria-pressed={tiempo === t} onClick={() => setTiempo(t)}>
                {t} segundos{t === 60 ? ' (recomendado)' : ''}
              </button>
            ))}
          </div>
          <p className="juego-nota">Todos juegan la misma cantidad de preguntas y con el mismo tiempo.</p>
        </fieldset>

        {repetidos && <p className="juego-aviso">Dos equipos tienen el mismo nombre: cambien uno para no confundir los puntos.</p>}
        <div className="juego-armado-pie">
          <p className="juego-duracion" aria-live="polite">
            Dura unos <strong>{minutos} minutos</strong>
          </p>
          <button type="submit" className="btn btn--primary" disabled={!listo || vacios || repetidos}>
            Seguir
          </button>
        </div>
      </form>
    </div>
  );
}

// ───────────────────────── Antes de empezar ─────────────────────────

function AntesDeEmpezar({ p, onListo }: { p: Partida; onListo: () => void }) {
  return (
    <div className="juego-pantalla">
      <h2 className="juego-titulo">Antes de empezar</h2>
      <ul className="juego-tapa-datos juego-resumen" aria-label="La partida">
        <li>
          <strong>{p.config.equipos.length}</strong> equipos
        </li>
        <li>
          <strong>{p.config.preguntas}</strong> preguntas por ronda
        </li>
        <li>
          <strong>{p.config.tiempo}</strong> s
        </li>
        <li>
          <strong>{duracionEstimada(p.config.equipos.length, p.config.preguntas, p.config.tiempo)}</strong> min
        </li>
      </ul>
      <div className="juego-reglas-cartas">
        <div className="juego-regla-fuerte">
          <strong>La pausa es solo entre rondas.</strong> Durante una ronda el reloj no se detiene; entre rondas pueden parar y corregir los puntos.
        </div>
        <div className="juego-regla-fuerte">
          <strong>Celulares guardados.</strong> Ni para buscar una foto. El equipo que lo use pierde esa pregunta.
        </div>
      </div>
      <details className="juego-anfitrion">
        <summary>Cómo juega el anfitrión</summary>
        <ul className="juego-lista">
          <li>El juego sortea los famosos y cuenta el tiempo. El anfitrión no elige nada.</li>
          <li>El anfitrión lee en voz alta y toca lo que dijo cada equipo. No necesita saber las respuestas: el juego decide y suma.</li>
          <li>Todo pasa en esta pantalla, a la vista de todos. Si toca mal, se corrige con la mesa mirando y queda anotado.</li>
        </ul>
      </details>
      <button type="button" className="btn btn--primary juego-grande" onClick={onListo}>
        Entendido, empezamos
      </button>
    </div>
  );
}

function IntroRonda({ ronda, equipos, onEmpezar }: { ronda: number; equipos: Equipo[]; onEmpezar: () => void }) {
  const r = RONDAS[ronda - 1]!;
  return (
    <div className="juego-pantalla juego-intro">
      <div className="juego-guarda" aria-hidden="true">
        <span>
          {Array.from({ length: 24 }, (_, k) => {
            const e = equipos[k % equipos.length]!;
            return (
              <i key={k} className={`juego-c-${color(e.color).id}`}>
                {color(e.color).forma}
              </i>
            );
          })}
        </span>
      </div>
      <p className="juego-ronda-num">
        <span className="juego-ronda-etiqueta">Ronda</span> <strong>{ronda}</strong> <span className="juego-ronda-de">de 6</span>
      </p>
      <h2 className="juego-titulo">{r.titulo}</h2>
      <p>{r.como}</p>
      <p className="juego-valor">{r.puntos}</p>
      {ronda === 1 && <p className="juego-nota">Comodín de cada equipo: "50 y 50" (una vez en la partida).</p>}
      {ronda === 4 && <p className="juego-nota juego-regla-fuerte">Cada equipo tiene papel y lápiz. Nadie dice nombres en voz alta: se escriben.</p>}
      {ronda === 6 && <p className="juego-nota juego-regla-fuerte">Las apuestas se escriben en papel y se dan vuelta todas juntas, a la cuenta de 3.</p>}
      <p className="juego-nota">Durante la ronda no hay pausa: cada pregunta tiene su reloj. Para parar, esperen la pausa del final de la ronda.</p>
      <button type="button" className="btn btn--primary juego-grande" onClick={onEmpezar}>
        Empezar ronda
      </button>
    </div>
  );
}

// ───────────────────────── Ronda 1 y 5: por turno con rebote ─────────────────────────

/** Las rondas con rebote avisan qué equipo está respondiendo, para resaltarlo en el marcador. */
const TurnoVivo = createContext<(equipo: number | null) => void>(() => {});
function useAvisarTurno(equipo: number) {
  const avisar = useContext(TurnoVivo);
  useEffect(() => {
    avisar(equipo);
    return () => avisar(null);
  }, [avisar, equipo]);
}

function RondaBarrio({ p, i, onFin }: { p: Partida; i: number; onFin: (r: Resolucion) => void }) {
  const q = p.plan.r1[i]!;
  const f = famoso(q.famoso);
  const T = p.config.equipos.length;
  const [estado, setEstado] = useState<'turno' | 'rebote' | 'listo'>('turno');
  const [tachadas, setTachadas] = useState<string[]>([]);
  const [mitad, setMitad] = useState(false);
  const [causa, setCausa] = useState<'mal' | 'tiempo' | null>(null);
  const [jugadas, setJugadas] = useState<Nueva[]>([]);
  const responde = estado === 'rebote' ? (q.equipo + 1) % T : q.equipo;
  const equipo = p.config.equipos[responde]!;
  useAvisarTurno(responde);
  const fallar = (extra: Nueva[] = [], opcion?: string) => {
    const js = [...jugadas, ...extra];
    setCausa(opcion || extra.length ? 'mal' : 'tiempo');
    if (estado === 'turno' && T > 1) {
      setJugadas(js);
      setTachadas((t) => (opcion ? [...t, opcion] : t));
      setEstado('rebote');
    } else {
      setJugadas(js);
      setEstado('listo');
    }
  };
  const resta = useReloj(p.config.tiempo, `${i}-${estado}`, estado !== 'listo', () => fallar());
  const elegir = (o: string) => {
    if (o === q.correcta) {
      setJugadas([...jugadas, { ronda: 1, equipo: responde, puntos: estado === 'turno' ? 10 : 5, motivo: estado === 'turno' ? `acertó: ${o}` : `rebote: ${o}`, tipo: 'juego' }]);
      setEstado('listo');
    } else fallar([], o);
  };
  const ocultas = useMemo(() => (mitad ? mezclar(q.opciones.filter((o) => o !== q.correcta), rng(p.config.semilla + i)).slice(0, 2) : []), [mitad, q, p.config.semilla, i]);
  const corregir = () => {
    setEstado('turno');
    setCausa(null);
    setTachadas([]);
    setJugadas([]);
  };

  return (
    <div className="juego-pantalla juego-carta-entra">
      <Placa f={f} sacude={estado === 'rebote'} />
      <h2 className="juego-pregunta">{preguntaBarrio(f)}</h2>
      {estado === 'rebote' && causa && <Cartel tipo={causa} texto={causa === 'tiempo' ? 'Se acabó el tiempo' : `¡Uy! Rebote para ${equipo.nombre}`} color={equipo.color} pasa />}
      {estado !== 'listo' ? (
        <>
          <p className="juego-turno">
            {estado === 'rebote' ? 'Rebota a: ' : 'Les toca: '}
            <Chip equipo={equipo} turno />
          </p>
          <Reloj resta={resta} total={p.config.tiempo} />
          <div className="juego-grilla">
            {q.opciones.map((o) => (
              <button key={o} type="button" className={`btn btn--secondary juego-opcion${tachadas.includes(o) ? ' juego-opcion--mal' : ''}`} disabled={tachadas.includes(o) || ocultas.includes(o)} onClick={() => elegir(o)}>
                {o}
              </button>
            ))}
          </div>
          <div className="juego-acciones juego-acciones--chicas">
            {estado === 'turno' && p.comodines.mitad[responde] && !mitad && (
              <button type="button" className="btn btn--chip" onClick={() => setMitad(true)}>
                Comodín 50 y 50
              </button>
            )}
            <BotonFalta nombre={equipo.nombre} onFalta={() => fallar([{ ronda: 1, equipo: responde, puntos: 0, motivo: 'falta: usó el celular', tipo: 'falta' }])} />
          </div>
        </>
      ) : (
        <Resultado
          titulo={`${f.nombre} ${verbo(f)} en ${barrioTexto(f)}`}
          fuente={fuenteTexto(f, true)}
          onCorregir={corregir}
          onSeguir={() => onFin({ jugadas, comodin: mitad ? { tipo: 'mitad', equipo: q.equipo } : undefined })}
        >
          <ListaPuntos p={p} jugadas={jugadas} />
        </Resultado>
      )}
    </div>
  );
}

function RondaIntruso({ p, i, onFin }: { p: Partida; i: number; onFin: (r: Resolucion) => void }) {
  const q = p.plan.r5[i]!;
  const T = p.config.equipos.length;
  const [estado, setEstado] = useState<'turno' | 'rebote' | 'barrio' | 'listo'>('turno');
  const [tachadas, setTachadas] = useState<string[]>([]);
  const [causa, setCausa] = useState<'mal' | 'tiempo' | null>(null);
  const [jugadas, setJugadas] = useState<Nueva[]>([]);
  const responde = estado === 'rebote' ? (q.equipo + 1) % T : q.equipo;
  const equipo = p.config.equipos[responde]!;
  useAvisarTurno(responde);
  const opcionesBarrio = useMemo(() => mezclar([q.barrio, ...mezclar(BARRIOS.filter((b) => b !== q.barrio), rng(p.config.semilla + 50 + i)).slice(0, 3)], rng(p.config.semilla + 90 + i)), [q, p.config.semilla, i]);
  const fallar = (extra: Nueva[] = [], opcion?: string) => {
    setJugadas((js) => [...js, ...extra]);
    setCausa(opcion || extra.length ? 'mal' : 'tiempo');
    if (estado === 'turno' && T > 1) {
      setTachadas((t) => (opcion ? [...t, opcion] : t));
      setEstado('rebote');
    } else setEstado('listo');
  };
  const resta = useReloj(p.config.tiempo, `${i}-${estado}`, estado === 'turno' || estado === 'rebote', () => fallar());
  const elegir = (id: string) => {
    if (id !== q.intruso) return fallar([], id);
    if (estado === 'turno') {
      setJugadas((js) => [...js, { ronda: 5, equipo: responde, puntos: 10, motivo: `encontró el intruso: ${famoso(id).nombre}`, tipo: 'juego' }]);
      setEstado('barrio');
    } else {
      setJugadas((js) => [...js, { ronda: 5, equipo: responde, puntos: 5, motivo: `rebote: ${famoso(id).nombre}`, tipo: 'juego' }]);
      setEstado('listo');
    }
  };
  const intruso = famoso(q.intruso);
  const otros = q.opciones.filter((o) => o !== q.intruso).map(famoso);

  return (
    <div className="juego-pantalla juego-carta-entra">
      <h2 className="juego-pregunta">{estado === 'barrio' ? '¡Bien! Bonus: ¿de qué barrio son los otros tres?' : 'Tres son del mismo barrio. ¿Cuál es el intruso?'}</h2>
      {estado === 'rebote' && causa && <Cartel tipo={causa} texto={causa === 'tiempo' ? 'Se acabó el tiempo' : `¡Uy! Rebote para ${equipo.nombre}`} color={equipo.color} pasa />}
      {(estado === 'turno' || estado === 'rebote') && (
        <>
          <p className="juego-turno">
            {estado === 'rebote' ? 'Rebota a: ' : 'Les toca: '}
            <Chip equipo={equipo} turno />
          </p>
          <Reloj resta={resta} total={p.config.tiempo} />
          <div className="juego-grilla">
            {q.opciones.map((id) => (
              <button key={id} type="button" className={`btn btn--secondary juego-opcion${tachadas.includes(id) ? ' juego-opcion--mal' : ''}`} disabled={tachadas.includes(id)} onClick={() => elegir(id)}>
                <Placa f={famoso(id)} chica />
              </button>
            ))}
          </div>
          <div className="juego-acciones juego-acciones--chicas">
            <BotonFalta nombre={equipo.nombre} onFalta={() => fallar([{ ronda: 5, equipo: responde, puntos: 0, motivo: 'falta: usó el celular', tipo: 'falta' }])} />
          </div>
        </>
      )}
      {estado === 'barrio' && (
        <div className="juego-grilla">
          {opcionesBarrio.map((b) => (
            <button
              key={b}
              type="button"
              className="btn btn--secondary juego-opcion"
              onClick={() => {
                if (b === q.barrio) setJugadas((js) => [...js, { ronda: 5, equipo: q.equipo, puntos: 3, motivo: `bonus: ${b}`, tipo: 'juego' }]);
                setEstado('listo');
              }}
            >
              {b}
            </button>
          ))}
          <button type="button" className="btn btn--secondary juego-opcion" onClick={() => setEstado('listo')}>
            No lo saben
          </button>
        </div>
      )}
      {estado === 'listo' && (
        <Resultado
          titulo={`El intruso era ${intruso.nombre} (${barrioTexto(intruso)}). Los otros tres son de ${q.barrio}.`}
          fuente={fuenteTexto(intruso, true)}
          onCorregir={() => {
            setEstado('turno');
            setCausa(null);
            setTachadas([]);
            setJugadas([]);
          }}
          onSeguir={() => onFin({ jugadas })}
        >
          <ul className="juego-lista">
            {otros.map((f) => (
              <li key={f.id}>
                {f.nombre}: {verbo(f)} en {barrioTexto(f)}
              </li>
            ))}
          </ul>
          <ListaPuntos p={p} jugadas={jugadas} />
        </Resultado>
      )}
    </div>
  );
}

// ───────────────────────── Ronda 2: año ─────────────────────────

function NumeroEquipo({ equipo, valor, onCambio, etiqueta, max }: { equipo: Equipo; valor: string; onCambio: (v: string) => void; etiqueta: string; max?: number }) {
  return (
    <label className="juego-numero">
      <Chip equipo={equipo} />
      <span className="visually-hidden">{etiqueta}</span>
      <input inputMode="numeric" pattern="[0-9]*" maxLength={max ? String(max).length + 1 : 4} value={valor} onChange={(e) => onCambio(e.target.value.replace(/\D/g, ''))} />
    </label>
  );
}

function RondaAnio({ p, i, onFin }: { p: Partida; i: number; onFin: (r: Resolucion) => void }) {
  const f = famoso(p.plan.r2[i]!.famoso);
  const real = anio(f);
  const eqs = p.config.equipos;
  const [estado, setEstado] = useState<'escribir' | 'cargar' | 'mes' | 'listo'>('escribir');
  const [anios, setAnios] = useState<string[]>(eqs.map(() => ''));
  const [faltas, setFaltas] = useState<boolean[]>(eqs.map(() => false));
  const [mesOk, setMesOk] = useState<boolean[]>(eqs.map(() => false));
  const resta = useReloj(p.config.tiempo, `${i}`, estado === 'escribir', () => setEstado('cargar'));
  const nums = anios.map((a, k) => (faltas[k] || a.length !== 4 ? null : Number(a)));
  const jugadas = (): Nueva[] => {
    const out: Nueva[] = [];
    const cerca = masCercanos(nums, real);
    eqs.forEach((_, k) => {
      if (faltas[k]) out.push({ ronda: 2, equipo: k, puntos: 0, motivo: 'falta: usó el celular', tipo: 'falta' });
      const n = nums[k];
      if (n !== null && n !== undefined) {
        const pts = puntosAnio(n, real);
        if (pts) out.push({ ronda: 2, equipo: k, puntos: pts, motivo: `anotó ${n} (era ${real})`, tipo: 'juego' });
      }
      if (cerca.includes(k)) out.push({ ronda: 2, equipo: k, puntos: 2, motivo: 'el más cercano', tipo: 'juego' });
      if (mesOk[k] && !faltas[k]) out.push({ ronda: 2, equipo: k, puntos: 5, motivo: `acertó el mes (${MESES[mes(f) - 1]})`, tipo: 'juego' });
    });
    return out;
  };

  return (
    <div className="juego-pantalla juego-carta-entra">
      <Placa f={f} />
      <h2 className="juego-pregunta">¿En qué año nació {f.nombre}?</h2>
      {estado === 'escribir' && (
        <>
          <p>Todos los equipos anotan en un papel el año y el mes, sin mostrarlo.</p>
          <Reloj resta={resta} total={p.config.tiempo} />
          <button type="button" className="btn btn--secondary" onClick={() => setEstado('cargar')}>
            Ya anotaron todos
          </button>
        </>
      )}
      {estado === 'cargar' && (
        <>
          <p>Papeles arriba: el anfitrión carga lo que anotó cada equipo.</p>
          <div className="juego-numeros">
            {eqs.map((e, k) => (
              <div key={k} className="juego-numero-fila">
                <NumeroEquipo equipo={e} etiqueta={`Año que anotó ${e.nombre}`} valor={anios[k]!} onCambio={(v) => setAnios((xs) => xs.map((x, j) => (j === k ? v : x)))} />
                <label className="juego-check">
                  <input type="checkbox" checked={faltas[k]} onChange={(ev) => setFaltas((xs) => xs.map((x, j) => (j === k ? ev.target.checked : x)))} /> Falta (celular)
                </label>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setEstado('mes')}>
            Ver el año real
          </button>
        </>
      )}
      {estado === 'mes' && (
        <>
          <p className="juego-revela">
            Nació en <strong>{real}</strong>.
          </p>
          <p>Bonus del mes: nació en {MESES[mes(f) - 1]}. Marcá a los equipos que lo anotaron en el papel.</p>
          <div className="juego-numeros">
            {eqs.map((e, k) => (
              <label key={k} className="juego-check">
                <input type="checkbox" disabled={faltas[k]} checked={mesOk[k]} onChange={(ev) => setMesOk((xs) => xs.map((x, j) => (j === k ? ev.target.checked : x)))} /> <Chip equipo={e} /> anotó {MESES[mes(f) - 1]}
              </label>
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setEstado('listo')}>
            Listo
          </button>
        </>
      )}
      {estado === 'listo' && (
        <Resultado titulo={`${f.nombre} nació en ${MESES[mes(f) - 1]} de ${real}`} fuente={fuenteTexto(f)} onCorregir={() => setEstado('cargar')} onSeguir={() => onFin({ jugadas: jugadas() })}>
          <ListaPuntos p={p} jugadas={jugadas()} />
        </Resultado>
      )}
    </div>
  );
}

// ───────────────────────── Ronda 3: cadena ─────────────────────────

function RondaCadena({ p, i, onFin }: { p: Partida; i: number; onFin: (r: Resolucion) => void }) {
  const q = p.plan.r3[i]!;
  const equipo = p.config.equipos[q.equipo]!;
  const [k, setK] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [estado, setEstado] = useState<'eligiendo' | 'bien' | 'mal' | 'plantado' | 'completa'>('eligiendo');
  const [falta, setFalta] = useState(false);
  // Cada corrección reinicia el reloj de ese par (si no, una corrección después de "se acabó el tiempo" volvería a 0).
  const [vuelta, setVuelta] = useState(0);
  const par = q.pares[k]!;
  const [a, b] = [famoso(par[0]), famoso(par[1])];
  const antes = anio(a) < anio(b) ? a : b;
  // El que nació primero en el par anterior se queda (dueño, 10/12/2026): se marca para que la mesa lo vea.
  const previo = k > 0 ? q.pares[k - 1]!.map(famoso) : null;
  const sigue = previo ? (anio(previo[0]!) < anio(previo[1]!) ? previo[0]! : previo[1]!).id : null;
  const resta = useReloj(p.config.tiempo, `${i}-${k}-${vuelta}`, estado === 'eligiendo', () => setEstado('mal'));
  const elegir = (f: Famoso) => {
    if (f.id !== antes.id) return setEstado('mal');
    const n = aciertos + 1;
    setAciertos(n);
    setEstado(n >= PARES_POR_CADENA ? 'completa' : 'bien');
  };
  const fin = estado === 'mal' || estado === 'plantado' || estado === 'completa';
  const puntos = estado === 'mal' ? 0 : puntosCadena(aciertos);
  const jugadas: Nueva[] = falta
    ? [{ ronda: 3, equipo: q.equipo, puntos: 0, motivo: 'falta: usó el celular (pierde la cadena)', tipo: 'falta' }]
    : puntos
      ? [{ ronda: 3, equipo: q.equipo, puntos, motivo: `cadena de ${aciertos}${estado === 'completa' ? ' (completa, +4)' : ''}`, tipo: 'juego' }]
      : [];

  return (
    <div className="juego-pantalla juego-carta-entra">
      <p className="juego-turno">
        Les toca: <Chip equipo={equipo} turno /> · Cadena: <strong>{puntosCadena(aciertos)} puntos</strong> ({aciertos} de {PARES_POR_CADENA})
      </p>
      <h2 className="juego-pregunta">¿Quién nació primero?</h2>
      {estado === 'eligiendo' && (
        <>
          <Reloj resta={resta} total={p.config.tiempo} />
          <div className="juego-par">
            {[a, b].map((f) => (
              <button key={f.id} type="button" className={`btn btn--secondary juego-opcion${f.id === sigue ? ' juego-opcion--sigue' : ''}`} onClick={() => elegir(f)}>
                {f.id === sigue && <span className="juego-sigue">Sigue en juego</span>}
                <Placa f={f} chica />
              </button>
            ))}
          </div>
          <div className="juego-acciones juego-acciones--chicas">
            <BotonFalta
              nombre={equipo.nombre}
              onFalta={() => {
                setFalta(true);
                setEstado('mal');
              }}
            />
          </div>
        </>
      )}
      {estado === 'bien' && (
        <div className="juego-resultado" role="status">
          <p className="juego-resultado-titulo">
            {/* Sin años mientras sigue la cadena (dueño, 11/12/2026): el que se queda no puede llegar con el año a la vista. */}
            ¡Bien! {antes.nombre} nació antes y se queda para el próximo.
          </p>
          <p>¿Siguen arriesgando o se plantan con {puntosCadena(aciertos)} puntos? Si fallan el próximo, pierden la cadena.</p>
          <div className="juego-acciones">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setAciertos(aciertos - 1);
                setVuelta(vuelta + 1);
                setEstado('eligiendo');
              }}
            >
              Corregir lo que tocó el anfitrión
            </button>
            <button type="button" className="btn btn--secondary" onClick={() => setEstado('plantado')}>
              Nos plantamos
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setK(k + 1);
                setEstado('eligiendo');
              }}
            >
              Seguimos
            </button>
          </div>
        </div>
      )}
      {fin && (
        <Resultado
          titulo={estado === 'mal' ? (falta ? 'Falta: pierden la cadena.' : `No: ${antes.nombre} nació antes (${anio(a)} y ${anio(b)}). Pierden la cadena.`) : estado === 'completa' ? '¡Cadena completa!' : `Se plantaron con ${aciertos} aciertos.`}
          fuente={fuenteTexto(a)}
          onCorregir={() => {
            // Deshace solo el último toque: la cadena sigue donde estaba.
            if (estado === 'plantado') return setEstado('bien');
            if (estado === 'completa') setAciertos(aciertos - 1);
            setFalta(false);
            setVuelta(vuelta + 1);
            setEstado('eligiendo');
          }}
          onSeguir={() => onFin({ jugadas })}
        >
          <ListaPuntos p={p} jugadas={jugadas} />
        </Resultado>
      )}
    </div>
  );
}

// ───────────────────────── Ronda 4: ¿Quién soy? ─────────────────────────

/**
 * Todos a la vez y en papel (dueño, 08/12/2026): el anfitrión no escribe nombres ni necesita saber la respuesta.
 * Solo marca en qué pista dio vuelta el papel cada equipo; al final aparece el famoso y marca quién lo escribió.
 */
function RondaQuien({ p, i, onFin }: { p: Partida; i: number; onFin: (r: Resolucion) => void }) {
  const f = famoso(p.plan.r4[i]!.famoso);
  const ps = pistas(f, p.plan.r4[i]!.variante);
  const eqs = p.config.equipos;
  const cada = segundosPorPista(p.config.tiempo);
  const [n, setN] = useState(1);
  const [estado, setEstado] = useState<'pista' | 'tiempo' | 'revelar' | 'listo'>('pista');
  const [escritos, setEscritos] = useState<(number | null)[]>(eqs.map(() => null));
  const [aciertos, setAciertos] = useState<boolean[]>(eqs.map(() => false));
  const [faltas, setFaltas] = useState<boolean[]>(eqs.map(() => false));
  const resta = useReloj(cada, `${i}-${n}`, estado === 'pista', () => setEstado('tiempo'));
  const todos = escritos.every((x) => x !== null);
  const jugando = estado === 'pista' || estado === 'tiempo';
  const marcar = (k: number) => setEscritos((xs) => xs.map((x, j) => (j !== k ? x : x === n ? null : (x ?? n))));
  const seguir = () => {
    if (n < 5 && !todos) {
      setN(n + 1);
      setEstado('pista');
    } else setEstado('revelar');
  };
  const jugadas: Nueva[] = [];
  eqs.forEach((_, k) => {
    const x = escritos[k] ?? null;
    if (faltas[k]) jugadas.push({ ronda: 4, equipo: k, puntos: 0, motivo: 'falta: usó el celular', tipo: 'falta' });
    else if (x !== null && aciertos[k]) jugadas.push({ ronda: 4, equipo: k, puntos: puntosQuien(x, true), motivo: `escribió ${f.nombre} en la pista ${x}`, tipo: 'juego' });
  });

  return (
    <div className="juego-pantalla juego-carta-entra">
      <h2 className="juego-pregunta">¿Quién soy?</h2>
      {jugando && <p className="juego-valor">Escribirlo ahora vale {puntosPistas(n)} puntos</p>}
      <ol className="juego-pistas">
        {ps.slice(0, jugando ? n : 5).map((x, k) => (
          <li key={k}>{x}</li>
        ))}
      </ol>
      {jugando && (
        <>
          {estado === 'pista' ? (
            <>
              <Reloj resta={resta} total={cada} />
              <p>El que se anima escribe el nombre, anota "pista {n}" y da vuelta el papel. Tocá su equipo.</p>
            </>
          ) : (
            <p className="juego-regla-fuerte">¡Tiempo! Lápices abajo. ¿Quién dio vuelta el papel en la pista {n}?</p>
          )}
          <div className="juego-papeles">
            {eqs.map((e, k) => {
              const x = escritos[k] ?? null;
              return (
                <button key={k} type="button" className="btn btn--secondary juego-papel" aria-pressed={x !== null} disabled={x !== null && x !== n} onClick={() => marcar(k)}>
                  <Chip equipo={e} />
                  <span>{x === null ? 'tocar si dio vuelta el papel' : x === n ? `pista ${x} · tocar para deshacer` : `escribió en la pista ${x}`}</span>
                </button>
              );
            })}
          </div>
          <div className="juego-acciones">
            {(estado === 'tiempo' || todos) && (
              <button type="button" className="btn btn--primary juego-grande" onClick={seguir}>
                {n < 5 && !todos ? `Pista ${n + 1}` : 'Ver quién es'}
              </button>
            )}
          </div>
        </>
      )}
      {estado === 'revelar' && (
        <>
          <p className="juego-revela">
            Era <strong>{f.nombre}</strong> ({f.disciplina}).
          </p>
          <p>Den vuelta los papeles. Vale el apellido o el nombre artístico si se entiende quién es; si hay duda, decide el resto de la mesa.</p>
          <div className="juego-numeros">
            {eqs.map((e, k) => {
              const x = escritos[k] ?? null;
              return (
                <div key={k} className="juego-numero-fila">
                  <Chip equipo={e} />
                  {x === null ? (
                    <span>no escribió</span>
                  ) : (
                    <label className="juego-check">
                      <input type="checkbox" disabled={faltas[k]} checked={aciertos[k]} onChange={(ev) => setAciertos((xs) => xs.map((y, j) => (j === k ? ev.target.checked : y)))} /> Escribió {f.nombre} (pista {x}: {puntosPistas(x)} puntos)
                    </label>
                  )}
                  <label className="juego-check">
                    <input type="checkbox" checked={faltas[k]} onChange={(ev) => setFaltas((xs) => xs.map((y, j) => (j === k ? ev.target.checked : y)))} /> Falta (celular)
                  </label>
                </div>
              );
            })}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setEstado('listo')}>
            Ver puntos
          </button>
        </>
      )}
      {estado === 'listo' && (
        <Resultado titulo={`Era ${f.nombre} (${f.disciplina})`} fuente={fuenteTexto(f, Boolean(f.barrio))} onCorregir={() => setEstado('revelar')} onSeguir={() => onFin({ jugadas })}>
          <ListaPuntos p={p} jugadas={jugadas} />
        </Resultado>
      )}
    </div>
  );
}

// ───────────────────────── Ronda 6: final con apuestas ─────────────────────────

/** Apuestas en papel, hasta lo ganado; se dan vuelta todas juntas a la cuenta de 3 (dueño, 08/12/2026). */
function Apuestas({ p, onListo }: { p: Partida; onListo: (apuestas: number[]) => void }) {
  const t = puntajes(p);
  const eqs = p.config.equipos;
  const [estado, setEstado] = useState<'escribir' | 'cuenta' | 'cargar'>('escribir');
  const [apuestas, setApuestas] = useState<string[]>(eqs.map((_, k) => (topeApuesta(t[k]!) === 0 ? '0' : '')));
  // 3, 2, 1 y "¡Ya!" un segundo cada uno; después se cargan.
  const cuenta = useReloj(4, 'cuenta', estado === 'cuenta', () => setEstado('cargar'));
  const valida = apuestas.every((a, k) => a !== '' && Number(a) <= topeApuesta(t[k]!));
  return (
    <div className="juego-pantalla">
      <p className="eyebrow">Ronda 6 de 6</p>
      <h2 className="juego-titulo">Apuestas</h2>
      {estado === 'escribir' && (
        <>
          <p>Cada equipo anota en un papel cuánto apuesta y lo deja boca abajo. Nadie lo dice. Se puede apostar como máximo lo que ganó hasta ahora.</p>
          <ul className="juego-lista">
            {eqs.map((e, k) => (
              <li key={k}>
                <Chip equipo={e} puntos={t[k]} /> {topeApuesta(t[k]!) === 0 ? 'no tiene puntos para apostar' : `puede apostar de 0 a ${topeApuesta(t[k]!)}`}
              </li>
            ))}
          </ul>
          <button type="button" className="btn btn--primary juego-grande" onClick={() => setEstado('cuenta')}>
            Todos los papeles boca abajo
          </button>
        </>
      )}
      {estado === 'cuenta' && (
        <p className="juego-cuenta" role="timer" aria-live="assertive">
          {cuenta > 1 ? cuenta - 1 : '¡Ya!'}
          <span>Todos dan vuelta el papel a la vez</span>
        </p>
      )}
      {estado === 'cargar' && (
        <>
          <p className="juego-regla-fuerte">¡Papeles arriba! El anfitrión carga lo que apostó cada equipo. Ya nadie puede cambiar su apuesta.</p>
          <div className="juego-numeros">
            {eqs.map((e, k) => (
              <div key={k} className="juego-numero-fila">
                <NumeroEquipo equipo={e} etiqueta={`Apuesta de ${e.nombre}`} valor={apuestas[k]!} max={topeApuesta(t[k]!)} onCambio={(v) => setApuestas((xs) => xs.map((x, j) => (j === k ? v : x)))} />
                {apuestas[k] !== '' && Number(apuestas[k]) > topeApuesta(t[k]!) && <span className="juego-aviso">Máximo {topeApuesta(t[k]!)}: tiene {t[k]} puntos</span>}
              </div>
            ))}
          </div>
          <button type="button" className="btn btn--primary juego-grande" disabled={!valida} onClick={() => onListo(apuestas.map(Number))}>
            A la pregunta final
          </button>
        </>
      )}
    </div>
  );
}

function RondaFinal({ p, onFin }: { p: Partida; onFin: (r: Resolucion) => void }) {
  const f = famoso(p.plan.r6[0]!.famoso);
  const eqs = p.config.equipos;
  const t = puntajes(p);
  const apuestas = eqs.map((_, k) => p.apuestas?.[k] ?? 0);
  // Pausa antes de revelar (dueño, 13/12/2026: "se devela muy rápido la respuesta"): al terminar el tiempo, o cuando
  // todos escribieron, el nombre no aparece solo; el anfitrión lo muestra con un botón.
  const [estado, setEstado] = useState<'escribir' | 'tiempo' | 'revelar' | 'listo'>('escribir');
  const [aciertos, setAciertos] = useState<boolean[]>(eqs.map(() => false));
  const resta = useReloj(p.config.tiempo, 'final', estado === 'escribir', () => setEstado('tiempo'));
  const jugadas: Nueva[] = eqs.map((_, k) => {
    const a = apuestas[k]!;
    const pts = puntosApuesta(a, aciertos[k]!, t[k]!);
    return { ronda: 6, equipo: k, puntos: pts, motivo: `${aciertos[k] ? 'acertó' : 'falló'} y apostó ${a}`, tipo: 'juego' };
  });

  return (
    <div className="juego-pantalla juego-carta-entra">
      <h2 className="juego-pregunta">Pregunta final: ¿quién soy?</h2>
      <ul className="juego-lista">
        {eqs.map((e, k) => (
          <li key={k}>
            <Chip equipo={e} puntos={t[k]} /> apostó {apuestas[k]}
          </li>
        ))}
      </ul>
      <ol className="juego-pistas">
        {/* Barrio y año + los dos hitos más claros: con todos los puntos en juego, la final tiene que poder acertarse. */}
        {pistasFinal(f, p.plan.r6[0]?.variante).map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
      {estado === 'escribir' && (
        <>
          <p>Cada equipo escribe el nombre en un papel y lo da vuelta. Nadie lo dice en voz alta.</p>
          <Reloj resta={resta} total={p.config.tiempo} />
          <button type="button" className="btn btn--secondary" onClick={() => setEstado('tiempo')}>
            Ya escribieron todos
          </button>
        </>
      )}
      {estado === 'tiempo' && (
        <>
          <p className="juego-regla-fuerte">¡Lápices abajo! Todos los papeles boca abajo. ¿Listos para saber quién era?</p>
          <div className="juego-acciones">
            <button type="button" className="btn btn--primary juego-grande" onClick={() => setEstado('revelar')}>
              Ver la respuesta final
            </button>
          </div>
        </>
      )}
      {estado === 'revelar' && (
        <>
          <p className="juego-revela">
            Era <strong>{f.nombre}</strong> ({f.disciplina}).
          </p>
          <p>Den vuelta los papeles. Marcá quién escribió el nombre (vale el apellido o el nombre artístico).</p>
          <div className="juego-numeros">
            {eqs.map((e, k) => (
              <label key={k} className="juego-check">
                <input type="checkbox" checked={aciertos[k]} onChange={(ev) => setAciertos((xs) => xs.map((x, j) => (j === k ? ev.target.checked : x)))} /> <Chip equipo={e} /> escribió {f.nombre}
              </label>
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setEstado('listo')}>
            Ver cómo quedan
          </button>
        </>
      )}
      {estado === 'listo' && (
        <Resultado titulo="Apuestas resueltas" fuente={fuenteTexto(f)} onCorregir={() => setEstado('revelar')} onSeguir={() => onFin({ jugadas })}>
          <ListaPuntos p={p} jugadas={jugadas} />
        </Resultado>
      )}
    </div>
  );
}

function Desempate({ p, intento, onFin }: { p: Partida; intento: number; onFin: (r: Resolucion | null) => void }) {
  const empatados = primeros(p);
  const id = p.plan.desempate[intento];
  const [anios, setAnios] = useState<string[]>(p.config.equipos.map(() => ''));
  const [estado, setEstado] = useState<'cargar' | 'listo'>('cargar');
  if (!id) {
    return (
      <div className="juego-pantalla">
        <h2 className="juego-titulo">¡Empate final!</h2>
        <p>Después de 3 preguntas de desempate siguen iguales: comparten el primer puesto.</p>
        <button type="button" className="btn btn--primary" onClick={() => onFin(null)}>
          Ver el final
        </button>
      </div>
    );
  }
  const f = famoso(id);
  const real = anio(f);
  const g = ganadorDesempate(
    empatados.map((e) => ({ equipo: e, anio: anios[e]!.length === 4 ? Number(anios[e]) : null })),
    real,
  );
  return (
    <div className="juego-pantalla juego-carta-entra">
      <p className="eyebrow">Desempate</p>
      <h2 className="juego-pregunta">¿En qué año nació {f.nombre}?</h2>
      <p>Solo juegan los equipos empatados. Anotan en un papel; gana el más cercano.</p>
      {estado === 'cargar' ? (
        <>
          <div className="juego-numeros">
            {empatados.map((e) => (
              <NumeroEquipo key={e} equipo={p.config.equipos[e]!} etiqueta={`Año que anotó ${p.config.equipos[e]!.nombre}`} valor={anios[e]!} onCambio={(v) => setAnios((xs) => xs.map((x, j) => (j === e ? v : x)))} />
            ))}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setEstado('listo')}>
            Ver el año real
          </button>
        </>
      ) : (
        <Resultado
          titulo={`Nació en ${real}. ${g === null ? 'Siguen empatados: otra pregunta.' : `Gana ${p.config.equipos[g]!.nombre}.`}`}
          fuente={fuenteTexto(f)}
          onCorregir={() => setEstado('cargar')}
          onSeguir={() => onFin(g === null ? null : { jugadas: [{ ronda: null, equipo: g, puntos: 1, motivo: 'ganó el desempate', tipo: 'desempate' }] })}
        />
      )}
    </div>
  );
}

// ───────────────────────── Pausa entre rondas ─────────────────────────

const MOTIVOS = ['Error del anfitrión', 'Falta', 'Usó el celular', 'Regalo de la mesa'];

function Historial({ p, onAlternar }: { p: Partida; onAlternar?: (n: number) => void }) {
  if (p.historial.length === 0) return <p>Todavía no hay jugadas.</p>;
  return (
    <ol className="juego-historial" reversed>
      {[...p.historial].reverse().map((j) => (
        <li key={j.n} className={j.anulada ? 'juego-anulada' : undefined}>
          <span>
            {j.ronda ? `Ronda ${j.ronda} · ` : ''}
            {p.config.equipos[j.equipo]!.nombre} · {j.puntos > 0 ? `+${j.puntos}` : j.puntos} · {j.motivo}
            {j.tipo === 'ajuste' ? ' (ajuste)' : ''}
            {j.anulada ? ' (anulada)' : ''}
          </span>
          {onAlternar && j.tipo !== 'corte' && (
            <button type="button" className="btn btn--chip" onClick={() => onAlternar(j.n)}>
              {j.anulada ? 'Recuperar' : 'Anular'}
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}

function Pausa({ p, ronda, onCambio, onSeguir }: { p: Partida; ronda: number; onCambio: (p: Partida) => void; onSeguir: () => void }) {
  const t = puntajes(p);
  const r = puntajesRonda(p, ronda);
  const orden = p.config.equipos.map((_, k) => k).sort((a, b) => t[b]! - t[a]!);
  const [editar, setEditar] = useState(false);
  const [verHistorial, setVerHistorial] = useState(false);
  const [deltas, setDeltas] = useState<number[]>(p.config.equipos.map(() => 0));
  const [motivo, setMotivo] = useState(MOTIVOS[0]!);
  const guardar = () => {
    const js: Nueva[] = deltas.flatMap((d, k) => (d ? [{ ronda, equipo: k, puntos: d, motivo: `ajuste entre rondas: ${motivo.toLowerCase()}`, tipo: 'ajuste' as const }] : []));
    onCambio(anotarVarias(p, js));
    setDeltas(deltas.map(() => 0));
    setEditar(false);
  };
  return (
    <div className="juego-pantalla">
      <p className="eyebrow">Pausa · terminó la ronda {ronda} de 6</p>
      <h2 className="juego-titulo">Así van</h2>
      <ol className="juego-tabla">
        {orden.map((k) => (
          <li key={k}>
            <Chip equipo={p.config.equipos[k]!} puntos={t[k]} /> <span className="juego-nota">+{r[k]} en esta ronda</span>
          </li>
        ))}
      </ol>
      <p className="juego-nota">Pueden parar todo lo que quieran: el juego espera. Lo que viene: ronda {ronda + 1}, {RONDAS[ronda]!.titulo}</p>

      {editar ? (
        <div className="juego-editar">
          <h3 className="juego-subtitulo">Editar puntos</h3>
          {p.config.equipos.map((e, k) => (
            <div key={k} className="juego-editar-fila">
              <Chip equipo={e} puntos={t[k]! + deltas[k]!} />
              {[-5, -1, 1, 5].map((d) => (
                <button key={d} type="button" className="btn btn--chip" disabled={t[k]! + deltas[k]! + d < 0} aria-label={`${d > 0 ? 'Sumar' : 'Restar'} ${Math.abs(d)} a ${e.nombre}`} onClick={() => setDeltas((xs) => xs.map((x, j) => (j === k ? x + d : x)))}>
                  {d > 0 ? `+${d}` : `−${-d}`}
                </button>
              ))}
              {deltas[k] !== 0 && <strong>{deltas[k]! > 0 ? `+${deltas[k]}` : deltas[k]}</strong>}
            </div>
          ))}
          <label className="juego-campo">
            <span>Motivo (queda en el historial)</span>
            <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
              {MOTIVOS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <div className="juego-acciones">
            <button type="button" className="btn btn--secondary" onClick={() => setEditar(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--primary" disabled={deltas.every((d) => d === 0)} onClick={guardar}>
              Guardar ajuste
            </button>
          </div>
        </div>
      ) : (
        <div className="juego-acciones">
          <button type="button" className="btn btn--secondary" onClick={() => setEditar(true)}>
            Editar puntos
          </button>
          <button type="button" className="btn btn--secondary" aria-expanded={verHistorial} onClick={() => setVerHistorial((v) => !v)}>
            {verHistorial ? 'Ocultar historial' : 'Ver historial y anular una jugada'}
          </button>
        </div>
      )}
      {verHistorial && <Historial p={p} onAlternar={(n) => onCambio(alternarAnulada(p, n))} />}
      <button type="button" className="btn btn--primary juego-grande" onClick={onSeguir}>
        Seguimos
      </button>
    </div>
  );
}

/** Lo que manda el cartel de Albus al final: quién ganó y una invitación a jugar. */
function textoResultado(p: Partida): string {
  const t = puntajes(p);
  const gan = primeros(p);
  const g = gan[0]!;
  return gan.length === 1
    ? `¡Jugamos Famoso por barrio y ganó ${p.config.equipos[g]!.nombre} con ${t[g]} puntos! ¿Se animan a una partida?`
    : '¡Jugamos Famoso por barrio y terminó en empate! ¿Se animan a una partida?';
}

/** Botón de opinión (dueño, 29/12/2026: «sumá un botón de feedback en el juego para mejorarlo»): puntaje y comentario opcional. */
function BotonOpinar() {
  const [ver, setVer] = useState(false);
  if (ver) return <Opinar tipo="juego" id="famoso-por-barrio" nombre="Famoso por barrio" />;
  return (
    <p className="juego-opinar">
      <button type="button" className="btn btn--secondary" onClick={() => setVer(true)}>
        Contanos cómo mejorarlo
      </button>
    </p>
  );
}

function Final({ p, onOtra, onNueva }: { p: Partida; onOtra: () => void; onNueva: () => void }) {
  const t = puntajes(p);
  const orden = p.config.equipos.map((_, k) => k).sort((a, b) => t[b]! - t[a]!);
  const gan = primeros(p);
  const d = duracionReal(p);
  const [ver, setVer] = useState(false);
  return (
    <div className="juego-pantalla juego-final">
      <span className={`juego-c-${p.config.equipos[orden[0]!]!.color}`} aria-hidden="true">
        <Confeti largo n={40} />
      </span>
      <p className="eyebrow">Final</p>
      <h2 className="juego-titulo">{gan.length === 1 ? `¡Ganó ${p.config.equipos[gan[0]!]!.nombre}!` : '¡Empate en el primer puesto!'}</h2>
      <ol className="juego-tabla juego-podio">
        {orden.map((k, pos) => (
          <li key={k} className={`juego-esc juego-esc--${Math.min(pos + 1, 4)} juego-c-${p.config.equipos[k]!.color}`} data-pos={pos + 1}>
            <Chip equipo={p.config.equipos[k]!} puntos={t[k]} desde={0} />
          </li>
        ))}
      </ol>
      <p className="juego-nota">
        {p.historial.filter((j) => j.tipo === 'juego').length} jugadas · {correcciones(p)} correcciones a la vista de todos.
      </p>
      {d && (
        <p className="juego-nota juego-duracion-real">
          Duró {d.total} {d.total === 1 ? 'minuto' : 'minutos'}. Por ronda: {d.rondas.slice(0, -1).join(', ')} y {d.rondas.at(-1)}.
        </p>
      )}
      {/* Compartir en redes (dueño, 12/12): Albus se asoma sobre este botón con el cartel "¡Compartilo!". */}
      <div className="juego-compartir">
        <a
          className="btn btn--primary"
          href={`https://wa.me/?text=${encodeURIComponent(`${textoResultado(p)}\n${SITE_URL}${FAMOSO_PATH}?utm_source=whatsapp&utm_medium=share&utm_campaign=albus`)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-ev="share"
          data-ev-type="juego"
          data-ev-id="famoso-por-barrio"
          data-ev-label="whatsapp-resultado"
        >
          Mandar el resultado por WhatsApp
          <span className="visually-hidden"> (se abre en otra pestaña)</span>
        </a>{' '}
        <ShareMenu path={FAMOSO_PATH} text={textoResultado(p)} type="juego" id="famoso-por-barrio" campaign="albus" label="Otras redes" />
      </div>
      <div className="juego-acciones">
        <button type="button" className="btn btn--secondary" onClick={onOtra}>
          Jugar otra vez (mismos equipos)
        </button>
        <button type="button" className="btn btn--secondary" onClick={onNueva}>
          Armar otra partida
        </button>
        <button type="button" className="btn btn--secondary" aria-expanded={ver} onClick={() => setVer((v) => !v)}>
          Ver todas las jugadas
        </button>
      </div>
      {ver && <Historial p={p} />}
      <BotonOpinar />
    </div>
  );
}

// ───────────────────────── Marcador y menú ─────────────────────────

function turnoActual(p: Partida): number | null {
  const f = p.fase;
  if (f.tipo !== 'pregunta') return null;
  if (f.ronda === 1) return p.plan.r1[f.i]?.equipo ?? null;
  if (f.ronda === 3) return p.plan.r3[f.i]?.equipo ?? null;
  if (f.ronda === 5) return p.plan.r5[f.i]?.equipo ?? null;
  return null;
}

function etiquetaFase(p: Partida): string {
  const f = p.fase;
  if (f.tipo === 'pregunta') {
    const total = [p.plan.r1, p.plan.r2, p.plan.r3, p.plan.r4, p.plan.r5, p.plan.r6][f.ronda - 1]!.length;
    return `Ronda ${f.ronda} de 6 · ${RONDAS[f.ronda - 1]!.titulo} · ${f.i + 1} de ${total}`;
  }
  if (f.tipo === 'intro') return `Ronda ${f.ronda} de 6`;
  if (f.tipo === 'pausa') return `Pausa después de la ronda ${f.ronda}`;
  if (f.tipo === 'apuestas') return 'Ronda 6 de 6 · Apuestas';
  if (f.tipo === 'desempate') return 'Desempate';
  if (f.tipo === 'fin') return 'Final';
  return 'Antes de empezar';
}

function Marcador({ p, turnoVivo, musica }: { p: Partida; turnoVivo: number | null; musica: ReturnType<typeof useMusica> }) {
  const t = puntajes(p);
  const turno = turnoVivo ?? turnoActual(p);
  const racha = rachas(p.historial, p.config.equipos.length);
  return (
    <div className="juego-marcador" aria-label="Marcador">
      <div className="juego-marcador-equipos">
        {p.config.equipos.map((e, k) => (
          <span key={k} className="juego-marcador-eq">
            <Chip equipo={e} puntos={t[k]} turno={turno === k} />
            <Racha n={racha[k] ?? 0} />
          </span>
        ))}
      </div>
      <div className="juego-marcador-fila">
        <p className="juego-marcador-fase">{etiquetaFase(p)}</p>
        <button type="button" className="juego-musica" aria-pressed={musica.encendida} onClick={musica.alternar}>
          {musica.encendida ? '♪ Música' : '♪ Sin música'}
        </button>
      </div>
    </div>
  );
}

function Menu({ onTerminar }: { onTerminar: () => void }) {
  const [seguro, setSeguro] = useState(false);
  return (
    <details className="juego-menu">
      <summary>Reglas y opciones</summary>
      <ul className="juego-lista">
        <li>La pausa es solo entre rondas. Este menú no detiene el reloj.</li>
        <li>Celulares guardados: no se usan ni para buscar una foto. Quien lo use pierde esa pregunta.</li>
        <li>El juego sortea los famosos y suma los puntos. El anfitrión toca lo que dijo cada equipo.</li>
        <li>Los puntos se corrigen en la pausa (Editar puntos) y todo queda en el historial.</li>
        {RONDAS.map((r) => (
          <li key={r.n}>
            <strong>
              Ronda {r.n}. {r.titulo}:
            </strong>{' '}
            {r.como} ({r.puntos})
          </li>
        ))}
      </ul>
      {seguro ? (
        <p>
          ¿Terminar la partida? Se pierde el marcador.{' '}
          <button type="button" className="btn btn--secondary" onClick={onTerminar}>
            Sí, terminar
          </button>{' '}
          <button type="button" className="btn btn--secondary" onClick={() => setSeguro(false)}>
            No
          </button>
        </p>
      ) : (
        <button type="button" className="btn btn--chip" onClick={() => setSeguro(true)}>
          Terminar partida
        </button>
      )}
    </details>
  );
}

// ───────────────────────── Página ─────────────────────────

/** /juegos/famoso-por-barrio (escondida hasta el lanzamiento: sin links, noindex, fuera del sitemap). */
export function FamosoPorBarrioPage() {
  const [partida, setPartida] = useState<Partida | null>(null);
  const [turnoVivo, setTurnoVivo] = useState<number | null>(null);
  // Partida guardada en este navegador (para retomar). En el pre-render no hay navegador: null.
  const [guardada, setGuardada] = useState<Partida | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return leerPartida(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  });
  const [equiposPrevios, setEquiposPrevios] = useState<Equipo[] | undefined>();
  const arriba = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!partida) return;
    try {
      if (partida.fase.tipo === 'fin') window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(partida));
    } catch {
      /* lleno o bloqueado */
    }
  }, [partida]);
  // Pantalla encendida mientras se juega: en el celular se apagaba mientras los equipos escriben en papel.
  // Sin permisos; si el navegador no lo tiene, no pasa nada. Al volver a la pestaña se pide de nuevo.
  const jugando = partida !== null && partida.fase.tipo !== 'fin';
  // Música de fondo: mientras se juega, no en la pausa entre rondas ni en el podio.
  const musica = useMusica(partida !== null && partida.fase.tipo !== 'fin' && partida.fase.tipo !== 'pausa');
  // Albus reacciona a cada jugada (AlbusJuego): el cartel de acierto o de error le avisa; la racha sale del historial.
  const fz = partida?.fase;
  const faseClave = !partida || !fz ? '' : fz.tipo === 'pregunta' ? `p${fz.ronda}-${fz.i}-${partida.cortes}` : fz.tipo === 'desempate' ? `d${fz.intento}` : fz.tipo;
  const [reaccion, setReaccion] = useState<{ tipo: ReaccionAlbus; n: number; clave: string } | null>(null);
  const vivo = useRef({ partida, faseClave });
  useEffect(() => {
    vivo.current = { partida, faseClave };
  });
  const avisarAlbus = useCallback((tipo: 'bien' | 'mal' | 'tiempo', equipo?: number) => {
    const { partida: pa, faseClave: clave } = vivo.current;
    const racha = tipo === 'bien' && pa && equipo !== undefined ? (rachas(pa.historial, pa.config.equipos.length)[equipo] ?? 0) + 1 : 0;
    setReaccion((r) => ({ tipo: tipo !== 'bien' ? 'mal' : racha >= 3 ? 'racha' : 'bien', n: (r?.n ?? 0) + 1, clave }));
  }, []);
  useEffect(() => {
    if (!jugando || typeof navigator === 'undefined' || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null;
    let vivo = true;
    const pedir = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (vivo) lock = l;
          else void l.release();
        })
        .catch(() => {
          /* batería baja o no permitido: sigue sin bloqueo */
        });
    };
    pedir();
    document.addEventListener('visibilitychange', pedir);
    return () => {
      vivo = false;
      document.removeEventListener('visibilitychange', pedir);
      void lock?.release();
    };
  }, [jugando]);
  // Cada pantalla nueva arranca arriba, con el foco en el marcador (anuncia el cambio).
  const clave = partida ? JSON.stringify(partida.fase) : '';
  useEffect(() => {
    if (!partida) return;
    arriba.current?.scrollIntoView?.({ block: 'start' });
    arriba.current?.focus();
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps

  const pasar = (p: Partida) => {
    const q = avanzar(p);
    if (q.fase.tipo === 'pausa') track(`ronda_${q.fase.ronda}`, q);
    if (q.fase.tipo === 'fin') track('fin', q);
    setPartida(q);
  };
  const resolver = (r: Resolucion) => {
    let p = anotarVarias(partida!, r.jugadas);
    if (r.comodin) p = { ...p, comodines: { ...p.comodines, [r.comodin.tipo]: p.comodines[r.comodin.tipo].map((x, k) => (k === r.comodin!.equipo ? false : x)) } };
    pasar(p);
  };
  const empezar = (c: { equipos: Equipo[]; preguntas: CantidadPreguntas; tiempo: Tiempo }) => {
    // Cada partida evita los famosos que ya salieron en este navegador (rotan todos antes de repetir).
    let vistos: string[] = [];
    try {
      vistos = leerVistos(window.localStorage.getItem(VISTOS_KEY));
    } catch {
      /* sin localStorage: sorteo sin memoria */
    }
    const p = nuevaPartida({ ...c, semilla: semillaNueva() }, Date.now(), vistos);
    try {
      window.localStorage.setItem(VISTOS_KEY, JSON.stringify(sumarVistos(vistos, p.plan)));
    } catch {
      /* sin lugar: sigue igual */
    }
    track('inicio', p);
    musica.arrancar();
    setGuardada(null);
    setPartida(p);
  };

  if (!partida) {
    return (
      <Armado
        inicial={equiposPrevios}
        guardada={guardada}
        onEmpezar={empezar}
        onRetomar={() => {
          const p = retomar(guardada!);
          musica.arrancar();
          const cortada = p !== guardada;
          setPartida(cortada ? anotarVarias(p, [{ ronda: p.fase.tipo === 'pregunta' ? p.fase.ronda : null, equipo: 0, puntos: 0, motivo: 'se cortó con una pregunta en pantalla: se anuló y salió otra', tipo: 'corte' }]) : p);
          setGuardada(null);
        }}
        onDescartar={() => {
          try {
            window.localStorage.removeItem(STORAGE_KEY);
          } catch {
            /* nada */
          }
          setGuardada(null);
        }}
      />
    );
  }

  const f = partida.fase;
  let pantalla: ReactNode;
  switch (f.tipo) {
    case 'antes':
      pantalla = <AntesDeEmpezar p={partida} onListo={() => pasar(partida)} />;
      break;
    case 'intro':
      pantalla = <IntroRonda ronda={f.ronda} equipos={partida.config.equipos} onEmpezar={() => pasar(partida)} />;
      break;
    case 'pregunta': {
      const props = { p: partida, i: f.i, onFin: resolver };
      const k = `${f.ronda}-${f.i}-${partida.cortes}`;
      pantalla =
        f.ronda === 1 ? <RondaBarrio key={k} {...props} /> : f.ronda === 2 ? <RondaAnio key={k} {...props} /> : f.ronda === 3 ? <RondaCadena key={k} {...props} /> : f.ronda === 4 ? <RondaQuien key={k} {...props} /> : f.ronda === 5 ? <RondaIntruso key={k} {...props} /> : <RondaFinal key={k} p={partida} onFin={resolver} />;
      break;
    }
    case 'pausa':
      pantalla = <Pausa p={partida} ronda={f.ronda} onCambio={setPartida} onSeguir={() => pasar(partida)} />;
      break;
    case 'apuestas':
      pantalla = <Apuestas p={partida} onListo={(apuestas) => pasar({ ...partida, apuestas })} />;
      break;
    case 'desempate':
      pantalla = (
        <Desempate
          key={f.intento}
          p={partida}
          intento={f.intento}
          onFin={(r) => {
            if (r) return resolver(r);
            if (partida.plan.desempate[f.intento + 1]) setPartida({ ...partida, fase: { tipo: 'desempate', intento: f.intento + 1 } });
            else pasar(partida);
          }}
        />
      );
      break;
    case 'fin':
      pantalla = (
        <Final
          p={partida}
          onOtra={() => empezar({ equipos: partida.config.equipos, preguntas: partida.config.preguntas, tiempo: partida.config.tiempo })}
          onNueva={() => {
            setEquiposPrevios(partida.config.equipos);
            setPartida(null);
          }}
        />
      );
      break;
  }

  return (
    <div className="juego">
      <PageHeading title="Famoso por barrio" className="visually-hidden" />
      <div ref={arriba} tabIndex={-1} className="juego-arriba">
        <Marcador p={partida} turnoVivo={turnoVivo} musica={musica} />
      </div>
      <SonidoEncendido.Provider value={musica.encendida}>
        <AvisarAlbus.Provider value={avisarAlbus}>
          <TurnoVivo.Provider value={setTurnoVivo}>{pantalla}</TurnoVivo.Provider>
        </AvisarAlbus.Provider>
      </SonidoEncendido.Provider>
      {(f.tipo === 'pregunta' || f.tipo === 'desempate' || f.tipo === 'fin') && (
        <AlbusJuego key={faseClave} reaccion={reaccion?.clave === faseClave ? reaccion : null} final={f.tipo === 'fin'} />
      )}
      {f.tipo !== 'fin' && (
        <Menu
          onTerminar={() => {
            try {
              window.localStorage.removeItem(STORAGE_KEY);
            } catch {
              /* nada */
            }
            setEquiposPrevios(partida.config.equipos);
            setPartida(null);
          }}
        />
      )}
    </div>
  );
}
