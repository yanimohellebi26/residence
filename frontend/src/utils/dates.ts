// Les données de démonstration sont datées par rapport à aujourd'hui,
// pour que « prochains événements » le reste d'un mois à l'autre.
export function demoDay(offset: number): Date {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() + offset);
  return day;
}

const two = (n: number) => String(n).padStart(2, '0');

/** Jour local au format AAAA-MM-JJ (toISOString donnerait le jour UTC). */
export const dayKey = (day: Date) => `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;

export const today = () => dayKey(new Date());

/** Lit AAAA-MM-JJ comme un jour local ; une date illisible donne null. */
export function parseDay(key: string): Date | null {
  const [y, m, d] = key.slice(0, 10).split('-').map(Number);
  const day = new Date(y, m - 1, d);
  return Number.isNaN(day.getTime()) ? null : day;
}

export function formatDay(day: Date): string {
  const text = day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  return text.replace(/^1 /, '1er ');
}

export const weekday = (day: Date, style: 'long' | 'short' = 'long') =>
  day.toLocaleDateString('fr-FR', { weekday: style }).replace('.', '');

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** « Aujourd'hui », « Demain », « Samedi 27 décembre »… */
export function dayLabel(key: string): string {
  const day = parseDay(key);
  if (!day) return key;
  const gap = Math.round((day.getTime() - demoDay(0).getTime()) / 86_400_000);
  if (gap === 0) return 'Aujourd’hui';
  if (gap === 1) return 'Demain';
  if (gap === -1) return 'Hier';
  return capital(`${weekday(day)} ${formatDay(day)}`);
}

/** 20:00 → « 20 h », 19:30 → « 19 h 30 ». */
export function hour(time?: string): string {
  const [h, m] = (time ?? '').split(':');
  if (!h || !m) return time ?? '';
  return `${Number(h)}\u00a0h${m === '00' ? '' : `\u00a0${m}`}`;
}

/** Heure d'un instant, « 17 h 40 ». */
export const clock = (date: Date) => hour(date.toTimeString().slice(0, 5));

export const when = (event: { date: string; time?: string }) =>
  event.time ? `${dayLabel(event.date)} à ${hour(event.time)}` : dayLabel(event.date);

/** Ancienneté d'un message ou d'une annonce. */
export function since(iso: string): string {
  const date = new Date(iso);
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
  if (Number.isNaN(minutes)) return '';
  if (minutes < 1) return 'à l’instant';
  if (minutes < 60) return `il\u00a0y\u00a0a\u00a0${minutes}\u00a0min`;
  if (minutes < 24 * 60) return `il\u00a0y\u00a0a\u00a0${Math.round(minutes / 60)}\u00a0h`;
  return `le ${formatDay(date).replace(' ', '\u00a0')}`;
}

/** Événements d'aujourd'hui et des jours suivants, dans l'ordre. */
export function upcoming<T extends { date: string; time?: string }>(events: T[]): T[] {
  const key = (e: T) => `${e.date} ${e.time ?? ''}`;
  return events.filter((e) => e.date >= today()).sort((a, b) => key(a).localeCompare(key(b)));
}
