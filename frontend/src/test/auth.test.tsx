import { render, screen, within } from '@testing-library/react';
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

/** API factice : une petite résidence, dont chaque test peut remplacer des réponses. */
const api = (replies: Record<string, unknown>) => async (url: string) => {
  const path = url.split('make-server-5f21c036')[1];
  const known: Record<string, unknown> = {
    '/profile': { profile: {} },
    '/residence': { residence: { id: 'r1', name: 'Les Tilleuls' }, members: [{ id: 'u1', name: 'Léa' }] },
    '/events': { events: [] },
    '/announcements': { announcements: [] },
    '/photos': { photos: [] },
    ...replies,
  };
  return new Response(JSON.stringify(known[path] ?? { messages: [] }));
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  auth.getSession.mockResolvedValue({ data: { session: null } });
  auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } });
});

describe('session', () => {
  it('ouvre la résidence du compte, lue par l\'API', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockImplementation(api({ '/profile': { profile: { name: 'Léa', residenceId: 'r1' } } }));

    render(<App />);

    expect(await screen.findAllByText('Les Tilleuls')).not.toHaveLength(0);
    expect(within(screen.getByRole('region', { name: 'Compte' })).getByText('Léa')).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Mode visiteur' })).toBeNull();
    expect(screen.queryByText('Soirée jeux')).toBeNull();
  });

  it('publie par l\'API, avec le jeton du compte, puis relit la liste', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockImplementation(api({ '/profile': { profile: { name: 'Léa', residenceId: 'r1' } } }));
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'Forum' }));
    fetchMock.mockImplementation(api({
      '/messages': { message: { id: 'm1' } },
      '/messages/general': { messages: [{ id: 'm1', channel: 'general', content: 'Bonjour à tous', authorId: 'u1', createdAt: new Date().toISOString() }] },
    }));
    await user.type(screen.getByLabelText(/Votre message/), 'Bonjour à tous{Enter}');

    expect(within(await screen.findByRole('list', { name: /Messages/ })).getByText('Bonjour à tous')).toBeTruthy();
    const post = fetchMock.mock.calls.find(([, options]) => options.method === 'POST')!;
    expect(post[0]).toMatch(/\/messages$/);
    expect(JSON.parse(post[1].body)).toEqual({ channel: 'general', content: 'Bonjour à tous' });
    expect(post[1].headers.Authorization).toBe('Bearer jeton');
  });

  it('garde le texte et montre l\'erreur quand l\'API refuse', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockImplementation(api({ '/profile': { profile: { name: 'Léa', residenceId: 'r1' } } }));
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'Forum' }));
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ error: 'Réservé aux membres de la résidence' }), { status: 403 }));
    await user.type(screen.getByLabelText(/Votre message/), 'Bonjour{Enter}');

    expect(await screen.findByText('Réservé aux membres de la résidence')).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>(/Votre message/).value).toBe('Bonjour');
  });

  it('propose de rejoindre une résidence à un compte qui n\'en a pas', async () => {
    auth.getSession.mockResolvedValue({ data: { session: SESSION } });
    fetchMock.mockImplementation(async (url: string) => url.endsWith('/residences')
      ? new Response(JSON.stringify({ residences: [{ id: 'r1', name: 'Les Tilleuls', memberCount: 3 }] }))
      : url.endsWith('/residence/join')
        ? new Response(JSON.stringify({ message: 'ok' }))
        : new Response(JSON.stringify({ error: 'Profil introuvable' }), { status: 404 }));
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: 'Demander à rejoindre Les Tilleuls' }));
    expect(await screen.findByText(/Demande envoyée à Les Tilleuls/)).toBeTruthy();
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
    await user.click(screen.getByRole('button', { name: 'Quitter' }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeTruthy();
  });
});
