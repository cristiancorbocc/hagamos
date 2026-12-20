import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { trackEvent } from '../analytics/analytics';
import { CONTACT_EMAIL } from '../config/site';
import { achicarFoto, type FotoLista } from '../places/fotoFormulario';
import {
  BARRIOS_CABA,
  CONVOCATORIAS,
  DESTACAR_AVISO,
  DESTACAR_EVENTO_ACTIVO,
  DESTACAR_INCLUYE,
  DESTACAR_TITULO,
  ENTRADAS,
  ERRORES_EVENTO,
  ERROR_GENERICO_EVENTO,
  EVENTO_API,
  FORMULARIO_EVENTO_ACTIVO,
  MAX_DESCRIPCION,
  MAX_FOTOS_EVENTO,
  MIN_DESCRIPCION,
  MIN_FOTOS_EVENTO,
  PERMISO_EVENTO,
  ROLES,
  TIPOS_EVENTO,
  fechaLarga,
  hoyBA,
  largoDescripcion,
  pareceEmailEvento,
  pareceLinkPublico,
} from '../events/publicaEvento';
import { CardPhoto } from './CardPhoto';
import { FechaCal } from './FechaCal';
import './PublicaEvento.css';

/*
 * "Publicá tu evento gratis" (dueño, 17/12/2026: "el diseño tiene que ser tope de gama, estamos tomando la confianza de
 * la persona con su evento"). Tres pasos con barra de progreso (regla del dueño, 08/12: progreso en todo flujo de varios
 * pasos), vista previa de la tarjeta antes de mandar y confirmación con lo que sigue. Los datos viven en el estado (no en
 * el DOM), así no se pierden al ir y volver entre pasos ni si el envío falla.
 */

type Campo =
  | 'nombre' | 'tipo' | 'fecha' | 'hora' | 'lugar' | 'direccion' | 'barrio' | 'convocatoria' | 'entrada' | 'link'
  | 'descripcion' | 'fotos' | 'quien' | 'rol' | 'email' | 'permiso';
type Texto = 'nombre' | 'tipo' | 'fecha' | 'hora' | 'otrasFechas' | 'lugar' | 'direccion' | 'barrio' | 'convocatoria' | 'entrada' | 'link' | 'descripcion' | 'credito' | 'quien' | 'rol' | 'email';
type Fase = 'abierto' | 'enviando' | 'listo';
type Achicar = (archivo: File) => Promise<FotoLista>;

const PASOS = [
  { titulo: 'El evento', bajada: 'Lo básico para encontrarlo: qué es, cuándo y dónde.', campos: ['nombre', 'tipo', 'fecha', 'hora', 'lugar', 'direccion', 'barrio', 'convocatoria', 'entrada', 'link'] },
  { titulo: 'Contalo y mostralo', bajada: 'Lo que hace que alguien tenga ganas de ir. Acá se gana la recomendación.', campos: ['descripcion', 'fotos'] },
  { titulo: 'Vos y el envío', bajada: 'Para responderte. Antes de mandar, mirá cómo queda.', campos: ['quien', 'rol', 'email', 'permiso'] },
] as const satisfies readonly { titulo: string; bajada: string; campos: readonly Campo[] }[];

const VACIO: Record<Texto, string> = {
  nombre: '', tipo: '', fecha: '', hora: '', otrasFechas: '', lugar: '', direccion: '', barrio: '', convocatoria: '', entrada: '',
  link: '', descripcion: '', credito: '', quien: '', rol: '', email: '',
};

const ev = (label: string) => trackEvent('publica_evento', { content_type: 'form', label });

