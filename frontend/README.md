# Résidence — frontend

[![CI](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/residence/actions/workflows/ci.yml)

Application communautaire pour les résidences étudiantes : événements, annonces, forum, mur de photos et classements. L'interface vient d'une maquette [Figma Make](https://www.figma.com/design/u4uiuHZJev96qkMFh4q7TD/Application-mobile-communautaire--Copy-).

## Lancer le projet

Il faut Node.js 22 ou plus récent (version utilisée par la CI).

```bash
cd frontend
npm ci
npm run dev      # http://localhost:3000
```

`npm run build` écrit la version de production dans `frontend/build`, `npm test` lance les tests et `npm run lint` vérifie le code.

Aucune clé n'est nécessaire : sur l'écran de connexion, « Explorer en visiteur » ouvre l'application.

## Mode visiteur

Le visiteur parcourt tous les écrans avec des données de démonstration, datées par rapport au jour même. Rien n'est écrit en base : le client d'API refuse tout appel réseau tant que ce mode est actif. Un bandeau permet de créer un compte ou de quitter.

## Comptes (facultatif)

Copier `.env.example` en `.env` et y mettre l'identifiant et la clé publique `anon` d'un projet Supabase. La clé `service_role` reste dans les secrets de l'Edge Function, jamais dans une variable `VITE_*`.

## Ce qui est branché

- L'inscription, la connexion et le profil passent par Supabase (Auth et une Edge Function, dans `src/supabase/functions/server`).
- Les autres écrans affichent des données de démonstration écrites dans les composants. L'API de la fonction prévoit déjà les événements, les annonces et les messages, mais l'interface ne l'appelle pas encore.
- Au 22 décembre 2026, le projet Supabase d'origine est en pause : l'inscription et la connexion échouent tant qu'il n'est pas relancé.
