import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, type Store } from '../supabase/functions/server/app';

let base: Map<string, any>;
let app: ReturnType<typeof createApp>;

/** Chaque jeton vaut l'identifiant de la personne ; « inconnu » n'est à personne. */
const appel = async (methode: string, chemin: string, qui?: string, corps?: unknown) => {
  const r = await app.request(`/api${chemin}`, {
    method: methode,
    headers: { 'Content-Type': 'application/json', ...(qui && { Authorization: `Bearer ${qui}` }) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  return { statut: r.status, corps: await r.json() };
};

beforeEach(async () => {
  base = new Map();
  const store: Store = {
    get: async (k) => base.get(k),
    set: async (k, v) => void base.set(k, v),
    del: async (k) => void base.delete(k),
    getByPrefix: async (p) => [...base].filter(([k]) => k.startsWith(p)).map(([, v]) => v),
  };
  app = createApp({
    prefix: '/api',
    store,
    auth: {
      signUp: async (email) => ({ userId: email.split('@')[0] }),
      getUser: async (t) => (t === 'inconnu' ? null : { id: t }),
    },
  });
  await appel('POST', '/residence', 'lea', { name: 'Les Pins', address: '1 rue du Test', code: 'PINS-SECRET' });
  await appel('POST', '/events', 'lea', { title: 'Repas', date: '2027-01-10' });
});

describe('accès sans être membre', () => {
  const lectures = ['/profile', '/events', '/announcements', '/messages/general', '/photos', '/residence', '/residence/requests'];

  it.each(lectures)('%s est fermé sans compte ou avec un faux jeton', async (chemin) => {
    expect((await appel('GET', chemin)).statut).toBe(401);
    expect((await appel('GET', chemin, 'inconnu')).statut).toBe(401);
  });

  it.each(lectures.slice(1))('%s est fermé à une personne extérieure à la résidence', async (chemin) => {
    expect((await appel('GET', chemin, 'max')).statut).toBe(403);
  });

  it('la liste publique donne le nom des résidences, ni le code ni l\'adresse', async () => {
    const { statut, corps } = await appel('GET', '/residences');
    expect(statut).toBe(200);
    expect(corps.residences).toEqual([{ id: expect.any(String), name: 'Les Pins', memberCount: 1 }]);
    expect(JSON.stringify(corps)).not.toMatch(/SECRET|rue du Test/);
  });
});

describe('rôle de modérateur', () => {
  const triche = { name: 'Max', isModerator: true, residenceId: '', moderators: ['max'] };

  it('ne s\'obtient ni à l\'inscription ni en modifiant son profil', async () => {
    const id = [...base.keys()].find((k) => k.startsWith('residence:'))!.slice('residence:'.length);
    await appel('POST', '/signup', undefined, { email: 'max@test.example', password: 'motdepasse', userData: { ...triche, residenceId: id } });
    await appel('PUT', '/profile', 'max', { ...triche, residenceId: id });

    expect(base.get('user:max')).toMatchObject({ name: 'Max' });
    expect(base.get('user:max')).not.toHaveProperty('isModerator');
    expect(base.get('user:max')).not.toHaveProperty('residenceId');
    expect((await appel('GET', '/profile', 'max')).corps.profile.isModerator).toBe(false);
    expect((await appel('GET', '/events', 'max')).statut).toBe(403);
  });

  it('permet d\'accepter une demande, ce qu\'un simple membre ne peut pas faire', async () => {
    const id = (await appel('GET', '/residences')).corps.residences[0].id;
    await appel('POST', '/residence/join', 'max', { residenceId: id });
    await appel('POST', '/residence/join', 'zoe', { residenceId: id });
    expect((await appel('POST', '/residence/requests/max/accept', 'max')).statut).toBe(403);
    expect((await appel('POST', '/residence/requests/max/accept', 'lea')).statut).toBe(200);
    expect((await appel('GET', '/events', 'max')).corps.events).toHaveLength(1);
    expect((await appel('POST', '/residence/requests/zoe/accept', 'max')).statut).toBe(403);
  });
});

describe('contenus', () => {
  it('une résidence ne voit pas les contenus d\'une autre', async () => {
    await appel('POST', '/residence', 'noa', { name: 'Les Chênes', address: '2 rue du Test', code: 'CHENES' });
    expect((await appel('GET', '/events', 'noa')).corps.events).toEqual([]);
  });

  it('l\'auteur vient du jeton, les champs inconnus sont ignorés et les textes bornés', async () => {
    const { corps } = await appel('POST', '/announcements', 'lea', { title: 'a'.repeat(500), content: 'Bonjour', authorId: 'max', likes: 999, admin: true });
    expect(corps.announcement).toMatchObject({ authorId: 'lea', likes: 0 });
    expect(corps.announcement.title).toHaveLength(120);
    expect(corps.announcement).not.toHaveProperty('admin');
  });

  it('garde l\'état d\'une machine envoyé avec un message de la laverie', async () => {
    const until = '2027-01-10T18:00:00.000Z';
    await appel('POST', '/messages', 'lea', { channel: 'laverie', content: 'Lave-linge 1 lancé', machine: '1', status: 'busy', until });
    expect((await appel('GET', '/messages/laverie', 'lea')).corps.messages[0]).toMatchObject({ machine: '1', status: 'busy', until });
  });

  it('refuse un corps illisible ou incomplet', async () => {
    expect((await appel('POST', '/messages', 'lea', { channel: 'general' })).statut).toBe(400);
    const r = await app.request('/api/messages', { method: 'POST', headers: { Authorization: 'Bearer lea' }, body: '{' });
    expect(r.status).toBe(400);
  });

  it('la liste des membres ne donne ni email ni code d\'accès', async () => {
    base.set('user:lea', { ...base.get('user:lea'), name: 'Léa', room: '12', email: 'lea@test.example' });
    const { corps } = await appel('GET', '/residence', 'lea');
    expect(corps.members).toEqual([{ id: 'lea', name: 'Léa', room: '12', isModerator: true }]);
    expect(JSON.stringify(corps)).not.toMatch(/example|SECRET|rue du Test/);
  });

  it('un champ facultatif du profil s\'efface, pas le nom', async () => {
    await appel('PUT', '/profile', 'lea', { name: 'Léa', bio: 'Bonjour' });
    const { corps } = await appel('PUT', '/profile', 'lea', { name: '', bio: '' });
    expect(corps.profile.name).toBe('Léa');
    expect(corps.profile).not.toHaveProperty('bio');
  });
});

describe('réponses et « j\'aime »', () => {
  const evenement = async () => (await appel('GET', '/events', 'lea')).corps.events[0];

  it('une personne a une seule réponse, modifiable et annulable', async () => {
    const { id, participants } = await evenement();
    expect(participants).toEqual({ going: [], maybe: [] });
    await appel('PUT', `/events/${id}/answer`, 'lea', { answer: 'going' });
    expect((await evenement()).participants).toEqual({ going: ['lea'], maybe: [] });
    await appel('PUT', `/events/${id}/answer`, 'lea', { answer: 'maybe', userId: 'max' });
    expect((await evenement()).participants).toEqual({ going: [], maybe: ['lea'] });
    await appel('PUT', `/events/${id}/answer`, 'lea', { answer: null });
    expect((await evenement()).participants).toEqual({ going: [], maybe: [] });
  });

  it('aimer deux fois ne compte qu\'une fois', async () => {
    const { id } = (await appel('POST', '/announcements', 'lea', { title: 'Vélo', content: 'À vendre' })).corps.announcement;
    await appel('PUT', `/announcements/${id}/like`, 'lea', { liked: true });
    await appel('PUT', `/announcements/${id}/like`, 'lea', { liked: true });
    expect((await appel('GET', '/announcements', 'lea')).corps.announcements[0]).toMatchObject({ likes: 1, liked: true });
  });

  it('refuse une réponse inconnue, un contenu absent ou d\'une autre résidence', async () => {
    const { id } = await evenement();
    await appel('POST', '/residence', 'noa', { name: 'Les Chênes', address: '2 rue du Test', code: 'CHENES' });
    expect((await appel('PUT', `/events/${id}/answer`, 'lea', { answer: 'peut-être' })).statut).toBe(400);
    expect((await appel('PUT', '/events/absent/answer', 'lea', { answer: 'going' })).statut).toBe(404);
    expect((await appel('PUT', `/events/${id}/answer`, 'noa', { answer: 'going' })).statut).toBe(404);
    expect((await appel('PUT', `/events/${id}/answer`, 'max', { answer: 'going' })).statut).toBe(403);
    expect((await appel('PUT', `/events/${id}/answer`, undefined, { answer: 'going' })).statut).toBe(401);
  });
});
