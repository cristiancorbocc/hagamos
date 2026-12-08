import { useState } from 'react';
import { MissionCard } from '../components/MissionCard';
import { PageHeading } from '../components/PageHeading';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EN_CASA_FAQ, EN_CASA_PATH, PUBLICOS_CASA, enCasaPath, gruposEnCasa, ideasEnCasa, type PublicoCasa } from '../ideas/enCasa';
import { EQUIPOS_FAQ, EQUIPOS_PATH, FORMATOS, IDEAS_EQUIPOS, OBJETIVOS, OBJETIVOS_ORDEN, TAMANIOS, type IdeaEquipo, type Tamanio } from '../ideas/equipos';
import { PLACES, placePath } from '../places/places';
import { Link } from '../router';
import { useAppState } from '../state/AppState';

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

/** Atajos entre las colecciones de Ideas. */
export function OtrasColecciones({ actual }: { actual?: 'casa' | 'equipos' }) {
  const links: Array<[string, string]> = [
    ...(actual === 'casa' ? [] : [[EN_CASA_PATH, 'Planes en casa'] as [string, string]]),
    ...(actual === 'equipos' ? [] : [[EQUIPOS_PATH, 'Con el equipo de trabajo'] as [string, string]]),
    ['/familia', 'En familia'],
    ['/ideas', 'Armar ideas a medida'],
  ];
  return (
    <nav className="hero-more" aria-label="Más ideas armadas">
      Más ideas:{' '}
      {links.map(([to, texto], i) => (
        <span key={to}>
          {i > 0 && ' · '}
          <Link to={to}>{texto}</Link>
        </span>
      ))}
    </nav>
  );
}

/** /ideas/en-casa y /ideas/en-casa/<público> (dueño, 07/12/2026). */
export function EnCasaPage({ publico }: { publico?: PublicoCasa }) {
  const { catalog } = useAppState();
  const ideas = ideasEnCasa(catalog, publico?.audience);
  const grupos = gruposEnCasa(ideas);
  return (
    <div className="family coleccion">
      <Breadcrumbs trail={[['Ideas', '/ideas'], ['En casa', EN_CASA_PATH], ...(publico ? [[publico.label, enCasaPath(publico)] as [string, string]] : [])]} />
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
        </section>
      ))}
      <p className="hero-more">
        ¿Al final dan ganas de salir? <Link to="/agenda/hoy">Mirá qué hay hoy en la ciudad</Link>.
      </p>
      {!publico && <Faq items={EN_CASA_FAQ} id="casa-faq" />}
      <OtrasColecciones actual="casa" />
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

function IdeaEquipoCard({ idea }: { idea: IdeaEquipo }) {
  return (
    <article className="card mission-card" id={idea.id} aria-labelledby={`eq-${idea.id}`}>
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
    </article>
  );
}

/** /ideas/equipos: team building y festejos para el equipo de trabajo (dueño, 07/12/2026). */
export function EquiposPage() {
  const [tamanio, setTamanio] = useState<Tamanio | 'todos'>('todos');
  const visibles = IDEAS_EQUIPOS.filter((i) => tamanio === 'todos' || i.tamanios.includes(tamanio));
  return (
    <div className="family coleccion">
      <Breadcrumbs trail={[['Ideas', '/ideas'], ['Con el equipo', EQUIPOS_PATH]]} />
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
            <ul className="card-list">
              {lista.map((i) => (
                <li key={i.id}>
                  <IdeaEquipoCard idea={i} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <p className="agenda-source">
        No publicamos precios ni condiciones para grupos porque cambian: consultá con cada lugar antes de reservar.
      </p>
      <Faq items={EQUIPOS_FAQ} id="equipos-faq" />
      <OtrasColecciones actual="equipos" />
    </div>
  );
}
