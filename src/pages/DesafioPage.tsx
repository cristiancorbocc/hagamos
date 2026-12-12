import "./JuegosPage.css";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { PageHeading } from "../components/PageHeading";
import { trackEvent } from "../analytics/analytics";
import { Link } from "../router";
import { Albus } from "../components/Albus";
import { FAMOSO_PATH, verbo } from "../juegos/famosoPorBarrio";
import {
  DESAFIO_FAQ,
  DESAFIO_KEY,
  DESAFIO_PATH,
  PREGUNTAS_DESAFIO,
  aciertosDe,
  barrioDelDia,
  cuadros,
  fechaLarga,
  hoyBA,
  leerEstado,
  preguntasDelDia,
  rachaVigente,
  terminar,
  textoCompartir,
  tiempoTexto,
  type EstadoDesafio,
  type PreguntaDesafio,
} from "../juegos/desafio";

type Paso = { tipo: "inicio" } | { tipo: "pregunta"; i: number; elegida: number | null } | { tipo: "fin" };

const ITEM = "desafio-del-dia";

function frase(n: number): string {
  if (n === PREGUNTAS_DESAFIO) return "¡Perfecto! Sabés más que un taxista.";
  if (n === 4) return "¡Muy bien!";
  if (n === 3) return "Bien ahí.";
  if (n === 2) return "Zafaste.";
  return "Mañana hay revancha.";
}

/** "1 día" o "3 días seguidos". */
const rachaTexto = (n: number) => (n === 1 ? "1 día" : `${n} días seguidos`);

// Valores que solo existen en el navegador (como en AbiertoAhora): sin suscripción, se leen en cada render.
const sinCambios = () => () => {};
function leerGuardado(): string | null {
  try {
    return window.localStorage.getItem(DESAFIO_KEY);
  } catch {
    return null; // sin almacenamiento: se juega igual, sin racha
  }
}

