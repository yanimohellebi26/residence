import type { Resident } from '../data/types';

/** Initiales : les résidents sont inventés, aucun visage ne leur est prêté. */
export function Avatar({ resident, size = 'medium' }: { resident: Resident; size?: 'small' | 'medium' | 'large' }) {
  const [first = '', last = ''] = resident.name.split(/\s+/);
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{(first.charAt(0) + last.charAt(0)).toUpperCase() || '?'}</span>;
}

const firstName = (resident: Resident) => resident.name.split(' ')[0];

/** « Marie, Lucie, Thomas et 3 autres ». La personne qui lit est nommée « vous », en premier. */
export function names(residents: Resident[], me: string, max = 3): string {
  const sorted = [...residents].sort((a, b) => Number(b.id === me) - Number(a.id === me));
  const shown = sorted.length > max + 1 ? sorted.slice(0, max) : sorted;
  const list = shown.map((r, i) => (r.id === me ? (i === 0 ? 'Vous' : 'vous') : firstName(r)));
  const rest = sorted.length - shown.length;
  if (rest) return `${list.join(', ')} et ${rest} autres`;
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} et ${list.at(-1)}` : list[0] ?? '';
}
