import type { Resident } from '../data/types';

/** Le serveur accepte un étage en texte libre : on en lit le premier chiffre. */
export function floorNumber(floor?: string): number | null {
  const digit = floor?.match(/\d/)?.[0];
  return digit === undefined ? null : Number(digit);
}

export function floorLabel(floor?: string): string {
  const n = floorNumber(floor);
  if (n === null) return floor ?? '';
  if (n === 0) return 'rez-de-chaussée';
  return n === 1 ? '1er étage' : `${n}e étage`;
}

/** « Chambre 34, 3e étage », ou ce qui est connu. */
export function address(resident: Pick<Resident, 'room' | 'floor'>): string {
  const room = resident.room && (/^\d/.test(resident.room) ? `Chambre ${resident.room}` : resident.room);
  return [room, floorLabel(resident.floor)].filter(Boolean).join(', ');
}
