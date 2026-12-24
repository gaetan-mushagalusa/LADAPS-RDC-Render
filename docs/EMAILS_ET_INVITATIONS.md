# Configuration des e-mails LADAPS-RDC

## Invitations d'équipe
Désactiver également l'inscription autonome dans les paramètres du fournisseur Email de Supabase Auth. Les invitations administratives via l'API Admin restent le seul parcours de création de compte de l'interface.
La fonction `invite-ladaps-user` est réservée au rôle `ladaps_admin`. Elle génère un lien d'invitation Supabase, enregistre le rôle et les permissions dans `app_metadata`, puis envoie un e-mail HTML par Resend.

Secrets à enregistrer dans Supabase Edge Function Secrets (jamais dans GitHub ni dans le navigateur) :
- `SUPABASE_SERVICE_ROLE_KEY` (ou la clé secrète serveur compatible)
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (expéditeur vérifié dans Resend, par exemple Équipe LADAPS-RDC <comptes@votre-domaine>)
- `CONTROL_APP_URL` (URL HTTPS réelle du service de contrôle Render)
- `LADAPS_ORG_NAME` (facultatif)
- `LADAPS_LOGO_URL` (facultatif)

Supabase fournit `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` aux fonctions hébergées. La fonction utilise la clé serveur uniquement côté Edge Function. Ne jamais publier de clé serveur.

Le domaine d'envoi doit être vérifié chez le fournisseur e-mail. Configurer SPF, DKIM et DMARC selon les instructions de Resend. Remplacer `CONTROL_APP_URL` par l'URL réelle du panneau de contrôle ; ne pas utiliser une URL supposée.

## Mot de passe oublié
Le panneau appelle `resetPasswordForEmail` de Supabase Auth. Dans Supabase Dashboard :
1. Authentication → URL Configuration : définir l'URL du panneau de contrôle comme Site URL et l'ajouter aux Redirect URLs.
2. Authentication → Email Templates → Reset Password : coller le contenu de `supabase/email-templates/reset-password.html`.
3. Authentication → SMTP Settings : configurer un fournisseur SMTP vérifié pour la livraison fiable des e-mails.

Le lien de récupération ouvre le panneau, qui permet de définir un nouveau mot de passe. Le message de confirmation ne révèle pas si une adresse e-mail existe.

## Permissions disponibles dans cette version
- `messages` : messages et contacts.
- `partnerships` : demandes de partenariat.
- `registrations` : inscriptions aux activités.

Les fonctions financières, programmes ou autres services ne sont pas encore des modules de données dans le panneau actuel ; ils ne doivent pas être proposés comme accès actifs tant que leurs écrans et politiques RLS ne sont pas créés.
