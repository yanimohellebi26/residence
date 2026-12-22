// Les données de démonstration sont datées par rapport à aujourd'hui,
// pour que « prochains événements » le reste d'un mois à l'autre.
export function demoDay(offset: number): Date {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() + offset);
  return day;
}

export function formatDay(day: Date): string {
  return day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}