/** Errores de un paso, en el orden en que aparecen los campos. */
function erroresDe(paso: number, d: Record<Texto, string>, fotos: number, permiso: boolean): Partial<Record<Campo, string>> {
  const e: Partial<Record<Campo, string>> = {};
  const malo: Record<Campo, boolean> = {
    nombre: d.nombre.trim().length < 3,
    tipo: !d.tipo,
    fecha: !d.fecha || d.fecha < hoyBA(),
    hora: !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.hora),
    lugar: d.lugar.trim().length < 2,
    direccion: d.direccion.trim().length < 4,
    barrio: !d.barrio,
    convocatoria: !d.convocatoria,
    entrada: !d.entrada,
    link: !pareceLinkPublico(d.link),
    descripcion: largoDescripcion(d.descripcion) < MIN_DESCRIPCION,
    fotos: fotos < MIN_FOTOS_EVENTO,
    quien: d.quien.trim().length < 2,
    rol: !d.rol,
    email: !pareceEmailEvento(d.email),
    permiso: !permiso,
  };
  for (const c of PASOS[paso]?.campos ?? []) if (malo[c]) e[c] = ERRORES_EVENTO[c];
  return e;
}

/** Formulario "Publicá tu evento gratis". `activo` y `achicar` se cambian solo en los tests (jsdom no tiene canvas). */
export function PublicaEvento({ activo = FORMULARIO_EVENTO_ACTIVO, achicar = achicarFoto }: { activo?: boolean; achicar?: Achicar }) {
  const uid = useId();
  const abiertoEn = useRef(0);
  const cajaRef = useRef<HTMLElement>(null);
  const pasoRef = useRef<HTMLHeadingElement>(null);
  const listoRef = useRef<HTMLHeadingElement>(null);
  const movido = useRef(false);
  const [fase, setFase] = useState<Fase>('abierto');
  const [paso, setPaso] = useState(0);
  const [d, setD] = useState<Record<Texto, string>>(VACIO);
  const [fotos, setFotos] = useState<FotoLista[]>([]);
  const [permiso, setPermiso] = useState(false);
  const [destacar, setDestacar] = useState(false);
  const [leyendo, setLeyendo] = useState(0);
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [errorFoto, setErrorFoto] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');

  useEffect(() => {
    abiertoEn.current = Date.now();
  }, []);
  useEffect(() => {
    if (!movido.current) return;
    pasoRef.current?.focus({ preventScroll: true });
    cajaRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [paso]);
  useEffect(() => {
    if (fase === 'listo') listoRef.current?.focus();
  }, [fase]);

  if (!activo) {
    return (
      <section className="pe" aria-labelledby={`${uid}-titulo`}>
        <h2 id={`${uid}-titulo`}>Mandanos tu evento</h2>
        <p>
          Escribinos a <strong>{CONTACT_EMAIL}</strong> con el nombre, el día y la hora, el lugar con la dirección, un link público, una
          descripción completa y al menos {MIN_FOTOS_EVENTO} fotos.
        </p>
      </section>
    );
  }

  const set = (k: Texto, v: string) => {
    setD((x) => ({ ...x, [k]: v }));
    setErrores((e) => (e[k as Campo] ? { ...e, [k]: undefined } : e));
  };

  async function sumarFotos(lista: FileList | null) {
    const archivos = Array.from(lista ?? []).slice(0, MAX_FOTOS_EVENTO - fotos.length);
    if (!archivos.length) return;
    setErrorFoto('');
    setErrores((e) => ({ ...e, fotos: undefined }));
    setLeyendo(archivos.length);
    const listas: FotoLista[] = [];
    for (const a of archivos) {
      try {
        listas.push(await achicar(a));
      } catch {
        setErrorFoto(ERRORES_EVENTO.foto ?? '');
      }
    }
    setFotos((f) => [...f, ...listas].slice(0, MAX_FOTOS_EVENTO));
    setLeyendo(0);
  }

  const portada = (i: number) =>
    setFotos((f) => {
      const elegida = f[i];
      return elegida ? [elegida, ...f.filter((_, j) => j !== i)] : f;
    });

  function validar(p: number): boolean {
    const nuevos = erroresDe(p, d, fotos.length, permiso);
    setErrores(nuevos);
    const primero = PASOS[p]?.campos.find((c) => nuevos[c]);
    if (primero) {
      cajaRef.current?.querySelector<HTMLElement>(`[data-campo="${primero}"]`)?.focus();
      return false;
    }
    return true;
  }

  function ir(p: number) {
    movido.current = true;
    setErrorGeneral('');
    setPaso(p);
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (paso < PASOS.length - 1) {
      if (validar(paso)) {
        ir(paso + 1);
        ev(`paso_${paso + 2}`);
      }
      return;
    }
    if (!validar(paso)) return;
    const cuerpo = new FormData();
    for (const [k, v] of Object.entries(d)) cuerpo.set(k, v.trim());
    cuerpo.set('caba', 'si');
    cuerpo.set('autorizo', 'si');
    cuerpo.set('destacar', destacar ? 'si' : 'no');
    cuerpo.set('web', String(new FormData(e.currentTarget).get('web') ?? ''));
    cuerpo.set('t', String(Date.now() - abiertoEn.current));
    fotos.forEach((f, i) => cuerpo.append('fotos', f.blob, `evento-${i + 1}.jpg`));
    setFase('enviando');
    try {
      const r = await fetch(EVENTO_API, { method: 'POST', body: cuerpo });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error ?? 'envio');
      setFase('listo');
      ev('enviado');
      // Sin datos personales ni montos: solo que alguien pidió destacar (dueño, 20/12/2026).
      if (destacar) trackEvent('destacado_pedido', { content_type: 'form' });
    } catch (err) {
      const codigo = err instanceof Error ? err.message : 'envio';
      setErrorGeneral(ERRORES_EVENTO[codigo] ?? ERROR_GENERICO_EVENTO);
      setFase('abierto');
      ev(`error_${codigo}`.slice(0, 40));
    }
  }

  if (fase === 'listo') {
    return (
      <section className="pe pe--listo" aria-labelledby={`${uid}-listo`}>
        <div className="pe__check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h2 id={`${uid}-listo`} ref={listoRef} tabIndex={-1}>
          ¡Recibimos {d.nombre.trim() ? `“${d.nombre.trim()}”` : 'tu evento'}!
        </h2>
        <p className="pe__lead">Gracias por la confianza. Esto es lo que sigue:</p>
        <ol className="pe__siguiente">
          <li>
            <strong>Lo leemos con atención.</strong> Una persona del equipo revisa la descripción y las fotos.
          </li>
          <li>
            <strong>Lo confirmamos en la fuente.</strong> Miramos el link público que nos pasaste.
          </li>
          <li>
            <strong>Te escribimos a {d.email.trim() || 'tu mail'}.</strong> Si entra en la agenda, con el link. Si falta algo, te lo pedimos.
          </li>
        </ol>
        {destacar && (
          <p className="pe__nota">
            Pediste destacarlo: te mandamos por mail el precio y el link de pago. Se destaca solo después de verificarlo y de confirmar el pago.
          </p>
        )}
        <p className="pe__nota">Si no ves nuestro mail, buscalo en Spam o en Promociones.</p>
      </section>
    );
  }

  const enviando = fase === 'enviando';
  const idError = (c: Campo) => `${uid}-${c}-error`;
  const describe = (c: Campo, ayuda?: boolean) => [ayuda ? `${uid}-${c}-ayuda` : '', errores[c] ? idError(c) : ''].filter(Boolean).join(' ') || undefined;
  const error = (c: Campo) =>
    errores[c] ? (
      <p className="pe__error" id={idError(c)}>
        {errores[c]}
      </p>
    ) : null;
  const ayuda = (c: Campo, texto: ReactNode) => (
    <p className="pe__ayuda" id={`${uid}-${c}-ayuda`}>
      {texto}
    </p>
  );
  const input = (
    c: Texto & Campo,
    etiqueta: string,
    extra: { max: number; tipo?: string; ejemplo?: string; auto?: string; modo?: 'email' | 'url'; ayuda?: ReactNode; min?: string },
  ) => (
    <div className="pe__campo">
      <label htmlFor={`${uid}-${c}`}>{etiqueta}</label>
      <input
        id={`${uid}-${c}`}
        type={extra.tipo ?? 'text'}
        inputMode={extra.modo}
        data-campo={c}
        value={d[c]}
        min={extra.min}
        maxLength={extra.max}
        placeholder={extra.ejemplo}
        autoComplete={extra.auto ?? 'off'}
        aria-invalid={!!errores[c]}
        aria-describedby={describe(c, !!extra.ayuda)}
        onChange={(e) => set(c, e.currentTarget.value)}
      />
      {extra.ayuda && ayuda(c, extra.ayuda)}
      {error(c)}
    </div>
  );
  const opciones = (c: 'tipo' | 'convocatoria' | 'entrada', etiqueta: string, lista: readonly (readonly [string, string])[], tarjetas = false, nota?: ReactNode) => (
    <fieldset className="pe__campo" aria-describedby={describe(c, !!nota)}>
      <legend>{etiqueta}</legend>
      <div className={tarjetas ? 'pe__tarjetas' : 'pe__chips'} role="radiogroup" aria-invalid={!!errores[c]}>
        {lista.map(([valor, texto], i) => (
          <label key={valor} className={tarjetas ? 'pe__tarjeta' : 'pe__chip'}>
            <input type="radio" name={`${uid}-${c}`} value={valor} checked={d[c] === valor} data-campo={i === 0 ? c : undefined} onChange={() => set(c, valor)} />
            <span>{texto}</span>
          </label>
        ))}
      </div>
      {nota && ayuda(c, nota)}
      {error(c)}
    </fieldset>
  );

  const portadaLista = fotos[0];
  const vista = (
    <article className="card event-card pe-tarjeta" aria-label="Vista previa de tu evento">
      {d.fecha && <FechaCal iso={d.fecha} today={hoyBA()} />}
      {portadaLista ? (
        <CardPhoto src={portadaLista.vista} credito={d.credito.trim() || 'Foto del organizador'} />
      ) : (
        <div className="card-photo pe-tarjeta__vacia">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="12" cy="12" r="3.2" />
            <path d="M8 5l1.5-2h5L16 5" />
          </svg>
          <span>Acá va tu portada</span>
        </div>
      )}
      <div className="card-top">
        <span className="badge badge--category">{d.tipo || 'Tipo de evento'}</span>
        {d.entrada === 'gratis' && <span className="badge badge--free">Gratis</span>}
        {d.entrada === 'con-entrada' && <span className="badge badge--ticket">Con entrada</span>}
      </div>
      <h3 className="card-title">{d.nombre.trim() || 'Nombre del evento'}</h3>
      <p className="event-when">
        <strong>{d.fecha ? fechaLarga(d.fecha) : 'Fecha'}</strong>
        {d.hora && <span className="event-time"> · {d.hora} h</span>}
      </p>
      <p className="event-where">{[d.lugar.trim() || 'Sala o lugar', d.barrio].filter(Boolean).join(' · ')}</p>
    </article>
  );
  const largo = largoDescripcion(d.descripcion);
  const faltanFotos = Math.max(0, MIN_FOTOS_EVENTO - fotos.length);

  return (
    <div className="pe-grilla">
    <section ref={cajaRef} className="pe" aria-labelledby={`${uid}-titulo`}>
      <div className="pe__cabeza">
        <ol className="pe__progreso" aria-label="Progreso">
          {PASOS.map((p, i) => (
            <li key={p.titulo} className={i < paso ? 'is-hecho' : i === paso ? 'is-actual' : undefined} aria-current={i === paso ? 'step' : undefined}>
              <span className="pe__num" aria-hidden="true">
                {i < paso ? (
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className="pe__etiqueta">{p.titulo}</span>
            </li>
          ))}
        </ol>
        <h2 id={`${uid}-titulo`} ref={pasoRef} tabIndex={-1}>
          <span className="visually-hidden">
            Paso {paso + 1} de {PASOS.length}:
          </span>{' '}
          {PASOS[paso]?.titulo}
        </h2>
        <p className="pe__bajada">{PASOS[paso]?.bajada}</p>
      </div>

      <form className="pe__form" onSubmit={enviar} noValidate aria-busy={enviando}>
        {paso === 0 && (
          <>
            {input('nombre', 'Nombre del evento', { max: 120, ejemplo: 'Ej.: Festival de Jazz en la terraza' })}
            {opciones('tipo', '¿Qué tipo de evento es?', TIPOS_EVENTO.map((t) => [t, t] as const))}
            <div className="pe__fila">
              {input('fecha', 'Fecha', { max: 10, tipo: 'date', min: hoyBA() })}
              {input('hora', 'Hora de inicio', { max: 5, tipo: 'time' })}
            </div>
            <div className="pe__campo">
              <label htmlFor={`${uid}-otrasFechas`}>
                Otras funciones <span className="pe__opcional">(opcional)</span>
              </label>
              <input id={`${uid}-otrasFechas`} value={d.otrasFechas} maxLength={200} placeholder="Ej.: también el 27/12 y el 3/1 a las 21 h" onChange={(e) => set('otrasFechas', e.currentTarget.value)} />
            </div>
            {input('lugar', 'Sala o lugar', { max: 120, ejemplo: 'Ej.: Teatro El Extranjero' })}
            <div className="pe__fila">
              {input('direccion', 'Dirección', { max: 150, auto: 'street-address', ejemplo: 'Calle y altura' })}
              <div className="pe__campo">
                <label htmlFor={`${uid}-barrio`}>Barrio</label>
                <select
                  id={`${uid}-barrio`}
                  data-campo="barrio"
                  value={d.barrio}
                  aria-invalid={!!errores.barrio}
                  aria-describedby={describe('barrio')}
                  onChange={(e) => set('barrio', e.currentTarget.value)}
                >
                  <option value="">Elegí el barrio</option>
                  {BARRIOS_CABA.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                {error('barrio')}
              </div>
            </div>
            {opciones(
              'convocatoria',
              '¿Cuánta gente esperás?',
              Object.entries(CONVOCATORIAS),
              true,
              'Por ahora la agenda suma eventos de 100 personas para arriba: así cada plan que recomendamos vale la salida.',
            )}
            {opciones('entrada', '¿Cómo es la entrada?', Object.entries(ENTRADAS))}
            {input('link', 'Link público del evento', {
              max: 300,
              modo: 'url',
              ejemplo: 'https://… o instagram.com/…',
              ayuda: 'La web, la boletería o el Instagram del lugar o de quien organiza. Ahí lo confirmamos.',
            })}
          </>
        )}

        {paso === 1 && (
          <>
            <div className="pe__campo">
              <label htmlFor={`${uid}-descripcion`}>Contanos el evento</label>
              <div className="pe__guia" id={`${uid}-descripcion-ayuda`}>
                <p>Escribilo como se lo contarías a un amigo para convencerlo de ir:</p>
                <ul>
                  <li>Quién toca, actúa o lo organiza, y qué lo hace especial.</li>
                  <li>Qué se va a vivir: el show, el ambiente, la música, la comida.</li>
                  <li>Para quién es y qué conviene saber (edad, duración, si hay que reservar).</li>
                </ul>
              </div>
              <textarea
                id={`${uid}-descripcion`}
                data-campo="descripcion"
                rows={8}
                value={d.descripcion}
                maxLength={MAX_DESCRIPCION}
                aria-invalid={!!errores.descripcion}
                aria-describedby={[`${uid}-descripcion-ayuda`, `${uid}-descripcion-cuenta`, errores.descripcion ? idError('descripcion') : ''].filter(Boolean).join(' ')}
                onChange={(e) => set('descripcion', e.currentTarget.value)}
              />
              <div className="pe__cuenta" id={`${uid}-descripcion-cuenta`}>
                <span className="pe__medidor" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (largo / MIN_DESCRIPCION) * 100)}%` }} className={largo >= MIN_DESCRIPCION ? 'is-ok' : undefined} />
                </span>
                <span>{largo >= MIN_DESCRIPCION ? `${largo} caracteres. ¡Muy bien!` : `${largo} de ${MIN_DESCRIPCION} caracteres como mínimo`}</span>
              </div>
              {error('descripcion')}
            </div>

            <fieldset className="pe__campo" aria-describedby={describe('fotos', true)}>
              <legend>Fotos del evento</legend>
              {ayuda(
                'fotos',
                <>
                  Entre {MIN_FOTOS_EVENTO} y {MAX_FOTOS_EVENTO}, nítidas y sin texto encima: del show, del lugar o de ediciones anteriores. Si el
                  evento se destaca, las usamos también en redes. La primera es la portada.
                </>,
              )}
              <ul className="pe__fotos">
                {fotos.map((f, i) => (
                  <li key={f.vista.slice(-24) + i} className={i === 0 ? 'is-portada' : undefined}>
                    <img src={f.vista} alt={`Foto ${i + 1} del evento`} />
                    {i === 0 ? (
                      <span className="pe__portada">Portada</span>
                    ) : (
                      <button type="button" className="pe__hacer-portada" aria-label={`Usar la foto ${i + 1} de portada`} disabled={enviando} onClick={() => portada(i)}>
                        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
                        </svg>
                      </button>
                    )}
                    <button type="button" className="pe__quitar" aria-label={`Quitar la foto ${i + 1}`} disabled={enviando} onClick={() => setFotos((x) => x.filter((_, j) => j !== i))}>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </li>
                ))}
                {fotos.length < MAX_FOTOS_EVENTO && (
                  <li>
                    <label className="pe__sumar">
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                        className="visually-hidden"
                        data-campo="fotos"
                        disabled={enviando || leyendo > 0}
                        onChange={(e) => {
                          const lista = e.currentTarget.files;
                          void sumarFotos(lista).then(() => undefined);
                          e.currentTarget.value = '';
                        }}
                      />
                      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <circle cx="12" cy="12" r="3.2" />
                        <path d="M8 5l1.5-2h5L16 5" />
                      </svg>
                      <span>{leyendo ? 'Preparando…' : fotos.length ? 'Sumar más' : 'Elegir fotos'}</span>
                    </label>
                  </li>
                )}
              </ul>
              <p className="pe__estado-fotos" aria-live="polite">
                {faltanFotos ? `Faltan ${faltanFotos} ${faltanFotos === 1 ? 'foto' : 'fotos'} como mínimo.` : `${fotos.length} fotos listas.`}
              </p>
              {errorFoto && <p className="pe__error">{errorFoto}</p>}
              {error('fotos')}
            </fieldset>
            <div className="pe__campo">
              <label htmlFor={`${uid}-credito`}>
                Crédito de las fotos <span className="pe__opcional">(opcional)</span>
              </label>
              <input id={`${uid}-credito`} value={d.credito} maxLength={120} placeholder="Ej.: Foto de @fotografa" onChange={(e) => set('credito', e.currentTarget.value)} />
            </div>
          </>
        )}

        {paso === 2 && (
          <>
            <div className="pe__fila">
              {input('quien', 'Tu nombre', { max: 80, auto: 'name' })}
              <div className="pe__campo">
                <label htmlFor={`${uid}-rol`}>Tu relación con el evento</label>
                <select id={`${uid}-rol`} data-campo="rol" value={d.rol} aria-invalid={!!errores.rol} aria-describedby={describe('rol')} onChange={(e) => set('rol', e.currentTarget.value)}>
                  <option value="">Elegí una opción</option>
                  {Object.entries(ROLES).map(([v, t]) => (
                    <option key={v} value={v}>
                      {t}
                    </option>
                  ))}
                </select>
                {error('rol')}
              </div>
            </div>
            {input('email', 'Tu mail', {
              max: 120,
              tipo: 'email',
              modo: 'email',
              auto: 'email',
              ejemplo: 'hola@tusala.com.ar',
              ayuda: 'Te escribimos solo por este evento. No lo publicamos ni lo compartimos.',
            })}

            <div className="pe__vista pe__vista--paso">
              <p className="pe__vista-titulo">Así lo vería la gente</p>
              {vista}
            </div>

            {DESTACAR_EVENTO_ACTIVO && (
            <div className="pe__campo">
              <label className="pe__permiso pe__destacar">
                <input type="checkbox" checked={destacar} data-campo="destacar" aria-describedby={`${uid}-destacar-ayuda`} onChange={(e) => setDestacar(e.currentTarget.checked)} />
                <span>
                  {DESTACAR_TITULO} <em>(opcional, es pago)</em>
                </span>
              </label>
              <div className="pe__ayuda" id={`${uid}-destacar-ayuda`}>
                <p>Un evento destacado sale con la marca «Destacado»:</p>
                <ul>
                  {DESTACAR_INCLUYE.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p>{DESTACAR_AVISO}</p>
              </div>
            </div>
            )}

            <div className="pe__campo">
              <label className="pe__permiso">
                <input type="checkbox" checked={permiso} data-campo="permiso" aria-invalid={!!errores.permiso} aria-describedby={describe('permiso')} onChange={(e) => {
                  setPermiso(e.currentTarget.checked);
                  setErrores((x) => ({ ...x, permiso: undefined }));
                }} />
                <span>{PERMISO_EVENTO}</span>
              </label>
              {error('permiso')}
            </div>
          </>
        )}

        {/* Trampa para robots: una persona no la ve ni la completa. */}
        <div className="visually-hidden" aria-hidden="true">
          <label>
            No completar
            <input name="web" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {errorGeneral && (
          <p className="pe__error pe__error--general" role="alert">
            {errorGeneral} Si sigue fallando, escribinos a {CONTACT_EMAIL} con los datos del evento.
          </p>
        )}

        <div className="pe__acciones">
          {paso > 0 && (
            <button type="button" className="btn pe__volver" disabled={enviando} onClick={() => ir(paso - 1)}>
              Volver
            </button>
          )}
          <button type="submit" className="btn btn--primary pe__seguir" disabled={enviando || leyendo > 0}>
            {paso < PASOS.length - 1 ? 'Seguir' : enviando ? 'Enviando…' : 'Enviar mi evento'}
          </button>
        </div>
        <p className="visually-hidden" role="status">
          {enviando ? 'Enviando el evento' : ''}
        </p>
      </form>
    </section>
    <aside className="pe-costado" aria-label="Tu evento en la agenda">
      <div className="pe__vista pe__vista--costado">
        <p className="pe__vista-titulo">Así lo vería la gente</p>
        {vista}
      </div>
      <Sigue />
    </aside>
    </div>
  );
}

/** Lo que pasa después de mandar: los pasos tienen orden, por eso van numerados. */
function Sigue() {
  return (
    <div className="pe-sigue">
      <h2>Qué pasa después</h2>
      <ol>
        <li>
          <strong>Lo lee una persona.</strong> Revisamos la descripción y las fotos con atención.
        </li>
        <li>
          <strong>Lo confirmamos en la fuente.</strong> Miramos el link público que nos pasaste.
        </li>
        <li>
          <strong>Te escribimos.</strong> Si entra, con el link a tu evento en la agenda. Si falta algo, te lo pedimos.
        </li>
        <li>
          <strong>Los que se destacan, a redes.</strong> Con tus fotos y su crédito.
        </li>
      </ol>
    </div>
  );
}
