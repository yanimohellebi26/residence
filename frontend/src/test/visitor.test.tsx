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
  user.click(within(screen.getByRole('navigation')).getByRole('button', { name: label }));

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
    expect(screen.getByText('Résidence Les Pins')).toBeTruthy();
    expect(screen.getByText('Prochains événements')).toBeTruthy();

    await goTo(user, 'Forum');
    await user.click(screen.getByText('Salon général'));
    expect(screen.getByText('J\'en ai une, je peux te la prêter !')).toBeTruthy();

    await goTo(user, 'Événements');
    await user.click(screen.getByText('Soirée cinéma'));
    expect(screen.getByText('Organisé par Alex Chen')).toBeTruthy();

    await goTo(user, 'Annonces');
    expect(screen.getByText('Nouvelle machine à café au RDC')).toBeTruthy();

    await goTo(user, 'Profil');
    expect(screen.getByText('@julie_dupont')).toBeTruthy();

    await goTo(user, 'Accueil');
    await user.click(screen.getByRole('button', { name: 'Mur de photos' }));
    expect(screen.getByText('Partagez vos plus beaux souvenirs')).toBeTruthy();

    await goTo(user, 'Accueil');
    await user.click(screen.getByRole('button', { name: 'Classements' }));
    expect(screen.getByText('Votre position')).toBeTruthy();

    expect(screen.getByRole('region', { name: 'Mode visiteur' })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuse les appels à l\'API, lecture comme écriture', async () => {
    await enterAsVisitor();
    const { apiClient } = await import('../utils/api');

    expect(await apiClient.createEvent({ title: 'Test' })).toEqual({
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

  it('« Créer un compte » ouvre l\'inscription, qui permet de revenir', async () => {
    const { user } = await enterAsVisitor();
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }));

    expect(await screen.findByText('Rejoindre une résidence')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Retour à la connexion' }));
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeTruthy();
  });

  it('fonctionne sans aucune clé Supabase', async () => {
    vi.stubEnv('VITE_SUPABASE_PROJECT_ID', '');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '');
    const user = userEvent.setup();
    await openApp();

    await user.type(await screen.findByLabelText('Email étudiant'), 'julie@univ-exemple.fr');
    await user.type(screen.getByLabelText('Mot de passe'), 'motdepasse');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText(/aucune base n'est configurée/)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Explorer en visiteur' }));
    expect(screen.getByText('Prochains événements')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
