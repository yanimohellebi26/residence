// Configuration Supabase lue dans l'environnement (voir .env.example).
export const projectId: string = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? '';
export const publicAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

// Les comptes s'ouvrent explicitement : des clés seules ne suffisent pas, car elles peuvent
// désigner un projet en pause. Fermés, l'application reste utilisable en mode visiteur.
export const accountsOpen = Boolean(import.meta.env.VITE_COMPTES_OUVERTS === '1' && projectId && publicAnonKey);
