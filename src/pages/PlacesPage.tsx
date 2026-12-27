import { Fragment, useEffect, useMemo, useState, useTransition } from 'react';
import { classify, loadClima } from '../weather/clima';
import { abiertoAhora, ahoraEnBA, conHorarioConocido, esFeriado, PASEO_CALLEJERO } from '../places/horarios';
import { PHOTO_CREDITS_PATH, barrioPath, placePath } from '../places/paths';
import { ESCAPADAS } from '../escapadas/escapadas';
import { ESCAPADA_PHOTOS } from '../escapadas/photos';
import { ESCAPADAS_AVION } from '../escapadas/avion';
import { AVION_PHOTOS } from '../escapadas/avionPhotos';
import { LugaresTabs } from '../components/LugaresTabs';
import { PageHeading } from '../components/PageHeading';
import { useChipALaVista } from '../components/useChipALaVista';
import { Link, escribirDireccion, useEstadoDeLaDireccion } from '../router';
import { PlaceCard } from '../components/PlaceCard';
import { EspacioPublicitario } from '../monetizacion/Anuncio';
import { PHOTO_CREDITS_ID, PLACES, groupOf, PLACE_GROUPS, PLACE_ZONES, filterFromQuery, matchesFilter, placesIn, type Place, type PlaceFilter, type PlaceZone } from '../places/places';
import { PLACE_PHOTOS } from '../places/photos';
import { FOTOS_CEDIDAS } from '../places/fotosCedidas';
import { PLACE_GALLERY } from '../places/gallery';
import { POOL_CREDITS } from '../photos/poolCredits';
import { postBySlug, postLang } from '../blog/posts';
import { BARRIOS_WITH_PAGE, BarrioLinks, Faq, PlaceOrBarrio, TypeLinks } from './PlaceDetailPages';
import { lugaresRespuesta } from '../places/respuestas';
import { FiltroGrupo, FiltrosPanel } from '../components/FiltrosPanel';
import { useMedirFiltros } from '../analytics/useMedirFiltros';
import { barrioSlug } from '../events/zones';
import { OCASIONES, RUBROS, SELLOS, SIN_FILTRO_GASTRO, esGastronomia, gastroActivos, pasaGastro, type GastroFiltro } from '../places/gastronomia';

const ZONE_TITLE: Record<PlaceZone, string> = {
  Centro: 'Centro',
  'Palermo y Chacarita': 'Palermo y Chacarita',
  Norte: 'Zona Norte',
  Sur: 'Zona Sur',
  Oeste: 'Zona Oeste',
  Escapadas: 'Escapadas cerca',
};

const ZONE_HINT: Record<PlaceZone, string> = {
  Centro: 'San Nicolás, Monserrat, Retiro, Puerto Madero y Balvanera.',
  'Palermo y Chacarita': 'Palermo, Chacarita, Colegiales y Villa Crespo.',
  Norte: 'Recoleta, Belgrano, Núñez y Saavedra.',
  Sur: 'San Telmo, La Boca y Barracas.',
  Oeste: 'Caballito, Boedo, Flores, Mataderos y Villa Devoto.',
  Escapadas: 'Fuera de la ciudad, para ir y volver en el día.',
};

/** Chips de tipo: los grupos y dos atajos. */
/** "Bajo techo" (propuesta #16, 10/12/2026) vive acá y no en places.ts: la portada no lo necesita y el JS inicial está al tope. */
type Tipo = PlaceFilter | 'techo';
const esTecho = (p: Place) => !['aire-libre', 'actividades'].includes(groupOf(p.kind)) && p.kind !== 'Terraza' && p.kind !== 'Mirador' && p.zone !== 'Escapadas';
const pasaTipo = (p: Place, t: Tipo) => (t === 'techo' ? esTecho(p) : matchesFilter(p, t));
export const FILTER_CHIPS: readonly { id: Tipo; label: string }[] = [...PLACE_GROUPS, { id: 'chicos', label: 'Con chicos' }, { id: 'gratis', label: 'Gratis' }, { id: 'techo', label: 'Bajo techo' }];

/** Barrios (y su zona): el selector del panel y la lectura de ?barrio= salen de acá. Vale con cualquier tipo de lugar (dueño, 27/12/2026). */
const BARRIOS: ReadonlyMap<string, PlaceZone> = new Map(PLACES.filter((p) => p.zone !== 'Escapadas' || esGastronomia(p)).map((p) => [p.barrio, p.zone]));

