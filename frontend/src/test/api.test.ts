import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../utils/api';

const API = 'https://projet-de-test.supabase.co/functions/v1/make-server-5f21c036';
const fetchMock = vi.fn();

const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  apiClient.setAccessToken(null);
});

describe('apiClient', () => {
  it('envoie la clé publique sans session, puis le jeton de l\'utilisateur', async () => {
    respond({ events: [] });
    expect(await apiClient.getEvents()).toEqual({ data: { events: [] } });

    apiClient.setAccessToken('jeton-utilisateur');
    respond({ event: { id: '1' } });
    await apiClient.createEvent({ title: 'Soirée', date: '2027-01-10' });

    const [first, second] = fetchMock.mock.calls;
    expect(first[0]).toBe(`${API}/events`);
    expect(first[1].headers.Authorization).toBe('Bearer cle-de-test');
    expect(second[1]).toMatchObject({ method: 'POST', body: '{"title":"Soirée","date":"2027-01-10"}' });
    expect(second[1].headers.Authorization).toBe('Bearer jeton-utilisateur');
  });

  it('remonte le message d\'erreur du serveur', async () => {
    respond({ error: 'Residence code already exists' }, 400);
    expect(await apiClient.createResidence('Les Pins', '1 rue', 'PINS')).toEqual({
      error: 'Residence code already exists',
    });
  });

  it('transforme une panne réseau en message lisible', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    expect((await apiClient.getProfile()).error).toMatch(/^Erreur de connexion/);
  });
});