/** /juegos/desafio: 5 preguntas iguales para todos, de a uno y en 2 minutos (dueño, 09/12/2026). */
export function DesafioPage() {
  // La fecha y la racha se leen en el navegador: el HTML prerenderizado no sabe qué día es ni qué jugaste.
  const hoy = useSyncExternalStore(sinCambios, () => hoyBA(), () => null);
  const guardado = useSyncExternalStore(sinCambios, leerGuardado, () => null);
  const [recien, setRecien] = useState<EstadoDesafio | null>(null);
  const estado = useMemo(() => recien ?? leerEstado(guardado), [recien, guardado]);
  const [paso, setPaso] = useState<Paso>({ tipo: "inicio" });
  const [aciertos, setAciertos] = useState<boolean[]>([]);
  const inicio = useRef(0);
  const foco = useRef<HTMLHeadingElement & HTMLDivElement>(null);

  // La fecha queda fija al empezar: si la partida cruza la medianoche, las preguntas no cambian a mitad de camino.
  const [fechaJuego, setFechaJuego] = useState<string | null>(null);
  const fecha = fechaJuego ?? hoy;
  const preguntas = useMemo(() => (fecha ? preguntasDelDia(fecha) : []), [fecha]);
  const jugadoHoy = fecha !== null && estado.resultado?.fecha === fecha;

  // Cada pantalla nueva (pregunta, respuesta o final) lleva el foco a su título: el lector de pantalla la anuncia.
  const clave = paso.tipo === "pregunta" ? `${paso.i}-${paso.elegida === null ? "p" : "r"}` : paso.tipo;
  useEffect(() => {
    if (paso.tipo !== "inicio") foco.current?.focus();
  }, [clave, paso.tipo]);

  function empezar() {
    if (!hoy || jugadoHoy) return;
    inicio.current = Date.now();
    setFechaJuego(hoy);
    setAciertos([]);
    setPaso({ tipo: "pregunta", i: 0, elegida: null });
    trackEvent("desafio_inicio", { item_id: ITEM, fecha: hoy });
  }

  function elegir(o: number) {
    if (paso.tipo !== "pregunta" || paso.elegida !== null) return;
    setAciertos((a) => [...a, o === preguntas[paso.i]?.correcta]);
    setPaso({ ...paso, elegida: o });
  }

  function seguir() {
    if (paso.tipo !== "pregunta" || !fecha) return;
    if (paso.i + 1 < PREGUNTAS_DESAFIO) {
      setPaso({ tipo: "pregunta", i: paso.i + 1, elegida: null });
      return;
    }
    const segundos = Math.max(1, Math.round((Date.now() - inicio.current) / 1000));
    const nuevo = terminar(estado, fecha, aciertos, segundos);
    setRecien(nuevo);
    try {
      window.localStorage.setItem(DESAFIO_KEY, JSON.stringify(nuevo));
    } catch {
      /* sin almacenamiento */
    }
    trackEvent("desafio_fin", { item_id: ITEM, fecha, aciertos: aciertosDe({ aciertos }), segundos, racha: nuevo.racha });
    setPaso({ tipo: "fin" });
  }

  const pregunta = paso.tipo === "pregunta" ? preguntas[paso.i] : undefined;

  return (
    <>
      <Breadcrumbs trail={[["Juegos", "/juegos"], ["Desafío del día", DESAFIO_PATH]]} />
      <div className="juego desafio">
        {paso.tipo === "pregunta" && pregunta ? (
          <Pregunta p={pregunta} i={paso.i} elegida={paso.elegida} foco={foco} onElegir={elegir} onSeguir={seguir} />
        ) : (
          <>
            <p className="eyebrow">De a uno · 2 minutos · gratis</p>
            <PageHeading title="Desafío del día" />
            <p className="lead lead--small">
              5 preguntas sobre famosos nacidos en la Ciudad, las mismas para todos. Mañana hay otras.
            </p>
            {fecha && (
              <p className="juego-nota">
                Hoy es {fechaLarga(fecha)}.
                {rachaVigente(estado, fecha) > 0 && ` Tu racha: ${rachaTexto(rachaVigente(estado, fecha))}.`}
              </p>
            )}
            {fecha && jugadoHoy && estado.resultado ? (
              <Final hoy={fecha} estado={estado} preguntas={preguntas} foco={paso.tipo === "fin" ? foco : undefined} />
            ) : (
              <>
                <button type="button" className="btn btn--primary juego-grande" onClick={empezar} disabled={!hoy}>
                  Jugar el desafío
                </button>
                <h2 className="section-title">Cómo se juega</h2>
                <ul className="desafio-reglas">
                  <li>Cada pregunta tiene 4 opciones: el barrio, la década o quién es.</li>
                  <li>Tocás una y ves la respuesta al instante.</li>
                  <li>Al final compartís tu resultado, sin las respuestas.</li>
                  <li>Si jugás todos los días sumás racha. Si un día no podés, tenés 1 día de gracia por semana.</li>
                </ul>
              </>
            )}
            <p className="juego-nota desafio-grupo">
              ¿Son varios? <Link to={FAMOSO_PATH}>Jueguen Famoso por barrio en grupo</Link>.
            </p>
            <h2 className="section-title">Preguntas frecuentes</h2>
            <dl className="juegos-faq">
              {DESAFIO_FAQ.map((f) => (
                <div key={f.q}>
                  <dt>{f.q}</dt>
                  <dd>{f.a}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </>
  );
}

function Pregunta({
  p,
  i,
  elegida,
  foco,
  onElegir,
  onSeguir,
}: {
  p: PreguntaDesafio;
  i: number;
  elegida: number | null;
  foco: RefObject<HTMLHeadingElement & HTMLDivElement | null>;
  onElegir: (o: number) => void;
  onSeguir: () => void;
}) {
  const respondida = elegida !== null;
  const bien = elegida === p.correcta;
  const correcta = p.opciones[p.correcta] ?? "";
  const era = p.tipo === "decada" ? `la ${correcta.toLowerCase()}` : correcta;
  return (
    <section aria-labelledby="desafio-pregunta">
      <p className="juego-nota">
        Pregunta {i + 1} de {PREGUNTAS_DESAFIO}
      </p>
      <ol className="desafio-avance" aria-hidden="true">
        {Array.from({ length: PREGUNTAS_DESAFIO }, (_, k) => (
          <li key={k} className={k < i || (k === i && respondida) ? "desafio-avance-hecho" : k === i ? "desafio-avance-ahora" : ""} />
        ))}
      </ol>
      <h1 className="juego-pregunta" id="desafio-pregunta" tabIndex={-1} ref={respondida ? undefined : foco}>
        {p.texto}
      </h1>
      <ul className="desafio-pistas">
        {p.pistas.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <div className="juego-grilla">
        {p.opciones.map((o, k) => {
          const clase = respondida && k === p.correcta ? " desafio-ok" : respondida && k === elegida ? " desafio-mal" : "";
          return (
            <button
              key={o}
              type="button"
              className={`btn btn--secondary juego-opcion${clase}`}
              aria-disabled={respondida || undefined}
              onClick={() => onElegir(k)}
            >
              {o}
              {clase === " desafio-ok" && <span className="visually-hidden"> (correcta)</span>}
              {clase === " desafio-mal" && <span className="visually-hidden"> (tu respuesta)</span>}
            </button>
          );
        })}
      </div>
      {respondida && (
        <div className="juego-resultado" role="status" tabIndex={-1} ref={foco}>
          <Albus key={i} pose={bien ? "festeja" : "sorpresa"} size={64} className="juego-albus juego-albus--lado" />
          <p className="juego-resultado-titulo">{bien ? "¡Bien!" : `No: era ${era}.`}</p>
          <p>{p.dato}</p>
          <button type="button" className="btn btn--primary" onClick={onSeguir}>
            {i + 1 < PREGUNTAS_DESAFIO ? "Siguiente" : "Ver mi resultado"}
          </button>
        </div>
      )}
    </section>
  );
}

function Final({
  hoy,
  estado,
  preguntas,
  foco,
}: {
  hoy: string;
  estado: EstadoDesafio;
  preguntas: PreguntaDesafio[];
  foco: RefObject<HTMLHeadingElement & HTMLDivElement | null> | undefined;
}) {
  const r = estado.resultado!;
  const n = aciertosDe(r);
  const b = barrioDelDia(hoy);
  const [aviso, setAviso] = useState("");

  async function compartir() {
    const text = textoCompartir(r, estado.racha, "compartir");
    try {
      if (navigator.share) {
        await navigator.share({ text });
        trackEvent("share", { content_type: "juego", item_id: ITEM, label: "desafio_compartir" });
        return;
      }
      await navigator.clipboard.writeText(text);
      setAviso("Copiado: pegalo donde quieras.");
      trackEvent("share", { content_type: "juego", item_id: ITEM, label: "desafio_copiar" });
    } catch {
      /* canceló o el navegador no deja copiar */
    }
  }

  return (
    <>
      <section className="juego-resultado desafio-final" aria-labelledby="desafio-final">
        <Albus pose={n >= 4 ? "festeja" : n >= 2 ? "feliz" : "guino"} size={72} className="juego-albus juego-albus--lado" />
        <h2 className="juego-resultado-titulo" id="desafio-final" tabIndex={-1} ref={foco}>
          {n} de {PREGUNTAS_DESAFIO}. {frase(n)}
        </h2>
        <p className="desafio-cuadros" role="img" aria-label={`Acertaste ${n} de ${PREGUNTAS_DESAFIO}`}>
          {cuadros(r.aciertos)}
        </p>
        <p>
          Lo hiciste en {tiempoTexto(r.segundos)}. Racha: {rachaTexto(estado.racha)}.
        </p>
        <div className="juego-acciones">
          <button type="button" className="btn btn--primary" onClick={compartir}>
            Compartir el resultado
          </button>
          <a
            className="btn btn--secondary"
            href={`https://wa.me/?text=${encodeURIComponent(textoCompartir(r, estado.racha, "whatsapp"))}`}
            target="_blank"
            rel="noopener noreferrer"
            data-ev="share"
            data-ev-type="juego"
            data-ev-id={ITEM}
            data-ev-label="desafio_whatsapp"
          >
            Mandar por WhatsApp
            <span className="visually-hidden"> (se abre en otra pestaña)</span>
          </a>
        </div>
        <p className="juego-nota" role="status">
          {aviso}
        </p>
        <p className="juego-nota">Mañana a las 0 h hay un desafío nuevo.</p>
      </section>
      <section className="desafio-barrio" aria-labelledby="desafio-barrio">
        <h2 className="section-title" id="desafio-barrio">
          Hoy en {b.barrio}
        </h2>
        <p>
          {b.famoso && `${b.famoso.nombre} ${verbo(b.famoso)} en ${b.barrio}. `}
          Mirá qué hacer en el barrio: lugares y planes de la guía, con su fuente.
        </p>
        <Link
          to={b.path}
          className="btn btn--secondary"
          onClick={() => trackEvent("juego", { item_id: ITEM, label: "barrio" })}
        >
          Ver qué hacer en {b.barrio}
        </Link>
      </section>
      {preguntas.length > 0 && (
        <details className="desafio-repaso">
          <summary>Ver las respuestas de hoy</summary>
          <ol>
            {preguntas.map((p) => (
              <li key={p.famoso.id}>{p.dato}</li>
            ))}
          </ol>
        </details>
      )}
    </>
  );
}