/** Lee rubro, barrio, sello y ocasión de la URL (solo valores conocidos: nada escrito a mano llega a la página). */
export function gastroFromQuery(search: string): GastroFiltro {
  const q = new URLSearchParams(search);
  const b = q.get('barrio');
  return {
    rubro: RUBROS.find((r) => r.id === q.get('rubro'))?.id ?? 'all',
    barrio: [...BARRIOS.keys()].find((x) => barrioSlug(x) === b) ?? 'all',
    sello: SELLOS.find((x) => x.id === q.get('sello'))?.id ?? 'all',
    ocasion: OCASIONES.find((o) => o.id === q.get('ocasion'))?.id ?? 'all',
  };
}

const enBarrio = (p: Place, g: GastroFiltro) => g.barrio === 'all' || p.barrio === g.barrio;
const hayGastro = (g: GastroFiltro) => g.rubro !== 'all' || gastroActivos(g) > 0;

const slug = (z: PlaceZone) => z.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

/** Los filtros del link (?zona=, ?tipo=, ?rubro=…, ?abierto=1), solo con valores conocidos. */
const enLugares = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/lugares');
const zonaDe = (search: string): PlaceZone | 'all' => PLACE_ZONES.find((x) => slug(x) === new URLSearchParams(search).get('zona')) ?? 'all';
const abiertoDe = (search: string) => new URLSearchParams(search).get('abierto') === '1';
function tipoDe(search: string): Tipo {
  if (new URLSearchParams(search).get('tipo') === 'techo') return 'techo';
  const t = filterFromQuery(search);
  // Un link con ?rubro=pizzerias (u otro filtro de gastronomía) abre directo en "Comer y beber".
  // El barrio solo no alcanza: es un filtro de todos los lugares.
  return t === 'all' && hayGastro({ ...gastroFromQuery(search), barrio: 'all' }) ? 'comer' : t;
}

/** Tarjetas en el HTML inicial y en cada "Mostrar más" (deuda §8: con las 260 de una, el celular tardaba 400–730 ms en responder). */
export const PAGE_SIZE = 24;

/** Primero los que tienen foto propia del lugar (la grilla que se ve al abrir es la más linda); después, en el orden curado. */
export const prioritized = (list: readonly Place[]) => [...list.filter((p) => hasOwnPhoto(p)), ...list.filter((p) => !hasOwnPhoto(p))];
const hasOwnPhoto = (p: Place) => Boolean(PLACE_PHOTOS[p.id] ?? FOTOS_CEDIDAS[p.id]) && p.photo !== false && !p.photoIllustrative;

/**
 * Cuántas tarjetas mostrar de cada zona con un presupuesto total: reparte parejo y lo que una zona chica no usa pasa
 * a las otras (así las primeras 24 tienen de todas las zonas, no 24 del Centro).
 */
export function shareBudget(sizes: readonly number[], budget: number): number[] {
  const out = sizes.map(() => 0);
  let left = budget;
  while (left > 0) {
    const open = sizes.map((n, i) => (out[i]! < n ? i : -1)).filter((i) => i >= 0);
    if (!open.length) break;
    const each = Math.max(1, Math.floor(left / open.length));
    for (const i of open) {
      if (left <= 0) break;
      const add = Math.min(each, sizes[i]! - out[i]!, left);
      out[i]! += add;
      left -= add;
    }
  }
  return out;
}


