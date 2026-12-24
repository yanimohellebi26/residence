import { dayKey, demoDay } from '../utils/dates';
import type { ResidenceData } from './types';

// Personnes, chambres et messages inventés. Tout est daté par rapport au jour de la visite.

const event = (
  id: string, offset: number, time: string, category: string, title: string, location: string,
  description: string, authorId: string, going: string[], maybe: string[] = [],
) => ({ id, date: dayKey(demoDay(offset)), time, category, title, location, description, authorId, participants: { going, maybe } });

export function demoResidence(): ResidenceData {
  const now = Date.now();
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  const HOUR = 60;
  const DAY = 24 * HOUR;

  return {
    name: 'Les Pins',
    me: 'julie',
    residents: [
      { id: 'julie', name: 'Julie Dupont', floor: '3', room: '34', isModerator: true, bio: 'Licence d’informatique. J’ai une perceuse et un grand faitout, il suffit de demander.', interests: ['Musique', 'Jeux', 'Photo'] },
      { id: 'marc', name: 'Marc Antoine', floor: '1', room: '12', isModerator: true, bio: 'Au rez-de-chaussée le mardi soir pour les problèmes de clé et de chauffage.', interests: ['Bricolage', 'Cuisine'] },
      { id: 'thomas', name: 'Thomas Martin', floor: '2', room: '21', bio: 'STAPS, deuxième année. Je cours même quand il pleut.', interests: ['Sport', 'Jeux'] },
      { id: 'sophie', name: 'Sophie Chen', floor: '2', room: '25', bio: 'Architecture. Désolée pour la maquette dans le couloir.', interests: ['Photo', 'Cinéma'] },
      { id: 'omar', name: 'Omar Diallo', floor: '2', room: '22', bio: 'Master de chimie, insomniaque.', interests: ['Cuisine', 'Musique'] },
      { id: 'lucie', name: 'Lucie Fabre', floor: '3', room: '33', bio: 'Prépa. Révisions jusqu’à 22 h, disponible après.', interests: ['Lecture', 'Jeux'] },
      { id: 'alex', name: 'Alex Moreau', floor: '3', room: '31', bio: 'Je m’occupe du vidéoprojecteur.', interests: ['Cinéma', 'Musique'] },
      { id: 'nour', name: 'Nour Haddad', floor: '1', room: '14', bio: 'Pharmacie. Le chat du 1er étage n’est pas à moi, mais presque.', interests: ['Animaux', 'Cuisine'] },
      { id: 'marie', name: 'Marie Dubois', floor: '1', room: '11', bio: 'Histoire. Trente-deux jeux de société dans l’armoire.', interests: ['Jeux', 'Lecture'] },
      { id: 'paul', name: 'Paul Lenoir', floor: '2', room: '27', bio: 'Alternant, là un week-end sur deux.', interests: ['Sport'] },
      { id: 'camille', name: 'Camille Roux', floor: '3', room: '37', bio: 'Musicologie. Le violoncelle, c’est moi.', interests: ['Musique'] },
    ],
    events: [
      event('jeux', 0, '20:00', 'Jeux', 'Soirée jeux de société', 'Salon commun', 'Marie descend son armoire : du rapide, du long, du coopératif. Si vous avez un jeu à faire essayer, prenez-le.', 'marie', ['marie', 'lucie', 'thomas', 'omar'], ['camille', 'paul']),
      event('course', 1, '08:00', 'Sport', 'Course du matin', 'Devant la porte', 'Cinq kilomètres autour du parc, allure tranquille. On attend tout le monde aux feux.', 'thomas', ['thomas', 'paul'], ['nour']),
      event('film', 3, '21:00', 'Cinéma', 'Projection dans le salon', 'Salon commun', 'Le film se choisit au vote sur place. Alex apporte le projecteur, apportez un coussin.', 'alex', ['alex', 'julie', 'sophie', 'lucie', 'camille', 'nour'], ['omar']),
      event('crepes', 5, '19:30', 'Cuisine', 'Crêpes au 1er étage', 'Cuisine du 1er', 'Pâte prête à 19 h 30. Il manque du sucre et une deuxième poêle.', 'nour', ['nour', 'marc', 'julie'], ['marie', 'thomas']),
      event('maths', 8, '18:00', 'Entraide', 'Révisions de statistiques', 'Salle d’étude', 'On refait les annales de l’an dernier. Omar explique les tests, venez avec vos questions.', 'omar', ['omar', 'lucie'], ['paul']),
      event('velos', -6, '14:00', 'Entraide', 'Atelier vélos', 'Local à vélos', 'Freins, chaînes et chambres à air.', 'thomas', ['thomas', 'julie', 'paul', 'marc']),
      event('quiz', -13, '20:30', 'Jeux', 'Quiz des étages', 'Salon commun', 'Le 3e étage a gagné de deux points.', 'marie', ['marie', 'julie', 'alex', 'lucie', 'thomas', 'omar', 'sophie']),
      event('soupe', -20, '19:00', 'Cuisine', 'Grande soupe', 'Cuisine du 1er', 'Vingt litres, il n’en est pas resté.', 'nour', ['nour', 'omar', 'marc', 'marie', 'camille']),
    ],
    notices: [
      { id: 'eau', category: 'Important', title: 'Coupure d’eau demain, de 9 h à 12 h', content: 'Le plombier change la vanne du sous-sol. Remplissez une bouteille ce soir, et pas de lessive le matin.', authorId: 'marc', createdAt: ago(2 * HOUR), likes: 6, liked: false },
      { id: 'velo', category: 'Vente', title: 'Vélo de ville, 60 €', content: 'Freins refaits, pneus de cette année, antivol compris. Il est au local, avec un ruban bleu sur la selle.', authorId: 'paul', createdAt: ago(20 * HOUR), likes: 4, liked: false },
      { id: 'violon', category: 'Info', title: 'Violoncelle, de 17 h à 19 h', content: 'J’ai un examen dans trois semaines. Frappez au 37 si vous dormez à ces heures-là, on trouvera un autre créneau.', authorId: 'camille', createdAt: ago(1 * DAY + 5 * HOUR), likes: 9, liked: true },
      { id: 'plantes', category: 'Coup de main', title: 'Qui arrose mes plantes dix jours ?', content: 'Trois pots, un arrosage tous les trois jours. Je rapporte un gâteau.', authorId: 'lucie', createdAt: ago(2 * DAY), likes: 3, liked: false },
      { id: 'ete', category: 'Logement', title: 'Chambre à sous-louer en juillet', content: 'Même immeuble, 1er étage, côté cour. Le bailleur est d’accord, il reste un papier à signer.', authorId: 'marie', createdAt: ago(3 * DAY + 2 * HOUR), likes: 2, liked: false },
      { id: 'cafe', category: 'Info', title: 'La cafetière du salon remarche', content: 'Il fallait la détartrer. Merci de vider le filtre après vous.', authorId: 'omar', createdAt: ago(4 * DAY), likes: 11, liked: false },
    ],
    messages: [
      { id: 'm1', channel: 'general', content: 'Quelqu’un aurait une rallonge à me prêter ?', authorId: 'sophie', createdAt: ago(48) },
      { id: 'm2', channel: 'general', content: 'J’en ai une de cinq mètres, passe au 21.', authorId: 'thomas', createdAt: ago(41) },
      { id: 'm3', channel: 'general', content: 'Parfait, j’arrive.', authorId: 'sophie', createdAt: ago(39) },
      { id: 'm4', channel: 'general', content: 'Pour demain, le plombier passe dans les chambres du 1er entre 9 h et 10 h. Laissez votre porte ouverte si vous êtes là.', authorId: 'marc', createdAt: ago(15) },
      { id: 'm5', channel: 'laverie', content: 'La machine du milieu s’arrête avant l’essorage. Prenez celle de gauche.', authorId: 'nour', createdAt: ago(3 * HOUR) },
      { id: 'm6', channel: 'laverie', content: 'Il y a un pull vert oublié sur le séchoir depuis lundi.', authorId: 'paul', createdAt: ago(75) },
      { id: 'm7', channel: 'etage-3', content: 'J’ai fait trop de riz. Il est dans la cuisine, servez-vous.', authorId: 'alex', createdAt: ago(5 * HOUR) },
      { id: 'm8', channel: 'etage-3', content: 'Déjà fini. Merci Alex !', authorId: 'lucie', createdAt: ago(4 * HOUR) },
      { id: 'm9', channel: 'etage-2', content: 'La maquette bouge vendredi, promis.', authorId: 'sophie', createdAt: ago(9 * HOUR) },
      { id: 'm10', channel: 'etage-2', content: 'Laisse-la, elle est très bien là.', authorId: 'omar', createdAt: ago(8 * HOUR) },
      { id: 'm11', channel: 'etage-1', content: 'Le chat est encore entré par la fenêtre de la cuisine.', authorId: 'nour', createdAt: ago(26 * HOUR) },
      { id: 'm12', channel: 'etage-1', content: 'Il dort dans l’escalier, je l’ai enjambé.', authorId: 'marie', createdAt: ago(25 * HOUR) },
    ].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    photos: [
      { id: 'p1', image: 'chat', caption: 'Le locataire du 1er étage', authorId: 'marie', createdAt: ago(1 * DAY) },
      { id: 'p2', image: 'velos', caption: 'Atelier vélos, trois freins sauvés', authorId: 'thomas', createdAt: ago(6 * DAY) },
      { id: 'p3', image: 'toit', caption: 'Vu du 3e, un soir de semaine', authorId: 'alex', createdAt: ago(9 * DAY) },
      { id: 'p4', image: 'jeux', caption: 'Quiz des étages, la revanche est demandée', authorId: 'lucie', createdAt: ago(13 * DAY) },
      { id: 'p5', image: 'soupe', caption: 'Vingt litres', authorId: 'nour', createdAt: ago(20 * DAY) },
      { id: 'p6', image: 'violoncelle', caption: 'Répétition au 37', authorId: 'camille', createdAt: ago(24 * DAY) },
    ],
    requests: [{ userId: 'ines', name: 'Inès Belkacem', requestedAt: ago(4 * HOUR) }],
  };
}

/** Fiche complète des personnes qui attendent leur clé dans la démonstration. */
export const DEMO_NEWCOMERS = [
  { id: 'ines', name: 'Inès Belkacem', floor: '3', room: '36', bio: 'Arrivée cette semaine, en master de droit.', interests: ['Sport', 'Cinéma'] },
];
