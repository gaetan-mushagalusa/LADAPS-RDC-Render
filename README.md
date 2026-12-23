# LADAPS-RDC — Site institutionnel public

Site web institutionnel statique de LADAPS-RDC, préparé pour un déploiement sur Render Static Site. Les formulaires utilisent une Edge Function du projet Supabase LADAPS-RDC.

## Déploiement

Ce dépôt contient `render.yaml`. Dans Render, choisissez **New → Blueprint**, puis connectez ce dépôt. Le service publie le dossier `site/`.

## Architecture

- `site/` : pages publiques et ressources web.
- `render.yaml` : configuration Render.
- `07_GUIDE_IMAGES/` : documentation interne des ressources visuelles.
- `README_RENDER_FR.md` : guide détaillé de déploiement.

La future plateforme administrative sera un projet distinct, connecté au même backend Supabase.