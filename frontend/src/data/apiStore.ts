import { apiClient } from '../utils/api';
import { CHANNELS } from './channels';
import type { Message, Notice, Outcome, Photo, ResidenceData, ResidenceEvent, Store } from './types';

// Magasin des comptes : les mêmes actions, envoyées à l'API. Après une écriture,
// on relit la tranche modifiée au lieu de deviner ce que le serveur a gardé.

type Response = Awaited<ReturnType<typeof apiClient.health>>;
type Slice = () => Promise<{ error: string } | { patch: Partial<ResidenceData> }>;

const newestFirst = <T extends { createdAt: string }>(items: T[]) =>
  [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function createApiStore(userId: string): Store {
  const slice = (read: () => Promise<Response>, toPatch: (data: Response['data']) => Partial<ResidenceData>): Slice =>
    async () => {
      const { data, error } = await read();
      return error ? { error } : { patch: toPatch(data) };
    };

  const residence = slice(() => apiClient.getResidence(), (data) => ({
    name: data.residence.name,
    residents: data.members.map((m: { name?: string }) => ({ ...m, name: m.name || 'Sans nom' })),
  }));
  const events = slice(() => apiClient.getEvents(), (data) => ({ events: data.events as ResidenceEvent[] }));
  const notices = slice(() => apiClient.getAnnouncements(), (data) => ({ notices: newestFirst(data.announcements as Notice[]) }));
  const photos = slice(() => apiClient.getPhotos(), (data) => ({ photos: newestFirst(data.photos as Photo[]) }));
  const requests = slice(() => apiClient.getRequests(), (data) => ({ requests: data.requests }));

  const messages: Slice = async () => {
    const all = await Promise.all(CHANNELS.map(({ id }) => apiClient.getMessages(id)));
    const failed = all.find((r) => r.error);
    if (failed?.error) return { error: failed.error };
    const list = all.flatMap((r) => r.data.messages as Message[]);
    return { patch: { messages: newestFirst(list).reverse() } };
  };

  /** Écrit, puis relit les tranches touchées. */
  const send = async (write: Promise<Response>, slices: Slice[], idOf?: (data: Response['data']) => string): Promise<Outcome> => {
    const { data, error } = await write;
    if (error) return { error };
    const read = await Promise.all(slices.map((load) => load()));
    const patch: Partial<ResidenceData> = {};
    for (const result of read) {
      if ('error' in result) return result;
      Object.assign(patch, result.patch);
    }
    return { patch, id: idOf?.(data) };
  };

  return {
    async load() {
      const read = await Promise.all([residence(), events(), notices(), messages(), photos()]);
      const data: ResidenceData = { name: '', me: userId, residents: [], events: [], notices: [], messages: [], photos: [], requests: [] };
      for (const result of read) {
        if ('error' in result) return result;
        Object.assign(data, result.patch);
      }
      if (data.residents.find((r) => r.id === userId)?.isModerator) {
        const pending = await requests();
        if ('patch' in pending) Object.assign(data, pending.patch);
      }
      return { data };
    },
    // Qui propose un événement y vient, comme en mode visiteur.
    createEvent: (event) => send(apiClient.createEvent(event).then(async (created) => {
      if (!created.error) await apiClient.answerEvent(created.data.event.id, 'going');
      return created;
    }), [events], (data) => data.event.id),
    answerEvent: (id, answer) => send(apiClient.answerEvent(id, answer), [events]),
    createNotice: (notice) => send(apiClient.createAnnouncement(notice), [notices], (data) => data.announcement.id),
    likeNotice: (id, liked) => send(apiClient.likeAnnouncement(id, liked), [notices]),
    sendMessage: (message) => send(apiClient.sendMessage(message), [messages], (data) => data.message.id),
    addPhoto: (photo) => send(apiClient.addPhoto(photo), [photos], (data) => data.photo.id),
    updateProfile: (profile) => send(apiClient.updateProfile(profile), [residence]),
    acceptRequest: (id) => send(apiClient.acceptRequest(id), [residence, requests]),
  };
}
