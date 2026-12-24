import { accountsOpen, projectId, publicAnonKey } from './supabase/info';
import { visitorSession } from './visitorSession';
import type { Answer, NewEvent, NewMessage, NewNotice, NewPhoto, ProfileUpdate } from '../data/types';

export type SignupData = ProfileUpdate & { residenceId?: string };

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-5f21c036`;

export const BACKEND_UNAVAILABLE =
  'La connexion est fermée : la base de données des comptes est en pause.';

// Les réponses sont relues et mises en forme dans data/apiStore.ts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

interface ApiResponse<T = Json> {
  data?: T;
  error?: string;
}

class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private async request<T = Json>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    // Un visiteur ne lit ni n'écrit jamais dans la vraie base.
    if (visitorSession.isActive()) {
      return { error: 'Action indisponible en mode visiteur.' };
    }
    if (!accountsOpen) {
      return { error: BACKEND_UNAVAILABLE };
    }

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      };

      if (this.accessToken) {
        headers['Authorization'] = `Bearer ${this.accessToken}`;
      } else {
        headers['Authorization'] = `Bearer ${publicAnonKey}`;
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(`API Error (${response.status}):`, data);
        return { error: data.error || 'Une erreur est survenue' };
      }

      return { data };
    } catch (error) {
      console.error('Network error:', error);
      return { error: 'Erreur de connexion. Vérifiez votre connexion internet.' };
    }
  }

  // Authentication
  async signup(email: string, password: string, userData: SignupData) {
    return this.request('/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, userData }),
    });
  }

  // Profile
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(updates: ProfileUpdate) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Residences
  async createResidence(name: string, address: string, code: string) {
    return this.request('/residence', {
      method: 'POST',
      body: JSON.stringify({ name, address, code }),
    });
  }

  async getResidences() {
    return this.request('/residences');
  }

  async joinResidence(residenceId: string) {
    return this.request('/residence/join', {
      method: 'POST',
      body: JSON.stringify({ residenceId }),
    });
  }

  /** Ma résidence, avec la liste de ses membres. */
  async getResidence() {
    return this.request('/residence');
  }

  async getRequests() {
    return this.request('/residence/requests');
  }

  async acceptRequest(userId: string) {
    return this.request(`/residence/requests/${encodeURIComponent(userId)}/accept`, { method: 'POST' });
  }

  // Events
  async createEvent(eventData: NewEvent) {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async getEvents() {
    return this.request('/events');
  }

  async answerEvent(id: string, answer: Answer | null) {
    return this.request(`/events/${encodeURIComponent(id)}/answer`, {
      method: 'PUT',
      body: JSON.stringify({ answer }),
    });
  }

  // Announcements
  async createAnnouncement(announcementData: NewNotice) {
    return this.request('/announcements', {
      method: 'POST',
      body: JSON.stringify(announcementData),
    });
  }

  async getAnnouncements() {
    return this.request('/announcements');
  }

  async likeAnnouncement(id: string, liked: boolean) {
    return this.request(`/announcements/${encodeURIComponent(id)}/like`, {
      method: 'PUT',
      body: JSON.stringify({ liked }),
    });
  }

  // Photos
  async addPhoto(photo: NewPhoto) {
    return this.request('/photos', {
      method: 'POST',
      body: JSON.stringify(photo),
    });
  }

  async getPhotos() {
    return this.request('/photos');
  }

  // Messages
  async sendMessage(messageData: NewMessage) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getMessages(channel: string) {
    return this.request(`/messages/${encodeURIComponent(channel)}`);
  }

  // Health check
  async health() {
    return this.request('/health');
  }
}

export const apiClient = new ApiClient();