/** Guía de lugares para ir cuando quieras, por zona. */
export function PlacesPage({ now }: { now?: Date } = {}) {
  // Los filtros vienen del link (/lugares?tipo=gratis, ?rubro=pizzerias, ?zona=centro, ?abierto=1). Al hidratar arrancan
  // como el HTML pre-armado (sin "?…") y, ya montada la página, se toman del link: así React reusa el HTML en vez de
  // armar la página de cero (PRO-06, ver useEstadoDeLaDireccion).
  const [zone, setZoneNow, leida] = useEstadoDeLaDireccion(zonaDe, enLugares);
  const [gastro, setGastroNow] = useEstadoDeLaDireccion<GastroFiltro>(gastroFromQuery, enLugares);
  const [tipo, setTipoNow] = useEstadoDeLaDireccion(tipoDe, enLugares);
  const [abierto, setAbiertoNow] = useEstadoDeLaDireccion(abiertoDe, enLugares);
  const [visible, setVisible] = useState(PAGE_SIZE);
  // Aviso de lluvia (propuesta #16, 10/12/2026): si el pronóstico de hoy es de lluvia, se ofrece el atajo "Bajo techo".
  // Solo en el navegador y sin datos de la persona (mismas coordenadas fijas de la portada).
  const [llueve, setLlueve] = useState(false);
  useEffect(() => {
    let alive = true;
    let store: Storage | null = null;
    try {
      store = window.localStorage;
    } catch {
      store = null;
    }
    void loadClima(window.fetch.bind(window), store).then((c) => {
      if (alive && c && classify(c) === 'lluvia') setLlueve(true);
    });
    return () => {
      alive = false;
    };
  }, []);
  // Filtrar no bloquea el toque: el chip cambia ya y la lista se rehace en segundo plano (React lo puede interrumpir).
  const [pending, startTransition] = useTransition();
  const change = (fn: () => void) =>
    startTransition(() => {
      fn();
      setVisible(PAGE_SIZE);
    });
  // Si el barrio elegido no es de la zona nueva, se suelta (si no, la lista quedaría vacía sin que se entienda por qué).
  const setZone = (z: PlaceZone | 'all') =>
    change(() => {
      setZoneNow(z);
      setGastroNow((g) => (g.barrio !== 'all' && z !== 'all' && BARRIOS.get(g.barrio) !== z ? { ...g, barrio: 'all' } : g));
    });
  const setTipo = (t: Tipo) =>
    change(() => {
      setTipoNow(t);
      // El barrio elegido se conserva al cambiar de tipo.
      if (t !== 'comer') setGastroNow((g) => ({ ...SIN_FILTRO_GASTRO, barrio: g.barrio }));
    });
  // Gastronomía (dueño, 09/12/2026): con "Comer y beber" puesto aparecen el rubro a la vista y barrio, sello y ocasión en el panel.
  const comer = tipo === 'comer';
  const setGastro = (g: Partial<GastroFiltro>) => change(() => setGastroNow((x) => ({ ...x, ...g })));
  // Si se entra con ?tipo=gratis o ?rubro=heladerias, el chip activo queda a la vista: la fila se corre sola, la página no.
  const filaTipo = useChipALaVista<HTMLDivElement>(tipo);
  const filaRubro = useChipALaVista<HTMLDivElement>(`${comer}:${gastro.rubro}`);

  useEffect(() => {
    if (!leida || !enLugares()) return;
    const q = new URLSearchParams();
    if (zone !== 'all') q.set('zona', slug(zone));
    if (tipo !== 'all') q.set('tipo', tipo);
    if (tipo === 'comer' && gastro.rubro !== 'all') q.set('rubro', gastro.rubro);
    if (gastro.barrio !== 'all') q.set('barrio', barrioSlug(gastro.barrio));
    if (tipo === 'comer') {
      if (gastro.sello !== 'all') q.set('sello', gastro.sello);
      if (gastro.ocasion !== 'all') q.set('ocasion', gastro.ocasion);
    }
    if (abierto) q.set('abierto', '1');
    const query = q.toString() ? `?${q.toString()}` : '';
    escribirDireccion('/lugares', query);
  }, [zone, tipo, gastro, abierto, leida]);

  // "Abierto ahora": la hora se toma al prenderlo (en el HTML pre-armado está apagado, así no hay desfase al hidratar).
  const [moment, setMoment] = useState<Date | null>(() => (abierto ? (now ?? new Date()) : null));
  const setAbierto = (on: boolean) =>
    change(() => {
      setAbiertoNow(on);
      setMoment(on ? (now ?? new Date()) : null);
    });
  const [fallbackNow] = useState(() => now ?? new Date());
  const at = moment ?? fallbackNow;
  const feriado = esFeriado(ahoraEnBA(at).fecha);

  const zones = zone === 'all' ? PLACE_ZONES : [zone];
  const lists = useMemo(
    () =>
      (zone === 'all' ? PLACE_ZONES : [zone]).map((z) =>
        prioritized(placesIn({ zone: z }).filter((p) => pasaTipo(p, tipo) && (comer ? pasaGastro(p, gastro) : enBarrio(p, gastro)) && (!abierto || abiertoAhora(p.id, at, feriado) === true))),
      ),
    [zone, tipo, comer, gastro, abierto, at, feriado],
  );
  // Opciones del panel de gastronomía con cuántos lugares deja cada una (sin contar su propio filtro): las que dejan cero
  // no se muestran, así ningún toque lleva a una lista vacía.
  const facetas = useMemo(() => {
    const pasa = (p: Place, g: GastroFiltro) => (zone === 'all' || p.zone === zone) && (comer ? pasaGastro(p, g) : pasaTipo(p, tipo) && enBarrio(p, g)) && (!abierto || abiertoAhora(p.id, at, feriado) === true);
    const contar = (g: GastroFiltro) => PLACES.filter((p) => pasa(p, g)).length;
    const barrios = new Map<string, number>();
    for (const p of PLACES) if (pasa(p, { ...gastro, barrio: 'all' })) barrios.set(p.barrio, (barrios.get(p.barrio) ?? 0) + 1);
    return {
      barrios,
      sellos: new Map((comer ? SELLOS : []).map((x) => [x.id, contar({ ...gastro, sello: x.id })])),
      ocasiones: new Map((comer ? OCASIONES : []).map((o) => [o.id, contar({ ...gastro, ocasion: o.id })])),
    };
  }, [comer, tipo, zone, gastro, abierto, at, feriado]);
  const total = lists.reduce((n, l) => n + l.length, 0);
  const mapaHref = tipo === 'all' || tipo === 'techo' ? '/mapa' : `/mapa?tipo=${tipo}`;
  const shown = shareBudget(
    lists.map((l) => l.length),
    visible,
  );
  const shownTotal = shown.reduce((a, b) => a + b, 0);
  useMedirFiltros('lugares', { tipo, where: zone, abierto, barrio: gastro.barrio, ...(comer ? { rubro: gastro.rubro, sello: gastro.sello, ocasion: gastro.ocasion } : {}) }, total, leida);
  const conocidos = conHorarioConocido(PLACES.map((p) => p.id).filter((id) => !PASEO_CALLEJERO.includes(id)), at);
  // La primera tarjeta visible carga su foto ya (no en diferido): es la que se ve al abrir.
  const firstZone = shown.findIndex((n) => n > 0);

  return (
    <div className="places">
      <PageHeading title="Lugares para ir en Buenos Aires" />
      <LugaresTabs actual="lista" mapa={mapaHref} />

      {/* Franja de la página (07/12/2026): los filtros sobre blanco, separados de la lista. */}
      <div className="band">
        {llueve && tipo !== 'techo' && (
          <p className="section-hint lluvia-nota">
            Hoy hay pronóstico de lluvia.{' '}
            <button type="button" className="link-button" onClick={() => setTipo('techo')} data-ev="filtro" data-ev-type="lugares" data-ev-id="bajo_techo_aviso">
              Ver lugares bajo techo
            </button>
          </p>
        )}
        <div ref={filaTipo} className="quick-audience chip-row" role="group" aria-label="Qué buscás">
          <button type="button" className="btn btn--chip" aria-pressed={tipo === 'all'} onClick={() => setTipo('all')}>
            Todo
          </button>
          {FILTER_CHIPS.map((f) => (
            <button key={f.id} type="button" className="btn btn--chip" aria-pressed={tipo === f.id} onClick={() => setTipo(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        {/* Gastronomía (09/12/2026): con "Comer y beber" puesto, el rubro también va a la vista. */}
        {comer && (
          <div ref={filaRubro} className="quick-audience chip-row" role="group" aria-label="Rubro">
            <button type="button" className="btn btn--chip" aria-pressed={gastro.rubro === 'all'} onClick={() => setGastro({ rubro: 'all' })}>
              Todos
            </button>
            {RUBROS.map((r) => (
              <button key={r.id} type="button" className="btn btn--chip" aria-pressed={gastro.rubro === r.id} onClick={() => setGastro({ rubro: r.id })}>
                {r.label}
              </button>
            ))}
          </div>
        )}
        {/* Patrón único (07/12/2026): el tipo a la vista; zona y barrio, en el panel de filtros. */}
        <div className="abierto-ahora">
          <FiltrosPanel
            activos={(zone !== 'all' ? 1 : 0) + gastroActivos(gastro)}
            resultados={total}
            unidad={total === 1 ? 'lugar' : 'lugares'}
            onLimpiar={() =>
              change(() => {
                setZoneNow('all');
                setGastroNow((g) => ({ ...SIN_FILTRO_GASTRO, rubro: g.rubro }));
              })
            }
          >
            <FiltroGrupo titulo="Zona">
              <button type="button" className="btn btn--chip" aria-pressed={zone === 'all'} onClick={() => setZone('all')}>
                Todas
              </button>
              {PLACE_ZONES.map((z) => (
                <button key={z} type="button" className="btn btn--chip" aria-pressed={zone === z} onClick={() => setZone(z)}>
                  {ZONE_TITLE[z]}
                </button>
              ))}
            </FiltroGrupo>
            {/* Barrio (y sello y ocasión, para comer) filtran acá mismo; cada opción muestra cuántos lugares deja y las vacías
                no salen. Las páginas de cada barrio están al pie, en “Barrio por barrio”. */}
                <FiltroGrupo titulo="Barrio">
                  <label className={gastro.barrio === 'all' ? 'select-pill' : 'select-pill select-pill--on'}>
                    <span className="visually-hidden">Barrio</span>
                    <select value={gastro.barrio} onChange={(e) => setGastro({ barrio: BARRIOS.has(e.target.value) ? e.target.value : 'all' })}>
                      <option value="all">Todos los barrios</option>
                      {zones.map((z) => {
                        const bs = [...BARRIOS]
                          .filter(([b, bz]) => bz === z && ((facetas.barrios.get(b) ?? 0) > 0 || b === gastro.barrio))
                          .map(([b]) => b)
                          .sort((a, b) => a.localeCompare(b, 'es'));
                        return bs.length > 0 ? (
                          <optgroup key={z} label={ZONE_TITLE[z]}>
                            {bs.map((b) => (
                              <option key={b} value={b}>
                                {`${b} · ${facetas.barrios.get(b) ?? 0}`}
                              </option>
                            ))}
                          </optgroup>
                        ) : null;
                      })}
                    </select>
                  </label>
                </FiltroGrupo>
            {comer && (
              <>
                <FiltroGrupo titulo="Sello">
                  <button type="button" className="btn btn--chip" aria-pressed={gastro.sello === 'all'} onClick={() => setGastro({ sello: 'all' })}>
                    Todos
                  </button>
                  {SELLOS.filter((x) => x.id === gastro.sello || (facetas.sellos.get(x.id) ?? 0) > 0).map((x) => (
                    <button key={x.id} type="button" className="btn btn--chip" aria-pressed={gastro.sello === x.id} onClick={() => setGastro({ sello: x.id })}>
                      {x.label}
                    </button>
                  ))}
                </FiltroGrupo>
                <p className="section-hint">Solo sellos con lista abierta y fecha: Guía Michelin 2026, 50 Top Pizza 2026 y los Bares Notables y Restaurantes Icónicos de la Ciudad.</p>
                <FiltroGrupo titulo="Ocasión">
                  <button type="button" className="btn btn--chip" aria-pressed={gastro.ocasion === 'all'} onClick={() => setGastro({ ocasion: 'all' })}>
                    Todas
                  </button>
                  {OCASIONES.filter((o) => o.id === gastro.ocasion || (facetas.ocasiones.get(o.id) ?? 0) > 0).map((o) => (
                    <button key={o.id} type="button" className="btn btn--chip" aria-pressed={gastro.ocasion === o.id} onClick={() => setGastro({ ocasion: o.id })}>
                      {o.label}
                    </button>
                  ))}
                </FiltroGrupo>
              </>
            )}
          </FiltrosPanel>
          <button type="button" role="switch" aria-checked={abierto} className="switch-pill" onClick={() => setAbierto(!abierto)} data-ev="filtro" data-ev-type="lugares" data-ev-id="abierto_ahora">
            <span className="switch-track" aria-hidden="true">
              <span className="switch-thumb" />
            </span>
            Abierto ahora
          </button>
        </div>
      </div>

      <div className="filter-result">
        <p className="results-summary" role="status" aria-busy={pending}>
          {total === 1 ? '1 lugar' : `${total} lugares`}
          {total === 0 && ' con esos filtros'}
          {abierto && total > 0 && ' abiertos ahora'}
        </p>
        <Link to={mapaHref} className="results-mapa" data-ev="explore" data-ev-id="mapa" data-ev-label="lugares">
          Ver en el mapa
        </Link>
        {(zone !== 'all' || tipo !== 'all' || gastro.barrio !== 'all' || abierto) && (
          <button
            type="button"
            className="link-button"
            onClick={() =>
              change(() => {
                setZoneNow('all');
                setTipoNow('all');
                setGastroNow(SIN_FILTRO_GASTRO);
                setAbiertoNow(false);
              })
            }
          >
            Limpiar filtros
          </button>
        )}
      </div>
      {gastro.barrio !== 'all' && BARRIOS_WITH_PAGE.includes(gastro.barrio) && (
        <p className="section-hint">
          <Link to={barrioPath(barrioSlug(gastro.barrio))} data-ev="explore" data-ev-id="barrio" data-ev-label={gastro.barrio}>
            Todo sobre {gastro.barrio}
          </Link>
        </p>
      )}
      {abierto && (
        <p className="section-hint abierto-nota">
          Solo entran los lugares con horario confirmado en su fuente oficial ({conocidos === 0 ? 'los estamos cargando de a poco' : `${conocidos} por ahora`}) y las calles y
          barrios para recorrer a pie, de 8 a 21. Igual, confirmalo en la fuente antes de ir.
        </p>
      )}
      {total === 0 && (
        <div className="notice notice--info">
          {abierto ? (
            <>
              <p>No tenemos lugares con horario confirmado abiertos a esta hora con esos filtros. Sacá “Abierto ahora” para ver todos.</p>
              <button type="button" className="btn btn--secondary btn--small" onClick={() => setAbierto(false)}>
                Ver todos los lugares
              </button>
            </>
          ) : comer && hayGastro(gastro) ? (
            <>
              <p>No hay lugares para comer y beber con esos filtros. Probá con menos:</p>
              <button
                type="button"
                className="btn btn--secondary btn--small"
                onClick={() =>
                  change(() => {
                    setZoneNow('all');
                    setGastroNow(SIN_FILTRO_GASTRO);
                  })
                }
              >
                Ver todo para comer y beber
              </button>
            </>
          ) : (
            <>
              <p>No hay lugares de ese tipo en {gastro.barrio !== 'all' ? gastro.barrio : zone === 'all' ? 'la guía' : ZONE_TITLE[zone]}. Probá en toda la ciudad:</p>
              <button
                type="button"
                className="btn btn--secondary btn--small"
                onClick={() =>
                  change(() => {
                    setZoneNow('all');
                    setGastroNow((g) => ({ ...g, barrio: 'all' }));
                  })
                }
              >
                Ver en todas las zonas
              </button>
            </>
          )}
        </div>
      )}

      {(() => {
        // Anuncios entre zonas (después del 3.er resultado, después del 12 y al final de la lista); sin anuncio no dibujan nada.
        const seccionAnuncio = comer ? 'gastronomia' : 'lugares';
        const cuantos = zones.map((_, zi) => (lists[zi]!.length ? Math.min(shown[zi]!, lists[zi]!.length) : 0));
        const total12 = cuantos.reduce((a, b) => a + b, 0);
        let acum = 0;
        let tarjetaEn = -1;
        let bannerEn = -1;
        let ultima = -1;
        cuantos.forEach((c, zi) => {
          if (!c) return;
          ultima = zi;
          acum += c;
          if (tarjetaEn < 0 && acum >= 3) tarjetaEn = zi;
          else if (bannerEn < 0 && tarjetaEn >= 0 && acum > 12 && total12 > 12) bannerEn = zi;
        });
        return zones.map((z, zi) => {
        const list = lists[zi]!;
        const n = shown[zi]!;
        if (!list.length) return null;
        const id = `lugares-${slug(z)}`;
        return (
          <Fragment key={z}>
          <section className="agenda-section" aria-labelledby={id}>
            <div className="section-head">
              <h2 id={id} className="section-title">
                {ZONE_TITLE[z]} <span className="section-count">{list.length}</span>
              </h2>
              {zone === 'all' && n < list.length && (
                <button type="button" className="section-link link-button" onClick={() => setZone(z)}>
                  Ver los {list.length}
                  <span className="visually-hidden"> de {ZONE_TITLE[z]}</span>
                </button>
              )}
            </div>
            <p className="section-hint">{ZONE_HINT[z]}</p>
            <ul className="card-list">
              {list.slice(0, n).map((p, i) => (
                <li key={p.id}>
                  <PlaceCard place={p} priority={zi === firstZone && i === 0} />
                </li>
              ))}
            </ul>
          </section>
          {zi === tarjetaEn && <EspacioPublicitario espacio="listado-tarjeta" seccion={seccionAnuncio} />}
          {zi === bannerEn && <EspacioPublicitario espacio="listado-banner" seccion={seccionAnuncio} />}
          {zi === ultima && <EspacioPublicitario espacio="listado-final" seccion={seccionAnuncio} />}
          </Fragment>
        );
      });
      })()}
      {shownTotal < total && (
        <div className="load-more">
          <p className="results-summary">
            Viendo {shownTotal} de {total}
          </p>
          <button type="button" className="btn btn--secondary" onClick={() => startTransition(() => setVisible((v) => v + PAGE_SIZE))} data-ev="load_more" data-ev-label="lugares">
            Mostrar más lugares
          </button>
        </div>
      )}

      <AllPlacesIndex />

      <p className="agenda-source">
        Lugares elegidos por Che, hagamos. No publicamos horarios ni precios porque cambian seguido: antes de ir, confirmá en
        el sitio oficial de cada lugar. Fotos con licencia libre: <Link to={PHOTO_CREDITS_PATH}>autores y licencias</Link>.
      </p>
      {/* El resumen va después de la lista (auditoría UX-04, 22/12/2026): arriba tapaba los lugares en el celular. */}
      <p className="lead agenda-summary">{lugaresRespuesta().text}</p>
      <p className="lead lead--small">
        Museos, parques, parrillas, bodegones, pizzerías, bares, jazz, peñas, milongas y cosas para hacer que valen la pena cualquier día, barrio por barrio, y escapadas cerca de la ciudad.
        Para lo que tiene fecha, mirá la agenda, o seguí un <Link to="/recorridos">recorrido a pie</Link>.
      </p>
      <Faq items={lugaresRespuesta().faq} />
      <TypeLinks />
      <BarrioLinks />

    </div>
  );
}

const POOL_NAMES: Record<string, string> = {
  'sala-palacio-libertad': 'Palacio Libertad',
  'sala-teatro-colon': 'Teatro Colón',
  'sala-san-martin': 'Teatro San Martín',
  'sala-usina': 'Usina del Arte',
  'sala-recoleta': 'Centro Cultural Recoleta',
  'sala-planetario': 'Planetario',
  'sala-moderno': 'Museo de Arte Moderno',
  'sala-movistar': 'Movistar Arena',
  teatro: 'Agenda: teatro',
  musica: 'Agenda: música',
  cine: 'Agenda: cine',
  danza: 'Agenda: danza',
  fiesta: 'Agenda: fiestas',
  infantil: 'Agenda: para chicos',
  exposicion: 'Agenda: muestras',
  feria: 'Agenda: ferias',
  gastronomia: 'Agenda: gastronomía',
  deporte: 'Agenda: deporte',
  paseo: 'Agenda: paseos',
  otros: 'Agenda: otros planes',
};

/**
 * Nombre en español de una foto del banco (“Teatro Colón, foto 2”, “Guía: Qué hacer en San Telmo, foto 1”). No se
 * muestra el nombre del archivo de Commons: casi siempre está en inglés y esta página es en español (dueño, 03/12/2026).
 */
export function poolLabel(id: string): string {
  const m = id.match(/^(.*)-(\d+)$/);
  const pool = m?.[1] ?? id;
  const n = m ? Number(m[2]) : 0;
  const slug = pool.startsWith('blog-') ? pool.slice(5) : '';
  const post = slug ? postBySlug(slug) : null;
  const name =
    POOL_NAMES[pool] ??
    (post ? (postLang(post) === 'es' ? `Guía: ${post.title}` : 'Guía para visitantes (en inglés)') : /^(home|hero)-/.test(pool) ? 'Inicio' : 'Otras');
  return n ? `${name}, foto ${n}` : name;
}

/**
 * Índice liviano de todos los lugares (solo links, sin fotos): /lugares sigue enlazando a las 267 fichas aunque las
 * tarjetas se carguen de a 24 (enlazado interno y rastreo intactos).
 */
function AllPlacesIndex() {
  return (
    <details className="all-places">
      <summary>Todos los lugares de la guía, por zona</summary>
      {PLACE_ZONES.map((z) => (
        <p key={z}>
          <b>{ZONE_TITLE[z]}:</b>{' '}
          {placesIn({ zone: z }).map((p, i) => (
            <span key={p.id}>
              {i > 0 && ' · '}
              <Link to={placePath(p.id)}>{p.name}</Link>
            </span>
          ))}
        </p>
      ))}
    </details>
  );
}

/**
 * /creditos-fotos: autor y licencia de cada foto del sitio (el © chico de cada foto lleva acá). Vivía al pie de
 * /lugares y era dos tercios de su HTML (4.500 nodos que el celular dibujaba en cada visita): página propia desde el
 * 06/12/2026 (deuda §8, TBT). Cada autor va con translate="no": es un nombre (muchas veces un usuario de Commons), no
 * se traduce y el control de ortografía no lo revisa.
 */
export function PhotoCreditsPage() {
  return (
    <div className="places">
      <PageHeading title="Créditos de las fotos" />
      <p className="lead lead--small">
        Las fotos de Che, hagamos tienen licencias libres: casi todas son de Wikimedia Commons y algunas, del Gobierno de la Ciudad o de Flickr. Acá están el autor y la licencia de cada una. Volver a los{' '}
        <Link to="/lugares">lugares</Link>.
      </p>
      <section className="photo-credits" id={PHOTO_CREDITS_ID} aria-labelledby="creditos-titulo">
        <h2 id="creditos-titulo">Lugares, escapadas y agenda</h2>
        <p>Gracias a los autores de cada foto.</p>
        <ul>
          {PLACES.map((p) => {
            if (FOTOS_CEDIDAS[p.id]) return <li key={p.id}>{p.name}: Foto cedida por {p.name}.</li>;
            const ph = PLACE_PHOTOS[p.id];
            if (!ph) return null;
            return (
              <li key={p.id}>
                {p.name}: <a href={ph.page} translate="no">{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            );
          })}
        </ul>
        <h3>Más fotos de los lugares (galería de cada ficha)</h3>
        <ul>
          {PLACES.flatMap((p) =>
            (FOTOS_CEDIDAS[p.id] ? [] : PLACE_GALLERY[p.id] ?? []).map((ph, i) => (
              <li key={ph.src}>
                {p.name} (foto {i + 2}): <a href={ph.page} translate="no">{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            )),
          )}
        </ul>
        <h3>Escapadas</h3>
        <ul>
          {ESCAPADAS.map((e) => {
            const ph = ESCAPADA_PHOTOS[e.slug];
            if (!ph) return null;
            return (
              <li key={e.slug}>
                {e.nombre}: <a href={ph.page} translate="no">{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            );
          })}
          {ESCAPADAS_AVION.map((e) => {
            const ph = AVION_PHOTOS[e.slug];
            if (!ph) return null;
            return (
              <li key={`avion-${e.slug}`}>
                {e.nombre} (en avión): <a href={ph.page} translate="no">{ph.author}</a>,{' '}
                {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
              </li>
            );
          })}
        </ul>
        <h3>Otras fotos del sitio (agenda, guías e inicio)</h3>
        <ul>
          {Object.entries(POOL_CREDITS).map(([id, ph]) => (
            <li key={ph.file}>
              {poolLabel(id)}: <a href={ph.page} translate="no">{ph.author}</a>,{' '}
              {ph.licenseUrl ? <a href={ph.licenseUrl}>{ph.license}</a> : ph.license}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** /lugares, /lugares/:id, /lugares/tipo/:slug y /barrios/:slug (todo en el mismo archivo que se baja aparte). */
export function PlacesRoute({ id, barrio, tipo }: { id?: string; barrio?: string; tipo?: string }) {
  return id || barrio || tipo ? <PlaceOrBarrio id={id} barrio={barrio} tipo={tipo} /> : <PlacesPage />;
}
