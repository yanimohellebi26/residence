import { DEMO_NEWCOMERS, demoResidence } from './demo';
import type { Outcome, ResidenceData, Store } from './types';

// Magasin du mode visiteur : tout se passe dans cet onglet, rien ne part sur le réseau.
export const DEMO_KEY = 'residence.demo';
const MAX_AGE = 2 * 24 * 60 * 60 * 1000;

function read(): ResidenceData | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DEMO_KEY) ?? 'null');
    // Un onglet rouvert plusieurs jours après montrerait des dates périmées : on repart à neuf.
    return saved && Date.now() - saved.startedAt < MAX_AGE ? saved.data : null;
  } catch {
    return null;
  }
}

function write(data: ResidenceData, startedAt: number) {
  try {
    sessionStorage.setItem(DEMO_KEY, JSON.stringify({ startedAt, data }));
  } catch {
    // Stockage bloqué ou plein : la démonstration continue en mémoire.
  }
}

export function clearDemo() {
  try {
    sessionStorage.removeItem(DEMO_KEY);
  } catch {
    // Voir write.
  }
}

export function createVisitorStore(): Store {
  const startedAt = Date.now();
  let data = read() ?? demoResidence();

  const save = (patch: Partial<ResidenceData>, id?: string): Promise<Outcome> => {
    data = { ...data, ...patch };
    write(data, startedAt);
    return Promise.resolve({ patch, id });
  };
  const stamp = () => ({ id: crypto.randomUUID(), authorId: data.me, createdAt: new Date().toISOString() });

  return {
    load: () => Promise.resolve({ data }),

    createEvent(event) {
      const created = { ...event, ...stamp(), participants: { going: [data.me], maybe: [] } };
      return save({ events: [...data.events, created] }, created.id);
    },

    answerEvent(id, answer) {
      return save({
        events: data.events.map((event) => {
          if (event.id !== id) return event;
          const participants = {
            going: event.participants.going.filter((who) => who !== data.me),
            maybe: event.participants.maybe.filter((who) => who !== data.me),
          };
          if (answer) participants[answer].push(data.me);
          return { ...event, participants };
        }),
      });
    },

    createNotice(notice) {
      const created = { ...notice, ...stamp(), likes: 0, liked: false };
      return save({ notices: [created, ...data.notices] }, created.id);
    },

    likeNotice(id, liked) {
      return save({
        notices: data.notices.map((notice) =>
          notice.id === id && notice.liked !== liked
            ? { ...notice, liked, likes: notice.likes + (liked ? 1 : -1) }
            : notice),
      });
    },

    sendMessage(message) {
      const created = { ...message, ...stamp() };
      return save({ messages: [...data.messages, created] }, created.id);
    },

    addPhoto(photo) {
      const created = { ...photo, ...stamp() };
      return save({ photos: [created, ...data.photos] }, created.id);
    },

    updateProfile(profile) {
      return save({ residents: data.residents.map((r) => (r.id === data.me ? { ...r, ...profile } : r)) });
    },

    acceptRequest(userId) {
      const newcomer = DEMO_NEWCOMERS.find((r) => r.id === userId);
      return save({
        residents: newcomer ? [...data.residents, newcomer] : data.residents,
        requests: data.requests.filter((r) => r.userId !== userId),
      });
    },
  };
}
