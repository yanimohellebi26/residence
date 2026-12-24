// Modèle commun au mode visiteur et aux comptes : les écrans ne savent pas d'où viennent les données.

export interface Resident {
  id: string;
  name: string;
  /** Texte libre côté serveur (« 3 », « Étage 3 »…) : voir floorNumber dans utils/floors.ts. */
  floor?: string;
  room?: string;
  bio?: string;
  interests?: string[];
  isModerator?: boolean;
}

export type Answer = 'going' | 'maybe';

export interface ResidenceEvent {
  id: string;
  title: string;
  description?: string;
  /** Jour local, au format AAAA-MM-JJ. */
  date: string;
  /** Heure locale, au format HH:MM. */
  time?: string;
  location?: string;
  category?: string;
  /** Affiche ou photo de la bibliothèque (data/photos.json). */
  image?: string;
  authorId: string;
  participants: Record<Answer, string[]>;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  category?: string;
  image?: string;
  authorId: string;
  createdAt: string;
  likes: number;
  liked: boolean;
}

export type MachineStatus = 'busy' | 'free' | 'out';

export interface Message {
  id: string;
  channel: string;
  content: string;
  /** Message de la laverie qui change l'état d'une machine (voir data/laundry.ts). */
  machine?: string;
  status?: MachineStatus;
  /** Fin prévue du programme. */
  until?: string;
  authorId: string;
  createdAt: string;
}

export interface Photo {
  id: string;
  /** Nom d'une image de data/photos.json. */
  image: string;
  caption?: string;
  authorId: string;
  createdAt: string;
}

/** Une personne inscrite qui attend qu'un modérateur l'accepte. */
export interface KeyRequest {
  userId: string;
  name: string;
  requestedAt: string;
}

export interface ResidenceData {
  name: string;
  me: string;
  residents: Resident[];
  events: ResidenceEvent[];
  notices: Notice[];
  messages: Message[];
  photos: Photo[];
  requests: KeyRequest[];
}

export type NewEvent = Pick<ResidenceEvent, 'title' | 'date'> &
  Partial<Pick<ResidenceEvent, 'description' | 'time' | 'location' | 'category'>>;
export type NewNotice = Pick<Notice, 'title' | 'content' | 'category'>;
export type NewMessage = Pick<Message, 'channel' | 'content'> & Partial<Pick<Message, 'machine' | 'status' | 'until'>>;
export type NewPhoto = Pick<Photo, 'image' | 'caption'>;
export type ProfileUpdate = Pick<Resident, 'name' | 'floor' | 'room' | 'bio' | 'interests'>;

/** Résultat d'une action : une erreur lisible, ou les tranches de données qui ont changé. */
export type Outcome = { error: string } | { patch: Partial<ResidenceData>; id?: string };

export interface Store {
  load(): Promise<{ error: string } | { data: ResidenceData }>;
  createEvent(event: NewEvent): Promise<Outcome>;
  answerEvent(id: string, answer: Answer | null): Promise<Outcome>;
  createNotice(notice: NewNotice): Promise<Outcome>;
  likeNotice(id: string, liked: boolean): Promise<Outcome>;
  sendMessage(message: NewMessage): Promise<Outcome>;
  addPhoto(photo: NewPhoto): Promise<Outcome>;
  updateProfile(profile: ProfileUpdate): Promise<Outcome>;
  acceptRequest(userId: string): Promise<Outcome>;
}
