import { Fragment, Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { PUBLICA_EVENTO_PATH } from '../events/publicaEventoRuta';
import { Albus, Huellitas } from '../components/Albus';
import { ShareGuide } from '../components/ShareGuide';
import { trackEvent } from '../analytics/analytics';
import { BrandPlaca } from '../components/BrandPlaca';
import { CardPhoto } from '../components/CardPhoto';
import { eventPhoto, fichaDeSala } from '../photos/eventPhoto';
import { CategoryIcon } from '../components/CategoryIcon';
import { EventActions } from '../components/EventActions';
import { ScrollRail } from '../components/ScrollRail';
import { PageHeading } from '../components/PageHeading';
import {
  AGENDA_EVENTS,
  agendaPath,
  calendarDays,
  defaultFilter,
  displayTitle,
  filterEvents,
  nextDayWithEvents,
  formatDates,
  formatDay,
  formatDayFrom,
  textoCierre,
  ultimosDias,
  formatLongDay,
  isPreset,
  isRango,
  whenRange,
  lastSelectableDay,
  lastUpdated,
  needsReconfirm,
  nextDate,
  parseWhen,
  sortByNext,
  vigente,
  whenQuery,
  type When,
} from '../events/agenda';
import { COSTO_LABEL, costoDe } from '../events/costo';
import { CATEGORY_INFO, categoryPath, groupByCategory, presentCategories } from '../events/categories';
import { SOURCE_LICENSE, SOURCE_NAME, SOURCE_URL, todayInBuenosAires, type AgendaEvent, type Category } from '../events/importer';
import { ZONE_SLUG, matchesSearch, tieneResumen, zoneFromSlug, type Landing } from '../events/landings';
import { ARIA_DESTACADO, ETIQUETA_DESTACADO, estaDestacado, subirDestacados } from '../events/destacadoPago';
import { STAND_UP_PATH, esStandUp } from '../events/standUp';
import { eventTimeLine, momentosDe, type Momento } from '../events/times';
import { ZONES, barrioOf, barrioSlug, zoneOf, zoneOfBarrio, type Zone } from '../events/zones';
import { ssrComponents } from '../ssrComponents';
import { EspacioEnLista, EspacioPublicitario } from '../monetizacion/Anuncio';
import { Link, escribirDireccion, useEstadoDeLaDireccion, useRouter } from '../router';
import { PhotoScope, useCardImage } from '../components/PhotoScope';
import { PlanThumb } from '../components/PlanThumb';
import { FiltroGrupo, FiltrosPanel } from '../components/FiltrosPanel';
import { FechaCal } from '../components/FechaCal';
import { fechaChip, fechasCercanas } from '../events/fechas';
import { MONTHS, monthName, monthPath } from '../events/month';
import { ResumenAlPasar } from '../components/ResumenAlPasar';
import { empiezanPronto, faltanLabel, type Pronto } from '../events/pronto';

/** Cuántas actividades se muestran por sección antes de “Ver las N”. */
export const SECTION_PREVIEW = 4;

function emptyLabel(when: When): string {
  if (isRango(when)) return 'para ese finde';
  if (!isPreset(when)) return `para el ${formatLongDay(when)}`;
  return { today: 'para hoy', weekend: 'para este finde', week: 'para los próximos 7 días', all: 'por ahora' }[when];
}

/** La URL solo se lee y se escribe estando en la agenda (no en tests ni en el pre-render de otra ruta). */
const onAgendaUrl = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/agenda');

/** Los filtros del link (?gratis=, ?barrio=, ?zona=, ?momento=, ?q=); sin el dato, lo de la página temática o nada. */
function gratisDe(search: string, landing?: Landing): boolean {
  const p = new URLSearchParams(search);
  return p.has('gratis') ? p.get('gratis') === '1' : landing?.free === true;
}
function zonaDe(search: string, events: readonly AgendaEvent[], landing?: Landing): string {
  const p = new URLSearchParams(search);
  const barrioParam = p.get('barrio');
  if (barrioParam) {
    const found = events.map(barrioOf).find((b) => b && barrioSlug(b) === barrioParam);
    if (found) return `b:${found}`;
  }
  return p.get('zona') === 'todas' ? 'all' : (zoneFromSlug(p.get('zona') ?? '') ?? landing?.zone ?? 'all');
}
function momentoDe(search: string): Momento | 'all' {
  const m = new URLSearchParams(search).get('momento');
  return m === 'tarde' || m === 'noche' ? m : 'all';
}
const buscadoDe = (search: string) => new URLSearchParams(search).get('q') ?? '';

/**
 * Destacado de la semana (dueño, 07/12/2026): una foto grande arriba de la agenda sin filtros. Solo una actividad con
 * foto propia de su sala (nunca ilustrativa ni la de la ficha, que se comparte), la más próxima de la semana.
 */
export function pickDestacado(events: readonly AgendaEvent[], today: string): AgendaEvent | null {
  return (
    sortByNext(filterEvents(events, 'week', today), today).find((x) => {
      const p = eventPhoto(x, AGENDA_EVENTS);
      return p && !p.illustrative && !p.opciones;
    }) ?? null
  );
}

function Destacado({ event: e, today }: { event: AgendaEvent | null; today: string }) {
  const photo = useCardImage(e?.id ?? 'destacado', e?.category ?? 'Otros', e ? eventPhoto(e, AGENDA_EVENTS) : null);
  if (!e || !photo || photo.illustrative) return null;
  return (
    <Link to={agendaPath(e.id)} className="photo-tile agenda-destacado" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="destacado">
      <img src={photo.src} alt="" width={640} height={400} loading="lazy" decoding="async" />
      <span className="photo-tile-text">
        <span className="agenda-destacado__kicker">Destacado de la semana</span>
        <strong>{displayTitle(e.title)}</strong>
        <span>
          {formatDates(e, today)}
          {e.venue ? ` · ${e.venue}` : ''}
        </span>
      </span>
    </Link>
  );
}

function EventCard({
  event: e,
  today,
  day,
  headingLevel,
}: {
  event: AgendaEvent;
  today: string;
  /** Día que se está mirando (el elegido en el calendario o la próxima función). */
  day: string;
  headingLevel: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const time = eventTimeLine(e, day, today);
  const photo = useCardImage(e.id, e.category, eventPhoto(e, AGENDA_EVENTS));
  const pago = estaDestacado(e, today);
  const costo = e.free ? '' : COSTO_LABEL[costoDe(e)];
  return (
    <article className={`card event-card${pago ? ' event-card--destacado' : ''}`} data-cat={e.category} aria-labelledby={`ev-${e.id}`}>
      {/* Fecha tipo calendario (dueño, 07/12/2026): se escanea de un vistazo; el texto completo sigue abajo. */}
      <FechaCal iso={day} today={today} />
      {/* Foto de la sala o, si no hay, una de referencia de su tipo sin repetir en la pantalla; la placa solo si se agotaran. */}
      {photo ? <CardPhoto src={photo.src} illustrative={photo.illustrative} alt={photo.illustrative ? '' : (e.venue ?? '')} credito={photo.credito} /> : <BrandPlaca kind={e.category} where={e.barrio ?? e.venue} seed={e.id} />}
      <div className="card-top">
        {/* Con foto arriba, el ícono de categoría sobraba: alcanza la etiqueta (tarjeta más baja, 07/12/2026). */}
        <span className="badge badge--category">{e.category}</span>
        {e.free === true && <span className="badge badge--free">Gratis</span>}
        {costo && <span className="badge badge--ticket">{costo}</span>}
        {pago && (
          <span className="badge badge--destacado" aria-label={ARIA_DESTACADO}>
            {ETIQUETA_DESTACADO}
          </span>
        )}
      </div>
      <Heading id={`ev-${e.id}`} className="card-title">
        <Link to={agendaPath(e.id)} className="card-link" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="tarjeta" {...(pago ? { 'data-ev-destacado': 'true' } : {})}>
          {displayTitle(e.title)}
        </Link>
      </Heading>
      <p className="event-when">
        <strong>{formatDates(e, today)}</strong>
        {time && <span className="event-time"> · {time}</span>}
      </p>
      {(e.venue || e.barrio) && <p className="event-where">{[e.venue, e.barrio].filter(Boolean).join(' · ')}</p>}
      {needsReconfirm(e, today) && <p className="event-reconfirm">Confirmá fecha y horario en la fuente antes de ir.</p>}
      <EventActions event={e} compact />
      {/* Al final: algunas grillas de tarjeta ubican la foto por ser el primer hijo. */}
      <ResumenAlPasar obtener={() => e.description} />
    </article>
  );
}

/**
 * "Empieza pronto" (dueño, 07/12/2026): con "Hoy", lo que arranca en las próximas 3 horas, por hora de inicio.
 * La hora la sabe solo el navegador: en el HTML va el lugar reservado (misma altura, no salta) y se llena al cargar.
 */
const cadaMedioMinuto = (cb: () => void) => {
  const id = window.setInterval(cb, 30_000);
  return () => window.clearInterval(id);
};
const minutoActual = () => Math.floor(Date.now() / 60_000);
const sinHora = () => null;

function EmpiezaPronto({ events, today, now: fixedNow }: { events: readonly AgendaEvent[]; today: string; now?: Date }) {
  // En el HTML (y al hidratar) no hay hora: null. Después, el minuto actual, que se actualiza solo.
  const minuto = useSyncExternalStore(cadaMedioMinuto, minutoActual, sinHora);
  const now = minuto === null ? null : (fixedNow ?? new Date(minuto * 60_000));
  const pronto = now ? empiezanPronto(events, today, now) : [];
  // Sin nada en las próximas 3 horas (de madrugada, sobre todo), lo primero que arranca hoy; si ya no queda nada, no sale.
  const lista: Pronto[] = now && pronto.length === 0 ? empiezanPronto(events, today, now, 1440, 4) : pronto;
  if (now && lista.length === 0) return null;
  return (
    <section className="agenda-section pronto" aria-labelledby="agenda-pronto">
      <h2 id="agenda-pronto" className="section-title">
        {now && pronto.length === 0 ? 'Lo próximo que arranca' : 'Empieza pronto'}
      </h2>
        <ol className="pronto-list" aria-busy={now ? undefined : true}>
          {lista.map(({ event: e, hora, faltan }) => (
            <li key={e.id} data-cat={e.category}>
              <Link to={agendaPath(e.id)} className="pronto-item" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="empieza_pronto">
                <span className="pronto-cuando">
                  <strong>{faltanLabel(faltan)}</strong> · {hora}
                </span>
                <span className="pronto-titulo">{displayTitle(e.title)}</span>
                {e.venue && <span className="pronto-donde">{e.venue}</span>}
              </Link>
            </li>
          ))}
        </ol>
    </section>
  );
}

interface AgendaPageProps {
  events?: readonly AgendaEvent[];
  now?: Date;
  /** Página de una sola categoría (/agenda/categoria/:slug). */
  fixedCategory?: Category;
  /** Página temática (/agenda/hoy, /agenda/gratis, /agenda/zona/…): la agenda abierta con un filtro puesto. */
  landing?: Landing;
}

// “Lugares para ir en …” (trae la lista de lugares): se baja aparte, solo cuando se elige una zona.
const LazyNearby = lazy(() => import('./AgendaNearby').then((m) => ({ default: m.AgendaNearby })));
const LazyHoyLinks = lazy(() => import('../components/HoyBarriosLinks').then((m) => ({ default: m.HoyBarriosLinks })));
const LazyFechas = lazy(() => import('../components/FechasQueVienen').then((m) => ({ default: m.FechasQueVienen })));
// Respuesta directa y preguntas de hoy, el finde y las fechas: se bajan aparte (presupuesto de la primera visita).
const LazyResumen = lazy(() => import('../components/ResumenLanding').then((m) => ({ default: m.ResumenLanding })));

/**
 * “Seguir donde estabas” (dueño, 07/12/2026): la zona o el barrio, Gratis y el momento del día de la última visita a
 * /agenda, solo en este dispositivo. No las fechas (vencen) ni lo buscado. Nunca se aplican solos: se ofrecen.
 */
const ULTIMOS_KEY = 'hagamos:agenda-filtros';
interface Ultimos {
  zone: string;
  free: boolean;
  momento: Momento | 'all';
  label: string;
}
const leerUltimosRaw = () => {
  try {
    return window.localStorage.getItem(ULTIMOS_KEY) ?? '';
  } catch {
    return '';
  }
};
const sinSuscripcion = () => () => {};
function parseUltimos(raw: string): Ultimos | null {
  try {
    const v = JSON.parse(raw) as Partial<Ultimos>;
    if (typeof v.zone !== 'string' || typeof v.free !== 'boolean' || typeof v.label !== 'string' || v.label.length > 80) return null;
    if (v.momento !== 'all' && v.momento !== 'tarde' && v.momento !== 'noche') return null;
    return v as Ultimos;
  } catch {
    return null;
  }
}

export function AgendaPage({ events = AGENDA_EVENTS, now, fixedCategory, landing }: AgendaPageProps) {
  const today = todayInBuenosAires(now ?? new Date());
  const tema = landing?.tema;
  const scoped = fixedCategory ? events.filter((e) => e.category === fixedCategory) : tema ? events.filter(tema) : events;
  // Arranca en lo que diga el link (?fecha= / ?cuando=); si no, en el filtro de la página temática;
  // si no, en “Hoy” si hay algo hoy. Al hidratar, todo arranca como el HTML pre-armado (sin "?…") y, ya montada la
  // página, se toma del link: así React reusa el HTML en vez de armar la agenda de cero (PRO-06, useEstadoDeLaDireccion).
  const [when, setWhen, leida] = useEstadoDeLaDireccion<When>((s) => parseWhen(s, today) ?? landing?.when ?? defaultFilter(scoped, today), onAgendaUrl);
  const [onlyFree, setOnlyFree] = useEstadoDeLaDireccion((s) => gratisDe(s, landing), onAgendaUrl);
  // Dónde: 'all' (toda la ciudad), una zona ('Centro') o un barrio ('b:San Nicolás').
  const [zone, setZone] = useEstadoDeLaDireccion((s) => zonaDe(s, events, landing), onAgendaUrl);
  const pickedBarrio = zone.startsWith('b:') ? zone.slice(2) : null;
  const inWhere = (e: AgendaEvent, where: string = zone) =>
    where === 'all' || (where.startsWith('b:') ? barrioOf(e) === where.slice(2) : zoneOf(e) === where);
  // Momento del día (07/12/2026): solo actividades con hora publicada por la fuente.
  const [momento, setMomento] = useEstadoDeLaDireccion(momentoDe, onAgendaUrl);
  const [query, setQuery] = useEstadoDeLaDireccion(buscadoDe, onAgendaUrl);
  const [searchOpen, setSearchOpen] = useEstadoDeLaDireccion((s) => buscadoDe(s) !== '', onAgendaUrl);
  const searchRef = useRef<HTMLInputElement>(null);
  const searching = query.trim() !== '';

  // Los filtros quedan en la URL: se pueden compartir y sobreviven al botón Atrás. Hasta tomar los del link (al
  // hidratar) no se escribe nada: se pisaría el link con lo de por defecto.
  const firstRun = useRef(true);
  useEffect(() => {
    if (!leida) return;
    const first = firstRun.current;
    firstRun.current = false;
    // Sin tocar nada, la dirección queda limpia (/agenda).
    if (!onAgendaUrl() || (first && !window.location.search)) return;
    const params = new URLSearchParams(whenQuery(when));
    if (onlyFree !== (landing?.free === true)) params.set('gratis', onlyFree ? '1' : '0');
    if (pickedBarrio) params.set('barrio', barrioSlug(pickedBarrio));
    else if (zone !== (landing?.zone ?? 'all')) params.set('zona', zone === 'all' ? 'todas' : ZONE_SLUG[zone as Zone]);
    if (momento !== 'all') params.set('momento', momento);
    if (searching) params.set('q', query.trim());
    escribirDireccion(window.location.pathname, `?${params}`);
    if (!fixedCategory && !landing && (zone !== 'all' || onlyFree || momento !== 'all')) {
      const label = [pickedBarrio ?? (zone === 'all' ? null : zone), onlyFree ? 'Gratis' : null, momento === 'all' ? null : `De ${momento}`].filter(Boolean).join(' · ');
      try {
        window.localStorage.setItem(ULTIMOS_KEY, JSON.stringify({ zone, free: onlyFree, momento, label }));
      } catch {
        /* sin almacenamiento: no pasa nada */
      }
    }
  }, [when, onlyFree, zone, pickedBarrio, query, searching, landing, momento, fixedCategory, leida]);

  // El día elegido siempre queda a la vista en la tira (que se desplaza de costado en el celular).
  const stripRef = useRef<HTMLDivElement>(null);
  const [verDias, setVerDias] = useState(false);
  useEffect(() => {
    const pressed = stripRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    const strip = stripRef.current;
    if (!strip || !pressed) return;
    // Solo se desplaza si el día elegido quedó fuera de la vista (no al abrir en “Hoy”).
    // Solo de costado (scrollLeft): scrollIntoView también bajaba la página entera hasta la tira.
    const box = strip.getBoundingClientRect();
    const day = pressed.getBoundingClientRect();
    if (day.left < box.left || day.right > box.right) strip.scrollLeft += day.left - box.left - (box.width - day.width) / 2;
  }, [when, verDias]);

  // Al cambiar de categoría se conserva el día elegido; el href queda limpio para buscadores.
  const { navigate } = useRouter();
  // Si "Solo gratis" está puesto y la categoría tiene planes gratis, también se conserva (si no, quedaría vacía).
  const carry = (path: string, category?: Category) => (ev: MouseEvent<HTMLAnchorElement>) => {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    const gratis = onlyFree && (category === undefined || events.some((e) => e.category === category && e.free === true && vigente(e, today)));
    navigate(`${path}?${whenQuery(when)}${gratis ? '&gratis=1' : ''}`);
  };

  // Solo categorías con página propia hoy (mismo criterio que el build).
  const categories = presentCategories(events.filter((e) => vigente(e, today)));
  const hayStandUp = events.some((e) => esStandUp(e) && vigente(e, today));
  const zones = ZONES.filter((z) => scoped.some((e) => zoneOf(e) === z));
  const days = calendarDays(scoped, today);
  // Fechas especiales dentro de las dos semanas, con nombre corto para la tira ("Navidad", "Fin de año", "Feriado").
  const especiales = new Map(
    fechasCercanas(today, 14).map(({ fecha, date }) => {
      const n = fechaChip(fecha).replace(/^Día de /, '');
      return [date, /^\d/.test(n) ? (date.endsWith('-12-31') ? 'Fin de año' : 'Feriado') : n] as const;
    }),
  );
  const planes = (n: number) => (n === 1 ? '1 plan' : `${n.toLocaleString('es-AR')} planes`);
  const atajos = [
    { id: 'hoy', label: 'Hoy', n: days[0]?.count ?? 0, on: !searching && when === 'today', go: () => setWhen('today') },
    { id: 'manana', label: 'Mañana', n: days[1]?.count ?? 0, on: !searching && when === days[1]?.iso, go: () => setWhen(days[1]!.iso) },
    { id: 'finde', label: 'Este finde', n: filterEvents(scoped, 'weekend', today).length, on: !searching && when === 'weekend', go: () => setWhen('weekend') },
    { id: 'todo', label: 'Todo', n: filterEvents(scoped, 'all', today).length, on: !searching && when === 'all', go: () => setWhen('all') },
  ];
  // Buscar un nombre mira los 90 días: quien busca “Godot” quiere saber cuándo hay, no si hay hoy.
  const range: When = searching ? 'all' : when;
  // Finde de una página de fecha (sáb y dom de enero): "la próxima función" se mira desde el sábado, no desde hoy.
  const desde = !searching && isRango(when) ? whenRange(when, today)[0] : today;
  const dayOf = (e: AgendaEvent) => (searching ? null : when === 'today' ? today : isPreset(when) || isRango(when) ? null : when) ?? nextDate(e, desde);
  const inMomento = (e: AgendaEvent, m: Momento | 'all' = momento) => m === 'all' || momentosDe(e, dayOf(e)).includes(m);
  const inRange = filterEvents(scoped, range, today).filter((e) => matchesSearch(e, query));
  // Destacar mi evento (dueño, 20/12/2026): los pagos vigentes suben arriba, máx. 3, sin tocar el orden del resto.
  const visible = subirDestacados(
    sortByNext(
      inRange.filter((e) => (!onlyFree || e.free === true) && inWhere(e) && inMomento(e)),
      desde,
    ),
    today,
  );
  const momentoCount = (m: Momento) => inRange.filter((e) => (!onlyFree || e.free === true) && inWhere(e) && inMomento(e, m)).length;
  // Si el día o el finde elegido quedó vacío, se ofrece el próximo día con actividades (con los mismos filtros).
  const nextOpen =
    visible.length === 0 && !searching
      ? nextDayWithEvents(scoped, when, today, (e) => (!onlyFree || e.free === true) && inWhere(e) && matchesSearch(e, query) && (momento === 'all' || momentosDe(e, e.start).includes(momento)))
      : null;
  // Sin resultados: en lugar de una pantalla vacía, lo próximo que hay (primero respetando “gratis”, después todo).
  const alternatives = (() => {
    if (visible.length > 0) return [];
    const upcoming = sortByNext(filterEvents(scoped, 'all', today), today);
    const free = onlyFree ? upcoming.filter((e) => e.free === true) : [];
    return (free.length > 0 ? free : upcoming).slice(0, SECTION_PREVIEW);
  })();
  // Cuántas quedarían al tocar cada filtro (para no mandar a nadie a una lista vacía).
  const freeCount = inRange.filter((e) => e.free === true && inWhere(e)).length;
  const whereCount = (where: string) => inRange.filter((e) => inWhere(e, where) && (!onlyFree || e.free === true)).length;
  // Barrios de cada zona que tienen actividades en los próximos 90 días, de más a menos.
  const barriosOf = (z: Zone) => {
    const counts = new Map<string, number>();
    for (const e of scoped) {
      const b = barrioOf(e);
      if (b && zoneOf(e) === z) counts.set(b, (counts.get(b) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).map(([b]) => b);
  };

  const sourceNames = [...new Set(events.map((e) => `${e.sourceName} (${e.sourceLicense})`))];
  const updated = lastUpdated(events);
  const narrowed = onlyFree || zone !== 'all' || searching || momento !== 'all';
  const ultimosRaw = useSyncExternalStore(sinSuscripcion, leerUltimosRaw, () => '');
  const guardados = !fixedCategory && !landing && !narrowed && ultimosRaw ? parseUltimos(ultimosRaw) : null;
  const zonaValida = (z: string) => z === 'all' || zones.includes(z as Zone) || (z.startsWith('b:') && zones.some((x) => barriosOf(x).includes(z.slice(2))));
  const ultimos = guardados && zonaValida(guardados.zone) ? guardados : null;
  // ¿Lleva respuesta directa y preguntas? Las mismas condiciones que landingSummary y fechaSummary (ResumenLanding).
  // “Hoy” y “Este finde” (dueño, 27/12/2026: «Avanza con todo»): primero los planes. El párrafo entero va después de la lista.
  const directa = landing?.path === '/agenda/hoy' || landing?.path === '/agenda/este-finde';
  const conResumen = !!landing && tieneResumen(landing) && (landing.pasada !== undefined || filterEvents(scoped, landing.when, today).length > 0);
  const title = landing?.title ??(fixedCategory ? `${CATEGORY_INFO[fixedCategory].label} en Buenos Aires` : 'Agenda en Buenos Aires');
  // “Hoy” y el primer día de la tira son lo mismo: se marcan juntos.
  const selectedDay = searching ? null : when === 'today' ? today : isPreset(when) || isRango(when) ? null : when;
  // El calendario de dos semanas se abre con "Otro día" (o si ya hay otro día elegido): a la vista, solo los atajos.
  const otroDia = selectedDay !== null && selectedDay !== today && selectedDay !== days[1]?.iso;
  const calendarioAbierto = verDias || otroDia;
  // Qué filtros están puestos, a la vista junto al número (07/12/2026): se ve de un golpe por qué hay menos.
  const aplicados = [zone === 'all' ? null : (pickedBarrio ?? zone), onlyFree ? 'Gratis' : null, momento === 'all' ? null : `De ${momento}`].filter(
    (x): x is string => Boolean(x),
  );
  // "Últimos días" arriba de "Todo" y de cada categoría (07/12/2026; cierres confirmados, 26/12/2026); no se repiten abajo.
  const terminan = !landing && !narrowed && (when === 'all' || (fixedCategory && when === 'today')) ? ultimosDias(scoped, today, 4) : [];
  const destacado = !fixedCategory && !landing && !narrowed && visible.length > 3 ? pickDestacado(scoped, today) : null;
  // En la agenda por secciones los pagos van en su propio bloque arriba; en la lista plana ya son los primeros.
  const pagosArriba = !fixedCategory && !searching ? visible.filter((e) => estaDestacado(e, today)).slice(0, 3) : [];
  // Mapa del día (07/12/2026): con un día elegido, el botón abre el mapa con lo de ese día solo.
  // Con "De noche" o "Gratis" puestos, el mapa abre igual (07/12/2026: "Hoy a la noche" → mapa de esta noche).
  const mapaHref = `/mapa?capa=agenda${selectedDay ? `&fecha=${selectedDay}` : ''}${momento !== 'all' ? `&momento=${momento}` : ''}${onlyFree ? '&gratis=1' : ''}`;
  const inStrip = selectedDay !== null && days.some((d) => d.iso === selectedDay);
  // La lista entera, en texto (dueño, 26/12/2026): en las páginas por secciones, lo que no entra en las 4 tarjetas de cada
  // categoría; en una categoría, lo que viene después del día elegido. "Hoy" ya tiene la suya, por hora.
  const paraLista = searching || landing?.path === '/agenda/hoy' ? [] : fixedCategory
    ? filterEvents(scoped, 'all', today).filter((e) => (!onlyFree || e.free) && inWhere(e) && inMomento(e))
    : landing && !tema ? visible : [];
  const cardDay = (e: AgendaEvent) => selectedDay ?? nextDate(e, desde);

  // Medición (solo con permiso): qué filtros se usan y cuándo una búsqueda queda vacía. Nunca el texto buscado.
  // Espera un segundo para contar una sola vez a quien toca varios filtros seguidos o escribe.
  // Lo que llega en el link no se cuenta: la medición arranca cuando la página ya lo tomó (después de hidratar).
  const filterKey = `${String(when)}|${onlyFree}|${zone}|${searching}|${momento}`;
  const lastTracked = useRef<string | null>(null);
  useEffect(() => {
    if (!leida) return;
    if (lastTracked.current === null) {
      lastTracked.current = filterKey;
      return;
    }
    if (filterKey === lastTracked.current) return;
    const t = setTimeout(() => {
      lastTracked.current = filterKey;
      const params = {
        content_type: 'agenda',
        when: isPreset(when) ? when : 'dia',
        free: onlyFree,
        where: zone.startsWith('b:') ? 'barrio' : zone,
        category: fixedCategory ?? 'todas',
        search: searching,
        momento,
        results: visible.length,
      };
      trackEvent(visible.length > 0 ? 'filtro' : 'no_results', params);
    }, 1000);
    return () => clearTimeout(t);
  }, [filterKey, when, onlyFree, zone, fixedCategory, searching, visible.length, momento, leida]);

  const clearAll = () => {
    setWhen('all');
    setOnlyFree(false);
    setZone('all');
    setMomento('all');
    setQuery('');
    setSearchOpen(false);
  };

  // Saca zona, gratis y búsqueda; el día elegido se conserva.
  // Lugares para ir cuando quieras en la zona o el barrio elegidos (si el barrio no tiene, los de su zona).
  const pickedZone = (pickedBarrio ? zoneOfBarrio(pickedBarrio) : zone === 'all' ? null : (zone as Zone)) ?? null;
  const whereLabel = pickedBarrio ?? (pickedZone ? pickedZone : '');
  const Nearby = ssrComponents.Nearby ?? LazyNearby;
  const HoyLinks = ssrComponents.HoyLinks ?? LazyHoyLinks;
  const Fechas = ssrComponents.Fechas ?? LazyFechas;
  const Resumen = ssrComponents.Resumen ?? LazyResumen;
  // Fechas que vienen (SEO-01, 09/12/2026): fila arriba de la agenda, de hoy y del finde; en cada fecha, las otras.
  const fechasFila = !fixedCategory && (!landing || (!landing.fecha && !tema && !landing.zone && !landing.free && (landing.when === 'today' || landing.when === 'weekend')));

  const clearFilters = () => {
    setOnlyFree(false);
    setZone('all');
    setMomento('all');
    setQuery('');
    setSearchOpen(false);
  };

  const acciones = landing && (
      <div className={directa ? 'acciones-fila acciones-fila--corrida' : 'acciones-fila'}>
        {conResumen && (
          <Suspense fallback={null}>
            <Resumen landing={landing} events={events} today={today} parte="compartir" />
          </Suspense>
        )}
        <p className="map-cta">
          <Link to={mapaHref} className="btn btn--secondary btn--small" data-ev="explore" data-ev-id="mapa" data-ev-label={selectedDay ? 'agenda_dia' : 'agenda'}>
            {directa ? <>Mapa<span className="visually-hidden">{landing.when === 'today' ? ' con lo de hoy' : ' de la agenda'}</span></> : selectedDay === today ? 'Ver lo de hoy en el mapa' : selectedDay ? 'Ver ese día en el mapa' : 'Ver la agenda en el mapa'}
          </Link>
        </p>
        {conResumen && <ShareGuide path={landing.path} title={landing.seoTitle} corto={directa} />}
      </div>
  );

  return (
    <div className="agenda">
      {(fixedCategory || landing) && (
        <p className="detail-back">
          <Link to="/agenda" onClick={landing ? undefined : carry('/agenda')}>
            ← Toda la agenda
          </Link>
        </p>
      )}
      <div className="agenda-head">
        <PageHeading title={title} />
        {scoped.length > 0 && (
          <button
            type="button"
            className="icon-button"
            aria-expanded={searchOpen}
            aria-controls="agenda-search"
            onClick={() => {
              const next = !searchOpen;
              setSearchOpen(next);
              if (!next) setQuery('');
              else setTimeout(() => searchRef.current?.focus(), 0);
            }}
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
            </svg>
            <span className="visually-hidden">{searchOpen ? 'Cerrar la búsqueda' : 'Buscar en la agenda'}</span>
          </button>
        )}
      </div>
      {/* Una fecha que ya pasó deriva a lo que viene, bien arriba (SEO-01; 17/12/2026: la del 8/12 seguía trayendo clics). */}
      {landing?.pasada && (
        <>
          <p className="notice notice--warn" role="note">
            <strong>Ya pasó.</strong> Lo que viene:
          </p>
          <Suspense fallback={null}>
            <Fechas today={today} excluir={landing.fecha?.slug} titulo="Las próximas fechas" donde="fecha-pasada" />
          </Suspense>
          <p>
            <Link to="/agenda/este-finde" className="btn btn--primary" data-ev="explore" data-ev-id="este-finde" data-ev-label="fecha-pasada">
              Planes para este finde
            </Link>
          </p>
          <ul>
            <li>
              <Link to={monthPath(today.slice(0, 7))} data-ev="explore" data-ev-id="mes" data-ev-label="fecha-pasada">
                Qué hacer en {monthName(today.slice(0, 7))} en Buenos Aires
              </Link>
            </li>
            <li>
              <Link to="/agenda/gratis" data-ev="explore" data-ev-id="gratis" data-ev-label="fecha-pasada">
                Planes gratis esta semana
              </Link>
            </li>
            <li>
              <Link to="/agenda/hoy" data-ev="explore" data-ev-id="hoy" data-ev-label="fecha-pasada">
                Qué hacer hoy en Buenos Aires
              </Link>
            </li>
          </ul>
        </>
      )}
      {/* En la agenda general el resumen va después de la lista (auditoría UX-04, 22/12/2026): en el celular ocupaba la
          primera pantalla y no se veía ningún plan. En las páginas de una fecha o de "hoy" sigue arriba: es la respuesta. */}
      {directa && (conResumen || landing?.path === '/agenda/hoy') && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="corto" />
        </Suspense>
      )}
      {landing && conResumen && !directa && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="accesos" />
          <Resumen landing={landing} events={events} today={today} parte="resumen" />
          {landing.path === '/agenda/fin-de-ano' && !landing.pasada && <Resumen landing={landing} events={events} today={today} parte="por-hora" />}
        </Suspense>
      )}
      {/* Una sola fila: Mandar al grupo (si hay planes) + mapa + Compartir. Si hay "Mandar al grupo", sobra el otro WhatsApp. */}
      {landing && !directa && acciones}
      {/* Solo el finde y Música llevan calendario: lo decide ResumenLanding, que se baja aparte. */}
      {fixedCategory && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="calendario" />
        </Suspense>
      )}

      {scoped.length === 0 ? (
        <div className="empty-state">
          <Albus pose="aburrido" size={80} />
          <p className="empty-title">Todavía no hay actividades vigentes para mostrar.</p>
          <p>
            Las fuentes todavía no publicaron actividades vigentes. Las revisamos automáticamente todos los días;
            mientras tanto, buscá un plan.
          </p>
          <Link to="/ideas" className="btn btn--primary">
            Buscar un plan
          </Link>
        </div>
      ) : (
        <>
          <div id="agenda-search" className="agenda-search" hidden={!searchOpen}>
            <label className="visually-hidden" htmlFor="agenda-q">
              Buscar por obra, sala, artista o barrio
            </label>
            <input
              ref={searchRef}
              id="agenda-q"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Obra, sala, artista o barrio"
              value={query}
              onChange={(ev) => setQuery(ev.target.value)}
            />
          </div>

          {/* 1 · Cuándo (dueño, 18/12/2026: "el UX de los días está horrible"). Arriba, cuatro atajos con cuántos planes
              hay; abajo, el calendario de dos semanas: el finde marcado, las fechas especiales con su nombre, el cambio
              de mes y, al final, el calendario completo. Nada de puntos sin explicar. */}
          <div className="cuando" role="group" aria-label="¿Cuándo?">
            <div className="cuando-atajos">
              {atajos.slice(0, 3).map((a) => (
                <button key={a.id} type="button" className="atajo" aria-label={`${a.label}, ${planes(a.n)}`} aria-pressed={a.on} onClick={a.go} data-ev="filtro" data-ev-type="agenda" data-ev-label={`cuando_${a.id}`}>
                  <span className="atajo-nombre">{a.label}</span>
                  <span className="atajo-n">{planes(a.n)}</span>
                </button>
              ))}
              <button
                type="button"
                className="atajo atajo--otro"
                aria-label={otroDia && selectedDay ? `${formatDayFrom(selectedDay, today)}, ${planes(filterEvents(scoped, selectedDay, today).length)}` : 'Otro día: abrir el calendario'}
                aria-pressed={otroDia}
                aria-expanded={calendarioAbierto}
                aria-controls="agenda-dias"
                onClick={() => setVerDias((v) => !v || otroDia)}
                data-ev="filtro"
                data-ev-type="agenda"
                data-ev-label="cuando_otro"
              >
                <span className="atajo-nombre">{otroDia && selectedDay ? formatDayFrom(selectedDay, today) : 'Otro día'}</span>
                <span className="atajo-n">{otroDia && selectedDay ? planes(filterEvents(scoped, selectedDay, today).length) : 'Calendario'}</span>
              </button>
              {atajos.slice(3).map((a) => (
                <button key={a.id} type="button" className="atajo" aria-label={`${a.label}, ${planes(a.n)}`} aria-pressed={a.on} onClick={a.go} data-ev="filtro" data-ev-type="agenda" data-ev-label={`cuando_${a.id}`}>
                  <span className="atajo-nombre">{a.label}</span>
                  <span className="atajo-n">{planes(a.n)}</span>
                </button>
              ))}
            </div>
            <div id="agenda-dias" hidden={!calendarioAbierto}>
            <ScrollRail scrollerRef={stripRef} railClassName="day-rail" moreLabel="días" aria-label="Elegí un día">
              {days.map((d, i) => {
                const especial = especiales.get(d.iso);
                const finde = d.weekday === 'sáb' || d.weekday === 'dom';
                return (
                  <Fragment key={d.iso}>
                    {i > 0 && d.day === '1' && (
                      <span className="day-mes" aria-hidden="true">
                        {MONTHS[Number(d.iso.slice(5, 7)) - 1]!.slice(0, 3)}
                      </span>
                    )}
                    <button
                      type="button"
                      className={['day', finde && 'day--finde', d.count === 0 && 'day--empty', especial && 'day--especial'].filter(Boolean).join(' ')}
                      aria-pressed={selectedDay === d.iso}
                      aria-label={`${i === 0 ? 'Hoy, ' : ''}${formatLongDay(d.iso)}${especial ? ` (${especial})` : ''}: ${d.count === 1 ? '1 actividad' : `${d.count} actividades`}`}
                      onClick={() => setWhen(i === 0 ? 'today' : d.iso)}
                    >
                      <span className="day-name">{i === 0 ? 'hoy' : d.weekday}</span>
                      <span className="day-number">{d.day}</span>
                      <span className="day-tag">{especial ?? (d.count > 0 ? d.count : '–')}</span>
                    </button>
                  </Fragment>
                );
              })}
              <label className={selectedDay && !inStrip ? 'day day--otra day-other--on' : 'day day--otra'}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true" focusable="false">
                  <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
                </svg>
                <span className="day-tag">{selectedDay && !inStrip ? formatDayFrom(selectedDay, today) : 'Otra fecha'}</span>
                <input
                  type="date"
                  aria-label="Elegir otra fecha"
                  min={today}
                  max={lastSelectableDay(today)}
                  value={selectedDay && !inStrip ? selectedDay : ''}
                  onClick={(ev) => {
                    try {
                      ev.currentTarget.showPicker?.();
                    } catch {
                      // Navegadores viejos: queda el campo de fecha común.
                    }
                  }}
                  onChange={(ev) => {
                    const picked = ev.target.value;
                    if (picked && picked >= today && picked <= lastSelectableDay(today)) setWhen(picked === today ? 'today' : picked);
                  }}
                />
              </label>
            </ScrollRail>
            </div>
          </div>
          {fechasFila && (
            <Suspense fallback={null}>
              <Fechas today={today} fila donde={landing ? 'agenda-atajo' : 'agenda'} />
            </Suspense>
          )}

          {/* 2 · Qué: categorías como pestañas con ícono, en una fila. */}
          {categories.length > 1 && !landing && (
            <nav aria-label="Categorías" className="category-nav">
              <ScrollRail railClassName="cat-rail" moreLabel="categorías">
                <Link to="/agenda" onClick={carry('/agenda')} className="cat-tab" aria-current={fixedCategory ? undefined : 'page'}>
                  <CategoryIcon category="Todas" bare />
                  <span>Todas</span>
                </Link>
                {categories.map((c) => (
                  <Fragment key={c}>
                  <Link
                    to={categoryPath(c)}
                    onClick={carry(categoryPath(c), c)}
                    className="cat-tab"
                    aria-current={fixedCategory === c ? 'page' : undefined}
                  >
                    <CategoryIcon category={c} bare />
                    <span>{CATEGORY_INFO[c].label}</span>
                  </Link>
                  {/* Stand-up (dueño, 25/12/2026), al lado de Teatro: un tema con página propia, no una categoría. */}
                  {c === 'Teatro' && hayStandUp && (
                    <Link to={STAND_UP_PATH} className="cat-tab">
                      <CategoryIcon category="Stand-up" bare />
                      <span>Stand-up</span>
                    </Link>
                  )}
                  </Fragment>
                ))}
              </ScrollRail>
            </nav>
          )}

          {ultimos && (
            <p className="seguir">
              <button
                type="button"
                className="btn btn--chip"
                data-ev="filtro"
                data-ev-type="agenda"
                data-ev-id="seguir_donde_estabas"
                onClick={() => {
                  setZone(ultimos.zone);
                  setOnlyFree(ultimos.free);
                  setMomento(ultimos.momento);
                }}
              >
                ↺ Seguir donde estabas: {ultimos.label}
              </button>
            </p>
          )}
          {/* 3 · Dónde y cuándo del día: en el panel de filtros (patrón único, 07/12/2026); "Gratis", a la vista. */}
          <div className="filter-bar">
            <FiltrosPanel
              activos={(zone !== 'all' ? 1 : 0) + (momento !== 'all' ? 1 : 0)}
              resultados={visible.length}
              unidad={visible.length === 1 ? 'actividad' : 'actividades'}
              onLimpiar={() => {
                setZone('all');
                setMomento('all');
              }}
            >
              <FiltroGrupo titulo="Zona o barrio">
                {zones.length > 1 && (
                  <label className={zone === 'all' ? 'select-pill' : 'select-pill select-pill--on'}>
                    <span className="visually-hidden">Zona</span>
                    <select value={zone} onChange={(ev) => setZone(ev.target.value)}>
                      <option value="all">Toda la ciudad</option>
                      {zones.map((z) => {
                        const barrios = barriosOf(z);
                        return (
                          <optgroup key={z} label={`Zona ${z}`}>
                            <option value={z} disabled={zone !== z && whereCount(z) === 0}>
                              {z} · {whereCount(z)}
                            </option>
                            {barrios.length > 1 &&
                              barrios.map((b) => (
                                <option key={b} value={`b:${b}`} disabled={zone !== `b:${b}` && whereCount(`b:${b}`) === 0}>
                                  {b} · {whereCount(`b:${b}`)}
                                </option>
                              ))}
                          </optgroup>
                        );
                      })}
                    </select>
                  </label>
                )}
              </FiltroGrupo>
              <FiltroGrupo titulo="Momento del día">
                {/* Tarde / Noche (07/12/2026): solo cuenta lo que tiene hora publicada en la fuente. */}
                <label className={momento === 'all' ? 'select-pill' : 'select-pill select-pill--on'}>
                  <span className="visually-hidden">Momento del día</span>
                  <select value={momento} onChange={(ev) => setMomento(ev.target.value as Momento | 'all')}>
                    <option value="all">A cualquier hora</option>
                    <option value="tarde" disabled={momento !== 'tarde' && momentoCount('tarde') === 0}>
                      De tarde · {momentoCount('tarde')}
                    </option>
                    <option value="noche" disabled={momento !== 'noche' && momentoCount('noche') === 0}>
                      De noche · {momentoCount('noche')}
                    </option>
                  </select>
                </label>
              </FiltroGrupo>
            </FiltrosPanel>
            <button
              type="button"
              role="switch"
              aria-checked={onlyFree}
              aria-label="Solo gratis"
              className="switch-pill"
              disabled={!onlyFree && freeCount === 0}
              onClick={() => setOnlyFree(!onlyFree)}
            >
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              Gratis
              <span className="chip-count" aria-hidden="true">
                {freeCount}
              </span>
            </button>
            <div className="filter-result">
              <p className="results-summary" role="status">
                {visible.length === 1 ? '1 actividad' : `${visible.length} actividades`}
                {searching
                  ? ' · próximos 90 días'
                  : selectedDay
                    ? ` · ${formatLongDay(selectedDay)}`
                    : when === 'weekend'
                      ? ' · este finde'
                      : ''}
                {aplicados.length > 0 && <strong className="results-filtros"> · {aplicados.join(' · ')}</strong>}
              </p>
              {!landing && (
                <Link to={mapaHref} className="results-mapa" data-ev="explore" data-ev-id="mapa" data-ev-label={selectedDay ? 'agenda_dia' : 'agenda'}>
                  Ver en el mapa
                </Link>
              )}
              {narrowed && (
                <button type="button" className="link-button" onClick={clearFilters}>
                  Limpiar filtros{aplicados.length > 1 ? ` (${aplicados.length})` : ''}
                </button>
              )}
            </div>
            {!onlyFree && freeCount === 0 && narrowed && (
              <p className="results-nota" data-testid="sin-gratis">
                Con estos filtros no hay planes gratis. Tocá "Limpiar filtros" para ver los gratis de toda la ciudad.
              </p>
            )}
          </div>

          {/* Cada combinación de filtros es una pantalla nueva: sus fotos de referencia no se repiten entre sí. */}
          {directa && conResumen && !narrowed && when === 'weekend' && (
            <Suspense fallback={null}>
              <Resumen landing={landing} events={events} today={today} parte="elegidos" />
            </Suspense>
          )}
          {directa && acciones}
          <PhotoScope key={`${filterKey}|${query}`}>
          {/* Al cambiar de día o de filtro, la lista aparece con un fundido corto (sin movimiento si se pidió). */}
          <div className="agenda-results" id="planes-del-dia" tabIndex={-1}>
          {pagosArriba.length > 0 && visible.length > 0 && (
            <section className="agenda-section agenda-pagos" aria-labelledby="agenda-pagos">
              <h2 id="agenda-pagos" className="section-title">
                {ETIQUETA_DESTACADO}
              </h2>
              <ul className="card-list">
                {pagosArriba.map((e) => (
                  <li key={e.id}>
                    <EventCard event={e} today={today} day={cardDay(e)} headingLevel={3} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {destacado && <Destacado event={destacado} today={today} />}
          {selectedDay === today && !searching && visible.length > 0 && <EmpiezaPronto events={visible} today={today} now={now} />}
          {/* Hoy por horario, lo que sigue en cartel y mañana (dueño, 25/12/2026): respeta los filtros puestos. */}
          {landing?.path === '/agenda/hoy' && when === 'today' && !searching && visible.length > 0 && (
            <Suspense fallback={null}>
              <Resumen hoy={visible} events={scoped.filter((e) => (!onlyFree || e.free === true) && inWhere(e))} today={today} parte="hoy" />
            </Suspense>
          )}
          {terminan.length > 0 && visible.length > 0 && (
            <section className="agenda-section agenda-ultimos" aria-labelledby="agenda-ultimos">
              <h2 id="agenda-ultimos" className="section-title">
                Últimos días
              </h2>
              <p className="destacados-sub">Cierran en las próximas dos semanas, según la fuente.</p>
              <ul className="city-list">
                {terminan.map((e) => (
                  <li key={e.id}>
                    <Link to={agendaPath(e.id)} className="city-item" data-ev="select_content" data-ev-type="event" data-ev-id={e.id} data-ev-label="ultimos_dias">
                      <PlanThumb id={e.id} clave={e.category} own={eventPhoto(e, AGENDA_EVENTS)} />
                      <span className="city-when">{textoCierre(e, today)}</span>
                      <span className="city-title">{displayTitle(e.title)}</span>
                      <span className="city-where">
                        {e.category}
                        {e.venue ? ` · ${e.venue}` : ''}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {visible.length === 0 ? (
            <div className="empty-results">
              <Huellitas />
              <div className="notice notice--info">
                <p>
                  {searching
                    ? `No encontramos “${query.trim()}” en la agenda${onlyFree || zone !== 'all' ? ' con esos filtros' : ''}.`
                    : `No hay actividades ${emptyLabel(when)}${narrowed ? ' con esos filtros' : ''}.`}
                </p>
                {nextOpen && (
                  <p>
                    <button type="button" className="link-button" onClick={() => setWhen(nextOpen.iso)}>
                      El próximo día con actividades es el {formatLongDay(nextOpen.iso)} ({nextOpen.count})
                    </button>
                  </p>
                )}
                <button type="button" className="btn btn--secondary btn--small" onClick={clearAll}>
                  Ver todo
                </button>
              </div>
              {alternatives.length > 0 && (
                <section className="agenda-section" aria-labelledby="agenda-alt">
                  <h2 id="agenda-alt" className="section-title">
                    Para no quedarte sin plan
                  </h2>
                  <ul className="card-list">
                    {alternatives.map((e) => (
                      <li key={e.id}>
                        <EventCard event={e} today={today} day={nextDate(e, today)} headingLevel={3} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : fixedCategory || searching || tema ? (
            <>
              <ul className="card-list">
                {visible.filter((e) => !terminan.includes(e)).map((e, i) => (
                  <Fragment key={e.id}>
                    <li>
                      <EventCard event={e} today={today} day={cardDay(e)} headingLevel={2} />
                    </li>
                    {i === 2 && <EspacioEnLista espacio="listado-tarjeta" seccion="agenda" />}
                    {i === 11 && visible.length > 12 && <EspacioEnLista espacio="listado-banner" seccion="agenda" />}
                  </Fragment>
                ))}
              </ul>
              <EspacioPublicitario espacio="listado-final" seccion="agenda" />
            </>
          ) : (
            // Agenda general: separada en secciones por categoría.
            // El destacado ya está arriba: no se repite en su categoría.
            // Anuncios entre secciones (la fila se desliza en el celular): después del 3.er resultado, después del 12 y al final.
            (() => {
              const grupos = groupByCategory(visible.filter((e) => e.id !== destacado?.id && !terminan.some((u) => u.id === e.id) && !pagosArriba.some((p) => p.id === e.id)));
              let acum = 0;
              let tarjetaEn = -1;
              let bannerEn = -1;
              const total = grupos.reduce((n, g) => n + Math.min(g.events.length, SECTION_PREVIEW), 0);
              grupos.forEach((g, gi) => {
                acum += Math.min(g.events.length, SECTION_PREVIEW);
                if (tarjetaEn < 0 && acum >= 3) tarjetaEn = gi;
                else if (bannerEn < 0 && tarjetaEn >= 0 && acum > 12 && total > 12) bannerEn = gi;
              });
              return grupos.map(({ category, events: list }, gi) => {
              const headingId = `cat-${CATEGORY_INFO[category].slug}`;
              return (
                <Fragment key={category}>
                <section className="agenda-section" aria-labelledby={headingId}>
                  <div className="section-head">
                    <h2 id={headingId} className="section-title">
                      {CATEGORY_INFO[category].label} <span className="section-count">{list.length}</span>
                    </h2>
                    {list.length > SECTION_PREVIEW && (
                      <Link to={categoryPath(category)} onClick={carry(categoryPath(category), category)} className="section-link">
                        Ver las {list.length}
                        <span className="visually-hidden"> de {CATEGORY_INFO[category].label}</span>
                      </Link>
                    )}
                  </div>
                  <ul className="card-list">
                    {list.slice(0, SECTION_PREVIEW).map((e) => (
                      <li key={e.id}>
                        <EventCard event={e} today={today} day={cardDay(e)} headingLevel={3} />
                      </li>
                    ))}
                    {/* Al final de la fila que se desliza (celular): seguir a la categoría sin volver arriba (07/12/2026). */}
                    {list.length > SECTION_PREVIEW && (
                      <li className="row-more" aria-hidden="true">
                        <Link to={categoryPath(category)} onClick={carry(categoryPath(category), category)} tabIndex={-1}>
                          Ver las {list.length} →
                        </Link>
                      </li>
                    )}
                  </ul>
                </section>
                {gi === tarjetaEn && <EspacioPublicitario espacio="listado-tarjeta" seccion="agenda" />}
                {gi === bannerEn && <EspacioPublicitario espacio="listado-banner" seccion="agenda" />}
                {gi === grupos.length - 1 && <EspacioPublicitario espacio="listado-final" seccion="agenda" />}
                </Fragment>
              );
              });
            })()
          )}
          {paraLista.length > (fixedCategory ? visible.length : SECTION_PREVIEW) && (
            <Suspense fallback={null}>
              <Resumen landing={landing} hoy={paraLista} events={events} today={today} desde={desde} parte="lista" />
            </Suspense>
          )}
          </div>
          </PhotoScope>
        </>
      )}

      {pickedZone && (
        <Suspense fallback={null}>
          <Nearby zone={pickedZone} barrio={pickedBarrio} label={whereLabel} evitar={visible.map((e) => fichaDeSala(e.venue))} />
        </Suspense>
      )}

      {/* "Qué hacer hoy" barrio por barrio (06/12/2026): solo en la agenda de hoy, sin filtro de zona. */}
      {landing?.when === 'today' && !landing.zone && !landing.free && (
        <Suspense fallback={null}>
          <HoyLinks />
        </Suspense>
      )}

      {landing?.fecha && !landing.pasada && (
        <Suspense fallback={null}>
          <Fechas today={today} excluir={landing.fecha.slug} titulo="Otras fechas que vienen" donde="fecha" />
        </Suspense>
      )}
      {fechasFila && landing?.when === 'weekend' && (
        <Suspense fallback={null}>
          <Fechas today={today} titulo="El próximo finde y lo que sigue" donde="finde" />
        </Suspense>
      )}

      {directa && conResumen && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="resumen" />
          {landing?.when === 'weekend' && <Resumen landing={landing} events={events} today={today} parte="calendario" />}
        </Suspense>
      )}
      {!landing && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="resumen" />
          <Resumen landing={landing} events={events} today={today} parte="compartir" />
        </Suspense>
      )}
      {(conResumen || !landing) && (
        <Suspense fallback={null}>
          <Resumen landing={landing} events={events} today={today} parte="preguntas" />
        </Suspense>
      )}

      <p className="agenda-source">
        {landing
          ? `${landing.description} `
          : fixedCategory
            ? `Todo lo que hay de ${CATEGORY_INFO[fixedCategory].label.toLowerCase()} en la ciudad para los próximos 90 días. `
            : 'Teatro, música, cine, ferias y más en la ciudad, para los próximos 90 días. '}
        {updated ? `Actualizado el ${formatDay(updated)}. ` : ''}Se actualiza sola todos los días. Antes de ir, confirmá
        días, horarios y precios en la fuente.
      </p>
      {/* Fuentes plegadas (07/12/2026): eran una pared de ~40 líneas al pie en el celular. Siguen en el HTML. */}
      {sourceNames.length > 0 ? (
        <details className="agenda-sources">
          <summary>Fuentes ({sourceNames.length})</summary>
          <p className="agenda-source">{sourceNames.join('; ')}.</p>
        </details>
      ) : (
        <p className="agenda-source">
          Fuente: <a href={SOURCE_URL}>{SOURCE_NAME}</a> ({SOURCE_LICENSE}).
        </p>
      )}
      {/* Publicá tu evento: subsección de la Agenda (dueño, 17/12/2026). */}
      <aside className="agenda-publica" aria-labelledby="agenda-publica-titulo">
        <div>
          <h2 id="agenda-publica-titulo">¿Organizás un evento en la Ciudad?</h2>
          <p>Sumalo gratis a la agenda. Lo revisa una persona y los mejores salen también en redes.</p>
        </div>
        <Link to={PUBLICA_EVENTO_PATH} className="btn btn--primary" data-ev="select_content" data-ev-type="publica_evento" data-ev-label="agenda">
          Publicá tu evento
        </Link>
      </aside>
    </div>
  );
}
