import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fetchMock = vi.fn();

// L'état visiteur est lu au chargement du module : chaque test repart d'une page neuve.
async function openApp() {
  vi.resetModules();
  const { default: App } = await import('../App');
  return render(<App />);
}

async function enterAsVisitor() {
  const user = userEvent.setup();
  const page = await openApp();
  await user.click(await screen.findByRole('button', { name: 'Explorer en visiteur' }));
  return { user, page };
}

// Session laissée par un ancien compte : Supabase tente de la rafraîchir de lui-même.
function storeExpiredSession() {
  localStorage.setItem('sb-projet-de-test-auth-token', JSON.stringify({
    access_token: 'ancien-jeton',
    refresh_token: 'ancien-rafraichissement',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) - 3600,
    user: { id: 'u1', email: 'lea@univ-exemple.fr' },
  }));
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const goTo = (user: ReturnType<typeof userEvent.setup>, label: string) =>
  user.click(within(screen.getByRole('navigation')).getByRole('link', { name: new RegExp(`^${label}`) }));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('mode visiteur', () => {
  it('parcourt tous les écrans sans compte et sans appel réseau', async () => {
    const { user } = await enterAsVisitor();

    expect(screen.getByRole('region', { name: 'Mode visiteur' })).toBeTruthy();
    expect(screen.getByText('Prochains événements')).toBeTruthy();

    for (const [room, expected] of [
      ['Forum', 'oui, 5 m, passe à la 21'],
      ['Laverie', 'La 3 s’arrête avant l’essorage'],
      ['Événements', 'Organisé par'],
      ['Annonces', 'La cafetière du salon remarche'],
      ['Photos', 'Partie de samedi'],
      ['Classement', 'Événements organisés'],
      ['Profil', 'Présentation'],
    ]) {
      await goTo(user, room);
      expect(within(screen.getByRole('main')).getAllByText(expected, { exact: false }).length).toBeGreaterThan(0);
      expect(within(screen.getByRole('navigation')).getByRole('link', { name: new RegExp(`^${room}`) }).getAttribute('aria-current')).toBe('page');
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuse les appels à l\'API, lecture comme écriture', async () => {
    await enterAsVisitor();
    const { apiClient } = await import('../utils/api');

    expect(await apiClient.createEvent({ title: 'Test', date: '2027-01-10' })).toEqual({
      error: 'Action indisponible en mode visiteur.',
    });
    expect((await apiClient.getEvents()).error).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('survit à un rechargement de la page', async () => {
    const { page } = await enterAsVisitor();
    page.unmount();

    await openApp();

    expect(await screen.findByRole('region', { name: 'Mode visiteur' })).toBeTruthy();
  });

  it('n\'appelle pas Supabase malgré une ancienne session expirée', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    storeExpiredSession();
    sessionStorage.setItem('residence.visiteur', '1');

    await openApp();
    expect(await screen.findByRole('region', { name: 'Mode visiteur' })).toBeTruthy();
    await wait(700);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('coupe les relances de Supabase déjà en cours à l\'entrée', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    storeExpiredSession();
    vi.resetModules();
    const { getSupabase, closeSupabase } = await import('../utils/supabase/client');
    const { visitorSession } = await import('../utils/visitorSession');

    getSupabase();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    visitorSession.start();
    closeSupabase();
    fetchMock.mockClear();
    await wait(700);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(getSupabase()).toBeNull();
  });

  it('« Quitter » ramène à la connexion, sans bandeau', async () => {
    const { user } = await enterAsVisitor();
    await user.click(screen.getByRole('button', { name: 'Quitter' }));

    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Mode visiteur' })).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('sans comptes ouverts, l\'accueil le dit et ne propose ni connexion ni inscription', async () => {
    vi.stubEnv('VITE_COMPTES_OUVERTS', '');
    const { user } = { user: userEvent.setup() };
    await openApp();

    const visit = await screen.findByRole('button', { name: 'Explorer en visiteur' });
    expect(screen.getByText(/La connexion est fermée : la base de données des comptes est en pause/)).toBeTruthy();
    expect(screen.getAllByRole('button')).toEqual([visit]);
    expect(screen.queryByRole('textbox')).toBeNull();

    await user.click(visit);
    expect(await screen.findByText('Prochains événements')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('les crédits des photos se lisent sans entrer', async () => {
    const user = userEvent.setup();
    await openApp();
    await user.click(await screen.findByRole('link', { name: /Lionel Allorge/ }));
    expect(screen.getByRole('heading', { name: 'Crédits des photos' })).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Retour' }));
    expect(screen.getByRole('button', { name: 'Explorer en visiteur' })).toBeTruthy();
  });

  it('avec comptes ouverts, l\'inscription permet de revenir à la connexion', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ residences: [] })));
    const user = userEvent.setup();
    await openApp();
    await user.click(await screen.findByRole('button', { name: 'Créer un compte' }));

    expect(await screen.findByText('Rejoindre une résidence')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Retour à la connexion' }));
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeTruthy();
  });
});
