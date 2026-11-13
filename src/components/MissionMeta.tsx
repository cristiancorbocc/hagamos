import { ENERGY_LABEL, SETTING_LABEL, agesLabel, costLabel, minutesLabel } from '../domain/labels';
import type { Mission } from '../domain/types';

export function MissionMeta({ mission }: { mission: Mission }) {
  return (
    <ul className="meta" aria-label="Datos de la idea">
      {mission.ages && mission.ages.length > 0 && (
        <li className="meta-item meta-item--ages">
          <span className="visually-hidden">Edades: </span>
          {agesLabel(mission.ages)}
        </li>
      )}
      <li className="meta-item">
        <span className="visually-hidden">Duración: </span>
        {minutesLabel(mission.estimatedMinutes)}
      </li>
      <li className="meta-item">
        <span className="visually-hidden">Costo: </span>
        {costLabel(mission)}
      </li>
      <li className="meta-item">
        <span className="visually-hidden">Lugar: </span>
        {SETTING_LABEL[mission.setting]}
      </li>
      <li className="meta-item">
        <span className="visually-hidden">Energía: </span>
        {ENERGY_LABEL[mission.energy]}
      </li>
    </ul>
  );
}

export function DraftBadge({ mission }: { mission: Mission }) {
  if (mission.published && mission.editorialStatus === 'approved') return null;
  return <span className="badge badge--draft">Borrador</span>;
}
