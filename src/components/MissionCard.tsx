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
}

export function MissionCard({ mission, headingLevel = 2, actions = true }: MissionCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="card mission-card" aria-labelledby={`t-${mission.id}`}>
      <div className="card-top">
        <DraftBadge mission={mission} />
      </div>
      <Heading id={`t-${mission.id}`} className="card-title">
        {mission.title}
      </Heading>
      <p className="card-hook">{mission.hook}</p>
      <MissionMeta mission={mission} />
      {actions && (
        <div className="card-actions">
          <Link to={ideaPath(mission.id)} className="btn btn--primary">
            Ver esta idea<span className="visually-hidden">: {mission.title}</span>
          </Link>
          <SaveToggle mission={mission} />
          <WhatsAppButton mission={mission} />
        </div>
      )}
    </article>
  );
}
