# LADAPS-RDC — Site public prêt pour Render

## Architecture

- `site/` contient uniquement les fichiers publics du site : HTML, CSS, JavaScript et ressources visuelles.
- Le site est un site statique, sans serveur Node/Python à maintenir.
- Les formulaires envoient les demandes à l’Edge Function Supabase `submit-ladaps-form`.
- Les demandes restent enregistrées dans le projet Supabase LADAPS-RDC.
- Le fichier `site/assets/supabase-config.js` contient uniquement l’URL du projet et la clé publique Publishable. Aucune clé secrète ni aucun mot de passe PostgreSQL n’est inclus.
- `render.yaml` configure le déploiement Render et publie uniquement le dossier `site/`.
- `07_GUIDE_IMAGES/` et `FICHIERS-DU-PROJET.txt` sont des documents internes hors du dossier publié.

## Déployer sur Render

### Option recommandée : utiliser le Blueprint

1. Décompresser cette archive.
2. Placer le contenu du dossier `LADAPS-RDC-Render` dans un dépôt GitHub.
3. Ouvrir Render et choisir **New → Blueprint**.
4. Connecter le dépôt GitHub contenant `render.yaml`.
5. Render lit `render.yaml` et prépare le site `ladaps-rdc-public`.
6. Lancer le déploiement et ouvrir l’adresse `*.onrender.com` fournie par Render.

### Configuration manuelle

Si tu préfères créer le site sans Blueprint :

- Type : **Static Site**
- Build Command : `echo "Static HTML site - no build step required"`
- Publish Directory : `site`

Il n’y a ni `npm install`, ni compilation, ni serveur à lancer.

## Connexion Supabase

Le site public hébergé sur Render communique avec Supabase par HTTPS depuis le navigateur du visiteur. L’hébergement Render ne déplace pas les données et ne coupe pas la connexion Supabase.

Le fichier `site/assets/supabase-config.js` contient les valeurs publiques nécessaires aux formulaires. La clé Publishable est destinée au navigateur et doit rester protégée par les règles RLS et la validation côté Edge Function. Ne jamais y ajouter une clé `sb_secret`, `service_role` ou un mot de passe PostgreSQL.

Les formulaires utilisent l’Edge Function déjà déployée :
`https://xfzuiedzlhhxzicqhqwm.supabase.co/functions/v1/submit-ladaps-form`

Les tables de réception sont :
- `public.contact_messages`
- `public.partnership_requests`
- `public.activity_registrations`

Les notifications automatiques par e-mail restent indépendantes de l’enregistrement Supabase et nécessitent la configuration d’un fournisseur d’envoi. Les formulaires peuvent enregistrer les demandes sans cette étape.

## Vérifier après déploiement

1. Ouvrir la page d’accueil et vérifier l’affichage sur ordinateur et téléphone.
2. Ouvrir **Nos activités** et vérifier les articles et les six photos du photoreportage.
3. Ouvrir **Partenaires** et vérifier le défilement horizontal des six logos.
4. Envoyer un message de test depuis le formulaire Contact.
5. Dans Supabase → Table Editor → `contact_messages`, vérifier l’apparition du message.
6. Refaire un essai avec les formulaires Partenariat et Inscription si ces fonctions sont utilisées.

## Plateforme administrative ultérieure

La future plateforme administrative pourra être déployée comme un deuxième site statique sur Render, avec une URL séparée. Elle utilisera le même projet Supabase pour l’authentification, les données et les fonctions. Supabase reste le backend central ; Render sert les interfaces web.

## Informations affichées

Adresse : N° 202, avenue Patrice Emery Lumumba, commune d’Ibanda, Bukavu, Sud-Kivu, RDC.
Téléphones : +243 970 647 955 · +243 828 284 986.
E-mails : ladapsrdc.ongdh@gmail.com · info@ladapsrdc.org.
Horaires : lundi au vendredi, de 08 h 00 à 17 h 00.

## Ressources incluses

Les logos de partenaires et les six photographies de terrain fournis dans `CC.zip` sont intégrés dans `site/assets/`. Les guides et documents de préparation ne sont pas publiés avec le site.