import { MissionCard } from '../components/MissionCard';
import { NotFoundPage } from './NotFoundPage';
import { PageHeading } from '../components/PageHeading';
import { PlaceCard } from '../components/PlaceCard';
import { BLOG_PATH, postBySlug, postPath, visiblePosts, type Block, type Post } from '../blog/posts';
import { budgetAllowed, audiencesOf } from '../domain/recommender';
import { PLACES, placePhotoSrc } from '../places/places';
import { CardPhoto } from '../components/CardPhoto';
import { Link } from '../router';
import { useAppState } from '../state/AppState';

const DATE_FMT = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const formatDate = (iso: string) => DATE_FMT.format(new Date(`${iso}T00:00:00Z`));

function BlockView({ block: b, index }: { block: Block; index: number }) {
  const { catalog } = useAppState();
  switch (b.type) {
    case 'p':
      return <p>{b.text}</p>;
    case 'h2':
      return <h2>{b.text}</h2>;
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
      const list =
        b.type === 'places'
          ? b.ids.map((id) => PLACES.find((p) => p.id === id)).filter((p) => p !== undefined)
          : PLACES.filter(
              (p) =>
                (!b.zone || p.zone === b.zone) &&
                (!b.free || p.free) &&
                (!b.kids || p.kids) &&
                (!b.kinds || b.kinds.includes(p.kind)),
            ).slice(0, b.limit ?? 6);
      return (
        <ul className="card-list">
          {list.map((p) => (
            <li key={p.id}>
              <PlaceCard place={p} />
            </li>
          ))}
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
    case 'cta':
      return (
        <p className="blog-cta">
          <Link to={b.to} className="btn btn--primary" data-ev="blog_cta" data-ev-type="post" data-ev-label={b.to}>
            {b.label}
          </Link>
        </p>
      );
    case 'faq':
      return (
        <>
          <h2>Preguntas frecuentes</h2>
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

function PostView({ post }: { post: Post }) {
  return (
    <article className="blog-post">
      <p className="detail-back">
        <Link to={BLOG_PATH}>← Blog</Link>
      </p>
      {post.status === 'draft' && <span className="badge badge--draft">Borrador</span>}
      <PageHeading title={post.title} />
      {post.cover && (
        <div className="detail-photo">
          <CardPhoto src={placePhotoSrc(post.cover)} priority />
        </div>
      )}
      <p className="lead">{post.description}</p>
      <p className="blog-meta">
        Por Claude (IA) · Che, hagamos · {formatDate(post.updated ?? post.published)}
      </p>
      {post.blocks.map((b, i) => (
        <BlockView key={i} block={b} index={i} />
      ))}
      <p className="agenda-source">
        Escrito por Claude, la inteligencia artificial que hace Che, hagamos. Los lugares, planes y actividades salen de
        nuestra guía y de fuentes oficiales; no publicamos horarios ni precios porque cambian: confirmalos antes de ir.
      </p>
    </article>
  );
}

function BlogIndex() {
  const { includesDrafts } = useAppState();
  const posts = visiblePosts(includesDrafts);
  return (
    <div className="blog">
      <PageHeading title="Blog: guías para salir en Buenos Aires" />
      <p className="lead lead--small">Guías cortas para decidir rápido: gratis, con lluvia, con chicos y barrio por barrio.</p>
      <ul className="card-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="card photo-card" aria-labelledby={`post-${p.slug}`}>
              {p.cover && <CardPhoto src={placePhotoSrc(p.cover)} />}
              <div className="card-top">
                {p.status === 'draft' && <span className="badge badge--draft">Borrador</span>}
                <span className="badge badge--category">Guía</span>
              </div>
              <h2 id={`post-${p.slug}`} className="card-title">
                <Link to={postPath(p.slug)} className="card-link">
                  {p.title}
                </Link>
              </h2>
              <p className="card-hook">{p.description}</p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** /blog y /blog/:slug. Se carga aparte: no suma peso a la primera visita. */
export function BlogRoute({ slug }: { slug?: string }) {
  const { includesDrafts } = useAppState();
  if (!slug) return <BlogIndex />;
  const post = postBySlug(slug);
  if (!post || (post.status === 'draft' && !includesDrafts)) return <NotFoundPage />;
  return <PostView post={post} />;
}
