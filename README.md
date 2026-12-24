# Résidence

[![CI](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml)

Application communautaire pour les résidences étudiantes : événements, annonces, forum, mur de photos et classements. L'interface vient d'une maquette [Figma Make](https://www.figma.com/design/u4uiuHZJev96qkMFh4q7TD/Application-mobile-communautaire--Copy-).

## Lancer le projet

Il faut Node.js 22.18 ou plus récent.

```bash
git clone https://github.com/yanimohellebi26/residence.git
cd residence/frontend
npm ci
npm run dev      # http://localhost:3000
```

`npm run build` écrit la version de production dans `frontend/build`, `npm test` lance les tests et `npm run lint` vérifie le code.

Aucune clé n'est nécessaire : sur l'écran de connexion, « Explorer en visiteur » ouvre l'application.

## Mode visiteur

Le visiteur parcourt tous les écrans avec des données de démonstration, datées par rapport au jour même. Tant que ce mode est actif, rien n'est lu ni écrit en base : le client Supabase est fermé et le client d'API refuse tout appel. Seules les photos viennent d'Unsplash. Un bandeau permet de créer un compte ou de quitter.

## Comptes (facultatif)

1. Créer un projet Supabase et la table `kv_store_5f21c036`, dont le SQL est en commentaire en tête de `src/supabase/functions/server/kv_store.tsx`. Y activer RLS sans règle : seule la fonction, avec sa clé `service_role`, doit y accéder.
2. Garder la confirmation des adresses email activée dans Supabase Auth.
3. Déployer le contenu de `src/supabase/functions/server` comme Edge Function sous le nom exact `make-server-5f21c036`, attendu par l'application.
4. Copier `.env.example` en `.env` et y mettre l'identifiant du projet et sa clé publique `anon`. La clé `service_role` ne va jamais dans une variable `VITE_*`.

Ces étapes viennent de la lecture du code. Elles n'ont pas été rejouées, faute de projet Supabase actif.

## Règles d'accès de l'API

`src/supabase/functions/server/app.ts` contient toutes les règles, testées sans base ni réseau (`src/test/server.test.ts`) :

- sans compte, on ne lit que le nom des résidences, jamais leur code ni leur adresse ;
- événements, annonces et messages sont réservés aux membres de la résidence ;
- on devient membre quand un modérateur accepte la demande ; le rôle de modérateur vient de la base, jamais du navigateur ;
- l'auteur d'un contenu vient du jeton, les champs inconnus sont ignorés et les textes sont bornés.

## Ce qui est branché

- L'inscription et la connexion passent par Supabase (Auth et une Edge Function). Le profil est chargé à la connexion, mais seul l'en-tête s'en sert.
- Tous les écrans, Profil compris, affichent des données de démonstration écrites dans les composants, même pour un utilisateur connecté. L'API prévoit déjà les événements, les annonces et les messages, mais l'interface ne l'appelle pas encore. Plusieurs boutons (créer un événement, publier, envoyer un message) sont donc sans effet.
- Au 22 décembre 2026, le projet Supabase d'origine est en pause : l'inscription et la connexion échouent tant qu'il n'est pas relancé.

## Licence

[MIT](LICENSE)
