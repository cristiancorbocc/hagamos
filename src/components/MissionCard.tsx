import { ideaPath } from '../domain/share';
import type { Mission } from '../domain/types';
import { Link } from '../router';
import { DraftBadge, MissionMeta } from './MissionMeta';
import { SaveToggle } from './SaveToggle';
import { WhatsAppButton } from './WhatsAppButton';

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
    <article className="card mission-card" aria-labelledby={headingId}>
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
        </div>
      )}
    </article>
  );
}
