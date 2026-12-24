# LADAPS-RDC — Espace de contrôle

## Périmètre de cette première version

L'espace de contrôle est une application statique indépendante du site public. Elle propose :

- un tableau de bord avec les volumes de messages, partenariats et inscriptions ;
- la consultation des demandes enregistrées dans Supabase ;
- la recherche et le filtrage par statut ;
- la consultation d'une fiche complète ;
- la mise à jour du statut et des notes internes ;
- l'export CSV de la liste affichée.

Les articles, textes des pages, domaines d'intervention, ressources et logos des partenaires ne sont pas encore administrables depuis cette version. Ils sont actuellement définis dans le code du site public. Le futur module CMS devra les déplacer vers des tables dédiées avec lecture publique contrôlée et écriture réservée aux administrateurs.

## Architecture

- `index.html` : écran de connexion et structure du tableau de bord.
- `styles.css` : interface responsive.
- `app.js` : authentification, vérification du rôle, consultation et mise à jour des demandes.
- `config.js` : URL Supabase et clé publishable uniquement.

Le client Supabase JS est chargé depuis jsDelivr en version exacte `2.121.0`. Le panneau n'utilise aucun serveur applicatif ou clé privée dans le navigateur.

## Lancement local sous Windows

Depuis la racine du dépôt, lancer :

```powershell
py -m http.server 4173
```

Puis ouvrir :

```
http://localhost:4173/control/
```

Une connexion Internet est nécessaire pour charger Supabase JS, les polices et joindre le projet Supabase.

## Authentification et autorisations

L'écran ne propose volontairement **aucune inscription publique**. L'utilisateur doit se connecter avec un compte Supabase Auth préalablement créé et autorisé.

Le contrôle reconnaît deux rôles, lus exclusivement depuis `app_metadata` (jamais depuis `user_metadata`, qui peut être modifié par l'utilisateur).

**Administrateur général :**

```json
{
  "app_metadata": {
    "role": "ladaps_admin"
  }
}
```

L'administrateur général accède aux trois espaces.

**Responsable de service :**

```json
{
  "app_metadata": {
    "role": "ladaps_manager",
    "permissions": ["messages", "partnerships", "registrations"]
  }
}
```

Les permissions acceptées sont `messages`, `partnerships` et `registrations`. Elles peuvent être attribuées individuellement ; pour cette configuration, les trois sont activées pour les responsables de service.

La sécurité réelle est appliquée dans PostgreSQL avec RLS. Les responsables ne peuvent consulter que les tables correspondant à leurs permissions et modifier uniquement `status`, `admin_notes` et `updated_at`. L'administrateur général peut modifier tous les champs des dossiers existants. Aucun accès INSERT ou DELETE n'est accordé depuis le back-office dans cette version.

### Attribution du premier accès

Le panneau reste fermé à tout compte qui ne possède pas explicitement l'un des rôles autorisés et les permissions nécessaires.

Un responsable officiel de LADAPS disposant des droits d'administration Supabase doit :

1. créer ou inviter le compte professionnel de la personne autorisée dans Supabase Auth ;
2. attribuer le rôle `ladaps_admin` à ce compte dans `app_metadata`, au moyen d'un environnement de confiance utilisant l'API Admin Supabase ;
3. ne jamais effectuer cette opération depuis le navigateur public, ni placer une clé secrète dans ce dépôt ;
4. tester l'accès avec ce compte et vérifier que les autres comptes ne peuvent pas lire les demandes.

Exemple indicatif à exécuter uniquement dans un environnement serveur ou local sécurisé par un responsable autorisé (ne jamais committer les secrets) :

```js
import { createClient } from "@supabase/supabase-js";

const admin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const email = process.env.LADAPS_ADMIN_EMAIL;
const { data: usersData, error: listError } = await admin.auth.admin.listUsers();

if (listError) throw listError;
const user = usersData.users.find((item) => item.email?.toLowerCase() === email?.toLowerCase());
if (!user) throw new Error("Compte professionnel introuvable.");

const { error } = await admin.auth.admin.updateUserById(user.id, {
  app_metadata: { ...user.app_metadata, role: "ladaps_admin" }
});

if (error) throw error;
console.log("Rôle administratif attribué.");
```

Variables requises dans l'environnement sécurisé : `SUPABASE_URL`, `SUPABASE_SECRET_KEY` et `LADAPS_ADMIN_EMAIL`. La clé secrète ne doit jamais apparaître dans les fichiers du site, les variables publiques Render ou le code distribué au navigateur.

## Données et confidentialité

Les messages peuvent contenir des renseignements personnels. L'accès doit être réservé aux membres adultes du personnel expressément habilités par LADAPS. Les exports CSV et les notes internes doivent être conservés de façon prudente et ne pas être partagés en dehors des personnes autorisées. Les notes internes ne doivent pas remplacer les dossiers confidentiels ou les procédures de protection de l'organisation.

Les listes chargent les 500 demandes les plus récentes de chaque catégorie. Une pagination et un journal d'audit pourront être ajoutés avant un usage à grande échelle.

## Déploiement Render

Le Blueprint racine définit le service `ladaps-rdc-control` avec `staticPublishPath: ./control`. Synchroniser le Blueprint dans Render pour créer le nouveau service. La synchronisation et le déploiement ne confèrent aucun accès administrateur à un utilisateur.


## Migration des autorisations des responsables

Les migrations `202612240001_ladaps_manager_permissions`, `202612240002_ladaps_remove_legacy_admin_policies`, `202612240003_ladaps_optimize_manager_rls_policies` et `202612240004_ladaps_admin_full_update_manager_guard` sont appliquées au projet Supabase de production. Elles mettent en place les permissions par rôle, retirent les anciennes politiques, optimisent l'évaluation RLS et garantissent que les responsables ne modifient que les champs de suivi tandis que l'administrateur général peut modifier tous les champs des dossiers existants.

Pour attribuer un responsable, un administrateur habilité doit créer/inviter son compte Auth puis écrire dans `app_metadata` avec un environnement de confiance côté serveur utilisant la clé secrète Supabase. Ne jamais placer cette clé dans le navigateur, dans le dépôt GitHub ou dans les variables publiques Render. Après changement des métadonnées, le responsable doit ouvrir une nouvelle session pour recevoir un JWT actualisé.
