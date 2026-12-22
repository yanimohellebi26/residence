// Mode visiteur : l'application s'explore sans compte et sans aucun appel réseau.
// L'état vit dans sessionStorage : il survit à un rechargement, pas à la fermeture de l'onglet.
const STORAGE_KEY = 'residence.visiteur';

const readStorage = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    // Stockage bloqué par le navigateur : le mode visiteur tient en mémoire.
    return false;
  }
};

let active = readStorage();

export const visitorSession = {
  isActive: () => active,

  start() {
    active = true;
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Voir readStorage.
    }
  },

  stop() {
    active = false;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Voir readStorage.
    }
  },
};

// Le même personnage que l'écran Profil.
export const VISITOR_USER = {
  id: 'visiteur',
  email: 'julie.dupont@univ-exemple.fr',
  name: 'Julie Dupont',
  residenceId: '1',
  floor: 'Étage 3',
  room: 'Chambre 34',
};
