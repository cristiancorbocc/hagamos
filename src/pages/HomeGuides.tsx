import { CardPhoto } from '../components/CardPhoto';
import { BLOG_PATH, postPath, visiblePosts } from '../blog/posts';
import { postCover } from '../photos/covers';
import { Link } from '../router';

/** Inicio: las últimas guías del blog. Se carga aparte (el blog no suma peso a la primera visita). */
export function HomeGuides() {
  const posts = visiblePosts(false).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section className="home-guides" aria-labelledby="guides-title">
      <div className="section-head">
        <h2 id="guides-title" className="section-title">
          Guías para salir
        </h2>
        <Link to={BLOG_PATH} className="section-link">
          Ver todas<span className="visually-hidden"> las guías del blog</span>
        </Link>
      </div>
      <ul className="card-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <article className="card photo-card" aria-labelledby={`g-${p.slug}`}>
              {postCover(p.slug) && <CardPhoto src={postCover(p.slug)!} />}
              <h3 id={`g-${p.slug}`} className="card-title">
                <Link to={postPath(p.slug)} className="card-link">
                  {p.title}
                </Link>
              </h3>
              <p className="card-hook">{p.description}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
