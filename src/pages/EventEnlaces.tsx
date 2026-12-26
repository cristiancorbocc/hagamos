import { AGENDA_EVENTS, filterEvents, nextDate } from '../events/agenda';
import { CATEGORY_INFO, categoryPath } from '../events/categories';
import { MINIMO_ACTIVIDADES, cuandoDe, enFecha, fechasCercanas } from '../events/fechas';
import type { AgendaEvent, Category } from '../events/importer';
import { zonePath } from '../events/landings';
import { lugarDeSala } from '../events/lugarDeSala';
import { monthName, monthPath, monthsFor } from '../events/month';
import { barrioOf, barrioSlug, zoneOf } from '../events/zones';
import { barrioPaginaDeSlug } from '../places/barrios';
import { barrioPath, placePath } from '../places/places';
import { Link } from '../router';

const MAX_FECHAS = 3;

/** Antes y después del show: cómo llegar, dónde comer y cómo volver (26/12/2026). Solo en recitales de esas salas. */
const GUIA_DE_SALA: ReadonlyArray<{ sala: RegExp; to: string; texto: string }> = [
  { sala: /river plate|monumental/i, to: '/blog/como-ir-a-un-recital-en-river', texto: 'Cómo llegar, comer y volver de River' },
  { sala: /movistar arena/i, to: '/blog/como-ir-a-un-recital-en-el-movistar-arena', texto: 'Cómo llegar, comer y volver del Movistar Arena' },
];

/** Fechas especiales y findes con página indexada (planes de sobra). Se calcula una vez por agenda y día, no por ficha. */
let cache: { events: readonly AgendaEvent[]; today: string; fechas: ReturnType<typeof fechasCercanas>; meses: string[] } | null = null;
function paginasDeFecha(events: readonly AgendaEvent[], today: string) {
  if (!cache || cache.events !== events || cache.today !== today) {
    const fechas = fechasCercanas(today, undefined, true).filter((x) => filterEvents(events, cuandoDe(x.fecha, x.date), today).length >= MINIMO_ACTIVIDADES);
    cache = { events, today, fechas, meses: monthsFor(today, events) };
  }
  return cache;
}

export interface Enlace {
  to: string;
  texto: string;
  /** Depende del día en que se arma el sitio: no cuenta como cambio de la ficha en el sitemap (src/seo/lastmod.ts). */
  vivo?: true;
}

/** A dónde sigue una ficha de actividad: su sala, su barrio (o zona), su tipo, las fechas especiales en que se hace y su mes. */
export function enlacesDeEvento(e: AgendaEvent, today: string, events: readonly AgendaEvent[] = AGENDA_EVENTS): Enlace[] {
  const sala = lugarDeSala(e.venue);
  const barrio = barrioOf(e);
  const zona = zoneOf(e);
  const categoria: Category = e.category in CATEGORY_INFO ? (e.category as Category) : 'Otros';
  const seHace = (cuando: string) => filterEvents([e], cuando, today).length > 0;
  const conPagina = paginasDeFecha(events, today);
  const mes = nextDate(e, today).slice(0, 7);
  const guia = e.category === 'Música' ? GUIA_DE_SALA.find((g) => g.sala.test(e.venue)) : undefined;
  return [
    ...(guia ? [{ to: guia.to, texto: guia.texto }] : []),
    ...(sala ? [{ to: placePath(sala.id), texto: `Conocé ${sala.name}` }] : []),
    ...(barrio && barrioPaginaDeSlug(barrioSlug(barrio)) ? [{ to: barrioPath(barrioSlug(barrio)), texto: `Qué hacer en ${barrio}` }] : zona ? [{ to: zonePath(zona), texto: `Agenda de ${zona}` }] : []),
    { to: categoryPath(categoria), texto: `${CATEGORY_INFO[categoria].label} en la agenda` },
    ...conPagina.fechas
      .filter((x) => seHace(cuandoDe(x.fecha, x.date)))
      .slice(0, MAX_FECHAS)
      .map((x) => ({ to: `/agenda/${x.fecha.slug}`, texto: `Qué hacer ${enFecha(x.fecha)}`, vivo: true as const })),
    ...(seHace('weekend') ? [{ to: '/agenda/este-finde', texto: 'Qué hacer este finde', vivo: true as const }] : []),
    ...(conPagina.meses.includes(mes) ? [{ to: monthPath(mes), texto: `Agenda de ${monthName(mes)}`, vivo: true as const }] : []),
  ];
}

/**
 * "Seguí buscando planes" (auditoría SEO/AEO 22/12/2026, SA-04): las fichas de actividad no llevaban a ningún lado. Van
 * en el HTML para que las personas y Google lleguen a las páginas de fecha, barrio y tipo. Se carga aparte (usa lugares).
 */
export function EventEnlaces({ event, today }: { event: AgendaEvent; today: string }) {
  return (
    <nav className="barrio-links" aria-labelledby="seguir-planes">
      <h2 id="seguir-planes">Seguí buscando planes</h2>
      <ul className="chip-row">
        {enlacesDeEvento(event, today).map((x) => (
          <li key={x.to} {...(x.vivo ? { 'data-vivo': '' } : {})}>
            <Link to={x.to} className="btn btn--chip" data-ev="explore" data-ev-id={x.to} data-ev-label="ficha_actividad">
              {x.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
