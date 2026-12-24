# Résidence

[![CI](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml)

Résidence relie les voisins d'un même immeuble étudiant : événements, annonces, forum, photos et classement.

![L'immeuble en coupe : chaque pièce est un écran de l'application](docs/captures/immeuble.webp)

L'application est un immeuble vu en coupe, la nuit. Chaque écran est une pièce : le forum sur les paliers, les événements dans le salon, les annonces dans le hall, le classement aux boîtes aux lettres. L'immeuble sert de menu et la pièce où l'on se trouve reste allumée. Un voisin n'a pas de photo de profil mais une porte, à la couleur de son étage et au numéro de sa chambre.

| Événements | Photos |
|---|---|
| ![Liste des événements et détail d'une soirée](docs/captures/evenements.webp) | ![Photos accrochées dans l'escalier](docs/captures/photos.webp) |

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

Tout ce qui se clique agit : créer un événement et y répondre, publier et aimer une annonce, écrire sur le forum, accrocher une photo de la bibliothèque, modifier son profil, remettre une clé à une nouvelle personne. Le classement est recalculé à chaque action.

- Les données vivent dans le `sessionStorage` de l'onglet. « Remettre la démonstration à zéro » retrouve l'état de départ, « Quitter » efface tout.
- Aucun appel réseau : le client Supabase est fermé et le client d'API refuse tout appel. Les polices et les dessins font partie du projet.
- Les personnes sont inventées et les dates se calculent par rapport au jour de la visite.

## Comptes (facultatif)

1. Créer un projet Supabase et la table `kv_store_5f21c036`, dont le SQL est en commentaire en tête de `src/supabase/functions/server/kv_store.tsx`. Y activer RLS sans règle : seule la fonction, avec sa clé `service_role`, doit y accéder.
2. Garder la confirmation des adresses email activée dans Supabase Auth.
3. Déployer le contenu de `src/supabase/functions/server` comme Edge Function sous le nom exact `make-server-5f21c036`, attendu par l'application.
4. Copier `.env.example` en `.env`, y mettre l'identifiant du projet et sa clé publique `anon`, puis `VITE_COMPTES_OUVERTS=1`. Sans ce réglage, la connexion et l'inscription ne s'affichent pas. La clé `service_role` ne va jamais dans une variable `VITE_*`.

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

- Au 24 décembre 2026, le projet Supabase d'origine est en pause : les comptes sont fermés sur la démonstration. Le parcours d'un compte est testé avec une API simulée, pas avec une vraie base.
- L'application n'envoie pas de fichiers : les photos se choisissent parmi onze dessins.
- On ne peut pas encore supprimer un contenu publié.

## Déployer

`frontend/vercel.json` règle le build, la réécriture vers `index.html` et les en-têtes de sécurité. Le dossier racine du projet Vercel est `frontend`.

## Licence

[MIT](LICENSE)

Les dessins sont originaux. La police [Sofia Sans](https://github.com/lettersoup/Sofia-Sans) est sous licence SIL Open Font.
