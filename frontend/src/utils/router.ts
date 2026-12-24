import { useSyncExternalStore, type MouseEvent } from 'react';

// Navigation par l'historique du navigateur : chaque écran a son adresse et le bouton « retour » marche.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('popstate', notify);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('popstate', notify);
  };
}

/** Faux au tout premier affichage : le focus reste alors où le navigateur l'a mis. */
export const visit = { moved: false };

export const usePath = () => useSyncExternalStore(subscribe, () => window.location.pathname);

export function navigate(path: string, { replace = false } = {}) {
  if (path === window.location.pathname) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
  notify();
}

/** Propriétés d'un lien interne : clic simple géré ici, « ouvrir dans un onglet » laissé au navigateur. */
export function linkTo(path: string) {
  return {
    href: path,
    onClick(event: MouseEvent<HTMLAnchorElement>) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(path);
    },
  };
}
