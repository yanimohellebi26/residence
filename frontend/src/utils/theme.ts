// Sombre par défaut ; le choix de la personne est gardé d'une visite à l'autre.
export type Theme = 'clair' | 'sombre';
const KEY = 'residence.theme';
const listeners = new Set<() => void>();

const current = (): Theme => (document.documentElement.dataset.theme === 'clair' ? 'clair' : 'sombre');

export const nextTheme = (): Theme => (current() === 'clair' ? 'sombre' : 'clair');

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'clair' ? '#ffffff' : '#19212c');
  listeners.forEach((listener) => listener());
}

export function setTheme(theme: Theme) {
  apply(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Stockage bloqué : le choix vaut pour cette page.
  }
}

export function restoreTheme() {
  try {
    if (localStorage.getItem(KEY) === 'clair') apply('clair');
  } catch {
    // Voir setTheme.
  }
}
