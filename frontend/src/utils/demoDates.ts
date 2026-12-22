// Les données de démonstration sont datées par rapport à aujourd'hui,
// pour que « prochains événements » le reste d'un mois à l'autre.
export function demoDay(offset: number): Date {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() + offset);
  return day;
}

// Mois relatif au mois en cours, par exemple « Novembre 2026 ».
export function demoMonth(offset: number): string {
  const today = new Date();
  const month = new Date(today.getFullYear(), today.getMonth() + offset, 1)
    .toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return month.charAt(0).toUpperCase() + month.slice(1);
}

export function formatDay(day: Date): string {
  return day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}
