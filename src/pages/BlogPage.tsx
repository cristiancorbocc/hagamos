import './BlogPage.css';
// Estilos de la tarjeta de patrocinio (Boardbuster).
import '../monetizacion/Patrocinio.css';
import { PatrocinioJuegosCard } from '../monetizacion/Afiliado';
import { PATROCINIO_JUEGOS } from '../monetizacion/config';
import { MissionCard } from '../components/MissionCard';
import { NotFoundPage } from './NotFoundPage';
import { PageHeading } from '../components/PageHeading';
import { PlaceCard } from '../components/PlaceCard';
import { Fragment, useEffect, useRef } from 'react';
import { trackEvent } from '../analytics/analytics';
import { ScrollRail } from '../components/ScrollRail';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  BLOG_PATH,
  BLOG_TAGS,
  BLOG_TAG_IDS,
  EN_GUIDES_PATH,
  EN_GUIDES_TITLE,
  headingId,
  isBlogTag,
  postBySlug,
  postPath,
  postText,
  relatedPosts,
  tagPath,
  visiblePosts,
  type Block,
  type BlogTag,
  type Post,
} from '../blog/posts';
import { AGENDA_EVENTS } from '../events/agenda';
import { enSala } from '../events/enSala';
import { todayInBuenosAires } from '../events/importer';
import { budgetAllowed, audiencesOf } from '../domain/recommender';
import { enLink } from '../i18n/enLinks';
import { EN_KIND } from '../places/en';
import { placesWhereList, resolveRelated } from '../blog/related';
import { placePath } from '../places/paths';
import { PLACES } from '../places/places';
import { postCover } from '../photos/covers';
import { CardPhoto } from '../components/CardPhoto';
import { ShareGuide } from '../components/ShareGuide';
import { CardIconActions } from '../components/CardIconActions';
import { EspacioPublicitario } from '../monetizacion/Anuncio';
import { Link } from '../router';
import { withGlance } from '../blog/glance';
import { useAppState } from '../state/AppState';
import { SALIDA_PATH } from '../events/salidaPage';

const DATE_FMT = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const DATE_FMT_EN = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatDate = (iso: string, en = false) => (en ? DATE_FMT_EN : DATE_FMT).format(new Date(`${iso}T00:00:00Z`));

/** Textos fijos de la guía según su idioma. */
const UI = {
  es: { faq: 'Preguntas frecuentes', toc: 'En esta guía', sources: 'Fuentes', related: 'Seguí leyendo', by: 'Escrita y revisada por ClaudiA (IA)', read: 'min de lectura', verified: 'Precios y horarios verificados el' },
  en: { faq: 'Frequently asked questions', toc: 'In this guide', sources: 'Sources', related: 'Keep reading', by: 'Written and reviewed by ClaudiA (AI)', read: 'min read', verified: 'Prices and times checked on' },
};
/**
 * Llamado a la portada al final de toda guía (dueño, 08/12/2026): quien termina de leer sigue recorriendo el sitio.
 * Se mide como `blog_cta` con tipo `portada` (o `salida`). En inglés lleva a la semana en inglés (`whats-on`, PRO-04).
 */
function HomeCta({ en = false }: { en?: boolean }) {
  return (
    <aside className="blog-home-cta" aria-labelledby="home-cta-title">
      <h2 id="home-cta-title">{en ? 'So, what are we doing?' : '¿Y ahora qué hacemos?'}</h2>
      <p>
        {en
          ? 'Our weekly agenda in English lists what’s on in Buenos Aires from today to next week, with free events marked and updated every day.'
          : 'En la portada tenés lo que pasa hoy y esta semana en Buenos Aires, con el clima y planes para cada momento.'}
      </p>
      <p className="blog-home-cta__actions">
        <Link to={en ? '/en/whats-on' : '/'} className="btn btn--primary" data-ev="blog_cta" data-ev-type={en ? 'whats-on' : 'portada'} data-ev-label={en ? '/en/whats-on' : '/'}>
          {en ? 'See what’s on this week' : 'Ver qué hacer hoy'}
        </Link>
        {!en && (
          <Link to={SALIDA_PATH} className="btn btn--secondary" data-ev="blog_cta" data-ev-type="salida" data-ev-label={SALIDA_PATH}>
            Armá tu salida
          </Link>
        )}
      </p>
    </aside>
  );
}

