// Les salons du forum sont les étages que dessert l'ascenseur, du plus haut au sous-sol.
export const CHANNELS = [
  { id: 'etage-3', button: '3', name: '3e étage' },
  { id: 'etage-2', button: '2', name: '2e étage' },
  { id: 'etage-1', button: '1', name: '1er étage' },
  { id: 'general', button: '0', name: 'Tout l’immeuble' },
  { id: 'laverie', button: '−1', name: 'Laverie' },
] as const;

export const EVENT_CATEGORIES = ['Jeux', 'Cinéma', 'Cuisine', 'Sport', 'Entraide', 'Autre'];
export const NOTICE_CATEGORIES = ['Info', 'Vente', 'Logement', 'Coup de main'];
/** Réservée aux modérateurs dans l'interface : affichée en tête du hall. */
export const IMPORTANT = 'Important';
