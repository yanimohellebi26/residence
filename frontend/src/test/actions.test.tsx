import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dayKey, demoDay } from '../utils/dates';

// Chaque action du mode visiteur : elle change l'écran, survit à un rechargement et n'appelle aucun serveur.

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

async function open(path = '/') {
  sessionStorage.setItem('residence.visiteur', '1');
  window.history.replaceState(null, '', path);
  vi.resetModules();
  const { default: App } = await import('../App');
  const page = render(<App />);
  await screen.findByRole('navigation');
  return page;
}

const main = () => within(screen.getByRole('main'));

/** Recharge la page à la même adresse, avec le même stockage. */
async function reload(page: { unmount: () => void }) {
  page.unmount();
  return open(window.location.pathname);
}

describe('actions du visiteur', () => {
  it('crée un événement, y vient, puis change de réponse', async () => {
    const user = userEvent.setup();
    const page = await open('/evenements');
    await user.click(screen.getByRole('link', { name: 'Créer un événement' }));
    await user.type(screen.getByLabelText('Titre'), 'Tournoi de cartes');
    await user.type(screen.getByLabelText('Jour'), dayKey(demoDay(2)));
    await user.selectOptions(screen.getByLabelText('Catégorie'), 'Jeux');
    await user.click(screen.getByRole('button', { name: 'Créer l’événement' }));

    expect(await screen.findByRole('heading', { name: 'Tournoi de cartes' })).toBeTruthy();
    expect(window.location.pathname).toMatch(/^\/evenements\/.+/);
    expect(screen.getByRole('button', { name: 'J’y vais' }).getAttribute('aria-pressed')).toBe('true');

    await user.click(screen.getByRole('button', { name: 'Peut-être' }));
    expect(screen.getByRole('button', { name: 'J’y vais' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Peut-être (1)')).toBeTruthy();

    await reload(page);
    expect(screen.getByRole('heading', { name: 'Tournoi de cartes' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Peut-être' }));
    expect(screen.getByText('Personne pour l’instant.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuse un événement sans titre ou dans le passé, et amène au champ', async () => {
    const user = userEvent.setup();
    await open('/evenements/nouveau');
    await user.type(screen.getByLabelText('Jour'), dayKey(demoDay(-1)));
    await user.click(screen.getByRole('button', { name: 'Créer l’événement' }));

    expect(screen.getByText('Donnez un titre à l’événement.')).toBeTruthy();
    expect(screen.getByText('Ce jour est déjà passé.')).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText('Titre')));
  });

  it('filtre les événements par jour, et le dit quand il n\'y a rien', async () => {
    const user = userEvent.setup();
    await open('/evenements');
    await user.click(screen.getByRole('button', { name: /aujourd’hui, 1 événement/ }));
    expect(main().queryByRole('link', { name: /Foot à 5/ })).toBeNull();
    expect(main().getByRole('link', { name: /Soirée jeux/ })).toBeTruthy();

    await user.click(screen.getAllByRole('button', { name: /rien de prévu/ })[0]);
    expect(screen.getByText(/Aucun événement prévu pour cette date\./)).toBeTruthy();
  });

  it('publie une annonce, puis l\'aime et retire son « j\'aime »', async () => {
    const user = userEvent.setup();
    const page = await open('/annonces');
    await user.click(screen.getByRole('link', { name: 'Publier une annonce' }));
    await user.click(screen.getByRole('button', { name: 'Publier l’annonce' }));
    expect(screen.getByText('Écrivez votre annonce.')).toBeTruthy();

    await user.type(screen.getByLabelText('Titre'), 'Clé trouvée');
    await user.type(screen.getByLabelText('Annonce'), 'Devant la laverie, avec un porte-clés bleu.');
    await user.click(screen.getByRole('button', { name: 'Publier l’annonce' }));
    expect(await screen.findByRole('heading', { name: 'Clé trouvée' })).toBeTruthy();
    expect(window.location.pathname).toMatch(/^\/annonces\/.+/);

    await user.click(screen.getByRole('button', { name: 'J’aime 0' }));
    await reload(page);
    const like = screen.getByRole('button', { name: 'J’aime 1' });
    expect(like.getAttribute('aria-pressed')).toBe('true');
    await user.click(like);
    expect(screen.getByRole('button', { name: 'J’aime 0' })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('trie les annonces par rubrique', async () => {
    const user = userEvent.setup();
    await open('/annonces');
    await user.click(screen.getByRole('button', { name: 'Vente (1)' }));
    expect(main().getByRole('heading', { name: /Vélo avec porte-bagages/ })).toBeTruthy();
    expect(main().queryByRole('heading', { name: /Violoncelle/ })).toBeNull();
  });

  it('écrit sur le forum, dans le bon salon', async () => {
    const user = userEvent.setup();
    const page = await open('/forum');
    await user.click(main().getByRole('link', { name: /^3e étage/ }));
    await user.type(screen.getByLabelText(/Votre message/), 'Il reste du thé ?{Enter}');
    expect(within(screen.getByRole('list', { name: 'Messages, 3e étage' })).getByText('Il reste du thé ?')).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>(/Votre message/).value).toBe('');

    await reload(page);
    expect(within(screen.getByRole('list', { name: 'Messages, 3e étage' })).getByText('Il reste du thé ?')).toBeTruthy();
    await user.click(main().getByRole('link', { name: /^2e étage/ }));
    expect(within(screen.getByRole('list', { name: 'Messages, 2e étage' })).queryByText('Il reste du thé ?')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ajoute une photo de la bibliothèque', async () => {
    const user = userEvent.setup();
    const page = await open('/photos/ajouter');
    await user.click(screen.getByRole('button', { name: 'Ajouter la photo' }));
    expect(screen.getByRole('alert').textContent).toMatch(/Choisissez une image/);

    await user.click(screen.getByRole('radio', { name: /toits/ }));
    await user.type(screen.getByLabelText('Légende'), 'Ce matin');
    await user.click(screen.getByRole('button', { name: 'Ajouter la photo' }));
    await waitFor(() => expect(window.location.pathname).toBe('/photos'));

    await reload(page);
    expect(main().getByText('Ce matin')).toBeTruthy();
    expect(main().getAllByRole('img', { name: /toits/ })).toHaveLength(2);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('modifie le profil, repris partout', async () => {
    const user = userEvent.setup();
    const page = await open('/profil');
    await user.click(screen.getByRole('button', { name: 'Modifier mon profil' }));
    await user.clear(screen.getByLabelText('Nom'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByText(/Indiquez votre nom/)).toBeTruthy();

    await user.type(screen.getByLabelText('Nom'), 'Julie Martin');
    await user.clear(screen.getByLabelText('Présentation'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Julie Martin' })).toBeTruthy();

    await reload(page);
    expect(screen.getByText('Vous n’avez pas encore écrit de présentation.')).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Classement' }));
    expect(main().getByRole('link', { name: /Julie Martin \(vous\)/ })).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('accepte une demande : la personne rejoint les résidents', async () => {
    const user = userEvent.setup();
    await open('/');
    await user.click(screen.getByRole('button', { name: 'Accepter Inès Belkacem' }));
    expect(await screen.findByText(/Inès Belkacem fait maintenant partie/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Accepter Inès Belkacem' })).toBeNull();
    await user.click(screen.getByRole('link', { name: 'Classement' }));
    expect(main().getByRole('link', { name: /Inès Belkacem/ })).toBeTruthy();
  });

  it('le classement suit ce que fait le visiteur', async () => {
    const user = userEvent.setup();
    await open('/classement');
    await user.click(screen.getByRole('button', { name: 'Forum' }));
    expect(main().getByRole('link', { name: /Julie Carvalho.*0 message/ })).toBeTruthy();
    await user.click(screen.getByRole('link', { name: 'Forum' }));
    await user.type(screen.getByLabelText(/Votre message/), 'Bonsoir{Enter}');
    await user.click(screen.getByRole('link', { name: 'Classement' }));
    await user.click(screen.getByRole('button', { name: 'Forum' }));
    expect(main().getByRole('link', { name: /Julie Carvalho.*1 message/ })).toBeTruthy();
  });

  it('lance une machine depuis l\'accueil, la libère, et signale une panne à la laverie', async () => {
    const user = userEvent.setup();
    const page = await open('/');
    expect(main().getByText(/^Occupé jusqu’à .*, Thomas$/)).toBeTruthy();
    expect(main().getByText('En panne')).toBeTruthy();
    await user.click(main().getByRole('button', { name: 'Lancer Lave-linge 1' }));
    await user.click(main().getByRole('button', { name: '45 min' }));
    expect(main().getByText(/^Occupé jusqu’à .*, vous$/)).toBeTruthy();

    await reload(page);
    await user.click(main().getByRole('button', { name: 'Libérer Lave-linge 1' }));
    expect(main().getByText('Libre')).toBeTruthy();

    await user.click(screen.getByRole('link', { name: /^Laverie/ }));
    await user.click(main().getByRole('button', { name: /^En panne.*Lave-linge 1$/ }));
    expect(main().getAllByText('En panne')).toHaveLength(2);
    expect(main().getAllByText('Lave-linge 1 en panne').length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ouvre une annonce, puis la fiche de son auteur', async () => {
    const user = userEvent.setup();
    await open('/annonces');
    await user.click(main().getByRole('link', { name: /Clés trouvées dans l’ascenseur/ }));
    expect(main().getByRole('heading', { name: 'Clés trouvées dans l’ascenseur' })).toBeTruthy();
    await user.click(main().getByRole('link', { name: /^Hugo Ferreira/ }));
    expect(window.location.pathname).toBe('/classement/hugo');
    expect(main().getByRole('heading', { name: 'Hugo Ferreira' })).toBeTruthy();
    expect(main().getByRole('row', { name: 'Total 22' })).toBeTruthy();
  });

  it('passe d\'une photo à l\'autre', async () => {
    const user = userEvent.setup();
    await open('/photos');
    await user.click(main().getByRole('link', { name: /Encore lui/ }));
    expect(main().getByRole('heading', { level: 1, name: 'Encore lui' })).toBeTruthy();
    expect(main().queryByRole('link', { name: 'Précédente' })).toBeNull();
    await user.click(main().getByRole('link', { name: 'Suivante' }));
    expect(main().getByRole('heading', { level: 1, name: 'Photo de Hugo Ferreira' })).toBeTruthy();
  });

  it.each([
    ['/evenements/nexiste-pas', 'Cet événement est introuvable'],
    ['/annonces/nexiste-pas', 'Cette annonce est introuvable'],
    ['/photos/nexiste-pas', 'Cette photo est introuvable'],
    ['/classement/nexiste-pas', 'Cette personne est introuvable'],
    ['/nimporte-quoi', 'Page introuvable'],
    ['/annonces/%E0%A4%A', 'Cette annonce est introuvable'],
  ])('à l\'adresse %s, le dit et propose de revenir', async (path, title) => {
    await open(path);
    expect(main().getByRole('heading', { name: title })).toBeTruthy();
    expect(main().getByRole('link', { name: /^(Voir|Revenir)/ })).toBeTruthy();
  });

  it('des données d\'onglet illisibles laissent de quoi repartir', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    sessionStorage.setItem('residence.visiteur', '1');
    sessionStorage.setItem('residence.demo', JSON.stringify({ startedAt: Date.now(), data: { name: 'x' } }));
    window.history.replaceState(null, '', '/');
    vi.resetModules();
    const { default: App } = await import('../App');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'L’application s’est arrêtée' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Repartir de zéro' })).toBeTruthy();
  });

  it('« Remettre à zéro » efface les essais, même après rechargement', async () => {
    const user = userEvent.setup();
    const page = await open('/forum');
    await user.type(screen.getByLabelText(/Votre message/), 'Essai à effacer{Enter}');
    expect(main().getAllByText('Essai à effacer').length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Remettre à zéro' }));
    await waitFor(() => expect(main().queryByText('Essai à effacer')).toBeNull());
    expect(sessionStorage.getItem('residence.demo')).toBeNull();
    await reload(page);
    expect(main().queryByText('Essai à effacer')).toBeNull();
  });

  it('le bouton « retour » du navigateur ramène à l\'écran précédent', async () => {
    const user = userEvent.setup();
    await open('/');
    await user.click(screen.getByRole('link', { name: 'Photos' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Photos' })).toBe(document.activeElement);
    window.history.back();
    expect(await screen.findByText('Prochains événements')).toBeTruthy();
  });
});