/** Minutos de lectura (unas 200 palabras por minuto, más las tarjetas). */
const readingMinutes = (p: Post) => Math.max(2, Math.round(postText(p).split(/\s+/).length / 200) + 1);

function BlockView({ block: b, index, en = false }: { block: Block; index: number; en?: boolean }) {
  const { catalog } = useAppState();
  switch (b.type) {
    case 'p':
      return <p>{b.text}</p>;
    case 'h2':
      return <h2 id={headingId(b.text)}>{b.text}</h2>;
    case 'list':
      return (
        <ul>
          {b.items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      );
    case 'places':
    case 'placesWhere': {
      // Los `placesWhere` ya vienen resueltos a `places` sin repetidos (resolveRelated); esta rama es solo respaldo.
      const list =
        b.type === 'places'
          ? b.ids.map((id) => PLACES.find((p) => p.id === id)).filter((p) => p !== undefined)
          : placesWhereList(b, new Set());
      return (
        <ul className="card-list">
          {list.map((p) => {
            // En inglés (PRO-04): la ficha en inglés si existe; si no, la de castellano, avisada y con hrefLang="es".
            const link = en ? enLink(placePath(p.id)) : null;
            return (
              <li key={p.id}>
                <PlaceCard
                  place={p}
                  en={en}
                  why={b.type === 'places' ? b.notes?.[p.id] : undefined}
                  to={link?.to}
                  inSpanish={link?.spanish}
                  kindLabel={en ? EN_KIND[p.kind] : undefined}
                />
              </li>
            );
          })}
        </ul>
      );
    }
    case 'plans': {
      const list = catalog
        .filter(
          (m) =>
            (!b.audience || audiencesOf(m).includes(b.audience)) &&
            (!b.ages || (m.ages ?? []).includes(b.ages)) &&
            (!b.freeOnly || budgetAllowed(m, 'free_required')) &&
            (!b.setting || m.setting === b.setting || m.setting === 'either'),
        )
        .slice(0, b.limit ?? 6);
      return (
        <ul className="card-list">
          {list.map((m) => (
            <li key={m.id}>
              <MissionCard mission={m} headingLevel={3} idPrefix={`b${index}-`} />
            </li>
          ))}
        </ul>
      );
    }
    case 'enSala': {
      const shows = enSala(AGENDA_EVENTS, b.sala, todayInBuenosAires());
      if (shows.length === 0) return <p>Ahora no hay shows de esta sala en la agenda. Se actualiza todos los días.</p>;
      return (
        <ul className="link-list">
          {shows.map((s) => (
            <li key={s.to}>
              <Link to={s.to} data-ev="blog_cta">
                {s.titulo}
              </Link>
              <span className="link-list-meta"> · {s.cuando}</span>
            </li>
          ))}
        </ul>
      );
    }
    case 'patrocinio':
      return (
        <div className="blog-patrocinio">
          <PatrocinioJuegosCard p={PATROCINIO_JUEGOS} ubicacion="guia_alquiler" />
        </div>
      );
    case 'cta': {
      // En inglés, como las tarjetas: su par en inglés si existe; si no, lo dice (PRO-04).
      const link = en ? enLink(b.to) : { to: b.to, spanish: false };
      return (
        <p className="blog-cta">
          <Link to={link.to} hrefLang={link.spanish ? 'es' : undefined} className="btn btn--primary" data-ev="blog_cta" data-ev-type="post" data-ev-label={link.to}>
            {b.label}
            {link.spanish && ' (in Spanish)'}
          </Link>
        </p>
      );
    }
    case 'table':
      return (
        <div className="blog-table-wrap" role="region" aria-label={b.caption} tabIndex={0}>
          <table className="blog-table">
            <caption>{b.caption}</caption>
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r.join('|')}>
                  {r.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={j}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'faq':
      return (
        <>
          <h2 id="preguntas-frecuentes">{UI[en ? 'en' : 'es'].faq}</h2>
          <dl className="faq">
            {b.items.map((i) => (
              <div key={i.q} className="faq-item">
                <dt>{i.q}</dt>
                <dd>{i.a}</dd>
              </div>
            ))}
          </dl>
        </>
      );
  }
}

/**
 * Temas de una guía en castellano. Las guías en inglés no los llevan (PRO-04, 10/12/2026): cada tema abre una lista de
 * guías en castellano, y en inglés el índice es /en/guides.
 */
function TagChips({ tags }: { tags: readonly BlogTag[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="tag-list" aria-label="Temas de esta guía">
      {tags.map((t) => (
        <li key={t}>
          <Link to={tagPath(t)} className="tag-chip" data-ev="blog_filter" data-ev-type="post" data-ev-label={t}>
            {BLOG_TAGS[t].label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Índice de la guía: los subtítulos como saltos. Con menos de tres no hace falta. */
function Toc({ post }: { post: Post }) {
  const t = UI[post.lang ?? 'es'];
  const heads = post.blocks.flatMap((b) => (b.type === 'h2' ? [b.text] : []));
  if (heads.length < 3) return null;
  const hasFaq = post.blocks.some((b) => b.type === 'faq');
  return (
    <nav className="blog-toc" aria-labelledby="toc-title">
      <h2 id="toc-title" className="blog-toc-title">
        {t.toc}
      </h2>
      <ol>
        {heads.map((h, i) => (
          <li key={h}>
            <a href={`#${headingId(h)}`} data-ev="toc_click" data-ev-type="post" data-ev-id={post.slug} data-ev-label={String(i + 1)}>
              {h}
            </a>
          </li>
        ))}
        {hasFaq && (
          <li>
            <a href="#preguntas-frecuentes" data-ev="toc_click" data-ev-type="post" data-ev-id={post.slug} data-ev-label="faq">
              {t.faq}
            </a>
          </li>
        )}
      </ol>
    </nav>
  );
}

/**
 * Lectura real: cuando la persona llega a la mitad y al final del artículo se manda `blog_read_50` / `blog_read_100`, una vez
 * cada uno. Así se compara qué guías y qué temas se leen de verdad, no solo cuáles se abren.
 */
function useReadTracking(post: Post) {
  const half = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const tags = (post.tags ?? []).join(',');
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const percent = (e.target as HTMLElement).dataset.read;
        if (!e.isIntersecting || !percent || seen.has(percent)) continue;
        seen.add(percent);
        // Un nombre por profundidad: así se ve por página en GA sin configurar dimensiones extra (costo cero).
        trackEvent(percent === '50' ? 'blog_read_50' : 'blog_read_100', { content_type: 'post', item_id: post.slug, label: tags });
      }
    });
    for (const el of [half.current, end.current]) if (el) io.observe(el);
    return () => io.disconnect();
  }, [post]);
  return { half, end };
}

function PostCard({ post: p, headingLevel = 2, ev }: { post: Post; headingLevel?: 2 | 3; ev?: 'blog_related' }) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const track = ev ? { 'data-ev': ev, 'data-ev-type': 'post', 'data-ev-id': p.slug } : {};
  return (
    <article className="card photo-card" aria-labelledby={`post-${p.slug}`}>
      {postCover(p.slug) && <CardPhoto src={postCover(p.slug)!} en={p.lang === 'en'} />}
      <div className="card-top">
        {p.status === 'draft' && <span className="badge badge--draft">Borrador</span>}
        {(p.tags ?? []).slice(0, 2).map((t) => (
          <span key={t} className="badge badge--category">
            {p.lang === 'en' ? BLOG_TAGS[t].labelEn : BLOG_TAGS[t].label}
          </span>
        ))}
      </div>
      <Heading id={`post-${p.slug}`} className="card-title">
        <Link to={postPath(p.slug)} className="card-link" {...track}>
          {p.title}
        </Link>
      </Heading>
      <p className="card-hook">{p.description}</p>
      <CardIconActions path={postPath(p.slug)} title={p.title} type="post" id={p.slug} campaign="guia" en={p.lang === 'en'} />
    </article>
  );
}

/** Dónde va el anuncio del medio: justo antes del 3.er subtítulo (cierra la 2.ª sección); si no hay, antes de las preguntas; si no, ninguno. */
function lugarMedio(blocks: readonly Block[]): number {
  const h2 = blocks.map((b, i) => (b.type === 'h2' ? i : -1)).filter((i) => i >= 0);
  if (h2.length >= 3) return h2[2]!;
  return blocks.findIndex((b) => b.type === 'faq');
}

function PostView({ post: raw }: { post: Post }) {
  const post = withGlance(resolveRelated(raw));
  const { half, end } = useReadTracking(post);
  const middle = Math.floor(post.blocks.length / 2);
  // El primer párrafo responde la pregunta: va arriba, antes del índice.
  const answerFirst = post.blocks[0]?.type === 'p';
  const related = relatedPosts(post);
  const medio = lugarMedio(post.blocks);
  const en = post.lang === 'en';
  const t = UI[en ? 'en' : 'es'];
  return (
    <article className="blog-post" lang={en ? 'en' : undefined}>
      {en ? (
        <Breadcrumbs en trail={[['Guides', EN_GUIDES_PATH], [post.title, postPath(post.slug)]]} />
      ) : (
        <Breadcrumbs trail={[['Blog', BLOG_PATH], [post.title, postPath(post.slug)]]} />
      )}
      {post.status === 'draft' && <span className="badge badge--draft">Borrador</span>}
      <PageHeading title={post.title} />
      {postCover(post.slug) && (
        <div className="detail-photo">
          <CardPhoto src={postCover(post.slug)!} priority en={en} />
        </div>
      )}
      <p className="lead">{post.description}</p>
      <p className="blog-meta">
        {t.by} · Che, hagamos · {formatDate(post.updated ?? post.published, en)} · {readingMinutes(post)} {t.read}
        {post.verified && <> · {t.verified} {formatDate(post.verified, en)}</>}
      </p>
      {!en && <TagChips tags={post.tags ?? []} />}
      {post.alternate && postBySlug(post.alternate)?.status === 'published' && (
        <p className="blog-meta" lang="es">
          <Link to={postPath(post.alternate)} hrefLang={en ? 'es-AR' : 'en'}>
            {en ? 'Leer en español' : 'Esta guía también está en inglés'}
          </Link>
        </p>
      )}
      <ShareGuide path={postPath(post.slug)} title={post.title} en={en} />
      {answerFirst && <BlockView block={post.blocks[0]!} index={0} en={en} />}
      {answerFirst && <EspacioPublicitario espacio="guia-arriba" seccion="blog" />}
      {/* Llamado temprano (dueño, 08/12/2026: "queda muy abajo"): justo después de la respuesta directa, antes del índice,
          entre la primera y la segunda pantalla del celular. El de abajo ("¿Y ahora qué hacemos?") sigue igual. */}
      <p className="blog-top-cta">
        <Link to={en ? '/en' : '/ideas'} className="btn btn--primary" data-ev="blog_cta" data-ev-type="arriba" data-ev-label={en ? '/en' : '/ideas'}>
          {en ? 'Find more plans for you' : 'Chusmeá más planes para vos'}
        </Link>
      </p>
      <Toc post={post} />
      {post.blocks.map((b, i) =>
        answerFirst && i === 0 ? null : (
          <Fragment key={i}>
            {i === medio && medio > 1 && <EspacioPublicitario espacio="guia-medio" seccion="blog" />}
            {i === middle && <div ref={half} data-read="50" aria-hidden="true" />}
            <BlockView block={b} index={i} en={en} />
          </Fragment>
        ),
      )}
      <div ref={end} data-read="100" aria-hidden="true" />
      <ShareGuide path={postPath(post.slug)} title={post.title} en={en} />
      <HomeCta en={en} />
      {post.sources && post.sources.length > 0 && (
        <section className="blog-sources" aria-labelledby="sources-title">
          <h2 id="sources-title">{t.sources}</h2>
          <ul>
            {post.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="noopener noreferrer" target="_blank">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="agenda-source">
        {en
          ? post.verified
            ? `Written and reviewed by ClaudiA, the AI that makes Che, hagamos. Prices and times checked on ${formatDate(post.verified, true)} with the sources above; they can change, so confirm before you go.`
            : 'Written and reviewed by ClaudiA, the AI that makes Che, hagamos. Places come from our guide and official sources; we don’t list opening hours or prices because they change, so confirm before you go.'
          : post.verified
          ? `Escrito y revisado por ClaudiA, la inteligencia artificial que hace Che, hagamos. Precios y horarios verificados el ${formatDate(post.verified)} con las fuentes de arriba; pueden cambiar, así que confirmalos antes de ir.`
          : 'Escrito y revisado por ClaudiA, la inteligencia artificial que hace Che, hagamos. Los lugares, planes y actividades salen de nuestra guía y de fuentes oficiales; no publicamos horarios ni precios porque cambian: confirmalos antes de ir.'}
      </p>
      <EspacioPublicitario espacio="guia-cierre" seccion="blog" />
      {related.length > 0 && (
        <section className="blog-related" aria-labelledby="related-title">
          <h2 id="related-title">{t.related}</h2>
          <ul className="card-list">
            {related.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} headingLevel={3} ev="blog_related" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/** /blog y /blog/tema/:tema: filtros por tema (links reales, que Google también recorre) y las guías. */
function BlogIndex({ tag }: { tag?: BlogTag }) {
  const { includesDrafts } = useAppState();
  const all = visiblePosts(includesDrafts);
  const posts = tag ? all.filter((p) => p.tags?.includes(tag)) : all;
  const counts = BLOG_TAG_IDS.map((t) => [t, all.filter((p) => p.tags?.includes(t)).length] as const).filter(([, n]) => n > 0);
  return (
    <div className="blog">
      {tag && <Breadcrumbs trail={[['Blog', BLOG_PATH], [BLOG_TAGS[tag].label, tagPath(tag)]]} />}
      <PageHeading title={tag ? `Guías: ${BLOG_TAGS[tag].label.toLowerCase()}` : 'Blog: guías para salir en Buenos Aires'} />
      <p className="lead lead--small">
        {tag ? BLOG_TAGS[tag].description : 'Guías cortas para decidir rápido. Elegí un tema o mirá todas.'}
      </p>
      <nav className="blog-filters" aria-label="Temas del blog">
        <ScrollRail railClassName="chip-rail" moreLabel="temas">
          <Link to={BLOG_PATH} className="btn btn--chip" aria-current={tag ? undefined : 'page'} data-ev="blog_filter" data-ev-label="todas">
            Todas <span className="chip-count">{all.length}</span>
          </Link>
          {counts.map(([t, n]) => (
            <Link
              key={t}
              to={tagPath(t)}
              className="btn btn--chip"
              aria-current={tag === t ? 'page' : undefined}
              data-ev="blog_filter"
              data-ev-label={t}
            >
              {BLOG_TAGS[t].label} <span className="chip-count">{n}</span>
            </Link>
          ))}
        </ScrollRail>
      </nav>
      <p className="filter-result" role="status">
        {posts.length} {posts.length === 1 ? 'guía' : 'guías'}
      </p>
      <ul className="card-list blog-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <PostCard post={p} />
          </li>
        ))}
      </ul>
      {tag && (
        <p className="lead lead--small">
          ¿Preferís ver qué hay para hacer ahora? Mirá la <Link to="/agenda/hoy">agenda de hoy</Link>, los planes de{' '}
          <Link to="/agenda/este-finde">este finde</Link>, los <Link to="/agenda/gratis">planes gratis</Link> o armá tu plan en{' '}
          <Link to="/arma-tu-salida">Armá tu salida</Link>. Cada guía de {BLOG_TAGS[tag].label.toLowerCase()} se verifica contra la fuente
          oficial de cada lugar y muestra la fecha de la última revisión.
        </p>
      )}
    </div>
  );
}

/**
 * /en/guides: every guide in English (audit PRO-04, 10/12/2026). It is “Guides” in the English menu, so a visitor never
 * lands on the Spanish blog by accident.
 */
function EnGuidesIndex() {
  const posts = visiblePosts(false, 'en');
  return (
    <div className="blog" lang="en">
      <Breadcrumbs en trail={[['Guides', EN_GUIDES_PATH]]} />
      <PageHeading title={EN_GUIDES_TITLE} />
      <p className="lead lead--small">
        {posts.length} guides written for visitors: where to go, what to see and what locals do, neighborhood by neighborhood.
        We never list opening hours or prices because they change: check the official website before you go.
      </p>
      <ul className="card-list blog-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <PostCard post={p} />
          </li>
        ))}
      </ul>
      <p className="agenda-source">
        <Link to="/en">Back to the visitor’s guide</Link> ·{' '}
        <Link to={BLOG_PATH} hrefLang="es" lang="es">
          Guías en español
        </Link>
      </p>
    </div>
  );
}

/** /blog, /blog/tema/:tema, /blog/:slug y /en/guides. Se carga aparte: no suma peso a la primera visita. */
export function BlogRoute({ slug, tag, en }: { slug?: string; tag?: string; en?: true }) {
  const { includesDrafts } = useAppState();
  if (en) return <EnGuidesIndex />;
  if (tag !== undefined) return isBlogTag(tag) ? <BlogIndex tag={tag} /> : <NotFoundPage />;
  if (!slug) return <BlogIndex />;
  const post = postBySlug(slug);
  if (!post || (post.status === 'draft' && !includesDrafts)) return <NotFoundPage />;
  return <PostView post={post} />;
}
