import { isSupabaseConfigured, projectId, publicAnonKey } from './supabase/info';
import { visitorSession } from './visitorSession';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-5f21c036`;

export const BACKEND_UNAVAILABLE =
  'Les comptes ne sont pas disponibles ici : aucune base n\'est configurée. Le mode visiteur, lui, fonctionne.';

interface ApiResponse<T = any> {
  data?: T;
  error?: string;
}

class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private async request<T = any>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    // Un visiteur ne lit ni n'écrit jamais dans la vraie base.
    if (visitorSession.isActive()) {
      return { error: 'Action indisponible en mode visiteur.' };
    }
    if (!isSupabaseConfigured) {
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
  async signup(email: string, password: string, userData: any) {
    return this.request('/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, userData }),
    });
  }

  // Profile
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(updates: any) {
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

  // Events
  async createEvent(eventData: any) {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData),
    });
  }

  async getEvents() {
    return this.request('/events');
  }

  // Announcements
  async createAnnouncement(announcementData: any) {
    return this.request('/announcements', {
      method: 'POST',
      body: JSON.stringify(announcementData),
    });
  }

  async getAnnouncements() {
    return this.request('/announcements');
  }

  // Messages
  async sendMessage(messageData: any) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getMessages(channel: string) {
    return this.request(`/messages/${channel}`);
  }

  // Health check
  async health() {
    return this.request('/health');
  }
}

export const apiClient = new ApiClient();