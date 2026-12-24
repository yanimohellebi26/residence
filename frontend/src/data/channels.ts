export const CHANNELS = [
  { id: 'general', name: 'Toute la résidence' },
  { id: 'etage-1', name: '1er étage' },
  { id: 'etage-2', name: '2e étage' },
  { id: 'etage-3', name: '3e étage' },
  { id: 'laverie', name: 'Laverie' },
] as const;

export const LAUNDRY = 'laverie';

export const MACHINES = [
  { id: '1', name: 'Lave-linge 1' },
  { id: '2', name: 'Lave-linge 2' },
  { id: '3', name: 'Lave-linge 3' },
  { id: 'S', name: 'Sèche-linge' },
] as const;

export const EVENT_CATEGORIES = ['Jeux', 'Cinéma', 'Cuisine', 'Sport', 'Entraide', 'Autre'];
export const NOTICE_CATEGORIES = ['Info', 'Vente', 'Prêt', 'Logement', 'Coup de main'];
/** Réservée aux modérateurs dans l'interface : affichée en tête de l'accueil. */
export const IMPORTANT = 'Important';
