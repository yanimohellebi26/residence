import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const SESSION = { access_token: 'jeton', user: { id: 'u1', email: 'lea@univ-exemple.fr' } };

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  dispose: vi.fn(),
}));
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth }) }));

const fetchMock = vi.fn();

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
});

describe('session', () => {
  it('lit le profil dans la réponse { profile } de l\'API', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ profile: { name: 'Léa', residenceId: '1' } })));

    render(<App />);

    expect(await screen.findByText('Résidence Les Pins')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Mode visiteur' })).toBeNull();
  });

  it('ouvre l\'application même si le profil n\'existe pas encore', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'Profile not found' }), { status: 404 }));

    render(<App />);

    expect(await screen.findByText('Prochains événements')).toBeTruthy();
    expect(screen.getByText('Bienvenue !')).toBeTruthy();
  });

  it('affiche l\'erreur de connexion renvoyée par Supabase', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { message: 'Invalid login credentials' } });
    const user = userEvent.setup();
    render(<App />);

    await user.type(await screen.findByLabelText('Email étudiant'), 'lea@univ-exemple.fr');
    await user.type(screen.getByLabelText('Mot de passe'), 'mauvais');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByText('Invalid login credentials')).toBeTruthy();
  });

  it('revient à la connexion après une déconnexion', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ profile: {} })));
    auth.signOut.mockResolvedValue({ error: null });
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Se déconnecter' }));

    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeTruthy();
    expect(auth.signOut).toHaveBeenCalledOnce();
  });

  it('hors ligne, supprime la session de l\'appareil : le compte ne se rouvre pas après une visite', async () => {
    let stored: typeof SESSION | null = SESSION;
    auth.getSession.mockImplementation(async () => ({ data: { session: stored } }));
    // Comme auth-js : sans réseau, seule la déconnexion locale supprime la session.
    auth.signOut.mockImplementation(async (options?: { scope: string }) => {
      if (options?.scope === 'local') stored = null;
      return { error: { message: 'Failed to fetch' } };
    });
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ profile: {} })));
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Se déconnecter' }));
    await user.click(await screen.findByRole('button', { name: 'Explorer en visiteur' }));
    expect(auth.dispose).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.getByText('Rejoindre une résidence')).toBeTruthy();
  });
});
