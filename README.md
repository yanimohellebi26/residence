# Résidence

[![CI](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml)

**Demo: [appli-residence.vercel.app](https://appli-residence.vercel.app)**

- **Problem.** In a student residence, news about events, water cuts and free washing machines gets lost in group chats.
- **Method.** A React and TypeScript app over a Supabase API. The same screens also run on a store kept in the browser tab, for visitors.
- **Result.** Every action works in the demo without an account or a network call. 74 tests pass, and axe finds no violation on 148 page checks.
- **Access.** Members only: roles and authors are read from the database and the token, never from the browser.
- **Limit.** Accounts are closed online because the Supabase project is paused. They are tested against a simulated API only.
- **Try it.** Open the [demo](https://appli-residence.vercel.app) and choose "Explorer en visiteur" (the interface is in French).

Résidence est l'application d'une résidence étudiante : ce qui se passe ce soir, les coupures d'eau, les machines à laver libres, les annonces, le forum et les photos.

![Accueil : alerte, soirée du jour et état de la laverie](docs/captures/accueil.webp)

![Annonces : la liste et l'annonce choisie](docs/captures/annonces.webp)

![Laverie : état des machines et messages](docs/captures/laverie.webp)

![Événements : liste par jour et fiche d'un événement](docs/captures/evenements.webp)

![Sur téléphone : accueil, annonces, laverie et fiche d'une personne](docs/captures/telephone.webp)

L'état des machines vient des résidents, sans capteur : lancer une machine envoie un message dans la laverie, et elle redevient libre à l'heure de fin.

## Lancer le projet

Il faut Node.js 22.18 ou plus récent.

```bash
git clone https://github.com/yanimohellebi26/residence.git
cd residence/frontend
npm ci
npm run dev      # http://localhost:3000
```

`npm run build` écrit la version de production dans `frontend/build`. `npm test`, `npm run lint` et `npm run typecheck` vérifient le code.

Aucune clé n'est nécessaire : « Explorer en visiteur » ouvre l'application.

## Mode visiteur

Tout ce qui se clique agit : créer un événement et y répondre, publier et aimer une annonce, écrire sur le forum, lancer une machine à laver, ajouter une photo de la bibliothèque, modifier son profil, accepter une nouvelle personne. Le classement est recalculé à chaque action.

- Les données vivent dans le `sessionStorage` de l'onglet. « Remettre à zéro » retrouve l'état de départ, « Quitter » efface tout.
- Aucun appel réseau : le client Supabase est fermé et le client d'API refuse tout appel. La police et les photos font partie du projet.
- Les personnes sont inventées et les dates se calculent par rapport au jour de la visite.

## Comptes (facultatif)

1. Créer un projet Supabase et la table `kv_store_5f21c036`, dont le SQL est en commentaire en tête de `src/supabase/functions/server/kv_store.tsx`. Y activer RLS sans règle : seule la fonction, avec sa clé `service_role`, doit y accéder.
2. Garder la confirmation des adresses email activée dans Supabase Auth.
3. Déployer le contenu de `src/supabase/functions/server` comme Edge Function sous le nom exact `make-server-5f21c036`, attendu par l'application.
4. Copier `.env.example` en `.env`, y mettre l'identifiant du projet et sa clé publique `anon`, puis `VITE_COMPTES_OUVERTS=1`. Sans ce réglage, la page d'entrée dit que la connexion est fermée et la bibliothèque Supabase est retirée du build. La clé `service_role` ne va jamais dans une variable `VITE_*`.

Ces étapes viennent de la lecture du code. Elles n'ont pas été rejouées, faute de projet Supabase actif.

## Règles d'accès de l'API

`src/supabase/functions/server/app.ts` contient toutes les règles, testées sans base ni réseau (`src/test/server.test.ts`) :

- sans compte, on ne lit que le nom des résidences, jamais leur code ni leur adresse ;
- événements, annonces, messages, photos et liste des membres sont réservés aux membres de la résidence ;
- on devient membre quand un modérateur accepte la demande ; le rôle de modérateur vient de la base, jamais du navigateur ;
- l'auteur d'un contenu vient du jeton, les champs inconnus sont ignorés et les textes sont bornés ;
- une réponse à un événement ou un « j'aime » s'écrit au nom du jeton, une seule fois par personne.

## Organisation du code

Les écrans (`src/screens`) ne savent pas d'où viennent les données. Ils appellent un magasin (`src/data/types.ts`), qui a deux versions : `visitorStore.ts` pour l'onglet du visiteur, `apiStore.ts` pour un compte connecté.

## Limites

- Au 24 décembre 2026, le projet Supabase d'origine est en pause : les comptes sont fermés sur le site en ligne. Le parcours d'un compte est testé avec une API simulée, pas avec une vraie base.
- L'application n'envoie pas de fichiers : les photos se choisissent dans une petite bibliothèque.
- On ne peut pas encore supprimer un contenu publié.

## Déployer

`frontend/vercel.json` règle le build, la réécriture vers `index.html` et les en-têtes de sécurité. Le dossier racine du projet Vercel est `frontend`, et chaque envoi sur `main` met le site à jour. Aucune variable d'environnement n'est posée.

## Licence

[MIT](LICENSE)

Les photos viennent de Wikimedia Commons et gardent leur licence : auteurs et sources sont dans `frontend/src/data/photos.json`, affichés à l'adresse `/credits`. La police Wix Madefor Text est sous licence SIL Open Font.
