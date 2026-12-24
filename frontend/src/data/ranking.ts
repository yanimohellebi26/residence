import type { ResidenceData } from './types';

export interface Tally {
  id: string;
  organised: number;
  going: number;
  notices: number;
  messages: number;
  photos: number;
  total: number;
}

export type Criterion = 'total' | 'organised' | 'going' | 'messages';

/** Le barème est affiché tel quel à l'écran : le changer ici suffit. */
export const POINTS = { organised: 5, going: 2, notices: 2, photos: 2, messages: 1 };

/** Le classement se calcule sur ce que contient l'application, jamais sur un score enregistré. */
export function tallies(data: ResidenceData): Tally[] {
  return data.residents.map(({ id }) => {
    const mine = (items: { authorId: string }[]) => items.filter((item) => item.authorId === id).length;
    const count = {
      organised: mine(data.events),
      going: data.events.filter((e) => e.participants.going.includes(id)).length,
      notices: mine(data.notices),
      // Lancer une machine n'est pas une participation au forum.
      messages: mine(data.messages.filter((m) => !m.machine)),
      photos: mine(data.photos),
    };
    const total = (Object.keys(POINTS) as (keyof typeof POINTS)[]).reduce((sum, key) => sum + count[key] * POINTS[key], 0);
    return { id, ...count, total };
  });
}

/** Rangs « à la française » : les ex æquo partagent le rang, le suivant est décalé. */
export function ranked(all: Tally[], criterion: Criterion) {
  const sorted = [...all].sort((a, b) => b[criterion] - a[criterion] || b.total - a.total);
  return sorted.map((tally) => ({ ...tally, rank: 1 + sorted.filter((o) => o[criterion] > tally[criterion]).length }));
}
