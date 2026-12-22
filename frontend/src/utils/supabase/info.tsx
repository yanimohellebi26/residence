// Configuration Supabase lue dans l'environnement (voir .env.example).
// Sans ces deux variables, l'application reste utilisable en mode visiteur.
export const projectId: string = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? '';
export const publicAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(projectId && publicAnonKey);
