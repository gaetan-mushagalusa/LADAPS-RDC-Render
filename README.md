# LADAPS-RDC — Site public et espace de contrôle

Ce dépôt héberge le site institutionnel public de LADAPS-RDC et son premier espace d'administration séparé.

## Services Render

Le fichier `render.yaml` définit deux sites statiques :

- **`ladaps-rdc-public`** : dossier `site/`, site institutionnel public.
- **`ladaps-rdc-control`** : dossier `control/`, espace de contrôle réservé aux comptes autorisés.

Après synchronisation du Blueprint Render, le service de contrôle recevra sa propre URL. Le déploiement du code ne crée pas automatiquement les comptes administrateurs.

## Espace de contrôle

La documentation d'installation, de connexion et d'attribution du rôle administrateur se trouve dans [CONTROL_README_FR.md](./CONTROL_README_FR.md).

La première version permet de suivre les messages de contact, les propositions de partenariat et les inscriptions aux activités. Elle ne modifie pas encore les textes des pages publiques, les articles ou les partenaires affichés sur le site : ces contenus sont actuellement intégrés au code du site public.

## Backend Supabase

Projet : `LADAPS-RDC`  
Référence : `xfzuiedzlhhxzicqhqwm`

Le site public utilise une Edge Function pour recevoir les formulaires. Le panneau de contrôle utilise Supabase Auth et les règles Row Level Security déjà présentes sur les trois tables de demandes.

**Sécurité :** le navigateur ne contient qu'une clé publishable. Aucune clé `secret` ou `service_role` ne doit être ajoutée à `site/` ou `control/`.
