import { dayKey, demoDay } from '../utils/dates';
import { machineMessage } from './laundry';
import type { ResidenceData, ResidenceEvent } from './types';

// Personnes, chambres et messages inventés. Tout est daté par rapport au jour de la visite.

type Draft = Omit<ResidenceEvent, 'date' | 'participants'> & { going: string[]; maybe?: string[] };

const event = (offset: number, { going, maybe = [], ...draft }: Draft): ResidenceEvent =>
  ({ ...draft, date: dayKey(demoDay(offset)), participants: { going, maybe } });

export function demoResidence(): ResidenceData {
  const now = Date.now();
  const ago = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  const HOUR = 60;
  const DAY = 24 * HOUR;
  /** Une machine lancée il y a quelque temps : le message est celui de l'application. */
  const wash = (id: string, machine: string, authorId: string, started: number, left: number) =>
    ({ id, ...machineMessage(machine, 'busy', left), authorId, createdAt: ago(started) });

  return {
    name: 'Les Pins',
    me: 'julie',
    residents: [
      { id: 'julie', name: 'Julie Carvalho', floor: '3', room: '34', isModerator: true, bio: 'L3 info. J’ai une perceuse et un grand faitout si besoin.', interests: ['Musique', 'Jeux', 'Photo'] },
      { id: 'marc', name: 'Marc Vasseur', floor: '1', room: '12', isModerator: true, bio: 'Référent de la résidence. Pour les clés et le chauffage, passez le mardi entre 18 h et 19 h.', interests: ['Bricolage'] },
      { id: 'thomas', name: 'Thomas Le Goff', floor: '2', room: '21', bio: 'STAPS', interests: ['Sport', 'Jeux'] },
      { id: 'sophie', name: 'Sophie Chen', floor: '2', room: '25', bio: 'Archi, 4e année.', interests: ['Photo', 'Cinéma'] },
      { id: 'omar', name: 'Omar Diallo', floor: '2', room: '22', bio: 'M1 chimie. Je peux aider en maths et en stats.', interests: ['Cuisine', 'Musique'] },
      { id: 'lucie', name: 'Lucie F.', floor: '3', room: '33', interests: ['Lecture', 'Jeux'] },
      { id: 'alex', name: 'Alex Moreau', floor: '3', room: '31', bio: 'Le vidéoprojecteur c’est moi, demandez.', interests: ['Cinéma', 'Musique'] },
      { id: 'nour', name: 'Nour Haddad', floor: '1', room: '14', bio: 'Pharma', interests: ['Cuisine'] },
      { id: 'marie', name: 'Marie Dubois', floor: '1', room: '11', bio: 'Histoire, L2. J’ai une trentaine de jeux de société.', interests: ['Jeux', 'Lecture'] },
      { id: 'paul', name: 'Paul L.', floor: '2', room: '27', bio: 'En alternance, là une semaine sur deux.', interests: ['Sport'] },
      { id: 'camille', name: 'Camille Roux', floor: '3', room: '37', bio: 'Conservatoire, violoncelle.', interests: ['Musique'] },
      { id: 'hugo', name: 'Hugo Ferreira', floor: '1', room: '16', interests: ['Sport', 'Cinéma'] },
      { id: 'inaya', name: 'Inaya S.', floor: '2', room: '24', bio: 'Erasmus jusqu’en juin, je veux bien pratiquer mon français\u00a0!' },
    ],
    events: [
      event(0, { id: 'jeux', time: '20:00', category: 'Jeux', image: 'affiche-jeux', title: 'Soirée jeux', location: 'Salon commun', description: 'On sort Catan, Skyjo et un tarot. Ramenez les vôtres si vous en avez.', authorId: 'marie', going: ['marie', 'lucie', 'thomas', 'omar', 'inaya'], maybe: ['camille', 'paul'] }),
      event(1, { id: 'foot', time: '18:30', category: 'Sport', title: 'Foot à 5, il manque 2 joueurs', location: 'Départ devant la résidence', description: '8 € par personne. On part à 18 h à pied, c’est à 15 min. Pas besoin d’avoir le niveau.', authorId: 'thomas', going: ['thomas', 'paul', 'hugo'] }),
      event(3, { id: 'velo', time: '14:00', category: 'Entraide', image: 'reparation', title: 'Réparation vélos', location: 'Local à vélos', description: 'J’ai les outils et quelques rustines. Prenez votre chambre à air si vous savez déjà qu’elle est morte.', authorId: 'hugo', going: ['hugo', 'paul'], maybe: ['nour'] }),
      event(3, { id: 'film', time: '21:00', category: 'Cinéma', image: 'projection', title: 'Ciné dans le salon', location: 'Salon commun', description: 'On vote pour le film sur place. Je ramène le vidéoprojecteur, il faudrait quelqu’un avec une bonne enceinte.', authorId: 'alex', going: ['alex', 'julie', 'sophie', 'lucie', 'camille', 'nour', 'inaya'], maybe: ['omar'] }),
      event(5, { id: 'crepes', time: '19:30', category: 'Cuisine', image: 'crepes', title: 'Crêpes au 1er', location: 'Cuisine du 1er étage', description: '2 € les trois, ça paye les ingrédients. Il me manque une poêle.', authorId: 'nour', going: ['nour', 'marc', 'julie', 'hugo'], maybe: ['marie', 'thomas'] }),
      event(8, { id: 'stats', time: '18:00', category: 'Entraide', title: 'Révisions stats', location: 'Salle d’étude', description: 'On refait le partiel de l’an dernier. Venez avec vos questions.', authorId: 'omar', going: ['omar', 'lucie'] }),
      event(12, { id: 'reunion', time: '19:00', category: 'Autre', title: 'Réunion avec le gestionnaire', location: 'Salle d’étude', description: 'À l’ordre du jour : le wifi au 3e, le lave-linge 3 et les poubelles. Envoyez-moi vos sujets avant.', authorId: 'marc', going: ['marc', 'julie', 'sophie'], maybe: ['alex', 'marie', 'lucie'] }),
      event(-6, { id: 'courses', time: '10:00', category: 'Entraide', title: 'Courses en voiture', location: 'Parking', description: '3 places dans la voiture.', authorId: 'hugo', going: ['hugo', 'julie', 'nour', 'inaya'] }),
      event(-13, { id: 'quiz', time: '20:30', category: 'Jeux', title: 'Quiz entre étages', location: 'Salon commun', description: 'Le 3e a gagné.', authorId: 'marie', going: ['marie', 'julie', 'alex', 'lucie', 'thomas', 'omar', 'sophie'] }),
      event(-20, { id: 'soupe', time: '19:00', category: 'Cuisine', title: 'Soupe pour tout le monde', location: 'Cuisine du 1er étage', authorId: 'nour', going: ['nour', 'omar', 'marc', 'marie', 'camille'] }),
    ],
    notices: [
      { id: 'eau', category: 'Important', title: 'Coupure d’eau demain de 9 h à 12 h', content: 'Tout le bâtiment est concerné, laverie comprise. Pensez à remplir une bouteille ce soir.', authorId: 'marc', createdAt: ago(2 * HOUR), likes: 6, liked: false },
      { id: 'perceuse', category: 'Prêt', image: 'perceuse', title: 'Je prête ma perceuse', content: 'Avec les forets béton et bois. Chambre 34, plutôt le soir. À rendre chargée svp', authorId: 'julie', createdAt: ago(5 * HOUR), likes: 7, liked: false },
      { id: 'cles', category: 'Info', title: 'Clés trouvées dans l’ascenseur', content: 'Trois clés sur un anneau, sans porte-clés. Je les garde à la 16.', authorId: 'hugo', createdAt: ago(9 * HOUR), likes: 1, liked: false },
      { id: 'velo', category: 'Vente', image: 'velo', title: 'Vélo avec porte-bagages 180 €', content: 'Freins refaits en septembre, la peinture est un peu abîmée. Cadre taille L. Antivol donné avec. Il est au local si vous voulez le voir, dites-moi avant pour l’essayer.', authorId: 'paul', createdAt: ago(20 * HOUR), likes: 4, liked: false },
      { id: 'plantes', category: 'Coup de main', title: 'Quelqu’un pour arroser 3 plantes pendant 10 jours\u00a0?', content: 'Une fois tous les 3 jours, je laisse la clé.', authorId: 'lucie', createdAt: ago(2 * DAY), likes: 3, liked: false },
      { id: 'violoncelle', category: 'Info', title: 'Violoncelle de 17 h à 19 h', content: 'J’ai un examen dans trois semaines donc je répète tous les jours. Si ça vous gêne venez me voir à la 37 et on s’arrange.', authorId: 'camille', createdAt: ago(3 * DAY + 5 * HOUR), likes: 9, liked: true },
      { id: 'ete', category: 'Logement', title: 'Sous-location juillet, 1er étage', content: '390 € charges comprises, côté cour. Vu avec le gestionnaire, c’est ok pour lui.', authorId: 'marie', createdAt: ago(5 * DAY), likes: 2, liked: false },
      { id: 'cafe', category: 'Info', title: 'La cafetière du salon remarche', content: 'Elle était entartrée. Videz le filtre après svp', authorId: 'omar', createdAt: ago(8 * DAY), likes: 11, liked: false },
    ],
    messages: [
      { id: 'm1', channel: 'general', content: 'Quelqu’un a une rallonge à me prêter\u00a0?', authorId: 'sophie', createdAt: ago(48) },
      { id: 'm2', channel: 'general', content: 'oui, 5 m, passe à la 21', authorId: 'thomas', createdAt: ago(41) },
      { id: 'm3', channel: 'general', content: 'Merci\u00a0!', authorId: 'sophie', createdAt: ago(39) },
      { id: 'm4', channel: 'general', content: 'Pour demain, le plombier passe aussi dans les chambres du 1er entre 9 h et 10 h. Si vous n’êtes pas là, laissez-moi la clé.', authorId: 'marc', createdAt: ago(15) },
      { id: 'm5', channel: 'laverie', content: 'La 3 s’arrête avant l’essorage, j’ai prévenu Marc', authorId: 'nour', createdAt: ago(26 * HOUR) },
      { id: 'm5b', ...machineMessage('3', 'out'), authorId: 'nour', createdAt: ago(26 * HOUR - 1) },
      { id: 'm6', channel: 'laverie', content: 'Il y a un pull vert sur le séchoir depuis lundi, il est à qui\u00a0?', authorId: 'paul', createdAt: ago(75) },
      wash('m6b', '2', 'thomas', 26, 34),
      wash('m6c', 'S', 'inaya', 33, 12),
      { id: 'm7', channel: 'etage-3', content: 'J’ai fait trop de riz, il est dans la cuisine, servez-vous', authorId: 'alex', createdAt: ago(5 * HOUR) },
      { id: 'm8', channel: 'etage-3', content: 'trop bon merci', authorId: 'lucie', createdAt: ago(4 * HOUR) },
      { id: 'm9', channel: 'etage-2', content: 'Je débarrasse ma maquette du couloir vendredi, désolée', authorId: 'sophie', createdAt: ago(9 * HOUR) },
      { id: 'm10', channel: 'etage-2', content: 'pas de souci', authorId: 'omar', createdAt: ago(8 * HOUR) },
      { id: 'm11', channel: 'etage-1', content: 'Le chat du voisin est encore entré par la cuisine, fermez la fenêtre svp', authorId: 'nour', createdAt: ago(27 * HOUR) },
      { id: 'm12', channel: 'etage-1', content: 'Il est dans l’escalier là', authorId: 'marie', createdAt: ago(25 * HOUR) },
    ].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    photos: [
      { id: 'p1', image: 'chat', caption: 'Encore lui', authorId: 'marie', createdAt: ago(1 * DAY) },
      { id: 'p2', image: 'reparation', authorId: 'hugo', createdAt: ago(6 * DAY) },
      { id: 'p3', image: 'toit', caption: 'Depuis ma fenêtre au 3e', authorId: 'alex', createdAt: ago(9 * DAY) },
      { id: 'p4', image: 'jeux', caption: 'Partie de samedi, on n’a pas fini', authorId: 'lucie', createdAt: ago(13 * DAY) },
      { id: 'p5', image: 'table', caption: 'Merci de trier les pions avant de ranger…', authorId: 'marie', createdAt: ago(20 * DAY) },
      { id: 'p6', image: 'facade', authorId: 'sophie', createdAt: ago(24 * DAY) },
    ],
    requests: [{ userId: 'ines', name: 'Inès Belkacem', requestedAt: ago(4 * HOUR) }],
  };
}

/** Fiche complète des personnes qui attendent d'être acceptées dans la démonstration. */
export const DEMO_NEWCOMERS = [
  { id: 'ines', name: 'Inès Belkacem', floor: '3', room: '36', bio: 'M1 droit, j’arrive cette semaine.', interests: ['Sport', 'Cinéma'] },
];
