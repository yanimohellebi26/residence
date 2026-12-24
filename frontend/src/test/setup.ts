import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom ne sait pas défiler et l'écrit dans la console à chaque appel.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});
