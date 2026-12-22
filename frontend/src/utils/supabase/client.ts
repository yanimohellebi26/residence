import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { visitorSession } from '../visitorSession';
import { isSupabaseConfigured, projectId, publicAnonKey } from './info';

let client: SupabaseClient | null = null;

// Supabase relance seul le rafraîchissement d'une ancienne session. Une relance
// déjà en cours au moment d'entrer en mode visiteur est arrêtée ici.
const guardedFetch: typeof fetch = (input, init) =>
  visitorSession.isActive()
    ? Promise.reject(new TypeError('Appel refusé en mode visiteur'))
    : fetch(input, init);

// Le client n'existe que hors mode visiteur, et seulement si une base est configurée.
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured || visitorSession.isActive()) return null;
  client ??= createClient(`https://${projectId}.supabase.co`, publicAnonKey, {
    global: { fetch: guardedFetch },
  });
  return client;
}

export function closeSupabase() {
  void client?.auth.dispose();
  client = null;
}
