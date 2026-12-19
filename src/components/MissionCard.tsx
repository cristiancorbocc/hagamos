import { ideaPath } from '../domain/share';
import { claveDeIdea } from '../photos/referencia';
import { CardPhoto } from './CardPhoto';
import { useCardImage } from './PhotoScope';
import type { Mission } from '../domain/types';
import { Link } from '../router';
import { DraftBadge, MissionMeta } from './MissionMeta';
import { SaveToggle } from './SaveToggle';
import { WhatsAppButton } from './WhatsAppButton';
import { ShareMenu } from './ShareMenu';

/** Foto de una idea: siempre de referencia ("Foto ilustrativa"), del banco de su tipo y sin repetir en la pantalla. */
function MissionPhoto({ mission, idPrefix = '' }: { mission: Mission; idPrefix?: string }) {
  // Con prefijo: el mismo plan en dos bloques de una guía toma fotos distintas (nunca repetida en la pantalla).
  const img = useCardImage(`${idPrefix}${mission.id}`, claveDeIdea(mission), null);
  if (!img) return null;
  return <CardPhoto src={img.src} illustrative={img.illustrative} alt="" />;
}

interface MissionCardProps {
  mission: Mission;
  headingLevel?: 2 | 3;
  actions?: boolean;
  /** Evita ids repetidos cuando el mismo plan aparece dos veces en una página. */
  idPrefix?: string;
}

export function MissionCard({ mission, headingLevel = 2, actions = true, idPrefix = '' }: MissionCardProps) {
  const headingId = `t-${idPrefix}${mission.id}`;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card mission-card photo-card" aria-labelledby={headingId}>
      <MissionPhoto mission={mission} idPrefix={idPrefix} />
      <div className="card-top">
        <DraftBadge mission={mission} />
      </div>
      <Heading id={headingId} className="card-title">
        <Link to={ideaPath(mission.id)} className="card-link">
          {mission.title}
        </Link>
      </Heading>
      <p className="card-hook">{mission.hook}</p>
      <MissionMeta mission={mission} />
      {actions && (
        <div className="card-actions">
          <SaveToggle mission={mission} className="btn btn--secondary btn--small" />
          <WhatsAppButton mission={mission} className="btn btn--secondary btn--small" />
          <ShareMenu path={ideaPath(mission.id)} text={mission.title} type="plan" id={mission.id} className="btn btn--secondary btn--small" />
        </div>
      )}
    </article>
  );
}
