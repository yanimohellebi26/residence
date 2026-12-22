# Résidence — frontend

Application communautaire pour les résidences étudiantes : événements, annonces, forum, mur de photos et classements. L'interface vient d'une maquette [Figma Make](https://www.figma.com/design/u4uiuHZJev96qkMFh4q7TD/Application-mobile-communautaire--Copy-).

## Lancer le projet

Il faut Node.js 20 ou plus récent.

```bash
cd frontend
npm ci
npm run dev      # http://localhost:3000
```

`npm run build` écrit la version de production dans `frontend/build`.

## Ce qui est branché

- L'inscription, la connexion et le profil passent par Supabase (Auth et une Edge Function, dans `src/supabase/functions/server`).
- Les autres écrans affichent des données de démonstration écrites dans les composants. L'API de la fonction prévoit déjà les événements, les annonces et les messages, mais l'interface ne l'appelle pas encore.
- Au 22 décembre 2026, le projet Supabase est en pause : l'inscription et la connexion échouent tant qu'il n'est pas relancé.
