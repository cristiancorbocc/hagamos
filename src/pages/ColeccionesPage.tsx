import { useState } from 'react';
import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DataTable } from '../components/DataTable';
import { IdeasTabs } from '../components/IdeasTabs';
import { NotFoundPage } from './NotFoundPage';
import { EN_CASA_FAQ, EN_CASA_PATH, PUBLICOS_CASA, enCasaPath, gruposEnCasa, ideasEnCasa, publicoCasaFromSlug, type PublicoCasa } from '../ideas/enCasa';
import { EQUIPOS_FAQ, EQUIPOS_PATH, FORMATOS, IDEAS_EQUIPOS, OBJETIVOS, OBJETIVOS_ORDEN, TAMANIOS, type IdeaEquipo, type Tamanio } from '../ideas/equipos';
import { PLACES, placePath, type Place } from '../places/places';
import { placeImage } from '../places/paths';
import { CardPhoto } from '../components/CardPhoto';
import { useCardImage } from '../components/PhotoScope';
import { Link } from '../router';
import { useAppState } from '../state/AppState';
import { PatrocinioJuegosCard } from '../monetizacion/Afiliado';
import { PATROCINIO_JUEGOS } from '../monetizacion/config';
import '../monetizacion/Patrocinio.css';

function Faq({ items, id }: { items: ReadonlyArray<{ question: string; answer: string }>; id: string }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="section-title">
        Preguntas frecuentes
      </h2>
      <dl className="faq">
        {items.map((f) => (
          <div key={f.question} className="faq-item">
            <dt>{f.question}</dt>
            <dd>{f.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** /ideas/en-casa y /ideas/en-casa/<público> (dueño, 07/12/2026). */
/** /ideas/en-casa y /ideas/en-casa/<público>. Los textos de cada público se bajan recién acá, no en la portada (26/12/2026). */
export function EnCasaRuta({ slug }: { slug?: string }) {
  const publico = slug ? publicoCasaFromSlug(slug) : undefined;
  return publico === null ? <NotFoundPage /> : <EnCasaPage publico={publico} />;
}

export function EnCasaPage({ publico }: { publico?: PublicoCasa }) {
  const { catalog } = useAppState();
  const ideas = ideasEnCasa(catalog, publico?.audience);
  const grupos = gruposEnCasa(ideas);
  // Patrocinio (dueño, 20/12/2026): la tarjeta de Boardbuster va después de "Para jugar y competir" (o del primer grupo).
  const tras = grupos.find((g) => g.id === 'jugar')?.id ?? grupos[0]?.id;
  return (
    <div className="family coleccion">
      <Breadcrumbs trail={[['Ideas', '/ideas'], ['Planes caseros', EN_CASA_PATH], ...(publico ? [[publico.label, enCasaPath(publico)] as [string, string]] : [])]} />
      <IdeasTabs />
      <PageHeading title={publico ? publico.title : 'Planes para hacer en casa'} />
      <p className="lead lead--small">
        {publico
          ? publico.lead
          : `${ideas.length} ideas para no salir y pasarla bien igual: en pareja, con amigos, en grupo o con chicos. Todas bajo techo y sin gasto obligatorio.`}
      </p>
      <nav aria-label="Con quién" className="quick-audience chip-row">
        <Link to={EN_CASA_PATH} className="btn btn--chip" aria-current={publico ? undefined : 'page'}>
          Todos
        </Link>
        {PUBLICOS_CASA.map((p) => (
          <Link key={p.slug} to={enCasaPath(p)} className="btn btn--chip" aria-current={publico?.slug === p.slug ? 'page' : undefined}>
            {p.label}
          </Link>
        ))}
      </nav>
      {grupos.length > 2 && (
        <nav aria-label="Tipos de plan" className="hero-more">
          Ir a:{' '}
          {grupos.map((g, i) => (
            <span key={g.id}>
              {i > 0 && ' · '}
              <a href={`#casa-${g.id}`}>{g.titulo.split(':')[0]}</a>
            </span>
          ))}
        </nav>
      )}
      {grupos.map((g) => (
        <section key={g.id} className="agenda-section" aria-labelledby={`casa-${g.id}`}>
          <h2 id={`casa-${g.id}`} className="section-title">
            {g.titulo} <span className="section-count">{g.ideas.length}</span>
          </h2>
          <ul className="card-list">
            {g.ideas.map((m) => (
              <li key={m.id}>
                <MissionCard mission={m} headingLevel={3} />
              </li>
            ))}
          </ul>
          {g.id === tras && <PatrocinioJuegosCard p={PATROCINIO_JUEGOS} ubicacion="en_casa" />}
        </section>
      ))}
      <p className="hero-more">
        ¿Noche de juegos de mesa? <Link to="/blog/alquiler-de-juegos-de-mesa-en-buenos-aires">Cómo alquilar juegos de mesa en Buenos Aires</Link>.
      </p>
      <p className="hero-more">
        ¿Al final dan ganas de salir? <Link to="/agenda/hoy">Mirá qué hay hoy en la ciudad</Link>.
      </p>
      {!publico && <Faq items={EN_CASA_FAQ} id="casa-faq" />}
    </div>
  );
}

function LugaresDeIdea({ ids }: { ids: readonly string[] }) {
  const lugares = ids.map((id) => PLACES.find((p) => p.id === id)).filter((p) => p !== undefined);
  if (lugares.length === 0) return null;
  return (
    <ul className="link-list">
      {lugares.map((p) => (
        <li key={p.id}>
          <Link to={placePath(p.id)} data-ev="select_content" data-ev-type="place" data-ev-id={p.id} data-ev-label="equipos">
            {p.name}
          </Link>
          <span className="link-list-meta"> · {p.barrio}</span>
        </li>
      ))}
    </ul>
  );
}

/** Clave de foto de referencia para las ideas sin lugar (las de la oficina). */
const claveEquipo = (i: IdeaEquipo) => (i.objetivo === 'crear' ? 'ref-casa-crear' : i.objetivo === 'festejar' ? 'Gastronomía' : i.objetivo === 'jugar' || i.objetivo === 'integrar' ? 'ref-casa-juegos' : 'ref-casa-charla');

/** Foto de una idea de equipo: la del primer lugar donde se hace (exacta); si no tiene lugar, una de referencia. */
function FotoEquipo({ idea, lugar }: { idea: IdeaEquipo; lugar?: Place }) {
  const img = useCardImage(idea.id, claveEquipo(idea), lugar ? placeImage(lugar) : null);
  if (!img) return null;
  return <CardPhoto src={img.src} illustrative={img.illustrative} alt={lugar && !img.illustrative ? `${lugar.name}, ${lugar.barrio}` : ''} />;
}

/** Para cada idea, el primer lugar suyo con foto que no use otra tarjeta de la pantalla (nunca dos fotos iguales). */
function lugaresConFoto(ideas: readonly IdeaEquipo[]): Map<string, Place> {
  const usados = new Set<string>();
  const out = new Map<string, Place>();
  for (const i of ideas) {
    const lugar = i.lugares.map((id) => PLACES.find((p) => p.id === id)).find((p) => p && placeImage(p) && !usados.has(p.id));
    if (lugar) {
      usados.add(lugar.id);
      out.set(i.id, lugar);
    }
  }
  return out;
}

function IdeaEquipoCard({ idea, lugar }: { idea: IdeaEquipo; lugar?: Place }) {
  return (
    <article className="card mission-card photo-card" id={idea.id} aria-labelledby={`eq-${idea.id}`}>
      <FotoEquipo idea={idea} lugar={lugar} />
      <div className="card-top">
        <span className="badge badge--category">{FORMATOS[idea.formato]}</span>
        <span className="badge badge--ticket">{idea.tamanios.map((t) => TAMANIOS[t]).join(' · ')}</span>
      </div>
      <h3 id={`eq-${idea.id}`} className="card-title">
        {idea.titulo}
      </h3>
      <p className="card-hook">{idea.gancho}</p>
      <details className="faq-mas">
        <summary>Cómo armarlo</summary>
        <ol>
          {idea.pasos.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </details>
      {/* Siempre seis bloques (foto, etiquetas, título, gancho, cómo, dónde): en la compu cada uno comparte fila con los de
          las tarjetas vecinas y quedan alineados (dueño, 08/12/2026). */}
      <div className="idea-donde">
        {idea.lugares.length > 0 && (
          <>
            <p>
              <strong>Dónde hacerlo</strong> (lugares verificados de nuestra guía):
            </p>
            <LugaresDeIdea ids={idea.lugares} />
          </>
        )}
        {idea.extra && (
          <p>
            <Link to={idea.extra.to}>{idea.extra.texto}</Link>
          </p>
        )}
      </div>
    </article>
  );
}

/** /ideas/equipos: team building y festejos para el equipo de trabajo (dueño, 07/12/2026). */
export function EquiposPage() {
  const [tamanio, setTamanio] = useState<Tamanio | 'todos'>('todos');
  const visibles = IDEAS_EQUIPOS.filter((i) => tamanio === 'todos' || i.tamanios.includes(tamanio));
  const fotos = lugaresConFoto(OBJETIVOS_ORDEN.flatMap((o) => visibles.filter((i) => i.objetivo === o)));
  return (
    <div className="family coleccion">
      <Breadcrumbs trail={[['Ideas', '/ideas'], ['Planes empresariales', EQUIPOS_PATH]]} />
      <IdeasTabs />
      <PageHeading title="Team building en Buenos Aires: ideas para hacer con el equipo" />
      <p className="lead lead--small">
        {IDEAS_EQUIPOS.length} ideas para hacer con compañeros de trabajo cualquier día del año: competir, moverse, conocerse en la
        oficina, crear, aprender, salir o festejar. Los lugares son de nuestra guía, verificados en su fuente.
      </p>
      <div className="quick-audience chip-row" role="group" aria-label="Tamaño del grupo">
        {(['todos', 'chico', 'mediano', 'grande'] as const).map((t) => (
          <button key={t} type="button" className="btn btn--chip" aria-pressed={tamanio === t} onClick={() => setTamanio(t)}>
            {t === 'todos' ? 'Cualquier tamaño' : `${TAMANIOS[t]} personas`}
          </button>
        ))}
      </div>
      {OBJETIVOS_ORDEN.map((o) => {
        const lista = visibles.filter((i) => i.objetivo === o);
        if (lista.length === 0) return null;
        return (
          <section key={o} className="agenda-section" aria-labelledby={`eq-${o}`}>
            <h2 id={`eq-${o}`} className="section-title">
              {OBJETIVOS[o].titulo} <span className="section-count">{lista.length}</span>
            </h2>
            <p>{OBJETIVOS[o].bajada}</p>
            <ul className="card-list equipos-list">
              {lista.map((i) => (
                <li key={i.id}>
                  <IdeaEquipoCard idea={i} lugar={fotos.get(i.id)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section aria-labelledby="eq-vistazo">
        <h2 id="eq-vistazo" className="section-title">
          Team building de un vistazo
        </h2>
        <DataTable
          caption="Ideas de team building en Buenos Aires por objetivo: cantidad, formatos, tamaños de grupo y ejemplos"
          head={['Objetivo', 'Ideas', 'Formato', 'Grupo', 'Por ejemplo']}
          rows={OBJETIVOS_ORDEN.map((o) => {
            const lista = IDEAS_EQUIPOS.filter((i) => i.objetivo === o);
            const formatos = (Object.keys(FORMATOS) as Array<keyof typeof FORMATOS>).filter((f) => lista.some((i) => i.formato === f));
            const tamanios = (Object.keys(TAMANIOS) as Tamanio[]).filter((t) => lista.some((i) => i.tamanios.includes(t)));
            return {
              key: o,
              cells: [
                OBJETIVOS[o].titulo.replace(/^Para /, '').replace(/^./, (c) => c.toUpperCase()),
                lista.length,
                formatos.map((f) => FORMATOS[f]).join(', '),
                tamanios.map((t) => TAMANIOS[t]).join(', '),
                lista
                  .slice(0, 2)
                  .map((i) => i.titulo)
                  .join(' · '),
              ],
            };
          })}
        />
      </section>
      <p className="agenda-source">
        No publicamos precios ni condiciones para grupos porque cambian: consultá con cada lugar antes de reservar.
      </p>
      <Faq items={EQUIPOS_FAQ} id="equipos-faq" />
    </div>
  );
}
