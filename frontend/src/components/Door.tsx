import type { Resident } from '../data/types';
import { floorNumber } from '../utils/floors';

/** La porte d'un voisin remplace la photo de profil : couleur de l'étage, numéro de chambre. */
export function Door({ resident, size = 'medium' }: { resident: Resident; size?: 'small' | 'medium' | 'large' }) {
  const floor = floorNumber(resident.floor);
  const number = resident.room?.match(/\d+\w?/)?.[0] ?? '';
  return (
    <span className={`door door-${size}`} data-floor={floor ?? 'x'} aria-hidden="true">
      <span className="door-number">{number || '?'}</span>
    </span>
  );
}

/** Rangée de portes, avec les noms dits aux lecteurs d'écran. */
export function Doors({ residents, max = 8 }: { residents: Resident[]; max?: number }) {
  const extra = residents.length - max;
  return (
    <span className="doors">
      {residents.slice(0, max).map((r) => <Door key={r.id} resident={r} size="small" />)}
      {extra > 0 && <span className="doors-extra" aria-hidden="true">et {extra} de plus</span>}
      <span className="sr-only">{residents.map((r) => r.name).join(', ')}</span>
    </span>
  );
}
